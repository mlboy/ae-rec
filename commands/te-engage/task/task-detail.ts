var serviceName41 = "engage_task";
var toolName41 = "query_task_detail";
function buildArgs41(ctx) {
  return {
    projectId: ctx.num("project_id"),
    taskId: ctx.str("task_id")
  };
}
var taskDetail = {
  service: "engage",
  command: "+task_detail",
  description: "Get detailed information for one task.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "task_id", type: "string", required: true, desc: "Task ID" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName41, toolName41, buildArgs41(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName41, toolName41, buildArgs41(ctx))
};
