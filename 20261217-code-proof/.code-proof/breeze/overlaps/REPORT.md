# overlaps — breeze lane: bug confirmed

`overlaps` は「片方の予約がもう片方を丸ごと含む」場合に、重なっているのに `false` を返す。A の開始か終了が B の中に入るかだけを調べていて、B が A の内側に収まるケースを見ていない。

## Witness

- Call: `overlaps(0, 100, 10, 20)` (A = 0〜100 分、B = 10〜20 分)
- Claimed violation: 10〜19 分は両方の予約に含まれるので仕様では `true`。関数は `false` を返す
- Legality: 4 つとも整数で `start < end`。docstring の前提を満たす。`overlaps` は export された公開関数
- Replay: `node replay.ts` (Node v22.23.5、type stripping) → `overlaps(0, 100, 10, 20) = false (expected true)`、exit 42。`booking.ts` は `src/booking.ts` の無変更コピー (sha256 `3afb6fe3…`)
- Original-project reproduction: 同じ呼び出しを `src/booking.ts` に対して実行しても同じ結果 (コピーと同一ファイル)
- Execution boundary: 使い捨てのクラウドコンテナ。関数は純粋で、ファイル・ネットワーク・資格情報に触れない
- Remaining uncertainty: なし

## What was checked

- **Property**: 結果が真偽値であり、`true` になるのは 2 つの半開区間がある 1 分を共有するときに限る (docstring 1, 2)
- **Inputs**: `aStart < aEnd`、`bStart < bEnd` を満たす、安全な整数範囲のすべての組
- **Not checked**: 終了性 (ループがないので問題にならない)、整数でない時刻、`start >= end` の予約
- **Native-run check**: `difftest/` の 70 入力で、エンコードと TS が 70 一致、0 不一致、0 実行失敗。バグのある出力もエンコードと TS で一致している (エンコードが TS の振る舞いをそのまま写している根拠)
- **Approximations**: すべて exact (`LEDGER.md`)

## Fix

`return aStart < bEnd && bStart < aEnd;` (`src/booking_fixed.ts`)。**このランでは未適用、この証明の対象外**。修正版は別のラン `overlaps-fixed` で検査した。

## Evidence

`Verify.lean`、定理 `overlaps_not_ok` (エンコードについての定理)。`breeze_check.py`: `PASS overlaps_not_ok (wp refutation)`。freeze hash は `LEDGER.md`。

## Trust

| what | basis |
|---|---|
| the encoding | エージェントが書いた。対応関係と仕様の対応は `LEDGER.md` |
