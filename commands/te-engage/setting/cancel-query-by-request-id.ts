var serviceName26 = "engage_setting";
var toolName26 = "cancel_query_by_request_id";
function buildArgs26(ctx) {
  return { requestId: ctx.str("request_id") };
}
var cancelQueryByRequestId = {
  service: "engage",
  command: "+cancel_query_by_request_id",
  description: "Cancel a running report query by request ID.",
  flags: [{ name: "request_id", type: "string", required: true, desc: "Request ID to cancel" }],
  risk: "write",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName26, toolName26, buildArgs26(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName26, toolName26, buildArgs26(ctx))
};
