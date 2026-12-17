# code-proof (breeze lane) の実行環境と、各ランの検査・差分テスト・反例の再現・site のビルド
CODE_PROOF_REV := cfc4616452dbd273e2a14286441f40b89d174c9f
LEAN_VERSION   := 4.35.0
SKILL  := $(CURDIR)/vendor/code-proof/skills/code-proof
BREEZE := $(SKILL)/breeze
RUNS   := $(sort $(wildcard .code-proof/breeze/*))
export PATH := $(HOME)/.elan/bin:$(PATH)

.PHONY: download lean preflight test check difftest replay site

# code-proof 本体を vendor/ に取得する
download: vendor/code-proof

vendor/code-proof:
	mkdir -p vendor
	git clone https://github.com/facebookresearch/code-proof.git $@
	git -C $@ checkout $(CODE_PROOF_REV)

# Lean を入れる。elan の既定の配布元に届かない環境向けに GitHub Releases から取得して link する
lean:
	command -v elan >/dev/null || curl -sSfL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y --default-toolchain none
	mkdir -p vendor/lean
	test -d vendor/lean/lean-$(LEAN_VERSION)-linux || \
	  curl -sSfL https://github.com/leanprover/lean4/releases/download/v$(LEAN_VERSION)/lean-$(LEAN_VERSION)-linux.tar.zst | tar --zstd -x -C vendor/lean
	elan toolchain uninstall leanprover/lean4:v$(LEAN_VERSION) 2>/dev/null || true
	elan toolchain link leanprover/lean4:v$(LEAN_VERSION) $(CURDIR)/vendor/lean/lean-$(LEAN_VERSION)-linux

# ツールの確認と breeze の Lean ライブラリのビルド
preflight: vendor/code-proof
	cd $(SKILL) && bash scripts/preflight.sh --lane breeze --semantics wp

# 検査対象の既存テスト (バグのある版も通る)
test:
	node src/examples.test.ts

# 各ランの Verify.lean をコンパイルし、sorry や余計な公理がないか、仕様が freeze から変わっていないかを監査する
check: vendor/code-proof
	@for r in $(RUNS); do printf '%-36s ' $$r; python3 $(BREEZE)/bin/breeze_check.py $(CURDIR)/$$r/Verify.lean | head -1; done

# エンコード (Lean) と元の TypeScript を同じ入力で動かして比べる
difftest: vendor/code-proof
	@for r in $(RUNS); do python3 scripts/difftest.py $$r; done

# 反例のあるランで、元の TypeScript を実際に動かして再現する (終了コード 42 が再現)
# code-proof の breeze_replay.py は .py / .c / .rs だけに対応するので node で直接実行する
replay:
	@for r in $(RUNS); do test -f $$r/replay.ts || continue; printf '%-36s ' $$r; (cd $$r && out=$$(node replay.ts); echo "$$out (exit $$?)") ; done

# page/ と各ランの成果物から site/index.html を作る
site:
	node scripts/build-site.mjs
