const code = import.meta.glob("../models/*/*.sculta", { query: "?raw", import: "default", eager: true });
const thumbs = import.meta.glob("../images/*.png", { import: "default", eager: true });
const logs = import.meta.glob("../logs/*.json", { import: "default" });
const logImages = import.meta.glob("../logs/*/*.webp", { import: "default", eager: true });

// view は最初のカメラの向き (glTF の Y が上)。tip はコードの上に出す、値を変えて試せる箇所の案内
const meta = [
  { id: "pelican", title: "自転車に乗るペリカン", view: [0.75, 0.32, 1] },
  { id: "radial-engine", title: "星型 9 気筒エンジン", view: [0.5, 0.3, 1], tip: "theta (クランクの角度) を変えると、ピストンとロッド、バルブの位置が変わります。" },
  { id: "pagoda", title: "五重塔", view: [0.6, 0.25, 1] },
  { id: "planetary-gear", title: "印刷してそのまま回る遊星歯車", view: [0.4, 1, 0.9], tip: "turn (つまみの角度) を 135 にすると、歯車が回ってドームが割れた状態になります。" },
  { id: "lighthouse", title: "灯台の岬のジオラマ", view: [0.6, 0.5, 1] },
];

export const entries = meta.map((m) => ({
  ...m,
  thumb: thumbs[`../images/${m.id}.png`],
  // v1.sculta, v2.sculta, ... を番号順に並べる
  versions: Object.keys(code)
    .map((path) => path.match(/models\/([^/]+)\/v(\d+)\.sculta$/))
    .filter((hit) => hit?.[1] === m.id)
    .map((hit) => ({ n: Number(hit[2]), code: code[hit.input] }))
    .sort((a, b) => a.n - b.n),
  loadLog: logs[`../logs/${m.id}.json`],
  logImage: (name) => logImages[`../logs/${m.id}/${name}`],
}));
