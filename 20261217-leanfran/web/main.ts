import { leanSpecOf } from "leanfran/runtime"
import * as spec from "../typescript/src/_lean/spec.ts"
import { buggySumTo, fastSumTo } from "../typescript/src/verified.ts"

import goFuncsGen from "../go/demo/leanfran_funcs_gen.go?raw"
import goLeanGen from "../go/demo/leanfran_lean_gen.go?raw"
import goTypesGen from "../go/demo/leanfran_types_gen.go?raw"
import goVerifiedSrc from "../go/demo/verified.go?raw"
import goLockRaw from "../go/leanfran.lock?raw"
import pyGen from "../python/src/demo/_lean/demo__spec__spec.py?raw"
import tsGen from "../typescript/src/_lean/spec__spec.ts?raw"
import tsLockRaw from "../typescript/leanfran.lock?raw"
import tsSpecSrc from "../typescript/src/spec.ts?raw"
import tsVerifiedSrc from "../typescript/src/verified.ts?raw"

const REPO = "https://github.com/pokutuna/scratch/blob/main/20261217-leanfran"

// ---------------------------------------------------------------- 共通

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag)
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v)
  e.append(...children)
  return e
}

/** text から startRe に合う行で始まる定義を 1 つ取り出す。`{` で終わる行は col 0 の `}` まで、`:` で終わる行は字下げが続く間 */
function extract(text: string, startRe: RegExp): string {
  const lines = text.split("\n")
  const i = lines.findIndex((l) => startRe.test(l))
  if (i < 0) return `(${startRe} が見つからない)`
  const head = lines[i]
  const out = [head]
  if (head.trimEnd().endsWith("{")) {
    for (let j = i + 1; j < lines.length; j++) {
      out.push(lines[j])
      if (lines[j] === "}") break
    }
  } else if (head.trimEnd().endsWith(":")) {
    for (let j = i + 1; j < lines.length && (lines[j] === "" || /^\s/.test(lines[j])); j++) out.push(lines[j])
  }
  return out.join("\n").trimEnd()
}

/** text の startRe の行から endRe の行の直前まで */
function between(text: string, startRe: RegExp, endRe: RegExp): string {
  const lines = text.split("\n")
  const i = lines.findIndex((l) => startRe.test(l))
  const j = lines.findIndex((l, k) => k > i && endRe.test(l))
  return lines.slice(i, j < 0 ? undefined : j).join("\n").trimEnd()
}

/** 長い Go の名前空間 (import path を 16 進にしたもの) を短く表示する */
const shortenGo = (s: string) => s.replaceAll(/B6578616d706c652e636f6d2f[0-9a-f]+/g, "B6578…")

interface Obligation {
  label: string
  status: string
  file?: string
}
interface LockFunction {
  id: string
  obligations: Obligation[]
}
function lockFunctions(raw: string): LockFunction[] {
  const lock = JSON.parse(raw)
  return Object.values(lock.languages).flatMap((l: any) => l.functions)
}
const locks = [...lockFunctions(tsLockRaw), ...lockFunctions(goLockRaw)]
function refinesOf(id: string): Obligation | undefined {
  return locks.find((f) => f.id === id)?.obligations.find((o) => o.label === "refines")
}

// ---------------------------------------------------------------- 1. ランダムテストと証明

/** seed つきの 32 bit 乱数 (mulberry32) */
function rng(seed: number) {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    float: next,
    int: (n: number) => Math.floor(next() * n),
    u64: () => (BigInt(Math.floor(next() * 2 ** 32)) << 32n) | BigInt(Math.floor(next() * 2 ** 32)),
  }
}

const U64_MAX = (1n << 64n) - 1n
const BOUNDARY: bigint[] = [0n, 1n, 2n]
for (const k of [8n, 16n, 31n, 32n, 33n, 53n, 63n, 64n]) {
  for (const d of [-1n, 0n, 1n]) {
    const v = (1n << k) + d
    if (v >= 0n && v <= U64_MAX) BOUNDARY.push(v)
  }
}

type Mode = "small" | "boundary"

interface Target {
  key: string
  title: string
  lang: string
  /** leanfran.lock の関数 id */
  lockId: string
  /** 仕様の名前 (表示用) */
  specName: string
  impl: (n: bigint) => bigint
  spec: (n: bigint) => bigint
  /** 仕様が再帰で深くなるので n を小さく保つ */
  natOnly: boolean
  source: string
  sourcePath: string
  proofPath: string
  note: string
}

