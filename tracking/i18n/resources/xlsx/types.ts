var PROP_TYPE_DISPLAY = {
  string: { zh: "\u6587\u672C", en: "string", ja: "\u30B9\u30C8\u30EA\u30F3\u30B0", ko: "string" },
  number: { zh: "\u6570\u503C", en: "number", ja: "\u6570\u5024", ko: "number" },
  bool: { zh: "\u5E03\u5C14", en: "boolean", ja: "\u30D6\u30FC\u30EB\u5024", ko: "boolean" },
  datetime: { zh: "\u65F6\u95F4", en: "datetime", ja: "\u6642\u9593", ko: "time" },
  object: { zh: "\u5BF9\u8C61", en: "object", ja: "\u30AA\u30D6\u30B8\u30A7\u30AF\u30C8", ko: "object" },
  array_row: { zh: "\u5BF9\u8C61\u7EC4", en: "object[]", ja: "\u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u914D\u5217", ko: "object_array" },
  array_string: { zh: "\u5217\u8868", en: "string[]", ja: "\u914D\u5217", ko: "string_array" }
};
function typeToDisplay(type, locale) {
  return PROP_TYPE_DISPLAY[type][locale];
}
var ALL_DISPLAY_TO_TYPE = {};
for (const [canonical, locales] of Object.entries(PROP_TYPE_DISPLAY)) {
  for (const val of Object.values(locales)) {
    ALL_DISPLAY_TO_TYPE[val] = canonical;
  }
}
var ALIASES = {
  // zh alias（行业模板）
  "\u5B57\u7B26\u4E32": "string",
  "\u5BF9\u8C61": "object",
  // en alias
  "String": "string",
  "Number": "number",
  "Boolean": "bool",
  "Bool": "bool",
  "DateTime": "datetime",
  "Time": "datetime",
  "Object": "object",
  "Row": "object",
  "Object Array": "array_row",
  "List": "array_string",
  "String Array": "array_string",
  // ja alias
  "\u6587\u5B57\u5217": "string",
  "\u30C6\u30AD\u30B9\u30C8": "string",
  "\u30D6\u30FC\u30EB": "bool",
  "\u65E5\u6642": "datetime",
  // ko alias
  "\uD14D\uC2A4\uD2B8": "string",
  "\uBB38\uC790\uC5F4": "string",
  "\uC22B\uC790": "number",
  "\uBD80\uC6B8": "bool",
  "\uB0A0\uC9DC\uC2DC\uAC04": "datetime",
  "\uAC1D\uCCB4 \uBC30\uC5F4": "array_row",
  "\uB9AC\uC2A4\uD2B8": "array_string"
};
Object.assign(ALL_DISPLAY_TO_TYPE, ALIASES);
function displayToType(raw) {
  const trimmed = raw.trim();
  return ALL_DISPLAY_TO_TYPE[trimmed] ?? null;
}
