function extractErrors(response) {
  const errors = [];
  if (response.data?.eventErrorMap) {
    for (const [errorType, items] of Object.entries(response.data.eventErrorMap)) {
      for (const item of items) {
        errors.push({ ...item, errorType });
      }
    }
  }
  if (response.data?.userErrorMap) {
    for (const [errorType, items] of Object.entries(response.data.userErrorMap)) {
      for (const item of items) {
        errors.push({ ...item, errorType });
      }
    }
  }
  return errors;
}
function fixDisplayDuplicate(draft, errors) {
  const duplicateDisplayNames = /* @__PURE__ */ new Map();
  for (const error of errors) {
    if (error.errorType === "event_prop_display_duplicate") {
      const names = duplicateDisplayNames.get(error.value) || [];
      names.push(error.value);
      duplicateDisplayNames.set(error.value, names);
    }
  }
  for (const prop of draft.event_properties) {
    if (duplicateDisplayNames.has(prop.display_name || "")) {
      const eventsUsingProp = draft.events.filter((e) => e.prop_names.includes(prop.name));
      if (prop.name.includes(".")) {
        prop.display_name = `\u660E\u7EC6${prop.display_name}`;
      } else if (eventsUsingProp.length > 0) {
        prop.display_name = `${prop.display_name}${t("fix.detail_suffix")}`;
      }
    }
  }
}
function fixArrayRowConsistency(draft, errors) {
  const compositeChildren = /* @__PURE__ */ new Map();
  const evProps = draft.event_properties ?? draft.common_properties ?? [];
  for (const prop of evProps) {
    if (prop.type === "array_row" || prop.type === "object") {
      compositeChildren.set(prop.name, []);
    }
  }
  for (const prop of evProps) {
    if (prop.name.includes(".")) {
      const parent = prop.name.split(".")[0];
      const children = compositeChildren.get(parent);
      if (children) {
        children.push(prop.name);
      }
    }
  }
  for (const event of draft.events) {
    if (!event.prop_names) continue;
    const propNamesSet = new Set(event.prop_names);
    for (const [parentName, children] of compositeChildren) {
      if (propNamesSet.has(parentName)) {
        for (const child of children) {
          if (!propNamesSet.has(child)) {
            event.prop_names.push(child);
          }
        }
        const parentProps = event.prop_names.filter(
          (p) => p === parentName || p.startsWith(parentName + ".")
        );
        const sorted = [parentName, ...children.filter((c) => event.prop_names.includes(c))];
        event.prop_names = event.prop_names.filter(
          (p) => !p.startsWith(parentName) || p === parentName
        );
        const idx = event.prop_names.indexOf(parentName);
        if (idx >= 0) {
          event.prop_names.splice(idx, 1, ...sorted);
        }
      }
    }
  }
}
function fixUnknownPropRefs(draft) {
  const fixed = [];
  const props = draft.event_properties ?? draft.common_properties ?? [];
  const eventPropNames = new Set(props.map((p) => p.name));
  for (const event of draft.events) {
    if (!event.prop_names) continue;
    const removed = [];
    event.prop_names = event.prop_names.filter((pn) => {
      if (pn.startsWith("#")) return true;
      if (eventPropNames.has(pn)) return true;
      removed.push(pn);
      return false;
    });
    if (removed.length > 0) {
      fixed.push(...removed.map((r) => `Removed unknown prop "${r}" from event "${event.event_name}"`));
    }
  }
  return fixed;
}
function fixDisplayNameDuplicates(draft) {
  const fixed = [];
  const pools = [
    { name: "event_properties", items: draft.event_properties ?? draft.common_properties ?? [] },
    { name: "common_event_properties", items: draft.common_event_properties ?? draft.common_properties ?? [] },
    { name: "user_properties", items: draft.user_properties ?? [] }
  ];
  for (const pool of pools) {
    const displayMap = /* @__PURE__ */ new Map();
    for (let i = 0; i < pool.items.length; i++) {
      const dn = pool.items[i].display_name;
      if (!dn) continue;
      const list = displayMap.get(dn) || [];
      list.push(i);
      displayMap.set(dn, list);
    }
    for (const [displayName, indices] of displayMap) {
      if (indices.length <= 1) continue;
      for (let j = 1; j < indices.length; j++) {
        const prop = pool.items[indices[j]];
        const newDisplayName = `${displayName} (${prop.name})`;
        prop.display_name = newDisplayName;
        fixed.push(`Disambiguated display name "${displayName}" \u2192 "${newDisplayName}" in ${pool.name}`);
      }
    }
  }
  return fixed;
}
function fixEventPropNameInvalid(draft, errors) {
  const invalidNames = /* @__PURE__ */ new Set();
  for (const error of errors) {
    if (error.errorType === "event_prop_name_invalid") {
      invalidNames.add(error.value);
    }
  }
  for (const prop of draft.event_properties) {
    if (invalidNames.has(prop.name)) {
      const fixedName = prop.name.replace(/([a-z])([A-Z])/g, "$1_$2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2").replace(/([A-Z])([A-Z][a-z])/g, "$1_$2").toLowerCase();
      const oldName = prop.name;
      prop.name = fixedName;
      for (const event of draft.events) {
        const idx = event.prop_names.indexOf(oldName);
        if (idx >= 0) {
          event.prop_names[idx] = fixedName;
        }
      }
      if (prop.display_name && !prop.display_name.includes("(")) {
        prop.display_name = `${prop.display_name}${t("fix.auto_fix_suffix")}`;
      }
    }
  }
}
function fixEventNameDuplicate(draft, errors) {
  const duplicateEvents = /* @__PURE__ */ new Set();
  for (const error of errors) {
    if (error.errorType === "event_name_duplicate") {
      duplicateEvents.add(error.value);
    }
  }
  const seen = /* @__PURE__ */ new Set();
  draft.events = draft.events.filter((event) => {
    if (duplicateEvents.has(event.event_name)) {
      if (seen.has(event.event_name)) {
        return false;
      }
      seen.add(event.event_name);
    }
    return true;
  });
}
function fixDraft(draft, response) {
  const errors = extractErrors(response);
  const fixed = [];
  if (errors.length === 0) {
    return fixed;
  }
  const errorTypes = new Set(errors.map((e) => e.errorType));
  if (errorTypes.has("event_prop_display_duplicate")) {
    fixDisplayDuplicate(draft, errors);
    fixed.push(t("fix.display_name_dedup"));
  }
  if (errorTypes.has("complex_event_property_should_has_same_child_property")) {
    fixArrayRowConsistency(draft, errors);
    fixed.push(t("fix.array_row_consistency"));
  }
  if (errorTypes.has("event_prop_name_invalid")) {
    fixEventPropNameInvalid(draft, errors);
    fixed.push(t("fix.event_prop_name_invalid"));
  }
  if (errorTypes.has("event_name_duplicate")) {
    fixEventNameDuplicate(draft, errors);
    fixed.push(t("fix.event_name_duplicate"));
  }
  return fixed;
}
function validateAndFix(draft) {
  const fixed = [];
  const unknownFixes = fixUnknownPropRefs(draft);
  if (unknownFixes.length > 0) {
    fixed.push(t("fix.unknown_prop_ref"));
  }
  const displayFixes = fixDisplayNameDuplicates(draft);
  if (displayFixes.length > 0) {
    fixed.push(t("fix.display_name_dedup"));
  }
  const compositeChildren = /* @__PURE__ */ new Map();
  const evProps = draft.event_properties ?? draft.common_properties ?? [];
  for (const prop of evProps) {
    if (prop.type === "array_row" || prop.type === "object") {
      compositeChildren.set(prop.name, []);
    }
  }
  for (const prop of evProps) {
    if (prop.name.includes(".")) {
      const parent = prop.name.split(".")[0];
      const children = compositeChildren.get(parent);
      if (children) {
        children.push(prop.name);
      }
    }
  }
  let needFix = false;
  for (const event of draft.events) {
    if (!event.prop_names) continue;
    for (const [parentName, children] of compositeChildren) {
      if (event.prop_names.includes(parentName)) {
        for (const child of children) {
          if (!event.prop_names.includes(child)) {
            needFix = true;
          }
        }
      }
    }
  }
  if (needFix) {
    fixArrayRowConsistency(draft, []);
    fixed.push(t("fix.array_row_consistency"));
  }
  return fixed;
}
