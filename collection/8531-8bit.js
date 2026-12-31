window.pixelBatch("8531-8bit",[
function(){
const food_japanese_hiyayakko_tofu_8bit = (() => {
  // 冷奴の小鉢　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // [y, 左端, 右端] の行の集まりを塗る
  function span(list, c) {
    for (const [y, a, b] of list) rect(a, y, b - a + 1, 1, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 藍色の角皿
  span([[14, 5, 18], [15, 3, 20], [16, 2, 20]], "#3858b8");
  span([[17, 2, 20], [18, 3, 19]], "#223478");
  span([[19, 4, 18]], "#182458");
  span([[15, 4, 6], [16, 3, 5]], "#7a9ae8");
  px(18, 18, "#c8d8ff"); px(4, 18, "#c8d8ff");
  // 絹豆腐
  stamp(6, 8, [
    ".WWWWWWWWW.",
    "WWWWWWWWWWs",
    "WWWWWWWWWss",
    "cCCCCCCCsss",
    "CCCCCCCCsss",
    "CCCCCCCCsss",
    "CCCCCCCCsss",
    "CCCCCCCCss.",
    ".CCCCCCCs.."
  ], { W: "#ffffff", c: "#fffdf4", C: "#f4ecd8", s: "#cfc4b4" });
  // 醤油
  rect(14, 10, 2, 3, "#8a3c14");
  px(14, 13, "#8a3c14"); px(13, 10, "#b8601c");
  // おろし生姜と刻みねぎ
  stamp(12, 7, [".y.", "yYy", "YYo"], { y: "#ffe58a", Y: "#f4bc34", o: "#c88418" });
  for (const [x, y] of [[7, 9], [9, 10], [15, 9], [8, 8]]) { px(x, y, "#58c83c"); px(x + 1, y, "#247a30"); }
  // 削り鰹節
  const s = Math.sin(f * Math.PI / 12);
  const rows = [["..p...", 3], [".pPp.p", 4], [".pPPpP", 5], ["pPrPPp", 6], ["pPPrPPp", 7], [".PrPPr.", 8]];
  rows.forEach(([row, y], j) => {
    const dx = Math.round(s * [1.3, 1, 0.8, 0.5, 0, 0][j]);
    art(7 + dx, y, [row], { p: "#ffc8b4", P: "#e8907c", r: "#b4504c" });
  });
  const t = f % 24;
  if (t < 12) { dot(17 + Math.floor(t / 4), 6, "#4aa8d8"); dot(18 + Math.floor(t / 4), 5, "#4aa8d8"); dot(3, 9 - Math.floor(t / 6), "#4aa8d8"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return food_japanese_hiyayakko_tofu_8bit;
},
function(){
const med_spinal_board_8bit = (() => {
  // 脊椎固定板　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // [y, 左端, 右端] の行の集まりを塗る
  function span(list, c) {
    for (const [y, a, b] of list) rect(a, y, b - a + 1, 1, c);
  }
  // 指定色の面だけを斜めの光が横切る
  function shine(pos, targets, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - pos;
        if ((d === 0 || d === 1) && targets.includes(g[y * S + x])) g[y * S + x] = c;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  span([[2, 9, 14], [3, 7, 16]], "#ff8a20");
  for (let y = 4; y <= 18; y++) rect(6, y, 12, 1, "#ff8a20");
  span([[19, 7, 16], [20, 8, 15]], "#ff8a20");
  rect(6, 4, 1, 15, "#ffb454");
  rect(16, 4, 2, 15, "#d85c10");
  rect(9, 2, 5, 1, "#ffb454");
  // 持ち手穴
  for (const y of [7, 11, 15]) { rect(7, y, 1, 2, "#5a2410"); rect(16, y, 1, 2, "#5a2410"); }
  // 頭部固定枕
  stamp(8, 3, ["BB....BB", "Bb....Bb", "Bb....Bb", "bb....bb"], { B: "#48a8ff", b: "#1c5cc0" });
  rect(11, 3, 2, 3, "#ffd0a0");
  // 固定ベルトと留め具
  const snap = f % 24 < 8 ? 1 : 0;
  for (const y of [9, 13, 17]) {
    rect(5, y, 14, 2, "#3c3450");
    rect(5, y, 14, 1, "#5c5474");
    rect(10 - snap, y, 2, 2, "#e8eef8");
    rect(12 + snap, y, 2, 2, "#aab4cc");
    if (snap) rect(11, y, 2, 2, "#ff8a20");
  }
  shine((f % 48) * 1 + 2, ["#ff8a20", "#ffb454", "#d85c10"], "#fff0c8");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return med_spinal_board_8bit;
},
function(){
const body_crab_eyestalk_8bit = (() => {
  // カニの眼柄　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const a = Math.round(Math.sin(f * Math.PI / 12) * 1.5);
  const look = f % 48 < 16 ? 0 : f % 48 < 32 ? 1 : 2;
  // 眼柄
  [[6, a], [15, -a]].forEach(([x, e]) => {
    const top = 4 - e;
    rect(x, top + 4, 3, 13 - top - 3, "#f4682c");
    rect(x, top + 4, 1, 13 - top - 3, "#ffa458");
    rect(x + 2, top + 4, 1, 13 - top - 3, "#c43c20");
    stamp(x - 1, top, [".EEE.", "EEEEE", "EEEEE", "EEEEE", ".EEE."], { E: "#3a2440" });
    px(x - 1 + look, top + 1, "#ffffff"); px(x + look, top + 1, "#ffffff"); px(x - 1 + look, top + 2, "#ffffff");
    px(x - 1, top, K); px(x + 3, top, K);
    px(x + 2, top + 3, "#8c78a8");
  });
  // 甲羅
  stamp(3, 13, [
    "....oooooooooo....",
    "..oOOOOOOOOOOOOo..",
    ".oOOOOOOOOOOOOOOo.",
    "OOOOOOOOOOOOOOOOOO",
    "OPPOOOMOOOOMOOOPPO",
    "rOOOOOOMMMMOOOOOOr",
    ".rrOOOOOOOOOOOOrr.",
    "...rrrrrrrrrrrr..."
  ], { o: "#ffb060", O: "#f4582c", r: "#b82c28", P: "#ff9a9a", M: "#5a1824" });
  px(6, 15, "#ffd090"); px(7, 14, "#ffd090");
  const t = f % 24;
  if (t < 16) { dot(11, 10 - Math.floor(t / 3), "#48b0e0"); if (t > 5) dot(12, 12 - Math.floor(t / 4), "#48b0e0"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return body_crab_eyestalk_8bit;
},
function(){
const play_arcade_ticket_ribbon_8bit = (() => {
  // アーケードの抽選券　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const scroll = Math.floor(f / 2) % 6;
  // うねる券の帯
  for (let y = 7; y <= 20; y++) {
    const x = 7 + Math.round(Math.sin((y - 7) * 0.62) * 3 + Math.sin(f * Math.PI / 12) * (y - 7) / 12);
    const k = (y - scroll + 60) % 6;
    rect(x, y, 9, 1, "#f03848");
    px(x, y, "#ff7a80");
    rect(x + 7, y, 2, 1, "#b81c38");
    if (k === 0) for (let i = 0; i < 9; i += 2) px(x + i, y, "#ffd8d0");
    if (k === 2 || k === 4) px(x + 4, y, "#ffd83c");
    if (k === 3) { rect(x + 3, y, 3, 1, "#ffd83c"); px(x + 4, y, "#fff8c8"); }
  }
  // 発券口
  stamp(3, 2, [
    ".BBBBBBBBBBBBBBBB.",
    "BBBBBBBBBBBBBBBBBB",
    "BBBBBBBBBBBBBBBBBB",
    "bbDDDDDDDDDDDDDDbb",
    ".bbbbbbbbbbbbbbbb."
  ], { B: "#4a5ce0", b: "#2c348c", D: "#171430" });
  for (let i = 0; i < 5; i++) px(5 + i * 3 + (i > 2 ? 1 : 0), 3, (i + Math.floor(f / 4)) % 2 ? "#ffd83c" : "#fff8d8");
  const t = f % 24;
  if (t < 10) spark(3, 12, t > 2 && t < 8 ? 2 : 1, "#f0a000");
  else if (t >= 12 && t < 22) spark(20, 17, t > 14 && t < 20 ? 2 : 1, "#f0a000");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return play_arcade_ticket_ribbon_8bit;
},
function(){
const appl_bread_proofer_box_8bit = (() => {
  // パン発酵器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // [y, 左端, 右端] の行の集まりを塗る
  function span(list, c) {
    for (const [y, a, b] of list) rect(a, y, b - a + 1, 1, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const grow = (1 - Math.cos(f * Math.PI / 24)) / 2;
  span([[3, 4, 19]], "#ffffff");
  rect(3, 4, 18, 16, "#f0f4fc");
  rect(19, 4, 2, 16, "#b8c4dc");
  rect(3, 17, 16, 3, "#d8e0f0");
  rect(5, 20, 3, 1, "#8c98b4"); rect(16, 20, 3, 1, "#8c98b4");
  // 透明窓の中
  rect(4, 5, 15, 11, "#5a3420");
  rect(5, 6, 13, 9, "#d8842c");
  rect(5, 6, 13, 2, "#f4a83c");
  rect(5, 13, 13, 1, "#8c94a8");
  rect(5, 14, 13, 1, "#565c74");
  const h = 3 + Math.round(grow * 2);
  const w = Math.round(grow);
  for (const cx of [8, 15]) {
    const half = 1 + w;
    for (let j = 0; j < h; j++) {
      const r = j === h - 1 ? half - 1 : half;
      rect(cx - r, 12 - j, r * 2 + 1, 1, j === 0 ? "#f0c070" : "#ffe6a8");
      px(cx - r - 1, 12 - j, "#7c4418"); px(cx + r + 1, 12 - j, "#7c4418");
    }
    rect(cx - half + 1, 12 - h, half * 2 - 1, 1, "#7c4418");
    px(cx - 1, 13 - h, "#ffffff"); px(cx, 13 - h, "#fff8dc");
  }
  line(6, 9, 8, 7, "#ffd88c");
  // 操作部
  rect(5, 17, 6, 2, "#243450");
  for (let i = 0; i < 1 + Math.floor(grow * 3.9); i++) px(6 + i, 18, "#50f0a0");
  const lamp = f % 16 < 8;
  rect(13, 17, 2, 2, lamp ? "#ffb020" : "#e07818");
  if (lamp) px(13, 17, "#fff0a0");
  rect(16, 17, 2, 2, "#8c98b4");
  px(16, 17, "#ffffff");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return appl_bread_proofer_box_8bit;
},
function(){
const stat_brass_seal_chop_box_8bit = (() => {
  // 印箱と朱肉　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  // [y, 左端, 右端] の行の集まりを塗る
  function span(list, c) {
    for (const [y, a, b] of list) rect(a, y, b - a + 1, 1, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const up = Math.round(Math.sin(f * Math.PI / 12) * 0.8);
  // 開いた蓋
  span([[3 - up, 6, 17]], "#4a3450");
  for (let y = 4 - up; y <= 11; y++) rect(5, y, 14, 1, "#3a2844");
  rect(7, 5 - up, 10, 5 + up, "#a81e34");
  rect(8, 6 - up, 8, 3 + up, "#c82c3c");
  rect(6, 4 - up, 12, 1, "#e8b030");
  art(10, 6, [".YY.", "YWYY", ".YY."], { Y: "#f4c040", W: "#fff0a8" });
  rect(8, 11, 2, 1, "#e8b030"); rect(14, 11, 2, 1, "#e8b030");
  // 箱の本体
  stamp(3, 12, [
    ".PPPPPPPPPPPPPPPP.",
    "PddddddddddddddddP",
    "PddddddddddddddddP",
    "PddddddddddddddddP",
    "PPPPPPPPPPPPPPPPPP",
    "BBBBBBBBBBBBBBBBBB",
    "BhhhBBBBBBBBBBBBBB",
    ".BBBBBBBBBBBBBBBB."
  ], { P: "#6a4a6c", d: "#24162c", B: "#3c2844", h: "#8a6a8c" });
  // 象牙の印鑑
  stamp(5, 14, ["rIIIIII", "rIIIIIi"], { r: "#d82030", I: "#fff4d4", i: "#d8c08c" });
  px(9, 14, "#d8a020"); px(9, 15, "#b07c10");
  // 朱肉
  stamp(14, 13, [".RRR.", "RRRRR", ".rrr."], { R: "#f4282c", r: "#a8101c" });
  px(15 + Math.floor(f / 6) % 3, 14, "#ffd0c0");
  rect(10, 17, 4, 2, "#e8b030");
  px(10, 17, "#fff0a0");
  const t = f % 24;
  if (t < 8) spark(20, 9, t > 1 && t < 6 ? 2 : 1, "#f04048");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return stat_brass_seal_chop_box_8bit;
},
function(){
const furn_stained_glass_banker_lamp_8bit = (() => {
  // バンカーズランプ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const sway = Math.round(Math.sin(f * Math.PI / 12));
  const lit = Math.sin(f * Math.PI / 24) > -0.3;
  // 腕木と台座
  rect(10, 9, 3, 9, "#e8ac2c");
  rect(10, 9, 1, 9, "#ffe488");
  rect(12, 9, 1, 9, "#a86c14");
  rect(9, 14, 5, 1, "#ffd050");
  stamp(5, 17, ["...YYYYYYY...", ".YWWYYYYYYYd.", "YYYYYYYYYYYdd", ".ddddddddddd."], { Y: "#eeb430", W: "#fff0a8", d: "#a86c14" });
  // 灯り
  rect(5, 10, 13, 1, lit ? "#fff48c" : "#f0c848");
  if (lit) { rect(7, 11, 3, 1, "#fff48c"); rect(13, 11, 3, 1, "#fff48c"); }
  // 緑の硝子笠
  stamp(3, 3, [
    "....GGGGGGGGGG....",
    "..GGhhhhGGGGGGGG..",
    ".GhWWhGGGGGGGGGGG.",
    "GGhGGGGgGGGGgGGGGg",
    "GGGGGGGgGGGGgGGGgg",
    "GGGGGGGgGGGGgGGggg",
    "YYYYYYYYYYYYYYYYYY"
  ], { G: "#14a868", g: "#08704c", h: "#5ce0a0", W: "#d8ffe8", Y: "#eeb430" });
  stamp(11, 2, ["YY"], { Y: "#ffd050" });
  // 引き鎖
  const x = 17 + sway;
  px(17, 10, "#c88c1c"); px(17, 11, "#ffd050");
  px(sway > 0 ? 18 : sway < 0 ? 16 : 17, 12, "#c88c1c");
  px(x, 13, "#ffd050");
  stamp(x, 14, ["YY", "Yd"], { Y: "#ffd050", d: "#a86c14" });
  if (lit && f % 24 < 12) { dot(3, 13, "#e8a400"); dot(2, 15, "#e8a400"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return furn_stained_glass_banker_lamp_8bit;
},
function(){
const dev_polaroid_printer_dock_8bit = (() => {
  // 携帯フォトプリンター　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const h = f < 24 ? 7 + Math.round(f * 3 / 23) : f < 38 ? 10 : 10 - Math.round((f - 37) * 3 / 11);
  const photo = [
    "WWWWWWWWWWWW",
    "WbbbbbbbbbbW",
    "WbbbbbbbYYbW",
    "WbbbMbbbYYbW",
    "WbbMMMbbbbbW",
    "WbmmmmmbMbbW",
    "WmmmmmmmmmbW",
    "WGGGGGGGGGGW",
    "WgggGGGGgggW",
    "WWWWWWWWWWWW"
  ];
  art(6, 13 - h, photo.slice(0, h), { W: "#ffffff", b: "#58b8f8", Y: "#ffd030", M: "#ffffff", m: "#6878c0", G: "#58c048", g: "#2c8838" });
  stamp(3, 13, [
    ".WWWWWWWWWWWWWWWW.",
    "WWDDDDDDDDDDDDDDWW",
    "WWWWWWWWWWWWWWWWWs",
    "AAAAAAAAAAAAAAAAAa",
    "AhhAAAAAAAAAAAAAaa",
    "AAAAAAAAAAAAAAAAaa",
    "AAAAAAAAAAAAAAAaaa",
    ".aaaaaaaaaaaaaaaa."
  ], { W: "#ffffff", s: "#c0cce0", D: "#283050", A: "#9cdcf0", h: "#e0f8ff", a: "#5ca8cc" });
  // 緑ランプとレンズ飾り
  rect(5, 17, 2, 2, f % 12 < 6 ? "#40f060" : "#189838");
  if (f % 12 < 6) px(5, 17, "#d8ffd8");
  stamp(11, 17, ["vv", "vv"], { v: "#2c4878" });
  px(11, 17, "#a8d8ff");
  rect(15, 17, 4, 1, "#e0f8ff");
  if (f >= 28 && f < 40) spark(20, 4, f >= 31 && f < 37 ? 2 : 1, "#f0a800");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return dev_polaroid_printer_dock_8bit;
},
function(){
const street_milk_churn_stand_8bit = (() => {
  // 牛乳缶の集荷台　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 指定色の面だけを斜めの光が横切る
  function shine(pos, targets, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const d = x + y - pos;
        if ((d === 0 || d === 1) && targets.includes(g[y * S + x])) g[y * S + x] = c;
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, size, c) {
    dot(x, y, c);
    if (size > 1) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const P = { S: "#c4d0e4", W: "#ffffff", D: "#7c8aac", d: "#566284" };
  const can = [
    "..WSD..",
    ".SWSSD.",
    ".dddDd.",
    "..SSD..",
    ".WSSSD.",
    "SWSSSSD",
    "SWSSSDD",
    "ddddddd",
    "SWSSSDD",
    "SWSSSDD"
  ];
  stamp(4, 4, can, P);
  stamp(12, 4, can, P);
  shine((f % 24) * 2 + 2, ["#c4d0e4", "#7c8aac"], "#ffffff");
  // 白木の高台
  stamp(2, 14, ["LLLLLLLLLLLLLLLLLLL", "OOOOOOOOOOOOOOOOOOo"], { L: "#ffdc9c", O: "#d09048", o: "#96602c" });
  for (const x of [3, 17]) { rect(x, 16, 2, 5, "#c07c38"); rect(x + 1, 16, 1, 5, "#8c5424"); }
  line(5, 17, 16, 19, "#a86830");
  line(5, 19, 16, 17, "#d09048");
  for (const x of [6, 14]) art(x, 19, [".G..", "GGGg"], { G: "#58bc3c", g: "#2c7c30" });
  const t = f % 48;
  if (t < 24) spark(3, 4, t >= 6 && t < 18 ? 2 : 1, "#f4a000");
  else spark(20, 5, t >= 30 && t < 42 ? 2 : 1, "#f4a000");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return street_milk_churn_stand_8bit;
},
function(){
const sci_double_cone_uphill_8bit = (() => {
  // 登る二重円錐　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品は下の絵との境目に暗い線を入れて重ねる
  function stamp(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (!pal[row[i]]) continue;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = (y + j + b) * S + x + i + a;
          if (g[n]) g[n] = K;
        }
      }
    });
    art(x, y, rows, pal);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const roll = (1 - Math.cos(f * Math.PI / 24)) / 2;
  // 台と支柱
  rect(2, 20, 19, 1, "#8c5424");
  rect(3, 17, 2, 3, "#c07c38");
  rect(18, 7, 2, 13, "#c07c38");
  rect(19, 7, 1, 13, "#8c5424");
  // V字レール
  line(2, 16, 20, 5, "#ffd488");
  line(2, 17, 20, 6, "#d09048");
  line(2, 18, 20, 15, "#ffd488");
  line(2, 19, 20, 16, "#d09048");
  // 二重円錐
  const cx = 6 + Math.round(roll * 8);
  const top = Math.round(17 - (cx - 2) * 11 / 18);
  const bot = Math.round(18 - (cx - 2) / 6);
  const cy = Math.round((top + bot) / 2);
  const L = Math.max(3, Math.round((bot - top) / 2) + 1);
  const rows = [];
  for (let j = -L; j <= L; j++) {
    const w = Math.round(3 * (1 - Math.abs(j) / (L + 0.3)));
    let row = "";
    for (let i = -3; i <= 3; i++) row += Math.abs(i) <= w ? (i < -1 ? "h" : i > 1 ? "r" : j === 0 ? "Y" : "R") : ".";
    rows.push(row);
  }
  stamp(cx - 3, cy - L, rows, { h: "#ff8070", R: "#ec2c3c", r: "#a8142c", Y: "#ffd040" });
  const spin = Math.floor(roll * 16) % 3;
  px(cx - 1 + spin, cy - 1, "#ffffff");
  if (f % 48 >= 8 && f % 48 < 22) { dot(cx - 5, cy - 3, "#4890e0"); dot(cx - 6, cy - 2, "#4890e0"); dot(cx - 5, cy + 1, "#4890e0"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sci_double_cone_uphill_8bit;
}
]);
