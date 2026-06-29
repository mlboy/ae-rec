function createMcpCommand(config) {
  const toolName = config.command.slice(1);
  const mcpService = config.mcpService || "analysis";
  return {
    service: "analysis",
    command: config.command,
    description: config.description,
    flags: config.flags,
    risk: config.risk,
    validate: config.validate,
    dryRun: (ctx) => ({
      method: "tools/call",
      url: resolveMcpUrl(ctx.mcpUrl(), ctx.host(), mcpService),
      body: {
        name: toolName,
        arguments: config.buildArgs(ctx)
      }
    }),
    execute: async (ctx) => {
      const url = resolveMcpUrl(ctx.mcpUrl(), ctx.host(), mcpService);
      const result = await callMcpTool(url, toolName, config.buildArgs(ctx), ctx.host());
      return parseMcpResult(result);
    }
  };
}
function optionalString(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : value;
}
function optionalNumber(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : Number(value);
}
function optionalBoolean(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : ctx.bool(name);
}
function optionalJson(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : ctx.json(name);
}
function optionalJsonString(ctx, name) {
  const value = optionalJson(ctx, name);
  return value === void 0 ? void 0 : JSON.stringify(value);
}
function requiredJsonString(ctx, name) {
  return JSON.stringify(ctx.json(name));
}
function clusterQueryFlags(scopeDesc) {
  if (!isGlobalQueryModeEnabled()) {
    return [];
  }
  return [
    { name: "cluster_query_scope", type: "string", required: false, desc: scopeDesc },
    { name: "slave_cluster_id", type: "string", required: false, desc: "Slave cluster ID. Required when cluster_query_scope=SLAVE. Use +list_query_clusters first to choose this value." }
  ];
}
function optionalClusterQueryArgs(ctx) {
  if (!isGlobalQueryModeEnabled()) {
    return {};
  }
  return {
    clusterQueryScope: optionalString(ctx, "cluster_query_scope"),
    slaveClusterId: optionalString(ctx, "slave_cluster_id")
  };
}
var DEFAULT_QUERY_LIMIT = 1e3;
var MAX_QUERY_LIMIT = 1e4;
function assertLimitWithinCap(value, flagName) {
  if (value === void 0) return;
  if (!Number.isInteger(value) || value < 1 || value > MAX_QUERY_LIMIT) {
    throw new Error(`--${flagName} must be an integer between 1 and ${MAX_QUERY_LIMIT} (got: ${value}).`);
  }
}
function extractTrailingSqlLimit(sql) {
  const m = sql.match(/\blimit\s+(\d+)(?:\s*,\s*(\d+))?(?:\s+offset\s+\d+)?\s*;?\s*$/i);
  if (!m) return void 0;
  return m[2] !== void 0 ? Number(m[2]) : Number(m[1]);
}
function findSqlInQp(qp) {
  let found;
  const visit = (v) => {
    if (found !== void 0) return;
    if (typeof v === "string") {
      if (/\bselect\b/i.test(v) && /\bfrom\b/i.test(v)) found = v;
      return;
    }
    if (Array.isArray(v)) {
      v.forEach(visit);
      return;
    }
    if (v && typeof v === "object") {
      Object.values(v).forEach(visit);
    }
  };
  visit(qp);
  return found;
}
function assertSqlLimitConsistent(qp, providedLimit) {
  if (providedLimit === void 0) return;
  const sql = findSqlInQp(qp);
  if (sql === void 0) return;
  const sqlLimit = extractTrailingSqlLimit(sql);
  if (sqlLimit === void 0) return;
  if (sqlLimit !== providedLimit) {
    throw new Error(
      `Conflicting row limits: SQL "LIMIT ${sqlLimit}" != --limit ${providedLimit}. For model_type=sql, omit LIMIT from the SQL and use --limit, or keep the two equal.`
    );
  }
}
function resolveSqlAwareLimit(providedLimit, modelType, qp) {
  if (providedLimit !== void 0) return providedLimit;
  if (modelType === "sql") {
    const sql = findSqlInQp(qp);
    if (sql !== void 0 && extractTrailingSqlLimit(sql) !== void 0) return void 0;
  }
  return DEFAULT_QUERY_LIMIT;
}
