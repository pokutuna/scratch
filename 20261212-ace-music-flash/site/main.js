// data.json (build_site.py が書く) を読み、軸の切り替え、再生、ビジュアライザーを動かす

const AXIS_LABELS = { genre: "ジャンル", voice: "声", mood: "雰囲気" };
const LANGUAGES = { ja: "日本語", en: "英語", unknown: "判定なし" };

const $ = (id) => document.getElementById(id);
const audio = $("audio");
const playButton = $("play");
const seek = $("seek");
const canvas = $("visualizer");

const data = await fetch("data.json").then((r) => r.json());
const axisNames = Object.keys(data.axes);
const chosen = initialChoice();

// 再生中に切り替えたら、次の曲も同じ位置から続けて再生する。
// まだ生成していない組み合わせを挟んでも、位置と再生の意図を覚えておく
let wantPlaying = false;
let position = 0;

renderAxes();
renderSettings();
select(chosen, { keepPosition: false });

// URL の # を書き換えて戻ってきたときも、その組み合わせを選ぶ
addEventListener("hashchange", () => {
  const next = initialChoice();
  if (trackName(next) === trackName(chosen)) return;
  Object.assign(chosen, next);
  select(chosen, { keepPosition: true });
});

// 組み合わせの選択

function initialChoice() {
  const fromHash = decodeURIComponent(location.hash.slice(1)).split("_");
  const choice = {};
  axisNames.forEach((axis, i) => {
    const keys = data.axes[axis].map((v) => v.key);
    choice[axis] = keys.includes(fromHash[i]) ? fromHash[i] : keys[0];
  });
  return choice;
}

function trackName(choice) {
  return axisNames.map((axis) => choice[axis]).join("_");
}

function renderAxes() {
  const root = $("axes");
  for (const axis of axisNames) {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "axis";
    fieldset.dataset.axis = axis;
    const legend = document.createElement("legend");
    legend.textContent = AXIS_LABELS[axis] ?? axis;
    const options = document.createElement("div");
    options.className = "options";
    for (const { key, text } of data.axes[axis]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.textContent = key;
      button.dataset.key = key;
      button.addEventListener("click", () => {
        if (chosen[axis] === key) return;
        chosen[axis] = key;
        select(chosen, { keepPosition: true });
      });
      options.append(button);
    }
    fieldset.append(legend, options);
    root.append(fieldset);
  }
}

function select(choice, { keepPosition }) {
  for (const fieldset of document.querySelectorAll(".axis")) {
    for (const button of fieldset.querySelectorAll(".option")) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.key === choice[fieldset.dataset.axis]),
      );
    }
  }
  const name = trackName(choice);
  history.replaceState(null, "", `#${name}`);
  const track = data.tracks[name];
  renderTrack(choice, track);
  loadAudio(track, keepPosition);
}

// 曲の情報

function renderTrack(choice, track) {
  const caption = $("caption");
  caption.replaceChildren();
  axisNames.forEach((axis, i) => {
    const text = data.axes[axis].find((v) => v.key === choice[axis]).text;
    const span = document.createElement("span");
    span.className = "fragment";
    span.dataset.axis = axis;
    span.textContent = `${text}.`;
    caption.append(i ? " " : "", span);
  });
  flash(caption);

  const plan = track?.plan;
  fillFacts(
    $("plan"),
    plan
      ? [
          ["BPM", plan.bpm],
          ["キー", plan.keyscale],
          ["拍子", plan.timesignature ? `${plan.timesignature}/4` : null],
          ["言語", LANGUAGES[plan.language] ?? plan.language],
        ]
      : [],
  );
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
    ["シード", `${s.seed} (全曲共通)`],
    ["曲の長さ", `${s.duration} 秒`],
    ["サンプラー", s.sampler],
    ["歌詞", `${s.lyrics_file} (歌ありの組み合わせに共通)`],
    ["実行環境", s.machine],
  ]);
}

function fillFacts(dl, rows) {
  dl.replaceChildren();
  for (const [label, value] of rows) {
    if (value == null) continue;
    const dt = document.createElement("dt");
    dt.textContent = label;
    const dd = document.createElement("dd");
    dd.append(value);
    dl.append(dt, dd);
  }
}

function flash(element) {
  element.classList.remove("flash");
  void element.offsetWidth;
  element.classList.add("flash");
}

// 再生

function loadAudio(track, keepPosition) {
  if (!keepPosition) position = 0;
  $("missing").hidden = Boolean(track);
  playButton.disabled = seek.disabled = !track;
  if (!track) {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    syncButton();
    updateTime();
    return;
  }
  audio.src = track.audio;
  audio.addEventListener(
    "loadedmetadata",
    () => {
      audio.currentTime = Math.min(position, audio.duration || 0);
      if (wantPlaying) play();
    },
    { once: true },
  );
}

let context;
let analyser;

async function play() {
  if (!context) {
    // AudioContext は利用者の操作の後でないと音を出せないので、最初の再生で作る
    context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.8;
    // 既定 (-10 dB) だと低域が上に張り付くので、上限を上げる
    analyser.maxDecibels = 0;
    context.createMediaElementSource(audio).connect(analyser);
    analyser.connect(context.destination);
  }
  await context.resume();
  await audio.play();
}

