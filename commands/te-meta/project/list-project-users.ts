var listProjectUsers = createMcpCommand({
  command: "+list_project_users",
  description: "Get all project members",
  flags: [
    { name: "project_id", type: "number", required: true, desc: "Project ID", alias: "p" }
  ],
  risk: "read",
  buildArgs: (ctx) => ({
    projectId: ctx.num("project_id")
  })
});
