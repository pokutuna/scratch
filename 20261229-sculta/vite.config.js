import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const read = (path) => readFileSync(new URL(`node_modules/${path}`, import.meta.url), "utf8");
const sculta = JSON.parse(read("sculta-3d/package.json"));

// site/ に含まれるライブラリの著作権表示をまとめて出力する
const licenses = {
  name: "licenses",
  apply: "build",
  generateBundle() {
    const source = ["sculta-3d", "three"]
      .map((name) => `${name} ${JSON.parse(read(`${name}/package.json`)).version}\n\n${read(`${name}/LICENSE`).trim()}\n`)
      .join("\n----\n\n");
    this.emitFile({ type: "asset", fileName: "licenses.txt", source });
  },
};

export default defineConfig({
  base: "./",
  build: { outDir: "site", emptyOutDir: true, target: "es2022", chunkSizeWarningLimit: 1200 },
  worker: { format: "es" },
  plugins: [licenses],
  define: { __SCULTA_VERSION__: JSON.stringify(sculta.version) },
});
