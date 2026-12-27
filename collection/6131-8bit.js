window.pixelBatch("6131-8bit",[
function(){
const soil_layers_jar_8bit = (() => {
  // 土の粒の沈降びん　12fps・48コマ
  const S = 22, N = S * S, L = 48;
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
  const K = C("#3a5a80"), G = C("#e4f7ff"), A = C("#9ed6ee"), A2 = C("#74bedd"), M = C("#7a4a32"), M2 = C("#96603c"), S1 = C("#f2cf84"), S2 = C("#d9a455"), P = C("#c9c4d4"), P2 = C("#7d768f"), R = C("#e8604a"), R2 = C("#a83a34"), W = C("#ffffff");
  return f => {
    rect(6, 2, 10, 2, R); rect(6, 4, 10, 1, R2);
    rect(5, 5, 12, 15, G); rect(4, 6, 1, 13, K); rect(17, 6, 1, 13, K); rect(5, 20, 12, 1, K);
    rect(5, 7, 12, 6, A); rect(13, 8, 4, 5, A2);
    for (let x = 5; x < 17; x++) put(x, 7 + ((x + Math.floor(f / 4)) % 4 < 2 ? 0 : 1), W);
    rect(5, 13, 12, 2, M); put(7, 13, M2); put(11, 14, M2); put(14, 13, M2);
    rect(5, 15, 12, 2, S1); put(6, 16, S2); put(9, 15, S2); put(12, 16, S2); put(15, 15, S2);
    rect(5, 17, 12, 3, P2);
    for (const [x, y] of [[5, 18], [8, 17], [11, 18], [14, 17], [7, 19], [13, 19], [16, 19]]) { put(x, y, P); put(x + (x < 16 ? 1 : 0), y, P); }
    for (let i = 0; i < 7; i++) {
      const y = 8 + ((i * 2.3 + f * 5 * (1 + i % 2) / 48) % 5);
      const x = 6 + ((i * 5) % 10) + Math.round(Math.sin(f * TAU / 24 + i));
      put(x, Math.floor(y), i % 3 === 0 ? S2 : i % 3 === 1 ? M : P2);
    }
    put(6, 6, W); put(6, 9, W); put(6, 10, W);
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
return soil_layers_jar_8bit;
},
function(){
const document_camera_8bit = (() => {
  // 書画カメラスタンド　12fps・36コマ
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
  const W = C("#fffefd"), W2 = C("#c9d0e4"), M = C("#7d87a8"), D = C("#3d425e"), B = C("#3f86e8"), L = C("#9fe0ff"), Y = C("#ffd95a"), Y2 = C("#fff2a8"), R = C("#ef5b5b"), G = C("#4cba72");
  return f => {
    for (let y = 10; y < 17; y++) {
      const w = y - 9;
      for (let x = Math.round(14 - w * 0.8); x <= Math.round(15 + w * 0.6); x++) if ((x + y + Math.floor(f / 3)) % 3 === 0) put(x, y, y % 2 ? Y : Y2);
    }
    rect(9, 15, 12, 1, M); rect(8, 16, 1, 5, M); rect(20, 16, 1, 5, M); rect(9, 16, 11, 4, W); rect(9, 20, 12, 1, M);
    put(12, 18, B); put(13, 17, B); put(14, 18, B); rect(16, 18, 3, 1, R); rect(16, 19, 2, 1, G);
    rect(1, 15, 7, 6, M); rect(2, 16, 5, 4, W); rect(2, 19, 5, 1, W2); put(3, 17, B); put(5, 17, f % 12 < 6 ? G : D);
    for (const [x, y] of [[4, 15], [4, 14], [3, 13], [3, 12], [2, 11], [2, 10], [2, 9], [2, 8], [3, 7], [3, 6], [4, 5], [5, 4], [6, 3], [7, 3], [8, 3], [9, 3], [10, 4]]) rect(x, y, 2, 1, M);
    rect(9, 2, 11, 8, M); rect(10, 3, 9, 6, W); rect(10, 7, 9, 2, W2); rect(12, 9, 5, 1, D);
    rect(13, 9, 3, 1, B); put(13 + Math.floor(f / 4) % 3, 9, W);
    put(17, 5, f < 18 ? R : D);
    if (f >= 20 && f < 30) { put(20, 2, Y); put(19, 2, Y); put(20, 3, Y); put(20, 1, L); }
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
return document_camera_8bit;
},
function(){
const tactile_map_board_8bit = (() => {
  // 触れる点字案内板　12fps・48コマ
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
  function paint(rows, ox, oy, pal) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") put(ox + i, oy + j, pal[k]);
    }
  }

  const scene = (() => {
  const pal = { a: C("#d9a455"), A: C("#9c6b34"), m: C("#c3ccdc"), M: C("#8e9ab4"), w: C("#ffffff"), g: C("#5fae74"), b: C("#5aa0d8"), d: C("#5d6783") };
  const rows = [
    "..aaaaaaaaaaaaaa..",
    "..ammmmmmmwwwwma..",
    ".ammMMMMmmwbbmwma.",
    ".ammMMMMmmwmmmwma.",
    ".amwwwwwwwwmMMwma.",
    "ammwmggmmmwmMMwwma",
    "ammwmggmMMwmmmmwma",
    "awwwmggmMMmmbbmmma",
    "ammmmmmmmmmmbbmmma",
    "aaaaaaaaaaaaaaaaaa",
    "AAAAAAAAAAAAAAAAAA",
    "...MM........MM...",
    "...MM........MM...",
    "..dddd......dddd.."
  ];
  const route = [[3, 11], [4, 11], [5, 11], [5, 10], [5, 9], [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8], [11, 8], [12, 8], [12, 7], [12, 6], [12, 5], [13, 5], [14, 5], [15, 5], [16, 5], [16, 6], [16, 7], [16, 8], [16, 9], [17, 9], [18, 10]];
  const Y = C("#ffd93c"), O = C("#ff7a2e");
  return f => {
    paint(rows, 2, 4, pal);
    const i = Math.floor(f * route.length / 48);
    for (let k = 3; k >= 1; k--) { const p = route[(i - k + route.length) % route.length]; put(p[0], p[1], O); }
    const [x, y] = route[i];
    put(x, y, pal.w);
    put(x - 1, y, Y); put(x + 1, y, Y); put(x, y - 1, Y); put(x, y + 1, Y);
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
return tactile_map_board_8bit;
},
function(){
const lantern_river_night_8bit = (() => {
  // 灯籠流しの川夜景　12fps・48コマ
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
  const S1 = C("#1b1c48"), S2 = C("#463a7c"), H = C("#121636"), R1 = C("#1a2a66"), R2 = C("#243c86"), R3 = C("#4a74c4"), O1 = C("#ffe9a0"), O2 = C("#ffa83a"), O3 = C("#d9602a"), WD = C("#5a2420"), M = C("#fff3c4");
  const inside = (x, y) => x >= 2 && x <= 19 && y >= 2 && y <= 19 && !((x < 4 || x > 17) && (y < 4 || y > 17) && (Math.min(x - 2, 19 - x) + Math.min(y - 2, 19 - y) < 2));
  const clip = c => (x, y) => (inside(x, y) ? c : 0);
  return f => {
    rect(2, 2, 18, 5, clip(S1)); rect(2, 7, 18, 3, clip(S2));
    for (let x = 2; x < 20; x++) rect(x, 8 + Math.round(Math.sin(x * 0.55)), 1, 3, clip(H));
    rect(2, 10, 18, 10, clip(R1)); rect(2, 13, 18, 4, clip(R2));
    rect(15, 3, 2, 3, M); rect(17, 4, 1, 1, M); put(5, 4, M); put(10, 3, R3); put(7, 6, R3);
    for (let i = 0; i < 6; i++) rect(2 + ((i * 7 + Math.floor(f * 18 / 48)) % 18), 11 + (i * 3) % 9, 2, 1, clip(R3));
    for (let k = -1; k < 2; k++) {
      const x = 2 + ((3 + Math.floor(f * 9 / 48)) % 9) + k * 9;
      rect(x, 10, 2, 2, clip(O2)); put(x, 10, clip(O1)); rect(x, 12, 2, 1, clip(WD)); put(x + (f % 8 < 4 ? 0 : 1), 13, clip(O3));
    }
    for (let k = -1; k < 2; k++) {
      const x = 2 + ((6 + Math.floor(f * 18 / 48)) % 18) + k * 18;
      const y = 13 + (f % 24 < 12 ? 0 : 1);
      rect(x, y, 4, 4, clip(O2)); rect(x + 1, y + 1, 2, 2, clip(O1)); rect(x, y - 1, 4, 1, clip(WD)); rect(x, y + 4, 4, 1, clip(WD));
      rect(x + (f % 6 < 3 ? 0 : 1), y + 5, 3, 1, clip(O3));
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
return lantern_river_night_8bit;
},
function(){
const geyser_vent_tile_8bit = (() => {
  // 湯気の噴出岩床　12fps・48コマ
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
  function paint(rows, ox, oy, pal) {
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
      const k = rows[j][i];
      if (k !== ".") put(ox + i, oy + j, pal[k]);
    }
  }

  const scene = (() => {
  const pal = { a: C("#c6c3d2"), b: C("#9b96ab"), c: C("#716b86"), d: C("#4d4762"), k: C("#251728") };
  const rows = [
    "....aaab..baa.....",
    "..aaabbbkkbbbaaa..",
    ".abbbbbkkbbbbbbba.",
    "abbcbbbbkbbbbcbbbc",
    "cbbbbcbbkbbcbbbccc",
    ".ccbbbbbbbbbbcccc.",
    "..dddddddddddddd.."
  ];
  const W = C("#ffffff"), V = C("#dbe6fb"), V2 = C("#a9bfe6"), B = C("#57aee8");
  return f0 => {
    const f = (f0 + 20) % 48;
    const grow = ease(seg(f, 6, 18)) * (1 - ease(seg(f, 32, 45)));
    paint(rows, 2, 13, pal);
    const H = Math.round(2 + grow * 9);
    for (let y = 0; y < H; y++) {
      const w = y > H - 4 && grow > 0.5 ? 6 : y % 3 === 0 ? 3 : 2;
      const x = 11 - Math.floor(w / 2) + ((y + Math.floor(f / 2)) % 4 === 0 ? 1 : 0);
      rect(x, 13 - y, w, 1, V); put(x, 13 - y, W); put(x + w - 1, 13 - y, V2);
    }
    if (grow > 0.5) rect(9, 13 - H, 4, 1, W);
    if (f >= 14 && f < 36) {
      const t = (f - 14) % 11;
      const dx = 3 + Math.floor(t * 0.6), y = 5 + Math.floor((t - 3) * (t - 3) / 5);
      put(11 - dx, y, B); put(11 + dx, y + 1, B);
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
return geyser_vent_tile_8bit;
},
function(){
const rain_poncho_duck_8bit = (() => {
  // 黄色い雨ガッパポンチョ　12fps・36コマ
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
  const pal = { y: C("#ffe034"), Y: C("#fff7a8"), o: C("#e0a01c"), k: C("#251728"), r: C("#ff8a2c"), d: C("#5a3a22"), w: C("#ffffff") };
  const rows = [
    "......yyyyyy......",
    "....yYYYYyyyyy....",
    "...yYYyyyyyyyyo...",
    "...yYkwyyyykwyo...",
    "...yyyrrrrrryyo...",
    "...yyoddddddoyo...",
    "....yodddddddo....",
    "....yyoddddoyo....",
    "...YyyyyoyyyyyO...",
    "..YYyyywoyyyyyoo..",
    "..Yyyyyyoyyyyyyo..",
    ".YYyoyywoyyyoyyoo.",
    ".Yyyoyyyoyyyoyyyo.",
    "YYyyoyywoyyyoyyyoo",
    "Yyyyoyyyoyyyoyyyoo",
    ".oo.yyyy.oooo..oo."
  ];
  pal.O = pal.o;
  const B = C("#3aa8ff"), B2 = C("#1d66c4");
  return f => {
    paint(rows, 2, 4, pal);
    const paths = [[[8, 6], [5, 13]], [[14, 6], [16, 13]], [[6, 12], [3, 18]], [[15, 12], [17, 18]]];
    paths.forEach(([a, b], i) => {
      const t = (f + i * 9) % 36;
      if (t < 6) { put(a[0], a[1] - (6 - t) * 0.6, B); }
      else if (t < 28) { const q = (t - 6) / 22, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q; put(x, y - 1, B); put(x, y, B2); }
      else if (t < 33) { const r = t < 30 ? 1 : 2; if (b[0] - r >= 1) put(b[0] - r, b[1] - 1, B); if (b[0] + r <= 20) put(b[0] + r, b[1] - 1, B); }
    });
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
return rain_poncho_duck_8bit;
},
function(){
const black_sesame_latte_8bit = (() => {
  // 黒ごまラテのマグ　12fps・48コマ
  const S = 22, N = S * S, L = 48;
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
  const c = C("#da6f54"), l = C("#ffab84"), d = C("#a3473f"), G = C("#8f8996"), G2 = C("#6b6577"), F = C("#fffaf2"), F2 = C("#cfc8d6"), D = C("#2c2634"), S = C("#9b93a8");
  return f => {
    rect(16, 12, 3, 1, c); rect(19, 13, 1, 4, c); rect(16, 17, 3, 1, c); put(18, 13, l);
    rect(3, 11, 13, 8, c); rect(3, 11, 2, 7, l); rect(13, 11, 3, 8, d); rect(4, 19, 11, 1, d); rect(5, 20, 9, 1, d);
    rect(4, 9, 11, 1, l); rect(3, 10, 13, 2, l);
    rect(4, 10, 11, 2, G); rect(5, 12, 9, 1, G2);
    const step = Math.floor(f / 4) % 6;
    const swirl = [[7, 10], [9, 10], [11, 11], [10, 11], [8, 11], [6, 11]];
    for (let i = 0; i < 4; i++) { const p = swirl[(step + i) % 6]; put(p[0], p[1], F); put(p[0] + 1, p[1], i < 2 ? F : F2); }
    for (let i = 0; i < 3; i++) { const p = swirl[(step + i * 2 + 3) % 6]; put(p[0] - 1, p[1] + (i === 1 ? -1 : 0), D); }
    rect(7, 14, 4, 2, F2); put(6, 13, F2); put(11, 13, F2);
    for (let i = 0; i < 2; i++) for (let y = 2; y <= 7; y++) {
      if ((y + Math.floor(f / 3) + i * 3) % 6 >= 4) continue;
      put(7 + i * 5 + Math.round(Math.sin(y * 0.9 + f * TAU / 24 + i * 2)), y, S);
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
return black_sesame_latte_8bit;
},
function(){
const magnetic_drawing_pen_8bit = (() => {
  // 砂鉄のお絵かき顔盤　12fps・60コマ
  const S = 22, N = S * S, L = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }

  const scene = (() => {
  const R = C("#e8454c"), R2 = C("#a82640"), RL = C("#ffa08a"), P = C("#fffaea"), SK = C("#ffd2a8"), SK2 = C("#e6a67e"), D = C("#2a2636"), B = C("#2b72d0"), BL = C("#66c4ff"), M = C("#cfd6e6"), PK = C("#ff8f9c");
  const strokes = [[2, 11, [[7, 8], [8, 7], [9, 8]]], [13, 22, [[12, 8], [13, 7], [14, 8]]], [24, 35, [[10, 13], [9, 14], [8, 14], [7, 14], [6, 13], [6, 12]]], [36, 47, [[11, 13], [12, 14], [13, 14], [14, 14], [15, 13], [15, 12]]]];
  return f => {
    ell(10.5, 10.5, 8.4, 8.4, R);
    ell(10.5, 10.5, 6.4, 6.4, P);
    ell(10.5, 11, 4.8, 5.4, SK);
    for (const [x, y] of [[4, 5], [5, 4], [6, 3], [7, 3], [3, 6]]) put(x, y, RL);
    for (const [x, y] of [[16, 16], [15, 17], [14, 18], [17, 15]]) put(x, y, R2);
    put(8, 10, D); put(13, 10, D); put(10, 11, SK2); put(11, 11, SK2); put(10, 15, R2); put(11, 15, R2); put(7, 12, PK); put(14, 12, PK);
    const fade = seg(f, 52, 59);
    let pen = [16, 16], placed = 0;
    strokes.forEach(([a, b, pts], s) => {
      const p = seg(f, a, b), n = Math.floor(p * pts.length);
      placed += p;
      if (f >= a && f < b) pen = pts[Math.min(n, pts.length - 1)];
      else if (f >= b && s < 3 && f < strokes[s + 1][0]) pen = strokes[s + 1][2][0];
      for (let i = 0; i < n; i++) if (hash(i, s) >= fade) put(pts[i][0], pts[i][1] + Math.round(fade * (16 - pts[i][1])), D);
    });
    const left = 7 - Math.floor(placed * 1.5) + Math.floor(fade * 6);
    for (let i = 0; i < left; i++) put(7 + ((i * 3) % 8), 16 + (i % 2 && i < 4 ? 0 : 1) - (i > 5 ? 1 : 0), D);
    const [px, py] = pen;
    put(px, py, M); put(px + 1, py + 1, M);
    for (let i = 2; i < 6; i++) if (px + i <= 20 && py + i <= 20) { put(px + i, py + i, B); put(px + i, py + i - 1, BL); }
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
return magnetic_drawing_pen_8bit;
},
function(){
const rhythmic_ribbon_twirl_8bit = (() => {
  // 新体操のリボン演技　12fps・24コマ
  const S = 22, N = S * S, L = 24;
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
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }

  const scene = (() => {
  const P1 = C("#ff8cc0"), P2 = C("#f0569c"), P3 = C("#b8307a"), S = C("#9aa5c4"), S2 = C("#65708c"), G = C("#c8357c"), Y = C("#ffd93c");
  return f => {
    let px = 7, py = 14;
    for (let i = 1; i <= 44; i++) {
      const s = i / 44, th = TAU * (1.75 * s - f / 24), R = Math.min(1, s * 4) * (1 + 3 * s);
      const x = 7 + s * 9 + Math.cos(th) * R * 0.75, y = 14 - s * 7 + Math.sin(th) * R;
      const c = Math.cos(th) > 0.4 ? P1 : Math.cos(th) > -0.4 ? P2 : P3;
      line(px, py, x, y, 1, c);
      if (Math.abs(Math.cos(th)) > 0.6 && s > 0.3) line(px, py + 1, x, y + 1, 1, c);
      px = x; py = y;
    }
    line(3, 19, 7, 14, 1, S); line(4, 19, 7, 15, 1, S2);
    rect(2, 19, 2, 2, G); put(7, 14, Y);
    const t = f % 12, p = f < 12 ? [17, 17] : [4, 4];
    if (t < 6) { put(p[0], p[1], Y); if (t > 1 && t < 5) { put(p[0] - 1, p[1], P1); put(p[0] + 1, p[1], P1); put(p[0], p[1] - 1, P1); put(p[0], p[1] + 1, P1); } }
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
return rhythmic_ribbon_twirl_8bit;
},
function(){
const origami_star_jar_8bit = (() => {
  // 願い星の小瓶飾り　12fps・36コマ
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
  const pal = { k: C("#4a7aa8"), g: C("#d8f0ff"), w: C("#ffffff"), c: C("#d49a5e"), C: C("#a46a3c"), r: C("#ff6f8f"), p: C("#ff86ac"), y: C("#ffdc3a"), b: C("#4aa8f8"), n: C("#4cc470"), v: C("#a87cf0") };
  const rows = [
    ".....cccccc.....",
    ".....cccCCc.....",
    ".....rrrrrr.....",
    "....kggggggk....",
    "..kkgggggggggk..",
    ".kgggggbggygggk.",
    ".kggggbbbyyyggk.",
    ".kgwgpgbggygggk.",
    ".kgwpppggnggvgk.",
    ".kggypgygnnvvvk.",
    ".kgyyybbynngvgk.",
    ".kgnypbbbpppbpk.",
    ".knnnvvbppppbbk.",
    ".kgnyvvvypyybgk.",
    "..kkkkkkkkkkkk.."
  ];
  const Y = C("#ffd93c"), W = pal.w;
  return f => {
    paint(rows, 3, 5, pal);
    const tw = [[9, 11], [14, 11], [7, 13], [11, 15], [15, 14], [9, 17]];
    for (let i = 0; i < 6; i++) if ((f + i * 6) % 36 < 6) put(tw[i][0], tw[i][1], W);
    const out = [[3, 6], [19, 5], [2, 13], [20, 14]];
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 9) % 36, [x, y] = out[i];
      if (t < 12) { put(x, y, Y); if (t > 3 && t < 9) { put(x - 1, y, Y); put(x, y - 1, Y); put(x, y + 1, Y); if (x < 20) put(x + 1, y, Y); } }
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
return origami_star_jar_8bit;
}
]);
