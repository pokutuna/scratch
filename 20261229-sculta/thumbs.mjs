// 各モデルの最終版を描画し、images/<id>.png に保存する。npm run thumbs で実行する
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { loadSculta } from "sculta-3d";

const engine = await loadSculta();
for (const id of readdirSync("models")) {
  const last = Math.max(...readdirSync(`models/${id}`).map((f) => Number(f.match(/^v(\d+)\.sculta$/)?.[1] ?? 0)));
  const session = engine.createSession();
  try {
    const t0 = performance.now();
    const { parts } = session.eval(readFileSync(`models/${id}/v${last}.sculta`, "utf8"), { strict: true });
    const ms = Math.round(performance.now() - t0);
    writeFileSync(`images/${id}.png`, session.exportViewPngBytes({ scene: true, size: 800, view: "iso", labels: false }));
    console.log(`${id}/v${last}: ${Object.keys(parts).length} parts, ${ms} ms`);
  } finally {
    session.free();
  }
}
