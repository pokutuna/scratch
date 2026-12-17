// Verify.lean の反例を元の TypeScript で再現する: pageCount(20, 10)
// 20 件は 10 件ずつ 2 ページに収まる。仕様では 2
// 終了コード 42: バグを再現 / 0: 仕様どおり
import { pageCount } from "./pagination.ts";

const got = pageCount(20, 10);
console.log(`pageCount(20, 10) = ${got} (expected 2)`);
process.exit(got === 2 ? 0 : 42);
