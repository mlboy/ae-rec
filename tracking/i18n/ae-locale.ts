function aeLocaleToCli(raw) {
  const normalized = raw.trim().replace("-", "_").toLowerCase();
  if (normalized.startsWith("zh")) return "zh";
  if (normalized.startsWith("en")) return "en";
  if (normalized.startsWith("ja")) return "ja";
  if (normalized.startsWith("ko")) return "ko";
  return null;
}
function cliLocaleToAE(locale) {
  switch (locale) {
    case "zh":
      return "zh_CN";
    case "en":
      return "en_US";
    case "ja":
      return "ja_JP";
    case "ko":
      return "ko_KR";
  }
}
