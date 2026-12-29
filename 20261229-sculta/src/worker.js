import { loadSculta } from "sculta-3d/edge";
import wasmUrl from "sculta-3d/sculta.wasm?url";

let session;

function build(code) {
  const next = engine.createSession();
  try {
    const t0 = performance.now();
    const obs = next.eval(code, { strict: true });
    const ms = performance.now() - t0;
    const glb = next.exportSceneBytes("glb");
    session?.free();
    session = next;
    return {
      ms,
      glb,
      text: obs.text,
      warnings: obs.warnings,
      parts: Object.entries(obs.parts).map(([name, p]) => ({
        name,
        size: p.size,
        volume: p.volume,
        tris: p.tris,
        watertight: p.watertight,
      })),
    };
  } catch (e) {
    next.free();
    throw e;
  }
}

const ready = loadSculta(fetch(new URL(wasmUrl, import.meta.url)));
let engine;

self.onmessage = async ({ data: { id, type, code, format } }) => {
  try {
    engine ??= await ready;
    const result = type === "build" ? build(code) : { bytes: session.exportSceneBytes(format) };
    self.postMessage({ id, result });
  } catch (e) {
    self.postMessage({ id, error: String(e?.message ?? e) });
  }
};
