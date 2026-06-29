import * as readline from "readline";
function registerConfig(program) {
  program.command("config").description("Interactive AE host configuration manager").action(async () => {
    await runConfigUI(program);
  });
}
async function runConfigUI(program) {
  const hosts = listHosts();
  if (hosts.length === 0) {
    process.stderr.write("\x1B[1m[ae-cli] No AE hosts configured. Let's add one.\x1B[0m\n\n");
    const newHost = await promptNewHost();
    if (!newHost) {
      process.stderr.write("Cancelled.\n");
      return;
    }
    addHost(newHost.url, newHost.label);
    setActiveHost(newHost.url);
    process.stderr.write(`
\x1B[32m\u2713\x1B[0m Added and activated: \x1B[1m${newHost.label}\x1B[0m ${newHost.url}
`);
    await ensureAuth(newHost.url);
    return;
  }
  await hostManagerLoop(program);
}
async function hostManagerLoop(program) {
  while (true) {
    const hosts = listHosts();
    const items = hosts.map((h) => ({
      display: formatHostLine(h),
      type: "host",
      url: h.url,
      label: h.label,
      active: h.active
    }));
    items.push({ display: "\x1B[2m  + Add new host...\x1B[0m", type: "add", url: "", label: "", active: false });
    const activeIdx = items.findIndex((i) => i.active);
    process.stderr.write("\n\x1B[1mTE Host Manager\x1B[0m  (\u2191\u2193 select \xB7 Enter switch \xB7 e edit label \xB7 d delete \xB7 a add \xB7 q quit)\n\n");
    const result = await interactiveHostSelect(items, activeIdx >= 0 ? activeIdx : 0);
    if (result.action === "quit" || result.action === "cancel") {
      break;
    }
    const item = items[result.index];
    if (result.action === "select") {
      if (item.type === "add") {
        await handleAddHost();
      } else {
        setActiveHost(item.url);
        process.stderr.write(`
\x1B[32m\u2713\x1B[0m Switched to: \x1B[1m${item.label}\x1B[0m ${item.url}
`);
        await ensureAuth(item.url);
        break;
      }
    } else if (result.action === "edit" && item.type === "host") {
      await handleEditLabel(item.url, item.label);
    } else if (result.action === "delete" && item.type === "host") {
      await handleDeleteHost(item.url, item.label, item.active);
    } else if (result.action === "add") {
      await handleAddHost();
    }
  }
}
function formatHostLine(h) {
  const marker = h.active ? "\x1B[32m\u25CF\x1B[0m" : "\x1B[2m\u25CB\x1B[0m";
  const labelText = h.active ? `\x1B[1;32m${h.label}\x1B[0m` : `\x1B[1m${h.label}\x1B[0m`;
  const authInfo = getAuthStatus(h.url);
  const authBadge = authInfo.authenticated ? `\x1B[32m\u2713\x1B[0m` : `\x1B[31m\u2717\x1B[0m`;
  return `${marker} ${labelText}  ${h.url}  ${authBadge}`;
}
async function handleAddHost() {
  const newHost = await promptNewHost();
  if (!newHost) {
    process.stderr.write("Cancelled.\n");
    return;
  }
  addHost(newHost.url, newHost.label);
  setActiveHost(newHost.url);
  process.stderr.write(`
\x1B[32m\u2713\x1B[0m Added and activated: \x1B[1m${newHost.label}\x1B[0m ${newHost.url}
`);
  await ensureAuth(newHost.url);
}
async function handleEditLabel(url, currentLabel) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stderr });
  const newLabel = await new Promise(
    (resolve) => rl.question(`
New label [${currentLabel}]: `, (a) => {
      rl.close();
      resolve(a.trim() || currentLabel);
    })
  );
  if (newLabel !== currentLabel) {
    updateHostLabel(url, newLabel);
    process.stderr.write(`\x1B[32m\u2713\x1B[0m Label updated: ${newLabel}
`);
  }
}
async function handleDeleteHost(url, label, isActive) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stderr });
  const answer = await new Promise(
    (resolve) => rl.question(`
Delete \x1B[1m${label}\x1B[0m (${url})? [y/N]: `, (a) => {
      rl.close();
      resolve(a.trim().toLowerCase());
    })
  );
  if (answer === "y" || answer === "yes") {
    removeHost(url);
    process.stderr.write(`\x1B[32m\u2713\x1B[0m Deleted: ${label}
`);
    if (isActive) {
      const remaining = listHosts();
      if (remaining.length > 0) {
        process.stderr.write(`  Active host switched to: ${remaining[0].label}
`);
      } else {
        process.stderr.write("  No hosts remaining. Run ae-cli config to add one.\n");
      }
    }
  }
}
async function ensureAuth(hostUrl) {
  const status = getAuthStatus(hostUrl);
  if (status.authenticated) {
    const cached = loadToken(hostUrl);
    if (cached && cached.token) {
      process.stderr.write(`\x1B[2m[ae-cli] Validating token...\x1B[0m
`);
      const isValid = await validateToken(cached.token, hostUrl);
      if (isValid) {
        process.stderr.write(`\x1B[32m\u2713\x1B[0m Token valid for ${hostUrl}
`);
        return;
      } else {
        clearToken(hostUrl);
        process.stderr.write(`\x1B[33m!\x1B[0m Token expired or invalid. Re-authenticating...
`);
      }
    }
  }
  process.stderr.write(`
\x1B[33m!\x1B[0m No valid token for ${hostUrl}. Starting login...
`);
  try {
    await getToken(hostUrl);
    process.stderr.write(`\x1B[32m\u2713\x1B[0m Authenticated to ${hostUrl}
`);
  } catch (err) {
    process.stderr.write(`\x1B[31m\u2717\x1B[0m Auth failed: ${err.message}
`);
    process.stderr.write(`  You can set token manually: ae-cli auth set-token <token>
`);
  }
}
async function promptNewHost() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stderr });
  const ask = (q) => new Promise((resolve) => rl.question(q, (a) => resolve(a.trim())));
  const url = await ask("AE host URL (e.g., https://ta.thinkingdata.cn): ");
  if (!url) {
    rl.close();
    return null;
  }
  const label = await ask("Label: ");
  rl.close();
  if (!label) return null;
  return { url: normalizeUrl(url), label };
}
function normalizeUrl(url) {
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    url = `https://${url}`;
  }
  return url.replace(/\/$/, "");
}
function interactiveHostSelect(items, initialIndex) {
  return new Promise((resolve) => {
    let cursor = initialIndex;
    const stdin = process.stdin;
    const stderr = process.stderr;
    let renderCount = 0;
    stderr.write("\x1B[?25l");
    function render() {
      if (renderCount > 0) {
        stderr.write(`\x1B[${items.length}A`);
      }
      for (let i = 0; i < items.length; i++) {
        const pointer = i === cursor ? "\x1B[36m\u276F\x1B[0m" : " ";
        stderr.write(`${pointer} ${items[i].display}\x1B[K
`);
      }
      renderCount++;
    }
    render();
    if (!stdin.isTTY) {
      stderr.write("\x1B[?25h");
      resolve({ action: "select", index: initialIndex });
      return;
    }
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    function cleanup() {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      stderr.write("\x1B[?25h");
    }
    function onData(key) {
      if (key === "\x1B[A" || key === "k") {
        cursor = (cursor - 1 + items.length) % items.length;
        render();
      } else if (key === "\x1B[B" || key === "j") {
        cursor = (cursor + 1) % items.length;
        render();
      } else if (key === "\r" || key === "\n") {
        cleanup();
        resolve({ action: "select", index: cursor });
      } else if (key === "e" || key === "E") {
        if (items[cursor].type === "host") {
          cleanup();
          resolve({ action: "edit", index: cursor });
        }
      } else if (key === "d" || key === "D") {
        if (items[cursor].type === "host") {
          cleanup();
          resolve({ action: "delete", index: cursor });
        }
      } else if (key === "a" || key === "A") {
        cleanup();
        resolve({ action: "add", index: cursor });
      } else if (key === "q" || key === "Q" || key === "\x1B" || key === "") {
        cleanup();
        resolve({ action: "quit", index: cursor });
      }
    }
    stdin.on("data", onData);
  });
}
export {
  registerConfig
};
