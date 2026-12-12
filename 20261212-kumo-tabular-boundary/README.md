# Kumo Tabular の決定境界ギャラリー

[NVIDIA Kumo Tabular](https://huggingface.co/nvidia/Kumo-Tabular) は表データの基盤モデルで、ラベル付きの行をコンテキストとして渡すと、学習せずに forward 1 回で新しい行のラベルを予測する (in-context learning)。事前学習には、ランダムな因果グラフから生成した人工の表だけを使っている ([紹介記事](https://huggingface.co/blog/nvidia/kumo-tabular))。

2 次元の合成データでこのモデルに平面上の格子を予測させ、どんな決定境界を引くかを、ほかのモデルと並べて描いた。

公開ページ: `site/index.html`

実際の公開データで予測させたものは [20261212-kumo-tabular-opendata](../20261212-kumo-tabular-opendata/) にある。

## 比べたもの

- データセット (7 種): 2 つの三日月、同心円、XOR、3 本腕の渦巻き、重なりのある 4 クラス、4x4 の市松模様、ラベルを 20% 反転した三日月
- コンテキスト (学習データ) の行数: 20、100、500。小さいものは大きいものの先頭の行
- モデル (6 種)
  - Kumo Tabular large (215M パラメータ) と small (27M)
  - TabICLv2 (同じライブラリに入っている、別の表データ基盤モデル)
  - LightGBM (`min_child_samples=5`、ほかは既定値)
  - SVM (RBF カーネル、既定値)
  - k-NN (k=5)
- 評価: 同じ分布から別に作った 2,000 点での正解率と log loss

基盤モデルは [structured-data-models](https://github.com/NVIDIA/structured-data-models) (`import sdm`) 0.3.0 の既定の前処理で、アンサンブル数 8、seed 0 で動かした。どのモデルもハイパーパラメータを探索していない。

## 実行

```sh
uv sync
uv run python scripts/compute.py              # site/data/*.json を書き出す
uv run python scripts/compute.py --only moons # データセットを絞る
uv run python scripts/inputs.py               # site/data/inputs/*.json (前処理の再現) を書き出す
uv run python scripts/ablation.py             # site/images/recipe-ablation.png を描く
uv run python scripts/plot_overview.py        # site/images/overview-100.png (README の図) を描く
python3 -m http.server -d site 8000           # http://localhost:8000 で見る
```

初回はモデルの重みを Hugging Face Hub から取得する (`~/.cache/huggingface/`)。Apple M1 Max の MPS で、全データセットの計算に約 20 分かかる。`--device cpu` でも動く。

- `scripts/inputs.py` は、モデルの前で行われる前処理 (`sdm.processing.execution.RecipeExecution`) を compute.py と同じ seed で再現し、8 メンバーそれぞれの変換後のコンテキストと、元の座標から変換後の値への対応を書き出す。ページの「モデルに渡した入力」がこれを描く
- `scripts/ablation.py` は、前処理の数値列の変換の候補だけを差し替えて (既定、RankGaussian を除く、RankGaussian だけ、変換なしだけ)、Kumo Tabular large の境界を描き比べる

`site/data/<データセット>.json` には、パネルごとに 120x120 の格子の予測を 1 セル 1 byte (上位 2 bit がクラス、下位 6 bit が確信度) にして base64 で入れている。

## Mac で動かすときの注意

- **MPS でも CPU でも動く。** ライブラリは CUDA 前提の作りだが、`device="mps"` をそのまま受け付けた。small で 1 万点の予測が MPS で約 3 秒、CPU で約 9 秒だった
- **LightGBM が segfault する。** torch を使った後に LightGBM を既定の複数スレッドで学習させると、exit code 139 で落ちる。torch と LightGBM がそれぞれ OpenMP を読み込むためと思われる。import の順序を変えても直らず、`n_jobs=1` にすると動いた
- **出力の列の順序が決まっていない。** 分類の出力 (`TableTensor`) の列はクラスのラベルの文字列で、同じ入力でも CPU では `('1', '0')`、MPS では `('0', '1')` の順だった。確率は列名でクラスに対応させる
- **アンサンブルは乱数を使う。** 同じ入力でも実行ごとに確率が少し変わるので、`generator=torch.Generator(device).manual_seed(0)` を渡して固定する

## 結果

コンテキスト 100 行のときの決定境界。左下の数字は評価用の 2,000 点での正解率。

![コンテキスト 100 行での、7 データセット × 6 モデルの決定境界](./site/images/overview-100.png)

- 20 行でも、三日月、同心円、渦巻きでは元の形に沿った滑らかな曲線を引き、正解率も 6 モデルで最も高いか 2 番目だった (20 行の図: [`site/images/overview-20.png`](./site/images/overview-20.png))
- 点の少ないところに軸に沿った筋や段差が出る。段差の多くは前処理の RankGaussian から来ていて、変換を差し替えると消える ([`site/images/recipe-ablation.png`](./site/images/recipe-ablation.png))。同じライブラリの TabICLv2 は筋がさらに強い
- large と small の差が大きかったのは市松模様だけ (100 行で 0.830 と 0.742)
- ラベルを 20% 反転した三日月では確信度を控えめに出し、500 行での log loss は SVM と同程度 (0.53 前後)。LightGBM と k-NN はノイズに合わせて区切り、log loss が悪い
- XOR のような軸に平行な境界は LightGBM が強い
- 16,400 点の予測に、MPS で large は 30〜60 秒、small は 7〜17 秒かかる
