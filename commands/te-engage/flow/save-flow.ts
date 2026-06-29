var serviceName21 = "engage_flow";
var toolName21 = "save_flow";
function buildArgs21(ctx) {
  return {
    projectId: ctx.num("project_id"),
    req: {
      projectId: ctx.num("project_id"),
      ...readRequiredJsonObject(ctx, "req")
    }
  };
}
var saveFlow = {
  service: "engage",
  command: "+save_flow",
  description: "Create or update a flow draft.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "req", type: "json", required: true, desc: "Flow save request as JSON object" }
  ],
  risk: "write",
  validate: (ctx) => {
    readRequiredJsonObject(ctx, "req");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName21, toolName21, buildArgs21(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName21, toolName21, buildArgs21(ctx))
};
