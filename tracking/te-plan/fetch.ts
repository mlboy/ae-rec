async function fetchPlan({ projectId, host }) {
  const client = await createTrackingClient(host);
  const data = await client.getProgram(projectId);
  if (!data) {
    throw new Error(t("error.fetch_no_data", { host }));
  }
  return normalize2(data);
}
function normalize2(data) {
  return {
    meta: { app_type: "unknown", sdk_integration_mode: "client_only", plan_name: "from-te" },
    events: (data.events ?? []).map((e) => ({
      event_name: e.eventName,
      display_name: e.displayName,
      event_tag: e.eventTag,
      event_desc: e.eventDesc,
      source: "chat",
      prop_names: e.props ?? []
    })),
    event_properties: (data.eventProps ?? []).map((p) => ({
      name: p.name,
      display_name: p.displayName,
      type: p.type?.toLowerCase() ?? "string",
      desc: p.desc,
      source: "chat"
    })),
    common_event_properties: (data.commonEventProps ?? []).map((p) => ({
      name: p.name,
      display_name: p.displayName,
      type: p.type?.toLowerCase() ?? "string",
      desc: p.desc,
      source: "chat"
    })),
    user_properties: (data.userProps ?? []).map((p) => ({
      name: p.name,
      display_name: p.displayName,
      type: p.type?.toLowerCase() ?? "string",
      desc: p.desc,
      update_type: p.updateType ?? "user_set",
      prop_tag: p.propTag,
      source: "chat"
    }))
  };
}
