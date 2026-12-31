window.pixelBatch("8751-8bit",[
function(){
const med_moxa_roller_rod_8bit = (() => {
  // 棒灸器　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const dx = Math.round(Math.sin(f * Math.PI / 24));
  // 木の柄
  line(16 + dx, 11, 19 + dx, 6, "#a8561f");
  line(17 + dx, 11, 19 + dx, 7, "#7a3614");
  line(15 + dx, 11, 18 + dx, 6, "#d98a3c");
  rect(18 + dx, 4, 2, 3, "#d98a3c");
  px(18 + dx, 4, "#ffc978");
  // 軸を支える金具
  line(14 + dx, 16, 16 + dx, 12, "#b8c0d8");
  line(14 + dx, 15, 15 + dx, 11, "#e8ecf8");
  // 真鍮の円筒
  const tone = ["#c8861c", "#ffe27a", "#fff4b8", "#ffd04a", "#f0b030", "#e09a20", "#b87414", "#8a5210"];
  tone.forEach((c, j) => rect(4 + dx, 12 + j, 9, 1, c));
  rect(3 + dx, 13, 1, 6, "#b87414");
  rect(12 + dx, 12, 1, 8, "#251728");
  rect(13 + dx, 13, 2, 6, "#ffd04a");
  rect(14 + dx, 14, 1, 4, "#c8861c");
  px(13 + dx, 15, "#6a3a08"); px(13 + dx, 16, "#6a3a08");
  rect(5 + dx, 12, 1, 8, "#c8861c");
  // 通気穴が回転して流れる
  const roll = Math.floor(f / 3);
  for (let col = 0; col < 3; col++) {
    for (let k = 0; k < 2; k++) {
      const y = 13 + ((k * 3 + col * 2 + roll) % 6);
      px(7 + col * 2 + dx, y, "#5a2c08");
    }
  }
  // 温かな煙
  for (let k = 0; k < 8; k++) {
    if ((k + 48 - Math.floor(f / 2)) % 8 >= 6) continue;
    const x = 8 + Math.round(Math.sin(k * 0.9 - f * Math.PI / 12) * 1.4);
    dot(x, 10 - k, k < 4 ? "#8a82ac" : "#aaa3c6");
    if (k > 1 && k < 6) dot(x + 1, 10 - k, "#c9c3dd");
  }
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
return med_moxa_roller_rod_8bit;
},
function(){
const body_snake_heat_pit_8bit = (() => {
  // 蛇の赤外感知孔　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const pal = { L: "#b8f05a", G: "#48c040", g: "#1f8a3c", c: "#ffe9a0", C: "#e0b850", K: "#251728", Y: "#ffd21e", W: "#ffffff" };
  art(6, 3, [
    "......LLLLL.....",
    "....LLLGGGGGG...",
    "..LLGGKKKKKGGG..",
    ".LGGGKYWKYYKGGG.",
    "LGGGGKYYKYYKGgGG",
    "LKGGGGKKKKKGGGgG",
    "LGGGGGGGGGGGGgGg",
    "GGGGGGGGGGGgGGgG",
    "GGGGGGGGGGGGgGgg",
    "KKKKKKKKKKKGGgGg",
    ".cccccccccKGgGgg",
    "..ccccccCCKGGggg",
    "....CCCCCKGGgGg.",
    ".........cCGGGgg",
    ".........cCGgGgg",
    ".........CcGGggg",
    "........ccCGgggg"
  ], pal);
  // 熱波が届くと感知孔が赤く脈打つ
  const beat = (f % 24) >= 8 && (f % 24) < 18;
  const hot = beat ? "#ff5a3c" : "#a01c28";
  [[8, 10], [11, 10], [14, 11]].forEach(([x, y], i) => {
    rect(x, y, 2, 2, hot);
    px(x, y, "#4a0c18");
    if (beat && (f + i) % 4 < 2) px(x + 1, y + 1, "#ffd0a0");
  });
  // 近づく赤い熱波
  for (let k = 0; k < 2; k++) {
    const p = (f + k * 12) % 24;
    if (p >= 16) continue;
    const x = 2 + Math.floor(p / 5);
    const c = p < 8 ? "#ff8a5a" : "#f03a30";
    dot(x, 6, c); dot(x + 1, 7, c); dot(x + 1, 8, c); dot(x + 1, 9, c); dot(x, 10, c);
  }
  // 舌をちろり
  const t = f % 24;
  if (t >= 16) {
    const len = t < 18 || t > 21 ? 2 : 4;
    for (let i = 1; i <= len; i++) dot(7 - i, 13, "#e8284a");
    dot(6 - len, 12, "#e8284a"); dot(6 - len, 14, "#e8284a");
  }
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
return body_snake_heat_pit_8bit;
},
function(){
const play_pentomino_frame_8bit = (() => {
  // 五連マスのパズル枠　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 濃い木枠
  rect(4, 8, 16, 14, "#9a5424");
  rect(4, 8, 16, 1, "#d88c42");
  rect(4, 8, 1, 14, "#c47834");
  rect(4, 21, 16, 1, "#6a3414");
  rect(19, 9, 1, 13, "#6a3414");
  rect(6, 10, 12, 10, "#3a1c18");
  const col = {
    R: ["#f0384a", "#ff9aa0"], B: ["#2a80f0", "#8ccaff"], G: ["#28b848", "#98ee88"],
    Y: ["#ffd21e", "#fff29a"], P: ["#a850d8", "#e0a8ff"]
  };
  const board = ["RR....", "RBBBG.", "RRBGGG", "YYBPPG", "YYYPPP"];
  function cell(x, y, c) {
    rect(x, y, 2, 2, c[0]);
    px(x, y, c[1]);
  }
  board.forEach((row, r) => {
    for (let i = 0; i < row.length; i++) if (col[row[i]]) cell(6 + i * 2, 10 + r * 2, col[row[i]]);
  });
  // 橙のL字片がふわっと降りて嵌まる
  let lift;
  if (f < 8) lift = 4;
  else if (f < 12) lift = 4 + Math.round((f - 8) / 2);
  else if (f < 24) lift = Math.round(6 * (1 - (f - 12) / 12));
  else if (f < 36) lift = 0;
  else lift = Math.min(4, Math.round((f - 36) / 2));
  const orange = ["#ff8a14", "#ffd070"];
  const piece = [[2, 0], [3, 0], [4, 0], [5, 0], [5, 1]];
  piece.forEach(([i, r]) => cell(6 + i * 2, 10 + r * 2 - lift, orange));
  spark(5, 5, f - 22, "#f0a000");
  spark(20, 6, f - 27, "#f0a000");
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
return play_pentomino_frame_8bit;
},
function(){
const appl_electric_baby_swing_8bit = (() => {
  // 電動バウンサー　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const dx = Math.round(2 * Math.sin(f * Math.PI / 12));
  // 白い弧フレーム
  for (let i = 0; i <= 40; i++) {
    const a = Math.PI * i / 40;
    const x = 11.5 - Math.cos(a) * 8.2, y = 18 - Math.sin(a) * 14.5;
    const c = i < 22 ? "#eef2ff" : "#aab4d4";
    px(x, y, c);
    px(x + (x < 11.5 ? 1 : -1), y, i < 22 ? "#c8d0ea" : "#8a94ba");
  }
  rect(10, 3, 4, 3, "#8a94ba");
  rect(11, 3, 2, 2, "#5ab4ff");
  // 吊り紐
  for (let i = 1; i <= 5; i++) {
    dot(11 + (8 + dx - 11) * i / 6, 5 + i, "#4a5a90");
    dot(12 + (15 + dx - 12) * i / 6, 5 + i, "#4a5a90");
  }
  // 水色の布シートとピンクの枕
  art(7 + dx, 10, [
    ".PP.....LL",
    "PWPP...LBB",
    "BPPBLLLBBB",
    "BBBBBBBBBd",
    ".BBBBBBBd.",
    "..dddddd.."
  ], { P: "#ff7aac", W: "#ffd8e8", L: "#90dcff", B: "#2c9ce8", d: "#1866b0" });
  // 土台と操作ダイヤル
  rect(4, 18, 16, 3, "#d8def4");
  rect(3, 19, 18, 2, "#d8def4");
  rect(4, 18, 16, 1, "#ffffff");
  rect(3, 20, 18, 1, "#98a2c8");
  rect(9, 17, 6, 4, "#251728");
  rect(10, 17, 4, 4, "#3a9cf0");
  rect(9, 18, 6, 2, "#3a9cf0");
  const tick = [[11, 18], [12, 18], [12, 19], [11, 19]][Math.floor(f / 6) % 4];
  px(tick[0], tick[1], "#ffffff");
  px(6, 19, f % 16 < 8 ? "#5ee060" : "#2a9a48");
  px(17, 19, "#ff7a9a");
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
return appl_electric_baby_swing_8bit;
},
function(){
const stat_paper_clips_chain_8bit = (() => {
  // 連なるゼムクリップ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    const outside = new Array(S * S).fill(false);
    const stack = [0];
    while (stack.length) {
      const i = stack.pop();
      if (i < 0 || i >= S * S || outside[i] || g[i]) continue;
      outside[i] = true;
      if (i % S > 0) stack.push(i - 1);
      if (i % S < S - 1) stack.push(i + 1);
      stack.push(i - S, i + S);
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (outside[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const clip = [
    ".LCC.",
    "L...C",
    "C.L.C",
    "C.C.C",
    "C.CC.",
    "C....",
    ".CCC."
  ];
  const colors = [
    ["#f02c3c", "#ff9a9a"], ["#ff8410", "#ffc870"], ["#e8b800", "#ffe860"],
    ["#18a840", "#70e070"], ["#1c74e8", "#80c0ff"]
  ];
  [3, 6, 10, 13, 16].forEach((x, i) => {
    const dx = Math.round(Math.sin(f * Math.PI / 12 - i * 0.5) * Math.min(1, i * 0.5));
    art(x + dx, 2 + i * 3, clip, { C: colors[i][0], L: colors[i][1] });
  });
  spark(17, 4, (f % 24) - 4, "#f0a000");
  spark(5, 18, ((f + 12) % 24) - 4, "#2486f4");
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
return stat_paper_clips_chain_8bit;
},
function(){
const furn_cobbler_bench_table_8bit = (() => {
  // 靴職人のベンチ机　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const open = Math.max(0, Math.min(2, Math.floor((f - 12) / 3), Math.floor((40 - f) / 3)));
  // 道具の仕切り箱と金槌・錐
  rect(14, 4, 4, 2, "#c4cce0");
  px(14, 4, "#ffffff");
  rect(15, 6, 1, 4, "#e8a04a");
  line(19, 5, 19, 9, "#c4cce0");
  rect(19, 7, 1, 2, "#e03a3a");
  rect(12, 8, 9, 5, "#c8782c");
  rect(12, 8, 9, 1, "#ffc870");
  rect(16, 9, 1, 4, "#7a3c14");
  rect(13, 10, 2, 2, "#3a1c14");
  rect(18, 10, 2, 2, "#3a1c14");
  // 革張りの座面
  rect(3, 11, 8, 2, "#a82c30");
  rect(4, 10, 6, 1, "#e0584a");
  px(5, 11, "#ff9a80"); px(7, 11, "#ffd070"); px(9, 11, "#ffd070");
  // 厚い天板と木目
  rect(3, 13, 18, 3, "#d88c38");
  rect(3, 13, 18, 1, "#ffc068");
  rect(3, 15, 18, 1, "#9a5820");
  rect(4, 14, 4, 1, "#b06c28"); rect(11, 14, 3, 1, "#b06c28"); rect(17, 14, 3, 1, "#b06c28");
  // 脚
  rect(3, 16, 3, 5, "#a86024"); rect(3, 16, 1, 5, "#d88c38");
  rect(18, 16, 3, 5, "#a86024"); rect(18, 16, 1, 5, "#d88c38");
  rect(6, 19, 12, 1, "#7a3c14");
  // 板面をすべる艶
  if (f % 24 < 16) rect(4 + f % 24, 13, 2, 1, "#fff0b8");
  // 小引き出し
  rect(9, 16 + open, 7, 3, "#e8a04a");
  rect(9, 16 + open, 7, 1, "#ffd088");
  rect(11, 17 + open, 3, 1, "#5a2c10");
  if (open) rect(9, 16, 7, open, "#3a1c14");
  spark(6, 6, f - 6, "#f0a000");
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
return furn_cobbler_bench_table_8bit;
},
function(){
const dev_cable_reel_extension_8bit = (() => {
  // 工事用ドラムコード　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const rot = Math.sin(f * Math.PI / 24) * 0.9;
  // 持ち手と鉄脚
  rect(9, 2, 6, 2, "#4a4a68");
  px(10, 2, "#9a9abc");
  line(6, 17, 4, 19, "#4a4a68"); line(17, 17, 19, 19, "#4a4a68");
  line(7, 17, 5, 19, "#6a6a8c"); line(16, 17, 18, 19, "#6a6a8c");
  rect(3, 19, 5, 2, "#4a4a68"); rect(16, 19, 5, 2, "#4a4a68");
  // 橙の円盤ドラム
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = x - 11.5, v = y - 11.5, r = Math.hypot(u, v);
      if (r > 8.3) continue;
      let c = u + v < -4 ? "#ffa030" : u + v > 5 ? "#d85008" : "#ff7410";
      if (r > 3 && r < 7) {
        const a = Math.atan2(v, u) - rot;
        if (Math.cos(a * 3) > -0.6) c = Math.abs(r - 5) < 0.6 ? "#6a6298" : "#2a2440";
      }
      if (r > 7.3 && u + v < -6) c = "#ffd078";
      px(x, y, c);
    }
  }
  // 四口の差し込み口
  rect(9, 9, 6, 6, "#f4f6ff");
  rect(9, 14, 6, 1, "#b4bcd8");
  [[10, 10], [13, 10], [10, 12], [13, 12]].forEach(([x, y]) => px(x, y, "#251728"));
  const on = f % 24 < 14;
  rect(11, 6, 2, 2, on ? "#ff2a3a" : "#8a1424");
  if (on) px(11, 6, "#ffc0b0");
  // 垂れる黒いコードの端とプラグ
  line(19, 14, 21, 17, "#2a2440");
  rect(20, 17, 2, 2, "#524a74");
  if (on) { dot(13, 5, "#ff6a5a"); dot(10, 5, "#ff6a5a"); }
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
return dev_cable_reel_extension_8bit;
},
function(){
const street_venice_water_gate_post_8bit = (() => {
  // 運河の船繋ぎ杭　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, t, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, c);
    if (t > 1 && t < 6) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  function post3(x, top, c, d) {
    for (let y = top + 3; y <= 18; y++) {
      for (let i = 0; i < 4; i++) {
        const stripe = (y - i + 24) % 5 < 3;
        px(x + i, y, stripe ? (i === 3 ? d : c) : (i === 3 ? "#b8c4e0" : "#ffffff"));
      }
    }
    rect(x, top + 2, 4, 1, "#c88410");
    rect(x, top + 1, 4, 1, "#ffd030");
    rect(x + 1, top, 2, 1, "#ffe878");
  }
  post3(3, 7, "#2a6cf0", "#1a3ca8");
  post3(10, 3, "#f0303c", "#a81430");
  post3(17, 6, "#f0303c", "#a81430");
  // 束ねる綱
  rect(3, 13, 18, 1, "#e8b048");
  rect(3, 14, 18, 1, "#a86c20");
  // 運河の水面
  oval(11.5, 19, 9, 2.6, "#1e88e0");
  oval(11.5, 20, 7.5, 1.6, "#1466b8");
  const s = Math.floor(f / 4) % 4;
  [5, 11, 17].forEach((x, i) => {
    const w = (s + i) % 4;
    px(x - 1 - (w > 1 ? 1 : 0), 18, "#a8ecff");
    px(x + 2 + (w > 1 ? 1 : 0), 18, "#a8ecff");
    rect(x, 19, 2, 1, "#08408c");
  });
  for (let k = 0; k < 3; k++) rect(4 + ((k * 6 + Math.floor(f / 3)) % 14), 20 + (k % 2), 2, 1, "#c8f4ff");
  spark(8, 4, f - 8, "#f0a000");
  spark(16, 4, f - 30, "#f0a000");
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
return street_venice_water_gate_post_8bit;
},
function(){
const sci_drosophila_genetics_vial_8bit = (() => {
  // 遺伝標本のガラス瓶　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // ガラス管
  rect(6, 7, 12, 13, "#d4efff");
  rect(7, 20, 10, 1, "#8ac0e8");
  rect(6, 7, 1, 13, "#8ac0e8");
  rect(17, 7, 1, 13, "#6aa4d8");
  rect(8, 8, 1, 8, "#ffffff");
  // 寒天培地
  rect(7, 17, 10, 3, "#ffd84a");
  rect(7, 17, 10, 1, "#fff29a");
  rect(7, 19, 10, 1, "#d89c1c");
  px(9, 18, "#d89c1c"); px(13, 18, "#d89c1c"); px(15, 18, "#fff29a");
  // 管の目盛り
  [9, 11, 13, 15].forEach((y) => rect(15, y, 2, 1, "#6aa4d8"));
  // 白い綿栓
  art(5, 3, [
    "...WWW..WW....",
    ".WWWWWWWWWWW..",
    "WWWsWWWWsWWWW.",
    "sWWWWsWWWWWsW.",
    ".ssWWWWWsWss.."
  ], { W: "#ffffff", s: "#c0c4dc" });
  rect(5, 8, 14, 1, "#8ac0e8");
  // 赤い目の羽虫
  function fly(x, y, flap) {
    rect(x + 1, y, 3, 2, "#6a3818");
    px(x + 3, y + 1, "#d89048");
    px(x, y, "#f01830"); px(x, y + 1, "#a80c24");
    const wy = flap ? y - 2 : y - 1;
    px(x + 2, wy, "#5878c8"); px(x + 3, wy, "#8cacec"); px(x + 4, wy, "#8cacec");
    px(x + 1, y + 2, "#251728"); px(x + 3, y + 2, "#251728");
  }
  const a = f * Math.PI / 24;
  fly(Math.round(9 + 2 * Math.sin(a)), Math.round(10 + 1.4 * Math.sin(a * 2)), f % 4 < 2);
  const hop = f % 24 < 12 ? Math.round(3 * Math.sin((f % 24) * Math.PI / 12)) : 0;
  fly(11, 15 - hop, hop > 0 && f % 4 < 2);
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
return sci_drosophila_genetics_vial_8bit;
},
function(){
const terr_beaver_dam_pond_8bit = (() => {
  // ビーバーの堰　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  // 暗色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  // 後ろの針葉樹
  function pine(x, y) {
    art(x, y, [
      "..L..",
      ".LGd.",
      "..G..",
      ".LGd.",
      "LGGdd",
      "..t.."
    ], { L: "#5cd060", G: "#249a44", d: "#12602c", t: "#7a421c" });
  }
  // 地面と上流の池
  oval(11.5, 14, 9, 6.6, "#8a5428");
  oval(11.5, 10, 8.8, 4.4, "#6cc050");
  oval(11.5, 10.5, 7.6, 3.4, "#2a90e8");
  rect(7, 9, 5, 1, "#8cdcff");
  const rip = Math.floor(f / 6) % 4;
  rect(6 + rip, 11, 2, 1, "#c8f4ff");
  rect(16 - rip, 9, 2, 1, "#c8f4ff");
  pine(3, 4);
  pine(16, 3);
  pine(8, 4);
  // 下流
  rect(5, 17, 14, 3, "#2a90e8");
  rect(7, 20, 10, 1, "#1466b8");
  // 丸太を組んだ堰
  function log(x, y, w) {
    rect(x, y, w, 2, "#b8702c");
    rect(x, y, w, 1, "#e09c4c");
    rect(x + w - 1, y, 1, 2, "#ffd898");
    rect(x, y + 1, 1, 1, "#ffd898");
    rect(x, y + 2, w, 1, "#4a2410");
  }
  log(3, 12, 8);
  log(13, 12, 8);
  log(3, 15, 8);
  log(14, 15, 6);
  line(5, 12, 7, 14, "#4a2410");
  line(19, 12, 16, 15, "#4a2410");
  // 隙間の小滝
  rect(11, 12, 2, 7, "#8cdcff");
  for (let k = 0; k < 7; k++) {
    if ((k - Math.floor(f / 2) + 48) % 4 < 2) px(11 + (k % 2), 12 + k, "#ffffff");
  }
  const b = f % 8 < 4 ? 1 : 0;
  rect(10 - b, 18, 4 + b * 2, 1, "#ffffff");
  px(9, 19 - b, "#c8f4ff"); px(14, 19 - (1 - b), "#c8f4ff");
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
return terr_beaver_dam_pond_8bit;
}
]);
