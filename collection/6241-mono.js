window.pixelBatch("6241-mono",[
function(){
const obsidian_throwing_star_mono = (() => {
// Pixel Grove #6241 黒曜石の八芒手裏剣　12fps・24コマ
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
  const base = t / 24 * Math.PI * 1.5;
  const pt = (a, r) => [78 + Math.cos(a) * r, 78 + Math.sin(a) * r];
  part(() => {
    for (let i = 0; i < 8; i++) {
      const a = base + i * TAU / 8, long = i % 2 === 0, r = long ? 63 : 52;
      const tip = pt(a + 0.16, r), l = pt(a - 0.42, 26), rr = pt(a + 0.42, 26), c = pt(a, 9);
      const lit = Math.cos(a - 3.9);
      poly([c, l, tip], tone(lit > 0.3 ? 0.55 : lit > -0.4 ? 0.75 : 0.9));
      poly([c, tip, rr], K);
      line(l[0], l[1], tip[0], tip[1], W, lit > 0.3 ? 3 : 1);
      line(c[0], c[1], tip[0], tip[1], W);
      if (lit > 0) { const m = pt(a - 0.05, r * 0.6), n = pt(a + 0.02, r * 0.78); line(m[0], m[1], n[0], n[1], W, 2); }
    }
  }, K, 2);
  part(() => { oval(78, 78, 27, 27, shade(lb(78, 78, 29, 29), 0.7, 1)); for (let a = 3.4; a < 4.7; a += 0.03) rect(78 + Math.cos(a) * 22, 78 + Math.sin(a) * 22, 2, 2, W); }, W, 1);
  part(() => {
    oval(78, 78, 17, 17, W); oval(78, 78, 13, 13, K);
    for (let i = 0; i < 8; i++) { const a = base + i * TAU / 8; const p = pt(a, 15); oval(p[0], p[1], 1.5, 1.5, K); }
    oval(78, 78, 10, 10, shade(lb(75, 75, 13, 13), 0.1, 0.9)); oval(74, 74, 3, 2.5, W); px(83, 82, W);
  }, K, 2);
  for (let i = 0; i < 22; i++) {
    const p = pt(base + 0.5 - i * 0.036, 69); rect(p[0], p[1], i < 8 ? 2 : 1, i < 8 ? 2 : 1, K);
    const q = pt(base + 3.64 - i * 0.036, 69); rect(q[0], q[1], i < 8 ? 2 : 1, i < 8 ? 2 : 1, K);
  }
  const s = pt(3.9 + wave(t, 24) * 0.5, 41);
  star(s[0], s[1], t % 12 < 6 ? 8 : 5);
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
return obsidian_throwing_star_mono;
},
function(){
const pinecone_snow_branch_mono = (() => {
// Pixel Grove #6242 雪化粧の松ぼっくり枝　12fps・48コマ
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
  const sway = Math.round(wave(t, 48) * 2);
  const needle = (x, y, ang, len) => {
    for (let i = -6; i <= 6; i++) {
      const a = ang + i * 0.14, l = len - (i * i % 7);
      line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, K, i % 2 ? 2 : 1);
    }
  };
  needle(47, 51 + sway, 3.5, 36); needle(69, 45, 4.4, 30); needle(103, 39, 5.2, 29);
  needle(51, 59 + sway, 2.4, 33); needle(105, 46, 0.9, 30);
  part(() => {
    trail([[139, 22], [110, 39], [78, 50], [39, 58 + sway]], tone(0.6), 8);
    trail([[137, 19], [109, 34], [78, 45], [40, 53 + sway]], W, 2);
    trail([[78, 52], [81, 68 + sway]], tone(0.75), 6);
    for (let i = 0; i < 7; i++) line(52 + i * 12, 57 - i * 4, 55 + i * 12, 55 - i * 4, K);
  }, K, 2);
  part(() => { oval(83, 99 + sway, 25, 31, K); }, K, 2);
  for (let r = 0; r < 6; r++) {
    const y = 76 + r * 10 + sway, w = [16, 23, 27, 25, 20, 11][r], n = [2, 3, 4, 3, 3, 2][r];
    for (let i = 0; i < n; i++) {
      const x = 83 - w + (i + 0.5) * (2 * w / n), hw = w / n + 1;
      part(() => {
        poly([[x - hw, y - 5], [x + hw, y - 5], [x + hw * 0.6, y + 2], [x, y + 8], [x - hw * 0.6, y + 2]], tone((px0, py) => clamp(0.12 + (x - 62) / 70 + (py - y + 4) / 30, 0.05, 0.9)));
        line(x - hw + 2, y - 3, x + hw - 2, y - 3, W, 2);
        line(x, y - 1, x, y + 5, K);
      }, K, 2);
    }
  }
  part(() => {
    for (const [x, y, rx, ry] of [[70, 76, 12, 8], [83, 69, 17, 10], [99, 76, 11, 7]]) oval(x, y + sway, rx, ry, shade(lb(x, y + sway - 3, rx + 4, ry + 5), 0, 0.45));
    oval(115, 30, 16, 6, shade(lb(115, 27, 20, 10), 0, 0.45)); oval(55, 48 + sway, 14, 5, shade(lb(55, 45 + sway, 18, 9), 0, 0.45));
  }, K, 2);
  for (let i = 0; i < 11; i++) {
    const p = ((t + Math.floor(hash(i, 2) * 48)) % 48) / 48;
    const x = 20 + i * 11.6 + Math.round(wave(p, 0.5, i) * 4), y = 18 + p * 120;
    if (i % 2 === 0) { spark(x, y, 4, K); line(x - 3, y - 3, x + 3, y + 3, K); line(x - 3, y + 3, x + 3, y - 3, K); px(x, y, W); } else { oval(x, y, 2, 2, K); px(x, y, W); }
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
return pinecone_snow_branch_mono;
},
function(){
const calligraphy_water_dropper_mono = (() => {
// Pixel Grove #6243 青磁の丸い水滴入れ　12fps・36コマ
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
  const tilt = (seg(t, 4, 12) - seg(t, 26, 34)) * 0.2;
  const P = (x, y) => rot(x, y, 66, 99, tilt);
  part(() => {
    const a = P(92, 79), b = P(128, 63), c = P(133, 72), d = P(98, 101);
    poly([a, b, c, d], shade(ld(100, 66, 116, 98), 0, 0.8));
    line(a[0] + 2, a[1] + 2, b[0], b[1] + 2, W, 2); line(b[0], b[1], c[0], c[1], K, 3);
  }, K, 2);
  part(() => {
    oval(66, 101, 45, 31, (x, y) => {
      const l = lb(66, 97, 50, 40)(x, y);
      return bay(x, y) < 0.85 * Math.pow(1 - l, 1.25) ? K : W;
    });
    oval(66, 128, 27, 5, tone(0.6));
    const h = P(43, 84); oval(h[0], h[1], 9, 5, W); oval(h[0] + 13, h[1] - 5, 2.5, 2, W);
    for (const c of [[[36, 108], [49, 103], [61, 113], [76, 105], [90, 114]], [[49, 103], [52, 92]], [[76, 105], [80, 118]], [[61, 113], [57, 124]], [[90, 114], [104, 106]]]) trail(c.map(p => P(p[0], p[1])), K);
  }, K, 2);
  part(() => { const m = P(66, 70); oval(m[0], m[1], 21, 7, shade(lv(m[1] - 7, 15), 0, 0.7)); line(m[0] - 17, m[1] + 1, m[0] + 17, m[1] + 1, K); line(m[0] - 15, m[1] - 3, m[0] + 6, m[1] - 4, W, 2); }, K, 2);
  part(() => { const m = P(66, 58); oval(m[0], m[1], 10, 8, shade(lb(m[0], m[1], 11, 9), 0, 0.85)); oval(m[0] - 3, m[1] - 3, 3, 2, W); }, K, 2);
  const tip = P(132, 69);
  const drop = (x, y, r) => part(() => { oval(x, y, r, r + 1, tone(0.15)); poly([[x - r, y - 1], [x + r, y - 1], [x, y - r * 2.7]], tone(0.15)); oval(x - r * 0.35, y - r * 0.2, r * 0.3, r * 0.4, W); trail([[x + r * 0.5, y - r * 0.2], [x + r * 0.2, y + r * 0.6]], K); }, K, 2);
  if (t >= 12 && t < 17) drop(tip[0] + 2, tip[1] + 5 + (t - 12) * 0.8, 2 + (t - 12) * 0.8);
  if (t >= 17 && t < 26) drop(tip[0] + 2, tip[1] + 9 + (t - 17) * (t - 17) * 0.75, 6);
  part(() => { oval(126, 134, 16, 5, tone(0.2)); line(116, 132, 126, 131, W, 2); oval(128, 135, 8, 2, W); oval(128, 135, 4, 1, K); }, K, 2);
  if (t >= 25 && t < 34) {
    const r = (t - 25) / 9;
    for (const s of [-1, 1]) { const x = 126 + s * (7 + r * 11), y = 129 - Math.sin(r * Math.PI) * 14; oval(x, y, 2.5, 2.5, K); px(x - 1, y - 1, W); oval(126 + s * 5, y - 5, 1, 1, K); }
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
return calligraphy_water_dropper_mono;
},
function(){
const ink_blot_slime_mono = (() => {
// Pixel Grove #6244 万年筆インクの黒スライム　12fps・36コマ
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
  const q = wave(t, 36);
  const rx = 50 + q * 6, ry = 43 - q * 6, base = 128, cy = base - ry;
  part(() => { oval(78, 131, rx + 11, 8, K); oval(28, 134, 9, 4, K); oval(130, 133, 7, 4, K); line(40, 130, 62, 134, W, 2); line(104, 134, 118, 131, W); }, K, 1);
  part(() => {
    const ink = (x, y) => bay(x, y) < 0.55 * Math.pow(lb(78, cy, rx + 3, ry + 3)(x, y), 3.5) ? W : K;
    oval(78, cy, rx, ry, ink);
    rect(78 - rx, cy, rx * 2 + 1, base - cy, ink);
    poly([[64, cy - ry + 6], [80 + q * 7, cy - ry - 16], [92, cy - ry + 6]], K);
    for (const x of [78 - rx + 4, 78 + rx - 4]) oval(x, base, 9, 6, K);
    for (let a = 3.45; a < 4.4; a += 0.015) rect(78 + Math.cos(a) * (rx - 8), cy + Math.sin(a) * (ry - 7), 4, 4, W);
    oval(78 + Math.cos(4.55) * (rx - 7), cy + Math.sin(4.55) * (ry - 6), 2, 2, W);
    for (let a = 0.15; a < 0.95; a += 0.02) rect(78 + Math.cos(a) * (rx - 6), cy + Math.sin(a) * (ry - 9), 2, 2, tone(0.5));
  }, K, 2);
  const blink = t >= 20 && t < 23;
  for (const d of [-1, 1]) {
    const ex = Math.round(78 + d * 18), ey = Math.round(cy + 4);
    if (blink) trail([[ex - 8, ey], [ex, ey + 4], [ex + 8, ey]], W, 4);
    else { oval(ex, ey, 10, 12, W); oval(ex - d * 2, ey + 2, 5, 6, K); oval(ex - d * 2 - 2, ey, 2, 2, W); px(ex - d * 2 + 2, ey + 5, W); }
  }
  trail([[71, cy + 25], [75, cy + 29], [81, cy + 29], [85, cy + 25]], W, 2);
  for (let i = 0; i < 4; i++) {
    const p = ((t + i * 9) % 36) / 36, s = i % 2 ? 1 : -1;
    const x = 78 + s * (40 + p * 22 + (i > 1 ? -12 : 0)), y = cy - 13 - Math.sin(p * Math.PI) * 32 + p * 32;
    if (p < 0.85) part(() => { const r = p < 0.4 ? 5 : 3; oval(x, y, r, r, K); px(x - 2, y - 2, W); px(x - 1, y - 2, W); line(x - s * (r + 1), y + r, x - s * (r + 4), y + r + 4, K, 2); }, W, 1);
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
return ink_blot_slime_mono;
},
function(){
const stained_glass_artisan_mono = (() => {
// Pixel Grove #6245 ステンドグラスの職人　12fps・36コマ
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
  const dab = t % 12 < 6 ? 0 : 2;
  const skin = shade(lb(40, 42, 24, 25), 0, 0.3);
  part(() => {
    poly([[20, 69], [62, 69], [71, 118], [13, 118]], shade(lc(13, 58), 0.3, 0.9));
    poly([[27, 76], [55, 76], [62, 118], [22, 118]], tone((x, y) => x % 6 === 0 ? 0.55 : 0.08 + 0.3 * clamp((x - 40) / 20)));
    line(29, 76, 33, 68, K, 4); line(53, 76, 49, 68, K, 4);
    rect(32, 96, 20, 13, W); trail([[32, 96], [52, 96], [52, 109], [32, 109], [32, 96]], K);
    line(37, 90, 37, 99, K, 2); line(42, 93, 42, 99, K);
  }, K, 2);
  part(() => {
    oval(40, 45, 20, 21, skin);
    const hair = shade(lb(32, 24, 30, 22), 0.6, 1);
    oval(38, 29, 23, 11, hair); oval(30, 20, 12, 8, hair); rect(18, 30, 9, 25, hair);
    for (let x = 24; x < 54; x += 6) trail([[x, 27], [x + 3, 22], [x + 7, 21]], W);
    rect(18, 32, 43, 5, W); line(18, 36, 60, 36, K); for (let x = 22; x < 58; x += 6) rect(x, 33, 2, 2, K);
  }, K, 2);
  oval(44, 46, 2, 3, K); oval(55, 46, 1.5, 3, K); px(43, 45, W); line(41, 40, 47, 39, K); line(52, 39, 57, 40, K);
  trail([[50, 50], [53, 53], [50, 54]], K); trail([[45, 59], [49, 61], [53, 59]], K);
  for (let i = 0; i < 3; i++) line(36 + i * 3, 55, 38 + i * 3, 53, K);
  part(() => {
    rect(13, 116, 131, 12, tone(0.55)); rect(13, 116, 131, 4, W); line(16, 124, 70, 124, K); line(80, 123, 139, 123, K);
    for (const x of [22, 123]) rect(x, 128, 10, 15, tone(0.8));
  }, K, 2);
  stamp(keep("glass", () => {
    part(() => {
      poly([[73, 66], [137, 66], [142, 114], [78, 114]], K);
      const panes = [[[77, 70], [104, 70], [99, 88], [79, 91], 0.3], [[108, 70], [133, 70], [135, 86], [104, 89], 0.75], [[80, 95], [99, 92], [105, 110], [83, 110], 0.6], [[104, 93], [135, 90], [138, 110], [110, 110], 0.12]];
      panes.forEach((p) => {
        poly(p.slice(0, 4), tone(p[4]));
        line(p[0][0] + 3, p[0][1] + 3, p[0][0] + 12, p[0][1] + 3, W, 2); line(p[0][0] + 3, p[0][1] + 3, p[0][0] + 4, p[0][1] + 11, W, 2);
      });
      oval(102, 91, 8, 8, K); oval(102, 91, 5, 5, W); spark(102, 91, 3, K);
    }, K, 2);
  }, null));
  for (let i = 0; i < 4; i++) { const g0 = (t + i * 9) % 36; if (g0 < 8) star([97, 128, 98, 132][i], [77, 75, 105, 102][i], g0 < 4 ? 5 : 3); }
  part(() => { trail([[55, 76], [70, 90], [81, 87 + dab]], shade(lv(70, 30), 0.3, 0.8), 11); oval(83, 87 + dab, 7, 6, skin); line(80, 90 + dab, 86, 88 + dab, K); }, K, 2);
  part(() => { line(85, 85 + dab, 96, 92 + dab, K, 7); line(87, 84 + dab, 94, 89 + dab, W); line(97, 93 + dab, 110, 101 + dab, tone(0.15), 4); }, K, 1);
  trail([[84, 84 + dab], [88, 66], [78, 58], [70, 62]], K, 1);
  const sp = t % 12;
  for (let i = 0; i < 8; i++) {
    const p = ((sp + i * 1.5) % 12) / 12, a = -2.8 + i * 0.45;
    const x = 112 + Math.cos(a) * p * 26, y = 102 + Math.sin(a) * p * 26 + p * p * 16;
    part(() => { oval(x, y, p < 0.4 ? 1.8 : 0.8, p < 0.4 ? 1.8 : 0.8, W); }, K, 1);
  }
  if (sp < 6) star(112, 103, 6);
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
return stained_glass_artisan_mono;
},
function(){
const bookmark_ribbon_drop_mono = (() => {
// Pixel Grove #6246 栞が下がる保存マーク　12fps・36コマ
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
const scene = (f) => {
  const t = (f + 19) % 36;
  const k = t < 10 ? t / 10 : 1;
  const bounce = t >= 10 && t < 18 ? Math.round(Math.sin((t - 10) / 8 * Math.PI) * 7) : 0;
  const len = 22 + 83 * (1 - (1 - k) * (1 - k)) + bounce;
  const sway = wave(t, 18) * (t >= 10 ? 4 : 1);
  part(() => {
    const bottom = 26 + len;
    for (let y = 26; y <= bottom; y++) {
      const q = (y - 26) / len, dx = Math.round(sway * q * q);
      for (let x = 46; x <= 110; x++) {
        const notch = y - (bottom - 22);
        if (notch > 0 && Math.abs(x - 78) < notch * 1.45) continue;
        const d = x < 53 ? 0.3 : x < 56 ? 0.02 : x < 92 ? 0.82 : x < 100 ? 0.92 : 1;
        px(x + dx, y, x === 58 + Math.floor((y % 8) / 6) || x === 98 ? (y % 5 < 3 ? W : K) : tone(d)(x, y));
      }
    }
  }, K, 3);
  part(() => { rect(32, 15, 93, 14, shade(lv(14, 17), 0, 0.85)); line(34, 18, 122, 18, W, 2); for (const x of [39, 117]) { oval(x, 22, 3, 3, K); px(x - 1, 21, W); } }, K, 2);
  const sp = t >= 10 && t < 15 ? (t - 10) / 5 : t >= 15 ? 1 : 0;
  if (sp > 0) {
    const r = sp * 21 + (t >= 15 && t < 19 ? 3 : 0), dx = Math.round(sway * 0.3);
    part(() => {
      const pts = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * 0.45 : r; pts.push([78 + dx + Math.cos(a) * q, 67 + Math.sin(a) * q]); }
      poly(pts, W);
      if (r > 12) for (let i = 0; i < 10; i += 2) line(78 + dx, 67, pts[i][0], pts[i][1], tone(0.4));
      trail([...pts, pts[0]], K, 2);
    }, W, 2);
  }
  if (t >= 15 && t < 25) {
    const d = 30 + (t - 15) * 2.4;
    for (const [ax, ay] of [[-1, -0.55], [1, -0.55], [-1, 0.05], [1, 0.05], [-1, 0.65], [1, 0.65]]) { const x = 78 + ax * d, y = 67 + ay * d; line(x, y, x + ax * 8, y + ay * 8, K, 3); }
  }
  if (t < 10) for (const x of [34, 122]) line(x, len + 14, x, len - 2, K, 2);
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
return bookmark_ribbon_drop_mono;
},
function(){
const puffin_colorful_beak_mono = (() => {
// Pixel Grove #6247 彩りクチバシのツノメドリ　12fps・36コマ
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
  const nod = Math.round(wave(t, 18) * 5 * (t < 18 ? 1 : 0.4));
  const black = shade(lb(62, 88, 48, 44), 0.7, 1);
  part(() => { for (const x of [52, 88]) { rect(x, 118, 7, 16, tone(0.3)); poly([[x - 11, 139], [x + 2, 130], [x + 18, 139]], tone(0.45)); line(x + 3, 132, x + 3, 138, K); line(x - 3, 136, x - 5, 138, K); } }, K, 2);
  part(() => { poly([[22, 112], [46, 93], [54, 116]], K); line(28, 110, 44, 98, W); line(34, 113, 48, 104, W); }, K, 1);
  part(() => { oval(66, 91, 39, 37, black); }, K, 2);
  part(() => { oval(76, 98, 23, 28, shade(lb(70, 90, 32, 38), 0, 0.5)); for (let i = 0; i < 14; i++) { const x = 66 + hash(i, 4) * 24, y = 96 + hash(i, 5) * 24; line(x, y, x + 1, y + 2, K); } }, null);
  part(() => { oval(45, 93, 14, 25, black); trail([[41, 101], [43, 113], [50, 122]], W, 2); trail([[47, 98], [49, 110], [54, 117]], W); trail([[38, 84], [42, 76], [50, 72]], W); }, W, 1);
  part(() => { oval(72 + nod, 45, 29, 28, shade(lb(68 + nod, 38, 34, 32), 0.7, 1)); trail([[52 + nod, 34], [61 + nod, 24], [74 + nod, 20]], W, 2); }, K, 2);
  part(() => { oval(81 + nod, 52, 19, 18, shade(lb(76 + nod, 44, 26, 24), 0, 0.45)); }, W, 1);
  const ex = 82 + nod;
  if (t === 28 || t === 29) line(ex - 4, 47, ex + 5, 47, K, 3);
  else { oval(ex, 45, 4, 6, K); rect(ex - 2, 41, 2, 3, W); trail([[ex - 7, 39], [ex, 34], [ex + 9, 41]], K, 2); line(ex + 4, 48, ex - 7, 61, K); }
  part(() => {
    poly([[95 + nod, 38], [118 + nod, 45], [139 + nod, 63], [120 + nod, 66], [95 + nod, 68]], tone(0.02));
    poly([[95 + nod, 38], [106 + nod, 41], [106 + nod, 68], [95 + nod, 68]], tone(0.3));
    line(108 + nod, 42, 108 + nod, 66, K, 3);
    poly([[124 + nod, 50], [139 + nod, 63], [126 + nod, 65]], tone(0.7));
    line(116 + nod, 49, 116 + nod, 62, K, 2); line(124 + nod, 54, 122 + nod, 62, K, 2);
    trail([[97 + nod, 57], [116 + nod, 56], [137 + nod, 63]], K, 2);
  }, K, 2);
  const flap = Math.round(wave(t, 9) * 3);
  part(() => {
    poly([[108 + nod, 68], [119 + nod, 66], [127 + nod, 78], [123 + nod + flap, 94], [112 + nod, 82]], shade(lc(108 + nod, 20), 0, 0.65));
    poly([[123 + nod + flap, 90], [116 + nod + flap * 2, 106], [132 + nod + flap * 2, 103]], tone(0.3));
    oval(115 + nod, 73, 2.5, 2.5, W); oval(115 + nod, 73, 1, 1, K);
    trail([[113 + nod, 78], [119 + nod, 81]], K);
    for (let i = 0; i < 3; i++) trail([[118 + nod + i * 2, 78 + i * 5], [121 + nod + i * 2, 81 + i * 5], [117 + nod + i * 2, 83 + i * 5]], K);
  }, K, 2);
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
return puffin_colorful_beak_mono;
},
function(){
const tamago_sando_cut_mono = (() => {
// Pixel Grove #6248 厚焼き玉子サンド断面　12fps・36コマ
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
  const j = wave(t, 12);
  const sando = (x, y, lag) => {
    const w = Math.round(wave(t + lag, 12) * (t < 24 ? 4 : 1.2));
    const bread = (top) => {
      poly([[x, top + 7], [x + 7, top], [x + 53, top], [x + 60, top + 7], [x + 60, top + 21], [x, top + 21]], tone(0.55));
      poly([[x + 4, top + 8], [x + 9, top + 3], [x + 51, top + 3], [x + 56, top + 8], [x + 56, top + 18], [x + 4, top + 18]], W);
      for (let i = 0; i < 22; i++) { const bx = x + 7 + (i * 17) % 46, by = top + 5 + (i * 5) % 12; px(bx, by, K); if (i % 3 === 0) px(bx + 1, by, K); }
    };
    part(() => { bread(y + 52); }, K, 2);
    part(() => {
      for (let i = 2; i <= 58; i++) {
        const k = i / 60, lift = Math.round(Math.sin(k * Math.PI) * (5 + w));
        for (let yy = y + 22 - lift; yy < y + 55; yy++) {
          const v = yy - (y + 22 - lift);
          px(x + i, yy, v < 4 ? W : yy > y + 48 ? tone(0.45)(x + i, yy) : tone(0.07)(x + i, yy));
        }
      }
      for (let r = 0; r < 3; r++) {
        const yy = y + 30 + r * 7;
        trail([[x + 8 + r * 3, yy + 2], [x + 18 + r * 2, yy - 2], [x + 30, yy + 3], [x + 42 - r * 3, yy - 1], [x + 52 - r * 2, yy + 1]], K, r === 1 ? 2 : 1);
      }
      oval(x + 13, y + 25 - w, 4, 2, W);
    }, K, 2);
    part(() => { bread(y + 1 - Math.max(0, Math.round(w * 0.7)) - 3); }, K, 2);
  };
  sando(12, 33, 0);
  sando(82, 60, 4);
  for (const [x0, y0, lag] of [[97, 42, 0], [120, 46, 12]]) {
    const p = ((t + lag) % 24) / 24;
    for (let i = 0; i < 18; i++) rect(x0 + Math.round(Math.sin(i * 0.45 + t / 36 * TAU * 2) * 4), y0 - p * 16 - i, 2, 1, K);
  }
  if (t % 18 < 10) star(21, 21, t % 18 < 5 ? 8 : 5);
  if ((t + 9) % 18 < 10) star(63, 131, 5);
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
return tamago_sando_cut_mono;
},
function(){
const antler_velvet_mono = (() => {
// Pixel Grove #6249 袋角の枝角　12fps・48コマ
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
  const grow = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
  const limb = (pts, w, tipLen) => {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], tone(0.42), w - (i === n - 1 ? 2 : 0));
    const a = pts[n - 1], b = pts[n], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const e = [b[0] + (b[0] - a[0]) / d * tipLen, b[1] + (b[1] - a[1]) / d * tipLen];
    line(b[0], b[1], e[0], e[1], tone(0.2), w - 5);
    oval(e[0], e[1], (w - 5) / 2, (w - 5) / 2, W);
  };
  for (const s of [-1, 1]) {
    const X = (x) => 78 + s * x;
    part(() => {
      limb([[X(9), 124], [X(23), 96], [X(41), 72], [X(46), 39]], 15, grow * 9);
      limb([[X(20), 100], [X(9), 78], [X(11), 61]], 12, grow * 7);
      limb([[X(39), 75], [X(57), 64], [X(62), 45]], 12, grow * 7);
      limb([[X(43), 50], [X(32), 36], [X(30), 27]], 10, grow * 5);
      trail([[X(9) - 4, 120], [X(23) - 4, 92], [X(41) - 4, 70], [X(46) - 3, 42]], W, 3);
      trail([[X(9) + 5, 126], [X(23) + 5, 99], [X(41) + 5, 74]], K, 2);
      for (let i = 0; i < 130; i++) {
        const x = Math.round(X(5 + hash(i, s + 4) * 60)), y = Math.round(28 + hash(i, s + 9) * 94);
        if (g[y * N + x]) line(x, y, x + s, y - 2, i % 3 ? K : W);
      }
    }, K, 2);
  }
  part(() => {
    oval(78, 129, 31, 11, shade(lb(78, 124, 34, 18), 0.15, 0.95));
    for (let i = 0; i < 26; i++) { const x = 52 + i * 2, y = 124 + (i * 7) % 9; line(x, y, x + 1, y - 2, W); }
    trail([[60, 123], [70, 119], [86, 119], [96, 123]], W, 2);
  }, K, 2);
  for (let i = 0; i < 12; i++) {
    const p = ((t + i * 4) % 48) / 48;
    const x = 22 + (i * 39) % 113 + Math.round(wave(p, 1, i) * 4), y = 104 - p * 84;
    if (i % 3 === 0) star(x, y, p > 0.2 && p < 0.7 ? 5 : 3); else part(() => { poly([[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]], W); }, K, 1);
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
return antler_velvet_mono;
},
function(){
const oxygen_concentrator_mono = (() => {
// Pixel Grove #6250 在宅の酸素濃縮機　12fps・24コマ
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
  stamp(keep("body", () => {
    part(() => { for (const x of [32, 83]) { oval(x, 137, 8, 6, K); oval(x, 137, 3, 2, W); } }, K, 1);
    part(() => {
      const f = shade(lc(21, 78), 0, 0.6);
      rect(21, 34, 77, 99, f); rect(27, 28, 65, 6, f); rect(28, 133, 63, 3, K);
      line(96, 38, 96, 130, K); line(26, 38, 26, 128, W, 3);
    }, K, 2);
    part(() => { rect(41, 16, 37, 7, tone(0.55)); rect(41, 22, 7, 8, tone(0.75)); rect(71, 22, 7, 8, tone(0.75)); line(43, 18, 75, 18, W, 2); }, K, 2);
    for (let y = 90; y < 122; y += 6) { rect(32, y, 52, 2, K); rect(32, y + 2, 52, 1, W); }
  }, null));
  part(() => {
    rect(30, 39, 59, 34, tone(0.55));
    rect(36, 45, 30, 20, K);
    const bars = 2 + Math.floor(t / 4) % 4;
    for (let i = 0; i < bars; i++) rect(40 + i * 5, 61 - i * 3, 3, i * 3 + 2, W);
    oval(77, 55, 9, 9, W); oval(77, 55, 9, 9, null);
    const a = -1.57 + Math.sin(t / 24 * TAU) * 1.2;
    line(77, 55, 77 + Math.cos(a) * 7, 55 + Math.sin(a) * 7, K, 2); oval(77, 55, 1.5, 1.5, K);
    for (let i = 0; i < 5; i++) { const b = Math.PI + i * Math.PI / 4; px(77 + Math.cos(b) * 7, 55 + Math.sin(b) * 7, K); }
  }, K, 2);
  const on = Math.floor(t / 6) % 2;
  part(() => { oval(84, 80, 4, 4, on ? W : K); }, K, 2);
  if (on) for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.78; line(84 + Math.cos(a) * 6, 80 + Math.sin(a) * 6, 84 + Math.cos(a) * 8, 80 + Math.sin(a) * 8, K); }
  part(() => { trail([[110, 68], [109, 48], [123, 40], [139, 48], [138, 101], [128, 127], [99, 122]], tone(0.1), 5); }, K, 1);
  part(() => {
    rect(103, 79, 32, 54, W); rect(106, 75, 26, 4, W);
    const top = 96 + Math.round(wave(t, 12) * 1.4);
    rect(103, top, 32, 133 - top, tone((x, y) => 0.18 + 0.4 * clamp((x - 112) / 22)));
    line(103, top, 134, top, K, 2); line(105, top - 2, 130, top - 2, W);
    line(119, 79, 119, 126, K, 2); line(121, 79, 121, 124, W);
    for (let i = 0; i < 7; i++) {
      const p = ((t + i * 24 / 7) % 24) / 24, x = 110 + (i * 9) % 20 + Math.round(wave(p, 0.5, i) * 2), y = 127 - p * 28;
      const r = i % 2 ? 3 : 2; oval(x, y, r, r, K); oval(x, y, r - 1, r - 1, W);
    }
    rect(107, 83, 3, 46, W); for (let y = 86; y < 126; y += 8) line(128, y, 133, y, K);
  }, K, 2);
  part(() => { rect(106, 65, 26, 11, shade(lc(106, 26), 0, 0.7)); for (let x = 110; x < 130; x += 5) line(x, 66, x, 74, K); rect(102, 75, 34, 6, tone(0.8)); }, K, 2);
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
return oxygen_concentrator_mono;
}
]);
