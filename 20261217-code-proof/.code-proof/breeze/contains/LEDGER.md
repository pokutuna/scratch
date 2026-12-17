# search.ts: ledger

## Approximations

| source | encoding | class |
|---|---|---|
| `xs: number[]` | 長さ `len` のグローバル配列 `xs`。`len` を `n` (= `xs.length`) として渡す | exact (関数は配列を読むだけで書き換えない) |
| 要素と `target` の値 | 非有界の `Int`。`pre` で安全な整数に限定 | under: 整数でない値、`NaN`、`Infinity` は検査範囲外。整数の範囲では `===`、`<` は整数の比較と一致する |
| `xs.length` | `0 <= len <= 2^32-1` | exact (JavaScript の配列長の上限) |
| `Math.floor((lo + hi) / 2)` | Euclidean `/` | exact: ループ内では `0 <= lo < hi < 2^32` なので和は非負で、浮動小数点でも正確 |
| `xs[mid]` | `A "xs" (V "mid")`。範囲外は fault | over: TS は範囲外で `undefined` を返すが、エンコードでは失敗にする。このバグのある版では `0 <= lo <= mid < hi <= len-1` なので範囲外の読み取りは起きない (difftest でも FAULT は 0 件) |
| `if (...) return true; if (...) lo = ...; else hi = ...` | `IF (...) (RETURN 1) (IF (...) (...) (...))` | exact (return 後の文は実行されない) |
| 戻り値の `boolean` | `true` → 1、`false` → 0 | exact |
| エントリポイントがない | ハーネスの `main` が `r = contains(xs, target)` を実行する | exact |

## Spec

| conjunct | source |
|---|---|
| `pre`: `0 <= len <= 2^32-1` | 配列長 |
| `pre`: 要素と `target` が安全な整数 | 検査範囲の限定 (Approximations の under) |
| `pre`: `xs` は昇順 (`List.Pairwise (· ≤ ·)`、重複可) | docstring「昇順に並んだ配列」 |
| `post`: `r` は 0 か 1 | 戻り値が `boolean` |
| `post`: `r = 1` ⇔ `target ∈ xs` | docstring「含まれるなら true」。含まれないなら false と読んだ |
| checks: 3 つのテスト | `post` は期待値を受け入れ、反対の値を拒否する |

## Native comparison

`difftest/`: 670 agreed, 0 disagreed, 0 failed to run。値 {1,3,5,7} の長さ 0〜4 の昇順配列 (重複あり、70 通り) × target 0〜8 (630)、長さ 0〜20 のランダムな昇順配列 40。

## Frozen

encoding と spec を書いた後、反例の証明の前に hash を取った:

frozen: 711a4632329105d845d04c9038fe746ea391842b067b1dad2c1b8e9243f8537f