// Go の uint64 演算を BigInt で写す (* と + は 2^64 で折り返す)
const u64 = (x: bigint) => BigInt.asUintN(64, x)
function sumToU64FastJs(n: bigint): bigint {
  if (n % 2n === 0n) return u64((n / 2n) * u64(n + 1n))
  return u64(n * u64(n / 2n + 1n))
}
function sumToU64NaiveJs(n: bigint): bigint {
  return u64(n * u64(n + 1n)) / 2n
}

// spec.sumTo は証明済みの fastSumTo に置き換わっているので、leanSpecOf で置き換える前の Lean の定義を取る
const sumToSpec = leanSpecOf(spec.sumTo) as (n: bigint) => bigint

const targets: Target[] = [
  {
    key: "fast",
    title: "fastSumTo",
    lang: "TypeScript",
    lockId: "src/verified.ts:fastSumTo",
    specName: "sumTo",
    impl: fastSumTo,
    spec: sumToSpec,
    natOnly: true,
    source: extract(tsVerifiedSrc, /^export function fastSumTo/),
    sourcePath: "typescript/src/verified.ts",
    proofPath: "typescript/lean/Proofs/Verified.lean",
    note: "n(n+1)/2 で求める。",
  },
  {
    key: "buggy",
    title: "buggySumTo",
    lang: "TypeScript",
    lockId: "src/verified.ts:buggySumTo",
    specName: "sumTo",
    impl: buggySumTo,
    spec: sumToSpec,
    natOnly: true,
    source: extract(tsVerifiedSrc, /^export function buggySumTo/),
    sourcePath: "typescript/src/verified.ts",
    proofPath: "",
    note: "ループの終わりを 1 つ間違えている。",
  },
  {
    key: "u64fast",
    title: "SumToU64Fast",
    lang: "Go",
    lockId: "example.com/leanfran-demo/demo.SumToU64Fast",
    specName: "sumToU64",
    impl: sumToU64FastJs,
    spec: spec.sumToU64,
    natOnly: false,
    source: extract(goVerifiedSrc, /^func SumToU64Fast/),
    sourcePath: "go/demo/verified.go",
    proofPath: "go/lean/Proofs/Verified.lean",
    note: "先に 2 で割ってから掛けるので途中であふれない。ブラウザでは BigInt.asUintN(64, …) で写した JS 版を動かす。証明は Go の関数を翻訳したものに対して行った。",
  },
  {
    key: "u64naive",
    title: "SumToU64Naive",
    lang: "Go",
    lockId: "example.com/leanfran-demo/demo.SumToU64Naive",
    specName: "sumToU64",
    impl: sumToU64NaiveJs,
    spec: spec.sumToU64,
    natOnly: false,
    source: extract(goVerifiedSrc, /^func SumToU64Naive/),
    sourcePath: "go/demo/verified.go",
    proofPath: "",
    note: "n(n+1) が 2^64 を超えるとあふれる。n ≤ 1000 では起きない。ブラウザでは JS に写した版を動かす。",
  },
]

function genInput(r: ReturnType<typeof rng>, mode: Mode, natOnly: boolean): bigint {
  if (natOnly || mode === "small") return BigInt(r.int(1001))
  const p = r.float()
  if (p < 0.35) return BOUNDARY[r.int(BOUNDARY.length)]
  if (p < 0.7) return r.u64()
  return BigInt(r.int(1001))
}

/** 失敗する n をより小さい失敗する n に縮める。候補は 0、n/2、n - n/4, n - n/8, ..., n - 1 */
function shrink(n: bigint, fails: (n: bigint) => boolean): { n: bigint; calls: number } {
  let best = n
  let calls = 0
  let improved = true
  while (improved && calls < 2000) {
    improved = false
    const cands = new Set<bigint>([0n, best / 2n])
    for (let k = 2n; best >> k > 0n; k++) cands.add(best - (best >> k))
    cands.add(best - 1n)
    for (const c of [...cands].filter((c) => c >= 0n && c < best).sort((a, b) => (a < b ? -1 : 1))) {
      calls++
      if (fails(c)) {
        best = c
        improved = true
        break
      }
    }
  }
  return { n: best, calls }
}

interface CardUi {
  strip: HTMLElement
  result: HTMLElement
  button: HTMLButtonElement
}
const cards = new Map<string, CardUi>()

