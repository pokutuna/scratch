"""site/data/*.json から、1 つのコンテキスト行数での全データセット x 全モデルの一覧画像を描く。

usage: uv run python scripts/plot_overview.py [--size 100]
"""

import argparse
import base64
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

SITE = Path(__file__).resolve().parent.parent / "site"
# site/index.html の --c0..--c3 と同じ色
CLASS_RGB = (
    np.array([[47, 95, 179], [226, 125, 52], [62, 150, 92], [150, 88, 168]]) / 255
)


def decode(panel, grid):
    v = np.frombuffer(base64.b64decode(panel["grid"]), dtype=np.uint8).reshape(
        grid, grid
    )
    cls, conf = v >> 6, (v & 63) / 63
    a = (0.08 + 0.62 * conf)[..., None]
    return 1 + (CLASS_RGB[cls] - 1) * a


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--size", type=int, default=100)
    args = ap.parse_args()

    index = json.loads((SITE / "data" / "index.json").read_text())
    datasets = [
        json.loads((SITE / "data" / f"{d['key']}.json").read_text()) for d in index
    ]
    models = datasets[0]["models"]
    n = args.size

    fig, axes = plt.subplots(
        len(datasets),
        len(models),
        figsize=(1.8 * len(models), 1.8 * len(datasets)),
        squeeze=False,
    )
    for i, data in enumerate(datasets):
        x0, x1, y0, y1 = data["extent"]
        pts = np.array(data["points"]["x"][:n])
        lab = np.array(data["points"]["y"][:n])
        for j, m in enumerate(models):
            ax = axes[i, j]
            p = data["panels"][f"{m['key']}/{n}"]
            ax.imshow(
                decode(p, data["grid"]),
                origin="lower",
                extent=(x0, x1, y0, y1),
                aspect="auto",
            )
            ax.scatter(
                pts[:, 0],
                pts[:, 1],
                c=CLASS_RGB[lab],
                s=6,
                edgecolors="white",
                linewidths=0.4,
            )
            ax.set_xticks([])
            ax.set_yticks([])
            ax.set_xlim(x0, x1)
            ax.set_ylim(y0, y1)
            ax.text(
                0.03,
                0.03,
                f"{p['acc']:.3f}",
                transform=ax.transAxes,
                fontsize=7,
                bbox={"facecolor": "white", "alpha": 0.8, "pad": 1, "linewidth": 0},
            )
            if i == 0:
                ax.set_title(m["label"], fontsize=8)
            if j == 0:
                ax.set_ylabel(data["key"], fontsize=8)
    fig.suptitle(f"context = {n} rows (number = held-out accuracy)", fontsize=9)
    fig.tight_layout()
    out = SITE / "images" / f"overview-{n}.png"
    out.parent.mkdir(exist_ok=True)
    fig.savefig(out, dpi=110)
    print(out)


if __name__ == "__main__":
    main()
