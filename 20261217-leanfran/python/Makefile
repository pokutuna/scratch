# leanfran (コンパイラ) と Lean 4.35.0 の lean / lake が PATH にあること。導入方法は ../README.md
.PHONY: sync check status run

sync:
	uv run leanfran --lang python sync

# sync に加えて @model 関数を Lean に翻訳し、lean/Proofs/ の証明を検査して leanfran.lock を書く
check:
	uv run leanfran --lang python check

status:
	uv run leanfran --lang python status

run:
	uv run python -m demo
