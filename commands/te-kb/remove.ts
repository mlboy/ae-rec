var API_PATH4 = "/agent/api/external/knowledge-bases";
function buildBody3(ctx) {
  return { name: ctx.str("name") };
}
var remove = {
  service: "kb",
  command: "+remove",
  description: "Delete an entire knowledge.",
  flags: [
    { name: "name", type: "string", required: true, desc: "Knowledge base name to delete" }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "DELETE",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH4}`,
    body: buildBody3(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "DELETE", API_PATH4, {}, buildBody3(ctx))
};
