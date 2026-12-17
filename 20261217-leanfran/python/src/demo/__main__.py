import time

from leanfran.verify import PropertyFailure, check_model
from pydantic import TypeAdapter, ValidationError

from .spec import spec
from .verified import buggy_sum_to, fast_sum_to

print("== Lean -> Python")
r = spec.Range(lo=10, hi=20)
print("clamp:", [spec.clamp(r, x) for x in (3, 15, 99)])
try:
    spec.Range(lo=5, hi=1)
except ValidationError as e:
    print("Range(lo=5, hi=1):", e.errors()[0]["msg"])
print("area:", spec.area(spec.Shape.rect(w=3, h=4)), spec.area(spec.Shape.square(side=5)))
print("json:", TypeAdapter(spec.Shape).dump_json(spec.Shape.rect(w=3, h=4)).decode())

print("== Python -> Lean")
# 証明済みの fast_sum_to が sumTo を置き換えている。sumTo.spec は置き換える前の Lean の定義
for name, f in (("sumTo", spec.sumTo), ("sumTo.spec", spec.sumTo.spec)):
    t = time.perf_counter()
    v = f(100_000)
    print(f"{name}(100000) = {v} ({(time.perf_counter() - t) * 1000:.1f} ms)")
check_model(fast_sum_to)
print("check_model(fast_sum_to): ok")
try:
    check_model(buggy_sum_to)
except PropertyFailure as e:
    print(e)
