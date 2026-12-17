# code-proof を TypeScript の仕様バグで試す

[facebookresearch/code-proof](https://github.com/facebookresearch/code-proof) の breeze lane を、テストは通るが docstring の仕様を満たさない TypeScript の関数 3 つと、その修正版に使った記録。

公開ページ: https://pokutuna.github.io/scratch/20261217-code-proof/

code-proof はコーディングエージェント向けの Agent Skill で、エージェントがコードを Lean に書き写し、仕様の反例を見つけるか、すべての入力で仕様を満たすことを証明する。breeze lane はそのうち数分で終わる軽量な進め方で、ここでは Claude Code が SKILL.md と BREEZE.md の手順に従ってランを行った。

## 結果

| ラン | 対象 | 結果 |
|---|---|---|
| `overlaps` | `src/booking.ts` | bug confirmed: `overlaps(0, 100, 10, 20)` (B が A の内側) が false |
| `overlaps-fixed` | `src/booking_fixed.ts` | no bug found in the encoding (証明) |
| `page-count` | `src/pagination.ts` | bug confirmed: `pageCount(20, 10)` (割り切れる件数) が 3 |
| `page-count-fixed` | `src/pagination_fixed.ts` | no bug found in the encoding (証明) |
| `contains` | `src/search.ts` | bug confirmed: `contains([1, 3, 5, 7], 7)` (末尾の要素) が false |
| `contains-fixed` | `src/search_fixed.ts` | no bug found in the encoding, under assumptions (証明。値は安全な整数に限定) |

6 つとも code-proof の監査 `breeze_check.py` が `PASS`。エンコードと元の TS の差分テストは合計 2,538 入力ですべて一致した。各ランの詳細は `.code-proof/breeze/<ラン>/REPORT.md`。

## 構成

```
20261217-code-proof/
├── src/                    # 検査対象の TypeScript (バグのある版、修正版、既存テスト)
├── .code-proof/breeze/     # breeze のラン。code-proof が既定で作る場所
│   └── <ラン>/
│       ├── *.ts            # 検査時点のソースのコピー
│       ├── INPUT.md        # 関数、docstring、テスト、仕様の解釈
│       ├── Verify.lean     # エンコード、仕様、反例または証明
│       ├── LEDGER.md       # 書き写しの根拠と freeze のハッシュ
│       ├── REPORT.md       # 結果と範囲
│       ├── replay.ts       # 反例を元の TS で再現する (反例のあるランだけ)
│       └── difftest/       # 差分テストの入力とドライバ
├── scripts/
│   ├── difftest.py         # エンコード (Lean) と TS を同じ入力で実行して比べる
│   ├── build-site.mjs      # page/ から site/index.html を作る
│   └── bundle.py           # docgen (pokutuna/claude-plugins) の HTML bundler のコピー
├── page/                   # 公開ページのソース (index.html, app.js, design-system/)
├── site/index.html         # ビルド結果
└── vendor/                 # make download / make lean で取得する code-proof と Lean (コミットしない)
```

`.code-proof/breeze/` は、code-proof の既定では `.git/info/exclude` で無視する使い捨ての作業場所。ここでは試した記録として残すためにコミットしている。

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

`make lean` は elan の既定の配布元 (`release.lean-lang.org`) を使わず、同じバイナリを GitHub Releases から取得する。手元で elan が普通に使えるなら `elan toolchain install leanprover/lean4:v4.35.0` でよい。

## 試して分かったこと

- 3 つのバグはどれも、docstring を Lean の仕様 (`pre` / `post`) にした時点でほぼ決着した。反例のランは `Verify.lean` のコンパイル 1〜2 回で終わり、修正版の証明は 3〜6 回かかった
- 仕様を書く段階で、テストと docstring の食い違い (0 件のときのページ数) が表に出た
- breeze の定理はエージェントが書いたエンコードについての定理で、元の TS との対応は `LEDGER.md` の根拠と差分テストで裏付ける。TS の `number` を整数として扱う範囲 (2^53 未満) や、配列の範囲外読み取りの扱いがその例
- code-proof の再現ヘルパー `breeze_replay.py` は Python、C、Rust にしか対応しないので、TS の再現は `node replay.ts` で直接実行した
