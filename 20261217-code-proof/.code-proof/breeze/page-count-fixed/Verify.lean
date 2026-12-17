/-
breeze lane run: `pageCount` in `src/pagination_fixed.ts` (TypeScript), the fixed version.
-/
import LHL.Notation
import LHL.WfCheck
import LHL.WP.WPHelpers
import LHL.WP.WPSoundAndComplete
import LHL.Interp.Entry

namespace Scratch.PageCountFixed

open LHL LHL.WP LHL.Interp

/-! ## Encoding

`Math.ceil(total / perPage)` becomes the integer quotient `q`, plus one when
the division leaves a remainder (`q * perPage ≠ total`).  For `total ≥ 0`
and `perPage ≥ 1` below `2^53`, JavaScript's floating-point division
followed by `Math.ceil` equals this ceiling of the exact quotient (ledger).
The harness `main` stores the result in the global `r`. -/

def pageCount : Proc where
  params := ["total", "perPage"]
  locals := ["q"]
  body :=
    "q" ::= V "total" / V "perPage" ;;
    IF (V "q" * V "perPage" ==? V "total")
      (RETURN (V "q"))
      (RETURN (V "q" + 1))

def main : Proc where
  params := []
  locals := ["t"]
  body :=
    "t" ::= CALL "pageCount" [G "total", G "perPage"] ;;
    G "r" ::= V "t"

def prog : Program where
  ints := ["total", "perPage", "r"]
  arrays := []
  procs := [("main", main), ("pageCount", pageCount)]
  main := "main"

example : checkProgram prog = true := by decide

/-! ## Specification

"total 件を 1 ページ perPage 件ずつ表示するのに必要なページ数": the smallest
number of pages `r ≥ 0` whose capacity `r * perPage` holds all `total` items,
i.e. `r * perPage ≥ total` and one page fewer would not suffice.
Inputs: integers with `total ≥ 0`, `perPage ≥ 1`, below `2^53`. -/

def spec : Spec where
  pre := fun σ =>
    0 ≤ σ.gv "total" ∧ σ.gv "total" ≤ 9007199254740991 ∧
    1 ≤ σ.gv "perPage" ∧ σ.gv "perPage" ≤ 9007199254740991
  post := fun σ e =>
    0 ≤ e.state.gv "r" ∧
    σ.gv "total" ≤ e.state.gv "r" * σ.gv "perPage" ∧
    (e.state.gv "r" - 1) * σ.gv "perPage" < σ.gv "total"

/-! ## Checks against the tests

The reference interpreter reproduces the two tests of
`src/examples.test.ts`; `post` accepts each expected result and rejects its
neighbours. -/

def input (total perPage : Int) : State :=
  mkEntry prog (vals [("total", total), ("perPage", perPage)]) (arrs [])

def result (total perPage : Int) : Option Int :=
  match runMain prog 100 (input total perPage) [] with
  | .done (.ok e, _) => some (e.state.gv "r")
  | _ => none

example : result 5 10 = some 1 := by decide
example : result 15 10 = some 2 := by decide
example : result 20 10 = some 2 := by decide
example : result 0 10 = some 0 := by decide

example : spec.post (input 5 10) (.ok ((input 5 10).updGVar "r" 1)) := by
  simp only [spec]; decide
example : ¬ spec.post (input 5 10) (.ok ((input 5 10).updGVar "r" 2)) := by
  simp only [spec]; decide
example : ¬ spec.post (input 5 10) (.ok ((input 5 10).updGVar "r" 0)) := by
  simp only [spec]; decide
example : spec.post (input 15 10) (.ok ((input 15 10).updGVar "r" 2)) := by
  simp only [spec]; decide
example : ¬ spec.post (input 15 10) (.ok ((input 15 10).updGVar "r" 1)) := by
  simp only [spec]; decide
example : ¬ spec.post (input 15 10) (.ok ((input 15 10).updGVar "r" 3)) := by
  simp only [spec]; decide

/-! ## Proof

The procedure's contract is the specification itself, stated on its
arguments.  Each branch follows from `total = perPage * q + m` with
`0 ≤ m < perPage` (Euclidean division). -/

/-- `v` pages of `b` items hold `a` items, and `v - 1` pages do not. -/
def Fits (a b v : Int) : Prop := 0 ≤ v ∧ a ≤ v * b ∧ (v - 1) * b < a

def pageCountSpec : Contract :=
  .returning (fun i => 0 ≤ i.2.getD 0 0 ∧ 1 ≤ i.2.getD 1 0) fun i v γ' =>
    γ' = i.1 ∧ Fits (i.2.getD 0 0) (i.2.getD 1 0) v

def specs : List (PName × Contract) := [("pageCount", pageCountSpec)]

theorem body_pageCount :
    ProcWp (specContracts prog.table specs) pageCountSpec prog.table "pageCount" := by
  refine ⟨pageCount, rfl, fun ⟨γ, vs⟩ hlen hpre => ?_⟩
  match vs, hlen with
  | [a, b], _ =>
    change 0 ≤ a ∧ 1 ≤ b at hpre
    obtain ⟨ha, hb⟩ := hpre
    have hdm := Int.emod_add_mul_ediv a b
    have hm0 := Int.emod_nonneg a (show b ≠ 0 by omega)
    have hmb := Int.emod_lt_of_pos a (show 0 < b by omega)
    have hq0 := Int.ediv_nonneg ha (show 0 ≤ b by omega)
    have hcomm : a / b * b = b * (a / b) := Int.mul_comm _ _
    simp only [pageCount, pageCountSpec]
    wp_vc [show b ≠ 0 by omega]
    wp_eval [Fits]
    simp only [Int.sub_mul, Int.add_mul, Int.one_mul, Int.add_sub_cancel]
    omega

theorem bodies (p : PName) (s : Contract) (hs : specOf specs p = some s) :
    ProcWp (specContracts prog.table specs) s prog.table p := by
  simp only [specs, specOf] at hs
  split at hs
  · cases hs; subst_vars; exact body_pageCount
  · cases hs

theorem pageCount_ok : Holds spec prog := by
  refine holds_of_specs (specs := specs) bodies ⟨_, rfl, fun σ₀ _ hpre => ?_⟩
  simp only [spec] at hpre
  obtain ⟨ht, -, hp, -⟩ := hpre
  simp only [main]
  wp_call
  case pre => wp_eval; exact ⟨ht, hp⟩
  case post =>
    intro v γ' ⟨hγ, hfit⟩
    wp_steps
    wp_eval at *
    subst_vars
    simp only [spec]
    wp_eval
    exact hfit

end Scratch.PageCountFixed
