var serviceName44 = "engage_task";
var toolName44 = "query_task_metric_detail";
function buildArgs44(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    taskId: ctx.str("task_id"),
    startTime: ctx.str("start_time"),
    endTime: ctx.str("end_time")
  };
  const requestId = readOptionalString(ctx, "request_id");
  if (requestId) args.requestId = requestId;
  const pushLanguageCode = readOptionalString(ctx, "push_language_code");
  if (pushLanguageCode) args.pushLanguageCode = pushLanguageCode;
  const metricIdList = readOptionalJsonArray(ctx, "metric_id_list");
  if (metricIdList !== void 0) args.metricIdList = metricIdList;
  const groupType = readOptionalNumber(ctx, "group_type");
  if (groupType !== void 0) args.groupType = groupType;
  const showTimeZone = readOptionalString(ctx, "show_time_zone");
  if (showTimeZone) args.showTimeZone = showTimeZone;
  return args;
}
var taskMetricDetail = {
  service: "engage",
  command: "+task_metric_detail",
  description: "Query the metric-oriented detail report for one task.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "task_id", type: "string", required: true, desc: "Task ID" },
    { name: "start_time", type: "string", required: true, desc: "Start date" },
    { name: "end_time", type: "string", required: true, desc: "End date" },
    { name: "request_id", type: "string", required: false, desc: "Request ID" },
    { name: "push_language_code", type: "string", required: false, desc: "Push language code" },
    { name: "metric_id_list", type: "json", required: false, desc: "Metric ID list as JSON array" },
    { name: "group_type", type: "number", required: false, desc: "Grouping type" },
    { name: "show_time_zone", type: "string", required: false, desc: "Timezone offset" }
  ],
  risk: "read",
  validate: (ctx) => {
    readOptionalJsonArray(ctx, "metric_id_list");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName44, toolName44, buildArgs44(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName44, toolName44, buildArgs44(ctx))
};
