const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** 指示文を、お題と作業環境の説明に分ける */
export function splitPrompt(text) {
  const i = text.indexOf("\n作業環境:");
  return i < 0 ? [text, ""] : [text.slice(0, i).trim(), text.slice(i).trim()];
}

const LABELS = { Bash: "コマンド", Read: "読み込み", Write: "書き込み", Edit: "編集" };

/** 説明のないコマンドは、書き出すファイル名か 1 行目で示す */
function headline(step) {
  const command = (step.input ?? step.tool).replace(/^cd \/work && /, "");
  const written = command.match(/(?:cat > |open\(['"])(v\d+\.sculta)['"]?(?: <<|,\s*['"]w)/);
  return written ? `${written[1]} を書く` : command.split("\n")[0].slice(0, 120);
}

/** 作業ログを描く。onVersion(n) は「v3 を表示」が押されたときに呼ばれる */
export function renderLog(entry, log, onVersion) {
  const known = new Set(entry.versions.map((v) => v.n));
  const shown = new Set();
  return log.steps.slice(1).map((step) => {
    const time = el("time", { textContent: clock(step.at) });
    if (step.kind === "ask") {
      const label = el("strong", { textContent: "出来を見た別の Claude からの修正指示" });
      return el("li", { className: "ask" }, time, el("div", {}, label, el("p", { textContent: step.text })));
    }
    if (step.kind === "say") {
      return el("li", { className: "say" }, time, el("p", { textContent: step.text }));
    }

    const body = el("div");
    const summary = el("summary", {}, el("span", { className: "kind", textContent: LABELS[step.tool] ?? step.tool }));
    summary.append(step.note ?? step.file ?? headline(step));
    const details = el("details", {}, summary);
    if (step.input) details.append(el("pre", { className: "input", textContent: step.input }));
    if (step.output) details.append(el("pre", { textContent: step.output }));
    body.append(details);

    for (const { image, size } of step.images ?? []) {
      const src = entry.logImage(image);
      const alt = `Claude が確認した描画 ${step.file ?? ""}`.trim();
      const img = Object.assign(new Image(), { src, alt, width: size[0], height: size[1], loading: "lazy" });
      body.append(el("a", { href: src, target: "_blank", className: "shot" }, img));
    }

    // その版のファイルが初めて出てくる行に、3D 表示を切り替えるボタンを付ける
    const text = `${step.file ?? ""} ${step.tool === "Read" ? "" : (step.input ?? "")}`;
    for (const [, digits] of text.matchAll(/\bv(\d+)\.sculta\b/g)) {
      const n = Number(digits);
      if (!known.has(n) || shown.has(n)) continue;
      shown.add(n);
      const button = el("button", { type: "button", className: "jump", textContent: `v${n} を表示` });
      button.onclick = () => onVersion(n);
      body.append(button);
    }
    return el("li", { className: step.error ? "tool failed" : "tool" }, time, body);
  });
}

export function describe(log) {
  const minutes = Math.max(1, Math.round(log.seconds / 60));
  const tokens = (log.outputTokens / 10000).toFixed(1);
  const model = log.model.replace(/^claude-(\w)(\w*)-(\d+)-(\d+)$/, (_, a, b, x, y) => `Claude ${a.toUpperCase()}${b} ${x}.${y}`);
  return `${model}、${minutes} 分、ツールの呼び出し ${log.tools} 回、出力 ${tokens} 万トークン`;
}
