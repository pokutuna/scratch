"""きらきら星のメロディと歌詞、女声を固定し、コード進行とスタイルを切り替えて生成する。

ACE Music の Python 環境 (vendor/ACE-Music-V1-Flash/.venv) で動かす。モデルの指定は
acemusic.generate と同じオプションを受け付ける。

    vendor/ACE-Music-V1-Flash/.venv/bin/python score_demo.py \
        --backend mlx --models models --bits 16 --draft-text 0 --draft-music 0 --out runs/score

楽譜 (ABC) はモデルが自分で書くときと同じ形にする。歌の声部 (V: Vocal) と楽器の声部 (V: Ins) を
4 小節ずつ交互に書き、コード名は歌の声部に付ける。歌詞は楽譜に入らず、別の入力として渡す。

1 曲ごとに <out>/<chords>_<style>/ にセッション、music.wav、score.abc を書き、
<out>/index.jsonl に追記する。music.wav がある組み合わせは飛ばす。
--print-score で楽譜を表示するだけにする (モデルは読み込まない)。
"""

import argparse
import itertools
import json
import time
from pathlib import Path

from compose import load_axes

HERE = Path(__file__).parent

# きらきら星 (フランス民謡)。4 分音符 1 つに 1 音節で、7 音節 × 6 フレーズ。L:1/16 なので 4 が 4 分音符
MELODY = [
    "c4c4g4g4", "a4a4g8", "f4f4e4e4", "d4d4c8",
    "g4g4f4f4", "e4e4d8", "g4g4f4f4", "e4e4d8",
    "c4c4g4g4", "a4a4g8", "f4f4e4e4", "d4d4c8",
]  # fmt: skip

# 小節ごとの (前半, 後半) のコード
CHORDS = {
    "original": [
        ("C", "C"), ("F", "C"), ("F", "C"), ("G", "C"),
        ("C", "F"), ("C", "G"), ("C", "F"), ("C", "G"),
        ("C", "C"), ("F", "C"), ("F", "C"), ("G", "C"),
    ],
    # パッヘルベルのカノンの進行 (C G Am Em F C F G) を半小節ずつ当てる
    "canon": [
        ("C", "G"), ("Am", "Em"), ("F", "C"), ("F", "G"),
        ("C", "G"), ("Am", "Em"), ("F", "C"), ("F", "G"),
        ("C", "G"), ("Am", "Em"), ("F", "C"), ("G", "C"),
    ],
    # 王道進行 (IV-V-iii-vi) を半小節ずつ当てる。Am で終わると暗いままなので、最後の小節だけ G C にする
    "oudou": [
        ("F", "G"), ("Em", "Am"), ("F", "G"), ("Em", "Am"),
        ("F", "G"), ("Em", "Am"), ("F", "G"), ("Em", "Am"),
        ("F", "G"), ("Em", "Am"), ("F", "G"), ("G", "C"),
    ],
    # 小室進行 (vi-IV-V-I) を 1 小節ずつ当てる。4 小節で 1 周し、C で区切りが付く
    "komuro": [
        ("Am", "Am"), ("F", "F"), ("G", "G"), ("C", "C"),
        ("Am", "Am"), ("F", "F"), ("G", "G"), ("C", "C"),
        ("Am", "Am"), ("F", "F"), ("G", "G"), ("C", "C"),
    ],
    # 丸の内進行 (IVmaj7-III7-vim7-v7-I7) を 1 小節ずつ当て、v7 と I7 で 1 小節を分ける
    "marunouchi": [
        ("Fmaj7", "Fmaj7"), ("E7", "E7"), ("Am7", "Am7"), ("Gm7", "C7"),
        ("Fmaj7", "Fmaj7"), ("E7", "E7"), ("Am7", "Am7"), ("Gm7", "C7"),
        ("Fmaj7", "Fmaj7"), ("E7", "E7"), ("Am7", "Am7"), ("Gm7", "C7"),
    ],
    # 7th のコードと ii-V に置き換える
    "jazz": [
        ("Cmaj7", "Am7"), ("Dm7", "G7"), ("Dm7", "Cmaj7"), ("G7", "C6"),
        ("Em7", "Dm7"), ("Cmaj7", "D7"), ("Em7", "Dm7"), ("Cmaj7", "G7"),
        ("Cmaj7", "A7"), ("Dm7", "G7"), ("Fmaj7", "Em7"), ("G7", "C6"),
    ],
}  # fmt: skip

# 声は全曲で axes.toml の voice の female-soft にする
VOICE = "female-soft"

# Jane Taylor の英語詞 (1806 年)
LYRICS = HERE / "lyrics/twinkle.txt"

# 説明文の先頭に置くスタイル。楽器とリズムがはっきり違うものを選ぶ。
# 似たもの (city-pop と synthwave、bossa-nova と lofi-hiphop など) は片方だけにする。
# chiptune と drum-and-bass は axes.toml の文だと、楽譜の 100 BPM に合わせてか、
# プランで lo-fi hip-hop に言い換えられたので、ジャンルの手がかりを増やした
STYLES = {
    "city-pop": "1980s Japanese city pop with a groovy, polished band sound",
    "bossa-nova": "Bossa nova with a gentle syncopated nylon-string groove",
    "chiptune": "Energetic 8-bit video game chiptune with bright square-wave leads, rapid arpeggios and crunchy noise-channel drums",
    "heavy-metal": "Heavy metal with chugging distorted guitars and double-kick drums",
    "reggae": "Roots reggae with offbeat guitar skanks and a deep, laid-back bassline",
    "orchestral": "Cinematic orchestral score with sweeping strings, brass and timpani",
    "honky-tonk": "Classic honky tonk country with a shuffling two-step rhythm",
    "drum-and-bass": "Hard-hitting drum and bass with frantic double-time breakbeats, a growling reese bassline and dark synth stabs",
}

