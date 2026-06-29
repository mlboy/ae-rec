var SHEET_NAMES = {
  event_data: {
    zh: "#\u4E8B\u4EF6\u6570\u636E",
    en: "#event data",
    ja: "#\u30A4\u30D9\u30F3\u30C8\u30C7\u30FC\u30BF",
    ko: "#\uC774\uBCA4\uD2B8 \uB370\uC774\uD130"
  },
  common_props: {
    zh: "#\u516C\u5171\u4E8B\u4EF6\u5C5E\u6027",
    en: "#super property",
    ja: "#\u30D1\u30D6\u30EA\u30C3\u30AF\u30A4\u30D9\u30F3\u30C8\u30D7\u30ED\u30D1\u30C6\u30A3",
    ko: "#\uACF5\uD1B5 \uC774\uBCA4\uD2B8 \uC18D\uC131"
  },
  user_data: {
    zh: "#\u7528\u6237\u6570\u636E",
    en: "#user data",
    ja: "#\u30E6\u30FC\u30B6\u30FC\u30C7\u30FC\u30BF",
    ko: "#\uC720\uC800 \uB370\uC774\uD130"
  },
  user_id: {
    zh: "#\u7528\u6237ID\u4F53\u7CFB",
    en: "#ID mapping rule",
    ja: "#\u30E6\u30FC\u30B6\u30FCID\u30B7\u30B9\u30C6\u30E0",
    ko: "#\uC720\uC800 ID \uCCB4\uACC4"
  }
};
function sheetName(key, locale) {
  return SHEET_NAMES[key][locale];
}
function allSheetNames(key) {
  return Object.values(SHEET_NAMES[key]);
}
