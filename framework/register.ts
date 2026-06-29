function registerCommands(program2, commands) {
  const byService = /* @__PURE__ */ new Map();
  for (const cmd of commands) {
    const list = byService.get(cmd.service) || [];
    list.push(cmd);
    byService.set(cmd.service, list);
  }
  for (const [service, cmds] of byService) {
    let serviceCmd = program2.commands.find((c) => c.name() === service);
    if (!serviceCmd) {
      serviceCmd = program2.command(service).description(`${service} domain commands`);
    }
    for (const cmd of cmds) {
      const sub = serviceCmd.command(cmd.command).description(cmd.description);
      for (const flag of cmd.flags) {
        const flagStr = buildFlagString(flag);
        if (flag.type === "boolean") {
          sub.option(flagStr, flag.desc, (value) => parseBooleanValue(value, flag.name));
        } else if (flag.default !== void 0) {
          sub.option(flagStr, flag.desc, String(flag.default));
        } else {
          sub.option(flagStr, flag.desc);
        }
      }
      sub.option("--host <url>", "Override active AE host URL for this command");
      sub.action(async (opts) => {
        const globalOpts = extractGlobalOptions(program2);
        if (opts.host) globalOpts.host = opts.host;
        await runCommand(cmd, opts, globalOpts);
      });
    }
  }
}
function buildFlagString(flag) {
  const long = `--${flag.name}`;
  const short = flag.alias ? `-${flag.alias}, ` : "";
  if (flag.type === "boolean") {
    return `${short}${long} [value]`;
  }
  return `${short}${long} <value>`;
}
function parseBooleanValue(value, flagName) {
  if (value === void 0) {
    return true;
  }
  const normalized = value.toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes" || normalized === "y" || normalized === "on") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no" || normalized === "n" || normalized === "off") {
    return false;
  }
  throw new Error(`Invalid boolean for --${flagName}: ${value}. Use true/false.`);
}
function extractGlobalOptions(program2) {
  const opts = program2.opts();
  return {
    host: opts.host,
    mcpUrl: opts.mcpUrl,
    format: opts.format || "json",
    jq: opts.jq,
    dryRun: opts.dryRun || false,
    yes: opts.yes || false
  };
}
