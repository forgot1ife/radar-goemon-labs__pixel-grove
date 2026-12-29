window.pixelBatch("7711-8bit",[
function(){
const toy_ribbon_wand_star_8bit = (() => {
  // 星のリボンステッキ　12fps・48コマ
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
  function line(x0, y0, x1, y1, c, set = P) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
  const ph = f * Math.PI / 12;
  [["#ef3b45", 4], ["#ffc81e", 8], ["#35b84e", 12], ["#2f86ea", 16]].forEach(([c, end], i) => {
    for (let x = 9; x <= 20; x++) {
      const u = (x - 9) / 11;
      const y = 8 + (end - 8) * u + Math.sin(x * 0.75 - ph - i * 0.5) * 1.5 * u;
      P(x, y, c); P(x, y + 1, c);
    }
  });
  line(3, 20, 7, 12, "#ffffff"); line(4, 20, 8, 12, "#bcc6de");
  line(3, 18, 4, 19, "#ff6a88");
  const turn = Math.floor(f / 6) % 2;
  art(3, 3 + turn, [
    "....y....",
    "...yYy...",
    "...yYy...",
    "yyyWYYyyy",
    ".yWWYYYo.",
    "..yYYYo..",
    "..yYoYo..",
    ".yo...oo.",
    ".o.....o."
  ], { y: "#ffe34d", Y: "#ffc61a", W: "#fffbe0", o: "#e8930c" });
  if (f % 24 < 8) star(3, 3, 1, "#f0a818");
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
return toy_ribbon_wand_star_8bit;
},
function(){
const slackline_balance_strap_8bit = (() => {
  // スラックライン　12fps・48コマ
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
  function oval(cx, cy, rx, ry, c, set = P) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c);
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
  const t = f % 24;
  const sag = [6, 7, 7, 6, 4, 2, 0, -1, -2, -1, 0, 1, 3, 2, 1, 0, 0, 1, 2, 3, 4, 5, 5, 6][t];
  for (const x of [4, 17]) {
    rect(x, 7, 3, 13, "#a8672e");
    rect(x, 7, 1, 13, "#d8954a"); rect(x + 2, 7, 1, 13, "#70401f");
    P(x + 1, 12, "#70401f"); P(x + 1, 17, "#70401f");
    oval(x + 1, 4.5, 2.4, 2.4, "#3fae3c"); P(x, 3, "#9be35a"); P(x + 1, 3, "#9be35a"); P(x, 4, "#9be35a");
    rect(x - 1 + (x < 10 ? 1 : 0), 20, 4, 1, "#56a834");
  }
  for (let x = 7; x <= 16; x++) {
    const u = (x - 11.5) / 5;
    const y = 10 + Math.round(sag * (1 - u * u));
    P(x, y, "#fff06a"); P(x, y + 1, x % 4 === 0 ? "#e8a000" : "#ffc812");
  }
  rect(4, 10, 3, 2, "#ffc812"); rect(17, 10, 3, 2, "#ffc812");
  P(18, 10, "#d8323a"); P(18, 11, "#d8323a");
  if (t >= 6 && t < 11) { T(9, 5, "#8a80a8"); T(9, 6, "#8a80a8"); T(14, 5, "#8a80a8"); T(14, 6, "#8a80a8"); T(11, 4, "#8a80a8"); T(12, 4, "#8a80a8"); }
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
return slackline_balance_strap_8bit;
},
function(){
const quilted_liner_coat_8bit = (() => {
  // キルティング中綿コート　12fps・48コマ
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
  const puff = Math.sin(f * Math.PI / 24) > 0.45 ? 1 : 0;
  art(3, 3, [
    ".....CC....CC.....",
    "....CCCnnnnCCC....",
    "..hhOOCCnnCCOOdd..",
    ".hOOOOOCCCCOOOOOd.",
    ".hOOOOOOOOOOOOOOd.",
    "hOOd.OOOOOOOO.dOOd",
    "hOOd.OOOOOOOO.hOOd",
    "hOOd.OOOOOOOO.hOOd",
    "hOd..OOOOOOOO..hOd",
    "hOd..OOOOOOOO..hOd",
    "hOd.OOOOOOOOOO.hOd",
    "CCC.OOOOOOOOOO.CCC",
    "....OOOOOOOOOO....",
    "....OOOOOOOOOO....",
    "...OOOOOOOOOOOO...",
    "...OOOOOOOOOOOO...",
    "...dddddddddddd..."
  ], { h: "#b4c862", O: "#7f9436", d: "#596c28", C: "#cfe084", n: "#8a5a3c" });
  if (puff) for (let y = 9; y <= 14; y++) { P(7, y, "#a9bd58"); P(16, y, "#a9bd58"); }
  // 瓢箪形のステッチ
  const glow = Math.floor(f / 6) % 4;
  [[8, 8, 0], [13, 8, 1], [8, 13, 2], [13, 13, 3]].forEach(([x, y, i]) => {
    art(x, y, [".s.", "s.s", ".s.", "s.s", ".s."], { s: glow === i ? "#ffffe0" : "#d3e08c" });
  });
  rect(11, 7, 1, 12, "#3e4c1e");
  for (const y of [9, 12, 15]) P(12, y, "#ffd55a");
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
return quilted_liner_coat_8bit;
},
function(){
const switchel_ginger_jug_8bit = (() => {
  // 生姜スウィチェル　12fps・48コマ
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
  const bob = Math.sin(f * Math.PI / 12);
  art(4, 5, [
    "gwwwwwwwwwwg....",
    ".gw.......g.....",
    ".gw.......gggg..",
    ".gwaaaaaaag..gg.",
    ".gwyyyyyyyg...g.",
    "gwyyyyyyyyyg..g.",
    "gwyyyyyyyyyg..g.",
    "gwyyyyyyyyyg.gg.",
    "gwyyyyyyyyyggg..",
    "gwyyyyyyyyyg....",
    ".gyyyyyyyyg.....",
    ".gooooooooo.....",
    "..ggggggggg....."
  ], { g: "#8fc4e0", w: "#ffffff", a: "#ffe78a", y: "#ffc21f", o: "#e08c0c" });
  // 浮かぶ生姜の薄切り
  [[7, 11, 1], [11, 13, -1], [7, 14, 1]].forEach(([x, y, s], i) => {
    const yy = y + Math.round(bob * s * (i === 2 ? 0 : 1));
    art(x, yy, [".rr.", "rccr", ".rr."], { r: "#d9a14a", c: "#fff1bc" });
  });
  const sw = Math.round(bob * 0.7);
  art(7 + sw, 2, [
    ".mM...mm.",
    "mMMm.mMM.",
    ".mmMMMm..",
    "...mMm..."
  ], { m: "#2f9c48", M: "#74d860" });
  line(11 + sw, 6, 10, 9, "#2f9c48");
  const sh = f % 24;
  if (sh < 12) { T(6, 7 + sh, "#ffffff"); T(6, 8 + sh, "#ffffff"); }
  const bu = f % 16;
  if (bu < 8) T(12, 15 - Math.floor(bu / 1.5), "#fff6c8");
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
return switchel_ginger_jug_8bit;
},
function(){
const crystal_geode_bookend_8bit = (() => {
  // 紫水晶のブックエンド　12fps・48コマ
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
  // 右に立つ本
  rect(15, 7, 3, 12, "#d8434a"); rect(15, 7, 1, 12, "#ff7d72"); rect(15, 9, 3, 1, "#ffd966"); rect(15, 16, 3, 1, "#ffd966");
  rect(18, 9, 3, 10, "#23998e"); rect(18, 9, 1, 10, "#59d6c4"); rect(18, 11, 3, 1, "#fff0c8");
  art(3, 3, [
    "....sSSs....",
    "..sSSSSSSr..",
    ".sSSddddSSr.",
    ".sSddddddSr.",
    "sSddddddddSr",
    "sSddddddddSr",
    "sSddddddddSr",
    "sSddddddddSr",
    "sSddddddddSr",
    "sSddddddddSr",
    "sSddddddddSr",
    "sSddddddddSr",
    "sSSddddddSSr",
    "sSSSSSSSSSrr",
    "rrrrrrrrrrrr"
  ], { s: "#c3bfd0", S: "#96909f", r: "#676176", d: "#3d1a62" });
  const gem = { l: "#e6b5ff", m: "#b158ee", d: "#7a2cbc" };
  art(5, 9, [".l.", "lmd", "lmd", "lmd", "lmd"], gem);
  art(8, 6, ["..l.", ".lmd", ".lmd", "llmd", "lmmd", "lmmd", "lmdd", "lmdd"], gem);
  art(11, 11, [".l.", "lmd", "lmd"], gem);
  art(7, 14, [".l..l..", "lmdlmdl", "mmdmmdm"], gem);
  rect(3, 18, 12, 1, "#7d778c"); rect(3, 19, 18, 2, "#57526c"); rect(3, 19, 18, 1, "#8d88a4");
  const spots = [[10, 7], [6, 10], [12, 12], [8, 15]];
  const i = Math.floor(f / 12), t = f % 12;
  const [x, y] = spots[i];
  if (t < 9) star(x, y, t > 2 && t < 6 ? 2 : 1, "#ffffff");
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
return crystal_geode_bookend_8bit;
},
function(){
const brass_mesh_sheet_8bit = (() => {
  // 真鍮の金網　12fps・48コマ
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
  const sh = (f % 24) * 2 - 6;
  for (let y = 4; y <= 19; y++) {
    const x0 = 3 + Math.floor((19 - y) / 8);
    for (let x = x0; x <= x0 + 15; x++) {
      const u = (x - x0) % 3, v = (y - 4) % 3;
      const shine = ((x + y - sh) % 24 + 24) % 24 < 5;
      let c;
      if (u && v) c = shine ? "#a86a14" : "#633a12";
      else if (!u && !v) c = (x - x0 + y) % 2 ? "#fff0a0" : "#c98a14";
      else c = !v ? "#f4bc2c" : "#dc9c1c";
      if (shine && !(u && v)) c = "#fff6bf";
      P(x, y, c);
    }
  }
  // くるりと丸まった端
  art(14, 2, [
    "..hhhh",
    ".hyyyyo",
    "hy.ooyo",
    "yyoddyo",
    ".yyyyoo",
    "..oooo"
  ], { h: "#fff0a0", y: "#f4bc2c", o: "#c07f10", d: "#633a12", ".": "" });
  art(3, 17, [
    ".hhh.",
    "hyooy",
    "yodoy",
    ".yyo."
  ], { h: "#fff0a0", y: "#f4bc2c", o: "#c07f10", d: "#633a12" });
  if (f % 16 < 6) star(19, 17, f % 16 > 1 && f % 16 < 5 ? 2 : 1, "#f0a800");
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
return brass_mesh_sheet_8bit;
},
function(){
const tonkori_ainu_harp_8bit = (() => {
  // トンコリ　12fps・48コマ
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
  art(6, 2, [
    "...lwwd....",
    "..lwwwwd...",
    "..lkwwkd...",
    "...lwwd....",
    "...lwwd....",
    "..lwwwwd...",
    ".lwwwwwwd..",
    "lwwwwwwwwd.",
    "lwwwwwwwwwd",
    "lwwwwwwwwwd",
    "lwwwwwwwwwd",
    "lwwwwwwwwwd",
    ".lwwwwwwwd.",
    ".lwwwwwwwd.",
    "..lwwwwwd..",
    "..lwwwwwd..",
    "...lwwwd...",
    "....lwd....",
    ".....d....."
  ], { l: "#d99a50", w: "#9c5a28", d: "#6a3818", k: "#3a1c14" });
  rect(9, 6, 5, 1, "#f5e2b8");
  rect(9, 17, 5, 1, "#3a1c14");
  const step = Math.floor(f / 2) % 2 ? 1 : 0;
  for (let i = 0; i < 5; i++) {
    const k = i - 2;
    const live = Math.floor(f / 8) % 2 === i % 2;
    const col = live ? "#fffbe8" : "#e0bc80";
    for (let y = 7; y <= 16; y++) {
      const spread = y < 8 ? 1 : y < 10 ? 1.5 : y < 14 ? 2 : y < 16 ? 1.5 : 1;
      const dx = live && y > 9 && y < 14 ? step * (i > 2 ? -1 : 1) : 0;
      P(11 + Math.round(k * spread) + dx, y, col);
    }
  }
  [[3, 14, 0], [20, 10, 16], [4, 7, 32]].forEach(([x, y, d]) => {
    const t = (f + d) % 48;
    if (t < 24) star(x, y - Math.floor(t / 6), t > 6 && t < 18 ? 1 : 0, "#e8a21c");
  });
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
return tonkori_ainu_harp_8bit;
},
function(){
const airport_wind_tee_sign_8bit = (() => {
  // 風向T字板　12fps・48コマ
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
  oval(11.5, 18, 9.2, 2.8, "#3f9a34");
  oval(11.5, 17.4, 8.2, 1.9, "#7fcf46");
  for (const x of [5, 9, 15, 18]) P(x, 18, "#b8ec6a");
  rect(10, 11, 3, 7, "#9aa2ba"); rect(10, 11, 1, 7, "#e6eaf4"); rect(12, 11, 1, 7, "#6b7290");
  rect(9, 17, 5, 2, "#6b7290");
  // 地面と平行な面で首を振るT字
  const a = -0.08 + Math.sin(f * Math.PI / 24) * 0.5;
  const pt = (u, v) => [11.5 + u * Math.cos(a) - v * Math.sin(a), 8.5 + (u * Math.sin(a) + v * Math.cos(a)) * 0.75];
  const plank = (u0, v0, u1, v1) => {
    const [x0, y0] = pt(u0, v0), [x1, y1] = pt(u1, v1);
    bar(x0, y0 + 1, x1, y1 + 1, 1.2, () => "#98a2c0");
    bar(x0, y0, x1, y1, 1.2, side => side < -0.6 ? "#dfe4f2" : "#ffffff");
  };
  plank(-6.5, 0, 5.5, 0);
  plank(5.5, -6, 5.5, 6);
  for (const [u, v] of [[-6.5, 0], [5.5, -6], [5.5, 6]]) { const [x, y] = pt(u, v); P(x, y, "#ff7a1a"); }
  P(11, 9, "#4a4f6a"); P(12, 9, "#4a4f6a");
  const w = f % 24;
  if (w < 16) { for (let i = 0; i < 4; i++) T(2 + Math.floor(w / 3) + i, 3, "#86a8d0"); }
  if ((w + 12) % 24 < 16) { for (let i = 0; i < 3; i++) T(3 + Math.floor((w + 12) % 24 / 3) + i, 13, "#86a8d0"); }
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
return airport_wind_tee_sign_8bit;
},
function(){
const springboard_leaf_pad_8bit = (() => {
  // 跳ねる葉の足場　12fps・48コマ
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
  function line(x0, y0, x1, y1, c, set = P) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function oval(cx, cy, rx, ry, c, set = P) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) set(x, y, c);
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
  const t = f % 24;
  const bend = [0, 1, 2, 3, 4, 5, 5, 4, 1, -2, -3, -2, -1, 0, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0][t];
  const jump = [2, 1, 0, 0, 0, 0, 0, 0, 1, 4, 6, 8, 9, 10, 10, 10, 9, 9, 8, 7, 6, 5, 4, 3][t];
  oval(5, 19.5, 3.4, 1.4, "#96603a");
  for (let k = 0; k < 3; k++) line(3 + k, 19, 5 + k, 13, ["#8fdc48", "#4cac34", "#25752c"][k]);
  const top = [1, 0, -1, -2, -2, -2, -2, -2, -1, -1, 0, 0, 1, 2, 2, 3];
  const bot = [3, 4, 4, 5, 5, 5, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3];
  const off = i => Math.round(bend * (i / 15) ** 2);
  for (let i = 0; i < 16; i++) {
    const x = 5 + i, o = off(i);
    for (let y = top[i]; y <= bot[i]; y++) P(x, 12 + y + o, y <= 0 ? "#63c93c" : "#2f9436");
    P(x, 12 + top[i] + o, "#c4f266");
    if (i > 0 && i < 14) P(x, 13 + o, "#d8f884");
    if (i % 4 === 2 && i < 13) { P(x + 1, 12 + o, "#b4ea5c"); P(x + 1, 14 + o, "#80d048"); }
  }
  // 弾かれて跳ぶてんとう虫
  const i = 9;
  const y = 12 + top[i] + off(i) - 3 - Math.max(0, jump - Math.max(0, -off(i)));
  art(12, Math.max(2, y), [".rr.", "rkrK", "rrkK"], { r: "#f0443c", k: "#4a1020", K: "#251728" });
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
return springboard_leaf_pad_8bit;
},
function(){
const bg_botanical_herbarium_room_8bit = (() => {
  // 植物標本室　12fps・48コマ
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
  rect(3, 3, 18, 18, "#4d6b52");
  // 高窓
  rect(4, 4, 6, 7, "#8a5a32");
  rect(5, 5, 4, 5, "#a8e0f8"); rect(5, 5, 4, 1, "#e4f8ff");
  rect(7, 5, 1, 5, "#8a5a32"); rect(5, 7, 4, 1, "#8a5a32");
  // 額装標本
  const frame = (x, y, a, b) => {
    rect(x, y, 4, 5, "#c8954e");
    rect(x + 1, y + 1, 2, 3, "#fbf3dc");
    P(x + 1, y + 1, a); P(x + 2, y + 2, b); P(x + 1, y + 3, b);
  };
  frame(11, 4, "#e84a78", "#3f9a46");
  frame(16, 4, "#3f9a46", "#6cc04a");
  frame(11, 10, "#f0a018", "#3f9a46");
  frame(16, 10, "#8a5ad8", "#3f9a46");
  rect(10, 9, 11, 1, "#8a5a32"); rect(10, 15, 11, 1, "#8a5a32");
  // 木の机とルーペ
  rect(3, 16, 18, 1, "#e0a866");
  rect(3, 17, 18, 2, "#a86c38");
  rect(4, 19, 2, 2, "#70401f"); rect(18, 19, 2, 2, "#70401f"); rect(6, 19, 12, 2, "#3a2a34");
  rect(5, 15, 5, 1, "#fbf3dc"); P(6, 15, "#3f9a46"); P(7, 15, "#3f9a46"); P(8, 15, "#e84a78");
  art(12, 12, [".gg.", "gbwg", "gbbg", ".gg.", "...h", "....h"], { g: "#ffd24a", b: "#9ed8f0", w: "#ffffff", h: "#70401f" });
  // ゆらぐ陽光
  const sway = Math.round(Math.sin(f * Math.PI / 24) * 2);
  for (let y = 10; y <= 15; y++) {
    const x = 6 + Math.floor((y - 10) / 2) + Math.round(sway * (y - 9) / 6);
    for (let i = 0; i < 3; i++) if ((x + i + y) % 2) P(x + i, y, "#ffe58a");
  }
  [[5, 13, 0], [9, 14, 16], [8, 12, 32]].forEach(([x, y, d]) => {
    const t = (f + d) % 48;
    if (t < 30) T(x + Math.floor(t / 14), y - Math.floor(t / 8), "#fff8c8");
  });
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
return bg_botanical_herbarium_room_8bit;
}
]);
