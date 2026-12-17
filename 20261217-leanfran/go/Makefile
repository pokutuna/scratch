# leanfran (コンパイラ) と Lean 4.35.0 の lean / lake、Go 1.26 以降が PATH にあること。導入方法は ../README.md
.PHONY: sync check status run test

sync:
	leanfran --lang go sync

# sync に加えて //leanfran:model の関数を Lean に翻訳し、lean/Proofs/ の証明を検査して leanfran.lock を書く
check:
	leanfran --lang go check

status:
	leanfran --lang go status

run:
	go run ./cmd/demo

# sync が生成した demo/leanfran_model_test.go のランダムテスト。SumToU64Naive で失敗するのが期待どおり
test:
	go test ./...
