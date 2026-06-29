var VALID_LOCALES = /* @__PURE__ */ new Set(["zh", "en", "ja", "ko"]);
function normalize(raw) {
  const lower = raw.trim().toLowerCase();
  if (lower.startsWith("zh") || lower.startsWith("cn")) return "zh";
  if (lower.startsWith("ja") || lower.startsWith("jp")) return "ja";
  if (lower.startsWith("ko") || lower.startsWith("kr")) return "ko";
  if (lower.startsWith("en")) return "en";
  if (VALID_LOCALES.has(lower)) return lower;
  return "en";
}
var _cliLocale;
function detectCliLocale() {
  if (_cliLocale) return _cliLocale;
  if (process.env.AE_LANG) {
    _cliLocale = normalize(process.env.AE_LANG);
    return _cliLocale;
  }
  const sys = (process.env.LANG || process.env.LC_ALL || process.env.LANGUAGE || "").toLowerCase();
  if (sys) {
    _cliLocale = normalize(sys);
    return _cliLocale;
  }
  _cliLocale = "en";
  return _cliLocale;
}
