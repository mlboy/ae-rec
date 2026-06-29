import { readFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";
function getCredentialsPath() {
  return join(process.env.HOME || homedir(), ".te-agent", "credentials.json");
}
function getPersistentEnvPath() {
  const runtimeRoot = process.env.SANDBOX_RUNTIME_ROOT ?? "/home/ta/te_agent_ta";
  return join(runtimeRoot, ".env");
}
function parseDotEnv(raw) {
  const result = {};
  for (const line of raw.split("\n")) {
    if (/^\s*#/.test(line) || line.trim() === "") continue;
    const match = /^\s*([^=]+)=(.*)$/.exec(line);
    if (!match) continue;
    const key = match[1].trim();
    let value = match[2].trim();
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1).replace(/\\"/g, '"');
    }
    if (value !== "") result[key] = value;
  }
  return result;
}
function readPersistentEnv() {
  const envPath = getPersistentEnvPath();
  try {
    const raw = readFileSync(envPath, "utf8");
    return parseDotEnv(raw);
  } catch (err) {
    if (err?.code === "ENOENT") return null;
    throw new TeAgentCredentialsError(
      `${envPath} \u8BFB\u53D6\u5931\u8D25\uFF1A${err?.message ?? err}`,
      "\u8BF7\u68C0\u67E5\u6587\u4EF6\u6743\u9650\uFF0C\u6216\u901A\u8FC7 TE_CLAUDE_BASE_URL / SANDBOX_ID / SECRET_KEY \u6CE8\u5165\u8FD0\u884C\u65F6\u51ED\u8BC1"
    );
  }
}
var TeAgentCredentialsError = class extends Error {
  constructor(message, hint) {
    super(message);
    this.hint = hint;
    this.name = "TeAgentCredentialsError";
  }
  hint;
};
function readLegacyCredentials() {
  const credPath = getCredentialsPath();
  try {
    const raw = readFileSync(credPath, "utf8");
    const parsed = JSON.parse(raw);
    const main = parsed?.mainApp;
    return main && typeof main === "object" ? main : null;
  } catch (err) {
    if (err?.code === "ENOENT") return null;
    if (err instanceof SyntaxError) {
      throw new TeAgentCredentialsError(
        `${credPath} \u89E3\u6790\u5931\u8D25\uFF1A${err.message}`,
        "\u51ED\u8BC1\u6587\u4EF6\u53EF\u80FD\u5DF2\u635F\u574F\uFF1B\u4E5F\u53EF\u4EE5\u901A\u8FC7 TE_CLAUDE_BASE_URL / SANDBOX_ID / SECRET_KEY \u6CE8\u5165\u8FD0\u884C\u65F6\u51ED\u8BC1"
      );
    }
    throw new TeAgentCredentialsError(
      `${credPath} \u8BFB\u53D6\u5931\u8D25\uFF1A${err?.message ?? err}`,
      "\u8BF7\u68C0\u67E5\u6587\u4EF6\u6743\u9650\uFF0C\u6216\u901A\u8FC7 TE_CLAUDE_BASE_URL / SANDBOX_ID / SECRET_KEY \u6CE8\u5165\u8FD0\u884C\u65F6\u51ED\u8BC1"
    );
  }
}
function loadTeAgentCredentials() {
  const legacy = readLegacyCredentials();
  const credPath = getCredentialsPath();
  const envPath = getPersistentEnvPath();
  const persistent = readPersistentEnv();
  const url = process.env.TE_CLAUDE_BASE_URL || persistent?.TE_CLAUDE_BASE_URL || legacy?.url;
  const sandboxId = process.env.SANDBOX_ID || persistent?.SANDBOX_ID || legacy?.sandboxId;
  const sandboxSecretKey = process.env.SECRET_KEY || process.env.SANDBOX_SECRET_KEY || persistent?.SECRET_KEY || persistent?.SANDBOX_SECRET_KEY || legacy?.sandboxSecretKey || legacy?.secretKey;
  if (typeof url !== "string" || !url) {
    throw new TeAgentCredentialsError(
      "TE_CLAUDE_BASE_URL \u7F3A\u5931",
      `\u8BF7\u5728 te-agent \u6C99\u7BB1\u5185\u6267\u884C\uFF0C\u6216\u914D\u7F6E ${envPath} / ${credPath}`
    );
  }
  if (typeof sandboxId !== "string" || !sandboxId) {
    throw new TeAgentCredentialsError(
      "SANDBOX_ID \u7F3A\u5931",
      `\u8BF7\u5728 te-agent \u6C99\u7BB1\u5185\u6267\u884C\uFF0C\u6216\u914D\u7F6E ${envPath} / ${credPath}`
    );
  }
  if (typeof sandboxSecretKey !== "string" || !sandboxSecretKey) {
    throw new TeAgentCredentialsError(
      "SECRET_KEY \u7F3A\u5931",
      `\u8BF7\u5728 te-agent \u6C99\u7BB1\u5185\u6267\u884C\uFF0C\u6216\u914D\u7F6E ${envPath} / ${credPath}`
    );
  }
  return { mainApp: { url, sandboxId, sandboxSecretKey } };
}
function getClaudeConfigDir() {
  const fromEnv = process.env.CLAUDE_CONFIG_DIR;
  if (typeof fromEnv === "string" && fromEnv.length > 0) {
    return fromEnv;
  }
  return join(homedir(), ".claude");
}
