import { leanSpecOf } from "leanfran/runtime"
import { checkModel, PropertyFailure } from "leanfran/verify"
import * as spec from "./_lean/spec.ts"
import { buggySumTo, clampTs, fastSumTo } from "./verified.ts"

console.log("== Lean -> TypeScript")
const r: spec.Range = { lo: 10n, hi: 20n }
console.log("clamp:", [3n, 15n, 99n].map((x) => spec.clamp(r, x)).join(" "))
// 証明フィールド ok : lo ≤ hi は Standard Schema の検査になる
const bad = spec.Range["~standard"].validate({ lo: 5n, hi: 1n })
console.log("Range{lo:5,hi:1}:", JSON.stringify(bad))
console.log("area:", spec.area({ ctor: "rect", w: 3n, h: 4n }), spec.area({ ctor: "square", side: 5n }))

console.log("== TypeScript -> Lean")
// 証明済みの fastSumTo が sumTo を置き換えている。leanSpecOf(spec.sumTo) は置き換える前の Lean の定義
console.log("sumTo(100000):", spec.sumTo(100_000n))
try {
  leanSpecOf(spec.sumTo)(100_000n)
} catch (e) {
  console.log("leanSpecOf(sumTo)(100000):", String(e))
}
// ランダムテストは置き換える前の定義と比べるので、再帰が深くなりすぎない範囲にする
const range = { min: 0n, max: 1000n }
await checkModel(fastSumTo, { seed: 1, range })
await checkModel(clampTs, { seed: 1, range })
console.log("checkModel(fastSumTo), checkModel(clampTs): ok")
try {
  await checkModel(buggySumTo, { seed: 1, range })
} catch (e) {
  if (!(e instanceof PropertyFailure)) throw e
  console.log(e.message)
}
