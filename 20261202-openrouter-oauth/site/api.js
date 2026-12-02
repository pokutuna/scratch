// OpenRouter API の薄いラッパー。すべてブラウザから直接呼ぶ (CORS は Access-Control-Allow-Origin: *)
import { callbackUrl } from "./auth.js";

const API = "https://openrouter.ai/api/v1";

// App Attribution: HTTP-Referer がアプリの識別子になる。localhost ではタイトルも要る
// https://openrouter.ai/docs/app-attribution
const attributionHeaders = () => ({
  "HTTP-Referer": callbackUrl(),
  "X-OpenRouter-Title": "scratch: Sign in with OpenRouter",
});

const headers = (key) => ({
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
  ...attributionHeaders(),
});

async function check(res) {
  if (res.ok) return res;
  let message = `${res.status} ${res.statusText}`;
  try {
    const body = await res.json();
    message = body.error?.message ?? JSON.stringify(body);
  } catch {}
  const err = new Error(message);
  err.status = res.status;
  throw err;
}

/** 今のキーの情報 (使用額、上限、残り、有効期限) */
export async function getKeyInfo(key) {
  const res = await check(await fetch(`${API}/key`, { headers: headers(key) }));
  return (await res.json()).data;
}

/** テキストを出力するチャットモデル。:batch はバッチ API 専用なので除く */
export async function listChatModels() {
  const res = await check(await fetch(`${API}/models`));
  const { data } = await res.json();
  return data.filter(
    (m) =>
      !m.id.endsWith(":batch") &&
      m.architecture?.output_modalities?.includes("text"),
  );
}

/** 画像生成モデル。元画像 (input_references) が必須の編集専用モデルは、画像を渡せないこのアプリでは使えないので除く */
export async function listImageModels() {
  const res = await check(await fetch(`${API}/images/models`));
  const { data } = await res.json();
  return data.filter(
    (m) => (m.supported_parameters?.input_references?.min ?? 0) === 0,
  );
}

/** 画像モデルの価格はモデル一覧になく、エンドポイント (プロバイダー) ごとに持つ */
export async function getImageModelEndpoints(id) {
  const res = await check(await fetch(`${API}/images/models/${id}/endpoints`));
  return (await res.json()).endpoints;
}

/**
 * チャットをストリーミングで送る。usage (cost を含む) は最後のチャンクに付く
 * @param {(text: string) => void} onDelta
 * @returns {Promise<{ usage?: object, model?: string, provider?: string }>}
 */
export async function streamChat(key, { model, messages, signal }, onDelta) {
  const res = await check(
    await fetch(`${API}/chat/completions`, {
      method: "POST",
      headers: headers(key),
      body: JSON.stringify({ model, messages, stream: true }),
      signal,
    }),
  );

  const result = {};
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) {
      // ": OPENROUTER PROCESSING" のようなコメント行は読み飛ばす
      if (!line.startsWith("data: ")) continue;
      const data = line.slice(6).trim();
      if (data === "[DONE]") return result;
      const chunk = JSON.parse(data);
      // ストリームの途中で起きたエラーは 200 のまま error フィールドで届く
      if (chunk.error)
        throw new Error(chunk.error.message ?? JSON.stringify(chunk.error));
      const delta = chunk.choices?.[0]?.delta?.content;
      if (delta) onDelta(delta);
      if (chunk.model) result.model = chunk.model;
      if (chunk.provider) result.provider = chunk.provider;
      if (chunk.usage) result.usage = chunk.usage;
    }
  }
  return result;
}

/** 画像を生成する。response_format を省くと b64_json で返る */
export async function generateImage(
  key,
  { model, prompt, aspectRatio, signal },
) {
  const body = { model, prompt };
  if (aspectRatio) body.aspect_ratio = aspectRatio;
  const res = await check(
    await fetch(`${API}/images`, {
      method: "POST",
      headers: headers(key),
      body: JSON.stringify(body),
      signal,
    }),
  );
  return res.json();
}
