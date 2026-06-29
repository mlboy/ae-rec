async function permissionMessage(resp) {
  const text = await resp.text().catch(() => "");
  try {
    const d = safeJsonParse(text);
    const msg = d && (d.error?.message || (typeof d.error === "string" ? d.error : void 0) || d.message);
    if (msg && typeof msg === "string") return msg;
  } catch {
  }
  return "Permission denied for this resource (HTTP 403)";
}
var MCP_PROTOCOL_VERSION = "2025-11-25";
var JSONRPC_VERSION = "2.0";
var serviceMappingMap = /* @__PURE__ */ new Map();
registerMcpMapping("analysis", {
  componentName: "analysis",
  mappingPath: "analysis"
});
registerMcpMapping("te_analysis_extend", {
  componentName: "analysis",
  mappingPath: "analysis-extend"
});
function registerMcpMapping(serviceName, mapping) {
  serviceMappingMap.set(serviceName, mapping);
}
function registerMcpMappings(mappings) {
  for (const [serviceName, mapping] of Object.entries(mappings)) {
    serviceMappingMap.set(serviceName, mapping);
  }
}
function getMcpMapping(serviceName) {
  const mapping = serviceMappingMap.get(serviceName);
  if (!mapping) {
    throw new Error(`MCP mapping not found for service: '${serviceName}'. Please register it using registerMcpMapping() first.`);
  }
  if (serviceName === "analysis") {
    return { ...mapping, mappingPath: getAnalysisMappingPathForClusterMode() };
  }
  return mapping;
}
function buildMcpUrl(host, serviceName) {
  const mapping = getMcpMapping(serviceName);
  const base = host.replace(/\/+$/, "");
  return `${base}/mcp/${mapping.componentName}/http/${mapping.mappingPath}`;
}
function resolveMcpUrl(mcpUrlOverride, host, serviceName) {
  if (mcpUrlOverride) {
    return mcpUrlOverride;
  }
  return buildMcpUrl(host, serviceName);
}
var requestIdCounter = 1;
function genRequestId() {
  return requestIdCounter++;
}
var MCP_TOKEN_GENERATE_PATH = "/v1/ta/mcp/token/generate";
var _mcpTokenCache = /* @__PURE__ */ new Map();
async function generateMcpToken(hostUrl) {
  const teToken = await getToken(hostUrl);
  const base = hostUrl.replace(/\/+$/, "");
  const url = `${base}${MCP_TOKEN_GENERATE_PATH}`;
  const resp = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `bearer ${teToken}`
    }
  });
  if (!resp.ok) {
    throw new Error(`MCP token generate HTTP error: ${resp.status} ${resp.statusText}`);
  }
  const data = safeJsonParse(await resp.text());
  if (data.return_code !== 0) {
    throw new Error(`MCP token generate error: ${data.return_message || "unknown"} (code: ${data.return_code})`);
  }
  const mcpToken = data.data?.userSecret;
  if (!mcpToken) {
    throw new Error("MCP token generate error: empty userSecret in response");
  }
  return mcpToken;
}
async function getMcpToken(hostOverride) {
  const hostUrl = hostOverride || getActiveHost();
  const cached = _mcpTokenCache.get(hostUrl);
  if (cached) {
    return cached;
  }
  const storedToken = loadMcpToken(hostUrl);
  if (storedToken) {
    _mcpTokenCache.set(hostUrl, storedToken);
    logger.info(`Using persisted MCP token (secure-store) for ${hostUrl}`);
    return storedToken;
  }
  const fallbackToken = getFallbackMcpToken(hostUrl);
  if (fallbackToken) {
    _mcpTokenCache.set(hostUrl, fallbackToken);
    logger.info(`Using sandbox-provisioned MCP token (fallback file) for ${hostUrl}`);
    return fallbackToken;
  }
  logger.info(`Generating MCP token for ${hostUrl}`);
  const mcpToken = await generateMcpToken(hostUrl);
  _mcpTokenCache.set(hostUrl, mcpToken);
  logger.info(`MCP token generated and in-process cached for ${hostUrl}`);
  return mcpToken;
}
function clearMcpToken(hostUrl) {
  if (hostUrl) {
    _mcpTokenCache.delete(hostUrl);
  } else {
    _mcpTokenCache.clear();
  }
}
function setMcpTokenManual(token, hostUrl) {
  _mcpTokenCache.set(hostUrl, token);
  logger.info(`MCP token manually set (in-process) for ${hostUrl}`);
}
async function validateMcpToken(token, hostUrl) {
  const mapping = getMcpMapping("analysis");
  const base = hostUrl.replace(/\/+$/, "");
  const url = `${base}/mcp/${mapping.componentName}/http/${mapping.mappingPath}`;
  const requestId = 1;
  const body = {
    jsonrpc: JSONRPC_VERSION,
    id: requestId,
    method: "tools/list",
    params: { _meta: { progressToken: requestId } }
  };
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "mcp-protocol-version": MCP_PROTOCOL_VERSION,
    "mcp-token": token,
    "X-Source": "ae-cli"
  };
  try {
    const resp = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      return false;
    }
    const data = safeJsonParse(await resp.text());
    if (data.error) {
      return false;
    }
    return data.result?.tools !== void 0;
  } catch {
    return false;
  }
}
async function mcpRequest(url, method, params = {}, hostOverride) {
  const hostUrl = hostOverride || getActiveHost();
  const token = await getMcpToken(hostUrl);
  const requestId = genRequestId();
  const paramsWithMeta = {
    ...params,
    _meta: { progressToken: requestId }
  };
  const body = {
    jsonrpc: JSONRPC_VERSION,
    id: requestId,
    method,
    params: paramsWithMeta
  };
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "mcp-protocol-version": MCP_PROTOCOL_VERSION,
    "mcp-token": token,
    "X-Source": "ae-cli"
  };
  const resp = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  });
  if (!resp.ok) {
    if (resp.status === 403) {
      throw new PermissionError(await permissionMessage(resp));
    }
    if (resp.status === 401) {
      logger.warn(`MCP request failed (HTTP 401) for ${hostUrl}, re-minting token`);
      _mcpTokenCache.delete(hostUrl);
      const fallbackToken = getFallbackMcpToken(hostUrl);
      const newToken = fallbackToken ?? await generateMcpToken(hostUrl);
      _mcpTokenCache.set(hostUrl, newToken);
      logger.info(`MCP token re-minted for ${hostUrl}`);
      process.stderr.write(`[ae-cli] MCP token re-minted for ${hostUrl}
`);
      headers["mcp-token"] = newToken;
      const retryResp = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body)
      });
      if (retryResp.status === 403) {
        throw new PermissionError(await permissionMessage(retryResp));
      }
      if (!retryResp.ok) {
        throw new Error(`MCP HTTP error: ${retryResp.status} ${retryResp.statusText}`);
      }
      const retryData = safeJsonParse(await retryResp.text());
      if (retryData.error) {
        throw new Error(`MCP error: ${retryData.error.message || JSON.stringify(retryData.error)}`);
      }
      return retryData.result;
    }
    throw new Error(`MCP HTTP error: ${resp.status} ${resp.statusText}`);
  }
  const data = safeJsonParse(await resp.text());
  if (data.error) {
    throw new Error(`MCP error: ${data.error.message || JSON.stringify(data.error)}`);
  }
  return data.result;
}
async function callMcpTool(url, toolName, args = {}, hostOverride) {
  const params = {
    name: toolName,
    arguments: args
  };
  logger.info(`MCP tool call: ${toolName}`);
  const result = await mcpRequest(url, "tools/call", params, hostOverride);
  if (result.isError) {
    logger.warn(`MCP tool call failed: ${toolName}`);
  }
  return {
    content: result.content.map((item) => {
      if (item.type === "text") {
        return { type: "text", text: item.text };
      } else if (item.type === "image") {
        return { type: "image", data: item.data, mimeType: item.mimeType };
      } else {
        return { type: "resource", ...item };
      }
    }),
    isError: result.isError
  };
}
function parseMcpResult(result) {
  if (result.content.length > 0 && result.content[0].type === "text") {
    const text = result.content[0].text || "";
    let parsed;
    try {
      parsed = safeJsonParse(text);
    } catch {
      return text;
    }
    const errMsg = mcpResultErrorMessage(parsed);
    if (errMsg !== null) {
      if (/no_auth|auth_error|permission|forbidden|unauthor|\u65e0\u6743/i.test(errMsg)) {
        throw new PermissionError(errMsg);
      }
      throw new Error(errMsg);
    }
    return parsed;
  }
  return result;
}
function mcpResultErrorMessage(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  if (parsed.success === true || parsed.ok === true) return null;
  const e = parsed.error;
  if (typeof e === "string" && e.trim()) return e;
  if (e && typeof e === "object") {
    const msg = typeof e.message === "string" && e.message || void 0;
    const code = typeof e.code === "string" && e.code || void 0;
    if (msg && code) return `${code}: ${msg}`;
    if (msg || code) return msg || code;
  }
  return null;
}

export {
  registerMcpMappings,
  resolveMcpUrl,
  getMcpToken,
  clearMcpToken,
  setMcpTokenManual,
  validateMcpToken,
  callMcpTool,
  parseMcpResult
};
