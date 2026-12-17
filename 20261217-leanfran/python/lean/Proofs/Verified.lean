import LeanPythonModel.demo.verified

open LeanPythonEmbed.demo.spec.spec
namespace LeanPythonModel.demo.verified

/-- `n * (n + 1) // 2` は `sumTo n` と等しい。spec ブロックの定理 `two_mul_sumTo` を使う -/
theorem fast_sum_to.proof.refines : fast_sum_to.obligation.refines := by
  intro n
  have h : (2 * sumTo n : Int) = (n : Int) * (n + 1) := by
    exact_mod_cast two_mul_sumTo n
  -- Py.floordiv は 0 除算なら例外、そうでなければ Int.fdiv (Python の床除算)
  simp only [fast_sum_to, Py.floordiv]
  simp
  show Except.ok _ = Except.ok _
  rw [Int.fdiv_eq_ediv, ← h]
  simp

end LeanPythonModel.demo.verified
