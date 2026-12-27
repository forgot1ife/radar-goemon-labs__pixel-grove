window.pixelBatch("6241-iso",[
function(){
const obsidian_throwing_star_iso = (() => {
// Pixel Grove #6241 黒曜石の八芒手裏剣　12fps・24コマ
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
  const base = t / 24 * Math.PI * 1.5;
  const lift = Math.round(wave(t, 24) * 1);
  const pt = (a, r, z) => at(Math.cos(a) * r, Math.sin(a) * r, z + lift);
  oval(40, 57, 24, 11, (x, y) => (x + y) % 2 ? "#aab2c8" : null);
  const rim = [];
  for (let i = 0; i < 8; i++) {
    const a = base + i * TAU / 8, r = i % 2 === 0 ? 24 : 20;
    rim.push([a - TAU / 16, 9], [a + 0.14, r]);
  }
  part(() => {
    for (let z = -5; z < 2; z++) poly(rim.map(p => pt(p[0], p[1], z)), z < -3 ? "#1a1230" : "#2c1e4c");
    for (let i = 0; i < 8; i++) {
      const a = base + i * TAU / 8, r = i % 2 === 0 ? 24 : 20;
      const tip = pt(a + 0.14, r, 2), l = pt(a - TAU / 16, 9, 2), rr = pt(a + TAU / 16, 9, 2), c = pt(a, 3, 2);
      const lit = Math.cos(a - 3.9);
      poly([c, l, tip], lit > 0.3 ? "#7a52c8" : lit > -0.4 ? "#53328f" : "#3a2266");
      poly([c, tip, rr], lit > 0.3 ? "#3a2a58" : lit > -0.4 ? "#241a3a" : "#161026");
      line(l[0], l[1], tip[0], tip[1], lit > 0 ? "#c9a6ff" : "#8660c8");
    }
  }, K);
  part(() => { const c = pt(0, 0, 2); oval(c[0], c[1] + 2, 12, 6, "#140f20"); oval(c[0], c[1], 12, 6, sh(["#1d1630", "#33264f", "#55407c"], ld(c[0] + 10, c[1] + 5, c[0] - 10, c[1] - 5))); }, K);
  part(() => { const c = pt(0, 0, 3); oval(c[0], c[1], 7, 3.5, "#d8a83a"); oval(c[0], c[1] - 1, 4.5, 3, "#b01226"); oval(c[0] - 1, c[1] - 2, 2.5, 1.5, "#ea2e3e"); px(c[0] - 2, c[1] - 3, "#ffffff"); }, K);
  const g1 = pt(3.9 + wave(t, 24) * 0.5, 15, 3);
  spark(g1[0], g1[1], t % 12 < 6 ? 3 : 2, "#f2e6ff");
  for (let i = 0; i < 10; i++) { const p = pt(base + 0.6 - i * 0.07, 23.5, 0); px(p[0], p[1], "#8660c8"); const q = pt(base + 3.75 - i * 0.07, 23.5, 0); px(q[0], q[1], "#8660c8"); }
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
return obsidian_throwing_star_iso;
},
function(){
const pinecone_snow_branch_iso = (() => {
// Pixel Grove #6242 雪化粧の松ぼっくり枝　12fps・48コマ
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
  const sway = Math.round(wave(t, 48) * 1);
  part(() => { cube(-16, -16, -19, 32, 32, 4, "#eaf4ff", "#a9c4e4", "#8aa8d0"); }, "#44608c");
  oval(40, 56, 14, 6, "#c8dcf4");
  const needle = (x, y, ang, len) => {
    for (let i = -3; i <= 3; i++) { const a = ang + i * 0.26; line(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len * 0.75, i % 2 ? "#1d6b45" : "#2f9258", 2); }
    for (let i = -2; i <= 2; i += 2) { const a = ang + i * 0.26; line(x, y, x + Math.cos(a) * (len - 3), y + Math.sin(a) * (len - 3) * 0.75, "#6cc47a"); }
  };
  part(() => { needle(24, 18 + sway, 3.6, 14); needle(36, 20, 4.5, 11); needle(55, 30, 5.3, 12); }, "#0c2e24");
  part(() => { needle(24, 21 + sway, 2.3, 13); needle(56, 31, 0.8, 12); }, "#0c2e24");
  part(() => {
    trail([[66, 35], [52, 27], [38, 22], [20, 17 + sway]], "#6c3c1e", 4);
    trail([[66, 33], [52, 25], [38, 20], [20, 15 + sway]], "#b47840", 2);
    trail([[40, 23], [40, 30 + sway]], "#7a4a26", 3);
  }, K);
  part(() => { oval(40, 41 + sway, 10, 13, "#5a3018"); }, K);
  for (let r = 0; r < 5; r++) {
    const y = 33 + r * 4.8 + sway, w = [8, 11, 12, 10, 6][r], n = [3, 4, 4, 3, 2][r];
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, x = 40 - w + k * 2 * w, yy = y + Math.sin(k * Math.PI) * 3 - 1;
      part(() => {
        poly([[x - 3, yy - 1], [x, yy - 3], [x + 3, yy - 1], [x, yy + 3]], x < 37 ? "#b57438" : x < 44 ? "#94582a" : "#66381c");
        line(x - 2, yy - 1, x, yy - 3, "#e0a860"); line(x, yy - 3, x + 2, yy - 1, "#cf9460");
      }, "#3c1e10");
    }
  }
  const snow = ["#a9c4e4", "#d3e4f6", "#f3f9ff", "#ffffff"];
  part(() => { oval(40, 33 + sway, 10, 5, "#a9c4e4"); oval(40, 31 + sway, 10, 4.5, sh(snow, lb(37, 30 + sway, 13, 8))); oval(36, 28 + sway, 5, 3, "#f3f9ff"); }, "#44608c");
  part(() => { oval(54, 24, 8, 3.5, sh(snow, lb(52, 22, 10, 6))); oval(27, 14 + sway, 7, 3, sh(snow, lb(25, 12 + sway, 9, 5))); }, "#44608c");
  for (let i = 0; i < 9; i++) {
    const p = ((t + Math.floor(hash(i, 2) * 48)) % 48) / 48;
    const x = 13 + i * 6.6 + Math.round(wave(p, 0.5, i) * 2), y = 11 + p * 52;
    if (i % 3 === 0) { spark(x, y, 2, "#5a8ac8"); px(x, y, "#ffffff"); } else { rect(x, y, 2, 2, "#7fb0e8"); px(x, y, "#e8f4ff"); }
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
return pinecone_snow_branch_iso;
},
function(){
const calligraphy_water_dropper_iso = (() => {
// Pixel Grove #6243 青磁の丸い水滴入れ　12fps・36コマ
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
  const tilt = (seg(t, 4, 12) - seg(t, 26, 34)) * 0.18;
  const P = (x, y) => rot(x, y, 34, 45, tilt);
  const jade = ["#2f7568", "#4c9b88", "#72c0a8", "#a2dfc8", "#dcfbee"];
  part(() => { cube(-16, -16, -21, 32, 32, 4, "#a86c3c", "#74441e", "#5c3418"); face([[-13, -13, -17], [13, -13, -17], [13, 13, -17], [-13, 13, -17]], "#c4884c"); }, K);
  oval(36, 56, 18, 8, "#9c6434");
  part(() => {
    const a = P(46, 37), b = P(59, 36), c = P(59, 41), d = P(46, 49);
    poly([a, b, c, d], sh(jade, ld(46, 36, 54, 50)));
    oval(b[0], b[1] + 2.5, 1.8, 3, "#a2dfc8"); oval(b[0], b[1] + 2.5, 0.8, 1.6, "#1f5048");
  }, K);
  part(() => {
    oval(34, 45, 18, 14, (x, y) => jade[clamp(Math.floor(lb(34, 42, 21, 19)(x, y) * 4.4 + (bay(x, y) - 0.5) * 0.7), 0, 4)]);
    oval(34, 58, 10, 3, "#2f7568");
    const h = P(25, 38); oval(h[0], h[1], 4, 2.5, "#e8fff6");
    for (let an = 0.15; an < 3.0; an += 0.05) px(34 + Math.cos(an) * 17, 45 + Math.sin(an) * 6, "#3f8874");
  }, K);
  part(() => { const m = P(34, 33); oval(m[0], m[1] + 1, 10, 5, "#4c9b88"); oval(m[0], m[1], 9, 4.5, sh(jade, ld(m[0] + 8, m[1] + 4, m[0] - 8, m[1] - 4))); }, K);
  part(() => { const m = P(34, 29); ball(m[0], m[1], 4, 3.5, jade); }, K);
  const tip = P(60, 40);
  const drop = (x, y, r) => part(() => { oval(x, y, r, r + 0.5, "#7fd4f8"); poly([[x - r, y - 0.5], [x + r, y - 0.5], [x, y - r * 2.6]], "#7fd4f8"); px(x - 1, y - 1, "#ffffff"); }, "#1c5f8e");
  if (t >= 12 && t < 17) drop(tip[0] + 2, tip[1] + 2 + (t - 12) * 0.3, 1 + (t - 12) * 0.3);
  if (t >= 17 && t < 26) drop(tip[0] + 2, tip[1] + 4 + (t - 17) * (t - 17) * 0.23, 2.2);
  part(() => { oval(61, 61, 6, 3, "#8fd8f8"); px(58, 60, "#ffffff"); px(59, 60, "#ffffff"); }, "#2a6f9e");
  if (t >= 25 && t < 34) { const r = (t - 25) / 9; for (const s of [-1, 1]) { const x = 61 + s * (3 + r * 4), y = 59 - Math.sin(r * Math.PI) * 6; rect(x, y, 2, 2, "#3f9ed4"); } }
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
return calligraphy_water_dropper_iso;
},
function(){
const ink_blot_slime_iso = (() => {
// Pixel Grove #6244 万年筆インクの黒スライム　12fps・36コマ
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
  const q = wave(t, 36);
  const rx = 20 + q * 2.5, ry = 18 - q * 2.5, cy = 52 - ry;
  const ink = ["#0b0920", "#161238", "#231f58", "#343486", "#4f66c8"];
  part(() => { cube(-16, -16, -18, 32, 32, 3, "#f6f0dc", "#c8bc9c", "#a89c7c"); for (let i = -12; i <= 12; i += 6) line(...at(-14, i, -15), ...at(14, i, -15), "#b8c8dc"); }, K);
  part(() => { oval(40, 52, rx + 7, (rx + 7) / 2, "#161238"); oval(18, 57, 4, 2, "#161238"); oval(62, 55, 3, 1.5, "#161238"); oval(46, 66, 3, 1.5, "#161238"); }, K);
  part(() => {
    const body = (x, y) => ink[clamp(Math.floor(lb(40, cy, rx + 1, ry + 5)(x, y) * 4.2 + (bay(x, y) - 0.5) * 0.8), 0, 4)];
    oval(40, cy, rx, ry, body);
    rect(40 - rx, cy, rx * 2 + 1, 52 - cy, body);
    oval(40, 52, rx, rx / 2, body);
    poly([[34, cy - ry + 3], [41 + q * 3, cy - ry - 4], [46, cy - ry + 3]], "#231f58");
    for (let a = 3.5; a < 4.4; a += 0.04) rect(40 + Math.cos(a) * (rx - 4), cy + Math.sin(a) * (ry - 3), 2, 2, "#8fb4ff");
    px(40 + rx - 5, cy + 5, "#6f8cf0"); rect(40 + rx - 4, cy - 1, 2, 4, "#4f66c8");
  }, K);
  const blink = t >= 20 && t < 23;
  for (const [ex, ey] of [[29, Math.round(cy + 5)], [42, Math.round(cy + 9)]]) {
    if (blink) line(ex - 3, ey - 1, ex + 3, ey + 2, "#e8f0ff", 2);
    else { oval(ex, ey, 3.8, 5, "#f8fbff"); oval(ex - 1, ey + 1, 1.8, 2.3, "#171232"); px(ex - 2, ey, "#ffffff"); }
  }
  trail([[32, cy + 14], [35, cy + 17], [38, cy + 17]], "#8fb4ff");
  for (let i = 0; i < 4; i++) {
    const p = ((t + i * 9) % 36) / 36, s = i % 2 ? 1 : -1;
    const x = 40 + s * (16 + p * 10 + (i > 1 ? -5 : 0)), y = cy - 6 - Math.sin(p * Math.PI) * 13 + p * 16;
    if (p < 0.85) part(() => { oval(x, y, p < 0.4 ? 2 : 1.2, p < 0.4 ? 2 : 1.2, "#343486"); px(x - 1, y - 1, "#8fb4ff"); }, K);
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
return ink_blot_slime_iso;
},
function(){
const stained_glass_artisan_iso = (() => {
// Pixel Grove #6245 ステンドグラスの職人　12fps・36コマ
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
  const skin = ["#c57d5c", "#e8a67e", "#ffcba4", "#ffe4c8"];
  const dab = t % 12 < 6 ? 0 : 1;
  part(() => { for (const [x, y] of [[-12, 12], [14, -8], [14, 12]]) cube(x, y, -18, 4, 4, 8, "#a96a34", "#7a4424", "#5c3418"); }, K);
  stamp(make(() => {
  part(() => {
    poly([[17, 25], [32, 22], [37, 46], [15, 52]], sh(["#23456e", "#31649a", "#4a8cc4"], lc(15, 23)));
    poly([[21, 29], [30, 27], [34, 46], [20, 50]], sh(["#7a4a22", "#a86c34", "#cf9450"], lc(20, 15)));
    line(21, 29, 23, 25, "#7a4a22", 2); line(30, 27, 29, 23, "#7a4a22", 2);
  }, K);
  part(() => {
    ball(25, 16, 8.5, 9, skin);
    oval(24, 9, 9.5, 5, "#5a2f20"); rect(16, 10, 4, 11, "#5a2f20"); oval(21, 6, 5, 3, "#7c4630");
    rect(16, 10, 18, 2, "#d8433a");
  }, K);
  rect(27, 16, 2, 3, K); rect(32, 16, 1, 3, K); line(29, 22, 31, 22, "#a4484a"); rect(25, 20, 2, 1, "#f08a80");
  }, null), 0, 3);
  part(() => { cube(-15, -12, -10, 34, 29, 4, "#d89a54", "#a96a34", "#8a5428"); }, K);
  const zt = -6;
  part(() => {
    face([[-5, -9, zt], [16, -9, zt], [16, 9, zt], [-5, 9, zt]], "#3c3a48");
    const panes = [[[-3, -7], [5, -7], [4, -1], [-3, 0], "#2f7fe0", "#8fd0ff"], [[7, -7], [14, -7], [14, 1], [6, -1], "#d9323c", "#ff8a80"], [[-3, 2], [3, 1], [5, 7], [-3, 7], "#e83c4a", "#ffa49a"], [[5, 1], [14, 3], [14, 7], [7, 7], "#2a62c8", "#7ab8ff"]];
    panes.forEach((p, i) => {
      face(p.slice(0, 4).map(q => [q[0], q[1], zt]), p[4]);
      line(...at(p[0][0] + 1, p[0][1] + 1, zt), ...at(p[0][0] + 4, p[0][1] + 1, zt), p[5]);
      const gl = (t + i * 9) % 36;
      if (gl < 8) { const m = at((p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2, zt); spark(m[0], m[1], gl < 4 ? 2 : 1, "#ffffff"); }
    });
    const c = at(5.5, 0, zt); oval(c[0], c[1], 3, 2, "#ffd23e");
  }, K);
  part(() => { trail([[30, 33], [36, 40], [41, 37 + dab]], "#4a8cc4", 5); ball(42, 37 + dab, 3, 3, skin); }, K);
  part(() => { line(43, 36 + dab, 47, 39 + dab, "#4a2a20", 3); line(47, 39 + dab, 52, 43 + dab, "#c8ccd8", 2); }, K);
  const sp = t % 12;
  for (let i = 0; i < 6; i++) {
    const p = ((sp + i * 2) % 12) / 12, a = -2.7 + i * 0.5;
    const x = 53 + Math.cos(a) * p * 12, y = 44 + Math.sin(a) * p * 12 + p * p * 7;
    rect(x, y, p < 0.4 ? 2 : 1, p < 0.4 ? 2 : 1, p < 0.5 ? "#ffd23e" : "#ff7a1f");
  }
  if (sp < 6) spark(53, 44, 2, "#fff6b0");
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
return stained_glass_artisan_iso;
},
function(){
const bookmark_ribbon_drop_iso = (() => {
// Pixel Grove #6246 栞が下がる保存マーク　12fps・36コマ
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
const scene = (f) => {
  const t = (f + 19) % 36;
  const k = t < 10 ? t / 10 : 1;
  const bounce = t >= 10 && t < 18 ? Math.round(Math.sin((t - 10) / 8 * Math.PI) * 2) : 0;
  const len = 8 + 29 * (1 - (1 - k) * (1 - k)) + bounce;
  const sway = wave(t, 18) * (t >= 10 ? 2 : 0.5);
  const top = 22;
  const F = (x, z) => at(x, 0, z);
  part(() => {
    const bot = top - len, s = sway;
    const front = [F(-11, top), F(11, top), F(11 + s, bot), F(s, bot + 9), F(-11 + s, bot)];
    for (let d = 5; d >= 1; d--) poly(front.map(p => [p[0] + d, p[1] - d / 2]), "#7c0f22");
    poly(front, "#e2303e");
    poly([F(-11, top), F(-8, top), F(-8 + s, bot + 3), F(-11 + s, bot)], "#ff6a60");
    poly([F(7, top), F(11, top), F(11 + s, bot), F(7 + s, bot + 4)], "#b5192e");
  }, K);
  part(() => { cube(-15, -4, top, 30, 8, 5, "#d2dcf0", "#8a98b8", "#5c6a8a"); }, K);
  const sp = t >= 10 && t < 15 ? (t - 10) / 5 : t >= 15 ? 1 : 0;
  const c = F(Math.round(sway * 0.3), 3);
  if (sp > 0) {
    const r = sp * 8 + (t >= 15 && t < 19 ? 1.5 : 0);
    part(() => {
      const pts = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * 0.45 : r; const u = Math.cos(a) * q; pts.push([c[0] + u, c[1] + Math.sin(a) * q + u * 0.5]); }
      poly(pts, "#ffffff");
      if (r > 5) oval(c[0], c[1], 1.5, 1.5, "#ffe68a");
    }, "#8a1022");
  }
  if (t >= 15 && t < 23) {
    const d = 18 + (t - 15);
    for (const [ax, ay] of [[-1, -0.6], [1, -0.4], [-1, 0.4], [1, 0.6]]) { const x = c[0] + ax * d, y = c[1] + ay * d * 0.9; line(x, y, x + ax * 3, y + ay * 3, "#ffc93a", 2); }
  }
  oval(40, 66, 8 + len / 6, 3 + len / 14, (x, y) => (x + y) % 2 ? "#aab2c8" : null);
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
return bookmark_ribbon_drop_iso;
},
function(){
const puffin_colorful_beak_iso = (() => {
// Pixel Grove #6247 彩りクチバシのツノメドリ　12fps・36コマ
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
  const nod = Math.round(wave(t, 18) * 2 * (t < 18 ? 1 : 0.4));
  const black = ["#0f0c18", "#1d1a2c", "#332f48", "#55506e"];
  const white = ["#b4b4cc", "#dcdcea", "#f6f6fc", "#ffffff"];
  part(() => {
    cube(-16, -16, -22, 32, 32, 7, "#8c90a8", "#5c6078", "#44485e");
    face([[-12, -12, -15], [7, -13, -15], [11, 5, -15], [-4, 12, -15], [-13, 3, -15]], "#a8acc0");
    line(...at(-10, 16, -16), ...at(-4, 16, -21), "#383c50"); line(...at(16, -6, -16), ...at(16, 2, -20), "#2c3044");
  }, K);
  part(() => { for (const [x, y] of [[36, 53], [47, 56]]) { rect(x, y - 6, 3, 5, "#f58220"); poly([[x - 2, y], [x + 1, y - 3], [x + 8, y + 1], [x + 3, y + 1], [x + 1, y + 3]], "#ff9a2a"); } }, K);
  part(() => { poly([[18, 46], [28, 36], [32, 48]], "#1d1a2c"); }, K);
  part(() => { ball(37, 38, 14, 15, black); }, K);
  part(() => { oval(43, 40, 9, 11, sh(white, lb(40, 36, 13, 16))); }, null);
  part(() => { oval(28, 39, 6, 11, sh(black, lb(27, 35, 7, 12))); trail([[26, 42], [28, 47], [31, 50]], "#55506e"); }, K);
  part(() => { ball(41 + nod, 20, 11.5, 11, black); }, K);
  part(() => { oval(45 + nod, 23, 7, 7.5, sh(white, lb(43 + nod, 20, 9, 10))); }, null);
  const ex = 44 + nod;
  if (t === 28 || t === 29) line(ex - 1, 20, ex + 2, 21, K);
  else { rect(ex, 18, 3, 4, K); px(ex, 18, "#ffffff"); line(ex - 2, 17, ex + 3, 16, "#e8603a"); }
  part(() => {
    poly([[49 + nod, 20], [55 + nod, 24], [63 + nod, 34], [55 + nod, 33], [47 + nod, 30]], "#ff8a1f");
    poly([[49 + nod, 20], [53 + nod, 23], [51 + nod, 32], [47 + nod, 30]], "#ffd23e");
    poly([[50 + nod, 18], [56 + nod, 22], [64 + nod, 33], [55 + nod, 24]], "#ffb042");
    line(54 + nod, 23, 52 + nod, 32, "#8a3a18");
    trail([[48 + nod, 26], [55 + nod, 28], [62 + nod, 33]], "#b84a14");
  }, K);
  const flap = Math.round(wave(t, 9) * 1.4);
  part(() => {
    poly([[52 + nod, 33], [57 + nod, 31], [61 + nod, 37], [59 + nod + flap, 45], [54 + nod, 39]], sh(["#7c8ea8", "#aebdd4", "#dfe9f6"], lc(52 + nod, 9)));
    poly([[59 + nod + flap, 44], [55 + nod + flap * 2, 49], [63 + nod + flap * 2, 49]], "#aebdd4");
    px(55 + nod, 35, K);
  }, "#2c3854");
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
return puffin_colorful_beak_iso;
},
function(){
const tamago_sando_cut_iso = (() => {
// Pixel Grove #6248 厚焼き玉子サンド断面　12fps・36コマ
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
  const j = wave(t, 12) * (t < 24 ? 1 : 0.3);
  part(() => { oval(40, 55, 34, 17, "#8cb4dc"); oval(40, 52, 34, 17, "#f4f8ff"); oval(40, 52, 28, 13.5, "#d8e8f8"); }, K);
  const sando = (cx, cy, lag) => {
    const w = Math.round(wave(t + lag, 12) * (t < 24 ? 1.6 : 0.5));
    const eh = 12 + w;
    const P = (x, y, z) => [cx + x - y, cy + (x + y) / 2 - z];
    const slab = (z, h, top, left, right, inset) => {
      const a = -9 + inset, b = 9 - inset, c = -5 + inset, d = 5 - inset;
      poly([P(a, d, z), P(b, d, z), P(b, d, z + h), P(a, d, z + h)], left);
      poly([P(b, c, z), P(b, d, z), P(b, d, z + h), P(b, c, z + h)], right);
      poly([P(a, c, z + h), P(b, c, z + h), P(b, d, z + h), P(a, d, z + h)], top);
    };
    part(() => { slab(0, 5, "#fffdf4", "#fbf3dc", "#d39a52", 0); line(...P(-9, 5, 0), ...P(9, 5, 0), "#d39a52"); }, K);
    part(() => {
      slab(5, eh, "#fff39c", "#ffd023", "#f5b014", 0);
      line(...P(-9, 5, 5 + eh - 2), ...P(9, 5, 5 + eh - 2), "#fff39c");
      trail([P(-7, 5, 10), P(-3, 5, 12 + w), P(2, 5, 9), P(7, 5, 11)], "#d98a0c");
      trail([P(-5, 5, 7), P(0, 5, 8)], "#e89a10");
      const h = P(-6, 5, eh); rect(h[0], h[1], 2, 2, "#ffffff");
    }, "#7a4208");
    part(() => {
      const z = 5 + eh;
      slab(z, 5, "#fbf3dc", "#fffdf4", "#d39a52", 0);
      trail([P(-9, -5, z + 5), P(9, -5, z + 5), P(9, 5, z + 5), P(-9, 5, z + 5), P(-9, -5, z + 5)], "#d39a52", 2);
      for (let i = 0; i < 5; i++) { const q = P(-6 + i * 3, -2 + (i * 3) % 5, z + 5); px(q[0], q[1], "#e6d3ac"); }
    }, K);
  };
  sando(30, 43, 0);
  sando(51, 54, 4);
  for (const [x0, y0, lag] of [[47, 24, 0], [59, 28, 12]]) {
    const p = ((t + lag) % 24) / 24;
    for (let i = 0; i < 7; i++) px(x0 + Math.round(Math.sin(i * 0.9 + t / 36 * TAU * 2) * 1.5), y0 - p * 8 - i, "#f0a830");
  }
  if (t % 18 < 8) spark(14, 20, t % 18 < 4 ? 3 : 2, "#ffc42a");
  if ((t + 9) % 18 < 8) spark(23, 66, 2, "#ffc42a");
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
return tamago_sando_cut_iso;
},
function(){
const antler_velvet_iso = (() => {
// Pixel Grove #6249 袋角の枝角　12fps・48コマ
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
  const grow = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
  const vel = ["#4e2c1a", "#774628", "#a5683c", "#cf9460", "#f0c490"];
  part(() => { cube(-15, -15, -26, 30, 30, 7, "#a86c3c", "#74441e", "#5c3418"); face([[-11, -11, -19], [11, -11, -19], [11, 11, -19], [-11, 11, -19]], "#c4884c"); }, K);
  part(() => { oval(40, 53, 11, 6, "#4e2c1a"); oval(40, 51, 11, 5.5, sh(vel.slice(0, 4), lb(37, 49, 14, 9))); }, K);
  const limb = (pts, w, tipLen) => {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) { line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], vel[2], w - (i === n - 1 ? 1 : 0)); line(pts[i][0] - 1, pts[i][1] - 1, pts[i + 1][0] - 1, pts[i + 1][1] - 1, vel[3], 1); line(pts[i][0] + 2, pts[i][1] + 1, pts[i + 1][0] + 2, pts[i + 1][1] + 1, vel[1], 1); }
    const a = pts[n - 1], b = pts[n], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const e = [b[0] + (b[0] - a[0]) / d * tipLen, b[1] + (b[1] - a[1]) / d * tipLen];
    line(b[0], b[1], e[0], e[1], vel[3], w - 2);
    oval(e[0], e[1], (w - 2) / 2, (w - 2) / 2, vel[4]);
  };
  part(() => {
    limb([[43, 49], [48, 38], [57, 31], [59, 17]], 5, grow * 3);
    limb([[47, 40], [44, 31], [46, 24]], 4, grow * 3);
    limb([[56, 32], [63, 30], [66, 23]], 4, grow * 2);
  }, K);
  part(() => {
    limb([[37, 51], [29, 43], [19, 40], [16, 27]], 6, grow * 3);
    limb([[32, 45], [30, 34], [33, 27]], 5, grow * 3);
    limb([[20, 40], [13, 39], [11, 33]], 5, grow * 2);
    limb([[17, 32], [22, 24], [24, 19]], 4, grow * 2);
    for (let i = 0; i < 40; i++) { const x = Math.round(10 + hash(i, 5) * 30), y = Math.round(20 + hash(i, 9) * 30); if (g[y * N + x] === col(vel[2])) px(x, y, i % 2 ? vel[3] : vel[1]); }
  }, K);
  for (let i = 0; i < 11; i++) {
    const p = ((t + i * 4) % 48) / 48;
    const x = 14 + (i * 17) % 53 + Math.round(wave(p, 1, i) * 2), y = 45 - p * 32;
    if (i % 3 === 0) { spark(x, y, p > 0.2 && p < 0.7 ? 2 : 1, "#e8a81c"); px(x, y, "#fff2a0"); } else rect(x, y, 2, 2, "#ffc93a");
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
return antler_velvet_iso;
},
function(){
const oxygen_concentrator_iso = (() => {
// Pixel Grove #6250 在宅の酸素濃縮機　12fps・24コマ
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
  const aqua = ["#1f7ea6", "#35a8cc", "#62cde6", "#a8ecf6"];
  const z0 = -19;
  part(() => { for (const [x, y] of [[-14, 6], [-3, 6], [-3, -10]]) { const p = at(x, y, z0 - 2); oval(p[0], p[1], 2.5, 2.5, "#3a4256"); px(p[0] - 1, p[1] - 1, "#8c9ab8"); } }, K);
  part(() => {
    cube(-17, -12, z0, 17, 20, 34, "#ffffff", "#e4ecf8", "#b0bcd4");
    cube(-16, -11, z0 + 34, 15, 18, 2, "#f6faff", "#c8d4e8", "#98a6c0");
    line(...at(0, 8, z0 + 1), ...at(0, 8, z0 + 33), "#ffffff");
  }, K);
  const Lf = (x, z) => at(x, 8, z0 + z);
  poly([Lf(-15, 22), Lf(-2, 22), Lf(-2, 32), Lf(-15, 32)], "#35a8cc");
  poly([Lf(-13, 24), Lf(-6, 24), Lf(-6, 30), Lf(-13, 30)], "#14324c");
  const bars = 2 + Math.floor(t / 4) % 4;
  for (let i = 0; i < bars; i++) line(...Lf(-12 + i, 25), ...Lf(-12 + i, 25 + i), "#6cf0a0");
  const k = Lf(-4, 27); oval(k[0], k[1], 2, 2.3, "#f6faff"); px(k[0] + Math.round(Math.cos(t / 24 * TAU)), k[1] + Math.round(Math.sin(t / 24 * TAU)), "#1f7ea6");
  const led = Lf(-4, 19); rect(led[0], led[1], 2, 2, Math.floor(t / 6) % 2 ? "#45e070" : "#1f8a4a");
  for (let z = 4; z <= 16; z += 4) line(...Lf(-14, z), ...Lf(-4, z), "#7a88a8");
  for (let z = 8; z <= 24; z += 4) line(...at(0, -7, z0 + z), ...at(0, 3, z0 + z), "#6c7a98");
  part(() => { const h = z0 + 37; cube(-13, -6, h, 3, 3, 3, "#a8ecf6", "#62cde6", "#35a8cc"); cube(-13, 0, h, 3, 3, 3, "#a8ecf6", "#62cde6", "#35a8cc"); cube(-13, -6, h + 3, 3, 9, 2, "#a8ecf6", "#62cde6", "#35a8cc"); }, K);
  const bx = 56, by = 58;
  part(() => { cube(3, -10, z0, 14, 14, 2, "#62cde6", "#35a8cc", "#1f7ea6"); }, K);
  part(() => { trail([at(-6, -4, z0 + 36), [44, 17], [57, 20], [58, 31]], "#7fd8ee", 2); }, "#2a7a9a");
  part(() => {
    drum(bx, by - 2, 7, 20, ["#98d8e8", "#d6f6fc", "#ffffff"], "#e8fdff", 3.5);
    drum(bx, by - 2, 7, 12 + Math.round(wave(t, 12) * 0.6), aqua, "#a8ecf6", 3.5);
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 4) % 24) / 24, x = bx - 4 + (i * 5) % 9 + Math.round(wave(p, 0.5, i)), y = by - 1 - p * 11;
      oval(x, y, i % 2 ? 1.3 : 0.6, i % 2 ? 1.3 : 0.6, "#eaffff"); if (i % 2) px(x, y, "#62cde6");
    }
    line(bx - 5, by - 19, bx - 5, by - 3, "#ffffff", 2);
  }, "#1c5674");
  part(() => { drum(bx, by - 23, 4, 4, ["#8c9ab8", "#dfe8f4", "#ffffff"], "#ffffff", 2); drum(bx, by - 22, 6, 2, ["#1f7ea6", "#35a8cc", "#62cde6"], "#62cde6", 3); }, K);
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
return oxygen_concentrator_iso;
}
]);
