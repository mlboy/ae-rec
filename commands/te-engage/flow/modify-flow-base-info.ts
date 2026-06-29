var serviceName20 = "engage_flow";
var toolName20 = "modify_flow_base_info";
function buildArgs20(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    flowUuid: ctx.str("flow_uuid")
  };
  const flowName = readOptionalString(ctx, "flow_name");
  if (flowName) args.flowName = flowName;
  const flowDesc = readOptionalString(ctx, "flow_desc");
  if (flowDesc) args.flowDesc = flowDesc;
  const groupId = readOptionalNumber(ctx, "group_id");
  if (groupId !== void 0) args.groupId = groupId;
  return args;
}
var modifyFlowBaseInfo = {
  service: "engage",
  command: "+modify_flow_base_info",
  description: "Modify the basic information of a flow canvas.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "flow_uuid", type: "string", required: true, desc: "Flow UUID" },
    { name: "flow_name", type: "string", required: false, desc: "New flow name" },
    { name: "flow_desc", type: "string", required: false, desc: "New flow description" },
    { name: "group_id", type: "number", required: false, desc: "New group ID" }
  ],
  risk: "write",
  validate: (ctx) => {
    requireAnyFlag(ctx, ["flow_name", "flow_desc", "group_id"]);
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName20, toolName20, buildArgs20(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName20, toolName20, buildArgs20(ctx))
};
