# overlaps (fixed) — breeze lane: no bug found in the encoding

修正版の `overlaps` は、前提を満たすすべての入力で「`true` ⇔ 2 つの予約がある 1 分を共有する」を満たす。テストした入力だけでなく、安全な整数範囲のすべての組についての定理になっている。

## What was checked

- **Property**: 結果は真偽値で、`true` になるのは 2 つの半開区間がある 1 分を共有するときに限る (`overlaps` ランと同じ仕様)
- **Inputs**: `aStart < aEnd`、`bStart < bEnd` を満たす、安全な整数範囲のすべての組
- **Not checked**: 整数でない時刻、`start >= end` の予約、終了性 (ループはない)
- **Native-run check**: `difftest/` の 70 入力で、エンコードと TS が 70 一致、0 不一致、0 実行失敗
- **Approximations**: すべて exact (`LEDGER.md`)

## 証明の流れ (Lean を読まない人向け)

1. 関数本体の契約: 「`aStart < bEnd` かつ `bStart < aEnd` なら 1、そうでなければ 0 を返す」を、本体の `IF` の 2 つの分岐それぞれで確かめる (`body_overlaps`)
2. 補題 `shares_iff`: `start < end` の 2 区間について「ある 1 分を共有する」⇔「`aStart < bEnd` かつ `bStart < aEnd`」。共有する分としては `max(aStart, bStart)` を取ればよい
3. 1 と 2 をつなげて、仕様の `post` を示す (`overlaps_ok`)

## Evidence

`Verify.lean`、定理 `overlaps_ok` (エンコードについての定理)。`breeze_check.py`: `PASS overlaps_ok (wp proof)` (`sorry`、`native_decide`、追加の公理なし)。freeze hash は `LEDGER.md`。

## Trust

| what | basis |
|---|---|
| the encoding | エージェントが書いた。対応関係は `LEDGER.md` |
