import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
function getPackageRoot() {
  let cur = dirname(fileURLToPath(import.meta.url));
  while (cur !== dirname(cur)) {
    const pj = join(cur, "package.json");
    if (existsSync(pj)) {
      try {
        const pkg2 = JSON.parse(readFileSync(pj, "utf8"));
        if (pkg2.name === "@tant/ae-cli") return cur;
      } catch {
      }
    }
    cur = dirname(cur);
  }
  throw new Error("Could not locate ae-cli package root");
}
