import { createStage } from "./stage.js";
import { SCENARIOS } from "./scenarios.js";
import {
  MODELS,
  actionToUserMessage,
  instructionToUserMessage,
  runTurn,
} from "./agent.js";
import { getApiKey, handleCallback, signIn, signOut } from "./auth.js";

const $ = (sel) => document.querySelector(sel);

// ---- インスペクター ----

const log = $("#log");
const dataModelView = $("#data-model");
const terminal = $("#terminal");

const KINDS = [
  "createSurface",
  "updateComponents",
  "updateDataModel",
  "deleteSurface",
  "action",
  "error",
];

function summarize(message) {
  const kind =
    KINDS.find((k) => k in message) ??
    Object.keys(message).find((k) => k !== "version");
  const body = message[kind] ?? {};
  switch (kind) {
    case "createSurface":
      return [kind, body.surfaceId];
    case "updateComponents":
      return [
        kind,
        `${body.surfaceId}: ${body.components.map((c) => c.id).join(", ")}`,
      ];
    case "updateDataModel":
      return [kind, `${body.surfaceId} ${body.path ?? "/"}`];
    case "deleteSurface":
      return [kind, body.surfaceId];
    case "action":
      return [kind, `${body.name} ← ${body.sourceComponentId}`];
    case "error":
      return [kind, `${body.code}: ${body.message}`];
    default:
      return [kind ?? "?", ""];
  }
}

function addLog(direction, message, error) {
  const [kind, detail] = summarize(message);
  const li = document.createElement("li");
  li.className = `log-${direction} log-${kind}${error ? " log-invalid" : ""}`;
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.innerHTML = `<span class="arrow">${direction === "in" ? "↓" : "↑"}</span><b></b> <span class="detail"></span>`;
  summary.querySelector("b").textContent = kind;
  summary.querySelector(".detail").textContent = detail;
  const pre = document.createElement("pre");
  pre.textContent = JSON.stringify(message, null, 2);
  details.append(summary, pre);
  li.append(details);
  if (error) {
    const err = document.createElement("div");
    err.className = "log-error";
    err.textContent = `${error.code}: ${error.message}`;
    li.append(err);
  }
  log.append(li);
  log.scrollTop = log.scrollHeight;

  // 更新されたコンポーネントを自作レンダラー側で光らせる
  if (direction === "in" && message.updateComponents) {
    requestAnimationFrame(() => {
      for (const c of message.updateComponents.components) {
        for (const el of terminal.querySelectorAll(
          `[data-id="${CSS.escape(c.id)}"]`,
        ))
          flash(el);
      }
    });
  }
}

function flash(el) {
  el.classList.remove("t-flash");
  void el.offsetWidth;
  el.classList.add("t-flash");
}

function showDataModels(surfaces) {
  dataModelView.textContent = surfaces.length
    ? surfaces
        .map(
          (s) => `// ${s.id}\n${JSON.stringify(s.dataModel.get("/"), null, 2)}`,
        )
        .join("\n\n")
    : "(surface なし)";
}

// ---- ステージ ----

/** ボタンが押されたときの処理。モードごとに差し替える */
let actionHandler = () => {};

const stage = createStage({
  litPane: $("#lit"),
  terminalPane: terminal,
  onMessage: addLog,
  onAction: (action) => actionHandler(action),
  onSurfacesChanged: showDataModels,
});

function resetAll() {
  stopReplay();
  llmAbort?.abort();
  history = [];
  renderLlmForm();
  stage.reset();
  log.replaceChildren();
  actionHandler = () => {};
}

/** 全 surface のデータモデル。action や追加の指示と一緒にエージェントへ送る */
function dataModels() {
  return Object.fromEntries(
    stage.surfaces().map((s) => [s.id, s.dataModel.get("/")]),
  );
}

// ---- モード切り替え ----

for (const tab of document.querySelectorAll("[data-mode]")) {
  tab.onclick = () => {
    for (const t of document.querySelectorAll("[data-mode]"))
      t.setAttribute("aria-selected", String(t === tab));
    for (const panel of document.querySelectorAll("[data-panel]"))
      panel.hidden = panel.dataset.panel !== tab.dataset.mode;
  };
}

// ---- リプレイ ----

const scenarioSelect = $("#scenario");
const speedSelect = $("#speed");
const stepButton = $("#step");
const replayStatus = $("#replay-status");
for (const sc of SCENARIOS) scenarioSelect.add(new Option(sc.title, sc.id));

let queue = [];
let timer;
let ticker;

function stopReplay() {
  clearTimeout(timer);
  clearInterval(ticker);
  queue = [];
  stepButton.hidden = true;
}

/** queue のメッセージを速さの設定に合わせて流す */
function pump(onDone) {
  const delay = Number(speedSelect.value);
  const next = () => {
    const message = queue.shift();
    if (message) stage.receive(message);
    replayStatus.textContent = queue.length
      ? `残り ${queue.length} メッセージ`
      : "";
    if (!queue.length) {
      stepButton.hidden = true;
      onDone?.();
    } else if (delay > 0) timer = setTimeout(next, delay);
  };
  if (delay > 0) {
    stepButton.hidden = true;
    timer = setTimeout(next, 100);
  } else {
    stepButton.hidden = false;
    stepButton.onclick = next;
    replayStatus.textContent = `残り ${queue.length} メッセージ`;
  }
}

