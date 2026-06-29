var getResult = {
  service: "team",
  command: "+run-result",
  description: "Get the full result of a TeamRun (all steps and events).",
  flags: [
    { name: "id", type: "string", required: true, desc: "TeamRun ID" }
  ],
  risk: "read",
  dryRun: (ctx) => ({
    method: "GET",
    url: `${ctx.host().replace(/\/$/, "")}${BASE_RUN_PATH}/${ctx.str("id")}/result`
  }),
  execute: async (ctx) => kbApi(ctx, "GET", `${BASE_RUN_PATH}/${ctx.str("id")}/result`)
};
