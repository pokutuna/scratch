"""site/images の各スクショを、検出モデルと OCR の組み合わせ (パターン) ごとに OmniParser で解析する。

出力:
  site/results/<image>/<pattern>.webp  番号付きの枠を重ねた画像
  site/results/<image>/<pattern>.json  要素の一覧と処理時間
  site/results/index.json              画像とパターンの一覧
"""

import base64
import io
import json
import os
import sys
import time
import types
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "vendor/OmniParser"))

# util.utils は import 時に PaddleOCR と Azure OpenAI を読み込むが、どちらも使わないので空のモジュールで置き換える
for name, attr in (("paddleocr", "PaddleOCR"), ("openai", "AzureOpenAI")):
    stub = types.ModuleType(name)
    setattr(stub, attr, lambda **_: None)
    sys.modules[name] = stub

import easyocr  # noqa: E402
import torch  # noqa: E402
from PIL import Image  # noqa: E402

from util import utils  # noqa: E402

# transformers が実在するパッケージか調べるときに邪魔になるので、import し終えたら外す
for name in ("paddleocr", "openai"):
    del sys.modules[name]

# remove_overlap_new は OCR の枠が 0 個のとき、検出した枠を dict でなく座標のリストのまま返す (上流のバグ)。dict に包み直す
_remove_overlap_new = utils.remove_overlap_new


def _remove_overlap_new_fixed(boxes, iou_threshold, ocr_bbox=None):
    return [
        b if isinstance(b, dict) else {"type": "icon", "bbox": b, "interactivity": True, "content": None, "source": "box_yolo_content_yolo"}
        for b in _remove_overlap_new(boxes, iou_threshold, ocr_bbox)
    ]


utils.remove_overlap_new = _remove_overlap_new_fixed

class _NoResize:
    def __init__(self, processor):
        self.processor = processor

    def __call__(self, *args, **kwargs):
        return self.processor(*args, **{**kwargs, "do_resize": False})

    def __getattr__(self, name):
        return getattr(self.processor, name)


IMAGES = ROOT / "site/images"
OUT = ROOT / "site/results"
CAPTION_DEVICE = os.environ.get(
    "CAPTION_DEVICE", "mps" if torch.backends.mps.is_available() else "cpu"
)

PATTERNS = [
    {
        "id": "v2-ja",
        "label": "V2 初版の検出 (YOLOv8) + 日本語 OCR",
        "detector": "icon_detect",
        "ocr": ["ja", "en"],
    },
    {
        "id": "v3-en",
        "label": "現行の検出 (YOLOv9-E) + 英語 OCR",
        "detector": "icon_detect_v3",
        "ocr": ["en"],
    },
    {
        "id": "v3-ja",
        "label": "現行の検出 (YOLOv9-E) + 日本語 OCR",
        "detector": "icon_detect_v3",
        "ocr": ["ja", "en"],
    },
    {
        "id": "v3-noocr",
        "label": "現行の検出 (YOLOv9-E) のみ、OCR なし",
        "detector": "icon_detect_v3",
        "ocr": None,
    },
]

BOX_THRESHOLD = 0.05  # gradio_demo.py の既定値


def main():
    targets = sys.argv[1:]
    images = sorted(
        p for p in IMAGES.iterdir() if p.suffix in {".png", ".webp", ".jpg"}
    )
    if targets:
        images = [p for p in images if p.stem in targets]

    print(f"caption device: {CAPTION_DEVICE}")
    # cpu 以外を渡すと float16 で読まれ、MPS では入力 (float32) と型が合わないので、cpu で読んでから移す
    caption = utils.get_caption_model_processor(
        "florence2", str(ROOT / "weights/icon_caption_florence"), device="cpu"
    )
    caption["model"].to(CAPTION_DEVICE)
    # get_parsed_content_icon は CUDA のときだけ do_resize=False を渡す。それ以外では 64x64 の切り抜きが
    # 768x768 に拡大されてメモリと時間を食うので、どのデバイスでも 64x64 のまま入力する
    caption["processor"] = _NoResize(caption["processor"])
    detectors = {
        name: utils.get_yolo_model(str(ROOT / f"weights/{name}/model.pt"), device="cpu")
        for name in {p["detector"] for p in PATTERNS}
    }
    readers = {}

    index = {
        "patterns": [{k: p[k] for k in ("id", "label")} for p in PATTERNS],
        "images": [],
    }
    for path in images:
        image = Image.open(path).convert("RGB")
        w, h = image.size
        index["images"].append(
            {"id": path.stem, "src": f"images/{path.name}", "width": w, "height": h}
        )
        (OUT / path.stem).mkdir(parents=True, exist_ok=True)

        ratio = max(w, h) / 3200
        draw_bbox_config = {
            "text_scale": 0.8 * ratio,
            "text_thickness": max(int(2 * ratio), 1),
            "text_padding": max(int(3 * ratio), 1),
            "thickness": max(int(3 * ratio), 1),
        }

        for pattern in PATTERNS:
            # 解析済みの組み合わせは飛ばす。やり直すときは site/results/<image>/ を消す
            if (OUT / path.stem / f"{pattern['id']}.json").exists():
                continue
            t0 = time.time()
            if pattern["ocr"]:
                key = tuple(pattern["ocr"])
                if key not in readers:
                    readers[key] = easyocr.Reader(list(key), gpu=False)
                utils.reader = readers[key]
                (ocr_text, ocr_bbox), _ = utils.check_ocr_box(
                    image,
                    display_img=False,
                    output_bb_format="xyxy",
                    easyocr_args={"text_threshold": 0.8},
                )
            else:
                # 空のリストを渡すと get_som_labeled_img が落ちるので、面積 0 の枠を 1 つ渡す (要素からは除かれる)
                ocr_text, ocr_bbox = [""], [[0, 0, 0, 0]]
            t1 = time.time()

            labeled_b64, _, elements = utils.get_som_labeled_img(
                image,
                detectors[pattern["detector"]],
                BOX_TRESHOLD=BOX_THRESHOLD,
                output_coord_in_ratio=True,
                ocr_bbox=ocr_bbox,
                draw_bbox_config=draw_bbox_config,
                caption_model_processor=caption,
                ocr_text=ocr_text,
                use_local_semantics=True,
                iou_threshold=0.7,
                scale_img=False,
                batch_size=64,
            )
            t2 = time.time()

            Image.open(io.BytesIO(base64.b64decode(labeled_b64))).save(
                OUT / path.stem / f"{pattern['id']}.webp", quality=80
            )
            result = {
                "image": path.stem,
                "pattern": pattern["id"],
                "seconds": {"ocr": round(t1 - t0, 2), "parse": round(t2 - t1, 2)},
                "elements": [
                    {
                        "id": i,
                        "type": e["type"],
                        "interactivity": e["interactivity"],
                        "content": e["content"],
                        "source": e.get("source"),
                        "bbox": [round(float(v), 4) for v in e["bbox"]],
                    }
                    for i, e in enumerate(elements)
                ],
            }
            (OUT / path.stem / f"{pattern['id']}.json").write_text(
                json.dumps(result, ensure_ascii=False, indent=1)
            )
            print(
                f"{path.stem} {pattern['id']}: {len(elements)} elements, ocr {t1 - t0:.1f}s, parse {t2 - t1:.1f}s"
            )

    if not targets:
        (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
