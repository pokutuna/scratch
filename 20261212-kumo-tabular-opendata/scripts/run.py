"""公開データで Kumo Tabular に予測させ、正解と予測を site/data/<実験>.json に書き出す。

usage: uv run python scripts/run.py [--only tokyo citibike ...] [--size large]
"""

import argparse
import json
import time
from pathlib import Path

import numpy as np
import pandas as pd
from models import (
    SEED,
    kumo_classify,
    kumo_regress,
    lgbm_classify,
    lgbm_regress,
    tabpfn_classify,
    tabpfn_regress,
)

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = ROOT / "site" / "data"
SIZE = "large"


def r(a, d=2):
    """JSON に入れる数値の配列。NaN は null にする。"""
    a = np.asarray(a, dtype=np.float64)
    return [None if np.isnan(v) else round(float(v), d) for v in a]


def reg_metrics(y, pred, q=None, seconds=None):
    m = {"mae": round(float(np.mean(np.abs(y - pred))), 3)}
    if q is not None:
        m["coverage"] = round(float(np.mean((y >= q[0.1]) & (y <= q[0.9]))), 3)
    if seconds is not None:
        m["seconds"] = round(seconds, 2)
    return m


def save(key, payload):
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{key}.json").write_text(json.dumps(payload, ensure_ascii=False))
    print(f"wrote {key}", {k: v for k, v in payload.get("metrics", {}).items()})


def time_series(dates, y, kq, ks, tq, ts, lg, ls, extra=None):
    """時系列の図に渡すデータ。TabPFN は中央値の線だけを描く。"""
    series = {
        "x": [d.strftime("%Y-%m-%d") for d in dates],
        "actual": r(y),
        "kumo": {"q10": r(kq[0.1]), "q50": r(kq[0.5]), "q90": r(kq[0.9])},
        "tabpfn": r(tq[0.5]),
        "lgbm": r(lg),
    }
    metrics = {
        "kumo": reg_metrics(y, kq[0.5], kq, ks),
        "tabpfn": reg_metrics(y, tq[0.5], tq, ts),
        "lgbm": reg_metrics(y, lg, seconds=ls),
    }
    for name, pred in (extra or {}).items():
        series[name] = r(pred)
        metrics[name] = reg_metrics(y, pred)
    return series, metrics


# --- 1. 東京の明日の最高気温 ----------------------------------------------------


def weather():
    d = pd.read_csv(DATA / "weather_japan.csv", parse_dates=["date"])
    d["elev"] = pd.to_numeric(d["elev"], errors="coerce")
    return d


def tokyo():
    w = weather()
    d = w[w.stn == 476620].sort_values("date").set_index("date")
    d = d.asfreq("D")
    cols = ["temp_c", "max_c", "min_c", "dewp_c", "slp", "wdsp", "prcp_mm"]
    X = d[cols].add_prefix("today_")
    X["yesterday_max_c"] = d["max_c"].shift(1)
    doy = d.index.day_of_year
    X["doy_sin"] = np.sin(2 * np.pi * doy / 365.25)
    X["doy_cos"] = np.cos(2 * np.pi * doy / 365.25)
    y = d["max_c"].shift(-1).rename("tomorrow_max_c")
    df = X.join(y).dropna(subset=["tomorrow_max_c", "today_max_c"])
    ctx = df[df.index < "2023-01-01"]
    qry = df[df.index >= "2024-01-01"]
    F = list(X.columns)
    kq, ks = kumo_regress(ctx[F], ctx[y.name], qry[F], SIZE)
    tq, ts = tabpfn_regress(ctx[F], ctx[y.name], qry[F])
    lg, ls = lgbm_regress(ctx[F], ctx[y.name], qry[F])
    series, metrics = time_series(
        qry.index,
        qry[y.name].to_numpy(),
        kq,
        ks,
        tq,
        ts,
        lg,
        ls,
        {"persistence": qry["today_max_c"].to_numpy()},
    )
    save(
        "tokyo",
        {
            "key": "tokyo",
            "kind": "timeseries",
            "unit": "°C",
            "context_rows": len(ctx),
            "features": F,
            "series": series,
            "metrics": metrics,
        },
    )


