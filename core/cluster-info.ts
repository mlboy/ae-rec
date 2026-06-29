import fs from "fs";
import path from "path";
var GLOBAL_QUERY_CONFIG_KEY = "sw_cfg_enable_global_query";
var CLUSTER_INFO_FILE_ENV = "AE_CLUSTER_INFO_FILE";
function getClusterInfoFilePath() {
  return process.env[CLUSTER_INFO_FILE_ENV] || getSandboxClusterInfoFilePath();
}
function loadClusterInfo() {
  const file = getClusterInfoFilePath();
  try {
    if (!fs.existsSync(file)) {
      return {};
    }
    const raw = safeReadJsonFile(file);
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch (err) {
    logger.warn(`Failed to load cluster info from ${file}: ${err.message}`);
    return {};
  }
}
function isGlobalQueryModeEnabled() {
  return loadClusterInfo()[GLOBAL_QUERY_CONFIG_KEY] === true;
}
function setGlobalQueryModeEnabled(enabled) {
  const file = getClusterInfoFilePath();
  const dir = path.dirname(file);
  fs.mkdirSync(dir, { recursive: true });
  const next = { [GLOBAL_QUERY_CONFIG_KEY]: enabled };
  fs.writeFileSync(file, JSON.stringify(next, null, 2));
  return next;
}
function getAnalysisMappingPathForClusterMode(enabled = isGlobalQueryModeEnabled()) {
  return enabled ? "analysis-global" : "analysis";
}

export {
  GLOBAL_QUERY_CONFIG_KEY,
  getClusterInfoFilePath,
  isGlobalQueryModeEnabled,
  setGlobalQueryModeEnabled,
  getAnalysisMappingPathForClusterMode
};
