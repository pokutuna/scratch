# Input

## 検査対象

`src/pagination_fixed.ts` の `pageCount(total, perPage): number` (`page-count` ランの反例を受けた修正版)。

- 元のパス: `20261217-code-proof/src/pagination_fixed.ts`
- sha256: `d3283f4d5e155ab9b279ff81f0f7431a44c627eef60236a998e373eb6f033275` (このディレクトリの `pagination_fixed.ts` は無変更のコピー)

```ts
export function pageCount(total: number, perPage: number): number {
  return Math.ceil(total / perPage);
}
```

## 非形式な仕様・テスト・入出力・仕様が決めていないこと

`page-count` ラン (`../page-count/INPUT.md`) と同じ。0 件は 0 ページと解釈する。
