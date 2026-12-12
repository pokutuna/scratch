// きらきら星の楽譜で作った曲のページ。score.json (build_site.py が書く) を読み、渡した楽譜と曲の情報を描く
// 楽譜は abcjs (CDN から読み込む) で五線譜にする

import { fillFacts, flash, planFacts, startPlayer } from "./player.js";

const $ = (id) => document.getElementById(id);
const data = await fetch("score.json").then((r) => r.json());

const OPTION_LABELS = {
  chords: {
    original: "原曲どおり",
    canon: "カノン進行",
    oudou: "王道進行",
    komuro: "小室進行",
    marunouchi: "丸の内進行",
    jazz: "ジャズ風",
  },
};
const CHORD_NOTES = {
  original: "原曲どおり、C、F、G の 3 つのコードで伴奏します。",
  canon:
    "パッヘルベルのカノンの進行 (C G Am Em F C F G) を半小節ずつ当てています。",
  oudou:
    "王道進行 (F G Em Am) を半小節ずつ当てています。最後の小節だけ G C にして、C で終わらせています。",
  komuro:
    "小室進行 (Am F G C) を 1 小節ずつ当てています。メロディの g が Am の 7 度、F の 9 度になります。",
  marunouchi:
    "丸の内進行 (Fmaj7 E7 Am7 Gm7 C7) を 1 小節ずつ当て、Gm7 と C7 で 1 小節を分けています。",
  jazz: "7th のコードと、Dm7 から G7 への ii-V の進行に置き換えています。",
};

for (const [axis, labels] of Object.entries(OPTION_LABELS)) {
  for (const option of data.axes[axis]) option.label = labels[option.key];
}

renderSettings();
$("lyrics").textContent = data.settings.lyrics.trim();
startPlayer({
  data,
  labels: { chords: "コード進行", style: "スタイル" },
  renderTrack(choice, track) {
    const abc = data.settings.scores[choice.chords];
    $("chords-note").textContent =
      `${CHORD_NOTES[choice.chords]}メロディはどの曲も同じで、色の付いたコード名だけが変わります。`;
    $("abc").textContent = abc;
    renderNotation(abc);

    fillFacts($("plan"), planFacts(track?.plan));
    $("plan-caption").textContent = track?.plan_caption ?? "";
    $("plan-caption").hidden = !track?.plan_caption;
    flash($("plan-caption"));

    fillFacts($("timing"), track ? [["全体", `${track.seconds} 秒`]] : []);
  },
});

function renderNotation(abc) {
  const target = $("notation");
  if (!window.ABCJS) {
    target.textContent =
      "五線譜を表示できませんでした。ABC 記法のテキストを開いて確かめてください。";
    return;
  }
  ABCJS.renderAbc(target, vocalOnly(abc), {
    responsive: "resize",
    add_classes: true,
    paddingleft: 0,
    paddingright: 0,
    paddingtop: 0,
    staffwidth: 760,
    wrap: { minSpacing: 1.6, maxSpacing: 2.6, preferredMeasuresPerLine: 4 },
  });
  flash(target);
}

// 表示用に、タイトルと楽器の声部 (V: Ins、全休符) を外し、歌のメロディとコードだけにする
function vocalOnly(abc) {
  let inIns = false;
  return abc
    .split("\n")
    .filter((line) => {
      if (line.startsWith("T:")) return false;
      if (line.startsWith("V:")) {
        inIns = /^V:\s*Ins\b/.test(line);
        return !inIns;
      }
      // K: などのヘッダーとセクションのコメントで、楽器の声部が終わる
      if (/^([A-Za-z]:|%)/.test(line)) inIns = false;
      return !inIns;
    })
    .join("\n");
}

function renderSettings() {
  const s = data.settings;
  const commit = document.createElement("a");
  commit.href = `https://github.com/ACE-Music/ACE-Music-V1-Flash/tree/${s.code_commit}`;
  commit.textContent = s.code_commit.slice(0, 7);
  const model = document.createElement("a");
  model.href = `https://huggingface.co/${s.model}`;
  model.textContent = s.model;
  fillFacts($("settings"), [
    ["モデル", model],
    ["コード", commit],
    ["バックエンド", s.backend.toUpperCase()],
    [
      "言語モデルの精度",
      s.lm_precision === "BF16" ? "BF16 (量子化なし)" : s.lm_precision,
    ],
    ["下書きモデル", s.drafter ? "あり" : "なし"],
    ["メロディ", "きらきら星 (12 小節、ハ長調)"],
    ["歌詞", "Jane Taylor の英語詞 (1806 年、全曲共通)"],
    ["声", "女声 (全曲共通、説明文の最後の文)"],
    ["テンポ", `${s.tempo} BPM (楽譜の Q: に書く)`],
    ["シード", `${s.seed} (全曲共通)`],
    ["曲の長さ", `${s.duration} 秒`],
    ["サンプラー", s.sampler],
    ["実行環境", s.machine],
  ]);
}
