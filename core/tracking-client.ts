var DEBUG_BASE = "/v1/ta/bury/manage/debug";
function buildUrl(host, modulePath, params = {}) {
  const base = host.replace(/\/$/, "");
  const p = modulePath.startsWith("/") ? modulePath : `/${modulePath}`;
  const url = new URL(`${base}${p}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== void 0 && v !== null) url.searchParams.set(k, String(v));
  }
  return url.toString();
}
function extractLangFromConfig(data) {
  if (!data) return null;
  const raw = typeof data.lang === "string" && data.lang || typeof data.umi_locale === "string" && data.umi_locale || typeof data.locale === "string" && data.locale || null;
  return raw ? aeLocaleToCli(raw) : null;
}
var TrackingClient = class {
  constructor(host, token) {
    this.host = host;
    this.token = token;
  }
  host;
  token;
  async resolveToken() {
    return this.token ?? getToken(this.host);
  }
  async getProgram(projectId) {
    const data = await httpGet(
      "/v1/ta/bury/manage/program/query",
      { projectId, "@t": Date.now() },
      this.host
    );
    return data ?? null;
  }
  async deleteProgram(projectId) {
    const token = await this.resolveToken();
    const url = buildUrl(this.host, "/v1/ta/bury/manage/program/delete", {
      projectId,
      "@t": Date.now()
    });
    const resp = await fetch(url, {
      method: "GET",
      headers: {
        authorization: `bearer ${token}`,
        accept: "application/json"
      }
    });
    const env = safeJsonParse(await resp.text());
    if (env.return_code !== 0) {
      throw new Error(env.return_message || `AE API error (code: ${env.return_code})`);
    }
    return { return_code: env.return_code, return_message: env.return_message };
  }
  async uploadProgramExcel(args) {
    const token = await this.resolveToken();
    const form = new FormData();
    form.append(
      "file",
      new Blob([new Uint8Array(args.file)], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      }),
      args.filename
    );
    form.append("projectId", String(args.projectId));
    form.append("access_token", token);
    const url = buildUrl(this.host, "/v1/ta/bury/manage/program/excel-save");
    const resp = await fetch(url, { method: "POST", body: form });
    const env = safeJsonParse(await resp.text());
    if (env.return_code !== 0 && env.return_code !== void 0 && !env.data?.eventErrorMap && !env.data?.userErrorMap) {
      logger.error(`Upload failed: ${env.return_message || `AE API error (code: ${env.return_code})`}`);
    }
    return env;
  }
  async getUserAutoConfig() {
    const data = await httpGet(
      "/v1/ta/auto/config/getUserAutoConfig",
      { "@t": Date.now() },
      this.host
    );
    if (data && typeof data === "object") {
      return data;
    }
    return null;
  }
  async getServerLang() {
    const config = await this.getUserAutoConfig();
    return extractLangFromConfig(config);
  }
  /** lang format: zh_CN, en_US, ja_JP, ko_KR */
  async saveUserAutoConfig(langCode) {
    await httpGet("/v1/ta/auto/config/getUserAutoConfig", { "@t": Date.now(), lang: langCode }, this.host);
  }
  async debugGet(path5, params) {
    const data = await httpGet(`${DEBUG_BASE}${path5}`, { ...params, "@t": Date.now() }, this.host);
    return data;
  }
  async listDevice(projectId) {
    const data = await this.debugGet("/listDevice", { projectId });
    return data?.deviceList ?? [];
  }
  async addDevice(projectId, deviceId, deviceName) {
    await this.debugGet("/saveDevice", { deviceId, deviceName, projectId });
  }
  async selectDevice(projectId, deviceId) {
    await this.debugGet("/chooseDevice", { deviceId, projectId });
  }
  async removeDevice(projectId, deviceId) {
    await this.debugGet("/deleteDevice", { deviceId, projectId });
  }
  async listDeviceData(projectId, deviceId, startTime) {
    const data = await this.debugGet("/listDeviceData", {
      deviceID: deviceId,
      projectId,
      startTime
    });
    return data ?? { eventList: [], deviceDataList: [] };
  }
};
async function createTrackingClient(host) {
  const token = await getToken(host);
  return new TrackingClient(host, token);
}
