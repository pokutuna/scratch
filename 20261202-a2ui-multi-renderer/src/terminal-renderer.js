// 自作の A2UI レンダラー (ターミナル風)
//
// A2UI のレンダラーは「core + フレームワークのアダプター + カタログ」の 3 層でできている。
// ここでは core (@a2ui/web_core) をそのまま使い、アダプターだけを素の DOM で書く。
//
// - MessageProcessor (main.js) がメッセージを検証して SurfaceModel を更新する
// - NodeResolver が平らなコンポーネント辞書を ComponentNode の木に組み立てる。
//   子の参照は ComponentNode に、@path や @call は ResolvedBinding に、action は関数に解決済み
// - このファイルは各 node の props (signal) を effect で購読し、変わった node の DOM だけを更新する
//
// 公式の Lit レンダラーと同じ SurfaceModel を描くので、片方で入力した値はもう片方にも即座に反映される。

import {
  NodeResolver,
  effect,
  getValue,
  isComponentNode,
  isWritable,
} from "@a2ui/web_core";

/**
 * surface を container に描画する。戻り値は後片付けの関数。
 * @param {import("@a2ui/web_core").SurfaceModel} surface
 * @param {HTMLElement} container
 */
export function mountSurface(surface, container) {
  const frame = h("section", "t-surface");
  frame.append(h("div", "t-surface-title", `┤ surface: ${surface.id} ├`));
  const body = h("div", "t-surface-body");
  frame.append(body);
  container.append(frame);

  const resolver = new NodeResolver(surface, surface.defaultCatalog);
  const slot = new ChildSlot(body);
  const stop = effect(() => {
    const root = getValue(resolver.rootNode);
    slot.set(root ? [root] : []);
    if (!root)
      body.replaceChildren(h("div", "t-waiting", "waiting for root..."));
  });

  return () => {
    stop();
    slot.dispose();
    resolver.dispose();
    frame.remove();
  };
}

// ---- 子 node の DOM を node.id ごとに使い回す ----

class ChildSlot {
  /** @param {HTMLElement} parent */
  constructor(parent) {
    this.parent = parent;
    /** @type {Map<string, NodeView>} */
    this.views = new Map();
  }

  /** @param {import("@a2ui/web_core").ComponentNode[]} nodes */
  set(nodes) {
    const next = new Map();
    for (const node of nodes) {
      next.set(node.id, this.views.get(node.id) ?? new NodeView(node));
    }
    for (const [id, view] of this.views) if (!next.has(id)) view.dispose();
    this.views = next;
    this.parent.replaceChildren(...[...next.values()].map((v) => v.el));
  }

  dispose() {
    for (const view of this.views.values()) view.dispose();
    this.views.clear();
  }
}

class NodeView {
  /** @param {import("@a2ui/web_core").ComponentNode} node */
  constructor(node) {
    this.node = node;
    /** 子を入れる場所。props が変わるたびに作り直さないよう、名前ごとに持つ */
    /** @type {Map<string, ChildSlot>} */
    this.slots = new Map();
    /** コンポーネントごとのローカル状態 (選択中のタブなど) */
    this.local = {};

    if (node.isPlaceholder) {
      // まだ届いていないコンポーネント。届くと NodeResolver が別の node に差し替える
      this.el = h("div", "t-placeholder", `░░ ${node.componentId} ░░`);
      this.stop = () => {};
      return;
    }

    const build = COMPONENTS[node.type] ?? unknownComponent;
    this.el = h("div", `t-node t-${node.type}`);
    this.el.dataset.id = node.componentId;
    const update = build(this);
    this.stop = effect(() => {
      const props = getValue(node.props);
      update(props);
      if (props.weight != null) this.el.style.flex = String(props.weight);
    });
    node.onDestroyed.subscribe(() => this.dispose());
  }

  /** name の場所に子 node を並べる */
  children(name, parent, nodes) {
    let slot = this.slots.get(name);
    if (!slot || slot.parent !== parent) {
      slot?.dispose();
      slot = new ChildSlot(parent);
      this.slots.set(name, slot);
    }
    slot.set(nodes.filter(isComponentNode));
  }

