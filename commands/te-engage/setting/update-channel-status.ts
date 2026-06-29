var serviceName33 = "engage_setting";
var toolName33 = "update_channel_status";
function buildArgs33(ctx) {
  return {
    projectId: ctx.num("project_id"),
    channelId: ctx.str("channel_id"),
    status: ctx.num("status")
  };
}
var updateChannelStatus = {
  service: "engage",
  command: "+update_channel_status",
  description: "Update engage channel status.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "channel_id", type: "string", required: true, desc: "Channel ID" },
    { name: "status", type: "number", required: true, desc: "Channel status" }
  ],
  risk: "write",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName33, toolName33, buildArgs33(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName33, toolName33, buildArgs33(ctx))
};