playButton.addEventListener("click", () => {
  wantPlaying = audio.paused;
  wantPlaying ? play() : audio.pause();
});

function syncButton() {
  const playing = !audio.paused;
  playButton.classList.toggle("playing", playing);
  playButton.setAttribute("aria-label", playing ? "一時停止" : "再生");
}

for (const type of ["play", "pause", "ended"])
  audio.addEventListener(type, syncButton);
// 最後まで聴いたら次の組み合わせを頭から再生する。最後の組み合わせの次は最初に戻る
audio.addEventListener("ended", () => {
  position = 0;
  const next = nextChoice(chosen);
  if (!$("continuous").checked || !next) {
    wantPlaying = false;
    return;
  }
  Object.assign(chosen, next);
  select(chosen, { keepPosition: false });
});

// 軸の順 (genre、voice、mood) に数えた組み合わせで、生成済みの次の曲を選ぶ
function nextChoice(current) {
  const all = axisNames.reduce(
    (combos, axis) =>
      combos.flatMap((combo) =>
        data.axes[axis].map(({ key }) => ({ ...combo, [axis]: key })),
      ),
    [{}],
  );
  const index = all.findIndex((c) => trackName(c) === trackName(current));
  for (let step = 1; step <= all.length; step++) {
    const candidate = all[(index + step) % all.length];
    if (data.tracks[trackName(candidate)]) return candidate;
  }
  return null;
}

seek.addEventListener("input", () => {
  audio.currentTime = Number(seek.value);
});

audio.addEventListener("timeupdate", () => {
  // 曲を読み込み直している間 (readyState 0) の 0 秒は覚えない
  if (audio.readyState > 0 && !audio.seeking) position = audio.currentTime;
  updateTime();
});
audio.addEventListener("loadedmetadata", updateTime);

function updateTime() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  seek.max = String(duration || 30);
  seek.value = String(audio.currentTime);
  $("time").textContent = `${clock(audio.currentTime)} / ${clock(duration)}`;
}

function clock(seconds) {
  const s = Math.floor(seconds || 0);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ビジュアライザー: 再生中は周波数の棒、止まっているときは 3 本の波

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const css = getComputedStyle(document.documentElement);
const colors = axisNames.map((axis) =>
  css.getPropertyValue(`--${axis}`).trim(),
);
const BARS = 64;
const levels = new Float32Array(BARS);
let bins;
let waveAlpha = 1;
let width = 0;
let height = 0;

const g = canvas.getContext("2d");

new ResizeObserver(() => {
  const ratio = devicePixelRatio || 1;
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  if (reducedMotion.matches) draw(0);
}).observe(canvas);

function draw(time) {
  g.clearRect(0, 0, width, height);
  const playing = analyser && !audio.paused;
  if (playing) {
    bins ??= new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(bins);
  }
  // 棒の高さは再生中は周波数に追従し、止めると少しずつ下がる
  for (let i = 0; i < BARS; i++) {
    let target = 0;
    if (playing) {
      // 低域を細かく見せるため、ビンを対数に近い間隔で拾う。最初のビン (直流に近い) は飛ばす
      const bin = 1 + Math.floor(Math.pow(i / BARS, 1.6) * bins.length * 0.7);
      // 1.5 乗して、大きい音と小さい音の差を見やすくする
      target = (bins[bin] / 255) ** 1.5;
    }
    levels[i] = target > levels[i] ? target : levels[i] * 0.92;
  }
  // 波は止めているあいだだけ、ゆっくり現れる
  waveAlpha += ((playing ? 0 : 1) - waveAlpha) * 0.05;

  drawWaves(time, waveAlpha);
  drawBars();
  if (!reducedMotion.matches) requestAnimationFrame(draw);
}

function drawBars() {
  const gap = 3;
  const barWidth = (width - gap * (BARS - 1)) / BARS;
  const base = height * 0.78;
  const gradient = g.createLinearGradient(0, 0, width, 0);
  colors.forEach((color, i) =>
    gradient.addColorStop(i / (colors.length - 1), color),
  );
  for (let i = 0; i < BARS; i++) {
    const h = levels[i] * base * 0.95;
    if (h < 0.5) continue;
    const x = i * (barWidth + gap);
    g.fillStyle = gradient;
    g.globalAlpha = 0.9;
    g.fillRect(x, base - h, barWidth, h);
    // 下側に薄い映り込み
    g.globalAlpha = 0.18;
    g.fillRect(x, base + 2, barWidth, h * 0.25);
  }
  g.globalAlpha = 1;
}

function drawWaves(time, alpha) {
  if (alpha <= 0.01) return;
  const t = time / 1000;
  colors.forEach((color, i) => {
    g.beginPath();
    for (let x = 0; x <= width; x += 4) {
      const y =
        height / 2 +
        Math.sin(x * 0.012 + t * (0.6 + i * 0.25) + i * 2) * height * 0.12 +
        Math.sin(x * 0.031 - t * (0.4 + i * 0.1)) * height * 0.04;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.strokeStyle = color;
    g.globalAlpha = alpha * 0.55;
    g.lineWidth = 2;
    g.stroke();
  });
  g.globalAlpha = 1;
}

requestAnimationFrame(draw);
audio.addEventListener("play", () => {
  if (reducedMotion.matches) requestAnimationFrame(draw);
});
