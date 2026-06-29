var serviceName22 = "engage_flow";
var toolName22 = "validate_flow_node_config";
function buildArgs22(ctx) {
  return {
    nodeType: ctx.str("node_type"),
    config: ctx.str("config"),
    operationMode: ctx.str("operation_mode")
  };
}
var validateFlowNodeConfig = {
  service: "engage",
  command: "+validate_flow_node_config",
  description: "Validate one node config before save_flow.",
  flags: [
    { name: "node_type", type: "string", required: true, desc: "Node type" },
    { name: "config", type: "string", required: true, desc: "Node config JSON string" },
    { name: "operation_mode", type: "string", required: true, desc: "Validation mode" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName22, toolName22, buildArgs22(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName22, toolName22, buildArgs22(ctx))
};
