"""runs/batch と runs/score の生成結果から site/ に公開用のファイルを作る。

- runs/batch/<name>/music.wav を ffmpeg で site/audio/<name>.mp3 に変換する (変換済みで新しければ飛ばす)
- axes.toml の軸、runs/batch/settings.json の設定、runs/batch/index.jsonl の各曲の結果を
  site/data.json にまとめる
- runs/score (score_demo.py の結果) も同じように site/audio/score/ と site/score.json に書く

    uv run --no-project build_site.py
"""

import json
import subprocess
from pathlib import Path

import score_demo
from compose import load_axes

ROOT = Path(__file__).parent
BATCH = ROOT / "runs" / "batch"
SCORE = ROOT / "runs" / "score"
SITE = ROOT / "site"

# VBR 品質 4 (おおむね 165 kbps)。30 秒で 0.6 MB 前後になる
MP3_QUALITY = "4"


def latest_records(runs: Path) -> dict[str, dict]:
    """index.jsonl は追記なので、組み合わせごとに最後の完了した記録を使う"""
    records = {}
    index = runs / "index.jsonl"
    if not index.exists():
        return records
    for line in index.read_text(encoding="utf-8").splitlines():
        record = json.loads(line)
        if record.get("status") == "complete":
            records[record["name"]] = record
    return records


def to_mp3(source: Path, destination: Path):
    if destination.exists() and destination.stat().st_mtime >= source.stat().st_mtime:
        return
    destination.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-i",
            str(source),
            "-codec:a",
            "libmp3lame",
            "-q:a",
            MP3_QUALITY,
            str(destination),
        ],
        check=True,
    )


def write_json(path: Path, data: dict):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def build_batch(axes: dict) -> dict:
    settings = json.loads((BATCH / "settings.json").read_text(encoding="utf-8"))
    records = latest_records(BATCH)

    tracks = {}
    for name, record in records.items():
        audio = SITE / "audio" / f"{name}.mp3"
        to_mp3(BATCH / name / "music.wav", audio)
        tracks[name] = {**record, "audio": audio.relative_to(SITE).as_posix()}

    data = dict(
        settings=settings,
        axes={
            axis: [dict(key=key, text=text) for key, text in values.items()]
            for axis, values in axes.items()
        },
        tracks=tracks,
    )
    write_json(SITE / "data.json", data)
    print(f"data.json: {len(tracks)} tracks")
    return settings


def build_score(axes: dict, batch_settings: dict):
    """きらきら星の楽譜で作ったページ。軸はコード進行、スタイルの順"""
    settings = json.loads((SCORE / "settings.json").read_text(encoding="utf-8"))
    tracks = {}
    for name, record in latest_records(SCORE).items():
        audio = SITE / "audio" / "score" / f"{name}.mp3"
        to_mp3(SCORE / name / "music.wav", audio)
        tracks[name] = {**record, "audio": audio.relative_to(SITE).as_posix()}

    # 軸を変えて使わなくなった組み合わせの MP3 を消す
    for stale in (SITE / "audio" / "score").glob("*.mp3"):
        if stale.stem not in tracks:
            stale.unlink()

    common = ("model", "code_commit", "backend", "lm_precision", "drafter", "sampler", "machine")
    data = dict(
        settings={**{k: batch_settings[k] for k in common}, **settings},
        axes=dict(
            chords=[dict(key=key, text=None) for key in score_demo.CHORDS],
            style=[dict(key=key, text=text) for key, text in score_demo.STYLES.items()],
        ),
        # 説明文はスタイルの後に、全曲共通の声の文をつなぐ。コード進行は楽譜にだけ入る
        captionAxes=["style"],
        captionFixed=settings["voice"],
        tracks=tracks,
    )
    write_json(SITE / "score.json", data)
    print(f"score.json: {len(tracks)} tracks")


def main():
    axes = load_axes()
    batch_settings = build_batch(axes)
    if (SCORE / "settings.json").exists():
        build_score(axes, batch_settings)
    size = sum(p.stat().st_size for p in (SITE / "audio").rglob("*.mp3"))
    print(f"audio {size / 2**20:.1f} MB -> {SITE}")


if __name__ == "__main__":
    main()
