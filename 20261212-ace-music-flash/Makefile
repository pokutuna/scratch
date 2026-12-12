REPO_URL := https://github.com/ACE-Music/ACE-Music-V1-Flash.git
REPO_REV := 54cc0996633b726a1d01c7cec9e05816ef9b758e
REPO_DIR := vendor/ACE-Music-V1-Flash
PYTHON   := $(REPO_DIR)/.venv/bin/python

CAPTION ?= Warm jazz piano trio, brushed drums, upright bass, late night lounge
DURATION ?= 30
SEED ?= 42
BATCH_LYRICS ?= lyrics/ja.txt
PORT ?= 5182

# BF16 (量子化なし)、下書きモデルなし
MODEL_FLAGS := --backend mlx --models models --bits 16 --draft-text 0 --draft-music 0

# song で axes.toml の軸を選ぶ変数 (例: make song genre=city-pop voice=female-soft LYRICS=lyrics/ja.txt)
# 指定しなかった軸は SEED で決まる乱数で選ばれる。none を指定した軸は説明文に入れない
AXES := genre voice mood
COMPOSE_ARGS = $(foreach a,$(AXES),$(if $($(a)),--$(a) $($(a)))) --seed $(SEED)

.PHONY: setup download run song batch score site serve axes clean

# ACE Music のコードを固定したコミットで取得し、MLX 用の Python 環境を作る
setup: $(PYTHON)

$(REPO_DIR):
	git clone $(REPO_URL) $(REPO_DIR)
	git -C $(REPO_DIR) checkout $(REPO_REV)

$(PYTHON): | $(REPO_DIR)
	cd $(REPO_DIR) && uv sync --extra mlx

# BF16 の言語モデル (lm/) と DiT、デコーダだけを取得する。下書きモデル (drafter/) は取得しない
download:
	uvx --from huggingface_hub hf download ACE-Music/ACE-Music-V1-Flash \
		--local-dir models \
		--include config.json --include "lm/*" --include "dit/*" --include "decoder/*"

# BF16 (量子化なし)、下書きモデルなしで 1 曲生成する。結果は runs/<session>/music.wav
run: $(PYTHON)
	/usr/bin/time -l $(PYTHON) -m acemusic.generate \
		$(MODEL_FLAGS) \
		--caption "$(CAPTION)" $(if $(LYRICS),--lyrics "$$(cat $(LYRICS))") \
		--duration $(DURATION) --seed $(SEED) --out runs

# axes.toml の組み合わせから説明文を作って run する
song:
	$(MAKE) run CAPTION="$$(uv run --no-project compose.py $(COMPOSE_ARGS))"

# axes.toml の全組み合わせを、モデルを読み込んだまま続けて生成する。結果は runs/batch/
# 歌ありの組み合わせには全部 BATCH_LYRICS を渡す。LIMIT=N で先頭 N 通りだけ作る
batch: $(PYTHON)
	$(PYTHON) batch.py $(MODEL_FLAGS) \
		--lyrics $(BATCH_LYRICS) --duration $(DURATION) --seed $(SEED) --out runs/batch \
		$(if $(LIMIT),--limit $(LIMIT))

# きらきら星のメロディを固定した楽譜で、コード進行、歌詞、スタイルを切り替えて生成する。結果は runs/score/
score: $(PYTHON)
	$(PYTHON) score_demo.py $(MODEL_FLAGS) --duration $(DURATION) --seed $(SEED) --out runs/score \
		$(if $(LIMIT),--limit $(LIMIT))

# runs/batch の結果を MP3 に変換し、site/data.json を書く
site:
	uv run --no-project build_site.py

# site/ をローカルで開く (http://localhost:$(PORT)/)
serve:
	node serve.mjs site $(PORT)

# 軸と選べるキーの一覧
axes:
	@uv run --no-project compose.py --list

clean:
	rm -rf runs
