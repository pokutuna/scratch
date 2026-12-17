/**
 * 昇順に並んだ配列 xs に target が含まれるなら true を返す。
 */
export function contains(xs: number[], target: number): boolean {
  let lo = 0;
  let hi = xs.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (xs[mid] === target) return true;
    if (xs[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}
