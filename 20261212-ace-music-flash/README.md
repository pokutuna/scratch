# ACE Music v1 Flash を BF16 で動かす

[ACE Music v1 Flash](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash) は、説明文と歌詞から歌入りの曲を作るオープンウェイトの音楽生成モデル。Qwen3.5 2B を looped transformer にした言語モデル、2B の DiT、音声デコーダの 3 つを順に動かす。

このエントリでは、Apple silicon の Mac (MLX) で言語モデルを量子化せずに BF16 のまま、下書きモデル (DSpark drafter) なしで動かす。説明文はジャンル、声、雰囲気の軸から組み合わせて作る。

## セットアップ

```sh
make setup     # vendor/ にコードを固定したコミットで clone し、uv sync --extra mlx
make download  # models/ に lm/ (BF16)、dit/、decoder/ を取得する (約 10 GB)。drafter/ は取得しない
```

公式のワンライナーと `acemusic` コマンド (Rust 製の service) は使わず、Python パッケージの `python -m acemusic.generate` を直接呼ぶ。

## 実行

```sh
make axes   # 軸と選べるキーの一覧
make song genre=city-pop voice=female-soft mood=euphoric LYRICS=lyrics/ja.txt
make song genre=post-rock voice=instrumental mood=melancholic
make run CAPTION="説明文を直接書く場合"
```

- 結果は `runs/<session>/music.wav` に出る
- 指定しなかった軸は `SEED` (既定 42) で決まる乱数で選ばれる。`none` を指定した軸は説明文に入らない
- 長さは `DURATION` (既定 30 秒)。歌詞が空だとインストになるので、歌わせるときは `LYRICS` を渡す
- `./memwatch.sh` を別のターミナルで動かすと、モデルのプロセスのメモリ (Metal の確保分を含む) の最大値を測れる

### 量子化と下書きモデルを止める指定

`make run` は `--bits 16 --draft-text 0 --draft-music 0` を付けている。

- MLX の既定は `--bits 4` で、読み込み時に言語モデルと DiT のテキストエンコーダを 4-bit に量子化する。`--bits 16` にするとどちらも BF16 のまま動く。ログに `weight_precision: 'BF16'` と出る
- 下書きモデルは `models/drafter/config.json` がなければ読み込まれない。`--draft-* 0` は念のための指定

## 説明文の軸

