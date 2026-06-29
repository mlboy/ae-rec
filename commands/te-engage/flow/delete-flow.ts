var serviceName11 = "engage_flow";
var toolName11 = "batch_delete_flow";
function buildArgs11(ctx) {
  return {
    projectId: ctx.num("project_id"),
    flowUuidList: readRequiredJsonArray(ctx, "flow_uuid_list")
  };
}
var deleteFlow = {
  service: "engage",
  command: "+delete_flow",
  description: "Batch delete flows.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "flow_uuid_list", type: "json", required: true, desc: "Flow UUID list as JSON array" }
  ],
  risk: "write",
  validate: (ctx) => {
    readRequiredJsonArray(ctx, "flow_uuid_list");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName11, toolName11, buildArgs11(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName11, toolName11, buildArgs11(ctx))
};
