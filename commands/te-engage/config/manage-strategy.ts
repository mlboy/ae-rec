var serviceName8 = "engage_config";
var toolName8 = "batch_manage_strategy";
function buildArgs8(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    configId: ctx.str("config_id"),
    action: ctx.str("action")
  };
  const strategyUuidList = readOptionalJsonArray(ctx, "strategy_uuid_list");
  if (strategyUuidList !== void 0) args.strategyUuidList = strategyUuidList;
  const strategyList2 = readOptionalJsonArray(ctx, "strategy_list");
  if (strategyList2 !== void 0) args.strategyList = strategyList2;
  const reason = readOptionalString(ctx, "reason");
  if (reason) args.reason = reason;
  return args;
}
var manageStrategy = {
  service: "engage",
  command: "+manage_strategy",
  description: "Batch manage config strategies.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "config_id", type: "string", required: true, desc: "Config item ID" },
    { name: "action", type: "string", required: true, desc: "Action type" },
    { name: "strategy_uuid_list", type: "json", required: false, desc: "Strategy UUID list as JSON array" },
    { name: "strategy_list", type: "json", required: false, desc: "Strategy review list as JSON array" },
    { name: "reason", type: "string", required: false, desc: "Reason for approval actions" }
  ],
  risk: "write",
  validate: (ctx) => {
    const action = ctx.str("action");
    if (["online", "offline", "suspend", "delete"].includes(action)) {
      readRequiredJsonArray(ctx, "strategy_uuid_list");
    }
    if (["approve", "deny", "cancel"].includes(action)) {
      readRequiredJsonArray(ctx, "strategy_list");
    }
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName8, toolName8, buildArgs8(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName8, toolName8, buildArgs8(ctx))
};
