var MultiselectCancelled = class extends Error {
  constructor() {
    super("\u7528\u6237\u53D6\u6D88\u9009\u62E9");
    this.name = "MultiselectCancelled";
  }
};
function buildRows(items) {
  const rows = [];
  let lastGroup;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.group && it.group !== lastGroup) {
      rows.push({ kind: "header", groupLabel: it.group });
      lastGroup = it.group;
    }
    rows.push({ kind: "item", itemIndex: i, item: it });
  }
  return rows;
}
function promptMultiselect(opts) {
  const { title, items } = opts;
  if (items.length === 0) {
    return Promise.resolve([]);
  }
  const stderr = process.stderr;
  const stdin = process.stdin;
  if (!stdin.isTTY) {
    return Promise.reject(
      new Error("ae-cli sync \u9700\u8981 TTY \u624D\u80FD\u8FDB\u884C\u591A\u9009\uFF1B\u8BF7\u5728\u4EA4\u4E92\u5F0F\u7EC8\u7AEF\u4E2D\u8FD0\u884C")
    );
  }
  const rows = buildRows(items);
  const itemRowIndices = [];
  rows.forEach((r, idx) => {
    if (r.kind === "item") itemRowIndices.push(idx);
  });
  const selected = /* @__PURE__ */ new Set();
  items.forEach((it, idx) => {
    if (it.preselected) selected.add(idx);
  });
  let cursorRowIdx = itemRowIndices[0];
  let renderCount = 0;
  function totalLines() {
    return rows.length + 2;
  }
  function render() {
    if (renderCount > 0) {
      stderr.write(`\x1B[${totalLines()}A`);
    }
    stderr.write(`${title}  (space \u9009\u62E9 \xB7 a \u5168\u9009/\u5168\u4E0D\u9009 \xB7 enter \u786E\u8BA4 \xB7 q \u53D6\u6D88)\x1B[K
`);
    stderr.write(`\x1B[K
`);
    rows.forEach((row, ridx) => {
      if (row.kind === "header") {
        stderr.write(`  \x1B[90m\u2500\u2500 ${row.groupLabel} \u2500\u2500\x1B[0m\x1B[K
`);
        return;
      }
      const isCursor = ridx === cursorRowIdx;
      const isSelected = selected.has(row.itemIndex);
      const pointer = isCursor ? "\x1B[36m\u276F\x1B[0m" : " ";
      const checkbox = isSelected ? "\x1B[32m[x]\x1B[0m" : "[ ]";
      const label = row.item.label;
      const hint = row.item.hint ? ` \x1B[90m${row.item.hint}\x1B[0m` : "";
      stderr.write(`${pointer} ${checkbox} ${label}${hint}\x1B[K
`);
    });
    renderCount++;
  }
  return new Promise((resolve, reject) => {
    stderr.write("\x1B[?25l");
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    function cleanup() {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
      stderr.write("\x1B[?25h");
    }
    function moveCursor(direction) {
      const cur = itemRowIndices.indexOf(cursorRowIdx);
      const next = (cur + direction + itemRowIndices.length) % itemRowIndices.length;
      cursorRowIdx = itemRowIndices[next];
      render();
    }
    function toggleAll() {
      if (selected.size === items.length) {
        selected.clear();
      } else {
        items.forEach((_, idx) => selected.add(idx));
      }
      render();
    }
    function onData(key) {
      if (key === "\x1B[A" || key === "k") {
        moveCursor(-1);
      } else if (key === "\x1B[B" || key === "j") {
        moveCursor(1);
      } else if (key === " ") {
        const row = rows[cursorRowIdx];
        if (row.kind === "item") {
          const idx = row.itemIndex;
          if (selected.has(idx)) selected.delete(idx);
          else selected.add(idx);
          render();
        }
      } else if (key === "a" || key === "A") {
        toggleAll();
      } else if (key === "\r" || key === "\n") {
        if (selected.size === 0) {
          stderr.write("\x07");
          return;
        }
        cleanup();
        const result = Array.from(selected).map((i) => items[i].value);
        resolve(result);
      } else if (key === "q" || key === "Q" || key === "\x1B" || key === "") {
        cleanup();
        reject(new MultiselectCancelled());
      }
    }
    stdin.on("data", onData);
    render();
  });
}
function promptSingleSelect(opts) {
  const { title, items } = opts;
  if (items.length === 0) return Promise.reject(new Error("\u65E0\u53EF\u9009\u9879"));
  const stderr = process.stderr;
  const stdin = process.stdin;
  if (!stdin.isTTY) return Promise.reject(new Error("\u9700\u8981 TTY \u624D\u80FD\u8FDB\u884C\u5355\u9009"));
  let cursor = 0;
  let renderCount = 0;
  const lines = items.length + 1;
  function render() {
    if (renderCount > 0) stderr.write(`\x1B[${lines}A`);
    stderr.write(`${title}\x1B[K
`);
    items.forEach((it, idx) => {
      const pointer = idx === cursor ? "\x1B[36m\u276F\x1B[0m" : " ";
      stderr.write(`${pointer} ${it.label}\x1B[K
`);
    });
    renderCount++;
  }
  return new Promise((resolve, reject) => {
    stderr.write("\x1B[?25l");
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
        resolve(items[cursor].value);
      } else if (key === "q" || key === "Q" || key === "\x1B" || key === "") {
        cleanup();
        reject(new MultiselectCancelled());
      }
    }
    stdin.on("data", onData);
    render();
  });
}
