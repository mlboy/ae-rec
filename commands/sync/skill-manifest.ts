import { existsSync, readFileSync, writeFileSync } from "fs";
var SKILL_MANIFEST_FILE = ".skill-manifest.json";
function isSkillScope(value) {
  return value === "personal" || value === "company" || value === "system";
}
function uniqueEntries(entries) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const entry of entries) {
    if (seen.has(entry.dirName)) continue;
    seen.add(entry.dirName);
    out.push(entry);
  }
  return out;
}
function readSkillManifestEntries(manifestPath) {
  if (!existsSync(manifestPath)) return [];
  let parsed;
  try {
    parsed = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    return [];
  }
  if (Array.isArray(parsed)) {
    const entries = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const entry = item;
      if (typeof entry.dirName !== "string" || !isSkillScope(entry.scope))
        continue;
      entries.push({ dirName: entry.dirName, scope: entry.scope });
    }
    return uniqueEntries(entries);
  }
  return [];
}
function writeSkillManifestEntries(manifestPath, entries) {
  writeFileSync(
    manifestPath,
    JSON.stringify(uniqueEntries(entries), null, 2) + "\n",
    "utf8"
  );
}
