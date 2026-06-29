var serviceName42 = "engage_task";
var toolName42 = "query_task_experiment_report";
function buildArgs42(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    taskId: ctx.str("task_id"),
    reportType: ctx.str("report_type"),
    startTime: ctx.str("start_time"),
    endTime: ctx.str("end_time")
  };
  const requestId = readOptionalString(ctx, "request_id");
  if (requestId) args.requestId = requestId;
  const pushLanguageCode = readOptionalString(ctx, "push_language_code");
  if (pushLanguageCode) args.pushLanguageCode = pushLanguageCode;
  return args;
}
var taskExperimentReport = {
  service: "engage",
  command: "+task_experiment_report",
  description: "Query the experiment report for one task.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "task_id", type: "string", required: true, desc: "Task ID" },
    { name: "report_type", type: "string", required: true, desc: "Report type: overview or detail" },
    { name: "start_time", type: "string", required: true, desc: "Start date" },
    { name: "end_time", type: "string", required: true, desc: "End date" },
    { name: "request_id", type: "string", required: false, desc: "Request ID" },
    { name: "push_language_code", type: "string", required: false, desc: "Push language code" }
  ],
  risk: "read",
  validate: (ctx) => {
    requireAllowedValue(ctx.str("report_type"), ["overview", "detail"], "report_type");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName42, toolName42, buildArgs42(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName42, toolName42, buildArgs42(ctx))
};
