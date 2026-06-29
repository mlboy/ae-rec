var BASE_PATH2 = "/api/sandbox/agent/models";
var LIST_PATH = "/api/sandbox/models";
var listModels = {
  service: "agent",
  command: "+list-models",
  description: "List models visible to current user (personal / company / system)",
  flags: [
    {
      name: "scope",
      type: "string",
      required: false,
      desc: "Filter by scope: personal | company | system"
    }
  ],
  risk: "read",
  validate: (ctx) => {
    const scope = ctx.str("scope");
    if (scope && !["personal", "company", "system"].includes(scope)) {
      throw new Error("--scope must be personal, company, or system");
    }
  },
  dryRun: (ctx) => {
    const scope = ctx.str("scope");
    const params = new URLSearchParams();
    const current = process.env.TE_AGENT_CURRENT_MODEL_ID?.trim();
    if (scope) params.set("scope", scope);
    if (current) params.set("current", current);
    const qs = params.toString();
    return { method: "GET", url: `${LIST_PATH}${qs ? `?${qs}` : ""}` };
  },
  execute: async (ctx) => {
    const scope = ctx.str("scope");
    const params = new URLSearchParams();
    const current = process.env.TE_AGENT_CURRENT_MODEL_ID?.trim();
    if (scope) params.set("scope", scope);
    if (current) params.set("current", current);
    const qs = params.toString();
    return getFromMainApp(`${LIST_PATH}${qs ? `?${qs}` : ""}`);
  }
};
var addModel = {
  service: "agent",
  command: "+add-model",
  description: "Add a custom model (personal scope)",
  flags: [
    {
      name: "model-id",
      type: "string",
      required: true,
      desc: "Model identifier (e.g. gpt-4o)"
    },
    { name: "name", type: "string", required: true, desc: "Display name" },
    { name: "base-url", type: "string", required: true, desc: "API base URL" },
    { name: "api-key", type: "string", required: false, desc: "API key" },
    {
      name: "provider",
      type: "string",
      required: false,
      desc: "Provider name"
    },
    {
      name: "description",
      type: "string",
      required: false,
      desc: "Description"
    },
    {
      name: "context-length",
      type: "number",
      required: false,
      desc: "Context window length"
    }
  ],
  risk: "write",
  validate: (ctx) => {
    const baseUrl = ctx.str("baseUrl");
    try {
      new URL(baseUrl);
    } catch {
      throw new Error("--base-url must be a valid URL");
    }
  },
  dryRun: (ctx) => ({
    method: "POST",
    url: BASE_PATH2,
    body: {
      modelId: ctx.str("modelId"),
      displayName: ctx.str("name"),
      baseUrl: ctx.str("baseUrl"),
      apiKey: ctx.str("apiKey") || void 0,
      provider: ctx.str("provider") || void 0,
      description: ctx.str("description") || void 0,
      contextLength: ctx.num("contextLength") || void 0
    }
  }),
  execute: async (ctx) => {
    return postToMainApp(BASE_PATH2, {
      modelId: ctx.str("modelId"),
      displayName: ctx.str("name"),
      baseUrl: ctx.str("baseUrl"),
      apiKey: ctx.str("apiKey") || void 0,
      provider: ctx.str("provider") || void 0,
      description: ctx.str("description") || void 0,
      contextLength: ctx.num("contextLength") || void 0
    });
  }
};
var delModel = {
  service: "agent",
  command: "+del-model",
  description: "Delete a personal model",
  flags: [
    {
      name: "id",
      type: "string",
      required: true,
      desc: "Model record ID (CUID)"
    }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "DELETE",
    url: `${BASE_PATH2}?id=${encodeURIComponent(ctx.str("id"))}`
  }),
  execute: async (ctx) => {
    return deleteFromMainApp(
      `${BASE_PATH2}?id=${encodeURIComponent(ctx.str("id"))}`
    );
  }
};
var toggleModel = {
  service: "agent",
  command: "+toggle-model",
  description: "Enable or disable a model",
  flags: [
    {
      name: "id",
      type: "string",
      required: true,
      desc: "Model record ID (CUID)"
    },
    {
      name: "enabled",
      type: "boolean",
      required: true,
      desc: "true to enable, false to disable"
    }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "PATCH",
    url: BASE_PATH2,
    body: { id: ctx.str("id"), enabled: ctx.bool("enabled") }
  }),
  execute: async (ctx) => {
    return patchToMainApp(BASE_PATH2, {
      id: ctx.str("id"),
      enabled: ctx.bool("enabled")
    });
  }
};
