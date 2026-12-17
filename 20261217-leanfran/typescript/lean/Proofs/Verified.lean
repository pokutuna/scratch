import LeanTsModel.verified

open LeanTsEmbed.spec.spec
namespace LeanTsModel.verified

/-- `(n * (n + 1n)) / 2n` は `sumTo n` と等しい。spec ブロックの定理 `two_mul_sumTo` を使う -/
theorem fastSumTo.proof.refines : fastSumTo.obligation.refines := by
  intro n
  have h : (2 * sumTo n : Int) = (n : Int) * (n + 1) := by
    exact_mod_cast two_mul_sumTo n
  -- Ts.bigDiv は 0 除算なら RangeError、そうでなければ Int.tdiv (bigint の / は 0 方向への切り捨て)
  simp [fastSumTo, Ts.bigDiv]
  show Except.ok _ = Except.ok _
  rw [← h]
  simp

/-- 2 つの if の分岐で場合分けする -/
theorem clampTs.proof.refines : clampTs.obligation.refines := by
  intro r x
  have := r.ok
  by_cases h1 : x < r.lo <;> by_cases h2 : r.hi < x <;> simp [clampTs, clamp, h1, h2] <;> omega

end LeanTsModel.verified
