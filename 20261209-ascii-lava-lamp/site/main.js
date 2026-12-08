// 溶岩ランプを ASCII で描く。
// 文字のマス 1 つにつき光線を 1 本飛ばし、符号付き距離関数 (SDF) をレイマーチングでたどる。
// 当たった面の明るさを文字の濃淡表に当てはめ、素材と明るさの組で色を付け、<pre> に流し込む。

const { sqrt, sin, cos, abs, min, max, floor, exp, PI } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const fract = (x) => x - floor(x);
const smooth01 = (t) => t * t * (3 - 2 * t);
function hash(n) {
  n |= 0;
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967295;
}
const hash2 = (x, y) =>
  hash(Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663));

/* ---------------- 素材と色 ---------------- */
// 素材ごとに暗い色と明るい色を決め、その間を NSH 段階に分けて CSS クラスにする
const WAX = 1,
  LIQUID = 2,
  GLASS = 3,
  METAL = 4,
  FLOOR = 5,
  WALL = 6,
  HUD = 7,
  HUDHI = 8;
const COLORS = {
  [WAX]: ["#4a0806", "#ffe27a"],
  [LIQUID]: ["#14061c", "#d04a8a"],
  [GLASS]: ["#26304a", "#eef4ff"],
  [METAL]: ["#24262e", "#f2f2f8"],
  [FLOOR]: ["#120804", "#ff9a50"],
  [WALL]: ["#0a0810", "#7a3a5a"],
  [HUD]: ["#3a3a44", "#b8b8c8"],
  [HUDHI]: ["#5a3010", "#ffc060"],
};
const NSH = 8;
{
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  let css = "";
  for (const m in COLORS) {
    const a = rgb(COLORS[m][0]),
      b = rgb(COLORS[m][1]);
    for (let s = 0; s < NSH; s++) {
      const t = Math.pow(s / (NSH - 1), 0.85);
      const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
      css += `.c${m * NSH + s}{color:rgb(${c})}`;
    }
  }
  document.getElementById("pal").textContent = css;
}

// 明るさ (0..1) から文字を選ぶ表。素材ごとに違う表を使う
const RAMP = " .:-=+*#%@";
const WAX_RAMP = ".:-=+*oO0@";
const rampCh = (ramp, l) =>
  ramp[clamp(Math.round(l * (ramp.length - 1)), 0, ramp.length - 1)];

/* ---------------- 画面 (文字グリッド) ---------------- */
const scr = document.getElementById("scr");
let COLS = 0,
  ROWS = 0,
  CW = 8,
  CH = 14,
  ASP = 1;
let CHR, MAT, LUM, ID, SNX, SNY;
function layout() {
  const fs = clamp(floor(innerHeight / 78), 8, 18);
  scr.style.fontSize = fs + "px";
  scr.textContent = "M".repeat(100);
  CW = scr.getBoundingClientRect().width / 100;
  CH = fs;
  COLS = floor(innerWidth / CW);
  ROWS = floor(innerHeight / CH);
  // マスは縦長なので、画面の縦横比を光線の向きに入れる
  ASP = (COLS * CW) / (ROWS * CH);
  scr.style.left = (innerWidth - COLS * CW) / 2 + "px";
  scr.style.top = (innerHeight - ROWS * CH) / 2 + "px";
  const n = COLS * ROWS;
  CHR = new Array(n);
  MAT = new Uint8Array(n);
  LUM = new Float32Array(n);
  ID = new Uint8Array(n);
  SNX = new Float32Array(n);
  SNY = new Float32Array(n);
}
addEventListener("resize", layout);
layout();

/* ---------------- 形 (SDF) ---------------- */
// 楕円体の近似距離 (Inigo Quilez の式)
function sEll(x, y, z, a, b, c) {
  const X = x / a,
    Y = y / b,
    Z = z / c,
    k0 = sqrt(X * X + Y * Y + Z * Z);
  const X2 = X / a,
    Y2 = Y / b,
    Z2 = Z / c,
    k1 = sqrt(X2 * X2 + Y2 * Y2 + Z2 * Z2);
  return k1 < 1e-9 ? -min(a, b, c) : (k0 * (k0 - 1)) / k1;
}
// なめらかな min。k が大きいほど遠くからくっつく
function smin(a, b, k) {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
}
// y 軸まわりの回転体。高さ y0..y1 で、半径 r の円柱を上下で切ったもの
function revolve(rho, y, y0, y1, r) {
  const dr = (rho - r) * 0.92; // 半径が高さで変わる分、距離を少し小さめに見積もる
  const dy = max(y0 - y, y - y1);
  const ox = max(dr, 0),
    oy = max(dy, 0);
  return sqrt(ox * ox + oy * oy) + min(max(dr, dy), 0);
}

