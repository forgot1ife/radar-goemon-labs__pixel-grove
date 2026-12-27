window.pixelBatch("6211-iso",[
function(){
const morning_glory_trellis_iso = (() => {
// Pixel Grove s1 6201-6225　#6211 朝顔の竹垣つる花　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function rod(p, a, b, r, shade, cap) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
  const w = d.map(q => q / L);
  let u = Math.abs(w[2]) < 0.9 ? [w[1], -w[0], 0] : [1, 0, 0];
  const ul = Math.hypot(u[0], u[1], u[2]);
  u = u.map(q => q / ul);
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const at = (c, k) => {
    const t = k * TAU / 16, co = Math.cos(t) * r, si = Math.sin(t) * r;
    return p(c[0] + co * u[0] + si * v[0], c[1] + co * u[1] + si * v[1], c[2] + co * u[2] + si * v[2]);
  };
  for (let k = 0; k < 16; k++) {
    const t = (k + 0.5) * TAU / 16;
    const n = [0, 1, 2].map(i => Math.cos(t) * u[i] + Math.sin(t) * v[i]);
    if (n[0] + n[1] + n[2] < -0.25) continue;
    const l = (n[2] * 0.75 + n[1] * 0.3 - n[0] * 0.2 + 0.6) / 1.5;
    poly([at(a, k), at(a, k + 1), at(b, k + 1), at(b, k)], shade[Math.max(0, Math.min(shade.length - 1, Math.round(l * (shade.length - 1))))]);
  }
  const end = w[0] + w[1] + w[2] >= 0 ? b : a, pts = [];
  for (let k = 0; k < 16; k++) pts.push(at(end, k));
  poly(pts, cap);
}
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const p = iso(22, 46);
  const bam = ["#1c4420", "#2c6428", "#4c8c34", "#7cb844", "#c4e474"];
  const F = (X, Z) => p(X, 9, Z);
  const base = bake(() => {
    part("#2c1004", () => box(p, 0, 0, 0, 46, 11, 8, "#e49460", "#c4683c", "#8c3c24"));
    poly([p(2, 2, 8), p(44, 2, 8), p(44, 9, 8), p(2, 9, 8)], (x, y) => bay(x, y) < 0.4 ? "#7c4c28" : "#4c2810");
    line(...p(0, 11, 8), ...p(46, 11, 8), "#ffc48c");
    for (const [a, b] of [[[6, 4, 8], [6, 4, 45]], [[38, 4, 8], [38, 4, 45]]]) {
      part("#0c2410", () => rod(p, a, b, 2.4, bam, "#e8dc98"));
      for (const z of [18, 33]) line(...p(a[0] - 2, 6, z), ...p(a[0] + 2, 6, z), "#1c4420");
    }
    for (const z of [22, 39]) {
      part("#0c2410", () => rod(p, [1, 6, z], [45, 6, z], 1.8, bam, "#e8dc98"));
      for (const x of [6, 38]) line(...p(x - 2, 8, z - 2), ...p(x + 2, 8, z + 2), "#d0a050");
    }
  });
  function leaf(X, Z, s) {
    const pts = [[0, -2], [3, -4], [6, -1], [3, 2], [0, 6], [-3, 2], [-6, -1], [-3, -4]];
    part("#0c3418", () => poly(pts.map(([u, v]) => F(X + u * s, Z - v * s)), (x, y) => bay(x, y) < 0.45 ? "#90d458" : "#48a038"));
    line(...F(X, Z + 1 * s), ...F(X, Z - 5 * s), "#d8fca0");
  }
  function flower(X, Z, r, c) {
    const pts = [];
    for (let k = 0; k < 20; k++) {
      const q = k * TAU / 20, rr = r * (1 + 0.13 * Math.cos(q * 5 - 1.6));
      pts.push(p(X + Math.cos(q) * rr, 10, Z + Math.sin(q) * rr));
    }
    const [cx, cy] = p(X, 10, Z);
    part("#161058", () => poly(pts, (x, y) => {
      const u = x - cx, v = (y - cy) + u / 2, d = Math.hypot(u, v) / r;
      return pick(c, 4.4 - d * 3.6 - (u + v) / r * 0.6 + bay(x, y) - 0.5);
    }));
    for (let k = 0; k < 5; k++) {
      const q = k * TAU / 5 + TAU / 4;
      line(cx, cy, ...p(X + Math.cos(q) * r * 0.75, 10, Z + Math.sin(q) * r * 0.75), c[4]);
    }
    oval(cx, cy, 2, 2, "#ffffff");
    px(cx, cy, "#ffd830"); px(cx + 1, cy, "#e8a010");
  }
  return f => {
    stamp(base);
    const t = f % 32, sw = Math.sin(t * TAU / 32);
    const vine = pts => trail(pts.map(([x, z]) => F(x, z)), "#3c903c", 2);
    vine([[8, 8], [5, 18], [14, 26], [8, 34], [18, 42], [30, 38], [40, 46]]);
    vine([[14, 26], [24, 20], [34, 26], [42, 18], [38, 10]]);
    trail([F(40, 46), F(42 + sw * 3, 49), F(38 + sw * 5, 51), F(33 + sw * 4, 49), F(36 + sw * 3, 47)], "#58ac44");
    leaf(29, 44, 1); leaf(5, 27, 0.9); leaf(24, 28, 1); leaf(40, 14, 1); leaf(33, 12, 0.8);
    const blue = ["#2038a8", "#2c5cd4", "#3c84f0", "#58acfc", "#90d4ff", "#d0f0ff"];
    const purple = ["#48209c", "#6434b8", "#8450d8", "#a874f0", "#cc9cfc", "#ecd4ff"];
    flower(12, 38, 9.5, blue);
    flower(33, 30, 10, purple);
    flower(17, 15, 8.5, blue);
    for (const [X, Z, lag] of [[8, 42, 0], [37, 34, 11], [21, 12, 22], [28, 44, 16]]) {
      const s = (t + lag) % 32;
      const [x, y] = p(X, 11, Z);
      part("#1c5c94", () => { rect(x - 1, y - 1, 2, 3, "#b8e8ff"); });
      px(x - 1, y - 1, "#ffffff");
      if (s < 8) spark(x, y, s < 2 || s > 5 ? 2 : 4, "#90d4ff", "#ffffff");
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return morning_glory_trellis_iso;
},
function(){
const cooper_wooden_mallet_iso = (() => {
// Pixel Grove s1 6201-6225　#6212 樽職人の丸木槌　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function rod(p, a, b, r, shade, cap) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
  const w = d.map(q => q / L);
  let u = Math.abs(w[2]) < 0.9 ? [w[1], -w[0], 0] : [1, 0, 0];
  const ul = Math.hypot(u[0], u[1], u[2]);
  u = u.map(q => q / ul);
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const at = (c, k) => {
    const t = k * TAU / 16, co = Math.cos(t) * r, si = Math.sin(t) * r;
    return p(c[0] + co * u[0] + si * v[0], c[1] + co * u[1] + si * v[1], c[2] + co * u[2] + si * v[2]);
  };
  for (let k = 0; k < 16; k++) {
    const t = (k + 0.5) * TAU / 16;
    const n = [0, 1, 2].map(i => Math.cos(t) * u[i] + Math.sin(t) * v[i]);
    if (n[0] + n[1] + n[2] < -0.25) continue;
    const l = (n[2] * 0.75 + n[1] * 0.3 - n[0] * 0.2 + 0.6) / 1.5;
    poly([at(a, k), at(a, k + 1), at(b, k + 1), at(b, k)], shade[Math.max(0, Math.min(shade.length - 1, Math.round(l * (shade.length - 1))))]);
  }
  const end = w[0] + w[1] + w[2] >= 0 ? b : a, pts = [];
  for (let k = 0; k < 16; k++) pts.push(at(end, k));
  poly(pts, cap);
}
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const p = iso(25, 53);
  const wood = ["#6c3c18", "#96602c", "#c08c4c", "#e4b874", "#fce0a8"];
  const white = ["#8c5c2c", "#bc8c50", "#e0b878", "#f8dca4", "#fff0cc"];
  const iron = ["#2c2840", "#484460", "#706c8c", "#a8a4c0", "#e4e0f4"];
  const base = bake(() => {
    part("#24100a", () => box(p, 0, 0, 0, 20, 17, 15, "#e4b874", "#a8703c", "#76461e"));
    for (const z of [4, 10]) {
      line(...p(0, 17, z), ...p(20, 17, z), "#484460", 2);
      line(...p(20, 17, z), ...p(20, 0, z), "#2c2840", 2);
    }
    for (const [u, v] of [[6, 5], [13, 11]]) line(...p(u - 4, v, 15), ...p(u + 4, v, 15), "#c08c4c");
    line(...p(0, 17, 15), ...p(20, 17, 15), "#fce0a8");
  });
  return f => {
    stamp(base);
    const t = f % 24;
    const deg = [8, 14, 26, 40, 54, 66, 72, 74, 74, 74, 72, 66, 40, 4, 2, 2, 9, 12, 10, 6, 3, 3, 4, 6][t];
    const q = deg * Math.PI / 180, co = Math.cos(q), si = Math.sin(q);
    const along = k => [46 - co * k, 8, 24 + si * k];
    if (t >= 11 && t < 14) for (const r of [30, 37, 43]) {
      const pts = [];
      for (let a = 0.35; a <= (r > 40 ? 0.7 : 1); a += 0.1) pts.push(p(46 - Math.cos(a) * r, 8, 24 + Math.sin(a) * r));
      trail(pts, (x, y) => bay(x, y) < 0.6 ? "#a8a4cc" : null, 2);
    }
    const H = along(34);
    const at = s => [H[0] + si * s, H[1], H[2] + co * s];
    part("#24100a", () => rod(p, along(-6), along(30), 3, wood, wood[3]));
    for (const k of [-4, 0, 4]) { const [x, y] = p(...along(k)); line(x - 1, y - 3, x + 1, y + 3, "#5c2c18"); }
    const segs = [[-10, -6, iron, "#706c8c"], [-6, 6, white, "#f8dca4"], [6, 10, iron, "#706c8c"]];
    if (si + co < 0) segs.reverse();
    part("#24100a", () => { for (const [s0, s1, shade, cap] of segs) rod(p, at(s0), at(s1), s1 - s0 > 5 ? 8.5 : 9.3, shade, cap); });
    const end = si + co >= 0 ? at(10) : at(-10);
    const ring = r => {
      const pts = [];
      for (let k = 0; k <= 16; k++) {
        const a = k * TAU / 16, u = Math.cos(a) * r, v = Math.sin(a) * r;
        pts.push(p(end[0] - co * u, end[1] + v, end[2] + si * u));
      }
      return pts;
    };
    poly(ring(6.5), "#f8dca4");
    trail(ring(4.5), "#c08c4c");
    trail(ring(2), "#96602c");
    if (t >= 13 && t < 23) {
      const d = t - 13;
      for (let k = 0; k < 8; k++) {
        const vx = [-2.2, -1.4, -.6, .9, 1.7, 2.3, -1.8, 1.2][k], vy = [-1.6, -2.6, -3, -2.8, -2.2, -1.2, -.6, -3.2][k];
        const [x0, y0] = p(12, 12, 17);
        const x = x0 + vx * d * 1.5, y = y0 + vy * d * 1.4 + d * d * 0.42;
        if (y > 70 || x < 10) continue;
        part("#4a2810", () => rect(x - 1, y - 1, k % 3 ? 3 : 4, 2, k % 2 ? "#fff0cc" : "#e4b874"));
      }
      if (d < 3) {
        const [x, y] = p(12, 14, 16);
        for (const [dx, dy] of [[-12, -5], [-10, 5], [12, 7], [4, 11]]) line(x + dx * 0.6, y + dy * 0.6, x + dx, y + dy, "#f89c14", 2);
      }
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return cooper_wooden_mallet_iso;
},
function(){
const origami_crane_spirit_iso = (() => {
// Pixel Grove s1 6201-6225　#6213 舞い飛ぶ紙鶴の精霊　12fps
const N = 80;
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  const p = iso(42, 46);
  const E = "#2c1c4c";
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const lift = Math.sin(a + 1.2), b = Math.sin(a + 1.6) * 1.8;
    const P = (X, Y, Z) => p(X, Y, Z + b);
    const face = (pts, c) => poly(pts.map(q => P(...q)), c);
    const span = 26 * (1 - Math.abs(lift) * 0.55), zt = 5 + lift * 24;
    function wing(s, top, shade, tipc) {
      const tip = [3, s * span, zt];
      const r0 = [-10, s * 3, 4], r1 = [11, s * 3, 4];
      const mid = [1, s * 3, 4];
      const lerp = (u, v, k) => u.map((n, i) => n + (v[i] - n) * k);
      part(E, () => { face([r0, mid, tip], top); face([mid, r1, tip], shade); face([lerp(r0, tip, 0.68), tip, lerp(r1, tip, 0.68)], tipc); });
      line(...P(...mid), ...P(...lerp(mid, tip, 0.68)), "#ffffff");
      for (const [u, k] of [[0.3, 0.3], [0.72, 0.34]]) {
        const [x, y] = P(...lerp(lerp(r0, r1, u), tip, k));
        oval(x, y, 1.5, 1.5, "#e82e44"); px(x, y, "#ffcc30");
      }
    }
    part(E, () => { face([[8, 0, -3], [15, 0, 4], [28, 0, 25]], "#d2cae8"); face([[22, 0, 17], [25, 0, 18], [28, 0, 25]], "#e82e44"); });
    wing(-1, "#e8e2f4", "#b6acd4", "#bc1c3c");
    part(E, () => {
      face([[-12, 0, 4], [12, 0, 4], [0, -7, 1]], "#e8e2f4");
      face([[-12, 0, 4], [0, 7, 1], [0, 0, -10]], "#ffffff");
      face([[0, 7, 1], [12, 0, 4], [0, 0, -10]], "#d2cae8");
      face([[-12, 0, 4], [12, 0, 4], [0, 7, 1]], "#f8f5fd");
      face([[-4, 4, -3], [0, 7, 1], [4, 4, -3], [0, 0, -10]], "#e82e44");
    });
    line(...P(-12, 0, 4), ...P(0, 7, 1), "#ffffff");
    line(...P(0, 7, 1), ...P(0, 0, -10), "#9488bc");
    part(E, () => {
      face([[-9, 0, -3], [-15, 0, 4], [-26, 0, 24]], "#ffffff");
      face([[-26, 0, 24], [-31, 0, 17], [-22, 0, 19]], "#e82e44");
    });
    line(...P(-12, 0, 2), ...P(-24, 0, 20), "#d2cae8");
    { const [x, y] = P(-26, 0, 21); px(x, y, "#1c0c2c"); }
    wing(1, "#ffffff", "#e8e2f4", "#ff5a5c");
    for (let k = 0; k < 11; k++) {
      const q = ((t + k * 7) % 24) / 24;
      const x = 16 + (k * 29) % 50 + Math.round(Math.sin(q * 6 + k) * 2), y = 50 + (k % 4) * 4 + q * 14 - 4;
      if ((t + k * 5) % 8 < 4) { rect(x - 1, y - 1, 3, 2, "#ffcc30"); px(x - 1, y - 1, "#ffee80"); }
      else line(x - 1, y + 1, x + 1, y - 1, "#e8a014");
    }
    if (t < 8) spark(14, 54, t < 3 || t > 5 ? 2 : 4, "#ffc420", "#ffffff");
    if (t > 11 && t < 20) spark(64, 60, t < 14 || t > 17 ? 2 : 4, "#ffc420", "#ffffff");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return origami_crane_spirit_iso;
},
function(){
const beekeeping_farmer_iso = (() => {
// Pixel Grove s1 6201-6225　#6214 面布帽子の養蜂家　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function rod(p, a, b, r, shade, cap) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
  const w = d.map(q => q / L);
  let u = Math.abs(w[2]) < 0.9 ? [w[1], -w[0], 0] : [1, 0, 0];
  const ul = Math.hypot(u[0], u[1], u[2]);
  u = u.map(q => q / ul);
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const at = (c, k) => {
    const t = k * TAU / 16, co = Math.cos(t) * r, si = Math.sin(t) * r;
    return p(c[0] + co * u[0] + si * v[0], c[1] + co * u[1] + si * v[1], c[2] + co * u[2] + si * v[2]);
  };
  for (let k = 0; k < 16; k++) {
    const t = (k + 0.5) * TAU / 16;
    const n = [0, 1, 2].map(i => Math.cos(t) * u[i] + Math.sin(t) * v[i]);
    if (n[0] + n[1] + n[2] < -0.25) continue;
    const l = (n[2] * 0.75 + n[1] * 0.3 - n[0] * 0.2 + 0.6) / 1.5;
    poly([at(a, k), at(a, k + 1), at(b, k + 1), at(b, k)], shade[Math.max(0, Math.min(shade.length - 1, Math.round(l * (shade.length - 1))))]);
  }
  const end = w[0] + w[1] + w[2] >= 0 ? b : a, pts = [];
  for (let k = 0; k < 16; k++) pts.push(at(end, k));
  poly(pts, cap);
}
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const p = iso(40, 55);
  const E = "#343c64";
  function bee(x, y, up, dir) {
    part("#3c5c8c", () => oval(x, y - (up ? 5 : 3), 2, up ? 2.5 : 1.5, "#dcf4ff"));
    part("#1c1008", () => oval(x, y, 3.5, 2.5, "#ffd028"));
    rect(x - 1, y - 2, 2, 5, "#2c1c14");
    rect(x + dir * 3 - 1, y - 1, 2, 2, "#3c2c24");
  }
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const lift = Math.round(2 - 2 * Math.cos(a));
    part("#2c140c", () => { box(p, 2, 1, 0, 7, 12, 4, "#d8985c", "#a86838", "#784020"); box(p, 13, 1, 0, 7, 12, 4, "#d8985c", "#a86838", "#784020"); });
    part(E, () => { box(p, 2, 1, 4, 7, 8, 12, "#ffffff", "#e8effb", "#b0bcdc"); box(p, 13, 1, 4, 7, 8, 12, "#ffffff", "#e8effb", "#b0bcdc"); });
    part(E, () => box(p, 0, 0, 15, 22, 11, 20, "#ffffff", "#f0f5fd", "#b8c4e0"));
    line(...p(11, 11, 16), ...p(11, 11, 34), "#9ca8cc");
    for (const x of [2, 14]) line(...p(x, 11, 20), ...p(x + 6, 11, 20), "#c0cce6");
    line(...p(0, 11, 17), ...p(22, 11, 17), "#c0cce6", 2);
    const [hx, hy] = p(11, 6, 43);
    part("#5c2c1c", () => oval(hx, hy, 9, 9, ball(hx - 4, hy - 4, 14, 14, ["#c87458", "#e89c78", "#fcc09c", "#ffd8bc", "#ffecd8"])));
    for (const dx of [-6, 0]) { rect(hx + dx, hy, 2, 3, "#24102c"); px(hx + dx, hy, "#ffffff"); }
    line(hx - 5, hy + 5, hx - 2, hy + 5, "#a83c34");
    for (let y = hy - 6; y <= hy + 10; y++) for (let x = hx - 12; x <= hx + 12; x++) {
      const d = Math.hypot((x - hx) / 12.5, (y - hy - 1) / 11);
      if (d < 1 && d > 0.62 && (x % 3 === 0 || y % 3 === 0) && (x + y) % 2 === 0) px(x, y, "#6c74a4");
    }
    part(E, () => { line(hx - 12, hy - 4, hx - 12, hy + 7, "#dce4f4", 2); line(hx + 11, hy - 4, hx + 11, hy + 7, "#c0cce6", 2); line(hx - 11, hy + 9, hx + 11, hy + 9, "#f0f5fd", 2); });
    part("#4a2808", () => { oval(hx, hy - 7, 17, 7, "#dca448"); oval(hx, hy - 8, 16, 6, "#ffe498"); });
    part("#4a2808", () => oval(hx, hy - 12, 9, 7, ball(hx - 4, hy - 16, 14, 11, ["#b87c2c", "#dca448", "#f4c868", "#ffe498", "#fff6c8"])));
    part("#4a1810", () => { rect(hx - 9, hy - 11, 18, 3, "#d04830"); });
    const z = 14 + lift;
    part(E, () => { rod(p, [1, 7, 31], [-3, 19, z + 9], 3.2, ["#9ca8cc", "#c0cce6", "#dce4f4", "#f0f5fd", "#ffffff"], "#dce4f4"); });
    part("#3c1c08", () => box(p, -3, 18, z, 28, 4, 19, "#ffd898", "#d89c58", "#945c28"));
    part("#3c1c08", () => box(p, -5, 18, z + 19, 32, 4, 2, "#ffe4b0", "#e8ac64", "#b87838"));
    const comb = [p(0, 22, z + 16), p(22, 22, z + 16), p(22, 22, z + 3), p(0, 22, z + 3)];
    poly(comb, (x, y) => {
      const u = x - (40 - 22), v = y - (55 + (u + 22) / 2 - z - 16) | 0;
      const row = Math.floor(v / 4), xx = u + (row & 1) * 3;
      const cx = ((xx % 6) + 6) % 6, cy = ((v % 4) + 4) % 4;
      if (cy === 3 || cx === 5) return "#d8840c";
      if (hash(Math.floor(xx / 6), row) > 0.65) return cx < 2 ? "#ffd048" : "#e8900c";
      return cx + cy < 3 ? "#fff6a0" : "#ffc420";
    });
    part(E, () => rod(p, [22, 7, 31], [26, 19, z + 9], 3.2, ["#9ca8cc", "#c0cce6", "#dce4f4", "#f0f5fd", "#ffffff"], "#dce4f4"));
    for (const [X, Y] of [[-4, 21], [26, 21]]) {
      const [x, y] = p(X, Y, z + 9);
      part("#4a2c0c", () => oval(x, y, 3.5, 4, ball(x - 2, y - 2, 6, 6, ["#b47c34", "#dca454", "#f8cc80", "#ffe8b4"])));
    }
    bee(12 + Math.round(3 * Math.cos(a * 2)), 24 + Math.round(5 * Math.sin(a * 2)), t % 4 < 2, 1);
    bee(68 + Math.round(3 * Math.cos(a * 2 + 3)), 40 + Math.round(8 * Math.sin(a + 3)), t % 4 >= 2, -1);
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return beekeeping_farmer_iso;
},
function(){
const filter_funnel_spark_iso = (() => {
// Pixel Grove s1 6201-6225　#6215 絞り込みの漏斗アイコン　12fps
const N = 80;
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  const p = iso(40, 56);
  const blue = ["#0c2c6c", "#18469c", "#2464c8", "#3888ec", "#58aefc", "#8cd0ff", "#c4ecff"];
  const sets = [["#741028", "#b4183c", "#e83454", "#ff6c74", "#ffacac"], ["#0c5030", "#148044", "#28b45c", "#64e488", "#c4ffcc"], ["#34147c", "#5428b0", "#8048e4", "#ac80ff", "#e0ccff"]];
  const R = 15, r = 4.5, hi = 29, lo = 12;
  return f => {
    const t = f % 32;
    const T = [p(-R, -R, hi), p(R, -R, hi), p(R, R, hi), p(-R, R, hi)];
    const B = [p(-r, -r, lo), p(r, -r, lo), p(r, r, lo), p(-r, r, lo)];
    part("#08183c", () => {
      poly(T, blue[1]);
      poly([T[0], T[3], p(0, 0, lo + 6)], blue[2]);
      poly([T[0], T[1], p(0, 0, lo + 6)], blue[0]);
    });
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 11) % 32) / 18;
      if (q >= 1) continue;
      const [X, Y] = [[-7, 5], [7, -5], [3, 4]][k];
      const [x, y] = p(X, Y, 39 - q * q * 20);
      part("#1c0c30", () => oval(x, y, 4.5, 4.5, ball(x - 2, y - 2, 7, 7, sets[k])));
      px(x - 2, y - 2, "#ffffff");
      if (q > 0.2 && q < 0.6) for (const d of [-3, 2]) line(x + d, y - 8, x + d, y - 6, sets[k][3]);
    }
    part("#08183c", () => {
      poly([T[3], T[2], B[2], B[3]], (x, y) => pick(blue, 4.6 - (y - 40) / 16 + (bay(x, y) - 0.5) * 0.9));
      poly([T[2], T[1], B[1], B[2]], (x, y) => pick(blue, 3 - (y - 40) / 14 + (bay(x, y) - 0.5) * 0.9));
    });
    part("#08183c", () => box(p, -r, -r, 2, r * 2, r * 2, lo - 2, blue[4], blue[4], blue[1]));
    line(...T[3], ...T[2], blue[6], 2);
    line(...T[2], ...T[1], blue[5], 2);
    line(...T[0], ...T[3], blue[5]);
    line(...T[0], ...T[1], blue[4]);
    line(...p(-11, R, 26), ...p(-5, 8, 18), blue[6], 2);
    line(...T[2], ...B[2], blue[6]);
    const q = (t + 14) % 32;
    if (q < 26) {
      const z = -Math.min(1, q / 8) * 9, rr = q < 3 ? 4 : q < 6 ? 7 : 9;
      const spin = q < 10 ? (10 - q) * 0.15 : 0;
      const star = Y => {
        const pts = [];
        for (let k = 0; k < 10; k++) {
          const an = k * TAU / 10 + TAU / 4 + spin, m = k % 2 ? rr * 0.5 : rr;
          pts.push(p(Math.cos(an) * m, Y, z + Math.sin(an) * m));
        }
        return pts;
      };
      part("#6c3404", () => { for (let d = 3; d > 0; d--) poly(star(-d), "#c47808"); poly(star(0), "#ffc820"); });
      const [cx, cy] = p(0, 0, z), s = star(0);
      for (let k = 0; k < 10; k += 2) {
        poly([[cx, cy], s[k], s[(k + 9) % 10]], "#ffd838");
        poly([[cx, cy], s[k], s[k + 1]], "#fff098");
      }
      px(cx, cy, "#ffffff");
      if (q > 7 && q < 20) {
        const m = q < 10 || q > 16 ? 2 : 4;
        spark(22, 62, m, "#ffc420", "#fff8c0");
        spark(59, 66, m, "#ffc420", "#fff8c0");
        for (const [u, v] of [[27, 72], [55, 58]]) { rect(u, v - (q % 3), 2, 2, "#ffd838"); px(u, v - (q % 3), "#ffffff"); }
      }
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return filter_funnel_spark_iso;
},
function(){
const axolotl_pink_gills_iso = (() => {
// Pixel Grove s1 6201-6225　#6216 ふさふさ鰓のウーパールーパー　12fps
const N = 80;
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const p = iso(37, 51);
  const E = "#5c1838";
  const top = "#ffd8e4", left = "#ffb4c8", right = "#ec84a4";
  function gill(side, Y, z, len, lean, sway) {
    const x0 = side * 12, x1 = side * (12 + len);
    const a = p(x0, Y, z), b = p(x1, Y, z + lean + sway * side);
    part("#5c0c2c", () => {
      for (let k = 1; k <= 4; k++) {
        const u = k / 4.4, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
        line(x, y, x + side * 1, y - 4, "#ff7488", 2);
        line(x, y, x + side * 2, y + 3, "#f04464", 2);
      }
      line(...a, ...b, "#cc244c", 3);
    });
    line(a[0], a[1] - 1, b[0], b[1] - 1, "#ff7488");
  }
  return f => {
    const t = f % 32, a = t * TAU / 32, s = Math.sin(a) * 2.2, b = Math.round(Math.sin(a));
    const wag = Math.round(Math.sin(a + 1.5) * 2);
    part(E, () => {
      poly([p(wag, -31, 14), p(wag, -28, 23), p(0, -18, 20), p(0, -18, 8), p(wag, -26, 9)], "#f494b0");
      box(p, -3, -24, 9, 6, 7, 9, top, left, right);
    });
    line(...p(wag, -28, 23), ...p(0, -19, 20), top);
    part(E, () => box(p, -8, -20, 5, 16, 22, 15, top, left, right));
    for (const [X, Y] of [[-10, -17], [8, -17]]) part(E, () => box(p, X, Y, 1, 4, 6, 6, top, left, right));
    for (const [Y, z, len, lean, k] of [[3, 27, 11, 9, 1], [4, 20, 10, 2, -1], [5, 13, 8, -3, 1]]) gill(1, Y, z + b, len, lean, s * k);
    for (const [Y, z, len, lean, k] of [[13, 28, 7, 8, -1], [13, 20, 6, 2, 1], [13, 12, 5, -3, -1]]) gill(-1, Y, z + b, len, lean, s * k);
    part(E, () => box(p, -12, 0, 7 + b, 24, 15, 22, top, left, right));
    line(...p(-12, 15, 29 + b), ...p(12, 15, 29 + b), "#fff0f4");
    line(...p(12, 15, 29 + b), ...p(12, 0, 29 + b), "#ffc4d4");
    for (let k = 0; k < 8; k++) { const [x, y] = p(-9 + (k * 7) % 19, 2 + (k * 5) % 11, 29 + b); px(x, y, "#ff9cb4"); }
    for (const X of [-11, 6]) part(E, () => { box(p, X, 12, 1, 5, 7, 6, top, left, right); });
    const F = (u, z) => p(u, 15, z + b);
    const blink = t >= 24 && t < 26;
    for (const u of [-7, 7]) {
      const [x, y] = F(u, 21);
      if (blink) line(x - 2, y - 1, x + 2, y + 1, "#3c1028", 2);
      else {
        poly([F(u - 2.5, 24), F(u + 2.5, 24), F(u + 2.5, 18), F(u - 2.5, 18)], "#24081c");
        px(x - 1, y - 2, "#ffffff"); px(x, y - 2, "#ffffff"); px(x + 1, y + 1, "#ffc4e0");
      }
      poly([F(u - 3 + Math.sign(u), 15.5), F(u + 3 + Math.sign(u), 15.5), F(u + 3 + Math.sign(u), 13), F(u - 3 + Math.sign(u), 13)], (i, j) => bay(i, j) < 0.7 ? "#ff6c90" : null);
    }
    if (t >= 6 && t < 12) {
      poly([F(-2.5, 17), F(2.5, 17), F(2.5, 11), F(-2.5, 11)], "#8c1c40");
      line(...F(-1, 12), ...F(1.5, 12), "#ff8ca0");
    } else {
      trail([F(-4, 16), F(-2, 14.5), F(0, 16), F(2, 14.5), F(4, 16)], "#80244c");
    }
    if (t >= 9 && t < 30) {
      const d = t - 9, [mx, my] = F(0, 14);
      const x = mx + 1 + Math.sin(d * 0.6) * 1.5, y = my + 3 - d * 1.75;
      const r = d < 8 ? 2.5 : d < 17 ? 4 : 3;
      part("#2c70b0", () => oval(x, y, r, r, (u, v) => Math.hypot(u - x, v - y) > r * 0.6 ? "#a8e4ff" : u + v > x + y ? "#d8f8ff" : null));
      px(x - 1, y - 1, "#ffffff");
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return axolotl_pink_gills_iso;
},
function(){
const matcha_roll_cake_iso = (() => {
// Pixel Grove s1 6201-6225　#6217 渦巻く抹茶ロールケーキ　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function ext(p, pts, y0, y1, side, face) {
  for (let y = y0; y < y1; y += 0.5) poly(pts.map(([X, Z]) => p(X, y, Z)), side);
  poly(pts.map(([X, Z]) => p(X, y1, Z)), face);
}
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const ox = 40, oy = 50;
  const p = iso(ox, oy);
  const G = ["#2c4c20", "#44682a", "#5c8434", "#7ca440", "#a4c858", "#cce484", "#ecf8b0"];
  const Cm = ["#c8b894", "#e4d8bc", "#f6efd8", "#fffbee", "#ffffff"];
  const base = bake(() => {
    part("#3c3c6c", () => box(p, -20, -14, -4, 40, 28, 4, "#ffffff", "#c8d0ec", "#9ca4cc"));
    poly([p(-16, -10, 0), p(16, -10, 0), p(16, 10, 0), p(-16, 10, 0)], "#e8ecfc");
  });
  const y1 = 13, rolls = {};
  const shape = j => [17 + j * 0.7, 17 - j * 0.9];
  function roll(j) {
    const [rx, rz] = shape(j), cz = rz;
    const pts = [];
    for (let k = 0; k < 28; k++) {
      const a = k * TAU / 28;
      pts.push([Math.cos(a) * rx, Math.max(0, cz + Math.sin(a) * rz)]);
    }
    const m = ox - y1 + 2 * (oy + y1 / 2 - cz);
    part("#14240c", () => ext(p, pts, -13, y1, (x, y) => {
      const l = 3.3 - (x + 2 * y - m) / 17, h = hash(x, y);
      return pick(G, l + (h > 0.87 ? -1.4 : h < 0.12 ? 1.2 : 0) + bay(x, y) - 0.5);
    }, G[4]));
    part("#14240c", () => poly(pts.map(([X, Z]) => p(X, y1, Z)), (x, y) => {
      const X = x - ox + y1, Z = oy + (X + y1) / 2 - y;
      const u = X / rx, v = (cz - Z) / rz;
      const r = Math.hypot(u, v), an = (Math.atan2(v, u) / TAU + 1) % 1, d = bay(x, y) - 0.5;
      if (r > 0.88) return pick(G, 2.6 - (u + v) + d);
      const s = (r * 2.6 - an + 10) % 1;
      if (r < 0.34 || s < 0.45) return pick(Cm, 3.3 - (u + v) * 1.1 + d);
      if (s < 0.56 || s > 0.94) return G[2];
      return pick(G, 4.2 - (u + v) * 0.9 + d);
    }));
    for (const [u, v] of [[-0.05, 0], [0.15, 0.14], [-0.14, 0.2], [0.56, 0.12], [-0.48, -0.3], [-0.14, 0.62]]) {
      const [x, y] = p(u * rx, y1, cz - v * rz);
      part("#2c0810", () => oval(x, y, 2, 1.8, "#8c2834"));
      px(x - 1, y - 1, "#f4b0a8");
    }
  }
  return f => {
    stamp(base);
    const t = f % 24;
    const j = [0, 1, 2, 3, 2, 0, -2, -2, -1, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const [rx, rz] = shape(j), cz = rz;
    stamp(rolls[j] || (rolls[j] = bake(() => roll(j))));
    for (let k = 0; k < 34; k++) {
      const X = -9 + (k * 7) % 16, Y = -11 + (k * 11) % 23;
      const [x, y] = p(X, Y, cz + rz * Math.sqrt(Math.max(0, 1 - (X * X) / (rx * rx))));
      px(x, y, "#ffffff");
      if (k % 5 === 0) px(x + 1, y, "#eef8d8");
    }
    for (const [x, y, lag] of [[33, 15, 0], [56, 20, 8], [66, 38, 16]]) {
      const s = (t + lag) % 24;
      if (s < 8) spark(x, y + j, s < 2 || s > 5 ? 2 : 4, "#a4c858", "#ffffff");
    }
    for (let X = -15; X < 8; X += 2) { const [x, y] = p(X, y1 + 1, 0); px(x, y, "#b4bcdc"); }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return matcha_roll_cake_iso;
},
function(){
const chameleon_eyes_iso = (() => {
// Pixel Grove s1 6201-6225　#6218 別々に動く目の玉　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function ext(p, pts, y0, y1, side, face) {
  for (let y = y0; y < y1; y += 0.5) poly(pts.map(([X, Z]) => p(X, y, Z)), side);
  poly(pts.map(([X, Z]) => p(X, y1, Z)), face);
}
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const p = iso(38, 57);
  const G = ["#1c4c24", "#2c6c2c", "#449438", "#64bc44", "#90d858", "#c4f07c"];
  const centers = [-11, 12];
  const disc = (X, Y, Z, r) => {
    const pts = [];
    for (let k = 0; k < 20; k++) { const a = k * TAU / 20; pts.push(p(X + Math.cos(a) * r, Y, Z + Math.sin(a) * r)); }
    return pts;
  };
  const skin = base => (x, y) => { const h = hash(x, y); return G[Math.max(0, Math.min(5, base + (h > 0.86 ? 1 : h < 0.14 ? -1 : 0)))]; };
  const head = bake(() => {
    part("#0c2c14", () => {
      ext(p, [[-18, 24], [-8, 38], [8, 33], [20, 24]], -10, -5, G[1], G[2]);
      box(p, -22, -12, 0, 44, 12, 25, skin(4), skin(3), skin(1));
    });
    line(...p(-22, 0, 25), ...p(22, 0, 25), G[5]);
    line(...p(22, 0, 25), ...p(22, -12, 25), G[4]);
    trail([p(-21, 0, 6), p(-8, 0, 4), p(6, 0, 3), p(22, 0, 7), p(22, -10, 9)], G[0], 2);
    for (const [X, Z] of [[-19, 22], [0, 22], [20, 3], [-2, 8], [1, 10]]) { const [x, y] = p(X, 0, Z); rect(x, y, 2, 2, "#e8d040"); }
    for (const X of centers) part("#0c2c14", () => {
      for (let d = 0; d <= 7; d++) poly(disc(X, d, 15, 11 - d * 0.45), d % 3 === 2 ? G[1] : G[2 + (d > 4 ? 1 : 0)]);
      poly(disc(X, 7.5, 15, 7.8), skin(4));
    });
  });
  return f => {
    stamp(head);
    const t = f % 48;
    const lid = t >= 34 && t < 37 ? 2 : t === 33 || t === 37 ? 1 : 0;
    centers.forEach((X, i) => {
      const [cx, cy] = p(X, 8, 15);
      if (lid === 2) {
        poly(disc(X, 8, 15, 6), G[3]);
        trail([p(X - 6, 8, 15), p(X - 2, 8, 13.5), p(X + 2, 8, 13.5), p(X + 6, 8, 15)], G[0], 2);
        return;
      }
      part("#0c2c14", () => poly(disc(X, 8, 15, 6), (x, y) => pick(["#fff08c", "#ffcc28", "#ee9410", "#b86408"], Math.hypot(x - cx + 1.5, y - cy + 1.5) / 2.3 + bay(x, y) - 0.5)));
      let u = 0, v = 0;
      if (t < 28) {
        const s = t / 28, a = i ? -s * TAU * 2 - 0.4 : s * TAU * 1.5 + 2.6;
        u = Math.cos(a) * 3; v = Math.sin(a) * 3;
      }
      poly(disc(X + u, 8, 15 + v, 2.7), "#140c18");
      const [px0, py0] = p(X + u, 8, 15 + v);
      px(px0 - 1, py0 - 1, "#ffffff");
      if (lid === 1) {
        poly([p(X - 6, 8.5, 22), p(X + 6, 8.5, 22), p(X + 6, 8.5, 15), p(X - 6, 8.5, 15)], G[3]);
        line(...p(X - 6, 8.5, 15), ...p(X + 6, 8.5, 15), G[0]);
      }
    });
    if (t >= 29 && t < 34) for (const [x, y] of [[10, 22], [66, 36]]) spark(x, y, t === 29 || t === 33 ? 2 : 4, "#c4f07c", "#ffffff");
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return chameleon_eyes_iso;
},
function(){
const surgical_retractor_iso = (() => {
// Pixel Grove s1 6201-6225　#6219 外科の開創器　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

function rod(p, a, b, r, shade, cap) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
  const w = d.map(q => q / L);
  let u = Math.abs(w[2]) < 0.9 ? [w[1], -w[0], 0] : [1, 0, 0];
  const ul = Math.hypot(u[0], u[1], u[2]);
  u = u.map(q => q / ul);
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const at = (c, k) => {
    const t = k * TAU / 16, co = Math.cos(t) * r, si = Math.sin(t) * r;
    return p(c[0] + co * u[0] + si * v[0], c[1] + co * u[1] + si * v[1], c[2] + co * u[2] + si * v[2]);
  };
  for (let k = 0; k < 16; k++) {
    const t = (k + 0.5) * TAU / 16;
    const n = [0, 1, 2].map(i => Math.cos(t) * u[i] + Math.sin(t) * v[i]);
    if (n[0] + n[1] + n[2] < -0.25) continue;
    const l = (n[2] * 0.75 + n[1] * 0.3 - n[0] * 0.2 + 0.6) / 1.5;
    poly([at(a, k), at(a, k + 1), at(b, k + 1), at(b, k)], shade[Math.max(0, Math.min(shade.length - 1, Math.round(l * (shade.length - 1))))]);
  }
  const end = w[0] + w[1] + w[2] >= 0 ? b : a, pts = [];
  for (let k = 0; k < 16; k++) pts.push(at(end, k));
  poly(pts, cap);
}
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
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
function bake(fn) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  const r = g;
  g = prev;
  return r;
}
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = 0; y < N; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = 0; x < N; x++) {
      const v = s[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) g[ty * N + x + ox] = v;
    }
  }
}
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const p = iso(39, 59);
  const S = ["#3c4464", "#606c90", "#8c98b8", "#c0cce0", "#f4f8ff"];
  const O = "#1c2038";
  const base = bake(() => {
    part("#0c3438", () => box(p, -20, -9, -3, 39, 14, 3, "#64b4ac", "#3c8c88", "#24686c"));
    poly([p(-17, -7, 0), p(16, -7, 0), p(16, 3, 0), p(-17, 3, 0)], (x, y) => bay(x, y) < 0.3 ? "#4c9c98" : "#64b4ac");
  });
  const solid = (lines, w) => {
    part(O, () => {
      for (let y = -4; y <= 0; y++) for (const l of lines) trail(l.map(([u, v]) => p(u, y, v)), y === 0 ? S[3] : S[1], w);
    });
  };
  return f => {
    stamp(base);
    const t = f % 32;
    let k = t < 12 ? t / 12 : t < 18 ? 1 : t < 30 ? 1 - (t - 18) / 12 : 0;
    k = k * k * (3 - 2 * k);
    const sep = 6 + 8 * k;
    for (const s of [-1, 1]) {
      const X = s * sep;
      const ring = [];
      for (let j = 0; j <= 18; j++) ring.push([X + s + Math.cos(j * TAU / 18) * 5.5, 7 + Math.sin(j * TAU / 18) * 5.5]);
      const arm = [[X + s, 13], [s * 4, 23], [X, 37]];
      const claws = [[[X, 37], [X + s * 6, 40], [X + s * 8, 34]], [[X, 31], [X + s * 6, 33], [X + s * 8, 27]]];
      solid([ring, arm, ...claws], 3);
      for (const l of [ring, arm, ...claws]) trail(l.map(([u, v]) => p(u - 0.5, 0, v + 0.5)), S[4]);
      for (const l of claws) { const [x, y] = p(...[l[2][0], 0, l[2][1] - 1]); rect(x - 1, y, 2, 2, S[0]); }
    }
    part(O, () => {
      rod(p, [-13, 1, 24], [16, 1, 24], 1.8, S, S[3]);
      for (const s of [-1, 1]) box(p, s * 4 - 3, -1, 21, 6, 4, 6, S[4], S[3], S[1]);
      rod(p, [16, 1, 24], [19, 1, 24], 4.5, S, S[3]);
    });
    for (let X = -11; X < 14; X += 3) line(...p(X, 2.5, 25), ...p(X + 1, 2.5, 23), S[1]);
    const a = k * TAU * 1.5;
    for (let j = 0; j < 3; j++) {
      const q = a + j * TAU / 3;
      line(...p(19, 1, 24), ...p(19, 1 + Math.cos(q) * 4, 24 + Math.sin(q) * 4), S[1]);
    }
    { const [x, y] = p(19, 1, 24); px(x, y, "#ffffff"); }
    if (t < 24) {
      const u = t / 24;
      for (const s of [-1, 1]) {
        const [x, y] = p(s * (4 + (sep - 4) * u), 1, 24 + u * 14);
        spark(x, y, t % 6 < 3 ? 2 : 1, "#a8e4ff", "#ffffff");
      }
    }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return surgical_retractor_iso;
},
function(){
const electric_knife_iso = (() => {
// Pixel Grove s1 6201-6225　#6220 電動カービングナイフ　12fps
const N = 80;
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
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  const p0 = iso(38, 44);
  const p = (X, Y, Z = 0) => p0(X * 0.92, Y * 0.92, Z * 0.92);
  const O = "#1c1c38";
  const S = ["#606880", "#a0a8c4", "#d8e0f0", "#ffffff"];
  const extX = (pts, x0, x1, side, face) => {
    for (let x = x0; x < x1; x += 0.5) poly(pts.map(([Y, Z]) => p(x, Y, Z)), side);
    poly(pts.map(([Y, Z]) => p(x1, Y, Z)), face);
  };
  return f => {
    const t = f % 24, off = t % 4 < 2 ? 2 : -2;
    poly([p(-6, -24, -12), p(10, -24, -12), p(10, 30, -12), p(-6, 30, -12)], (x, y) => bay(x, y) < 0.3 ? "#8c90b8" : null);
    part("#141428", () => trail([p(2, -29, 12), p(2, -34, 10), p(0, -35, 2), p(-2, -28, -5), p(2, -20, -9)], "#4c5070", 2));
    const blade = (x, o, c, edgeC) => {
      const pts = [[-3, 16], [27 + o, 15], [33 + o, 11], [30 + o, 6]];
      for (let Y = 27 + o; Y > -1; Y -= 4) pts.push([Y, 8], [Y - 2, 5]);
      pts.push([-3, 6]);
      part(O, () => extX(pts, x, x + 1.5, edgeC, c));
      line(...p(x + 1.5, 0, 13), ...p(x + 1.5, 26 + o, 12), "#ffffff");
    };
    blade(0, -off, S[1], S[0]);
    blade(4, off, S[2], S[1]);
    part(O, () => extX([[-30, 9], [-27, 20], [-16, 22], [-4, 19], [-1, 14], [-2, 3], [-8, 1], [-12, 7], [-22, 7], [-25, 3], [-29, 4]], -2, 8, "#d8dcec", "#f8f8ff"));
    line(...p(8, -27, 20), ...p(8, -16, 22), "#ffffff");
    line(...p(8, -16, 22), ...p(8, -4, 19), "#ffffff");
    line(...p(8, -24, 9), ...p(8, -4, 9), "#c0c4dc", 2);
    part("#5c0c14", () => extX([[-19, 14], [-18, 18], [-10, 18], [-9, 14]], 8, 9.5, "#a81c2c", "#ee3c48"));
    line(...p(9.5, -17, 17), ...p(9.5, -12, 17), "#ff9c9c");
    for (let j = 0; j < 3; j++) line(...p(3, -26 + j * 3, 21), ...p(7, -26 + j * 3, 21), "#8c90b0");
    for (let j = 0; j < 3; j++) {
      const q = ((t + j * 4) % 12) / 12;
      const [x, y] = p(6, 24 - j * 9, -1 - q * 4);
      line(x - 3, y, x + 2, y - 2, q < 0.5 ? "#5cb4ff" : "#a8d8ff");
    }
    if (t >= 4 && t < 14) { const [x, y] = p(5, 33, 11); spark(x, y, t < 6 || t > 11 ? 2 : 4, "#8cd0ff", "#ffffff"); }
  };
})();

return function(frame = 0) {
  g.fill(0);
  paint(frame);
  out.set(g);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return electric_knife_iso;
}
]);
