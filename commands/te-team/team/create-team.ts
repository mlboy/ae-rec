var VALID_SCOPES = /* @__PURE__ */ new Set(["personal", "company"]);
function buildBody(ctx) {
  const body = {
    name: ctx.str("name"),
    config: ctx.json("config")
  };
  const description = ctx.str("description");
  if (description) body.description = description;
  const scope = ctx.str("scope");
  if (scope) body.scope = scope;
  const enabled = ctx.json("enabled");
  if (enabled !== void 0) body.enabled = enabled;
  return body;
}
var createTeam = {
  service: "team",
  command: "+create",
  description: "Create a new AI agent team.",
  flags: [
    { name: "name", type: "string", required: true, desc: "Team name (1\u2013100 chars)" },
    { name: "config", type: "json", required: true, desc: "TeamConfig JSON object" },
    { name: "description", type: "string", required: false, desc: "Team description (\u22642000 chars)" },
    { name: "scope", type: "string", required: false, desc: "personal (default) | company" },
    { name: "enabled", type: "boolean", required: false, desc: "Whether enabled, default true" }
  ],
  risk: "write",
  validate: (ctx) => {
    const scope = ctx.str("scope");
    if (scope && !VALID_SCOPES.has(scope)) {
      throw new Error(`Invalid --scope: ${scope}. Must be personal | company`);
    }
  },
  dryRun: (ctx) => ({
    method: "POST",
    url: `${ctx.host().replace(/\/$/, "")}${BASE_TEAM_PATH}`,
    body: buildBody(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "POST", BASE_TEAM_PATH, {}, buildBody(ctx))
};
