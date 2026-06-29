import { homedir } from "os";
import { join } from "path";
var LINUX_SANDBOX_RUNTIME_ROOT = "/home/ta/te_agent_ta";
function getDefaultSandboxRuntimeRoot() {
  if (process.platform === "linux") {
    return LINUX_SANDBOX_RUNTIME_ROOT;
  }
  return homedir();
}
function getSandboxRuntimeRoot() {
  return process.env.SANDBOX_RUNTIME_ROOT || getDefaultSandboxRuntimeRoot();
}
function getSandboxAeConfigDir() {
  return join(getSandboxRuntimeRoot(), ".ae-config");
}
function getSandboxMcpTokenFilePath() {
  return join(getSandboxAeConfigDir(), "mcp-token.json");
}
function getSandboxClusterInfoFilePath() {
  return join(getSandboxAeConfigDir(), "cluster-info.json");
}
