// Verify.lean の反例を元の TypeScript で再現する: contains([1, 3, 5, 7], 7)
// 7 は配列の末尾にあるので仕様では true
// 終了コード 42: バグを再現 / 0: 仕様どおり
import { contains } from "./search.ts";

const got = contains([1, 3, 5, 7], 7);
console.log(`contains([1, 3, 5, 7], 7) = ${got} (expected true)`);
console.log(`contains([5], 5) = ${contains([5], 5)} (expected true)`);
process.exit(got === true ? 0 : 42);
