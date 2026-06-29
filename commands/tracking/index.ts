function registerTracking(program2) {
  const tracking = program2.command("tracking").description("AE tracking plan lifecycle (xlsx, debug, wiki)");
  registerPlan(tracking.command("plan"), program2);
  registerCode(tracking.command("code"));
  registerWiki(tracking.command("wiki"));
  registerLang(tracking.command("lang"), program2);
}
