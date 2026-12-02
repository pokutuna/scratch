// LLM を A2UI のエージェントにする
//
// OpenRouter の chat completions をストリーミングで呼び、出力を 1 行 1 メッセージの JSONL として読む。
// 1 行そろうたびに JSON.parse してレンダラーへ渡すので、UI は生成の途中から組み上がっていく。

import { basicCatalog } from "@a2ui/web_core/catalogs/basic/v1";

const API_URL = "https://openrouter.ai/api/v1/chat/completions";

export const MODELS = [
  "anthropic/claude-haiku-5.5",
  "anthropic/claude-sonnet-5.5",
  "google/gemini-3.8-flash",
  "deepseek/deepseek-v4.1-flash",
];

// カタログ (コンポーネントと関数の JSON Schema、使い方の説明、例) は basic catalog 自身が持っている
const catalog = basicCatalog.toJson();

const SYSTEM_PROMPT = `You are an agent that talks to the user ONLY through user interfaces described with the A2UI protocol v1.0.

# Output format
- Output JSON Lines: exactly one A2UI message (a JSON object) per line. No prose, no markdown fences, no blank lines.
- Every message has "version": "1.0" and exactly one of: createSurface, updateComponents, updateDataModel, deleteSurface.
- Use catalogId "${basicCatalog.id}". Never include "theme".

# Stream progressively
The renderer draws each line as soon as it arrives, so build the UI top-down in small steps:
1. First line: createSurface with only surfaceId and catalogId (no components yet).
2. Then several updateComponents lines, each with 2-6 components. The first one MUST contain the component with id "root". Parents before children.
3. Then updateDataModel lines that fill in the data.
Bind dynamic values and every input to the data model with {"@path": "/..."} so the UI and data stay separate.

# Interaction
After the first turn, user messages are JSON with the current data models of every surface ("dataModels") and one of:
- "action": the user pressed a button (a renderer-to-agent action message).
- "instruction": the user typed a free-text request, e.g. to change the UI you built ("make day 2 more relaxed", "show it as cards").
Answer with more A2UI messages: update the existing surface (updateComponents replaces components with the same id; updateDataModel) or add a new surface with a new unique surfaceId.
Prefer changing the existing UI in place over rebuilding it.
Never createSurface with an id that already exists; deleteSurface it first if you need to rebuild it.

# Style
- Make the UI genuinely useful and a bit delightful: cards, rows, icons, images (only real, stable https URLs; skip images if unsure), sliders, choice pickers, date inputs, tabs, validation @checks.
- Use Text with Markdown headings (# / ##) for titles. Write UI text in the user's language.
- Every interactive flow should end with a Button whose action.event has a descriptive name and a context with @path bindings to the inputs.

# Catalog
${JSON.stringify(catalog)}`;

/**
 * 1 ターン分を生成する。完成した行ごとに onMessage を呼ぶ。
 * @param {{ apiKey: string, model: string, history: {role: string, content: string}[],
 *           sessionId: string, onMessage: (msg: object) => void,
 *           onRaw: (line: string, error: Error) => void, signal?: AbortSignal }} options
 * @returns {Promise<{ text: string, usage?: object }>} アシスタントの出力全体 (次のターンの履歴に使う) と usage
 */
export async function runTurn({
  apiKey,
  model,
  history,
  sessionId,
  onMessage,
  onRaw,
  signal,
}) {
  const res = await fetch(API_URL, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": location.origin + location.pathname,
      "X-OpenRouter-Title": "A2UI multi renderer",
    },
    body: JSON.stringify({
      model,
      stream: true,
      // 会話ごとに同じ provider へ送ってもらい、キャッシュを当てやすくする
      session_id: sessionId,
      messages: withCacheBreakpoints([
        { role: "system", content: SYSTEM_PROMPT },
        ...history,
      ]),
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter ${res.status}: ${await res.text()}`);

  let text = "";
  let pending = "";
  let usage;
  const flushLine = (line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("```")) return;
    try {
      onMessage(JSON.parse(trimmed));
    } catch (e) {
      onRaw(trimmed, e);
    }
  };

  for await (const data of sseData(res.body)) {
    if (data === "[DONE]") break;
    const chunk = JSON.parse(data);
    if (chunk.error)
      throw new Error(chunk.error.message ?? JSON.stringify(chunk.error));
    if (chunk.usage) usage = chunk.usage;
    const delta = chunk.choices?.[0]?.delta?.content ?? "";
    text += delta;
    pending += delta;
    let nl;
    while ((nl = pending.indexOf("\n")) >= 0) {
      flushLine(pending.slice(0, nl));
      pending = pending.slice(nl + 1);
    }
  }
  flushLine(pending);
  return { text, usage };
}

/**
 * prompt caching の区切り (cache_control) を system と最後のメッセージに付ける。
 * Anthropic は区切りを明示しないとキャッシュしない。区切りまでの前置きが一致すれば読み込みが約 1/10 の単価になる。
 * system (指示とカタログで数千トークン) は会話をまたいで同じなので常に当たり、最後のメッセージの区切りで
 * 伸びていく会話履歴も次のターンで当たる。DeepSeek や Gemini は区切りがなくても自動でキャッシュする。
 */
function withCacheBreakpoints(messages) {
  const last = messages.length - 1;
  return messages.map((m, i) =>
    i === 0 || i === last
      ? {
          ...m,
          content: [
            { type: "text", text: m.content, cache_control: { type: "ephemeral" } },
          ],
        }
      : m,
  );
}

/** SSE の data 行を順に返す。": OPENROUTER PROCESSING" のようなコメント行は読み飛ばす */
async function* sseData(body) {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    let nl;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trimEnd();
      buf = buf.slice(nl + 1);
      if (line.startsWith("data:")) yield line.slice(5).trim();
    }
  }
}

/** ボタンが押されたときにエージェントへ送る user メッセージ */
export function actionToUserMessage(action, dataModels) {
  return JSON.stringify({ version: "1.0", action, dataModels });
}

/** 2 ターン目以降に入力欄から送る追加の指示。今の画面の状態も一緒に渡す */
export function instructionToUserMessage(instruction, dataModels) {
  return JSON.stringify({ instruction, dataModels });
}
