function buildBody6(ctx) {
  return { input: ctx.str("input") };
}
var replyRun = {
  service: "team",
  command: "+run-reply",
  description: "Reply to a TeamRun that is in waiting_user state.",
  flags: [
    { name: "id", type: "string", required: true, desc: "TeamRun ID (must be in waiting_user state)" },
    { name: "input", type: "string", required: true, desc: "User reply content (1\u201350000 chars)" }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${BASE_RUN_PATH}/${ctx.str("id")}/reply`,
    body: buildBody6(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", `${BASE_RUN_PATH}/${ctx.str("id")}/reply`, {}, buildBody6(ctx))
};
