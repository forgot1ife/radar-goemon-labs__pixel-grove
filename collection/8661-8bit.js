window.pixelBatch("8661-8bit",[
function(){
const inst_greek_aulos_double_8bit = (() => {
  // 古代ギリシャの双管笛　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  for (const [tx, d] of [[5, -1], [17, 1]]) {
    const bx = 11 + d;
    for (let i = 0; i <= 13; i++) {
      const x = Math.round(bx + (tx - bx) * i / 13), y = 19 - i;
      px(x - 1, y, "#e8a45c"); px(x, y, "#c4763a"); px(x + 1, y, "#8a4424");
      if (i === 2 || i === 12) { px(x - 1, y, "#ffffff"); px(x, y, "#c2cce2"); px(x + 1, y, "#7b86a8"); }
      if (i === 5 || i === 7 || i === 9) px(x, y, "#3a1a18");
    }
    rect(tx - 1, 5, 3, 1, "#e8edf8");
    px(tx - 2, 5, "#c2cce2"); px(tx + 2, 5, "#7b86a8");
  }
  rect(10, 19, 3, 2, "#f2d9a0");
  rect(9, 16, 5, 1, "#e02a48");
  const sw = Math.round(Math.sin(f * TAU / 24));
  px(9 - (sw > 0 ? 1 : 0), 17, "#e02a48"); px(13 + (sw < 0 ? 1 : 0), 17, "#e02a48");
  px(8 - (sw > 0 ? 1 : 0), 18, "#a81430"); px(14 + (sw < 0 ? 1 : 0), 18, "#a81430");
  for (const [x, off] of [[5, 0], [17, 12]]) {
    const p = (f + off) % 24;
    if (p >= 16) continue;
    const y = 3 - Math.floor(p / 8), w = p < 8 ? 1 : 2;
    const c = p < 8 ? "#1668d8" : "#4aa8f0";
    for (let i = -w; i <= w; i++) dot(x + i, y + (Math.abs(i) === w ? 1 : 0), c);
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
return inst_greek_aulos_double_8bit;
},
function(){
const bld_icelandic_turf_church_8bit = (() => {
  // アイスランドの芝屋根教会　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  for (let y = 6; y <= 19; y++) {
    const half = Math.min(9, y - 4);
    rect(11 - half, y, half * 2 + 1, 1, "#4c9a34");
    px(11 - half, y, "#8ed048"); px(12 - half, y, "#8ed048");
    px(11 + half, y, "#2c6428"); px(10 + half, y, "#2c6428");
  }
  for (const [x, y] of [[4, 15], [6, 12], [17, 14], [15, 11], [3, 18], [19, 18], [18, 16]]) px(x, y, "#2c6428");
  for (let y = 8; y <= 19; y++) {
    const half = Math.min(5, y - 8);
    rect(11 - half, y, half * 2 + 1, 1, "#f6f7fc");
    px(11 - half - 1, y, "#5a3426"); px(11 + half + 1, y, "#5a3426");
  }
  rect(15, 14, 2, 6, "#c6cce0");
  rect(9, 14, 5, 6, "#d8303a");
  rect(10, 13, 3, 1, "#d8303a");
  rect(11, 14, 1, 4, "#ffffff"); rect(10, 15, 3, 1, "#ffffff");
  for (const x of [7, 15]) { rect(x, 15, 1, 2, "#ffc83a"); }
  px(11, 11, "#3b8ce0"); px(11, 10, "#d8303a");
  rect(8, 5, 7, 3, "#f6f7fc");
  rect(9, 5, 5, 3, "#3a2a44");
  const sw = Math.round(Math.sin(f * TAU / 24));
  px(11, 5, "#f5bd2c"); rect(10 + sw, 6, 3, 1, "#f5bd2c"); px(11 + sw, 7, "#a86a10");
  rect(8, 4, 7, 1, "#d8303a"); rect(9, 3, 5, 1, "#d8303a"); rect(10, 2, 3, 1, "#ff6a5a");
  [[3, 16], [5, 13], [6, 11], [16, 11], [18, 14], [2, 19], [20, 19]].forEach(([x, y], i) => {
    const b = Math.floor((f + i * 3) / 6) % 2;
    px(x + (b ? 1 : 0) - (x > 11 ? b : 0), y - 1, "#b4e85a");
  });
  for (const x of [4, 17]) px(x, 19, "#ffffff");
  rect(2, 20, 19, 1, "#77706a");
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
return bld_icelandic_turf_church_8bit;
},
function(){
const eq_amber_fossil_hammer_8bit = (() => {
  // 琥珀化石の戦槌　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  rect(10, 12, 3, 8, "#9a5a30");
  rect(10, 12, 1, 8, "#d08c4c");
  for (const y of [15, 17]) { rect(10, y, 3, 1, "#4a2420"); }
  rect(9, 19, 5, 2, "#aab4cc");
  rect(10, 19, 2, 1, "#ffffff");
  const glow = Math.sin(f * TAU / 48);
  rect(5, 2, 13, 11, "#e8860c");
  disc(11, 7, 5.4, 4.4, glow > -0.3 ? "#ffb21e" : "#f59a10");
  disc(10, 6, 3 + glow * 0.8, 2.6 + glow * 0.5, "#ffd650");
  line(8, 11, 15, 4, "#3c4408");
  for (const [x, y] of [[9, 8], [11, 6], [13, 4]]) { line(x, y, x - 1, y - 2, "#56600a"); line(x + 1, y, x + 3, y + 1, "#56600a"); }
  px(7, 4, "#fff6c0"); px(7, 5, "#fff6c0"); px(8, 3, "#fff6c0");
  for (const x of [3, 17]) {
    rect(x, 3, 3, 9, "#8a93ae");
    rect(x, 3, 1, 9, "#d8def0");
    rect(x + 2, 3, 1, 9, "#545c78");
  }
  for (const [x, y] of [[4, 2], [16, 2], [4, 12], [16, 12]]) { rect(x, y, 3, 1, "#8a93ae"); px(x + 1, y, "#d8def0"); }
  rect(9, 13, 5, 1, "#d8def0");
  for (const [x, y] of [[4, 5], [18, 5], [4, 10], [18, 10]]) px(x, y, "#2e344c");
  const t = f % 24;
  if (t < 11) {
    px(3, 2 + t, "#ffffff"); px(17, 2 + t, "#ffffff");
    px(4, 2 + t, "#ffffff");
  }
  if (f % 48 >= 30 && f % 48 < 40) { dot(20, 2, "#ffe66a"); dot(19, 2, "#f0a010"); dot(21, 2, "#f0a010"); dot(20, 1, "#f0a010"); dot(20, 3, "#f0a010"); }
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
return eq_amber_fossil_hammer_8bit;
},
function(){
const nat_skeleton_flower_diphylleia_8bit = (() => {
  // サンカヨウ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  art(2, 11, [
    "...gg.........gg...",
    ".gggggg.....gggggg.",
    "gglggggg...ggggglgg",
    "ggglgggggggggglgggg",
    ".ggglllgggglllgggd.",
    "gggggggllllgggggddd",
    ".dggggggllgggggddd.",
    "..ddgggdllddgggdd..",
    "....ddd.ll..ddd....",
    "........dd........."
  ], { g: "#2f8a44", l: "#8fd060", d: "#1b5a38" });
  const t = f % 48;
  const petals = [[11, 4.2], [15.2, 6.4], [15.2, 11], [11, 13], [6.8, 11], [6.8, 6.4]];
  petals.forEach(([x, y], i) => {
    const p = (t + 48 - i * 4) % 48;
    const clear = p >= 8 && p < 30;
    const mid = (p >= 4 && p < 8) || (p >= 30 && p < 34);
    disc(x, y, 2.7, 2.7, clear ? "#7fb8d8" : "#c8d2ea");
    disc(x - 0.3, y - 0.3, 2, 2, clear ? "#c4f0f8" : mid ? "#e4f6fc" : "#ffffff");
    if (clear) {
      line(x, y, 11 + (x - 11) * 0.4, 8.5 + (y - 8.5) * 0.4, "#6aa4c8");
      px(x - 1, y - 1, "#ffffff");
    }
  });
  for (let k = 0; k < 6; k++) {
    const a = k * TAU / 6 - TAU / 4 + TAU / 12;
    line(11 + Math.cos(a) * 2, 8.5 + Math.sin(a) * 2, 11 + Math.cos(a) * 5, 8.5 + Math.sin(a) * 5, "#8a98c0");
  }
  disc(11, 8.5, 2, 2, "#9ac83a");
  px(10, 8, "#e8f870"); px(12, 9, "#5c8a20");
  for (const [x, y] of [[9, 7], [13, 7], [9, 10], [13, 10]]) px(x, y, "#f8d030");
  for (const [x, off, end] of [[4, 0, 13], [19, 11, 12], [15, 23, 4]]) {
    const p = (f + off) % 24;
    if (p < 10) {
      const y = Math.max(2, end - 10 + p);
      dot(x, y, "#2f86e0"); dot(x, y - 1, "#8ccdf8");
    } else if (p < 14) {
      dot(x - 1, end - 1, "#8ccdf8"); dot(x + 1, end - 1, "#8ccdf8");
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
return nat_skeleton_flower_diphylleia_8bit;
},
function(){
const mon_honeycomb_golem_8bit = (() => {
  // 蜂蜜ゴーレム　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  const t = f % 24;
  const up = t < 12 ? Math.round(Math.sin(t * Math.PI / 12) * 2) : 0;
  const sq = t >= 12 && t < 17 ? 1 : 0;
  const cy = 12 - up + sq;
  for (const x of [6, 14]) rect(x, 18 - up, 3, 3, "#c87408");
  for (const x of [3, 19]) disc(x, cy + 2, 1.6, 2, "#e89a0c");
  disc(11, cy, 7.6 + sq * 0.8, 7 - sq * 0.8, "#f8b218");
  const cell = [".dd.", "dhhd", "dhyd", ".dd."];
  for (const [x, y] of [[-6, -4], [-1, -6], [3, -4], [-7, 2], [4, 2], [-2, 4]]) {
    art(11 + x, cy + y, cell, { d: "#b86a06", h: "#ffe468", y: "#ffc42a" });
  }
  disc(11, cy, 5, 3.4, "#ffc936");
  const blink = f % 48 >= 16 && f % 48 < 28;
  for (const x of [7, 13]) {
    if (blink) { px(x, cy, K); px(x + 1, cy - 1, K); px(x + 2, cy, K); }
    else { rect(x, cy - 1, 2, 3, K); px(x, cy - 1, "#ffffff"); }
  }
  px(10, cy + 2, K); px(11, cy + 3, K); px(12, cy + 2, K);
  px(6, cy + 2, "#ff8a5a"); px(16, cy + 2, "#ff8a5a");
  rect(7, cy - 7 + sq, 9, 2, "#ff9408");
  px(8, cy - 7 + sq, "#ffe468"); px(9, cy - 7 + sq, "#ffe468");
  const drip = 1 + Math.floor(t / 8);
  rect(8, cy - 5 + sq, 1, drip, "#ff9408");
  rect(15, cy - 5 + sq, 1, 4 - drip, "#ff9408");
  px(8, cy - 5 + sq + drip, "#ffd050");
  if (f % 16 < 8) {
    const x = f % 32 < 16 ? 3 : 19, y = 5;
    dot(x, y, "#ffffff");
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(x + a, y + b, "#f0a808");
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
return mon_honeycomb_golem_8bit;
},
function(){
const char_umbrella_craftsman_8bit = (() => {
  // 和傘職人　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  const turn = f * TAU / 48 / 8;
  disc(14, 9, 6.4, 6.4, "#8c1030");
  disc(14, 9, 5.4, 5.4, "#e8323a");
  disc(13, 8, 3.6, 3.6, "#ff5a4c");
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8 + turn;
    line(14, 9, 14 + Math.cos(a) * 5.6, 9 + Math.sin(a) * 5.6, "#ffcf8a");
    px(14 + Math.cos(a) * 6.2, 9 + Math.sin(a) * 6.2, "#f5bd2c");
  }
  disc(14, 9, 1.4, 1.4, "#3c1c1c");
  px(14, 9, "#f5bd2c");
  line(14, 11, 13, 20, "#d8a860");
  disc(6.5, 9, 3.6, 3.6, "#f8c8a0");
  art(3, 4, ["..hhhh..", ".hhhhhhh", "hhhhhhhh", "hhh.....", "hh......", "h......."], { h: "#3c3450" });
  rect(5, 3, 3, 1, "#3c3450");
  rect(5, 9, 2, 2, "#bce8ff"); rect(8, 9, 2, 2, "#bce8ff");
  rect(4, 8, 7, 1, "#3a2430");
  px(6, 10, K); px(9, 10, K); px(7, 9, "#3a2430");
  px(8, 12, "#c86858");
  art(2, 13, [
    "..nnnwn...",
    ".nnnwwnn..",
    "nnnnwnnnn.",
    "nnnnnnnnnn",
    "nnoooooon.",
    "nnnnnnnnn.",
    "mmmmmmmmmm",
    "mmmmmmmmmm"
  ], { n: "#2c4488", w: "#f4f0e8", o: "#d8a040", m: "#1a2858" });
  const b = Math.round(Math.sin(f * TAU / 24));
  line(10, 15, 13, 14 + b, "#2c4488");
  px(13, 14 + b, "#f8c8a0"); px(14, 14 + b, "#f8c8a0");
  line(14, 13 + b, 16, 11 + b, "#c89050");
  px(17, 10 + b, "#ffffff");
  rect(15, 18, 4, 3, "#e8e0d0");
  rect(15, 18, 4, 1, "#fff8e8");
  rect(16, 18, 2, 1, "#8ab0c8");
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
return char_umbrella_craftsman_8bit;
},
function(){
const daily_glass_cruet_vinegar_spray_8bit = (() => {
  // オイルスプレー瓶　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  const t = (f + 10) % 24;
  const press = t >= 6 && t < 14 ? 1 : 0;
  rect(5, 10, 9, 11, "#cfeaf4");
  rect(6, 9, 7, 1, "#cfeaf4");
  rect(5, 13, 9, 7, "#f2bc12");
  rect(5, 13, 9, 1, "#ffe56a");
  rect(12, 14, 2, 6, "#c88c06");
  rect(6, 11, 1, 8, "#ffffff");
  px(8, 16 - (f % 48 >> 4), "#ffe56a"); px(10, 19 - (f % 24 >> 3), "#fff4b0");
  rect(7, 7, 5, 2, "#8a93ae");
  rect(7, 7, 1, 2, "#e8edf8");
  rect(9, 9, 1, 9, "#f4fbff");
  rect(8, 6 + press, 3, 1 + (1 - press), "#545c78");
  rect(7, 3 + press, 6, 3, "#c2cce2");
  rect(7, 3 + press, 6, 1, "#ffffff");
  rect(7, 5 + press, 6, 1, "#7b86a8");
  px(13, 4 + press, K);
  if (t >= 7 && t < 20) {
    const r = t - 7;
    const d = Math.min(6, 1 + r);
    const spray = [[1, 0], [2, -1], [2, 1], [3, 0], [4, -2], [4, 2], [5, -1], [5, 1], [6, -2], [6, 0], [6, 3]];
    spray.forEach(([x, y], i) => {
      if (x > d || (r > 7 && (i + r) % 2)) return;
      dot(14 + x, 5 + y + (r > 9 ? 1 : 0), i % 3 ? "#e8a808" : "#ffd230");
    });
  } else {
    dot(14, 5, "#e8a808");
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
return daily_glass_cruet_vinegar_spray_8bit;
},
function(){
const fx_firefly_lantern_spiral_8bit = (() => {
  // 蛍火の螺旋　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  for (let i = 0; i < 10; i++) {
    const p = (f / 48 + i / 10) % 1;
    const r = 9 - p * 6;
    const a = i * TAU * 0.3 + p * TAU * 0.9;
    const x = 11 + Math.cos(a) * r, y = 11 + Math.sin(a) * r;
    for (let k = 3; k >= 1; k--) {
      const q = Math.max(0, p - k * 0.028);
      const rr = 9 - q * 6, aa = i * TAU * 0.3 + q * TAU * 0.9;
      dot(11 + Math.cos(aa) * rr, 11 + Math.sin(aa) * rr, k === 1 ? "#8ac820" : "#3f7a28");
    }
    const bx = Math.round(x), by = Math.round(y);
    dot(bx, by, "#f8ffc0");
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (p < 0.85) dot(bx + u, by + v, (f + i * 5) % 12 < 8 ? "#a8e018" : "#5c9a18");
    }
  }
  const pulse = (Math.sin(f * TAU / 24) + 1) / 2;
  disc(11, 11, 3 + pulse, 3 + pulse, "#8cd41c");
  disc(11, 11, 2.2 + pulse * 0.6, 2.2 + pulse * 0.6, "#d4f83c");
  disc(11, 11, 1.2 + pulse * 0.4, 1.2 + pulse * 0.4, "#fbffd0");
  px(10, 10, "#ffffff");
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
return fx_firefly_lantern_spiral_8bit;
},
function(){
const gui_crop_growth_stage_8bit = (() => {
  // 農作物の成長UI　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  rect(2, 5, 19, 15, "#b87838");
  rect(2, 5, 19, 1, "#e8ac5c");
  rect(2, 19, 19, 1, "#7a4420");
  rect(3, 6, 17, 13, "#f8e4b0");
  for (const x of [3, 9, 15]) {
    rect(x, 7, 5, 7, "#8a5428");
    rect(x + 1, 8, 3, 5, "#fffbe8");
    rect(x, 8, 5, 5, "#fffbe8");
    for (const [a, b] of [[0, 7], [4, 7], [0, 13], [4, 13]]) px(x + a, b, "#f8e4b0");
    rect(x + 1, 7, 3, 1, "#8a5428"); rect(x + 1, 13, 3, 1, "#8a5428");
    rect(x + 1, 12, 3, 1, "#a8683a");
  }
  const sw = f % 24 < 12 ? 0 : 1;
  art(4, 9 + sw, ["g.g", "ggg", ".d."], { g: "#48b830", d: "#2a7a28" });
  px(5, 11, "#2a7a28");
  art(10, 8, [".p.", "ppp", ".d.", "gd.", ".dg"], { p: "#ff78a8", g: "#48b830", d: "#2a7a28" });
  art(16, 8, [".g.", "rwr", "rrr", "rrr", ".r."], { g: "#2a8a28", r: "#e82c30", w: "#ffb0a0" });
  const step = Math.floor(f / 12);
  [4, 10, 16].forEach((x, i) => {
    const on = step >= i;
    rect(x, 16, 3, 2, on ? "#38c828" : "#9a8c78");
    px(x, 16, on ? "#d8ffb0" : "#c8bca4");
  });
  for (const [x, i] of [[8, 0], [14, 1]]) {
    const c = step > i ? "#1c8a20" : "#9a8c78";
    px(x, 16, c); px(x, 17, c);
    px(x - 1, 15, c); px(x - 1, 18, c);
  }
  art(9, 2, ["g...g", "ggdgg", ".gdg."], { g: "#58c038", d: "#2a7a28" });
  const spot = [[3, 7], [9, 7], [15, 7], [19, 7]][step];
  if (f % 12 < 6) {
    dot(spot[0], spot[1], "#ffffff");
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(spot[0] + a, spot[1] + b, "#f0a808");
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
return gui_crop_growth_stage_8bit;
},
function(){
const veh_london_black_cab_8bit = (() => {
  // ロンドンの黒タクシー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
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
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  const b = f % 8 < 4 ? 0 : 1;
  art(2, 7 + b, [
    "....hhhhhhhhh......",
    "...hbbbbbbbbbh.....",
    "..hbgggbbggggbb....",
    "..bgwggbbgwgggb....",
    ".hbggggbbgggggbh...",
    "hbbbbbbbbbbbbbbbhh.",
    "bbbbbbbbsbbbbbbbbbh",
    "bbbbbbbbbbbbbbbbbbb",
    "bbbbbbbbbbbbbbbbbbb",
    "ssssssssssssssssss."
  ], { h: "#8886b8", b: "#34314e", g: "#62b8f0", w: "#e0f6ff", s: "#aab4cc" });
  px(19, 13 + b, "#ffffff"); px(20, 13 + b, "#e8edf8"); px(20, 14 + b, "#ffe880");
  px(2, 13 + b, "#e83838");
  const on = f % 24 < 14;
  rect(9, 4 + b, 5, 3, on ? "#ffa012" : "#a85e10");
  rect(10, 4 + b, 3, 1, on ? "#ffe66a" : "#c88020");
  for (const x of [6, 16]) {
    disc(x, 17.5, 2.8, 2.8, "#14101c");
    disc(x, 17.5, 1.5, 1.5, "#c2cce2");
    const a = Math.floor(f / 3) % 4;
    px(x + [0, 1, 0, -1][a], 17.5 + [-1, 0, 0, 0][a], "#545c78");
    px(x, 18, "#e8edf8");
  }
  if (f % 24 < 8) {
    for (const [x, y] of [[8, 4], [7, 2], [14, 4], [15, 2], [11, 2]]) dot(x, y + b, "#f0a010");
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
return veh_london_black_cab_8bit;
}
]);
