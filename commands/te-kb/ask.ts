var API_PATH11 = "/agent/api/external/knowledge-bases/ask";
var VALID_LOCALES = /* @__PURE__ */ new Set(["zh", "en", "ja", "ko"]);
var MIN_QUESTION_LEN = 1;
var MAX_QUESTION_LEN = 2e3;
var MIN_MAX_TURNS = 1;
var MAX_MAX_TURNS = 20;
function validateQuestion(question) {
  const len = question.length;
  if (len < MIN_QUESTION_LEN || len > MAX_QUESTION_LEN) {
    throw new Error(
      `Invalid --question length: ${len}. Must be between ${MIN_QUESTION_LEN} and ${MAX_QUESTION_LEN} characters.`
    );
  }
}
function validateLocale(locale) {
  if (locale && !VALID_LOCALES.has(locale)) {
    throw new Error(`Invalid --locale: ${locale}. Must be one of: zh | en | ja | ko`);
  }
}
function validateMaxTurns(maxTurns) {
  if (maxTurns !== 0 && (maxTurns < MIN_MAX_TURNS || maxTurns > MAX_MAX_TURNS)) {
    throw new Error(
      `Invalid --max-turns: ${maxTurns}. Must be between ${MIN_MAX_TURNS} and ${MAX_MAX_TURNS}.`
    );
  }
}
function buildBody10(ctx) {
  const body = {
    question: ctx.str("question")
  };
  const sources = ctx.json("sources");
  if (sources) body.sources = sources;
  const modelId = ctx.str("model-id");
  if (modelId) body.modelId = modelId;
  const maxTurns = ctx.num("max-turns");
  if (maxTurns) body.maxTurns = maxTurns;
  const locale = ctx.str("locale");
  if (locale) body.locale = locale;
  return body;
}
var ask = {
  service: "kb",
  command: "+ask",
  description: "Ask knowledge bases via LLM-powered retrieval (POST /agent/api/external/knowledge-bases/ask). Consumes platform tokens. Prefer +index -> +grep -> +read for deterministic, token-free lookup.",
  flags: [
    {
      name: "question",
      type: "string",
      required: true,
      alias: "q",
      desc: "Natural-language question (1-2000 characters). Required."
    },
    {
      name: "sources",
      type: "json",
      required: false,
      desc: 'Optional JSON array of knowledge base refs to scope the search, e.g. [{"scope":"company","name":"engineering-handbook"}]. Omit to search all accessible knowledge bases.'
    },
    {
      name: "model-id",
      type: "string",
      required: false,
      desc: "Optional LLM model ID (e.g. claude-sonnet-4-6). Omit to use the platform default model."
    },
    {
      name: "max-turns",
      type: "number",
      required: false,
      desc: "Optional agent turn limit (1-20, default 10 on server when omitted)."
    },
    { name: "locale", type: "string", required: false, desc: "Optional locale: zh | en | ja | ko" }
  ],
  risk: "read",
  validate: (ctx) => {
    validateQuestion(ctx.str("question"));
    validateLocale(ctx.str("locale"));
    validateMaxTurns(ctx.num("max-turns"));
  },
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${API_PATH11}`,
    body: buildBody10(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", API_PATH11, {}, buildBody10(ctx))
};