function renderTargets() {
  const root = document.getElementById("targets")!
  for (const t of targets) {
    const ob = refinesOf(t.lockId)
    const proved = ob?.status === "proved"
    const badge = proved
      ? el(
          "a",
          { class: "badge proved", href: `${REPO}/${t.proofPath}`, title: "lean/Proofs の定理を Lean が検査した (leanfran.lock の記録)" },
          `✓ Lean で証明済み (refines: ${ob!.status})`,
        )
      : el("span", { class: "badge missing" }, `証明なし (refines: ${ob?.status ?? "?"})`)
    const strip = el("div", { class: "strip", "aria-label": "試した入力。緑は一致、赤は不一致" })
    const result = el("div", { class: "result" }, "まだテストしていない")
    const button = el("button", { type: "button" }, "テストする")
    button.addEventListener("click", () => runTest(t))
    const card = el(
      "article",
      { class: `target ${proved ? "is-proved" : ""}` },
      el(
        "div",
        { class: "target-head" },
        el("h3", {}, t.title, el("span", { class: "lang" }, t.lang)),
        badge,
      ),
      el("p", { class: "meta" }, `仕様: Lean の ${t.specName}。${t.note}`),
      el("pre", { class: "src" }, t.source),
      el("p", { class: "meta" }, el("a", { href: `${REPO}/${t.sourcePath}` }, t.sourcePath)),
      el("div", { class: "test-row" }, button, t.natOnly ? el("span", { class: "meta" }, "仕様が再帰なので n ≤ 1000 で試す") : ""),
      strip,
      result,
    )
    root.append(card)
    cards.set(t.key, { strip, result, button })
  }
}

function fmt(n: bigint): string {
  return n.toString()
}

async function runTest(t: Target) {
  const ui = cards.get(t.key)!
  const mode = (document.getElementById("mode") as HTMLSelectElement).value as Mode
  const runs = Math.max(1, Math.min(2000, Number((document.getElementById("runs") as HTMLInputElement).value) || 200))
  const seed = Number((document.getElementById("seed") as HTMLInputElement).value) || 0
  const r = rng(seed * 7919 + t.key.length)
  ui.button.disabled = true
  ui.strip.replaceChildren()
  ui.result.className = "result"
  ui.result.textContent = "テスト中…"

  const fails = (n: bigint) => t.impl(n) !== t.spec(n)
  let failed: bigint | undefined
  let tried = 0
  for (let i = 0; i < runs && failed === undefined; i++) {
    const n = genInput(r, mode, t.natOnly)
    tried++
    const bad = fails(n)
    ui.strip.append(el("span", { class: bad ? "dot bad" : "dot", title: `n=${fmt(n)}` }))
    if (bad) failed = n
    // 少しずつ描画して、入力を探していく様子を見せる
    if (i % 8 === 7) await new Promise(requestAnimationFrame)
  }

  const proved = refinesOf(t.lockId)?.status === "proved"
  if (failed === undefined) {
    ui.result.className = "result ok"
    ui.result.replaceChildren(
      el("strong", {}, `${tried} 件の入力で反例なし。`),
      proved
        ? " テストが調べたのはこの入力だけで、全ての n で一致することは証明が保証している。"
        : " ただし証明はない。調べていない入力で食い違う可能性は残る。",
    )
  } else {
    const s = shrink(failed, fails)
    ui.result.className = "result bad"
    ui.result.replaceChildren(
      el("strong", {}, `${tried} 件目で反例を見つけた。`),
      el(
        "pre",
        { class: "out" },
        `${t.title} [refines]: mismatch (seed ${seed}, run ${tried - 1})\n` +
          `  最初に見つけた入力: n=${fmt(failed)}\n` +
          `  縮めた入力:         n=${fmt(s.n)}  (${s.calls} 回の呼び出しで縮めた)\n` +
          `  expected (Lean の ${t.specName}): ${fmt(t.spec(s.n))}\n` +
          `  got (${t.title}):${" ".repeat(Math.max(1, 14 - t.title.length))}${fmt(t.impl(s.n))}`,
      ),
    )
  }
  ui.button.disabled = false
}

async function runAll() {
  for (const t of targets) await runTest(t)
}

// ---------------------------------------------------------------- 2. 1 つの Lean から 3 言語へ

