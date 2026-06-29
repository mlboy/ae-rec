function createMcpCommand(config) {
  const toolName = config.command.slice(1);
  const mcpService = config.mcpService || "analysis";
  return {
    service: "analysis_audience",
    command: config.command,
    description: config.description,
    flags: config.flags,
    risk: config.risk,
    dryRun: (ctx) => ({
      method: "tools/call",
      url: resolveMcpUrl(ctx.mcpUrl(), ctx.host(), mcpService),
      body: {
        name: toolName,
        arguments: config.buildArgs(ctx)
      }
    }),
    execute: async (ctx) => {
      const url = resolveMcpUrl(ctx.mcpUrl(), ctx.host(), mcpService);
      const result = await callMcpTool(url, toolName, config.buildArgs(ctx), ctx.host());
      return parseMcpResult(result);
    }
  };
}
function optionalString(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : value;
}
function optionalNumber(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : Number(value);
}
function optionalBoolean(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : ctx.bool(name);
}
function optionalJson(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : ctx.json(name);
}
function optionalJsonString(ctx, name) {
  const value = optionalJson(ctx, name);
  return value === void 0 ? void 0 : JSON.stringify(value);
}
function requiredJsonString(ctx, name) {
  return JSON.stringify(ctx.json(name));
}
