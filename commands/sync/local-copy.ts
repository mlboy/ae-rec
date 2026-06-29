import {
  cpSync,
  existsSync as existsSync2,
  mkdirSync,
  readFileSync as readFileSync2,
  realpathSync as realpathSync2,
  rmSync,
  statSync as statSync2,
  writeFileSync
} from "fs";
import path from "path";
var SKILL_SLUG_RE = /^[a-z0-9-]+$/;
var SKILL_MANIFEST_FILE = ".skill-manifest.json";
function updateSkillManifestForSource(sourceDir, slug) {
  if (!SKILL_SLUG_RE.test(slug)) {
    throw new Error(`\u975E\u6CD5 Skill slug: ${slug}`);
  }
  const sourceAbs = path.resolve(sourceDir);
  if (!statSync2(sourceAbs).isDirectory()) {
    throw new Error(`Skill \u6E90\u8DEF\u5F84\u4E0D\u662F\u76EE\u5F55: ${sourceDir}`);
  }
  const manifestPath = path.join(path.dirname(sourceAbs), SKILL_MANIFEST_FILE);
  let manifest = [];
  if (existsSync2(manifestPath)) {
    const parsed = JSON.parse(readFileSync2(manifestPath, "utf8"));
    if (!Array.isArray(parsed)) {
      throw new Error(`Skill manifest \u4E0D\u662F\u6570\u7EC4: ${manifestPath}`);
    }
    manifest = parsed;
  }
  if (manifest.includes(slug)) {
    return { manifestPath, changed: false };
  }
  manifest.push(slug);
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  return { manifestPath, changed: true };
}
function copySkillPackageToTarget(args) {
  if (!SKILL_SLUG_RE.test(args.slug)) {
    throw new Error(`\u975E\u6CD5 Skill slug: ${args.slug}`);
  }
  if (!path.isAbsolute(args.targetRoot)) {
    throw new Error(`skillTargetRoot \u5FC5\u987B\u662F\u7EDD\u5BF9\u8DEF\u5F84: ${args.targetRoot}`);
  }
  const sourceReal = realpathSync2(args.sourceDir);
  if (!statSync2(sourceReal).isDirectory()) {
    throw new Error(`Skill \u6E90\u8DEF\u5F84\u4E0D\u662F\u76EE\u5F55: ${args.sourceDir}`);
  }
  const targetDir = path.join(args.targetRoot, args.slug);
  const targetAbs = path.resolve(targetDir);
  if (targetAbs === sourceReal || targetAbs.startsWith(`${sourceReal}${path.sep}`)) {
    return { targetDir, skipped: true };
  }
  if (existsSync2(targetDir)) {
    const targetReal = realpathSync2(targetDir);
    if (targetReal === sourceReal) {
      return { targetDir, skipped: true };
    }
    rmSync(targetDir, { recursive: true, force: true });
  }
  mkdirSync(args.targetRoot, { recursive: true });
  cpSync(sourceReal, targetDir, { recursive: true, dereference: true });
  return { targetDir, skipped: false };
}
