window.pixelBatch("9031-8bit",[
function(){
const street_ticket_machine_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let bodyBuf = [], ticketBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }

  const machine = [
    "HHHHHHHHHHhc",
    "BbbbbbbbbbBc",
    "BbbYYYYbbgBc",
    "BbbbbbbbbbBc",
    "CsssssssssCd",
    "CStttttttSCd",
    "CStttttttSCd",
    "CStttttttSCd",
    "CStttttttSCd",
    "CStttttttSCd",
    "CsssssssssCd",
    "CSkSmmSiSSCd",
    "CSkSmmSiSSCd",
    "CSssSSssSSCd",
    "CSddddddddCd",
    "CSddddddddCd",
    "CSssssssssCd",
    "PPPPPPPPPPPd",
    "ppppppppppp."
  ];
  const pal = {
    H: "#b8f0ff", h: "#64c7ff", B: "#38b3ff", b: "#2684d4", c: "#1967b0",
    C: "#8797b5", d: "#1c2640", S: "#cbd7eb", s: "#667491",
    Y: "#c4f8ff", g: "#34e07c", t: "#1d8ae6",
    k: "#141928", m: "#2e4d3e", i: "#33b8ff",
    P: "#364059", p: "#1e2436"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const glow = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const pop = Math.round(Math.sin(f * Math.PI / 12) * 1.1);
    bodyBuf = new Array(S * S).fill("");
    ticketBuf = new Array(S * S).fill("");
    ov = [];

    paint(bodyBuf, 6, 3, machine, pal);
    // 右側面の銀色奥行き
    for (let y = 7; y <= 19; y++) bodyBuf[y * S + 17] = "#707f9c";
    // 上部のインジケータ光
    for (let x = 9; x <= 12; x++) ov.push([x, 5, glow > 0.5 ? "#e0fcff" : "#59d4ff"]);
    ov.push([15, 5, glow > 0.6 ? "#8cffb8" : "#22b867"]);

    // タッチパネルのカラフルな無地ボタン
    ov.push([8, 8, "#e6faff"]); ov.push([9, 8, "#e6faff"]); ov.push([10, 8, "#e6faff"]);
    ov.push([12, 8, "#ffe066"]); ov.push([13, 8, "#ffe066"]); ov.push([14, 8, "#ffe066"]);
    ov.push([8, 10, "#ff7899"]); ov.push([9, 10, "#ff7899"]);
    ov.push([11, 10, "#6ef0b4"]); ov.push([12, 10, "#6ef0b4"]);
    ov.push([14, 10, "#ffffff"]);
    for (let x = 8; x <= 14; x++) ov.push([x, 12, glow > 0.5 ? "#c2f5ff" : "#5bcfff"]);
    // 画面の斜め光沢スイープ
    const sw = Math.round((f % 48) * 0.35) - 3;
    for (let y = 8; y <= 12; y++) {
      const sx = 8 + sw - Math.floor((y - 8) * 0.6);
      if (sx >= 8 && sx <= 14) ov.push([sx, y, "#ffffff"]);
    }
    // 硬貨＆お札＆ICカード読み取り光
    ov.push([8, 14, "#141928"]); ov.push([8, 15, "#e3ecfa"]);
    ov.push([10, 14, "#3ec97d"]); ov.push([11, 14, "#3ec97d"]);
    ov.push([13, 14, glow > 0.45 ? "#e0fcff" : "#4ce8ff"]);
    ov.push([13, 15, glow > 0.45 ? "#4ce8ff" : "#1f9de0"]);
    ov.push([14, 14, "#4ce8ff"]);

    // 取り出し口からぴょんと顔を出す小さな切符
    const ty = 16 - pop;
    for (let j = 0; j < 4; j++) {
      const py = ty + j;
      if (py > 18) continue;
      for (let i = 0; i < 4; i++) {
        let c = "#fff3d6";
        if (j === 0) c = "#47b8ff";
        else if (j === 2 && i > 0 && i < 3) c = "#d99d55";
        set(ticketBuf, 9 + i, py, c);
      }
    }

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(bodyBuf, out);
    applyLayer(ticketBuf, out);
    // 切符キラ星
    if (f >= 3 && f <= 9) {
      ov.push([14, 16, "#ffe678"]);
      ov.push([14, 15, "#ffffff"]);
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return street_ticket_machine_8bit;
},
function(){
const street_park_bench_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const bench = [
    ".iWWWWWWWWWWWWWWi.",
    ".iDDDDDDDDDDDDDDi.",
    ".iWWWWWWWWWWWWWWi.",
    ".iDDDDDDDDDDDDDDi.",
    "H.WWWWWWWWWWWWWW.H",
    "hWWWWWWWWWWWWWWWWh",
    "hDDDDDDDDDDDDDDDDh",
    "hwwwwwwwwwwwwwwwwh",
    "hddddddddddddddddh",
    "h.h............h.h",
    "h.hhhhhhhhhhhhhh.h",
    "h................h"
  ];
  const pal = {
    W: "#db8f4d", w: "#ba6b36", D: "#8f4a24", d: "#5c2b14",
    i: "#313852", H: "#5a6485", h: "#292f45"
  };

  const woodKeys = [
    "#4d2514", "#6e381e", "#944e28", "#ba6b36", "#db8f4d", "#f5be75", "#ffe4a3"
  ];

  function sunShift(x, y, f) {
    const ph = f * Math.PI / 24;
    const d1 = Math.hypot((x - (8 + Math.sin(ph) * 2.2)) / 2.8, (y - (9 + Math.cos(ph) * 1.1)) / 2.2);
    const d2 = Math.hypot((x - (15 + Math.sin(ph + 2.0) * 2.4)) / 3.0, (y - (13 + Math.sin(ph * 2) * 0.8)) / 2.0);
    if (Math.min(d1, d2) < 0.9) return 1;
    if (Math.min(d1, d2) > 1.8 && ((x + Math.round(Math.sin(ph)) + y) % 5 === 0)) return -1;
    return 0;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    paint(3, 6, bench, pal);

    // 木漏れ日と葉影のゆらゆら表現（背もたれと座面）
    const woodRows = [
      { y: 6, x0: 5, x1: 18, b: 4 },
      { y: 7, x0: 5, x1: 18, b: 2 },
      { y: 8, x0: 5, x1: 18, b: 4 },
      { y: 9, x0: 5, x1: 18, b: 2 },
      { y: 11, x0: 4, x1: 19, b: 4 },
      { y: 12, x0: 4, x1: 19, b: 2 },
      { y: 13, x0: 4, x1: 19, b: 3 },
      { y: 14, x0: 4, x1: 19, b: 1 }
    ];
    for (const r of woodRows) {
      for (let x = r.x0; x <= r.x1; x++) {
        const s = sunShift(x, r.y, f);
        const idx = Math.max(0, Math.min(6, r.b + s));
        put(x, r.y, woodKeys[idx]);
      }
    }
    // 金属リベット
    for (const rx of [6, 12, 17]) {
      put(rx, 6, "#8e9abf");
      put(rx, 8, "#8e9abf");
      put(rx, 11, "#2a3047");
    }
    // 肘掛けハイライトと脚の接地
    put(3, 10, "#8e9abf"); put(20, 10, "#8e9abf");
    put(3, 17, "#4d5775"); put(20, 17, "#4d5775");

    // ふわっと横切る小さな光の粒
    const mx = 5 + Math.floor((f / 48) * 14);
    const my = 7 + Math.round(Math.sin(f * Math.PI / 12) * 1.6 + (f / 48) * 5);
    if (my >= 6 && my <= 15) {
      put(mx, my, "#ffe87d");
    }

    flush();
    return canvas;
  };
})();
return street_park_bench_8bit;
},
function(){
const street_clock_pillar_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const clock = [
    ".....YY.....",
    "...LLGGll...",
    "..LGGGGGGd..",
    ".LGggggggGd.",
    ".LGgWWWWgGd.",
    "LGgWWWWWWgGd",
    "LGgWWWWWWgGd",
    "LGgWWWWWWgGd",
    "LGgWWWWWWgGd",
    ".LGgWWWWgGd.",
    ".LGGGGGGGGd.",
    "..lGGGGGGd..",
    "p...YYYY...p",
    ".pp.LGgl.pp.",
    "....LGgl....",
    "....YYYY....",
    "...LLGGll...",
    "..LLGGGGdd..",
    ".LLLLGGGGdd."
  ];
  const pal = {
    Y: "#ffd94a", L: "#69b088", G: "#265c49", l: "#3b8064", d: "#142e26",
    g: "#f0b938", W: "#f5eed9", p: "#34755a"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    paint(6, 3, clock, pal);
    // 両面時計の右側面厚み
    for (let y = 7; y <= 11; y++) set(18, y, y === 7 || y === 11 ? "#1b4236" : "#2d6652");
    set(18, 9, "#c9bfa8");

    const glow = Math.sin(f * Math.PI / 24) * 0.5 + 0.5;
    const cx = 11, cy = 9;
    // 文字盤のやさしい光（少し広げて針を見やすくする）
    const dial = glow > 0.55 ? "#fffef2" : "#f5eed9";
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 4 && !(Math.abs(dx) === 3 && Math.abs(dy) === 3)) {
          put(cx + dx, cy + dy, dial);
        }
      }
    }
    // 4点の文字盤目盛り
    put(cx, cy - 3, "#5a4d5c");
    put(cx, cy + 3, "#5a4d5c");
    put(cx - 3, cy, "#5a4d5c");
    put(cx + 3, cy, "#5a4d5c");

    // 針の動き（カチコチ進む赤い秒針）
    const tick = Math.floor(f / 6);
    const dirs = [
      [0, -2], [1, -2], [2, 0], [1, 1],
      [0, 2], [-1, 1], [-2, 0], [-1, -2]
    ];
    const [sx, sy] = dirs[tick % 8];
    // 短針・長針
    put(cx - 1, cy - 1, "#1c1724");
    const minIdx = Math.floor(f / 12) % 4;
    const minDirs = [[1, -1], [2, -1], [1, 0], [0, -1]];
    const [mx, my] = minDirs[minIdx];
    put(cx + mx, cy + my, "#2a2236");
    // 赤い秒針
    put(cx + Math.round(sx * 0.5), cy + Math.round(sy * 0.5), "#d92b3f");
    put(cx + sx, cy + sy, "#d92b3f");
    // 中央の金キャップ
    put(cx, cy, "#f0b938");

    // 文字盤の光沢キラ星
    if (f % 24 < 6) {
      put(8, 6, "#ffffff");
      put(7, 6, "#ffe875"); put(9, 6, "#ffe875");
      put(8, 5, "#ffe875"); put(8, 7, "#ffe875");
    }

    flush();
    return canvas;
  };
})();
return street_clock_pillar_8bit;
},
function(){
const street_crosswalk_sign_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const sign = [
    "......W......",
    "....WWBWW....",
    "..WWBBBBBWW..",
    ".WBBBBBBBBBW.",
    "WBBBBBBBBBBBW",
    "WBBBBBBBBBBBW",
    "WBBBBBBBBBBBW",
    "WBBBBBBBBBBBW",
    "WBBBBBBBBBBBW",
    "WBBBBBBBBBBBW",
    "WBBBBBBBBBBBW",
    "WBBBBBBBBBBBW",
    "WWWWWWWWWWWWW",
    ".....aAa.....",
    ".....WAw.....",
    ".....WAw.....",
    ".....WAw.....",
    "....ggGGg....",
    "...ddddddd..."
  ];
  const pal = {
    W: "#f5faff", w: "#9eb0cc", B: "#1e72de",
    A: "#dce6f5", a: "#7c8ca8", g: "#8fa0bd", G: "#6b7996", d: "#3b445c"
  };

  // 青プレート内の歩く人と横断白線（下枠と1pxの青い隙間を空ける）
  const walker = [
    [11, 6], [12, 6],
    [11, 7], [12, 7],
    [10, 8], [11, 8], [12, 8], [13, 8],
    [9, 9], [11, 9], [12, 9], [14, 9],
    [11, 10], [12, 10],
    [10, 11], [13, 11],
    [9, 12], [14, 12]
  ];
  const stripes = [
    [7, 13], [8, 13],
    [11, 13], [12, 13],
    [15, 13], [16, 13]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    paint(5, 3, sign, pal);
    // 右側のわずかな厚み
    for (let y = 8; y <= 15; y++) set(18, y, "#6b7996");

    // 光沢が斜めに走る位置
    const sw = f < 30 ? (f * 0.65) - 4 : 99;
    for (let y = 4; y <= 14; y++) {
      for (let x = 6; x <= 16; x++) {
        const i = y * S + x;
        if (g[i] !== "#1e72de") continue;
        const d = (x - 6) * 0.7 + (y - 4) * 0.7;
        if (Math.abs(d - sw) < 0.9) put(x, y, "#ffffff");
        else if (Math.abs(d - sw) < 1.9) put(x, y, "#8ee0ff");
        else if (y <= 6) put(x, y, "#2e8cf5");
        else if (x >= 15 || y >= 14) put(x, y, "#124ca6");
      }
    }
    for (const [x, y] of walker) put(x, y, "#ffffff");
    for (const [x, y] of stripes) put(x, y, "#eef6ff");

    // 角のキラ星
    if (f >= 18 && f <= 26) {
      const big = f >= 21 && f <= 23;
      put(16, 6, "#ffffff");
      if (big) {
        put(15, 6, "#a6ecff"); put(17, 6, "#a6ecff");
        put(16, 5, "#a6ecff"); put(16, 7, "#a6ecff");
      }
    }

    flush();
    return canvas;
  };
})();
return street_crosswalk_sign_8bit;
},
function(){
const street_road_cone_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const cone = [
    "........pRr.......",
    ".......pHRr.......",
    ".......pHRRr......",
    "......pHRRRr......",
    "......WWWWWw......",
    ".....pWWWWWWw.....",
    ".....pHRRRRRr.....",
    "....pHRRRRRRRr....",
    "....pWWWWWWWWw....",
    "...pWWWWWWWWWWw...",
    "...pWWWWWWWWWWw...",
    "...pHRRRRRRRRRr...",
    "..pHRRRRRRRRRRRr..",
    ".ppRRRRRRRRRRRRrr.",
    "ppHRRRRRRRRRRRRRrr",
    "RRRRRRRRRRRRRRRRrr",
    ".rrrrrrrrrrrrrrrr.",
    "...rrrrrrrrrrrr..."
  ];
  const pal = {
    H: "#ffad99", p: "#ff6d57", R: "#e83e35", r: "#a81929",
    W: "#eef4fc", w: "#9aaac7"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    paint(3, 3, cone, pal);
    // ベース底の立体シャドウ
    for (let x = 4; x <= 19; x++) set(x, 19, x < 12 ? "#c42431" : "#781427");
    for (let x = 6; x <= 17; x++) set(x, 20, "#661020");

    // 上段と下段の白い反射帯を順番に光らせる
    const upX = f >= 6 && f <= 20 ? 9 + Math.round(((f - 6) / 14) * 5) : -1;
    const loX = f >= 18 && f <= 34 ? 7 + Math.round(((f - 18) / 16) * 9) : -1;
    if (upX >= 8 && upX <= 15) {
      put(upX, 7, "#ffffff");
      put(upX, 8, "#ffffff");
      if (upX - 1 >= 8) put(upX - 1, 7, "#dceeff");
    }
    if (loX >= 6 && loX <= 17) {
      put(loX, 11, "#ffffff");
      put(loX, 12, "#ffffff");
      put(loX, 13, "#ffffff");
    }

    // 反射の瞬きキラ星
    if (f >= 10 && f <= 16) {
      const big = f >= 12 && f <= 14;
      put(10, 8, "#ffffff");
      if (big) {
        put(9, 8, "#fff099"); put(11, 8, "#fff099");
        put(10, 7, "#fff099"); put(10, 9, "#fff099");
      }
    }
    if (f >= 23 && f <= 29) {
      const big = f >= 25 && f <= 27;
      put(14, 12, "#ffffff");
      if (big) {
        put(13, 12, "#a8f0ff"); put(15, 12, "#a8f0ff");
        put(14, 11, "#a8f0ff"); put(14, 13, "#a8f0ff");
      }
    }

    flush();
    return canvas;
  };
})();
return street_road_cone_8bit;
},
function(){
const deco_party_balloon_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let strBuf = [], b1Buf = [], b2Buf = [], b3Buf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }
  function line(buf, x0, y0, x1, y1, c, sway, ph) {
    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + (x1 - x0) * t + Math.sin(t * Math.PI * 2 + ph) * sway * Math.sin(t * Math.PI);
      const sy = y0 + (y1 - y0) * t;
      set(buf, sx, sy, c);
    }
  }

  const balloon = [
    ".MMMM.",
    "MHLLMM",
    "MHLLmd",
    "MMmmmd",
    "MMmmdd",
    ".mmdd.",
    "..dd..",
    "..m..."
  ];
  const bluePal = { H: "#ffffff", L: "#8ce0ff", M: "#2e96f2", m: "#1c63c9", d: "#123b8a" };
  const yellowPal = { H: "#ffffff", L: "#fff7ba", M: "#f7bd28", m: "#cf8714", d: "#94580c" };
  const redPal = { H: "#ffffff", L: "#ffc4ba", M: "#e8353d", m: "#ab1c32", d: "#6e1124" };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI / 24;
    strBuf = new Array(S * S).fill("");
    b1Buf = new Array(S * S).fill("");
    b2Buf = new Array(S * S).fill("");
    b3Buf = new Array(S * S).fill("");
    ov = [];

    const b1x = 4 + Math.round(Math.sin(ph) * 0.8);
    const b1y = 6 + Math.round(Math.cos(ph) * 0.9);
    const b2x = 14 + Math.round(Math.sin(ph + 2.1) * 0.8);
    const b2y = 6 + Math.round(Math.cos(ph + 1.4) * 0.9);
    const b3x = 9 + Math.round(Math.sin(ph + 1.0) * 0.6);
    const b3y = 3 + Math.round(Math.sin(ph * 2) * 0.8);

    // 白い紐を束ねて結び目へ
    line(strBuf, b1x + 2, b1y + 7, 11, 19, "#eef4fc", 0.9, ph);
    line(strBuf, b2x + 3, b2y + 7, 12, 19, "#dce6f5", -0.8, ph + 1.2);
    line(strBuf, b3x + 2, b3y + 7, 11, 19, "#ffffff", 0.6, ph + 0.6);
    set(strBuf, 11, 19, "#ffffff"); set(strBuf, 12, 19, "#cbd7eb");
    set(strBuf, 10, 20, "#eef4fc"); set(strBuf, 13, 20, "#cbd7eb");

    // 左青・右黄・手前赤
    paint(b1Buf, b1x, b1y, balloon, bluePal);
    paint(b2Buf, b2x, b2y, balloon, yellowPal);
    paint(b3Buf, b3x, b3y, balloon, redPal);

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(strBuf, out);
    applyLayer(b1Buf, out);
    applyLayer(b2Buf, out);
    applyLayer(b3Buf, out);

    // お祝いの小さなキラ星
    if (f % 24 < 6) {
      ov.push([4, 4, "#ffffff"]);
      if (f % 24 >= 2 && f % 24 <= 3) {
        ov.push([3, 4, "#ffe678"]); ov.push([5, 4, "#ffe678"]);
        ov.push([4, 3, "#ffe678"]); ov.push([4, 5, "#ffe678"]);
      }
    }
    if ((f + 12) % 24 < 6) {
      ov.push([20, 4, "#ffffff"]);
      if ((f + 12) % 24 >= 2 && (f + 12) % 24 <= 3) {
        ov.push([19, 4, "#99eeff"]); ov.push([21, 4, "#99eeff"]);
        ov.push([20, 3, "#99eeff"]); ov.push([20, 5, "#99eeff"]);
      }
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_party_balloon_8bit;
},
function(){
const deco_trophy_cup_8bit = (() => {
  // 金メダルリボン
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let ribBuf = [], medBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }

  const ribbon = [
    "rYR......rYr",
    ".rYR....rYr.",
    "..rYR..rYr..",
    "...rYRrYr...",
    "....rYYr....",
    "...GGGGgg..."
  ];
  const medal = [
    "...LLLLll...",
    ".LLGGGGGGgg.",
    ".LGbbbbbbGd.",
    "LGbbbbbbbbGd",
    "LGbbbbbbbbGd",
    "LGbbbbbbbbGd",
    "LGbbbbbbbbGd",
    "LGbbbbbbbbGd",
    ".LGbbbbbbGd.",
    ".ggGGGGGGdd.",
    "...dddddd..."
  ];
  const rPal = { r: "#e3303b", R: "#ab1a2c", Y: "#ffe066", G: "#ffd84f", g: "#b57214" };
  const mPal = { L: "#fff2a3", G: "#ffca3d", g: "#d9941e", b: "#a35e12", d: "#7a410b" };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sway = Math.sin(f * Math.PI / 24);
    const dx = Math.round(sway * 1.1);
    ribBuf = new Array(S * S).fill("");
    medBuf = new Array(S * S).fill("");
    ov = [];

    // 赤いネックリボンと金縁
    paint(ribBuf, 6 + Math.round(dx * 0.4), 3, ribbon, rPal);
    // 大きな丸い黄金メダルと五芒星
    const mx = 6 + dx, my = 10;
    paint(medBuf, mx, my, medal, mPal);
    // 五芒星を中央でクッキリ光らせる
    const star = [
      [5, 2, "#fffbe0"], [6, 2, "#fff2a3"],
      [5, 3, "#fffbe0"], [6, 3, "#ffd84f"],
      [3, 4, "#fff2a3"], [4, 4, "#fffbe0"], [5, 4, "#ffffff"], [6, 4, "#ffd84f"], [7, 4, "#eb9f1e"], [8, 4, "#bd6d12"],
      [4, 5, "#ffe366"], [5, 5, "#fff2a3"], [6, 5, "#ffd84f"], [7, 5, "#d9941e"],
      [4, 6, "#ffe366"], [7, 6, "#bd6d12"],
      [3, 7, "#eb9f1e"], [8, 7, "#a35e12"]
    ];
    for (const [ox, oy, c] of star) set(medBuf, mx + ox, my + oy, c);

    // 斜めに走る金色の光沢
    const sw = f >= 6 && f <= 30 ? -5 + ((f - 6) / 24) * 14 : 99;
    for (let j = 1; j <= 9; j++) {
      for (let i = 1; i <= 10; i++) {
        if (!medBuf[(my + j) * S + (mx + i)]) continue;
        const d = (i - 5.5) * 0.7 + (j - 5) * 0.7;
        if (Math.abs(d - sw) < 0.75) ov.push([mx + i, my + j, "#ffffff"]);
      }
    }

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(ribBuf, out);
    applyLayer(medBuf, out);

    // キラキラ瞬く光の星
    if (f >= 11 && f <= 18) {
      const big = f >= 14 && f <= 16;
      ov.push([mx + 2, my + 2, "#ffffff"]);
      if (big) {
        ov.push([mx + 1, my + 2, "#fff099"]); ov.push([mx + 3, my + 2, "#fff099"]);
        ov.push([mx + 2, my + 1, "#fff099"]); ov.push([mx + 2, my + 3, "#fff099"]);
      }
    }
    if (f >= 28 && f <= 35) {
      ov.push([mx + 9, my + 8, "#ffffff"]);
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_trophy_cup_8bit;
},
function(){
const deco_gift_ribbon_box_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let boxBuf = [], lidBuf = [], bowBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }

  const base = [
    "dddddYYdddrryr",
    "pRRRRYYRRRRrrR",
    "pRRRRYYRRRRryR",
    "pRRRRYYRRRRryR",
    "pRRRRYYRRRRryR",
    "pRRRRYYRRRRryR",
    "RRRRRYYrrrrryr",
    "rrrrrYYrrrrryr"
  ];
  const lid = [
    ".ppRRYYRRRRrr.",
    "pRRRRYYRRRRryr",
    "RRRRRYYrrrrryr"
  ];
  const bow = [
    ".lYY...YYy.",
    "lYYG.L.Gyy.",
    ".yGGGLGgg..",
    "..y..g..y.."
  ];
  const pal = {
    p: "#ff6d59", R: "#db2c37", r: "#961a2e", d: "#701224",
    Y: "#ffe05c", y: "#c98614", l: "#fff7bd", L: "#fff8c4", G: "#f5bd2e", g: "#a66312"
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    // ぽんと嬉しそうに弾む動き
    let dy = 0, lidLift = 0;
    if (f >= 10 && f < 13) dy = 0;
    else if (f >= 13 && f < 25) {
      const h = Math.sin(((f - 13) / 12) * Math.PI);
      dy = -Math.round(h * 2.2);
      lidLift = h > 0.45 ? -1 : 0;
    }

    boxBuf = new Array(S * S).fill("");
    lidBuf = new Array(S * S).fill("");
    bowBuf = new Array(S * S).fill("");
    ov = [];

    paint(boxBuf, 5, 12 + dy, base, pal);
    paint(lidBuf, 5, 9 + dy + lidLift, lid, pal);
    paint(bowBuf, 6, 5 + dy + lidLift, bow, pal);

    // 黄金リボンの光沢スイープ
    const sw = f >= 14 && f <= 34 ? -4 + (f - 14) * 0.7 : 99;
    const shineBuf = (buf, y0, y1) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = 5; x <= 18; x++) {
          const c = buf[y * S + x];
          if (c === "#ffe05c" || c === "#f5bd2e" || c === "#c98614") {
            const d = (x - 8) * 0.7 + (y - 6) * 0.7;
            if (Math.abs(d - sw) < 0.9) ov.push([x, y, "#ffffff"]);
          }
        }
      }
    };
    shineBuf(boxBuf, 12 + dy, 19 + dy);
    shineBuf(lidBuf, 9 + dy + lidLift, 11 + dy + lidLift);
    shineBuf(bowBuf, 5 + dy + lidLift, 8 + dy + lidLift);

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(boxBuf, out);
    applyLayer(lidBuf, out);
    applyLayer(bowBuf, out);

    // 祝いキラ星
    if (f >= 15 && f <= 25) {
      const big = f >= 18 && f <= 21;
      ov.push([19, 5, "#ffffff"]);
      if (big) {
        ov.push([18, 5, "#ffe678"]); ov.push([20, 5, "#ffe678"]);
        ov.push([19, 4, "#ffe678"]); ov.push([19, 6, "#ffe678"]);
      }
    }
    if (f >= 18 && f <= 26) {
      ov.push([4, 7, "#ffffff"]);
      ov.push([3, 7, "#fff2ad"]); ov.push([5, 7, "#fff2ad"]);
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_gift_ribbon_box_8bit;
},
function(){
const deco_photo_frame_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], ov = [];

  function set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function put(x, y, c) {
    ov.push([Math.round(x), Math.round(y), c]);
  }
  function paint(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(x + i, y + j, pal[ch]);
      }
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  const frame = [
    "HHHHHHHHHHHHHHHHh.",
    "HLLLLLLLLLLLLLLwd.",
    "HLmmmmmmmmmmmmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmssssssssssmLwd.",
    "HLmmmmmmmmmmmmLwd.",
    "Hwwwwwwwwwwwwwwdd.",
    "ddddddddddddddddd."
  ];
  const pal = {
    H: "#ffe6ad", h: "#f5be78", L: "#d98f4c", w: "#9e572b", d: "#592d16",
    m: "#f2ece0", s: "#5ab4ff"
  };

  return function(frameIdx = 0) {
    const f = ((Math.floor(frameIdx) % N) + N) % N;
    g = new Array(S * S).fill("");
    ov = [];

    // 後ろの支え脚が少し覗く
    set(20, 15, "#61341a"); set(20, 16, "#4a2614"); set(20, 17, "#4a2614");

    paint(3, 4, frame, pal);
    // 角の継ぎ目ライン
    put(4, 5, "#6e391c"); put(17, 5, "#5c2e16");
    put(4, 18, "#6e391c"); put(17, 18, "#4a2412");

    // 風景写真（青い空・雲・太陽・緑の丘）
    const sw = f < 34 ? -6 + f * 0.85 : 99;
    for (let y = 7; y <= 16; y++) {
      for (let x = 6; x <= 15; x++) {
        let c = "#5ab4ff";
        if (y <= 8) c = "#2c82e0";
        else if (y >= 11) c = "#85d0ff";
        // 太陽
        if (x === 13 && y === 8) c = "#fff7b8";
        else if ((x === 12 && y === 8) || (x === 14 && y === 8) || (x === 13 && y === 9)) c = "#ffe166";
        // 白い雲
        if ((x >= 7 && x <= 9 && y === 9) || (x === 8 && y === 8)) c = "#ffffff";
        // 遠くの丘
        if (y >= 12 && x <= 11) c = y === 12 ? "#57bd86" : "#3a9668";
        // 手前の緑の丘
        if (y >= 13 && (x >= 10 || y >= 14)) {
          if (y === 13 || (x <= 9 && y === 14)) c = "#94eb78";
          else if (y === 14 || y === 15) c = "#3bb350";
          else c = "#1d6e3a";
        }
        if (y === 15 && x === 12) c = "#fff4d4";
        if (y === 16 && x === 13) c = "#e3cfa3";

        // ガラス面を斜めに滑る白い光
        const d = (x - 6) * 0.72 + (y - 7) * 0.68;
        if (Math.abs(d - sw) < 0.85) c = "#ffffff";
        else if (Math.abs(d - sw) < 1.65) c = "#dcf4ff";
        put(x, y, c);
      }
    }

    // キラ星
    if (f >= 18 && f <= 25) {
      const big = f >= 20 && f <= 22;
      put(14, 8, "#ffffff");
      if (big) {
        put(13, 8, "#e0f6ff"); put(15, 8, "#e0f6ff");
        put(14, 7, "#e0f6ff"); put(14, 9, "#e0f6ff");
      }
    }

    flush();
    return canvas;
  };
})();
return deco_photo_frame_8bit;
},
function(){
const deco_wall_wreath_8bit = (() => {
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let wBuf = [], bBuf = [], ov = [];

  function set(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(buf, x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && pal[ch]) set(buf, x + i, y + j, pal[ch]);
      }
    });
  }
  function applyLayer(buf, out) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (buf[i]) out[i] = buf[i];
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) out[i] = K;
      }
    }
  }

  const wreath = [
    ".....lGGGlGll.....",
    "...lGLGGGGGLGgl...",
    "..lGLGGddddGGLgl..",
    ".lGGGdd....ddGggl.",
    ".LGGd........dgGd.",
    "lGGGd........dggGd",
    "LGGGd........dggGd",
    "lGGGd........dggGd",
    ".LGGd........dgGd.",
    ".lGGgdd....ddgggd.",
    "..lGgggddddggggd..",
    "...lggGggggggdd...",
    ".....ddggggdd....."
  ];
  const pal = {
    L: "#8ad678", l: "#4dad5f", G: "#2f854f", g: "#1f6142", d: "#12382b"
  };

  const berries = [
    [6, 10], [17, 10],
    [5, 14], [18, 14],
    [8, 18], [15, 18]
  ];
  const beads = [
    [7, 12], [16, 12], [11, 18], [12, 18]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 0.8);
    wBuf = new Array(S * S).fill("");
    bBuf = new Array(S * S).fill("");
    ov = [];

    // 緑のもこもこモミ葉リース
    paint(wBuf, 3, 6, wreath, pal);
    // 金の装飾ビーズ
    beads.forEach(([bx, by], i) => {
      const sh = ((f + i * 10) % 48) < 8;
      set(wBuf, bx, by, sh ? "#fff2a3" : "#f2b82e");
    });
    // 赤い実の房
    berries.forEach(([bx, by], i) => {
      const glint = ((f - i * 8 + 48) % 48) < 9;
      set(wBuf, bx, by, glint ? "#ffccc7" : "#eb2d38");
      set(wBuf, bx + 1, by, "#941427");
      set(wBuf, bx, by + 1, "#d92638");
      if (glint) ov.push([bx, by, "#ffffff"]);
    });

    // 上の真っ赤なリボン（垂れた端が揺れる）
    const bow = [
      ".ppR...Rpp.",
      "pRRr.L.rRRd",
      ".rrrLRLrrd."
    ];
    const rPal = { p: "#ffbab3", R: "#e32d38", r: "#a8192c", d: "#7a1222", L: "#ff6359" };
    // 金の吊り紐ループ
    set(bBuf, 11, 3, "#ffe066"); set(bBuf, 12, 3, "#ffe066");
    paint(bBuf, 6, 4, bow, rPal);
    // 揺れるリボン端
    set(bBuf, 9 + sway, 7, "#f54045");
    set(bBuf, 8 + sway, 8, "#ff6e66");
    set(bBuf, 9 + sway, 8, "#a8192c");
    set(bBuf, 14 + sway, 7, "#d92638");
    set(bBuf, 14 + sway, 8, "#f03a40");
    set(bBuf, 15 + sway, 8, "#8f1527");

    ctx.clearRect(0, 0, S, S);
    const out = new Array(S * S).fill("");
    applyLayer(wBuf, out);
    applyLayer(bBuf, out);

    // 房の周囲を跳ねるキラ星
    const spIdx = Math.floor(f / 8) % berries.length;
    if (f % 8 < 5) {
      const [sx, sy] = berries[spIdx];
      ov.push([sx - 1, sy - 1, "#fff2b3"]);
    }
    for (const [x, y, c] of ov) {
      if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    }
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    return canvas;
  };
})();
return deco_wall_wreath_8bit;
}
]);
