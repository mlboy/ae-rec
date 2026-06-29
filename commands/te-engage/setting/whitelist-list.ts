var serviceName35 = "engage_setting";
var toolName35 = "query_whitelist_list";
function buildArgs35(ctx) {
  return { projectId: ctx.num("project_id") };
}
var whitelistList = {
  service: "engage",
  command: "+whitelist_list",
  description: "List whitelist entries for a project.",
  flags: [{ name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" }],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName35, toolName35, buildArgs35(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName35, toolName35, buildArgs35(ctx))
};
