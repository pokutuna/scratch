# contains (fixed) — breeze lane: no bug found in the encoding, under assumptions

修正版の `contains` (`while (lo <= hi)`) は、安全な整数からなる昇順配列すべてについて「`true` ⇔ `target` が配列の要素」を満たし、配列の範囲外も読まない。配列の長さや値についての有限個のテストではなく、すべての配列についての定理になっている。

## What was checked

- **Property**: 結果は真偽値で、`true` になるのは `target` が `xs` の要素のときに限る。途中で範囲外を読まない
- **Inputs**: 安全な整数からなる長さ `2^32-1` 以下の昇順配列 (重複可) と、安全な整数の `target`
- **Assumptions (under)**: 値を安全な整数に限定した。整数でない値、`NaN`、`Infinity` は検査していない
- **Not checked**: 終了性 (`lo` は増えるか `hi` は減るので止まるが、この定理の対象外)、昇順でない配列
- **Native-run check**: `difftest/` の 670 入力で、エンコードと TS が 670 一致、0 不一致、0 実行失敗

## 証明の流れ (Lean を読まない人向け)

ループ不変条件「`target` が位置 `k` にあるなら `lo <= k <= hi`」を立て、次の 4 つを示す。

1. **最初**: `lo = 0`、`hi = 長さ - 1` なので、どの位置も範囲内にある
2. **見つけた分岐**: `xs[mid] === target` のとき `true` を返す。`mid` 自体が「含まれる」ことの証拠になる
3. **範囲を狭める分岐**: `xs[mid] < target` なら、昇順なので `mid` 以下の位置の値はすべて `target` より小さい。`target` の位置は `mid + 1` 以上にあり、`lo = mid + 1` としても不変条件が保たれる。`xs[mid] > target` の場合も左右を逆にして同じ
4. **ループを抜けたとき**: `lo > hi` なので、不変条件から `target` が入りうる位置が残っていない。よって `false` が正しい

バグのある版 (`lo < hi`) では 4 が成り立たない。`lo = hi` のとき、まだ 1 つ位置が残っているのにループを抜けてしまう。

## Evidence

`Verify.lean`、定理 `contains_ok` (エンコードについての定理)。補題 `sorted_le` (昇順なら小さい位置の値は小さい) と `mem_iff_index` (要素であること ⇔ ある位置にあること) を使う。`breeze_check.py`: `PASS contains_ok (wp proof)` (`sorry`、`native_decide`、追加の公理なし)。freeze hash は `LEDGER.md`。

## Trust

| what | basis |
|---|---|
| the encoding | エージェントが書いた。対応関係は `LEDGER.md` |
