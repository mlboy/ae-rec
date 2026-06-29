var serviceName5 = "engage_config";
var toolName5 = "query_config_item_trigger_report";
function buildArgs5(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    configId: ctx.str("config_id"),
    startTime: ctx.str("start_time"),
    endTime: ctx.str("end_time")
  };
  const requestId = readOptionalString(ctx, "request_id");
  if (requestId) args.requestId = requestId;
  const templateIdList = readOptionalJsonArray(ctx, "template_id_list");
  if (templateIdList !== void 0) args.templateIdList = templateIdList;
  const strategyIdList = readOptionalJsonArray(ctx, "strategy_id_list");
  if (strategyIdList !== void 0) args.strategyIdList = strategyIdList;
  const showTimeZone = readOptionalNumber(ctx, "show_time_zone");
  if (showTimeZone !== void 0) args.showTimeZone = showTimeZone;
  const analyzeReportInternalQuery = readOptionalBoolean(ctx, "analyze_report_internal_query");
  if (analyzeReportInternalQuery !== void 0) args.analyzeReportInternalQuery = analyzeReportInternalQuery;
  return args;
}
var configItemTriggerReport = {
  service: "engage",
  command: "+config_item_trigger_report",
  description: "Query the publish and trigger trend report for a config item.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "config_id", type: "string", required: true, desc: "Config item ID" },
    { name: "start_time", type: "string", required: true, desc: "Start date" },
    { name: "end_time", type: "string", required: true, desc: "End date" },
    { name: "request_id", type: "string", required: false, desc: "Request ID" },
    { name: "template_id_list", type: "json", required: false, desc: "Template ID list as JSON array" },
    { name: "strategy_id_list", type: "json", required: false, desc: "Strategy ID list as JSON array" },
    { name: "show_time_zone", type: "number", required: false, desc: "Timezone offset" },
    { name: "analyze_report_internal_query", type: "boolean", required: false, desc: "Internal trigger-report calculation switch" }
  ],
  risk: "read",
  validate: (ctx) => {
    const templateIdList = readOptionalJsonArray(ctx, "template_id_list");
    const strategyIdList = readOptionalJsonArray(ctx, "strategy_id_list");
    if (templateIdList && strategyIdList) {
      throw new Error("Flags --template_id_list and --strategy_id_list cannot be used together");
    }
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName5, toolName5, buildArgs5(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName5, toolName5, buildArgs5(ctx))
};
