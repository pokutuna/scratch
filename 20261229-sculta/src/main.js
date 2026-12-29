import "./style.css";
import { entries } from "./entries.js";
import { describe, renderLog, splitPrompt } from "./log.js";
import { createViewer } from "./viewer.js";

const $ = (id) => document.getElementById(id);
const viewer = createViewer($("viewer"));
const worker = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });

const pending = new Map();
let seq = 0;
worker.onmessage = ({ data: { id, result, error } }) => {
  const { resolve, reject } = pending.get(id);
  pending.delete(id);
  error === undefined ? resolve(result) : reject(new Error(error));
};
const call = (msg) =>
  new Promise((resolve, reject) => {
    pending.set(++seq, { resolve, reject });
    worker.postMessage({ id: seq, ...msg });
  });

let entry;
let version;
let latestBuild = 0;

const number = (n) => n.toLocaleString("ja-JP");

function setStatus(kind, text) {
  $("status").dataset.kind = kind;
  $("status").textContent = text;
}

function showError(text, detail) {
  setStatus("error", text);
  $("output").textContent = detail;
  $("output-panel").open = true;
}

async function build({ resetView = false } = {}) {
  const current = ++latestBuild;
  setStatus("busy", "形を作っています");
  $("exports").disabled = true;
  try {
    const r = await call({ type: "build", code: $("code").value });
    if (current !== latestBuild) return;
    const { triangles } = await viewer.show(r.glb, resetView ? entry.view : null);
    setStatus("ok", `${number(r.parts.length)} 部品、${number(triangles)} 三角形、${number(Math.round(r.ms))} ミリ秒`);
    $("output").textContent = r.text;
    $("exports").disabled = false;
  } catch (e) {
    if (current !== latestBuild) return;
    showError("形を作れませんでした。3D 表示は前回の結果です。原因は「コード」の「sculta の出力」にあります。", e.message);
  }
}

function updateGutter() {
  const n = $("code").value.split("\n").length;
  $("gutter").textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
  $("gutter").scrollTop = $("code").scrollTop;
}

function selectVersion(n) {
  version = entry.versions.find((v) => v.n === n) ?? entry.versions.at(-1);
  for (const b of $("versions").children) b.setAttribute("aria-pressed", String(Number(b.dataset.n) === version.n));
  $("code").value = version.code;
  $("code").scrollTop = 0;
  updateGutter();
  history.replaceState(null, "", `#${entry.id}/v${version.n}`);
}

function selectTab(name) {
  for (const t of ["log", "code"]) {
    $(`tab-${t}`).setAttribute("aria-selected", String(t === name));
    $(`${t}-view`).hidden = t !== name;
  }
  if (name === "code") updateGutter();
}

async function showLog(target) {
  $("log").replaceChildren();
  const log = await target.loadLog();
  if (target !== entry) return;
  const [task, environment] = splitPrompt(log.steps[0].text);
  $("prompt").textContent = task;
  $("environment").textContent = environment;
  const revisions = log.steps.slice(1).filter((s) => s.kind === "ask");
  $("revision").hidden = revisions.length === 0;
  $("revision-text").textContent = revisions.map((s) => s.text).join("\n\n");
  $("stats").textContent = describe(log);
  $("log").replaceChildren(
    ...renderLog(entry, log, (n) => {
      selectVersion(n);
      build();
    }),
  );
  $("log-view").scrollTop = 0;
}

function selectEntry(id, n) {
  entry = entries.find((e) => e.id === id) ?? entries[0];
  $("title").textContent = entry.title;
  $("tip").textContent = entry.tip ?? "";
  for (const b of $("models").children) b.setAttribute("aria-pressed", String(b.dataset.id === entry.id));
  $("versions").replaceChildren(
    ...entry.versions.map((v) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.n = v.n;
      b.textContent = `v${v.n}`;
      b.onclick = () => {
        selectVersion(v.n);
        build();
      };
      return b;
    }),
  );
  selectVersion(n);
  build({ resetView: true });
  showLog(entry);
}

$("models").replaceChildren(
  ...entries.map((e) => {
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.id = e.id;
    const label = document.createElement("span");
    label.textContent = e.title;
    b.append(Object.assign(new Image(), { src: e.thumb, alt: "" }), label);
    b.onclick = () => selectEntry(e.id);
    return b;
  }),
);

$("tab-log").onclick = () => selectTab("log");
$("tab-code").onclick = () => selectTab("code");
$("build").onclick = () => build();
$("reset").onclick = () => {
  selectVersion(version.n);
  build();
};
$("wireframe").onchange = (e) => viewer.setWireframe(e.target.checked);
$("code").addEventListener("input", updateGutter);
$("code").addEventListener("scroll", () => ($("gutter").scrollTop = $("code").scrollTop));
$("code").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    build();
  }
});
for (const b of $("exports").querySelectorAll("button")) {
  b.onclick = async () => {
    const format = b.dataset.format;
    try {
      const { bytes } = await call({ type: "export", format });
      const url = URL.createObjectURL(new Blob([bytes]));
      Object.assign(document.createElement("a"), { href: url, download: `${entry.id}.${format}` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      showError(`${format.toUpperCase()} を書き出せませんでした。`, e.message);
    }
  };
}

$("version").textContent = `sculta-3d ${__SCULTA_VERSION__}`;
$("version").href = `https://github.com/wrong-nebula/sculta/tree/v${__SCULTA_VERSION__}`;

const [id, v] = location.hash.slice(1).split("/");
selectTab("log");
selectEntry(id, Number(v?.slice(1)));
