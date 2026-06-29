var serviceName23 = "engage_setting";
var toolName23 = "batch_add_approver";
function buildArgs23(ctx) {
  return {
    projectId: ctx.num("project_id"),
    approvers: readRequiredJsonArray(ctx, "approvers")
  };
}
var addApprover = {
  service: "engage",
  command: "+add_approver",
  description: "Batch add approvers to a project.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "approvers", type: "json", required: true, desc: "Approver open ID list as JSON array" }
  ],
  risk: "write",
  validate: (ctx) => {
    readRequiredJsonArray(ctx, "approvers");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName23, toolName23, buildArgs23(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName23, toolName23, buildArgs23(ctx))
};
