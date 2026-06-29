import { readFile as readFile2, readdir as readdir2, stat } from "fs/promises";
import { join as join3 } from "path";
async function exists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}
async function readJson(p) {
  try {
    return JSON.parse(await readFile2(p, "utf8"));
  } catch {
    return null;
  }
}
async function classifyDir(cwd) {
  if (await exists(join3(cwd, "project.config.json"))) {
    const cfg = await readJson(join3(cwd, "project.config.json"));
    if (cfg && "miniprogramRoot" in cfg) return "mini-program";
  }
  if (await exists(join3(cwd, "ProjectSettings/ProjectVersion.txt"))) return "unity";
  if (await exists(join3(cwd, "Podfile"))) return "ios";
  if (await exists(join3(cwd, "build.gradle")) || await exists(join3(cwd, "settings.gradle"))) return "android";
  const pkg2 = await readJson(join3(cwd, "package.json"));
  if (pkg2) {
    const deps = { ...pkg2.dependencies ?? {}, ...pkg2.devDependencies ?? {} };
    if (deps.astro) return "web-astro";
    if (deps.next) return "web-nextjs";
    if (deps.react) return "web-react";
    if (deps.vue) return "web-vue";
    if (deps.express || deps.fastify || deps.koa) return "node-server";
    return "web-vanilla";
  }
  if (await exists(join3(cwd, "go.mod"))) return "go-server";
  if (await exists(join3(cwd, "pom.xml"))) return "java-server";
  if (await exists(join3(cwd, "pyproject.toml")) || await exists(join3(cwd, "requirements.txt"))) return "python-server";
  return "unknown";
}
async function classify(cwd) {
  const direct = await classifyDir(cwd);
  if (direct !== "unknown") return { appType: direct, subPath: void 0 };
  let entries;
  try {
    entries = await readdir2(cwd, { withFileTypes: true });
  } catch {
    return { appType: "unknown", subPath: void 0 };
  }
  const dirs = entries.filter((e) => e.isDirectory() && !e.name.startsWith(".") && e.name !== "node_modules").slice(0, 20);
  let vanillaMatch;
  for (const d of dirs) {
    const sub = await classifyDir(join3(cwd, d.name));
    if (sub !== "unknown" && sub !== "web-vanilla") {
      return { appType: sub, subPath: d.name };
    }
    if (sub === "web-vanilla" && !vanillaMatch) {
      vanillaMatch = { appType: sub, subPath: d.name };
    }
  }
  if (vanillaMatch) return vanillaMatch;
  return { appType: "unknown", subPath: void 0 };
}
function recommend(appType) {
  switch (appType) {
    case "web-react":
    case "web-vue":
    case "web-nextjs":
    case "web-vanilla":
    case "web-astro":
    case "ios":
    case "android":
    case "mini-program":
    case "unity":
      return ["A", "F"];
    case "node-server":
    case "python-server":
    case "go-server":
    case "java-server":
      return ["E", "F"];
    case "unknown":
    default:
      return ["B", "E"];
  }
}
async function detectProject(cwd) {
  const { appType, subPath } = await classify(cwd);
  return {
    appType,
    subPath,
    entryFiles: [],
    existingTracking: [],
    recommendedModes: recommend(appType)
  };
}
