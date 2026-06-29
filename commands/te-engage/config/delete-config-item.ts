var serviceName7 = "engage_config";
var toolName7 = "delete_config_item";
function buildArgs7(ctx) {
  return {
    projectId: ctx.num("project_id"),
    configId: ctx.str("config_id"),
    openId: ctx.str("open_id")
  };
}
var deleteConfigItem = {
  service: "engage",
  command: "+delete_config_item",
  description: "Delete a config item.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "config_id", type: "string", required: true, desc: "Config item ID" },
    { name: "open_id", type: "string", required: true, desc: "Operator open ID" }
  ],
  risk: "write",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName7, toolName7, buildArgs7(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName7, toolName7, buildArgs7(ctx))
};
