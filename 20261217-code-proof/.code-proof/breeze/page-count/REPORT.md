# pageCount — breeze lane: bug confirmed

`pageCount` は `total` が `perPage` で割り切れるとき、ページ数を 1 つ多く返す。20 件を 10 件ずつなら 2 ページで足りるのに 3 を返す。テストの `pageCount(5, 10)` と `pageCount(15, 10)` はどちらも割り切れない入力なので、テストでは見えない。

## Witness

- Call: `pageCount(20, 10)`
- Claimed violation: 2 ページで 20 件が収まり、1 ページでは収まらないので仕様では `2`。関数は `3` を返す
- Legality: `total = 20 >= 0`、`perPage = 10 >= 1` の整数。docstring の前提を満たす。`pageCount` は export された公開関数
- Replay: `node replay.ts` (Node v22.23.5) → `pageCount(20, 10) = 3 (expected 2)`、exit 42。`pagination.ts` は `src/pagination.ts` の無変更コピー (sha256 `32bae963…`)
- Original-project reproduction: コピーと元のファイルは同一
- Execution boundary: 使い捨てのクラウドコンテナ。関数は純粋
- Remaining uncertainty: なし。0 件のときの扱い (0 か 1 か) は仕様の解釈に依存するが、この反例は依存しない

## What was checked

- **Property**: `r` ページに全件が収まり (`total <= r * perPage`)、1 ページ減らすと収まらない (`(r-1) * perPage < total`)
- **Inputs**: `0 <= total < 2^53`、`1 <= perPage < 2^53` の整数のすべての組
- **Not checked**: 整数でない入力、2^53 以上の値
- **Native-run check**: `difftest/` の 529 入力で、エンコードと TS が 529 一致、0 不一致、0 実行失敗 (`2^53-1` 付近を含む)
- **Approximations**: すべて exact。`Math.floor` と浮動小数点除算が整数の商と一致する根拠は `LEDGER.md`

## Fix

`return Math.ceil(total / perPage);` (`src/pagination_fixed.ts`)。**このランでは未適用、この証明の対象外**。修正版は別のラン `page-count-fixed` で検査した。

## Evidence

`Verify.lean`、定理 `pageCount_not_ok` (エンコードについての定理)。`breeze_check.py`: `PASS pageCount_not_ok (wp refutation)`。freeze hash は `LEDGER.md`。

## Trust

| what | basis |
|---|---|
| the encoding | エージェントが書いた。対応関係と仕様の対応は `LEDGER.md` |
