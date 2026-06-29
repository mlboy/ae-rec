var require2 = createRequire(import.meta.url);
var pkg = require2("../package.json");
var { version } = pkg;
var program = new CommanderCommand();
program.name("ae-cli").version(version).description("CLI tool for ThinkingAI (AE) analytics platform").option("--host <url>", "Override active AE host URL (e.g., https://ta.thinkingdata.cn)").option("--mcp-url <url>", "Override MCP server URL (e.g., http://localhost/mcp/http/example)").option("--format <format>", "Output format: json | table", "json").option("--jq <expr>", "jq filter expression").option("--dry-run", "Show request details without executing", false).option("--yes", "Skip confirmation for write operations", false).option("--no-update-check", "Skip checking for newer ae-cli versions", false);
async function loadCommands() {
  const commands = [];
  try {
    const teAnalysis = await import("./te-analysis-WHPKXHIQ.js");
    commands.push(...teAnalysis.default);
  } catch {
  }
  try {
    const teAudience = await import("./te-audience-7XSNOUEY.js");
    commands.push(...teAudience.default);
  } catch {
  }
  try {
    const teMeta = await import("./te-meta-JTGD7TCC.js");
    commands.push(...teMeta.default);
  } catch {
  }
  try {
    const teCommon = await import("./te-common-SVI6MHGI.js");
    commands.push(...teCommon.default);
  } catch {
  }
  try {
    const engage = await import("./te-engage-ATF4Z57C.js");
    commands.push(...engage.default);
  } catch {
  }
  try {
    const community = await import("./te-community-UA5DNTHS.js");
    commands.push(...community.default);
  } catch {
  }
  try {
    const dataops = await import("./te-dataops-CPZX7GQQ.js");
    commands.push(...dataops.default);
  } catch {
  }
  try {
    const teKb = await import("./te-kb-NVJOOZJB.js");
    commands.push(...teKb.default);
  } catch {
  }
  try {
    const teTeam = await import("./te-team-PLFNKIUZ.js");
    commands.push(...teTeam.default);
  } catch {
  }
  try {
    const teAgent = await import("./te-agent-KZRIEN4N.js");
    commands.push(...teAgent.default);
  } catch {
  }
  return commands;
}
async function registerAuthCommands() {
  try {
    const { registerAuth } = await import("./auth-YLSYBASO.js");
    registerAuth(program);
  } catch {
  }
}
async function registerConfigCommands() {
  try {
    const { registerConfig } = await import("./config-NCUGK6NS.js");
    registerConfig(program);
  } catch {
  }
}
async function registerApiCommand() {
  try {
    const { registerApi } = await import("./raw-7NVWSVJP.js");
    registerApi(program);
  } catch {
  }
}
async function registerSyncCommand() {
  try {
    const { registerSync } = await import("./sync-GRVO4K3U.js");
    registerSync(program);
  } catch {
  }
}
async function registerModelCommand() {
  try {
    const { registerModel } = await import("./model-SJSOZTRS.js");
    registerModel(program);
  } catch {
  }
}
async function main() {
  notifyIfUpdateAvailable({ name: pkg.name, version: pkg.version });
  const commands = await loadCommands();
  registerCommands(program, commands);
  await registerAuthCommands();
  await registerConfigCommands();
  await registerApiCommand();
  await registerSyncCommand();
  await registerModelCommand();
  registerTracking(program);
  program.parse();
}
main();
