window.pixelBatch("6221-8bit",[
function(){
const wooden_labyrinth_8bit = (() => {
// Pixel Grove s1 6201-6225　#6221 傾け玉転がし迷路　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}

const paint = (() => f => {
  const t = f % 48, k = t < 8 ? 0 : t < 16 ? 1 : t < 32 ? 0 : t < 40 ? -1 : 0;
  for (let x = 2; x < 20; x++) {
    const d = x < 8 ? k : x > 13 ? -k : 0;
    for (let y = 3; y < 17; y++) px(x, y + d, x < 3 || x > 18 || y < 4 || y > 15 ? "#c08848" : "#ffe0a0");
    rect(x, 17 + d, 1, 2, "#8c5a2c");
  }
  const dy = x => x < 8 ? k : x > 13 ? -k : 0;
  for (const [x, y, w, h] of [[6, 6, 1, 6], [6, 6, 4, 1], [8, 9, 5, 1], [13, 5, 1, 5], [14, 7, 3, 1], [9, 13, 1, 3], [14, 11, 1, 3], [14, 11, 4, 1], [3, 13, 3, 1]]) {
    for (let i = 0; i < w; i++) rect(x + i, y + dy(x + i), 1, h, "#8c5a2c");
  }
  for (const [x, y] of [[8, 7], [15, 5], [15, 13], [10, 11], [7, 11]]) rect(x, y + dy(x), 2, 2, "#2c140c");
  const path = [[3, 4], [11, 4], [11, 7], [16, 8], [16, 13], [12, 13], [11, 11], [7, 13], [3, 14], [3, 9], [3, 4]];
  const s = t / 48 * 10, i = s | 0, q = s - i;
  const x = Math.round(path[i][0] + (path[i + 1][0] - path[i][0]) * q), y = Math.round(path[i][1] + (path[i + 1][1] - path[i][1]) * q) + dy(x);
  rect(x, y, 3, 3, "#8c9cc0");
  rect(x, y, 2, 2, "#d0dcf0");
  px(x, y, "#ffffff");
  px(x + 2, y + 2, "#4a5478");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wooden_labyrinth_8bit;
},
function(){
const wooden_pen_tray_8bit = (() => {
// Pixel Grove s1 6201-6225　#6222 木のペントレー　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function spark(x, y, r, c, core) {
  x = Math.round(x);
  y = Math.round(y);
  for (let i = -r; i <= r; i++) {
    px(x + i, y, c);
    px(x, y + i, c);
  }
  if (r > 2) {
    px(x - 1, y - 1, c);
    px(x + 1, y + 1, c);
    px(x + 1, y - 1, c);
    px(x - 1, y + 1, c);
  }
  if (core) px(x, y, core);
}

const paint = (() => f => {
  const t = f % 32, d = t >= 8 && t < 24 ? 1 : 0;
  rect(3, 5, 16, 1, "#d8965c");
  rect(2, 6, 18, 9, "#aa6a3a");
  rect(3, 7, 16, 8, "#5e321c");
  rect(2, 15, 18, 1, "#d8965c");
  rect(2, 16, 18, 2, "#824a28");
  rect(4, 8, 14, 2, "#f0d890");
  for (let x = 5; x < 18; x += 2) px(x, 8, "#8a6a28");
  const y = 11 + d;
  px(2, y + 1, "#ffd040");
  rect(3, y + 1, 2, 1, "#ffd040");
  rect(5, y, 2, 3, "#3c3450");
  rect(7, y, 12, 3, "#2c58a8");
  rect(7, y + 2, 12, 1, "#18346c");
  rect(8 + (t >> 3), y, 4, 1, "#8cc0ff");
  rect(9, y, 1, 3, "#ffcc38");
  rect(14, y, 1, 3, "#ffcc38");
  if (t >= 10 && t < 20) spark(3, y, t < 12 || t > 17 ? 1 : 2, "#ffe060", "#ffffff");
  if (t >= 24) px(17, 4, "#ffc820");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wooden_pen_tray_8bit;
},
function(){
const floor_cushion_pouf_8bit = (() => {
// Pixel Grove s1 6201-6225　#6223 ニット編みの丸プフ　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}

const paint = (() => f => {
  const t = f % 32;
  const s = [0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 3, 3, 2, 1, 0, -1, -1, -1, 0, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0][t];
  const rx = 7.6 + s * 0.6, ry = 6.2 - s * 0.9, cy = 18.4 - ry;
  oval(10.5, cy, rx, ry, "#a88850");
  oval(10.5, cy - 0.8, rx - 0.8, ry - 0.8, (x, y) => {
    const u = (x - 10.5) / rx, col_ = Math.round(x - u * u * u * 2);
    if (col_ % 4 === 0) return "#bc9e6c";
    return (y + (col_ % 4 === 2 ? 1 : 0)) % 3 === 0 ? "#dcc490" : x < 10 ? "#fff6e0" : "#f0deb4";
  });
  rect(9, Math.round(cy - ry) + 1, 4, 1, "#8c7048");
  if (t >= 4 && t < 12) for (const x of [6, 10, 15]) { rect(x, 2 + (t > 7 ? 2 : 0), 1, 2, "#5a88d8"); px(x, 4 + (t > 7 ? 2 : 0), "#3c64b0"); }
  if (t >= 9 && t < 15) { px(1, 17 - (t - 9 >> 1), "#c8b490"); px(20, 17 - (t - 9 >> 1), "#c8b490"); }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return floor_cushion_pouf_8bit;
},
function(){
const thermal_bimetallic_8bit = (() => {
// Pixel Grove s1 6201-6225　#6224 バイメタルの熱曲がり　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}

const paint = (() => f => {
  const t = f % 48;
  const bend = t < 8 ? 0 : t < 22 ? (t - 8) / 14 : t < 30 ? 1 : t < 44 ? 1 - (t - 30) / 14 : 0;
  rect(3, 8, 2, 12, "#5a5878");
  rect(2, 18, 6, 2, "#484664");
  for (let x = 4; x < 20; x++) {
    const u = (x - 4) / 15, y = 9 - Math.round(bend * 6 * u * u);
    px(x, y, "#e8f0ff");
    px(x, y + 1, "#8c9cc0");
    px(x, y + 2, t > 8 && t < 34 && x > 10 && x < 16 ? "#ff5a24" : "#d8783c");
  }
  rect(3, 7, 3, 1, "#8c8ab0");
  rect(3, 12, 3, 1, "#8c8ab0");
  rect(10, 17, 7, 3, "#8c58d8");
  rect(11, 17, 3, 1, "#c8a0ff");
  rect(12, 16, 3, 1, "#c8c4dc");
  if (t < 30) {
    const h = t % 4 < 2 ? 1 : 0;
    rect(12, 14, 3, 2, "#ff7a1c");
    rect(13, 13 - h, 1, 1 + h, "#ff7a1c");
    px(13, 15, "#ffe050");
    px(13, 14, "#ffe050");
  } else if (t < 34 || t > 44) rect(13, 15, 1, 1, "#ff7a1c");
  if (bend > 0.7) for (const x of [8, 12]) { const y = 3 + (t >> 1) % 2; px(x, y, "#ff8c48"); px(x + 1, y - 1, "#ff8c48"); }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return thermal_bimetallic_8bit;
},
function(){
const rfid_reader_pad_8bit = (() => {
// Pixel Grove s1 6201-6225　#6225 非接触カード読取台　12fps
const N = 22;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
}
function rect(x, y, w, h, c) {
  x = Math.round(x);
  y = Math.round(y);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) {
    lo = Math.min(lo, p[1]);
    hi = Math.max(hi, p[1]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) px(x, y, c);
    }
  }
}
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1, y0 = 1, y1 = N - 2) {
  const c = col(oc), add = [];
  for (let k = 0; k < t; k++) {
    add.length = 0;
    const hi = Math.min(N - 2, y1 + k + 1);
    for (let y = Math.max(1, y0 - k - 1); y <= hi; y++) {
      for (let i = y * N + 1, e = y * N + N - 1; i < e; i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) g[i] = c;
  }
}
function part(oc, fn, t = 1) {
  const prev = g, tmp = pool.pop() || new Uint32Array(N * N);
  g = tmp;
  fn();
  let a = 0, b = tmp.length - 1;
  while (a < b && !tmp[a]) a++;
  while (b > a && !tmp[b]) b--;
  const y0 = (a / N) | 0, y1 = (b / N) | 0;
  edge(oc, t, y0, y1);
  g = prev;
  for (let i = Math.max(0, (y0 - t) * N), e = Math.min(N * N, (y1 + t + 1) * N); i < e; i++) {
    if (tmp[i]) {
      g[i] = tmp[i];
      tmp[i] = 0;
    }
  }
  pool.push(tmp);
}

const paint = (() => f => {
  const t = f % 32;
  const e = t < 9 ? t / 9 : t < 21 ? 1 : t < 29 ? 1 - (t - 21) / 8 : 0;
  const on = t >= 8 && t < 24;
  part("#3c4468", () => {
    poly([[5, 9], [16, 9], [19, 17], [2, 17]], "#f4f6fc");
    rect(2, 18, 18, 2, "#8c94b8");
  });
  rect(5, 10, 12, 1, on ? "#30e060" : "#56607c");
  if (on) rect(6, 11, 10, 1, (x) => x % 2 ? "#90f4b0" : null);
  px(8, 14, "#8c96bc");
  for (const [x, y] of [[10, 12], [11, 13], [11, 14], [11, 15], [10, 16], [13, 12], [14, 13], [14, 14], [14, 15], [13, 16]]) px(x, y, "#a4acd0");
  const cx = Math.round(12 - 3 * e) + 1, cy = Math.round(1 + 10 * e);
  rect(cx, cy, 8, 5, "#3c8cf0");
  rect(cx, cy, 8, 1, "#9cd0ff");
  rect(cx, cy + 4, 8, 1, "#1c48a0");
  rect(cx + 1, cy + 2, 2, 2, "#ffd048");
  px(cx + 5, cy + 2, "#ffffff");
  px(cx + 6, cy + 1, "#ffffff");
  px(cx + 6, cy + 3, "#ffffff");
  if (on) {
    const p = (t >> 1) % 3, r = 3 + p * 2;
    arc(6, 8, r, r, Math.PI * 1.05, Math.PI * 1.55, "#20c060");
  }
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return rfid_reader_pad_8bit;
},
function(){
const smart_trash_compactor_8bit = (() => {
// Pixel Grove #6226 太陽光圧縮ごみ箱　12fps・48コマ
const N = 22;
const pal = {"b":"#1c57bd","c":"#69b0f5","k":"#3c4558","m":"#97a4b8","l":"#c3cedc","d":"#6d7a90","n":"#1d2233","g":"#45e070","G":"#1f6a44","y":"#d8b46a"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  art([
    "....bbbbbbbb....",
    "...bccbccbccb...",
    "..bbbbbbbbbbbb..",
    ".kkkkkkkkkkkkkk.",
    "..lmmmmmmmmmmd..",
    "..lmnnnnnnnnmd..",
    "..lmnnnnnnnnmd..",
    "..lmnnnnnnnnmd..",
    "..lmmmmmmmmmmd..",
    "..lmkkkkmmmmmd..",
    "..lmkllkmmmmmd..",
    "..lmkkkkmmmmmd..",
    "..lmmmmmmmmmmd..",
    "..lmddddddddmd..",
    "..dddddddddddd..",
    "...kk......kk..."
  ], 3, 3);
  const open = t >= 12 && t < 36 ? 3 : t >= 8 && t < 40 ? 1 : 0;
  if (open < 3) box(7, 8 + 0, 8, 3 - open, "l");
  if (open === 0) box(10, 10, 2, 1, "k");
  if (open === 3) { dot(8, 10, "y"); dot(9, 10, "y"); dot(12, 10, "c"); }
  const on = Math.floor(t / 4) % 2 === 0 || open === 3;
  box(13, 12, 2, 2, on ? "g" : "G");
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 48);
  return canvas;
};
})();
return smart_trash_compactor_8bit;
},
function(){
const neon_rain_alley_8bit = (() => {
// Pixel Grove #6227 ネオン雨のサイバー横丁　12fps・24コマ
const N = 22;
const pal = {"n":"#1a1530","p":"#2a2247","s":"#322662","f":"#2c3858","c":"#57f0ff","C":"#1f7d9b","m":"#e56bff","M":"#a843d8","r":"#9fc4ff","y":"#ffd27a"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  box(3, 3, 16, 17, "s");
  art(["nn", "nnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnn", "nn"], 3, 3);
  art(["..nn", ".nnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", "nnnn", ".nnn", "..nn"], 15, 3);
  box(9, 8, 4, 7, "p"); dot(10, 10, "y"); dot(11, 12, "c");
  box(3, 17, 16, 3, "f"); box(6, 15, 10, 2, "f");
  const a = Math.floor(t / 2) % 12 === 3 || Math.floor(t / 2) % 12 === 8 ? "C" : "c";
  const b = Math.floor(t / 6) % 2 ? "m" : "M";
  box(4, 6, 3, 7, a); dot(5, 8, "n"); dot(5, 10, "n");
  box(15, 5, 3, 3, b); dot(16, 6, "y");
  box(14, 10, 2, 3, b);
  const w = Math.floor(t / 6) % 2;
  box(4 + w, 17, 4, 1, a); box(14 - w, 17, 4, 1, b); box(5 - w, 19, 3, 1, a); box(13 + w, 19, 3, 1, b);
  for (const [x, y] of [[5, 3], [9, 9], [13, 4], [17, 12], [11, 1], [7, 13]]) {
    const yy = 3 + (y + Math.floor(t / 2)) % 12;
    dot(x + 1, yy, "r"); dot(x, yy + 1, "r");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 24);
  return canvas;
};
})();
return neon_rain_alley_8bit;
},
function(){
const conveyor_lava_grate_8bit = (() => {
// Pixel Grove #6228 溶岩上の金網足場　12fps・24コマ
const N = 22;
const pal = {"r":"#c92f12","o":"#ff8a1f","y":"#ffd34a","k":"#1f1a24","g":"#453e4e","l":"#8d8398"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  art([
    "...rrrrrrrrrr...",
    ".rrroorrrrorrr..",
    "rrooorrrooorrrrr",
    ".rrrrooorrrrrrr.",
    "...rrrrrrrrrr..."
  ], 3, 15);
  dot(6 + Math.floor(t / 6), 17, "y"); dot(15 - Math.floor(t / 8), 18, "y");
  art([
    "...llllllllllll",
    "..lgoogoogoogl.",
    ".lggggggggggg..",
    "lgoogoogoogl...",
    "gggggggggggg...",
    "kkkkkkkkkkkk..."
  ], 3, 10);
  box(3, 14, 2, 5, "g"); box(15, 14, 2, 5, "g");
  for (let i = 0; i < 5; i++) {
    const p = (t + i * 5) % 24, x = 5 + i * 3 + (p % 8 < 4 ? 0 : 1);
    dot(x, 9 - Math.floor(p / 3.2), p < 8 ? "y" : p < 16 ? "o" : "r");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 24);
  return canvas;
};
})();
return conveyor_lava_grate_8bit;
},
function(){
const fur_earflap_hat_8bit = (() => {
// Pixel Grove #6229 耳当て付き防寒帽　12fps・36コマ
const N = 22;
const pal = {"r":"#e0424a","d":"#8e2430","k":"#231822","W":"#fffdf6","f":"#d6cfd8","a":"#a99fb4"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  const s = Math.round(wave(t, 36));
  art([
    ".....WWf.....",
    "...rdrrdrrd..",
    "..drkddkddkr.",
    ".rdrrdrrdrrdr",
    ".dkddkddkddkd",
    ".rdrrdrrdrrdr",
    "WWWWWWWWWWWWW",
    "WWfWWWfWWWfWf",
    "ffaffffaffffa"
  ], 4, 3);
  for (const [x, side] of [[3, -1], [15, 1]]) {
    art(["rdr.", "dWWd", "rWWr", "dffd", ".rr."], x, 11);
    dot(x + 1, 16, "k"); dot(x + 1 + s, 17, "k");
    box(x + s, 18, 2, 2, "W"); dot(x + 1 + s, 19, "a");
  }
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return fur_earflap_hat_8bit;
},
function(){
const blue_hawaii_soda_8bit = (() => {
// Pixel Grove #6230 南国ブルーソーダ　12fps・36コマ
const N = 22;
const pal = {"b":"#0e86d8","c":"#19b2ee","d":"#56d6fa","W":"#eaffff","y":"#ffd92e","Y":"#fff3a6","r":"#d11f36","R":"#ff9aa0","p":"#ff5a8c","s":"#caa05a","g":"#5a8a2a"};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
function dot(x, y, k) {
  if (k === "." || k === " " || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  ctx.fillStyle = pal[k];
  ctx.fillRect(x, y, 1, 1);
}
function box(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, k); }
function art(rows, x, y) { rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) dot(x + i, y + j, r[i]); }); }
const scene = (t) => {
  art([
    "WWWWWWWWWWW",
    "dddWWddddWd",
    "cWdWWccccdd",
    "cWcccccccc.",
    ".cWcccccc..",
    ".cWccccbb..",
    ".bccccbbb..",
    "..bcbbbb...",
    "..bbbbbb...",
    "....WW.....",
    "....WW.....",
    "..WWWWWW..."
  ], 5, 8);
  for (let i = 0; i < 3; i++) { const p = (t + i * 12) % 36; dot(8 + i * 2 + (p % 12 < 6 ? 0 : 1), 15 - Math.floor(p / 6), "W"); }
  art([".yy.", "yYYy", "yYYy", ".yy."], 2, 5);
  dot(10, 3, "g"); dot(11, 2, "g");
  art(["Rr", "rr"], 8, 4);
  const sx = Math.round(wave(t, 36));
  dot(14, 8, "s"); dot(15, 7, "s"); dot(15, 6, "s"); dot(16 + sx, 5, "s");
  art(["..pp..", ".pyypy", "pypyyp"], 13 + sx, 2);
};
return function(frame = 0) {
  ctx.clearRect(0, 0, N, N);
  scene(frame % 36);
  return canvas;
};
})();
return blue_hawaii_soda_8bit;
}
]);
