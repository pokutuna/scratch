# pagination.ts: ledger

## Approximations

| source | encoding | class |
|---|---|---|
| `number` の引数 | 非有界の `Int`。`pre` で `0 <= total < 2^53`、`1 <= perPage < 2^53` に制限 | exact (この範囲の整数は `number` で正確に表せる) |
| `Math.floor(total / perPage)` (浮動小数点の割り算と切り捨て) | Euclidean 除算 `V "total" / V "perPage"` | exact。根拠: `0 <= a < 2^53`、`1 <= b` で `a/b` が整数でないとき、次の整数までの距離は `1/b` 以上。IEEE の割り算の誤差は `(a/b)·2^-53 < 1/b` なので、丸めても次の整数に届かず、`floor` は整数の商と一致する。`a/b` が整数なら割り算は誤差なく表せる。difftest で `2^53-1` 付近の値も確認した |
| `+ 1` | 非有界の `+` | exact (結果は `2^53` 以下で、`number` で正確) |
| エントリポイントがない | ハーネスの `main` が `r = pageCount(total, perPage)` を実行する | exact |

## Spec

| conjunct | source |
|---|---|
| `pre`: `0 <= total`, `1 <= perPage`, どちらも `2^53` 未満 | docstring 2 と `number` の表現範囲 |
| `post`: `0 <= r` | ページ数は負にならない |
| `post`: `total <= r * perPage` | docstring 1: `r` ページに全件が収まる |
| `post`: `(r - 1) * perPage < total` | docstring 1 の「必要な」: 1 ページ減らすと収まらない (最小)。`total = 0` なら `r = 0` になる (INPUT.md の解釈) |
| checks: 2 つのテスト | `post` は期待値を受け入れ、±1 を拒否する |

## Native comparison

`difftest/`: 529 agreed, 0 disagreed, 0 failed to run。`total` 0〜40 × `perPage` 1〜12 (492)、`2^53-1` 付近の端 (7)、乱数 30 (`total` は 10^15 まで)。

## Frozen

encoding と spec を書いた後、反例の証明の前に hash を取った:

frozen: fc735a9754763f1acfad3411ba51f25f0303dea4ef9645798fb472cd63313639
