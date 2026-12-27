window.pixelBatch("6221-iso",[
function(){
const wooden_labyrinth_iso = (() => {
// Pixel Grove s1 6201-6225　#6221 傾け玉転がし迷路　12fps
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
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const S = 30, ox = 40, oy = 26;
  const path = [[.12, .14], [.48, .13], [.52, .36], [.84, .38], [.86, .82], [.62, .85], [.55, .62], [.30, .60], [.26, .84], [.12, .80], [.13, .46], [.12, .14]];
  const holes = [[.35, .20], [.77, .17], [.80, .67], [.52, .80], [.42, .585]];
  const walls = [[.22, .28, .22, .62], [.22, .28, .40, .28], [.30, .47, .62, .47], [.62, .12, .62, .47], [.62, .28, .80, .28], [.40, .70, .40, .92], [.70, .50, .70, .74], [.70, .50, .90, .50], [.08, .66, .22, .66], [.48, .66, .70, .74]];
  const lens = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const cubes = [];
  for (const [x0, y0, x1, y1] of walls) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * S / 1.5);
    for (let i = 0; i <= n; i++) cubes.push([(x0 + (x1 - x0) * i / n) * S, (y0 + (y1 - y0) * i / n) * S]);
  }
  cubes.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  const proj = tilt => (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z - (X - S / 2) * tilt];
  const wallAt = (q, [X, Y]) => box(q, X - 0.7, Y - 0.7, 0, 1.4, 1.4, 1.8, "#a4582c", "#6c3014", "#4c200c");
  const layers = {};
  function board(q) {
    part("#2c1404", () => box(q, -2, -2, -7, S + 4, S + 4, 7, "#ffdc9c", "#b87838", "#8c5424"));
    poly([q(0, 0), q(S, 0), q(S, S), q(0, S)], (x, y) => (x + 2 * y) % 11 === 0 && bay(x, y) < 0.6 ? "#f4cc8c" : "#ffe6b4");
    for (const [u, v] of holes) {
      const ring = r => Array.from({ length: 12 }, (_, i) => q(u * S + Math.cos(i * TAU / 12) * r, v * S + Math.sin(i * TAU / 12) * r));
      poly(ring(2.8), "#8c5424");
      poly(ring(2.1), "#14080c");
    }
    for (const [u, v] of path) { const [x, y] = q(u * S, v * S); px(x, y, "#c8823c"); }
    box(q, -2, -2, 0, S + 4, 2, 3, "#e8b060", "#a86830", "#7c461c");
    box(q, -2, 0, 0, 2, S, 3, "#e8b060", "#a86830", "#7c461c");
    part("#4a2408", () => { for (const c of cubes) wallAt(q, c); });
    part("#2c1404", () => {
      box(q, S, 0, 0, 2, S + 2, 3, "#f4c478", "#a86830", "#7c461c");
      box(q, -2, S, 0, S + 2, 2, 3, "#f4c478", "#b87838", "#7c461c");
    });
  }
  return f => {
    const t = f % 48;
    const tilt = Math.round(Math.sin(t * TAU / 48) * 8) / 8 * 0.2;
    const q = proj(tilt);
    stamp(layers[tilt] || (layers[tilt] = bake(() => board(q))));
    let d = t / 48 * total, i = 0;
    while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
    const k = d / lens[i];
    const X = (path[i][0] + (path[i + 1][0] - path[i][0]) * k) * S, Y = (path[i][1] + (path[i + 1][1] - path[i][1]) * k) * S;
    const [sx, sy] = q(X, Y);
    oval(sx + 2, sy, 3, 1.5, "#c8823c");
    const [x, y] = q(X, Y, 3);
    part("#1c1830", () => oval(x, y, 3.2, 3.2, ball(x - 1.5, y - 1.5, 5, 5, ["#585c7c", "#8c90ac", "#c4c8e0", "#f4f6ff"])));
    px(x - 1, y - 2, "#ffffff");
    for (const c of cubes) if (c[0] + c[1] > X + Y + 1.5 && Math.hypot(c[0] - X, c[1] - Y) < 7) wallAt(q, c);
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
return wooden_labyrinth_iso;
},
function(){
const wooden_pen_tray_iso = (() => {
// Pixel Grove s1 6201-6225　#6222 木のペントレー　12fps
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
  const p = iso(31, 26);
  const W = ["#341808", "#54280e", "#7c4018", "#a45c28", "#c88040", "#e8a860"];
  const tray = bake(() => {
    part("#1c0a04", () => box(p, 0, 0, 0, 44, 25, 9, W[4], W[2], W[1]));
    for (let v = 3; v < 9; v += 3) { line(...p(0, 25, v), ...p(44, 25, v), W[1]); line(...p(44, 0, v), ...p(44, 25, v), W[0]); }
    poly([p(3, 3, 9), p(41, 3, 9), p(41, 22, 9), p(3, 22, 9)], (x, y) => (x + 2 * y) % 7 === 0 && bay(x, y) < 0.5 ? W[2] : W[1]);
    line(...p(3, 3, 9), ...p(41, 3, 9), W[0], 2);
    line(...p(3, 3, 9), ...p(3, 22, 9), W[0], 2);
    line(...p(3, 22, 9), ...p(41, 22, 9), W[5]);
    line(...p(41, 22, 9), ...p(41, 3, 9), W[5]);
    line(...p(0, 25, 9), ...p(44, 25, 9), W[5]);
    part("#5c3c0c", () => box(p, 6, 4, 9, 32, 6, 1, "#ffe8a8", "#d8b060", "#b08838"));
    for (let X = 8; X < 37; X += 3) line(...p(X, 4, 10), ...p(X, X % 9 === 8 ? 8.5 : 7, 10), "#7c5414");
  });
  return f => {
    stamp(tray);
    const t = f % 32;
    const roll = Math.round(2 - 2 * Math.cos(t * TAU / 32));
    const Y = 15.5 + roll * 0.8, Z = 12;
    line(...p(8, Y + 3, 9), ...p(38, Y + 3, 9), W[0], 3);
    const blue = ["#101c4c", "#1c3078", "#2c4cac", "#4c78dc", "#90b8ff"];
    const gold = ["#8c5c08", "#c89414", "#f4c428", "#ffe468", "#fff8b8"];
    part("#0c0c24", () => {
      rod(p, [13, Y, Z], [23, Y, Z], 2.6, ["#141420", "#20202c", "#303044", "#48485c", "#6c6c84"], "#303044");
      rod(p, [23, Y, Z], [39, Y, Z], 3, blue, blue[2]);
      rod(p, [23, Y, Z], [25, Y, Z], 3.3, gold, gold[2]);
      rod(p, [37, Y, Z], [39.5, Y, Z], 3.1, gold, gold[2]);
    });
    line(...p(27, Y, Z + 3.2), ...p(35, Y, Z + 3.2), gold[3]);
    line(...p(26, Y + 2, Z + 2), ...p(35, Y + 2, Z + 2), blue[4]);
    part("#5c3404", () => poly([p(13, Y - 2.5, Z), p(10, Y - 1.8, Z + 1), p(4, Y, Z), p(10, Y + 2, Z - 1), p(13, Y + 2.5, Z)], gold[2]));
    line(...p(5, Y, Z), ...p(10, Y, Z), "#5c3404");
    line(...p(8, Y - 1, Z + 1), ...p(13, Y - 1.5, Z + 1), gold[4]);
    if (t >= 10 && t < 22) { const [x, y] = p(8, Y, Z + 1); spark(x, y, t < 13 || t > 18 ? 2 : 4, "#ffd838", "#ffffff"); }
    if (t >= 24) { const [x, y] = p(34, 2, 16); spark(x, y, t < 26 || t > 29 ? 1 : 3, "#ffe8a8", "#ffffff"); }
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
return wooden_pen_tray_iso;
},
function(){
const floor_cushion_pouf_iso = (() => {
// Pixel Grove s1 6201-6225　#6223 ニット編みの丸プフ　12fps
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

const paint = (() => {
  const C = ["#7c6448", "#a88c68", "#ccb48c", "#e8d4ac", "#f8ecd0", "#fffaec"];
  const layers = {};
  function cushion(R, H) {
    const bot = 63 - Math.round(R / 2);
    part("#4a3420", () => {
      for (let h = 0; h <= H; h++) {
        const v = h / H * 2 - 1, r = R * (1 - 0.2 * Math.pow(Math.abs(v), 3)), cy = bot - h;
        oval(40, cy, r, r / 2, (x, y) => {
          const n = Math.max(-1, Math.min(1, (x - 40) / r)), a = Math.asin(n);
          const col = a / 0.39 + 100, cell = col - Math.floor(col);
          const braid = ((h + Math.abs(cell - 0.5) * 7) % 5 + 5) % 5;
          const light = n < -0.35 ? 4 : n < 0.3 ? 3 : n < 0.7 ? 2 : 1;
          if (cell < 0.14) return C[Math.max(0, light - 2)];
          return pick(C, light + (braid < 1.2 ? -1.3 : braid > 3.6 ? 0.8 : 0) + (v < -0.6 ? -0.7 : 0) + (bay(x, y) - 0.5) * 0.4);
        });
      }
    });
    const top = bot - H, r = R * 0.8;
    part("#8c7050", () => oval(40, top, r, r / 2, (x, y) => {
      const u = (x - 40) / r, v = (y - top) / (r / 2);
      const d = Math.hypot(u, v), a = Math.atan2(v, u);
      const braid = (((a / TAU * 16 + d * 2.4) % 1) + 1) % 1;
      return pick(C, 4.4 - (u + v) * 0.7 + (braid < 0.22 ? -1.5 : braid > 0.75 ? 0.7 : 0) - (d > 0.88 ? 1 : 0) + (bay(x, y) - 0.5) * 0.4);
    }));
    arc(40, top, r * 0.55, r * 0.27, 0, TAU, C[2]);
    part("#8c7050", () => oval(40, top + 1, 5, 2.5, C[3]));
    line(37, top, 41, top - 1, C[5]);
  }
  return f => {
    const t = f % 32;
    const s = [0, 0, 0, 0, 0, .1, .35, .65, .9, 1, 1, 1, 1, .95, .6, .15, -.25, -.35, -.2, 0, .14, .16, .05, -.07, -.06, 0, .03, 0, 0, 0, 0, 0][t];
    const R = 27 + Math.round(s * 4), H = 22 - Math.round(s * 9), key = R * 100 + H;
    oval(40, 63 - R / 2 + 3, R + 1, R / 2 + 1, (x, y) => bay(x, y) < 0.4 ? "#8c90b4" : null);
    stamp(layers[key] || (layers[key] = bake(() => cushion(R, H))));
    const top = 63 - Math.round(R / 2) - H - Math.round(R * 0.4);
    if (t >= 4 && t < 13) {
      const d = Math.min(3, t - 4);
      for (const x of [22, 58]) part("#24406c", () => {
        const y = top - 7 + d * 2;
        rect(x - 1, y - 4, 3, 5, "#5cb4ff");
        poly([[x - 4, y], [x + 4, y], [x, y + 5]], "#5cb4ff");
      });
    }
    if (t >= 9 && t < 16) {
      const d = t - 9;
      for (const i of [-1, 1]) {
        oval(40 + i * (R - 1 + d * 0.3), 52 - d, d < 4 ? 2 : 1, d < 4 ? 2 : 1, "#c4bccc");
        oval(40 + i * (R - 5 + d), 63 - d * 0.5, 1.5, 1.5, "#c4bccc");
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
return floor_cushion_pouf_iso;
},
function(){
const thermal_bimetallic_iso = (() => {
// Pixel Grove s1 6201-6225　#6224 バイメタルの熱曲がり　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}
function cyl(cx, top, bot, rx, side, cap) {
  oval(cx, bot, rx, rx / 2, side);
  for (let y = Math.round(top); y <= bot; y++) for (let x = Math.ceil(cx - rx - 0.35); x <= cx + rx + 0.35; x++) px(x, y, side);
  if (cap) oval(cx, top, rx, rx / 2, cap);
}

const paint = (() => {
  const p = iso(31, 46);
  const iron = ["#2c2844", "#46426a", "#68648c", "#9894b8", "#d0cce8"];
  const stand = bake(() => {
    part("#141028", () => box(p, -4, 0, -3, 16, 16, 3, iron[3], iron[2], iron[1]));
    part("#141028", () => box(p, 0, 5, 0, 6, 6, 32, iron[4], iron[2], iron[1]));
  });
  return f => {
    stamp(stand);
    const t = f % 48;
    let b = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 30 ? 1 : t < 44 ? 1 - (t - 30) / 14 : 0;
    b = b * b * (3 - 2 * b);
    const heat = t < 26 ? 1 : t < 31 ? 0.5 : t < 43 ? 0 : 0.5;
    const [lx, ly] = p(36, 8, -3);
    part("#24243c", () => {
      cyl(lx, ly - 7, ly, 9, "#b8e8f8");
      oval(lx, ly - 7, 9, 4.5, "#e8fcff");
    });
    cyl(lx, ly - 4, ly, 7, "#8c50d8", "#c090ff");
    line(lx - 7, ly - 6, lx - 7, ly - 1, "#ffffff");
    part("#24243c", () => cyl(lx, ly - 11, ly - 8, 3, iron[2], iron[4]));
    if (heat > 0) {
      const h = Math.round((9 + Math.sin(t * TAU / 8) * 1.5) * heat) + 1, fy = ly - 12;
      part("#8c2004", () => { oval(lx, fy - 2, 3.2 * heat + 0.5, 2.5, "#ff7c14"); poly([[lx - 3 * heat, fy - 2], [lx, fy - h - 2], [lx + 3 * heat, fy - 2]], "#ff7c14"); });
      oval(lx, fy - 2, 1.8 * heat, 2, "#ffe048");
      px(lx, fy - 1, "#8cd8ff");
    }
    const seg = 12;
    const at = (i, dy, dz) => { const u = i / seg; return p(3 + u * 40, 8 + dy, 28 + b * 13 * u * u + dz); };
    part("#141028", () => {
      for (let i = 0; i < seg; i++) {
        poly([at(i, 4, -3), at(i + 1, 4, -3), at(i + 1, 4, 0), at(i, 4, 0)], i > 7 && b > 0.5 ? "#ee6420" : "#c46c34");
        poly([at(i, 4, 0), at(i + 1, 4, 0), at(i + 1, 4, 3), at(i, 4, 3)], "#b4bcd4");
        poly([at(i, -4, 3), at(i + 1, -4, 3), at(i + 1, 4, 3), at(i, 4, 3)], "#eef4ff");
      }
      poly([at(seg, -4, -3), at(seg, 4, -3), at(seg, 4, 3), at(seg, -4, 3)], "#8c98b4");
    });
    for (let i = 0; i < seg; i++) line(...at(i, 4, 0), ...at(i + 1, 4, 0), "#5c3420");
    line(...at(1, -1, 3), ...at(9, -1, 3), "#ffffff");
    part("#141028", () => box(p, -1, 3, 31, 9, 10, 4, iron[4], iron[3], iron[1]));
    { const [x, y] = p(3, 8, 35); oval(x, y, 2.5, 1.5, iron[2]); px(x, y, "#ffffff"); }
    if (b > 0.5) for (let j = 0; j < 3; j++) {
      const q = ((t + j * 5) % 12) / 12;
      const [x, y] = p(22 + j * 8, 8, 34 + b * 13 * ((19 + j * 8) / 40) ** 2 + q * 6);
      trail([[x, y], [x - 2, y - 2], [x + 1, y - 5], [x - 1, y - 7]], q < 0.6 ? "#ff7c34" : "#ffb484");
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
return thermal_bimetallic_iso;
},
function(){
const rfid_reader_pad_iso = (() => {
// Pixel Grove s1 6201-6225　#6225 非接触カード読取台　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  const p = iso(40, 34);
  const O = "#24243c";
  const zt = Y => 8 + (30 - Y) * 0.28;
  const top = (X, Y, lift = 0) => p(X, Y, zt(Y) + lift);
  const body = bake(() => {
    part(O, () => {
      poly([p(0, 30, 0), p(32, 30, 0), top(32, 30), top(0, 30)], "#c8cce0");
      poly([p(32, 0, 0), p(32, 30, 0), top(32, 30), top(32, 0)], "#9ca0c0");
      poly([top(0, 0), top(32, 0), top(32, 30), top(0, 30)], "#f8faff");
    });
    line(...top(0, 30), ...top(32, 30), "#ffffff");
    line(...top(32, 30), ...top(32, 0), "#e0e4f4");
    line(...p(2, 30, 3), ...p(30, 30, 3), "#9ca0c0");
    poly([top(5, 8), top(27, 8), top(27, 26), top(5, 26)], "#e4e8f8");
    for (let r = 2; r <= 8; r += 3) {
      const pts = [];
      for (let a = -0.9; a <= 0.91; a += 0.3) pts.push(top(13 + Math.cos(a) * r, 17 + Math.sin(a) * r));
      trail(pts, "#8c94bc");
    }
  });
  return f => {
    stamp(body);
    const t = f % 32;
    const k = t < 9 ? t / 9 : t < 21 ? 1 : t < 29 ? 1 - (t - 21) / 8 : 0;
    const on = t >= 8 && t < 24;
    part("#0c3424", () => poly([top(3, 1, 0.5), top(29, 1, 0.5), top(29, 5, 0.5), top(3, 5, 0.5)], on ? "#44f088" : "#3c6c5c"));
    if (on) {
      line(...top(4, 2, 1), ...top(28, 2, 1), "#d4ffe4");
      for (let j = 0; j < 3; j++) {
        const q = ((t + j * 4) % 12) / 12;
        const [x, y] = p(16, 14, 18 + q * 16);
        const r = 6 + q * 10;
        arc(x, y, r, r * 0.55, Math.PI * 1.08, Math.PI * 1.92, q < 0.6 ? "#24c868" : "#8ce8b4", q < 0.6 ? 2 : 1);
      }
    }
    const e = k * k * (3 - 2 * k);
    const Y0 = 9 - (1 - e) * 16, lift = 3 + (1 - e) * 15;
    const C = (X, Y, d = 0) => p(X, Y, zt(Y) + lift + d);
    part("#0c1c54", () => {
      poly([C(8, Y0 + 15), C(26, Y0 + 15), C(26, Y0 + 15, 2), C(8, Y0 + 15, 2)], "#2458c0");
      poly([C(26, Y0), C(26, Y0 + 15), C(26, Y0 + 15, 2), C(26, Y0, 2)], "#183c94");
      poly([C(8, Y0, 2), C(26, Y0, 2), C(26, Y0 + 15, 2), C(8, Y0 + 15, 2)], "#3c94f4");
    });
    line(...C(8, Y0 + 15, 2), ...C(26, Y0 + 15, 2), "#a8dcff");
    poly([C(11, Y0 + 3, 2), C(16, Y0 + 3, 2), C(16, Y0 + 8, 2), C(11, Y0 + 8, 2)], "#ffd030");
    line(...C(11, Y0 + 5.5, 2), ...C(16, Y0 + 5.5, 2), "#a86c10");
    line(...C(19, Y0 + 11, 2), ...C(24, Y0 + 11, 2), "#d8f0ff");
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
return rfid_reader_pad_iso;
},
function(){
const smart_trash_compactor_iso = (() => {
// Pixel Grove #6226 太陽光圧縮ごみ箱　12fps・48コマ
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
  const open = seg(t, 8, 16) - seg(t, 32, 40);
  const z0 = -16;
  part(() => { cube(-11, -11, z0 - 3, 22, 22, 3, "#4b566b", "#2b3040", "#3a4256"); }, K);
  part(() => { cube(-10, -10, z0, 20, 20, 30, "#e8eef5", "#97a4b8", "#6d7a90"); line(...at(10, 10, z0 + 2), ...at(10, 10, z0 + 28), "#c3cedc"); }, K);
  const Lf = (x, z) => at(x, 10, z0 + z);
  poly([Lf(-8, 17), Lf(8, 17), Lf(8, 26), Lf(-8, 26)], "#1d2233");
  const h = Math.round(9 * (1 - open));
  if (open > 0.6) { poly([Lf(-5, 17), Lf(-2, 21), Lf(1, 17)], "#d8b46a"); poly([Lf(2, 17), Lf(2, 20), Lf(6, 20), Lf(6, 17)], "#7fb2d8"); }
  if (h > 0) { poly([Lf(-8, 26 - h), Lf(8, 26 - h), Lf(8, 26), Lf(-8, 26)], "#c3cedc"); line(...Lf(-3, 27 - h), ...Lf(3, 27 - h), "#4b566b"); }
  trail([Lf(-8, 17), Lf(8, 17), Lf(8, 26), Lf(-8, 26), Lf(-8, 17)], K);
  poly([Lf(-7, 5), Lf(5, 5), Lf(5, 12), Lf(-7, 12)], "#3c4558");
  line(...Lf(-5, 10), ...Lf(2, 10), "#e8eef5"); line(...Lf(-5, 7), ...Lf(0, 7), "#e8eef5");
  for (let z = 6; z <= 14; z += 4) line(...at(10, -6, z0 + z), ...at(10, 6, z0 + z), "#3c4558");
  const on = Math.floor(t / 4) % 2 === 0 || open > 0.5;
  part(() => { const p = at(10, 0, z0 + 22); oval(p[0], p[1], 2.5, 3, on ? "#45e070" : "#1f6a44"); px(p[0] - 1, p[1] - 1, on ? "#e2ffe8" : "#3c9a66"); }, K);
  if (on) { const p = at(10, 0, z0 + 22); px(p[0] + 5, p[1], "#45e070"); px(p[0] + 4, p[1] - 4, "#45e070"); px(p[0] + 4, p[1] + 4, "#45e070"); }
  part(() => { cube(-12, -12, z0 + 30, 24, 24, 3, "#c3cedc", "#6d7a90", "#4b566b"); }, K);
  const A = at(-10, -10, z0 + 43), B2 = at(10, -10, z0 + 43), C = at(10, 10, z0 + 35), D = at(-10, 10, z0 + 35);
  const mix = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  part(() => {
    poly([D, C, [C[0], C[1] + 2], [D[0], D[1] + 2]], "#0c2a66");
    poly([A, B2, C, D], sh(["#123a86", "#1c57bd", "#2f7fe0", "#69b0f5"], ld(A[0], A[1], C[0], C[1])));
    for (const k of [0.33, 0.66]) { line(...mix(A, B2, k), ...mix(D, C, k), "#9fd0ff"); line(...mix(A, D, k), ...mix(B2, C, k), "#9fd0ff"); }
  }, K);
  const gl = (t % 24) / 12;
  if (gl < 1) line(...mix(A, B2, gl), ...mix(D, C, gl), "#e6f6ff");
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
return smart_trash_compactor_iso;
},
function(){
const neon_rain_alley_iso = (() => {
// Pixel Grove #6227 ネオン雨のサイバー横丁　12fps・24コマ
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
  const a = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1][Math.floor(t / 2) % 12];
  const b = Math.floor(t / 6) % 2;
  const cy = a ? "#57f0ff" : "#1f7d9b", pu = b ? "#e56bff" : "#8f34bc";
  const z0 = -14;
  part(() => { cube(-15, -15, z0 - 4, 30, 30, 4, "#2c3858", "#1a1530", "#120f24"); }, K);
  for (let i = -12; i <= 12; i += 8) { line(...at(i, -11, z0), ...at(i, 15, z0), "#1d2440"); line(...at(-11, i, z0), ...at(15, i, z0), "#1d2440"); }
  part(() => { cube(-15, -15, z0, 4, 29, 31, "#4a3a70", "#2a2247", "#322662"); }, K);
  part(() => { cube(-11, -15, z0, 25, 4, 28, "#3c305e", "#231c40", "#141028"); }, K);
  for (let z = 5; z < 28; z += 6) { line(...at(-11, -11, z0 + z), ...at(-11, 12, z0 + z), "#1d1838"); line(...at(-11, -11, z0 + z), ...at(12, -11, z0 + z), "#171233"); }
  const onL = (y0, y1, z1, z2, c) => face([[-11, y0, z0 + z1], [-11, y1, z0 + z1], [-11, y1, z0 + z2], [-11, y0, z0 + z2]], c);
  const onR = (x0, x1, z1, z2, c) => face([[x0, -11, z0 + z1], [x1, -11, z0 + z1], [x1, -11, z0 + z2], [x0, -11, z0 + z2]], c);
  part(() => { onL(2, 10, 7, 25, "#12314a"); onL(3, 9, 8, 24, cy); for (let z = 10; z < 23; z += 5) onL(4, 8, z, z + 2, "#12314a"); }, K);
  part(() => { onL(-9, -3, 4, 15, "#ffd27a"); onL(-7, -5, 6, 13, "#8a5a2a"); }, K);
  part(() => { onR(-5, 4, 15, 23, pu); onR(-2, 1, 17, 21, "#ffe3ff"); }, K);
  part(() => { onR(6, 11, 4, 20, "#1c1238"); onR(7, 10, 6, 18, pu); onR(8, 9, 8, 16, "#ffe3ff"); }, K);
  for (let i = 0; i < 6; i++) {
    const w = Math.round(wave(t + i * 4, 12) * 1.4);
    const p = at(-7 + i * 0.6, 7, z0); rect(p[0] - 3 + w, p[1] - 4 + i * 2, 5, 1, cy);
    const q = at(1, -7 + i * 1.6, z0); rect(q[0] - 2 - w, q[1] + i, 5, 1, pu);
  }
  for (let i = 0; i < 24; i++) {
    const x = 13 + Math.floor(hash(i, 3) * 54);
    const y = 10 + (Math.floor(hash(i, 7) * 48) + t * 2) % 48;
    line(x, y, x - 1, y + 3, i % 3 ? "#9fc4ff" : "#e4f0ff");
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
return neon_rain_alley_iso;
},
function(){
const conveyor_lava_grate_iso = (() => {
// Pixel Grove #6228 溶岩上の金網足場　12fps・24コマ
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
  const z0 = -12, ph = t / 24 * TAU;
  part(() => {
    cube(-18, -15, z0 - 7, 36, 30, 7, "#3c1c18", "#4a241c", "#2e1410");
    face([[-15, -12, z0], [15, -12, z0], [15, 12, z0], [-15, 12, z0]], (x, y) => {
      const v = Math.sin(x * 0.4 + ph) * Math.cos(y * 0.7 - ph) + Math.sin(y * 0.5 + x * 0.15 + ph) * 0.6;
      return v > 0.7 ? "#ffd34a" : v > 0.1 ? "#ff9a24" : v > -0.6 ? "#f2601a" : "#c92f12";
    });
  }, K);
  for (let i = 0; i < 3; i++) { const p = ((t + i * 8) % 24) / 24, q = at(-6 + i * 7, 9 - i * 2, z0); oval(q[0], q[1], 1 + p * 2, 0.5 + p, p > 0.7 ? "#ffd34a" : "#ff8a1f"); }
  part(() => { for (const x of [-16, 12]) cube(x, -4, z0, 4, 8, 13, "#6b6274", "#2a2430", "#1f1a26"); }, K);
  part(() => {
    const zt = z0 + 16;
    cube(-19, -9, z0 + 13, 38, 3, 3, "#6b6274", "#453e4e", "#2a2430");
    cube(-19, 6, z0 + 13, 38, 3, 3, "#6b6274", "#453e4e", "#2a2430");
    for (let x = -19; x <= 16; x += 7) cube(x, -6, z0 + 13, 3, 12, 3, "#8d8398", "#453e4e", "#2a2430");
    for (let x = -17; x <= 18; x += 7) { const p = at(x, 8, zt); px(p[0], p[1], "#c9c0d6"); const q = at(x, -8, zt); px(q[0], q[1], "#c9c0d6"); }
    line(...at(-19, 0, zt), ...at(19, 0, zt), "#453e4e");
  }, K);
  for (let i = 0; i < 9; i++) {
    const p = ((t + Math.floor(hash(i, 1) * 24)) % 24) / 24;
    const q = at(-13 + i * 3.3, -3 + (i % 3) * 3, z0 + 17);
    const x = q[0] + Math.round(wave(p, 1, i) * 2), y = q[1] - p * 20;
    rect(x, y, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, p < 0.35 ? "#ffd34a" : p < 0.7 ? "#ff8a1f" : "#d7431c");
  }
  for (const x0 of [23, 40, 55]) for (let y = 10; y < 22; y++) if ((y + t) % 4 < 2) px(x0 + Math.round(Math.sin((y + t) * TAU / 8) * 1.5), y, "#f0a070");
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
return conveyor_lava_grate_iso;
},
function(){
const fur_earflap_hat_iso = (() => {
// Pixel Grove #6229 耳当て付き防寒帽　12fps・36コマ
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
  const s = wave(t, 36);
  const plaid = (light) => (x, y) => {
    const a = Math.floor((x - y / 2 + 80) / 5) % 2, b = Math.floor((x / 2 + y + 80) / 5) % 2;
    if (a && b) return "#231822";
    if (a || b) return light ? "#a82a36" : "#6e1a28";
    return light ? "#e0424a" : "#b02a38";
  };
  const fur = ["#a99fb4", "#d6cfd8", "#f2ecea", "#fffdf6"];
  const flap = (cx, cy, side, dark) => {
    const dx = Math.round(s * 1.5);
    part(() => {
      const th = side * 3;
      poly([[cx - 6, cy], [cx + 6, cy], [cx + 4 + dx, cy + 14], [cx + dx, cy + 17], [cx - 5 + dx, cy + 13]], plaid(!dark));
      poly([[cx + (side > 0 ? 6 : -6), cy], [cx + (side > 0 ? 6 : -6) + th, cy - 1], [cx + dx + (side > 0 ? 4 : -5) + th, cy + 12], [cx + dx + (side > 0 ? 4 : -5), cy + 14]], "#4a1220");
    }, K);
    part(() => { oval(cx + dx * 0.6, cy + 7, 3, 5, sh(fur, lb(cx, cy + 7, 4, 6))); }, K);
    const bx = cx + Math.round(s * 4), by = cy + 23;
    line(cx + dx, cy + 16, bx, by - 2, "#4a2430", 2);
    part(() => { ball(bx, by, 3, 3, fur); }, K);
  };
  flap(61, 30, 1, true);
  part(() => {
    oval(40, 32, 22, 19, plaid(true));
    poly([[40, 13], [50, 16], [58, 23], [62, 32], [62, 38], [40, 45]], plaid(false));
    rect(14, 39, 53, 16, "");
    oval(40, 38, 22, 10, plaid(true));
    trail([[40, 13], [34, 24], [33, 40]], "#4a1220");
  }, K);
  part(() => { ball(40, 12, 4.5, 3.5, fur); }, K);
  part(() => {
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12), x = 40 + Math.cos(a) * 20, y = 36 + Math.sin(a) * 11; oval(x, y, 4, 4, sh(fur, lb(40, 34, 28, 17))); }
  }, K);
  part(() => {
    poly([[24, 33], [40, 41], [40, 50], [24, 42]], sh(fur, ld(24, 32, 40, 52)));
    poly([[24, 33], [27, 31], [43, 39], [40, 41]], "#fffdf6");
    poly([[40, 41], [43, 39], [43, 47], [40, 50]], "#a99fb4");
  }, K);
  for (let i = 0; i < 12; i++) { const a = Math.PI * (i / 12) + 0.1, x = 40 + Math.cos(a) * 19, y = 37 + Math.sin(a) * 10; px(x, y, "#c9bfcd"); px(x + 1, y - 1, "#c9bfcd"); }
  flap(19, 34, -1, false);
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
return fur_earflap_hat_iso;
},
function(){
const blue_hawaii_soda_iso = (() => {
// Pixel Grove #6230 南国ブルーソーダ　12fps・36コマ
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
  const s = wave(t, 36);
  const soda = ["#0b5fb8", "#0e86d8", "#19b2ee", "#56d6fa", "#a8f0ff"];
  part(() => { cube(-12, -12, -23, 24, 24, 3, "#d8a860", "#a86c34", "#8a5428"); face([[-9, -9, -20], [9, -9, -20], [9, 9, -20], [-9, 9, -20]], "#e8c080"); }, K);
  part(() => {
    const body = sh(soda, lc(26, 29));
    for (let x = 26; x <= 54; x++) {
      const u = (x - 40) / 14.5, e = Math.sqrt(Math.max(0, 1 - u * u));
      const bot = 58 + Math.abs(x - 40) * -0.25 + 5 * e - 3;
      for (let y = 28 + Math.round(e * 6); y <= bot; y++) px(x, y, body);
    }
    oval(40, 28, 14, 7, "#dff8ff"); oval(40, 29, 12, 5.5, "#56d6fa");
  }, K);
  for (const [x, y, d] of [[32, 27, 0], [42, 29, 9]]) {
    const b = Math.round(wave(t + d, 36));
    part(() => {
      poly([[x, y + b], [x + 5, y - 2 + b], [x + 10, y + b], [x + 5, y + 3 + b]], "#f2feff");
      poly([[x, y + b], [x + 5, y + 3 + b], [x + 5, y + 8 + b], [x, y + 5 + b]], "#b4ecfc");
      poly([[x + 5, y + 3 + b], [x + 10, y + b], [x + 10, y + 5 + b], [x + 5, y + 8 + b]], "#7cd8f4");
    }, "#0e86d8");
  }
  for (let i = 0; i < 9; i++) {
    const p = ((t + i * 11) % 36) / 36, x = 31 + (i * 7) % 18 + Math.round(wave(p, 0.5, i)), y = 56 - p * 18;
    if (i % 3 === 0) rect(x, y, 2, 2, "#e8fdff"); else px(x, y, "#e8fdff");
  }
  line(29, 36, 31, 52, "#d5f8ff", 2);
  part(() => {
    oval(27, 25, 9, 8, "#e0a812"); oval(26, 24, 9, 8, "#ffd92e"); oval(26, 24, 7, 6, "#fff3a6");
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; line(26, 24, 26 + Math.cos(a) * 7, 24 + Math.sin(a) * 6, "#ffffe4"); }
  }, K);
  part(() => { line(39, 19, 42, 12, "#5a8a2a", 2); ball(38, 22, 4.5, 4.5, ["#8c0f22", "#d11f36", "#f4485a", "#ff9aa0"]); }, K);
  const tx = 53 + Math.round(s * 3);
  line(47, 30, tx, 18, "#caa05a", 2);
  part(() => {
    oval(tx, 18, 11, 5, "#c8326a");
    poly([[tx - 11, 18], [tx - 6, 12], [tx, 9], [tx + 6, 12], [tx + 11, 18], [tx + 5, 20], [tx, 17], [tx - 5, 20]], (x) => x < tx - 5 ? "#ff5a8c" : x < tx ? "#ffd23e" : x < tx + 5 ? "#e83c70" : "#e8a81c");
    rect(tx - 1, 7, 3, 2, "#ff5a8c");
  }, K);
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
return blue_hawaii_soda_iso;
}
]);
