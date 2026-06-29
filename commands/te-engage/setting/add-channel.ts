var serviceName24 = "engage_setting";
var toolName24 = "add_channel";
function buildArgs24(ctx) {
  return {
    projectId: ctx.num("project_id"),
    req: {
      projectId: ctx.num("project_id"),
      ...readRequiredJsonObject(ctx, "req")
    }
  };
}
var addChannel = {
  service: "engage",
  command: "+add_channel",
  description: "Create a new engage channel.",
  flags: [
    { name: "project_id", type: "number", required: true, alias: "p", desc: "Project ID" },
    { name: "req", type: "json", required: true, desc: "Channel creation request as JSON object" }
  ],
  risk: "write",
  validate: (ctx) => {
    readRequiredJsonObject(ctx, "req");
  },
  dryRun: (ctx) => buildMcpDryRun(ctx, serviceName24, toolName24, buildArgs24(ctx)),
  execute: async (ctx) => executeMcpCommand(ctx, serviceName24, toolName24, buildArgs24(ctx))
};
