function createMcpCommand(config) {
  const toolName = config.command.slice(1);
  const mcpService = config.mcpService || "analysis";
  return {
    service: "analysis_common",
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
