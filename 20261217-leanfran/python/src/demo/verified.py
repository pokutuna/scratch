"""Python で書いた実装を Lean の仕様に結びつける (逆方向)。

`leanfran --lang python check` がこの関数を Lean に翻訳し、lean/Proofs/ の証明を検査する。
`check_model` は同じ仕様に対するランダムテストを実行する。
"""

from leanfran.types import Nat
from leanfran.verify import model

from .spec import spec


@model(refines=spec.sumTo)
def fast_sum_to(n: Nat) -> int:
    """sumTo の O(1) 版。証明済みになると生成コード中の sumTo 呼び出しがこの関数に置き換わる。"""
    return n * (n + 1) // 2


@model(refines=spec.sumTo)
def buggy_sum_to(n: Nat) -> int:
    """ループの範囲を 1 つ間違えた版。証明は書けず、check_model が反例を見つける。"""
    total = 0
    for i in range(n):
        total += i
    return total
