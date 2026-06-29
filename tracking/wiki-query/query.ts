import { readFileSync as readFileSync3, existsSync as existsSync5 } from "fs";
import { join as join4 } from "path";
var WIKI_ROOT = join4(getPackageRoot(), "wiki/te-docs");
function searchIndex(keyword) {
  const indexPath = join4(WIKI_ROOT, "index.md");
  if (!existsSync5(indexPath)) return [];
  const lines = readFileSync3(indexPath, "utf8").split("\n");
  const kw = keyword.toLowerCase();
  const hits = [];
  for (const line of lines) {
    const m = /^\|\s*\[([^\]]+)\]\(([^)]+)\)\s*\|.*\|\s*\[docs\]\(([^)]+)\)\s*\|$/.exec(line);
    if (!m) continue;
    const [, name, rawPath, sourceUrl] = m;
    if (name.toLowerCase().includes(kw) || rawPath.toLowerCase().includes(kw)) {
      hits.push({ name, rawPath, sourceUrl });
    }
  }
  return hits;
}
