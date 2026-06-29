import { existsSync, mkdirSync, readFileSync, writeFileSync, chmodSync } from "fs";
import { dirname, join } from "path";
function updateCustomHeadersModelId(headers, modelId) {
  const trimmed = (headers ?? "").replace(/\r\n/g, "\n").trimEnd();
  if (trimmed === "") {
    return `model-id: ${modelId}`;
  }
  const lines = trimmed.split("\n");
  let replaced = false;
  const next = lines.map((line) => {
    if (/^\s*model-id\s*:/.test(line)) {
      replaced = true;
      return `model-id: ${modelId}`;
    }
    return line;
  });
  if (!replaced) {
    next.push(`model-id: ${modelId}`);
  }
  return next.join("\n");
}
function removeCustomHeadersModelId(headers) {
  return (headers ?? "").replace(/\r\n/g, "\n").split("\n").filter((line) => !/^\s*model-id\s*:/.test(line)).join("\n").trimEnd();
}
function writeModelToSettings(configDir, payload) {
  const settingsPath = join(configDir, "settings.json");
  let current = {};
  if (existsSync(settingsPath)) {
    try {
      const raw = readFileSync(settingsPath, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        current = parsed;
      }
    } catch {
      current = {};
    }
  } else {
    mkdirSync(dirname(settingsPath), { recursive: true });
  }
  const env = current.env && typeof current.env === "object" && !Array.isArray(current.env) ? { ...current.env } : {};
  env.ANTHROPIC_API_KEY = payload.apiKey || "unused";
  env.ANTHROPIC_BASE_URL = payload.baseUrl;
  env.ANTHROPIC_MODEL = payload.modelId;
  const previousHeaders = typeof env.ANTHROPIC_CUSTOM_HEADERS === "string" ? env.ANTHROPIC_CUSTOM_HEADERS : void 0;
  env.ANTHROPIC_CUSTOM_HEADERS = payload.routingModelId ? updateCustomHeadersModelId(previousHeaders, payload.routingModelId) : removeCustomHeadersModelId(previousHeaders);
  const next = {
    ...current,
    model: payload.modelId,
    env
  };
  writeFileSync(settingsPath, JSON.stringify(next, null, 2) + "\n", { mode: 384 });
  chmodSync(settingsPath, 384);
  return settingsPath;
}
