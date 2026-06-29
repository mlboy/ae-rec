var listTeams = {
  service: "team",
  command: "+list",
  description: "List all teams visible to the current user.",
  flags: [],
  risk: "read",
  dryRun: (ctx) => ({ method: "GET", url: `${ctx.host().replace(/\/$/, "")}${BASE_TEAM_PATH}` }),
  execute: async (ctx) => kbApi(ctx, "GET", BASE_TEAM_PATH)
};
