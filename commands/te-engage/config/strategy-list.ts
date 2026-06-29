var serviceName10 = "engage_config";
var toolName10 = "query_strategy_list";
function buildArgs10(ctx) {
  const args = { projectId: ctx.num("project_id") };
  const configId = readOptionalString(ctx, "config_id");
  if (configId) args.configId = configId;
  const strategyUuidList = readOptionalJsonArray(ctx, "strategy_uuid_list");
  if (strategyUuidList !== void 0) args.strategyUuidList = strategyUuidList;
  return args;
}
var strategyList = {
  service: "engage",
  command: "+strategy_list",
  description: "List strategies under a project or config item.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "config_id", type: "string", required: false, desc: "Config item ID" },
    { name: "strategy_uuid_list", type: "json", required: false, desc: "Strategy UUID list as JSON array" }
  ],
  risk: "read",
  validate: (ctx) => {
    readOptionalJsonArray(ctx, "strategy_uuid_list");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName10, toolName10, buildArgs10(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName10, toolName10, buildArgs10(ctx))
};
