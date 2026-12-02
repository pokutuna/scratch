import {
  getApiKey,
  getFlowLog,
  handleCallback,
  isCallbackPending,
  keyHash,
  signIn,
  signOut,
} from "./auth.js";
import {
  generateImage,
  getImageModelEndpoints,
  getKeyInfo,
  listChatModels,
  listImageModels,
  streamChat,
} from "./api.js";

// 安いものを既定にする。一覧になければ先頭を使う
const DEFAULT_CHAT_MODEL = "anthropic/claude-haiku-5.5";
const DEFAULT_IMAGE_MODEL = "recraft/recraft-v4.1-flash";

const $ = (id) => document.getElementById(id);

let sessionCost = 0;
let requestCount = 0;
/** @type {"signed-out" | "exchanging" | "signed-in"} */
let phase = "signed-out";
const chatHistory = [];
const chatModels = new Map();

// ---- 表示の小物 ----

function showError(err) {
  const el = $("error");
  if (!err) {
    el.hidden = true;
    return;
  }
  console.error(err);
  el.textContent = err instanceof Error ? err.message : String(err);
  el.hidden = false;
}

const usd = (n) => {
  if (n == null) return "-";
  if (n === 0) return "$0";
  if (Math.abs(n) < 0.01) return `$${Number(n.toPrecision(2))}`;
  return `$${n.toFixed(2)}`;
};

/** トークン単価 (文字列) を 100 万トークンあたりの USD にする */
const perMillion = (price) => usd(Number(price) * 1e6);

/** API を 1 回呼び終えたときに、回数と費用を数える */
function countRequest(cost) {
  requestCount += 1;
  if (typeof cost === "number") {
    sessionCost += cost;
    $("session-cost").textContent = usd(sessionCost);
  }
  renderSteps();
}

// ---- 流れ (ステップ) ----
// 1〜4 は auth.js が残すログから、5 はこのタブで呼んだ回数から表示する。
// 今どこにいるかは phase で決める。認可画面にいる間 (2) はこのページが開いていない。

const STATUS_LABELS = {
  done: "完了",
  current: "いまここ",
  error: "失敗",
  pending: "",
};

const timeOf = (at) => new Date(at).toLocaleTimeString([], { hour12: false });

function renderSteps() {
  const log = getFlowLog();
  const latest = new Map(log.map((e) => [e.step, e])); // 同じステップは後の記録を使う
  const failed = log.find((e) => !e.ok);
  const firstMissing = [1, 2, 3, 4].find((s) => !latest.has(s));

  for (const li of document.querySelectorAll("#steps > li")) {
    const step = Number(li.dataset.step);
    const entry = latest.get(step);
    let status = entry ? (entry.ok ? "done" : "error") : "pending";
    let detail = entry?.detail ?? "";

    if (phase === "signed-in") {
      // キーがあるなら 1〜4 は済んでいる
      status = step === 5 ? "current" : "done";
      if (step === 5) {
        detail = requestCount
          ? `このタブで ${requestCount} 回呼び、${usd(sessionCost)} 使った`
          : "まだ呼んでいない。下のチャットか画像生成から試せる";
      }
    } else if (phase === "exchanging") {
      if (step === firstMissing) status = "current";
    } else if (!failed && step === 1) {
      status = "current";
    }

    li.dataset.status = status;
    li.querySelector(".step-status").textContent = STATUS_LABELS[status];
    const detailEl = li.querySelector(".step-detail");
    detailEl.replaceChildren();
    if (detail) {
      if (entry && step !== 5) {
        const time = document.createElement("time");
        time.textContent = timeOf(entry.at);
        detailEl.append(time);
      }
      detailEl.append(detail);
    }
  }

  $("flow-status").textContent =
    phase === "signed-in"
      ? "いまはステップ 5: キーを受け取り、ユーザーの費用で API を呼べる"
      : phase === "exchanging"
        ? "いまはステップ 3〜4: OpenRouter から戻ってきたので、code をキーに交換している"
        : failed
          ? `前回はステップ ${failed.step} で止まった。もう一度サインインできる`
          : "いまはステップ 1 の前: 下の「Sign in with OpenRouter」を押すと始まる";
}

// ---- サインイン状態 ----

function render() {
  const key = getApiKey();
  phase = key ? "signed-in" : "signed-out";
  renderSteps();
  $("signed-out").hidden = !!key;
  $("signed-in").hidden = !key;
  if (key) {
    refreshKeyInfo();
    loadChatModels();
    loadImageModels();
  }
}

