// Verify.lean の反例を元の TypeScript で再現する: overlaps(0, 100, 10, 20)
// 予約 B [10, 20) は A [0, 100) に含まれ、10〜19 分を共有する。仕様では true
// 終了コード 42: バグを再現 / 0: 仕様どおり
import { overlaps } from "./booking.ts";

const got = overlaps(0, 100, 10, 20);
console.log(`overlaps(0, 100, 10, 20) = ${got} (expected true)`);
process.exit(got === true ? 0 : 42);
