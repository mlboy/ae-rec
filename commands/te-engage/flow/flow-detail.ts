var serviceName13 = "engage_flow";
var toolName13 = "query_flow_detail";
function buildArgs13(ctx) {
  return {
    projectId: ctx.num("project_id"),
    flowUuid: ctx.str("flow_uuid")
  };
}
var flowDetail = {
  service: "engage",
  command: "+flow_detail",
  description: "Get flow detail information.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "flow_uuid", type: "string", required: true, desc: "Flow UUID" }
  ],
  risk: "read",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName13, toolName13, buildArgs13(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName13, toolName13, buildArgs13(ctx))
};
