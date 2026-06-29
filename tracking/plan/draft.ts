function injectAutotrackEvents(draft, locale = "zh") {
  const mode = draft.meta.sdk_integration_mode;
  if (mode === "server_only") {
    return draft;
  }
  const platforms = draft.meta.client_platforms;
  const sdkType = draft.meta.client_sdk_type || draft.meta.sdk_type;
  if (!platforms?.length && !sdkType) {
    return draft;
  }
  let autotrackEvents = [];
  const sdkTypeOrPlatforms = platforms && platforms.length >= 2 ? platforms : sdkType || platforms;
  if (Array.isArray(sdkTypeOrPlatforms)) {
    const allEvents = sdkTypeOrPlatforms.map((t2) => getAutotrackEvents(t2, locale)).flat();
    const seen = /* @__PURE__ */ new Set();
    autotrackEvents = allEvents.filter((e) => {
      if (seen.has(e.event_name)) return false;
      seen.add(e.event_name);
      return true;
    });
  } else {
    autotrackEvents = getAutotrackEvents(sdkTypeOrPlatforms, locale);
  }
  const existingNames = new Set(draft.events.map((e) => e.event_name));
  const newEvents = autotrackEvents.filter((e) => !existingNames.has(e.event_name));
  const eventsWithPlatform = newEvents.map((e) => ({
    ...e,
    platform: "client"
  }));
  draft.events.push(...eventsWithPlatform);
  return draft;
}
