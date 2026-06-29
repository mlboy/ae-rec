var API_PATH3 = "/agent/api/external/knowledge-bases/compile";
var VALID_MODES = /* @__PURE__ */ new Set(["incremental", "full"]);
function getMode(ctx) {
  const mode = ctx.str("mode") || "incremental";
  if (!VALID_MODES.has(mode)) {
    throw new Error(`Invalid --mode: ${mode}. Must be one of: incremental | full`);
  }
  return mode;
}
function buildBody2(ctx) {
  return {
    name: ctx.str("name"),
    mode: getMode(ctx)
  };
}
var compile = {
  service: "kb",
  command: "+compile",
  description: "Compile a knowledge.",
  flags: [
    { name: "name", type: "string", required: true, desc: "Knowledge base name" },
    { name: "mode", type: "string", required: false, default: "incremental", desc: "Compile mode: incremental | full (default: incremental)" }
  ],
  risk: "write",
  validate: (ctx) => {
    getMode(ctx);
  },
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH3}`,
    body: buildBody2(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", API_PATH3, {}, buildBody2(ctx))
};
