"""2 次元の合成データで、各モデルの決定境界と held-out の成績を計算し、site/data/ に書き出す。

usage: uv run python scripts/compute.py [--device mps] [--only moons,xor]
"""

import argparse
import base64
import json
import time
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
import torch
from lightgbm import LGBMClassifier
from sklearn.metrics import accuracy_score, log_loss
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

import sdm

# SVC(probability=True) は scikit-learn 1.9 で非推奨になったが、まだ使える
warnings.filterwarnings("ignore", message="The `probability` parameter", category=FutureWarning)

OUT = Path(__file__).resolve().parent.parent / "site" / "data"
GRID = 120  # 決定境界を描く格子の 1 辺の点数
SIZES = [20, 100, 500]  # コンテキスト (学習データ) の行数
NUM_TEST = 2000
SEED = 0


# --- データセット -----------------------------------------------------------
# 各関数は (n, rng) を受け取り、X [n, 2] と y [n] を返す。


def moons(n, rng):
    t = rng.uniform(0, np.pi, n)
    y = rng.integers(0, 2, n)
    x = np.where(y == 0, np.cos(t), 1 - np.cos(t))
    z = np.where(y == 0, np.sin(t), 0.5 - np.sin(t))
    X = np.stack([x, z], 1) + rng.normal(0, 0.2, (n, 2))
    return X, y


def circles(n, rng):
    y = rng.integers(0, 2, n)
    r = np.where(y == 0, 1.0, 0.5)
    t = rng.uniform(0, 2 * np.pi, n)
    X = np.stack([r * np.cos(t), r * np.sin(t)], 1) + rng.normal(0, 0.1, (n, 2))
    return X, y


def xor(n, rng):
    X = rng.uniform(-1, 1, (n, 2))
    y = ((X[:, 0] > 0) ^ (X[:, 1] > 0)).astype(int)
    return X, y


def spiral(n, rng):
    """3 本の腕の渦巻き。"""
    y = rng.integers(0, 3, n)
    r = rng.uniform(0.05, 1, n)
    t = 4 * r + y * 2 * np.pi / 3 + rng.normal(0, 0.15, n)
    X = np.stack([r * np.cos(t), r * np.sin(t)], 1)
    return X, y


def blobs(n, rng):
    """重なりのある 4 つの正規分布。ベイズ誤差が 0 ではない。"""
    centers = np.array([[-1, -1], [1, -1], [-1, 1], [1, 1]]) * 0.9
    y = rng.integers(0, 4, n)
    X = centers[y] + rng.normal(0, 0.6, (n, 2))
    return X, y


def checker(n, rng):
    """4x4 の市松模様。"""
    X = rng.uniform(-2, 2, (n, 2))
    y = ((np.floor(X[:, 0]) + np.floor(X[:, 1])) % 2).astype(int)
    return X, y


def label_noise(n, rng):
    """moons のラベルを 20% 反転させたもの。"""
    X, y = moons(n, rng)
    flip = rng.random(n) < 0.2
    return X, np.where(flip, 1 - y, y)


DATASETS = {
    "moons": (moons, "2 つの三日月", (-1.6, 2.6, -1.3, 1.8)),
    "circles": (circles, "同心円", (-1.6, 1.6, -1.6, 1.6)),
    "xor": (xor, "XOR", (-1.3, 1.3, -1.3, 1.3)),
    "spiral": (spiral, "3 本腕の渦巻き", (-1.2, 1.2, -1.2, 1.2)),
    "blobs": (blobs, "重なりのある 4 クラス", (-3, 3, -3, 3)),
    "checker": (checker, "4x4 の市松模様", (-2.3, 2.3, -2.3, 2.3)),
    "noisy-moons": (label_noise, "ラベルを 20% 反転した三日月", (-1.6, 2.6, -1.3, 1.8)),
}


# --- モデル ---------------------------------------------------------------
# 各モデルは fit_predict(X_ctx, y_ctx, X_query, num_classes) -> 確率 [n_query, num_classes]


class SdmModel:
    def __init__(self, factory, device):
        self.device = device
        self.model = factory(device)
        # None なら既定の前処理。scripts/ablation.py が差し替える
        self.recipe = None

    def __call__(self, X, y, Q, num_classes):
        dev = self.device
        ctx = pd.DataFrame({"x1": X[:, 0], "x2": X[:, 1], "target": y})
        stypes = sdm.infer_stypes(ctx, overrides={"target": "categorical"})
        feat = {k: v for k, v in stypes.items() if k != "target"}
        ct = sdm.TableTensor.from_pandas(ctx, stypes=stypes, device=dev)
        qt = sdm.TableTensor.from_pandas(
            pd.DataFrame({"x1": Q[:, 0], "x2": Q[:, 1]}), stypes=feat, device=dev
        )
        gen = torch.Generator(device=dev).manual_seed(SEED)
        with torch.no_grad():
            out = self.model(
                x_context=ct.drop_columns("target"),
                y_context=ct[:, "target"],
                x_query=qt,
                num_estimators=8,
                generator=gen,
                **({"recipe": self.recipe} if self.recipe is not None else {}),
            )
        p = out.numerical.float().cpu().numpy()
        # 出力の列はクラスのラベル (文字列) で、順序は決まっていない。
        # コンテキストに現れなかったクラスの列はないので 0 で埋める。
        full = np.zeros((len(Q), num_classes), dtype=np.float32)
        for j, name in enumerate(out.columns[sdm.Stype.numerical]):
            full[:, int(float(name))] = p[:, j]
        return full