function renderCode() {
  const lean = between(tsSpecSrc, /^structure Range/, /^\/-- 引数つき/)
  const py = [
    extract(pyGen, /^def l_LeanPythonEmbed_demo_spec_spec_clamp\(/),
    extract(pyGen, /^def l_LeanPythonGen_Range_mk_ok__decide/),
    extract(pyGen, /^class Range\(/),
    extract(pyGen, /^Range\.__lean__ = /),
    extract(pyGen, /^def _pub_clamp\(/),
  ]
  const ts = [
    extract(tsGen, /^function l_LeanTsEmbed_spec_spec_clamp__leanfran_spec\(/),
    extract(tsGen, /^function l_LeanTsGen_Range_mk_ok_decide/),
    extract(tsGen, /^export type Range = /),
    extract(tsGen, /^const \$tRange: /),
    extract(tsGen, /^export const Range: /),
    extract(tsGen, /^function l_LeanTsCsimp_LeanTsEmbed_spec_spec_clamp\(/),
    extract(tsGen, /^export function clamp\(/),
  ]
  const go = [
    extract(goLeanGen, /^func l_LeanGoEmbed_\w+_clamp\(/),
    extract(goLeanGen, /^func l_LeanGoGen_Range_mk_ok__decide/),
    extract(goTypesGen, /^type Range struct/),
    extract(goTypesGen, /^func NewRange\(/),
    extract(goTypesGen, /^func \(v Range\) Validate\(/),
    extract(goFuncsGen, /^func Clamp\(/),
  ].map(shortenGo)

  const col = (title: string, path: string, body: string, note: string) =>
    el(
      "figure",
      { class: "code-col" },
      el("figcaption", {}, el("strong", {}, title), " ", el("a", { href: `${REPO}/${path}` }, path)),
      note ? el("p", { class: "meta" }, note) : "",
      el("pre", { class: "src" }, body),
    )

  document.getElementById("code")!.append(
    col("Lean", "typescript/src/spec.ts", lean, "3 言語で同じ内容のブロックを書いた。"),
    col("Python", "python/src/demo/_lean/demo__spec__spec.py", py.join("\n\n"), "Lean の IR を書き写した関数、pydantic モデル、公開関数。"),
    col(
      "TypeScript",
      "typescript/src/_lean/spec__spec.ts",
      ts.join("\n\n"),
      "clamp は証明済みの clampTs に置き換わり、公開関数は l_LeanTsCsimp_… 経由で clampTs を呼ぶ。Lean の定義は …__leanfran_spec として残る。",
    ),
    col("Go", "go/demo/", go.join("\n\n"), "B6578… は import path を 16 進にした名前空間 (表示では省略した)。Nat は *big.Int になる。"),
  )
}

/** 入力欄の文字列を、整数なら bigint、それ以外は文字列のまま生成コードに渡す */
function parseInput(s: string): bigint | string {
  return /^\s*-?\d+\s*$/.test(s) ? BigInt(s.trim()) : s
}

function updateTry() {
  const get = (id: string) => (document.getElementById(id) as HTMLInputElement).value
  const lo = parseInput(get("lo"))
  const hi = parseInput(get("hi"))
  const x = parseInput(get("x"))
  const show = (v: unknown) => (typeof v === "bigint" ? `${v}n` : JSON.stringify(v))
  const lines: string[] = []

  const v = spec.Range["~standard"].validate({ lo, hi }) as { value?: unknown; issues?: { message: string }[] }
  lines.push(`Range["~standard"].validate({ lo: ${show(lo)}, hi: ${show(hi)} })`)
  lines.push(v.issues ? `  => issues: ${v.issues.map((i) => i.message).join(", ")}` : "  => ok")

  lines.push("")
  lines.push(`clamp({ lo: ${show(lo)}, hi: ${show(hi)} }, ${show(x)})`)
  try {
    const out = spec.clamp({ lo, hi } as spec.Range, x as bigint)
    lines.push(`  => ${out}n`)
    if (typeof lo === "bigint" && typeof hi === "bigint")
      lines.push(`  定理 clamp_mem により、結果は必ず ${lo} 以上 ${hi} 以下になる`)
  } catch (e) {
    lines.push(`  => throw ${(e as Error).name}: ${(e as Error).message}`)
  }
  const out = document.getElementById("try-out")!
  out.textContent = lines.join("\n")
  out.classList.toggle("bad", lines.some((l) => l.includes("issues:") || l.includes("throw")))
}

// ---------------------------------------------------------------- 起動

renderTargets()
renderCode()
for (const id of ["lo", "hi", "x"]) document.getElementById(id)!.addEventListener("input", updateTry)
updateTry()
document.getElementById("run-all")!.addEventListener("click", runAll)
document.getElementById("reseed")!.addEventListener("click", () => {
  const s = document.getElementById("seed") as HTMLInputElement
  s.value = String(Math.floor(Math.random() * 100000))
  runAll()
})
document.getElementById("mode")!.addEventListener("change", runAll)
runAll()
