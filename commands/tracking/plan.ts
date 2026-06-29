var MAX_FIX_RETRIES = 3;
var TEMPLATE_DIRS = [
  resolve(getPackageRoot(), "tracking-plan-template"),
  resolve(getConfigDir(), "templates")
];
function registerPlan(cmd, rootProgram) {
  cmd.description("manage AE tracking plans");
  cmd.command("draft").description("Generate xlsx from draft.json (inject autotrack events; use --fix to auto-repair validation errors)").requiredOption("--in <path>", "draft JSON input").requiredOption("--out <path>", "xlsx output").option("--fix", "auto fix validation errors", false).action(async (opts) => {
    assertInputFilePath(opts.in, "--in");
    assertOutputFilePath(opts.out, "--out");
    const draft = JSON.parse(await readFile(opts.in, "utf8"));
    const locale = draft.meta.lang ?? detectCliLocale();
    injectAutotrackEvents(draft, locale);
    if (opts.fix) {
      const fixed = validateAndFix(draft);
      if (fixed.length > 0) {
        console.log(t("plan.draft_autofixed", { items: fixed.join(", ") }));
        await writeFile(opts.in, JSON.stringify(draft, null, 2), "utf8");
      }
    }
    try {
      validateDraft(draft);
    } catch (e) {
      if (!opts.fix) {
        throw e;
      }
      console.log(t("plan.draft_validation_failed_attempting_fix"));
      for (let retry = 0; retry < MAX_FIX_RETRIES; retry++) {
        const fixed = validateAndFix(draft);
        if (fixed.length === 0) {
          console.error(t("plan.no_auto_fix_available"));
          console.error(e instanceof Error ? e.message : String(e));
          process.exit(1);
        }
        console.log(t("plan.draft_fixed", { items: fixed.join(", ") }));
        await writeFile(opts.in, JSON.stringify(draft, null, 2), "utf8");
        try {
          validateDraft(draft);
          break;
        } catch (retryErr) {
          if (retry === MAX_FIX_RETRIES - 1) {
            console.error(t("plan.validate_still_errors_after_fix", {
              error: retryErr instanceof Error ? retryErr.message : String(retryErr)
            }));
            console.error(t("plan.max_fix_retries"));
            process.exit(1);
          }
        }
      }
    }
    await writeDraftXlsx(draft, opts.out, locale);
    const counts = `events=${draft.events.length}, event_props=${draft.event_properties.length}, common=${draft.common_event_properties.length}, user=${draft.user_properties.length}`;
    console.log(t("plan.wrote_xlsx", { path: opts.out, counts }));
  });
  cmd.command("validate").description("Validate draft.json structure and field rules").requiredOption("--in <path>", "draft JSON input").option("--fix", "auto fix validation errors", false).action(async (opts) => {
    assertInputFilePath(opts.in, "--in");
    const draft = JSON.parse(await readFile(opts.in, "utf8"));
    try {
      validateDraft(draft);
      console.log(t("plan.validate_passed"));
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      console.log(t("plan.validate_failed") + "\n" + errorMsg);
      if (opts.fix) {
        console.log("\n" + t("plan.attempting_auto_fix") + "...");
        const fixed = validateAndFix(draft);
        if (fixed.length > 0) {
          console.log(t("plan.fixed_items", { items: fixed.join(", ") }));
          await writeFile(opts.in, JSON.stringify(draft, null, 2), "utf8");
          console.log(t("plan.updated_file", { path: opts.in }));
          try {
            validateDraft(draft);
            console.log(t("plan.validate_passed_after_fix"));
          } catch (e2) {
            console.log(t("plan.validate_still_errors_after_fix", { error: e2 instanceof Error ? e2.message : String(e2) }));
          }
        } else {
          console.log(t("plan.no_auto_fix_available"));
        }
      }
    }
  });
  cmd.command("upload").description("Upload xlsx tracking plan to AE (conflict check, auto-fix retry, optional --switch-lang)").requiredOption("-p, --project <id>", "AE projectId", (v) => parseInt(v, 10)).requiredOption("--xlsx <path>", "xlsx file").requiredOption("--draft <path>", "draft JSON (for auto-fix)").option("--host <url>", HOST_OPTION_DESC).option("--lang <locale>", "xlsx language: zh / en / ja / ko").option("--replace", "delete existing plan first", false).option("--auto-fix", "auto fix upload errors and retry", true).option("--switch-lang", "auto switch AE project language to match xlsx", false).action(async (opts) => {
    assertInputFilePath(opts.draft, "--draft");
    assertInputFilePath(opts.xlsx, "--xlsx");
    const host = resolveTrackingHost(rootProgram, opts);
    let client = await createTrackingClient(host);
    const draftPre = JSON.parse(await readFile(opts.draft, "utf8"));
    const xlsxLocale = opts.lang ?? draftPre.meta.lang ?? detectCliLocale();
    const aeLocale = await client.getServerLang();
    if (aeLocale && aeLocale !== xlsxLocale) {
      console.log("\n" + t("plan.ae_lang_mismatch", { aeLang: aeLocale, xlsxLang: xlsxLocale }));
      if (opts.switchLang) {
        const aeLangCode = cliLocaleToAE(xlsxLocale);
        await client.saveUserAutoConfig(aeLangCode);
        console.log(t("plan.ae_lang_switched", { aeLang: aeLangCode }));
        await new Promise((r) => setTimeout(r, 2e3));
        client = await createTrackingClient(host);
      } else {
        console.log(t("plan.ae_lang_switch_hint"));
        process.exit(13);
      }
    }
    if (!opts.replace) {
      console.log(t("plan.checking_conflicts"));
      try {
        const existingDraft = await fetchPlan({ projectId: opts.project, host });
        const conflictResult = detectConflicts(draftPre, existingDraft);
        if (conflictResult.hasErrors) {
          const existingSummary = {
            events: existingDraft.events.length,
            eventProps: existingDraft.event_properties.length,
            commonProps: existingDraft.common_event_properties.length,
            userProps: existingDraft.user_properties.length
          };
          console.log("\n" + formatConflictReport(conflictResult, existingSummary));
          console.log("\n" + t("plan.cannot_append_mode"));
          return;
        }
        if (conflictResult.hasWarnings) {
          const existingSummary = {
            events: existingDraft.events.length,
            eventProps: existingDraft.event_properties.length,
            commonProps: existingDraft.common_event_properties.length,
            userProps: existingDraft.user_properties.length
          };
          console.log("\n" + formatConflictReport(conflictResult, existingSummary));
          console.log("\n" + t("plan.append_continue_note") + "\n");
        }
      } catch (e) {
        const errorMsg = e instanceof Error ? e.message : String(e);
        if (errorMsg.includes("return_code -1001") || errorMsg.includes("token expired") || errorMsg.includes("Session expired")) {
          console.log(t("plan.token_expired_refreshing"));
          client = await createTrackingClient(host);
        } else {
          console.log(t("plan.no_existing_plan"));
        }
      }
    }
    if (opts.replace) {
      const del = await client.deleteProgram(opts.project);
      console.log(t("plan.deleted_existing_plan", { message: del.return_message }));
      await new Promise((resolve2) => setTimeout(resolve2, 5e3));
    }
    let retryCount = 0;
    let draft = JSON.parse(await readFile(opts.draft, "utf8"));
    const locale = opts.lang ?? draft.meta.lang ?? "zh";
    let tokenRefreshed = false;
    let lastRes = null;
    while (retryCount < MAX_FIX_RETRIES) {
      const file = await readFile(opts.xlsx);
      lastRes = await client.uploadProgramExcel({
        projectId: opts.project,
        file,
        filename: path3.basename(opts.xlsx)
      });
      console.log(JSON.stringify(lastRes, null, 2));
      if (lastRes.return_code === -1001 && !tokenRefreshed) {
        console.log("[auth] token expired during upload, refreshing session...");
        client = await createTrackingClient(host);
        tokenRefreshed = true;
        continue;
      }
      const errors = extractErrors(lastRes);
      if (errors.length === 0 || lastRes.return_code !== 0) {
        break;
      }
      if (!opts.autoFix) {
        console.log("\n" + t("plan.upload_has_validation_errors"));
        break;
      }
      console.log("\n" + t("plan.auto_fixing_retry", { current: retryCount + 1, max: MAX_FIX_RETRIES }) + "...");
      const fixed = fixDraft(draft, lastRes);
      if (fixed.length === 0) {
        console.log(t("plan.no_auto_fix_upload"));
        break;
      }
      console.log(t("plan.fixed_items", { items: fixed.join(", ") }));
      await writeFile(opts.draft, JSON.stringify(draft, null, 2), "utf8");
      injectAutotrackEvents(draft, locale);
      await writeDraftXlsx(draft, opts.xlsx, locale);
      console.log(t("plan.regenerated_xlsx", { path: opts.xlsx }));
      retryCount++;
    }
    if (retryCount >= MAX_FIX_RETRIES) {
      console.log("\n" + t("plan.max_fix_retries"));
    }
    const msg = lastRes?.return_message ?? "";
    const isLangMismatch = msg.includes("\u65E0\u6CD5\u8BC6\u522B\u8868\u683C\u5185\u5BB9") || msg.includes("The content of the form cannot be recognized") || msg.includes("\u30C6\u30FC\u30D6\u30EB\u306E\u5185\u5BB9\u3092\u8A8D\u8B58\u3067\u304D\u307E\u305B\u3093") || msg.includes("\uD2B8\uB798\uD0B9 \uBC29\uC548\uC744 \uC2E4\uBCC4 \uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4");
    if (lastRes && lastRes.return_code !== 0 && isLangMismatch) {
      const xlsxLocale2 = opts.lang ?? draft.meta.lang ?? detectCliLocale();
      console.log("\n" + t("plan.language_mismatch_hint", { locale: xlsxLocale2 }));
    }
  });
  cmd.command("fetch").description("Fetch tracking plan from AE and output draft.json").requiredOption("-p, --project <id>", "AE projectId", (v) => parseInt(v, 10)).option("--host <url>", HOST_OPTION_DESC).option("--out <path>", "write to file instead of stdout").action(async (opts) => {
    if (opts.out) assertOutputFilePath(opts.out, "--out");
    const host = resolveTrackingHost(rootProgram, opts);
    const draft = await fetchPlan({ projectId: opts.project, host });
    const s = JSON.stringify(draft, null, 2) + "\n";
    if (opts.out) {
      await writeFile(opts.out, s, "utf8");
    } else process.stdout.write(s);
  });
  cmd.command("archive").description("Copy draft.xlsx to plans/ and record archive metadata in draft.json").requiredOption("--draft <path>", "draft.json path").requiredOption("--xlsx <path>", "draft.xlsx path").requiredOption("--name <name>", "plan name for filename").option("--plans-dir <dir>", "plans output directory", resolve(process.cwd(), "plans")).action(async (opts) => {
    assertInputFilePath(opts.draft, "--draft");
    assertInputFilePath(opts.xlsx, "--xlsx");
    const stamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const dest = resolve(opts.plansDir, `${stamp}-${opts.name}.xlsx`);
    if (existsSync4(dest)) {
      console.error(t("plan.archive_exists", { path: dest }));
      console.error(t("plan.remove_or_rename"));
      return;
    }
    try {
      await cp(opts.xlsx, dest);
    } catch (e) {
      if (e.code === "EEXIST") {
        console.error(t("plan.archive_exists", { path: dest }));
        console.error(t("plan.remove_or_rename"));
        return;
      }
      throw e;
    }
    const draft = JSON.parse(await readFile(opts.draft, "utf8"));
    draft.meta.archived_at = stamp;
    draft.meta.archived_path = dest;
    await writeFile(opts.draft, JSON.stringify(draft, null, 2), "utf8");
    console.log(t("plan.archived_to", { path: dest }));
    console.log(t("plan.draft_updated_archived", { stamp }));
  });
  cmd.command("delete").description("Delete the entire tracking plan from an AE project").requiredOption("-p, --project <id>", "AE projectId", (v) => parseInt(v, 10)).option("--host <url>", HOST_OPTION_DESC).action(async (opts) => {
    const host = resolveTrackingHost(rootProgram, opts);
    const client = await createTrackingClient(host);
    const res = await client.deleteProgram(opts.project);
    console.log(JSON.stringify(res, null, 2));
  });
  cmd.command("list-templates").description("List bundled and user tracking plan templates (xlsx/md)").action(async () => {
    const found = [];
    for (const dir of TEMPLATE_DIRS) {
      if (!existsSync4(dir)) continue;
      let entries = [];
      try {
        entries = await readdir(dir);
      } catch {
        continue;
      }
      for (const f of entries) {
        if (!f.endsWith(".xlsx")) continue;
        const base = f.replace(/\.xlsx$/i, "");
        const mdPath = resolve(dir, base + ".md");
        const hasMd = existsSync4(mdPath);
        found.push({
          path: hasMd ? mdPath : resolve(dir, f),
          name: base,
          hasMd
        });
      }
    }
    if (found.length === 0) {
      console.log(t("plan.no_templates_found", { dirs: TEMPLATE_DIRS.join(", ") }));
      return;
    }
    console.log(t("plan.templates_found", { count: found.length }) + "\n");
    for (const tmpl of found) {
      const mdNote = tmpl.hasMd ? t("plan.template_md_label") : t("plan.template_xlsx_label");
      console.log(`  ${tmpl.name}${mdNote}`);
      console.log(`    ${tmpl.path}`);
    }
  });
}
