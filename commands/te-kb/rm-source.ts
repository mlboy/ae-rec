var API_PATH6 = "/agent/api/external/knowledge-bases/sources";
function buildBody5(ctx) {
  return {
    name: ctx.str("name"),
    displayName: ctx.str("display-name")
  };
}
var rmSource = {
  service: "kb",
  command: "+rm-source",
  description: "Delete a single source file inside a knowledge.",
  flags: [
    { name: "name", type: "string", required: true, desc: "Knowledge base name (looked up personal \u2192 company)" },
    { name: "display-name", type: "string", required: true, desc: "Source file display name as uploaded (e.g. kb-1780046712-foo.md)" }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "DELETE",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH6}`,
    body: buildBody5(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "DELETE", API_PATH6, {}, buildBody5(ctx))
};
