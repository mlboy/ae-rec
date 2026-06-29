var serviceName15 = "engage_flow";
var toolName15 = "query_flow_node_config_schema";
function buildArgs15(ctx) {
  return { nodeType: ctx.str("node_type") };
}
var flowNodeConfigSchema = {
  service: "engage",
  command: "+flow_node_config_schema",
  description: "Query the config schema for one flow node type.",
  flags: [{ name: "node_type", type: "string", required: true, desc: "Node type" }],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName15, toolName15, buildArgs15(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName15, toolName15, buildArgs15(ctx))
};
