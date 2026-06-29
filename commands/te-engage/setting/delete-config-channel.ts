var serviceName32 = "engage_setting";
var toolName32 = "delete_config_channel";
function buildArgs32(ctx) {
  return {
    projectId: ctx.num("project_id"),
    channelId: ctx.str("channel_id")
  };
}
var deleteConfigChannel = {
  service: "engage",
  command: "+delete_config_channel",
  description: "Delete a config channel.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "channel_id", type: "string", required: true, desc: "Config channel ID" }
  ],
  risk: "write",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName32, toolName32, buildArgs32(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName32, toolName32, buildArgs32(ctx))
};
