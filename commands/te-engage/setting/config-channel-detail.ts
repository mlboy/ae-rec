var serviceName29 = "engage_setting";
var toolName29 = "query_config_channel_detail";
function buildArgs29(ctx) {
  return {
    projectId: ctx.num("project_id"),
    channelId: ctx.str("channel_id")
  };
}
var configChannelDetail = {
  service: "engage",
  command: "+config_channel_detail",
  description: "Get config channel detail.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "channel_id", type: "string", required: true, desc: "Config channel ID" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName29, toolName29, buildArgs29(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName29, toolName29, buildArgs29(ctx))
};