const BASE_TOP = 0.9,
  GLASS_TOP = 3.6,
  CAP_TOP = 4.15;
// 瓶の半径: 下で少し膨らみ、上に向かって細くなる
function glassR(y) {
  const t = clamp((y - BASE_TOP) / (GLASS_TOP - BASE_TOP), 0, 1);
  return t < 0.3
    ? mix(0.44, 0.62, smooth01(t / 0.3))
    : mix(0.62, 0.27, (t - 0.3) / 0.7);
}
const sdGlass = (x, y, z) =>
  revolve(sqrt(x * x + z * z), y, BASE_TOP, GLASS_TOP, glassR(y));

// 台座とふた (金属)
function sdMetal(x, y, z) {
  const rho = sqrt(x * x + z * z);
  const base = revolve(
    rho,
    y,
    0,
    BASE_TOP,
    mix(0.64, 0.46, clamp(y / BASE_TOP, 0, 1)),
  );
  const cap = revolve(
    rho,
    y,
    GLASS_TOP,
    CAP_TOP,
    mix(0.29, 0.13, clamp((y - GLASS_TOP) / (CAP_TOP - GLASS_TOP), 0, 1)),
  );
  return min(base, cap);
}

// 蝋: 底にたまった蝋と、浮き沈みする塊を smin で溶け合わせ、瓶の内側で切り取る
function sdWax(x, y, z) {
  let d = sEll(x, y - 0.98, z, 0.42, 0.13, 0.42);
  for (const b of blobs)
    d = smin(d, sEll(x - b.x, y - b.y, z - b.z, b.rx, b.ry, b.rx), 0.18);
  return max(d, sdGlass(x, y, z) + 0.035);
}

/* ---------------- 蝋の塊の動き ---------------- */
// 塊ごとに温度を持たせる。底のヒーターで温まると軽くなって昇り、上で冷えると沈む
let blobs = [];
let heat = 1;
function newBlob(y, temp) {
  const r = 0.13 + Math.random() * 0.11;
  const a = Math.random() * PI * 2,
    rr = 0.1 + Math.random() * 0.2;
  return {
    r,
    rx: r,
    ry: r,
    y,
    vy: 0,
    temp,
    x: 0,
    z: 0,
    x0: cos(a) * rr,
    z0: sin(a) * rr,
    ph: Math.random() * PI * 2,
    w: 0.2 + Math.random() * 0.3,
  };
}
function resetBlobs() {
  blobs = [];
  for (let i = 0; i < 5; i++)
    blobs.push(newBlob(1.1 + Math.random() * 2.2, Math.random()));
}
resetBlobs();

function updateBlobs(dt, T) {
  for (const b of blobs) {
    const size = b.r / 0.2;
    const yn = (b.y - 1.0) / 2.4;
    // 底の近くほど温まり、上ほど冷える。大きい塊は温まりにくい
    b.temp +=
      dt *
      ((heat * 1.4 * exp(-(b.y - 1.0) * 4.5)) / size -
        0.22 * b.temp * clamp(yn + 0.15, 0, 1.2));
    b.temp = clamp(b.temp, 0, 1.3);
    // 浮力 (温度で決まる) と粘性による抵抗
    b.vy += (1.3 * (b.temp - 0.45) - 1.6 * b.vy) * dt;
    b.y += b.vy * dt;
    const lo = 1.0 + b.r * 0.2,
      hi = 3.42 - b.r * 0.6;
    if (b.y < lo) {
      b.y = lo;
      b.vy = max(b.vy, 0);
    }
    if (b.y > hi) {
      b.y = hi;
      b.vy = min(b.vy, 0);
    }
    // 横はゆっくり揺らし、瓶の壁から出ないように収める
    let x = b.x0 + 0.08 * sin(T * b.w + b.ph),
      z = b.z0 + 0.08 * cos(T * b.w * 1.3 + b.ph);
    const lim = max(0, glassR(b.y) - b.r - 0.06),
      rho = sqrt(x * x + z * z);
    if (rho > lim) {
      x *= lim / rho;
      z *= lim / rho;
    }
    b.x = x;
    b.z = z;
    // 動いている間は縦に伸びる
    const s = 1 + min(abs(b.vy) * 1.2, 0.5);
    b.ry = b.r * s;
    b.rx = b.r / sqrt(s);
  }
}

