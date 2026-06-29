import fs from "fs";
import { createRequire } from "module";
var require2 = createRequire(import.meta.url);
var JSONbig = require2("json-bigint");
var jsonParser = JSONbig({ storeAsString: true });
function safeJsonParse(text) {
  return jsonParser.parse(text);
}
function safeReadJsonFile(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");
  return safeJsonParse(content);
}
