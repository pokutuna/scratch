/-
breeze lane run: `contains` in `src/search.ts` (TypeScript).
-/
import LHL.Notation
import LHL.WfCheck
import LHL.Interp.Sound
import LHL.Interp.Entry

namespace Scratch.Contains

open LHL LHL.Interp

/-! ## Encoding

The array `xs` is the global array `xs` of length `len`, passed as `n`
(`xs.length`).  `Math.floor((lo + hi) / 2)` is Euclidean `/` (inside the
loop `0 ≤ lo < hi`, so the sum is non-negative).  `return true` / `return
false` become `RETURN 1` / `RETURN 0`.  An out-of-range `xs[mid]` faults here,
where TypeScript would yield `undefined` (ledger).  The harness `main` stores
the result in the global `r`. -/

def contains : Proc where
  params := ["n", "target"]
  locals := ["lo", "hi", "mid"]
  body :=
    "lo" ::= 0 ;;
    "hi" ::= V "n" - 1 ;;
    WHILE (V "lo" <? V "hi")
      ("mid" ::= (V "lo" + V "hi") / 2 ;;
        IF (A "xs" (V "mid") ==? V "target")
          (RETURN 1)
          (IF (A "xs" (V "mid") <? V "target")
            ("lo" ::= V "mid" + 1)
            ("hi" ::= V "mid" - 1))) ;;
    RETURN 0

def main : Proc where
  params := []
  locals := ["t"]
  body :=
    "t" ::= CALL "contains" [G "len", G "target"] ;;
    G "r" ::= V "t"

def prog : Program where
  ints := ["len", "target", "r"]
  arrays := [("xs", G "len")]
  procs := [("main", main), ("contains", contains)]
  main := "main"

example : checkProgram prog = true := by decide

/-! ## Specification

"昇順に並んだ配列 xs に target が含まれるなら true": for every sorted array
of safe integers, the result is `1` exactly when `target` is an element of
`xs`. -/

def safe (x : Int) : Prop := -9007199254740991 ≤ x ∧ x ≤ 9007199254740991

def spec : Spec where
  pre := fun σ =>
    0 ≤ σ.gv "len" ∧ σ.gv "len" ≤ 4294967295 ∧ safe (σ.gv "target") ∧
    (∀ x ∈ σ.arr "xs", safe x) ∧ (σ.arr "xs").Pairwise (· ≤ ·)
  post := fun σ e =>
    (e.state.gv "r" = 0 ∨ e.state.gv "r" = 1) ∧
    (e.state.gv "r" = 1 ↔ σ.gv "target" ∈ σ.arr "xs")

/-! ## Checks against the tests

The reference interpreter reproduces the three tests of
`src/examples.test.ts`; `post` accepts each expected result and rejects the
opposite one. -/

def input (xs : List Int) (target : Int) : State :=
  mkEntry prog (vals [("len", xs.length), ("target", target)]) (arrs [("xs", xs)])

def result (xs : List Int) (target : Int) : Option Int :=
  match runMain prog 1000 (input xs target) [] with
  | .done (.ok e, _) => some (e.state.gv "r")
  | _ => none

example : result [1, 3, 5, 7] 3 = some 1 := by decide
example : result [1, 3, 5, 7] 4 = some 0 := by decide
example : result [] 1 = some 0 := by decide

example : spec.post (input [1, 3, 5, 7] 3) (.ok ((input [1, 3, 5, 7] 3).updGVar "r" 1)) := by
  simp only [spec]; decide
example : ¬ spec.post (input [1, 3, 5, 7] 3) (.ok ((input [1, 3, 5, 7] 3).updGVar "r" 0)) := by
  simp only [spec]; decide
example : spec.post (input [1, 3, 5, 7] 4) (.ok ((input [1, 3, 5, 7] 4).updGVar "r" 0)) := by
  simp only [spec]; decide
example : ¬ spec.post (input [1, 3, 5, 7] 4) (.ok ((input [1, 3, 5, 7] 4).updGVar "r" 1)) := by
  simp only [spec]; decide
example : spec.post (input [] 1) (.ok ((input [] 1).updGVar "r" 0)) := by
  simp only [spec]; decide

/-! ## Refutation

`contains([1, 3, 5, 7], 7)`: the search narrows to `lo = hi = 3`, and the
loop `while (lo < hi)` stops before looking at `xs[3] = 7`, so it returns
false.  The same happens for `contains([5], 5)`: a one-element array is
never examined. -/

example : result [1, 3, 5, 7] 7 = some 0 := by decide
example : result [5] 5 = some 0 := by decide

theorem contains_not_ok : ¬ Holds spec prog :=
  not_holds_of_runMain (n := 1000) (hs := [])
    (gv := vals [("len", 4), ("target", 7)]) (contents := arrs [("xs", [1, 3, 5, 7])])
    (bad := fun e => e.state.gv "r" == 0) rfl
    (by simp only [spec, safe]; decide)
    (by
      intro e hbad hpost
      have hr : e.state.gv "r" = 0 := by simpa using hbad
      have hm : (mkEntry prog (vals [("len", 4), ("target", 7)]) (arrs [("xs", [1, 3, 5, 7])])).gv
          "target" ∈
          (mkEntry prog (vals [("len", 4), ("target", 7)]) (arrs [("xs", [1, 3, 5, 7])])).arr "xs" :=
        by decide
      have := hpost.2.mpr hm
      omega)
    (by decide)

end Scratch.Contains
