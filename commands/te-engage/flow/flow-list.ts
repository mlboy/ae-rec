var serviceName14 = "engage_flow";
var toolName14 = "query_flow_list";
function buildArgs14(ctx) {
  return { projectId: ctx.num("project_id") };
}
var flowList = {
  service: "engage",
  command: "+flow_list",
  description: "List flows under a project.",
  flags: [{ name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" }],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName14, toolName14, buildArgs14(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName14, toolName14, buildArgs14(ctx))
};
