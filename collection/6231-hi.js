window.pixelBatch("6231-hi",[
function(){
const wooden_balancing_moon_hi = (() => {
// Pixel Grove #6231 お月さまバランス積み木　12fps・48コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const a = wave(t, 48) * 0.17, shift = Math.round(a * 22), O = "#3a1c0c";
  const P = (x, y) => { const r = rot(x, y, 82, 136, a); return [r[0] + shift, r[1]]; };
  const q = (pts, c) => poly(pts.map(p => P(p[0], p[1])), c);
  const local = (x, y) => rot(x - shift, y, 82, 136, -a);
  const block = (x, y, w, h, ramp) => part(() => {
    const body = (i, j) => { const l = local(i, j); const u = clamp((l[0] - x) / w * 2 - 1, -1, 1); const v = 0.2 + 0.8 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)) + Math.sin((l[0] - x) * 1.4 + Math.sin(l[1] * 0.13) * 2) * 0.05; return ramp[clamp(Math.floor(v * 6 + (bay(i, j) - 0.5) * 0.6), 0, 5)]; };
    q([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], body);
    const m = P(x + w / 2, y);
    oval(m[0], m[1], w / 2, 5, ramp[4]); oval(m[0], m[1], w / 2 - 3, 3, ramp[3]); oval(m[0], m[1], w / 2 - 7, 1.5, ramp[4]);
    const u = P(x + 4, y + 9), v = P(x + 4, y + h - 8); line(u[0], u[1], v[0], v[1], ramp[5], 2);
  }, O);
  block(42, 84, 22, 34, ["#4c0a18", "#7c1224", "#ac2034", "#d83c48", "#f4646a", "#ffa0a0"]);
  block(68, 70, 24, 48, ["#0c2458", "#143c84", "#2058b0", "#2e7cd4", "#58a8ee", "#a0d4ff"]);
  block(96, 90, 24, 28, ["#0c4028", "#146038", "#228850", "#38b06a", "#6cd494", "#b4f2cc"]);
  block(71, 43, 19, 27, ["#6c3004", "#9c4c08", "#cc7010", "#f09420", "#ffbc50", "#ffe098"]);
  block(100, 70, 16, 20, ["#34145c", "#52208a", "#7634b0", "#9c50cc", "#c084e4", "#e4c0fa"]);
  const wood = ["#5c2c08", "#8a460c", "#b46612", "#d68a18", "#f0ac24", "#ffcc3c", "#ffe268", "#fff4a8"];
  part(() => {
    const pts = [];
    for (let i = 0; i <= 28; i++) { const k = i / 28, x = 29 + 106 * k; pts.push([x, 95 + Math.sin(k * Math.PI) * 21]); }
    for (let i = 28; i >= 0; i--) { const k = i / 28, x = 29 + 106 * k; pts.push([x, 95 + Math.sin(k * Math.PI) * 46]); }
    q(pts, (i, j) => {
      const l = local(i, j), k = clamp((l[0] - 29) / 106);
      const top = 95 + Math.sin(k * Math.PI) * 21, bot = 95 + Math.sin(k * Math.PI) * 46;
      const d = (l[1] - top) / Math.max(1, bot - top);
      const grain = Math.sin((l[1] - Math.sin(k * Math.PI) * 30) * 0.9 + noise(l[0] * 0.08, l[1] * 0.08) * 5);
      const v = d < 0.12 ? 0.96 : 0.82 - d * 0.55 - (k - 0.5) * 0.25 - (grain > 0.82 ? 0.18 : 0);
      return wood[clamp(Math.floor(v * 8 + (bay(i, j) - 0.5) * 0.7), 0, 7)];
    });
    for (const [x, y] of [[55, 126], [108, 128]]) { const m = P(x, y); oval(m[0], m[1], 5, 2.5, wood[2]); oval(m[0], m[1], 2, 1, wood[1]); }
  }, O);
  if (t % 24 < 8) spark(136, 40, t % 24 < 4 ? 5 : 3, "#ffc020");
  if ((t + 12) % 24 < 8) spark(29, 58, (t + 12) % 24 < 4 ? 5 : 3, "#ffc020");
  if (t % 16 < 8) spark(130, 66, 2, "#ff9a3c");
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 48);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wooden_balancing_moon_hi;
},
function(){
const ice_figure_spin_hi = (() => {
// Pixel Grove #6232 フィギュアスケートのスピン　12fps・24コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const ph = Math.floor(t / 3) % 4, O = "#2c1830";
  const skin = ["#a8624c", "#c88062", "#e6a07c", "#f8bc94", "#ffd4b0", "#ffead2"];
  const blue = ["#0c1c5c", "#142c84", "#1e44ac", "#2c64d0", "#4088ea", "#66b0f8", "#a4d8ff", "#e0f4ff"];
  const hair = ["#2c140c", "#4a2414", "#6c381c", "#925228", "#bc743c", "#e09c58"];
  part(() => {
    oval(82, 140, 61, 10, sh(["#5c94c8", "#84b8e0", "#a8d4f0", "#c8e8fa", "#e4f6ff", "#ffffff"], (x, y) => clamp(0.85 - (y - 134) / 18 + (noise(x * 0.06, y * 0.5) - 0.5) * 0.5)));
    for (let i = 0; i < 9; i++) line(34 + i * 12, 136 + (i * 5) % 9, 42 + i * 12, 136 + (i * 5) % 9, "#ffffff");
  }, "#3c6c9c");
  for (let i = 0; i < 3; i++) {
    const a0 = t / 24 * TAU * 2 + i * TAU / 3;
    for (let k = 0; k < 30; k++) {
      const an = a0 - k * 0.065, x = 82 + Math.cos(an) * (44 + i * 6), y = 131 + Math.sin(an) * 11 - k * 0.8 - i * 6;
      if (Math.sin(an) < 0.2) { const r = k < 8 ? 1.6 : k < 18 ? 1 : 0.3; oval(x, y, r, r * 0.6, k < 6 ? "#2c64d0" : k < 16 ? "#66b0f8" : "#a4d8ff"); }
    }
  }
  const limb = (pts, w) => { trail(pts, skin[2], w); trail(pts.map(p => [p[0] - 1, p[1] - 1]), skin[4], Math.max(2, w - 4)); };
  const boot = () => ["#8c94b0", "#c4cade", "#eef1fa", "#ffffff"];
  const d = [1, 0.3, -1, -0.3][ph];
  part(() => { limb([[82, 95], [82 + d * 21, 104], [82 + d * 38, 95]], 9); trail([[82 + d * 37, 95], [82 + d * 47, 90]], boot()[2], 8); line(82 + d * 40, 101, 82 + d * 53, 93, "#6c7894", 2); }, O);
  part(() => {
    limb([[81, 95], [81, 112], [82, 127]], 10);
    tube(75, 122, 13, 13, boot()); rect(75, 130, 17, 6, boot()[2]); rect(75, 134, 17, 2, boot()[0]);
    for (let y = 124; y < 131; y += 3) line(78, y, 84, y, "#6c7894");
    line(72, 139, 95, 139, "#4c5874", 2); line(72, 138, 94, 138, "#dce4f4"); line(77, 136, 77, 138, "#6c7894"); line(88, 136, 88, 138, "#6c7894");
  }, O);
  const arm = [47, 22, 47, 22][ph], ly = ph % 2 ? 40 : 50, ry = ph % 2 ? 40 : 64;
  part(() => {
    limb([[73, 60], [82 - arm * 0.65, 58], [82 - arm, ly]], 7);
    limb([[91, 60], [82 + arm * 0.65, 58], [82 + arm, ry]], 7);
    oval(82 - arm, ly, 4, 3.5, skin[4]); oval(82 + arm, ry, 4, 3.5, skin[3]);
    px(82 - arm - 3, ly - 2, skin[5]);
  }, O);
  const fl = [32, 24, 32, 27][ph];
  part(() => {
    poly([[72, 55], [92, 55], [89, 77], [82 + fl, 102], [92, 97], [82, 106], [72, 97], [82 - fl, 102], [75, 77]], (x, y) => {
      let v = 0.62 - (x - 82) / (fl * 3.4) - (y - 55) / 220;
      if (y > 78) v += Math.sin((x - 82) * 24 / (y - 66) + ph * 1.6) * 0.22;
      return blue[clamp(Math.floor(v * 8 + (bay(x, y) - 0.5) * 0.7), 0, 7)];
    });
    trail([[82 - fl, 102], [72, 97], [82, 106], [92, 97], [82 + fl, 102]], "#e0f4ff", 2);
    line(74, 78, 90, 78, "#e0f4ff", 3); line(74, 80, 90, 80, "#a4d8ff");
    trail([[74, 56], [82, 65], [90, 56]], "#e0f4ff", 2);
    for (let i = 0; i < 14; i++) { const x = 82 - fl + 8 + (i * 9 + ph * 3) % (fl * 2 - 14), y = 85 + (i * 7) % 12; if (i % 4 === 0) spark(x, y, 1, "#ffffff"); else px(x, y, "#e0f4ff"); }
  }, O);
  part(() => { tube(78, 48, 8, 9, skin); }, O);
  part(() => {
    ball(82, 36, 15, 16, skin);
    const hf = lb(78, 24, 20, 18);
    oval(82, 26, 16, 9, sh(hair, hf));
    if (ph === 2) { oval(82, 35, 15, 15, sh(hair, lb(77, 28, 20, 20))); }
    if (ph === 1) oval(74, 34, 9, 15, sh(hair, hf));
    if (ph === 3) oval(90, 34, 9, 15, sh(hair, lb(90, 28, 14, 18)));
    ball(82, 14, 8, 7, hair);
    rect(76, 19, 12, 2, "#66b0f8"); trail([[71, 27], [77, 21], [84, 20]], hair[5]);
    if (ph === 2) trail([[82, 20], [80, 34], [82, 48]], hair[1]);
  }, O);
  if (ph === 0) { for (const x of [75, 87]) { rect(x, 36, 3, 4, "#2c1830"); px(x, 36, "#ffffff"); line(x - 1, 33, x + 3, 33, hair[2]); rect(x - 2, 42, 4, 2, "#f08880"); } trail([[79, 45], [82, 47], [85, 45]], "#a83c48"); }
  if (ph === 1) { rect(89, 36, 3, 4, "#2c1830"); px(89, 36, "#ffffff"); rect(88, 42, 4, 2, "#f08880"); line(91, 45, 94, 44, "#a83c48"); }
  if (ph === 3) { rect(72, 36, 3, 4, "#2c1830"); px(72, 36, "#ffffff"); rect(72, 42, 4, 2, "#f08880"); line(70, 44, 73, 45, "#a83c48"); }
  for (let i = 0; i < 16; i++) {
    const p = ((t + Math.floor(i * 1.5)) % 24) / 24, side = i % 2 ? 1 : -1;
    const x = 82 + side * (15 + p * 40 + (i % 3) * 5), y = 132 - Math.sin(p * Math.PI) * (12 + i * 2);
    if (i % 4 === 0) spark(x, y, p < 0.6 ? 3 : 1, "#4088ea"); else oval(x, y, p < 0.5 ? 1.2 : 0.5, p < 0.5 ? 1.2 : 0.5, i % 2 ? "#66b0f8" : "#2c64d0");
  }
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 24);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return ice_figure_spin_hi;
},
function(){
const lacquer_kokeshi_pair_hi = (() => {
// Pixel Grove #6233 塗り漆の夫婦こけし　12fps・48コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const s = wave(t, 48), O = "#1a0810";
  const skin = ["#b8785c", "#d69a78", "#f0bc94", "#ffd8b4", "#ffe8cc", "#fff4e4"];
  const gold = ["#8c5408", "#bc8010", "#e8b020", "#ffd848", "#fff4a8"];
  const doll = (cx, base, k, red, lean, key) => {
    const R = red ? ["#2c040c", "#520814", "#7c0c1c", "#a81426", "#d02430", "#ec4a44", "#ff8a70"] : ["#06040c", "#100c1c", "#1c162c", "#2a2240", "#3c3258", "#564a78", "#8476a8"];
    const hw = Math.round(28 * k), top = Math.round(base - 62 * k);
    stamp(keep("body" + key, () => {
      part(() => {
        const f = lc(cx - hw, hw * 2 + 1);
        poly([[cx - hw + 10, top], [cx + hw - 10, top], [cx + hw, top + 18 * k], [cx + hw - 3, base], [cx - hw + 3, base], [cx - hw, top + 18 * k]], sh(R, (x, y) => clamp(f(x, y) * 0.95)));
        line(cx - hw * 0.62, top + 20, cx - hw * 0.62, base - 14, R[6], 2);
        for (const [fx, fy, r, c] of [[-0.28, 0.38, 6.5, gold], [0.44, 0.56, 7.5, ["#a8a0b0", "#d8d0dc", "#f8f2f4", "#ffffff"]], [-0.2, 0.77, 5.5, gold], [0.2, 0.3, 3.5, gold]]) {
          const x = Math.round(cx + fx * hw), y = Math.round(top + fy * (base - top));
          for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; ball(x + Math.cos(a) * r * k * 0.95, y + Math.sin(a) * r * k * 0.95, 3.8 * k, 3.8 * k, c); }
          oval(x, y, 2.5, 2.5, red ? "#7c0c1c" : "#d02430"); px(x - 1, y - 1, "#fff4a8");
          line(x + r, y + r, x + r + 4, y + r + 2, "#e8b020");
        }
        line(cx - 11 * k, top + 1, cx + 1, top + 16 * k, "#f8f2f4", 5); line(cx + 11 * k, top + 1, cx - 1, top + 16 * k, "#f8f2f4", 5);
        line(cx - 13 * k, top + 2, cx, top + 19 * k, "#e8b020", 2); line(cx + 13 * k, top + 2, cx, top + 19 * k, "#e8b020", 2);
        rect(cx - hw + 3, base - 9, hw * 2 - 5, 6, sh(gold, lc(cx - hw, hw * 2)));
        for (let x = cx - hw + 6; x < cx + hw - 5; x += 6) poly([[x, base - 6], [x + 2, base - 8], [x + 4, base - 6], [x + 2, base - 4]], R[3]);
      }, O);
    }, null));
    const hx = cx + lean, r = 26 * k, hy = Math.round(top - r + 4);
    part(() => {
      oval(hx, hy, r + 2, r, sh(skin, lb(hx, hy, r + 9, r + 7)));
      const hair = sh(["#08060c", "#100c16", "#1c1624", "#2c2436", "#463a52", "#6a5a78"], lb(hx - r * 0.2, hy - r * 0.6, r * 1.2, r));
      for (let y = Math.round(hy - r); y < hy - r * 0.42; y++) { const w = (r + 2) * Math.sqrt(1 - ((y - hy) / r) ** 2); line(hx - w, y, hx + w, y, hair); }
      for (let x = hx - r + 2; x < hx + r - 2; x += 4) line(x, hy - r * 0.45, x + 1, hy - r * 0.33, "#1c1624", 2);
      rect(hx - r - 1, hy - r * 0.5, 7 * k, r, hair); rect(hx + r - 7 * k + 2, hy - r * 0.5, 7 * k, r, hair);
      trail([[hx - r * 0.7, hy - r * 0.66], [hx - r * 0.45, hy - r * 0.86], [hx - r * 0.1, hy - r * 0.93]], "#8476a8", 2);
      const fx = hx + (red ? r * 0.55 : -r * 0.55), fy = hy - r * 0.73;
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; ball(fx + Math.cos(a) * 5 * k, fy + Math.sin(a) * 5 * k, 3, 3, red ? gold : ["#7c0c1c", "#a81426", "#d02430", "#ff8a70"]); }
      ball(fx, fy, 2.5, 2.5, red ? ["#7c0c1c", "#d02430", "#ff8a70"] : gold);
    }, O);
    for (const d of [-1, 1]) {
      const ex = Math.round(hx + d * r * 0.38), ey = Math.round(hy + r * 0.14);
      trail([[ex - 4 * k, ey + 1], [ex, ey - 1], [ex + 4 * k, ey + 1]], "#2c1420", 2);
      line(ex + d * 4 * k, ey + 1, ex + d * 6 * k, ey, "#2c1420");
      trail([[ex - 4 * k, ey - 7 * k], [ex, ey - 9 * k], [ex + 4 * k, ey - 7 * k]], "#8c5a44");
      oval(ex + d * 2, ey + 8 * k, 4.5 * k, 2.5 * k, sh(["#f08880", "#f8a498"], lv(ey, 14)));
    }
    px(hx, hy + r * 0.38, "#b8785c"); px(hx + 1, hy + r * 0.38 + 1, "#b8785c");
    oval(hx, hy + r * 0.62, 3 * k, 2 * k, "#c01830"); px(hx - 1, hy + r * 0.62 - 1, "#ff8a70");
  };
  const l = Math.round(s * 4);
  doll(57, 148, 1.12, true, l, "a");
  doll(117, 148, 0.85, false, -l, "b");
  const gt = t % 24;
  if (gt < 10) spark(gt < 5 ? 32 : 126, gt < 5 ? 100 : 118, gt % 5 < 3 ? 6 : 3, "#ffd020");
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 48);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return lacquer_kokeshi_pair_hi;
},
function(){
const bamboo_pan_flute_double_hi = (() => {
// Pixel Grove #6234 二段のサンポーニャ笛　12fps・48コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const act = Math.floor(t / 4) % 12, O = "#34180a";
  const bam = ["#4c2a0c", "#744414", "#9c621e", "#c0842c", "#dca440", "#f0c260", "#fcdc8a", "#fff0bc"];
  const flute = (i) => ({ x: 21 + i * 9.6, len: 98 - i * 5 });
  stamp(keep("back", () => {
    for (let i = 0; i < 12; i++) {
      const f = flute(i), x = Math.round(f.x) + 6;
      part(() => { tube(x, 43, 10, f.len - 10, bam.slice(0, 5)); oval(x + 4.5, 43, 4.5, 2.5, "#34180a"); oval(x + 4.5, 42, 3, 1, "#c0842c"); }, O);
    }
  }, null));
  for (let i = 0; i < 12; i++) {
    const f = flute(i), x = Math.round(f.x), on = i === act;
    stamp(keep("f" + i + (on ? "on" : ""), () => {
      part(() => {
        const ramp = on ? ["#dca440", "#fcdc8a", "#fff0bc", "#fff8dc", "#ffffff"] : bam.slice(1);
        const side = lc(x, 10);
        rect(x, 53, 10, f.len - 7, tex(ramp, (i2, j) => clamp(side(i2, j) * 0.92), 0.22, 0.5));
        oval(x + 4.5, 53, 4.5, 2.8, on ? "#fff0bc" : "#f0c260"); oval(x + 4.5, 53, 2.6, 1.6, "#34180a");
        for (const q of [0.45, 0.76]) { const ny = 53 + Math.floor(f.len * q); line(x, ny, x + 9, ny, "#744414", 2); line(x, ny + 2, x + 9, ny + 2, "#fcdc8a"); }
        line(x + 2, 58, x + 2, 68, "#fff0bc");
        for (let k = 0; k < 5; k++) px(x + 3 + (k * 3) % 5, 60 + (k * 19 + i * 7) % (f.len - 16), "#9c621e");
      }, O);
    }, null));
  }
  part(() => {
    const red = sh(["#6c0c1c", "#94142a", "#c02438", "#e04450"], lc(17, 125));
    rect(18, 74, 122, 17, red);
    for (let x = 20; x < 136; x += 12) { poly([[x, 82], [x + 5, 77], [x + 10, 82], [x + 5, 87]], "#f0b838"); poly([[x + 3, 82], [x + 5, 80], [x + 7, 82], [x + 5, 84]], "#1c688c"); }
    line(18, 75, 139, 75, "#fce4a8"); line(18, 89, 139, 89, "#fce4a8");
    for (let x = 18; x < 140; x++) { const y = Math.round(95 - (x - 18) * 0.02); rect(x, y, 1, 7, Math.floor(x / 5) % 2 ? sh(["#cfc0a0", "#f4ead0"], lv(y, 6)) : sh(["#144c6c", "#24789c", "#44a4c4"], lv(y, 7))); }
  }, O);
  const sw = Math.round(wave(t, 24) * 5);
  part(() => {
    trail([[129, 92], [135, 106], [134 + sw, 122]], "#c02438", 3);
    ball(134 + sw, 124, 5, 5, ["#6c0c1c", "#c02438", "#e04450", "#ff8a80"]);
    for (let i = -4; i <= 4; i++) line(134 + sw, 128, 134 + sw + i * 1.7, 141 - Math.abs(i), i % 2 ? "#f0b838" : "#c02438");
    rect(131 + sw, 127, 7, 3, "#f0b838");
  }, O);
  for (let k = 0; k < 4; k++) {
    const i = (act - k + 12) % 12, p = (t % 4 + k * 4) / 16;
    const f = flute(i), x = f.x + 5 + Math.round(wave(p, 1, i) * 7), y = 47 - p * 33;
    const air = ["#1c6ca0", "#30a0d0", "#58c8ee", "#94e4fc", "#e0fbff"];
    part(() => {
      const r = 5 - k * 0.8;
      ball(x, y, r, r - 0.5, air);
      line(x + r - 1, y, x + r - 1, y - 12 + k, "#30a0d0", 2); trail([[x + r, y - 12 + k], [x + r + 5, y - 8 + k], [x + r + 4, y - 5 + k]], "#58c8ee", 2);
    }, "#10446c");
    trail([[x - 9, y + 3], [x - 12, y - 1], [x - 10, y - 5]], "#58c8ee");
  }
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 48);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return bamboo_pan_flute_double_hi;
},
function(){
const glazed_ceramic_shard_hi = (() => {
// Pixel Grove #6235 青磁のひび釉薬タイル　12fps・36コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const O = "#1c3c38";
  const jade = ["#2c6c60", "#3c8474", "#4e9c88", "#64b29c", "#7cc6ae", "#98d8c0", "#b6e8d4", "#d6f6e8", "#f2fff9"];
  const shape = [[33, 43], [74, 22], [125, 32], [141, 72], [119, 125], [69, 138], [24, 99]];
  part(() => {
    poly(shape.map(p => [p[0] + 2, p[1] + 12]), tex(["#4c3428", "#6c4c38", "#8c684c", "#ac8864", "#caa882", "#e4caa4"], ld(30, 50, 135, 150), 0.45, 0.35));
    for (let i = 0; i < 70; i++) { const x = 28 + hash(i, 5) * 110, y = 95 + hash(i, 6) * 55; if (g[Math.round(y) * N + Math.round(x)]) px(x, y, i % 3 ? "#4c3428" : "#f4e0c0"); }
  }, O);
  const sweep = t * 7 - 65;
  part(() => {
    poly(shape, (x, y) => {
      const b = lb(80, 76, 76, 68)(x, y);
      let v = 0.12 + b * 0.72 + (noise(x * 0.05, y * 0.05) - 0.5) * 0.28;
      const s = x + y * 0.6 - 33 - sweep;
      if (s > 0 && s < 22) v += 0.18; if (s > 7 && s < 13) v += 0.24; if (s > 27 && s < 33) v += 0.12;
      return jade[clamp(Math.floor(v * 9 + (bay(x, y) - 0.5) * 0.8), 0, 8)];
    });
    const cracks = [
      [[33, 59], [45, 63], [54, 65], [62, 55], [69, 49], [81, 52], [91, 55], [101, 47], [108, 43], [120, 49], [134, 52]],
      [[54, 65], [53, 78], [48, 88], [58, 94], [67, 100], [66, 114], [63, 134]],
      [[91, 55], [90, 68], [87, 78], [98, 83], [107, 88], [122, 82], [138, 80]],
      [[67, 100], [78, 91], [87, 78]], [[107, 88], [103, 98], [97, 108], [106, 115], [116, 124]],
      [[69, 49], [68, 38], [64, 29]], [[108, 43], [104, 36], [106, 29]], [[48, 88], [36, 90], [27, 93]], [[97, 108], [83, 113], [71, 117]],
      [[87, 78], [74, 72], [53, 78]], [[91, 55], [97, 36]], [[58, 94], [42, 108]]
    ];
    cracks.forEach((c, i) => trail(c, i < 5 ? "#2c6c60" : "#4e9c88"));
    for (const c of cracks.slice(0, 6)) trail(c.map(p => [p[0] + 1, p[1] + 1]), "#b6e8d4");
    trail([[37, 44], [74, 25], [122, 34]], "#f2fff9", 3); trail([[27, 97], [34, 46]], "#d6f6e8", 2);
    trail([[122, 124], [139, 75]], "#3c8474", 2);
    oval(52, 46, 10, 5, "#d6f6e8"); oval(50, 45, 6, 3, "#f2fff9"); oval(65, 39, 2.5, 1.5, "#ffffff");
    oval(112, 110, 5, 3, "#b6e8d4");
  }, O);
  if (t >= 10 && t < 22) spark(106, 66, t < 16 ? 10 : 5, "#ffffff");
  if (t >= 22 && t < 32) spark(54, 108, t < 27 ? 6 : 3, "#ffffff");
  if (t >= 2 && t < 12) spark(84, 36, 4, "#ffffff");
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 36);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return glazed_ceramic_shard_hi;
},
function(){
const wooden_trivet_expand_hi = (() => {
// Pixel Grove #6236 伸びる格子鍋敷き　12fps・36コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const e = 0.5 - 0.5 * Math.cos(t / 36 * TAU + 2), O = "#361808";
  const dx = 18 + 21 * e, L = 47, h = Math.sqrt(L * L - dx * dx);
  const x0 = 82 - dx * 1.5, y0 = 82 - h;
  const node = (i, j) => [x0 + i * dx, y0 + j * h];
  const light = ["#6c3814", "#8c4c1c", "#ac6428", "#c88038", "#dc9c4c", "#ecb868", "#f8d490", "#ffeabc"];
  const bar = (a, b, ramp) => part(() => {
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n;
    const corners = [[a[0] - uy * 5, a[1] + ux * 5], [b[0] - uy * 5, b[1] + ux * 5], [b[0] + uy * 5, b[1] - ux * 5], [a[0] + uy * 5, a[1] - ux * 5]];
    poly(corners, (x, y) => {
      const across = (x - a[0]) * -uy + (y - a[1]) * ux, along = (x - a[0]) * ux + (y - a[1]) * uy;
      const lit = (-uy * -0.5 + ux * -0.85);
      const v = 0.55 + clamp(across * lit / 6, -0.4, 0.4) + Math.sin(across * 2.2 + noise(along * 0.12, across) * 4) * 0.12;
      return ramp[clamp(Math.floor(v * ramp.length + (bay(x, y) - 0.5) * 0.6), 0, ramp.length - 1)];
    });
  }, O);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bar(node(i, j + 1), node(i + 1, j), light.slice(0, 6));
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bar(node(i, j), node(i + 1, j + 1), light.slice(2));
  for (let j = 0; j <= 2; j++) for (let i = 0; i <= 3; i++) {
    const n = node(i, j), x = Math.round(n[0]), y = Math.round(n[1]);
    part(() => {
      ball(x, y, 7.5, 7.5, light.slice(1));
      ball(x, y, 3.5, 3.5, ["#3a2008", "#7c5410", "#c89820", "#f4cc44", "#fff0a0"]);
      line(x - 2, y + 1, x + 2, y - 1, "#5c3c0c"); px(x - 4, y - 4, "#fff6dc"); px(x - 3, y - 4, "#fff6dc");
    }, O);
  }
  if (e > 0.8) for (const s of [-1, 1]) { const x = 82 + s * (dx * 1.5 + 11); line(x, 76, x + s * 3, 82, "#c88038"); line(x + s * 3, 82, x, 88, "#c88038"); }
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 36);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return wooden_trivet_expand_hi;
},
function(){
const rune_shield_hex_hi = (() => {
// Pixel Grove #6237 浮かび上がる六角魔法盾　12fps・36コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const inn = seg(t, 0, 10) - seg(t, 30, 36);
  const beat = t >= 12 && t < 30 ? Math.floor((t - 12) / 3) % 2 : 0;
  const teal = ["#06303c", "#0a4a58", "#106a76", "#189094", "#24b6ae", "#40d8c4", "#78f0da", "#bcfcec", "#eefff9"];
  const hexPts = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map(i => [cx + Math.cos(i * TAU / 6) * r, cy + Math.sin(i * TAU / 6) * r]);
  [[82, 54, 0, -12], [56.5, 99, -11, 9], [107.5, 99, 11, 9]].forEach(([x, y, ox, oy], n) => {
    const cx = Math.round(x + ox * (1 - inn)), cy = Math.round(y + oy * (1 - inn));
    part(() => {
      const outer = hexPts(cx, cy, 30), mid = hexPts(cx, cy, 24);
      for (let i = 0; i < 6; i++) {
        const lit = [0.45, 0.35, 0.5, 0.8, 0.95, 0.7][i];
        poly([outer[i], outer[(i + 1) % 6], mid[(i + 1) % 6], mid[i]], sh(teal.slice(2), () => lit + (beat ? 0.15 : 0)));
        line(mid[i][0], mid[i][1], outer[i][0], outer[i][1], teal[7]);
      }
      poly(mid, (px0, py) => {
        let v = 0.55 - (py - cy) / 62 - (px0 - cx) / 110 + (beat ? 0.14 : 0);
        const d = Math.hypot(px0 - cx, py - cy);
        if ((d + t) % 9 < 1.5) v += 0.2;
        if (Math.abs((px0 - cx) - (py - cy) + 12) < 4) v += 0.22;
        return teal[clamp(Math.floor(v * 7 + (bay(px0, py) - 0.5) * 1.1), 0, 8)];
      });
      trail([...mid, mid[0]], teal[6]);
      const sets = [
        [[[0, -15], [0, 15]], [[0, -10], [11, -2], [0, 6]]],
        [[[-9, 13], [-9, -12], [9, 8], [9, -14]]],
        [[[0, -14], [0, 15]], [[-12, -12], [0, 0], [12, -12]]]
      ][n];
      for (const p of sets) trail(p.map(q => [cx + q[0], cy + q[1]]), teal[1], 7);
      for (const p of sets) trail(p.map(q => [cx + q[0], cy + q[1]]), beat ? teal[8] : teal[7], 4);
      for (const p of sets) trail(p.map(q => [cx + q[0], cy + q[1]]), "#ffffff");
      line(cx - 20, cy - 6, cx - 12, cy - 21, "#ffffff", 2);
      for (const p of hexPts(cx, cy, 27)) { oval(p[0], p[1], 1.5, 1.5, teal[1]); px(p[0] - 1, p[1] - 1, teal[8]); }
    }, "#042430", 2);
  });
  if (t >= 12 && t < 30) {
    const p = ((t - 12) % 9) / 9;
    for (let k = 0; k < 2; k++) {
      const r = 58 + p * 10 - k * 4;
      for (let i = 0; i < 120; i++) { if ((i + k * 3) % 10 > 6) continue; const a = i * TAU / 120; const x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r; if (k === 0 && p < 0.5) rect(x, y, 2, 2, teal[5]); else px(x, y, teal[4]); }
    }
  }
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7 + t / 36 * TAU;
    spark(82 + Math.cos(a) * 62, 82 + Math.sin(a) * 62, (t + i * 7) % 12 < 6 ? 4 : 2, teal[4]);
  }
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 36);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return rune_shield_hex_hi;
},
function(){
const canal_lock_barge_hi = (() => {
// Pixel Grove #6238 花を積んだ運河の木舟　12fps・48コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const bob = Math.round(wave(t, 48) * 2), O = "#24100a";
  const wood = ["#1c0c08", "#32160e", "#4a2214", "#66321c", "#844628", "#a45e34", "#c47c44", "#e4a060"];
  for (let i = 0; i < 4; i++) {
    const p = ((t + i * 12) % 48) / 48;
    const x = 101 + Math.round(wave(p, 1, i) * 4) + p * 17, y = 50 - p * 33;
    part(() => { ball(x, y + bob, 4 + p * 6, 4 + p * 4.5, p < 0.55 ? ["#b4acc4", "#d8d2e0", "#f2eef4", "#ffffff"] : ["#a8a0bc", "#c4bed2", "#dcd8e6", "#eeecf4"]); }, "#70688c");
  }
  stamp(keep("cabin", () => {
    part(() => { tube(96, 59, 12, 21, ["#141018", "#2c2430", "#463c4a", "#6c5e6c"]); rect(93, 55, 18, 6, sh(["#6c1c18", "#a0342c", "#cc5440", "#ec806c"], lc(93, 18))); }, O);
    part(() => {
      rect(108, 76, 31, 29, tex(["#8c6030", "#b0844a", "#d4a868", "#ecc888", "#fce4b0"], lc(108, 44), 0.2, 0.2));
      for (let x = 113; x < 138; x += 5) line(x, 77, x, 104, "#8c6030");
      rect(116, 83, 16, 15, "#5a3418"); rect(118, 85, 12, 11, sh(["#3c84b0", "#6cbce4", "#b4e4f8"], ld(128, 96, 118, 85)));
      line(124, 85, 124, 95, "#5a3418"); line(118, 90, 129, 90, "#5a3418"); line(119, 86, 122, 86, "#ffffff"); rect(114, 98, 20, 3, "#a45e34");
      poly([[102, 77], [108, 68], [141, 68], [146, 77]], sh(["#5c1410", "#8c241c", "#b83c2c", "#dc604c"], lv(66, 13)));
      for (let x = 109; x < 143; x += 6) line(x, 69, x - 3, 76, "#5c1410"); line(109, 69, 140, 69, "#f09080");
    }, O);
  }, null), 0, bob);
  for (let i = 0; i < 5; i++) {
    const x = 29 + i * 17, y = 96 + bob;
    part(() => {
      poly([[x - 7, y - 3], [x + 7, y - 3], [x + 5, y + 9], [x - 5, y + 9]], sh(["#6c2c14", "#9c441c", "#c8602c", "#e8844c", "#f8ac78"], lc(x - 7, 15)));
      rect(x - 8, y - 6, 17, 4, sh(["#9c441c", "#e8844c", "#ffc498"], lc(x - 8, 17)));
    }, O);
    const sw = Math.round(wave(t, 24, i * 1.3) * 2);
    part(() => {
      for (const [a, b] of [[-6, -9], [6, -10], [0, -8], [-3, -13], [4, -14]]) { ball(x + a, y + b, 5, 3.2, ["#0c3c1c", "#1c6430", "#2c8c44", "#4cb45c", "#8cdc84"]); line(x + a - 3, y + b, x + a + 2, y + b - 1, "#8cdc84"); }
    }, "#0c3020");
    part(() => {
      for (const [a, b] of [[-5, -16], [5, -15], [0, -22 - (i % 2) * 4]]) {
        const fx = x + a + sw, fy = y + b;
        line(x + a * 0.5, y - 9, fx, fy, "#2c8c44");
        for (let k = 0; k < 5; k++) { const an = k * TAU / 5 - 1.57; ball(fx + Math.cos(an) * 3, fy + Math.sin(an) * 3, 3, 3, ["#7c0814", "#b01424", "#e02c38", "#fc5458", "#ff9c94"]); }
        oval(fx, fy, 1.5, 1.5, "#ffd848"); px(fx - 1, fy - 1, "#fff4a8");
      }
    }, "#500410");
  }
  stamp(keep("hull", () => {
    part(() => {
      poly([[13, 103], [152, 103], [141, 129], [28, 129]], tex(wood.slice(1, 7), lv(102, 34), 0.25, 0.3));
      rect(13, 103, 140, 6, sh(wood.slice(4), lc(13, 140))); line(14, 103, 151, 103, "#ffc888"); line(15, 109, 150, 109, wood[1], 2);
      for (const y of [115, 122]) { line(20, y, 147, y, wood[0]); line(21, y + 1, 146, y + 1, wood[5]); }
      for (let x = 31; x < 142; x += 17) { ball(x, 112, 2.5, 2.5, ["#7c5410", "#c89820", "#f4cc44", "#fff0a0"]); line(x + 8, 116, x + 8, 121, wood[0]); }
      line(24, 127, 144, 127, "#245478", 3);
    }, O);
  }, null), 0, bob);
  const water = ["#14507c", "#1c6ca0", "#30a0d0", "#6cc8ec", "#b4e8fc"];
  for (let r = 0; r < 4; r++) {
    const y = 133 + r * 4, off = (t / 48 * 36 * (r % 2 ? 1 : -1) + 72) % 36;
    for (let x = -36; x < 164; x += 36) {
      const a = Math.round(x + off + r * 11);
      if (a > 13 && a < 128) { trail([[a, y], [a + 5, y + 2], [a + 15, y + 2], [a + 20, y]], water[r % 3 + 1], r === 0 ? 2 : 1); line(a + 5, y + 1, a + 13, y + 1, water[4]); }
    }
  }
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 48);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return canal_lock_barge_hi;
},
function(){
const party_morale_banner_hi = (() => {
// Pixel Grove #6239 士気が上がる軍旗マーク　12fps・36コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const O = "#3a1008";
  const gold = ["#6c3c04", "#9c5c08", "#c88410", "#f0b020", "#ffd848", "#fff09c", "#fffce0"];
  const red = ["#3c040c", "#5c0814", "#84101e", "#ac1c2c", "#d42c38", "#f04c48", "#ff7c68", "#ffac94"];
  part(() => { const side = lc(46, 9); rect(46, 30, 9, 108, tex(["#3c200c", "#5c3414", "#7c4c20", "#a06c30", "#c49048", "#e4b870"], (x, y) => side(x, y), 0.25, 0.6)); for (let y = 44; y < 130; y += 19) line(48, y, 51, y + 10, "#3c200c"); }, "#24100a");
  part(() => { ball(50, 25, 9, 9, gold); poly([[45, 17], [50, 7], [55, 17]], sh(gold.slice(1), lc(45, 11))); rect(45, 33, 11, 3, sh(gold, lc(45, 11))); }, O);
  part(() => { oval(50, 141, 23, 7, sh(gold, lv(132, 20))); oval(50, 138, 14, 3.5, sh(gold.slice(2), lc(36, 28))); }, O);
  part(() => {
    for (let x = 55; x <= 123; x++) {
      const k = (x - 55) / 68, ang = k * 5 - t / 36 * TAU * 2;
      const off = Math.round(Math.sin(ang) * 7 * k), half = 31 * (1 - k) + 2, slope = Math.cos(ang);
      const top = Math.round(63 - half + off), bot = Math.round(63 + half + off);
      for (let y = top; y <= bot; y++) {
        const v = 0.55 + slope * 0.3 - (y - top) / (bot - top + 1) * 0.18 + (x < 58 ? -0.25 : 0);
        px(x, y, y - top < 2 ? gold[5] : y - top < 5 ? gold[3] : bot - y < 2 ? gold[2] : bot - y < 4 ? gold[4] : red[clamp(Math.floor(v * 8 + (bay(x, y) - 0.5) * 0.9), 0, 7)]);
      }
    }
    const o = Math.round(Math.sin(1.4 - t / 36 * TAU * 2) * 3);
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 6 : 14; pts.push([74 + Math.cos(a) * r, 63 + o + Math.sin(a) * r]); }
    poly(pts, sh(gold.slice(2), ld(66, 52, 84, 76)));
    trail([...pts, pts[0]], gold[1]);
    ball(74, 63 + o, 3.5, 3.5, red.slice(2));
  }, O);
  for (const [x, lag, base] of [[30, 0, 122], [134, 18, 122], [104, 9, 128]]) {
    const p = ((t + lag) % 36) / 36, y = Math.round(base - p * 30);
    part(() => {
      const pts = [[x, y - 19], [x + 15, y - 3], [x + 7, y - 3], [x + 7, y + 14], [x - 7, y + 14], [x - 7, y - 3], [x - 15, y - 3]];
      poly(pts, sh(gold.slice(2), (i, j) => clamp(0.85 - (j - y + 19) / 50 + (i < x ? 0.15 : -0.2))));
      trail([[x - 12, y - 4], [x, y - 17]], gold[6], 2); line(x - 5, y - 2, x - 5, y + 11, gold[6], 2);
      line(x + 6, y - 2, x + 6, y + 13, gold[2], 2);
    }, "#6c3404");
    for (let i = 0; i < 6; i++) { px(x - 4, y + 18 + i, i < 3 ? gold[4] : gold[2]); if (i < 4) px(x + 4, y + 20 + i, gold[3]); }
  }
  if (t % 18 < 10) spark(128, 26, t % 18 < 5 ? 7 : 4, "#ffc820");
  if ((t + 9) % 18 < 8) spark(73, 20, 3, "#ffc820");
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 36);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return party_morale_banner_hi;
},
function(){
const alpine_cheese_chalet_hi = (() => {
// Pixel Grove #6240 アルプスのチーズ工房小屋　12fps・48コマ
const N = 164;
const K = "#251728";
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
const TAU = Math.PI * 2;
const memo = {};
const kept = {};
const pool = [];
let g = new Uint32Array(N * N);
let B = [N, N, -1, -1];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: 色文字列 / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null || c === undefined) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
}
function rect(x, y, w, h, c) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
}
function oval(cx, cy, rx, ry, c) {
  const a = rx + 0.35, b = ry + 0.35;
  for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
    const q = (y - cy) / b;
    const s = a * Math.sqrt(Math.max(0, 1 - q * q));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function poly(pts, c) {
  let lo = 1e9, hi = -1e9;
  for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    else if (w === 2) rect(Math.round(x - 0.5), Math.round(y - 0.5), 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function rim(k, th = 1) {
  const v = col(k);
  for (let s = 0; s < th; s++) {
    if (B[2] < 0) return;
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) add.push(i);
      }
    }
    for (const i of add) { g[i] = v; mark(i % N, (i / N) | 0); }
  }
}
function make(fn, k, th, buf) {
  const base = g, box0 = B;
  g = buf || new Uint32Array(N * N);
  B = [N, N, -1, -1];
  fn();
  if (k) rim(k, th);
  const layer = { d: g, b: B };
  g = base; B = box0;
  return layer;
}
function stamp(L, dx = 0, dy = 0) {
  const b = L.b;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0]; x <= b[2]; x++) {
      const v = L.d[y * N + x];
      const tx = x + dx, ty = y + dy;
      if (v && tx >= 1 && ty >= 1 && tx <= N - 2 && ty <= N - 2) { g[ty * N + tx] = v; mark(tx, ty); }
    }
  }
}
function part(fn, k, th) {
  const L = make(fn, k, th, pool.pop());
  stamp(L);
  for (let y = L.b[1]; y <= L.b[3]; y++) L.d.fill(0, y * N + L.b[0], y * N + L.b[2] + 1);
  pool.push(L.d);
}
function keep(id, fn, k, th) { return kept[id] || (kept[id] = make(fn, k, th)); }
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function rot(x, y, cx, cy, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
}
// 階調塗り（ramp は暗→明）
function sh(ramp, f, d = 0.7) {
  return (x, y) => ramp[clamp(Math.floor(f(x, y) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
function lb(cx, cy, rx, ry) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.2 + 0.8 * (-0.48 * u - 0.58 * v + 0.66 * w));
  };
}
function lc(x0, w) {
  return (x) => {
    const u = clamp((x - x0) / Math.max(1, w - 1) * 2 - 1, -1, 1);
    return clamp(0.18 + 0.82 * (-0.55 * u + 0.75 * Math.sqrt(1 - u * u)));
  };
}
function lv(y0, h) { return (x, y) => clamp(1 - (y - y0) / h); }
function ld(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, m = dx * dx + dy * dy;
  return (x, y) => clamp(1 - ((x - x0) * dx + (y - y0) * dy) / m);
}
function ball(cx, cy, rx, ry, ramp) { oval(cx, cy, rx, ry, sh(ramp, lb(cx, cy, rx, ry))); }
function tube(x, y, w, h, ramp) { rect(x, y, w, h, sh(ramp, lc(Math.round(x), Math.round(w)))); }
function spark(x, y, r, c) {
  x = Math.round(x); y = Math.round(y);
  for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
  if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x - 1, y + 1, c); px(x + 1, y - 1, c); }
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// むら・粒を混ぜた階調塗り
function tex(ramp, f, amt = 0.2, scale = 0.2, d = 0.6) {
  return (x, y) => ramp[clamp(Math.floor((f(x, y) + (noise(x * scale, y * scale) - 0.5) * amt) * ramp.length + (bay(x, y) - 0.5) * d), 0, ramp.length - 1)];
}
const scene = (t) => {
  const O = "#2a140c";
  const wood = ["#2c1408", "#48220c", "#683414", "#8a4a20", "#ac662e", "#ca8844", "#e4ac68"];
  const stone = ["#3c3e50", "#56596c", "#72768a", "#9296a8", "#b4b8c6", "#d6d9e2"];
  const snow = ["#8ca4cc", "#b8cce8", "#dcecfc", "#ffffff"];
  const cheese = ["#8c5408", "#bc800c", "#e4a818", "#fccc30", "#ffe464", "#fff4a4"];
  for (let i = 0; i < 4; i++) {
    const p = ((t + i * 12) % 48) / 48, x = 101 + Math.round(wave(p, 1, i) * 3) + p * 18, y = 35 - p * 20;
    part(() => { ball(x, y, 3 + p * 6, 2.5 + p * 4.5, ["#c0bcd0", "#dcd8e6", "#f4f2f8", "#ffffff"]); }, "#8880a0");
  }
  stamp(keep("house", () => {
    part(() => {
      rect(92, 38, 18, 34, "#56596c");
      for (let r = 0; r < 6; r++) for (let i = 0; i < 3; i++) { const x = 92 + i * 7 - (r % 2) * 3; rect(Math.max(92, x), 39 + r * 6, Math.min(6, 110 - Math.max(92, x)), 5, stone[2 + (r + i) % 3]); }
      rect(89, 36, 24, 5, sh(stone, lc(89, 24))); rect(90, 33, 22, 4, sh(snow, lc(90, 22)));
    }, O);
    part(() => {
      rect(29, 108, 88, 32, "#3c3e50");
      for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
        const x = 29 + i * 13 - (r % 2) * 6, a = Math.max(30, x + 1), b = Math.min(115, x + 11), y = 110 + r * 7.6;
        if (b > a) { const k = 1 + Math.floor(hash(i, r) * 3); rect(a, y, b - a, 6, tex(stone.slice(k, k + 3), lv(y, 8), 0.3, 0.4)); line(a, y, b - 1, y, stone[k + 2]); }
      }
    }, O);
    part(() => {
      const plank = (x, y) => { if (y % 8 === 0) return wood[1]; if (y % 8 === 1) return wood[5]; const v = 0.6 - (x - 73) / 220 + (noise(x * 0.07, y * 0.6) - 0.5) * 0.4 - (y < 66 + Math.abs(x - 73) * 0.6 ? 0.25 : 0); return wood[clamp(Math.floor(v * 7 + (bay(x, y) - 0.5) * 0.5), 1, 6)]; };
      poly([[32, 76], [73, 48], [114, 76], [114, 108], [32, 108]], plank);
      rect(32, 104, 83, 4, wood[2]);
      rect(62, 82, 23, 26, wood[1]); rect(65, 85, 17, 23, sh(wood.slice(1, 6), lc(62, 24))); for (let x = 70; x < 82; x += 5) line(x, 86, x, 106, wood[1]); ball(78, 97, 2, 2, cheese.slice(1));
      for (const x of [39, 92]) {
        rect(x, 79, 17, 18, wood[1]); rect(x + 2, 81, 13, 14, sh(["#e89c20", "#fcc438", "#ffe070", "#fff6c0"], ld(x + 14, 94, x + 2, 82)));
        line(x + 8, 81, x + 8, 94, wood[2]); line(x + 2, 87, x + 14, 87, wood[2]);
        rect(x - 3, 96, 23, 4, wood[5]); line(x - 3, 99, x + 19, 99, wood[2]);
        for (let i = 0; i < 6; i++) { ball(x + i * 3.6, 95, 2, 2, ["#8c1424", "#d02c3c", "#ff7080"]); }
      }
      oval(73, 65, 8, 8, wood[1]); oval(73, 65, 6, 6, sh(["#fcc438", "#ffe070", "#fff6c0"], lb(71, 63, 8, 8))); line(73, 59, 73, 71, wood[2]); line(67, 65, 79, 65, wood[2]);
    }, O);
    part(() => {
      const roof = [[11, 81], [73, 34], [135, 81], [131, 91], [73, 49], [16, 91]];
      poly(roof, (x, y) => { const row = Math.floor((y - Math.abs(x - 73) * 0.76) / 5); const edge = (x + row * 4) % 9 === 0 || (y - Math.floor(Math.abs(x - 73) * 0.76)) % 5 === 0; return edge ? wood[0] : wood[clamp((x < 73 ? 4 : 2) + (hash(Math.floor((x + row * 4) / 9), row) > 0.6 ? 1 : 0), 0, 6)]; });
      trail([[13, 80], [73, 36], [133, 80]], sh(snow, (x, y) => clamp(1 - ((y - 34) % 9) / 12)), 7);
      for (let i = 0; i < 16; i++) { const x = 17 + i * 7.5, y = x < 73 ? 83 - (x - 11) * 0.76 : 36 + (x - 73) * 0.76; line(x, y, x, y + 2 + (i * 5) % 5, "#dcecfc", 2); }
    }, O);
  }, null));
  part(() => { tube(122, 124, 7, 18, wood.slice(1, 6)); rect(113, 141, 25, 4, sh(wood.slice(1), lc(113, 25))); oval(125, 123, 24, 7, sh(wood, lv(116, 15))); oval(125, 121, 21, 4.5, wood[5]); }, O);
  part(() => {
    rect(109, 104, 35, 14, sh(cheese.slice(0, 5), lc(109, 36))); oval(126, 118, 17, 4.5, sh(cheese.slice(0, 5), lc(109, 36)));
    oval(126, 104, 17, 5.5, sh(cheese.slice(3), ld(112, 100, 142, 109)));
    for (const [x, y, r] of [[115, 112, 3], [130, 115, 3.5], [139, 110, 2], [120, 104, 2.2], [133, 102, 1.6], [123, 118, 1.5]]) { oval(x, y, r, r * 0.75, cheese[1]); oval(x + 0.5, y + 0.8, r - 1, r * 0.75 - 1, cheese[2]); }
    line(110, 109, 110, 116, cheese[5]);
  }, "#5c3404");
  if (t % 24 < 8) spark(140, 92, t % 24 < 4 ? 5 : 3, "#ffc820");
};
return function(frame = 0) {
  g.fill(0);
  B = [N, N, -1, -1];
  scene(frame % 48);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return alpine_cheese_chalet_hi;
}
]);
