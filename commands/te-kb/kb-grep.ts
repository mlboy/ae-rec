var API_PATH9 = "/agent/api/external/knowledge-bases/grep";
function buildBody8(ctx) {
  const body = {
    query: ctx.str("query")
  };
  const sources = ctx.json("sources");
  if (sources) body.sources = sources;
  const topK = ctx.num("top-k");
  if (topK) body.topK = topK;
  const locale = ctx.str("locale");
  if (locale) body.locale = locale;
  return body;
}
var kbGrep = {
  service: "kb",
  command: "+grep",
  description: "Keyword-search knowledge base pages via POST /agent/api/external/knowledge-bases/grep. Returns matched lines with path, line number, breadcrumb and context snippet. Use +read to open a page returned here.",
  flags: [
    {
      name: "query",
      type: "string",
      required: true,
      alias: "q",
      desc: "Keywords to search across the knowledge bases"
    },
    {
      name: "sources",
      type: "json",
      required: false,
      desc: 'Optional JSON array of knowledge base refs to scope the search, e.g. [{"scope":"company","name":"engineering-handbook"}]. Omit to search all accessible knowledge bases.'
    },
    { name: "top-k", type: "number", required: false, desc: "Max number of hits to return (1-10000, default 10)" },
    { name: "locale", type: "string", required: false, desc: "Optional locale: zh | en | ja | ko" }
  ],
  risk: "read",
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH9}`,
    body: buildBody8(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", API_PATH9, {}, buildBody8(ctx))
};
