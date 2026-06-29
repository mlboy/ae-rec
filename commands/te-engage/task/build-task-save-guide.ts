var serviceName36 = "engage_task";
var toolName36 = "build_task_save_guide";
function buildArgs36(ctx) {
  return {
    projectId: ctx.num("project_id"),
    req: readRequiredJsonObject(ctx, "req")
  };
}
var buildTaskSaveGuide = {
  service: "engage",
  command: "+build_task_save_guide",
  description: "Build a scenario-specific guide for constructing save_task req.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "req", type: "json", required: true, desc: "Guide request as JSON object; use {} for a generic guide" }
  ],
  risk: "read",
  validate: (ctx) => {
    readRequiredJsonObject(ctx, "req");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName36, toolName36, buildArgs36(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName36, toolName36, buildArgs36(ctx))
};
