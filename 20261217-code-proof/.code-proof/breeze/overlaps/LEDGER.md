# booking.ts: ledger

## Approximations

| source | encoding | class |
|---|---|---|
| `number` の引数 (分単位の整数) | 非有界の `Int`。`pre` で安全な整数の範囲 `[-(2^53-1), 2^53-1]` に制限 | exact (この範囲では `number` は整数を正確に表し、比較は整数の比較と一致する) |
| `<=`, `<` の比較 | `<=?`, `<?` | exact |
| `const startsInside = ... && ...` (boolean) | `IF` でローカル変数に 1/0 を入れる | exact (オペランドは副作用のない比較) |
| `return startsInside \|\| endsInside` | `IF (... !=? 0 \|\|? ... !=? 0) (RETURN 1) (RETURN 0)` | exact |
| 戻り値の `boolean` | `true` → 1、`false` → 0 | exact |
| エントリポイントがない | ハーネスの `main` が `r = overlaps(aStart, aEnd, bStart, bEnd)` を実行する | exact |

## Spec

| conjunct | source |
|---|---|
| `pre`: 4 つの値が安全な整数 | docstring 2 (分単位の整数) と `number` の表現範囲 |
| `pre`: `aStart < aEnd`, `bStart < bEnd` | docstring 2 (start < end) |
| `post`: `r` は 0 か 1 | 戻り値が `boolean` |
| `post`: `r = 1` ⇔ ある整数の分 `t` が `[aStart, aEnd)` と `[bStart, bEnd)` の両方に入る | docstring 1 (時間帯を共有する) と 2 (半開区間)。docstring 3 (連続する予約は重複しない) はこの定義から従う |
| checks: 4 つのテスト | `post` は期待値を受け入れ、反対の値を拒否する (2 ケースで確認) |

## Native comparison

`difftest/` (`python3 scripts/difftest.py .code-proof/breeze/overlaps`): 70 agreed, 0 disagreed, 0 failed to run。
`{0,10,20,30}` 上の区間の全組 (36)、安全な整数の端 (4)、乱数 30。Node v22 の type stripping で `.ts` を直接実行。

## Frozen

`breeze-freeze Verify.lean` を反例の証明より前に実行:

frozen: 124b6c5678cdcce339f721b3eb0d26e0eb41564a2581954cee70ba217d50c9ec
