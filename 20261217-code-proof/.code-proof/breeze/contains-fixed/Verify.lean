/-
breeze lane run: `contains` in `src/search_fixed.ts` (TypeScript), the fixed version.
-/
import LHL.Notation
import LHL.WfCheck
import LHL.WP.WPHelpers
import LHL.WP.WPSoundAndComplete
import LHL.Interp.Entry

namespace Scratch.ContainsFixed

open LHL LHL.WP LHL.Interp

/-! ## Encoding

The array `xs` is the global array `xs` of length `len`, passed as `n`
(`xs.length`).  `Math.floor((lo + hi) / 2)` is Euclidean `/` (inside the
loop `0 ≤ lo ≤ hi`, so the sum is non-negative).  `return true` / `return
false` become `RETURN 1` / `RETURN 0`.  An out-of-range `xs[mid]` faults here,
where TypeScript would yield `undefined` (ledger).  The harness `main` stores
the result in the global `r`. -/

def contains : Proc where
  params := ["n", "target"]
  locals := ["lo", "hi", "mid"]
  body :=
    "lo" ::= 0 ;;
    "hi" ::= V "n" - 1 ;;
    WHILE (V "lo" <=? V "hi")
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
example : result [1, 3, 5, 7] 7 = some 1 := by decide
example : result [5] 5 = some 1 := by decide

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

/-! ## Proof

Loop invariant: if `target` occurs at some index `k`, then `lo ≤ k ≤ hi`.
Each step keeps it because the array is sorted: when `xs[mid] < target`,
every index up to `mid` holds a value below `target`, and symmetrically
when `xs[mid] > target`.  When the loop stops, `lo > hi`, so no index is
left and `target` is absent. -/

/-- In a sorted list, a smaller index holds a smaller or equal value. -/
theorem sorted_le {l : List Int} (h : l.Pairwise (· ≤ ·)) {i j : Nat} (hij : i ≤ j)
    (hj : j < l.length) : l[i]?.getD 0 ≤ l[j]?.getD 0 := by
  rw [List.getElem?_eq_getElem (by omega : i < l.length), List.getElem?_eq_getElem hj]
  simp only [Option.getD_some]
  rcases Nat.eq_or_lt_of_le hij with rfl | hlt
  · exact Int.le_refl _
  · exact List.pairwise_iff_getElem.mp h i j (by omega) hj hlt

/-- Membership through indices, in the form array reads take. -/
theorem mem_iff_index {l : List Int} {a : Int} :
    a ∈ l ↔ ∃ k : Nat, k < l.length ∧ l[k]?.getD 0 = a := by
  rw [List.mem_iff_getElem]
  constructor
  · rintro ⟨k, hk, rfl⟩
    exact ⟨k, hk, by rw [List.getElem?_eq_getElem hk]; rfl⟩
  · rintro ⟨k, hk, he⟩
    rw [List.getElem?_eq_getElem hk] at he
    exact ⟨k, hk, he⟩

def containsSpec : Contract :=
  .returning
    (fun i => 0 ≤ i.2.getD 0 0 ∧ (i.1.arrs "xs").length = (i.2.getD 0 0).toNat ∧
      (i.1.arrs "xs").Pairwise (· ≤ ·))
    fun i v γ' => γ' = i.1 ∧ (v = 0 ∨ v = 1) ∧ (v = 1 ↔ i.2.getD 1 0 ∈ i.1.arrs "xs")

def specs : List (PName × Contract) := [("contains", containsSpec)]

/-- If `target` is at index `k`, then `lo ≤ k ≤ hi`. -/
def inv (γ : GlobalState) (n target : Int) (τ : State) : Prop :=
  τ.glob = γ ∧ τ.lv "n" = n ∧ τ.lv "target" = target ∧
    0 ≤ τ.lv "lo" ∧ τ.lv "hi" < n ∧
    ∀ k : Nat, k < (γ.arrs "xs").length → (γ.arrs "xs")[k]?.getD 0 = target →
      τ.lv "lo" ≤ k ∧ k ≤ τ.lv "hi"

