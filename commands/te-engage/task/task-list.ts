var serviceName43 = "engage_task";
var toolName43 = "query_task_list";
function buildArgs43(ctx) {
  return {
    projectId: ctx.num("project_id"),
    req: {
      projectId: ctx.num("project_id"),
      ...readRequiredJsonObject(ctx, "req")
    }
  };
}
var taskList = {
  service: "engage",
  command: "+task_list",
  description: "Query the paginated task list.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "req", type: "json", required: true, desc: "Task list request as JSON object" }
  ],
  risk: "read",
  validate: (ctx) => {
    readRequiredJsonObject(ctx, "req");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName43, toolName43, buildArgs43(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName43, toolName43, buildArgs43(ctx))
};
