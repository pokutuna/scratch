# pagination_fixed.ts: ledger

## Approximations

| source | encoding | class |
|---|---|---|
| `number` の引数 | 非有界の `Int`。`pre` で `0 <= total < 2^53`、`1 <= perPage < 2^53` に制限 | exact |
| `Math.ceil(total / perPage)` (浮動小数点の割り算と切り上げ) | 整数の商 `q`。割り切れなければ `q + 1` | exact。根拠は `page-count` の LEDGER と同じ: この範囲では割り算の丸め誤差が隣の整数をまたがないので、`Math.ceil` は正確な商の切り上げと一致する |
| エントリポイントがない | ハーネスの `main` が `r = pageCount(total, perPage)` を実行する | exact |

## Spec

`page-count` ランと同じ `pre` / `post` (Specification 節は無変更でコピー)。checks に `pageCount(20, 10) = 2` と `pageCount(0, 10) = 0` を足した。

## Native comparison

`difftest/`: `page-count` ランと同じ 529 入力 529 agreed, 0 disagreed, 0 failed to run。

## Frozen

encoding と spec を書いた後、証明の前に hash を取った。証明を書く間、この範囲は変えていない:

frozen: b644dff82761e61659448cdb6b85aeea675217a42b8c1e1fa024ba228e987b54