  dispose() {
    this.stop();
    for (const slot of this.slots.values()) slot.dispose();
    this.slots.clear();
  }
}

// ---- 各コンポーネントの描画 ----
// build(view) は一度だけ呼ばれて DOM の骨組みを作り、props を受け取る更新関数を返す。
// props の値は ResolvedBinding ({ value }) か、子なら ComponentNode、action なら関数になっている。

const val = (binding) => binding?.value;
const text = (binding) => {
  const v = val(binding);
  return v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
};

/** 双方向バインディング。書き込めるときだけデータモデルを更新する */
const write = (binding, value) => {
  if (binding && isWritable(binding)) binding.set(value);
};

const COMPONENTS = {
  Text(view) {
    return (p) => {
      view.el.classList.toggle("t-caption", p.variant === "caption");
      view.el.innerHTML = miniMarkdown(text(p.text));
    };
  },

  Image(view) {
    const img = h("img");
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    view.el.append(img);
    return (p) => {
      const url = text(p.url);
      if (isSafeUrl(url) && img.getAttribute("src") !== url) img.src = url;
      img.alt = text(p.description);
      img.style.objectFit =
        p.fit === "scaleDown" ? "scale-down" : (p.fit ?? "cover");
      view.el.dataset.variant = p.variant ?? "mediumFeature";
    };
  },

  Icon(view) {
    return (p) => {
      const name = text(p.name);
      view.el.textContent = ICONS[name] ?? `[${name}]`;
      view.el.title = name;
    };
  },

  Video(view) {
    return (p) => mediaLink(view, "VIDEO", text(p.url));
  },

  AudioPlayer(view) {
    return (p) => mediaLink(view, "AUDIO", text(p.url), text(p.description));
  },

  Row: flexContainer("row"),
  Column: flexContainer("column"),

  List(view) {
    return (p) => {
      view.el.dataset.direction = p.direction ?? "vertical";
      view.el.style.alignItems = ALIGN[p.align] ?? "";
      view.children("children", view.el, [p.children ?? []].flat());
    };
  },

  Card(view) {
    return (p) => view.children("child", view.el, [p.child]);
  },

  Divider(view) {
    return (p) => {
      view.el.dataset.axis = p.axis ?? "horizontal";
    };
  },

  Tabs(view) {
    const bar = h("div", "t-tabbar");
    const panel = h("div", "t-tabpanel");
    view.el.append(bar, panel);
    view.local.selected = 0;
    let last = [];
    const render = () => {
      bar.replaceChildren(
        ...last.map((tab, i) => {
          const b = h("button", "t-tab", ` ${text(tab.title)} `);
          b.classList.toggle("t-active", i === view.local.selected);
          b.onclick = () => {
            view.local.selected = i;
            render();
          };
          return b;
        }),
      );
      view.children("panel", panel, [last[view.local.selected]?.child]);
    };
    return (p) => {
      last = p.tabs ?? [];
      if (view.local.selected >= last.length) view.local.selected = 0;
      render();
    };
  },

  Modal(view) {
    const trigger = h("span", "t-modal-trigger");
    const overlay = h("div", "t-modal-overlay");
    const box = h("div", "t-modal-box");
    const close = h("button", "t-modal-close", "[x]");
    const content = h("div");
    box.append(close, content);
    overlay.append(box);
    overlay.hidden = true;
    view.el.append(trigger, overlay);
    trigger.addEventListener("click", () => (overlay.hidden = false), true);
    close.onclick = () => (overlay.hidden = true);
    overlay.onclick = (e) => {
      if (e.target === overlay) overlay.hidden = true;
    };
    return (p) => {
      view.children("trigger", trigger, [p.trigger]);
      view.children("content", content, [p.content]);
    };
  },

  Button(view) {
    const button = h("button", "t-button");
    const errors = h("div", "t-errors");
    view.el.append(button, errors);
    let action;
    button.onclick = () => action?.();
    return (p) => {
      action = p.action;
      button.dataset.variant = p.variant ?? "default";
      // @checks が通らない間は押せない (validationResults は core が評価済み)
      button.disabled = p.isValid === false;
      errors.textContent = failures(p);
      view.children("child", button, [p.child]);
    };
  },

  TextField(view) {
    const label = h("label", "t-label");
    const row = h("div", "t-input-row");
    const errors = h("div", "t-errors");
    view.el.append(label, row, errors);
    let input;
    let binding;
    return (p) => {
      binding = p.value;
      label.textContent = text(p.label);
      const tag = p.variant === "longText" ? "textarea" : "input";
      const type =
        p.variant === "obscured"
          ? "password"
          : p.variant === "number"
            ? "number"
            : "text";
      if (
        !input ||
        input.tagName.toLowerCase() !== tag ||
        input.type !== type
      ) {
        input = h(tag, "t-input");
        if (tag === "input") input.type = type;
        input.oninput = () =>
          write(
            binding,
            p.variant === "number" && input.value !== ""
              ? Number(input.value)
              : input.value,
          );
        row.replaceChildren(h("span", "t-prompt", ">"), input);
      }
      input.placeholder = text(p.placeholder);
      setInputValue(input, text(p.value));
      errors.textContent = failures(p);
    };
  },

  CheckBox(view) {
    const button = h("button", "t-check");
    view.el.append(button);
    let binding;
    button.onclick = () => write(binding, !val(binding));
    return (p) => {
      binding = p.value;
      button.textContent = `${val(p.value) ? "[x]" : "[ ]"} ${text(p.label)}`;
    };
  },

  ChoicePicker(view) {
    const label = h("div", "t-label");
    const options = h("div", "t-options");
    view.el.append(label, options);
    return (p) => {
      const single = p.variant === "mutuallyExclusive";
      const chips = p.displayStyle === "chips";
      const selected = [val(p.value) ?? []].flat();
      label.textContent = text(p.label);
      options.dataset.style = chips ? "chips" : "list";
      options.replaceChildren(
        ...(p.options ?? []).map((opt) => {
          const on = selected.includes(opt.value);
          const mark = chips
            ? on
              ? "<*>"
              : "< >"
            : single
              ? on
                ? "(*)"
                : "( )"
              : on
                ? "[x]"
                : "[ ]";
          const b = h("button", "t-check", `${mark} ${text(opt.label)}`);
          b.classList.toggle("t-on", on);
          b.onclick = () => {
            // 押した時点の値から計算する (描画時の selected は古いことがある)
            const current = [val(p.value) ?? []].flat();
            const next = single
              ? [opt.value]
              : current.includes(opt.value)
                ? current.filter((v) => v !== opt.value)
                : [...current, opt.value];
            write(p.value, next);
          };
          return b;
        }),
      );
    };
  },

  Slider(view) {
    const label = h("div", "t-label");
    const track = h("div", "t-slider");
    const bar = h("span", "t-slider-bar");
    const range = h("input", "t-slider-range");
    range.type = "range";
    track.append(bar, range);
    view.el.append(label, track);
    let binding;
    range.oninput = () => write(binding, Number(range.value));
    return (p) => {
      binding = p.value;
      const min = p.min ?? 0;
      const max = p.max ?? 100;
      const v = Number(val(p.value) ?? min);
      range.min = String(min);
      range.max = String(max);
      range.step = p.steps ? String((max - min) / p.steps) : "any";
      setInputValue(range, String(v));
      const width = 20;
      const filled = Math.round(((v - min) / (max - min || 1)) * width);
      bar.textContent = `[${"█".repeat(filled)}${"·".repeat(width - filled)}] ${formatNum(v)}`;
      label.textContent = text(p.label);
    };
  },

  DateTimeInput(view) {
    const label = h("label", "t-label");
    const input = h("input", "t-input");
    view.el.append(
      label,
      h("div", "t-input-row", [h("span", "t-prompt", ">"), input]),
    );
    let binding;
    input.oninput = () => write(binding, input.value);
    return (p) => {
      binding = p.value;
      const date = p.enableDate !== false;
      const time = p.enableTime === true;
      input.type = date && time ? "datetime-local" : time ? "time" : "date";
      label.textContent = text(p.label);
      setInputValue(input, text(p.value));
    };
  },
};

