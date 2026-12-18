import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  resolve: {
    // typescript/ の生成コードと web/ が同じ leanfran の実行時ライブラリを使うようにする
    dedupe: ["leanfran"],
    alias: {
      // typescript/src/verified.ts の model() はブラウザでは不要。leanfran/verify は Node の API を使うので差し替える
      "leanfran/verify": fileURLToPath(new URL("./web/verify-shim.ts", import.meta.url)),
    },
  },
  build: { outDir: "site", emptyOutDir: true, target: "es2022" },
});
