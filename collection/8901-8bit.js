window.pixelBatch("8901-8bit",[
function(){
const ui_lock_secure_8bit = (() => {
  // セキュリティ鍵　12fps・36コマ
  const S = 24, N = 36;
  const K = "#14182e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#46587a", b: "#8ea6cf", c: "#d9e8ff",
    d: "#14387d", e: "#2563c9", f: "#4a9eff", g: "#9be0ff",
    h: "#85450b", i: "#cf7d15", j: "#f5be2a", k: "#fff08c",
    m: "#4c5973", n: "#9bb0cc", o: "#eef5ff",
    w: "#ffffff", K: "#14182e"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }
  function raw(x, y, color) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 1 || yi < 1 || xi >= S - 1 || yi >= S - 1) return;
    buf[yi * S + xi] = color;
  }

  const shield = [
    ".......cc.......",
    "....cccbbccc....",
    ".cccbggggggbccc.",
    ".cbgfffffffgebc.",
    ".cbffffffffeebc.",
    ".cbffffffffeeac.",
    ".cbffffffeeeeac.",
    ".cbfffffeeeeeac.",
    ".cbfffeeeeeddac.",
    "..cbffeeeeddac..",
    "..cbffeeedddac..",
    "...cbeeedddac...",
    "...cbeeddddac...",
    "....cbedddac....",
    ".....cbddac.....",
    "......caac......",
    ".......aa......."
  ];

  const lock = [
    "..nooo..",
    ".no..on.",
    ".no..on.",
    ".mm..mm.",
    "kjjjjjji",
    "kjjKKjji",
    "jjjKKjji",
    "jjjKKjji",
    "iiijjiii",
    "hhiiiiih"
  ];

  const shieldMask = [];
  for (let j = 0; j < shield.length; j++) {
    for (let i = 0; i < shield[j].length; i++) {
      const ch = shield[j][i];
      if (ch === "d" || ch === "e" || ch === "f" || ch === "g") {
        shieldMask.push([4 + i, 3 + j]);
      }
    }
  }

  function render(t) {
    buf = new Array(S * S).fill("");
    paint(4, 3, shield);

    // 盾表面を斜めに駆け抜ける光の帯
    const sweep = (t % 36) * 1.15 - 6;
    for (const [x, y] of shieldMask) {
      const d = (x + y) - sweep;
      if (d >= 0 && d < 1.6) buf[y * S + x] = "#ffffff";
      else if (d >= 1.6 && d < 3.4) buf[y * S + x] = "#b8f0ff";
    }

    // 中央の黄金の南京錠
    paint(8, 7, lock);

    // 南京錠の左下に光沢パルス
    if (t >= 14 && t <= 19) set(9, 11, "w");
    if (t >= 15 && t <= 18) set(10, 11, "k");

    // 4近傍の濃い紺アウトライン
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const idx = y * S + x;
        if (!buf[idx] && (buf[idx - 1] || buf[idx + 1] || buf[idx - S] || buf[idx + S])) {
          out[idx] = K;
        }
      }
    }

    // 右上のきらめき星（枠内・非接触）
    const sp = t % 18;
    if (sp >= 2 && sp <= 10) {
      raw(19, 4, "#ffffff");
      if (sp >= 4 && sp <= 8) {
        raw(18, 4, "#9be0ff");
        raw(20, 4, "#9be0ff");
        raw(19, 3, "#9be0ff");
        raw(19, 5, "#9be0ff");
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_lock_secure_8bit;
},
function(){
const ui_dark_mode_moon_8bit = (() => {
  // ダークモード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#0f1224";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    r: "#5270b8", R: "#82a4e8", d: "#1b2859", n: "#121a3d",
    c: "#c47812", g: "#f2b824", y: "#ffe45e", w: "#fffbd1",
    W: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const badge = [
    "......RRRRRR......",
    "....RRrddddrRR....",
    "...RrddddddddrR...",
    "..Rrddddddddddrr..",
    ".RrddddddddddddrR.",
    ".RddddnnnnnnddddR.",
    "Rrdddnnnnnnnnddddr",
    "RdddnnnnnnnnnndddR",
    "RdddnnnnnnnnnndddR",
    "RdddnnnnnnnnnndddR",
    "RdddnnnnnnnnnndddR",
    "rdddnnnnnnnnnndddr",
    ".rdddnnnnnnnndddr.",
    ".rddddnnnnnnddddr.",
    "..rrddddddddddrr..",
    "...rrddddddddrr...",
    "....rrddddddrr....",
    "......rrrrrr......"
  ];

  const moonA = [
    "...wwy..",
    "..wyyg..",
    ".wyyg...",
    ".yyg....",
    "wygg....",
    "yygg....",
    "yygg....",
    ".yygg...",
    ".ggyg...",
    "..gyygy.",
    "...ccyg."
  ];

  const moonB = [
    "....wwy.",
    "..wyygg.",
    ".wyyg...",
    ".yyg....",
    "wyyg....",
    "yygg....",
    "yygg....",
    ".yygg...",
    ".cyyg...",
    "..cgyyg.",
    "....ccg."
  ];

  const moonC = [
    "..wwy...",
    ".wyyg...",
    "wyyg....",
    "yyg.....",
    "yyg.....",
    "yygg....",
    ".yygg...",
    ".gyyg...",
    "..gyygy.",
    "...cgyy.",
    "....ccc."
  ];

  function star(cx, cy, ph) {
    if (ph === 0) return;
    set(cx, cy, ph === 2 ? "W" : "w");
    if (ph >= 2) {
      set(cx - 1, cy, "y");
      set(cx + 1, cy, "y");
      set(cx, cy - 1, "y");
      set(cx, cy + 1, "y");
    }
    if (ph === 3) {
      set(cx - 1, cy - 1, "c");
      set(cx + 1, cy + 1, "c");
      set(cx, cy, "W");
    }
  }

  function render(t) {
    buf = new Array(S * S).fill("");
    paint(3, 3, badge);

    // 三日月がゆったり傾く
    const s = Math.sin(t * Math.PI * 2 / N);
    const moon = s > 0.38 ? moonB : s < -0.38 ? moonC : moonA;
    const my = s > 0.5 ? 6 : 7;
    paint(6, my, moon);

    // 二つの星が交互に瞬く
    const p1 = (t + 8) % 24;
    const s1 = p1 < 5 ? 1 : p1 < 12 ? 2 : p1 < 16 ? 3 : 2;
    const p2 = (t + 10) % 24;
    const s2 = p2 < 5 ? 1 : p2 < 12 ? 2 : p2 < 16 ? 3 : 2;
    star(16, 8, s1);
    star(15, 14, s2);

    // バッジの縁を小さな反射が巡る
    const rimIdx = t % 24;
    if (rimIdx < 6) {
      const rx = 8 + rimIdx;
      set(rx, 3, "W");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_dark_mode_moon_8bit;
},
function(){
const gui_party_badge_8bit = (() => {
  // パーティ編成　12fps・36コマ
  const S = 24, N = 36;
  const K = "#141126";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#8f4a0e", b: "#d88818", c: "#ffd038", d: "#fff4a8",
    e: "#0f1e47", f: "#1b3f8c", g: "#2e67c9",
    h: "#263d78", i: "#5e87d4",
    j: "#244c9e", k: "#7cb8ff",
    m: "#3d8ee0", n: "#b5ecff",
    w: "#ffffff", K: "#141126"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const crest = [
    ".......dc.......",
    "....dddccddd....",
    ".ddcbggggggbcdd.",
    ".cgeeeeeeeeegbc.",
    ".cgeeeeeeeeegbc.",
    ".cgeeeeeeeeegba.",
    ".cgeeeeeeeeegba.",
    ".cgeeeeeeeeegba.",
    ".cfefffffffefba.",
    "..cfeffffffeba..",
    "..cfeffffefeba..",
    "...cfefffefba...",
    "...cfefffeba...",
    "....cfefeba....",
    ".....cbbba.....",
    "......caa......",
    ".......a......."
  ];

  const star = [
    "..d..",
    ".dwd.",
    "dcccd",
    ".ccc.",
    "b.b.b"
  ];

  function bust(cx, topY, head, shoulder, hi) {
    const h = hi ? "n" : head;
    const sh = hi ? "k" : shoulder;
    // 丸い頭（3x2）
    set(cx, topY, h);
    set(cx + 1, topY, hi ? "w" : h);
    set(cx, topY + 1, head);
    set(cx + 1, topY + 1, h);
    // しっかりした肩（4x2）
    set(cx - 1, topY + 2, sh);
    set(cx, topY + 2, shoulder);
    set(cx + 1, topY + 2, shoulder);
    set(cx + 2, topY + 2, sh);
    set(cx - 1, topY + 3, shoulder);
    set(cx, topY + 3, shoulder);
    set(cx + 1, topY + 3, shoulder);
    set(cx + 2, topY + 3, shoulder);
  }

  function render(t) {
    buf = new Array(S * S).fill("");
    paint(4, 3, crest);

    // 三人のシルエット（左: 紺 / 右: 水色 / 中央: 青・手前で少し高い）
    const ph = Math.floor(t / 9);
    bust(6, 9, "h", "i", ph === 0 || ph === 3);
    bust(16, 9, "m", "n", ph === 2 || ph === 3);
    bust(11, 7, "k", "j", ph === 1 || ph === 3);

    // 下部に濃い縁の黄金の五芒星をすっきり配置
    for (let j = -1; j <= 5; j++) {
      for (let i = -1; i <= 5; i++) {
        if (i >= 0 && i < 5 && j >= 0 && j < 5 && star[j][i] !== ".") continue;
        const near =
          (i > 0 && j >= 0 && j < 5 && star[j][i - 1] !== ".") ||
          (i < 4 && j >= 0 && j < 5 && star[j][i + 1] !== ".") ||
          (j > 0 && i >= 0 && i < 5 && star[j - 1][i] !== ".") ||
          (j < 4 && i >= 0 && i < 5 && star[j + 1][i] !== ".");
        if (near) set(9 + i, 12 + j, "K");
      }
    }
    paint(9, 12, star);
    set(11, 14, (t % 12 < 5) ? "w" : "d");

    // 盾の上端と星頂点のきらめき
    if (t >= 18 && t <= 24) {
      set(11, 3, "w");
      set(12, 3, "d");
    }
    if (t % 18 >= 4 && t % 18 <= 8) {
      set(11, 12, "w");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_party_badge_8bit;
},
function(){
const gui_guild_emblem_8bit = (() => {
  // ギルド紋章　12fps・36コマ
  const S = 24, N = 36;
  const K = "#210e1c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#5e2b14", b: "#a15124", c: "#d9823c",
    d: "#8f4a0e", e: "#e6a722", f: "#ffdf59", g: "#fff8c2",
    h: "#5c0f22", i: "#9e1930", j: "#d42d3e", k: "#f0545e",
    s: "#50617d", t: "#a3badc", u: "#f0f7ff",
    w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const pole = [
    ".fccccccccccccf.",
    "fbbbbbbbbbbbbbbf",
    ".daaaaaaaaaaaad."
  ];

  const bannerBase = [
    "fjjjjjjjjjjjje",
    "ekjjjjjjjjjjie",
    "ejjjjjjjjjjjie",
    "ejjjjjjjjjjjie",
    "ejjjjjjjjjjjiD",
    "ejjjjjjjjjjjiD",
    "ejjjjjjjjjjiid",
    "ejjjjiiiiiiiid",
    "ejjjii..iiiiid",
    "ejjii....iiiid",
    "ejii......iiid",
    "ehi........ihd",
    ".h..........h."
  ];

  const emblem = [
    "..g.....u.",
    ".fgf...tu.",
    ".eff..tu..",
    "..efftu...",
    "...ettu...",
    "...ttfe...",
    "..ts.efe..",
    ".dse..ffd.",
    ".e.....d.."
  ];

  function render(t) {
    buf = new Array(S * S).fill("");
    paint(4, 3, pole);

    // 旗の裾がゆったり波打つ
    const wave = Math.sin(t * Math.PI * 2 / N);
    for (let j = 0; j < bannerBase.length; j++) {
      const row = bannerBase[j];
      const sw = j < 4 ? 0 : j < 8 ? Math.round(wave * 0.65) : Math.round(wave * 1.15);
      for (let i = 0; i < row.length; i++) {
        let ch = row[i];
        if (ch === ".") continue;
        if (ch === "D") ch = "d";
        set(5 + i + sw, 6 + j, ch);
      }
    }

    // 交差した金の羽根と銀の剣
    const ew = Math.round(wave * 0.45);
    paint(7 + ew, 7, emblem);

    // 金の紋章にきらめく光沢
    const glint = t % 18;
    if (glint >= 2 && glint <= 4) {
      set(15 + ew, 7, "w");
      set(14 + ew, 8, "w");
    } else if (glint >= 5 && glint <= 7) {
      set(12 + ew, 10, "w");
      set(11 + ew, 11, "g");
    } else if (glint >= 8 && glint <= 10) {
      set(9 + ew, 8, "w");
      set(10 + ew, 9, "w");
    }

    // 旗上部の金飾りに小さなキラッ
    if (t >= 20 && t <= 25) set(4, 3, "w");
    if (t >= 26 && t <= 31) set(19, 3, "w");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_guild_emblem_8bit;
},
function(){
const gui_save_crystal_8bit = (() => {
  // セーブの結晶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#10162e";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#11377d", b: "#1e63c9", c: "#48a4f7", d: "#9ce6ff", w: "#ffffff",
    r: "#2884e0", R: "#72e3ff",
    p: "#2c3452", q: "#50618a", t: "#849ac4",
    g: "#d9921c", y: "#ffe066"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const crystalPhases = [
    [
      "...dw...",
      "..dcwc..",
      ".dcbcbc.",
      "dcwbbbba",
      "dccbbbba",
      ".dcbbba.",
      "..dbba..",
      "...ba..."
    ],
    [
      "...wd...",
      "..cwcd..",
      ".cbccbc.",
      "bbbbccwa",
      "bbbcccca",
      ".bbccca.",
      "..bbca..",
      "...ab..."
    ],
    [
      "...dw...",
      "..cdbc..",
      ".cdcbbc.",
      "cddbbaba",
      "cdcbbaaa",
      ".cdbbaa.",
      "..cbba..",
      "...aa..."
    ],
    [
      "...wd...",
      "..dwcb..",
      ".dccbba.",
      "ccwbbbba",
      "ccbbbbaa",
      ".cbbbaa.",
      "..bbaa..",
      "...aa..."
    ]
  ];

  const base = [
    "...qqttqq...",
    ".ggggyygggg.",
    "ppqqqqqqqqpp",
    "pppppppppppp"
  ];

  function render(t) {
    buf = new Array(S * S).fill("");

    // 台座
    paint(6, 17, base);

    // 広がる光の輪
    const ring = t % 24;
    if (ring < 12) {
      for (let x = 7; x <= 16; x++) set(x, 15, x === 11 || x === 12 ? "w" : "R");
      set(6, 16, "r");
      set(17, 16, "r");
    } else {
      for (let x = 6; x <= 17; x++) set(x, 16, x % 3 === 0 ? "R" : "r");
      set(8, 15, "R");
      set(15, 15, "R");
    }

    // 浮遊して回転する結晶
    const cy = Math.round(Math.sin(t * Math.PI * 2 / N) * 1.1);
    const phase = Math.floor(t / 12) % 4;
    paint(8, 5 + cy, crystalPhases[phase]);

    // 周囲に昇る小さな光粒
    const s1 = (t + 4) % 24;
    if (s1 < 14) set(5, 14 - Math.floor(s1 / 2), s1 % 4 < 2 ? "w" : "d");
    const s2 = (t + 16) % 24;
    if (s2 < 14) set(18, 13 - Math.floor(s2 / 2), s2 % 4 < 2 ? "y" : "R");

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_save_crystal_8bit;
},
function(){
const gui_shop_coin_8bit = (() => {
  // お店アイコン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#24121b";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    b: "#6b3818", B: "#a85c28",
    r: "#911926", R: "#d93036", h: "#ff6666",
    v: "#b5c2d9", W: "#ffffff",
    c: "#8f4a0e", g: "#d98816", y: "#f5c42a", k: "#fff08a"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const awning = [
    "yBBBBBBBBBBBBBBBy",
    "bRRWWWRRWWWRRWWWR",
    ".hRWWWRRWWWRRWWWR",
    ".RRWWWRRWWWRRWWWR",
    ".RRWWWRRWWWRRWWWR",
    ".rRvvvrRvvvrRvvvr"
  ];

  const coinWide = [
    "..kkkyy...",
    ".kyyyyggg.",
    "kyygkgyggc",
    "kygkWkgcgc",
    "yygykgyggc",
    "yyygkgyggc",
    ".ggggggcc.",
    "..cccccc.."
  ];

  const coinMid = [
    "..kkyy..",
    ".kyyygc.",
    "kygkyggc",
    "yygkyggc",
    "yygygggc",
    "yyyygggc",
    ".ggcccc.",
    "..cccc.."
  ];

  const coinSlim = [
    ".kyg.",
    "kyggc",
    "yyggc",
    "yyggc",
    "yyggc",
    "yyggc",
    "yggcc",
    ".ccc."
  ];

  const coinEdge = [
    ".ky.",
    "kygc",
    "yygc",
    "yygc",
    "yygc",
    "yygc",
    "yggc",
    ".cc."
  ];

  function render(t) {
    buf = new Array(S * S).fill("");

    // 日よけ屋根が弾む
    const bounce = (t >= 3 && t <= 6) || (t >= 21 && t <= 24) ? -1 : 0;
    paint(3, 4 + bounce, awning);

    // 屋根の下の細い吊り金具
    set(11, 10 + bounce, "b");
    set(12, 10 + bounce, "b");

    // 金貨がくるりと回る
    const sp = t % 18;
    if (sp < 5 || sp >= 15) {
      paint(7, 11, coinWide);
      if (sp === 1 || sp === 2) set(9, 12, "W");
    } else if (sp < 8 || sp >= 12) {
      paint(8, 11, coinMid);
    } else if (sp === 8 || sp === 11) {
      paint(9, 11, coinSlim);
    } else {
      paint(10, 11, coinEdge);
    }

    // キラリと光る金貨の隅
    if (t >= 16 && t <= 20) {
      set(17, 12, "W");
      set(18, 12, "k");
    }
    if (t >= 30 && t <= 34) {
      set(6, 15, "W");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_shop_coin_8bit;
},
function(){
const gui_inn_bed_8bit = (() => {
  // 宿屋アイコン　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1e1326";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#4d2511", b: "#8a4620", c: "#c97838", d: "#ebb068",
    s: "#9cb0cf", t: "#d6e4f7", w: "#ffffff",
    p: "#17377d", q: "#275ec2", r: "#4d94f5", u: "#92ccff",
    g: "#c97c12", y: "#f7c428", k: "#fff5a8"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const bed = [
    "dc................",
    "cb.wwww...uuuuu...",
    "cb.wwwt..urrrrru.c",
    "cb.ttss.urqqqqqrcb",
    "cb.ttttrrqqqqqqqcb",
    "cb.ttttqqqqqqqqqcb",
    "cbsssssppppppppqcb",
    "cbbbbbbbbbbbbbbbcb",
    "abbbbbbbbbbbbbbbaa",
    "aa.aa........aa.aa"
  ];

  const moon = [
    "..ky.",
    ".kyg.",
    "kyg..",
    "yyg..",
    ".yygg",
    "..cgc"
  ];

  function render(t) {
    buf = new Array(S * S).fill("");

    // 木のヘッドボード・フットボード付きのベッド
    paint(3, 10, bed);

    // 掛け布団の柔らかな呼吸
    if (t >= 14 && t <= 34) {
      for (let x = 13; x <= 17; x++) set(x, 10, "u");
    }

    // 右上に浮かぶ三日月がゆったり揺れる
    const my = Math.round(Math.sin(t * Math.PI * 2 / N) * 1.0);
    paint(15, 3 + my, moon);

    // 安らぎの光粒がベッドから左上に昇る（三日月と離して視認性確保）
    const p1 = (t + 6) % 24;
    if (p1 >= 4 && p1 < 18) {
      const y1 = 8 - Math.floor((p1 - 4) / 3);
      set(9 + (p1 % 8 < 4 ? 0 : 1), y1, p1 % 6 < 3 ? "w" : "k");
    }
    const p2 = (t + 18) % 24;
    if (p2 >= 6 && p2 < 18) {
      const y2 = 7 - Math.floor((p2 - 6) / 3);
      set(12, y2, p2 % 6 < 3 ? "k" : "u");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_inn_bed_8bit;
},
function(){
const gui_blacksmith_anvil_8bit = (() => {
  // 鍛冶屋アイコン　12fps・36コマ
  const S = 24, N = 36;
  const K = "#111321";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#242c42", b: "#3c4a6b", c: "#66789c", d: "#a3b5d4", e: "#e1ebfa",
    m: "#5e2c14", n: "#9e5024", o: "#d9823c",
    r: "#ff5c1a", y: "#ffaa1f", w: "#fff6a8", W: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  // 左に尖った角を持つクラシックな金床
  const anvil = [
    "....eeeeeeeeeeeee.",
    ".eeedddddddddddddc",
    "edddddcccccccccccb",
    "..bbbbaaaaaaaaaaa.",
    "......aabbbbbbba..",
    ".....aabbbbbbbbaa.",
    "...aaddccccccbbba.",
    "...abbbbbbbbbbbba."
  ];

  // 斜めに構えた肉厚ハンマー（角張った鉄頭＋真っ直ぐな木柄）
  const hammerUp = [
    ".eeedd...",
    "eedccba..",
    ".dccba...",
    "..b.on...",
    ".....onm.",
    "......onm",
    ".......nm"
  ];

  // 振り上げ（中段）
  const hammerMid = [
    "..eeedd..",
    "..ddccba.",
    "...cb.on.",
    "......onm",
    ".......nm"
  ];

  // 叩きつけ（着地）
  const hammerHit = [
    "..eeeee..",
    "..ddccba.",
    "..ccb.onm",
    ".......nm"
  ];

  function render(t) {
    buf = new Array(S * S).fill("");
    paint(3, 13, anvil);

    const cyc = t % 18;
    const hit = cyc >= 7 && cyc <= 9;
    const mid = cyc === 6 || cyc === 10;

    if (hit) {
      paint(8, 9, hammerHit);
      set(10, 13, "W");
      set(11, 13, "w");
      set(12, 13, "W");
      set(13, 13, "y");
    } else if (mid) {
      paint(8, 7, hammerMid);
    } else {
      paint(8, 3, hammerUp);
    }

    // 叩いた瞬間に弾け跳ぶオレンジと黄の火花
    if (cyc >= 7 && cyc <= 15) {
      const k = cyc - 7;
      const sx1 = 8 - Math.floor(k * 0.6);
      const sy1 = 11 - Math.floor(Math.sin(k / 8 * Math.PI) * 5);
      set(sx1, sy1, k < 3 ? "W" : k < 6 ? "y" : "r");

      const sx2 = 15 + Math.floor(k * 0.55);
      const sy2 = 10 - Math.floor(Math.sin(k / 8 * Math.PI) * 4);
      set(sx2, sy2, k < 3 ? "w" : k < 6 ? "y" : "r");

      if (k < 5) {
        set(6 - Math.floor(k * 0.5), 12 - (k % 2), k < 2 ? "y" : "r");
        set(17 + Math.floor(k * 0.35), 12 - Math.floor(k / 2), k < 2 ? "w" : "y");
      }
    } else {
      // 構え中も小さな残り火が舞う
      set(7, 11, cyc < 4 ? "y" : "r");
      set(16, 11, cyc % 4 < 2 ? "w" : "y");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_blacksmith_anvil_8bit;
},
function(){
const gui_quest_exclam_8bit = (() => {
  // クエスト発生印　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241418";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#8c450d", b: "#c97816", c: "#f2b622", d: "#ffe259", e: "#fffbd1",
    w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const ring = [
    ".....dddddd.....",
    "...ddcb..bcdd...",
    "..dc........cd..",
    ".dc..........cd.",
    ".c............c.",
    "dc............cd",
    "d..............d",
    "c..............c",
    "c..............c",
    "d..............d",
    "dc............cd",
    ".c............c.",
    ".bc..........cb.",
    "..bc........cb..",
    "...bbaa..aabb...",
    ".....aaaaaa....."
  ];

  const markBase = [
    "eddd",
    "eddc",
    "ddcb",
    "ddcb",
    "ccba",
    "ccba",
    ".ba.",
    "....",
    "eddc",
    "dcba",
    ".aa."
  ];

  const markSquash = [
    "edddc",
    "ddccb",
    "dccba",
    "ccbba",
    ".bba.",
    ".....",
    "edddc",
    ".caa."
  ];

  function render(t) {
    buf = new Array(S * S).fill("");
    paint(4, 4, ring);

    // 感嘆符がぽよんと弾む
    const hop = t < 5 ? 1 : t < 11 ? -1 : t < 15 ? 0 : t < 20 ? -1 : 0;
    const isSquash = t >= 2 && t <= 4;
    if (isSquash) {
      paint(9, 8, markSquash);
    } else {
      paint(10, 6 + hop, markBase);
    }

    // 縦のツヤが上から下へ流れる
    const sy = (t % 18) - 2;
    if (!isSquash && sy >= 0 && sy <= 5) {
      set(10, 6 + hop + sy, "w");
      set(11, 6 + hop + sy, "w");
    }

    // 光輪の周囲で金の星光が瞬く
    const k = t % 24;
    if (k >= 2 && k < 12) {
      set(19, 3, "w");
      if (k >= 4 && k <= 9) {
        set(18, 3, "e");
        set(20, 3, "e");
        set(19, 2, "d");
        set(19, 4, "d");
      }
    }
    if (k >= 12 && k <= 21) {
      set(4, 20, "w");
      if (k >= 14 && k <= 19) {
        set(3, 20, "d");
        set(5, 20, "d");
      }
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_quest_exclam_8bit;
},
function(){
const gui_quest_question_8bit = (() => {
  // クエスト報告印　12fps・36コマ
  const S = 24, N = 36;
  const K = "#241418";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    a: "#8c450d", b: "#c97816", c: "#f2b622", d: "#ffe259", e: "#fffbd1",
    w: "#ffffff"
  };
  let buf = [];

  function set(x, y, ch) {
    const xi = Math.round(x), yi = Math.round(y);
    if (!ch || !P[ch] || xi < 2 || yi < 2 || xi >= S - 2 || yi >= S - 2) return;
    buf[yi * S + xi] = P[ch];
  }
  function paint(x, y, rows) {
    for (let j = 0; j < rows.length; j++) {
      const r = rows[j];
      for (let i = 0; i < r.length; i++) if (r[i] !== ".") set(x + i, y + j, r[i]);
    }
  }

  const qmark = [
    "..eedddcc..",
    ".eddddddcb.",
    "eddcbbddccb",
    "edc...ddccb",
    ".b...ddccba",
    "....ddccba.",
    "...ddccba..",
    "...ccbaa...",
    "....aa.....",
    "...........",
    "...eddc....",
    "...dcba....",
    "....aa....."
  ];

  function render(t) {
    buf = new Array(S * S).fill("");

    // 足元の黄金のリングが脈打つ
    const wave = Math.sin(t * Math.PI * 2 / N);
    const rWide = wave < 0;
    const rx0 = rWide ? 7 : 8;
    const rx1 = rWide ? 16 : 15;
    for (let x = rx0; x <= rx1; x++) {
      set(x, 19, (x === 11 || x === 12) ? "e" : "d");
    }
    set(rx0 - 1, 18, "c");
    set(rx1 + 1, 18, "c");

    // はてなマークがゆったり上下して浮遊
    const oy = Math.round(wave * 1.15);
    paint(6, 4 + oy, qmark);

    // 曲線から点にかけて光がきらりと走る
    const gl = t % 18;
    if (gl === 2 || gl === 3) { set(9, 4 + oy, "w"); set(10, 4 + oy, "w"); }
    else if (gl === 4 || gl === 5) { set(13, 5 + oy, "w"); set(14, 6 + oy, "w"); }
    else if (gl === 6 || gl === 7) { set(12, 9 + oy, "w"); set(11, 10 + oy, "w"); }
    else if (gl === 9 || gl === 10) { set(10, 14 + oy, "w"); set(11, 14 + oy, "e"); }

    // 脇の小さなきらめき
    if (t >= 14 && t <= 22) {
      set(18, 8, "w");
      if (t >= 16 && t <= 20) { set(17, 8, "d"); set(19, 8, "d"); set(18, 7, "e"); set(18, 9, "e"); }
    }
    if (t >= 26 && t <= 33) {
      set(5, 11, "e");
    }

    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) {
          out[i] = K;
        }
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gui_quest_question_8bit;
}
]);
