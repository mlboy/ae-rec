var serviceName28 = "engage_setting";
var toolName28 = "query_channel_list";
function buildArgs28(ctx) {
  const args = { projectId: ctx.num("project_id") };
  const providerList = readOptionalJsonArray(ctx, "provider_list");
  if (providerList !== void 0) args.providerList = providerList;
  const channelStatus = readOptionalNumber(ctx, "channel_status");
  if (channelStatus !== void 0) args.channelStatus = channelStatus;
  return args;
}
var channelList = {
  service: "engage",
  command: "+channel_list",
  description: "List engage channels via MCP query_channel_list.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "provider_list", type: "json", required: false, desc: "Provider list as JSON array" },
    { name: "channel_status", type: "number", required: false, desc: "Channel status filter" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName28, toolName28, buildArgs28(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName28, toolName28, buildArgs28(ctx))
};
