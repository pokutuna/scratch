# leanfran を Python / TypeScript / Go で試す

[leanfran](https://github.com/conao3/lean-leanfran) は、Lean 4 で書いて証明した定義をホスト言語のソースに埋め込み、そのホスト言語のコードにコンパイルするツール。逆方向に、ホスト言語で書いた関数を Lean に翻訳し、Lean の仕様と一致することを証明させることもできる。対応するホスト言語は Rust、Python、TypeScript、Clojure、PHP、Go、C、Java で、ここでは Python、TypeScript、Go の 3 つで同じ題材を動かして比べた。使ったのは leanfran v0.20.0 と Lean 4.35.0。

デモページ: https://pokutuna.github.io/scratch/20261217-leanfran/

```
20261217-leanfran/
├── python/         # uv のプロジェクト。src/demo/
├── typescript/     # pnpm のプロジェクト。src/
├── go/             # Go モジュール。demo/ と cmd/demo/
├── index.html      # デモページのソース (Vite)。web/ に main.ts と style.css
├── vite.config.js
└── site/           # デモページのビルド結果。手で編集しない
```

各ディレクトリに同じ内容の Lean ブロックがあり、次を定義している。

- `Range`: `lo ≤ hi` を証明フィールド `ok` に持つ構造体
- `clamp`: `Range` に値を収める関数と、結果が範囲内にある定理 `clamp_mem`
- `Shape` と `area`: 引数つきコンストラクタを持つ帰納型と、それを場合分けする関数
- `sumTo`: 1 から n までの和を再帰で書いた関数と、`2 * sumTo n = n * (n + 1)` の定理

Go と TypeScript のブロックには、uint64 版の仕様 `sumToU64` も足した (理由は後述)。

## セットアップ

Lean 4.35.0 の `lean` と `lake`、leanfran のコンパイラ (`leanfran` コマンド) を `PATH` に置く。

```sh
curl -fsSL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y --default-toolchain leanprover/lean4:v4.35.0
curl -fsSL https://github.com/conao3/lean-leanfran/releases/download/v0.20.0/install.sh | sh -s -- --version v0.20.0
```

ホスト言語側のパッケージ (PyPI の `leanfran`、npm の `leanfran`、Go の `github.com/conao3/leanfran-go`) はコンパイラと同じリリースのものを使う。バージョンが違うと `sync` は終了コード 255 で止まる。Go 側は Go 1.26 以降が必要。

各ディレクトリで同じ名前の make ターゲットを用意した。

| ターゲット | 内容 |
| --- | --- |
| `make sync` | Lean ブロックをビルドしてホスト言語のコードを生成する |
| `make check` | `sync` に加え、ホスト言語の関数を Lean に翻訳して `lean/Proofs/` の証明を検査し、`leanfran.lock` を書く |
| `make status` | Lean を使わずに、生成物と lock がソースに対して最新かを調べる |
| `make run` | デモを実行する |

生成されたコード、`leanfran.manifest.json`、`leanfran.lock` はコミットしてあるので、`make run` (と Go の `make test`) は Lean がなくても動く。TypeScript だけは先に `make install` (`pnpm install`) が要る。

## デモページ

`site/` は、TypeScript の生成コード (`typescript/src/_lean/`) と leanfran の実行時ライブラリを Vite でまとめた静的ページで、外部の CDN を使わない。次の 2 つを置いた。

- 1 から n までの和の 4 つの実装 (TypeScript の `fastSumTo` と `buggySumTo`、Go の `SumToU64Fast` と `SumToU64Naive`) を、Lean の仕様に対してブラウザでランダムテストする。仕様は生成コードの関数で、`sumTo` は証明済みの実装に置き換わっているので `leanSpecOf` で置き換える前の定義を使う。各実装の証明の状態は `typescript/leanfran.lock` と `go/leanfran.lock` から読む。入力を 0〜1000 の乱数にすると `SumToU64Naive` のあふれは見つからず、境界値を混ぜると見つかる
- `Range` と `clamp` の Lean と、生成された Python、TypeScript、Go の該当部分を並べる。TypeScript の生成コードはその場で動かせる

ブラウザで動かす部分には、leanfran のツールとは違うところがある。ランダムテストと反例の縮小はページ内で書いた簡易版で、leanfran の `checkModel` (fast-check を使い、Node の API に依存する) ではない。Go の 2 つの実装は `BigInt.asUintN(64, …)` で JS に写したもので、証明は Go の関数を翻訳したものに対して行った。また `typescript/src/verified.ts` が import する `leanfran/verify` は、Vite の設定で `model()` が関数を返すだけの `web/verify-shim.ts` に差し替えている。

TypeScript の生成コードを更新したら、ページを作り直す。

```sh
cd typescript && make check && cd ..
npm install
npx vite build   # site/ に出力する
```

## Lean からホスト言語へ

ホスト言語のソースに `lean("spec", "...")` (Go は `leanfran.Lean(...)`) の形で Lean のコードを書き、`leanfran --lang <言語> sync` を実行すると、Lean の定義がホスト言語の関数と型になる。

```python
from leanfran import lean

spec = lean("spec", r"""
structure Range where
  lo : Nat
  hi : Nat
  ok : lo ≤ hi

def clamp (r : Range) (x : Nat) : Nat :=
  if x < r.lo then r.lo else if r.hi < x then r.hi else x
...
""")
```

生成物は次のように使える。Python の出力 (`make run`) は次のとおり。

```
== Lean -> Python
clamp: [10, 15, 20]
Range(lo=5, hi=1): Value error, ok: lo ≤ hi does not hold
area: 12 25
json: {"rect":{"w":3,"h":4}}
```

### sync で起きること

`sync` は次の順に処理する。

1. ホスト言語側のツールがソースを読み、`lean(...)` の呼び出しを集める。Python は `python3 -m leanfran.cli scan`、TypeScript は npm パッケージの `dist/cli.js`、Go は `go tool leanfran-go` (`go/parser` と `go/types` を使う) がこれを担い、ブロックの文字列と位置を JSON で返す。
2. コンパイラが `.leanfran/<言語>/workspace/` に Lake のワークスペースを作り、各ブロックを `LeanPythonEmbed.demo.spec.spec` のような名前空間で包んだ `.lean` ファイルとして書き出して `lake build` する。定理の証明はここで検査され、失敗すると Lean のエラー位置をホスト言語のファイル上の位置に直して表示し、生成物を書き換えずに終了コード 254 で止まる。

   ```
   src/spec.ts:19:29: error: (lean block src/spec.ts:spec, Lean 14:28) omega could not prove the goal:
   ```

3. ビルドされたモジュールから Lean コンパイラの中間表現 (IR) を取り出し、ブロックの定義から呼ばれる関数を Lean の標準ライブラリまで含めてたどって、各言語のコードに書き写す。IR はすでに参照カウントの増減 (`inc` / `dec`) と、参照が 1 つのときにセルを使い回す `reset` / `reuse` を含んでいるので、生成コードもこれを実行時ライブラリの `lean_inc` / `lean_dec` などとして呼ぶ。配列の更新が参照 1 つのときにコピーなしで済むのはこのため。`Nat.add` のような、Lean では C で実装されている関数 (extern) は、C のシンボル名と同じ名前の関数を各言語の実行時ライブラリが実装している。
4. 生成した IR の関数の外側に、ホスト言語の値と Lean の値を変換する公開関数と型を生成する。
5. 生成物を書き込み、ブロックのハッシュを `leanfran.manifest.json` に記録する。

例として、`clamp` は Python では次の関数になる (`python/src/demo/_lean/demo__spec__spec.py`)。

```python
def l_LeanPythonEmbed_demo_spec_spec_clamp(x_1, x_2):
    x_3 = x_1.objs[0]
    x_4 = x_1.objs[1]
    x_5 = lean_nat_dec_lt(x_2, x_3)
    __t = x_5
    if __t == 0:
        x_6 = lean_nat_dec_lt(x_4, x_2)
        ...
```

`Range` は 2 フィールドのコンストラクタとして扱われ、証明フィールド `ok` は IR に現れない。Lean のコンパイラが命題 (`Prop`) の値を消すためで、定理 `clamp_mem` も生成コードには残らない。

実行時には、生成モジュールが埋め込まれたブロックのハッシュを持ち、ソース中の `lean(...)` の内容と比べる。ブロックを書き換えて `sync` を忘れると、Python と TypeScript では `LeanBlockStale` が送出され、Go ではパッケージの初期化で止まる。

### 証明フィールドは実行時の検査になる

`ok : lo ≤ hi` のような証明フィールドは IR から消えるが、Lean の値を作るときに成り立っていないと、Lean 側の定理の前提が崩れる。そこで leanfran は、証明フィールドの命題が `Decidable` なら、その判定関数を IR としてコンパイルし、ホスト言語の値を Lean に渡す境界で実行する。この例では `l_LeanPythonGen_Range_mk_ok__decide` (`lean_nat_dec_le` を呼ぶだけの関数) が生成される。

| 言語 | `Range` の型 | `lo=5, hi=1` を渡したとき |
| --- | --- | --- |
| Python | frozen な pydantic モデル | `ValidationError` (`ok: lo ≤ hi does not hold`) |
| TypeScript | `{ readonly lo: bigint; readonly hi: bigint }` と Standard Schema の `Range` | `Range["~standard"].validate(...)` が `issues` を返す。生成関数に渡すと例外 |
| Go | `struct { Lo, Hi *big.Int }` | `NewRange` / `Validate` が `error` を返す |

### 型の対応

同じ Lean の型が、言語ごとに次の型になる。

| Lean | Python | TypeScript | Go |
| --- | --- | --- | --- |
| `Nat` | `int` (0 以上の検査つき) | `bigint` | `*big.Int` |
| `UInt64` | `int` (範囲の検査つき) | `bigint` | `uint64` |
| 構造体 | pydantic モデル | readonly なオブジェクト | 構造体 |
| `Shape` (引数つきコンストラクタ) | 基底クラス `Shape` とサブクラス `Shape_square`、`Shape_rect` | `ctor` をタグにしたユニオン | sealed interface `Shape` と `ShapeSquare`、`ShapeRect` |

JSON の形は 3 言語とも Lean の `ToJson` の導出に合わせてあり、`rect 3 4` は `{"rect":{"w":3,"h":4}}` になる。

`Nat` を受け取る生成関数は、値を検査するので Go では `(*big.Int, error)` を返す。`uint64` だけを受け取る `SumToU64` は検査が不要なので `uint64` だけを返す。

## ホスト言語から Lean へ

逆方向では、ホスト言語で書いた関数に Lean の関数を仕様として結びつける。結びつけ方は言語ごとに違う。

```python
@model(refines=spec.sumTo)
def fast_sum_to(n: Nat) -> int:
    return n * (n + 1) // 2
```

```ts
export function fastSumTo(n: Nat): bigint {
  return (n * (n + 1n)) / 2n
}
model(fastSumTo, { refines: spec.sumTo })
```

```go
//leanfran:model refines=sumToU64
func SumToU64Fast(n uint64) uint64 {
	if n%2 == 0 {
		return (n / 2) * (n + 1)
	}
	return n * (n/2 + 1)
}
```

`refines=s` は「すべての引数で関数の値が `s` の値と等しい」という条件を表す。ほかに前提を与える `requires` と、結果についての条件を与える `ensures` がある。この 3 つの条件は、ランダムテストと証明の 2 つの方法で確かめられる。

### ランダムテスト

`check_model(f)` (Python、Hypothesis を使う)、`checkModel(f)` (TypeScript、fast-check を使う)、`sync` が生成する `leanfran_model_test.go` (Go、`go test`) は、引数の型から入力を生成し、ホスト言語の関数と Lean の仕様を生成コードで実行して比べる。食い違うと、入力を縮めて反例として報告する。各ディレクトリには、わざと間違えた実装を置いた。

```
# Python / TypeScript: ループの範囲を 1 つ間違えた buggySumTo
demo.verified:buggy_sum_to [refines]: mismatch (seed 1, run 1)
  input: n=1
  expected: 1, got: 0

# Go: n*(n+1) が 2^64 を超えてあふれる SumToU64Naive (make test は失敗するのが期待どおり)
example.com/leanfran-demo/demo.SumToU64Naive [refines]: mismatch (seed 1, run 2)
    input: n=40220516092029623
    expected: 9261369296210877636, got: 37997259356101828
```

Go の生成器は 2^32、2^53、2^63 付近などの境界値を混ぜて入力を作るので、小さい値だけでは出ないあふれも見つかる。

### 証明

`check` は、関数をホスト言語の構文木から Lean の `do` 記法の定義に翻訳し、条件ごとに「証明すべき命題」(obligation) を `abbrev` として生成する。Python の `fast_sum_to` は次のように翻訳される。

```lean
def LeanPythonModel.demo.verified.fast_sum_to (n : Nat) : Py.M Int := do
  let n : Int := n
  return (← Py.floordiv (n * (n + (1 : Int))) (2 : Int))

abbrev LeanPythonModel.demo.verified.fast_sum_to.obligation.refines : Prop :=
  ∀ (n : Nat), (LeanPythonModel.demo.verified.fast_sum_to n) = Except.ok ((sumTo n : Nat) : Int)
```

翻訳先は Lean の標準の演算ではなく、各言語の意味を写した Lean のライブラリ (`LeanPythonLib.Py`、`LeanTsLib`、`LeanGoLib.Go`) の関数になる。同じ「2 で割る」でも、言語によって定義が違う。

| 言語 | 式 | 翻訳先 | 意味 |
| --- | --- | --- | --- |
| Python | `a // b` | `Py.floordiv` | 0 除算なら `ZeroDivisionError`、それ以外は `Int.fdiv` (負の無限大方向への切り捨て) |
| TypeScript | `a / b` (bigint) | `Ts.bigDiv` | 0 除算なら `RangeError`、それ以外は `Int.tdiv` (0 方向への切り捨て) |
| Go | `a / b` (uint64) | `Go.div` | 0 除算なら失敗、それ以外は `UInt64` の除算。`*` と `+` は 2^64 で折り返す |

失敗しうる演算を含む関数は `Py.M` のような `Except` のモナドの値を返すので、obligation は `Except.ok (...)` との等式になる。利用者は `lean/Proofs/*.lean` に `<関数名>.proof.<条件名>` という名前で定理を書く。`check` はそれをビルドし、定理の型が obligation と一致するか、`sorry` や標準外の公理に依存していないかを調べて、`proved`、`sorry`、`missing`、`failed` などの状態を `leanfran.lock` に記録する。

```
demo.verified:buggy_sum_to [refines]: missing
demo.verified:fast_sum_to [refines]: proved
```

証明は 3 言語で次のようになった。

- Python と TypeScript の `fastSumTo` は、ブロックの定理 `two_mul_sumTo` から `2 * sumTo n = n * (n + 1)` を得て、除算を `simp` で展開すれば閉じる。`Int.fdiv` と `Int.tdiv` の違いは、割られる数が 0 以上なのでこの証明には効かない
- TypeScript の `clampTs` はブロックの型 `Range` を引数に取れる。2 つの `if` で場合分けし、`r.ok` を使って `omega` で閉じる。Python の `@model` は、ブロックが生成した型を引数の型に使うと翻訳できなかった (`unextracted`)。Python で構造体を渡すには、自分で書いた pydantic モデルを `lean(..., models=[...])` で Lean の構造体にする
- Go の翻訳器は `*big.Int` を扱わず、固定幅の整数だけを扱う。そこで uint64 版の仕様 `sumToU64 n = (n * (n + 1) / 2) % 2^64` を足して証明した。`n` が偶数なら先に 2 で割ってから、奇数なら `n / 2 + 1` を掛ける実装は途中で 2^64 を超えないので、`UInt64.toNat` で Nat に移して `n = 2k` と `n = 2k + 1` に分ければ示せる (`go/lean/Proofs/Verified.lean`)。TypeScript のブロックにも同じ `sumToU64` を足したのは、デモページでこの仕様をブラウザで評価するため

### 証明済みの実装で仕様を置き換える

`requires` のない `refines` が `proved` になると、次の `sync` から、生成コード中の仕様の呼び出しがホスト言語の実装の呼び出しに置き換わる。leanfran はワークスペースに次のような Lean ファイルを生成する。

```lean
@[extern "py:demo.verified#fast_sum_to"]
def LeanPythonCsimp.LeanPythonEmbed.demo.spec.spec.sumTo := @_root_.LeanPythonEmbed.demo.spec.spec.sumTo

@[csimp] theorem LeanPythonCsimp.LeanPythonEmbed.demo.spec.spec.sumTo.csimp :
    @_root_.LeanPythonEmbed.demo.spec.spec.sumTo = @LeanPythonCsimp.LeanPythonEmbed.demo.spec.spec.sumTo := rfl
```

`@[csimp]` は、Lean のコンパイラが IR を作るときに左辺の定数を右辺に置き換える指定。右辺は中身が仕様そのもので、`@[extern "py:..."]` だけが付いた別名なので、この補題自体は `rfl` で成り立つ。コンパイラはこの extern を C ではなくホスト言語の関数として扱い、生成コードでは値を変換してから `fast_sum_to` を呼ぶ関数になる。置き換えの正しさを保証しているのは `rfl` ではなく、`check` が検査した `fast_sum_to.proof.refines` で、leanfran は lock に `proved` が記録されているときだけこのファイルを生成する。

```python
def l_LeanPythonCsimp_LeanPythonEmbed_demo_spec_spec_sumTo(x_1):
    __f = lean_py_extern("demo.verified", "fast_sum_to")
    if __f is None:
        return l_LeanPythonEmbed_demo_spec_spec_sumTo___leanfran__spec(x_1)
    __a0 = _m.to_py(_B0, x_1)
    return _m.to_lean(_B0, __f(__a0), "fast_sum_to")
```

TypeScript では生成モジュールが `src/verified.ts` を import して呼び、Go では同じパッケージの `SumToU64Fast` を直接呼ぶ。置き換える前の Lean の定義も残っていて、ランダムテストは常にこちらと比べる。この違いは実行時間に出る。`sumTo` の IR は末尾再帰でないので、置き換える前は n 段の再帰になる。

```
# Python (実行時ライブラリが再帰の上限を 1,000,000 に上げている)
sumTo(100000) = 5000050000 (0.0 ms)
sumTo.spec(100000) = 5000050000 (38.8 ms)

# TypeScript
sumTo(100000): 5000050000n
leanSpecOf(sumTo)(100000): RangeError: Maximum call stack size exceeded
```

TypeScript では、ランダムテストが置き換える前の定義と比べるため、範囲を指定しないと大きな n で仕様の側がスタックあふれを起こし、`the spec failed` で失敗した。`checkModel` に `range: { min: 0n, max: 1000n }` を渡して避けている。Go の `sumToU64` は、境界値の 2^63 付近でも評価できるよう、再帰でなく閉じた式で書いた。

## 信頼しているもの

Lean の証明が保証するのは、翻訳された Lean の定義についての命題で、ホスト言語の関数そのものについてではない。ホスト言語の関数が仕様どおり動くという結論は、Lean のカーネルに加えて、次のものが正しいことに依存する。

- ホスト言語の関数を Lean に翻訳する翻訳器と、演算の意味を写した `Py` / `Ts` / `Go` のライブラリ
- Lean の IR をホスト言語に書き写す生成器と、`lean_*` 関数を実装した実行時ライブラリ
- ホスト言語の処理系

leanfran のリポジトリは、生成コードの実行結果を Lean の C バックエンドの実行結果と突き合わせるテストと、翻訳された演算をホスト言語の実行結果と境界値で比べるテストで、これらを確かめている。Python の証明は、引数が型注釈どおりの型であることも前提にしている (`int` の引数に `bool` を渡した場合などは範囲外)。
