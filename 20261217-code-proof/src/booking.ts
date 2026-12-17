/**
 * 2 つの予約が時間帯を共有するなら true を返す。
 * 予約は半開区間 [start, end) で、時刻は分単位の整数、start < end。
 * 終了時刻と開始時刻が一致するだけ (連続する予約) なら重複しない。
 */
export function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  const startsInside = bStart <= aStart && aStart < bEnd;
  const endsInside = bStart < aEnd && aEnd <= bEnd;
  return startsInside || endsInside;
}
