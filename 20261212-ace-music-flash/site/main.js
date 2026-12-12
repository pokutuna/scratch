// 組み合わせ試聴のページ。data.json (build_site.py が書く) を読み、曲の情報を描く

import { fillFacts, flash, planFacts, startPlayer } from "./player.js";

const $ = (id) => document.getElementById(id);
const data = await fetch("data.json").then((r) => r.json());

renderSettings();
startPlayer({
  data,
  labels: { genre: "ジャンル", voice: "声", mood: "雰囲気" },
  renderTrack(choice, track) {
    fillFacts($("plan"), planFacts(track?.plan));
    $("plan-caption").textContent = track?.plan_caption ?? "";
    $("plan-caption").hidden = !track?.plan_caption;
    flash($("plan-caption"));

    const lyrics = $("lyrics");
    const instrumental = choice.voice === "instrumental";
    lyrics.textContent = instrumental
      ? "インストなので、歌詞を渡していません。"
      : data.settings.lyrics.trim();
    lyrics.classList.toggle("empty", instrumental);

    fillFacts(
      $("timing"),
      track
        ? [
            ["全体", `${track.seconds} 秒`],
            ["最初の音まで", `${track.first_audio} 秒`],
          ]
        : [],
    );
  },
});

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
    ["シード", `${s.seed} (全曲共通)`],
    ["曲の長さ", `${s.duration} 秒`],
    ["サンプラー", s.sampler],
    ["歌詞", `${s.lyrics_file} (歌ありの組み合わせに共通)`],
    ["実行環境", s.machine],
  ]);
}
