import { readFile as readFile3 } from "fs/promises";
var MD_SECTIONS = {
  event_data: allSheetNames("event_data").map((s) => s.replace(/^#/, "")),
  common_props: allSheetNames("common_props").map((s) => s.replace(/^#/, "")),
  user_data: allSheetNames("user_data").map((s) => s.replace(/^#/, ""))
};
var MD_COL_EVENT_NAME = ["\u4E8B\u4EF6\u540D", "Event Name", "\u30A4\u30D9\u30F3\u30C8\u540D", "\uC774\uBCA4\uD2B8 \uC774\uB984"];
var MD_COL_DISPLAY_NAME = ["\u663E\u793A\u540D", "Display Name", "\u8868\u793A\u540D", "\uD45C\uC2DC \uC774\uB984", "\u30A4\u30D9\u30F3\u30C8\u8868\u793A\u540D", "\uC774\uBCA4\uD2B8 \uD45C\uC2DC \uC774\uB984"];
var MD_COL_DESC = ["\u8BF4\u660E", "Description", "\u8AAC\u660E", "\uC124\uBA85", "\u30A4\u30D9\u30F3\u30C8\u8AAC\u660E", "\uC774\uBCA4\uD2B8 \uC124\uBA85"];
var MD_COL_TAG = ["\u6807\u7B7E", "Tag", "\u30BF\u30B0", "\uD0DC\uADF8", "\u30AB\u30C6\u30B4\u30EA", "\u30A4\u30D9\u30F3\u30C8 \uD0DC\uADF8"];
var MD_COL_PLATFORM = ["\u5E73\u53F0", "Platform", "\u30D7\u30E9\u30C3\u30C8\u30D5\u30A9\u30FC\u30E0", "\uD50C\uB7AB\uD3FC"];
var MD_COL_PROP_NAME = ["\u5C5E\u6027\u540D", "Property Name", "\u30D7\u30ED\u30D1\u30C6\u30A3\u540D", "\uC18D\uC131 \uC774\uB984"];
var MD_COL_PROP = ["\u5C5E\u6027", "Properties", "\u30D7\u30ED\u30D1\u30C6\u30A3", "\uC18D\uC131"];
var MD_COL_TYPE = ["\u7C7B\u578B", "Type", "\u30BF\u30A4\u30D7", "\uC720\uD615", "\u30D7\u30ED\u30D1\u30C6\u30A3\u30BF\u30A4\u30D7", "\uC18D\uC131 \uC720\uD615"];
var MD_COL_UPDATE = ["\u66F4\u65B0\u65B9\u5F0F", "Update Type", "\u66F4\u65B0\u65B9\u6CD5", "\uC5C5\uB370\uC774\uD2B8 \uBC29\uC2DD"];
function matchSection(trimmed, candidates) {
  for (const c of candidates) {
    if (trimmed === `## ${c}`) return true;
  }
  return false;
}
function findCol(colIndex, candidates, fallback) {
  for (const c of candidates) {
    if (colIndex[c] !== void 0) return colIndex[c];
  }
  return fallback;
}
var VALID_UPDATE_TYPES3 = /* @__PURE__ */ new Set(["user_set", "user_setOnce", "user_add"]);
function parseType(raw) {
  const canonical = displayToType(raw);
  if (canonical) return canonical;
  return "string";
}
function parseUpdateType2(raw) {
  if (VALID_UPDATE_TYPES3.has(raw)) return raw;
  return "user_set";
}
function trimCell(s) {
  if (!s) return "";
  return s.trim();
}
function parseEventSection(lines) {
  const dataLines = [];
  let inSection = false;
  let headerCols = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (matchSection(trimmed, MD_SECTIONS.event_data)) {
      inSection = true;
      continue;
    }
    if (trimmed.startsWith("## ") && inSection) break;
    if (!inSection) continue;
    if (trimmed.startsWith("|") && !trimmed.match(/^\|\s*---/)) {
      const cells = trimmed.split("|").slice(1, -1).map((c) => c.trim());
      if (headerCols === 0) headerCols = cells.length;
      dataLines.push(cells);
    }
  }
  if (dataLines.length < 2) return { events: [], event_properties: [] };
  const header = dataLines[0];
  const colIndex = {};
  header.forEach((h, i) => {
    if (h) colIndex[h] = i;
  });
  const eventNameCol = findCol(colIndex, MD_COL_EVENT_NAME, 0);
  const displayCol = findCol(colIndex, MD_COL_DISPLAY_NAME, 1);
  const descCol = findCol(colIndex, MD_COL_DESC, 2);
  const tagCol = findCol(colIndex, MD_COL_TAG, 3);
  const platformCol = findCol(colIndex, MD_COL_PLATFORM, 4);
  const propsCol = findCol(colIndex, MD_COL_PROP, 5);
  const eventsMap = /* @__PURE__ */ new Map();
  const propsMap = /* @__PURE__ */ new Map();
  const source = "template";
  for (let i = 2; i < dataLines.length; i++) {
    const cells = dataLines[i];
    if (cells.length < headerCols) continue;
    const eventName = trimCell(cells[eventNameCol]);
    if (!eventName) continue;
    const isIdent = (s) => /^[a-zA-Z#][a-zA-Z0-9_.]*$/.test(s);
    if (!isIdent(eventName)) continue;
    const displayName = trimCell(cells[displayCol]);
    const eventDesc = trimCell(cells[descCol]);
    const eventTag = trimCell(cells[tagCol]);
    const platformRaw = trimCell(cells[platformCol]);
    const propNamesRaw = trimCell(cells[propsCol]);
    const evt = {
      event_name: eventName,
      source,
      prop_names: []
    };
    if (displayName) evt.display_name = displayName;
    if (eventDesc) evt.event_desc = eventDesc;
    if (eventTag) evt.event_tag = eventTag;
    if (platformRaw) {
      const normalized = platformRaw.toLowerCase();
      if (normalized === "client" || normalized === "server" || normalized === "both") {
        evt.platform = normalized;
      } else if (normalized.includes("client") && normalized.includes("server")) {
        evt.platform = "both";
      }
    }
    const propNames = propNamesRaw ? propNamesRaw.split(",").map((p) => p.trim()).filter((p) => isIdent(p)) : [];
    evt.prop_names = propNames;
    eventsMap.set(eventName, evt);
    for (const propName of propNames) {
      if (!propsMap.has(propName)) {
        propsMap.set(propName, { name: propName, type: "string", source });
      }
    }
  }
  return {
    events: Array.from(eventsMap.values()),
    event_properties: Array.from(propsMap.values())
  };
}
function parseCommonSection(lines, source) {
  const dataLines = [];
  let inSection = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (matchSection(trimmed, MD_SECTIONS.common_props)) {
      inSection = true;
      continue;
    }
    if (trimmed.startsWith("## ") && inSection) break;
    if (!inSection) continue;
    if (trimmed.startsWith("|") && !trimmed.match(/^\|\s*---/)) {
      const cells = trimmed.split("|").slice(1, -1).map((c) => c.trim());
      dataLines.push(cells);
    }
  }
  if (dataLines.length < 2) return [];
  const header = dataLines[0];
  const colIndex = {};
  header.forEach((h, i) => {
    if (h) colIndex[h] = i;
  });
  const nameCol = findCol(colIndex, MD_COL_PROP_NAME, 0);
  const displayCol = findCol(colIndex, MD_COL_DISPLAY_NAME, 1);
  const typeCol = findCol(colIndex, MD_COL_TYPE, 2);
  const descCol = findCol(colIndex, MD_COL_DESC, 3);
  const props = [];
  for (let i = 2; i < dataLines.length; i++) {
    const cells = dataLines[i];
    const name = trimCell(cells[nameCol]);
    if (!name || !/^[a-zA-Z#][a-zA-Z0-9_.]*$/.test(name)) continue;
    props.push({
      name,
      type: parseType(trimCell(cells[typeCol])),
      source,
      display_name: trimCell(cells[displayCol]) || void 0,
      desc: trimCell(cells[descCol]) || void 0
    });
  }
  return props;
}
function parseUserSection(lines, source) {
  const dataLines = [];
  let inSection = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (matchSection(trimmed, MD_SECTIONS.user_data)) {
      inSection = true;
      continue;
    }
    if (trimmed.startsWith("#") && inSection) break;
    if (!inSection) continue;
    if (trimmed.startsWith("|") && !trimmed.match(/^\|\s*---/)) {
      const cells = trimmed.split("|").slice(1, -1).map((c) => c.trim());
      dataLines.push(cells);
    }
  }
  if (dataLines.length < 2) return [];
  const header = dataLines[0];
  const colIndex = {};
  header.forEach((h, i) => {
    if (h) colIndex[h] = i;
  });
  const nameCol = findCol(colIndex, MD_COL_PROP_NAME, 0);
  const displayCol = findCol(colIndex, MD_COL_DISPLAY_NAME, 1);
  const typeCol = findCol(colIndex, MD_COL_TYPE, 2);
  const updateCol = findCol(colIndex, MD_COL_UPDATE, 3);
  const descCol = findCol(colIndex, MD_COL_DESC, 4);
  const tagCol = findCol(colIndex, MD_COL_TAG, 5);
  const props = [];
  for (let i = 2; i < dataLines.length; i++) {
    const cells = dataLines[i];
    const name = trimCell(cells[nameCol]);
    if (!name || !/^[a-zA-Z#][a-zA-Z0-9_.]*$/.test(name)) continue;
    const prop = {
      name,
      type: parseType(trimCell(cells[typeCol])),
      update_type: parseUpdateType2(trimCell(cells[updateCol])),
      source
    };
    const displayName = trimCell(cells[displayCol]);
    if (displayName) prop.display_name = displayName;
    const desc = trimCell(cells[descCol]);
    if (desc) prop.desc = desc;
    const tag = trimCell(cells[tagCol]);
    if (tag) prop.prop_tag = tag;
    props.push(prop);
  }
  return props;
}
async function readTemplateMd(filePath) {
  const content = await readFile3(filePath, "utf8");
  const lines = content.split("\n");
  const source = "template";
  let planName = "";
  for (const line of lines) {
    const m = line.match(/^#\s+(.+)$/);
    if (m) {
      planName = m[1].trim();
      break;
    }
  }
  const { events, event_properties } = parseEventSection(lines);
  const common_event_properties = parseCommonSection(lines, source);
  const user_properties = parseUserSection(lines, source);
  return {
    meta: {
      plan_name: planName,
      app_type: "",
      sdk_integration_mode: "client_only"
    },
    events,
    event_properties,
    common_event_properties,
    user_properties
  };
}
