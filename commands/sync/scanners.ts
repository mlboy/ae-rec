import { createHash } from "crypto";
import { readdirSync, readFileSync, statSync, lstatSync, existsSync, realpathSync } from "fs";
import { homedir } from "os";
import { basename, join, relative, sep } from "path";
var SECRET_PATTERN = /TOKEN|SECRET|KEY|PASSWORD/i;
var SKILL_SCOPE_MARKER = ".te-agent-scope.json";
function safeLstat(p) {
  try {
    return lstatSync(p);
  } catch {
    return null;
  }
}
function safeReaddir(p) {
  try {
    return readdirSync(p);
  } catch {
    return [];
  }
}
function readSkillFile(filePath) {
  try {
    const content = readFileSync(filePath, "utf8");
    const stat = statSync(filePath);
    return { content, mtime: stat.mtime };
  } catch {
    return null;
  }
}
function sha256(content) {
  return createHash("sha256").update(content).digest("hex");
}
function getCurrentWorkspace(home) {
  const cwd = process.cwd();
  const wsRoot = join(home, "workspaces");
  const rel = relative(wsRoot, cwd);
  if (rel !== "" && !rel.startsWith("..") && !rel.startsWith(sep)) {
    const name = rel.split(sep)[0];
    return { dir: join(wsRoot, name), name };
  }
  if (existsSync(join(cwd, ".claude"))) {
    return { dir: cwd, name: basename(cwd) };
  }
  return null;
}
function scanSkillsInDir(dir, source, workspacePath) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const slug of safeReaddir(dir)) {
    const slugDir = join(dir, slug);
    const lst = safeLstat(slugDir);
    if (!lst) continue;
    const isSymlink = lst.isSymbolicLink();
    let isDir = lst.isDirectory();
    if (isSymlink) {
      try {
        isDir = statSync(slugDir).isDirectory();
      } catch {
        continue;
      }
    }
    if (!isDir) continue;
    if (existsSync(join(slugDir, SKILL_SCOPE_MARKER))) continue;
    const filePath = join(slugDir, "SKILL.md");
    if (!existsSync(filePath)) continue;
    const file = readSkillFile(filePath);
    if (!file) continue;
    out.push({
      slug,
      source,
      workspacePath,
      dirPath: slugDir,
      filePath,
      content: file.content,
      checksum: sha256(file.content),
      mtime: file.mtime.toISOString(),
      isSymlink
    });
  }
  return out;
}
function scanSkills() {
  const home = process.env.HOME || homedir();
  const workspace = getCurrentWorkspace(home);
  if (!workspace) return [];
  return scanSkillsInDir(join(workspace.dir, ".claude", "skills"), "workspace", workspace.name);
}
function readJsonSafe(p) {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return null;
  }
}
function detectSecrets(env) {
  if (!env) return false;
  return Object.keys(env).some((k) => SECRET_PATTERN.test(k));
}
function parseMcpServers(servers, source, workspacePath, options = { filterScope: true }) {
  if (!servers || typeof servers !== "object") return [];
  const out = [];
  for (const [slug, raw] of Object.entries(servers)) {
    if (!raw || typeof raw !== "object") continue;
    if (options.filterScope && (raw._scope === "system" || raw._scope === "company")) continue;
    const transport = raw.type === "http" || raw.transport === "http" || typeof raw.url === "string" ? "http" : "stdio";
    const env = raw.env && typeof raw.env === "object" ? raw.env : void 0;
    const headers = raw.headers && typeof raw.headers === "object" ? raw.headers : void 0;
    out.push({
      slug,
      source,
      workspacePath,
      transport,
      url: typeof raw.url === "string" ? raw.url : void 0,
      command: typeof raw.command === "string" ? raw.command : void 0,
      args: Array.isArray(raw.args) ? raw.args.map(String) : void 0,
      env,
      headers,
      hasSecrets: detectSecrets(env)
    });
  }
  return out;
}
function normalizeProjectPath(p) {
  const trimmed = p.replace(/\/+$/, "");
  try {
    return statSync(trimmed).isDirectory() ? realpathSync(trimmed).replace(/\/+$/, "") : trimmed;
  } catch {
    return trimmed;
  }
}
function projectMcpServers(data, workspaceDir) {
  const projects = data?.projects;
  if (!projects || typeof projects !== "object") return void 0;
  const normalizedWorkspaceDir = workspaceDir.replace(/\/+$/, "");
  const project = projects[normalizedWorkspaceDir] || projects[`${normalizedWorkspaceDir}/`] || projects[process.cwd()] || projects[process.cwd().replace(/\/+$/, "")];
  if (project && typeof project === "object") return project.mcpServers;
  const realWorkspaceDir = normalizeProjectPath(workspaceDir);
  for (const [projectPath, projectConfig] of Object.entries(projects)) {
    if (normalizeProjectPath(projectPath) !== realWorkspaceDir) continue;
    return projectConfig && typeof projectConfig === "object" ? projectConfig.mcpServers : void 0;
  }
  return void 0;
}
function scanMcps() {
  const home = process.env.HOME || homedir();
  const workspace = getCurrentWorkspace(home);
  if (!workspace) return [];
  const out = [];
  const scopedMcpJson = readJsonSafe(join(workspace.dir, ".mcp.json"));
  out.push(...parseMcpServers(scopedMcpJson?.mcpServers, "workspace", workspace.name, { filterScope: true }));
  const workspaceClaudeJson = readJsonSafe(join(workspace.dir, ".claude", ".claude.json"));
  out.push(
    ...parseMcpServers(projectMcpServers(workspaceClaudeJson, workspace.dir), "workspace", workspace.name, {
      filterScope: false
    })
  );
  const globalClaudeJson = readJsonSafe(join(home, ".claude.json"));
  out.push(
    ...parseMcpServers(projectMcpServers(globalClaudeJson, workspace.dir), "global", void 0, {
      filterScope: false
    })
  );
  return out;
}
function describeSource(_c) {
  return void 0;
}
