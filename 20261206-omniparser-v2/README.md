# OmniParser V2 を試す

[OmniParser](https://github.com/microsoft/OmniParser) は Microsoft の画面解析ツール。スクリーンショットを、操作できる要素 (icon) と文字 (text) の一覧に分解し、番号付きの枠を描いた画像を返す。LLM に座標を推測させる代わりに、番号で要素を選ばせるための前処理として使う。

ページ: https://pokutuna.github.io/scratch/20261206-omniparser-v2/

4 枚のスクショ (macOS の To-Do アプリ、macOS の設定画面、iPhone の買い物アプリ、iPhone のゲーム) を、検出モデルと OCR の組み合わせ 4 パターンで解析し、ページで見比べられるようにした。

| パターン | 検出モデル | OCR |
| --- | --- | --- |
| `v2-en` | V2 初版 (YOLOv8, `icon_detect`) | EasyOCR 英語 |
| `v3-en` | 現行 (YOLOv9-E, `icon_detect_v3`) | EasyOCR 英語 (上流の設定そのまま) |
| `v3-ja` | 現行 | EasyOCR 日本語 + 英語 |
| `v3-noocr` | 現行 | なし (全部の枠に Florence-2 で説明を付ける) |

## 仕組み

1. OCR (EasyOCR) で文字の枠と文字を取る
2. 検出モデルで操作できる領域の枠を取る
3. 2 つを重ね合わせる。検出した枠の中に OCR の文字があれば、その文字を要素の内容にする
4. 文字のない枠は 64×64 に切り抜き、Florence-2 をファインチューニングしたモデルで「Search function.」のような説明を付ける

2026年7月に検出モデルが YOLOv9-E に作り直され、検出モデルと説明モデルはどちらも MIT ライセンスになった (初版の YOLOv8 の検出モデルは AGPL)。

## 分かったこと

- 日本語の UI では OCR の言語指定が要る。上流は英語の OCR 固定で、日本語は「Tv6+_」のような文字列になる
- 操作できる要素の名前は、ほぼ OCR から来る。Florence-2 の説明は英語で粗く、「Home」「More options」のように当たるものもあるが「A blank space.」のような外れも多い
- ゲームの画面では、カードやキャラクターはほとんど要素として拾われない
- CPU / MPS で動かすと、上流のコードはキャプション用の 64×64 の切り抜きを 768×768 に拡大して入力する (CUDA のときだけ `do_resize=False` を渡している)。M1 Max (32 GB) で 1 枚に数分かかり swap があふれたので、`parse.py` で拡大しないようにした。直した後は 1 枚あたり OCR 3〜10 秒、検出と説明 1〜2 秒

## 実行

```
make download  # OmniParser のソース (vendor/) と重み (weights/, 約 1 GB) を取得する
make run       # site/images/ の全スクショを全パターンで解析し、site/results/ に出力する
```

- 解析済みの組み合わせは飛ばす。やり直すときは `site/results/<画像名>/` を消す
- `uv run python parse.py settings` のように画像名を渡すと、その画像だけを解析する
- キャプションは MPS があれば MPS で、なければ CPU で動かす。`CAPTION_DEVICE=cpu` で変えられる
- `parse.py` は上流の `util/utils.py` をそのまま import し、使わない PaddleOCR と Azure OpenAI を空のモジュールで置き換えている。OCR の枠が 0 個のときに落ちる上流のバグも、ここで回避している
