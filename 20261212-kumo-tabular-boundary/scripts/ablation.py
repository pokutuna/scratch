"""前処理 (recipe) の数値列の変換を差し替えて、Kumo Tabular の決定境界がどう変わるかを描く。

三日月の 20 行をコンテキストにし、次の 4 通りで格子を予測する。

- 既定: 4 種類の変換をアンサンブルのメンバーに順番に割り当てる
- RankGaussian を除く: 残りの 3 種類を割り当てる
- RankGaussian だけ
- 変換なしだけ

usage: uv run python scripts/ablation.py [--size small]
"""

import argparse

import matplotlib.pyplot as plt
import numpy as np
import torch
from compute import DATASETS, GRID, SEED, SdmModel, moons
from matplotlib.colors import LinearSegmentedColormap
from plot_overview import CLASS_RGB, SITE

import sdm
import sdm.processing as sp


def recipe(options):
    """sdm/models/kumo/tabular/recipe.py の既定の recipe から、数値列の変換の候補だけを差し替えたもの。"""

    def numerical():
        return sp.Sequential(
            sp.Cast(torch.float64),
            sp.DropConstantColumns(),
            sp.Standardize(eps=1e-6),
            sp.Clip(-100.0, 100.0),
            sp.Choice(*options(), method="round_robin"),
            sp.ClipSigma(threshold=4.0, method="log"),
        )

    return sp.Recipe(
        features=[
            sp.StypeDispatch(numerical=[numerical(), sp.FlipSign()]),
            sp.ShuffleColumns(method="latin"),
            sp.SelectColumns(500, method="first"),
            sp.Cast(torch.float32),
        ],
        target=[
            sp.StypeDispatch(
                categorical=[
                    sp.AlignCategories(sort_by="value"),
                    sp.ShuffleCategories(method="shift"),
                ]
            )
        ],
        output=sp.TaskDispatch(classification=[sp.AverageEstimators(), sp.Softmax()]),
    )


VARIANTS = {
    "default (4 transforms)": None,
    "without RankGaussian": lambda: recipe(
        lambda: [
            sp.Identity(),
            sp.PowerTransform(),
            [sp.RobustScale(), sp.Clip(-3.0, 3.0, method="saturate")],
        ]
    ),
    "RankGaussian only": lambda: recipe(lambda: [sp.RankGaussian(max_knots=8192)]),
    "Identity only": lambda: recipe(lambda: [sp.Identity()]),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--size", default="large")
    ap.add_argument("--rows", type=int, default=20)
    ap.add_argument(
        "--device", default="mps" if torch.backends.mps.is_available() else "cpu"
    )
    args = ap.parse_args()

    X, y = moons(500, np.random.default_rng(SEED))
    X, y = X[: args.rows], y[: args.rows]
    x0, x1, y0, y1 = DATASETS["moons"][2]
    gx, gy = np.meshgrid(np.linspace(x0, x1, GRID), np.linspace(y0, y1, GRID))
    G = np.stack([gx.ravel(), gy.ravel()], 1)

    model = SdmModel(
        lambda d: sdm.models.KumoTabular(
            task="classification", size=args.size, device=d
        ),
        args.device,
    )
    cmap = LinearSegmentedColormap.from_list(
        "cls", [CLASS_RGB[0], (1, 1, 1), CLASS_RGB[1]]
    )

    fig, axes = plt.subplots(1, len(VARIANTS), figsize=(3.2 * len(VARIANTS), 3.4))
    for ax, (name, make) in zip(axes, VARIANTS.items()):
        model.recipe = make() if make else None
        p = model(X, y, G, 2)[:, 1]
        ax.imshow(
            p.reshape(GRID, GRID),
            origin="lower",
            extent=(x0, x1, y0, y1),
            cmap=cmap,
            vmin=0,
            vmax=1,
            aspect="auto",
        )
        ax.scatter(
            X[:, 0], X[:, 1], c=CLASS_RGB[y], s=28, edgecolors="white", linewidths=0.8
        )
        # コンテキストの点の、各軸での最小値と最大値
        for v in (X[:, 0].min(), X[:, 0].max()):
            ax.axvline(v, color="0.3", lw=0.6, ls=":")
        for v in (X[:, 1].min(), X[:, 1].max()):
            ax.axhline(v, color="0.3", lw=0.6, ls=":")
        ax.set_title(name, fontsize=10)
        ax.set_xticks([])
        ax.set_yticks([])
        print(name, flush=True)
    fig.suptitle(
        f"Kumo Tabular ({args.size}), moons, {args.rows} context rows. "
        "Dotted lines: min / max of the context on each axis",
        fontsize=9,
    )
    fig.tight_layout()
    out = SITE / "images" / "recipe-ablation.png"
    out.parent.mkdir(exist_ok=True)
    fig.savefig(out, dpi=110)
    print(out)


if __name__ == "__main__":
    main()
