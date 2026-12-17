// 開発者が書いた (ありがちな) テスト。バグのある版もすべて通る
import assert from "node:assert/strict";
import { overlaps } from "./booking.ts";
import { pageCount } from "./pagination.ts";
import { contains } from "./search.ts";

assert.equal(overlaps(0, 60, 30, 90), true); // 後半が重なる
assert.equal(overlaps(30, 90, 0, 60), true); // 前半が重なる
assert.equal(overlaps(0, 60, 60, 120), false); // 連続する予約
assert.equal(overlaps(0, 60, 120, 180), false); // 離れている

assert.equal(pageCount(5, 10), 1);
assert.equal(pageCount(15, 10), 2);

assert.equal(contains([1, 3, 5, 7], 3), true);
assert.equal(contains([1, 3, 5, 7], 4), false);
assert.equal(contains([], 1), false);
console.log("all tests passed");
