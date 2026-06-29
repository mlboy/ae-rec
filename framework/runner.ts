import * as readline from "readline";
async function runCommand(cmd, opts, globalOpts) {
  try {
    const ctx = createRuntimeContext(cmd, opts, globalOpts);
    const cmdName = `${cmd.service} ${cmd.command}`;
    logger.command(cmdName, opts);
    for (const flag of cmd.flags) {
      if (flag.required) {
        const val = opts[camelCase(flag.name)];
        if (val === void 0 || val === null || val === "") {
          printError("validation", `Missing required flag: --${flag.name}`, `Usage: ae-cli ${cmd.service} ${cmd.command} --${flag.name} <value>`);
          process.exit(1);
        }
      }
    }
    if (cmd.validate) {
      cmd.validate(ctx);
    }
    const LIMIT_FLAG_PATTERNS = [/limit/i, /page_size/i, /pagesize/i, /row_limit/i, /block_limit/i, /top[-_]?k/i];
    for (const flag of cmd.flags) {
      const isLimitFlag = LIMIT_FLAG_PATTERNS.some((p) => p.test(flag.name));
      if (isLimitFlag && flag.type === "number") {
        const val = opts[camelCase(flag.name)];
        if (val !== void 0 && val !== null) {
          const num = Number(val);
          if (!Number.isInteger(num) || num < 1 || num > 1e4) {
            printError("validation", `--${flag.name} must be an integer between 1 and 10000 (got: ${val})`);
            process.exit(1);
          }
        }
      }
    }
    if (globalOpts.dryRun) {
      if (cmd.dryRun) {
        const dryResult = cmd.dryRun(ctx);
        printOutput(dryResult, globalOpts.format, globalOpts.jq);
      } else {
        printOutput({ message: "No dry-run implementation for this command" }, globalOpts.format);
      }
      return;
    }
    if (cmd.risk === "write" && !globalOpts.yes) {
      const confirmed = await confirm(`This is a write operation (${cmd.service} ${cmd.command}). Continue?`);
      if (!confirmed) {
        process.stderr.write("Aborted.\n");
        process.exit(0);
      }
    }
    const result = await cmd.execute(ctx);
    ctx.out(result);
  } catch (err) {
    const message = err.message || String(err);
    logger.error(`Command failed: ${message}`);
    if (err instanceof TeAgentCredentialsError) {
      printError("config", message, err.hint);
    } else if (err instanceof PermissionError) {
      printError("permission", message);
    } else if (err instanceof SecureStoreAuthError) {
      printError("auth", message, "Run: ae-cli auth login");
    } else if (err instanceof TeAgentApiError) {
      if (err.status === 403) {
        printError("permission", message);
      } else if (err.status === 401) {
        printError("auth", message, "Run: ae-cli auth login");
      } else {
        printError("api", message);
      }
    } else if (looksLikeAuthFailure(message)) {
      printError("auth", message, "Run: ae-cli auth login");
    } else {
      printError("api", message);
    }
    process.exit(1);
  }
}
function looksLikeAuthFailure(message) {
  const m = message.toLowerCase();
  if (m.includes("403") || m.includes("forbidden") || m.includes("permission")) return false;
  return m.includes("401") || m.includes("unauthorized") || m.includes("session expired") || m.includes("invalid access token") || m.includes("-1001") || m.includes("\u767B\u5F55") || m.includes("ae-cli auth login");
}
function createRuntimeContext(cmd, opts, globalOpts) {
  let _clientModule = null;
  async function getClient() {
    if (!_clientModule) {
      _clientModule = await import("./client-2UJ63MVQ.js");
    }
    return _clientModule;
  }
  const ctx = {
    str(name) {
      return String(opts[camelCase(name)] ?? "");
    },
    num(name) {
      const val = opts[camelCase(name)];
      return val !== void 0 ? Number(val) : 0;
    },
    bool(name) {
      return Boolean(opts[camelCase(name)]);
    },
    json(name) {
      const val = opts[camelCase(name)];
      if (val === void 0 || val === null) return void 0;
      if (typeof val === "object") return val;
      try {
        return safeJsonParse(String(val));
      } catch {
        printError("validation", `Invalid JSON for --${name}: ${val}`);
        process.exit(1);
      }
    },
    async api(method, path5, params, data) {
      const client = await getClient();
      if (method.toUpperCase() === "GET") {
        return client.httpGet(path5, params, ctx.host());
      } else {
        return client.httpRequest(method, path5, params, data, ctx.host());
      }
    },
    async querySql(projectId, sql) {
      const client = await getClient();
      return client.querySql(projectId, sql, ctx.host());
    },
    async queryReportData(projectId, reportId, qp, eventModel, options) {
      const client = await getClient();
      return client.queryReportData(projectId, reportId, qp, eventModel, options, ctx.host());
    },
    async token() {
      const { getToken: getToken2 } = await import("./auth-DYC2BGLM.js");
      return getToken2(ctx.host());
    },
    host() {
      if (globalOpts.host) return globalOpts.host;
      return getActiveHost();
    },
    mcpUrl() {
      return globalOpts.mcpUrl;
    },
    service() {
      return cmd.service;
    },
    out(data) {
      printOutput(data, globalOpts.format, globalOpts.jq);
    }
  };
  return ctx;
}
function camelCase(str) {
  return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}
async function confirm(message) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stderr });
  return new Promise((resolve2) => {
    rl.question(`${message} [y/N] `, (answer) => {
      rl.close();
      resolve2(answer.toLowerCase() === "y" || answer.toLowerCase() === "yes");
    });
  });
}
