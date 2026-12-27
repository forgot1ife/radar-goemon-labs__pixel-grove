window.pixelBatch("6141-8bit",[
function(){
const brass_flugelhorn_8bit = (() => {
  // 丸音色のフリューゲルホルン　12fps・36コマ
  const S = 22, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const Y = C("#ffd04a"), H = C("#fff2a8"), O = C("#d98c1e"), D = C("#8a4f14"), S = C("#e8ecfa"), S2 = C("#9aa4c4"), W = C("#ffffff");
  return f => {
    const step = Math.floor(f / 6) % 3;
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 3, d = step === i && f % 6 < 4 ? 1 : 0;
      rect(x, 5 + d, 2, 1, S); rect(x, 6 + d, 1, 3 - d, S2);
      rect(x, 8, 2, 9, Y); put(x + 1, 8, O); rect(x + 1, 13, 1, 4, O);
    }
    rect(3, 10, 12, 1, Y); rect(3, 11, 12, 1, O);
    rect(1, 9, 2, 3, S); put(3, 10, S2);
    rect(3, 13, 1, 3, Y); rect(4, 16, 11, 2, Y); rect(5, 18, 9, 1, O); rect(15, 13, 1, 3, Y); rect(4, 13, 2, 1, Y);
    rect(15, 9, 2, 4, Y); rect(17, 7, 1, 8, Y); rect(18, 5, 2, 12, Y);
    rect(18, 6, 1, 10, D); rect(19, 5, 1, 12, H); rect(15, 9, 3, 1, H); put(17, 7, H); rect(15, 12, 3, 1, O); put(17, 14, O);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 12) % 36;
      if (t < 18) { const y = 4 - Math.floor(t / 7), x = 13 + i * 2 - (i % 2) * Math.floor(t / 9); put(x, y, Y); if (t < 9) put(x, y + 1, O); }
    }
    if (f % 18 < 5) put(16, 10, W);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_flugelhorn_8bit;
},
function(){
const copper_ingot_bar_8bit = (() => {
  // 赤銅のインゴット　12fps・36コマ
  const S = 22, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const pal = { h: C("#ffd9ac"), t: C("#ffab70"), T: C("#f08a52"), f: C("#d9663c"), F: C("#b94e32"), s: C("#933528"), S: C("#6f2424") };
  const rows = [
    ".......hhhhhhhhhhh",
    "......htttttttTTs.",
    ".....htttttttTTss.",
    "....hhhhhhhhhhsss.",
    "....tfffffffffsss.",
    "...tfffffffffffsss",
    "...tffFFFFFFFffssS",
    "..tfffffffffffffsS",
    "..tffffffffffffffS",
    ".tFFFFFFFFFFFFFFS.",
    ".SSSSSSSSSSSSSSS.."
  ];
  const W = C("#fffaf0"), Y = C("#ffdc9a"), SH = C("#c79a86");
  return f => {
    const pos = -6 + f * 1;
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k === ".") continue;
      const d = i + j * 0.7 - pos;
      put(2 + i, 6 + j, d >= 0 && d < 2 ? (k === "h" || k === "t" || k === "T" ? W : pal.t) : pal[k]);
    }
    rect(4, 18, 14, 1, SH);
    const spots = [[9, 6], [19, 6], [3, 15]];
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 12) % 36, [x, y] = spots[i];
      if (t < 6) { put(x, y, W); if (t > 1) { put(x - 1, y, Y); put(x + 1, y, Y); put(x, y - 1, Y); put(x, y + 1, Y); } }
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return copper_ingot_bar_8bit;
},
function(){
const ceramic_sponge_holder_8bit = (() => {
  // 猫形のスポンジ置き　12fps・36コマ
  const S = 22, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function paint(rows, ox, oy, pal) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") put(ox + i, oy + j, pal[k]);
    }
  }

  const scene = (() => {
  const pal = { e: C("#7a6c9c"), w: C("#fffefd"), s: C("#c6bedc"), p: C("#ff8fa4"), k: C("#3a2c44"), y: C("#ffd93c"), Y: C("#e3a51f"), g: C("#4fbf74"), o: C("#ffb35c") };
  const rows = [
    ".e....e...........",
    "ewe..ewe..........",
    "ewpeepweeeeeeeee..",
    "ewwwwowegggggggge.",
    "ewkwwkwweyyYyyyyee",
    "ewwpwwwweyyyyYyyewe",
    "ewkkkkweyyyyyyyewe",
    "eeeeeeeeeeeeeeeeew",
    ".eswwwwwwwwwwwwsee",
    "..esswwwwwwwwsse..",
    "...eeeeeeeeeeee...",
    "...ee.......ee...."
  ];
  const B = C("#4a9ad8"), L = C("#bfe9ff"), W = C("#ffffff");
  return f => {
    paint(rows, 2, 8, pal);
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 12) % 36, x = [11, 14, 17][i] + (t % 12 < 6 ? 0 : 1), y = 8 - Math.floor(t / 6);
      if (t < 28) {
        if (t < 10) { put(x, y, L); put(x + 1, y, B); }
        else { put(x, y - 1, B); put(x + 1, y, B); put(x, y + 1, B); put(x - 1, y, B); put(x, y, W); }
      } else { put(x - 1, y - 1, L); put(x + 1, y - 1, L); put(x - 1, y + 1, L); put(x + 1, y + 1, L); }
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_sponge_holder_8bit;
},
function(){
const frost_crystal_bloom_8bit = (() => {
  // 広がる氷結の結晶紋　12fps・48コマ
  const S = 22, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const W = C("#ffffff"), I1 = C("#a8e6ff"), I2 = C("#4fabec"), I3 = C("#2a6cc0");
  return f0 => {
    const f = (f0 + 26) % 48;
    const g = f < 24 ? 0.32 + 0.68 * ease(seg(f, 0, 22)) : 1 - 0.68 * ease(seg(f, 36, 48));
    const L2 = Math.round(8 * g);
    const dirs = [[0, -1], [0, 1], [-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]];
    for (const [dx, dy] of dirs) {
      const sc = dy === 1 || dy === -1 ? 1 : 0.9;
      for (let r = 1; r <= L2 * sc; r++) {
        const x = 11 + dx * r, y = 11 + Math.round(dy * r);
        put(x, y, r >= L2 * sc - 0.5 ? I3 : r % 3 === 0 ? W : I2);
        if (r === 5 && g > 0.6) {
          if (dx === 0) { put(x - 1, y + dy, I1); put(x + 1, y + dy, I1); put(x - 2, y + 2 * dy, I2); put(x + 2, y + 2 * dy, I2); }
          else { put(x, y + (dy > 0 ? 2 : -2), I1); put(x + dx * 2, y + (dy > 0 ? 0 : 1), I1); }
        }
      }
    }
    rect(10, 10, 3, 3, I1); put(11, 11, W); put(11, 9, I2); put(11, 13, I2); put(9, 11, I2); put(13, 11, I2);
    if (f >= 18 && f < 40) {
      const k = Math.floor(f / 4) % 4, p = [[4, 3], [18, 3], [18, 19], [4, 19]][k];
      put(p[0], p[1], W); put(p[0] - 1, p[1], I1); put(p[0] + 1, p[1], I1); put(p[0], p[1] - 1, I1); put(p[0], p[1] + 1, I1);
    }
    for (let i = 0; i < 4; i++) { const t = (f + i * 6) % 24; if (t < 12) put(11 + (i % 2 ? 1 : -1) * (5 + (t >> 2)), 11 + (i < 2 ? -1 : 1) * (6 + (t >> 2)), I1); }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_crystal_bloom_8bit;
},
function(){
const mini_electric_tuk_8bit = (() => {
  // 街乗り電動三輪モビリティ　12fps・24コマ
  const S = 22, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function paint(rows, ox, oy, pal) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") put(ox + i, oy + j, pal[k]);
    }
  }

  const scene = (() => {
  const pal = { m: C("#7fe6c8"), M: C("#35a98a"), h: C("#d4fff2"), c: C("#fff4d6"), g: C("#bfe9ff"), s: C("#8a5a46"), y: C("#ffe45a"), r: C("#f2565f") };
  const rows = [
    "..hhhhhhhhhhhh....",
    ".hmmmmmmmmmmmmm...",
    "cccccccccccccccc..",
    ".M...M....M..Mg...",
    ".M...M....M..Mgg..",
    ".M.s.M.s..M..Mggg.",
    ".M.s.M.s..M..Mgggg",
    "mmmmmmmmmmmmmmmmmm",
    "rccccccccccMmmmmmy",
    "mmmmmmmmmmmMmmmmmy",
    "MMMMMMMMMMMMMMMMMM"
  ];
  const T = C("#2c2640"), H = C("#dfe4f0"), Y = C("#ffd93c");
  return f => {
    const b = f % 8 < 4 ? 0 : 1;
    paint(rows, 1, 3 + b, pal);
    for (const x of [3, 13]) {
      rect(x + 1, 14, 3, 1, T); rect(x, 15, 5, 3, T); rect(x + 1, 18, 3, 1, T);
      const k = Math.floor(f / 2) % 4, d = [[0, -1], [1, 0], [0, 1], [-1, 0]][k];
      put(x + 2, 16, H); put(x + 2 + d[0], 16 + d[1], H);
    }
    if (f % 12 < 8) { put(20, 11 + b, Y); put(20, 13 + b, Y); put(19, 10 + b, Y); }
    for (let i = 0; i < 3; i++) rect(2 + ((i * 7 + 21 - (f % 7)) % 18), 20, 2, 1, pal.M);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mini_electric_tuk_8bit;
},
function(){
const craft_anvil_progress_8bit = (() => {
  // 鍛冶製作の進捗ゲージ　12fps・48コマ
  const S = 22, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const I0 = C("#d5dbea"), I1 = C("#98a2bc"), I2 = C("#646c88"), D = C("#3a2c3e"), WD = C("#b9783f"), O0 = C("#fff2a0"), O1 = C("#ffb02e"), O2 = C("#f2641d"), W = C("#ffffff");
  const hits = [6, 14, 22, 30];
  return f => {
    let level = 0, since = 99, down = false;
    for (const h of hits) { if (f >= h) { level++; since = f - h; } if (f >= h && f < h + 3) down = true; }
    rect(1, 13, 9, 2, I1); rect(3, 13, 7, 1, I0); put(1, 14, I2); rect(4, 15, 4, 3, I2); rect(2, 18, 8, 2, I1); rect(2, 19, 8, 1, I2);
    rect(4, 12, 4, 1, since < 3 ? O0 : since < 6 ? O1 : O2);
    if (down) { rect(4, 8, 4, 4, I2); rect(4, 8, 1, 4, I0); rect(8, 9, 6, 2, WD); }
    else { rect(2, 4, 3, 5, I2); rect(2, 4, 1, 5, I0); for (let i = 0; i < 6; i++) rect(5 + i, 6 + i, 2, 1, WD); }
    if (since < 6) for (const [dx, dy] of [[-1, -1], [1, -1], [0, -1.6], [1.6, -0.4]]) {
      const r = 2 + since * 0.8;
      const x = 6 + dx * r, y = 12 + dy * r;
      if (x >= 1) put(x, y, since < 3 ? O0 : O2);
    }
    rect(10, 14, 11, 5, I1); rect(10, 14, 11, 1, I0); rect(11, 15, 9, 3, D);
    for (let i = 0; i < level; i++) { const x = 11 + i * 2 + (i > 1 ? 1 : 0); rect(x, 15, 2, 3, O1); rect(x, 15, 2, 1, O0); rect(x, 17, 2, 1, O2); }
    if (f >= 33 && f < 45) { const x = 11 + ((f - 33) % 9); rect(x, 15, 1, 3, W); }
    if (f >= 34 && f < 46) { put(18, 10, W); const r = 1 + (f % 4 < 2 ? 1 : 0); for (let i = 1; i <= r; i++) { put(18 - i, 10, O1); put(18 + i, 10, O1); put(18, 10 - i, O1); put(18, 10 + i, O1); } }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return craft_anvil_progress_8bit;
},
function(){
const treehouse_library_8bit = (() => {
  // 大樹の枝の図書小屋　12fps・36コマ
  const S = 22, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const L0 = C("#a8e86a"), L1 = C("#4cb058"), L2 = C("#2a7a48"), T = C("#97603a"), T2 = C("#6c3f2c"), WL = C("#e2a86a"), RF = C("#d8584a"), RF2 = C("#9c3440"), Y = C("#ffd24a"), Y0 = C("#fff6b8"), RP = C("#e7cf9a");
  function clump(x, y, w) {
    rect(x + 1, y, w - 2, 1, L1); rect(x, y + 1, w, 3, L1); rect(x + 1, y + 4, w - 2, 1, L2); rect(x + w - 2, y + 2, 2, 2, L2); rect(x + 1, y + 1, 2, 1, L0);
  }
  return f => {
    const s = f % 36 < 18 ? 0 : 1;
    clump(1 + s, 5, 7); clump(14 - s, 4, 7); clump(7, 1 + s, 8);
    rect(9, 15, 4, 5, T); rect(12, 15, 1, 5, T2); rect(7, 20, 8, 1, T2); rect(3, 14, 6, 1, T); rect(13, 14, 6, 1, T);
    rect(5, 9, 11, 5, WL); rect(14, 9, 2, 5, T);
    rect(9, 4, 3, 1, RF); rect(7, 5, 7, 1, RF); rect(6, 6, 9, 1, RF); rect(5, 7, 11, 1, RF); rect(4, 8, 13, 1, RF2);
    rect(7, 10, 3, 3, f % 36 < 18 ? Y : Y0); put(8, 11, f % 36 < 18 ? Y0 : Y);
    rect(12, 10, 2, 4, T2);
    rect(3, 14, 15, 1, T2);
    const q = f % 36 < 9 ? 0 : f % 36 < 18 ? 1 : f % 36 < 27 ? 0 : -1;
    for (let y = 15; y <= 20; y++) {
      const x = 16 + (y > 17 ? q : 0);
      put(x, y, RP); put(x + 3, y, RP);
      if (y % 2 === 0) rect(x + 1, y, 2, 1, WL);
    }
    const t = f % 18;
    put(2 + (f < 18 ? 0 : 17), 11 + Math.floor(t / 3), L1);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return treehouse_library_8bit;
},
function(){
const frost_gauntlets_8bit = (() => {
  // 氷結晶の鋼こて　12fps・36コマ
  const S = 22, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function paint(rows, ox, oy, pal) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") put(ox + i, oy + j, pal[k]);
    }
  }

  const scene = (() => {
  const pal = { S: C("#f4f8ff"), s: C("#b9c5e0"), d: C("#7682a6"), k: C("#47507a"), g: C("#ffcf58"), i: C("#d8fbff"), I: C("#5fd0ff"), B: C("#2a86d0") };
  const rows = [
    ".....Ss.Ss........",
    "...Ss.SsdSsd......",
    "...Ssdkkdkkd.Ss...",
    "...SsdSsdSsdkSsd..",
    "...SsdSsdSsdkSsd..",
    "...iIdSiIdiIdSsd..",
    "Ss.iIsiIIsiIBiIB..",
    "SsdIBsIIBsIIBiIB..",
    ".SsdsssiIsssssd...",
    ".SssssiIIBssssd...",
    "..SssssIBsssssd...",
    "...sssssssssdd....",
    "...gggggggggggg...",
    "..SsssssssssssdD..",
    "..Sskssskssksssd..",
    "..ggggggggggggggg."
  ];
  pal.D = pal.d;
  const W = C("#ffffff");
  return f => {
    paint(rows, 3, 4, pal);
    const tips = [[6, 5], [9, 4], [14, 4], [17, 6], [4, 10]];
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 18, [x0, y0] = tips[i], x = x0 - Math.floor(t / 7), y = y0 - 1 - Math.floor(t / 4);
      if (y >= 1 && x >= 1 && t < 14) { put(x, y, t < 6 ? pal.I : pal.B); if (t < 4) put(x, y - 1 < 1 ? y : y - 1, pal.i); }
    }
    if (f % 18 < 5) put(10, 12, W);
    if (f % 18 >= 9 && f % 18 < 14) put(14, 10, W);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return frost_gauntlets_8bit;
},
function(){
const crystal_geode_slice_8bit = (() => {
  // 瑪瑙の輪切り晶洞石　12fps・36コマ
  const S = 22, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function paint(rows, ox, oy, pal) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") put(ox + i, oy + j, pal[k]);
    }
  }

  const scene = (() => {
  const pal = { r: C("#8d5a3e"), R: C("#643c30"), o: C("#c28a5e"), W: C("#f6fbff"), b: C("#4f83d8"), B: C("#a9d4ff"), d: C("#2a3166"), c: C("#cfeaff"), p: C("#9a90e0") };
  const rows = [
    "......rrorrr......",
    "....orWWWWWWrrr...",
    "..rrWWbbbbbbWWrr..",
    ".oWWbbBBBBBBbbWro.",
    ".rWbBBWWWWWWBBbWr.",
    "rWbBWWddcdddWWBbWr",
    "rWbBWdcddpdcdWBbWr",
    "oWbBWddpdcddpWBbWR",
    "rWbBWdcddddcdWBbWR",
    "rWbBBWddpcddWWBbWR",
    ".rWbBBWWWWWWBBbWR.",
    ".RWWbbBBBBBBbbWRR.",
    "..RRWWbbbbbbWWRR..",
    "...RRRWWWWWWRRR...",
    "......RRRRRR......"
  ];
  const W = C("#ffffff");
  return f => {
    paint(rows, 2, 3, pal);
    const tw = [[9, 9], [12, 10], [10, 12], [13, 11], [8, 11]];
    for (let i = 0; i < 5; i++) {
      const t = (f + i * 7) % 18, [x, y] = tw[i];
      if (t < 6) { put(x, y, W); if (t > 1 && t < 5) { put(x - 1, y, pal.c); put(x + 1, y, pal.c); put(x, y - 1, pal.c); put(x, y + 1, pal.c); } }
    }
    if (f % 36 < 8) { put(19, 4, W); put(18, 4, pal.B); put(20, 4, pal.B); put(19, 3, pal.B); put(19, 5, pal.B); }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_geode_slice_8bit;
},
function(){
const glassblower_pipe_8bit = (() => {
  // ガラス職人の吹き竿　12fps・36コマ
  const S = 22, N = S * S, L = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }

  const scene = (() => {
  const M = C("#b4bdd6"), M2 = C("#737d9e"), WD = C("#c4854a"), WD2 = C("#84502c"), H0 = C("#fffbe0"), H1 = C("#ffe169"), H2 = C("#ffac2a"), H3 = C("#f4641c"), H4 = C("#bc2c24");
  return f => {
    const p = (1 - Math.cos(f * TAU / 36)) / 2, r = 4 + p * 1.2, cx = 14, cy = 7;
    for (let i = 0; i < 11; i++) { put(2 + i, 19 - i, M); put(3 + i, 19 - i, M2); }
    for (let i = 2; i < 7; i++) {
      const c = (i + Math.floor(f / 2)) % 3 === 0 ? WD2 : WD;
      put(2 + i, 19 - i, c); put(3 + i, 19 - i, c); put(2 + i, 18 - i, c);
    }
    rect(1, 19, 2, 2, M); put(3, 20, M2);
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const d = Math.hypot(x, y) / r;
      if (d > 1.05) continue;
      const v = Math.hypot(x + 1, y + 1) / r + Math.sin(Math.atan2(y, x) * 2 - f * TAU / 18) * 0.12;
      put(cx + x, cy + y, v < 0.3 ? H0 : v < 0.55 ? H1 : v < 0.85 ? H2 : v < 1.1 ? H3 : H4);
    }
    rect(10, 10, 2, 2, M); put(12, 11, M2); put(10, 9, M);
    put(12, 5, H0);
    for (let i = 0; i < 3; i++) { const t = (f + i * 6) % 18; if (t < 10) put([7, 20, 19][i], [8, 9, 16][i] - Math.floor(t / 2), t < 5 ? H1 : H3); }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glassblower_pipe_8bit;
}
]);
