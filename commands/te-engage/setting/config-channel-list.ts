var serviceName30 = "engage_setting";
var toolName30 = "query_config_channel_list";
function buildArgs30(ctx) {
  const args = { projectId: ctx.num("project_id") };
  const channelType = readOptionalNumber(ctx, "channel_type");
  if (channelType !== void 0) args.channelType = channelType;
  return args;
}
var configChannelList = {
  service: "engage",
  command: "+config_channel_list",
  description: "List config channels.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "channel_type", type: "number", required: false, desc: "Config channel type" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName30, toolName30, buildArgs30(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName30, toolName30, buildArgs30(ctx))
};