# --- 2. 日本の観測所の気温を、ほかの観測所から当てる -----------------------------------


def japan_map():
    w = weather()
    days = {"2024-08-01": "2024 年 8 月 1 日", "2024-01-25": "2024 年 1 月 25 日"}
    out = {"key": "japan", "kind": "map", "unit": "°C", "days": []}
    rng = np.random.default_rng(SEED)
    for day, label in days.items():
        d = (
            w[(w.date == day) & w.max_c.notna()]
            .dropna(subset=["lat", "lon", "elev"])
            .reset_index(drop=True)
        )
        # 富士山 (標高 3,777 m) は必ず当てる側に入れる
        is_query = rng.random(len(d)) < 0.3
        is_query |= d.name.eq("FUJISAN").to_numpy()
        ctx, qry = d[~is_query], d[is_query]
        F = ["lat", "lon", "elev"]
        kq, ks = kumo_regress(ctx[F], ctx.max_c, qry[F], SIZE)
        tq, ts = tabpfn_regress(ctx[F], ctx.max_c, qry[F])
        lg, ls = lgbm_regress(ctx[F], ctx.max_c, qry[F])
        # 標高を使わない素朴な比較: 近い 5 観測所の距離の逆数で重み付け平均
        dist = np.hypot(
            qry.lat.to_numpy()[:, None] - ctx.lat.to_numpy()[None],
            (qry.lon.to_numpy()[:, None] - ctx.lon.to_numpy()[None])
            * np.cos(np.radians(36)),
        )
        nn = np.argsort(dist, 1)[:, :5]
        wgt = 1 / (np.take_along_axis(dist, nn, 1) + 1e-3)
        idw = (ctx.max_c.to_numpy()[nn] * wgt).sum(1) / wgt.sum(1)
        y = qry.max_c.to_numpy()
        out["days"].append(
            {
                "date": day,
                "label": label,
                "context": {
                    "name": ctx.name.tolist(),
                    "lat": r(ctx.lat, 3),
                    "lon": r(ctx.lon, 3),
                    "elev": r(ctx.elev, 0),
                    "actual": r(ctx.max_c, 1),
                },
                "query": {
                    "name": qry.name.tolist(),
                    "lat": r(qry.lat, 3),
                    "lon": r(qry.lon, 3),
                    "elev": r(qry.elev, 0),
                    "actual": r(y, 1),
                    "kumo": r(kq[0.5], 1),
                    "kumo_q10": r(kq[0.1], 1),
                    "kumo_q90": r(kq[0.9], 1),
                    "tabpfn": r(tq[0.5], 1),
                    "lgbm": r(lg, 1),
                    "idw": r(idw, 1),
                },
                "metrics": {
                    "kumo": reg_metrics(y, kq[0.5], kq, ks),
                    "tabpfn": reg_metrics(y, tq[0.5], tq, ts),
                    "lgbm": reg_metrics(y, lg, seconds=ls),
                    "idw": reg_metrics(y, idw),
                },
            }
        )
        print(day, out["days"][-1]["metrics"])
    out["metrics"] = out["days"][0]["metrics"]
    save("japan", out)


# --- 3, 4. ニューヨークのシェアサイクルの日別の利用回数 ---------------------------------


def citibike_frame():
    d = pd.read_csv(DATA / "citibike_daily.csv", parse_dates=["date"])
    d = d.sort_values("date").reset_index(drop=True)
    d["dow"] = d.date.dt.day_of_week
    d["doy"] = d.date.dt.day_of_year
    d["days_since_start"] = (d.date - d.date.min()).dt.days
    return d


