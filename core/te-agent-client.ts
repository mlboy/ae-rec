var TeAgentApiError = class extends Error {
  constructor(message, status, code, body) {
    super(message);
    this.status = status;
    this.code = code;
    this.body = body;
    this.name = "TeAgentApiError";
  }
  status;
  code;
  body;
};
function signRequest(method, path, rawBody) {
  const cred = loadTeAgentCredentials();
  const { url: baseUrl, sandboxId, sandboxSecretKey } = cred.mainApp;
  const headers = {
    "X-Sandbox-Id": sandboxId,
    "X-Sandbox-Secret-Key": sandboxSecretKey
  };
  if (method === "POST" || method === "PATCH") {
    headers["Content-Type"] = "application/json";
  }
  return {
    url: `${baseUrl.replace(/\/$/, "")}${path}`,
    headers,
    rawBody
  };
}
async function parseResponse(response, defaultErrorPrefix) {
  const text = await response.text();
  let parsed = void 0;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }
  if (!response.ok) {
    const message = typeof parsed === "object" && parsed && typeof parsed.error === "string" ? parsed.error : `${defaultErrorPrefix} ${response.status}`;
    const code = typeof parsed === "object" && parsed && typeof parsed.code === "string" ? parsed.code : void 0;
    throw new TeAgentApiError(message, response.status, code, parsed);
  }
  return parsed;
}
async function postToMainApp(path, body) {
  const rawBody = JSON.stringify(body);
  const signed = signRequest("POST", path, rawBody);
  let response;
  try {
    response = await fetch(signed.url, {
      method: "POST",
      headers: signed.headers,
      body: signed.rawBody
    });
  } catch (err) {
    throw new TeAgentApiError(`\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25\uFF1A${err?.message ?? err}`, 0, "NETWORK_ERROR");
  }
  return parseResponse(response, "\u4E3B\u5E94\u7528\u8FD4\u56DE");
}
async function getFromMainApp(path) {
  const signed = signRequest("GET", path, "");
  let response;
  try {
    response = await fetch(signed.url, {
      method: "GET",
      headers: signed.headers
    });
  } catch (err) {
    throw new TeAgentApiError(`\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25\uFF1A${err?.message ?? err}`, 0, "NETWORK_ERROR");
  }
  return parseResponse(response, "\u4E3B\u5E94\u7528\u8FD4\u56DE");
}
async function getSandboxModels(currentModelId) {
  const qs = currentModelId ? `?current=${encodeURIComponent(currentModelId)}` : "";
  const data = await getFromMainApp(`/api/sandbox/models${qs}`);
  return Array.isArray(data?.models) ? data.models : [];
}
async function getSandboxModelCredentials(modelId) {
  return postToMainApp("/api/sandbox/models/credentials", { modelId });
}
async function deleteFromMainApp(path) {
  const signed = signRequest("DELETE", path, "");
  let response;
  try {
    response = await fetch(signed.url, {
      method: "DELETE",
      headers: signed.headers
    });
  } catch (err) {
    throw new TeAgentApiError(`\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25\uFF1A${err?.message ?? err}`, 0, "NETWORK_ERROR");
  }
  return parseResponse(response, "\u4E3B\u5E94\u7528\u8FD4\u56DE");
}
async function patchToMainApp(path, body) {
  const rawBody = JSON.stringify(body);
  const signed = signRequest("PATCH", path, rawBody);
  let response;
  try {
    response = await fetch(signed.url, {
      method: "PATCH",
      headers: signed.headers,
      body: signed.rawBody
    });
  } catch (err) {
    throw new TeAgentApiError(`\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25\uFF1A${err?.message ?? err}`, 0, "NETWORK_ERROR");
  }
  return parseResponse(response, "\u4E3B\u5E94\u7528\u8FD4\u56DE");
}
async function uploadToMainApp(path, formData) {
  const cred = loadTeAgentCredentials();
  const baseUrl = cred.mainApp.url.replace(/\/$/, "");
  const url = `${baseUrl}${path}`;
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "X-Sandbox-Id": cred.mainApp.sandboxId,
        "X-Sandbox-Secret-Key": cred.mainApp.sandboxSecretKey
      },
      body: formData
    });
  } catch (err) {
    throw new TeAgentApiError(`\u7F51\u7EDC\u8BF7\u6C42\u5931\u8D25\uFF1A${err?.message ?? err}`, 0, "NETWORK_ERROR");
  }
  return parseResponse(response, "\u4E0A\u4F20\u5931\u8D25");
}

export {
  TeAgentCredentialsError,
  getClaudeConfigDir,
  TeAgentApiError,
  postToMainApp,
  getFromMainApp,
  getSandboxModels,
  getSandboxModelCredentials,
  deleteFromMainApp,
  patchToMainApp,
  uploadToMainApp
};
