// cases.txt の各入力 (target のあとに xs の要素) で修正版の contains を呼び、`[入力] => 1|0|FAULT` を出力する
import { readFileSync } from "node:fs";
import { contains } from "../search_fixed.ts";

for (const line of readFileSync(process.env.DIFFTEST_CASES!, "utf8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [target, ...xs] = line.split(" ").map(Number);
  let res: string;
  try {
    res = contains(xs, target) ? "1" : "0";
  } catch {
    res = "FAULT";
  }
  console.log(`[${line}] => ${res}`);
}