TEMPO = 100  # 12 小節で 28.8 秒


def chorded(notes: str, chords: tuple[str, str]) -> str:
    """1 小節の音符にコード名を付ける。後半のコードは小節の 3 拍目 (16 分音符 8 個目) の前に置く"""
    first, second = chords
    if first == second:
        return f'"{first}"{notes}'
    # 3 拍目の位置を音価の合計で探す
    position = 0
    for index, char in enumerate(notes):
        if position == 8:
            return f'"{first}"{notes[:index]}"{second}"{notes[index:]}'
        if char.isdigit():
            position += int(char)
    raise ValueError(f"no beat 3 in {notes}")


def score(chords: str) -> str:
    """楽譜を組み立てる。メロディとコード名は歌の声部に置き、楽器の声部は休符にする"""
    lines = [
        "X:1",
        "T:Twinkle, Twinkle, Little Star",
        "M:4/4",
        "L:1/16",
        f"Q:1/4={TEMPO}",
        'V: Vocal clef=treble name="Vocal Melody" snm="Vocal"',
        'V: Ins clef=treble name="Ins Melody" snm="Inst."',
        "K:C",
        "% verse",
    ]
    for start in range(0, len(MELODY), 4):
        bars = range(start, start + 4)
        melody = [chorded(MELODY[i], CHORDS[chords][i]) for i in bars]
        lines += ["V: Vocal", "|".join(melody) + "|", "V: Ins", "Z4|"]
    return "\n".join(lines) + "\n"


def caption(axes: dict, style: str) -> str:
    return f"{STYLES[style]}. {axes['voice'][VOICE]}."


def combinations() -> list[dict]:
    return [dict(chords=c, style=s) for c, s in itertools.product(CHORDS, STYLES)]


def main():
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("--out", type=Path, default=Path("runs/score"))
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--duration", type=float, default=30)
    parser.add_argument(
        "--limit", type=int, help="先頭から N 通りだけ作る (動作確認用)"
    )
    parser.add_argument(
        "--print-score",
        metavar="CHORDS",
        choices=CHORDS,
        help="楽譜を表示して終わる",
    )
    known, rest = parser.parse_known_args()
    if known.print_score:
        print(score(known.print_score), end="")
        return
    generate(parser)


def generate(parser):
    from acemusic.audio_output import committed_pcm, write_wav
    from acemusic.backend import add_model_arguments, worker_commands
    from acemusic.host.logging_setup import configure, get_logger
    from acemusic.options import validate_options
    from acemusic.pipeline import Pipeline
    from acemusic.session import Session
    from acemusic.timeline import SAMPLE_RATE

    add_model_arguments(parser)
    args = parser.parse_args()
    configure("cli")
    log = get_logger("score")

    root = args.out.resolve()
    root.mkdir(parents=True, exist_ok=True)
    axes = load_axes()
    todo = combinations()[: args.limit]
    settings = dict(
        seed=args.seed,
        duration=args.duration,
        tempo=TEMPO,
        melody="Twinkle, Twinkle, Little Star",
        scores={c: score(c) for c in CHORDS},
        voice=axes["voice"][VOICE],
        lyrics=LYRICS.read_text(encoding="utf-8"),
    )
    (root / "settings.json").write_text(
        json.dumps(settings, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    pending = []
    for chosen in todo:
        name = "_".join(chosen.values())
        directory = root / name
        if (directory / "music.wav").exists():
            continue
        if directory.exists():
            directory.rename(root / f"{name}.incomplete-{int(time.time())}")
        pending.append((name, chosen))
    log.info("{} combinations, {} to generate", len(todo), len(pending))
    if not pending:
        return

    pipeline = Pipeline(worker_commands(args), root / "logs", quiet=True)
    try:
        for index, (name, chosen) in enumerate(pending, 1):
            text = caption(axes, chosen["style"])
            abc = score(chosen["chords"])
            options = validate_options(
                dict(
                    caption=text,
                    lyrics=LYRICS.read_text(encoding="utf-8"),
                    seed=args.seed,
                    duration=args.duration,
                    abc=True,
                    music=True,
                    score=abc,
                    sampler="ab3",
                    steps=15,
                    cfg_scale=1,
                    fixed_window=True,
                    streaming=True,
                )
            )
            log.info("[{}/{}] {}", index, len(pending), name)
            session = Session(root, options, name)
            started = time.perf_counter()
            try:
                pipeline.run(session)
            except Exception as error:
                log.exception("{} failed: {}", name, error)
                session.status = "error"
            seconds = time.perf_counter() - started
            record = dict(name=name, **chosen, caption=text, status=session.status)
            if session.status == "complete":
                audio = committed_pcm(session.pcm)
                write_wav(audio, session.directory / "music.wav")
                (session.directory / "score.abc").write_text(abc, encoding="utf-8")
                metadata = next(
                    (
                        e["metadata"]
                        for e in reversed(session.events)
                        if e["event"] == "metadata"
                    ),
                    {},
                )
                record.update(
                    seconds=round(seconds, 1),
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


if __name__ == "__main__":
    main()
