window.pixelBatch("6241-hi",[
function(){
const obsidian_throwing_star_hi = (() => {
// Pixel Grove #6241 黒曜石の八芒手裏剣　12fps・24コマ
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
  const base = t / 24 * Math.PI * 1.5, O = "#05030a";
  const obs = ["#08060e", "#100c1c", "#1a1430", "#281c48", "#3a2868", "#54388c", "#7650b4", "#9c74dc", "#c8a4fc", "#f0e0ff"];
  const pt = (a, r) => [82 + Math.cos(a) * r, 82 + Math.sin(a) * r];
  for (let i = 0; i < 2; i++) for (let k = 0; k < 34; k++) {
    const p = pt(base + 0.55 + i * Math.PI - k * 0.028, 73);
    const r = k < 10 ? 1.5 : k < 22 ? 0.8 : 0.2;
    oval(p[0], p[1], r, r, obs[k < 8 ? 8 : k < 20 ? 7 : 6]);
    if (k < 20) { const q = pt(base + 1.3 + i * Math.PI - k * 0.028, 67); px(q[0], q[1], obs[6]); }
  }
  part(() => {
    for (let i = 0; i < 8; i++) {
      const a = base + i * TAU / 8, long = i % 2 === 0, r = long ? 66 : 55;
      const tip = pt(a + 0.16, r), l = pt(a - 0.42, 28), rr = pt(a + 0.42, 28), c = pt(a, 9);
      const lit = clamp(0.5 + 0.5 * Math.cos(a - 3.9));
      const face = (k0) => (x, y) => { const d = Math.hypot(x - 82, y - 82) / r; const v = k0 + lit * 0.34 + d * 0.16 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.14; return obs[clamp(Math.floor(v * 9 + (bay(x, y) - 0.5) * 0.8), 0, 9)]; };
      poly([c, l, tip], face(0.22));
      poly([c, tip, rr], face(0.02));
      line(c[0], c[1], tip[0], tip[1], obs[lit > 0.5 ? 8 : 6]);
      line(l[0], l[1], tip[0], tip[1], obs[lit > 0.6 ? 9 : lit > 0.3 ? 7 : 5]);
      line(tip[0], tip[1], rr[0], rr[1], obs[lit > 0.5 ? 6 : 4]);
      if (lit > 0.55) { const m = pt(a - 0.12, r * 0.55), n = pt(a + 0.04, r * 0.78); line(m[0], m[1], n[0], n[1], obs[8], 2); }
    }
  }, O);
  part(() => { ball(82, 82, 28, 28, obs.slice(0, 7)); for (let a = 3.4; a < 4.7; a += 0.03) px(82 + Math.cos(a) * 24, 82 + Math.sin(a) * 24, obs[8]); for (let a = 0.3; a < 1.4; a += 0.04) px(82 + Math.cos(a) * 25, 82 + Math.sin(a) * 25, obs[5]); }, O);
  part(() => {
    const gold = ["#5c3404", "#946008", "#cc9414", "#f8c830", "#ffec80", "#fffce0"];
    ball(82, 82, 18, 18, gold); oval(82, 82, 13, 13, gold[0]);
    for (let i = 0; i < 8; i++) { const p = pt(base + i * TAU / 8, 15.5); ball(p[0], p[1], 2, 2, gold.slice(1)); }
    ball(82, 82, 11, 11, ["#3c0210", "#600418", "#8c0822", "#bc1030", "#e82440", "#ff5c6c", "#ffa0a8"]);
    oval(78, 78, 3.5, 2.5, "#ffc8cc"); rect(77, 77, 2, 2, "#ffffff"); trail([[86, 89], [90, 85], [91, 81]], "#ff7c88");
  }, O);
  const s = pt(3.9 + wave(t, 24) * 0.5, 43);
  spark(s[0], s[1], t % 12 < 6 ? 8 : 4, "#f8f0ff");
  spark(s[0], s[1], 2, "#ffffff");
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
return obsidian_throwing_star_hi;
},
function(){
const pinecone_snow_branch_hi = (() => {
// Pixel Grove #6242 雪化粧の松ぼっくり枝　12fps・48コマ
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
  const sway = Math.round(wave(t, 48) * 2);
  const green = ["#06281c", "#0c402c", "#145c3c", "#207c4c", "#349c5c", "#5cbc74", "#94dc94"];
  const bark = ["#2c1408", "#4a2410", "#6c381a", "#905028", "#b47038", "#d89858"];
  const scale = ["#2a1206", "#441e0a", "#62300f", "#844818", "#a66424", "#c88838", "#e8b468"];
  const snow = ["#7c98c8", "#a4c0e4", "#cce0f8", "#e8f4ff", "#ffffff"];
  const needle = (x, y, ang, len, seed) => {
    for (let i = -9; i <= 9; i++) {
      const a = ang + i * 0.095 + (hash(i, seed) - 0.5) * 0.08, l = len * (0.72 + 0.28 * hash(i, seed + 1));
      const mx = x + Math.cos(a) * l * 0.55, my = y + Math.sin(a) * l * 0.55, k = Math.floor(hash(i, seed + 2) * 3);
      line(x, y, mx, my, green[1 + k], 2);
      line(mx, my, x + Math.cos(a) * l, y + Math.sin(a) * l, green[3 + k]);
    }
  };
  stamp(keep("n1", () => { part(() => { needle(73, 47, 4.4, 33, 3); needle(108, 41, 5.2, 31, 4); needle(110, 48, 0.9, 32, 5); }, "#041a12"); }, null));
  part(() => { needle(49, 53 + sway, 3.5, 38, 1); needle(54, 62 + sway, 2.4, 35, 2); }, "#041a12");
  part(() => {
    const br = [[146, 23], [116, 41], [82, 53], [41, 61 + sway]];
    trail(br, bark[2], 9); trail(br.map(p => [p[0] - 1, p[1] - 2]), bark[4], 3); trail(br.map(p => [p[0] + 1, p[1] + 3]), bark[1], 2);
    trail([[82, 54], [85, 72 + sway]], bark[2], 7); line(81, 56, 83, 70 + sway, bark[4]);
    for (let i = 0; i < 9; i++) { const x = 52 + i * 10, y = 60 - i * 3.6; line(x, y, x + 3, y - 2, bark[0]); px(x + 1, y + 1, bark[5]); }
  }, bark[0]);
  part(() => { ball(87, 104 + sway, 26, 33, scale.slice(0, 4)); }, scale[0]);
  for (let r = 0; r < 7; r++) {
    const y = 78 + r * 9 + sway, w = [15, 22, 27, 28, 25, 19, 10][r], n = [2, 3, 4, 4, 4, 3, 2][r];
    for (let i = 0; i < n; i++) {
      const x = 87 - w + (i + 0.5) * (2 * w / n) + (r % 2), hw = w / n + 1.5;
      part(() => {
        poly([[x - hw, y - 5], [x + hw, y - 5], [x + hw * 0.7, y + 3], [x, y + 8], [x - hw * 0.7, y + 3]], sh(scale.slice(1), (px0, py) => clamp(0.78 - (x - 66) / 80 - (px0 - x) / 30 - (py - y) / 26)));
        line(x - hw + 2, y + 2, x, y + 6, scale[5]); line(x, y + 6, x + hw - 2, y + 2, scale[4]);
        oval(x, y + 3, 1.5, 1, scale[6]); line(x, y - 4, x, y, scale[1]);
      }, scale[0]);
    }
  }
  part(() => {
    for (const [x, y, rx, ry] of [[73, 79, 13, 8], [87, 71, 18, 11], [104, 79, 11, 7]]) oval(x, y + sway, rx, ry, sh(snow, lb(x - 2, y + sway - 3, rx + 5, ry + 6)));
    oval(121, 31, 17, 6, sh(snow, lb(119, 28, 22, 11))); oval(58, 51 + sway, 15, 5.5, sh(snow, lb(56, 48 + sway, 20, 10)));
    for (const [x, y] of [[66, 84], [93, 85], [107, 82]]) line(x, y + sway, x, y + 3 + sway, snow[2], 3);
    for (let i = 0; i < 9; i++) px(76 + i * 3.4, 68 + (i * 5) % 9 + sway, "#ffffff");
  }, "#4c6c9c");
  for (let i = 0; i < 14; i++) {
    const p = ((t + Math.floor(hash(i, 2) * 48)) % 48) / 48;
    const x = 21 + i * 9.4 + Math.round(wave(p, 0.5, i) * 4), y = 18 + p * 127;
    if (i % 3 === 0) { spark(x, y, 4, "#6c98d8"); for (const [a, b] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) px(x + a, y + b, "#a4c0e4"); px(x, y, "#ffffff"); } else { oval(x, y, 1.6, 1.6, "#8cb0e8"); px(x, y, "#e8f4ff"); }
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
return pinecone_snow_branch_hi;
},
function(){
const calligraphy_water_dropper_hi = (() => {
// Pixel Grove #6243 青磁の丸い水滴入れ　12fps・36コマ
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
  const tilt = (seg(t, 4, 12) - seg(t, 26, 34)) * 0.2, O = "#14403c";
  const P = (x, y) => rot(x, y, 69, 104, tilt);
  const jade = ["#1c5850", "#2a7468", "#3c9080", "#54ac98", "#72c6b0", "#96dcc6", "#bcf0dc", "#e0fcf0", "#ffffff"];
  const gloss = (cx, cy, rx, ry) => (x, y) => { const b = lb(cx, cy, rx, ry)(x, y); return jade[clamp(Math.floor((b * 0.78 + 0.08 + (noise(x * 0.07, y * 0.07) - 0.5) * 0.1) * 9 + (bay(x, y) - 0.5) * 0.7), 0, 7)]; };
  part(() => {
    const a = P(96, 83), b = P(134, 66), c = P(139, 76), d = P(102, 106);
    poly([a, b, c, d], sh(jade.slice(1, 8), ld(108, 70, 118, 100)));
    line(a[0] + 2, a[1] + 2, b[0], b[1] + 2, jade[7], 2);
    const m = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; line(b[0], b[1], c[0], c[1], jade[0], 3); oval(m[0], m[1], 1.5, 1.5, "#0c2c28");
  }, O);
  part(() => {
    oval(69, 106, 47, 33, gloss(69, 100, 54, 44));
    oval(69, 135, 28, 5, sh(["#3c2c1c", "#8c6c48", "#c4a478", "#e8d0a8"], lc(41, 57)));
    const h = P(45, 90); oval(h[0], h[1], 10, 6, jade[7]); oval(h[0] - 1, h[1] - 1, 6, 3, jade[8]); oval(h[0] + 15, h[1] - 7, 2.5, 2, "#ffffff");
    for (const c of [[[35, 112], [44, 110], [50, 105], [62, 116], [70, 112], [79, 108], [94, 119]], [[50, 105], [54, 95]], [[79, 108], [83, 123], [80, 133]], [[62, 116], [58, 128]], [[94, 119], [108, 109]], [[44, 110], [42, 124]]]) { const q = c.map(p => P(p[0], p[1])); trail(q, jade[2]); trail(q.map(p => [p[0] + 1, p[1] + 1]), jade[6]); }
    for (let a = 0.2; a < 1.3; a += 0.03) px(69 + Math.cos(a) * 43, 106 + Math.sin(a) * 29, jade[4]);
  }, O);
  part(() => { const m = P(69, 74); oval(m[0], m[1], 22, 7.5, sh(jade.slice(1, 8), lv(m[1] - 9, 18))); oval(m[0], m[1] - 2, 17, 4, gloss(m[0], m[1] - 4, 22, 8)); line(m[0] - 17, m[1] + 3, m[0] + 17, m[1] + 3, jade[1]); }, O);
  part(() => { const m = P(69, 62); ball(m[0], m[1], 11, 9, jade.slice(1, 8)); oval(m[0] - 4, m[1] - 3, 3, 2, "#ffffff"); }, O);
  const tip = P(138, 72);
  const water = ["#1c6498", "#2c8cc4", "#50b8e4", "#90dcf8", "#d8f6ff"];
  const drop = (x, y, r) => part(() => { ball(x, y, r, r + 1, water.slice(1)); poly([[x - r, y - 1], [x + r, y - 1], [x, y - r * 2.8]], sh(water.slice(1), lc(x - r, r * 2 + 1))); oval(x - r * 0.35, y - r * 0.2, r * 0.25, r * 0.35, "#ffffff"); }, "#0c3c60");
  if (t >= 12 && t < 17) drop(tip[0] + 2, tip[1] + 5 + (t - 12) * 0.8, 2 + (t - 12) * 0.8);
  if (t >= 17 && t < 26) drop(tip[0] + 2, tip[1] + 9 + (t - 17) * (t - 17) * 0.76, 6);
  part(() => { oval(133, 141, 17, 5.5, sh(water.slice(1), ld(118, 137, 148, 146))); oval(128, 139, 6, 1.5, water[4]); oval(137, 142, 7, 2, water[1]); oval(137, 142, 4, 1, water[3]); }, "#10507c");
  if (t >= 25 && t < 34) {
    const r = (t - 25) / 9;
    for (const s of [-1, 1]) { const x = 133 + s * (7 + r * 10), y = 136 - Math.sin(r * Math.PI) * 15; ball(x, y, 2.5, 2.5, water.slice(1)); px(133 + s * 5, y - 6, water[2]); px(133 + s * 2, y - 2, water[3]); }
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
return calligraphy_water_dropper_hi;
},
function(){
const ink_blot_slime_hi = (() => {
// Pixel Grove #6244 万年筆インクの黒スライム　12fps・36コマ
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
  const q = wave(t, 36), O = "#03020c";
  const rx = 52 + q * 6, ry = 45 - q * 6, base = 134, cy = base - ry;
  const ink = ["#050412", "#0a0822", "#110e34", "#1a174c", "#262468", "#34388a", "#4854ac", "#6478d0", "#90acf4", "#d0e0ff"];
  const goo = (cx, cy0, a, b) => (x, y) => {
    const u = (x - cx) / a, v = (y - cy0) / b, w = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let k = 0.06 + clamp(-0.4 * u - 0.6 * v + 0.6 * w) * 0.5 + (v > 0.45 && w < 0.6 ? (v - 0.45) * 0.55 : 0) + (noise(x * 0.06 + t / 36, y * 0.06) - 0.5) * 0.14;
    return ink[clamp(Math.floor(k * 10 + (bay(x, y) - 0.5) * 0.8), 0, 7)];
  };
  part(() => { oval(82, 137, rx + 12, 9, goo(82, 137, rx + 12, 9)); oval(29, 141, 10, 4.5, ink[2]); oval(136, 140, 8, 4, ink[2]); line(42, 137, 64, 141, ink[7], 2); line(108, 141, 124, 138, ink[6]); px(27, 139, ink[8]); }, O);
  part(() => {
    const f = goo(82, cy, rx + 4, ry + 4);
    oval(82, cy, rx, ry, f);
    rect(82 - rx, cy, rx * 2 + 1, base - cy, f);
    poly([[67, cy - ry + 7], [84 + q * 7, cy - ry - 17], [97, cy - ry + 7]], sh(ink.slice(2, 7), ld(72, cy - ry - 8, 94, cy - ry + 8)));
    for (const x of [82 - rx + 4, 82 + rx - 4]) { oval(x, base, 10, 7, f); line(x - 4, base - 3, x, base - 4, ink[7]); }
    for (let a = 3.45; a < 4.45; a += 0.012) { rect(82 + Math.cos(a) * (rx - 8), cy + Math.sin(a) * (ry - 7), 4, 4, ink[7]); rect(82 + Math.cos(a) * (rx - 8) + 1, cy + Math.sin(a) * (ry - 7) + 1, 2, 2, ink[9]); }
    oval(82 + Math.cos(4.6) * (rx - 8), cy + Math.sin(4.6) * (ry - 7), 2.5, 2.5, ink[9]);
    for (let a = 0.1; a < 1.0; a += 0.018) rect(82 + Math.cos(a) * (rx - 5), cy + Math.sin(a) * (ry - 8), 2, 2, ink[6]);
    for (const [u, v] of [[0.5, -0.45], [0.66, -0.2], [-0.7, 0.3]]) { oval(82 + u * rx, cy + v * ry, 2.5, 2, ink[6]); px(82 + u * rx - 1, cy + v * ry - 1, ink[9]); }
  }, O);
  const blink = t >= 20 && t < 23;
  for (const d of [-1, 1]) {
    const ex = Math.round(82 + d * 19), ey = Math.round(cy + 4);
    if (blink) trail([[ex - 9, ey], [ex, ey + 4], [ex + 9, ey]], "#d0e0ff", 3);
    else {
      part(() => { oval(ex, ey, 10, 13, sh(["#90acf4", "#d0e0ff", "#f0f6ff", "#ffffff"], lb(ex - 1, ey - 2, 14, 17))); }, ink[0]);
      ball(ex - d * 2, ey + 2, 5.5, 7, ["#0a0822", "#1a174c", "#34388a"]); oval(ex - d * 2 - 2, ey - 1, 2, 2.5, "#ffffff"); px(ex - d * 2 + 2, ey + 6, "#d0e0ff");
    }
    oval(ex + d * 10, ey + 17, 5, 2.5, sh(["#6c3c8c", "#9c54a8"], lv(ey + 14, 6)));
  }
  trail([[74, cy + 27], [78, cy + 31], [85, cy + 31], [89, cy + 27]], ink[8], 2);
  for (let i = 0; i < 5; i++) {
    const p = ((t + i * 36 / 5) % 36) / 36, s = i % 2 ? 1 : -1;
    const x = 82 + s * (42 + p * 22 + (i > 1 ? -13 : 0)), y = cy - 14 - Math.sin(p * Math.PI) * 33 + p * 34;
    if (p < 0.85) part(() => { const r = p < 0.4 ? 5 : 3; ball(x, y, r, r, ink.slice(2, 8)); px(x - 2, y - 2, ink[9]); px(x - 1, y - 2, ink[9]); oval(x - s * (r + 3), y + r + 2, 1.2, 1.2, ink[5]); }, O);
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
return ink_blot_slime_hi;
},
function(){
const stained_glass_artisan_hi = (() => {
// Pixel Grove #6245 ステンドグラスの職人　12fps・36コマ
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
  const dab = t % 12 < 6 ? 0 : 2, O = "#24101c";
  const skin = ["#8c4c38", "#b06c50", "#d0906c", "#ecb08c", "#ffcca8", "#ffe4c8"];
  const shirt = ["#0c2448", "#163c6c", "#245890", "#3878b4", "#569cd4", "#84c0ec"];
  const apron = ["#341c0c", "#542c10", "#744018", "#985824", "#bc7834", "#dc9c50"];
  const hair = ["#20080c", "#3c1410", "#5c2418", "#803820", "#a85430"];
  stamp(keep("body", () => {
    part(() => { poly([[22, 72], [64, 72], [74, 123], [14, 123]], tex(shirt, lc(14, 62), 0.12, 0.2)); line(31, 88, 27, 112, shirt[1]); line(57, 90, 62, 112, shirt[1]); }, O);
    part(() => {
      poly([[29, 79], [57, 79], [65, 123], [23, 123]], tex(apron, lc(23, 44), 0.2, 0.35));
      line(31, 79, 35, 70, apron[3], 4); line(55, 79, 51, 70, apron[2], 4);
      rect(33, 100, 22, 13, apron[2]); line(33, 100, 54, 100, apron[5]); line(33, 112, 54, 112, apron[1]);
      line(39, 92, 39, 104, "#c8ccd8", 2); line(45, 96, 45, 104, "#e04450", 2); line(31, 80, 55, 80, apron[5]);
    }, O);
    part(() => { tube(37, 62, 11, 12, skin.slice(0, 5)); }, O);
    part(() => {
      ball(42, 47, 21, 22, skin);
      const h = sh(hair, lb(33, 26, 34, 28));
      oval(40, 30, 24, 12, h); oval(31, 20, 13, 9, h); rect(19, 30, 10, 28, h); oval(22, 57, 5, 6, h);
      for (let x = 26; x < 56; x += 6) trail([[x, 28], [x + 3, 23], [x + 7, 22]], hair[4]);
      rect(19, 33, 45, 6, sh(["#7c101c", "#ac1c2c", "#d8343c", "#f46458"], lc(19, 45))); for (let x = 24; x < 60; x += 7) { px(x, 36, "#ffd8c0"); px(x + 1, 36, "#ffd8c0"); }
    }, O);
    for (const [x, w] of [[45, 3], [56, 2]]) { rect(x, 46, w, 4, "#2c1420"); px(x, 46, "#ffffff"); line(x - 3, 42, x + w + 1, 41, hair[2]); }
    trail([[52, 50], [54, 55], [51, 56]], skin[1]); trail([[47, 61], [51, 63], [55, 61]], "#9c2c38"); oval(43, 57, 3.5, 2, "#f49080");
  }, null));
  part(() => {
    rect(10, 120, 144, 13, tex(["#4c280c", "#6c3c14", "#8c5420", "#ac7030", "#cc9048"], lv(118, 18), 0.4, 0.12));
    rect(10, 120, 144, 4, sh(["#cc9048", "#e8b468", "#fcd490"], lc(10, 144))); line(14, 128, 70, 128, "#4c280c"); line(86, 127, 148, 127, "#4c280c");
    for (const x of [21, 131]) tube(x, 133, 11, 17, ["#2c1408", "#4c280c", "#6c3c14", "#8c5420"]);
  }, O);
  stamp(keep("glass", () => {
    part(() => {
      poly([[76, 68], [143, 68], [149, 119], [82, 119]], "#44405c");
      const panes = [
        [[[80, 72], [108, 72], [103, 92], [82, 95]], ["#0c2c7c", "#1c54c0", "#3c8cf0", "#8cc8ff", "#e0f4ff"]],
        [[[112, 72], [139, 72], [141, 91], [108, 93]], ["#6c0818", "#b01830", "#e83c48", "#ff8080", "#ffd4cc"]],
        [[[83, 99], [103, 96], [110, 115], [87, 115]], ["#800c24", "#c82038", "#f85060", "#ff948c", "#ffdcd4"]],
        [[[108, 97], [141, 95], [144, 115], [115, 115]], ["#0c2460", "#18429c", "#2c6cd0", "#60a4f4", "#b8dcff"]]
      ];
      for (const [p, ramp] of panes) {
        const f = ld(p[2][0], p[2][1], p[0][0], p[0][1]);
        poly(p, (x, y) => ramp[clamp(Math.floor((f(x, y) * 0.7 + 0.1 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.45) * 4 + (bay(x, y) - 0.5) * 0.7), 0, 3)]);
        line(p[0][0] + 3, p[0][1] + 3, p[0][0] + 13, p[0][1] + 3, ramp[4], 2); line(p[0][0] + 3, p[0][1] + 3, p[0][0] + 4, p[0][1] + 11, ramp[4]);
      }
      ball(106, 95, 9, 9, ["#8c5404", "#d89810", "#ffcc30", "#ffe878", "#fffce0"]); oval(106, 95, 3, 3, "#c88008");
      trail([[76, 68], [143, 68], [149, 119], [82, 119], [76, 68]], "#8c88a4", 2);
      for (const [x, y] of [[110, 70], [105, 94], [108, 116], [144, 93]]) { oval(x, y, 1.5, 1.5, "#e0e0f0"); }
    }, O);
  }, null));
  for (let i = 0; i < 4; i++) { const g0 = (t + i * 9) % 36; if (g0 < 8) spark([101, 133, 101, 137][i], [80, 78, 110, 108][i], g0 < 4 ? 5 : 3, "#ffffff"); }
  part(() => { trail([[57, 79], [73, 94], [85, 91 + dab]], shirt[3], 12); trail([[57, 76], [73, 90], [83, 88 + dab]], shirt[4], 4); ball(87, 91 + dab, 7.5, 6.5, skin); line(83, 95 + dab, 91, 92 + dab, skin[1]); }, O);
  part(() => { line(89, 89 + dab, 100, 96 + dab, "#3c2420", 7); line(90, 87 + dab, 99, 93 + dab, "#8c6458", 2); line(101, 97 + dab, 108, 101 + dab, "#8c94a8", 4); line(108, 101 + dab, 115, 106 + dab, "#e8ecf8", 3); }, O);
  trail([[88, 87 + dab], [92, 68], [81, 60], [72, 65]], "#2c2838", 2);
  const sp = t % 12;
  for (let i = 0; i < 10; i++) {
    const p = ((sp + i * 1.2) % 12) / 12, a = -2.9 + i * 0.37;
    const x = 116 + Math.cos(a) * p * 27, y = 107 + Math.sin(a) * p * 27 + p * p * 17;
    const c = p < 0.3 ? "#fff8c0" : p < 0.6 ? "#ffd020" : "#ff7818";
    oval(x, y, p < 0.45 ? 1.3 : 0.4, p < 0.45 ? 1.3 : 0.4, c); if (p > 0.2) line(x, y, x - Math.cos(a) * 3, y - Math.sin(a) * 3, "#ffa828");
  }
  if (sp < 6) { spark(116, 107, 6, "#ffe860"); spark(116, 107, 2, "#ffffff"); }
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
return stained_glass_artisan_hi;
},
function(){
const bookmark_ribbon_drop_hi = (() => {
// Pixel Grove #6246 栞が下がる保存マーク　12fps・36コマ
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
const scene = (f) => {
  const t = (f + 19) % 36, O = "#34040c";
  const k = t < 10 ? t / 10 : 1;
  const bounce = t >= 10 && t < 18 ? Math.round(Math.sin((t - 10) / 8 * Math.PI) * 7) : 0;
  const len = 23 + 87 * (1 - (1 - k) * (1 - k)) + bounce;
  const sway = wave(t, 18) * (t >= 10 ? 4 : 1);
  const red = ["#3c040c", "#5c0814", "#84101e", "#ac1a2a", "#d42a36", "#f04844", "#ff7462", "#ffa890"];
  part(() => {
    const bottom = 28 + len;
    for (let y = 28; y <= bottom; y++) {
      const q = (y - 28) / len, dx = Math.round(sway * q * q);
      for (let x = 48; x <= 116; x++) {
        const notch = y - (bottom - 23);
        if (notch > 0 && Math.abs(x - 82) < notch * 1.45) continue;
        const u = (x - 48) / 68;
        let v = 0.6 + 0.22 * Math.sin(u * 6.6 + q * 2.4 - t / 36 * TAU) - u * 0.2 - (y < 34 ? (34 - y) * 0.07 : 0);
        if (x < 52) v = 0.85; if (x > 111) v = 0.22;
        const stitch = (x === 55 || x === 109) && y % 6 < 3;
        px(x + dx, y, stitch ? "#ffd86c" : red[clamp(Math.floor(v * 8 + (bay(x, y) - 0.5) * 0.7), 0, 7)]);
      }
    }
  }, O);
  part(() => {
    const steel = ["#1c2438", "#34405c", "#546484", "#7c8cac", "#a8b8d4", "#d4e0f0", "#ffffff"];
    rect(33, 17, 98, 14, sh(steel, (x, y) => clamp(0.95 - (y - 17) / 15 + (Math.abs((x + 20) % 61 - 8) < 5 ? 0.2 : 0))));
    line(35, 19, 128, 19, "#ffffff");
    for (const x of [40, 123]) { ball(x, 24, 4, 4, steel.slice(1)); line(x - 2, 25, x + 2, 23, "#1c2438"); }
  }, "#10162a");
  const sp = t >= 10 && t < 15 ? (t - 10) / 5 : t >= 15 ? 1 : 0;
  if (sp > 0) {
    const r = sp * 22 + (t >= 15 && t < 19 ? 3 : 0), dx = Math.round(sway * 0.3), cx = 82 + dx, cy = 70;
    part(() => {
      const pts = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * 0.45 : r; pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
      for (let i = 0; i < 10; i++) poly([[cx, cy], pts[i], pts[(i + 1) % 10]], sh(["#d8b0b8", "#f4dce0", "#fff6f0", "#ffffff"], () => [0.95, 0.5, 0.8, 0.2, 0.55, 0.1, 0.4, 0.3, 0.9, 0.7][i]));
      if (r > 14) ball(cx, cy, 5, 5, ["#c88810", "#f8c830", "#ffec80", "#fffce0"]);
    }, "#64081c");
  }
  if (t >= 15 && t < 25) {
    const d = 31 + (t - 15) * 2.5;
    for (const [ax, ay] of [[-1, -0.55], [1, -0.55], [-1, 0.05], [1, 0.05], [-1, 0.65], [1, 0.65]]) { const x = 82 + ax * d, y = 70 + ay * d; line(x, y, x + ax * 8, y + ay * 8, "#f8a818", 3); line(x + ax, y + ay, x + ax * 5, y + ay * 5, "#ffec80"); }
  }
  if (t < 10) for (const x of [37, 127]) { line(x, len + 16, x, len - 2, "#7c8cac", 2); line(x, len - 10, x, len - 5, "#a8b8d4"); }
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
return bookmark_ribbon_drop_hi;
},
function(){
const puffin_colorful_beak_hi = (() => {
// Pixel Grove #6247 彩りクチバシのツノメドリ　12fps・36コマ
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
  const nod = Math.round(wave(t, 18) * 5 * (t < 18 ? 1 : 0.4)), O = "#05040c";
  const black = ["#08060e", "#100e1a", "#1a1828", "#26243a", "#363450", "#4c4a6c", "#6c6a90"];
  const white = ["#8c90b4", "#b0b4d0", "#d0d4e8", "#e8ecf8", "#f8faff", "#ffffff"];
  const orange = ["#8c2804", "#c04808", "#ec6c10", "#ff9020", "#ffb844", "#ffdc80"];
  part(() => { for (const x of [55, 93]) { tube(x, 123, 8, 18, orange.slice(0, 5)); poly([[x - 12, 147], [x + 2, 136], [x + 20, 147], [x + 11, 146], [x + 5, 149], [x - 2, 146]], sh(orange.slice(1), lv(136, 14))); line(x + 3, 139, x + 10, 146, orange[1]); line(x + 1, 139, x - 4, 146, orange[1]); } }, "#4c1404");
  part(() => { poly([[22, 119], [49, 96], [57, 122]], sh(black.slice(0, 5), ld(30, 106, 50, 122))); line(28, 117, 46, 102, black[5]); line(34, 120, 51, 108, black[5]); }, O);
  stamp(keep("belly", () => {
    part(() => { ball(69, 95, 41, 39, black); }, O);
    part(() => { oval(80, 102, 24, 30, tex(white, lb(75, 94, 32, 40), 0.18, 0.3)); for (let i = 0; i < 26; i++) { const x = 66 + hash(i, 4) * 28, y = 98 + hash(i, 5) * 28; trail([[x, y], [x + 1, y + 2]], white[1]); } }, null);
    part(() => { oval(47, 97, 15, 27, sh(black, lb(43, 88, 19, 33))); for (const [x, o] of [[43, 0], [49, -3]]) trail([[x + o, 102], [x + 2 + o, 115], [x + 9 + o, 124]], black[5], 2); trail([[40, 88], [44, 79], [52, 75]], black[6]); }, O);
  }, null));
  part(() => {
    oval(76 + nod, 47, 30, 29, sh(black, lb(70 + nod, 38, 36, 34)));
    for (let a = 3.4; a < 4.6; a += 0.04) px(76 + nod + Math.cos(a) * 26, 47 + Math.sin(a) * 25, black[6]);
  }, O);
  part(() => { oval(85 + nod, 54, 20, 19, sh(white, lb(80 + nod, 46, 29, 27))); }, "#40405c");
  const ex = 86 + nod;
  if (t === 28 || t === 29) trail([[ex - 5, 49], [ex, 51], [ex + 5, 49]], "#14101c", 2);
  else { oval(ex, 47, 5, 6.5, "#f0583c"); oval(ex, 47, 3.5, 5, "#0c0a14"); rect(ex - 2, 43, 2, 3, "#ffffff"); px(ex + 1, 50, "#8c90b4"); }
  trail([[ex - 8, 40], [ex, 35], [ex + 9, 43]], "#14101c", 2); trail([[ex + 4, 52], [ex - 2, 58], [ex - 9, 65]], "#40405c", 2);
  part(() => {
    poly([[100 + nod, 39], [124 + nod, 47], [146 + nod, 66], [126 + nod, 69], [100 + nod, 72]], sh(orange.slice(1), ld(105 + nod, 40, 130 + nod, 74)));
    poly([[100 + nod, 39], [112 + nod, 43], [112 + nod, 71], [100 + nod, 72]], sh(["#c88808", "#f0b818", "#ffd838", "#fff080"], lv(36, 42)));
    line(113 + nod, 44, 113 + nod, 70, "#3c3450", 3); line(115 + nod, 45, 115 + nod, 69, orange[5]);
    trail([[123 + nod, 52], [122 + nod, 65]], "#ffd838", 2); trail([[131 + nod, 57], [129 + nod, 65]], "#ffd838", 2);
    trail([[101 + nod, 60], [122 + nod, 59], [144 + nod, 66]], orange[0], 2); line(103 + nod, 42, 122 + nod, 48, orange[5]);
  }, "#4c1404");
  oval(100 + nod, 62, 3, 2.5, "#ffd838");
  const flap = Math.round(wave(t, 9) * 3);
  part(() => {
    const silver = ["#3c5070", "#64809c", "#90accc", "#b8d0e8", "#e0f0fc", "#ffffff"];
    poly([[113 + nod, 71], [125 + nod, 69], [134 + nod, 82], [130 + nod + flap, 99], [118 + nod, 86]], sh(silver, (x, y) => clamp(0.95 - (x - 112 - nod) / 24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.3)));
    poly([[130 + nod + flap, 95], [122 + nod + flap * 2, 112], [130 + nod + flap, 106], [140 + nod + flap * 2, 109]], sh(silver.slice(0, 4), lv(94, 20)));
    ball(121 + nod, 76, 3, 3, ["#203048", "#ffffff"]); oval(121 + nod, 76, 1.3, 1.3, "#0c1424");
    trail([[119 + nod, 82], [125 + nod, 85]], silver[0]); trail([[124 + nod, 80], [129 + nod, 88], [129 + nod + flap, 97]], silver[1]);
    for (let i = 0; i < 4; i++) trail([[124 + nod + i, 83 + i * 4], [127 + nod + i, 85 + i * 4], [123 + nod + i, 87 + i * 4]], silver[2]);
  }, "#1c2844");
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
return puffin_colorful_beak_hi;
},
function(){
const tamago_sando_cut_hi = (() => {
// Pixel Grove #6248 厚焼き玉子サンド断面　12fps・36コマ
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
  const O = "#5c3008";
  const crust = ["#8c5418", "#b0742c", "#d09844", "#e8bc68", "#f8d890"];
  const crumb = ["#d8c49c", "#eadcb8", "#f8eed4", "#fffaea", "#fffefa"];
  const egg = ["#a86004", "#d08408", "#eca410", "#fcc018", "#ffd830", "#ffe858", "#fff488", "#fffcc8"];
  const sando = (x, y, lag, key) => {
    const w = Math.round(wave(t + lag, 12) * (t < 24 ? 4 : 1.2));
    const bread = (top) => {
      poly([[x, top + 8], [x + 8, top], [x + 55, top], [x + 63, top + 8], [x + 63, top + 22], [x + 59, top + 23], [x + 4, top + 23], [x, top + 22]], sh(crust, lv(top, 25)));
      poly([[x + 4, top + 9], [x + 10, top + 4], [x + 53, top + 4], [x + 59, top + 9], [x + 59, top + 19], [x + 4, top + 19]], tex(crumb, ld(x + 8, top + 4, x + 54, top + 24), 0.5, 0.35));
      for (let i = 0; i < 30; i++) { const bx = x + 7 + (i * 17) % 50, by = top + 6 + (i * 7) % 12; px(bx, by, crumb[0]); if (i % 4 === 0) { px(bx + 1, by, crumb[0]); px(bx, by - 1, crumb[4]); } }
    };
    stamp(keep("lo" + key, () => { part(() => { bread(y + 55); }, O); }, null));
    part(() => {
      for (let i = 2; i <= 61; i++) {
        const k = i / 63, lift = Math.round(Math.sin(k * Math.PI) * (5 + w));
        const top = y + 23 - lift, bot = y + 58;
        for (let yy = top; yy < bot; yy++) {
          const d = (yy - top) / (bot - top);
          const v = d < 0.07 ? 0.98 : 0.82 - d * 0.36 - Math.abs(k - 0.38) * 0.3 + Math.sin(yy * 0.55 + Math.sin(i * 0.11) * 2.4) * 0.07;
          px(x + i, yy, egg[clamp(Math.floor(v * 8 + (bay(x + i, yy) - 0.5) * 0.7), 0, 7)]);
        }
      }
      for (let r = 0; r < 3; r++) {
        const yy = y + 31 + r * 8;
        const fold = [[x + 7 + r * 3, yy + 2], [x + 18 + r * 2, yy - 2], [x + 31, yy + 3], [x + 44 - r * 3, yy - 1], [x + 56 - r * 2, yy + 1]];
        trail(fold, egg[2], 2); trail(fold.map(p => [p[0], p[1] - 2]), egg[6]);
      }
      oval(x + 13, y + 26 - w, 5, 2.5, egg[7]); oval(x + 12, y + 25 - w, 2, 1, "#ffffff"); px(x + 22, y + 24 - w, "#ffffff");
    }, "#7c4404");
    part(() => { bread(y + 1 - Math.max(0, Math.round(w * 0.7)) - 3); }, O);
  };
  sando(13, 34, 0, "a");
  sando(87, 62, 4, "b");
  for (const [x0, y0, lag] of [[102, 44, 0], [126, 48, 12]]) {
    const p = ((t + lag) % 24) / 24;
    for (let i = 0; i < 20; i++) { const x = x0 + Math.round(Math.sin(i * 0.42 + t / 36 * TAU * 2) * 4), y = y0 - p * 17 - i; px(x, y, "#f8b430"); if (i > 3 && i < 16) px(x + 1, y, "#ffd878"); }
  }
  if (t % 18 < 10) spark(22, 22, t % 18 < 5 ? 7 : 4, "#ffb818");
  if ((t + 9) % 18 < 10) spark(67, 139, 5, "#ffb818");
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
return tamago_sando_cut_hi;
},
function(){
const antler_velvet_hi = (() => {
// Pixel Grove #6249 袋角の枝角　12fps・48コマ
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
  const grow = 0.5 - 0.5 * Math.cos(t / 48 * TAU), O = "#24100a";
  const vel = ["#2c140a", "#4c2614", "#6c3a1e", "#8c522a", "#ac6c38", "#c88a4e", "#e0aa6c", "#f4cc94", "#fff0cc"];
  const branch = (pts, w, tipLen) => {
    const n = pts.length - 1;
    const e0 = pts[n - 1], b = pts[n], d = Math.hypot(b[0] - e0[0], b[1] - e0[1]);
    const e = [b[0] + (b[0] - e0[0]) / d * tipLen, b[1] + (b[1] - e0[1]) / d * tipLen];
    const all = [...pts, e];
    for (let i = 0; i < all.length - 1; i++) {
      const [ax, ay] = all[i], [cx, cy] = all[i + 1], len = Math.hypot(cx - ax, cy - ay), ux = (cx - ax) / len, uy = (cy - ay) / len;
      const half = Math.max(2.5, w / 2 - i * 0.9), half2 = Math.max(2.5, w / 2 - (i + 1) * 0.9);
      const tipped = i >= n - 1;
      const paint = (x, y) => {
        const along = clamp((x - ax) * ux + (y - ay) * uy, 0, len);
        const hw = half + (half2 - half) * along / len;
        let across = ((x - ax) * -uy + (y - ay) * ux) / hw;
        if (-uy * -0.7 + ux * -0.7 < 0) across = -across;
        const v = clamp(0.54 + across * 0.3 - across * across * 0.18 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.34 + (tipped ? along / len * 0.3 : 0));
        return vel[clamp(Math.floor(v * 9 + (bay(x, y) - 0.5) * 0.9), 1, 8)];
      };
      poly([[ax - uy * half, ay + ux * half], [cx - uy * half2, cy + ux * half2], [cx + uy * half2, cy - ux * half2], [ax + uy * half, ay - ux * half]], paint);
      oval(cx, cy, half2 - 0.3, half2 - 0.3, paint);
    }
    oval(e[0] - 1, e[1] - 1, 1.5, 1.5, vel[8]);
  };
  for (const s of [-1, 1]) {
    const X = (x) => 82 + s * x;
    part(() => {
      branch([[X(9), 130], [X(24), 101], [X(43), 76], [X(48), 41]], 17, grow * 9);
      branch([[X(21), 105], [X(9), 82], [X(12), 64]], 13, grow * 7);
      branch([[X(41), 79], [X(59), 67], [X(64), 47]], 13, grow * 7);
      branch([[X(45), 53], [X(34), 38], [X(32), 29]], 11, grow * 5);
      for (let i = 0; i < 170; i++) {
        const x = Math.round(X(5 + hash(i, s + 4) * 62)), y = Math.round(29 + hash(i, s + 9) * 100);
        if (g[y * N + x]) { px(x, y, vel[i % 3 === 0 ? 7 : 3]); px(x - s, y - 1, vel[i % 3 === 0 ? 8 : 4]); }
      }
    }, O);
  }
  stamp(keep("base", () => {
    part(() => {
      oval(82, 135, 33, 12, tex(vel.slice(0, 6), lb(79, 129, 38, 21), 0.5, 0.3));
      for (let i = 0; i < 34; i++) { const x = 54 + (i * 23) % 56, y = 129 + (i * 7) % 11; line(x, y, x + 1, y - 2, vel[i % 4 === 0 ? 7 : 5]); }
      trail([[63, 129], [73, 125], [91, 125], [101, 129]], vel[6], 2);
    }, O);
  }, null));
  for (let i = 0; i < 16; i++) {
    const p = ((t + i * 3) % 48) / 48;
    const x = 22 + (i * 41) % 120 + Math.round(wave(p, 1, i) * 4), y = 110 - p * 90;
    if (i % 4 === 0) { spark(x, y, p > 0.2 && p < 0.7 ? 5 : 3, "#e8a010"); spark(x, y, 2, "#ffe870"); px(x, y, "#ffffff"); }
    else { poly([[x, y - 2], [x + 2, y], [x, y + 2], [x - 2, y]], i % 2 ? "#ffc828" : "#e8a010"); px(x, y - 1, "#fff4a0"); }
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
return antler_velvet_hi;
},
function(){
const oxygen_concentrator_hi = (() => {
// Pixel Grove #6250 在宅の酸素濃縮機　12fps・24コマ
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
  const O = "#24304c";
  const white = ["#5c6888", "#7c8cac", "#9cacc8", "#bccae0", "#d6e2f0", "#eaf2fc", "#f8fcff", "#ffffff"];
  const aqua = ["#0c4c68", "#146c8c", "#2090b0", "#34b0cc", "#5cccde", "#90e4ec", "#c8f6f8"];
  stamp(keep("body", () => {
    part(() => { for (const x of [34, 87]) { ball(x, 144, 8, 6.5, ["#0c1020", "#1c2438", "#34405c", "#546484"]); oval(x, 144, 3, 2.5, white[2]); px(x - 1, 143, white[7]); } }, "#080c18");
    part(() => {
      const f = lc(22, 82);
      const shell = tex(white, (x, y) => clamp(f(x, y) * 0.9 + 0.12 - (y - 90) / 600), 0.07, 0.4);
      rect(22, 36, 82, 104, shell); rect(28, 30, 70, 6, shell); rect(29, 140, 68, 3, white[1]);
      line(27, 40, 27, 134, white[7], 3); line(101, 40, 101, 136, white[1], 2);
      for (const y of [86, 130]) { line(23, y, 103, y, white[2]); line(23, y + 1, 103, y + 1, white[7]); }
    }, O);
    part(() => { rect(43, 17, 39, 7, sh(aqua.slice(1), lv(16, 9))); rect(43, 23, 8, 8, sh(aqua.slice(0, 5), lc(43, 8))); rect(74, 23, 8, 8, sh(aqua.slice(0, 5), lc(74, 8))); line(45, 18, 79, 18, aqua[6]); }, "#082c40");
    for (let y = 94; y < 126; y += 6) { rect(35, y, 54, 2, white[1]); rect(35, y + 2, 54, 1, white[7]); }
  }, null));
  part(() => {
    rect(31, 41, 63, 37, sh(aqua.slice(1, 6), ld(34, 40, 92, 80)));
    rect(37, 47, 33, 22, "#081c30"); rect(38, 48, 31, 20, "#0c2c44");
    const bars = 2 + Math.floor(t / 4) % 4;
    for (let i = 0; i < 5; i++) rect(41 + i * 5, 63 - i * 3, 3, i * 3 + 2, i < bars ? sh(["#1c8c54", "#3cd084", "#a0ffc8"], lv(48, 20)) : "#1c4460");
    line(39, 50, 46, 50, "#3c6c8c");
    ball(82, 58, 9.5, 9.5, white.slice(2)); oval(82, 58, 7, 7, white[6]);
    const a = -1.57 + Math.sin(t / 24 * TAU) * 1.2;
    line(82, 58, 82 + Math.cos(a) * 6, 58 + Math.sin(a) * 6, "#d03848", 2); oval(82, 58, 1.5, 1.5, O);
    for (let i = 0; i < 7; i++) { const b = Math.PI * 0.75 + i * Math.PI / 4; px(82 + Math.cos(b) * 8, 58 + Math.sin(b) * 8, O); }
  }, "#0c3c54");
  const on = Math.floor(t / 6) % 2;
  part(() => { ball(89, 82, 3.5, 3.5, on ? ["#1c8c4c", "#3cd878", "#c8ffdc"] : ["#0c3c24", "#145c38", "#2c7c54"]); }, O);
  if (on) { px(89, 76, "#3cd878"); px(95, 82, "#3cd878"); px(93, 78, "#3cd878"); }
  part(() => { const tube0 = [[118, 72], [116, 51], [130, 43], [146, 52], [145, 106], [134, 134], [104, 128]]; trail(tube0, aqua[4], 5); trail(tube0.map(p => [p[0] - 1, p[1] - 1]), aqua[6], 2); }, aqua[1]);
  part(() => {
    rect(108, 83, 34, 57, "#e4fafd"); rect(111, 79, 28, 4, "#e4fafd"); rect(108, 83, 4, 57, "#c0eef4"); rect(138, 83, 4, 57, "#a0d8e4");
    const top = 101 + Math.round(wave(t, 12) * 1.4);
    rect(108, top, 34, 140 - top, sh(aqua.slice(1), (x, y) => clamp(0.95 - (y - top) / 60 - Math.abs(x - 120) / 50)));
    line(108, top, 141, top, aqua[6], 2); line(109, top + 2, 140, top + 2, aqua[2]);
    line(126, 83, 126, 132, aqua[2], 2); line(127, 84, 127, 130, aqua[6]);
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 24 / 9) % 24) / 24, x = 116 + (i * 9) % 20 + Math.round(wave(p, 0.5, i) * 2), y = 134 - p * 31;
      const r = i % 2 ? 3 : 1.6; oval(x, y, r, r, "#e4fafd"); if (r > 2) { oval(x + 0.5, y + 0.6, r - 1.5, r - 1.5, aqua[4]); px(x - 1, y - 1, "#ffffff"); }
    }
    rect(113, 86, 3, 49, "#ffffff"); line(118, 87, 118, 96, "#ffffff");
    for (let y = 90; y < 134; y += 8) line(135, y, 140, y, aqua[1]);
  }, "#14506c");
  part(() => { rect(111, 68, 28, 12, sh(white, lc(111, 28))); for (let x = 115; x < 138; x += 5) line(x, 69, x, 78, white[2]); rect(107, 79, 36, 6, sh(aqua.slice(1), lc(107, 36))); }, O);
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
return oxygen_concentrator_hi;
}
]);
