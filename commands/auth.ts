var HOST_OPTION_DESC = "Override active AE host URL (e.g., https://ta.thinkingdata.cn)";
function getExplicitAuthHostOverride(program, opts) {
  return opts.host || program.opts().host;
}
function resolveAuthHost(program, opts) {
  return resolveHost(getExplicitAuthHostOverride(program, opts));
}
function activateHostAfterLogin(host, explicitHostOverride) {
  if (!explicitHostOverride) return;
  const config = loadConfig();
  if (!config.hosts[host]) {
    config.hosts[host] = { label: host };
  }
  config.activeHost = host;
  saveConfig(config);
  logger.info(`Active host set to ${host} after login`);
}
function persistDeviceTokens(host, tokens) {
  const DEFAULT_EXPIRES_IN = 72e3;
  const MAX_EXPIRES_IN = 86400 * 365;
  let expiresInSeconds = tokens.expires_in ?? DEFAULT_EXPIRES_IN;
  if (!Number.isFinite(expiresInSeconds) || expiresInSeconds <= 0 || expiresInSeconds > MAX_EXPIRES_IN) {
    logger.warn(`auth login: expires_in=${tokens.expires_in} is out of range, falling back to ${DEFAULT_EXPIRES_IN}s`);
    expiresInSeconds = DEFAULT_EXPIRES_IN;
  }
  const expiresAt = new Date(Date.now() + expiresInSeconds * 1e3).toISOString();
  save(host, {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? "",
    accessExpiresAt: expiresAt,
    mcpToken: tokens.mcp_token ?? void 0
  });
}
function loginSummary(host, tokens) {
  return {
    authenticated: true,
    host,
    token: tokens.access_token.slice(0, 8) + "...",
    mcpToken: tokens.mcp_token ? tokens.mcp_token.slice(0, 8) + "..." : null
  };
}
function resolveLoginTeClaudeBase(host) {
  const base = host.replace(/\/+$/, "");
  const basePath = process.env.TE_CLAUDE_BASE_PATH || "/agent";
  return base.endsWith(basePath) ? base : base + basePath;
}
function registerAuth(program) {
  const auth = program.command("auth").description("Authentication management");
  auth.command("login").description("Log in to AE using the device code flow (cross-platform; --no-browser to print URL only)").option("--host <url>", HOST_OPTION_DESC).option("--no-browser", "Do not auto-open the browser; only print the authorization URL (headless / Linux)").option("--no-wait", "Request the device code and print the authorization URL as JSON, then exit without polling (for AI agents / split-flow). Resume with --device-code").option("--device-code <code>", "Resume a split-flow login: poll for the given device code until authorized, then save the token").action(async (opts) => {
    const explicitHost = getExplicitAuthHostOverride(program, opts);
    const host = resolveAuthHost(program, opts);
    if (!host) {
      printError("config", "No AE host configured.", "Run: ae-cli config set-host <url>");
      process.exit(1);
    }
    const config = loadConfig();
    if (!config.hosts[host]) {
      config.hosts[host] = { label: host };
      if (!config.activeHost) {
        config.activeHost = host;
      }
      saveConfig(config);
      logger.info(`Host config auto-saved for ${host}`);
      process.stderr.write(`[ae-cli] Config saved for ${host}
`);
    }
    const noBrowser = !opts.browser;
    const fmt = program.opts().format || "json";
    const teClaudeBase = resolveLoginTeClaudeBase(host);
    const emit = (msg) => process.stderr.write(`[ae-cli] ${msg}
`);
    try {
      if (opts.deviceCode) {
        const tokens2 = await pollDeviceFlow(teClaudeBase, opts.deviceCode, {}, emit);
        persistDeviceTokens(host, tokens2);
        activateHostAfterLogin(host, explicitHost);
        logger.info(`Device flow login successful for ${host} (resumed)`);
        emit("Login successful! Token saved securely.");
        printOutput(loginSummary(host, tokens2), fmt);
        return;
      }
      if (opts.wait === false) {
        const authResp = await authorizeDevice(teClaudeBase);
        printOutput(
          {
            device_code: authResp.device_code,
            user_code: authResp.user_code,
            verification_url: buildVerificationUrl(teClaudeBase, authResp.user_code),
            interval: authResp.interval,
            expires_in: authResp.expires_in,
            next: `Open verification_url in a browser to authorize, then run: ae-cli auth login --device-code ${authResp.device_code}`
          },
          fmt
        );
        return;
      }
      const tokens = await runDeviceFlow(teClaudeBase, { noBrowser }, emit);
      persistDeviceTokens(host, tokens);
      activateHostAfterLogin(host, explicitHost);
      logger.info(`Device flow login successful for ${host}`);
      emit("Login successful! Token saved securely.");
      printOutput(loginSummary(host, tokens), fmt);
    } catch (err) {
      if (err instanceof DeviceFlowUnsupportedError) {
        printError(
          "auth",
          err.message,
          "Use `ae-cli auth set-token <token>` to authenticate, or upgrade the AE server to a version that supports device login."
        );
        process.exit(1);
      }
      printError("auth", err.message);
      process.exit(1);
    }
  });
  auth.command("set-token <token>").description("Manually set authentication token for a host (--host or active host)").option("--host <url>", HOST_OPTION_DESC).action(async (token, opts) => {
    const host = resolveAuthHost(program, opts);
    if (!host) {
      printError("config", "No AE host configured.", "Run: ae-cli config set-host <url>");
      process.exit(1);
    }
    const config = loadConfig();
    if (!config.hosts[host]) {
      config.hosts[host] = { label: host };
      if (!config.activeHost) {
        config.activeHost = host;
      }
      saveConfig(config);
      process.stderr.write(`[ae-cli] Config saved for ${host}
`);
      printOutput({ saved: true, config }, program.opts().format || "json");
    }
    process.stderr.write(`[ae-cli] Validating token...
`);
    const isValid = await validateToken(token, host);
    if (!isValid) {
      logger.warn(`Token validation failed for ${host}`);
      process.stderr.write(`[ae-cli] Token validation failed
`);
      printError("auth", "Invalid token", "Please check your token and try again");
      process.exit(1);
    }
    setTokenManual(token, host);
    logger.info(`Token manually set and validated for ${host}`);
    process.stderr.write(`[ae-cli] Token verified and saved for ${host}
`);
    printOutput({ saved: true, host, verified: true }, program.opts().format || "json");
  });
  auth.command("status").description("Show authentication status for a host (--host or active host)").option("--host <url>", HOST_OPTION_DESC).action(async (opts) => {
    const host = resolveAuthHost(program, opts);
    if (!host) {
      printOutput({ authenticated: false, host: "(none)", hint: "Run: ae-cli config set-host <url>" }, program.opts().format || "json");
      return;
    }
    const secureEntry = load(host);
    if (secureEntry) {
      const pastStaticExpiry = new Date(secureEntry.accessExpiresAt).getTime() < Date.now();
      printOutput(
        {
          authenticated: true,
          host,
          source: "secure-store",
          accessExpiresAt: secureEntry.accessExpiresAt,
          accessExpiresAtNote: "advisory: access token auto-slides on use server-side; re-login only if a command returns an auth error",
          pastStaticExpiry,
          hasMcpToken: !!secureEntry.mcpToken
        },
        program.opts().format || "json"
      );
      return;
    }
    const tokenStatus = getAuthStatus(host);
    const authenticated = tokenStatus.authenticated;
    printOutput({ authenticated, host, source: tokenStatus.source ?? "none" }, program.opts().format || "json");
  });
  auth.command("logout").description("Clear stored token for a host (--host or active host)").option("--host <url>", HOST_OPTION_DESC).action((opts) => {
    const host = resolveAuthHost(program, opts);
    if (!host) {
      printError("config", "No AE host configured.", "Run: ae-cli config set-host <url>");
      process.exit(1);
    }
    clearToken(host);
    clear(host);
    removeHost(host);
    process.stderr.write(`[ae-cli] Token and config cleared for ${host}
`);
    printOutput({ cleared: true, host }, program.opts().format || "json");
  });
  auth.command("set-mcp-token <token>").description("Manually set MCP token for a host (--host or active host)").option("--host <url>", HOST_OPTION_DESC).action(async (token, opts) => {
    const host = resolveAuthHost(program, opts);
    if (!host) {
      printError("config", "No AE host configured.", "Use --host <url> or run: ae-cli config set-host <url>");
      process.exit(1);
    }
    const config = loadConfig();
    if (!config.hosts[host]) {
      config.hosts[host] = { label: host };
      if (!config.activeHost) {
        config.activeHost = host;
      }
      saveConfig(config);
      process.stderr.write(`[ae-cli] Host config saved for ${host}
`);
    }
    process.stderr.write(`[ae-cli] Validating MCP token...
`);
    const isValid = await validateMcpToken(token, host);
    if (!isValid) {
      process.stderr.write(`[ae-cli] MCP token validation failed
`);
      printError("auth", "Invalid MCP token", "Please check your MCP token and try again");
      process.exit(1);
    }
    setMcpTokenManual(token, host);
    process.stderr.write(`[ae-cli] MCP token verified and saved for ${host}
`);
    printOutput({ saved: true, host, verified: true, type: "mcp-token" }, program.opts().format || "json");
  });
  auth.command("clear-mcp-token").description("Clear stored MCP token for a host (--host or active host; --all clears all)").option("--host <url>", HOST_OPTION_DESC).option("--all", "Clear MCP tokens for all hosts").action((opts) => {
    if (opts.all) {
      clearMcpToken();
      process.stderr.write(`[ae-cli] All MCP tokens cleared
`);
      printOutput({ cleared: true, type: "all-mcp-tokens" }, program.opts().format || "json");
      return;
    }
    const host = resolveAuthHost(program, opts);
    if (!host) {
      printError("config", "No AE host configured.", "Use --host <url> or run: ae-cli config set-host <url>");
      process.exit(1);
    }
    clearMcpToken(host);
    process.stderr.write(`[ae-cli] MCP token cleared for ${host}
`);
    printOutput({ cleared: true, host }, program.opts().format || "json");
  });
}
export {
  activateHostAfterLogin,
  registerAuth,
  resolveLoginTeClaudeBase
};
