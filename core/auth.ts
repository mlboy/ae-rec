import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
var TOKENS_FILE = path.join(getConfigDir(), "tokens.json");
var MCP_TOKENS_FILE = path.join(getConfigDir(), "mcp-tokens.json");
var LEGACY_DIR = path.join(process.env.HOME || "", ".te-mcp");
var TOKEN_TTL_MS = 20 * 60 * 60 * 1e3;
var OSASCRIPT_POLL_INTERVAL_MS = 2e3;
var OSASCRIPT_POLL_TIMEOUT_MS = 6e4;
function ensureDir() {
  const dir = getConfigDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}
function resolveHost(hostOverride) {
  if (hostOverride) return hostOverride;
  return getActiveHost();
}
async function validateToken(token, hostUrl) {
  const url = `${hostUrl}/v1/oauth/checkToken?accessToken=${token}`;
  try {
    const resp = await fetch(url, { method: "POST" });
    const respJson = safeJsonParse(await resp.text());
    return respJson?.return_code === 0;
  } catch {
    return false;
  }
}
function loadAllTokens() {
  try {
    const legacyTokens = path.join(LEGACY_DIR, "tokens.json");
    if (fs.existsSync(legacyTokens) && !fs.existsSync(TOKENS_FILE)) {
      const data = safeReadJsonFile(legacyTokens);
      const migrated = {};
      for (const [key, val] of Object.entries(data)) {
        const url = key.startsWith("http") ? key : `https://${key}`;
        migrated[url] = val;
      }
      ensureDir();
      fs.writeFileSync(TOKENS_FILE, JSON.stringify(migrated, null, 2));
      return migrated;
    }
    if (fs.existsSync(TOKENS_FILE)) {
      const data = safeReadJsonFile(TOKENS_FILE);
      let needsMigration = false;
      const migrated = {};
      for (const [key, val] of Object.entries(data)) {
        if (!key.startsWith("http")) {
          migrated[`https://${key}`] = val;
          needsMigration = true;
        } else {
          migrated[key] = val;
        }
      }
      if (needsMigration) {
        fs.writeFileSync(TOKENS_FILE, JSON.stringify(migrated, null, 2));
        return migrated;
      }
      return data;
    }
  } catch {
  }
  return {};
}
function saveAllTokens(tokens) {
  ensureDir();
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2));
}
function loadToken(hostUrl) {
  const tokens = loadAllTokens();
  const entry = tokens[hostUrl];
  if (!entry || !entry.token) return null;
  if (entry.updatedAt) {
    const age = Date.now() - new Date(entry.updatedAt).getTime();
    if (age > TOKEN_TTL_MS) {
      clearToken(hostUrl);
      return null;
    }
  }
  return { host: hostUrl, token: entry.token, updatedAt: entry.updatedAt };
}
function saveToken(token, hostUrl) {
  const tokens = loadAllTokens();
  tokens[hostUrl] = { token, updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
  saveAllTokens(tokens);
  logger.info(`Token saved for ${hostUrl}`);
}
function clearToken(hostUrl) {
  const tokens = loadAllTokens();
  delete tokens[hostUrl];
  saveAllTokens(tokens);
}
function setTokenManual(token, hostUrl) {
  saveToken(token, hostUrl);
}
function getAuthStatus(hostUrl) {
  if (process.env.TE_TOKEN) {
    return { authenticated: true, host: hostUrl, source: "env:TE_TOKEN" };
  }
  const cached = loadToken(hostUrl);
  if (cached) {
    const ageMs = Date.now() - new Date(cached.updatedAt).getTime();
    const hours = Math.round(ageMs / 36e5);
    return { authenticated: true, host: hostUrl, tokenAge: `${hours}h ago`, source: "cache" };
  }
  return { authenticated: false, host: hostUrl };
}
function getCachedMcpToken(hostUrl) {
  try {
    if (!fs.existsSync(MCP_TOKENS_FILE)) return void 0;
    const store = safeReadJsonFile(MCP_TOKENS_FILE);
    const normalizedHost = hostUrl.replace(/\/+$/, "");
    if (store[hostUrl]) return store[hostUrl];
    if (store[normalizedHost]) return store[normalizedHost];
    for (const [key, token] of Object.entries(store)) {
      if (key.replace(/\/+$/, "") === normalizedHost) {
        return token;
      }
    }
    return void 0;
  } catch {
    return void 0;
  }
}
function extractTokenViaOsascript(hostUrl) {
  if (process.platform !== "darwin") return { token: null, error: "not_mac" };
  const hostname = extractHostname(hostUrl);
  const lines = [
    'tell application "Google Chrome"',
    "  repeat with w in windows",
    "    repeat with t in tabs of w",
    `      if URL of t contains "${hostname}" then`,
    `        return execute t javascript "localStorage.getItem('ACCESS_TOKEN')"`,
    "      end if",
    "    end repeat",
    "  end repeat",
    '  return "NO_TAB_FOUND"',
    "end tell"
  ];
  try {
    const args = lines.flatMap((line) => ["-e", line]);
    const result = execFileSync("osascript", args, { encoding: "utf8", timeout: 5e3 }).trim();
    if (result === "NO_TAB_FOUND") return { token: null, error: "no_tab" };
    if (!result || result === "missing value") return { token: null, error: "no_token" };
    return { token: result.replace(/^["']|["']$/g, ""), error: null };
  } catch (e) {
    const msg = e.message || "";
    if (msg.includes("not allowed") || msg.includes("assistive access") || msg.includes("(-1743)")) {
      return { token: null, error: "no_js_permission" };
    }
    return { token: null, error: "no_tab" };
  }
}
function extractTokenFromAllTabs() {
  const lines = [
    'tell application "Google Chrome"',
    "  repeat with w in windows",
    "    repeat with t in tabs of w",
    "      try",
    `        set tokenVal to execute t javascript "localStorage.getItem('ACCESS_TOKEN')"`,
    '        if tokenVal is not null and tokenVal is not missing value and tokenVal is not "" then',
    "          return tokenVal",
    "        end if",
    "      end try",
    "    end repeat",
    "  end repeat",
    '  return "NO_TOKEN_FOUND"',
    "end tell"
  ];
  try {
    const args = lines.flatMap((line) => ["-e", line]);
    const result = execFileSync("osascript", args, { encoding: "utf8", timeout: 1e4 }).trim();
    if (result === "NO_TOKEN_FOUND" || !result || result === "missing value") {
      return { token: null, error: "no_token" };
    }
    return { token: result.replace(/^["']|["']$/g, ""), error: null };
  } catch (e) {
    const msg = e.message || "";
    if (msg.includes("not allowed") || msg.includes("assistive access") || msg.includes("(-1743)")) {
      return { token: null, error: "no_js_permission" };
    }
    return { token: null, error: "no_tab" };
  }
}
async function requestTokenViaOsascript(hostUrl) {
  logger.info(`Opening Chrome to ${hostUrl} for token extraction`);
  process.stderr.write(`[ae-cli] No AE tab found in Chrome. Opening ${hostUrl} ...
`);
  process.stderr.write(`[ae-cli] Please login, then your token will be captured automatically.
`);
  try {
    const openScript = [
      'tell application "Google Chrome"',
      "  activate",
      "  if (count of windows) > 0 then",
      `    make new tab at end of tabs of window 1 with properties {URL:"${hostUrl}"}`,
      "  else",
      `    open location "${hostUrl}"`,
      "  end if",
      "end tell"
    ];
    execFileSync("osascript", openScript.flatMap((line) => ["-e", line]), { timeout: 5e3 });
  } catch {
    logger.warn(`Failed to open Chrome, user may need to open ${hostUrl} manually`);
    process.stderr.write(`[ae-cli] Could not open browser. Please open ${hostUrl} in Chrome manually.
`);
  }
  const deadline = Date.now() + OSASCRIPT_POLL_TIMEOUT_MS;
  let pollCount = 0;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, OSASCRIPT_POLL_INTERVAL_MS));
    pollCount++;
    let result = extractTokenViaOsascript(hostUrl);
    if (result.error === "no_tab") {
      const fallback = extractTokenFromAllTabs();
      if (fallback.token) {
        logger.info("Token captured via all-tabs fallback search");
        result = fallback;
      }
    }
    if (result.token) {
      saveToken(result.token, hostUrl);
      logger.info(`Token captured after ${pollCount} poll(s)`);
      process.stderr.write(`[ae-cli] Token captured from Chrome for ${hostUrl}.
`);
      return result.token;
    }
    if (result.error === "no_js_permission") {
      logger.warn("Chrome JS permission denied during polling");
      return null;
    }
  }
  logger.warn(`Token polling timed out after ${OSASCRIPT_POLL_TIMEOUT_MS / 1e3}s (${pollCount} polls)`);
  process.stderr.write(`[ae-cli] Polling timed out after ${OSASCRIPT_POLL_TIMEOUT_MS / 1e3}s.
`);
  return null;
}
async function getToken(hostUrl) {
  if (!hostUrl) {
    throw new Error(
      `No AE host configured.
Run: ae-cli config set-host`
    );
  }
  if (process.env.TE_TOKEN) {
    logger.info("Using token from env:TE_TOKEN");
    return process.env.TE_TOKEN;
  }
  const cached = loadToken(hostUrl);
  if (cached && cached.token) {
    logger.info(`Using cached token for ${hostUrl}`);
    return cached.token;
  }
  if (getCachedMcpToken(hostUrl)) {
    logger.info(`MCP token exists for ${hostUrl}; skipping browser token extraction`);
    throw new Error(
      `MCP token already exists for ${hostUrl}; skipped browser login.
Use an MCP-token aware command, or run: ae-cli auth set-token <token>`
    );
  }
  const { token: osascriptToken, error } = extractTokenViaOsascript(hostUrl);
  if (error === "no_js_permission") {
    logger.warn("Chrome JS Apple Events not enabled");
    throw new Error(
      `Chrome JavaScript from Apple Events is not enabled.
Enable it: Chrome menu \u2192 View \u2192 Developer \u2192 Allow JavaScript from Apple Events`
    );
  }
  if (error === "not_mac") {
    throw new Error(
      `Auto token extraction is only available on macOS + Chrome.
Use: ae-cli auth set-token <token>`
    );
  }
  if (osascriptToken) {
    saveToken(osascriptToken, hostUrl);
    return osascriptToken;
  }
  const polledToken = await requestTokenViaOsascript(hostUrl);
  if (polledToken) {
    saveToken(polledToken, hostUrl);
    return polledToken;
  }
  throw new Error(
    `Cannot obtain token for ${hostUrl}.
Options:
  1. ae-cli auth login (macOS + Chrome)
  2. ae-cli auth set-token <token>`
  );
}

export {
  resolveHost,
  validateToken,
  loadToken,
  saveToken,
  clearToken,
  setTokenManual,
  getAuthStatus,
  getToken
};
