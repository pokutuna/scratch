// ページの対話部分。window.SRC / RUNS / IMPL は data.js (scripts/build-site.mjs が生成) が定義する
(function () {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const h = (tag, attrs = {}, ...children) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const c of children) if (c != null) el.append(c);
    return el;
  };
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const SVGNS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs = {}) => {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };

  // ---------------------------------------------------------------- Lean の色付け
  // highlight.js に Lean の定義がないので、コメント・文字列・キーワード・数値だけを色分けする
  const LEAN_KW = new Set(
    "def theorem example where namespace end open import fun match with let if then else have show by structure instance at only case from".split(" "),
  );
  const LEAN_TACTIC = new Set(
    "simp simp_all decide rfl omega exact refine intro rintro obtain subst subst_vars cases split and_intros all_goals first try rw change by_cases trivial wp_steps wp_vc wp_if wp_while wp_call wp_eval wp_arith trace_state".split(" "),
  );
  const LEAN_TYPE = new Set("Proc Program Spec State Exit Contract Int Nat Prop List GlobalState Holds".split(" "));
  const CMD = new Set(["IF", "WHILE", "RETURN", "CALL", "SKIP", "ASSERT", "WHEN", "V", "G", "A"]);

  function highlightLeanLine(line, state) {
    // state.block: /- ... -/ コメントの中にいるか
    let out = "";
    let i = 0;
    while (i < line.length) {
      if (state.block) {
        const j = line.indexOf("-/", i);
        if (j < 0) {
          out += `<span class="hljs-comment">${esc(line.slice(i))}</span>`;
          return out;
        }
        out += `<span class="hljs-comment">${esc(line.slice(i, j + 2))}</span>`;
        i = j + 2;
        state.block = false;
        continue;
      }
      const rest = line.slice(i);
      if (rest.startsWith("/-")) {
        state.block = true;
        continue;
      }
      if (rest.startsWith("--")) {
        out += `<span class="hljs-comment">${esc(rest)}</span>`;
        return out;
      }
      let m;
      if ((m = rest.match(/^"[^"]*"/))) {
        out += `<span class="hljs-string">${esc(m[0])}</span>`;
      } else if ((m = rest.match(/^[A-Za-z_][A-Za-z0-9_'.]*/))) {
        const w = m[0];
        if (LEAN_KW.has(w)) out += `<span class="hljs-keyword">${w}</span>`;
        else if (LEAN_TACTIC.has(w)) out += `<span class="lean-tactic">${w}</span>`;
        else if (CMD.has(w)) out += `<span class="hljs-keyword">${w}</span>`;
        else if (LEAN_TYPE.has(w)) out += `<span class="hljs-type">${w}</span>`;
        else out += esc(w);
      } else if ((m = rest.match(/^\d+/))) {
        out += `<span class="hljs-number">${m[0]}</span>`;
      } else {
        out += esc(rest[0]);
        i += 1;
        continue;
      }
      i += m[0].length;
    }
    return out;
  }

  function highlightTsLines(text) {
    // 行ごとに highlight.js をかける。複数行のコメントは自前で色を付ける
    let inDoc = false;
    return text.split("\n").map((line) => {
      if (inDoc || line.trimStart().startsWith("/*")) {
        inDoc = !line.includes("*/");
        return `<span class="hljs-comment">${esc(line)}</span>`;
      }
      return window.hljs ? hljs.highlight(line, { language: "typescript" }).value : esc(line);
    });
  }

  // 行番号付きのコード表示。lines は HTML 文字列の配列
  function codeView(lines, { start = 1, cls = "" } = {}) {
    const pre = h("pre", { class: `cv ${cls}` });
    const code = h("code", { class: "nohighlight" });
    lines.forEach((html, k) => {
      const row = h("span", { class: "cv-line", "data-line": String(start + k) });
      row.innerHTML = `<span class="cv-no">${start + k}</span>${html || " "}`;
      code.append(row);
    });
    pre.append(code);
    return pre;
  }

  function leanLines(text) {
    const st = { block: false };
    return text.split("\n").map((l) => highlightLeanLine(l, st));
  }

  // ---------------------------------------------------------------- TS と Lean の行対応
  // TS の行番号 → Verify.lean の行番号の範囲
  const MAPS = {
    overlaps: {
      src: "booking",
      lean: [22, 31],
      map: { 6: [22, 25], 7: [26, 27], 8: [28, 29], 9: [30, 31] },
      notes: {
        6: "関数は手続き (Proc) になる。引数は params に並ぶ",
        7: "boolean は持てないので、条件が成り立てば 1、成り立たなければ 0 を変数に入れる",
        8: "2 つ目の boolean も同じように 1 / 0 にする",
        9: "どちらかが 0 でなければ 1 (true) を返す",
      },
    },
    "page-count": {
      src: "pagination",
      lean: [20, 23],
      map: { 5: [20, 22], 6: [23, 23] },
      notes: {
        5: "引数 2 つの手続きになる",
        6: "Math.floor(a / b) は整数の割り算 / に置き換える (2^53 未満の非負整数なら結果が一致する)",
      },
    },
    contains: {
      src: "search",
      lean: [22, 35],
      map: { 4: [22, 25], 5: [26, 26], 6: [27, 27], 7: [28, 28], 8: [29, 29], 9: [30, 31], 10: [32, 33], 11: [34, 34], 13: [35, 35] },
      notes: {
        4: "配列 xs はグローバルな配列として持ち、長さ n と target を引数で渡す",
        5: "::= が代入",
        6: "xs.length - 1",
        7: "while は WHILE。ここがバグの行 (lo < hi)",
        8: "Math.floor((lo + hi) / 2) は整数の割り算 (lo + hi は 0 以上)",
        9: "見つかれば 1 (true) を返す。A \"xs\" i が xs[i] の読み取り",
        10: "xs[mid] < target なら lo を進める",
        11: "そうでなければ hi を戻す",
        13: "ループを抜けたら 0 (false) を返す",
      },
    },
  };

  function mountPair(el) {
    const name = el.dataset.run;
    const cfg = MAPS[name];
    const ts = SRC[cfg.src];
    const verify = RUNS[name]["Verify.lean"].split("\n");
    const [a, b] = cfg.lean;
    const left = codeView(highlightTsLines(ts.replace(/\n$/, "")), { cls: "ts" });
    const right = codeView(leanLines(verify.slice(a - 1, b).join("\n")), { start: a, cls: "lean" });
    const note = h("p", { class: "pair-note", text: "左の TypeScript の行にカーソルを合わせると、対応する Lean の行が光る" });
    const inv = {};
    for (const [t, [x, y]] of Object.entries(cfg.map)) for (let k = x; k <= y; k++) inv[k] = Number(t);
    const clear = () => el.querySelectorAll(".cv-line.on").forEach((n) => n.classList.remove("on"));
    const select = (t) => {
      clear();
      if (!cfg.map[t]) return;
      left.querySelector(`[data-line="${t}"]`).classList.add("on");
      const [x, y] = cfg.map[t];
      for (let k = x; k <= y; k++) right.querySelector(`[data-line="${k}"]`)?.classList.add("on");
      note.textContent = `TS ${t} 行目 → Lean ${x === y ? x : `${x}〜${y}`} 行目: ${cfg.notes[t]}`;
    };
    left.querySelectorAll(".cv-line").forEach((n) => {
      const t = Number(n.dataset.line);
      if (cfg.map[t]) {
        n.classList.add("linked");
        n.addEventListener("mouseenter", () => select(t));
        n.addEventListener("click", () => select(t));
      }
    });
    right.querySelectorAll(".cv-line").forEach((n) => {
      const t = inv[Number(n.dataset.line)];
      if (t) {
        n.classList.add("linked");
        n.addEventListener("mouseenter", () => select(t));
        n.addEventListener("click", () => select(t));
      }
    });
    el.append(
      h("div", { class: "pair" }, h("div", {}, h("div", { class: "pair-h", text: `src/${cfg.src}.ts` }), left), h("div", {}, h("div", { class: "pair-h", text: `.code-proof/breeze/${name}/Verify.lean (encoding)` }), right)),
      note,
    );
  }

  // ---------------------------------------------------------------- Verify.lean を節ごとに読む
  const SECTION_HELP = {
    "": "ファイルの頭。使う Lean ライブラリ (code-proof に同梱の LHL) を読み込み、名前空間を開く。読まなくてよい",
    Encoding:
      "TS の関数を、LHL という小さな手続き型言語に書き写したもの。prog がプログラム全体で、main は入力を読んで関数を呼び、結果を r に入れる試験用の呼び出し役。最後の checkProgram で、未宣言の変数がないかなどを機械的に確かめる",
    Specification:
      "仕様。pre は「どんな入力を考えるか」(前提)、post は「実行が終わったとき何が成り立つべきか」。docstring の文をそのまま論理式にしたもので、ここまでの範囲は freeze され、後から書き換えると監査で落ちる",
    "Checks against the tests":
      "既存テストとの突き合わせ。エンコードを Lean の中で実行してテストと同じ答えになるか、仕様の post が期待値を受け入れ、間違った値を拒否するかを確かめる。仕様が緩すぎないかの確認にもなる",
    Refutation:
      "反例。具体的な入力でエンコードを実行し、post を満たさないことを示す。最後の theorem ... _not_ok は「すべての入力で仕様を満たす、は偽」という定理で、Lean がこの証明を検査する",
    Proof:
      "証明。関数の契約 (Contract) とループ不変条件を立て、すべての入力で post が成り立つことを示す。by 以降は証明の手順 (tactic) で、読み飛ばしてよい。最後の theorem ... _ok が結論",
  };

  function splitSections(text) {
    const lines = text.split("\n");
    const secs = [];
    let cur = { title: "", start: 1, lines: [] };
    lines.forEach((l, k) => {
      const m = l.match(/^\/-! ## (.+?)(\s*-\/)?$/) || l.match(/^\/-! ## (.+)$/);
      if (m) {
        secs.push(cur);
        cur = { title: m[1].replace(/\s*-\/$/, ""), start: k + 1, lines: [] };
      }
      cur.lines.push(l);
    });
    secs.push(cur);
    return secs.filter((x) => x.lines.join("").trim());
  }

  function mountExplorer(el) {
    const names = Object.keys(RUNS);
    const select = h("select", { "aria-label": "ラン" });
    for (const n of names) select.append(h("option", { value: n, text: n }));
    select.value = el.dataset.run || names[0];
    const tabs = h("div", { class: "lx-tabs", role: "tablist" });
    const help = h("p", { class: "lx-help" });
    const body = h("div", { class: "lx-body" });
    const meta = h("p", { class: "lx-meta" });
    let secs = [];
    const show = (k) => {
      tabs.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-selected", String(j === k)));
      const sec = secs[k];
      help.textContent = SECTION_HELP[sec.title] ?? "";
      body.replaceChildren(codeView(leanLines(sec.lines.join("\n")), { start: sec.start, cls: "lean" }));
    };
    const load = () => {
      const text = RUNS[select.value]["Verify.lean"];
      secs = splitSections(text);
      tabs.replaceChildren(
        ...secs.map((sec, k) =>
          h("button", { type: "button", role: "tab", onclick: () => show(k) }, (sec.title || "imports") + ` (${sec.lines.length})`),
        ),
      );
      const thm = text.match(/^theorem (\w+) : (.+?)(?: :=|$)/m);
      meta.innerHTML = thm
        ? `${text.trimEnd().split("\n").length} 行。結論の定理: <code>${esc(thm[1])} : ${esc(thm[2])}</code>`
        : "";
      show(Math.max(0, secs.findIndex((x) => x.title === "Specification")));
    };
    select.addEventListener("change", load);
    el.append(h("div", { class: "lx-top" }, h("label", {}, "ラン: ", select), meta), tabs, help, body);
    load();
  }

  // ---------------------------------------------------------------- 例 1: 予約の重複
  const overlapsBug = (a, b, c, d) => IMPL.booking.overlaps(a, b, c, d);
  const overlapsFix = (a, b, c, d) => IMPL.booking_fixed.overlaps(a, b, c, d);
  // 仕様: ある 1 分 t が [a, b) と [c, d) の両方に入る (定義どおり全探索する)
  const sharesMinute = (a, b, c, d) => {
    for (let t = Math.min(a, c); t < Math.max(b, d); t++) if (a <= t && t < b && c <= t && t < d) return true;
    return false;
  };

  function verdict(label, val, ok) {
    return h("div", { class: `vd ${ok ? "ok" : "ng"}` }, h("span", { class: "vd-l", text: label }), h("strong", { text: String(val) }), h("span", { class: "vd-s", text: ok ? "仕様どおり" : "仕様と違う" }));
  }

  function slider(label, min, max, step, value, oninput) {
    const out = h("output", { text: String(value) });
    const input = h("input", { type: "range", min, max, step, value });
    input.addEventListener("input", () => {
      out.textContent = input.value;
      oninput(Number(input.value));
    });
    return { el: h("label", { class: "sl" }, h("span", { text: label }), input, out), input, out };
  }

  function mountOverlaps(el) {
    const st = { a: 0, b: 60, c: 30, d: 90 };
    const W = 600, X0 = 40, SC = 4.5; // 0〜120 分
    const svg = s("svg", { viewBox: `0 0 ${W} 150`, role: "img", "aria-label": "予約 A と B のタイムライン" });
    const res = h("div", { class: "vds" });
    const sl = {};
    const set = (k, v) => {
      st[k] = v;
      sl[k].input.value = v;
      sl[k].out.textContent = v;
    };
    const draw = () => {
      if (st.a >= st.b) set("b", Math.min(120, st.a + 5));
      if (st.c >= st.d) set("d", Math.min(120, st.c + 5));
      svg.replaceChildren();
      for (let t = 0; t <= 120; t += 10) {
        svg.append(s("line", { x1: X0 + t * SC, x2: X0 + t * SC, y1: 18, y2: 118, class: "grid" }));
        const tx = s("text", { x: X0 + t * SC, y: 136, "text-anchor": "middle", class: "small" });
        tx.textContent = `${t}`;
        svg.append(tx);
      }
      const shared = [Math.max(st.a, st.c), Math.min(st.b, st.d)];
      if (shared[0] < shared[1])
        svg.append(s("rect", { x: X0 + shared[0] * SC, y: 18, width: (shared[1] - shared[0]) * SC, height: 100, class: "shared" }));
      const bar = (y, lo, hi, cls, label) => {
        svg.append(s("rect", { x: X0 + lo * SC, y, width: (hi - lo) * SC, height: 28, rx: 5, class: cls }));
        const tx = s("text", { x: 8, y: y + 19, class: "lbl" });
        tx.textContent = label;
        svg.append(tx);
      };
      bar(30, st.a, st.b, "barA", "A");
      bar(76, st.c, st.d, "barB", "B");
      const spec = sharesMinute(st.a, st.b, st.c, st.d);
      const bug = overlapsBug(st.a, st.b, st.c, st.d);
      const fix = overlapsFix(st.a, st.b, st.c, st.d);
      res.replaceChildren(verdict("仕様 (1 分でも共有するか)", spec, true), verdict("src/booking.ts", bug, bug === spec), verdict("src/booking_fixed.ts", fix, fix === spec));
      drawMap();
    };
    for (const [k, label] of [["a", "A 開始"], ["b", "A 終了"], ["c", "B 開始"], ["d", "B 終了"]]) {
      sl[k] = slider(label, 0, 120, 5, st[k], (v) => {
        st[k] = v;
        draw();
      });
    }
    const preset = (label, v) =>
      h("button", { type: "button", onclick: () => { for (const [k, x] of Object.entries(v)) set(k, x); draw(); } }, label);

    // A を固定して B の開始 × 終了の全組を塗り分ける
    const map = s("svg", { viewBox: "0 0 600 330", role: "img", "aria-label": "B の開始と終了の全組についての判定" });
    const drawMap = () => {
      map.replaceChildren();
      const N = 24, cs = 11, x0 = 70, y0 = 20; // 0..115 step 5
      let bad = 0, all = 0;
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const c = i * 5, d = (j + 1) * 5;
          if (c >= d) continue;
          all++;
          const spec = sharesMinute(st.a, st.b, c, d), bug = overlapsBug(st.a, st.b, c, d);
          const cls = bug !== spec ? "cell-bad" : spec ? "cell-t" : "cell-f";
          if (bug !== spec) bad++;
          const r = s("rect", { x: x0 + i * cs, y: y0 + (N - 1 - j) * cs, width: cs - 1, height: cs - 1, class: cls });
          const tt = s("title");
          tt.textContent = `B = [${c}, ${d}): 仕様 ${spec} / 実装 ${bug}`;
          r.append(tt);
          r.addEventListener("click", () => { set("c", c); set("d", d); draw(); });
          map.append(r);
        }
      }
      const t1 = s("text", { x: x0 + (N * cs) / 2, y: y0 + N * cs + 22, "text-anchor": "middle", class: "small" });
      t1.textContent = "B の開始 (0〜115 分)";
      const t2 = s("text", { x: 18, y: y0 + (N * cs) / 2, "text-anchor": "middle", class: "small", transform: `rotate(-90 18 ${y0 + (N * cs) / 2})` });
      t2.textContent = "B の終了 (5〜120 分)";
      const cur = s("rect", { x: x0 + (st.c / 5) * cs - 1, y: y0 + (N - st.d / 5) * cs - 1, width: cs + 1, height: cs + 1, class: "cell-cur" });
      map.append(t1, t2, cur);
      const lx = x0 + N * cs + 30;
      [["cell-t", "どちらも true"], ["cell-f", "どちらも false"], ["cell-bad", "実装が仕様と違う (反例)"]].forEach(([c, l], k) => {
        map.append(s("rect", { x: lx, y: y0 + k * 24, width: 14, height: 14, class: c }));
        const tx = s("text", { x: lx + 22, y: y0 + k * 24 + 12, class: "small" });
        tx.textContent = l;
        map.append(tx);
      });
      const sum = s("text", { x: lx, y: y0 + 100, class: "small" });
      sum.textContent = `A = [${st.a}, ${st.b}) のとき`;
      const sum2 = s("text", { x: lx, y: y0 + 120, class: "small" });
      sum2.textContent = `${all} 組中 ${bad} 組が反例`;
      map.append(sum, sum2);
    };

    el.append(
      h("div", { class: "presets" },
        preset("テスト 1: 後半が重なる", { a: 0, b: 60, c: 30, d: 90 }),
        preset("テスト 3: 連続する予約", { a: 0, b: 60, c: 60, d: 120 }),
        preset("Lean が見つけた反例: B が A の内側", { a: 0, b: 100, c: 10, d: 20 }),
      ),
      h("figure", {}, svg, h("figcaption", { text: "図: 予約 A と B。網掛けは両方に含まれる時間帯" })),
      h("div", { class: "sls" }, ...Object.values(sl).map((x) => x.el)),
      res,
      h("figure", {}, map, h("figcaption", { text: "図: A を上のスライダーの値に固定し、B の開始と終了の全組で src/booking.ts を仕様と比べた結果。マスをクリックすると B がその値になる" })),
    );
    draw();
  }

  // ---------------------------------------------------------------- 例 2: ページ数
  const pageBug = (t, p) => IMPL.pagination.pageCount(t, p);
  const pageFix = (t, p) => IMPL.pagination_fixed.pageCount(t, p);
  // 仕様: r * perPage >= total を満たす最小の r >= 0 (定義どおり数える)
  const pageSpec = (t, p) => {
    let r = 0;
    while (r * p < t) r++;
    return r;
  };

  function mountPages(el) {
    const st = { t: 15, p: 10 };
    const pages = h("div", { class: "pages" });
    const res = h("div", { class: "vds" });
    const sl = {
      t: slider("total (件数)", 0, 60, 1, st.t, (v) => { st.t = v; draw(); }),
      p: slider("perPage (1 ページの件数)", 1, 12, 1, st.p, (v) => { st.p = v; draw(); }),
    };
    const set = (k, v) => { st[k] = v; sl[k].input.value = v; sl[k].out.textContent = v; };
    const map = s("svg", { viewBox: "0 0 640 210", role: "img", "aria-label": "total と perPage の全組についての判定" });
    const draw = () => {
      const spec = pageSpec(st.t, st.p), bug = pageBug(st.t, st.p), fix = pageFix(st.t, st.p);
      pages.replaceChildren();
      for (let k = 0; k < Math.max(bug, spec); k++) {
        const items = Math.max(0, Math.min(st.p, st.t - k * st.p));
        const pg = h("div", { class: `page ${k >= spec ? "extra" : ""}` }, h("div", { class: "page-h", text: `${k + 1}` }));
        const grid = h("div", { class: "page-items" });
        for (let j = 0; j < st.p; j++) grid.append(h("span", { class: j < items ? "it on" : "it" }));
        pg.append(grid);
        pages.append(pg);
      }
      res.replaceChildren(verdict("仕様 (全件が収まる最小のページ数)", spec, true), verdict("src/pagination.ts", bug, bug === spec), verdict("src/pagination_fixed.ts", fix, fix === spec));
      drawMap();
    };
    const drawMap = () => {
      map.replaceChildren();
      const cs = 9, x0 = 70, y0 = 10, T = 61, P = 12;
      let bad = 0;
      for (let t = 0; t < T; t++) {
        for (let p = 1; p <= P; p++) {
          const isBad = pageBug(t, p) !== pageSpec(t, p);
          if (isBad) bad++;
          const r = s("rect", { x: x0 + t * cs, y: y0 + (P - p) * cs, width: cs - 1, height: cs - 1, class: isBad ? "cell-bad" : "cell-f" });
          const tt = s("title");
          tt.textContent = `pageCount(${t}, ${p}): 仕様 ${pageSpec(t, p)} / 実装 ${pageBug(t, p)}`;
          r.append(tt);
          r.addEventListener("click", () => { set("t", t); set("p", p); draw(); });
          map.append(r);
        }
      }
      for (const [t, p] of [[5, 10], [15, 10]])
        map.append(s("circle", { cx: x0 + t * cs + cs / 2 - 0.5, cy: y0 + (P - p) * cs + cs / 2 - 0.5, r: 6, class: "test-mark" }));
      map.append(s("rect", { x: x0 + st.t * cs - 1, y: y0 + (P - st.p) * cs - 1, width: cs + 1, height: cs + 1, class: "cell-cur" }));
      const t1 = s("text", { x: x0 + (T * cs) / 2, y: y0 + P * cs + 20, "text-anchor": "middle", class: "small" });
      t1.textContent = "total (0〜60)";
      const t2 = s("text", { x: 20, y: y0 + (P * cs) / 2, "text-anchor": "middle", class: "small", transform: `rotate(-90 20 ${y0 + (P * cs) / 2})` });
      t2.textContent = "perPage (1〜12)";
      const t3 = s("text", { x: x0, y: y0 + P * cs + 42, class: "small" });
      t3.textContent = `${T * P} 組中 ${bad} 組が反例 (赤)。丸は既存テストの 2 点で、どちらも反例ではない`;
      map.append(t1, t2, t3);
    };
    el.append(
      h("div", { class: "presets" },
        h("button", { type: "button", onclick: () => { set("t", 15); set("p", 10); draw(); } }, "テスト: pageCount(15, 10)"),
        h("button", { type: "button", onclick: () => { set("t", 20); set("p", 10); draw(); } }, "Lean が見つけた反例: pageCount(20, 10)"),
      ),
      h("div", { class: "sls" }, sl.t.el, sl.p.el),
      res,
      h("figure", {}, pages, h("figcaption", { text: "図: 各ページに入る件数。点線のページは src/pagination.ts だけが数える、何も入らないページ" })),
      h("figure", {}, map, h("figcaption", { text: "図: total と perPage の全組で src/pagination.ts を仕様と比べた結果。左端の列 (total = 0) が反例になるのは、0 件を 0 ページと解釈したため。マスをクリックすると上の値が変わる" })),
    );
    draw();
  }

  // ---------------------------------------------------------------- 例 3: 二分探索
  // src/search*.ts と同じ手順をたどり、各ステップの lo / hi / mid を記録する (結果は実物の関数と突き合わせる)
  function traceSearch(xs, target, inclusive) {
    const steps = [];
    let lo = 0, hi = xs.length - 1;
    for (;;) {
      const cont = inclusive ? lo <= hi : lo < hi;
      if (!cont) {
        steps.push({ lo, hi, mid: null, note: `${inclusive ? "lo <= hi" : "lo < hi"} が偽 (lo=${lo}, hi=${hi}) なのでループを抜けて false` });
        return { steps, result: false };
      }
      const mid = Math.floor((lo + hi) / 2);
      if (xs[mid] === target) {
        steps.push({ lo, hi, mid, note: `xs[${mid}] = ${xs[mid]} が target なので true` });
        return { steps, result: true };
      }
      if (xs[mid] < target) {
        steps.push({ lo, hi, mid, note: `xs[${mid}] = ${xs[mid]} < ${target} なので lo = ${mid + 1}` });
        lo = mid + 1;
      } else {
        steps.push({ lo, hi, mid, note: `xs[${mid}] = ${xs[mid]} > ${target} なので hi = ${mid - 1}` });
        hi = mid - 1;
      }
    }
  }

  function mountSearch(el) {
    const arr = h("input", { type: "text", value: "1, 3, 5, 7", "aria-label": "配列", size: "24" });
    const tgt = h("input", { type: "number", value: "7", "aria-label": "target", style: "width:5em" });
    const out = h("div", { class: "traces" });
    const draw = () => {
      const xs = arr.value.split(/[,\s]+/).filter(Boolean).map(Number).filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
      const target = Number(tgt.value);
      const spec = xs.includes(target);
      out.replaceChildren();
      for (const [label, mod, inclusive] of [["src/search.ts (while (lo < hi))", "search", false], ["src/search_fixed.ts (while (lo <= hi))", "search_fixed", true]]) {
        const real = IMPL[mod].contains(xs, target);
        const tr = traceSearch(xs, target, inclusive);
        const box = h("div", { class: "trace" }, h("div", { class: "pair-h", text: label }));
        tr.steps.forEach((st, k) => {
          const row = h("div", { class: "tr-row" });
          const cells = h("div", { class: "cells" });
          xs.forEach((x, i) => {
            const inRange = i >= st.lo && i <= st.hi;
            const c = h("span", { class: `cell ${inRange ? "in" : ""} ${i === st.mid ? "mid" : ""}` }, String(x));
            const marks = [i === st.lo ? "lo" : null, i === st.hi ? "hi" : null, i === st.mid ? "mid" : null].filter(Boolean).join(" ");
            cells.append(h("span", { class: "cellw" }, c, h("span", { class: "mk", text: marks || " " })));
          });
          if (!xs.length) cells.append(h("span", { class: "muted", text: "(空の配列)" }));
          row.append(h("span", { class: "tr-k", text: `${k + 1}` }), cells, h("span", { class: "tr-n", text: st.note }));
          box.append(row);
        });
        box.append(verdict("結果", real, real === spec));
        if (real !== tr.result) box.append(h("p", { class: "muted", text: "注意: トレースと実物の結果が一致しない" }));
        out.append(box);
      }
    };
    arr.addEventListener("input", draw);
    tgt.addEventListener("input", draw);
    const preset = (label, a, t) => h("button", { type: "button", onclick: () => { arr.value = a; tgt.value = t; draw(); } }, label);
    el.append(
      h("div", { class: "presets" },
        preset("テスト: [1,3,5,7] から 3", "1, 3, 5, 7", 3),
        preset("Lean が見つけた反例: [1,3,5,7] から 7", "1, 3, 5, 7", 7),
        preset("[5] から 5", "5", 5),
        preset("重複あり", "2, 2, 2, 4, 4, 9", 9),
      ),
      h("div", { class: "sls" }, h("label", { class: "sl" }, h("span", { text: "xs (昇順に並べ替える)" }), arr), h("label", { class: "sl" }, h("span", { text: "target" }), tgt)),
      out,
      h("p", { class: "muted small", text: "灰色の外側は探索範囲 [lo, hi] の外。結果の欄は、ページに埋め込んだ実物の関数 (src/*.ts から型を外したもの) を呼んだ値" }),
    );
    draw();
  }

  // ---------------------------------------------------------------- ソース表示
  function mountSource(el) {
    const name = el.dataset.src;
    el.append(codeView(highlightTsLines(SRC[name].replace(/\n$/, "")), { cls: "ts" }));
    const bug = el.dataset.bug;
    if (bug) bug.split(",").forEach((n) => el.querySelector(`[data-line="${n}"]`)?.classList.add("bug"));
  }

  function mountLean(el) {
    const text = RUNS[el.dataset.run]["Verify.lean"].split("\n");
    const [a, b] = el.dataset.lines.split("-").map(Number);
    el.append(codeView(leanLines(text.slice(a - 1, b).join("\n")), { start: a, cls: "lean" }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-widget]").forEach((el) => {
      const w = el.dataset.widget;
      try {
        ({ pair: mountPair, explorer: mountExplorer, overlaps: mountOverlaps, pages: mountPages, search: mountSearch, source: mountSource, lean: mountLean })[w](el);
      } catch (e) {
        el.append(h("p", { class: "muted", text: `表示に失敗した: ${e.message}` }));
        console.error(e);
      }
    });
  });
})();
