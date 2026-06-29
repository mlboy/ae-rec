import { existsSync as existsSync3, statSync } from "fs";
var HOST_OPTION_DESC = "Override active AE host URL";
function resolveTrackingHost(program2, opts) {
  const root = program2.root ?? program2;
  const globalHost = root.opts()?.host;
  const host = resolveHost(opts.host || globalHost);
  if (!host) {
    throw new Error("No active AE host configured. Run: ae-cli auth login");
  }
  return host;
}
function isExistingDirectory(path5) {
  if (!existsSync3(path5)) return false;
  try {
    return statSync(path5).isDirectory();
  } catch {
    return false;
  }
}
function assertOutputFilePath(path5, optionName = "--out") {
  const trimmed = path5.trim();
  if (trimmed.endsWith("/") || trimmed.endsWith("\\") || isExistingDirectory(trimmed)) {
    console.error(t("error.output_path_is_directory", { path: trimmed, option: optionName }));
    process.exit(1);
  }
}
function assertInputFilePath(path5, optionName = "--in") {
  const trimmed = path5.trim();
  if (!existsSync3(trimmed)) {
    console.error(t("error.input_path_not_found", { path: trimmed, option: optionName }));
    process.exit(1);
  }
  if (isExistingDirectory(trimmed)) {
    console.error(t("error.input_path_is_directory", { path: trimmed, option: optionName }));
    process.exit(1);
  }
}
