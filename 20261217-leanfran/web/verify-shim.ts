// leanfran/verify の model() の代わり。ブラウザでは関数をそのまま返すだけでよい
export function model<F>(fn: F): F {
  return fn
}