function flexContainer(direction) {
  return (view) => (p) => {
    view.el.style.flexDirection = direction;
    view.el.style.justifyContent = JUSTIFY[p.justify] ?? "";
    view.el.style.alignItems = ALIGN[p.align] ?? "";
    view.children("children", view.el, [p.children ?? []].flat());
  };
}

function unknownComponent(view) {
  return () => {
    view.el.textContent = `?? unknown component: ${view.node.type}`;
    view.el.classList.add("t-unknown");
  };
}

function mediaLink(view, kind, url, description = "") {
  view.el.replaceChildren(
    isSafeUrl(url)
      ? Object.assign(h("a", "", `▶ [${kind}] ${description || url}`), {
          href: url,
          target: "_blank",
          rel: "noopener noreferrer",
        })
      : h("span", "", `▶ [${kind}] (no url)`),
  );
}

const failures = (p) =>
  (p.validationResults ?? [])
    .filter((r) => r.valid === false)
    .map((r) => `! ${r.message}`)
    .join("\n");

/** フォーカス中にカーソルが飛ばないよう、値が違うときだけ書き換える */
function setInputValue(input, value) {
  if (input.value !== value) input.value = value;
}

const formatNum = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

const JUSTIFY = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  spaceBetween: "space-between",
  spaceAround: "space-around",
  spaceEvenly: "space-evenly",
  stretch: "stretch",
};
const ALIGN = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
};