def citibike():
    """日付をばらばらに分け、天気と曜日から利用回数を当てる。行数を変えて LightGBM と比べる。"""
    d = citibike_frame()
    F = [
        "dow",
        "doy",
        "days_since_start",
        "max_c",
        "min_c",
        "prcp_mm",
        "snow_depth_mm",
        "wdsp",
    ]
    rng = np.random.default_rng(SEED)
    perm = rng.permutation(len(d))
    qry = d.loc[np.sort(perm[:400])]
    pool = perm[400:]
    y = qry.trips.to_numpy()
    curve = []
    for n in [25, 50, 100, 200, 400, 800, len(pool)]:
        ctx = d.loc[pool[:n]]
        kq, ks = kumo_regress(ctx[F], ctx.trips, qry[F], SIZE)
        tq, ts = tabpfn_regress(ctx[F], ctx.trips, qry[F])
        lg, ls = lgbm_regress(ctx[F], ctx.trips, qry[F])
        curve.append(
            {
                "n": int(n),
                "kumo": reg_metrics(y, kq[0.5], kq, ks),
                "tabpfn": reg_metrics(y, tq[0.5], tq, ts),
                "lgbm": reg_metrics(y, lg, seconds=ls),
            }
        )
        print(curve[-1])
    # 最も大きいコンテキストでの予測を、時系列にも描く
    series, metrics = time_series(qry.date, y, kq, ks, tq, ts, lg, ls)
    save(
        "citibike",
        {
            "key": "citibike",
            "kind": "curve",
            "unit": "回",
            "features": F,
            "curve": curve,
            "series": series,
            "metrics": metrics,
        },
    )


def citibike_trend():
    """2016 年 9 月までをコンテキストにして、2017 年 4 月からの 1 年 2 か月を当てる。利用は年々増えている。"""
    d = citibike_frame()
    F = [
        "dow",
        "doy",
        "days_since_start",
        "max_c",
        "min_c",
        "prcp_mm",
        "snow_depth_mm",
        "wdsp",
    ]
    # 公開データには 2016 年 10 月から 2017 年 3 月までの記録がない
    ctx = d[d.date < "2016-10-01"]
    qry = d[d.date >= "2017-04-01"]
    kq, ks = kumo_regress(ctx[F], ctx.trips, qry[F], SIZE)
    tq, ts = tabpfn_regress(ctx[F], ctx.trips, qry[F])
    lg, ls = lgbm_regress(ctx[F], ctx.trips, qry[F])
    # 線形回帰 (外挿できる比較対象)
    from sklearn.linear_model import Ridge

    Xl = lambda t: np.column_stack(  # noqa: E731
        [
            t[F].fillna(0),
            np.eye(7)[t.dow],
            np.sin(2 * np.pi * t.doy / 365.25),
            np.cos(2 * np.pi * t.doy / 365.25),
        ]
    )
    lin = Ridge(alpha=1.0).fit(Xl(ctx), ctx.trips).predict(Xl(qry))
    series, metrics = time_series(
        qry.date, qry.trips.to_numpy(), kq, ks, tq, ts, lg, ls, {"linear": lin}
    )
    series["context"] = {
        "x": [x.strftime("%Y-%m-%d") for x in ctx.date],
        "actual": r(ctx.trips),
    }
    save(
        "citibike-trend",
        {
            "key": "citibike-trend",
            "kind": "timeseries",
            "unit": "回",
            "context_rows": len(ctx),
            "features": F,
            "series": series,
            "metrics": metrics,
        },
    )


# --- 5. アイオワ州の酒類の週ごとの販売本数 ---------------------------------------------


