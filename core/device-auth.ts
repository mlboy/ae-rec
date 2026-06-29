import { execFileSync } from "child_process";
var DeviceFlowUnsupportedError = class extends Error {
  constructor() {
    super("This AE server does not support device code login (it may be an older server version).");
    this.name = "DeviceFlowUnsupportedError";
  }
};
function looksLikeMissingEndpoint(status, contentType, body) {
  if (status === 404) return true;
  if (contentType && contentType.toLowerCase().includes("text/html")) return true;
  const head = body.trimStart().toLowerCase();
  return head.startsWith("<!doctype html") || head.startsWith("<html");
}
function openBrowser(url, _execFile) {
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    logger.warn(`openBrowser: invalid URL, not opening`);
    return false;
  }
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    logger.warn(`openBrowser: unsafe protocol "${parsedUrl.protocol}", not opening`);
    return false;
  }
  const safeLogUrl = `${parsedUrl.origin}${parsedUrl.pathname}`;
  const exec = _execFile ?? execFileSync;
  try {
    if (process.platform === "darwin") {
      exec("open", [url], { timeout: 5e3 });
      return true;
    }
    if (process.platform === "win32") {
      exec("cmd", ["/c", "start", "", url], { timeout: 5e3 });
      return true;
    }
    exec("xdg-open", [url], { timeout: 5e3 });
    return true;
  } catch (e) {
    logger.warn(`openBrowser: failed to open ${safeLogUrl}: ${e.message}`);
    return false;
  }
}
async function authorizeDevice(host) {
  const base = host.replace(/\/+$/, "");
  const url = `${base}/api/auth/device/authorize`;
  let resp;
  try {
    resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    throw new Error(`Device authorize request failed: ${e.message}`);
  }
  const contentType = resp.headers.get("content-type");
  const text = await resp.text().catch(() => "");
  if (looksLikeMissingEndpoint(resp.status, contentType, text)) {
    throw new DeviceFlowUnsupportedError();
  }
  if (!resp.ok) {
    throw new Error(`Device authorize returned HTTP ${resp.status}: ${text}`);
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error("Device authorize returned invalid JSON");
  }
  if (!body.device_code || !body.user_code) {
    throw new Error("Device authorize response missing required fields");
  }
  return body;
}
async function pollDeviceToken(host, deviceCode) {
  const base = host.replace(/\/+$/, "");
  const url = `${base}/api/auth/device/token`;
  let resp;
  try {
    resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ device_code: deviceCode })
    });
  } catch (e) {
    return { status: "error", message: `Network error: ${e.message}` };
  }
  if (resp.status === 200) {
    let body;
    try {
      body = await resp.json();
    } catch {
      return { status: "error", message: "Token response is not valid JSON" };
    }
    if (!body.access_token) {
      return { status: "error", message: "Token response missing access_token" };
    }
    return { status: "approved", tokens: body };
  }
  if (resp.status === 400) {
    let errorBody;
    try {
      errorBody = await resp.json();
    } catch {
      errorBody = {};
    }
    const err = errorBody.error;
    if (err === "authorization_pending") return { status: "pending" };
    if (err === "slow_down") return { status: "slow_down" };
    if (err === "expired_token") return { status: "expired" };
    return { status: "error", message: `Unknown error: ${err ?? "unknown"}` };
  }
  const contentType = resp.headers.get("content-type");
  const text = await resp.text().catch(() => "");
  if (looksLikeMissingEndpoint(resp.status, contentType, text)) {
    return { status: "unsupported" };
  }
  return { status: "error", message: `Unexpected HTTP ${resp.status} from token endpoint` };
}
function buildVerificationUrl(host, userCode) {
  return `${host.replace(/\/+$/, "")}/device-activate?user_code=${encodeURIComponent(userCode)}`;
}
async function pollDeviceFlow(host, deviceCode, options = {}, onStatus) {
  const emit = (msg) => {
    if (onStatus) onStatus(msg);
  };
  let intervalMs = options.intervalMs ?? 5e3;
  const expiresIn = options.expiresIn ?? 300;
  const deadline = Date.now() + expiresIn * 1e3;
  let pollCount = 0;
  while (Date.now() < deadline) {
    await sleep(intervalMs);
    pollCount++;
    const result = await pollDeviceToken(host, deviceCode);
    if (result.status === "approved") {
      emit(`Authorization successful! (polled ${pollCount} time(s))`);
      return result.tokens;
    }
    if (result.status === "pending") {
      if (pollCount % 5 === 0) {
        const remaining = Math.max(0, Math.round((deadline - Date.now()) / 1e3));
        emit(`Waiting for authorization... (expires in ${remaining}s)`);
      }
      logger.info(`device-auth: poll #${pollCount} pending`);
      continue;
    }
    if (result.status === "slow_down") {
      intervalMs += 5e3;
      logger.info(`device-auth: slow_down received, new interval=${intervalMs}ms`);
      continue;
    }
    if (result.status === "expired") {
      throw new Error(
        `Device code has expired. Please run ae-cli auth login again to restart the authorization flow.`
      );
    }
    if (result.status === "unsupported") {
      throw new DeviceFlowUnsupportedError();
    }
    if (result.status === "error") {
      logger.warn(`device-auth: poll error: ${result.message}`);
      emit(`Poll error: ${result.message}`);
      if (result.message.includes("HTTP 401") || result.message.includes("HTTP 403")) {
        throw new Error(`Authorization denied (${result.message}). Please check your configuration or run ae-cli auth login again.`);
      }
      continue;
    }
  }
  throw new Error(
    `Authorization timed out (not completed within ${expiresIn}s). Please run ae-cli auth login again.`
  );
}
async function runDeviceFlow(host, options = {}, onStatus) {
  const emit = (msg) => {
    if (onStatus) onStatus(msg);
  };
  emit("Requesting authorization code from server...");
  const auth = await authorizeDevice(host);
  const userCode = auth.user_code;
  const verifyUrl = buildVerificationUrl(host, userCode);
  const expiresIn = auth.expires_in ?? 300;
  emit("");
  emit(`Verification code: ${userCode}`);
  emit(`Open the following link in your browser to complete authorization:`);
  emit(`  ${verifyUrl}`);
  emit("");
  if (!options.noBrowser) {
    const opened = openBrowser(verifyUrl);
    if (opened) {
      emit("(Attempted to open the link in your browser)");
    } else {
      emit("(Could not open browser automatically; please copy the link above manually)");
    }
    emit("");
  }
  return pollDeviceFlow(host, auth.device_code, { intervalMs: (auth.interval ?? 5) * 1e3, expiresIn }, onStatus);
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
