PORT ?= 5185

.PHONY: download input run site serve

# 音声を input/<NAME>.wav (モノラル) に変換する (例: make input SRC=voice.aifc NAME=v4)
# 公式デモに付いている見本の声
download:
	mkdir -p input
	for v in english-thaddeus english-morgana french-gaspard german-liesel; do \
	  ffmpeg -v error -y -i "https://zyphra-zonos3-small.hf.space/voices/$$v" -ac 1 -ar 44100 -c:a pcm_s16le "input/$${v##*-}.wav" || exit 1; \
	done

input:
	mkdir -p input
	ffmpeg -v error -y -i "$(SRC)" -ac 1 -ar 44100 -c:a pcm_s16le "input/$(NAME).wav"

# 公式 Space で config.toml の条件を実行する。input/ の音声は Space に送られる
run:
	uv run generate.py

# 音声を MP3 に変換し、page.html と合わせて site/ に書く
site:
	uv run build_site.py

serve:
	python3 -m http.server $(PORT) --bind 127.0.0.1 -d site
