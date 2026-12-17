// cases.txt の各入力で修正版の overlaps を呼び、`[入力] => 1|0|FAULT` を出力する
import { readFileSync } from "node:fs";
import { overlaps } from "../booking_fixed.ts";

for (const line of readFileSync(process.env.DIFFTEST_CASES!, "utf8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [a, b, c, d] = line.split(" ").map(Number);
  let res: string;
  try {
    res = overlaps(a, b, c, d) ? "1" : "0";
  } catch {
    res = "FAULT";
  }
  console.log(`[${line}] => ${res}`);
}
