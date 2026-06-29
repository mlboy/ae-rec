var PLATFORM_TO_XLSX = {
  "client": "client",
  "server": "server",
  "both": "client,server"
};
var VALID_PROP_TYPES = /* @__PURE__ */ new Set(["string", "number", "bool", "datetime", "object", "array_row", "array_string"]);
var VALID_UPDATE_TYPES = /* @__PURE__ */ new Set(["user_set", "user_setOnce", "user_add"]);
var SNAKE_CASE_RE = /^[a-z][a-z0-9_]*$/;
var PROP_NAME_RE = /^[a-zA-Z#][a-zA-Z0-9_.]*$/;
function validateDraft(d) {
  const errors = [];
  const eventNames = /* @__PURE__ */ new Set();
  for (const evt of d.events) {
    if (!SNAKE_CASE_RE.test(evt.event_name)) {
      errors.push(`Event name "${evt.event_name}" does not match snake_case pattern`);
    }
    if (eventNames.has(evt.event_name)) {
      errors.push(`Duplicate event_name: "${evt.event_name}"`);
    }
    eventNames.add(evt.event_name);
  }
  const eventProps = d.event_properties ?? d.common_properties ?? [];
  const eventPropNames = /* @__PURE__ */ new Set();
  const compositeProps = new Set(
    eventProps.filter((p) => p.type === "array_row" || p.type === "object").map((p) => p.name)
  );
  for (const prop of eventProps) {
    if (!PROP_NAME_RE.test(prop.name)) {
      errors.push(`Event property name "${prop.name}" has invalid characters`);
    }
    if (prop.name.includes(".")) {
      const parent = prop.name.split(".")[0];
      if (!compositeProps.has(parent)) {
        errors.push(`Nested property "${prop.name}" references non-composite parent "${parent}"`);
      }
    }
    if (!VALID_PROP_TYPES.has(prop.type)) {
      errors.push(`Event property "${prop.name}" has invalid type: "${prop.type}"`);
    }
    if (eventPropNames.has(prop.name)) {
      errors.push(`Duplicate event property name: "${prop.name}"`);
    }
    eventPropNames.add(prop.name);
  }
  const commonProps = d.common_event_properties ?? d.common_properties ?? [];
  const commonPropNames = /* @__PURE__ */ new Set();
  for (const prop of commonProps) {
    if (!VALID_PROP_TYPES.has(prop.type)) {
      errors.push(`Common event property "${prop.name}" has invalid type: "${prop.type}"`);
    }
    if (commonPropNames.has(prop.name)) {
      errors.push(`Duplicate common event property name: "${prop.name}"`);
    }
    commonPropNames.add(prop.name);
  }
  const userPropNames = /* @__PURE__ */ new Set();
  for (const prop of d.user_properties) {
    if (!VALID_PROP_TYPES.has(prop.type)) {
      errors.push(`User property "${prop.name}" has invalid type: "${prop.type}"`);
    }
    if (prop.update_type && !VALID_UPDATE_TYPES.has(prop.update_type)) {
      errors.push(`User property "${prop.name}" has invalid update_type: "${prop.update_type}"`);
    }
    if (userPropNames.has(prop.name)) {
      errors.push(`Duplicate user property name: "${prop.name}"`);
    }
    userPropNames.add(prop.name);
  }
  for (const evt of d.events) {
    if (!evt.prop_names) continue;
    for (const propName of evt.prop_names) {
      if (propName.startsWith("#")) continue;
      if (!eventPropNames.has(propName)) {
        errors.push(`Event "${evt.event_name}" references unknown event property "${propName}"`);
      }
    }
  }
  const eventDisplayNames = /* @__PURE__ */ new Map();
  for (const prop of eventProps) {
    if (prop.display_name) {
      const names = eventDisplayNames.get(prop.display_name) || [];
      names.push(prop.name);
      eventDisplayNames.set(prop.display_name, names);
    }
  }
  for (const [displayName, names] of eventDisplayNames) {
    if (names.length > 1) {
      errors.push(`Display name "${displayName}" is used by multiple event properties: ${names.join(", ")}`);
    }
  }
  const commonDisplayNames = /* @__PURE__ */ new Map();
  for (const prop of commonProps) {
    if (prop.display_name) {
      const names = commonDisplayNames.get(prop.display_name) || [];
      names.push(prop.name);
      commonDisplayNames.set(prop.display_name, names);
    }
  }
  for (const [displayName, names] of commonDisplayNames) {
    if (names.length > 1) {
      errors.push(`Display name "${displayName}" is used by multiple common properties: ${names.join(", ")}`);
    }
  }
  const userDisplayNames = /* @__PURE__ */ new Map();
  for (const prop of d.user_properties) {
    if (prop.display_name) {
      const names = userDisplayNames.get(prop.display_name) || [];
      names.push(prop.name);
      userDisplayNames.set(prop.display_name, names);
    }
  }
  for (const [displayName, names] of userDisplayNames) {
    if (names.length > 1) {
      errors.push(`Display name "${displayName}" is used by multiple user properties: ${names.join(", ")}`);
    }
  }
  const compositeChildren = /* @__PURE__ */ new Map();
  for (const prop of eventProps) {
    if (prop.type === "array_row" || prop.type === "object") {
      compositeChildren.set(prop.name, /* @__PURE__ */ new Set());
    }
  }
  for (const prop of eventProps) {
    if (prop.name.includes(".")) {
      const parent = prop.name.split(".")[0];
      const children = compositeChildren.get(parent);
      if (children) {
        children.add(prop.name);
      }
    }
  }
  for (const evt of d.events) {
    if (!evt.prop_names) continue;
    for (const parentName of compositeProps) {
      if (evt.prop_names.includes(parentName)) {
        const eventChildren = evt.prop_names.filter((p) => p.startsWith(parentName + "."));
        const expectedChildren = compositeChildren.get(parentName);
        if (expectedChildren && eventChildren.length > 0) {
          for (const child of expectedChildren) {
            if (!eventChildren.includes(child)) {
              errors.push(`Event "${evt.event_name}" uses "${parentName}" but missing child "${child}"`);
            }
          }
        }
      }
    }
  }
  const childPropTypes = /* @__PURE__ */ new Map();
  for (const prop of eventProps) {
    if (prop.name.includes(".")) {
      const childName = prop.name;
      const existing = childPropTypes.get(childName);
      if (existing) {
        if (existing.type !== prop.type) {
          errors.push(`Child property "${childName}" has inconsistent types: "${existing.type}" vs "${prop.type}" (used in events: ${existing.events.join(", ")})`);
        }
      } else {
        childPropTypes.set(childName, { type: prop.type, events: [] });
      }
    }
  }
  if (errors.length > 0) {
    throw new Error(`Draft validation failed:
${errors.map((e) => "  - " + e).join("\n")}`);
  }
}
async function writeDraftXlsx(d, outPath, locale = "zh") {
  validateDraft(d);
  const workbook = new ExcelJS.Workbook();
  const eventSheet = workbook.addWorksheet(sheetName("event_data", locale));
  eventSheet.addRow([
    headerName("event_name", locale),
    headerName("event_display_name", locale),
    headerName("event_desc", locale),
    headerName("event_tag", locale),
    headerName("platform", locale),
    headerName("prop_name", locale),
    headerName("prop_display_name", locale),
    headerName("prop_type", locale),
    headerName("prop_desc", locale)
  ]);
  const propByName = new Map(d.event_properties.map((p) => [p.name, p]));
  for (const evt of d.events) {
    const startRow = eventSheet.rowCount + 1;
    const platformStr = evt.platform ? PLATFORM_TO_XLSX[evt.platform] : "";
    if (evt.prop_names.length === 0) {
      eventSheet.addRow([
        evt.event_name,
        evt.display_name ?? "",
        evt.event_desc ?? "",
        evt.event_tag ?? "",
        platformStr,
        "",
        "",
        "",
        ""
      ]);
    } else {
      for (const propName of evt.prop_names) {
        const prop = propByName.get(propName);
        eventSheet.addRow([
          evt.event_name,
          evt.display_name ?? "",
          evt.event_desc ?? "",
          evt.event_tag ?? "",
          platformStr,
          prop?.name ?? propName,
          prop?.display_name ?? "",
          prop ? typeToDisplay(prop.type, locale) : "",
          prop?.desc ?? ""
        ]);
      }
      const endRow = eventSheet.rowCount;
      if (endRow > startRow) {
        for (const col of ["A", "B", "C", "D", "E"]) {
          eventSheet.mergeCells(`${col}${startRow}:${col}${endRow}`);
        }
      }
    }
  }
  const commonSheet = workbook.addWorksheet(sheetName("common_props", locale));
  commonSheet.addRow([
    headerName("common_prop_name", locale),
    headerName("common_prop_display_name", locale),
    headerName("common_prop_type", locale),
    headerName("common_prop_desc", locale)
  ]);
  for (const prop of d.common_event_properties) {
    commonSheet.addRow([
      prop.name,
      prop.display_name ?? "",
      typeToDisplay(prop.type, locale),
      prop.desc ?? ""
    ]);
  }
  const userSheet = workbook.addWorksheet(sheetName("user_data", locale));
  userSheet.addRow([
    headerName("user_prop_name", locale),
    headerName("user_prop_display_name", locale),
    headerName("user_prop_type", locale),
    headerName("update_type", locale),
    headerName("user_prop_desc", locale),
    headerName("prop_tag", locale)
  ]);
  for (const prop of d.user_properties) {
    userSheet.addRow([
      prop.name,
      prop.display_name ?? "",
      typeToDisplay(prop.type, locale),
      prop.update_type ?? "user_set",
      // 默认 user_set
      prop.desc ?? "",
      prop.prop_tag ?? ""
    ]);
  }
  const userIdSheet = workbook.addWorksheet(sheetName("user_id", locale));
  userIdSheet.addRow([
    headerName("user_id_prop_name", locale),
    headerName("user_id_display_name", locale),
    headerName("user_id_desc", locale),
    headerName("user_id_value_desc", locale)
  ]);
  userIdSheet.addRow(["#account_id", t("user_id.account_id_display", {}, locale), t("user_id.system_property", {}, locale), t("user_id.set_to", { field: d.meta.user_identity?.account_id_field ?? "account ID" }, locale)]);
  userIdSheet.addRow(["#distinct_id", t("user_id.distinct_id_display", {}, locale), t("user_id.system_property", {}, locale), t("user_id.auto_generated", {}, locale)]);
  await workbook.xlsx.writeFile(outPath);
}
