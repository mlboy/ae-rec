import fs2 from "fs";
import path from "path";
var CONFIG_DIR = path.join(process.env.HOME || "", ".ae-cli");
var CONFIG_FILE = path.join(CONFIG_DIR, "config.json");
var MCP_TOKENS_FILE = path.join(CONFIG_DIR, "mcp-tokens.json");
var FALLBACK_MCP_TOKEN_FILE = "/home/ta/te_agent_ta/.ae-config/mcp-token.json";
function ensureDir() {
  if (!fs2.existsSync(CONFIG_DIR)) fs2.mkdirSync(CONFIG_DIR, { recursive: true });
}
function migrateFromFallback() {
  if (!fs2.existsSync(FALLBACK_MCP_TOKEN_FILE) || fs2.existsSync(MCP_TOKENS_FILE)) {
    return null;
  }
  return doMigrateFromFallback();
}
function forceMigrateFromFallback() {
  if (!fs2.existsSync(FALLBACK_MCP_TOKEN_FILE)) {
    return null;
  }
  return doMigrateFromFallback();
}
function doMigrateFromFallback() {
  try {
    const fallbackData = safeReadJsonFile(FALLBACK_MCP_TOKEN_FILE);
    const tokenStore = {};
    if (fallbackData && typeof fallbackData === "object" && !Array.isArray(fallbackData)) {
      const url = fallbackData.url;
      const token = fallbackData["mcp-token"];
      if (url && token) {
        tokenStore[url] = token;
      }
    }
    if (Object.keys(tokenStore).length > 0) {
      ensureDir();
      fs2.writeFileSync(MCP_TOKENS_FILE, JSON.stringify(tokenStore, null, 2));
      return tokenStore;
    }
  } catch {
  }
  return null;
}
function loadConfig() {
  try {
    const migratedTokens = migrateFromFallback();
    if (fs2.existsSync(CONFIG_FILE)) {
      const raw = safeReadJsonFile(CONFIG_FILE);
      if (raw.defaultHost && !raw.activeHost) {
        const migrated = migrateConfig(raw);
        saveConfig(migrated);
        return migrated;
      }
      return raw;
    }
    if (migratedTokens && Object.keys(migratedTokens).length > 0) {
      const hosts = {};
      for (const url of Object.keys(migratedTokens)) {
        hosts[url] = { label: url };
        process.stderr.write(`[ae-cli] Added host: ${url}
`);
      }
      const activeHost = Object.keys(migratedTokens)[0];
      process.stderr.write(`[ae-cli] Active host set to: ${activeHost}
`);
      process.stderr.write(`[ae-cli] MCP tokens migrated from ${FALLBACK_MCP_TOKEN_FILE}
`);
      logger.info(`MCP tokens migrated from fallback: activeHost=${activeHost}, hosts=${Object.keys(hosts).length}`);
      const config = { activeHost, hosts };
      saveConfig(config);
      return config;
    }
  } catch (err) {
    logger.error(`Error loading config: ${err.message}`);
    console.error(`Error loading config: ${err.message}`);
  }
  return { activeHost: "", hosts: {} };
}
function migrateConfig(old) {
  const hosts = {};
  const oldHost = old.defaultHost;
  if (old.hosts) {
    for (const [key, val] of Object.entries(old.hosts)) {
      const url = key.startsWith("http") ? key : `https://${key}`;
      hosts[url] = val;
    }
  }
  const activeHost = oldHost.startsWith("http") ? oldHost : `https://${oldHost}`;
  if (!hosts[activeHost]) {
    hosts[activeHost] = { label: "default" };
  }
  return { activeHost, hosts };
}
function saveConfig(config) {
  ensureDir();
  fs2.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  logger.info(`Config saved: activeHost=${config.activeHost}, hosts=${Object.keys(config.hosts).length}`);
}
function getActiveHost() {
  const config = loadConfig();
  return config.activeHost;
}
function setActiveHost(url) {
  const config = loadConfig();
  if (!config.hosts[url]) {
    throw new Error(`Host ${url} is not in the configured hosts list. Add it first.`);
  }
  config.activeHost = url;
  saveConfig(config);
}
function addHost(url, label) {
  const config = loadConfig();
  config.hosts[url] = { label };
  if (!config.activeHost) {
    config.activeHost = url;
  }
  saveConfig(config);
}
function updateHostLabel(url, label) {
  const config = loadConfig();
  if (config.hosts[url]) {
    config.hosts[url].label = label;
    saveConfig(config);
  }
}
function removeHost(url) {
  const config = loadConfig();
  delete config.hosts[url];
  if (config.activeHost === url) {
    const remaining = Object.keys(config.hosts);
    config.activeHost = remaining.length > 0 ? remaining[0] : "";
  }
  saveConfig(config);
}
function listHosts() {
  const config = loadConfig();
  return Object.entries(config.hosts).map(([url, entry]) => ({
    url,
    label: entry.label,
    active: url === config.activeHost
  }));
}
function getConfigDir() {
  return CONFIG_DIR;
}
function extractHostname(fullUrl) {
  try {
    const u = new URL(fullUrl);
    return u.host;
  } catch {
    return fullUrl;
  }
}

export {
  safeJsonParse,
  safeReadJsonFile,
  forceMigrateFromFallback,
  loadConfig,
  saveConfig,
  getActiveHost,
  setActiveHost,
  addHost,
  updateHostLabel,
  removeHost,
  listHosts,
  getConfigDir,
  extractHostname
};
