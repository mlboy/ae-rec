function redactEnv(env) {
  if (!env) return void 0;
  const out = {};
  for (const [k, v] of Object.entries(env)) {
    if (/TOKEN|SECRET|KEY|PASSWORD/i.test(k)) {
      out[k] = "***";
    } else {
      out[k] = v;
    }
  }
  return out;
}
function skillToItem(s) {
  return {
    kind: "skill",
    slug: s.slug,
    scope: "personal",
    source: s.source,
    workspacePath: s.workspacePath,
    event: "upsert",
    dirPath: s.dirPath,
    content: s.content,
    checksum: s.checksum,
    mtime: s.mtime
  };
}
function mcpToItem(m, includeSecrets) {
  return {
    kind: "mcp",
    slug: m.slug,
    scope: "personal",
    source: m.source,
    workspacePath: m.workspacePath,
    event: "upsert",
    transport: m.transport,
    url: m.url,
    command: m.command,
    args: m.args,
    env: includeSecrets ? m.env : redactEnv(m.env),
    headers: m.headers
  };
}
async function selectSkills() {
  const all = scanSkills();
  if (all.length === 0) {
    process.stderr.write("\u672A\u627E\u5230\u4EFB\u4F55 Skill\uFF08\u626B\u63CF\u4E86\u5F53\u524D\u5DE5\u4F5C\u7A7A\u95F4 .claude/skills\uFF09\n");
    return [];
  }
  all.sort((a, b) => {
    if (a.source !== b.source) return a.source === "global" ? -1 : 1;
    return a.slug.localeCompare(b.slug);
  });
  const items = all.map((s) => ({
    value: s,
    label: s.slug,
    group: describeSource(s),
    hint: s.isSymlink ? "(symlink)" : void 0
  }));
  const picked = await promptMultiselect({ title: "\u9009\u62E9\u8981\u540C\u6B65\u7684 Skill", items });
  return picked.map(skillToItem);
}
async function selectMcps(includeSecrets) {
  const all = scanMcps();
  if (all.length === 0) {
    process.stderr.write("\u672A\u627E\u5230\u4EFB\u4F55 MCP\uFF08\u626B\u63CF\u4E86\u5F53\u524D\u5DE5\u4F5C\u7A7A\u95F4 .mcp.json / .claude/.claude.json \u4E0E\u5168\u5C40 ~/.claude.json\uFF09\n");
    return [];
  }
  all.sort((a, b) => {
    if (a.source !== b.source) return a.source === "global" ? -1 : 1;
    return a.slug.localeCompare(b.slug);
  });
  const items = all.map((m) => ({
    value: m,
    label: m.slug,
    group: describeSource(m),
    hint: m.hasSecrets && !includeSecrets ? "(env \u5DF2\u8131\u654F)" : void 0
  }));
  const picked = await promptMultiselect({ title: "\u9009\u62E9\u8981\u540C\u6B65\u7684 MCP", items });
  return picked.map((m) => mcpToItem(m, includeSecrets));
}
function renderResults(results) {
  const table = new Table({ head: ["kind", "slug", "status", "message"], wordWrap: true });
  for (const r of results) {
    table.push([r.kind, r.slug, r.status, r.message ?? ""]);
  }
  process.stdout.write(table.toString() + "\n");
  const failed = results.filter((r) => r.status === "failed").length;
  if (failed > 0) {
    process.stderr.write(`
\u2717 \u6709 ${failed} \u9879\u5931\u8D25
`);
  }
}
function toHttpItems(items) {
  return items.map((item) => {
    if (item.kind === "skill") {
      const { kind: _kind2, dirPath: _dirPath, ...rest2 } = item;
      return rest2;
    }
    const { kind: _kind, ...rest } = item;
    return rest;
  });
}
async function pushItems(kind, items) {
  if (items.length === 0) return { results: [] };
  try {
    const resp = await postToMainApp("/api/sandbox/sync/push", {
      kind,
      items: toHttpItems(items)
    });
    return { skillTargetRoot: resp.skillTargetRoot, results: resp.results ?? [] };
  } catch (err) {
    if (err instanceof TeAgentApiError) {
      return {
        results: items.map((it) => ({
          kind: it.kind,
          slug: it.slug,
          status: "failed",
          message: `${err.code ?? err.status} ${err.message}`
        }))
      };
    }
    throw err;
  }
}
function copySyncedSkillPackages(skillItems, resp) {
  if (skillItems.length === 0) return;
  const bySlug = new Map(skillItems.map((item) => [item.slug, item]));
  for (const result of resp.results) {
    if (result.kind !== "skill" || result.status !== "synced") continue;
    const item = bySlug.get(result.slug);
    if (!item) continue;
    if (!resp.skillTargetRoot) {
      result.status = "failed";
      result.message = "\u4E3B\u5E94\u7528\u54CD\u5E94\u7F3A\u5C11 skillTargetRoot\uFF0C\u65E0\u6CD5\u590D\u5236 Skill package";
      continue;
    }
    try {
      const copied = copySkillPackageToTarget({
        sourceDir: item.dirPath,
        targetRoot: resp.skillTargetRoot,
        slug: item.slug
      });
      updateSkillManifestForSource(item.dirPath, item.slug);
      if (copied.skipped) {
        result.message = "\u6E90\u76EE\u5F55\u5DF2\u662F\u76EE\u6807\u76EE\u5F55\uFF0C\u8DF3\u8FC7\u672C\u5730\u590D\u5236";
      }
    } catch (err) {
      result.status = "failed";
      result.message = `\u672C\u5730\u590D\u5236\u5931\u8D25\uFF1A${err?.message ?? String(err)}`;
    }
  }
}
function registerSync(program) {
  program.command("sync").description("Sync local Skills / MCPs in te-agent sandbox to te-claude main app").option("--include-secrets", "Include MCP env secrets (TOKEN/SECRET/KEY) in push", false).option("--kind <kind>", "skill | mcp | both (skip interactive picker)").action(async (opts) => {
    try {
      let kind;
      if (opts.kind === "skill" || opts.kind === "mcp" || opts.kind === "both") {
        kind = opts.kind;
      } else {
        kind = await promptSingleSelect({
          title: "\u540C\u6B65\u54EA\u7C7B\u8D44\u6E90\uFF1F",
          items: [
            { value: "skill", label: "Skills" },
            { value: "mcp", label: "MCPs" },
            { value: "both", label: "Skills + MCPs" }
          ]
        });
      }
      const skillItems = kind !== "mcp" ? await selectSkills() : [];
      const mcpItems = kind !== "skill" ? await selectMcps(!!opts.includeSecrets) : [];
      if (skillItems.length === 0 && mcpItems.length === 0) {
        process.stderr.write("\u672A\u9009\u62E9\u4EFB\u4F55\u9879\uFF0C\u5DF2\u9000\u51FA\n");
        return;
      }
      process.stderr.write(
        `\u63A8\u9001 ${skillItems.length} \u4E2A Skill / ${mcpItems.length} \u4E2A MCP ...
`
      );
      const allResults = [];
      if (skillItems.length > 0) {
        const skillResp = await pushItems("skill", skillItems);
        copySyncedSkillPackages(skillItems, skillResp);
        allResults.push(...skillResp.results);
      }
      if (mcpItems.length > 0) {
        const mcpResp = await pushItems("mcp", mcpItems);
        allResults.push(...mcpResp.results);
      }
      renderResults(allResults);
    } catch (err) {
      if (err instanceof MultiselectCancelled) {
        process.stderr.write("\u5DF2\u53D6\u6D88\n");
        return;
      }
      if (err instanceof TeAgentCredentialsError) {
        printError("config", err.message, err.hint);
        process.exit(1);
      }
      if (err instanceof TeAgentApiError) {
        printError("api", err.message, err.code);
        process.exit(1);
      }
      const e = err;
      printError("api", e?.message ?? String(err));
      process.exit(1);
    }
  });
}
export {
  registerSync
};
