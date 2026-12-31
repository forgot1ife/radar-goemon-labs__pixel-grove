window.pixelBatch("8301-8bit",[
function(){
const french_village_lavoir_8bit = (() => {
  // 村の石造り洗濯場　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  // 奥の石壁
  rect(4, 9, 15, 6, "#7d7490");
  for (let x = 5; x < 18; x += 4) { px(x, 10, "#9b93ab"); px(x + 2, 12, "#9b93ab"); }
  // 片流れの赤瓦屋根
  for (let x = 2; x <= 20; x++) {
    const top = 7 - Math.round((x - 2) * 4 / 18);
    px(x, top, "#ff8a5c");
    px(x, top + 1, x % 3 === 0 ? "#b92f32" : "#e5503f");
    px(x, top + 2, x % 3 === 1 ? "#b92f32" : "#e5503f");
    px(x, top + 3, "#8c2138");
  }
  // 木柱
  rect(3, 11, 2, 6, "#a8642f"); rect(3, 11, 1, 6, "#d8934a");
  rect(18, 8, 2, 9, "#a8642f"); rect(18, 8, 1, 9, "#d8934a");
  // 湧き口と水
  rect(10, 9, 3, 2, "#c9c4d6"); px(11, 10, "#251728");
  for (let y = 11; y <= 14; y++) px(11, y, (y - Math.floor(f / 2)) % 3 === 0 ? "#e8fbff" : "#4fc3f2");
  // 洗い場
  rect(2, 14, 19, 1, "#e3deea");
  rect(3, 15, 17, 2, "#2c9be0");
  for (let x = 3; x < 20; x++) {
    if ((x + Math.floor(f / 4)) % 6 === 0) px(x, 15, "#bff0ff");
    if ((x - Math.floor(f / 4) + 60) % 6 === 2) px(x, 16, "#63cdf5");
  }
  px(2, 15, "#c9c4d6"); px(2, 16, "#c9c4d6"); px(20, 15, "#c9c4d6"); px(20, 16, "#c9c4d6");
  rect(2, 17, 19, 4, "#aaa3b8");
  rect(2, 17, 19, 1, "#cfcadb");
  for (let x = 6; x < 20; x += 5) rect(x, 18, 1, 1, "#6f6782");
  for (let x = 4; x < 20; x += 5) rect(x, 20, 1, 1, "#6f6782");
  rect(2, 19, 19, 1, "#857d99");
  // 立てかけた洗い板
  for (let i = 0; i < 6; i++) {
    px(5 + Math.floor(i / 2), 18 - i, "#e8ab5c");
    px(6 + Math.floor(i / 2), 18 - i, i % 2 ? "#8a4d24" : "#d8934a");
    px(7 + Math.floor(i / 2), 18 - i, "#a8642f");
  }
  glint(8, 14, (f + 40) % 24);
  glint(16, 15, (f + 28) % 24);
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
return french_village_lavoir_8bit;
},
function(){
const seashell_ocarina_scepter_8bit = (() => {
  // 巻き貝の潮汐杖　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  // 青い木杖と銀の波巻き
  for (let i = 0; i < 9; i++) {
    const x = 3 + i, y = 19 - i;
    const silver = i % 4 === 1;
    px(x, y, silver ? "#eef4ff" : "#4a86d8");
    px(x + 1, y, silver ? "#aab8d4" : "#2b57a8");
    px(x, y - 1, silver ? "#eef4ff" : "#7ab4f0");
  }
  rect(2, 19, 2, 2, "#c3cfe6"); px(2, 19, "#ffffff");
  // 雫の宝石
  art(8, 10, [
    ".B..",
    "BWB.",
    "BBbb",
    ".bb."
  ], { B: "#48d4f4", W: "#ffffff", b: "#1686c8" });
  // 巻き貝
  art(9, 3, [
    "WW.........",
    "WWWs.......",
    ".sWWWWW....",
    ".WWsWWWWW..",
    "..WWsWWsss.",
    "..WWWsWPPPW",
    "...WWssPmmP",
    "....swWPmmP",
    "......sWPP."
  ], { W: "#fff4ec", s: "#d9a9c4", w: "#f1d6e4", P: "#ff9fb8", m: "#9c3563" });
  // 銀の受け爪
  px(12, 12, "#c3cfe6"); px(13, 12, "#eef4ff"); px(14, 11, "#c3cfe6");
  px(9, 8, "#c3cfe6"); px(9, 9, "#8d9cbc"); px(10, 9, "#eef4ff");
  // きらめき
  glint(14, 5, f % 48 - 4);
  // 口から浮かぶ音粒と泡
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 16) % 48;
    const x = 19 + Math.round(Math.sin(t / 7 + k) * 1), y = 9 - Math.floor(t / 7);
    if (y < 2) continue;
    if (k === 1) {
      dot(x, y, "#1d6fd0"); dot(x, y - 1, "#1d6fd0"); dot(x + 1, y - 1, "#48d4f4");
    } else if (t > 20) {
      dot(x, y, "#48d4f4");
    } else {
      dot(x, y, "#1d8fd8"); dot(x + 1, y, "#48d4f4"); dot(x, y + 1, "#48d4f4"); dot(x + 1, y + 1, "#bdf1ff");
    }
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
return seashell_ocarina_scepter_8bit;
},
function(){
const romanesco_fractal_head_8bit = (() => {
  // ロマネスコ　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  // 下地の円錐
  for (let y = 4; y <= 17; y++) {
    const half = Math.min(8, Math.round((y - 3) * 0.62));
    for (let x = 11 - half; x <= 12 + half; x++) px(x, y, "#4f8f1f");
  }
  // 小さな円錐塔を螺旋状に重ねる
  const cones = [
    [11, 2],
    [10, 5], [13, 6],
    [8, 8], [12, 9], [15, 9],
    [6, 11], [10, 12], [14, 12], [17, 12],
    [4, 14], [8, 15], [12, 15], [16, 14], [19, 15]
  ];
  cones.forEach(([x, y], i) => {
    const lit = ((i * 2 - Math.floor(f / 4)) % 12 + 12) % 12 < 3;
    px(x, y, lit ? "#ffffd0" : "#e6f56a");
    px(x - 1, y + 1, lit ? "#f4ff8c" : "#c4e23c");
    px(x, y + 1, lit ? "#ffffd0" : "#e6f56a");
    px(x + 1, y + 1, "#98c428");
    px(x - 1, y + 2, "#98c428");
    px(x, y + 2, lit ? "#e6f56a" : "#c4e23c");
    px(x + 1, y + 2, "#356b18");
  });
  // 外葉
  art(2, 14, [
    "g.................g",
    "Gg...............gG",
    "GGg.............gGG",
    ".GGgg.........ggGG.",
    ".GGGGgggggggggGGGG.",
    "..dGGGGGGvGGGGGGd..",
    "....ddGGGvGGGdd...."
  ], { g: "#5fbf4a", G: "#2e8b45", d: "#1c5c3c", v: "#8fdc6a" });
  glint(8, 10, f % 24 - 2);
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
return romanesco_fractal_head_8bit;
},
function(){
const mon_glass_marble_frog_8bit = (() => {
  // ビー玉ガエル　12fps・48コマ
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
  const t = f % 48;
  const hop = t >= 32 && t < 44 ? [1, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 0][t - 32] : 0;
  const squash = t >= 28 && t < 32 ? 1 : 0;
  const y = 6 - hop + squash;
  art(3, y, [
    "..BBB.......BBB..",
    ".BWWWB.....BWWWB.",
    ".BWKKB.....BKKWB.",
    ".BWKKBBBBBBBKKWB.",
    "..BBBllllllBBBB..",
    ".BllllmmmmllllBB.",
    ".Bl.lllllllllllB.",
    "BBllBBBBBBBBBlBBb",
    "BllBBBBBBBBBBBBBb",
    "BlBBBBBBBBBBBBBbb",
    "BBBBBBBBBBBBBBBbb",
    ".bBBBBBBBBBBBBbb.",
    "..bbBBBBBBBBbbb.."
  ].slice(0, 13 - squash), { B: "#6fd3f2", b: "#2f95cc", l: "#c4f4ff", W: "#ffffff", K: "#251728", m: "#2f6f9c", ".": null });
  px(9, y + 6, "#c4f4ff");
  // 腹の中のビー玉渦
  const cx = 11, cy = y + 9;
  for (let j = -3; j <= 3; j++) {
    for (let i = -3; i <= 3; i++) {
      const r = Math.hypot(i, j);
      if (r > 3.3) continue;
      const a = Math.atan2(j, i) + r * 0.9 - f * Math.PI / 12;
      const red = ((a / (Math.PI * 2 / 3)) % 1 + 1) % 1 < 0.5;
      px(cx + i, cy + j, red ? "#e8324f" : "#fff6f0");
    }
  }
  px(cx - 2, cy - 2, "#ffffff");
  // 足
  const foot = y + 13 - squash + (hop > 1 ? 1 : 0);
  if (foot <= 21) {
    art(3, foot - 1, ["BB.", "BBB"], { B: "#48b4e0" });
    art(17, foot - 1, [".BB", "BBB"], { B: "#48b4e0" });
    rect(7, foot - 1, 2, 2, "#6fd3f2"); rect(15, foot - 1, 2, 2, "#48b4e0");
  }
  px(5, y + 8, "#ffffff"); px(5, y + 9, "#ffffff");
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
return mon_glass_marble_frog_8bit;
},
function(){
const star_nosed_tentacles_8bit = (() => {
  // 星鼻モグラの触手　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  oval(11.5, 11, 8.6, 8.6, "#4a2f2c");
  oval(10.5, 9.5, 7, 6.5, "#6b4639");
  [[4,9],[19,9],[5,15],[18,15],[9,3],[14,3]].forEach(([x, y]) => px(x, y, "#94654c"));
  // つぶらな目
  rect(5, 5, 4, 4, "#c49880"); rect(15, 5, 4, 4, "#c49880");
  rect(6, 6, 2, 2, "#140c16"); rect(16, 6, 2, 2, "#140c16"); px(6, 6, "#ffffff"); px(16, 6, "#ffffff");
  // 星形の触手（暗い縁取りで一本ずつ分ける）
  const cells = [];
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2 + wave(f, 4, i * 2.1) * 0.17;
    const len = 5.8 + wave(f, 4, i * 1.7) * 0.7;
    for (let r = 2; r <= len; r += 0.5) {
      cells.push([Math.round(11.5 + Math.cos(a) * r), Math.round(12 + Math.sin(a) * r), r > len - 1 ? "#ffd0dc" : i % 2 ? "#f0688c" : "#ff94b0"]);
    }
  }
  cells.forEach(([x, y]) => { px(x + 1, y, "#24121c"); px(x - 1, y, "#24121c"); px(x, y + 1, "#24121c"); px(x, y - 1, "#24121c"); });
  cells.forEach(([x, y, c]) => px(x, y, c));
  oval(11.5, 12, 2.3, 2.3, "#ff94b0");
  px(10, 12, "#7a1f44"); px(13, 12, "#7a1f44"); px(11, 11, "#ffd8e0");
  // 前足の爪
  art(3, 18, ["PPPP.", "PPPPP", "W.W.W"], { P: "#f3a6a0", W: "#fff0e4" });
  art(16, 18, [".PPPP", "PPPPP", "W.W.W"], { P: "#f3a6a0", W: "#fff0e4" });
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
return star_nosed_tentacles_8bit;
},
function(){
const kayak_spray_skirt_ring_8bit = (() => {
  // カヤックの防水腰幕　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  const b = wave(f, 2) > 0.3 ? -1 : 0;
  // 甲板側の楕円の腰幕
  oval(11.5, 14.5, 9, 4.6, "#17b4cf");
  oval(11.5, 14, 8, 3.6, "#2c2a46");
  oval(11.5, 13.4, 6, 2.4, "#45436a");
  line(5, 13, 7, 12, "#8e8cb8"); line(16, 12, 18, 13, "#8e8cb8");
  // 腰筒
  rect(7, 5 + b, 10, 8 - b, "#2c2a46");
  rect(8, 5 + b, 2, 8 - b, "#55527e");
  rect(7, 8 + b, 10, 2, "#17b4cf"); rect(8, 8 + b, 2, 2, "#8cecf8");
  oval(11.5, 5 + b, 5, 2.4, "#46d8ec");
  oval(11.5, 5 + b, 3.6, 1.3, "#140f24");
  // 赤い緊急引き輪
  art(9, 16 + b, [
    "..YY..",
    ".RRRR.",
    "RR..RR",
    "RR..RR",
    ".rrrr."
  ], { Y: "#ffd23c", R: "#ff3d48", r: "#b51a38" });
  px(10, 18 + b, "#140f24"); px(13, 18 + b, "#140f24");
  rect(11, 18 + b, 2, 2, "#140f24");
  // 波しぶき
  for (let k = 0; k < 3; k++) {
    const t = (f + k * 8) % 24;
    const h = Math.round(Math.sin(t / 24 * Math.PI) * 4);
    const off = Math.floor(t / 12);
    dot(3 - off, 11 - h + k, "#2ea8ee"); dot(20 + off, 11 - h + (2 - k), "#2ea8ee");
    if (k === 0) { dot(3 - off, 10 - h, "#9fe6ff"); dot(20 + off, 12 - h, "#9fe6ff"); }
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
return kayak_spray_skirt_ring_8bit;
},
function(){
const english_deerstalker_hat_8bit = (() => {
  // 鹿撃ち帽　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  const cloth = (x, y) => {
    const u = (x + (y >> 1) * 2) % 4, v = y % 2;
    return u < 2 ? (v && u === 1 ? "#d0a06a" : "#a87040") : (v && u === 2 ? "#a87040" : "#7c4c2c");
  };
  // 丸い山
  const half = [3, 4, 5, 5, 6, 6, 6, 6];
  half.forEach((h, j) => { for (let x = 12 - h; x <= 11 + h; x++) px(x, 7 + j, cloth(x, 7 + j)); });
  // 腰の帯
  rect(6, 15, 12, 2, "#4c2c1c"); rect(6, 15, 12, 1, "#684028");
  // 前後に突き出すつば（下向き）
  art(3, 14, [
    "..LL",
    ".LLX",
    "LLXX",
    "XXXd",
    "dd.."
  ], { L: "#d0a06a", X: "#a87040", d: "#5c3820" });
  art(17, 14, [
    "LL..",
    "XLL.",
    "XXLL",
    "dXXX",
    "..dd"
  ], { L: "#d0a06a", X: "#a87040", d: "#5c3820" });
  // 耳当ての折り返し
  [[7,14],[7,13],[7,12],[8,11],[8,10],[9,9],[9,8]].forEach(([x, y]) => { px(x, y, "#382018"); px(23 - x, y, "#382018"); });
  px(11, 15, "#ffd860"); px(12, 15, "#c89020");
  // 頭頂のリボン結び
  const s = Math.round(wave(f, 3));
  art(7, 3 , [
    "RR......RR",
    "RrR....RrR",
    "RRRRKKRRRR",
    "....KK...."
  ], { R: "#e8b060", r: "#8c5428", K: "#ffd890" });
  line(10, 7, 9 + s, 10, "#ffd890"); line(13, 7, 14 + s, 10, "#e8b060");
  glint(19, 6, f % 24 - 8, "#f0a800");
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
return english_deerstalker_hat_8bit;
},
function(){
const moroccan_avocado_shake_8bit = (() => {
  // アボカドシェイク　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  // グラス
  for (let y = 7; y <= 20; y++) {
    const half = y < 12 ? 6 : y < 17 ? 5 : 4;
    for (let x = 12 - half; x <= 11 + half; x++) {
      let c = y < 9 ? "#dcf59a" : y < 13 ? "#b4e05c" : y < 15 ? "#d4f08a" : "#8cc43c";
      if (x >= 9 + half) c = y < 15 ? "#86bc3a" : "#679c2c";
      px(x, y, y === 20 ? "#b8d8ee" : c);
    }
    px(12 - half, y, "#e4f6ff"); px(11 + half, y, "#9cc4e4");
  }
  // 艶の帯
  const s = Math.floor(f / 2) % 24;
  rect(8, 9, 1, 9, "#f4ffd0");
  if (s < 13) { px(10, 7 + s, "#ffffff"); px(10, 8 + s, "#f4ffd0"); }
  // とろみの波
  for (let x = 7; x <= 16; x++) px(x, 12 + Math.round(wave(f, 1, x * 0.8) * 0.6), "#eaffac");
  rect(5, 7, 14, 1, "#ffffff");
  // くるみとデーツ
  const b = wave(f, 2) > 0.5 ? 1 : 0;
  art(6, 3 + b, [
    "..ww...dd...",
    ".wWww.dDdd..",
    "wwkwwwddkdWw",
    ".wwkwddddwkw"
  ].slice(0, 4 - b), { w: "#b8763a", W: "#eab46a", k: "#6e3c1c", d: "#7c2430", D: "#c25048" });
  px(12, 2 + b, "#5cbc48"); px(13, 2 + b, "#3c9438");
  glint(18, 10, f % 24 - 3);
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
return moroccan_avocado_shake_8bit;
},
function(){
const magnetic_robot_dressup_8bit = (() => {
  // 磁石の着せ替えロボ　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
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
  // ブリキ缶の蓋
  rect(3, 3, 12, 18, "#2f6fd0"); rect(2, 4, 14, 16, "#2f6fd0");
  rect(3, 4, 12, 16, "#dcecff");
  rect(3, 3, 12, 1, "#7ab4ff"); rect(3, 20, 12, 1, "#1c4490");
  const alt = f >= 24;
  const pop = f % 24 < 4 ? -1 : 0;
  // アンテナ
  const blink = Math.floor(f / 6) % 2;
  px(8, 6 + pop, "#8890a8"); px(9, 6 + pop, "#8890a8");
  rect(8, 4 + pop, 2, 2, blink ? "#ffe23c" : "#ff4050");
  // 頭
  rect(5, 7, 8, 6, "#8c94b0"); rect(5, 7, 7, 1, "#c8d0e4");
  if (alt) {
    rect(5, 8 + pop, 8, 3, "#251728");
    rect(6, 9 + pop, 2, 1, "#4cff8a"); rect(10, 9 + pop, 2, 1, "#4cff8a");
  } else {
    rect(6, 8 + pop, 2, 3, "#ffffff"); rect(10, 8 + pop, 2, 3, "#ffffff");
    px(7, 9 + pop, "#1c58d8"); px(10, 9 + pop, "#1c58d8");
  }
  rect(7, 11, 4, 1, "#414868");
  // 胴と手足
  rect(6, 13, 6, 5, "#ffc224"); rect(6, 13, 6, 1, "#ffe478");
  rect(8, 15, 2, 2, alt ? "#2ccc6c" : "#e8324f");
  rect(4, 13, 2, 3, "#e8404c"); rect(12, 13, 2, 3, alt ? "#2ccc6c" : "#e8404c");
  rect(6, 18, 2, 2, "#e8404c"); rect(10, 18, 2, 2, "#e8404c");
  // 交換用の磁石
  const lift = (k) => (Math.floor(f / 12) % 4 === k ? -1 : 0);
  art(17, 4 + lift(0), ["GGGG", "GKGK", "GGGG"], alt ? { G: "#ffffff", K: "#1c58d8" } : { G: "#4cdc7c", K: "#251728" });
  art(17, 10 + lift(1), ["P.P.", "PPP.", ".P.."], { P: "#ff5c94" });
  art(17, 16 + lift(2), ["..RR", "OORR", "OO.."], { R: "#e8404c", O: "#ffa030" });
  glint(13, 5, f % 24 - 6);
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
return magnetic_robot_dressup_8bit;
},
function(){
const bamboo_hanging_flower_basket_8bit = (() => {
  // 竹の掛け花かご　12fps・48コマ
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function glint(x, y, t, c = "#ffffff") {
    if (t < 0 || t > 5) return;
    dot(x, y, c);
    if (t > 1 && t < 4) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function wave(f, cycles, phase = 0) {
    return Math.sin(f / N * Math.PI * 2 * cycles + phase);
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
  const sw = wave(f, 1);
  const a = Math.round(sw * 0.8), b = Math.round(sw * 1.3);
  const weave = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d > 1) continue;
        const u = (x - Math.round(cx) + y + 40) % 4, v = (x - Math.round(cx) - y + 40) % 4;
        let c = u === 0 ? "#f6c25c" : v === 0 ? "#8a4a1c" : "#cc8430";
        if (x > cx + rx * 0.55) c = u === 0 ? "#cc8430" : "#7a3c18";
        px(x, y, c);
      }
    }
  };
  // 掛け紐
  px(9, 2, "#c8ccd8"); px(10, 2, "#8a90a4");
  line(10, 3, 10 + a, 7, "#6e3a18");
  weave(10 + a, 9.5, 4, 3);
  weave(10 + b, 16.3, 6.8, 4.4);
  rect(8 + a, 12, 5, 2, "#8a4a1c"); rect(8 + a, 12, 5, 1, "#f6c25c");
  rect(7 + a, 6, 7, 1, "#f6c25c");
  rect(7 + b, 20, 7, 1, "#7a3c18");
  // 椿と葉
  art(13 + a, 3, [
    "..RRR..",
    ".RpRRR.",
    "RRRYRRr",
    "RRYYYrr",
    ".RRYrr.",
    "..rrr.."
  ], { R: "#e82c40", p: "#ff8c8c", r: "#a80c34", Y: "#ffd83c" });
  art(15 + a, 9, [
    "GGg..",
    "gGGGg",
    "..dGG"
  ], { G: "#2e9848", g: "#62cc58", d: "#1c6438" });
  art(8 + a, 4, ["GG..", ".gGG"], { G: "#2e9848", g: "#62cc58" });
  glint(16 + a, 10, f % 24 - 5);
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
return bamboo_hanging_flower_basket_8bit;
}
]);
