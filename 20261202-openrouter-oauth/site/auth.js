// Sign in with OpenRouter (OAuth PKCE)
// https://openrouter.ai/docs/guides/overview/auth/oauth
//
// クライアント登録も client secret も不要。PKCE の code_verifier だけが「このアプリが始めたフロー」の証明になる。
// 交換で得たキーは sessionStorage に置く (タブを閉じると消える)。サーバーを持たない静的サイトでは、
// どこに置いても同じオリジンのスクリプトから読めるので、キー自体に上限額と有効期限を付けて被害を抑える。

const AUTH_URL = "https://openrouter.ai/auth";
const EXCHANGE_URL = "https://openrouter.ai/api/v1/auth/keys";

const KEY_STORAGE = "openrouter_api_key";
const VERIFIER_STORAGE = "openrouter_code_verifier";
const STATE_STORAGE = "openrouter_oauth_state";
const LOG_STORAGE = "openrouter_oauth_log";

// ---- デモ用: 各ステップで何が起きたかを残す ----
// ページは認可画面への遷移で一度離れるので、sessionStorage に置いて戻ってきた後も読めるようにする。
// verifier、code、キー本体のような秘密は残さない。

/** @typedef {{ step: number, ok: boolean, detail: string, at: number }} FlowLogEntry */

/** @returns {FlowLogEntry[]} */
export const getFlowLog = () =>
  JSON.parse(sessionStorage.getItem(LOG_STORAGE) ?? "[]");

function log(step, ok, detail) {
  const entries = getFlowLog();
  entries.push({ step, ok, detail, at: Date.now() });
  sessionStorage.setItem(LOG_STORAGE, JSON.stringify(entries));
}

const clearFlowLog = () => sessionStorage.removeItem(LOG_STORAGE);

/** OpenRouter のキー一覧と同じ形に伏せる (sk-or-v1-abc...xyz) */
export const maskKey = (key) => `${key.slice(0, 12)}...${key.slice(-3)}`;

const base64url = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const randomString = () =>
  base64url(crypto.getRandomValues(new Uint8Array(32)));

async function s256(verifier) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  return base64url(new Uint8Array(digest));
}

export const callbackUrl = () => location.origin + location.pathname;

export const getApiKey = () => sessionStorage.getItem(KEY_STORAGE);

/** 認可の途中 (OpenRouter から戻ってきて、まだ交換していない) か */
export const isCallbackPending = () =>
  sessionStorage.getItem(VERIFIER_STORAGE) !== null;

export const signOut = () => {
  sessionStorage.removeItem(KEY_STORAGE);
  clearFlowLog();
};

/**
 * OpenRouter の認可画面へ遷移する。
 * @param {{ limit?: string, expiration?: string, keyLabel?: string }} options
 *   limit と expiration は認可画面の初期値になる (ユーザーが変更できる)
 */
export async function signIn({ limit, expiration, keyLabel } = {}) {
  clearFlowLog();
  const verifier = randomString();
  const state = randomString();
  const challenge = await s256(verifier);
  sessionStorage.setItem(VERIFIER_STORAGE, verifier);
  sessionStorage.setItem(STATE_STORAGE, state);
  log(
    1,
    true,
    `code_challenge = ${challenge} (code_verifier は sessionStorage に置き、表示しない)`,
  );

  const params = new URLSearchParams({
    callback_url: callbackUrl(),
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  });
  if (keyLabel) params.set("key_label", keyLabel);
  if (limit) params.set("limit", limit);
  if (expiration) params.set("expiration", expiration);
  log(
    2,
    true,
    `callback_url = ${callbackUrl()}、limit = ${limit ? `$${limit}` : "なし"}、expiration = ${expiration ?? "なし"}`,
  );
  location.assign(`${AUTH_URL}?${params}`);
}

/**
 * コールバックで戻ってきたなら code をキーに交換する。
 * このタブでフローを始めていない (verifier がない) ときは ?code= を無視する。
 * @returns {Promise<boolean>} キーを新しく得たら true
 */
export async function handleCallback() {
  const verifier = sessionStorage.getItem(VERIFIER_STORAGE);
  if (!verifier) return false;

  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  const expectedState = sessionStorage.getItem(STATE_STORAGE);
  sessionStorage.removeItem(VERIFIER_STORAGE);
  sessionStorage.removeItem(STATE_STORAGE);
  // code を URL と履歴に残さない
  history.replaceState(null, "", location.pathname);

  if (!code) {
    log(3, false, "code なしで戻ってきた (認可がキャンセルされた)");
    throw new Error("認可がキャンセルされた");
  }
  if (params.get("state") !== expectedState) {
    log(3, false, "state が一致しない。このタブで始めたフローの応答ではない");
    throw new Error("state が一致しない");
  }
  log(3, true, "code を受け取り、state が一致した。URL から code を消した");

  const res = await fetch(EXCHANGE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      code_verifier: verifier,
      code_challenge_method: "S256",
    }),
  });
  if (!res.ok) {
    log(4, false, `POST /api/v1/auth/keys → ${res.status}`);
    throw new Error(
      `キーの交換に失敗した (${res.status}): ${await res.text()}`,
    );
  }
  const { key } = await res.json();
  sessionStorage.setItem(KEY_STORAGE, key);
  log(
    4,
    true,
    `POST /api/v1/auth/keys → ${res.status}。キー ${maskKey(key)} を受け取り、sessionStorage に置いた`,
  );
  return true;
}

/** キーの SHA-256 (小文字 hex)。OpenRouter のアクティビティとキー設定へのリンクに使う */
export async function keyHash(key) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(key),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