function enqueue(messages, onDone) {
  clearTimeout(timer);
  queue.push(...messages);
  pump(onDone);
}

$("#play").onclick = () => {
  resetAll();
  const sc = SCENARIOS.find((s) => s.id === scenarioSelect.value);
  addUserPrompt(sc.prompt);
  actionHandler = (action) => {
    const reply = sc.actions?.[action.name];
    const messages = typeof reply === "function" ? reply(action) : reply;
    if (messages) enqueue(messages);
    else
      replayStatus.textContent = `"${action.name}" への返事はこのシナリオにない`;
  };
  enqueue(sc.steps, () => {
    if (sc.ticker) {
      let tick = 0;
      ticker = setInterval(() => {
        for (const m of sc.ticker(tick++)) stage.receive(m);
      }, 1000);
    }
  });
};

function addUserPrompt(prompt) {
  const li = document.createElement("li");
  li.className = "log-prompt";
  li.textContent = `ユーザー: ${prompt}`;
  log.append(li);
}

// ---- LLM ----

const modelSelect = $("#model");
const promptInput = $("#prompt");
const submitButton = $("#llm-submit");
const newChatButton = $("#new-chat");
const llmStatus = $("#llm-status");
for (const m of MODELS) modelSelect.add(new Option(m, m));

let llmAbort;
/** 会話履歴。空なら次の送信で新しい会話を始め、空でなければ追加の指示として続ける */
let history = [];
/** OpenRouter の session_id。同じ会話を同じ provider に送ってもらい、キャッシュを当てやすくする */
let sessionId;

function renderAuth() {
  const signedIn = !!getApiKey();
  $("#signed-out").hidden = signedIn;
  $("#llm-form").hidden = !signedIn;
}

function renderLlmForm() {
  const inConversation = history.length > 0;
  submitButton.textContent = inConversation ? "追加で指示" : "生成";
  newChatButton.hidden = !inConversation;
  promptInput.placeholder = inConversation
    ? "例: 2 日目をもっとゆっくりに / 表ではなくカードで / 予算の欄も足して"
    : "例: 今週の献立を一緒に決めたい / ジムのメニューを組んで / 引っ越しのチェックリスト";
}

$("#sign-in").onclick = () => signIn();
$("#sign-out").onclick = () => {
  signOut();
  renderAuth();
};
newChatButton.onclick = () => {
  resetAll();
  llmStatus.textContent = "";
  promptInput.focus();
};

/** usage を「入力 N トークン (キャッシュ読み R / 書き W) 出力 M $cost」の形にする */
function formatUsage(usage) {
  if (!usage) return "";
  const d = usage.prompt_tokens_details ?? {};
  const parts = [`入力 ${usage.prompt_tokens} トークン`];
  if (d.cached_tokens || d.cache_write_tokens)
    parts.push(
      `(キャッシュ読み ${d.cached_tokens ?? 0} / 書き ${d.cache_write_tokens ?? 0})`,
    );
  parts.push(`出力 ${usage.completion_tokens}`);
  if (usage.cost != null) parts.push(`$${usage.cost.toFixed(5)}`);
  return parts.join(" ");
}

async function llmTurn(userContent) {
  llmAbort?.abort();
  const abort = (llmAbort = new AbortController());
  const entry = { role: "user", content: userContent };
  history.push(entry);
  renderLlmForm();
  submitButton.disabled = true;
  llmStatus.textContent = "生成中...";
  let count = 0;
  try {
    const { text, usage } = await runTurn({
      apiKey: getApiKey(),
      model: modelSelect.value,
      history,
      sessionId,
      signal: abort.signal,
      onMessage: (m) => {
        count++;
        stage.receive(m);
      },
      onRaw: (line) =>
        addLog(
          "in",
          { raw: line },
          { code: "PARSE_ERROR", message: "JSON として読めない行" },
        ),
    });
    history.push({ role: "assistant", content: text });
    llmStatus.textContent = `${count} メッセージ、${formatUsage(usage)}`;
  } catch (e) {
    // 返事のない user メッセージを履歴に残さない (中断や失敗のあとも続けて送れるように)
    const i = history.indexOf(entry);
    if (i >= 0) history.splice(i, 1);
    if (e.name !== "AbortError") llmStatus.textContent = `エラー: ${e.message}`;
  } finally {
    if (llmAbort === abort) submitButton.disabled = false;
    renderLlmForm();
  }
}

$("#llm-form").onsubmit = (e) => {
  e.preventDefault();
  const prompt = promptInput.value.trim();
  if (!prompt) return;
  promptInput.value = "";
  // 会話の途中なら、今の画面の状態と一緒に追加の指示として送る
  if (history.length > 0) {
    addUserPrompt(prompt);
    llmTurn(instructionToUserMessage(prompt, dataModels()));
    return;
  }
  resetAll();
  sessionId = crypto.randomUUID();
  addUserPrompt(prompt);
  actionHandler = (action) =>
    llmTurn(actionToUserMessage(action, dataModels()));
  llmTurn(prompt);
};

// ---- 起動 ----

const callback = handleCallback()
  .then(() => {
    if (getApiKey()) document.querySelector('[data-mode="llm"]').click();
  })
  .catch((e) => {
    document.querySelector('[data-mode="llm"]').click();
    llmStatus.textContent = e.message;
  })
  .finally(renderAuth);

await callback;
showDataModels([]);
