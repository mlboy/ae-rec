function registerApi(program) {
  program.command("api").description("Raw API call: ae-cli api <METHOD> <PATH> [options]").argument("<method>", "HTTP method (GET, POST)").argument("<path>", "API path (e.g., /v1/ta/event/catalog/listEvent)").option("--params <json>", "URL parameters as JSON").option("--data <json>", "Request body as JSON").action(async (method, apiPath, opts) => {
    const globalOpts = program.opts();
    const host = resolveHost(globalOpts.host);
    const format = globalOpts.format || "json";
    const jq = globalOpts.jq;
    if (!host) {
      printError("config", "No AE host configured.", "Run: ae-cli config set-host");
      process.exit(1);
    }
    try {
      let params = {};
      let body = void 0;
      if (opts.params) {
        try {
          params = safeJsonParse(opts.params);
        } catch {
          printError("validation", `Invalid JSON for --params: ${opts.params}`);
          process.exit(1);
        }
      }
      if (opts.data) {
        try {
          body = safeJsonParse(opts.data);
        } catch {
          printError("validation", `Invalid JSON for --data: ${opts.data}`);
          process.exit(1);
        }
      }
      let result;
      if (method.toUpperCase() === "GET") {
        result = await httpGet(apiPath, params, host);
      } else {
        result = await httpPost(apiPath, params, body, host);
      }
      printOutput(result, format, jq);
    } catch (err) {
      printError("api", err.message);
      process.exit(1);
    }
  });
}
export {
  registerApi
};
