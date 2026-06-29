import XLSXMod from "xlsx";
import path4 from "path";
var XLSX = XLSXMod.default ?? XLSXMod;
var VALID_PROP_TYPES2 = /* @__PURE__ */ new Set(["string", "number", "bool", "datetime", "object", "array_row", "array_string"]);
var VALID_UPDATE_TYPES2 = /* @__PURE__ */ new Set(["user_set", "user_setOnce", "user_add"]);
function normalizeHeader(h) {
  return h.trim().replace(/[（(]\s*(?:必填|必須|필수|required|Required)\s*[）)]/g, "").trim().replace(/名称$/g, "\u540D");
}
function buildHeaderMap(headerRow) {
  const map = /* @__PURE__ */ new Map();
  headerRow.forEach((cell, i) => {
    if (cell === null || cell === void 0) return;
    const norm = normalizeHeader(String(cell));
    if (norm !== "") {
      map.set(norm, i);
    }
  });
  return map;
}
function colIdx(headerMap, ...candidates) {
  for (const c of candidates) {
    const norm = normalizeHeader(c);
    if (headerMap.has(norm)) return headerMap.get(norm);
  }
  return -1;
}
function cellStr(row, idx) {
  if (idx < 0 || idx >= row.length) return "";
  const v = row[idx];
  if (v === null || v === void 0) return "";
  return String(v).trim();
}
function parsePropType(raw, propName, sheetCtx) {
  const canonical = displayToType(raw);
  if (canonical) return canonical;
  if (VALID_PROP_TYPES2.has(raw)) return raw;
  process.stderr.write(
    `[read] unknown type "${raw}" on ${sheetCtx}:${propName}, defaulting to string
`
  );
  return "string";
}
function parseUpdateType(raw, propName) {
  if (VALID_UPDATE_TYPES2.has(raw)) return raw;
  process.stderr.write(
    `[xlsx/read] Warning: unknown update_type "${raw}" for user property "${propName}", falling back to "user_set"
`
  );
  return "user_set";
}
function shouldSkipRow(row, firstColIdx) {
  const first = cellStr(row, firstColIdx);
  if (!first) return true;
  if (!/^[a-zA-Z#][a-zA-Z0-9_.]*$/.test(first)) return true;
  return false;
}
function parseEventSheet(rows, source, sheetName2) {
  const eventsMap = /* @__PURE__ */ new Map();
  const propsMap = /* @__PURE__ */ new Map();
  const eventsOrder = [];
  if (rows.length < 2) return { events: [], event_properties: [] };
  const headerRow = rows[0];
  const hMap = buildHeaderMap(headerRow);
  let eventNameCol = colIdx(hMap, ...allHeaderNames("event_name"), "\u4E8B\u4EF6\u540D\u79F0");
  let eventDisplayCol = colIdx(hMap, ...allHeaderNames("event_display_name"));
  let eventDescCol = colIdx(hMap, ...allHeaderNames("event_desc"));
  let eventTagCol = colIdx(hMap, ...allHeaderNames("event_tag"));
  let eventPlatformCol = colIdx(hMap, ...allHeaderNames("platform"));
  let propNameCol = colIdx(hMap, ...allHeaderNames("prop_name"), "\u5C5E\u6027\u540D\u79F0");
  let propDisplayCol = colIdx(hMap, ...allHeaderNames("prop_display_name"));
  let propTypeCol = colIdx(hMap, ...allHeaderNames("prop_type"));
  let propDescCol = colIdx(hMap, ...allHeaderNames("prop_desc"));
  if (eventNameCol === -1 && eventDisplayCol !== -1) {
    const candidateCol = eventDisplayCol - 1;
    if (candidateCol >= 0) {
      const candidateHeader = headerRow[candidateCol];
      if (candidateHeader === null || candidateHeader === "" || candidateHeader === void 0) {
        eventNameCol = candidateCol;
      }
    }
  }
  if (eventNameCol === -1) {
    eventNameCol = hMap.has(normalizeHeader("\u4E8B\u4EF6\u6A21\u5757")) ? 1 : 0;
  }
  if (propNameCol === -1 && propDisplayCol !== -1) {
    const candidateCol = propDisplayCol - 1;
    if (candidateCol >= 0) {
      const candidateHeader = headerRow[candidateCol];
      if (candidateHeader === null || candidateHeader === "" || candidateHeader === void 0) {
        propNameCol = candidateCol;
      }
    }
  }
  if (propTypeCol === -1 && propDisplayCol !== -1 && propDescCol !== -1) {
    const candidateCol = propDescCol - 1;
    if (candidateCol > propDisplayCol) {
      const candidateHeader = headerRow[candidateCol];
      if (candidateHeader === null || candidateHeader === "" || candidateHeader === void 0) {
        propTypeCol = candidateCol;
      }
    }
  }
  if (propNameCol === -1) {
    propNameCol = hMap.has(normalizeHeader("\u4E8B\u4EF6\u6A21\u5757")) ? 4 : 4;
  }
  if (propTypeCol === -1) {
    propTypeCol = hMap.has(normalizeHeader("\u4E8B\u4EF6\u6A21\u5757")) ? 6 : 6;
  }
  const isIdent = (s) => /^[a-zA-Z#][a-zA-Z0-9_.]*$/.test(s);
  let lastEventName = "";
  for (let i = 1; i < rows.length; i++) {
    let parsePlatform2 = function(raw) {
      if (!raw) return void 0;
      const normalized = raw.trim().toLowerCase();
      if (normalized === "client" || normalized === "server" || normalized === "both") {
        return normalized;
      }
      if (normalized.includes("client") && normalized.includes("server")) return "both";
      if (normalized.includes("\u5BA2\u6237\u7AEF") && normalized.includes("\u670D\u52A1\u7AEF")) return "both";
      if (normalized.includes("\u670D\u52A1\u7AEF")) return "server";
      if (normalized.includes("\u5BA2\u6237\u7AEF")) return "client";
      return void 0;
    };
    var parsePlatform = parsePlatform2;
    const row = rows[i];
    const rawEventName = cellStr(row, eventNameCol);
    const propName = propNameCol >= 0 ? cellStr(row, propNameCol) : "";
    if (!rawEventName && !propName) continue;
    if (rawEventName && !isIdent(rawEventName)) continue;
    const eventName = rawEventName || lastEventName;
    if (!eventName) continue;
    const eventDisplayName = rawEventName && eventDisplayCol >= 0 ? cellStr(row, eventDisplayCol) : "";
    const eventDesc = rawEventName && eventDescCol >= 0 ? cellStr(row, eventDescCol) : "";
    const eventTag = rawEventName && eventTagCol >= 0 ? cellStr(row, eventTagCol) : "";
    const eventPlatformRaw = rawEventName && eventPlatformCol >= 0 ? cellStr(row, eventPlatformCol) : "";
    const propDisplayName = propDisplayCol >= 0 ? cellStr(row, propDisplayCol) : "";
    const propTypeRaw = propTypeCol >= 0 ? cellStr(row, propTypeCol) : "";
    const propDesc = propDescCol >= 0 ? cellStr(row, propDescCol) : "";
    if (rawEventName) lastEventName = rawEventName;
    if (!eventsMap.has(eventName)) {
      const evt = {
        event_name: eventName,
        source,
        prop_names: []
      };
      if (eventDisplayName) evt.display_name = eventDisplayName;
      if (eventDesc) evt.event_desc = eventDesc;
      if (eventTag) evt.event_tag = eventTag;
      if (eventPlatformRaw) evt.platform = parsePlatform2(eventPlatformRaw);
      eventsMap.set(eventName, evt);
      eventsOrder.push(eventName);
    }
    if (propName && /^[a-zA-Z#][a-zA-Z0-9_.]*$/.test(propName)) {
      const evt = eventsMap.get(eventName);
      if (!evt.prop_names.includes(propName)) {
        evt.prop_names.push(propName);
      }
      if (!propsMap.has(propName)) {
        const propType = parsePropType(propTypeRaw, propName, sheetName2);
        const prop = {
          name: propName,
          type: propType,
          source
        };
        if (propDisplayName) prop.display_name = propDisplayName;
        if (propDesc) prop.desc = propDesc;
        propsMap.set(propName, prop);
      } else {
        const existing = propsMap.get(propName);
        const newType = parsePropType(propTypeRaw, propName, sheetName2);
        if (propTypeRaw && existing.type !== newType) {
          process.stderr.write(
            `[xlsx/read] Warning: property "${propName}" has conflicting types: "${existing.type}" vs "${newType}". Keeping first.
`
          );
        }
      }
    }
  }
  const events = eventsOrder.map((name) => eventsMap.get(name));
  const event_properties = Array.from(propsMap.values());
  return { events, event_properties };
}
function parseCommonEventSheet(rows, source, sheetName2) {
  const props = [];
  const seen = /* @__PURE__ */ new Set();
  if (rows.length < 2) return props;
  const headerRow = rows[0];
  const hMap = buildHeaderMap(headerRow);
  let propNameCol = colIdx(hMap, ...allHeaderNames("common_prop_name"), "\u5C5E\u6027\u540D\u79F0");
  const propDisplayCol = colIdx(hMap, ...allHeaderNames("common_prop_display_name"));
  let propTypeCol = colIdx(hMap, ...allHeaderNames("common_prop_type"));
  const propDescCol = colIdx(hMap, ...allHeaderNames("common_prop_desc"));
  if (propNameCol === -1 && propDisplayCol !== -1) {
    const candidateCol = propDisplayCol - 1;
    if (candidateCol >= 0) {
      const h = headerRow[candidateCol];
      if (h === null || h === "" || h === void 0) propNameCol = candidateCol;
    }
  }
  if (propNameCol === -1) propNameCol = 0;
  if (propTypeCol === -1 && propDisplayCol !== -1 && propDescCol !== -1) {
    const candidateCol = propDescCol - 1;
    if (candidateCol > propDisplayCol) {
      const h = headerRow[candidateCol];
      if (h === null || h === "" || h === void 0) propTypeCol = candidateCol;
    }
  }
  if (propTypeCol === -1 && propDisplayCol !== -1) {
    const candidateCol = propDisplayCol + 1;
    if (candidateCol < headerRow.length) {
      const h = headerRow[candidateCol];
      if (h === null || h === "" || h === void 0) propTypeCol = candidateCol;
    }
  }
  if (propTypeCol === -1) propTypeCol = 2;
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (shouldSkipRow(row, propNameCol)) continue;
    const name = cellStr(row, propNameCol);
    const displayName = propDisplayCol >= 0 ? cellStr(row, propDisplayCol) : "";
    const typeRaw = cellStr(row, propTypeCol);
    const desc = propDescCol >= 0 ? cellStr(row, propDescCol) : "";
    if (seen.has(name)) continue;
    seen.add(name);
    const prop = {
      name,
      type: parsePropType(typeRaw, name, sheetName2),
      source
    };
    if (displayName) prop.display_name = displayName;
    if (desc) prop.desc = desc;
    props.push(prop);
  }
  return props;
}
function parseUserDataSheet(rows, source, sheetName2) {
  const props = [];
  const seen = /* @__PURE__ */ new Set();
  if (rows.length < 2) return props;
  const headerRow = rows[0];
  const hMap = buildHeaderMap(headerRow);
  let propNameCol = colIdx(hMap, ...allHeaderNames("user_prop_name"), "\u5C5E\u6027\u540D\u79F0");
  const propDisplayCol = colIdx(hMap, ...allHeaderNames("user_prop_display_name"));
  let propTypeCol = colIdx(hMap, ...allHeaderNames("user_prop_type"));
  const updateTypeCol = colIdx(hMap, ...allHeaderNames("update_type"));
  const propDescCol = colIdx(hMap, ...allHeaderNames("user_prop_desc"));
  const propTagCol = colIdx(hMap, ...allHeaderNames("prop_tag"));
  if (propNameCol === -1 && propDisplayCol !== -1) {
    const candidateCol = propDisplayCol - 1;
    if (candidateCol >= 0) {
      const h = headerRow[candidateCol];
      if (h === null || h === "" || h === void 0) propNameCol = candidateCol;
    }
  }
  if (propNameCol === -1) propNameCol = 0;
  if (propTypeCol === -1 && propDisplayCol !== -1 && updateTypeCol !== -1) {
    const candidateCol = updateTypeCol - 1;
    if (candidateCol > propDisplayCol) {
      const h = headerRow[candidateCol];
      if (h === null || h === "" || h === void 0) propTypeCol = candidateCol;
    }
  }
  if (propTypeCol === -1) propTypeCol = 2;
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (shouldSkipRow(row, propNameCol)) continue;
    const name = cellStr(row, propNameCol);
    const displayName = propDisplayCol >= 0 ? cellStr(row, propDisplayCol) : "";
    const typeRaw = cellStr(row, propTypeCol);
    const updateTypeRaw = updateTypeCol >= 0 ? cellStr(row, updateTypeCol) : "";
    const desc = propDescCol >= 0 ? cellStr(row, propDescCol) : "";
    const propTag = propTagCol >= 0 ? cellStr(row, propTagCol) : "";
    if (seen.has(name)) continue;
    seen.add(name);
    const prop = {
      name,
      type: parsePropType(typeRaw, name, sheetName2),
      update_type: parseUpdateType(updateTypeRaw, name),
      source
    };
    if (displayName) prop.display_name = displayName;
    if (desc) prop.desc = desc;
    if (propTag) prop.prop_tag = propTag;
    props.push(prop);
  }
  return props;
}
async function readTemplateXlsx(filePath) {
  let wb;
  try {
    wb = XLSX.readFile(filePath);
  } catch (err) {
    throw new Error(t("error.xlsx_read_failed", { path: filePath, error: String(err) }));
  }
  const planName = path4.basename(filePath, path4.extname(filePath));
  const source = "template";
  let events = [];
  let event_properties = [];
  let common_event_properties = [];
  let user_properties = [];
  for (const sName of wb.SheetNames) {
    if (!sName.startsWith("#")) continue;
    if (allSheetNames("user_id").includes(sName)) continue;
    const ws = wb.Sheets[sName];
    const rows = XLSX.utils.sheet_to_json(ws, {
      header: 1,
      raw: false,
      defval: null
    });
    if (allSheetNames("event_data").includes(sName)) {
      const result = parseEventSheet(rows, source, sName);
      events = result.events;
      event_properties = result.event_properties;
    } else if (allSheetNames("common_props").includes(sName)) {
      common_event_properties = parseCommonEventSheet(rows, source, sName);
    } else if (allSheetNames("user_data").includes(sName)) {
      user_properties = parseUserDataSheet(rows, source, sName);
    }
  }
  return {
    meta: {
      app_type: "",
      sdk_integration_mode: "client_only",
      plan_name: planName
    },
    events,
    event_properties,
    common_event_properties,
    user_properties
  };
}
