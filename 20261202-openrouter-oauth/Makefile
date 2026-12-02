PORT ?= 8000

# site/ をそのまま配信する。OAuth の callback_url は http://localhost:$(PORT)/ になる
serve:
	python3 -m http.server $(PORT) -d site

.PHONY: serve
