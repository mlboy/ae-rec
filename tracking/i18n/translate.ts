var loaded = /* @__PURE__ */ new Map();
function i18nFile(locale) {
  const root = getPackageRoot();
  const candidates = [
    join2(root, "dist", "tracking", "i18n", "resources", "cli", `${locale}.json`),
    join2(root, "src", "tracking", "i18n", "resources", "cli", `${locale}.json`)
  ];
  for (const p of candidates) {
    if (existsSync2(p)) return p;
  }
  return candidates[candidates.length - 1];
}
function loadSync(locale) {
  if (loaded.has(locale)) return loaded.get(locale);
  try {
    const raw = readFileSync2(i18nFile(locale), "utf8");
    const tree = JSON.parse(raw);
    loaded.set(locale, tree);
    return tree;
  } catch {
    if (locale !== "en") {
      return loadSync("en");
    }
    loaded.set("en", {});
    return {};
  }
}
function t(key, params, locale) {
  const loc = locale ?? detectCliLocale();
  const tree = loadSync(loc);
  const parts = key.split(".");
  let node = tree;
  for (const part of parts) {
    if (typeof node !== "object" || node === null) return key;
    node = node[part];
  }
  if (typeof node !== "string") return key;
  if (params) {
    return node.replace(/\{(\w+)\}/g, (_, name) => String(params[name] ?? `{${name}}`));
  }
  return node;
}