/* ---------------- カメラ ---------------- */
const TGT = [0, 2.05, 0],
  TANF = 0.42,
  DIST = 6.6;
let RO = [0, 0, 0],
  FWD = [0, 0, -1],
  RGT = [1, 0, 0],
  UPV = [0, 1, 0];
let autoYaw = 0.5,
  userYaw = 0,
  userPitch = 0;
function setCamera() {
  const yaw = autoYaw + userYaw,
    pitch = clamp(0.16 + userPitch, -0.1, 1.0);
  RO = [
    TGT[0] + DIST * cos(pitch) * sin(yaw),
    TGT[1] + DIST * sin(pitch),
    TGT[2] + DIST * cos(pitch) * cos(yaw),
  ];
  const f = [TGT[0] - RO[0], TGT[1] - RO[1], TGT[2] - RO[2]],
    fl = Math.hypot(...f);
  FWD = f.map((v) => v / fl);
  const r = [-FWD[2], 0, FWD[0]],
    rl = Math.hypot(...r);
  RGT = r.map((v) => v / rl);
  UPV = [
    RGT[1] * FWD[2] - RGT[2] * FWD[1],
    RGT[2] * FWD[0] - RGT[0] * FWD[2],
    RGT[0] * FWD[1] - RGT[1] * FWD[0],
  ];
}

/* ---------------- レイマーチング ---------------- */
// 光線を「いちばん近い面までの距離」ずつ進め、面に十分近づいたら当たりとする
let rdx = 0,
  rdy = 0,
  rdz = 0;
function march(sdf, t, tmax) {
  for (let i = 0; i < 80 && t < tmax; i++) {
    const d = sdf(RO[0] + rdx * t, RO[1] + rdy * t, RO[2] + rdz * t);
    if (d < 0.0015 * t) return t;
    t += d * 0.9;
  }
  return -1;
}
// 蝋をたどりながら、光線が蝋にいちばん近づいた距離も記録する (液の中の光のにじみに使う)
let waxMin = 1e9;
function marchWax(t, tmax) {
  waxMin = 1e9;
  for (let i = 0; i < 80 && t < tmax; i++) {
    const d = sdWax(RO[0] + rdx * t, RO[1] + rdy * t, RO[2] + rdz * t);
    if (d < waxMin) waxMin = d;
    if (d < 0.0015 * t) return t;
    t += max(d * 0.9, 0.01);
  }
  return -1;
}
// 法線: 正四面体の 4 頂点で距離を測り、その勾配を取る
const N = [0, 0, 0];
function normal(sdf, x, y, z) {
  const e = 0.003;
  const a = sdf(x + e, y - e, z - e),
    b = sdf(x - e, y - e, z + e),
    c = sdf(x - e, y + e, z - e),
    d = sdf(x + e, y + e, z + e);
  const nx = a - b - c + d,
    ny = -a - b + c + d,
    nz = -a + b - c + d,
    l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
  N[0] = nx / l;
  N[1] = ny / l;
  N[2] = nz / l;
  return N;
}

/* ---------------- 陰影 ---------------- */
const LK = (() => {
  const v = [0.5, 0.7, 0.6],
    l = Math.hypot(...v);
  return v.map((x) => x / l);
})();
const dot3 = (n, x, y, z) => n[0] * x + n[1] * y + n[2] * z;
function specular(n, p) {
  const hx = LK[0] - rdx,
    hy = LK[1] - rdy,
    hz = LK[2] - rdz,
    hl = sqrt(hx * hx + hy * hy + hz * hz);
  return Math.pow(max(0, dot3(n, hx, hy, hz) / hl), p);
}

// 1 マス分の結果を書き込む
function put(k, ch, m, l) {
  CHR[k] = ch;
  MAT[k] = m;
  LUM[k] = clamp(l, 0, 1);
}
function putNormal(k, n) {
  SNX[k] = dot3(n, RGT[0], RGT[1], RGT[2]);
  SNY[k] = dot3(n, UPV[0], UPV[1], UPV[2]);
}

