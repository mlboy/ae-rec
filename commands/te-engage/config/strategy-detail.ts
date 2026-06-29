var serviceName9 = "engage_config";
var toolName9 = "query_strategy_detail";
function buildArgs9(ctx) {
  return {
    projectId: ctx.num("project_id"),
    configId: ctx.str("config_id"),
    strategyUuid: ctx.str("strategy_uuid")
  };
}
var strategyDetail = {
  service: "engage",
  command: "+strategy_detail",
  description: "Get one strategy detail.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "config_id", type: "string", required: true, desc: "Config item ID" },
    { name: "strategy_uuid", type: "string", required: true, desc: "Strategy UUID" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName9, toolName9, buildArgs9(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName9, toolName9, buildArgs9(ctx))
};
