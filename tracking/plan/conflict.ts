function detectConflicts(newDraft, existingDraft) {
  const conflicts = [];
  for (const newProp of newDraft.event_properties) {
    const existingProp = existingDraft.event_properties.find((p) => p.name === newProp.name);
    if (existingProp && existingProp.type !== newProp.type) {
      conflicts.push({
        type: "property_type_conflict",
        severity: "error",
        name: newProp.name,
        existingType: existingProp.type,
        newType: newProp.type
      });
    }
  }
  for (const newProp of newDraft.common_event_properties) {
    const existingProp = existingDraft.common_event_properties.find((p) => p.name === newProp.name);
    if (existingProp && existingProp.type !== newProp.type) {
      conflicts.push({
        type: "property_type_conflict",
        severity: "error",
        name: newProp.name,
        existingType: existingProp.type,
        newType: newProp.type
      });
    }
  }
  for (const newProp of newDraft.user_properties) {
    const existingProp = existingDraft.user_properties.find((p) => p.name === newProp.name);
    if (existingProp && existingProp.type !== newProp.type) {
      conflicts.push({
        type: "property_type_conflict",
        severity: "error",
        name: newProp.name,
        existingType: existingProp.type,
        newType: newProp.type
      });
    }
  }
  for (const newEvent of newDraft.events) {
    const existingEvent = existingDraft.events.find((e) => e.event_name === newEvent.event_name);
    if (existingEvent) {
      conflicts.push({
        type: "event_exists",
        severity: "warning",
        name: newEvent.event_name,
        existingPropCount: existingEvent.prop_names.length,
        newPropCount: newEvent.prop_names.length
      });
    }
  }
  return {
    hasErrors: conflicts.some((c) => c.severity === "error"),
    hasWarnings: conflicts.some((c) => c.severity === "warning"),
    conflicts
  };
}
function formatConflictReport(result, existingSummary) {
  const lines = [];
  lines.push(t("conflict.existing_plan_title"));
  lines.push(t("conflict.events_count", { count: existingSummary.events }));
  lines.push(t("conflict.event_props_count", { count: existingSummary.eventProps }));
  lines.push(t("conflict.common_props_count", { count: existingSummary.commonProps }));
  lines.push(t("conflict.user_props_count", { count: existingSummary.userProps }));
  lines.push("");
  if (result.hasErrors) {
    lines.push(t("conflict.severe_conflict_title"));
    lines.push("");
    lines.push(t("conflict.type_conflict_explanation"));
    lines.push("");
    lines.push(t("conflict.type_conflict_table_header"));
    lines.push("|---|---|---|");
    for (const c of result.conflicts.filter((c2) => c2.type === "property_type_conflict")) {
      lines.push(`| ${c.name} | ${c.existingType} | ${c.newType} |`);
    }
    lines.push("");
    lines.push(t("conflict.suggestion"));
    lines.push(t("conflict.suggestion_fix_types"));
    lines.push(t("conflict.suggestion_use_replace"));
  }
  if (result.hasWarnings && !result.hasErrors) {
    lines.push(t("conflict.warning_event_exists_title"));
    lines.push("");
    for (const c of result.conflicts.filter((c2) => c2.type === "event_exists")) {
      lines.push(t("conflict.event_exists_detail", { name: c.name, existingCount: c.existingPropCount ?? 0, newCount: c.newPropCount ?? 0 }));
    }
    lines.push("");
    lines.push(t("conflict.append_note"));
    lines.push(t("conflict.append_note_1"));
    lines.push(t("conflict.append_note_2"));
    lines.push(t("conflict.append_note_3"));
  }
  return lines.join("\n");
}
