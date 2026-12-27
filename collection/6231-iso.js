window.pixelBatch("6231-iso",[
function(){
const wooden_balancing_moon_iso = (() => {
// Pixel Grove #6231 お月さまバランス積み木　12fps・48コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const a = wave(t, 48) * 0.17, shift = Math.round(a * 8);
  const S = (x, y) => { const r = rot(x, y, 40, 60, a); return [r[0] + shift, r[1]]; };
  const outline = [];
  for (let i = 0; i <= 14; i++) { const k = i / 14; outline.push([13 + 50 * k, 33 + 14 * k + Math.sin(k * Math.PI) * 6]); }
  const under = [];
  for (let i = 14; i >= 0; i--) { const k = i / 14; under.push([13 + 50 * k, 33 + 14 * k + Math.sin(k * Math.PI) * 22]); }
  const move = (pts, dx, dy) => pts.map(p => S(p[0] + dx, p[1] + dy));
  part(() => { cube(-18, -12, -28, 36, 24, 3, "#c9d2e4", "#8f9ab4", "#727d98"); }, K);
  part(() => {
    const front = [...outline, ...under];
    for (let d = 7; d >= 1; d--) poly(move(front, d, -d / 2), d > 5 ? "#8a520c" : "#c28014");
    poly(move([...outline, ...outline.map(p => [p[0] + 8, p[1] - 4]).reverse()], 0, 0), "#fff3a8");
    poly(move(front, 0, 0), sh(["#b36d14", "#dd9a1e", "#ffc531", "#ffe26a"], ld(14, 34, 56, 68)));
    trail(move(outline, 0, 0), "#fff3a8");
    for (const [x, y] of [[26, 46], [44, 54], [54, 52]]) { const m = S(x, y); oval(m[0], m[1], 2, 1.5, "#dd9a1e"); }
  }, K);
  const block = (x, y, rx, h, c) => part(() => {
    const m = S(x, y);
    drum(m[0], m[1], rx, h, c, c[c.length - 1]);
    oval(m[0], m[1] - h, rx - 2, rx / 2 - 1, c[c.length - 2]);
  }, K);
  block(52, 39, 4, 9, ["#4a2070", "#6b2f8f", "#9d52c9", "#d29cf0"]);
  block(22, 39, 5, 11, ["#6c1020", "#9c1f34", "#e0434d", "#ff8a80"]);
  block(36, 44, 6, 17, ["#12346c", "#1c4f9c", "#2f80d8", "#7bc0ff"]);
  block(48, 48, 5, 10, ["#0f5030", "#1d7a48", "#35b366", "#8be3a4"]);
  block(36, 27, 4, 9, ["#8a4808", "#c26a10", "#f59b23", "#ffd070"]);
  if (t % 24 < 6) spark(62, 18, 2, "#ffd23e");
  if ((t + 12) % 24 < 6) spark(13, 22, 2, "#ffd23e");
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
return wooden_balancing_moon_iso;
},
function(){
const ice_figure_spin_iso = (() => {
// Pixel Grove #6232 フィギュアスケートのスピン　12fps・24コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const ph = Math.floor(t / 3) % 4;
  const skin = "#ffcfae", hair = "#6b3420", blue = ["#173f94", "#2466cc", "#3f97ec", "#8fd0ff"];
  part(() => {
    oval(40, 62, 27, 11, "#5c9cd0"); rect(13, 57, 55, 5, "#5c9cd0");
    oval(40, 57, 27, 11.5, sh(["#a8d4f0", "#d0ecfc", "#f2fcff"], ld(56, 70, 22, 48)));
  }, K);
  for (let i = 0; i < 3; i++) {
    const a0 = t / 24 * TAU * 2 + i * TAU / 3;
    for (let k = 0; k < 12; k++) {
      const an = a0 - k * 0.14, x = 40 + Math.cos(an) * (20 + i * 3), y = 58 + Math.sin(an) * (9 + i) - k * 0.4;
      rect(x, y, k < 4 ? 2 : 1, 1, "#4c9cdc");
    }
  }
  oval(40, 58, 6, 2.5, "#8cc4e8");
  const d = [[1, 0.5], [0.4, -0.6], [-1, -0.5], [-0.4, 0.6]][ph];
  part(() => { trail([[40, 40], [40 + d[0] * 10, 43 + d[1] * 5], [40 + d[0] * 17, 39 + d[1] * 8]], skin, 4); trail([[40 + d[0] * 16, 39 + d[1] * 8], [40 + d[0] * 21, 37 + d[1] * 10]], "#f4f6fb", 4); }, K);
  part(() => { rect(38, 40, 4, 15, skin); line(41, 40, 41, 54, "#d8987a"); rect(37, 52, 6, 5, "#f4f6fb"); line(35, 58, 46, 57, "#6c7894"); }, K);
  const arm = [[18, 8], [10, -6], [-18, -8], [-10, 6]][ph];
  part(() => { trail([[37, 27], [40 - arm[0] * 0.6, 26 - arm[1] * 0.4], [40 - arm[0], 25 - arm[1] * 0.7]], skin, 3); trail([[43, 27], [40 + arm[0] * 0.6, 26 + arm[1] * 0.4], [40 + arm[0], 25 + arm[1] * 0.7]], skin, 3); }, K);
  part(() => {
    oval(40, 40, 13, 6, blue[0]);
    poly([[36, 24], [44, 24], [43, 32], [53, 40], [27, 40], [37, 32]], sh(blue, lc(27, 27)));
    oval(40, 39, 12, 4.5, sh(blue, ld(30, 34, 52, 44)));
    for (let i = 0; i < 6; i++) { const an = t / 24 * TAU * 2 + i * TAU / 6; px(40 + Math.cos(an) * 10, 39 + Math.sin(an) * 3.5, "#eafaff"); }
    line(37, 32, 43, 32, "#cfeaff");
  }, K);
  part(() => {
    ball(40, 17, 6.5, 7, ["#c77f60", "#eaa883", skin, "#ffe6cf"]);
    oval(40, 12, 7, 3.5, hair);
    if (ph === 2) oval(40, 17, 6.5, 7, hair);
    if (ph === 1) rect(33, 13, 7, 9, hair);
    if (ph === 3) rect(41, 13, 7, 9, hair);
    oval(40, 8, 3, 2.5, hair);
  }, K);
  if (ph === 0) { rect(38, 17, 1, 2, K); rect(43, 17, 1, 2, K); px(41, 21, "#b8434e"); }
  if (ph === 1) rect(43, 17, 1, 2, K);
  if (ph === 3) rect(36, 17, 1, 2, K);
  for (let i = 0; i < 7; i++) {
    const p = ((t + i * 3) % 24) / 24, side = i % 2 ? 1 : -1;
    const x = 40 + side * (8 + p * 18 + (i % 3) * 2), y = 57 - Math.sin(p * Math.PI) * (10 + i);
    if (i % 3 === 0) spark(x, y, 1, "#5fa8e0"); else px(x, y, "#5fa8e0");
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
return ice_figure_spin_iso;
},
function(){
const lacquer_kokeshi_pair_iso = (() => {
// Pixel Grove #6233 塗り漆の夫婦こけし　12fps・48コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const s = wave(t, 48);
  part(() => { cube(-18, -13, -20, 36, 26, 4, "#c98a50", "#8a5428", "#6c3c1c"); face([[-15, -10, -16], [15, -10, -16], [15, 10, -16], [-15, 10, -16]], "#dca868"); }, K);
  const doll = (cx, base, rx, h, hr, red, lean) => {
    const R = red ? ["#5e0d18", "#99121f", "#d32630", "#ff6a5c"] : ["#0e0b14", "#221b2c", "#3d3350", "#6f648a"];
    const gold = red ? "#ffd24a" : "#ff6a5c";
    part(() => {
      drum(cx, base, rx, h, R, R[2]);
      for (const [fx, fy] of [[-0.45, 0.3], [0.3, 0.55], [-0.15, 0.8]]) {
        const x = Math.round(cx + fx * rx), y = Math.round(base - h + fy * h + 2);
        for (const [i, j] of [[0, -2], [-2, 0], [2, 0], [0, 2]]) rect(x + i - 1, y + j, 2, 2, gold);
        px(x, y, "#fff1c4");
      }
      line(cx - 4, base - h + 1, cx - 1, base - h + 7, "#fff1c4", 2); line(cx + 3, base - h + 1, cx - 1, base - h + 7, "#fff1c4", 2);
      for (let x = -rx + 1; x < rx; x++) px(cx + x, base + Math.sqrt(1 - (x / (rx + 0.5)) ** 2) * rx / 2 - 2, gold);
    }, K);
    const hx = cx + lean, hy = base - h - hr + 2;
    part(() => {
      ball(hx, hy, hr, hr, ["#d9a27c", "#f3c39b", "#ffdfbd", "#fff0dc"]);
      for (let y = Math.round(hy - hr); y <= hy + 2; y++) for (let x = Math.round(hx - hr - 1); x <= hx + hr + 1; x++) {
        const u = (x - hx) / (hr + 0.5), v = (y - hy) / (hr + 0.5);
        if (u * u + v * v <= 1 && (v < -0.5 + u * 0.22 || u > 0.62)) px(x, y, v < -0.7 && u < 0 ? "#3d3350" : "#1d1722");
      }
      oval(hx, hy - hr + 1, hr * 0.55, 2, "#2c2436");
      oval(hx + hr * 0.45, hy - hr * 0.7, 2, 2, red ? "#ffd24a" : "#d32630");
    }, K);
    for (const d of [-1, 1]) { const ex = Math.round(hx - 2 + d * hr * 0.34), ey = Math.round(hy + 1); line(ex - 1, ey, ex + 1, ey, K); px(ex, ey - 1, K); rect(ex - 1 + d, ey + 3, 2, 1, "#f08a80"); }
    px(Math.round(hx - 2), Math.round(hy + hr * 0.55), "#c2293a"); px(Math.round(hx - 1), Math.round(hy + hr * 0.55), "#c2293a");
  };
  const l = Math.round(s * 1.8);
  doll(52, 48, 7, 17, 9, false, -l);
  doll(30, 53, 9, 22, 11, true, l);
  const gt = t % 24;
  if (gt < 9) spark(gt < 5 ? 14 : 66, gt < 5 ? 36 : 40, gt % 5 < 3 ? 3 : 2, "#ffd23e");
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
return lacquer_kokeshi_pair_iso;
},
function(){
const bamboo_pan_flute_double_iso = (() => {
// Pixel Grove #6234 二段のサンポーニャ笛　12fps・48コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const act = Math.floor(t / 4) % 12;
  const bam = ["#8a5a22", "#b98232", "#e0ae4e", "#f6d57e"];
  const base = (i) => [13 + i * 4.3, 40 + i * 2.15];
  const len = (i) => 27 - i * 1.3;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 12; i++) {
      const b = base(i), x = Math.round(b[0] + (row ? 0 : 5)), y = Math.round(b[1] + (row ? 0 : -3));
      const on = row && i === act;
      const ramp = on ? ["#e0ae4e", "#ffe69a", "#fff8d0"] : row ? bam : ["#5c3a14", "#8a5a22", "#b98232"];
      part(() => {
        drum(x, y + Math.round(len(i) / 2), 2, len(i) + 2, ramp, on ? "#fff8d0" : ramp[ramp.length - 1], 1.4);
        px(x, y + Math.round(len(i) / 2) - len(i) - 2, "#4a2c16"); px(x + 1, y + Math.round(len(i) / 2) - len(i) - 2, "#4a2c16");
        px(x, y + Math.round(len(i) * 0.3), "#8a5a22"); px(x + 1, y + Math.round(len(i) * 0.3), "#8a5a22");
      }, K);
    }
  }
  part(() => {
    const p0 = [base(0)[0] - 2, base(0)[1] - 7], p1 = [base(11)[0] + 3, base(11)[1] - 4];
    poly([p0, p1, [p1[0], p1[1] + 7], [p0[0], p0[1] + 7]], "#c32e3a");
    line(p0[0], p0[1] + 1, p1[0], p1[1] + 1, "#f0b63c");
    for (let i = 0; i < 11; i++) { const x = p0[0] + 3 + i * 4.5, y = p0[1] + 5 + i * 2.25; rect(x, y, 2, 2, i % 2 ? "#2f80b8" : "#f4ead0"); }
    poly([p1, [p1[0] + 4, p1[1] - 2], [p1[0] + 4, p1[1] + 5], [p1[0], p1[1] + 7]], "#8e1c28");
  }, K);
  line(64, 58, 66 + Math.round(wave(t, 24) * 2), 68, "#c32e3a", 2);
  for (let k = 0; k < 4; k++) {
    const i = (act - k + 12) % 12, p = (t % 4 + k * 4) / 16;
    const b = base(i), x = b[0] + Math.round(wave(p, 1, i) * 3), y = b[1] - len(i) / 2 - 5 - p * 12;
    part(() => { oval(x, y, k < 2 ? 2 : 1, k < 2 ? 2 : 1, "#59c8f2"); px(x - 1, y - 1, "#ffffff"); }, "#1d5f8c");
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
return bamboo_pan_flute_double_iso;
},
function(){
const glazed_ceramic_shard_iso = (() => {
// Pixel Grove #6235 青磁のひび釉薬タイル　12fps・36コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const jade = ["#4f9a86", "#70b8a0", "#94d2ba", "#b8e8d2", "#ddfaea"];
  const shape = [[-20, -10], [-6, -21], [15, -17], [23, 1], [13, 19], [-8, 17], [-21, 5]];
  const lift = Math.round(wave(t, 36) * 1);
  oval(40, 56, 24, 9, (x, y) => (x + y) % 2 ? "#b8c4d8" : null);
  const top = shape.map(p => at(p[0], p[1], 1 + lift));
  part(() => {
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i], q = shape[(i + 1) % shape.length];
      const facing = (q[1] - p[1]) - (q[0] - p[0]);
      if ((q[1] - p[1]) > 0 || (q[0] - p[0]) < 0) face([[p[0], p[1], 1 + lift], [q[0], q[1], 1 + lift], [q[0], q[1], -8 + lift], [p[0], p[1], -8 + lift]], facing > 8 ? "#8a6a4e" : "#c0a27c");
    }
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i], q = shape[(i + 1) % shape.length];
      if ((q[1] - p[1]) > 0 || (q[0] - p[0]) < 0) line(...at(p[0], p[1], -2 + lift), ...at(q[0], q[1], -2 + lift), "#4f9a86", 2);
    }
  }, K);
  const sweep = t * 3.2 - 34;
  part(() => {
    poly(top, (x, y) => {
      const b = lb(40, 38, 40, 26)(x, y);
      const d = x - 20 + (y - 30) * 1.2 - sweep;
      let i = Math.floor(b * 3.6 + (bay(x, y) - 0.5) * 0.7);
      if (d > 0 && d < 9) i += 2; else if (d > 12 && d < 15) i += 1;
      return d > 3 && d < 6 ? "#f5fff9" : jade[clamp(i, 0, 4)];
    });
    const cr = (pts) => trail(pts.map(p => at(p[0], p[1], 1 + lift)), "#4f8f7c");
    cr([[-19, -4], [-9, -6], [-5, 2], [5, -1], [10, -10], [19, -6]]); cr([[-9, -6], [-7, -18]]); cr([[-5, 2], [-13, 8], [-12, 14]]);
    cr([[5, -1], [8, 8], [18, 9]]); cr([[8, 8], [1, 17]]); cr([[10, -10], [6, -18]]); cr([[-13, 8], [-20, 3]]);
    trail([top[0], top[1], top[2]], "#e8fff2");
    const h = at(-12, -11, 1 + lift); oval(h[0], h[1], 3.5, 1.5, "#f5fff9");
  }, K);
  if (t >= 10 && t < 20) spark(52, 36, t < 15 ? 4 : 2, "#ffffff");
  if (t >= 22 && t < 30) spark(30, 46, 2, "#ffffff");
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
return glazed_ceramic_shard_iso;
},
function(){
const wooden_trivet_expand_iso = (() => {
// Pixel Grove #6236 伸びる格子鍋敷き　12fps・36コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const e = 0.5 - 0.5 * Math.cos(t / 36 * TAU + 2);
  const dx = 7.5 + 5.5 * e, L = 18, h = Math.sqrt(L * L - dx * dx);
  const x0 = -dx * 1.5, y0 = -h;
  const node = (i, j, z) => at(x0 + i * dx, y0 + j * h, z);
  oval(40, 49, 22, 10, (x, y) => (x + y) % 2 ? "#bcc4d8" : null);
  const bar = (a, b, top, side) => part(() => {
    for (let z = 0; z < 4; z++) line(a[0], a[1] - z, b[0], b[1] - z, side, 3);
    line(a[0], a[1] - 4, b[0], b[1] - 4, top, 3);
    line(a[0], a[1] - 5, b[0], b[1] - 5, "#ffe4ac");
  }, "#2c1408");
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bar(node(i, j + 1, -5), node(i + 1, j, -5), "#b47434", "#6c3c18");
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) bar(node(i, j, -1), node(i + 1, j + 1, -1), "#e8ac5c", "#8c5024");
  for (let j = 0; j <= 2; j++) for (let i = 0; i <= 3; i++) {
    const n = node(i, j, j === 1 || (i > 0 && i < 3) ? 4 : 2), x = Math.round(n[0]), y = Math.round(n[1]);
    part(() => { oval(x, y, 2, 1, "#ffd894"); px(x, y, "#5a2f16"); px(x + 1, y, "#5a2f16"); }, "#5a2f16");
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
return wooden_trivet_expand_iso;
},
function(){
const rune_shield_hex_iso = (() => {
// Pixel Grove #6237 浮かび上がる六角魔法盾　12fps・36コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const inn = seg(t, 0, 10) - seg(t, 30, 36);
  const beat = t >= 12 && t < 30 ? Math.floor((t - 12) / 3) % 2 : 0;
  part(() => { oval(40, 60, 26, 11, "#0e5c68"); oval(40, 59, 23, 9.5, (x, y) => (x + y) % 2 ? "#189094" : "#14707f"); }, "#06303c");
  for (let i = 0; i < 40; i++) { const a = i * TAU / 40 + t / 36 * TAU / 5; if (i % 5 < 3) px(40 + Math.cos(a) * 18, 59 + Math.sin(a) * 7.5, "#78f0da"); }
  const panel = (cx, cy, slope, n) => {
    const P = (u, v) => [cx + u, cy + v + u * slope];
    const hex = (r, dx, dy) => [[0, -r * 1.1], [r * 0.95, -r * 0.55], [r * 0.95, r * 0.55], [0, r * 1.1], [-r * 0.95, r * 0.55], [-r * 0.95, -r * 0.55]].map(p => { const q = P(p[0], p[1]); return [q[0] + dx, q[1] + dy]; });
    part(() => {
      for (let d = 3; d >= 1; d--) poly(hex(13, slope >= 0 ? d : -d, -d / 2), d === 3 ? "#0a4a58" : "#106a76");
      poly(hex(13, 0, 0), beat ? "#c9fff2" : "#5ff0d6");
      poly(hex(10, 0, 0), (px0, py) => {
        const u = (py - cy - (px0 - cx) * slope + (px0 - cx) * 0.4) / 22 + 0.5;
        if ((px0 + py) % 2) return beat ? "#4fd6c8" : "#1f9fa8";
        return u < 0.35 ? "#8ff5e4" : beat ? "#2fb4b4" : "#14707f";
      });
      const c = beat ? "#ffffff" : "#d6fff6";
      const sets = [[[[0, -7], [0, 7]], [[0, -4], [5, -1], [0, 3]]], [[[-4, 6], [-4, -5], [4, 3], [4, -6]]], [[[0, -6], [0, 7]], [[-5, -5], [0, 0], [5, -5]]]][n];
      for (const p of sets) trail(p.map(q => P(q[0], q[1])), c, 2);
    }, "#06303c");
  };
  const o = 1 - inn;
  panel(40, 25 - Math.round(o * 4), 0, 0);
  panel(22 - Math.round(o * 2), 42 + Math.round(o * 2), 0.5, 1);
  panel(58 + Math.round(o * 2), 42 + Math.round(o * 2), -0.5, 2);
  if (t >= 12 && t < 30) {
    const p = ((t - 12) % 9) / 9;
    for (let i = 0; i < 48; i++) { if (i % 4 === 3) continue; const a = i * TAU / 48; px(40 + Math.cos(a) * (27 + p * 6), 59 + Math.sin(a) * (11.5 + p * 2), p < 0.5 ? "#40d8c4" : "#189094"); }
  }
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t / 36 * TAU; spark(40 + Math.cos(a) * 31, 38 + Math.sin(a) * 25, (t + i * 7) % 12 < 6 ? 1 : 0, "#24b6ae"); }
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
return rune_shield_hex_iso;
},
function(){
const canal_lock_barge_iso = (() => {
// Pixel Grove #6238 花を積んだ運河の木舟　12fps・48コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const bob = Math.round(wave(t, 48));
  part(() => { cube(-23, -11, -16, 46, 22, 4, "#3c8cd0", "#1c5c94", "#144874"); }, "#0c3458");
  for (let i = 0; i < 7; i++) {
    const x = -20 + i * 6 + ((t / 48 * 12) % 6), y = i % 2 ? 9 : -8;
    line(...at(x, y, -12), ...at(x + 4, y, -12), i % 3 ? "#8fd0f4" : "#c8ecfc");
  }
  const z = -10 + bob;
  part(() => {
    face([[-20, 6, z + 7], [13, 6, z + 7], [12, 5, z], [-19, 5, z]], sh(["#50281a", "#74402a"], lv(at(0, 6, z)[1] - 8, 10)));
    face([[13, 6, z + 7], [20, 0, z + 7], [17, 0, z], [12, 5, z]], "#50281a");
    face([[-20, -6, z + 7], [13, -6, z + 7], [20, 0, z + 7], [13, 6, z + 7], [-20, 6, z + 7]], "#d9a866");
    face([[-18, -4, z + 7], [12, -4, z + 7], [17, 0, z + 7], [12, 4, z + 7], [-18, 4, z + 7]], "#a86c3c");
    trail([at(-20, 6, z + 7), at(13, 6, z + 7), at(20, 0, z + 7)], "#f0c886");
    line(...at(-19, 6, z + 3), ...at(12, 6, z + 3), "#32180e");
    for (let x = -16; x < 13; x += 6) { const p = at(x, 6, z + 5); px(p[0], p[1], "#f0c060"); }
  }, K);
  part(() => {
    cube(-18, -4, z + 7, 9, 8, 10, "#c2453c", "#d9a866", "#b07c40");
    face([[-16, 4, z + 10], [-12, 4, z + 10], [-12, 4, z + 14], [-16, 4, z + 14]], "#8fd2f0");
    cube(-19, -5, z + 17, 11, 10, 2, "#dc604c", "#a0342f", "#7c2420");
  }, K);
  part(() => { const p = at(-14, -1, z + 19); drum(p[0], p[1], 2, 6, ["#141018", "#2c2430", "#463c4a"], "#c2453c", 1.5); }, K);
  const ch = at(-14, -1, z + 26);
  for (let i = 0; i < 3; i++) {
    const p = ((t + i * 16) % 48) / 48;
    part(() => { oval(ch[0] + p * 9 + Math.round(wave(p, 1, i) * 2), ch[1] - 1 - p * 7, 1.5 + p * 2.3, 1.5 + p * 1.8, p < 0.6 ? "#f4f1f6" : "#cfc9da"); }, "#8b84a0");
  }
  for (let i = 0; i < 4; i++) {
    const p = at(-5 + i * 5.6, (i % 2) * 2 - 1, z + 7), x = Math.round(p[0]), y = Math.round(p[1]);
    part(() => { drum(x, y, 3, 4, ["#8c3c18", "#c8602c", "#e8874a"], "#5c3018", 1.5); }, K);
    const sw = Math.round(wave(t, 24, i * 1.3) * 0.8);
    part(() => {
      oval(x, y - 6, 3.6, 2.4, "#2f8a45");
      for (const [a, b] of [[-2, -8], [2, -7], [0, -10 - (i % 2) * 2]]) { oval(x + a + sw, y + b, 1.8, 1.8, "#e8303c"); px(x + a + sw, y + b, "#ffd34a"); px(x + a + sw - 1, y + b - 1, "#ff8a80"); }
    }, K);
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
return canal_lock_barge_iso;
},
function(){
const party_morale_banner_iso = (() => {
// Pixel Grove #6239 士気が上がる軍旗マーク　12fps・36コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const gold = ["#9a5a10", "#d8921c", "#ffc93a", "#fff09a"];
  part(() => { cube(-12, -12, -23, 24, 24, 4, "#c3cadc", "#8089a4", "#666e8a"); cube(-7, -7, -19, 14, 14, 3, "#d8dfec", "#97a0ba", "#7a829e"); }, K);
  part(() => { drum(34, 55, 2, 40, ["#5a3418", "#8a5628", "#b87c3c", "#e0a860"], "#e0a860", 1); }, K);
  part(() => { ball(34, 13, 3.5, 3.5, gold); }, K);
  part(() => {
    const col2 = [];
    for (let x = 36; x <= 62; x++) {
      const k = (x - 36) / 26, ang = k * 5 - t / 36 * TAU * 2;
      const off = Math.round(Math.sin(ang) * 3 * k + (x - 36) * 0.5), half = 10 * (1 - k) + 1, slope = Math.cos(ang);
      const c = slope > 0.45 ? "#ff6a58" : slope < -0.45 ? "#8e1426" : "#d92b36";
      rect(x, 26 - half + off, 1, half * 2, c);
      rect(x, 26 - half + off, 1, 2, "#ffc93a");
      rect(x, 26 + half + off, 1, 2, "#6e0e1c");
    }
    const o = Math.round(Math.sin(1.4 - t / 36 * TAU * 2));
    spark(43, 29 + o, 3, "#ffd84a"); oval(43, 29 + o, 1.5, 1.5, "#fff09a");
  }, K);
  for (const [x, lag, base] of [[17, 0, 52], [63, 18, 56], [46, 9, 64]]) {
    const p = ((t + lag) % 36) / 36, y = Math.round(base - p * 10);
    part(() => {
      const shape = [[0, -9], [8, -1], [3, -2], [3, 6], [-3, 3], [-3, -2], [-7, 1]];
      poly(shape.map(q => [x + q[0] + 3, y + q[1] - 1]), "#b06a0c");
      poly(shape.map(q => [x + q[0], y + q[1]]), "#ffd23e");
      line(x, y - 7, x - 5, y - 1, "#fff6b8"); line(x - 2, y - 2, x - 2, y + 2, "#fff6b8");
    }, "#6b3a08");
  }
  if (t % 18 < 8) spark(62, 17, t % 18 < 4 ? 3 : 2, "#ffd23e");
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
return party_morale_banner_iso;
},
function(){
const alpine_cheese_chalet_iso = (() => {
// Pixel Grove #6240 アルプスのチーズ工房小屋　12fps・48コマ
const N = 80;
const K = "#251728";
const OX = 40, OY = 40;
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
// 2:1 アイソメ座標（x=右下、y=左下、z=上）
function at(x, y, z) { return [OX + x - y, OY + (x + y) / 2 - z]; }
function face(pts, c) { poly(pts.map(p => at(p[0], p[1], p[2])), c); }
function cube(x, y, z, w, d, h, top, left, right) {
  face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
  face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
  face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
}
// 画面座標の円柱（sx,sy は底面中心）
function drum(sx, sy, rx, h, ramp, top, ry = rx / 2) {
  const f = lc(Math.round(sx - rx), Math.round(rx * 2 + 1));
  const side = sh(ramp, f);
  for (let x = Math.round(sx - rx); x <= Math.round(sx + rx); x++) {
    const u = clamp((x - sx) / (rx + 0.35), -1, 1), e = ry * Math.sqrt(1 - u * u);
    for (let y = Math.round(sy - h); y <= Math.round(sy + e); y++) px(x, y, side);
  }
  if (top) oval(sx, sy - h, rx, ry, top);
}
const scene = (t) => {
  const z0 = -14;
  part(() => { cube(-16, -15, z0 - 4, 32, 31, 4, "#e8eef8", "#8a8ea4", "#6c708a"); }, K);
  part(() => {
    cube(-15, -13, z0, 22, 22, 7, "#cdd0da", "#8d91a6", "#6c7088");
    for (let x = -11; x < 7; x += 6) line(...at(x, 9, z0 + 1), ...at(x, 9, z0 + 6), "#575a6c");
    for (let y = -9; y < 9; y += 6) line(...at(7, y, z0 + 1), ...at(7, y, z0 + 6), "#4a4d60");
    line(...at(-15, 9, z0 + 4), ...at(7, 9, z0 + 4), "#575a6c"); line(...at(7, -13, z0 + 4), ...at(7, 9, z0 + 4), "#4a4d60");
  }, K);
  const zw = z0 + 7;
  part(() => {
    cube(-14, -12, zw, 20, 20, 12, "#a86636", "#a86636", "#7a4424");
    face([[6, -12, zw + 12], [6, -2, zw + 21], [6, 8, zw + 12]], "#7a4424");
    for (const z of [4, 8]) { line(...at(-14, 8, zw + z), ...at(6, 8, zw + z), "#6c3c1c"); line(...at(6, -12, zw + z), ...at(6, 8, zw + z), "#4e2816"); }
    const glow = Math.floor(t / 12) % 2 ? "#ffdf6a" : "#ffc848";
    face([[-11, 8, zw + 3], [-6, 8, zw + 3], [-6, 8, zw + 9], [-11, 8, zw + 9]], glow);
    face([[-2, 8, zw], [3, 8, zw], [3, 8, zw + 9], [-2, 8, zw + 9]], "#4e2816");
    face([[6, -5, zw + 5], [6, 1, zw + 5], [6, 1, zw + 11], [6, -5, zw + 11]], glow);
    line(...at(6, -2, zw + 5), ...at(6, -2, zw + 10), "#4e2816");
  }, K);
  part(() => { cube(-10, -9, zw + 15, 5, 5, 11, "#e8eaf0", "#a6aabb", "#7d8194"); }, K);
  part(() => {
    face([[-17, -15, zw + 10], [9, -15, zw + 10], [9, -2, zw + 22], [-17, -2, zw + 22]], "#8a5030");
    face([[-17, -2, zw + 22], [9, -2, zw + 22], [9, 12, zw + 10], [-17, 12, zw + 10]], "#b4743c");
    for (let x = -13; x < 9; x += 5) line(...at(x, -2, zw + 22), ...at(x, 12, zw + 10), "#8a5030");
    trail([at(-17, -2, zw + 22), at(9, -2, zw + 22)], "#ffffff", 3);
    trail([at(-17, 12, zw + 10), at(9, 12, zw + 10)], "#f4f1f6", 2);
    trail([at(9, 12, zw + 9), at(9, -2, zw + 21), at(9, -15, zw + 9)], "#f4f1f6", 2);
  }, K);
  const ch = at(-8, -7, zw + 27);
  for (let i = 0; i < 3; i++) {
    const p = ((t + i * 16) % 48) / 48;
    part(() => { oval(ch[0] + p * 9 + Math.round(wave(p, 1, i) * 2), ch[1] - p * 4, 1.5 + p * 2.2, 1.3 + p * 1.6, "#f6f3f8"); }, "#9a93ac");
  }
  const tb = at(12, 12, z0);
  part(() => { drum(tb[0], tb[1] + 1, 2, 6, ["#4e2816", "#7a4424", "#a86636"], null); drum(tb[0], tb[1] - 5, 9, 2, ["#6c3c1c", "#a86636", "#cf8c4c"], "#cf8c4c", 4); }, K);
  part(() => {
    drum(tb[0], tb[1] - 8, 7, 5, ["#b97a0e", "#e8a51e", "#ffc830"], "#ffe066", 3.5);
    oval(tb[0] - 4, tb[1] - 9, 1, 1, "#b97a0e"); oval(tb[0] + 2, tb[1] - 8, 1.5, 1.2, "#b97a0e"); px(tb[0] + 1, tb[1] - 14, "#f0b82a"); px(tb[0] - 3, tb[1] - 12, "#f0b82a");
  }, K);
  if (t % 24 < 6) spark(tb[0] + 8, tb[1] - 17, 2, "#ffd23e");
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
return alpine_cheese_chalet_iso;
}
]);
