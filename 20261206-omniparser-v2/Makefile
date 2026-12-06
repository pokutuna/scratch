OMNIPARSER_REV := a25511420c0785b4d1b92c0809aabf29cbb01285
HF = uv run hf download microsoft/OmniParser-v2.0 --local-dir weights --include

.PHONY: download run

download: vendor/OmniParser weights/icon_detect_v3/model.pt weights/icon_detect/model.pt weights/icon_caption_florence/model.safetensors

vendor/OmniParser:
	git clone https://github.com/microsoft/OmniParser.git $@
	git -C $@ checkout $(OMNIPARSER_REV)

weights/icon_detect_v3/model.pt:
	$(HF) icon_detect_v3/model.pt

weights/icon_detect/model.pt:
	$(HF) "icon_detect/*"

weights/icon_caption_florence/model.safetensors:
	$(HF) "icon_caption/*"
	rm -rf weights/icon_caption_florence && mv weights/icon_caption weights/icon_caption_florence

# site/images の全スクショを全パターンで解析し、site/results/ に出力する
run: download
	uv run python parse.py
