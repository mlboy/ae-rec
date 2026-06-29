var BASE_PATH = "/api/sandbox/agent/agents";
function buildQuery(ctx) {
  const params = new URLSearchParams();
  const scope = ctx.str("scope");
  const q = ctx.str("q");
  if (scope) params.set("scope", scope);
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}
var listAgents = {
  service: "agent",
  command: "+list-agents",
  description: "List Agents visible to current user",
  flags: [
    {
      name: "scope",
      type: "string",
      required: false,
      desc: "Filter by scope: personal | company | system"
    },
    {
      name: "q",
      type: "string",
      required: false,
      desc: "Search by Agent name or description"
    }
  ],
  risk: "read",
  validate: (ctx) => {
    const scope = ctx.str("scope");
    if (scope && !["personal", "company", "system"].includes(scope)) {
      throw new Error("--scope \u5FC5\u987B\u662F personal\u3001company \u6216 system");
    }
  },
  dryRun: (ctx) => ({ method: "GET", url: `${BASE_PATH}${buildQuery(ctx)}` }),
  execute: async (ctx) => getFromMainApp(`${BASE_PATH}${buildQuery(ctx)}`)
};
