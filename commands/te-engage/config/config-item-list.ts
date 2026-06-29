var serviceName3 = "engage_config";
var toolName3 = "query_config_item_list";
function buildArgs3(ctx) {
  return { projectId: ctx.num("project_id") };
}
var configItemList = {
  service: "engage",
  command: "+config_item_list",
  description: "List config items for a project.",
  flags: [{ name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" }],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName3, toolName3, buildArgs3(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName3, toolName3, buildArgs3(ctx))
};
