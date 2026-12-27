window.pixelBatch("6211-8bit",[
function(){
const morning_glory_trellis_8bit = (() => {
// Pixel Grove s1 6201-6225　#6211 朝顔の竹垣つる花　12fps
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
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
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
  const t = f % 32, s = t < 16 ? 0 : 1;
  for (const x of [4, 15]) { rect(x, 2, 2, 18, "#7cc04c"); px(x, 6, "#2c5a30"); px(x + 1, 6, "#2c5a30"); px(x, 16, "#2c5a30"); px(x + 1, 16, "#2c5a30"); }
  for (const y of [8, 14]) { rect(2, y, 18, 1, "#c4ec7c"); rect(2, y + 1, 18, 1, "#4a8a3a"); }
  line(5, 18, 10, 12, "#2c7a34");
  line(10, 12, 16, 4, "#2c7a34");
  px(17 + s, 3, "#4aa844");
  px(17 + s, 2, "#4aa844");
  for (const [x, y] of [[12, 3], [2, 11], [13, 16], [18, 12]]) { rect(x, y, 3, 2, "#3c923e"); px(x + 1, y + 2, "#3c923e"); px(x + 1, y, "#a4e070"); }
  for (const [x, y, c, d] of [[6, 5, "#3a9cf4", "#b8e8ff"], [14, 9, "#9a62e8", "#e4c4ff"], [8, 16, "#3a9cf4", "#b8e8ff"]]) {
    rect(x - 2, y - 1, 5, 3, c);
    rect(x - 1, y - 2, 3, 5, c);
    px(x, y - 1, d);
    px(x - 1, y, d);
    px(x + 1, y, d);
    px(x, y + 1, d);
    px(x, y, "#ffe058");
  }
  const g = t % 16;
  if (g < 6) spark(t < 16 ? 4 : 16, t < 16 ? 3 : 7, g < 2 || g > 3 ? 1 : 2, "#8fd0ff", "#ffffff");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return morning_glory_trellis_8bit;
},
function(){
const cooper_wooden_mallet_8bit = (() => {
// Pixel Grove s1 6201-6225　#6212 樽職人の丸木槌　12fps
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
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
}

const paint = (() => f => {
  const t = f % 24;
  const pose = t < 2 ? 2 : t < 4 ? 1 : t < 11 ? 0 : t < 12 ? 1 : t < 17 ? 3 : 2;
  rect(2, 17, 9, 3, "#a86c38");
  rect(2, 17, 9, 1, "#d89c5c");
  rect(2, 18, 9, 1, "#8a8aa4");
  const [hx, hy, ax, ay] = [[11, 2, 0, 0], [7, 4, 0, 0], [2, 7, 0, 0], [2, 9, 0, 0]][pose];
  if (pose === 0) {
    line(16, 7, 18, 16, "#c88c48");
    line(17, 7, 19, 16, "#986030");
    rect(11, 3, 10, 6, "#e8b870");
    rect(11, 3, 10, 1, "#fbe0a8");
    rect(13, 3, 1, 6, "#5a4c64");
    rect(18, 3, 1, 6, "#5a4c64");
  } else if (pose === 1) {
    line(12, 9, 19, 16, "#c88c48");
    line(12, 10, 18, 16, "#986030");
    grid(["...aa...", "..abbaa.", ".abbbbc.", "cbbbbbbc", ".abbbbc.", "..aabc.."], 6, 4, { a: "#fbe0a8", b: "#e8b870", c: "#986030" });
  } else {
    const d = pose === 3 ? 0 : -2;
    line(9, 13 + d, 19, 16, "#c88c48");
    line(9, 14 + d, 19, 17, "#986030");
    rect(3, 9 + d, 7, 8, "#e8b870");
    rect(3, 9 + d, 1, 8, "#fbe0a8");
    rect(9, 9 + d, 1, 8, "#986030");
    rect(3, 10 + d, 7, 1, "#5a4c64");
    rect(3, 15 + d, 7, 1, "#5a4c64");
  }
  if (t >= 12 && t < 18) {
    const d = t - 12;
    px(2, 15 - d, "#e8a040");
    px(12 + d, 15 - d, "#c88c48");
    px(11 + (d >> 1), 18 - d, "#e8a040");
    if (d < 3) { px(1, 17, "#f0a020"); px(12, 17, "#f0a020"); px(13, 16, "#f0a020"); }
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
return cooper_wooden_mallet_8bit;
},
function(){
const origami_crane_spirit_8bit = (() => {
// Pixel Grove s1 6201-6225　#6213 舞い飛ぶ紙鶴の精霊　12fps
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

const paint = (() => f => {
  const t = f % 24, up = [0, 0, 1, 2, 2, 1][t >> 2];
  const W = "#ffffff", G = "#b8aed4", D = "#8278a8", R = "#e02c40";
  if (up === 0) { poly([[11, 11], [15, 11], [17, 3]], G); px(16, 5, R); }
  else if (up === 1) { poly([[11, 11], [15, 11], [19, 7]], G); px(18, 7, R); }
  else poly([[11, 12], [15, 12], [19, 16]], D);
  poly([[13, 13], [16, 12], [20, 7]], G);
  px(19, 8, R);
  px(20, 7, R);
  line(7, 12, 3, 6, W);
  line(8, 12, 4, 6, G);
  rect(2, 5, 2, 2, R);
  px(1, 7, R);
  poly([[5, 12], [11, 10], [17, 12], [11, 17]], W);
  poly([[11, 10], [17, 12], [11, 17]], G);
  rect(9, 15, 4, 1, R);
  rect(10, 16, 2, 1, R);
  const tip = [[9, 2], [4, 9], [8, 19]][up];
  poly([[8, 12], [14, 12], tip], W);
  line(8, 12, tip[0], tip[1], D);
  line(14, 12, tip[0], tip[1], G);
  px((tip[0] + 22) / 3, (tip[1] + 24) / 3, R);
  px((tip[0] + 11) / 2, (tip[1] + 12) / 2, R);
  px(tip[0], tip[1], R);
  for (let k = 0; k < 4; k++) {
    const p = (t + k * 6) % 24;
    px([3, 17, 5, 18][k] + (p % 8 < 4 ? 0 : 1), 13 + (p >> 2), k % 2 ? "#ffc820" : "#e89c14");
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
return origami_crane_spirit_8bit;
},
function(){
const beekeeping_farmer_8bit = (() => {
// Pixel Grove s1 6201-6225　#6214 面布帽子の養蜂家　12fps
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
  const t = f % 32, up = t >= 8 && t < 24 ? 1 : 0;
  rect(8, 2, 6, 1, "#ffd888");
  rect(7, 3, 8, 2, "#e8b864");
  rect(4, 5, 14, 1, "#c89048");
  rect(7, 6, 8, 4, "#8c90b0");
  rect(8, 6, 6, 4, "#ffc99c");
  px(9, 7, "#251728");
  px(12, 7, "#251728");
  px(10, 9, "#8a3a30");
  px(11, 9, "#8a3a30");
  rect(7, 10, 8, 7, "#ffffff");
  rect(13, 10, 2, 7, "#c0cce4");
  rect(5, 11 - up, 2, 4, "#e8eef8");
  rect(15, 11 - up, 2, 4, "#c0cce4");
  rect(5, 12 - up, 12, 6, "#a86838");
  rect(6, 13 - up, 10, 4, "#ffc020");
  for (let x = 7; x < 16; x += 2) { px(x, 14 - up, "#d87c08"); px(x - 1, 15 - up, "#ffe458"); px(x, 16 - up, "#d87c08"); }
  rect(4, 14 - up, 2, 2, "#e8a850");
  rect(16, 14 - up, 2, 2, "#cc8c3c");
  rect(7, 18, 3, 2, "#8a5230");
  rect(12, 18, 3, 2, "#6e3e24");
  for (const [x, y] of [[2 + (t % 16 < 8 ? 0 : 1), 7 + (t % 8 < 4 ? 0 : 1)], [18 - (t % 16 < 8 ? 1 : 0), 9 - (t % 8 < 4 ? 0 : 1)]]) {
    px(x, y - 1, "#8fd0f4");
    px(x, y, "#ffc820");
    px(x + 1, y, "#251728");
    px(x - 1, y, "#251728");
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
return beekeeping_farmer_8bit;
},
function(){
const filter_funnel_spark_8bit = (() => {
// Pixel Grove s1 6201-6225　#6215 絞り込みの漏斗アイコン　12fps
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
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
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
  const t = f % 32;
  const cols = ["#ff4c60", "#2cc85c", "#9a60f8"];
  for (let k = 0; k < 3; k++) {
    const p = (t + k * 11) % 32;
    if (p < 14) rect([6, 13, 9][k], 2 + (p >> 1), 3, 3, cols[k]);
  }
  rect(3, 8, 16, 1, "#d4f4ff");
  rect(3, 9, 16, 1, "#2468c8");
  for (let k = 0; k < 4; k++) rect(4 + k * 2, 10 + k, 14 - k * 4, 1, "#3c98f0");
  line(5, 10, 8, 13, "#d4f4ff");
  rect(9, 13, 4, 2, "#3c98f0");
  rect(12, 13, 1, 2, "#2468c8");
  const q = (t + 14) % 32;
  if (q < 26) {
    const y = q < 3 ? 16 : 17;
    spark(11, y, q < 3 ? 1 : 2, "#f0a810", "#ffffff");
    if (q >= 3) rect(10, y - 1, 3, 3, "#ffd22a");
    px(10, y - 1, "#fff8c0");
    if (q > 8 && q < 18) { px(6, 16 + (q & 1), "#ffc020"); px(16, 18 - (q & 1), "#ffc020"); }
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
return filter_funnel_spark_8bit;
},
function(){
const axolotl_pink_gills_8bit = (() => {
// Pixel Grove s1 6201-6225　#6216 ふさふさ鰓のウーパールーパー　12fps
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
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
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
  const t = f % 32, s = t % 16 < 8 ? 0 : 1, blink = t >= 24 && t < 26;
  for (const [x, y, dx, dy] of [[5, 7, -1, -1], [4, 10, -1, 0], [5, 13, -1, 1], [16, 7, 1, -1], [17, 10, 1, 0], [16, 13, 1, 1]]) {
    const w = y === 10 ? s : 0;
    line(x, y, x + dx * 3, y + dy * 2 + w, "#ee3458");
    px(x + dx * 2, y + dy * 2 - 1 + w, "#ff6a80");
    px(x + dx * 3, y + dy * 2 + 1 + w - s, "#ff6a80");
  }
  grid([
    "..aaaaaaaa..",
    ".abbbbbbbba.",
    "abbccbbbbbba",
    "abbbbbbbbbba",
    "abbbbbbbbbba",
    "abbbbbbbbbba",
    ".abbbbbbbba.",
    "..aaaaaaaa.."
  ], 5, 6, { a: "#c85c80", b: "#ffbccc", c: "#ffe8ee" });
  if (blink) { rect(7, 10, 2, 1, "#251728"); rect(13, 10, 2, 1, "#251728"); }
  else { rect(7, 9, 2, 2, "#251728"); rect(13, 9, 2, 2, "#251728"); px(7, 9, "#ffffff"); px(13, 9, "#ffffff"); }
  px(7, 11, "#ff7494");
  px(14, 11, "#ff7494");
  rect(10, 11, 2, t >= 6 && t < 12 ? 2 : 1, "#8a2c50");
  rect(8, 14, 6, 3, "#ffa8bc");
  rect(6, 16, 3, 2, "#ffbccc");
  rect(13, 16, 3, 2, "#ffbccc");
  line(14, 15, 18, 18, "#e8809c");
  if (t >= 10 && t < 28) {
    const d = (t - 10) >> 1;
    spark(10 - (d >> 2), 10 - d, 1, "#3c90d0", null);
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
return axolotl_pink_gills_8bit;
},
function(){
const matcha_roll_cake_8bit = (() => {
// Pixel Grove s1 6201-6225　#6217 渦巻く抹茶ロールケーキ　12fps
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
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const s = a * Math.sqrt(Math.max(0, 1 - ((y - cy) / b) * ((y - cy) / b)));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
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
  const t = f % 24;
  const j = [0, 1, 1, 1, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
  const rx = 7 + j * 0.6, ry = 7.2 - j, cy = 19 - ry;
  oval(13.5, cy - 2, rx, ry - 0.5, "#48702a");
  oval(9.5, cy, rx, ry, "#4a7a2c");
  grid([
    "...ggggg...",
    "..gwwwwwg..",
    ".gwggggwwg.",
    "gwgwwwwggwg",
    "gwgwrrrwgwg",
    "gwgwrrwwgwg",
    "gwgwwwwggwg",
    ".gwggggggw.",
    "..gwwwwww..",
    "...ggggg..."
  ], 4, Math.round(cy - 4.5), { g: "#92b84c", w: "#fffdf2", r: "#8a2a34" });
  px(8, Math.round(cy - 1), "#d87478");
  for (const [x, y] of [[9, 5], [12, 4], [15, 5], [11, 6]]) px(x, y + j, "#ffffff");
  if (t > 8 && t < 16) spark(3, 5, t < 11 || t > 13 ? 1 : 2, "#8cc048", "#ffffff");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return matcha_roll_cake_8bit;
},
function(){
const chameleon_eyes_8bit = (() => {
// Pixel Grove s1 6201-6225　#6218 別々に動く目の玉　12fps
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
  const t = f % 48;
  const seq = [[-1, -1], [0, -1], [1, 0], [1, 1], [0, 1], [-1, 0], [-1, -1]];
  const L = t < 28 ? seq[t >> 2] : [0, 0], R = t < 28 ? seq[6 - (t >> 2)] : [0, 0];
  rect(8, 7, 6, 10, "#58a83a");
  rect(9, 17, 4, 2, "#357c34");
  px(10, 15, "#205028");
  px(12, 15, "#205028");
  for (const [cx, d] of [[6, L], [15, R]]) {
    oval(cx, 11, 5, 5.4, "#357c34");
    oval(cx - 0.5, 10.5, 4, 4.4, "#8cd048");
    px(cx - 3, 8, "#c8f078");
    px(cx - 2, 7, "#c8f078");
    const x = cx + d[0], y = 11 + d[1];
    if (t >= 34 && t < 37) rect(x - 2, y, 5, 1, "#205028");
    else {
      oval(x, y, 2.3, 2.3, "#ffcc28");
      rect(x + d[0] - (d[0] > 0 ? 1 : 0), y + d[1] - (d[1] > 0 ? 1 : 0), 2, 2, "#16101c");
      px(x - 1, y - 1, "#ffffff");
    }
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
return chameleon_eyes_8bit;
},
function(){
const surgical_retractor_8bit = (() => {
// Pixel Grove s1 6201-6225　#6219 外科の開創器　12fps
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
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  const t = f % 32, o = t < 6 ? 0 : t < 12 ? 1 : t < 20 ? 2 : t < 26 ? 1 : 0;
  part("#2a3050", () => {
    rect(3, 14, 15, 2, "#a8b8d4");
    rect(18, 13 + (t >> 1) % 2, 2, 4 - ((t >> 1) % 2) * 2, "#7484a8");
  });
  for (let x = 4 + (t >> 1) % 2; x < 17; x += 2) px(x, 15, "#4a5678");
  for (const s of [-1, 1]) {
    const x = (s < 0 ? 8 : 12) + s * o;
    part("#2a3050", () => {
      rect(x, 5, 2, 9, "#a8b8d4");
      for (const dy of [0, 4]) {
        line(x, 5 + dy, x + s * 3, 3 + dy, dy ? "#7484a8" : "#dce6f4");
        rect(x + s * 4 + (s > 0 ? 0 : 1), 4 + dy, 1, 2, dy ? "#7484a8" : "#dce6f4");
      }
    });
    px(x + (s < 0 ? 0 : 1), 7, "#ffffff");
    part("#2a3050", () => rect(x - 1, 16, 4, 4, "#8c9cc0"));
    rect(x, 17, 2, 2, "#2a3050");
  }
  const p = t % 16;
  if (p < 8) px((t < 16 ? 8 - o : 13 + o), 13 - p, "#20a8ff");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return surgical_retractor_8bit;
},
function(){
const electric_knife_8bit = (() => {
// Pixel Grove s1 6201-6225　#6220 電動カービングナイフ　12fps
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
function line(x0, y0, x1, y1, c, w = 1) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (w <= 1) px(x, y, c);
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
function grid(rows, x, y, pal) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) if (pal[r[i]]) px(x + i, y + j, pal[r[i]]);
  });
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
  const t = f % 24, o = t % 4 < 2 ? 0 : 1;
  part("#2a3050", () => {
    for (let i = 0; i < 9; i++) rect(3 + i - o, 14 - (i >> 1), 1, 2, "#8c9cc0");
    for (let i = 0; i < 10; i++) rect(2 + i + o, 12 - (i >> 1), 1, 2, i % 3 ? "#e8f0ff" : "#ffffff");
  });
  for (let i = 1; i < 9; i += 2) px(2 + i + o, 14 - (i >> 1), "#2a3050");
  part("#2a3050", () => grid([
    "....aaaaa.",
    "..aawwwwwa",
    "aawwrrwwwa",
    "awwwwwwwwa",
    "awwwwwaaaa",
    ".aaaaab..."
  ], 10, 4, { a: "#a4acd0", w: "#f8f9ff", r: "#e8444c", b: "#a4acd0" }));
  line(19, 10, 19, 14, "#59587b");
  line(19, 14, 14, 16 + (t % 2), "#59587b");
  if (t >= 6 && t < 14) spark(3 + o, 12, t < 8 || t > 11 ? 1 : 2, "#ffc820", "#ffffff");
  for (const [x, y] of [[4 + o * 3, 18], [9 - o * 3, 3]]) rect(x, y, 2, 1, "#5a98e0");
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return electric_knife_8bit;
}
]);
