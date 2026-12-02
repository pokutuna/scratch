# A2UI: 1 本のストリームを 2 つのレンダラーで描く

[A2UI](https://github.com/a2ui-project/a2ui) (v1.0) は、エージェントが UI を「どのコンポーネントをどう並べ、どのデータに結びつけるか」という JSON のメッセージで送り、クライアントが手元のコンポーネントで描くためのプロトコル。エージェントはコードを送らないので、同じメッセージを Web でもモバイルでも描ける。

これを実感するために、1 本のメッセージの流れを 2 つのレンダラーに同時に流すページを作った。

ページ: https://pokutuna.github.io/scratch/20261202-a2ui-multi-renderer/

| ペイン | 中身 |
| --- | --- |
| ストリーム | 届いたメッセージ (↓ agent → renderer) と、ボタンで送られる action (↑ renderer → agent) の一覧。各行を開くと JSON が見える。下にデータモデルの現在値 |
| @a2ui/lit | 公式の Lit レンダラー (`<a2ui-surface>`) |
| 自作レンダラー | `@a2ui/web_core` と素の DOM で書いたターミナル風のレンダラー ([src/terminal-renderer.js](./src/terminal-renderer.js)) |

2 つのレンダラーは同じ SurfaceModel を描くので、片方でスライダーを動かしたりチップを選んだりすると、もう片方とデータモデルも同時に変わる。

メッセージの出どころは 2 つある。

- **リプレイ (キー不要)**: 手書きのメッセージ列 ([src/scenarios.js](./src/scenarios.js)) を流す。速さを「1 つずつ」にすると、メッセージ 1 つごとに UI が組み上がる様子を追える
  - 旅行プラン: フォームを数回に分けて送り、最後にデータモデルを埋める。送信ボタンを押すと action が送られ、返事として行程 (Tabs と List テンプレート) の surface が増える
  - サーバー監視: 構造は最初に 1 回送るだけで、あとは毎秒 `updateDataModel` だけを流し続ける
- **LLM で生成**: [Sign in with OpenRouter](../20261202-openrouter-oauth/) でサインインし、LLM に A2UI のメッセージを JSON Lines で書かせる。1 行そろうたびに描くので、生成の途中から UI が組み上がる。費用はサインインした人の OpenRouter のクレジットから払われる
  - 最初の入力は「今週の献立を一緒に決めたい」のような、やりたいこと。どんな UI にするかは LLM が決める
  - 生成された UI のボタンを押すと、action と全 surface のデータモデルを次のターンの入力として送り、LLM がその続きの UI を返す
  - 入力欄からは追加の指示 (「2 日目をもっとゆっくりに」「カードで見せて」) を、今のデータモデルと一緒に送れる。LLM は既存の surface を `updateComponents` で書き換える。最初からやり直すときは「新しく始める」を押す

## A2UI v1.0 のメッセージ

agent → renderer は 4 種類で、どれも `"version": "1.0"` を持つ。

| メッセージ | 役割 |
| --- | --- |
| `createSurface` | 描画領域 (surface) を作る。`surfaceId` と、使うコンポーネントの一覧 (catalog) の ID を指定する |
| `updateComponents` | コンポーネントを追加または置き換える |
| `updateDataModel` | surface のデータモデルの `path` に値を書く |
| `deleteSurface` | surface を消す |

renderer → agent は、ボタンが押されたときの `action` (名前、押されたコンポーネント、`context`) と `error` の 2 種類。

試して分かった性質:

- **コンポーネントは木ではなく平らな一覧で送る。** 子は ID で参照し、`id: "root"` が根になる。まだ届いていない ID はプレースホルダーとして描かれるので、親から先に少しずつ送れば UI が上から組み上がる。自作レンダラーでは `░░ id ░░` が点滅する
- **UI とデータが分かれている。** 値は `{"@path": "/trip/budget"}` でデータモデルに結びつける。入力系のコンポーネントは同じパスに書き戻す (双方向バインディング)。サーバー監視のように、構造を送り直さずにデータだけを更新し続けられる
- **List はテンプレートで繰り返す。** `children: {"path": "/days/0", "componentId": "stop"}` と書くと、配列の要素ごとに `stop` を描く。テンプレートの中の `{"@path": "place"}` のような相対パスは、その要素を基準に解決される
- **関数と検証も宣言で書ける。** `{"@call": "formatString", "args": {"value": "予算は ${/trip/budget},000 円"}}` で文字列を組み立て、`@checks` で `required` などの条件を付けると、条件を満たすまでボタンが押せなくなる
- **action の `context` は押した時点の値で送られる。** `context` に `@path` を書いておくと、レンダラーがその時点のデータモデルの値に置き換えて送る

## 構成

```
メッセージ ─▶ MessageProcessor ─▶ SurfaceModel ─┬─▶ <a2ui-surface>      (@a2ui/lit)
             (@a2ui/web_core)    (コンポーネント  └─▶ mountSurface()     (src/terminal-renderer.js)
                                  + データモデル)
```

A2UI の Web 向けレンダラーは、フレームワークに依存しない core (`@a2ui/web_core`)、フレームワークごとのアダプター (`@a2ui/lit`、Angular、React など)、コンポーネントの定義 (catalog) の 3 層でできている。

- core の `MessageProcessor` がメッセージを catalog の JSON Schema で検証し、SurfaceModel (コンポーネントの一覧とデータモデル) を更新する
- アダプターは SurfaceModel を読んで描くだけ

`MessageProcessor` を 1 つだけ作り、`onSurfaceCreated` で受け取った同じ SurfaceModel を両方のレンダラーに渡している ([src/stage.js](./src/stage.js))。

## 自作レンダラーの書き方

core が面倒なところをほぼ引き受けてくれるので、アダプターは 560 行ほどで basic catalog の 18 コンポーネントを一通り描けた。

- `new NodeResolver(surface, surface.defaultCatalog)` の `rootNode` (signal) から、平らな一覧を組み立てた ComponentNode の木が得られる。参照先が未着なら `isPlaceholder` が立った node になる
- 各 node の `props` も signal で、中身は解決済みになっている
  - 子の参照は ComponentNode
  - `@path` や `@call` は `.value` を持つ ResolvedBinding。入力系の値は `.set()` で書き戻せる WritableBinding で、`isWritable()` で見分ける
  - `action` は呼ぶだけで action メッセージが送られる関数
  - `@checks` の結果は `isValid` と `validationResults` (`[{valid, message}]`)
- node ごとに `effect(() => update(getValue(node.props)))` で props を購読し、変わった node の DOM だけを書き換える。子は `node.id` で DOM を使い回す。node が消えたら `onDestroyed` で購読をやめる

レンダラーの見た目と、A2UI が決めていることの境界も見えた。A2UI が送るのは `Slider`、`ChoicePicker` (`displayStyle: "chips"`)、`Text` (Markdown の見出しや強調) のような意味だけで、ASCII のバーで描くか、Material のスライダーで描くかはレンダラーが決める。

## 気づいたこと

- **npm のバージョン。** 0.16 系に固定した (`@a2ui/web_core` 0.16.1、`@a2ui/lit` 0.16.0、`@a2ui/markdown-it` 0.2.4)。v1.0 の仕様は `@a2ui/web_core/catalogs/basic/v1` から使う。パッケージの中には v0.8 と v0.9 の実装も残っている
- **Markdown は差し込み式。** `Text` の Markdown は、`setMarkdownRenderer` (`@a2ui/web_core/universal`) に `@a2ui/markdown-it` の `renderMarkdown` を渡すと描かれる。Lit は `variant: "caption"` の Text では Markdown を描かず `**` がそのまま出るので、シナリオでは caption に Markdown を使わないようにした
- **アイコンのフォントはページ側で読み込む。** Lit の `Icon` は `<i class="material-icons">location_on</i>` を出すだけなので、フォントがないと名前の文字列がそのまま見える。`@fontsource/material-icons` を import して同梱した
- **`validationErrors` は使わない。** ComponentNode の props には `validationErrors` もあるが、0.16.1 では 1 文字ずつに分かれた文字列が入っていた。`validationResults` を使う
- **catalog が LLM 向けの説明書を兼ねている。** `basicCatalog.toJson()` (約 27 KB) には各コンポーネントの JSON Schema、使い方の説明、例が入っていて、そのままシステムプロンプトに入れた ([src/agent.js](./src/agent.js))
- **LLM には JSON Lines で書かせる。** 1 行 1 メッセージにすると、ストリームを改行で区切って `JSON.parse` するだけで、生成の途中から描ける。読めない行は「ストリーム」ペインに赤で出す
- **カタログは毎ターン送り直すので prompt caching を使う。** [OpenRouter の prompt caching](https://openrouter.ai/docs/guides/best-practices/prompt-caching) に合わせて、次のようにした
  - system メッセージと最後のメッセージの content に `cache_control: {"type": "ephemeral"}` を付ける。Anthropic のモデルは、この区切りがないとキャッシュしない。区切りがあれば、system は会話をまたいでキャッシュに当たり、伸びていく会話履歴も次のターンで当たる。キャッシュの読み込みは入力の 0.1 倍、書き込みは 1.25 倍の単価で、寿命は 5 分。Claude 5 系は 512 トークン以上からキャッシュされる
  - DeepSeek や Gemini は区切りがなくても自動でキャッシュする
  - 会話ごとに `session_id` を付ける。OpenRouter は同じ `session_id` のリクエストを同じ provider に送るので、キャッシュが温まったまま使われる
  - 応答の `usage.prompt_tokens_details` の `cached_tokens` (読み) と `cache_write_tokens` (書き) を、ターンごとにステータスに出す

## 動作確認

localhost で確かめた (2026-12-02)。

- リプレイの 2 つのシナリオは、どちらのレンダラーでもエラーなく描けた。片方での入力がもう片方とデータモデルに反映される
- 旅行プラン: 興味を全部外すと、両方のレンダラーで送信ボタンが押せなくなり、メッセージが出る。送信すると `plan_trip` の action が送られ、行程の surface が増える
- サーバー監視: 再起動ボタンの action の `context` に、List の要素ごとのサーバー名が入る
- LLM で生成するモードは、実際の OpenRouter には送っていない。`fetch` を差し替えた偽の SSE で、会話を続けたときのリクエスト (`session_id` が同じこと、`cache_control` の位置、データモデルが入っていること) と画面の動きだけを確かめた

## ローカルで動かす

```sh
npm install
npm run dev    # http://localhost:5173/
npm run build  # site/ に出力する
```

OpenRouter の `callback_url` には localhost のどのポートでも使える。
