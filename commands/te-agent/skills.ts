var BASE_PATH4 = "/api/sandbox/agent/skills";
async function resolveInstructions(raw) {
  if (raw === "@-") {
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const text = Buffer.concat(chunks).toString("utf8").trim();
    if (!text) throw new Error("stdin is empty; cannot read instructions");
    return text;
  }
  return raw;
}
var listSkills = {
  service: "agent",
  command: "+list-skills",
  description: "List Skills visible to current user",
  flags: [
    { name: "scope", type: "string", required: false, desc: "Filter by scope: personal | company | system" }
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
    const qs = scope ? `?scope=${encodeURIComponent(scope)}` : "";
    return { method: "GET", url: `${BASE_PATH4}${qs}` };
  },
  execute: async (ctx) => {
    const scope = ctx.str("scope");
    const qs = scope ? `?scope=${encodeURIComponent(scope)}` : "";
    return getFromMainApp(`${BASE_PATH4}${qs}`);
  }
};
var addSkill = {
  service: "agent",
  command: "+add-skill",
  description: "Create a custom Skill (personal scope)",
  flags: [
    { name: "name", type: "string", required: true, desc: "Skill name (1-80 chars)" },
    { name: "description", type: "string", required: true, desc: "Skill description" },
    { name: "instructions", type: "string", required: true, desc: "Skill instructions (use @- to read from stdin)" },
    { name: "display-name", type: "string", required: false, desc: "Display name (max 100)" }
  ],
  risk: "write",
  validate: (ctx) => {
    const name = ctx.str("name");
    if (name.length < 1 || name.length > 80) {
      throw new Error("--name length must be between 1 and 80");
    }
  },
  dryRun: (ctx) => ({
    method: "POST",
    url: BASE_PATH4,
    body: {
      name: ctx.str("name"),
      description: ctx.str("description"),
      instructions: ctx.str("instructions") === "@-" ? "(from stdin)" : ctx.str("instructions"),
      displayName: ctx.str("displayName") || void 0
    }
  }),
  execute: async (ctx) => {
    const instructions = await resolveInstructions(ctx.str("instructions"));
    return postToMainApp(BASE_PATH4, {
      name: ctx.str("name"),
      description: ctx.str("description"),
      instructions,
      displayName: ctx.str("displayName") || void 0
    });
  }
};
var delSkill = {
  service: "agent",
  command: "+del-skill",
  description: "Delete a personal Skill (physical delete)",
  flags: [
    { name: "id", type: "string", required: true, desc: "Skill record ID (CUID)" }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "DELETE",
    url: `${BASE_PATH4}?id=${encodeURIComponent(ctx.str("id"))}`
  }),
  execute: async (ctx) => {
    return deleteFromMainApp(`${BASE_PATH4}?id=${encodeURIComponent(ctx.str("id"))}`);
  }
};
var toggleSkill = {
  service: "agent",
  command: "+toggle-skill",
  description: "Enable or disable a Skill",
  flags: [
    { name: "id", type: "string", required: true, desc: "Skill record ID (CUID)" },
    { name: "enabled", type: "boolean", required: true, desc: "true to enable, false to disable" }
  ],
  risk: "write",
  dryRun: (ctx) => ({
    method: "PATCH",
    url: BASE_PATH4,
    body: { id: ctx.str("id"), enabled: ctx.bool("enabled") }
  }),
  execute: async (ctx) => {
    return patchToMainApp(BASE_PATH4, {
      id: ctx.str("id"),
      enabled: ctx.bool("enabled")
    });
  }
};
