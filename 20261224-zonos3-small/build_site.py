# /// script
# requires-python = ">=3.12"
# ///
"""runs/ と input/ の結果を site/ にまとめる。WAV は ffmpeg で MP3 に変換する。"""

import json
import re
import shutil
import subprocess
import tomllib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "site"


def convert(source: Path) -> None:
    target = SITE / "audio" / f"{source.stem}.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", source, "-c:a", "libmp3lame", "-q:a", "3", target], check=True)


def check_scripts(jobs: list[dict]) -> None:
    """生成したあとに config.toml の台本を変えると、ページの表記と音声がずれるので止める"""
    outputs = {job["id"]: job.get("output") for job in jobs}
    for job in jobs:
        if job["task"] != "tts":
            continue
        expected = outputs[job["script_from"]] if "script_from" in job else job["text"].strip()
        if job.get("strip_tags"):
            expected = re.sub(r"\s*\[[^\[\]]*\]\s*", "", expected)
        if job["script"] != expected:
            raise SystemExit(f"{job['id']}: 読ませた台本が config.toml と違う。runs/{job['id']}.json を消して作り直す")


def main() -> None:
    config = tomllib.loads((ROOT / "config.toml").read_text())
    jobs = []
    for job in config["jobs"]:
        result = ROOT / "runs" / f"{job['id']}.json"
        if result.exists():
            # 設定は config.toml、結果は runs/ から取る。混ぜると、古い記録の項目が設定を上書きする
            run = json.loads(result.read_text())
            jobs.append(job | {key: run[key] for key in ("output", "script", "seconds") if key in run})
    check_scripts(jobs)
    shutil.rmtree(SITE, ignore_errors=True)
    (SITE / "audio").mkdir(parents=True)
    generated = [ROOT / "runs" / f"{job['id']}.wav" for job in jobs if job["task"] == "tts"]
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(convert, [*(ROOT / "input").glob("*.wav"), *generated]))
    outputs = {job["id"]: job.get("output", "") for job in jobs}
    clips = {
        name: {**clip, "transcript": re.sub(r"\s*\[[^\[\]]*\]\s*", "", outputs[clip["transcript_from"]])}
        for name, clip in config["clips"].items()
    }
    data = {"clips": clips, "sections": config["sections"], "jobs": jobs}
    (SITE / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    shutil.copy(ROOT / "page.html", SITE / "index.html")


if __name__ == "__main__":
    main()
