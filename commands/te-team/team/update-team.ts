var VALID_SCOPES2 = /* @__PURE__ */ new Set(["personal", "company"]);
function buildBody2(ctx) {
  const body = {};
  const name = ctx.str("name");
  if (name) body.name = name;
  const config = ctx.json("config");
  if (config !== void 0) body.config = config;
  const description = ctx.str("description");
  if (description) body.description = description;
  const scope = ctx.str("scope");
  if (scope) body.scope = scope;
  const enabled = ctx.json("enabled");
  if (enabled !== void 0) body.enabled = enabled;
  return body;
}
var updateTeam = {
  service: "team",
  command: "+update",
  description: "Update an existing team (PATCH \u2014 only provided fields are changed).",
  flags: [
    { name: "id", type: "string", required: true, desc: "Team ID" },
    { name: "name", type: "string", required: false, desc: "New team name" },
    { name: "config", type: "json", required: false, desc: "New TeamConfig JSON" },
    { name: "description", type: "string", required: false, desc: "New description" },
    { name: "scope", type: "string", required: false, desc: "personal | company" },
    { name: "enabled", type: "boolean", required: false, desc: "Whether enabled" }
  ],
  risk: "write",
  validate: (ctx) => {
    const scope = ctx.str("scope");
    if (scope && !VALID_SCOPES2.has(scope)) {
      throw new Error(`Invalid --scope: ${scope}. Must be personal | company`);
    }
  },
  dryRun: (ctx) => ({
    method: "PATCH",
    url: `${ctx.host().replace(/\/$/, "")}${BASE_TEAM_PATH}/${ctx.str("id")}`,
    body: buildBody2(ctx)
  }),
  execute: async (ctx) => kbApi(ctx, "PATCH", `${BASE_TEAM_PATH}/${ctx.str("id")}`, {}, buildBody2(ctx))
};
