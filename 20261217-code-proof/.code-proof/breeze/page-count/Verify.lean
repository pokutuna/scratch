/-
breeze lane run: `pageCount` in `src/pagination.ts` (TypeScript).
-/
import LHL.Notation
import LHL.WfCheck
import LHL.Interp.Sound
import LHL.Interp.Entry

namespace Scratch.PageCount

open LHL LHL.Interp

/-! ## Encoding

`Math.floor(total / perPage) + 1` becomes Euclidean division `/` plus one.
For `total ≥ 0` and `perPage ≥ 1` below `2^53`, JavaScript's floating-point
`total / perPage` followed by `Math.floor` equals the integer quotient
(ledger).  The harness `main` stores the result in the global `r`. -/

def pageCount : Proc where
  params := ["total", "perPage"]
  locals := []
  body := RETURN (V "total" / V "perPage" + 1)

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

/-! ## Refutation

`pageCount(20, 10)`: 20 items fit exactly on 2 pages of 10, but the function
returns 3.  Whenever `total` is a multiple of `perPage` the result is one
page too many. -/

example : result 20 10 = some 3 := by decide

theorem pageCount_not_ok : ¬ Holds spec prog :=
  not_holds_of_runMain (n := 100) (hs := [])
    (gv := vals [("total", 20), ("perPage", 10)]) (contents := arrs [])
    (bad := fun e => e.state.gv "r" == 3) rfl
    (by simp only [spec]; decide)
    (by
      intro e hbad hpost
      simp only [spec] at hpost
      have hr : e.state.gv "r" = 3 := by simpa using hbad
      have h1 : (mkEntry prog (vals [("total", 20), ("perPage", 10)]) (arrs [])).gv "total" = 20 :=
        by decide
      have h2 : (mkEntry prog (vals [("total", 20), ("perPage", 10)]) (arrs [])).gv "perPage" = 10 :=
        by decide
      rw [hr, h1, h2] at hpost
      omega)
    (by decide)

end Scratch.PageCount