// basic catalog の Icon 名 (Material Symbols 由来) を端末で出せる文字に置き換える
const ICONS = {
  accountCircle: "☺",
  add: "+",
  arrowBack: "←",
  arrowForward: "→",
  attachFile: "⌘",
  calendarToday: "▦",
  call: "☏",
  camera: "◉",
  check: "✓",
  close: "✕",
  delete: "⌫",
  download: "↓",
  edit: "✎",
  event: "▦",
  error: "‼",
  favorite: "♥",
  favoriteOff: "♡",
  folder: "▭",
  help: "?",
  home: "⌂",
  info: "ℹ",
  locationOn: "⌖",
  lock: "▣",
  lockOpen: "□",
  mail: "✉",
  menu: "≡",
  moreVert: "⋮",
  moreHoriz: "⋯",
  notificationsOff: "∅",
  notifications: "♪",
  payment: "¤",
  person: "☺",
  phone: "☏",
  photo: "▨",
  print: "⎙",
  refresh: "↻",
  search: "⌕",
  send: "➤",
  settings: "⚙",
  share: "⇪",
  shoppingCart: "⛟",
  star: "★",
  starHalf: "⯪",
  starOff: "☆",
  upload: "↑",
  visibility: "◎",
  visibilityOff: "◌",
  warning: "⚠",
};

// ---- 小さな Markdown (見出し、強調、コード、リンク、箇条書き) ----

function miniMarkdown(src) {
  const inline = (s) =>
    escapeHtml(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*([^*]+)\*/g, "$1<i>$2</i>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) =>
        isSafeUrl(url)
          ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`
          : label,
      );
  return src
    .split("\n")
    .map((line) => {
      const heading = line.match(/^(#{1,6})\s+(.*)$/);
      if (heading) {
        const level = heading[1].length;
        return `<div class="t-h t-h${level}">${"#".repeat(level)} ${inline(heading[2])}</div>`;
      }
      const item = line.match(/^\s*[-*]\s+(.*)$/);
      if (item) return `<div class="t-li">  • ${inline(item[1])}</div>`;
      return line.trim() === "" ? "<br>" : `<div>${inline(line)}</div>`;
    })
    .join("");
}

const escapeHtml = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

/** エージェントが渡す URL は http(s) だけ通す */
function isSafeUrl(url) {
  try {
    return ["http:", "https:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

function h(tag, className = "", content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (Array.isArray(content)) el.append(...content);
  else if (content != null) el.textContent = content;
  return el;
}
