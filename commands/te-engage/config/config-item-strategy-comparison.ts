var serviceName4 = "engage_config";
var toolName4 = "query_config_item_strategy_comparison";
function buildArgs4(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    configId: ctx.str("config_id"),
    strategyIdList: readRequiredJsonArray(ctx, "strategy_id_list", 2)
  };
  const requestId = readOptionalString(ctx, "request_id");
  if (requestId) args.requestId = requestId;
  const showTimeZone = readOptionalNumber(ctx, "show_time_zone");
  if (showTimeZone !== void 0) args.showTimeZone = showTimeZone;
  return args;
}
var configItemStrategyComparison = {
  service: "engage",
  command: "+config_item_strategy_comparison",
  description: "Compare multiple strategies under one config item.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "config_id", type: "string", required: true, desc: "Config item ID" },
    { name: "strategy_id_list", type: "json", required: true, desc: "Strategy ID list as JSON array" },
    { name: "request_id", type: "string", required: false, desc: "Request ID" },
    { name: "show_time_zone", type: "number", required: false, desc: "Timezone offset" }
  ],
  risk: "read",
  validate: (ctx) => {
    readRequiredJsonArray(ctx, "strategy_id_list", 2);
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName4, toolName4, buildArgs4(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName4, toolName4, buildArgs4(ctx))
};
