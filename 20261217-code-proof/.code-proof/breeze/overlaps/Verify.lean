/-
breeze lane run: `overlaps` in `src/booking.ts` (TypeScript).
-/
import LHL.Notation
import LHL.WfCheck
import LHL.Interp.Sound
import LHL.Interp.Entry

namespace Scratch.Overlaps

open LHL LHL.Interp

/-! ## Encoding

`overlaps(aStart, aEnd, bStart, bEnd)` becomes a procedure with the four
times as parameters.  The two `const` booleans become locals holding
`1` (true) or `0` (false); `&&` and `||` are the short-circuiting `&&?` and
`||?` (the operands are side-effect-free comparisons, so evaluation order
does not matter).  The harness `main` reads the four global inputs and stores
the result in the global `r`. -/

def overlaps : Proc where
  params := ["aStart", "aEnd", "bStart", "bEnd"]
  locals := ["startsInside", "endsInside"]
  body :=
    IF (V "bStart" <=? V "aStart" &&? V "aStart" <? V "bEnd")
      ("startsInside" ::= 1) ("startsInside" ::= 0) ;;
    IF (V "bStart" <? V "aEnd" &&? V "aEnd" <=? V "bEnd")
      ("endsInside" ::= 1) ("endsInside" ::= 0) ;;
    IF (V "startsInside" !=? 0 ||? V "endsInside" !=? 0)
      (RETURN 1) (RETURN 0)

def main : Proc where
  params := []
  locals := ["t"]
  body :=
    "t" ::= CALL "overlaps" [G "aStart", G "aEnd", G "bStart", G "bEnd"] ;;
    G "r" ::= V "t"

def prog : Program where
  ints := ["aStart", "aEnd", "bStart", "bEnd", "r"]
  arrays := []
  procs := [("main", main), ("overlaps", overlaps)]
  main := "main"

example : checkProgram prog = true := by decide

/-! ## Specification

"2 つの予約が時間帯を共有するなら true": the result is true exactly when
some minute `t` lies in both half-open intervals `[aStart, aEnd)` and
`[bStart, bEnd)`.  Inputs are integer minutes with `start < end`, inside
JavaScript's safe-integer range. -/

/-- Some minute `t` belongs to both `[a, b)` and `[c, d)`. -/
def SharesMinute (a b c d : Int) : Prop := ∃ t : Int, a ≤ t ∧ t < b ∧ c ≤ t ∧ t < d

def safe (x : Int) : Prop := -9007199254740991 ≤ x ∧ x ≤ 9007199254740991

def spec : Spec where
  pre := fun σ =>
    safe (σ.gv "aStart") ∧ safe (σ.gv "aEnd") ∧ safe (σ.gv "bStart") ∧ safe (σ.gv "bEnd") ∧
    σ.gv "aStart" < σ.gv "aEnd" ∧ σ.gv "bStart" < σ.gv "bEnd"
  post := fun σ e =>
    (e.state.gv "r" = 0 ∨ e.state.gv "r" = 1) ∧
    (e.state.gv "r" = 1 ↔
      SharesMinute (σ.gv "aStart") (σ.gv "aEnd") (σ.gv "bStart") (σ.gv "bEnd"))

/-! ## Checks against the tests

The reference interpreter reproduces the four tests of
`src/examples.test.ts`; `post` accepts each expected result and rejects the
opposite one. -/

def input (a b c d : Int) : State :=
  mkEntry prog (vals [("aStart", a), ("aEnd", b), ("bStart", c), ("bEnd", d)]) (arrs [])

def result (a b c d : Int) : Option Int :=
  match runMain prog 100 (input a b c d) [] with
  | .done (.ok e, _) => some (e.state.gv "r")
  | _ => none

example : result 0 60 30 90 = some 1 := by decide
example : result 30 90 0 60 = some 1 := by decide
example : result 0 60 60 120 = some 0 := by decide
example : result 0 60 120 180 = some 0 := by decide

-- overlapping: r = 1 accepted (minute 30 is shared), r = 0 rejected
example : spec.post (input 0 60 30 90) (.ok ((input 0 60 30 90).updGVar "r" 1)) := by
  simp only [spec]
  exact ⟨by decide, iff_of_true (by decide) ⟨30, by decide, by decide, by decide, by decide⟩⟩
example : ¬ spec.post (input 0 60 30 90) (.ok ((input 0 60 30 90).updGVar "r" 0)) := by
  simp only [spec]
  exact fun ⟨_, h⟩ => absurd (h.mpr ⟨30, by decide, by decide, by decide, by decide⟩) (by decide)
-- back to back: r = 0 accepted, r = 1 rejected
example : spec.post (input 0 60 60 120) (.ok ((input 0 60 60 120).updGVar "r" 0)) := by
  simp only [spec]
  refine ⟨by decide, iff_of_false (by decide) ?_⟩
  rintro ⟨t, h1, h2, h3, h4⟩
  have : (input 0 60 60 120).gv "aEnd" = 60 := by decide
  have : (input 0 60 60 120).gv "bStart" = 60 := by decide
  omega
example : ¬ spec.post (input 0 60 60 120) (.ok ((input 0 60 60 120).updGVar "r" 1)) := by
  simp only [spec]
  rintro ⟨_, h⟩
  obtain ⟨t, h1, h2, h3, h4⟩ := h.mp (by decide)
  have : (input 0 60 60 120).gv "aEnd" = 60 := by decide
  have : (input 0 60 60 120).gv "bStart" = 60 := by decide
  omega

/-! ## Refutation

`overlaps(0, 100, 10, 20)`: reservation B lies entirely inside A, so they
share minutes 10 to 19, yet neither A's start nor A's end falls inside B,
and the function returns false. -/

example : result 0 100 10 20 = some 0 := by decide

theorem overlaps_not_ok : ¬ Holds spec prog :=
  not_holds_of_runMain_post (n := 100) (hs := []) (hs' := [])
    (gv := vals [("aStart", 0), ("aEnd", 100), ("bStart", 10), ("bEnd", 20)])
    (contents := arrs []) rfl
    (by simp only [spec, safe]; decide) rfl
    (by
      simp only [spec]
      exact fun ⟨_, h⟩ => absurd (h.mpr ⟨10, by decide, by decide, by decide, by decide⟩) (by decide))

end Scratch.Overlaps
