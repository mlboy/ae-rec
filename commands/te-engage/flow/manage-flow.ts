var serviceName19 = "engage_flow";
var toolName19 = "batch_manage_flow";
function buildArgs19(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    action: ctx.str("action")
  };
  const flowList2 = readOptionalJsonArray(ctx, "flow_list");
  if (flowList2 !== void 0) args.flowList = flowList2;
  const pauseFlowList = readOptionalJsonArray(ctx, "pause_flow_list");
  if (pauseFlowList !== void 0) args.pauseFlowList = pauseFlowList;
  const flowIdList = readOptionalJsonArray(ctx, "flow_id_list");
  if (flowIdList !== void 0) args.flowIdList = flowIdList;
  const reason = readOptionalString(ctx, "reason");
  if (reason) args.reason = reason;
  return args;
}
var manageFlow = {
  service: "engage",
  command: "+manage_flow",
  description: "Batch manage flows with one unified command.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "action", type: "string", required: true, desc: "Action type" },
    { name: "flow_list", type: "json", required: false, desc: "Flow approval list as JSON array" },
    { name: "pause_flow_list", type: "json", required: false, desc: "Pause flow list as JSON array" },
    { name: "flow_id_list", type: "json", required: false, desc: "Flow ID list as JSON array" },
    { name: "reason", type: "string", required: false, desc: "Reason for review actions" }
  ],
  risk: "write",
  validate: (ctx) => {
    const action = ctx.str("action");
    if (["approve", "deny", "cancel"].includes(action)) {
      readRequiredJsonArray(ctx, "flow_list");
    }
    if (action === "pause") {
      readRequiredJsonArray(ctx, "pause_flow_list");
    }
    if (["recover", "end"].includes(action)) {
      readRequiredJsonArray(ctx, "flow_id_list");
    }
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName19, toolName19, buildArgs19(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName19, toolName19, buildArgs19(ctx))
};
