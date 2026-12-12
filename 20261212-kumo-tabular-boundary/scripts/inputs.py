"""Kumo Tabular に渡す入力が、モデルの前でどう前処理されるかを site/data/inputs/ に書き出す。

compute.py と同じ seed と device で、ライブラリの既定の前処理 (recipe) だけを動かす。
アンサンブルの 8 メンバーそれぞれについて、次のものを記録する。

- 前処理後のコンテキストの座標
- 元の x1、x2 が、モデルが見る列 0、列 1 のどちらに、どの向きで入ったか
- 元の座標の値を変換後の値に写す曲線 (格子の 1 辺の 120 点)
- クラスのラベルをいくつずらしたか

usage: uv run python scripts/inputs.py [--device mps]
"""

import argparse
import json

import numpy as np
import pandas as pd
import torch
from compute import DATASETS, GRID, OUT, SEED, SIZES

import sdm
from sdm.processing.execution import RecipeExecution

NUM_MEMBERS = 8
# 既定の recipe は数値列の変換を 4 つの候補から round robin で選ぶ (sdm/models/kumo/tabular/recipe.py)
TRANSFORMS = ["変換なし", "PowerTransform", "RobustScale + 飽和", "RankGaussian"]


def to_table(df, stypes, device):
    return sdm.TableTensor.from_pandas(df, stypes=stypes, device=device)


def member_inputs(X, y, extent, device):
    ctx = pd.DataFrame({"x1": X[:, 0], "x2": X[:, 1], "target": y})
    stypes = sdm.infer_stypes(ctx, overrides={"target": "categorical"})
    feat = {k: v for k, v in stypes.items() if k != "target"}
    ct = to_table(ctx, stypes, device)

    rex = RecipeExecution(sdm.models.KumoTabular.default_recipe())
    gen = torch.Generator(device=device).manual_seed(SEED)
    members = rex.fit_transform(
        x=ct.drop_columns("target"),
        y=ct[:, "target"],
        num_members=NUM_MEMBERS,
        related_tables=None,
        generator=gen,
    )

    # 片方の軸だけを格子の範囲で動かしたクエリ。もう片方はコンテキストの中央値に固定する
    x0, x1, y0, y1 = extent
    line = {
        "x1": pd.DataFrame({"x1": np.linspace(x0, x1, GRID), "x2": np.median(X[:, 1])}),
        "x2": pd.DataFrame({"x1": np.median(X[:, 0]), "x2": np.linspace(y0, y1, GRID)}),
    }
    queries = {
        k: rex.transform(x=to_table(v, feat, device), related_tables=None)
        for k, v in line.items()
    }

    out = []
    for i, m in enumerate(members):
        mapping, curves = {}, {}
        for axis in ("x1", "x2"):
            v = queries[axis][i].x.numerical.float().cpu().numpy().astype(np.float64)  # [GRID, 2]
            col = int(np.argmax(v.std(0)))  # この軸を動かしたときに変わる列
            mapping[axis] = {"column": col, "flipped": bool(v[-1, col] < v[0, col])}
            curves[axis] = np.round(v[:, col], 3).tolist()
        codes = m.y.categorical.code.squeeze(-1).cpu().numpy()
        out.append(
            {
                "transform": TRANSFORMS[i % len(TRANSFORMS)],
                "mapping": mapping,
                "curves": curves,
                "context": np.round(m.x.numerical.float().cpu().numpy().astype(np.float64), 3).tolist(),
                "label_shift": int((codes[0] - y[0]) % (y.max() + 1))
                if len(codes)
                else 0,
            }
        )
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--device", default="mps" if torch.backends.mps.is_available() else "cpu"
    )
    args = ap.parse_args()

    out_dir = OUT / "inputs"
    out_dir.mkdir(parents=True, exist_ok=True)
    for key, (gen_fn, _, extent) in DATASETS.items():
        X_all, y_all = gen_fn(max(SIZES), np.random.default_rng(SEED))
        result = {
            str(n): member_inputs(X_all[:n], y_all[:n], extent, args.device)
            for n in SIZES
        }
        (out_dir / f"{key}.json").write_text(
            json.dumps(result, ensure_ascii=False, separators=(",", ":"))
        )
        print(key, flush=True)


if __name__ == "__main__":
    main()
