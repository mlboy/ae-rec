var API_PATH8 = "/agent/api/external/knowledge-bases/index";
function buildBody7(ctx) {
  const body = {};
  const sources = ctx.json("sources");
  if (sources) body.sources = sources;
  const locale = ctx.str("locale");
  if (locale) body.locale = locale;
  return body;
}
var kbIndex = {
  service: "kb",
  command: "+index",
  description: "List accessible knowledge bases and their index.md navigation maps via POST /agent/api/external/knowledge-bases/index. Call this first to see the layout, then use +grep to locate and +read to open pages.",
  flags: [
    {
      name: "sources",
      type: "json",
      required: false,
      desc: 'Optional JSON array of knowledge base refs to scope the index, e.g. [{"scope":"company","name":"engineering-handbook"}]. Omit to list all accessible knowledge bases.'
    },
    { name: "locale", type: "string", required: false, desc: "Optional locale: zh | en | ja | ko" }
  ],
  risk: "read",
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH8}`,
    body: buildBody7(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", API_PATH8, {}, buildBody7(ctx))
};
