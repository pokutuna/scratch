# contains — breeze lane: bug confirmed

`contains` は、探索範囲が 1 要素まで絞られた時点でループを抜けてしまい、その要素を調べない。そのため配列の末尾の要素や、1 要素だけの配列の要素を「含まれない」と答える。ループの条件が `lo < hi` で、`lo <= hi` になっていない。

## Witness

- Call: `contains([1, 3, 5, 7], 7)`
- Claimed violation: 7 は配列に含まれるので仕様では `true`。関数は `false` を返す。探索は `lo = hi = 3` まで進むが、`lo < hi` が偽になって `xs[3]` を見ずに終わる。`contains([5], 5)` も同じ理由で `false`
- Legality: 昇順の整数配列と整数の target。docstring の前提を満たす。`contains` は export された公開関数
- Replay: `node replay.ts` (Node v22.23.5) → `contains([1, 3, 5, 7], 7) = false (expected true)`、exit 42。`search.ts` は `src/search.ts` の無変更コピー (sha256 `f3d01b31…`)
- Original-project reproduction: コピーと元のファイルは同一
- Execution boundary: 使い捨てのクラウドコンテナ。関数は純粋
- Remaining uncertainty: なし

## What was checked

- **Property**: 結果は真偽値で、`true` になるのは `target` が `xs` の要素のときに限る
- **Inputs**: 安全な整数からなる長さ `2^32-1` 以下の昇順配列 (重複可) と安全な整数の `target`
- **Not checked**: 整数でない値・`NaN`・`Infinity` (under)、昇順でない配列、終了性
- **Native-run check**: `difftest/` の 670 入力で、エンコードと TS が 670 一致、0 不一致、0 実行失敗
- **Approximations**: 値を整数に限定した点が under、範囲外の読み取りを失敗にした点が over (この版では起きない)。ほかは exact (`LEDGER.md`)

## Fix

`while (lo <= hi)` (`src/search_fixed.ts`)。**このランでは未適用、この証明の対象外**。修正版は別のラン `contains-fixed` で検査した。

## Evidence

`Verify.lean`、定理 `contains_not_ok` (エンコードについての定理)。`breeze_check.py`: `PASS contains_not_ok (wp refutation)`。freeze hash は `LEDGER.md`。

## Trust

| what | basis |
|---|---|
| the encoding | エージェントが書いた。対応関係と仕様の対応は `LEDGER.md` |
