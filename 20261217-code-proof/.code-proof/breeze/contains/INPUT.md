# Input

## 検査対象

`src/search.ts` の `contains(xs, target): boolean`。呼び出す関数はない。

- 元のパス: `20261217-code-proof/src/search.ts`
- sha256: `f3d01b3104e23667fde931e8de72a03cdd639618bb27ed35ed13e45298f5707c` (このディレクトリの `search.ts` は無変更のコピー)

```ts
export function contains(xs: number[], target: number): boolean {
  let lo = 0;
  let hi = xs.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (xs[mid] === target) return true;
    if (xs[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}
```

## 非形式な仕様 (docstring)

1. 昇順に並んだ配列 xs に target が含まれるなら true を返す。

## テスト (`src/examples.test.ts`)

| 呼び出し | 期待値 |
|---|---|
| `contains([1, 3, 5, 7], 3)` | `true` |
| `contains([1, 3, 5, 7], 4)` | `false` |
| `contains([], 1)` | `false` |

## 入力と出力

- `xs` は `number[]`、`target` は `number`。docstring から `xs` は昇順 (重複は許す)
- 戻り値は `boolean`

## 仕様が決めていないこと

- 整数でない値、`NaN`、`Infinity`: このランでは安全な整数に限定した (LEDGER で under として記録)
- 昇順でない配列: docstring の前提外として検査しない
- 重複する値のどれを見つけるか: 戻り値が真偽値なので観測できない
