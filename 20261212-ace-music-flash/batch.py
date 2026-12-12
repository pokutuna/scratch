"""axes.toml の全組み合わせを、モデルを 1 回だけ読み込んで続けて生成する。

ACE Music の Python 環境 (vendor/ACE-Music-V1-Flash/.venv) で動かす。モデルの指定は
acemusic.generate と同じオプションを受け付ける。

    vendor/ACE-Music-V1-Flash/.venv/bin/python batch.py \
        --backend mlx --models models --bits 16 --draft-text 0 --draft-music 0 \
        --lyrics lyrics/ja.txt --duration 30 --seed 42 --out runs/batch

1 曲ごとに <out>/<genre>_<voice>_<mood>/ に acemusic のセッション (music.wav など) を作り、
<out>/index.jsonl に組み合わせ、説明文、モデルが書いたプラン、所要時間を 1 行ずつ追記する。
music.wav がすでにある組み合わせは飛ばすので、途中で止めても続きから再開できる。
voice が instrumental の組み合わせには歌詞を渡さない。
"""

import argparse
import json
import subprocess
import time
from pathlib import Path

import acemusic
from acemusic.audio_output import committed_pcm, write_wav
from acemusic.backend import add_model_arguments, worker_commands
from acemusic.host.logging_setup import configure, get_logger
from acemusic.options import validate_options
from acemusic.pipeline import Pipeline
from acemusic.session import Session
from acemusic.timeline import SAMPLE_RATE

from compose import caption, combinations, load_axes

log = get_logger("batch")


def song_options(text: str, lyrics: str, seed: int, duration: float) -> dict:
    """acemusic.generate が 1 曲に渡すのと同じオプション (ABC 譜なし、ストリーミングあり)"""
    return validate_options(
        dict(
            caption=text,
            lyrics=lyrics,
            seed=seed,
            duration=duration,
            abc=False,
            music=True,
            score=None,
            sampler="ab3",
            steps=15,
            cfg_scale=1,
            fixed_window=True,
            streaming=True,
        )
    )


def write_settings(path: Path, args, lyrics: str):
    """全曲に共通する生成の設定を書く。site の表示に使う"""
    models = args.models.resolve()
    drafts = (args.draft_text, args.draft_music)
    drafter = (models / "drafter" / "config.json").is_file() and drafts != (0, 0)
    chip = subprocess.run(
        ["sysctl", "-n", "machdep.cpu.brand_string"], capture_output=True, text=True
    ).stdout.strip()
    memory = int(
        subprocess.run(
            ["sysctl", "-n", "hw.memsize"], capture_output=True, text=True
        ).stdout
        or 0
    )
    commit = subprocess.run(
        ["git", "-C", str(Path(acemusic.__file__).parent), "rev-parse", "HEAD"],
        capture_output=True,
        text=True,
    ).stdout.strip()
    settings = dict(
        model="ACE-Music/ACE-Music-V1-Flash",
        code_commit=commit,
        backend=args.backend,
        lm_precision="BF16" if args.bits == 16 else f"{args.bits or 4}-bit",
        drafter=drafter,
        seed=args.seed,
        duration=args.duration,
        sampler="ab3, 15 steps",
        lyrics_file=args.lyrics.name,
        lyrics=lyrics,
        machine=f"{chip}, {memory / 2**30:.0f} GB",
    )
    path.write_text(
        json.dumps(settings, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def event(session: Session, name: str) -> dict:
    return next((e for e in session.events if e["event"] == name), {})


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    add_model_arguments(parser)
    parser.add_argument("--out", type=Path, default=Path("runs/batch"))
    parser.add_argument(
        "--lyrics",
        type=Path,
        required=True,
        help="歌ありの組み合わせに渡す歌詞ファイル",
    )
    parser.add_argument("--duration", type=float, default=30)
    parser.add_argument(
        "--seed",
        type=int,
        default=42,
        help="全曲に同じシードを使い、軸の違いだけを比べる",
    )
    parser.add_argument(
        "--limit", type=int, help="先頭から N 通りだけ作る (動作確認用)"
    )
    args = parser.parse_args()

    configure("cli")
    root = args.out.resolve()
    root.mkdir(parents=True, exist_ok=True)
    lyrics = args.lyrics.read_text(encoding="utf-8")
    axes = load_axes()
    todo = combinations(axes)[: args.limit]

    write_settings(root / "settings.json", args, lyrics)

    pending = []
    for chosen in todo:
        name = "_".join(chosen.values())
        directory = root / name
        if (directory / "music.wav").exists():
            continue
        if directory.exists():
            # 途中で止まったセッションの残り。消さずに脇へ退けて作り直す
            directory.rename(root / f"{name}.incomplete-{int(time.time())}")
        pending.append((name, chosen))
    log.info("{} combinations, {} to generate", len(todo), len(pending))
    if not pending:
        return

    started = time.perf_counter()
    pipeline = Pipeline(worker_commands(args), root / "logs", quiet=True)
    log.info("models loaded in {:.1f} s", time.perf_counter() - started)
    try:
        for index, (name, chosen) in enumerate(pending, 1):
            text = caption(axes, chosen)
            words = "" if chosen.get("voice") == "instrumental" else lyrics
            log.info("[{}/{}] {}", index, len(pending), name)
            session = Session(
                root, song_options(text, words, args.seed, args.duration), name
            )
            song_started = time.perf_counter()
            try:
                pipeline.run(session)
            except Exception as error:
                # 1 曲の失敗で残りを止めない。落ちたワーカーは次の run が起動し直す
                log.exception("{} failed: {}", name, error)
                session.status = "error"
            seconds = time.perf_counter() - song_started
            record = dict(
                name=name,
                **chosen,
                caption=text,
                lyrics=bool(words),
                status=session.status,
            )
            if session.status == "complete":
                audio = committed_pcm(session.pcm)
                write_wav(audio, session.directory / "music.wav")
                metadata = event(session, "metadata").get("metadata", {})
                record.update(
                    seconds=round(seconds, 1),
                    first_audio=round(event(session, "first_pcm").get("elapsed", 0), 1),
                    audio_seconds=round(len(audio) / SAMPLE_RATE, 1),
                    plan={
                        k: metadata.get(k)
                        for k in (
                            "bpm",
                            "keyscale",
                            "timesignature",
                            "duration",
                            "language",
                        )
                    },
                    plan_caption=metadata.get("caption"),
                )
                log.success("{} done in {:.1f} s", name, seconds)
            else:
                log.error("{} {}", name, session.status)
            with (root / "index.jsonl").open("a", encoding="utf-8") as f:
                f.write(json.dumps(record, ensure_ascii=False) + "\n")
    finally:
        pipeline.close()
    log.info("all done in {:.1f} s", time.perf_counter() - started)


if __name__ == "__main__":
    main()