function shadeWax(k, py, n) {
  const diff = max(0, dot3(n, LK[0], LK[1], LK[2]));
  const ndv = max(0, -dot3(n, rdx, rdy, rdz)),
    rim = (1 - ndv) * (1 - ndv);
  const hot = exp(-(py - 1.0) * 0.8) * (0.4 + 0.6 * heat); // 底のヒーターに近いほど明るい
  const fromBelow = max(0, -n[1]);
  const l =
    0.25 +
    0.3 * diff +
    0.35 * hot * (0.6 + 0.4 * fromBelow) +
    0.25 * rim +
    0.4 * specular(n, 30);
  put(k, rampCh(WAX_RAMP, l), WAX, l);
}

function shadeLiquid(k, c, r, py) {
  const glow = exp(-waxMin * 7);
  const l = 0.1 + 0.55 * glow + 0.2 * exp(-(py - 1.0) * 1.3) * heat;
  const h = hash2(c, r);
  const ch = h < l * 1.1 ? (l > 0.45 ? ":" : ".") : " ";
  put(k, ch, LIQUID, l);
}

// 瓶の表面のつや: 光源の映り込み (縦の筋) と、縁の反射
function glassSheen(k, n) {
  const sp = specular(n, 90);
  const ndv = max(0, -dot3(n, rdx, rdy, rdz)),
    fr = (1 - ndv) * (1 - ndv) * (1 - ndv);
  if (sp > 0.45) put(k, "|", GLASS, 0.4 + sp);
  else if (fr > 0.45 && CHR[k] === " ") put(k, ":", GLASS, fr * 0.6);
}

function shadeMetal(k, py, n) {
  const diff = max(0, dot3(n, LK[0], LK[1], LK[2]));
  const ndr = dot3(n, rdx, rdy, rdz),
    ry = rdy - 2 * ndr * n[1]; // 反射方向の上下成分
  const sp = specular(n, 24);
  const l = 0.1 + 0.4 * diff + 0.25 * (0.5 + 0.5 * ry) + sp;
  let ch = sp > 0.55 ? "*" : rampCh(RAMP, l);
  if (py < BASE_TOP && fract(py * 7) < 0.14 && n[1] < 0.9) ch = "="; // 台座の溝
  put(k, ch, METAL, l);
}

function shadeBackground(k, c, r) {
  if (rdy < -0.0005) {
    // 床: 平面 y=0 との交点を直接求める。ランプの真下ほど明るい
    const t = -RO[1] / rdy,
      gx = RO[0] + rdx * t,
      gz = RO[2] + rdz * t;
    const fog = clamp(t / 30, 0, 1);
    const glow = exp(-(gx * gx + gz * gz) * 0.3) * (0.4 + 0.6 * heat);
    const l = (0.06 + 0.8 * glow) * (1 - fog);
    let ch = " ";
    if (fract(gz * 1.2) < 0.06 && l > 0.05)
      ch = t < 12 ? "-" : "."; // 床板の継ぎ目
    else if (hash2(c, r) < l * 0.7) ch = l > 0.4 ? ":" : ".";
    put(k, ch, FLOOR, l);
    return;
  }
  // 壁: 光線がランプの軸にどれだけ近くを通るかで、後光の明るさを決める
  const a = rdx * rdx + rdz * rdz;
  const s = a > 1e-9 ? -(RO[0] * rdx + RO[2] * rdz) / a : 0;
  const px = RO[0] + rdx * s,
    pz = RO[2] + rdz * s,
    py = RO[1] + rdy * s;
  const dy = max(0, 1.2 - py, py - 3.6);
  const d = sqrt(px * px + pz * pz + dy * dy);
  const halo = 0.55 * exp(-d * 1.4) * (0.4 + 0.6 * heat);
  const h = hash2(c * 3, r * 7);
  put(k, h < halo * 0.5 ? (halo > 0.3 ? ":" : ".") : " ", WALL, halo + 0.1);
}

