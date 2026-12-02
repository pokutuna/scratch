// Sign in with OpenRouter (OAuth PKCE)
// 20261202-openrouter-oauth の auth.js から、デモ用のログ表示を除いたもの。
// キーは sessionStorage に置き、上限額と有効期限を付けて被害を抑える。

const AUTH_URL = "https://openrouter.ai/auth";
const EXCHANGE_URL = "https://openrouter.ai/api/v1/auth/keys";

const KEY_STORAGE = "a2ui_openrouter_api_key";
const VERIFIER_STORAGE = "a2ui_openrouter_code_verifier";
const STATE_STORAGE = "a2ui_openrouter_oauth_state";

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

const callbackUrl = () => location.origin + location.pathname;

export const getApiKey = () => sessionStorage.getItem(KEY_STORAGE);

export const signOut = () => sessionStorage.removeItem(KEY_STORAGE);

export async function signIn() {
  const verifier = randomString();
  const state = randomString();
  sessionStorage.setItem(VERIFIER_STORAGE, verifier);
  sessionStorage.setItem(STATE_STORAGE, state);
  const params = new URLSearchParams({
    callback_url: callbackUrl(),
    code_challenge: await s256(verifier),
    code_challenge_method: "S256",
    state,
    limit: "1",
    expiration: "1-day",
    key_label: "A2UI multi renderer",
  });
  location.assign(`${AUTH_URL}?${params}`);
}

/**
 * OpenRouter から戻ってきたなら code をキーに交換する。
 * このタブでフローを始めていない (verifier がない) ときは何もしない。
 */
export async function handleCallback() {
  const verifier = sessionStorage.getItem(VERIFIER_STORAGE);
  if (!verifier) return;
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  const expectedState = sessionStorage.getItem(STATE_STORAGE);
  sessionStorage.removeItem(VERIFIER_STORAGE);
  sessionStorage.removeItem(STATE_STORAGE);
  history.replaceState(null, "", location.pathname);

  if (!code) throw new Error("認可がキャンセルされた");
  if (params.get("state") !== expectedState)
    throw new Error("state が一致しない");

  const res = await fetch(EXCHANGE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code,
      code_verifier: verifier,
      code_challenge_method: "S256",
    }),
  });
  if (!res.ok) throw new Error(`キーの交換に失敗した (${res.status})`);
  const { key } = await res.json();
  sessionStorage.setItem(KEY_STORAGE, key);
}
