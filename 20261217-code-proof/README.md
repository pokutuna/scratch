# code-proof を TypeScript の仕様バグで試す

[facebookresearch/code-proof](https://github.com/facebookresearch/code-proof) の breeze lane を、テストは通るが docstring の仕様を満たさない TypeScript の関数 3 つと、その修正版に使った記録。

デモと結果: https://pokutuna.github.io/scratch/20261217-code-proof/

## code-proof は何をするか

code-proof はプログラムではなく、Claude Code などのコーディングエージェントに読ませる手順書 (**Agent Skill**) と、その手順で使う Lean のライブラリと検査スクリプトの集まり。人は「この関数を docstring に照らして調べて」と頼むだけで、Lean のコードはエージェントが書く。人が判断するのは、エージェントが docstring から読み取った仕様が意図どおりかどうか。

**Lean** は定理証明支援系で、書かれた証明が正しいかを小さな検査器 (カーネル) が機械的に確かめる。code-proof は「この関数は、前提を満たすすべての入力について仕様どおりに振る舞う」という主張を定理として扱う。テストは選んだ入力でしか確かめられないが、定理は入力全体についての主張なので、反例 (定理が偽になる具体的な入力) が見つかればバグの証拠になり、証明できればテストで選ばなかった入力も含めて仕様を満たす。

code-proof には目的の違う 3 つの **lane** がある。ここでは数分で終わる breeze だけを使った。

| lane | 目的 | コードを Lean にする方法 | 対象言語 | 規模 |
|---|---|---|---|---|
| breeze | 数個の関数のバグを探す | エージェントが小さな手続き型言語に手で書き写す | 何でもよい | 数分 |
| flight | 複数の関数や状態をまたぐ性質を調べる | 言語ごとのフロントエンドで機械的に翻訳する | 同梱 15 言語 (TypeScript を含む) と拡張 | 数日〜数週間 |
| cert | C の未定義動作がないことを証明する | CompCert の C の意味論に抽出する | C (Linux x86_64) | 数日〜数週間 |

breeze の定理は、エージェントが書き写したコード (**エンコード**) についての定理になる。エンコードが元の TypeScript と同じに振る舞うことは Lean では証明されず、エージェントが根拠を書いた記録 (`LEDGER.md`) と、同じ入力で両方を動かして比べる差分テストで裏付ける。反例は、元のコードで実際に再現できて初めて「bug confirmed」と報告する。

## 結果

| ラン | 対象 | 結果 | 差分テスト | Verify.lean のコンパイル回数 |
|---|---|---|---|---|
| `overlaps` | `src/booking.ts` | bug confirmed: `overlaps(0, 100, 10, 20)` が false | 70 / 70 一致 | 2 |
| `overlaps-fixed` | `src/booking_fixed.ts` | no bug found in the encoding (証明) | 70 / 70 一致 | 3 |
| `page-count` | `src/pagination.ts` | bug confirmed: `pageCount(20, 10)` が 3 | 529 / 529 一致 | 1 |
| `page-count-fixed` | `src/pagination_fixed.ts` | no bug found in the encoding (証明) | 529 / 529 一致 | 6 |
| `contains` | `src/search.ts` | bug confirmed: `contains([1, 3, 5, 7], 7)` が false | 670 / 670 一致 | 1 |
| `contains-fixed` | `src/search_fixed.ts` | no bug found in the encoding, under assumptions (証明。値は安全な整数に限定) | 670 / 670 一致 | 4 |

6 つとも code-proof の監査スクリプト `breeze_check.py` が `PASS` を出している。この監査は Lean にファイルをコンパイルさせたうえで、証明を省略する `sorry`、検査をすり抜ける `native_decide`、勝手な公理がないこと、仕様の部分が freeze した時点から変わっていないことを確かめる。コンパイル回数は、反例か証明が Lean を通るまでに `Verify.lean` をコンパイルした回数。breeze は 1 つのランに 25 回の上限を設けていて、差分テスト用の Lean ファイルの実行もこれに数える (今回は各ラン 1〜2 回を追加で使った)。各ランの詳細は `.code-proof/breeze/<ラン>/REPORT.md`。

## breeze lane の 1 回のラン

breeze の 1 回の実行 (**ラン**) は、検査対象のリポジトリの `.code-proof/breeze/<名前>/` に次のファイルを作る。元のソースには手を加えず、コピーを置く。

```mermaid
flowchart TD
  A[ソースのコピーと INPUT.md] --> B[Verify.lean の Encoding: TS を LHL に書き写す]
  B --> L[LEDGER.md: 書き写し方とその根拠]
  B --> C[Verify.lean の Specification: docstring を pre と post にする]
  C --> D[差分テスト: エンコードと TS を同じ入力で比べる]
  D --> F[freeze: 仕様部分のハッシュを LEDGER.md に記録]
  F --> G{反例を探す}
  G -->|見つかった| H[theorem f_not_ok]
  G -->|見つからない| I[theorem f_ok: 証明]
  H --> R[replay.ts: 元の TS で反例を再現]
  H --> K[breeze_check.py で監査]
  I --> K
  R --> P[REPORT.md]
  K --> P
```

| ファイル | 中身 |
|---|---|
| `INPUT.md` | 検査した関数、元のパスと sha256、docstring を 1 文ずつ、既存テスト、仕様が決めていないこと |
| `Verify.lean` | エンコード、仕様、テストとの突き合わせ、反例か証明。Lean が検査する本体 |
| `LEDGER.md` | TS の各構文をどう書き写したかと、その正しさの根拠 (exact / over / under / divergent)。freeze のハッシュ |
| `REPORT.md` | 結果、反例と再現手順、検査した性質と範囲、検査していないこと |

人の判断が入る余地があるのは仕様の部分。breeze はエージェントが docstring から仕様を書くが、docstring が決めていないことは `INPUT.md` と `LEDGER.md` に解釈として残す。仕様を書いた時点でハッシュを取り (freeze)、証明がうまくいかないからといって仕様を緩めることを監査で防ぐ。

## 3 つの例

### 予約の重複判定 `overlaps`

2 つの予約 (半開区間 `[start, end)`) が時間帯を共有するかを判定する。実装は「A の開始が B の中にあるか、A の終了が B の中にあるか」を調べていて、B が A の内側に収まる場合 (`overlaps(0, 100, 10, 20)`) に false を返す。既存の 4 つのテストは「一部が重なる」「連続する」「離れている」の場合だけだった。

Lean の仕様は「ある整数 `t` が両方の区間に入るときに限り true」という定義そのもので、テストのように場合分けを思いつく必要がない。修正版 `aStart < bEnd && bStart < aEnd` は、「開始 < 終了の 2 区間について、ある 1 分を共有することと `aStart < bEnd` かつ `bStart < aEnd` は同じ」という補題 `shares_iff` (共有する 1 分として `max(aStart, bStart)` を取る) で証明した。

### ページ数 `pageCount`

`total` 件を 1 ページ `perPage` 件ずつ表示するのに必要なページ数を返す。実装は `Math.floor(total / perPage) + 1` で、割り切れるときに 1 ページ多くなる (`pageCount(20, 10)` が 3) 。既存テストの `pageCount(5, 10)` と `pageCount(15, 10)` はどちらも割り切れない入力だった。

仕様は「`r` ページに全件が収まり、`r - 1` ページでは収まらない」で、天井関数を使わずに最小のページ数を定義している。当初、手元のテストに `pageCount(0, 10) == 1` (0 件でも 1 ページ) があり、docstring の「必要なページ数」(0 件なら 0) と食い違った。breeze の手順はテストと docstring が食い違ったら簡単な方を選ばず、どちらかに決めて記録するよう求めるので、docstring に従って 0 と解釈し、そのテストを外して `INPUT.md` に記録した。反例 `pageCount(20, 10)` はどちらの解釈でも反例。

TS の `Math.floor(total / perPage)` は浮動小数点の割り算だが、エンコードは整数の割り算。`0 ≤ total < 2^53` では割り算の丸め誤差が隣の整数をまたがないので両者は一致する。この根拠は `LEDGER.md` に書き、差分テストで `2^53 - 1` 付近も確かめた。修正版 `Math.ceil(total / perPage)` は、`total = perPage × q + m` (`0 ≤ m < perPage`) から、割り切れる場合と割り切れない場合に分けて証明した。

### 二分探索 `contains`

昇順の配列に値が含まれるかを調べる。ループの条件が `lo < hi` で、探索範囲が 1 要素に絞られた時点でその要素を見ずにループを抜けるので、末尾の要素や 1 要素の配列の要素が見つからない (`contains([1, 3, 5, 7], 7)` が false) 。

修正版 (`lo <= hi`) の証明には、ループの各回の前後で成り立ち続ける性質 (**ループ不変条件**) として「`target` が位置 `k` にあるなら `lo ≤ k ≤ hi`」を使った。`xs[mid] < target` のとき、配列が昇順なので `mid` 以下の値はすべて `target` より小さく、`lo = mid + 1` にしても不変条件は保たれる。ループを抜けた時点では `lo > hi` なので、`target` が入りうる位置が残っておらず false が正しい。バグのある版では `lo = hi` でループを抜けるので、この最後の一歩が成り立たない。エンコードでは配列の範囲外の読み取りを失敗として扱うので、証明は `xs[mid]` が常に範囲内であることも保証する (TS では範囲外は `undefined` を返す) 。

## Verify.lean の読み方

Lean を読めなくても、Specification の節と最後の `theorem` の行が読めれば足りる。`theorem f_not_ok : ¬ Holds spec prog` は「このプログラムがすべての入力で仕様を満たす、は偽」、`theorem f_ok : Holds spec prog` は「すべての入力で仕様を満たす」。`by` 以降は証明の手順 (tactic) で、Lean が正しさを検査するので人が追う必要はない。

| 記法 | 意味 |
|---|---|
| `"x" ::= e` | ローカル変数 `x` に式 `e` を代入する |
| `V "x"` / `G "x"` / `A "xs" i` | ローカル変数、グローバル変数、配列 `xs` の `i` 番目の読み取り |
| `IF b c1 c2` / `WHILE b c` / `RETURN e` | if 文、while 文、return 文。`;;` は文の区切り |
| `<?` `==?` `&&?` | LHL の比較と論理演算 (Lean 自体の `<` と区別するために `?` が付く) |
| `σ.gv "x"` / `e.state.gv "r"` | 実行開始時の入力 `x` / 実行終了時の出力 `r` |
| `pre` / `post` | 仕様の前提 (どの入力を考えるか) と、実行後に成り立つべき条件 |
| `∀` `∃` `∧` `∨` `¬` `↔` `∈` | すべての、ある〜が存在する、かつ、または、でない、同値、要素である |
| `example : ... := by decide` | 名前のない小さな確認。具体的な値で計算して確かめる |

LHL (Leanified Hoare Logic) は、Lean で定義された小さな手続き型言語と、その上の証明の道具。breeze は TS をこの言語に書き写す。boolean はないので、条件が成り立てば 1、成り立たなければ 0 を変数に入れる。

## 実際のプロジェクトに導入するなら

code-proof はエージェントの skill なので、導入はビルドに組み込む作業ではなく、エージェントが使える状態を作り、出力をどこに置き、誰が何を判断するかを決める作業になる。以下は TypeScript のアプリケーションに breeze から入れる場合の、今回の試行と code-proof の文書から考えた案で、運用した結果ではない。

### ファイルレイアウト

```
my-app/
  src/
    booking/overlaps.ts           # 検査対象。code-proof は書き換えない
  .code-proof/
    breeze/                       # breeze のラン (既定では .git/info/exclude で無視)
      overlaps/
        overlaps.ts               # 検査時点のソースのコピー
        INPUT.md                  # 関数、docstring、テスト、仕様の解釈
        Verify.lean               # エンコード、仕様、反例または証明
        LEDGER.md                 # 書き写しの根拠と freeze のハッシュ
        REPORT.md                 # 結果と範囲
        replay.ts                 # 反例の再現 (反例があるとき)
        difftest/                 # エンコードと TS の差分テスト
    drafts/                       # flight に進むときの性質の下書き (コミットしない)
    flight/                       # flight lane のプロジェクト (コミットする)
      lakefile.toml
      check.sh                    # 翻訳の再生成、ビルド、監査をまとめたゲート
      NOTES.md LOG.md DECISIONS.md TRUST.md
      obligations.toml
      Translated/ Props/ ProofsLib/
      pinned/Pinned/Challenge.lean  # 人が承認して固定した定理の文
  .claude/skills/code-proof/      # または ~/.claude/skills/ (npx skills add などで入れる)
```

breeze の出力は既定でコミットしない。BREEZE.md は最初のランで `.code-proof/breeze/` を `.git/info/exclude` に足すよう指示していて、調べるたびに作る使い捨ての作業場所という位置づけになっている (このエントリでは記録として残すためにコミットした) 。flight は `.code-proof/flight/` をプロジェクトとして作り、翻訳結果をロックファイルのようにコミットし、ソースが変わるたびに再生成して検査し直す。

### 役割

| 誰が | 何をする | 何をしない |
|---|---|---|
| 開発者 | 調べる関数と lane を選んで依頼する。docstring に仕様を書く。REPORT.md の仕様の解釈が意図どおりか確かめ、バグを直すかを決める | Lean の証明を読む必要はない |
| エージェント (code-proof) | エンコード、仕様、反例または証明、差分テスト、再現、報告を作る | 検査対象のソースを書き換えない。仕様を緩めて証明を通さない。コードの持ち主への連絡や PR の作成を勝手にしない |
| 仕様の持ち主 (flight 以降) | エージェントが下書きした性質を承認し、`pinned/` に固定する。抽象モデルや方針を判断する | 承認前の性質は証明の対象にならない |
| CI | flight では `check.sh` (翻訳の再生成、ビルド、`sorry` と公理の監査) を回す。breeze の記録を残すなら `breeze_check.py` で再監査する | エンコードと元のコードの対応は CI では保証されない |

### 進め方の案

1. エージェントの環境に code-proof と Lean (elan) を入れ、`scripts/preflight.sh --lane breeze` が通ることを確かめる。Lean のツールチェーンは圧縮時で約 600 MB、展開すると約 3 GB ある
2. お金、権限、予約、在庫のように、境界条件の間違いが直接損害になる関数を選び、docstring に仕様を書く。仕様が書けない関数は breeze で調べられない
3. PR のレビュー前などに breeze を依頼し、REPORT.md を PR に貼る。bug confirmed なら直して、修正版でもう一度ランを回す
4. 複数の関数や状態をまたぐ性質 (残高が負にならない、予約の重複が起きない) を守りたくなったら、`promote` で flight に進む。breeze の仕様は下書きとして引き継がれ、人の承認を経て固定される

breeze を CI のゲートにするのは向かない。エンコードはエージェントが手で書くので、ソースが変わってもエンコードは自動では追従しない。CI で `breeze_check.py` を回して確かめられるのは「Lean のファイルが正しい」ことまでで、「今のソースについて正しい」ことではない。ソースの変更に追従させたいなら、機械的に翻訳する flight を使う。

## 試して分かったこと

- 3 つのバグはどれも、docstring を Lean の仕様にした時点でほぼ決着した。反例を探すときは、エンコードを Lean の中で境界の入力 (内側に入る区間、割り切れる件数、末尾の要素) で実行して仕様と比べるだけで、反例のランは `Verify.lean` のコンパイル 1〜2 回で終わった。修正版の証明は 3〜6 回かかり、ループ不変条件と非線形の算術 (`q × perPage`) の扱いに手間がかかった
- テストとの違いは、仕様を「答えの計算方法」ではなく「答えが満たす条件」で書く点にある。`overlaps` は「ある 1 分が両方に入る」、`pageCount` は「収まり、1 ページ減らすと収まらない」で、実装と同じ式の書き直しではない。仕様を書く段階で、0 件のページ数のような曖昧さも表に出る
- 定理が保証する範囲は、エンコードと仕様の正しさに依存する。TS の `number` は浮動小数点なので、整数で書き写すには「安全な整数の範囲なら一致する」という根拠が要る。配列の範囲外の読み取りは TS ではエラーにならず `undefined` を返すが、エンコードでは失敗として扱った。こうした差は `LEDGER.md` に書き、差分テスト (合計 2,538 件、すべて一致) で裏付けたが、証明ではない
- code-proof の反例再現ヘルパー `breeze_replay.py` は Python、C、Rust にしか対応しないので、TS の再現は `node replay.ts` で直接実行した
- Lean のツールチェーンは、既定の配布元 (`release.lean-lang.org`) に届かない環境だったので、GitHub Releases から取得して elan に登録した (`make lean`)

## 構成

```
20261217-code-proof/
├── src/                    # 検査対象の TypeScript (バグのある版、修正版、既存テスト)
├── .code-proof/breeze/     # breeze のラン (上の「breeze lane の 1 回のラン」)
├── scripts/
│   ├── difftest.py         # エンコード (Lean) と TS を同じ入力で実行して比べる
│   ├── build-site.mjs      # page/ から site/index.html を作る
│   └── bundle.py           # docgen (pokutuna/claude-plugins) の HTML bundler のコピー
├── page/                   # デモページのソース (index.html, app.js, design-system/)
├── site/index.html         # ビルド結果
└── vendor/                 # make download / make lean で取得する code-proof と Lean (コミットしない)
```

`site/` のページは、3 つの関数の反例の分布図、二分探索のトレース、TS と Lean のエンコードの行対応、`Verify.lean` のビューアを置いたデモ。答えはページに埋め込んだ実物の関数 (`src/*.ts` から型を外したもの) を呼んで出している。

## 実行

Node 22.18 以上 (`.ts` を直接実行する) 、Python 3.11 以上、zstd が要る。

```sh
make download   # code-proof を vendor/code-proof に取得
make lean       # Lean 4.35.0 を GitHub Releases から取得し elan に登録 (展開後 約 3 GB)
make preflight  # code-proof の preflight と breeze の Lean ライブラリのビルド
make test       # 既存テスト (バグのある版も通る)
make check      # 各ランの Verify.lean を breeze_check.py で監査
make difftest   # エンコードと TS の差分テスト
make replay     # 反例を元の TS で再現 (exit 42 が再現)
make site       # site/index.html を作る
```

`make lean` は elan の既定の配布元を使わず、同じバイナリを GitHub Releases から取得する。elan が普通に使える環境なら `elan toolchain install leanprover/lean4:v4.35.0` でよい。
