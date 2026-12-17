// TypeScript で書いた実装を Lean の仕様に結びつける (逆方向)。
// `leanfran --lang typescript check` がこれらの関数を Lean に翻訳し、lean/Proofs/ の証明を検査する。
// checkModel は同じ仕様に対するランダムテストを実行する。
import type { Nat } from "leanfran/schema"
import { model } from "leanfran/verify"
import * as spec from "./_lean/spec.ts"

/** sumTo の O(1) 版。証明済みになると、生成コード中の sumTo の呼び出しがこの関数に置き換わる */
export function fastSumTo(n: Nat): bigint {
  return (n * (n + 1n)) / 2n
}
model(fastSumTo, { refines: spec.sumTo })

/** ブロックの構造体 Range を引数に取る実装 */
export function clampTs(r: spec.Range, x: Nat): bigint {
  if (x < r.lo) return r.lo
  if (x > r.hi) return r.hi
  return x
}
model(clampTs, { refines: spec.clamp })

/** ループの範囲を 1 つ間違えた版。証明は書けず、checkModel が反例を見つける */
export function buggySumTo(n: Nat): bigint {
  let total = 0n
  for (let i = 0n; i < n; i++) total += i
  return total
}
model(buggySumTo, { refines: spec.sumTo })