class SklearnModel:
    def __init__(self, factory):
        self.factory = factory

    def __call__(self, X, y, Q, num_classes):
        full = np.zeros((len(Q), num_classes), dtype=np.float32)
        classes = np.unique(y)
        if len(classes) == 1:
            full[:, classes[0]] = 1
            return full
        model = self.factory(len(X)).fit(X, y)
        full[:, model.classes_] = model.predict_proba(Q)
        return full


def build_models(device):
    return {
        "kumo-large": (
            "Kumo Tabular (large)",
            SdmModel(
                lambda d: sdm.models.KumoTabular(
                    task="classification", size="large", device=d
                ),
                device,
            ),
        ),
        "kumo-small": (
            "Kumo Tabular (small)",
            SdmModel(
                lambda d: sdm.models.KumoTabular(
                    task="classification", size="small", device=d
                ),
                device,
            ),
        ),
        "tabiclv2": (
            "TabICLv2",
            SdmModel(
                lambda d: sdm.models.TabICLv2(task="classification", device=d), device
            ),
        ),
        "lightgbm": (
            "LightGBM",
            # 既定の min_child_samples=20 では 20 行のときに木が分岐しないので 5 にする。
            # macOS では torch を使った後に LightGBM を複数スレッドで動かすと
            # segfault するので n_jobs=1 にする
            SklearnModel(
                lambda n: LGBMClassifier(
                    min_child_samples=5, n_jobs=1, verbose=-1, random_state=SEED
                )
            ),
        ),
        "svm": (
            "SVM (RBF)",
            SklearnModel(
                lambda n: make_pipeline(
                    StandardScaler(), SVC(probability=True, random_state=SEED)
                )
            ),
        ),
        "knn": (
            "k-NN (k=5)",
            SklearnModel(
                lambda n: make_pipeline(StandardScaler(), KNeighborsClassifier(5))
            ),
        ),
    }


# --- 書き出し ---------------------------------------------------------------


def encode_grid(p):
    """格子の確率を 1 セル 1 byte にする。上位 2 bit がクラス、下位 6 bit が確信度。

    確信度は最大確率を 1/C..1 から 0..63 に線形に割り当てる。4 クラスまで。
    """
    c = p.shape[1]
    cls = p.argmax(1)
    conf = (p.max(1) - 1 / c) / (1 - 1 / c)
    q = np.clip(np.round(conf * 63), 0, 63).astype(np.uint8)
    return base64.b64encode(((cls.astype(np.uint8) << 6) | q).tobytes()).decode()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--device", default="mps" if torch.backends.mps.is_available() else "cpu"
    )
    ap.add_argument("--only", default="")
    args = ap.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    models = build_models(args.device)
    names = [k for k in DATASETS if not args.only or k in args.only.split(",")]

    for ds_key in names:
        gen_fn, title, (x0, x1, y0, y1) = DATASETS[ds_key]
        rng = np.random.default_rng(SEED)
        X_all, y_all = gen_fn(max(SIZES), rng)
        X_test, y_test = gen_fn(NUM_TEST, np.random.default_rng(SEED + 1))
        num_classes = int(max(y_all.max(), y_test.max()) + 1)

        gx, gy = np.meshgrid(np.linspace(x0, x1, GRID), np.linspace(y0, y1, GRID))
        G = np.stack([gx.ravel(), gy.ravel()], 1)

        result = {
            "key": ds_key,
            "title": title,
            "extent": [x0, x1, y0, y1],
            "grid": GRID,
            "num_classes": num_classes,
            "sizes": SIZES,
            "models": [{"key": k, "label": v[0]} for k, v in models.items()],
            # 小さいコンテキストは大きいものの先頭を使う (入れ子にして見比べやすくする)
            "points": {"x": np.round(X_all, 3).tolist(), "y": y_all.tolist()},
            "panels": {},
        }

        for n in SIZES:
            X, y = X_all[:n], y_all[:n]
            for m_key, (label, model) in models.items():
                Q = np.concatenate([G, X_test])
                t0 = time.perf_counter()
                p = model(X, y, Q, num_classes)
                elapsed = time.perf_counter() - t0
                pg, pt = p[: len(G)], p[len(G) :]
                acc = accuracy_score(y_test, pt.argmax(1))
                ll = log_loss(
                    y_test, np.clip(pt, 1e-6, 1), labels=list(range(num_classes))
                )
                result["panels"][f"{m_key}/{n}"] = {
                    "acc": round(float(acc), 4),
                    "logloss": round(float(ll), 4),
                    "seconds": round(elapsed, 3),
                    "grid": encode_grid(pg),
                }
                print(
                    f"{ds_key:12s} n={n:4d} {label:22s} acc={acc:.3f} logloss={ll:.3f} {elapsed:6.2f}s",
                    flush=True,
                )

        (OUT / f"{ds_key}.json").write_text(
            json.dumps(result, ensure_ascii=False, separators=(",", ":"))
        )

    index = [{"key": k, "title": DATASETS[k][1]} for k in DATASETS]
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
