window.pixelBatch("6231-mono",[
function(){
const wooden_balancing_moon_mono = (() => {
// Pixel Grove #6231 お月さまバランス積み木　12fps・48コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const a = wave(t, 48) * 0.17, shift = Math.round(a * 22);
  const P = (x, y) => { const r = rot(x, y, 78, 129, a); return [r[0] + shift, r[1]]; };
  const q = (pts, c) => poly(pts.map(p => P(p[0], p[1])), c);
  const ln = (x0, y0, x1, y1, c, w) => { const m = P(x0, y0), n = P(x1, y1); line(m[0], m[1], n[0], n[1], c, w); };
  const block = (x, y, w, h, fill, deco) => part(() => {
    q([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill(x, w));
    if (deco) deco();
    const m = P(x + w / 2, y); oval(m[0], m[1], w / 2, 4, K); oval(m[0], m[1], w / 2 - 1.5, 2.6, W);
  }, K, 2);
  block(40, 79, 21, 32, (x, w) => tone((i, j) => 0.45 + 0.4 * clamp((i - x) / w)), () => { for (const y of [88, 100]) ln(40, y, 61, y, W, 3); });
  block(65, 66, 23, 46, (x, w) => shade(lc(x, w), 0.55, 1), () => { for (let y = 76; y < 108; y += 10) { const m = P(73, y); oval(m[0], m[1], 2.5, 2.5, W); } ln(68, 70, 68, 108, W, 2); });
  block(92, 85, 23, 26, (x, w) => shade(lc(x, w), 0, 0.5), () => { for (let x = 96; x < 113; x += 5) ln(x, 89, x - 3, 110, K, 1); });
  block(68, 41, 18, 25, (x, w) => shade(lc(x, w), 0, 0.7), () => { ln(68, 52, 86, 52, K, 3); ln(68, 57, 86, 57, K, 1); });
  block(96, 66, 15, 19, () => hatch(5, 1, 2), null);
  part(() => {
    const pts = [];
    for (let i = 0; i <= 24; i++) { const k = i / 24, x = 28 + 100 * k; pts.push([x, 90 + Math.sin(k * Math.PI) * 20]); }
    for (let i = 24; i >= 0; i--) { const k = i / 24, x = 28 + 100 * k; pts.push([x, 90 + Math.sin(k * Math.PI) * 44]); }
    q(pts, tone((x, y) => y > 122 ? 0.42 : y > 115 ? 0.2 : 0.02));
    for (let j = 0; j < 3; j++) {
      let prev = null;
      for (let i = 2; i <= 22; i++) {
        const k = i / 24, p = [28 + 100 * k, 90 + Math.sin(k * Math.PI) * (26 + j * 6) + (i % 3 === j % 3 ? 1 : 0)];
        if (prev && (i + j * 4) % 11 > 1) ln(prev[0], prev[1], p[0], p[1], K, 1);
        prev = p;
      }
    }
    for (const [x, y] of [[52, 116], [101, 119]]) { const m = P(x, y); oval(m[0], m[1], 5, 2.5, K); oval(m[0], m[1], 2, 1, W); }
  }, K, 3);
  if (t % 24 < 8) star(130, 36, t % 24 < 4 ? 6 : 4);
  if ((t + 12) % 24 < 8) star(27, 55, (t + 12) % 24 < 4 ? 6 : 4);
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
return wooden_balancing_moon_mono;
},
function(){
const ice_figure_spin_mono = (() => {
// Pixel Grove #6232 フィギュアスケートのスピン　12fps・24コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const ph = Math.floor(t / 3) % 4;
  part(() => { oval(78, 134, 58, 9, tone((x, y) => y > 138 ? 0.3 : y % 4 === 0 && (x + y * 3) % 29 < 11 ? 0.9 : 0.04)); }, K, 2);
  for (let i = 0; i < 3; i++) {
    const a0 = t / 24 * TAU * 2 + i * TAU / 3;
    for (let k = 0; k < 24; k++) {
      const a = a0 - k * 0.075, x = 78 + Math.cos(a) * (43 + i * 5), y = 125 + Math.sin(a) * 11 - k * 0.8 - i * 5;
      if (Math.sin(a) < 0.2) rect(x, y, k < 8 ? 3 : k < 16 ? 2 : 1, k < 8 ? 2 : 1, K);
    }
  }
  const skinT = tone(0.06);
  const d = [1, 0.3, -1, -0.3][ph];
  part(() => { trail([[78, 90], [78 + d * 20, 99], [78 + d * 36, 90]], skinT, 8); trail([[78 + d * 35, 90], [78 + d * 45, 85]], W, 7); line(78 + d * 38, 95, 78 + d * 50, 88, K, 2); }, K, 2);
  part(() => { trail([[76, 90], [77, 107], [78, 122]], skinT, 9); rect(72, 117, 12, 11, W); line(74, 120, 80, 120, K); line(74, 123, 80, 123, K); rect(73, 129, 2, 3, K); rect(83, 129, 2, 3, K); line(69, 132, 90, 132, K, 2); }, K, 2);
  const arm = [44, 21, 44, 21][ph], hy = ph % 2 ? 38 : 48;
  part(() => {
    trail([[70, 57], [78 - arm * 0.65, 55], [78 - arm, hy]], skinT, 6);
    trail([[86, 57], [78 + arm * 0.65, 55], [78 + arm, ph % 2 ? 38 : 60]], skinT, 6);
    oval(78 - arm, hy, 4, 3, W); oval(78 + arm, ph % 2 ? 38 : 60, 4, 3, W);
  }, K, 2);
  const fl = [30, 23, 30, 25][ph];
  part(() => {
    poly([[69, 52], [87, 52], [85, 73], [78 + fl, 97], [87, 92], [78, 100], [69, 92], [78 - fl, 97], [71, 73]], (x, y) => {
      const d2 = y < 73 ? 0.55 + 0.3 * clamp((x - 74) / 14) : 0.4 + 0.45 * (((x - 78) * 30 / (y - 62) + 60 + ph * 3) % 9 > 5 ? 1 : 0);
      return bay(x, y) < d2 ? K : W;
    });
    line(71, 74, 85, 74, W, 3); line(71, 72, 85, 72, K);
    trail([[72, 53], [78, 60], [84, 53]], W, 2);
    for (let i = 0; i < 9; i++) { const x = 78 - fl + 7 + (i * 11 + ph * 2) % (fl * 2 - 12), y = 82 + (i * 5) % 10; spark(x, y, 1, W); }
  }, K, 2);
  part(() => { rect(75, 46, 7, 8, skinT); }, K, 2);
  part(() => {
    oval(78, 35, 14, 15, shade(lb(78, 35, 17, 18), 0, 0.3));
    const hair = shade(lb(74, 25, 18, 16), 0.65, 1);
    oval(78, 25, 15, 8, hair);
    if (ph === 2) { oval(78, 34, 14, 14, hair); }
    if (ph === 1) oval(70, 33, 9, 14, hair);
    if (ph === 3) oval(86, 33, 9, 14, hair);
    oval(78, 14, 7, 6, hair);
    line(73, 14, 80, 11, W); trail([[68, 27], [73, 21], [80, 20]], W);
  }, K, 2);
  if (ph === 0) { rect(71, 35, 3, 4, K); rect(83, 35, 3, 4, K); px(71, 35, W); px(83, 35, W); trail([[75, 43], [78, 45], [81, 43]], K); }
  if (ph === 1) { rect(84, 35, 3, 4, K); line(86, 44, 89, 43, K); }
  if (ph === 3) { rect(70, 35, 3, 4, K); line(67, 43, 70, 44, K); }
  for (let i = 0; i < 12; i++) {
    const p = ((t + i * 2) % 24) / 24, side = i % 2 ? 1 : -1;
    const x = 78 + side * (15 + p * 40 + (i % 3) * 4), y = 126 - Math.sin(p * Math.PI) * (14 + i * 2.4);
    if (i % 3 === 0) spark(x, y, p < 0.6 ? 3 : 1, K); else rect(x, y, 2, 2, K);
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
return ice_figure_spin_mono;
},
function(){
const lacquer_kokeshi_pair_mono = (() => {
// Pixel Grove #6233 塗り漆の夫婦こけし　12fps・48コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const s = wave(t, 48);
  const doll = (cx, base, k, black, lean) => {
    const hw = Math.round(27 * k), top = Math.round(base - 60 * k);
    const ground = black ? K : W, ink = black ? W : K;
    part(() => {
      poly([[cx - hw + 9, top], [cx + hw - 9, top], [cx + hw, top + 17], [cx + hw - 3, base], [cx - hw + 3, base], [cx - hw, top + 17]], black ? shade(lc(cx - hw, hw * 2 + 1), 0.72, 1) : shade(lc(cx - hw, hw * 2 + 1), 0, 0.7));
      line(cx - hw * 0.6, top + 17, cx - hw * 0.6, base - 14, W, 3);
      for (const [fx, fy, r] of [[-0.3, 0.38, 6], [0.42, 0.58, 7], [-0.22, 0.78, 5]]) {
        const x = Math.round(cx + fx * hw), y = Math.round(top + fy * (base - top));
        for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57, px0 = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k; oval(px0, py, 3.6 * k, 3.6 * k, ink); oval(px0, py, 2 * k, 2 * k, ground); }
        oval(x, y, 2, 2, ink);
      }
      line(cx - 10 * k, top + 1, cx, top + 14 * k, ink, 5); line(cx + 10 * k, top + 1, cx, top + 14 * k, ink, 5);
      line(cx - 8 * k, top + 1, cx, top + 11 * k, ground, 1); line(cx + 8 * k, top + 1, cx, top + 11 * k, ground, 1);
      rect(cx - hw + 3, base - 9, hw * 2 - 5, 5, ink);
      for (let x = cx - hw + 6; x < cx + hw - 5; x += 6) rect(x, base - 8, 3, 3, ground);
    }, K, 2);
    const hx = cx + lean, r = 25 * k, hy = Math.round(top - r + 4);
    part(() => {
      oval(hx, hy, r + 2, r, shade(lb(hx, hy, r + 6, r + 4), 0, 0.3));
      const hair = shade(lb(hx - r * 0.3, hy - r * 0.8, r * 1.3, r), 0.72, 1);
      for (let y = Math.round(hy - r); y < hy - r * 0.42; y++) { const w = (r + 2) * Math.sqrt(1 - ((y - hy) / r) ** 2); line(hx - w, y, hx + w, y, hair); }
      for (let x = hx - r; x < hx + r; x += 5) line(x, hy - r * 0.46, x + 1, hy - r * 0.34, K, 2);
      rect(hx - r - 1, hy - r * 0.5, 6 * k, r * 0.95, K); rect(hx + r - 6 * k + 2, hy - r * 0.5, 6 * k, r * 0.95, K);
      trail([[hx - r * 0.65, hy - r * 0.72], [hx - r * 0.35, hy - r * 0.9], [hx, hy - r * 0.94]], W, 2);
      const fx = hx + (black ? -r * 0.55 : r * 0.55), fy = hy - r * 0.74;
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6; oval(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 2, 2, W); }
      oval(fx, fy, 2, 2, K);
    }, K, 2);
    for (const d of [-1, 1]) {
      const ex = Math.round(hx + d * r * 0.38), ey = Math.round(hy + r * 0.14);
      trail([[ex - 4 * k, ey], [ex, ey - 2], [ex + 4 * k, ey]], K, 2);
      for (let i = -1; i <= 1; i++) line(ex + i * 3 * k - 1, ey + 8 * k + 2, ex + i * 3 * k + 1, ey + 8 * k, K);
    }
    px(hx, hy + r * 0.4, K);
    oval(hx, hy + r * 0.62, 3 * k, 2 * k, K);
  };
  const l = Math.round(s * 4);
  doll(54, 140, 1.1, false, l);
  doll(111, 140, 0.84, true, -l);
  const gt = t % 24;
  if (gt < 10) star(gt < 5 ? 30 : 119, gt < 5 ? 96 : 112, gt % 5 < 3 ? 6 : 4);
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
return lacquer_kokeshi_pair_mono;
},
function(){
const bamboo_pan_flute_double_mono = (() => {
// Pixel Grove #6234 二段のサンポーニャ笛　12fps・48コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const act = Math.floor(t / 4) % 12;
  const flute = (i) => ({ x: 20 + i * 9, len: 93 - i * 5 });
  stamp(keep("back", () => {
    part(() => {
      for (let i = 0; i < 12; i++) {
        const f = flute(i);
        part(() => { tube(f.x + 6, 41, 9, f.len - 9, [K, K, tone(0.6)(1, 0), K]); rect(f.x + 6, 41, 9, f.len - 9, tone(0.65)); rect(f.x + 8, 43, 2, f.len - 14, W); }, K, 1);
      }
    }, K, 2);
  }, null));
  for (let i = 0; i < 12; i++) {
    const f = flute(i), on = i === act;
    part(() => {
      rect(f.x, 50, 9, f.len - 5, on ? shade(lc(f.x, 9), 0, 0.2) : shade(lc(f.x, 9), 0.02, 0.75));
      oval(f.x + 4, 50, 4, 2.5, K); line(f.x + 2, 49, f.x + 6, 49, W);
      const ny = 50 + Math.floor(f.len * 0.74); line(f.x, ny, f.x + 8, ny, K, 2); line(f.x, ny + 2, f.x + 8, ny + 2, W);
      if (i % 3 === 0) line(f.x + 3, 55, f.x + 3, 63, K);
    }, K, 2);
  }
  part(() => {
    rect(17, 70, 115, 15, K);
    for (let x = 18; x < 132; x += 10) trail([[x, 80], [x + 5, 73], [x + 10, 80]], W, 2);
    line(17, 72, 131, 72, W); line(17, 83, 131, 83, W);
    for (let x = 17; x < 132; x++) { const y = Math.round(89 - (x - 17) * 0.02); rect(x, y, 1, 7, Math.floor(x / 6) % 2 ? W : tone(0.6)); }
  }, K, 2);
  const sw = Math.round(wave(t, 24) * 5);
  part(() => { trail([[122, 86], [128, 100], [127 + sw, 116]], K, 3); oval(127 + sw, 117, 4, 4, K); for (let i = -3; i <= 3; i += 2) line(127 + sw, 119, 127 + sw + i * 1.6, 130, K); px(126 + sw, 115, W); }, null);
  for (let k = 0; k < 4; k++) {
    const i = (act - k + 12) % 12, p = (t % 4 + k * 4) / 16;
    const f = flute(i), x = f.x + 4 + Math.round(wave(p, 1, i) * 7), y = 44 - p * 31;
    part(() => {
      const r = 5 - k * 0.8;
      oval(x, y, r, r - 0.5, K); oval(x, y, r - 2, r - 2.5, k < 2 ? W : K);
      line(x + r - 1, y, x + r - 1, y - 11 + k, K, 2); trail([[x + r, y - 11 + k], [x + r + 4, y - 7 + k]], K, 2);
    }, null);
    trail([[x - 9, y + 2], [x - 11, y - 1], [x - 9, y - 4]], K);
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
return bamboo_pan_flute_double_mono;
},
function(){
const glazed_ceramic_shard_mono = (() => {
// Pixel Grove #6235 青磁のひび釉薬タイル　12fps・36コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const shape = [[32, 41], [71, 20], [119, 30], [134, 69], [113, 119], [65, 131], [23, 94]];
  part(() => { poly(shape.map(p => [p[0] + 2, p[1] + 11]), tone((x, y) => 0.55 + 0.35 * clamp((x + y - 130) / 120) + (hash(x, y) > 0.93 ? -0.4 : 0))); }, K, 2);
  const sweep = t * 7 - 60;
  part(() => {
    poly(shape, (x, y) => {
      const b = lb(76, 72, 72, 66)(x, y);
      let d = 0.62 * Math.pow(1 - b, 1.2);
      const s = x + y * 0.6 - 30 - sweep;
      if (s > 0 && s < 20) d *= 0.15; else if (s > 26 && s < 33) d *= 0.4;
      if (s > 6 && s < 12) return W;
      return bay(x, y) < d ? K : W;
    });
    const cracks = [
      [[32, 56], [52, 62], [66, 47], [87, 52], [103, 41], [128, 50]], [[52, 62], [46, 84], [64, 96], [60, 128]],
      [[87, 52], [84, 74], [102, 84], [132, 77]], [[64, 96], [84, 74]], [[102, 84], [93, 103], [110, 119]],
      [[66, 47], [62, 27]], [[103, 41], [101, 27]], [[46, 84], [26, 89]], [[93, 103], [68, 112]], [[84, 74], [66, 70], [52, 62]], [[87, 52], [92, 34]]
    ];
    for (const c of cracks) trail(c, K, 1);
    for (const c of cracks.slice(0, 5)) trail(c.map(p => [p[0] + 2, p[1] + 2]), W, 1);
    trail([[36, 42], [71, 24], [116, 33]], W, 3);
    oval(48, 44, 8, 4, W); oval(60, 37, 2, 1.5, W);
  }, K, 3);
  for (let i = 0; i < 9; i++) { const x = 34 + i * 10, y = 124 + Math.round(Math.sin(i * 0.4) * 9) - (i > 5 ? (i - 5) * 8 : 0); line(x, y, x + 2, y + 3, W); }
  if (t >= 10 && t < 22) star(100, 62, t < 16 ? 9 : 5);
  if (t >= 22 && t < 32) star(50, 101, t < 27 ? 6 : 4);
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
return glazed_ceramic_shard_mono;
},
function(){
const wooden_trivet_expand_mono = (() => {
// Pixel Grove #6236 伸びる格子鍋敷き　12fps・36コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const e = 0.5 - 0.5 * Math.cos(t / 36 * TAU + 2);
  const dx = 17 + 20 * e, L = 45, h = Math.sqrt(L * L - dx * dx);
  const x0 = 78 - dx * 1.5, y0 = 78 - h;
  const node = (i, j) => [x0 + i * dx, y0 + j * h];
  const bar = (a, b, dark) => part(() => {
    line(a[0], a[1], b[0], b[1], dark ? tone(0.62) : tone(0.08), 9);
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n;
    for (const [o, from, to] of [[-2, 6, 0.55], [1, n * 0.4, 0.92], [2, 8, 0.3]]) line(a[0] + ux * from - uy * o, a[1] + uy * from + ux * o, a[0] + ux * n * to - uy * o, a[1] + uy * n * to + ux * o, dark ? K : tone(0.7));
    line(a[0] + uy * 3, a[1] - ux * 3, b[0] + uy * 3, b[1] - ux * 3, W);
  }, K, 2);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bar(node(i, j + 1), node(i + 1, j), true);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bar(node(i, j), node(i + 1, j + 1), false);
  for (let j = 0; j <= 2; j++) for (let i = 0; i <= 3; i++) {
    const n = node(i, j);
    part(() => {
      oval(n[0], n[1], 7, 7, shade(lb(n[0], n[1], 8, 8), 0, 0.85));
      oval(n[0], n[1], 2.5, 2.5, K); px(n[0] - 1, n[1] - 1, W);
      oval(n[0] - 3, n[1] - 3, 1, 1, W);
    }, K, 2);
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
return wooden_trivet_expand_mono;
},
function(){
const rune_shield_hex_mono = (() => {
// Pixel Grove #6237 浮かび上がる六角魔法盾　12fps・36コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const inn = seg(t, 0, 10) - seg(t, 30, 36);
  const beat = t >= 12 && t < 30 ? Math.floor((t - 12) / 3) % 2 : 0;
  const hexPts = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map(i => [cx + Math.cos(i * TAU / 6) * r, cy + Math.sin(i * TAU / 6) * r]);
  [[78, 51, 0, -12], [54, 94, -11, 9], [102, 94, 11, 9]].forEach(([x, y, ox, oy], n) => {
    const cx = x + ox * (1 - inn), cy = y + oy * (1 - inn);
    part(() => {
      poly(hexPts(cx, cy, 29), beat ? W : tone(0.3));
      trail([...hexPts(cx, cy, 25), hexPts(cx, cy, 25)[0]], K, 2);
      poly(hexPts(cx, cy, 22), tone((px0, py) => beat ? 0.45 + 0.2 * ((px0 + py) % 9 < 2) : clamp(0.55 + (py - cy) / 60 + (px0 - cx) / 90, 0.3, 0.92)));
      for (const p of hexPts(cx, cy, 27)) oval(p[0], p[1], 1.5, 1.5, K);
      const sets = [
        [[[0, -14], [0, 14]], [[0, -9], [10, -2], [0, 5]]],
        [[[-8, 12], [-8, -11], [8, 7], [8, -13]]],
        [[[0, -13], [0, 14]], [[-11, -11], [0, 0], [11, -11]]]
      ][n];
      for (const p of sets) trail(p.map(q => [cx + q[0], cy + q[1]]), K, 8);
      for (const p of sets) trail(p.map(q => [cx + q[0], cy + q[1]]), W, 4);
      line(cx - 17, cy - 8, cx - 11, cy - 18, W, 2);
    }, K, 3);
  });
  if (t >= 12 && t < 30) {
    const p = ((t - 12) % 9) / 9, r = 56 + p * 10;
    for (let i = 0; i < 96; i++) {
      if (i % 8 > 4) continue;
      const a = i * TAU / 96; rect(78 + Math.cos(a) * r, 78 + Math.sin(a) * r, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, K);
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5 + t / 36 * TAU;
    spark(78 + Math.cos(a) * 61, 78 + Math.sin(a) * 61, (t + i * 7) % 12 < 6 ? 4 : 2, K);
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
return rune_shield_hex_mono;
},
function(){
const canal_lock_barge_mono = (() => {
// Pixel Grove #6238 花を積んだ運河の木舟　12fps・48コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  const bob = Math.round(wave(t, 48) * 2);
  for (let i = 0; i < 4; i++) {
    const p = ((t + i * 12) % 48) / 48;
    const x = 97 + Math.round(wave(p, 1, i) * 4) + p * 16, y = 49 - p * 34;
    part(() => { oval(x, y + bob, 4 + p * 6, 4 + p * 4, W); oval(x + 2, y + 2 + bob, 2 + p * 3, 1 + p * 2, tone(0.3)); oval(x - 1, y - 1 + bob, 2 + p * 4, 2 + p * 3, W); }, K, 2);
  }
  stamp(keep("boat", () => {
    part(() => { rect(92, 57, 11, 19, tone(0.85)); rect(94, 58, 2, 16, W); rect(89, 53, 17, 6, K); rect(91, 55, 13, 1, W); }, K, 2);
    part(() => {
      rect(103, 72, 29, 29, shade(lc(103, 40), 0, 0.5));
      for (let x = 108; x < 131; x += 6) line(x, 73, x, 99, K);
      rect(111, 79, 14, 13, K); rect(113, 81, 4, 4, W); rect(119, 81, 4, 4, W); rect(113, 87, 4, 3, W); rect(119, 87, 4, 3, W);
      poly([[98, 73], [103, 65], [134, 65], [139, 73]], tone(0.75)); for (let x = 106; x < 136; x += 7) line(x, 66, x - 3, 72, W);
    }, K, 2);
  }, null), 0, bob);
  for (let i = 0; i < 5; i++) {
    const x = 26 + i * 16.5, y = 91 + bob;
    part(() => { poly([[x - 7, y - 3], [x + 7, y - 3], [x + 5, y + 9], [x - 5, y + 9]], shade(lc(x - 7, 15), 0.2, 0.85)); rect(x - 8, y - 6, 17, 4, W); line(x - 7, y - 4, x + 7, y - 4, K); }, K, 2);
    const sw = Math.round(wave(t, 24, i * 1.3) * 2);
    part(() => {
      for (const [a, b] of [[-6, -9], [6, -10], [0, -8]]) { oval(x + a, y + b, 5, 3, tone(0.8)); line(x + a - 3, y + b, x + a + 2, y + b - 1, W); }
      for (const [a, b] of [[-5, -15], [5, -14], [0, -21 - (i % 2) * 4]]) {
        const fx = x + a + sw, fy = y + b;
        line(x, y - 6, fx, fy, K, 2);
        for (let k = 0; k < 5; k++) { const an = k * TAU / 5 - 1.57; oval(fx + Math.cos(an) * 3, fy + Math.sin(an) * 3, 2.6, 2.6, W); }
        for (let k = 0; k < 5; k++) { const an = k * TAU / 5 - 0.94; line(fx, fy, fx + Math.cos(an) * 4, fy + Math.sin(an) * 4, K); }
        oval(fx, fy, 1.5, 1.5, K);
      }
    }, K, 1);
  }
  stamp(keep("hull", () => {
    part(() => {
      poly([[12, 98], [145, 98], [135, 122], [27, 122]], tone((x, y) => 0.55 + 0.3 * (y - 98) / 24));
      rect(12, 98, 134, 6, W); line(14, 101, 143, 101, tone(0.4));
      for (const y of [109, 115]) { line(19, y, 140, y, K, 2); line(20, y + 2, 139, y + 2, W); }
      for (let x = 30; x < 135; x += 17) { oval(x, 106, 2, 2, W); px(x + 1, 107, K); line(x + 8, 109, x + 8, 114, K); }
    }, K, 2);
  }, null), 0, bob);
  for (let r = 0; r < 3; r++) {
    const y = 127 + r * 6, off = (t / 48 * 36 * (r % 2 ? 1 : -1) + 72) % 36;
    for (let x = -36; x < 156; x += 36) {
      const a = Math.round(x + off + r * 11);
      if (a > 12 && a < 122) { trail([[a, y], [a + 5, y + 2], [a + 14, y + 2], [a + 19, y]], K, r === 0 ? 3 : 2); }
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
return canal_lock_barge_mono;
},
function(){
const party_morale_banner_mono = (() => {
// Pixel Grove #6239 士気が上がる軍旗マーク　12fps・36コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  part(() => { rect(44, 28, 9, 105, shade(lc(44, 9), 0, 0.8)); for (let y = 40; y < 126; y += 17) line(46, y, 49, y + 9, K); }, K, 2);
  part(() => { oval(48, 23, 9, 9, shade(lb(48, 23, 10, 10), 0, 0.85)); poly([[43, 16], [48, 7], [53, 16]], tone(0.3)); line(48, 10, 48, 15, W); oval(45, 19, 2, 2, W); }, K, 2);
  part(() => { oval(48, 136, 22, 6, shade(lv(130, 14), 0, 0.85)); line(34, 133, 62, 133, W, 2); }, K, 2);
  part(() => {
    for (let x = 53; x <= 118; x++) {
      const k = (x - 53) / 65, ang = k * 5 - t / 36 * TAU * 2;
      const off = Math.round(Math.sin(ang) * 7 * k), half = 30 * (1 - k) + 2, slope = Math.cos(ang);
      const dens = slope > 0.45 ? 0.3 : slope < -0.45 ? 0.95 : 0.65;
      for (let y = Math.round(60 - half + off); y < 60 + half + off; y++) {
        const edge = y - (60 - half + off), low = 60 + half + off - y;
        px(x, y, edge < 2 ? K : edge < 6 ? W : low < 5 ? (x % 4 < 2 ? K : W) : tone(dens));
      }
    }
    const o = Math.round(Math.sin(1.4 - t / 36 * TAU * 2) * 3);
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 5 : 13; pts.push([71 + Math.cos(a) * r, 60 + o + Math.sin(a) * r]); }
    poly(pts, W); trail([...pts, pts[0]], K, 2);
  }, K, 2);
  for (const [x, lag] of [[31, 0], [124, 18], [99, 9]]) {
    const p = ((t + lag) % 36) / 36, y = Math.round((x === 99 ? 120 : 114) - p * 28);
    part(() => {
      poly([[x, y - 18], [x + 14, y - 3], [x + 6, y - 3], [x + 6, y + 13], [x - 6, y + 13], [x - 6, y - 3], [x - 14, y - 3]], tone((i, j) => i < x ? 0.02 : 0.4));
      line(x, y - 14, x, y + 11, K);
    }, K, 3);
    line(x - 3, y + 18, x - 3, y + 21, K, 2); line(x + 3, y + 18, x + 3, y + 23, K, 2);
  }
  if (t % 18 < 10) star(125, 24, t % 18 < 5 ? 8 : 5);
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
return party_morale_banner_mono;
},
function(){
const alpine_cheese_chalet_mono = (() => {
// Pixel Grove #6240 アルプスのチーズ工房小屋　12fps・48コマ
const N = 156;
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
const K = "#10101a", W = "#fffffb";
// d: 黒の密度 0..1（数値か関数）
function tone(d) {
  return (x, y) => (typeof d === "function" ? d(x, y) : d) > bay(x, y) ? K : W;
}
function shade(f, lo = 0, hi = 0.75) { return tone((x, y) => lo + (hi - lo) * Math.pow(1 - f(x, y), 1.3)); }
function hatch(p, s = 1, w = 1) { return (x, y) => (((x + s * y) % p) + p) % p < w ? K : W; }
function star(x, y, r) {
  spark(x, y, r + 1, K); spark(x - 1, y, r, K); spark(x + 1, y, r, K); spark(x, y - 1, r, K); spark(x, y + 1, r, K);
  spark(x, y, r - 1, W);
}
const scene = (t) => {
  for (let i = 0; i < 3; i++) {
    const p = ((t + i * 16) % 48) / 48, x = 96 + Math.round(wave(p, 1, i) * 3) + p * 16, y = 33 - p * 19;
    part(() => { const r = 3 + p * 5; oval(x, y, r, r * 0.8, W); oval(x + 2, y + 2, r * 0.5, r * 0.3, tone(0.3)); }, K, 2);
  }
  stamp(keep("house", () => {
    part(() => { rect(88, 36, 16, 32, tone(0.45)); for (let y = 40; y < 66; y += 5) { line(88, y, 103, y, K); line(92 + (y % 2) * 6, y, 92 + (y % 2) * 6, y + 5, K); } rect(85, 34, 22, 5, W); line(85, 38, 106, 38, K); }, K, 2);
    part(() => {
      rect(27, 103, 84, 30, K);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
        const x = 27 + i * 14 - (r % 2) * 7, a = Math.max(29, x + 1), b = Math.min(108, x + 12), y = 105 + r * 9.5;
        if (b > a) { rect(a, y, b - a, 8, tone((i + r) % 3 === 0 ? 0.4 : 0.14)); line(a, y, b - 1, y, W); }
      }
    }, K, 2);
    part(() => {
      poly([[30, 72], [69, 45], [108, 72], [108, 102], [30, 102]], tone((x, y) => y % 8 === 0 ? 1 : y % 8 === 1 ? 0 : 0.5 + (x > 69 ? 0.2 : 0)));
      rect(59, 79, 21, 23, K); rect(62, 82, 15, 20, tone(0.7)); line(69, 82, 69, 101, K); oval(73, 92, 2, 2, W);
      for (const x of [37, 88]) { rect(x, 76, 15, 16, K); rect(x + 2, 78, 11, 12, W); rect(x + 7, 78, 1, 12, K); rect(x + 2, 84, 11, 1, K); rect(x - 2, 92, 19, 4, W); line(x - 2, 95, x + 16, 95, K); }
      oval(69, 62, 6, 6, K); oval(69, 62, 4, 4, W); line(69, 58, 69, 66, K); line(65, 62, 73, 62, K);
    }, K, 2);
    part(() => {
      const roof = [[10, 77], [69, 32], [128, 77], [124, 86], [69, 46], [15, 86]];
      poly(roof, (x, y) => (y + Math.floor(x / 7) * 3) % 6 === 0 || (x % 7 === 0) ? W : K);
      trail([[12, 76], [69, 34], [126, 76]], W, 6);
      for (let i = 0; i < 14; i++) { const x = 16 + i * 8, y = x < 69 ? 77 - (x - 10) * 0.76 : 32 + (x - 69) * 0.76; line(x, y + 1, x, y + 4 + (i % 3), W, 2); }
    }, K, 2);
  }, null));
  part(() => { rect(117, 119, 6, 17, tone(0.7)); rect(108, 135, 24, 4, K); oval(120, 119, 22, 6, shade(lv(112, 14), 0, 0.7)); }, K, 2);
  part(() => {
    rect(105, 101, 33, 13, tone((x, y) => 0.15 + 0.5 * clamp((x - 112) / 26))); oval(121, 113, 16, 4, tone(0.4));
    oval(121, 101, 16, 5, W); line(105, 106, 137, 106, K);
    for (const [x, y, r] of [[112, 109, 2.5], [126, 111, 3], [134, 108, 1.5], [116, 101, 2], [128, 100, 1.5]]) { oval(x, y, r, r * 0.8, K); px(x + 1, y + 1, W); }
  }, K, 2);
  if (t % 24 < 8) star(135, 89, t % 24 < 4 ? 6 : 4);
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
return alpine_cheese_chalet_mono;
}
]);
