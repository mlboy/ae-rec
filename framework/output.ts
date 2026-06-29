import Table from "cli-table3";
var KNOWN_ARRAY_FIELDS = [
  "items",
  "events",
  "reports",
  "dashboards",
  "tags",
  "clusters",
  "flows",
  "tasks",
  "channels",
  "nodes",
  "members",
  "records",
  "entities",
  "metrics",
  "tables",
  "columns",
  "properties"
];
function findArrayField(data) {
  if (Array.isArray(data)) return data;
  if (typeof data !== "object" || data === null) return null;
  for (const key of KNOWN_ARRAY_FIELDS) {
    if (Array.isArray(data[key])) return data[key];
  }
  for (const key of Object.keys(data)) {
    if (Array.isArray(data[key])) return data[key];
  }
  return null;
}
function formatTable(data) {
  const rows = findArrayField(data);
  if (!rows || rows.length === 0) {
    return JSON.stringify(data, null, 2);
  }
  const allKeys = /* @__PURE__ */ new Set();
  for (const row of rows) {
    if (typeof row === "object" && row !== null) {
      Object.keys(row).forEach((k) => allKeys.add(k));
    }
  }
  const keys = Array.from(allKeys);
  if (keys.length === 0) return JSON.stringify(rows, null, 2);
  const table = new Table({ head: keys, wordWrap: true });
  for (const row of rows) {
    table.push(keys.map((k) => {
      const v = row?.[k];
      if (v === void 0 || v === null) return "";
      if (typeof v === "object") return JSON.stringify(v);
      return String(v);
    }));
  }
  return table.toString();
}
function applyJq(data, expr) {
  if (!expr) return data;
  const parts = expr.replace(/^\.(data\.)?/, "").split(".");
  let result = data;
  for (const part of parts) {
    const arrayMatch = part.match(/^(.+)\[\]$/);
    if (arrayMatch) {
      result = result?.[arrayMatch[1]];
      if (!Array.isArray(result)) return result;
      continue;
    }
    const indexMatch = part.match(/^(.+)\[(\d+)\]$/);
    if (indexMatch) {
      result = result?.[indexMatch[1]]?.[parseInt(indexMatch[2])];
      continue;
    }
    if (part) {
      result = result?.[part];
    }
  }
  return result;
}
function formatOutput(data, format, jqExpr) {
  let processed = data;
  if (jqExpr) {
    processed = applyJq(data, jqExpr);
  }
  if (format === "table") {
    return formatTable(processed);
  }
  const envelope = { ok: true, data: processed };
  return JSON.stringify(envelope, null, 2);
}
function formatError(type, message, hint, code) {
  const envelope = {
    ok: false,
    error: { type, message, hint, code }
  };
  return JSON.stringify(envelope, null, 2);
}
function printError(type, message, hint, code) {
  const formatted = formatError(type, message, hint, code);
  process.stderr.write(formatted + "\n");
  logger.error(`[${type}] ${message}${hint ? " | " + hint : ""}`);
}
function printOutput(data, format, jqExpr) {
  process.stdout.write(formatOutput(data, format, jqExpr) + "\n");
}

export {
  printError,
  printOutput
};
