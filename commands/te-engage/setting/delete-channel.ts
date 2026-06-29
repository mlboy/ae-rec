var serviceName31 = "engage_setting";
var toolName31 = "delete_channel";
function buildArgs31(ctx) {
  return {
    projectId: ctx.num("project_id"),
    channelId: ctx.str("channel_id")
  };
}
var deleteChannel = {
  service: "engage",
  command: "+delete_channel",
  description: "Delete an engage channel.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "channel_id", type: "string", required: true, desc: "Channel ID" }
  ],
  risk: "write",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName31, toolName31, buildArgs31(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName31, toolName31, buildArgs31(ctx))
};
