-- 名前空間の B6578... は Go の import path (example.com/leanfran-demo/demo) の UTF-8 を 16 進にしたもの
import LeanGoModel.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f

open LeanGoEmbed.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f
namespace LeanGoModel.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f

/-- m * (m + 1) / 2 を、偶奇で先に 2 で割る形に書き換える (Nat の上の話で、あふれはない) -/
theorem half_mul (m : Nat) :
    m * (m + 1) / 2 = if m % 2 = 0 then m / 2 * (m + 1) else m * (m / 2 + 1) := by
  obtain ⟨k, rfl | rfl⟩ : ∃ k, m = 2 * k ∨ m = 2 * k + 1 := ⟨m / 2, by omega⟩
  · have : 2 * k * (2 * k + 1) = 2 * (k * (2 * k + 1)) := by rw [Nat.mul_assoc]
    simp [this]
  · have : (2 * k + 1) * (2 * k + 1 + 1) = 2 * ((2 * k + 1) * (k + 1)) := by
      rw [show 2 * k + 1 + 1 = 2 * (k + 1) by omega, Nat.mul_left_comm]
    rw [this, Nat.mul_div_cancel_left _ (by decide)]
    have h1 : (2 * k + 1) % 2 = 1 := by omega
    have h2 : (2 * k + 1) / 2 = k := by omega
    simp [h1, h2]

/-- Go の uint64 演算 (2^64 で折り返す) で計算しても、仕様の値を 2^64 で割った余りと一致する -/
theorem SumToU64Fast.proof.refines : SumToU64Fast.obligation.refines := by
  intro n
  have hn := n.toNat_lt
  -- Go.mod / Go.div は 0 除算なら失敗、そうでなければ UInt64 の % と /
  simp only [SumToU64Fast, Go.mod, Go.div, sumToU64]
  simp
  rw [half_mul]
  by_cases h : n % 2 = 0
  · have h' : n.toNat % 2 = 0 := by simpa [UInt64.toNat_inj] using congrArg UInt64.toNat h
    simp only [h, h', ite_true]
    show Except.ok (n / 2 * (n + 1)) = _
    congr 1
    apply UInt64.toNat_inj.mp
    simp [UInt64.toNat_mul, UInt64.toNat_add, UInt64.toNat_div, UInt64.toNat_ofNat]
  · have h' : n.toNat % 2 = 1 := by
      have : ¬ n.toNat % 2 = 0 := fun e =>
        h (UInt64.toNat_inj.mp (by simpa [UInt64.toNat_mod] using e))
      omega
    simp only [h', Nat.one_ne_zero, ite_false]
    simp [h, bind, Except.bind]
    show Except.ok (n * (n / 2 + 1)) = _
    congr 3
    apply UInt64.toNat_inj.mp
    simp [UInt64.toNat_div]
    omega

end LeanGoModel.B6578616d706c652e636f6d2f6c65616e6672616e2d64656d6f2f64656d6f
