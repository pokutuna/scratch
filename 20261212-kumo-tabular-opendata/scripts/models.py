"""Kumo Tabular と比較モデルを同じ形で呼ぶための薄いラッパー。

どのモデルも fit と predict を分けず、コンテキスト (学習データ) とクエリを一度に受け取る。
"""

import os
import time
import warnings

import numpy as np
import pandas as pd
import torch  # lightgbm より先に読み込む。逆の順だと TabPFN の推論が segfault する
import lightgbm  # noqa: F401, E402

import sdm

warnings.filterwarnings("ignore", category=FutureWarning)
warnings.filterwarnings("ignore", category=UserWarning)

DEVICE = "mps" if torch.backends.mps.is_available() else "cpu"
SEED = 0
_models = {}


def kumo(task, size="large"):
    key = (task, size)
    if key not in _models:
        _models[key] = sdm.models.KumoTabular(task=task, size=size, device=DEVICE)
    return _models[key]


def _tables(X_ctx, y_ctx, X_query, target_stype):
    ctx = X_ctx.reset_index(drop=True).assign(target=np.asarray(y_ctx))
    stypes = sdm.infer_stypes(ctx, overrides={"target": target_stype})
    feat = {k: v for k, v in stypes.items() if k != "target"}
    ct = sdm.TableTensor.from_pandas(ctx, stypes=stypes, device=DEVICE)
    qt = sdm.TableTensor.from_pandas(
        X_query.reset_index(drop=True), stypes=feat, device=DEVICE
    )
    return ct, qt


def _forward(model, ct, qt):
    with torch.no_grad():
        return model(
            x_context=ct.drop_columns("target"),
            y_context=ct[:, "target"],
            x_query=qt,
            num_estimators=8,
            generator=torch.Generator(device=DEVICE).manual_seed(SEED),
        )


def kumo_regress(X_ctx, y_ctx, X_query, size="large", levels=(0.1, 0.5, 0.9)):
    """分位点を返す。戻り値は {水準: [n_query]} と秒数。"""
    t0 = time.perf_counter()
    ct, qt = _tables(X_ctx, y_ctx, X_query, "numerical")
    out = _forward(kumo("regression", size), ct, qt)
    q = out.numerical.float().cpu().numpy()
    # 出力の列は "q001" から "q999" までの 999 個の分位点。順序は列名で決める
    names = list(out.columns[sdm.Stype.numerical])
    result = {lv: q[:, names.index(f"q{round(lv * 1000):03d}")] for lv in levels}
    return result, time.perf_counter() - t0


def kumo_classify(X_ctx, y_ctx, X_query, size="large"):
    """クラス確率の DataFrame (列はクラスのラベル) と秒数を返す。"""
    t0 = time.perf_counter()
    ct, qt = _tables(X_ctx, pd.Series(y_ctx).astype(str), X_query, "categorical")
    out = _forward(kumo("classification", size), ct, qt)
    p = out.numerical.float().cpu().numpy()
    cols = list(out.columns[sdm.Stype.numerical])
    return pd.DataFrame(p, columns=cols), time.perf_counter() - t0


def lgbm_regress(X_ctx, y_ctx, X_query, alpha=None):
    from lightgbm import LGBMRegressor

    t0 = time.perf_counter()
    params = dict(n_jobs=1, verbose=-1, random_state=SEED, min_child_samples=5)
    if alpha is not None:
        params |= dict(objective="quantile", alpha=alpha)
    m = LGBMRegressor(**params).fit(X_ctx, y_ctx)
    return m.predict(X_query), time.perf_counter() - t0


def lgbm_classify(X_ctx, y_ctx, X_query):
    from lightgbm import LGBMClassifier

    t0 = time.perf_counter()
    m = LGBMClassifier(
        n_jobs=1, verbose=-1, random_state=SEED, min_child_samples=5
    ).fit(X_ctx, pd.Series(y_ctx).astype(str))
    return pd.DataFrame(m.predict_proba(X_query), columns=m.classes_), (
        time.perf_counter() - t0
    )


# TabPFN は v2 の重みを使う。v2.5 以降は Prior Labs のアカウントでライセンスに同意し、
# TABPFN_TOKEN を設定しないと重みを取得できない。TABPFN_VERSION で切り替えられる
TABPFN_VERSION = os.environ.get("TABPFN_VERSION", "v2")
TABPFN_DEVICE = os.environ.get("TABPFN_DEVICE", DEVICE)


def _tabpfn(cls):
    from tabpfn.constants import ModelVersion

    return cls.create_default_for_version(
        ModelVersion(TABPFN_VERSION),
        device=TABPFN_DEVICE,
        random_state=SEED,
        ignore_pretraining_limits=True,
    )


def tabpfn_regress(X_ctx, y_ctx, X_query, levels=(0.1, 0.5, 0.9)):
    """分位点を返す。戻り値は {水準: [n_query]} と秒数。"""
    from tabpfn import TabPFNRegressor

    t0 = time.perf_counter()
    m = _tabpfn(TabPFNRegressor).fit(X_ctx, np.asarray(y_ctx, dtype=np.float64))
    q = m.predict(X_query, output_type="quantiles", quantiles=list(levels))
    return dict(zip(levels, q)), time.perf_counter() - t0


def tabpfn_classify(X_ctx, y_ctx, X_query):
    """クラス確率の DataFrame (列はクラスのラベル) と秒数を返す。"""
    from tabpfn import TabPFNClassifier

    t0 = time.perf_counter()
    m = _tabpfn(TabPFNClassifier).fit(X_ctx, pd.Series(y_ctx).astype(str))
    p = m.predict_proba(X_query)
    return pd.DataFrame(p, columns=m.classes_), time.perf_counter() - t0
