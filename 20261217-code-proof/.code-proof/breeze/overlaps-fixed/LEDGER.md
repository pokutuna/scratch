# booking_fixed.ts: ledger

## Approximations

| source | encoding | class |
|---|---|---|
| `number` の引数 (分単位の整数) | 非有界の `Int`。`pre` で安全な整数の範囲に制限 | exact (この範囲では整数の比較と一致) |
| `return aStart < bEnd && bStart < aEnd` | `IF (... <? ... &&? ... <? ...) (RETURN 1) (RETURN 0)` | exact (オペランドは副作用のない比較) |
| 戻り値の `boolean` | `true` → 1、`false` → 0 | exact |
| エントリポイントがない | ハーネスの `main` が `r = overlaps(...)` を実行する | exact |

## Spec

`overlaps` ランと同じ `pre` / `post` (`Verify.lean` の Specification 節はそのランから無変更でコピー)。

## Native comparison

`difftest/`: 70 agreed, 0 disagreed, 0 failed to run (入力は `overlaps` ランと同じ 70 件)。

## Frozen

encoding と spec を書いた後、証明の前に hash を取った。証明を書く間、この範囲は変えていない:

frozen: d0880857290d875a45caa870d027663ee5701690ec69bb8089f1113e80cebacf
