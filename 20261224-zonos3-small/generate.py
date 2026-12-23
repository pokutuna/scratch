# /// script
# requires-python = ">=3.12"
# ///
"""公式 Space (ZeroGPU) の API で、config.toml の jobs を実行して runs/ に書く。

結果がある条件は飛ばす。環境変数 HF_TOKEN を渡すと、そのアカウントの ZeroGPU 枠を使う。
"""

import base64
import json
import os
import re
import threading
import time
import tomllib
import urllib.error
import urllib.request
import uuid
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

URL = "https://zyphra-zonos3-small.hf.space/v1/chat/completions"
SAMPLE_RATE = 44100
SEED = 1
ROOT = Path(__file__).resolve().parent
RUNS = ROOT / "runs"
CLIENT = threading.local()  # 同じ ID の続けてのリクエストは、同じ GPU セッションで処理される


def post(task: str, content: object, options: dict | None = None, **extra) -> dict:
    body = {
        "model": "zonos3", "stream": False, "messages": [{"role": "user", "content": content}],
        "stage_params": {"preprocessing": {"task": task, **(options or {})}}, **extra,
    }
    if not hasattr(CLIENT, "id"):
        CLIENT.id = uuid.uuid4().hex
    headers = {"Content-Type": "application/json", "X-Zonos-Client": CLIENT.id}
    if token := os.environ.get("HF_TOKEN"):
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(URL, json.dumps(body).encode(), headers)
    try:
        with urllib.request.urlopen(request, timeout=300) as response:
            return json.load(response)["choices"][0]
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"HTTP {exc.code}: {exc.read().decode(errors='replace')[:500]}") from exc


def encode(clip: str) -> str:
    path = ROOT / "input" / f"{clip}.wav"
    if not path.exists():
        path = RUNS / f"{clip}.wav"
    return base64.b64encode(path.read_bytes()).decode()


def listen(job: dict) -> dict:
    content = [{"type": "input_audio", "input_audio": {"format": "wav", "data": encode(clip)}} for clip in job["clips"]]
    if job.get("text"):
        content.append({"type": "text", "text": job["text"]})
    options = {"target_language": job["target_language"]} if job["task"] == "translate" else {}
    choice = post(job["task"], content, options, max_tokens=1000)
    return {"output": choice["message"]["content"], "finish_reason": choice["finish_reason"]}


def output(job_id: str) -> str:
    return json.loads((RUNS / f"{job_id}.json").read_text())["output"]


def without_tags(text: str) -> str:
    return re.sub(r"\s*\[[^\[\]]*\]\s*", "", text)


def speak(job: dict) -> dict:
    script = output(job["script_from"]) if "script_from" in job else job["text"].strip()
    if job.get("strip_tags"):
        script = without_tags(script)
    options = {}
    if voices := job.get("voices"):
        options["references"] = [
            {"data": encode(clip), "media_type": "audio/wav", "speaker": i} for i, clip in enumerate(voices, 1)
        ]
        for reference, source in zip(options["references"], job.get("voice_texts_from", [])):
            reference["text"] = without_tags(output(source))
    if "reference_cfg" in job:
        options["reference_cfg"] = job["reference_cfg"]
    if description := job.get("description"):
        options["descriptions"] = [description]
    choice = post("tts", script, options, modalities=["text", "audio"], audio={"format": "pcm"}, seed=SEED)
    pcm = base64.b64decode(choice["message"]["audio"]["data"])
    with wave.open(str(RUNS / f"{job['id']}.wav"), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(SAMPLE_RATE)
        file.writeframes(pcm)
    return {"script": script, "seconds": round(len(pcm) / 2 / SAMPLE_RATE, 1), "finish_reason": choice["finish_reason"]}


def run(job: dict) -> bool:
    started = time.monotonic()
    try:
        result = speak(job) if job["task"] == "tts" else listen(job)
    except (OSError, RuntimeError) as exc:
        print(job["id"], "失敗:", exc, flush=True)
        return False
    elapsed = round(time.monotonic() - started, 1)
    (RUNS / f"{job['id']}.json").write_text(json.dumps({**result, "elapsed": elapsed}, ensure_ascii=False, indent=1))
    print(job["id"], f"{elapsed}s", result["finish_reason"], result.get("seconds", ""), flush=True)
    return True


def main() -> None:
    jobs = tomllib.loads((ROOT / "config.toml").read_text())["jobs"]
    RUNS.mkdir(exist_ok=True)
    todo = [job for job in jobs if not (RUNS / f"{job['id']}.json").exists()]
    # 聞き取りの出力は読み上げの台本になり、読み上げた音声は別の聞き取りに使う。前の段が終わってから次へ進む
    generated = {job["id"] for job in jobs if job["task"] == "tts"}
    speaking = [job for job in todo if job["task"] == "tts"]
    listening_back = [job for job in todo if generated & set(job.get("clips", []))]
    listening = [job for job in todo if job not in speaking and job not in listening_back]
    done = []
    with ThreadPoolExecutor(3) as pool:
        for stage in (listening, speaking, listening_back):
            done += list(pool.map(run, stage))
    raise SystemExit(0 if all(done) else 1)


if __name__ == "__main__":
    main()
