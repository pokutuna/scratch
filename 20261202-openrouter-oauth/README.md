# Sign in with OpenRouter を試す

[Sign in with OpenRouter](https://openrouter.ai/docs/guides/overview/auth/oauth) (OAuth PKCE) で、ユーザー自身の OpenRouter のクレジットで API 費用を払ってもらう AI アプリを、GitHub Pages の静的ファイルだけで作れるかを試した。結論は「作れる」。サーバーも client secret もいらない。

ページ: https://pokutuna.github.io/scratch/20261202-openrouter-oauth/

アプリはチャットと画像生成だけの素朴なもの。モデルを選べて、単価、リクエストごとの費用、キーの使用額と残りが見える。

デモなので、ページ上部に OAuth の 5 ステップと今どこにいるかを出している。各ステップで実際に起きたこと (`code_challenge`、`state` の照合、キー交換の結果) は sessionStorage に記録して表示する。認可画面への遷移でページを一度離れるので、記録はメモリではなく sessionStorage に置く。`code_verifier`、`code`、キー本体は記録しない。

## 静的サイトだけで成り立つ理由

- **クライアント登録がない。** client ID も secret もなく、PKCE の `code_verifier` を持っていることだけが「フローを始めたのはこのアプリ」という証明になる。秘密を持てない静的サイトでもフローを完結できる
- **全エンドポイントが CORS を許可している。** キー交換 (`/api/v1/auth/keys`)、チャット、画像生成、モデル一覧、キー情報 (`/api/v1/key`) の preflight はどれも `Access-Control-Allow-Origin: *` を返す。許可ヘッダーに `HTTP-Referer` と `X-OpenRouter-Title` も入っているので、App Attribution のヘッダーもブラウザから送れる
- **キーに上限額と有効期限を付けられる。** 認可 URL の `limit` と `expiration` が、認可画面で作られるキーの初期値になる (ユーザーは変更できる)

## フロー

1. `code_verifier` (32 バイトの乱数) と `state` を作って sessionStorage に置き、`https://openrouter.ai/auth?callback_url=...&code_challenge=...&code_challenge_method=S256&state=...&limit=1&expiration=1-day&key_label=...` へ遷移する
2. ユーザーが OpenRouter で認可すると、`callback_url` に `?code=...&state=...` が付いて戻ってくる。`callback_url` はこのページ自身の URL (`location.origin + location.pathname`)
3. sessionStorage に verifier があるときだけ `code` を処理する。`state` を照合し、`history.replaceState` で URL から `code` を消してから、`POST /api/v1/auth/keys` に `code` と `code_verifier` を送ってキー (`sk-or-v1-...`) を受け取る
4. 以降は `Authorization: Bearer <key>` で API を直接呼ぶ

実装は [site/auth.js](./site/auth.js) にまとめた。依存はなく、Web Crypto API だけで書ける。

## キーの置き場所

公式の 2 つの資料で言っていることが違う。

- [OAuth PKCE ガイド](https://openrouter.ai/docs/guides/overview/auth/oauth): キーはサーバー側で暗号化して保存し、localStorage、sessionStorage、IndexedDB、JavaScript から読める Cookie には置かない
- [公式 skill](https://openrouter.ai/skills/openrouter-oauth) とその[デモ](https://openrouterteam.github.io/sign-in-with-openrouter/): localStorage に置き、`storage` イベントでタブ間を同期する

サーバーのない静的サイトでは、ガイドどおりにはできない。メモリだけに持つとリロードのたびにキーが作られてしまうので、ここでは sessionStorage に置き (タブを閉じると消える)、代わりにキー自体の上限額 (既定 $1) と有効期限 (既定 1 日) で被害を抑える方針にした。同じオリジンで動くスクリプトはキーを読める。GitHub Pages ではオリジンが `pokutuna.github.io` で、パスは区切りにならないので、このリポジトリの他のエントリや同じアカウントの他のリポジトリのページも同じオリジンになる。それらを信頼できることが前提になる。

sessionStorage はタブごとなので、ページを別のタブで開くとサインインし直しになり、キーがもう 1 本作られる。

サインアウトはタブからキーを消すだけで、キーは有効期限まで使える。キーの削除には管理用キーが要り、発行されたキー自身では消せない。そこで、キーの SHA-256 から作れるリンク (`https://openrouter.ai/keys/<hash>`、アクティビティは `https://openrouter.ai/logs?api_key_hash=<hash>`) をページに置き、ユーザーが OpenRouter 上で削除できるようにした。

## 費用の見せ方

| 表示 | 取得元 |
| --- | --- |
| チャットモデルの単価 | `GET /api/v1/models` の `pricing.prompt` / `pricing.completion` (1 トークンあたりの USD 文字列) |
| 画像モデルの単価 | `GET /api/v1/images/models/{id}/endpoints` の `pricing[]`。モデル一覧 (`/api/v1/images/models`) には価格がなく、プロバイダーごとに持つ。1 枚あたり、トークンあたり、解像度ごとなど形がまちまち |
| リクエストごとの費用 | チャットはストリームの最後のチャンクの `usage.cost`、画像は応答の `usage.cost`。どちらも何も指定しなくても付く (`usage: { include: true }` は廃止済み) |
| キーの使用額、上限、残り、有効期限 | `GET /api/v1/key` の `usage`、`limit`、`limit_remaining`、`expires_at` |

`/api/v1/key` の `usage` は OpenRouter 側の集計で、リクエスト直後には反映されていないことがある。

## 使った API

- チャット: `POST /api/v1/chat/completions` を `stream: true` で呼び、SSE を自前で読む。`: OPENROUTER PROCESSING` のようなコメント行が混じる。途中のエラーは HTTP 200 のまま `error` フィールド付きのチャンクで届く
- 画像生成: `POST /api/v1/images`。`response_format` を省くと `b64_json` で返る (`url` を指定すると 24 時間有効の署名付き URL)。チャット API に `modalities: ["image"]` を付ける方法もあるが、画像専用のモデルは `/api/v1/images` でしか呼べない
  - `supported_parameters.input_references.min` が 1 以上のモデル (`krea/k3-edit`、`recraft/recraft-v4-styles*`) は元画像が必須の編集用で、プロンプトだけでは 400 になる。このアプリは画像を渡せないので一覧から除いた
- モデル一覧: `/api/v1/models` は認証なしで呼べる。`:batch` 付きの ID はバッチ API 専用なので除いた

## App Attribution

リクエストに `HTTP-Referer` (ページの URL) と `X-OpenRouter-Title` を付けている。`HTTP-Referer` がないとアプリのページが作られず、localhost の URL ではタイトルもないと記録されない。表示されるかどうかは OpenRouter の [App Attribution](https://openrouter.ai/docs/app-attribution) の扱いによる。

## 動作確認

localhost で一通り動かした (2026-12-02)。

- 認可画面で上限 $1、期限 1 日のキーが作られ、`/api/v1/key` の `limit`、`limit_remaining`、`expires_at` にそのまま出た
- チャット: `anthropic/claude-haiku-5.5` で入力 26 / 出力 103 トークン、$0.000054。最後のチャンクに使われたプロバイダー (Claude Platform on AWS) も入っていた
- 画像生成: `qwen/qwen-image-2.1-turbo` で 1 枚 20 秒、$0.02
- 直後の `/api/v1/key` の `usage` は $0 のままで、集計の反映は即時ではない
- キーのハッシュから作ったアクティビティへのリンクは、サインイン中の OpenRouter で開けた

## ローカルで動かす

```sh
make serve  # http://localhost:8000/
```

localhost の `callback_url` はどのポートでも使える。ただし localhost のアプリは `localhost:8000` のような固定の名前になり、ランキングには載らない。
