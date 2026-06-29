var BASE_PATH5 = "/api/sandbox/agent/automations";
var SCHEDULE_KINDS = ["hourly", "daily", "weekly", "monthly"];
var TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
var AUTOMATION_STATUSES = ["active", "paused"];
function optional(value) {
  const trimmed = value.trim();
  return trimmed ? trimmed : void 0;
}
function envOptional(name) {
  return optional(process.env[name] ?? "");
}
function readEnabled(ctx) {
  return readEnabledOptional(ctx) ?? true;
}
function readEnabledOptional(ctx) {
  const enabled = ctx.json("enabled");
  if (enabled === void 0) return void 0;
  if (typeof enabled !== "boolean") {
    throw new Error("--enabled \u5FC5\u987B\u662F true \u6216 false");
  }
  return enabled;
}
function buildSchedule(ctx) {
  const kind = optional(ctx.str("scheduleKind"));
  if (!kind) return void 0;
  if (kind === "hourly") {
    const minute = ctx.str("minute") ? ctx.num("minute") : void 0;
    return { kind, ...minute === void 0 ? {} : { minute } };
  }
  if (kind === "daily") return { kind, time: ctx.str("time") };
  if (kind === "weekly") {
    return { kind, time: ctx.str("time"), weekday: ctx.num("weekday") };
  }
  return {
    kind: "monthly",
    time: ctx.str("time"),
    dayOfMonth: ctx.num("dayOfMonth")
  };
}
function hasScheduleDetail(ctx) {
  return Boolean(
    optional(ctx.str("time")) || optional(ctx.str("minute")) || optional(ctx.str("weekday")) || optional(ctx.str("dayOfMonth"))
  );
}
function validateSchedule(ctx, required) {
  const cron = optional(ctx.str("cron"));
  const kind = optional(ctx.str("scheduleKind"));
  if (cron && kind) {
    throw new Error("--cron \u4E0E --schedule-kind \u53EA\u80FD\u4E8C\u9009\u4E00");
  }
  if (!cron && !kind) {
    if (required || hasScheduleDetail(ctx)) {
      throw new Error("\u5FC5\u987B\u63D0\u4F9B --cron \u6216 --schedule-kind");
    }
    return;
  }
  if (!kind) return;
  if (!SCHEDULE_KINDS.includes(kind)) {
    throw new Error("--schedule-kind \u5FC5\u987B\u662F hourly\u3001daily\u3001weekly \u6216 monthly");
  }
  const time = optional(ctx.str("time"));
  if (kind !== "hourly") {
    if (!time) throw new Error(`${kind} \u8C03\u5EA6\u5FC5\u987B\u63D0\u4F9B --time HH:mm`);
    if (!TIME_RE.test(time)) throw new Error("--time \u683C\u5F0F\u5FC5\u987B\u662F HH:mm");
  }
  if (kind === "hourly" && ctx.str("minute")) {
    const minute = ctx.num("minute");
    if (!Number.isInteger(minute) || minute < 0 || minute > 59) {
      throw new Error("--minute \u5FC5\u987B\u662F 0-59 \u7684\u6574\u6570");
    }
  }
  if (kind === "weekly") {
    const weekday = ctx.num("weekday");
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      throw new Error("--weekday \u5FC5\u987B\u662F 0-6 \u7684\u6574\u6570\uFF0C0 \u8868\u793A\u5468\u65E5");
    }
  }
  if (kind === "monthly") {
    const dayOfMonth = ctx.num("dayOfMonth");
    if (!Number.isInteger(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 28) {
      throw new Error("--day-of-month \u5FC5\u987B\u662F 1-28 \u7684\u6574\u6570");
    }
  }
}
function buildCreateBody(ctx) {
  const explicitAgentId = optional(ctx.str("agentId"));
  const explicitAgentName = optional(ctx.str("agentName"));
  const agentId = explicitAgentId ?? (explicitAgentName ? void 0 : envOptional("TE_AGENT_CURRENT_AGENT_ID"));
  const conversationId = optional(ctx.str("conversationId")) ?? envOptional("TE_AGENT_CONVERSATION_ID");
  const model = optional(ctx.str("model")) ?? envOptional("TE_AGENT_CURRENT_MODEL_ID");
  const enabled = readEnabled(ctx);
  return {
    name: ctx.str("name"),
    message: ctx.str("message"),
    agentId,
    agentName: explicitAgentName,
    conversationId,
    cronExpression: optional(ctx.str("cron")),
    schedule: buildSchedule(ctx),
    triggerType: "scheduled",
    model,
    status: enabled ? "active" : "paused"
  };
}
function buildListPath(ctx) {
  const params = new URLSearchParams();
  const q = optional(ctx.str("q"));
  const status = optional(ctx.str("status"));
  const limit = optional(ctx.str("limit"));
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (limit) params.set("limit", String(ctx.num("limit")));
  const query = params.toString();
  return query ? `${BASE_PATH5}?${query}` : BASE_PATH5;
}
function validateList(ctx) {
  const status = optional(ctx.str("status"));
  if (status && !AUTOMATION_STATUSES.includes(status)) {
    throw new Error("--status \u5FC5\u987B\u662F active \u6216 paused");
  }
  if (ctx.str("limit")) {
    const limit = ctx.num("limit");
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      throw new Error("--limit \u5FC5\u987B\u662F 1-10000 \u7684\u6574\u6570");
    }
  }
}
function buildUpdateBody(ctx) {
  const enabled = readEnabledOptional(ctx);
  const body = {};
  const name = optional(ctx.str("name"));
  const message = optional(ctx.str("message"));
  const cron = optional(ctx.str("cron"));
  const schedule = buildSchedule(ctx);
  if (name) body.name = name;
  if (message !== void 0) body.message = message;
  if (enabled !== void 0) body.status = enabled ? "active" : "paused";
  if (cron) body.cronExpression = cron;
  if (schedule) body.schedule = schedule;
  return body;
}
function validateUpdate(ctx) {
  validateSchedule(ctx, false);
  if (!Object.keys(buildUpdateBody(ctx)).length) {
    throw new Error("\u81F3\u5C11\u63D0\u4F9B\u4E00\u4E2A\u66F4\u65B0\u5B57\u6BB5");
  }
}
var scheduleFlags = [
  {
    name: "cron",
    type: "string",
    required: false,
    desc: "Cron expression for supported hourly/daily/weekly/monthly schedules"
  },
  {
    name: "schedule-kind",
    type: "string",
    required: false,
    desc: "hourly | daily | weekly | monthly"
  },
  {
    name: "time",
    type: "string",
    required: false,
    desc: "Time in HH:mm for daily/weekly/monthly"
  },
  {
    name: "minute",
    type: "number",
    required: false,
    desc: "Minute 0-59 for hourly schedules"
  },
  {
    name: "weekday",
    type: "number",
    required: false,
    desc: "Weekday 0-6 for weekly schedules; 0 is Sunday"
  },
  {
    name: "day-of-month",
    type: "number",
    required: false,
    desc: "Day 1-28 for monthly schedules"
  }
];
var listAutomations = {
  service: "agent",
  command: "+list-automations",
  description: "List current user's Agent automation tasks",
  flags: [
    {
      name: "q",
      type: "string",
      required: false,
      desc: "Keyword for automation name or instruction"
    },
    {
      name: "status",
      type: "string",
      required: false,
      desc: "active | paused"
    },
    {
      name: "limit",
      type: "number",
      required: false,
      desc: "Maximum number of automations to return, 1-10000"
    }
  ],
  risk: "read",
  validate: validateList,
  dryRun: (ctx) => ({
    method: "GET",
    url: buildListPath(ctx)
  }),
  execute: async (ctx) => getFromMainApp(buildListPath(ctx))
};
var createAutomation = {
  service: "agent",
  command: "+create-automation",
  description: "Create an Agent automation task",
  flags: [
    {
      name: "name",
      type: "string",
      required: true,
      desc: "Automation task name"
    },
    {
      name: "message",
      type: "string",
      required: true,
      desc: "Instruction sent to the Agent"
    },
    {
      name: "agent-id",
      type: "string",
      required: false,
      desc: "Agent ID; defaults to current conversation Agent"
    },
    {
      name: "agent-name",
      type: "string",
      required: false,
      desc: "Agent name; use only after +list-agents discovery"
    },
    {
      name: "model",
      type: "string",
      required: false,
      desc: "Model record ID; defaults to current selected model"
    },
    {
      name: "enabled",
      type: "boolean",
      required: false,
      desc: "Whether to enable the automation immediately; defaults to true"
    },
    {
      name: "conversation-id",
      type: "string",
      required: false,
      desc: "Conversation ID fallback for resolving current Agent"
    },
    ...scheduleFlags
  ],
  risk: "write",
  validate: (ctx) => {
    if (ctx.str("agentId") && ctx.str("agentName")) {
      throw new Error("--agent-id \u4E0E --agent-name \u53EA\u80FD\u4E8C\u9009\u4E00");
    }
    validateSchedule(ctx, true);
  },
  dryRun: (ctx) => ({
    method: "POST",
    url: BASE_PATH5,
    body: buildCreateBody(ctx)
  }),
  execute: async (ctx) => postToMainApp(BASE_PATH5, buildCreateBody(ctx))
};
var updateAutomation = {
  service: "agent",
  command: "+update-automation",
  description: "Update an Agent automation task",
  flags: [
    {
      name: "id",
      type: "string",
      required: true,
      desc: "Automation task ID from +list-automations"
    },
    {
      name: "name",
      type: "string",
      required: false,
      desc: "New automation task name"
    },
    {
      name: "message",
      type: "string",
      required: false,
      desc: "New instruction sent to the Agent"
    },
    {
      name: "enabled",
      type: "boolean",
      required: false,
      desc: "true to enable, false to pause"
    },
    ...scheduleFlags
  ],
  risk: "write",
  validate: validateUpdate,
  dryRun: (ctx) => ({
    method: "PATCH",
    url: `${BASE_PATH5}/${encodeURIComponent(ctx.str("id"))}`,
    body: buildUpdateBody(ctx)
  }),
  execute: async (ctx) => patchToMainApp(
    `${BASE_PATH5}/${encodeURIComponent(ctx.str("id"))}`,
    buildUpdateBody(ctx)
  )
};