/* ---------------- 1 フレームの描画 ---------------- */
// ID: 0 背景, 1 瓶越しの液, 2 瓶越しの蝋, 3 金属
function render() {
  const C1 = 2.1,
    R2 = 2.35 * 2.35;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = r * COLS + c;
      const u = ((2 * (c + 0.5)) / COLS - 1) * TANF * ASP,
        v = (1 - (2 * (r + 0.5)) / ROWS) * TANF;
      rdx = FWD[0] + RGT[0] * u + UPV[0] * v;
      rdy = FWD[1] + RGT[1] * u + UPV[1] * v;
      rdz = FWD[2] + RGT[2] * u + UPV[2] * v;
      const il = 1 / sqrt(rdx * rdx + rdy * rdy + rdz * rdz);
      rdx *= il;
      rdy *= il;
      rdz *= il;
      ID[k] = 0;

      // ランプを囲む球に当たらない光線は、レイマーチングせずに背景にする
      const ox = RO[0],
        oy = RO[1] - C1,
        oz = RO[2];
      const b = ox * rdx + oy * rdy + oz * rdz,
        disc = b * b - (ox * ox + oy * oy + oz * oz - R2);
      if (disc > 0) {
        const t0 = max(0, -b - sqrt(disc)),
          t1 = -b + sqrt(disc);
        const tm = march(sdMetal, t0, t1);
        const tg = march(sdGlass, t0, t1);
        if (tg > 0 && (tm < 0 || tg < tm)) {
          // 瓶に当たった: その奥にある蝋を探す
          const gy = RO[1] + rdy * tg;
          const gn = normal(
            sdGlass,
            RO[0] + rdx * tg,
            gy,
            RO[2] + rdz * tg,
          ).slice();
          const tw = marchWax(tg, t1);
          if (tw > 0) {
            const px = RO[0] + rdx * tw,
              py = RO[1] + rdy * tw,
              pz = RO[2] + rdz * tw;
            const n = normal(sdWax, px, py, pz);
            shadeWax(k, py, n);
            putNormal(k, n);
            ID[k] = 2;
          } else {
            shadeLiquid(k, c, r, gy);
            putNormal(k, gn);
            ID[k] = 1;
          }
          glassSheen(k, gn);
          if (ID[k] === 1) putNormal(k, gn);
        } else if (tm > 0) {
          const px = RO[0] + rdx * tm,
            py = RO[1] + rdy * tm,
            pz = RO[2] + rdz * tm;
          const n = normal(sdMetal, px, py, pz);
          shadeMetal(k, py, n);
          putNormal(k, n);
          ID[k] = 3;
        }
      }
      if (!ID[k]) shadeBackground(k, c, r);
    }
  }
  outline();
}

/* ---------------- 輪郭 ---------------- */
// 画面上の法線の向きから、輪郭に使う文字を選ぶ
function edgeGlyph(sx, sy) {
  const ax = abs(sx),
    ay = abs(sy);
  if (ay < 0.38 * ax) return "|";
  if (ax < 0.38 * ay) return sy > 0 ? "-" : "_";
  return sx * sy > 0 ? "\\" : "/";
}
// 隣のマスと写っているものが違うマスを輪郭にする
function outline() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = r * COLS + c,
        id = ID[k];
      if (!id) continue;
      let bg = false,
        other = false;
      const nb = [
        c > 0 ? ID[k - 1] : 0,
        c < COLS - 1 ? ID[k + 1] : 0,
        r > 0 ? ID[k - COLS] : 0,
        r < ROWS - 1 ? ID[k + COLS] : 0,
      ];
      for (const j of nb) {
        if (j === 0) bg = true;
        else if (j !== id) other = true;
      }
      const g = edgeGlyph(SNX[k], SNY[k]);
      if (bg) put(k, g, id === 3 ? METAL : GLASS, max(LUM[k], 0.65));
      else if (id === 2 && other) put(k, g, WAX, max(LUM[k], 0.7));
      else if (id === 3 && other) put(k, g, METAL, max(LUM[k], 0.5));
    }
  }
}

/* ---------------- 文字情報 (HUD) と HTML の組み立て ---------------- */
let fps = 0,
  paused = false;