def iowa():
    d = pd.read_csv(DATA / "iowa_liquor_weekly.csv", parse_dates=["week"])
    d = d[d.week >= "2018-01-01"].sort_values(["category_name", "week"])
    d["week_of_year"] = d.week.dt.isocalendar().week.astype(int)
    d["year"] = d.week.dt.year
    d["category"] = d.category_name.astype("category")
    # 同じカテゴリの 52 週前の販売本数
    d["bottles_52w_ago"] = d.groupby("category_name").bottles.shift(52)
    F = [
        "category",
        "week_of_year",
        "year",
        "sales_days",
        "avg_price",
        "bottles_52w_ago",
    ]
    ctx = d[(d.week < "2024-01-01") & d.bottles_52w_ago.notna()]
    qry = d[d.week >= "2024-01-01"]
    Xk = lambda t: t[F].assign(category=t.category.astype(str))  # noqa: E731
    kq, ks = kumo_regress(Xk(ctx), ctx.bottles, Xk(qry), SIZE)
    tq, ts = tabpfn_regress(ctx[F], ctx.bottles, qry[F])
    lg, ls = lgbm_regress(ctx[F], ctx.bottles, qry[F])
    y = qry.bottles.to_numpy()
    cats = []
    for name in qry.category_name.unique():
        m = (qry.category_name == name).to_numpy()
        hist = d[
            (d.category_name == name)
            & (d.week >= "2023-01-01")
            & (d.week < "2024-01-01")
        ]
        cats.append(
            {
                "name": name,
                "series": {
                    "x": [x.strftime("%Y-%m-%d") for x in qry.week[m]],
                    "actual": r(y[m], 0),
                    "kumo": {
                        k: r(kq[lv][m], 0)
                        for k, lv in (("q10", 0.1), ("q50", 0.5), ("q90", 0.9))
                    },
                    "tabpfn": r(tq[0.5][m], 0),
                    "lgbm": r(lg[m], 0),
                    "last_year": r(qry.bottles_52w_ago[m], 0),
                    "context": {
                        "x": [x.strftime("%Y-%m-%d") for x in hist.week],
                        "actual": r(hist.bottles, 0),
                    },
                },
            }
        )
    save(
        "iowa",
        {
            "key": "iowa",
            "kind": "multi-timeseries",
            "unit": "本",
            "context_rows": len(ctx),
            "features": F,
            "categories": cats,
            "metrics": {
                "kumo": reg_metrics(y, kq[0.5], kq, ks),
                "tabpfn": reg_metrics(y, tq[0.5], tq, ts),
                "lgbm": reg_metrics(y, lg, seconds=ls),
                "last_year": reg_metrics(y, qry.bottles_52w_ago.to_numpy()),
            },
        },
    )


# --- 6. シカゴのタクシーの運賃 ----------------------------------------------------


def chicago():
    d = pd.read_csv(DATA / "chicago_taxi.csv", parse_dates=["trip_start_timestamp"])
    d = d[(d.fare < 200) & (d.trip_miles < 100)].reset_index(drop=True)
    d["hour"] = d.trip_start_timestamp.dt.hour
    d["dow"] = d.trip_start_timestamp.dt.day_of_week
    F = [
        "trip_miles",
        "trip_seconds",
        "pickup_community_area",
        "dropoff_community_area",
        "hour",
        "dow",
    ]
    rng = np.random.default_rng(SEED)
    perm = rng.permutation(len(d))
    ctx, qry = d.loc[perm[:2000]], d.loc[perm[2000:3500]]
    kq, ks = kumo_regress(ctx[F], ctx.fare, qry[F], SIZE)
    tq, ts = tabpfn_regress(ctx[F], ctx.fare, qry[F])
    lg, ls = lgbm_regress(ctx[F], ctx.fare, qry[F])
    lq10, _ = lgbm_regress(ctx[F], ctx.fare, qry[F], alpha=0.1)
    lq90, _ = lgbm_regress(ctx[F], ctx.fare, qry[F], alpha=0.9)
    y = qry.fare.to_numpy()
    m_l = reg_metrics(y, lg, {0.1: lq10, 0.9: lq90}, ls)
    save(
        "chicago",
        {
            "key": "chicago",
            "kind": "scatter",
            "unit": "ドル",
            "context_rows": len(ctx),
            "features": F,
            "points": {
                "miles": r(qry.trip_miles),
                "minutes": r(qry.trip_seconds / 60, 1),
                "actual": r(y),
                "kumo": r(kq[0.5]),
                "kumo_q10": r(kq[0.1]),
                "kumo_q90": r(kq[0.9]),
                "tabpfn": r(tq[0.5]),
                "lgbm": r(lg),
            },
            "metrics": {
                "kumo": reg_metrics(y, kq[0.5], kq, ks),
                "tabpfn": reg_metrics(y, tq[0.5], tq, ts),
                "lgbm": m_l,
            },
        },
    )


# --- 7. MLB の投手ごとの球種 ------------------------------------------------------


