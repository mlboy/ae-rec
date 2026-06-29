var serviceName27 = "engage_setting";
var toolName27 = "query_channel_detail";
function buildArgs27(ctx) {
  return {
    projectId: ctx.num("project_id"),
    channelId: ctx.str("channel_id")
  };
}
var channelDetail = {
  service: "engage",
  command: "+channel_detail",
  description: "Get engage channel detail via MCP query_channel_detail.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "channel_id", type: "string", required: true, desc: "Channel ID" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName27, toolName27, buildArgs27(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName27, toolName27, buildArgs27(ctx))
};
