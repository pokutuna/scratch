// 2 つのページで共有するプレーヤー: 軸の切り替え、入力した説明文、再生、音量、ビジュアライザー
//
// data は build_site.py が書く JSON。
//   axes: { 軸: [{ key, label?, text? }] }  text は説明文の断片 (説明文に入らない軸は null)
//   captionAxes: 説明文の断片をつなげる軸の順 (省略すると axes の順)
//   captionFixed: 断片の後につなぐ、全曲共通の文 (省略できる)
//   tracks: { "<キー>_<キー>_...": { audio, ... } }
// renderTrack(choice, track) で、ページごとの曲の情報を描く

const $ = (id) => document.getElementById(id);

export function startPlayer({ data, labels, renderTrack }) {
  const audio = $("audio");
  const playButton = $("play");
  const seek = $("seek");
  const axisNames = Object.keys(data.axes);
  const chosen = initialChoice();

  // 再生中に切り替えたら、次の曲も同じ位置から続けて再生する。
  // まだ生成していない組み合わせを挟んでも、位置と再生の意図を覚えておく
  let wantPlaying = false;
  let position = 0;

  renderAxes();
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
    axisNames.forEach((axis, index) => {
      const fieldset = document.createElement("fieldset");
      fieldset.className = "axis";
      fieldset.dataset.axis = axis;
      fieldset.dataset.index = index;
      const legend = document.createElement("legend");
      legend.textContent = labels[axis] ?? axis;
      const options = document.createElement("div");
      options.className = "options";
      for (const { key, label } of data.axes[axis]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "option";
        button.textContent = label ?? key;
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
    });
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
    renderCaption(choice);
    renderTrack(choice, track);
    loadAudio(track, keepPosition);
  }

  // 選んだ軸の断片をつなげた説明文。断片の下線を軸の色にする
  function renderCaption(choice) {
    const caption = $("caption");
    caption.replaceChildren();
    const order = data.captionAxes ?? axisNames;
    order.forEach((axis) => {
      const text = data.axes[axis].find((v) => v.key === choice[axis]).text;
      if (!text) return;
      const span = document.createElement("span");
      span.className = "fragment";
      span.dataset.index = axisNames.indexOf(axis);
      span.textContent = `${text}.`;
      caption.append(caption.childNodes.length ? " " : "", span);
    });
    if (data.captionFixed) caption.append(` ${data.captionFixed}.`);
    flash(caption);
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
  let gain;
  const visualizer = startVisualizer(audio, axisNames.length);

  async function play() {
    if (!context) {
      // AudioContext は利用者の操作の後でないと音を出せないので、最初の再生で作る。
      // 音量は GainNode で変え、ビジュアライザーには音量を変える前の音を渡す
      context = new AudioContext();
      const source = context.createMediaElementSource(audio);
      gain = context.createGain();
      gain.gain.value = volume.effective();
      source.connect(gain).connect(context.destination);
      visualizer.connect(context, source);
    }
    await context.resume();
    await audio.play();
  }

  const volume = startVolume((value) => {
    if (gain) gain.gain.setTargetAtTime(value, context.currentTime, 0.02);
  });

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

  // 軸の順に数えた組み合わせで、生成済みの次の曲を選ぶ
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
}

// 音量: スライダーとミュートのボタン。値はページをまたいで覚えておく

function startVolume(onChange) {
  const slider = $("volume");
  const mute = $("mute");
  const stored = Number(localStorage.getItem("volume"));
  slider.value = String(
    localStorage.getItem("volume") != null && Number.isFinite(stored)
      ? stored
      : 0.8,
  );
  let muted = localStorage.getItem("muted") === "true";

  const effective = () => (muted ? 0 : Number(slider.value) ** 2);
  function sync() {
    const silent = muted || Number(slider.value) === 0;
    mute.classList.toggle("muted", silent);
    mute.setAttribute("aria-label", muted ? "ミュートを解除" : "ミュート");
    mute.setAttribute("aria-pressed", String(muted));
    slider.style.setProperty(
      "--fill",
      `${(muted ? 0 : Number(slider.value)) * 100}%`,
    );
    onChange(effective());
  }
  slider.addEventListener("input", () => {
    muted = false;
    localStorage.setItem("volume", slider.value);
    localStorage.setItem("muted", "false");
    sync();
  });
  mute.addEventListener("click", () => {
    muted = !muted;
    localStorage.setItem("muted", String(muted));
    sync();
  });
  sync();
  return { effective };
}

export function fillFacts(dl, rows) {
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

export function flash(element) {
  element.classList.remove("flash");
  void element.offsetWidth;
  element.classList.add("flash");
}

export const LANGUAGES = { ja: "日本語", en: "英語", unknown: "判定なし" };

export function planFacts(plan) {
  return plan
    ? [
        ["BPM", plan.bpm],
        ["キー", plan.keyscale],
        ["拍子", plan.timesignature ? `${plan.timesignature}/4` : null],
        ["言語", LANGUAGES[plan.language] ?? plan.language],
      ]
    : [];
}

function clock(seconds) {
  const s = Math.floor(seconds || 0);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// ビジュアライザー: 再生中は周波数の棒、止まっているときは軸の数だけの波

function startVisualizer(audio, count) {
  const canvas = $("visualizer");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const css = getComputedStyle(document.documentElement);
  const colors = Array.from({ length: count }, (_, i) =>
    css.getPropertyValue(`--c${i}`).trim(),
  );
  const BARS = 64;
  const levels = new Float32Array(BARS);
  let analyser;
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

  return {
    connect(context, source) {
      analyser = context.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      // 既定 (-10 dB) だと低域が上に張り付くので、上限を上げる
      analyser.maxDecibels = 0;
      source.connect(analyser);
    },
  };
}
