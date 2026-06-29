import fs from "fs";
import path from "path";
var CONFIG_DIR = path.join(process.env.HOME || "", ".ae-cli");
var CACHE_FILE = path.join(CONFIG_DIR, "update-check.json");
var CHECK_INTERVAL_MS = 24 * 60 * 60 * 1e3;
var FETCH_TIMEOUT_MS = 3e3;
var REGISTRY_BY_PACKAGE = {
  "@thinkingai/ae-cli": "https://registry.npmjs.org"
};
var UPDATE_CHECK_PACKAGE = "@thinkingai/ae-cli";
function isUpdateCheckEnabled(packageName) {
  return packageName === UPDATE_CHECK_PACKAGE;
}
var DEFAULT_REGISTRY = "https://registry.npmjs.org";
function parseVersion(version2) {
  const core = version2.trim().split("-")[0];
  return core.split(".").map((part) => {
    const n = Number.parseInt(part, 10);
    return Number.isFinite(n) ? n : 0;
  });
}
function isNewer(latest, current) {
  const a = parseVersion(latest);
  const b = parseVersion(current);
  const len = Math.max(a.length, b.length, 3);
  for (let i = 0; i < len; i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av > bv) return true;
    if (av < bv) return false;
  }
  return false;
}
function resolveRegistry(packageName) {
  if (REGISTRY_BY_PACKAGE[packageName]) {
    return REGISTRY_BY_PACKAGE[packageName];
  }
  const envRegistry = process.env.npm_config_registry?.replace(/\/$/, "");
  return envRegistry || DEFAULT_REGISTRY;
}
function buildInstallCommand(packageName, registry) {
  const base = `npm install -g ${packageName}@latest`;
  if (registry === DEFAULT_REGISTRY) {
    return base;
  }
  return `${base} --registry=${registry}`;
}
function shouldSkipUpdateCheck(argv = process.argv) {
  if (process.env.AE_CLI_NO_UPDATE_CHECK === "1") return true;
  if (process.env.CI === "true" || process.env.CI === "1") return true;
  return argv.slice(2).some((arg) => {
    if (arg === "--no-update-check") return true;
    if (arg === "--version" || arg === "-V" || arg === "--help" || arg === "-h") return true;
    return false;
  });
}
function ensureConfigDir() {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}
function readCache() {
  try {
    if (!fs.existsSync(CACHE_FILE)) return null;
    const raw = fs.readFileSync(CACHE_FILE, "utf8");
    const data = JSON.parse(raw);
    if (!data.packageName || !data.latestVersion || !data.lastCheckedAt) return null;
    return data;
  } catch {
    return null;
  }
}
function writeCache(cache) {
  try {
    ensureConfigDir();
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
  } catch {
  }
}
function cacheIsStale(cache, packageName) {
  if (!cache || cache.packageName !== packageName) return true;
  const age = Date.now() - new Date(cache.lastCheckedAt).getTime();
  return age >= CHECK_INTERVAL_MS;
}
function printUpdateNotice(current, latest, installCommand) {
  process.stderr.write(`[ae-cli] Update available: ${current} \u2192 ${latest}
`);
  process.stderr.write(`         Run: ${installCommand}
`);
}
async function fetchLatestVersion(packageName, registry) {
  const url = `${registry.replace(/\/$/, "")}/${encodeURIComponent(packageName)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    const latest = data["dist-tags"]?.latest;
    return typeof latest === "string" && latest.trim() ? latest.trim() : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function refreshCache(pkg2, registry) {
  const latest = await fetchLatestVersion(pkg2.name, registry);
  if (!latest) return readCache();
  const cache = {
    packageName: pkg2.name,
    currentVersion: pkg2.version,
    latestVersion: latest,
    lastCheckedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  writeCache(cache);
  return cache;
}
function maybeNotifyFromCache(pkg2, cache, registry) {
  if (!cache || cache.packageName !== pkg2.name) return;
  if (!isNewer(cache.latestVersion, pkg2.version)) return;
  printUpdateNotice(pkg2.version, cache.latestVersion, buildInstallCommand(pkg2.name, registry));
}
function notifyIfUpdateAvailable(pkg2) {
  if (!isUpdateCheckEnabled(pkg2.name)) return;
  if (shouldSkipUpdateCheck()) return;
  const registry = resolveRegistry(pkg2.name);
  const cache = readCache();
  maybeNotifyFromCache(pkg2, cache, registry);
  if (!cacheIsStale(cache, pkg2.name)) return;
  void refreshCache(pkg2, registry).then((fresh) => {
    if (!fresh) return;
    if (cache && fresh.latestVersion === cache.latestVersion) return;
    maybeNotifyFromCache(pkg2, fresh, registry);
  });
}
