window.pixelBatch("7721-8bit",[
function(){
const animal_potoo_branch_bird_8bit = (() => {
  // タチヨタカ　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c, set = P) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const t = f % 48;
  // 折れ枝
  rect(8, 18, 8, 3, "#8a5c38"); rect(8, 18, 2, 3, "#b98552"); rect(14, 18, 2, 3, "#5e3a26");
  line(15, 19, 19, 17, "#8a5c38"); line(15, 20, 19, 18, "#5e3a26"); P(19, 16, "#6cbc44"); P(20, 16, "#6cbc44");
  art(4, 2, [
    "hh............hh",
    ".hhh........hhh.",
    ".hmmmhhhhhhmmmm.",
    "hmmmmmmmmmmmmmmd",
    "hmmmmmmmmmmmmmmd",
    "hmmmmmmmmmmmmmmd",
    "hmmmmmmmmmmmmmmd",
    ".hmmmmmmmmmmmmd.",
    "..hmmmmmmmmmmd..",
    "..dmcmmcmmcmmd..",
    "..dmcmmcmmcmmd..",
    "..dmmcmmcmmcmd..",
    "..dmmcmmcmmcmd..",
    "...dmmmcmmcmd...",
    "....ddmmmmdd....",
    "......dddd......"
  ], { h: "#c4b2a0", m: "#93806f", d: "#5f4e48", c: "#53403c" });
  const lid = t >= 30 && t < 33 ? 1 : t >= 33 && t < 39 ? 2 : t >= 39 && t < 42 ? 1 : 0;
  for (const x of [5, 13]) {
    art(x, 5, [".yyyy.", "yYkkyy", "ykkkky", "ykkkky", ".yyyy."], { y: "#f5a300", Y: "#ffe23c", k: "#251728" });
    P(x + 2, 6, "#ffffff");
    if (lid) rect(x, 5, 6, lid === 2 ? 4 : 2, "#a8927c");
    if (lid === 2) { rect(x, 9, 6, 1, "#f5a300"); rect(x + 1, 8, 4, 1, "#4a3834"); }
  }
  art(10, 9, ["kyyk", ".oo."], { k: "#4a3834", y: "#d8b060", o: "#a87830" });
  const sway = Math.sin(f * Math.PI / 12) > 0.6 ? 1 : 0;
  P(11 + sway, 2, "#c4b2a0"); P(12 + sway, 2, "#93806f");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return animal_potoo_branch_bird_8bit;
},
function(){
const food_mizu_manju_leaf_8bit = (() => {
  // 葛まんじゅう　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function oval(cx, cy, rx, ry, c, set = P) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c);
      }
    }
  }
  function star(x, y, r, c) {
    T(x, y, c);
    for (let i = 1; i <= r; i++) { T(x - i, y, c); T(x + i, y, c); T(x, y - i, c); T(x, y + i, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  // 笹の葉
  art(3, 14, [
    "............ggg...",
    ".lllllllllllllggl.",
    "lGGGGGGGGGGGGGGGGg",
    "gGmmmmmmmmmmmmmmg.",
    ".ggGGGGGGGGGGGgg..",
    "...gggggggggg....."
  ], { l: "#a8e860", G: "#48ac3c", m: "#b8ec6a", g: "#237838" });
  const w = Math.sin(f * Math.PI / 12);
  const rx = 7.2 + w * 0.6, ry = 6.3 - w * 0.7, cy = 16.5 - ry;
  oval(11.5, cy, rx, ry, "#a9d8ec");
  oval(11.3, cy - 0.3, rx - 1.2, ry - 1.1, "#dff4fc");
  const sx = Math.round(w * 0.6);
  oval(11.5 + sx, cy + 0.8, 3.8, 3.2, "#a878c8");
  oval(11.5 + sx, cy + 1, 3, 2.5, "#6c2f7c");
  oval(12.2 + sx, cy + 1.6, 1.6, 1.2, "#4c1c60");
  P(10 + sx, cy, "#b478c8");
  const top = Math.round(cy - ry) + 2;
  P(8, top + 1, "#ffffff"); P(9, top, "#ffffff"); P(10, top, "#ffffff"); P(7, top + 2, "#ffffff"); P(7, top + 3, "#ffffff");
  P(16, Math.round(cy) + 3, "#ffffff");
  P(5, 16, "#ffffff"); P(5, 17, "#9ce0f4");
  if (f % 24 < 9) star(19, 5, f % 24 > 2 && f % 24 < 6 ? 2 : 1, "#3fb4e4");
  if ((f + 12) % 24 < 9) star(4, 7, 1, "#3fb4e4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return food_mizu_manju_leaf_8bit;
},
function(){
const log_flume_splash_8bit = (() => {
  // 丸太の急流すべり　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c, set = P) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function bar(x0, y0, x1, y1, r, pick) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
        if (Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r) P(x, y, pick(((x - x0) * dy - (y - y0) * dx) / len, t));
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  // 支柱と急な水路
  rect(4, 12, 2, 9, "#8a5a32"); rect(9, 16, 2, 5, "#8a5a32");
  bar(4, 11, 14, 18.5, 1.6, (side, t) => (Math.floor(t * 24 - f / 2) % 4 + 4) % 4 === 0 ? "#d8f6ff" : side > 0 ? "#48c0f0" : "#1f72c4");
  rect(12, 18, 9, 3, "#2488d8"); rect(12, 18, 9, 1, "#48c0f0");
  const s = Math.floor(f / 3) % 2;
  // 乗客
  art(5 + s, 2 + s, [".hh.", "hhss", ".ssk", "rrrr", "rrrs"], { h: "#5c3420", s: "#ffcc9c", k: "#251728", r: "#e8443c" });
  art(10 + s, 5 + s, [".yy.", "yyss", ".ssk", "bbbb", "bbbs"], { y: "#f0a828", s: "#ffcc9c", k: "#251728", b: "#38a858" });
  // 丸太舟
  bar(5.5 + s, 9 + s, 13 + s, 13.5 + s, 2.4, side => side > 1.2 ? "#e0a058" : side < -1 ? "#6e3a1c" : "#a8642c");
  art(13 + s, 11 + s, [".ee.", "eoee", "eeoe", ".ee."], { e: "#f4cc8c", o: "#a8642c" });
  // 扇形に弾ける水しぶき
  const h = 4 + Math.round(Math.sin((f % 12) / 12 * Math.PI) * 3);
  for (const [dx, k] of [[0, 0.5], [2, 0.85], [4, 1], [5, 0.6]]) {
    line(17, 19, 15 + dx, 19 - h * k, "#ffffff");
    line(18, 19, 16 + dx, 20 - h * k, "#bfeeff");
  }
  rect(13, 18, 8, 2, "#ffffff");
  for (const [vx, vy, d] of [[1, 10, 0], [3, 9, 4], [3, 6, 8]]) {
    const q = ((f + d) % 12) / 12;
    T(Math.min(21, 17 + vx * q * 1.4), Math.max(3, 16 - vy * Math.sin(q * Math.PI * 0.75) - 2 * q), "#38b4f0");
  }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return log_flume_splash_8bit;
},
function(){
const electric_nail_polisher_8bit = (() => {
  // 電動爪みがき　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function T(x, y, c) { put(top, x, y, c); }
  function bar(x0, y0, x1, y1, r, pick) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
        if (Math.hypot(x - x0 - dx * t, y - y0 - dy * t) <= r) P(x, y, pick(((x - x0) * dy - (y - y0) * dx) / len, t));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, set = P) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c);
      }
    }
  }
  function star(x, y, r, c) {
    T(x, y, c);
    for (let i = 1; i <= r; i++) { T(x - i, y, c); T(x + i, y, c); T(x, y - i, c); T(x, y + i, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const buzz = Math.floor(f / 2) % 2;
  bar(4.5, 18.5, 13, 10, 2.3, (side, t) => t > 0.72 ? (side > 0 ? "#ffffff" : "#b4bcd4") : side > 0.8 ? "#ffd6e4" : side < -0.8 ? "#dd6a98" : "#ff9fc0");
  P(8, 15, "#2cb866"); P(9, 14, f % 16 < 8 ? "#5ce08c" : "#2cb866");
  const cx = 16, cy = 7;
  oval(cx, cy, 4.3, 4.3, "#c3cce2");
  oval(cx - 0.3, cy - 0.3, 3.3, 3.3, "#ffffff");
  const a = f * Math.PI / 8;
  for (const r of [1.4, 2.4]) {
    P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#ff6a9c");
    P(cx - Math.cos(a) * r, cy - Math.sin(a) * r, "#8ea0d0");
  }
  P(cx, cy, "#59607a");
  [[9, 4, 0], [19, 15, 8], [5, 9, 16]].forEach(([x, y, d]) => {
    const t = (f + d) % 24;
    if (t < 12) star(x, y, t > 2 && t < 9 ? 2 : 1, "#f0589c");
  });
  if (buzz) { T(21, 4, "#a89bb5"); T(20, 3, "#a89bb5"); }
  else { T(13, 2, "#a89bb5"); T(12, 3, "#a89bb5"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return electric_nail_polisher_8bit;
},
function(){
const armadillo_shell_band_8bit = (() => {
  // アルマジロの帯甲羅　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g, back, top;

  function put(layer, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) layer[y * S + x] = c;
  }
  function P(x, y, c) { put(g, x, y, c); }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (pal[row[i]]) P(x + i, y + j, pal[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        const near = (x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S];
        const c = top[i] || g[i] || (near ? K : back[i]);
        if (!c) continue;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f) {
  const br = Math.sin(f * Math.PI / 24);
  const rx = 8.5 + br * 0.5, ry = 13 - br * 1.6;
  const sh = f % 48 - 12;
  for (let y = 3; y <= 18; y++) {
    for (let x = 2; x <= 21; x++) {
      const u = (x - 11.5) / rx, v = (y - 18) / ry;
      if (u * u + v * v > 1) continue;
      // 丸みに沿って曲がる帯の筋
      const bend = (x - 11.5) / Math.max(0.55, Math.sqrt(1 - v * v));
      const k = ((Math.floor(bend + 0.5) % 2) + 2) % 2;
      let c = k ? "#6d5348" : u < -0.35 ? "#d8c0a0" : u > 0.45 ? "#8f7560" : "#b59a7c";
      if (!k && (x + y - sh === 0 || x + y - sh === 1)) c = "#f4e4c4";
      if (v < -0.72 && !k) c = "#e8d4b0";
      if (y === 16) c = "#4c3834";
      if (y >= 17) c = x % 3 ? "#c4a482" : "#7a5c4c";
      P(x, y, c);
    }
  }
  const foot = { f: "#e0ac90", d: "#a87464" };
  art(5, 19, ["ffd", "d.d"], foot);
  art(16, 19, ["ffd", "d.d"], foot);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    back = g.slice();
    top = g.slice();
    scene(f);
    flush();
    return canvas;
  };
})();
return armadillo_shell_band_8bit;
},
function(){
const vein_butterfly_needle_8bit = (() => {
  // 翼状採血針　12fps・48コマ
  const S = 24, N = 48;
  const K = "#172a52";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const fold = (1 - Math.cos(f * Math.PI / 24)) / 2;
  const w = 4.3 - fold * 1.8;
  line(11, 2, 11, 5, '#c9d6e6');
  dot(11, 2, '#ffffff'); dot(11, 3, '#eef4ff'); dot(11, 4, '#8a9ab4');
  for (const s of [-1, 1]) {
    const cx = 11 + s * (w + 0.8);
    disc(cx, 7, w, 3.2, '#7fd0ff');
    disc(cx - s * 0.5, 11, w * 0.8, 2.3, '#4aa8ee');
    disc(cx + s * 0.6, 6, w * 0.45, 1.3, '#d6f3ff');
    line(11 + s * 2, 9, 11 + s * (1 + w), 9, '#2f7fd0');
  }
  for (let y = 5; y <= 13; y++) { dot(9, y, '#172a52'); dot(13, y, '#172a52'); }
  rect(10, 6, 3, 8, '#2a6ccc');
  rect(10, 6, 1, 7, '#8ccaff');
  const tube = [[11, 14], [11, 15], [10, 16], [9, 16], [8, 17], [7, 18], [8, 19], [9, 20], [10, 20], [11, 20], [12, 20], [13, 19], [14, 18], [15, 17]];
  tube.forEach((p, i) => px(p[0], p[1], i === Math.floor(f / 3) % 16 ? '#ffffff' : '#a9dcf5'));
  rect(15, 15, 4, 3, '#3b8ee0');
  rect(15, 15, 4, 1, '#9fd6ff');
  rect(19, 15, 1, 2, '#e8f2fc');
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
return vein_butterfly_needle_8bit;
},
function(){
const perforating_tracing_wheel_8bit = (() => {
  // 点線ルレット　12fps・48コマ
  const S = 24, N = 48;
  const K = "#24161c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  rect(2, 20, 18, 1, '#f3e2bd');
  for (let x = 3; x <= 19; x++) if ((x + Math.floor(f / 4)) % 3 === 0) dot(x, 20, '#8a6a48');
  for (let k = -1; k <= 1; k++) line(13 + k, 9, 18 + k, 4, k < 0 ? '#e59a4c' : k > 0 ? '#8a4a1e' : '#c4722e');
  disc(18.5, 3.5, 1.7, 1.7, '#c4722e');
  dot(17, 3, '#ffd29a');
  line(11, 10, 13, 8, '#ffd24a');
  line(12, 11, 14, 9, '#d09a1c');
  const turn = f * Math.PI / 24;
  const lit = Math.floor(f / 3) % 8;
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4 + turn;
    px(7 + Math.cos(a) * 4.9, 14 + Math.sin(a) * 4.9, k === lit ? '#ffffff' : '#dce8f8');
    px(7 + Math.cos(a) * 3.9, 14 + Math.sin(a) * 3.9, k === lit ? '#ffffff' : '#9fb0c8');
  }
  disc(7, 14, 3.1, 3.1, '#8494b0');
  disc(6.6, 13.6, 2.1, 2.1, '#c8d4e8');
  line(7, 14, 11, 10, '#76869f');
  line(8, 14, 12, 10, '#aab9cf');
  rect(6, 13, 2, 2, '#ffd24a');
  dot(7, 14, '#8a5a10');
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
return perforating_tracing_wheel_8bit;
},
function(){
const tatami_low_writing_desk_8bit = (() => {
  // 和風文机　12fps・48コマ
  const S = 24, N = 48;
  const K = "#180c10";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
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
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const d = Math.round(pulse(f, 6, 16, 28, 40) * 2);
  rect(4, 8, 7, 2, '#fff6e0');
  dot(5, 8, '#6a5a70'); dot(7, 8, '#6a5a70'); dot(9, 8, '#6a5a70');
  rect(12, 8, 3, 2, '#3a3a50');
  dot(13, 8, '#8888a8');
  rect(16, 6, 3, 4, '#4ab0a0');
  rect(16, 6, 1, 4, '#9ce6d8');
  line(16, 5, 15, 3, '#e0b070');
  line(18, 5, 19, 3, '#e0b070');
  px(15, 2, '#453050'); px(19, 2, '#453050');
  rect(2, 10, 19, 1, '#c98550');
  rect(2, 11, 19, 1, '#8c4c2a');
  dot(3 + Math.floor(f / 2) % 18, 10, '#ffd8a0');
  rect(3, 12, 17, 2, '#5e2e1c');
  rect(3, 14, 2, 6, '#6f3822');
  rect(18, 14, 2, 6, '#4a2216');
  rect(11, 12, 7, 7, '#4a2216');
  rect(12, 16, 5, 2, '#96522e');
  dot(14, 16, '#ffd24a');
  if (d) rect(12, 12, 5, d, '#1e0e0c');
  if (d > 1) rect(13, 13, 3, 1, '#fff6e0');
  rect(12, 12 + d, 5, 3, '#a85e34');
  rect(12, 12 + d, 5, 1, '#d8945a');
  rect(14, 13 + d, 2, 1, '#ffd24a');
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
return tatami_low_writing_desk_8bit;
},
function(){
const talkbox_tube_pedal_8bit = (() => {
  // トークボックス　12fps・48コマ
  const S = 24, N = 48;
  const K = "#101838";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const tube = [[5, 12], [5, 11], [5, 10], [5, 9], [5, 8], [5, 7], [5, 6], [6, 5], [7, 4], [8, 3], [9, 2], [10, 2], [11, 2], [12, 2], [13, 3], [14, 3], [15, 4], [16, 5], [16, 6], [17, 7]];
  tube.forEach(p => rect(p[0], p[1], 2, 2, '#b6e2f6'));
  tube.forEach(p => px(p[0], p[1], '#e8faff'));
  const head = Math.floor(f * tube.length / 24) % tube.length;
  for (let k = 0; k < 3; k++) {
    const p = tube[(head - k + tube.length) % tube.length];
    rect(p[0], p[1], 2, 2, ['#ffffff', '#3ff0ff', '#2ab4f0'][k]);
  }
  rect(4, 12, 4, 2, '#aab4c8');
  rect(16, 9, 4, 2, '#58586c');
  rect(17, 11, 2, 1, '#9898ac');
  dot(16, 9, '#c8c8dc');
  rect(3, 14, 17, 2, '#4f9cf4');
  rect(3, 14, 17, 1, '#9fd0ff');
  rect(3, 16, 17, 4, '#2458c0');
  rect(3, 19, 17, 1, '#183c8c');
  rect(9, 16, 5, 3, '#dfe6f2');
  rect(9, 18, 5, 1, '#8e9ab4');
  const on = f % 24 < 16;
  rect(16, 16, 2, 2, on ? '#7ffcff' : '#14608c');
  if (on) dot(16, 16, '#ffffff');
  rect(5, 16, 2, 2, '#2a2440');
  dot(5, 16, '#c0c8e0');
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
return talkbox_tube_pedal_8bit;
},
function(){
const diffraction_grating_star_8bit = (() => {
  // 回折格子　12fps・48コマ
  const S = 24, N = 48;
  const K = "#1a1430";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const hue = ['#ff3b4e', '#ff9a26', '#ffe436', '#3fe05a', '#2fa8ff', '#a455f0'];
  const lit = ['#ffb0b8', '#ffd8a0', '#fffac0', '#c0ffc8', '#bce4ff', '#e0c0ff'];
  const s = Math.floor(f / 4) % 6;
  for (let x = 12; x <= 20; x++) {
    const h = 1.6 + (x - 12) * 0.92;
    for (let y = Math.ceil(11.5 - h); y <= Math.floor(11.5 + h); y++) {
      const k = Math.max(0, Math.min(5, Math.floor((y - 11.5 + h) / (2 * h + 0.01) * 6)));
      px(x, y, (x + 6 - s) % 6 === 0 ? lit[k] : hue[k]);
    }
  }
  rect(2, 11, 6, 2, '#fff8d0');
  for (let x = 2; x <= 7; x++) if ((x + 12 - Math.floor(f / 2)) % 4 === 0) rect(x, 11, 1, 2, '#ffffff');
  rect(7, 3, 6, 17, '#3c3654');
  rect(7, 3, 1, 17, '#77709a');
  rect(9, 5, 3, 13, '#bfeaff');
  for (let y = 5; y <= 17; y++) dot(10, y, '#6aa8d8');
  dot(9, 5 + Math.floor(f / 2) % 12, '#ffffff');
  dot(9, 6 + Math.floor(f / 2) % 12, '#ffffff');
  rect(9, 11, 3, 2, '#ffffff');
  rect(5, 20, 10, 1, '#57507a');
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
return diffraction_grating_star_8bit;
}
]);
