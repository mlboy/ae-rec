var SUPPORTED = ["zh", "en", "ja", "ko"];
var SUPPORTED_LABELS = {
  zh: "\u4E2D\u6587 (Chinese)",
  en: "English",
  ja: "\u65E5\u672C\u8A9E (Japanese)",
  ko: "\uD55C\uAD6D\uC5B4 (Korean)"
};
function registerLang(cmd, rootProgram) {
  cmd.description("manage AE server language for tracking commands");
  cmd.command("set").description("set the AE server language").argument("<locale>", "language code: zh / en / ja / ko").option("--host <url>", HOST_OPTION_DESC).action(async (locale, opts) => {
    const normalized = locale.trim().toLowerCase();
    if (!SUPPORTED.includes(normalized)) {
      console.error(`Unsupported language: "${locale}"`);
      console.error("Supported languages:");
      for (const code of SUPPORTED) {
        console.error(`  ${code} \u2014 ${SUPPORTED_LABELS[code]}`);
      }
      process.exit(1);
    }
    const host = resolveTrackingHost(rootProgram, opts);
    const client = await createTrackingClient(host);
    const aeCode = cliLocaleToAE(normalized);
    await client.saveUserAutoConfig(aeCode);
    process.stderr.write(`[ae-cli] Server language saved: ${aeCode}
`);
    const config = await client.getUserAutoConfig();
    if (config) {
      const serverLang = config.lang ?? config.umi_locale ?? config.locale;
      console.log(`Server response: ${JSON.stringify({ lang: serverLang })}`);
    } else {
      console.log("Server response: (empty)");
    }
  });
}
