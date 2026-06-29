var getProjectConfig = createMcpCommand({
  command: "+get_project_config",
  description: "Get project configuration details including timezone settings",
  flags: [
    { name: "project_id", type: "number", required: true, desc: "Project ID", alias: "p" }
  ],
  risk: "read",
  buildArgs: (ctx) => ({
    projectId: ctx.num("project_id")
  })
});
