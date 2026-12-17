// Package demo は Lean で書いて証明した仕様と、それに結びつけた Go の実装を置く。
// `leanfran --lang go sync` で leanfran_*_gen.go が生成される。
package demo

import "github.com/conao3/leanfran-go"

var _ = leanfran.Lean(`
/-- 閉区間。証明フィールド ok は Go 側では NewRange / Validate の検査になる -/
structure Range where
  lo : Nat
  hi : Nat
  ok : lo ≤ hi

def clamp (r : Range) (x : Nat) : Nat :=
  if x < r.lo then r.lo else if r.hi < x then r.hi else x

theorem clamp_mem (r : Range) (x : Nat) : r.lo ≤ clamp r x ∧ clamp r x ≤ r.hi := by
  have := r.ok
  unfold clamp
  split <;> (try split) <;> omega

/-- 引数つきコンストラクタを持つ帰納型は、sealed interface と構造体になる -/
inductive Shape where
  | square (side : Nat)
  | rect (w h : Nat)

def area : Shape → Nat
  | .square s => s * s
  | .rect w h => w * h

/-- 1 + 2 + ... + n。素直な再帰で書いた仕様 -/
def sumTo : Nat → Nat
  | 0 => 0
  | n + 1 => sumTo n + (n + 1)

theorem two_mul_sumTo (n : Nat) : 2 * sumTo n = n * (n + 1) := by
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [sumTo, Nat.mul_add, ih, Nat.add_mul, Nat.mul_one, Nat.one_mul]
    omega

/-- Go の実装を検証するための uint64 版の仕様。Nat で計算してから 2^64 で割った余りを取る。
ランダムテストが大きな n でも評価できるよう、再帰ではなく閉じた式で書く -/
def sumToU64 (n : UInt64) : UInt64 := (n.toNat * (n.toNat + 1) / 2).toUInt64

theorem sumToU64_eq (n : UInt64) : sumToU64 n = (sumTo n.toNat).toUInt64 := by
  have := two_mul_sumTo n.toNat
  unfold sumToU64
  congr 1
  omega
`)
