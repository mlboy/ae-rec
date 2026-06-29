var serviceName38 = "engage_task";
var toolName38 = "save_task";
function buildArgs38(ctx) {
  return {
    projectId: ctx.num("project_id"),
    req: {
      projectId: ctx.num("project_id"),
      ...readRequiredJsonObject(ctx, "req")
    }
  };
}
var saveTask = {
  service: "engage",
  command: "+save_task",
  description: "Create or update a task draft.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "req", type: "json", required: true, desc: "Task save request as JSON object" }
  ],
  risk: "write",
  validate: (ctx) => {
    readRequiredJsonObject(ctx, "req");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName38, toolName38, buildArgs38(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName38, toolName38, buildArgs38(ctx))
};