def baseball():
    d = pd.read_csv(DATA / "baseball_pitches.csv", parse_dates=["startTime"])
    d = d[~d.pitchType.isin(["IB", "PI"]) & d.pitchType.notna()]
    d = d.sort_values(
        ["startTime", "inningNumber", "atBatEventSequenceNumber", "pitcherPitchCount"]
    )
    d["vs_left"] = (d.hitterBatHand == "L").astype(int)
    F = ["pitchSpeed", "pitchZone", "balls", "strikes", "outs", "vs_left"]
    top = d.pitcherId.value_counts().index[:8]
    NCTX = 300
    pitchers = []
    rows = {"kumo": [], "tabpfn": [], "lgbm": [], "league": [], "majority": []}
    for pid in top:
        p = d[d.pitcherId == pid]
        ctx, qry = p.iloc[:NCTX], p.iloc[NCTX:]
        others = d[(d.pitcherId != pid) & ~d.pitcherId.isin(top)].sample(
            3000, random_state=SEED
        )
        y = qry.pitchType.to_numpy()
        kp, ks = kumo_classify(ctx[F], ctx.pitchType, qry[F], SIZE)
        tp, _ = tabpfn_classify(ctx[F], ctx.pitchType, qry[F])
        lp, _ = lgbm_classify(ctx[F], ctx.pitchType, qry[F])
        gp, gs = kumo_classify(others[F], others.pitchType, qry[F], SIZE)
        preds = {
            "kumo": kp.columns[kp.to_numpy().argmax(1)].to_numpy(),
            "tabpfn": tp.columns[tp.to_numpy().argmax(1)].to_numpy(),
            "lgbm": lp.columns[lp.to_numpy().argmax(1)].to_numpy(),
            "league": gp.columns[gp.to_numpy().argmax(1)].to_numpy(),
            # コンテキストで最も多い球種を毎回答える
            "majority": np.full(len(qry), ctx.pitchType.mode().iloc[0]),
        }
        acc = {k: round(float(np.mean(v == y)), 3) for k, v in preds.items()}
        for k in rows:
            rows[k].append(acc[k])
        types = p.pitchType.value_counts().index.tolist()
        # 球速の分布 (1 mph ごと) を、正解と Kumo の予測それぞれで球種ごとに数える
        bins = np.arange(
            np.floor(qry.pitchSpeed.min()), np.ceil(qry.pitchSpeed.max()) + 1
        )
        hist = lambda labels: {  # noqa: E731
            t: np.histogram(qry.pitchSpeed[labels == t], bins)[0].tolist()
            for t in types
        }
        pitchers.append(
            {
                "name": f"{p.pitcherFirstName.iloc[0]} {p.pitcherLastName.iloc[0]}",
                "hand": p.pitcherThrowHand.iloc[0],
                "context_rows": len(ctx),
                "query_rows": len(qry),
                "types": types,
                "type_names": {
                    t: p[p.pitchType == t].pitchTypeDescription.iloc[0] for t in types
                },
                "bins": bins.tolist(),
                "hist_actual": hist(y),
                "hist_kumo": hist(preds["kumo"]),
                "accuracy": acc,
                "seconds": round(ks, 2),
            }
        )
        print(pitchers[-1]["name"], acc)
    save(
        "baseball",
        {
            "key": "baseball",
            "kind": "class",
            "features": F,
            "pitchers": pitchers,
            "metrics": {
                k: {"accuracy": round(float(np.mean(v)), 3)} for k, v in rows.items()
            },
        },
    )


EXPERIMENTS = {
    "tokyo": tokyo,
    "japan": japan_map,
    "citibike": citibike,
    "citibike-trend": citibike_trend,
    "iowa": iowa,
    "chicago": chicago,
    "baseball": baseball,
}


def main():
    global SIZE
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", nargs="*", default=list(EXPERIMENTS))
    ap.add_argument("--size", default=SIZE)
    args = ap.parse_args()
    SIZE = args.size
    for key in args.only:
        t0 = time.perf_counter()
        EXPERIMENTS[key]()
        print(f"{key}: {time.perf_counter() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