theorem body_contains :
    ProcWp (specContracts prog.table specs) containsSpec prog.table "contains" := by
  refine ⟨contains, rfl, fun ⟨γ, vs⟩ hlen hpre => ?_⟩
  match vs, hlen with
  | [n, target], _ =>
    change 0 ≤ n ∧ (γ.arrs "xs").length = n.toNat ∧ (γ.arrs "xs").Pairwise (· ≤ ·) at hpre
    obtain ⟨hn, hxs, hsorted⟩ := hpre
    simp only [contains, containsSpec]
    wp_steps
    wp_while inv γ n target
    case init =>
      simp only [inv]
      wp_eval
      and_intros
      all_goals first | omega | (intro k hk _; omega)
    case guard => intro τ _; wp_eval
    case body =>
      rintro ⟨γ', l⟩ ⟨hgl, hnv, htv, hlo, hhi, hk⟩ hg
      obtain rfl : γ' = γ := hgl
      wp_eval at hg hnv htv hlo hhi hk
      wp_steps
      wp_if h1
      case wpGuard => exact ⟨by omega, by omega⟩
      -- xs[mid] = target: found, and mid witnesses membership
      case wpThen =>
        wp_steps
        wp_eval
        refine iff_of_true trivial ?_
        rw [mem_iff_index]
        exact ⟨_, h1.1.2, h1.2.trans htv⟩
      case wpElse =>
        wp_if h2
        case wpGuard => exact ⟨by omega, by omega⟩
        case wpThen =>
          wp_steps
          wp_eval [inv]
          -- xs[mid] < target: every index up to mid holds a smaller value
          refine ⟨hnv, htv, by omega, hhi, fun k hk1 hk2 => ?_⟩
          obtain ⟨_, hkhi⟩ := hk k hk1 hk2
          refine ⟨Decidable.byContradiction fun hc => ?_, hkhi⟩
          have hle := sorted_le hsorted (i := k) (j := ((l ⟨"lo"⟩ + l ⟨"hi"⟩) / 2).toNat) (by omega) h2.1.2
          have := h2.2
          omega
        case wpElse =>
          wp_steps
          wp_eval [inv]
          -- xs[mid] > target: every index from mid on holds a larger value
          refine ⟨hnv, htv, hlo, by omega, fun k hk1 hk2 => ?_⟩
          obtain ⟨hlok, _⟩ := hk k hk1 hk2
          refine ⟨hlok, Decidable.byContradiction fun hc => ?_⟩
          have hle := sorted_le hsorted (i := ((l ⟨"lo"⟩ + l ⟨"hi"⟩) / 2).toNat) (j := k) (by omega) hk1
          have := h1.2
          have := h2.2
          omega
    case exit =>
      rintro ⟨γ', l⟩ ⟨hgl, hnv, htv, hlo, hhi, hk⟩ hg
      obtain rfl : γ' = γ := hgl
      wp_eval at hg hnv htv hlo hhi hk
      wp_steps
      wp_eval
      -- lo > hi: no index is left where target could be
      refine iff_of_false id ?_
      rw [mem_iff_index]
      rintro ⟨k, hk1, hk2⟩
      have := hk k hk1 hk2
      omega

theorem bodies (p : PName) (s : Contract) (hs : specOf specs p = some s) :
    ProcWp (specContracts prog.table specs) s prog.table p := by
  simp only [specs, specOf] at hs
  split at hs
  · cases hs; subst_vars; exact body_contains
  · cases hs

theorem contains_ok : Holds spec prog := by
  refine holds_of_specs (specs := specs) bodies ⟨_, rfl, fun σ₀ hentry hpre => ?_⟩
  obtain ⟨gv, contents, rfl, hlen⟩ := hentry
  have hxs := hlen "xs"
  simp [prog, findSize, evalExpr] at hxs
  simp only [spec] at hpre
  obtain ⟨hn, -, -, -, hsorted⟩ := hpre
  simp only [main]
  wp_call
  case pre => exact ⟨hn, hxs, hsorted⟩
  case post =>
    intro v γ' ⟨hγ, h01, hiff⟩
    subst hγ
    wp_steps
    simp only [spec]
    wp_eval at *
    exact ⟨h01, hiff⟩

end Scratch.ContainsFixed
