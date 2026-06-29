var serviceName40 = "engage_task";
var toolName40 = "query_task_data_overview";
function buildArgs40(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    taskId: ctx.str("task_id")
  };
  const requestId = readOptionalString(ctx, "request_id");
  if (requestId) args.requestId = requestId;
  const pushLanguageCode = readOptionalString(ctx, "push_language_code");
  if (pushLanguageCode) args.pushLanguageCode = pushLanguageCode;
  const dataDimType = readOptionalString(ctx, "data_dim_type");
  if (dataDimType) args.dataDimType = dataDimType;
  const showTimeZone = readOptionalString(ctx, "show_time_zone");
  if (showTimeZone) args.showTimeZone = showTimeZone;
  return args;
}
var taskDataOverview = {
  service: "engage",
  command: "+task_data_overview",
  description: "Query the high-level data overview for one task.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "task_id", type: "string", required: true, desc: "Task ID" },
    { name: "request_id", type: "string", required: false, desc: "Request ID" },
    { name: "push_language_code", type: "string", required: false, desc: "Push language code" },
    { name: "data_dim_type", type: "string", required: false, desc: "Data dimension type" },
    { name: "show_time_zone", type: "string", required: false, desc: "Timezone offset" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName40, toolName40, buildArgs40(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName40, toolName40, buildArgs40(ctx))
};
