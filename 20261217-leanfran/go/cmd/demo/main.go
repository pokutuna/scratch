package main

import (
	"encoding/json"
	"fmt"
	"math/big"

	"example.com/leanfran-demo/demo"
)

func must[T any](v T, err error) T {
	if err != nil {
		panic(err)
	}
	return v
}

func main() {
	fmt.Println("== Lean -> Go")
	r := must(demo.NewRange(big.NewInt(10), big.NewInt(20)))
	for _, x := range []int64{3, 15, 99} {
		fmt.Print(must(demo.Clamp(r, big.NewInt(x))), " ")
	}
	fmt.Println("<- clamp")
	// 証明フィールド ok : lo ≤ hi は NewRange / Validate の検査になる
	_, err := demo.NewRange(big.NewInt(5), big.NewInt(1))
	fmt.Println("NewRange(5, 1):", err)
	fmt.Println("area:",
		must(demo.Area(demo.ShapeRect{W: big.NewInt(3), H: big.NewInt(4)})),
		must(demo.Area(demo.ShapeSquare{Side: big.NewInt(5)})))
	b, _ := json.Marshal(demo.ShapeRect{W: big.NewInt(3), H: big.NewInt(4)})
	fmt.Println("json:", string(b))
	fmt.Println("sumTo(100000):", must(demo.SumTo(big.NewInt(100_000))))

	fmt.Println("== Go -> Lean")
	// 証明済みの SumToU64Fast が sumToU64 を置き換えている
	n := uint64(10_000_000_000)
	fmt.Println("SumToU64(1e10):", demo.SumToU64(n))
	fmt.Println("SumToU64Naive(1e10):", demo.SumToU64Naive(n), "(n*(n+1) が 2^64 を超えてあふれる)")
}
