var serviceName34 = "engage_setting";
var toolName34 = "update_config_channel_status";
function buildArgs34(ctx) {
  return {
    projectId: ctx.num("project_id"),
    channelId: ctx.str("channel_id"),
    channelStatus: ctx.num("channel_status")
  };
}
var updateConfigChannelStatus = {
  service: "engage",
  command: "+update_config_channel_status",
  description: "Update config channel status.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "channel_id", type: "string", required: true, desc: "Config channel ID" },
    { name: "channel_status", type: "number", required: true, desc: "Config channel status" }
  ],
  risk: "write",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName34, toolName34, buildArgs34(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName34, toolName34, buildArgs34(ctx))
};
