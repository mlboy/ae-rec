var AI_GEN_PATH = `${BASE_TEAM_PATH}/ai-generate`;
function buildBody3(ctx) {
  const body = { prompt: ctx.str("prompt") };
  const model = ctx.str("model");
  if (model) body.model = model;
  return body;
}
var aiGenerate = {
  service: "team",
  command: "+ai-generate",
  description: "Use AI to generate a team config draft from a goal description.",
  flags: [
    { name: "prompt", type: "string", required: true, desc: "Team goal description (1\u20132000 chars)" },
    { name: "model", type: "string", required: false, desc: "Model ID to use for generation" }
  ],
  risk: "read",
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${AI_GEN_PATH}`,
    body: buildBody3(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", AI_GEN_PATH, {}, buildBody3(ctx))
};
