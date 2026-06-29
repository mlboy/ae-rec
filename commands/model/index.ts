import { existsSync, readFileSync } from "fs";
import { join } from "path";
function readCurrentModelSelection() {
  const settingsPath = join(getClaudeConfigDir(), "settings.json");
  if (!existsSync(settingsPath)) return { routingModelId: null, providerModelId: null };
  try {
    const raw = readFileSync(settingsPath, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return { routingModelId: null, providerModelId: null };
    }
    const env = parsed.env && typeof parsed.env === "object" ? parsed.env : {};
    const headers = typeof env.ANTHROPIC_CUSTOM_HEADERS === "string" ? env.ANTHROPIC_CUSTOM_HEADERS : void 0;
    const routingModelId = extractModelIdHeader(headers);
    const providerModelId = typeof parsed.model === "string" && parsed.model ? parsed.model : typeof env.ANTHROPIC_MODEL === "string" && env.ANTHROPIC_MODEL ? env.ANTHROPIC_MODEL : null;
    return { routingModelId, providerModelId };
  } catch {
    return { routingModelId: null, providerModelId: null };
  }
}
function extractModelIdHeader(headers) {
  if (!headers) return null;
  for (const line of headers.split(/\r?\n/)) {
    const match = line.match(/^\s*model-id\s*:\s*(.+?)\s*$/);
    if (match?.[1]) {
      return match[1];
    }
  }
  return null;
}
function isCurrentModel(model, current) {
  if (current.routingModelId) return model.id === current.routingModelId;
  return model.scope === "system" && Boolean(current.providerModelId) && model.modelId === current.providerModelId;
}
async function runModelPicker() {
  const current = readCurrentModelSelection();
  const models = await getSandboxModels();
  if (models.length === 0) {
    process.stderr.write("No models visible to the current user\n");
    return;
  }
  const sorted = models.slice().sort((a, b) => {
    const scopeOrder = {
      system: 0,
      company: 1,
      personal: 2
    };
    const scopeDiff = scopeOrder[a.scope] - scopeOrder[b.scope];
    return scopeDiff !== 0 ? scopeDiff : a.name.localeCompare(b.name);
  });
  const picked = await promptSingleCheckboxSelect({
    title: "Select a model to use",
    items: sorted.map((model) => {
      const isCurrent = isCurrentModel(model, current);
      return {
        value: model,
        label: `${model.name}  ${model.scope}`,
        hint: isCurrent ? "(current)" : void 0,
        preselected: isCurrent
      };
    })
  });
  const workspace = getCurrentWorkspace();
  if (!workspace) {
    process.stderr.write("Please run ae-cli model from within a te-agent workspace directory\n");
    process.exitCode = 1;
    return;
  }
  if (isCurrentModel(picked, current)) {
    process.stdout.write("This model is already active\n");
    return;
  }
  await postSandboxModelSelection({
    workspacePath: workspace.name,
    modelId: picked.id
  });
  process.stdout.write(`Switched to ${picked.name}
`);
}
function registerModel(program) {
  program.command("model").description("Choose and switch the current workspace model (te-agent sandbox only)").action(async () => {
    try {
      await runModelPicker();
    } catch (err) {
      handleError(err);
    }
  });
}
function handleError(err) {
  if (err instanceof MultiselectCancelled) {
    process.stderr.write("Cancelled\n");
    return;
  }
  if (err instanceof TeAgentCredentialsError) {
    process.stderr.write(`\u2717 ${err.message}
`);
    if (err.hint) process.stderr.write(`  ${err.hint}
`);
    process.exitCode = 1;
    return;
  }
  if (err instanceof TeAgentApiError) {
    process.stderr.write(`\u2717 Main app error (${err.status}${err.code ? " " + err.code : ""}): ${err.message}
`);
    process.exitCode = 1;
    return;
  }
  const msg = err instanceof Error ? err.message : String(err);
  process.stderr.write(`\u2717 ${msg}
`);
  process.exitCode = 1;
}
export {
  extractModelIdHeader,
  readCurrentModelSelection,
  registerModel
};
