"""axes.toml の軸から 1 つずつ選んで ACE Music の説明文 (caption) を組み立て、標準出力に書く。

指定しなかった軸は --seed で決まる乱数で選ぶ。none を指定した軸は説明文に入れない。
選んだキーは標準エラーに書くので、$(...) で説明文だけを受け取れる。

    uv run --no-project compose.py --genre city-pop --voice female-soft
    uv run --no-project compose.py --seed 3 --mood none
    uv run --no-project compose.py --list
"""

import argparse
import itertools
import random
import sys
import tomllib
from pathlib import Path

AXES_FILE = Path(__file__).with_name("axes.toml")


def load_axes(path: Path = AXES_FILE) -> dict[str, dict[str, str]]:
    """軸名から {キー: 説明文の断片} への辞書。軸の順は axes.toml に書いた順"""
    return tomllib.loads(path.read_text())


def caption(axes: dict, chosen: dict[str, str]) -> str:
    """選んだキーの断片を軸の順につなげる。none の軸は飛ばす"""
    return ". ".join(axes[axis][key] for axis, key in chosen.items() if key != "none") + "."


def combinations(axes: dict) -> list[dict[str, str]]:
    """全軸の全キーの組み合わせ"""
    return [dict(zip(axes, keys)) for keys in itertools.product(*axes.values())]


def main():
    axes = load_axes()
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for axis, values in axes.items():
        parser.add_argument(f"--{axis}", choices=[*values, "none"], help="省略すると乱数で選ぶ")
    parser.add_argument("--seed", type=int, help="指定しなかった軸を選ぶ乱数のシード")
    parser.add_argument("--list", action="store_true", help="軸と選べるキーを一覧する")
    args = parser.parse_args()

    if args.list:
        for axis, values in axes.items():
            print(f"{axis}: {' '.join(values)}")
        return

    rng = random.Random(args.seed)
    chosen = {axis: getattr(args, axis) or rng.choice(list(values)) for axis, values in axes.items()}
    print(" ".join(f"{axis}={key}" for axis, key in chosen.items()), file=sys.stderr)
    if chosen.get("voice") not in (None, "none", "instrumental"):
        print("note: 歌わせるには歌詞が要る (歌詞が空だとインストになる)", file=sys.stderr)
    print(caption(axes, chosen))


if __name__ == "__main__":
    main()