function hudLines() {
  const out = [];
  const top = ` lava.lamp  |  heat ${String(Math.round(heat * 100)).padStart(3)}%  |  blobs ${blobs.length}  |  ${fps.toFixed(0).padStart(2)} fps${paused ? "  |  paused" : ""} `;
  out.push([0, 1, top, HUD, 0.9], [0, 2, "lava.lamp", HUDHI, 1]);
  const help =
    " drag: orbit   scroll / up down: heat   click: drop a blob   space: pause   r: reset   i: info ";
  out.push([ROWS - 1, max(0, floor((COLS - help.length) / 2)), help, HUD, 0.6]);
  return out;
}
const ESC = { "<": "&lt;", ">": "&gt;", "&": "&amp;" };
function compose() {
  const hud = new Map();
  for (const [row, col, s, m, l] of hudLines()) {
    for (let i = 0; i < s.length; i++)
      if (col + i < COLS) hud.set(row * COLS + col + i, [s[i], m, l]);
  }
  let html = "";
  for (let r = 0; r < ROWS; r++) {
    let run = "",
      cur = -1;
    for (let c = 0; c < COLS; c++) {
      const k = r * COLS + c;
      let ch = CHR[k],
        m = MAT[k],
        l = LUM[k];
      const h = hud.get(k);
      if (h) [ch, m, l] = h;
      if (ch === " ") {
        run += " ";
        continue;
      }
      // 同じ色の文字が続く間は 1 つの <i> にまとめる
      const cls = m * NSH + clamp(floor(l * NSH), 0, NSH - 1);
      if (cls !== cur) {
        if (run) html += cur < 0 ? run : `<i class=c${cur}>${run}</i>`;
        run = "";
        cur = cls;
      }
      run += ESC[ch] || ch;
    }
    if (run) html += cur < 0 ? run : `<i class=c${cur}>${run}</i>`;
    html += "\n";
  }
  scr.innerHTML = html;
}

/* ---------------- 入力 ---------------- */
let down = null;
addEventListener("pointerdown", (e) => {
  down = {
    x: e.clientX,
    y: e.clientY,
    yaw: userYaw,
    pitch: userPitch,
    moved: false,
  };
  scr.style.cursor = "grabbing";
});
addEventListener("pointermove", (e) => {
  if (!down) return;
  const dx = e.clientX - down.x,
    dy = e.clientY - down.y;
  if (abs(dx) + abs(dy) > 6) down.moved = true;
  if (down.moved) {
    userYaw = down.yaw - dx * 0.007;
    userPitch = clamp(down.pitch + dy * 0.005, -0.25, 0.85);
  }
});
addEventListener("pointerup", () => {
  // ドラッグせずに離したら、冷えた塊を上から落とす
  if (down && !down.moved && blobs.length < 12) blobs.push(newBlob(3.3, 0.1));
  down = null;
  scr.style.cursor = "grab";
});
addEventListener(
  "wheel",
  (e) => {
    heat = clamp(heat - e.deltaY * 0.001, 0.2, 2);
  },
  { passive: true },
);
addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    paused = !paused;
    e.preventDefault();
  }
  if (e.key === "ArrowUp") heat = clamp(heat + 0.1, 0.2, 2);
  if (e.key === "ArrowDown") heat = clamp(heat - 0.1, 0.2, 2);
  if (e.key === "r") resetBlobs();
  if (e.key === "i") toggleInfo();
});

/* ---------------- 説明パネル ---------------- */
// 最初は開いておき、[x] か i キーで畳む
const info = document.getElementById("info");
const infoBtn = info.querySelector("button");
function toggleInfo() {
  const closed = info.classList.toggle("closed");
  infoBtn.textContent = closed ? "[?] about" : "[x]";
  infoBtn.setAttribute("aria-expanded", String(!closed));
}
infoBtn.addEventListener("click", () => {
  toggleInfo();
  infoBtn.blur(); // Space で一時停止したときに、ボタンが押されないようにする
});
// パネルの上の操作は、視点の回転や蝋の追加として扱わない
for (const type of ["pointerdown", "pointerup", "wheel"]) {
  info.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
}

/* ---------------- ループ ---------------- */
let T = 0,
  last = performance.now(),
  fpsAcc = 0,
  fpsN = 0;
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05);
  last = now;
  fpsAcc += dt;
  fpsN++;
  if (fpsAcc > 0.5) {
    fps = fpsN / fpsAcc;
    fpsAcc = 0;
    fpsN = 0;
  }
  if (!paused) {
    T += dt;
    updateBlobs(dt, T);
  }
  if (!down) autoYaw += dt * 0.08;
  setCamera();
  render();
  compose();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
