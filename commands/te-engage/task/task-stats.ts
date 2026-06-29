var serviceName45 = "engage_task";
var toolName45 = "get_task_stats";
function buildArgs45(ctx) {
  return {
    projectId: ctx.num("project_id"),
    req: {
      projectId: ctx.num("project_id"),
      ...readRequiredJsonObject(ctx, "req")
    }
  };
}
var taskStats = {
  service: "engage",
  command: "+task_stats",
  description: "Get status statistics for tasks.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "req", type: "json", required: true, desc: "Task stats request as JSON object" }
  ],
  risk: "read",
  validate: (ctx) => {
    readRequiredJsonObject(ctx, "req");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName45, toolName45, buildArgs45(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName45, toolName45, buildArgs45(ctx))
};
