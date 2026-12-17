# Input

## 検査対象

`src/booking.ts` の `overlaps(aStart, aEnd, bStart, bEnd): boolean`。呼び出す関数はない。

- 元のパス: `20261217-code-proof/src/booking.ts`
- sha256: `3afb6fe3cb184b917df288d7a7d4ba3541b04b94242b317e93f381c735eaa5a9` (このディレクトリの `booking.ts` は無変更のコピー)

```ts
export function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  const startsInside = bStart <= aStart && aStart < bEnd;
  const endsInside = bStart < aEnd && aEnd <= bEnd;
  return startsInside || endsInside;
}
```

## 非形式な仕様 (docstring を 1 文ずつ)

1. 2 つの予約が時間帯を共有するなら true を返す。
2. 予約は半開区間 [start, end) で、時刻は分単位の整数、start < end。
3. 終了時刻と開始時刻が一致するだけ (連続する予約) なら重複しない。

## テスト (`src/examples.test.ts`)

| 呼び出し | 期待値 |
|---|---|
| `overlaps(0, 60, 30, 90)` | `true` |
| `overlaps(30, 90, 0, 60)` | `true` |
| `overlaps(0, 60, 60, 120)` | `false` |
| `overlaps(0, 60, 120, 180)` | `false` |

## 入力と出力

- 4 つの引数は TypeScript の `number`。docstring から分単位の整数で、`aStart < aEnd`、`bStart < bEnd`
- 戻り値は `boolean`

## 仕様が決めていないこと

- 整数でない時刻、`start >= end` の予約: docstring の前提外として検査しない
- 2^53 を超える時刻: `number` で整数を正確に表せない範囲なので検査しない
