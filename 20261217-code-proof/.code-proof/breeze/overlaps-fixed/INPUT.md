# Input

## 検査対象

`src/booking_fixed.ts` の `overlaps(aStart, aEnd, bStart, bEnd): boolean` (`overlaps` ランの反例を受けた修正版)。呼び出す関数はない。

- 元のパス: `20261217-code-proof/src/booking_fixed.ts`
- sha256: `5549410027633baae4b56b6d7240c603814fe80d1c85ccdf03efe40bd929fc36` (このディレクトリの `booking_fixed.ts` は無変更のコピー)

```ts
export function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}
```

## 非形式な仕様・テスト・入出力・仕様が決めていないこと

`overlaps` ラン (`../overlaps/INPUT.md`) と同じ。docstring は変わっていない。