[axes.toml](axes.toml) の軸から 1 つずつ選び、ガイド ([PROMPTING.md](https://github.com/ACE-Music/ACE-Music-V1-Flash/blob/main/docs/PROMPTING.md)) で効きやすいとされる順につなげる。値は聴いて分かる音の描写にしている。

| 軸 | キー |
| --- | --- |
| genre | city-pop, bossa-nova, chiptune, post-rock |
| voice | instrumental, female-soft, male-tenor |
| mood | euphoric, melancholic, eerie |

全部で 4 × 3 × 3 = 36 通り。雰囲気は明るい (euphoric) と暗い (melancholic) に、感情の向きとは別の路線として不気味 (eerie) を足した。楽器 (`instruments`) と音作り (`production`) の軸、ほかの値はコメントにして残してある。歌詞は [lyrics/](lyrics/) に、30 秒に収まる長さ (Verse と Chorus 1 つずつ) で日本語と英語を置いた。

## 一括生成

```sh
make batch           # 36 通りを全部作る。結果は runs/batch/
make batch LIMIT=2   # 先頭 2 通りだけ作る (動作確認用)
```

[batch.py](batch.py) は `acemusic.pipeline.Pipeline` を 1 つだけ作り、モデルを読み込んだまま組み合わせを順に生成する。

- 全曲で同じシード (`SEED`) を使い、軸の違いだけを比べられるようにする
- 歌ありの組み合わせには全部 `BATCH_LYRICS` (既定 `lyrics/ja.txt`) を渡す。`instrumental` には歌詞を渡さない
- 1 曲ごとに `runs/batch/<genre>_<voice>_<mood>/music.wav` を書き、`runs/batch/index.jsonl` に説明文、モデルのプラン、所要時間を 1 行ずつ追記する。共通の設定は `runs/batch/settings.json` に書く
- `music.wav` がある組み合わせは飛ばすので、止めても続きから作れる

## きらきら星の楽譜で作る

```sh
make score           # 48 通りを作る。結果は runs/score/
make score LIMIT=2   # 先頭 2 通りだけ作る (動作確認用)
```

ACE Music v1 Flash は `--abc` を付けると、音楽トークンの前に ABC 記法の楽譜を書く。`score` に楽譜を渡すと、言語モデルは楽譜を書く代わりに渡した楽譜に従う。プランの BPM、キー、拍子は楽譜の `Q:`、`K:`、`M:` から入る。

[score_demo.py](score_demo.py) は、きらきら星 (フランス民謡) の楽譜を組み立てて渡し、メロディ、歌詞、声を固定したまま、コード進行とスタイルを切り替えて生成する。6 × 8 = 48 通り。

- 歌詞は Jane Taylor の英語詞 (1806 年) の 1 番 ([lyrics/twinkle.txt](lyrics/twinkle.txt))。日本語でよく歌われる詞は著作権が残っているので使わない
- 声は全曲で [axes.toml](axes.toml) の female-soft の文を説明文の最後に付ける
- シードは全曲で 42

| 軸 | キー | 中身 |
| --- | --- | --- |
| chords | original, canon, oudou, komuro, marunouchi, jazz | 楽譜のコード名 (下の表) |
| style | city-pop, bossa-nova, chiptune, heavy-metal, reggae, orchestral, honky-tonk, drum-and-bass | 説明文の先頭の文。`STYLES` に書く。違いが聴いて分かるように、楽器とリズムがはっきり違うものを選んだ |

コード進行はどれもハ長調で、きらきら星のメロディに合うように当てた。

| キー | 進行 | 当て方 |
| --- | --- | --- |
| original | C、F、G | 原曲どおり |
| canon | C G Am Em F C F G (パッヘルベルのカノン) | 半小節ずつ |
| oudou | F G Em Am (王道進行、IV-V-iii-vi) | 半小節ずつ。最後の小節だけ G C |
| komuro | Am F G C (小室進行、vi-IV-V-I) | 1 小節ずつ |
| marunouchi | Fmaj7 E7 Am7 Gm7 C7 (丸の内進行) | 1 小節ずつ。Gm7 と C7 で 1 小節を分ける |
| jazz | Cmaj7 Am7 Dm7 G7 など | 7th のコードと ii-V に置き換える |

楽譜はモデルが自分で書くときと同じ形にした (`music=False` で楽譜だけ書かせて確かめた)。

- 歌の声部 `V: Vocal` と楽器の声部 `V: Ins` を 4 小節ずつ交互に書き、コード名は歌の声部に付ける
- 歌詞は楽譜に入らず、別の入力として渡す
- `L:1/16`、`Q:1/4=100`、ハ長調、12 小節で 28.8 秒

楽譜の中身は `uv run --no-project score_demo.py --print-score jazz` のように表示できる (モデルは読み込まない)。

## 公開ページ

```sh
make site    # runs/batch と runs/score の WAV を MP3 に変換し、site/data.json と site/score.json を書く
make serve   # http://localhost:5182/ で開く
```

[build_site.py](build_site.py) が ffmpeg で WAV (1 曲 8.6 MB) を VBR の MP3 (1 曲 0.5 MB 前後) に変換する。[site/](site/) は軸のボタンで曲を切り替えるプレーヤーで、再生中に切り替えると同じ位置から続けて鳴る。曲が終わると、軸の順 (genre、voice、mood) に数えた次の組み合わせを頭から再生し、最後の次は最初に戻る (チェックボックスで止められる)。Web Audio の AnalyserNode で周波数の棒を描き、止めているあいだは軸の数だけ波を描く。音量は GainNode で変え、値は localStorage に覚える。

ページは 2 つある。[index.html](site/index.html) は「説明文だけで作る」(runs/batch)、[score.html](site/score.html) は「きらきら星の楽譜で作る」(runs/score) で、渡した楽譜を [abcjs](https://github.com/paulrosen/abcjs) (CDN から読み込む) で五線譜にして見せる。プレーヤーは [player.js](site/player.js) を共有する。

`make serve` は [serve.mjs](serve.mjs) (Node、依存なし) で配信する。python の `http.server` は Range リクエストに応えず、読み込み済みの範囲より先へ飛べないため使わない。GitHub Pages は Range に応える。

## 結果

### 1 曲

M1 Max (メモリ 32 GB) で、city-pop × female-soft × euphoric、日本語の歌詞、30 秒を 1 曲生成した。

| 項目 | 値 |
| --- | --- |
| 全体 | 74 秒 (`make song` の開始から WAV の保存まで) |
| 起動 | 約 30 秒。Python の import と、モデルの読み込み (言語モデル 7.0 秒、DiT 3.1 秒、デコーダ 1.1 秒) |
| プラン | 4.2 秒。120 BPM、F major、4 拍子、30 秒、日本語 |
| 音楽トークン | 750 トークンを 14.5 秒 (51.6 tok/s) |
| DiT とデコーダ | 条件の作成 4.2 秒、DiT 11.5 秒、デコーダ 11.9 秒 |
| 最初の音 | 開始から 47.6 秒。30 秒の曲は DiT の 1 窓 (30.72 秒) に収まるので、トークンを書き終えてから音になる |
| メモリ | 最大 14.1 GB (`memwatch.sh`、全プロセスの合計) |
| ディスク | 1 曲あたり約 31 MB (`music.wav` 8.6 MB と `audio.f32`、`decoded.npy` など) |

- 32 GB の Mac で BF16 のまま、余裕を持って動いた
- 起動に毎回 30 秒ほどかかる。何曲も作るなら、モデルを読み込んだまま続けて生成するほうが速い
- 言語モデルは書いたプランで説明文を言い直す。今回は「Soft, airy female vocal」が「A powerful female lead vocal soars」になり、声の指定どおりにはならなかった

### 一括生成 (36 曲)

`make batch` で 36 通りを 30 秒ずつ、シード 42、歌ありは日本語の歌詞 ([lyrics/ja.txt](lyrics/ja.txt)) で生成した。1 曲の時間は、プランの開始から WAV の保存まで。

| ジャンル | 1 曲の平均 | 最短 | 最長 | プランの BPM (平均) |
| --- | --- | --- | --- | --- |
| city-pop | 49.1 秒 | 39.9 秒 | 64.2 秒 | 121 |
| bossa-nova | 51.8 秒 | 44.1 秒 | 57.0 秒 | 155 |
| chiptune | 59.7 秒 | 55.8 秒 | 62.6 秒 | 173 |
| post-rock | 62.8 秒 | 57.4 秒 | 66.1 秒 | 157 |

- 36 曲の合計は 33.5 分、平均 55.8 秒。1 曲ずつ `make song` で作るより、起動の 30 秒ほどが毎回省ける
- メモリは最大 15.6 GB (`memwatch.sh`、全プロセスの合計)。1 曲のときの 14.1 GB から大きくは増えない
- MP3 にすると 36 曲で 18 MB (1 曲 0.5 MB 前後)。WAV のままだと約 300 MB になる

### 説明文がどれだけ効くか

全曲でシードをそろえたので、軸を 1 つ変えたときの違いを公開ページで聴き比べられる。言語モデルが書いたプランの説明文 (`plan_caption`) を入力と比べると、軸によって効き方がかなり違った。

- **ジャンルはよく効く。** プランの説明文はほぼ全曲でジャンルを言い直し、BPM もジャンルで決まる (city-pop は 120 前後、chiptune は 158〜188)。ただし chiptune × female-soft × melancholic は「dreamy indie pop」になり、チップチューンの要素が消えた
- **声は歌詞の有無で決まり、声の質は言い直される。** instrumental には歌詞を渡していないので、どれも歌なしになった。「Soft, airy female vocal」が「powerful female lead vocal」になるなど、声の質の指定は守られないことがある
- **雰囲気は主に調で効く。** プランの説明文は雰囲気をあまり引き継がない。city-pop の melancholic と eerie の 6 曲は、どれも「funky」と書かれ、melancholic の歌ありに「nostalgic」が入った程度だった。一方で短調になる割合は euphoric 0/12、melancholic 5/12、eerie 8/12 で、調には効いている
- **eerie の語 (dissonant、haunted、sudden silences) はプランに残らなかった。** 代わりに chiptune と post-rock では「tense」が入り、chiptune × instrumental × eerie は 188 BPM の「chiptune and metalcore」になった

### きらきら星の楽譜で作る (48 曲)

`make score` で 6 進行 × 8 スタイルを 30 秒ずつ、シード 42 で生成した。

- 1 曲の平均は 57.7 秒 (最短 44.0 秒、最長 93.4 秒)。生成中にブラウザで再生していた時間帯は遅くなったので、曲ごとの差は生成した時間帯によるもので、コード進行やスタイルの違いによるものではない
- MP3 にすると 48 曲で 24 MB
- **プランの BPM、キー、拍子は 48 曲とも楽譜どおり** (100 BPM、C major、4 拍子) になった
- **プランの説明文 (`plan_caption`) はスタイルだけで決まった。** 同じスタイルなら 6 つの進行で一字一句同じ文になり、楽譜の違いはプランの説明文に表れない。コード進行の違いは楽譜を通してだけ音に入る
- **プランの説明文でジャンルが入れ替わったスタイルがある。** city-pop は「80s synth-pop」になった。heavy-metal は静かな導入から 0:18 で「metalcore」に切り替わり、叫ぶ声が重なると書かれた。orchestral はオルゴールのような導入から合唱入りの壮大な展開になった。bossa-nova、reggae、honky-tonk は指定どおりのジャンルで書かれた
- **chiptune と drum-and-bass は、説明文を書き直して作り直した。** [axes.toml](axes.toml) の文では、どちらも「gentle lo-fi hip-hop」と書かれ、ジャンルの違いがなくなった。楽譜の 100 BPM がローファイヒップホップに近いことが原因と考えられる。ジャンルの手がかりを増やした文 (`STYLES`) にすると、chiptune は「high-energy chiptune」になった。drum-and-bass は静かな導入から 0:19 で「hybrid trap」に切り替わる展開になり、drum and bass にはならなかったが、ほかのスタイルとははっきり違う説明になった
