// cases.txt の各入力で修正版の pageCount を呼び、`[入力] => 結果` を出力する
import { readFileSync } from "node:fs";
import { pageCount } from "../pagination_fixed.ts";

for (const line of readFileSync(process.env.DIFFTEST_CASES!, "utf8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [total, perPage] = line.split(" ").map(Number);
  let res: string;
  try {
    res = BigInt(pageCount(total, perPage)).toString();
  } catch {
    res = "FAULT";
  }
  console.log(`[${line}] => ${res}`);
}
