function buildUrl(host, path, params = {}) {
  const base = host.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${base}${p}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== void 0 && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}
function parseKbResponse(resp, text) {
  if (resp.status === 403) {
    let msg = "Permission denied for this resource (HTTP 403)";
    try {
      const d = safeJsonParse(text);
      const m = d && (typeof d.error === "string" ? d.error : d.error?.message || d.message);
      if (m && typeof m === "string") msg = m;
    } catch {
    }
    throw new PermissionError(msg);
  }
  if (resp.status === 401) {
    throw new Error(
      `KB MCP token auth failed: HTTP ${resp.status} ${resp.statusText}`
    );
  }
  const data = safeJsonParse(text);
  if (data.return_code === -1001) {
    throw new Error(
      `KB MCP token auth failed: ${data.return_message || "unauthorized"} (code: ${data.return_code})`
    );
  }
  if (data.return_code !== 0 && data.return_code !== void 0) {
    throw new Error(
      `AE API error: ${data.return_message || "unknown"} (code: ${data.return_code})`
    );
  }
  if (data && typeof data === "object" && typeof data.error === "string" && data.error.trim() && data.return_code === void 0 && data.success === void 0) {
    throw new Error(data.error);
  }
  return data.data !== void 0 ? data.data : data;
}
async function fetchWithMcpToken(input, init, mcpToken) {
  const headers = new Headers(init.headers);
  headers.set("mcp-token", mcpToken);
  const resp = await fetch(input, { ...init, headers });
  return parseKbResponse(resp, await resp.text());
}
async function getAuthHeaders(ctx) {
  const mcpToken = await getMcpToken(ctx.host());
  return { "mcp-token": mcpToken };
}
async function kbApi(ctx, method, path, params = {}, body) {
  const host = ctx.host();
  const mcpToken = await getMcpToken(host);
  const upperMethod = method.toUpperCase();
  return fetchWithMcpToken(
    buildUrl(host, path, params),
    {
      method: upperMethod,
      headers: {
        "Content-Type": "application/json"
      },
      body: upperMethod === "GET" ? void 0 : JSON.stringify(body ?? {})
    },
    mcpToken
  );
}
async function kbUpload(ctx, path, form, params = {}) {
  const host = ctx.host();
  const mcpToken = await getMcpToken(host);
  return fetchWithMcpToken(
    buildUrl(host, path, params),
    {
      method: "POST",
      body: form
    },
    mcpToken
  );
}

export {
  getAuthHeaders,
  kbApi,
  kbUpload
};
