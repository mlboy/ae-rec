function buildMcpDryRun(ctx, serviceName46, toolName46, args) {
  const host = ctx.host();
  return {
    method: "MCP tools/call",
    url: resolveMcpUrl(ctx.mcpUrl(), host, serviceName46),
    body: {
      serviceName: serviceName46,
      toolName: toolName46,
      arguments: args
    }
  };
}
async function executeMcpCommand(ctx, serviceName46, toolName46, args) {
  const host = ctx.host();
  const mcpUrl = resolveMcpUrl(ctx.mcpUrl(), host, serviceName46);
  const result = await callMcpTool(mcpUrl, toolName46, args, host);
  return parseMcpResult(result);
}
function hasFlag(ctx, name) {
  return ctx.str(name) !== "";
}
function readOptionalString(ctx, name) {
  const value = ctx.str(name);
  return value === "" ? void 0 : value;
}
function readOptionalNumber(ctx, name) {
  return hasFlag(ctx, name) ? ctx.num(name) : void 0;
}
function readOptionalBoolean(ctx, name) {
  return hasFlag(ctx, name) ? ctx.bool(name) : void 0;
}
function readOptionalJsonArray(ctx, name) {
  const value = ctx.json(name);
  if (value === void 0) return void 0;
  if (!Array.isArray(value)) {
    throw new Error(`Flag --${name} must be a JSON array`);
  }
  return value;
}
function readRequiredJsonArray(ctx, name, minLength = 1) {
  const value = readOptionalJsonArray(ctx, name);
  if (!value || value.length < minLength) {
    throw new Error(`Flag --${name} must be a JSON array with at least ${minLength} item(s)`);
  }
  return value;
}
function readRequiredJsonObject(ctx, name) {
  const value = ctx.json(name);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Flag --${name} must be a JSON object`);
  }
  return value;
}
function requireOneOfFlags(ctx, names) {
  if (!names.some((name) => hasFlag(ctx, name))) {
    throw new Error(`At least one of ${names.map((name) => `--${name}`).join(", ")} is required`);
  }
}
function requireAnyFlag(ctx, names) {
  if (!names.some((name) => hasFlag(ctx, name))) {
    throw new Error(`At least one of ${names.map((name) => `--${name}`).join(", ")} is required`);
  }
}
function requireAllowedValue(value, allowed, flagName) {
  if (!allowed.includes(value)) {
    throw new Error(`Flag --${flagName} must be one of: ${allowed.join(", ")}`);
  }
}
