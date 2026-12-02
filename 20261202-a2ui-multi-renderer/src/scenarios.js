// API キーなしで見られる、手書きの A2UI ストリーム
//
// steps: 最初に流すメッセージ。actions: ボタンが押されたときに返すメッセージ (action 名ごと)。
// ticker: 一定間隔で返すメッセージ (構造はそのままで、データモデルだけを更新し続ける例)。

const V = "1.0";
const CATALOG =
  "https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json";
const path = (p) => ({ "@path": p });
const fmt = (value) => ({ "@call": "formatString", args: { value } });

const create = (surfaceId, extra = {}) => ({
  version: V,
  createSurface: { surfaceId, catalogId: CATALOG, ...extra },
});
const components = (surfaceId, list) => ({
  version: V,
  updateComponents: { surfaceId, components: list },
});
const data = (surfaceId, p, value) => ({
  version: V,
  updateDataModel: { surfaceId, path: p, value },
});
const text = (id, value, variant) => ({
  id,
  component: "Text",
  text: value,
  ...(variant && { variant }),
});
const button = (id, labelId, name, context, extra = {}) => ({
  id,
  component: "Button",
  child: labelId,
  action: { event: { name, context } },
  ...extra,
});

// ---- 1. 旅行プラン: フォーム → 結果 ----

const trip = {
  id: "trip",
  title: "旅行プランを立てる (フォームと双方向バインディング)",
  prompt: "京都 2 泊の旅行プランを立てて",
  steps: [
    create("trip_form"),
    components("trip_form", [
      { id: "root", component: "Card", child: "form" },
      {
        id: "form",
        component: "Column",
        children: [
          "title",
          "dates",
          "budget",
          "budget_label",
          "interests",
          "pace",
          "notes",
          "submit",
        ],
      },
      text("title", "# 京都 2 泊 3 日\n条件を入れると、その場で行程を組みます"),
    ]),
    components("trip_form", [
      { id: "dates", component: "Row", children: ["start", "end"] },
      {
        id: "start",
        component: "DateTimeInput",
        label: "出発日",
        value: path("/trip/start"),
        enableDate: true,
        weight: 1,
      },
      {
        id: "end",
        component: "DateTimeInput",
        label: "帰る日",
        value: path("/trip/end"),
        enableDate: true,
        weight: 1,
      },
    ]),
    components("trip_form", [
      {
        id: "budget",
        component: "Slider",
        label: "1 人あたりの予算 (千円)",
        min: 20,
        max: 200,
        value: path("/trip/budget"),
      },
      text("budget_label", fmt("予算は **${/trip/budget},000 円** くらい")),
    ]),
    components("trip_form", [
      {
        id: "interests",
        component: "ChoicePicker",
        label: "興味のあること",
        variant: "multipleSelection",
        displayStyle: "chips",
        options: [
          { label: "寺社", value: "temple" },
          { label: "庭園", value: "garden" },
          { label: "食べ歩き", value: "food" },
          { label: "喫茶店", value: "cafe" },
          { label: "美術館", value: "museum" },
        ],
        value: path("/trip/interests"),
      },
      {
        id: "pace",
        component: "ChoicePicker",
        label: "ペース",
        variant: "mutuallyExclusive",
        options: [
          { label: "のんびり", value: "slow" },
          { label: "ふつう", value: "normal" },
          { label: "詰め込む", value: "packed" },
        ],
        value: path("/trip/pace"),
      },
    ]),
    components("trip_form", [
      {
        id: "notes",
        component: "TextField",
        label: "メモ",
        placeholder: "例: 朝が弱い、甘いものが好き",
        value: path("/trip/notes"),
        variant: "longText",
      },
      button(
        "submit",
        "submit_label",
        "plan_trip",
        {
          start: path("/trip/start"),
          end: path("/trip/end"),
          budget: path("/trip/budget"),
          interests: path("/trip/interests"),
          pace: path("/trip/pace"),
        },
        {
          variant: "primary",
          "@checks": [
            {
              condition: {
                "@call": "required",
                args: { value: path("/trip/interests") },
              },
              message: "興味のあることを 1 つ以上選んでください",
            },
          ],
        },
      ),
      text("submit_label", "行程を組む"),
    ]),
    data("trip_form", "/trip", {
      start: "2027-03-20",
      end: "2027-03-22",
      budget: 60,
      interests: ["temple", "cafe"],
      pace: ["slow"],
      notes: "",
    }),
  ],
  actions: {
    plan_trip: [
      create("trip_plan"),
      components("trip_plan", [
        {
          id: "root",
          component: "Column",
          children: ["plan_title", "plan_tabs", "plan_actions"],
        },
        text("plan_title", fmt("## 行程 (${/summary})")),
        {
          id: "plan_tabs",
          component: "Tabs",
          tabs: [
            { title: "1 日目", child: "day1" },
            { title: "2 日目", child: "day2" },
            { title: "3 日目", child: "day3" },
          ],
        },
      ]),
      components("trip_plan", [
        {
          id: "day1",
          component: "List",
          children: { path: "/days/0", componentId: "stop" },
        },
        {
          id: "day2",
          component: "List",
          children: { path: "/days/1", componentId: "stop" },
        },
        {
          id: "day3",
          component: "List",
          children: { path: "/days/2", componentId: "stop" },
        },
      ]),
      components("trip_plan", [
        { id: "stop", component: "Card", child: "stop_row" },
        {
          id: "stop_row",
          component: "Row",
          children: ["stop_icon", "stop_body"],
          align: "center",
        },
        { id: "stop_icon", component: "Icon", name: path("icon") },
        {
          id: "stop_body",
          component: "Column",
          children: ["stop_title", "stop_note"],
          weight: 1,
        },
        text("stop_title", fmt("**${time}** ${place}")),
        text("stop_note", path("note"), "caption"),
      ]),
      data("trip_plan", "/summary", "寺社と喫茶店、のんびり"),
      data("trip_plan", "/days", [
        [
          {
            time: "11:00",
            place: "京都駅 → 東福寺",
            icon: "locationOn",
            note: "通天橋から谷を見下ろす",
          },
          {
            time: "13:00",
            place: "伏見で昼ごはん",
            icon: "favorite",
            note: "酒蔵の並ぶ通りを歩く",
          },
          {
            time: "15:30",
            place: "老舗の喫茶店",
            icon: "star",
            note: "固めのプリンで一休み",
          },
        ],
        [
          {
            time: "08:30",
            place: "南禅寺",
            icon: "locationOn",
            note: "朝の水路閣は人が少ない",
          },
          {
            time: "10:30",
            place: "哲学の道",
            icon: "home",
            note: "銀閣寺まで歩いて 30 分",
          },
          {
            time: "14:00",
            place: "銀閣寺",
            icon: "star",
            note: "銀沙灘の砂の模様",
          },
          {
            time: "16:00",
            place: "出町柳の喫茶店",
            icon: "favorite",
            note: "鴨川デルタを眺めて",
          },
        ],
        [
          {
            time: "09:30",
            place: "下鴨神社",
            icon: "locationOn",
            note: "糺の森を抜ける",
          },
          {
            time: "12:00",
            place: "錦市場で昼",
            icon: "shoppingCart",
            note: "お土産もここで",
          },
          {
            time: "15:00",
            place: "京都駅",
            icon: "arrowForward",
            note: "おつかれさまでした",
          },
        ],
      ]),
      components("trip_plan", [
        {
          id: "plan_actions",
          component: "Row",
          children: ["more_btn"],
          justify: "end",
        },
        button("more_btn", "more_label", "add_rain_plan", {}),
        text("more_label", "雨の日の案も出す"),
      ]),
    ],
    add_rain_plan: [
      components("trip_plan", [
        { id: "plan_actions", component: "Column", children: ["rain_card"] },
        { id: "rain_card", component: "Card", child: "rain_text" },
        text(
          "rain_text",
          "### 雨の日は\n- 京都国立博物館でゆっくり\n- 喫茶店をはしごする\n- 錦市場はアーケードなので濡れない",
        ),
      ]),
    ],
  },
};

