var serviceName2 = "engage_config";
var toolName2 = "query_config_item_detail";
function buildArgs2(ctx) {
  return {
    projectId: ctx.num("project_id"),
    configId: ctx.str("config_id")
  };
}
var configItemDetail = {
  service: "engage",
  command: "+config_item_detail",
  description: "Get config item detail.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "config_id", type: "string", required: true, desc: "Config item ID" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName2, toolName2, buildArgs2(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName2, toolName2, buildArgs2(ctx))
};
