/-
breeze lane run: `overlaps` in `src/booking_fixed.ts` (TypeScript), the fixed version.
-/
import LHL.Notation
import LHL.WfCheck
import LHL.WP.WPHelpers
import LHL.WP.WPSoundAndComplete
import LHL.Interp.Entry

namespace Scratch.OverlapsFixed

open LHL LHL.WP LHL.Interp

/-! ## Encoding

`overlaps(aStart, aEnd, bStart, bEnd)` becomes a procedure with the four
times as parameters.  `return aStart < bEnd && bStart < aEnd` becomes an `IF`
on the short-circuiting `&&?` returning `1` (true) or `0` (false).  The
harness `main` reads the four global inputs and stores the result in the
global `r`. -/

def overlaps : Proc where
  params := ["aStart", "aEnd", "bStart", "bEnd"]
  locals := []
  body :=
    IF (V "aStart" <? V "bEnd" &&? V "bStart" <? V "aEnd")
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

/-! ## Proof

The procedure returns `1` exactly when `aStart < bEnd ∧ bStart < aEnd`
(its contract).  For intervals with `start < end`, that inequality pair is
equivalent to sharing a minute: take `t = max aStart bStart`. -/

def overlapsSpec : Contract :=
  .returning (fun _ => True) fun i v γ' =>
    γ' = i.1 ∧
      ((i.2.getD 0 0 < i.2.getD 3 0 ∧ i.2.getD 2 0 < i.2.getD 1 0) → v = 1) ∧
      (¬ (i.2.getD 0 0 < i.2.getD 3 0 ∧ i.2.getD 2 0 < i.2.getD 1 0) → v = 0)

def specs : List (PName × Contract) := [("overlaps", overlapsSpec)]

theorem body_overlaps :
    ProcWp (specContracts prog.table specs) overlapsSpec prog.table "overlaps" := by
  refine ⟨overlaps, rfl, fun ⟨γ, vs⟩ hlen _ => ?_⟩
  match vs, hlen with
  | [a, b, c, d], _ =>
    simp only [overlaps, overlapsSpec]
    wp_if h
    · wp_steps
      wp_eval at h ⊢
      simp_all
    · wp_steps
      wp_eval at h ⊢
      simp_all
      omega

theorem bodies (p : PName) (s : Contract) (hs : specOf specs p = some s) :
    ProcWp (specContracts prog.table specs) s prog.table p := by
  simp only [specs, specOf] at hs
  split at hs
  · cases hs; subst_vars; exact body_overlaps
  · cases hs

/-- With `a < b` and `c < d`, sharing a minute is `a < d ∧ c < b`. -/
theorem shares_iff {a b c d : Int} (hab : a < b) (hcd : c < d) :
    SharesMinute a b c d ↔ (a < d ∧ c < b) := by
  constructor
  · rintro ⟨t, h1, h2, h3, h4⟩
    omega
  · rintro ⟨h1, h2⟩
    by_cases hac : a ≤ c
    · exact ⟨c, by omega, by omega, by omega, by omega⟩
    · exact ⟨a, by omega, by omega, by omega, by omega⟩

theorem overlaps_ok : Holds spec prog := by
  refine holds_of_specs (specs := specs) bodies ⟨_, rfl, fun σ₀ _ hpre => ?_⟩
  simp only [spec, safe] at hpre
  obtain ⟨-, -, -, -, hab, hcd⟩ := hpre
  simp only [main]
  wp_call
  case post =>
    intro v γ' ⟨hγ, h1, h0⟩
    wp_steps
    wp_eval at *
    subst_vars
    simp only [spec]
    wp_eval
    rw [shares_iff hab hcd]
    by_cases hc : σ₀.glob.vars ⟨"aStart"⟩ < σ₀.glob.vars ⟨"bEnd"⟩ ∧
        σ₀.glob.vars ⟨"bStart"⟩ < σ₀.glob.vars ⟨"aEnd"⟩
    · have := h1 hc; subst this; simp [hc]
    · have := h0 hc; subst this; simp [hc]

end Scratch.OverlapsFixed
