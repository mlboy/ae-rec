var serviceName37 = "engage_task";
var toolName37 = "manage_task";
function buildArgs37(ctx) {
  const args = {
    projectId: ctx.num("project_id"),
    taskId: ctx.str("task_id"),
    action: ctx.str("action")
  };
  const reason = readOptionalString(ctx, "reason");
  if (reason) args.reason = reason;
  return args;
}
var manageTask = {
  service: "engage",
  command: "+manage_task",
  description: "Manage a task lifecycle action.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "task_id", type: "string", required: true, desc: "Task ID" },
    { name: "action", type: "string", required: true, desc: "Action to perform" },
    { name: "reason", type: "string", required: false, desc: "Reason for review actions" }
  ],
  risk: "write",
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName37, toolName37, buildArgs37(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName37, toolName37, buildArgs37(ctx))
};
