var API_PATH = "/agent/api/external/knowledge-bases/query";
function buildBody(ctx) {
  return {
    query: ctx.str("query"),
    sources: ctx.json("sources")
  };
}
var query = {
  service: "kb",
  command: "+query",
  description: "Query knowledge.",
  flags: [
    { name: "query", type: "string", required: true, alias: "q", desc: "Natural language question to query against the knowledge bases" },
    { name: "sources", type: "json", required: true, desc: 'JSON array of knowledge base refs, e.g. [{"scope":"company","name":"engineering-handbook"}]' }
  ],
  risk: "read",
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH}`,
    body: buildBody(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", API_PATH, {}, buildBody(ctx))
};
