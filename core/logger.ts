import fs from "fs";
import path from "path";
var LOG_DIR = path.join(process.env.HOME || "", ".ae-cli", "log");
var Logger = class {
  logDir;
  date;
  constructor() {
    this.logDir = LOG_DIR;
    this.date = this.today();
    this.ensureDir();
  }
  today() {
    const d = /* @__PURE__ */ new Date();
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  }
  timestamp() {
    return (/* @__PURE__ */ new Date()).toISOString().replace("T", " ").split(".")[0];
  }
  ensureDir() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }
  filePath(level) {
    const today = this.today();
    if (today !== this.date) {
      this.date = today;
    }
    return path.join(this.logDir, `${this.date}_${level}.log`);
  }
  /**
   * 写入日志到文件（不输出到控制台，控制台由现有 process.stderr.write 负责）
   */
  write(level, message) {
    const ts = this.timestamp();
    const line = `[${ts}] ${message}
`;
    try {
      fs.appendFileSync(this.filePath(level), line);
    } catch {
    }
  }
  /** 常规操作日志 */
  info(message) {
    this.write("info", message);
  }
  /** 警告日志 */
  warn(message) {
    this.write("warning", message);
  }
  /** 错误日志 */
  error(message) {
    this.write("error", message);
  }
  /** 记录 HTTP API 请求详情 */
  api(method, url, status, reqBody, respBody) {
    const parts = [`API ${method} ${url} \u2192 HTTP ${status}`];
    if (reqBody !== void 0 && reqBody !== null) {
      const s = typeof reqBody === "string" ? reqBody : JSON.stringify(reqBody);
      parts.push(`REQ: ${s.slice(0, 500)}`);
    }
    if (respBody !== void 0 && respBody !== null) {
      const s = typeof respBody === "string" ? respBody : JSON.stringify(respBody);
      parts.push(`RESP: ${s.slice(0, 500)}`);
    }
    this.info(parts.join(" | "));
  }
  /** 记录命令执行 */
  command(name, args) {
    const filtered = Object.entries(args).filter(([, v]) => v !== void 0 && v !== null && v !== "").map(([k, v]) => `--${k}=${JSON.stringify(v)}`).join(" ");
    this.info(`CMD ${name}${filtered ? " " + filtered : ""}`);
  }
};
var logger = new Logger();

export {
  logger
};
