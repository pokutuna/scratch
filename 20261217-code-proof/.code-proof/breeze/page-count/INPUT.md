# Input

## 検査対象

`src/pagination.ts` の `pageCount(total, perPage): number`。呼び出す関数はない。

- 元のパス: `20261217-code-proof/src/pagination.ts`
- sha256: `32bae963c99d21ef0033ba5f6ae86122af39abdfe69a3c70576a17283d9cc271` (このディレクトリの `pagination.ts` は無変更のコピー)

```ts
export function pageCount(total: number, perPage: number): number {
  return Math.floor(total / perPage) + 1;
}
```

## 非形式な仕様 (docstring を 1 文ずつ)

1. total 件を 1 ページ perPage 件ずつ表示するのに必要なページ数。
2. total は 0 以上、perPage は 1 以上の整数。

## テスト (`src/examples.test.ts`)

| 呼び出し | 期待値 |
|---|---|
| `pageCount(5, 10)` | `1` |
| `pageCount(15, 10)` | `2` |

## 入力と出力

- `total`、`perPage` は TypeScript の `number`。docstring 2 から整数で `total >= 0`、`perPage >= 1`
- 戻り値は `number` (ページ数)

## 仕様が決めていないこと

- **0 件のときのページ数**: 「必要なページ数」を文字どおり読むと 0。UI によっては空のページを 1 つ出す設計もある。このランでは docstring どおり 0 と解釈した (LEDGER に記録)。反例 `pageCount(20, 10)` はこの解釈に依存しない
- 2^53 を超える値: `number` で整数を正確に表せない範囲なので検査しない
