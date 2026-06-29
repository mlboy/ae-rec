var serviceName25 = "engage_setting";
var toolName25 = "query_approver_list";
function buildArgs25(ctx) {
  return { projectId: ctx.num("project_id") };
}
var approverList = {
  service: "engage",
  command: "+approver_list",
  description: "List approvers for a project.",
  flags: [{ name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" }],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName25, toolName25, buildArgs25(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName25, toolName25, buildArgs25(ctx))
};
