"""runs/batch の生成結果から site/ に公開用のファイルを作る。

- runs/batch/<name>/music.wav を ffmpeg で site/audio/<name>.mp3 に変換する (変換済みで新しければ飛ばす)
- axes.toml の軸、runs/batch/settings.json の設定、runs/batch/index.jsonl の各曲の結果を
  site/data.json にまとめる

    uv run --no-project build_site.py
"""

import json
import subprocess
from pathlib import Path

from compose import load_axes

ROOT = Path(__file__).parent
BATCH = ROOT / "runs" / "batch"
SITE = ROOT / "site"

# VBR 品質 4 (おおむね 165 kbps)。30 秒で 0.6 MB 前後になる
MP3_QUALITY = "4"


def latest_records() -> dict[str, dict]:
    """index.jsonl は追記なので、組み合わせごとに最後の完了した記録を使う"""
    records = {}
    for line in (BATCH / "index.jsonl").read_text(encoding="utf-8").splitlines():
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


def main():
    axes = load_axes()
    settings = json.loads((BATCH / "settings.json").read_text(encoding="utf-8"))
    records = latest_records()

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
    (SITE / "data.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )
    size = sum(p.stat().st_size for p in (SITE / "audio").glob("*.mp3"))
    print(f"{len(tracks)} tracks, audio {size / 2**20:.1f} MB -> {SITE}")


if __name__ == "__main__":
    main()