// ---- 2. サーバー監視: 構造は 1 回、あとはデータだけ ----

const SERVERS = ["web-1", "web-2", "db-1", "batch-1"];

const monitor = {
  id: "monitor",
  title: "サーバー監視 (データモデルだけを流し続ける)",
  prompt: "サーバーの状態を見せて",
  steps: [
    create("monitor", { sendDataModel: true }),
    components("monitor", [
      { id: "root", component: "Card", child: "body" },
      {
        id: "body",
        component: "Column",
        children: ["head", "list", "updated"],
      },
      {
        id: "head",
        component: "Row",
        children: ["head_icon", "head_text"],
        align: "center",
      },
      { id: "head_icon", component: "Icon", name: "settings" },
      text("head_text", "## サーバー"),
    ]),
    components("monitor", [
      {
        id: "list",
        component: "List",
        children: { path: "/servers", componentId: "server" },
      },
      {
        id: "server",
        component: "Row",
        children: ["srv_icon", "srv_name", "srv_cpu", "srv_btn"],
        align: "center",
      },
      { id: "srv_icon", component: "Icon", name: path("icon") },
      text("srv_name", fmt("**${name}**")),
      {
        id: "srv_cpu",
        component: "Slider",
        label: fmt("CPU ${cpu}%"),
        min: 0,
        max: 100,
        value: path("cpu"),
        weight: 1,
      },
      button(
        "srv_btn",
        "srv_btn_label",
        "restart",
        { server: path("name") },
        { variant: "borderless" },
      ),
      text("srv_btn_label", "再起動"),
      text("updated", fmt("最終更新 ${/updatedAt}"), "caption"),
    ]),
    data("monitor", "/", {
      updatedAt: "--:--:--",
      servers: SERVERS.map((name) => ({ name, cpu: 30, icon: "check" })),
    }),
  ],
  /** @param {number} tick */
  ticker(tick) {
    const i = tick % SERVERS.length;
    const cpu = Math.round(20 + 70 * Math.abs(Math.sin(tick * 0.7 + i)));
    return [
      data("monitor", `/servers/${i}/cpu`, cpu),
      data("monitor", `/servers/${i}/icon`, cpu > 80 ? "warning" : "check"),
      data("monitor", "/updatedAt", new Date().toLocaleTimeString("ja-JP")),
    ];
  },
  actions: {
    restart: (action) => {
      const i = SERVERS.indexOf(action.context.server);
      return [
        data("monitor", `/servers/${i}/icon`, "refresh"),
        data("monitor", `/servers/${i}/cpu`, 0),
      ];
    },
  },
};

export const SCENARIOS = [trip, monitor];
