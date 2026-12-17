# search_fixed.ts: ledger

## Approximations

`contains` ランの LEDGER と同じ。違うのは次の 2 行:

| source | encoding | class |
|---|---|---|
| `while (lo <= hi)` | `WHILE (V "lo" <=? V "hi")` | exact |
| `xs[mid]` | 範囲外は fault | over: TS では `undefined` が返るが、エンコードでは失敗にする。証明は fault が起きないことも示すので、この版では範囲外の読み取りが起きない (`0 <= lo <= mid <= hi < len`) |

値を安全な整数に限定した点は引き続き under。

## Spec

`contains` ランと同じ `pre` / `post` (Specification 節は無変更でコピー)。checks に `contains([1, 3, 5, 7], 7) = true` と `contains([5], 5) = true` を足した。

## Native comparison

`difftest/`: `contains` ランと同じ 670 入力で 670 agreed, 0 disagreed, 0 failed to run。

## Frozen

encoding と spec を書いた後、証明の前に hash を取った。証明を書く間、この範囲は変えていない:

frozen: 0431d6961dab0e85fa744e855d9c1253d58fc68b7ba6e86d53bcfb807cd28149
