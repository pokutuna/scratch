/**
 * total 件を 1 ページ perPage 件ずつ表示するのに必要なページ数。
 * total は 0 以上、perPage は 1 以上の整数。
 */
export function pageCount(total: number, perPage: number): number {
  return Math.floor(total / perPage) + 1;
}
