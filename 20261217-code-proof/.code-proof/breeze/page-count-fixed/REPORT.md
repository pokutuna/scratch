# pageCount (fixed) — breeze lane: no bug found in the encoding

修正版の `pageCount` (`Math.ceil(total / perPage)`) は、前提を満たすすべての入力で「全件が収まる最小のページ数」を返す。

## What was checked

- **Property**: `r >= 0`、`total <= r * perPage`、`(r - 1) * perPage < total` (`page-count` ランと同じ仕様)
- **Inputs**: `0 <= total < 2^53`、`1 <= perPage < 2^53` の整数のすべての組
- **Not checked**: 整数でない入力、2^53 以上の値
- **Native-run check**: `difftest/` の 529 入力で、エンコードと TS が 529 一致、0 不一致、0 実行失敗
- **Approximations**: すべて exact。`Math.ceil` と浮動小数点除算の扱いの根拠は `LEDGER.md`

## 証明の流れ (Lean を読まない人向け)

1. 整数の割り算の性質 `total = perPage * q + m`、`0 <= m < perPage` を用意する (`q` は商、`m` は余り)
2. 割り切れる分岐 (`m = 0`) では `q` を返す。`q * perPage = total` なので収まり、`q - 1` ページだと `perPage` 件足りない
3. 割り切れない分岐では `q + 1` を返す。`(q + 1) * perPage = total - m + perPage > total` なので収まり、`q` ページだと `m` 件あふれる
4. 2 と 3 を合わせて関数の契約が成り立ち、ハーネス `main` の結果が仕様を満たす (`pageCount_ok`)

## Evidence

`Verify.lean`、定理 `pageCount_ok` (エンコードについての定理)。`breeze_check.py`: `PASS pageCount_ok (wp proof)` (`sorry`、`native_decide`、追加の公理なし)。freeze hash は `LEDGER.md`。

## Trust

| what | basis |
|---|---|
| the encoding | エージェントが書いた。対応関係は `LEDGER.md` |