async function refreshKeyInfo() {
  const key = getApiKey();
  if (!key) return;
  try {
    const info = await getKeyInfo(key);
    $("key-label").textContent = info.label ?? "-";
    $("key-usage").textContent = usd(info.usage);
    $("key-limit").textContent =
      info.limit == null
        ? "なし"
        : `${usd(info.limit)} / ${usd(info.limit_remaining)}`;
    $("key-expires").textContent = info.expires_at
      ? new Date(info.expires_at).toLocaleString()
      : "なし";
  } catch (err) {
    // 有効期限切れや削除済みのキーは 401 になる。手元から消してサインインし直してもらう
    if (err.status === 401) {
      signOut();
      showError(`キーが使えなくなっていた: ${err.message}`);
      render();
      return;
    }
    showError(err);
  }
}

async function setupKeyLinks() {
  const key = getApiKey();
  if (!key) return;
  const hash = await keyHash(key);
  $("logs-link").href = `https://openrouter.ai/logs?api_key_hash=${hash}`;
  $("settings-link").href = `https://openrouter.ai/keys/${hash}`;
}

$("signin-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = new FormData(e.target);
  await signIn({
    limit: form.get("limit"),
    expiration: form.get("expiration"),
    keyLabel: "scratch: Sign in with OpenRouter",
  });
});

$("signout").addEventListener("click", () => {
  signOut();
  render();
});

$("refresh-key").addEventListener("click", refreshKeyInfo);

// ---- タブ ----

for (const tab of document.querySelectorAll("[data-tab]")) {
  tab.addEventListener("click", () => {
    for (const t of document.querySelectorAll("[data-tab]")) {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      $(`tab-${t.dataset.tab}`).hidden = !selected;
    }
  });
}

// ---- チャット ----

let chatModelsLoaded = false;
async function loadChatModels() {
  if (chatModelsLoaded) return;
  chatModelsLoaded = true;
  try {
    const models = await listChatModels();
    const list = $("chat-models");
    for (const m of models) {
      chatModels.set(m.id, m);
      const option = document.createElement("option");
      option.value = m.id;
      option.label = `${m.name} — 入力 ${perMillion(m.pricing.prompt)} / 出力 ${perMillion(m.pricing.completion)} (100 万トークンあたり)`;
      list.append(option);
    }
    const input = $("chat-model");
    input.value = chatModels.has(DEFAULT_CHAT_MODEL)
      ? DEFAULT_CHAT_MODEL
      : (models[0]?.id ?? "");
    updateChatPrice();
  } catch (err) {
    chatModelsLoaded = false;
    showError(err);
  }
}

function updateChatPrice() {
  const m = chatModels.get($("chat-model").value);
  $("chat-price").textContent = m
    ? `入力 ${perMillion(m.pricing.prompt)} / 出力 ${perMillion(m.pricing.completion)} (100 万トークンあたり)・コンテキスト ${m.context_length?.toLocaleString() ?? "?"} トークン`
    : "一覧にないモデル";
}
$("chat-model").addEventListener("input", updateChatPrice);

function appendMessage(role, text = "") {
  const li = document.createElement("li");
  li.className = role;
  const body = document.createElement("div");
  body.className = "body";
  body.textContent = text;
  const meta = document.createElement("div");
  meta.className = "meta";
  li.append(body, meta);
  $("messages").append(li);
  return { body, meta };
}

let chatAbort = null;

$("chat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const prompt = form.prompt.value.trim();
  const model = $("chat-model").value.trim();
  if (!prompt || !model) return;
  showError(null);

  chatHistory.push({ role: "user", content: prompt });
  appendMessage("user", prompt);
  form.prompt.value = "";

  const { body, meta } = appendMessage("assistant");
  meta.textContent = `${model} で生成中…`;
  const submit = form.querySelector("button[type=submit]");
  submit.disabled = true;
  $("chat-stop").hidden = false;
  chatAbort = new AbortController();

  let text = "";
  try {
    const {
      usage,
      provider,
      model: usedModel,
    } = await streamChat(
      getApiKey(),
      { model, messages: chatHistory, signal: chatAbort.signal },
      (delta) => {
        text += delta;
        body.textContent = text;
        body.scrollIntoView({ block: "end" });
      },
    );
    chatHistory.push({ role: "assistant", content: text });
    const parts = [usedModel ?? model];
    if (provider) parts.push(provider);
    if (usage) {
      parts.push(
        `入力 ${usage.prompt_tokens} / 出力 ${usage.completion_tokens} トークン`,
      );
      parts.push(usd(usage.cost));
    }
    countRequest(usage?.cost);
    meta.textContent = parts.join(" · ");
  } catch (err) {
    if (err.name === "AbortError") {
      meta.textContent = "止めた (止めるまでの分は課金されることがある)";
      if (text) chatHistory.push({ role: "assistant", content: text });
    } else {
      meta.textContent = "失敗";
      chatHistory.pop(); // 失敗した発言は履歴から外し、送り直せるようにする
      form.prompt.value = prompt;
      showError(err);
    }
  } finally {
    submit.disabled = false;
    $("chat-stop").hidden = true;
    chatAbort = null;
    refreshKeyInfo();
  }
});

