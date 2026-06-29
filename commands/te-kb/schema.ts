var API_PATH7 = "/agent/api/external/knowledge-bases/schema";
function buildBody6(ctx) {
  const body = {
    name: ctx.str("name")
  };
  if (ctx.bool("force")) body.force = true;
  const model = ctx.str("model");
  if (model) body.model = model;
  return body;
}
var schema = {
  service: "kb",
  command: "+schema",
  description: "Generate the compile schema for a knowledge base via POST /agent/api/external/knowledge-bases/schema.",
  flags: [
    { name: "name", type: "string", required: true, desc: "Knowledge base name (looked up personal \u2192 company)" },
    { name: "force", type: "boolean", required: false, desc: "Preempt generation even when status is `generating` (use only for stuck recovery)" },
    { name: "model", type: "string", required: false, desc: "Optional model displayName to use for schema generation" }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH7}`,
    body: buildBody6(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", API_PATH7, {}, buildBody6(ctx))
};
