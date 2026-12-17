# leanfran (コンパイラ) と Lean 4.35.0 の lean / lake が PATH にあること。導入方法は ../README.md
.PHONY: install sync check status run

install:
	pnpm install

sync:
	pnpm exec leanfran --lang typescript sync

# sync に加えて model() した関数を Lean に翻訳し、lean/Proofs/ の証明を検査して leanfran.lock を書く
check:
	pnpm exec leanfran --lang typescript check

status:
	pnpm exec leanfran --lang typescript status

run:
	node src/main.ts
