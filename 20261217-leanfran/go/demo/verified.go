package demo

// Go で書いた実装を Lean の仕様に結びつける (逆方向)。
// `leanfran --lang go check` がこれらの関数を Lean に翻訳し、lean/Proofs/ の証明を検査する。
// sync が生成する leanfran_model_test.go が、同じ仕様に対するランダムテストを実行する。

// SumToU64 は sumToU64 の O(1) 版。先に 2 で割ってから掛けるので、途中の積があふれない。
//
//leanfran:model refines=sumToU64
func SumToU64Fast(n uint64) uint64 {
	if n%2 == 0 {
		return (n / 2) * (n + 1)
	}
	return n * (n/2 + 1)
}

// SumToU64Naive は n*(n+1) が 2^64 を超えるとあふれる。証明は書けず、ランダムテストが反例を見つける。
//
//leanfran:model refines=sumToU64
func SumToU64Naive(n uint64) uint64 {
	return n * (n + 1) / 2
}