$("chat-form").prompt.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    $("chat-form").requestSubmit();
  }
});

$("chat-stop").addEventListener("click", () => chatAbort?.abort());

$("chat-clear").addEventListener("click", () => {
  chatHistory.length = 0;
  $("messages").replaceChildren();
});

// ---- 画像生成 ----

let imageModelsLoaded = false;
async function loadImageModels() {
  if (imageModelsLoaded) return;
  imageModelsLoaded = true;
  try {
    const models = await listImageModels();
    const select = $("image-model");
    for (const m of models) {
      select.append(new Option(`${m.name} (${m.id})`, m.id));
    }
    select.value = models.some((m) => m.id === DEFAULT_IMAGE_MODEL)
      ? DEFAULT_IMAGE_MODEL
      : models[0]?.id;
    updateImageModel();
  } catch (err) {
    imageModelsLoaded = false;
    showError(err);
  }
}

const BILLABLE_LABELS = {
  output_image: "出力画像",
  input_image: "入力画像",
  input_text: "入力テキスト",
  input_reference: "参照画像",
};
const UNIT_LABELS = {
  image: "枚",
  token: "トークン",
  megapixel: "メガピクセル",
  request: "リクエスト",
};

function describePricing(pricing = []) {
  return pricing
    .map((p) => {
      const label = BILLABLE_LABELS[p.billable] ?? p.billable;
      const price =
        p.unit === "token"
          ? `${perMillion(p.cost_usd)} / 100 万トークン`
          : `${usd(p.cost_usd)} / ${UNIT_LABELS[p.unit] ?? p.unit}`;
      return `${label}${p.variant ? ` (${p.variant})` : ""} ${price}`;
    })
    .join("、");
}

async function updateImageModel() {
  const id = $("image-model").value;
  const price = $("image-price");
  const aspect = $("image-aspect");
  price.textContent = "価格を取得中…";
  aspect.replaceChildren(new Option("モデルの既定", ""));
  try {
    const [endpoint] = await getImageModelEndpoints(id);
    if ($("image-model").value !== id) return; // 取得中に選び直された
    price.textContent = endpoint
      ? `${endpoint.provider_name}: ${describePricing(endpoint.pricing)}`
      : "提供しているプロバイダーがない";
    for (const ratio of endpoint?.supported_parameters?.aspect_ratio?.values ??
      []) {
      aspect.append(new Option(ratio, ratio));
    }
  } catch (err) {
    price.textContent = "";
    showError(err);
  }
}
$("image-model").addEventListener("change", updateImageModel);

$("image-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const prompt = form.prompt.value.trim();
  const model = $("image-model").value;
  const aspectRatio = $("image-aspect").value;
  if (!prompt || !model) return;
  showError(null);

  const li = document.createElement("li");
  const p = document.createElement("p");
  p.className = "prompt";
  p.textContent = prompt;
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = `${model} で生成中…`;
  li.append(p, meta);
  $("images").prepend(li);

  const submit = form.querySelector("button[type=submit]");
  submit.disabled = true;
  const started = performance.now();
  try {
    const result = await generateImage(getApiKey(), {
      model,
      prompt,
      aspectRatio,
    });
    for (const image of result.data ?? []) {
      const src =
        image.url ??
        `data:${image.media_type ?? "image/png"};base64,${image.b64_json}`;
      const img = document.createElement("img");
      img.src = src;
      img.alt = prompt;
      const link = document.createElement("a");
      link.href = src;
      link.download = `${model.replace("/", "_")}-${Date.now()}`;
      link.append(img);
      li.insertBefore(link, meta);
    }
    const seconds = ((performance.now() - started) / 1000).toFixed(1);
    const parts = [model, `${seconds} 秒`];
    if (result.usage) parts.push(usd(result.usage.cost));
    countRequest(result.usage?.cost);
    meta.textContent = parts.join(" · ");
  } catch (err) {
    meta.textContent = "失敗";
    showError(err);
  } finally {
    submit.disabled = false;
    refreshKeyInfo();
  }
});

// ---- 起動 ----

(async () => {
  if (isCallbackPending()) phase = "exchanging";
  renderSteps();
  try {
    $("exchanging").hidden = false;
    await handleCallback();
  } catch (err) {
    showError(err);
  } finally {
    $("exchanging").hidden = true;
  }
  await setupKeyLinks();
  render();
})();
