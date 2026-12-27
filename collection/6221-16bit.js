window.pixelBatch("6221-16bit",[
function(){
const wooden_labyrinth_16bit = (() => {
// Pixel Grove s1 6201-6225　#6221 傾け玉転がし迷路　12fps
const N = 68;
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

const paint = (() => {
  const wood = ["#ffe0a0", "#ecbc74", "#c08848", "#8c5a2c", "#5e3818"];
  const path = [[.12, .14], [.48, .13], [.52, .36], [.84, .38], [.86, .82], [.62, .85], [.55, .62], [.30, .60], [.26, .84], [.12, .80], [.13, .46], [.12, .14]];
  const holes = [[.35, .20], [.77, .17], [.80, .67], [.52, .80], [.42, .585]];
  const walls = [[.22, .28, .22, .62], [.22, .28, .40, .28], [.30, .47, .62, .47], [.62, .12, .62, .47], [.62, .28, .80, .28], [.40, .70, .40, .92], [.70, .50, .70, .74], [.70, .50, .90, .50], [.08, .66, .22, .66], [.48, .66, .70, .74]];
  return f => {
    const t = f % 48, a = t * TAU / 48, tilt = Math.sin(a) * 4;
    const M = (u, v) => [9 + u * 50 + (v - 0.5) * (u - 0.5) * 3, 13 + v * 40 + (0.5 - u) * 2 * tilt];
    part(K, () => {
      const a0 = M(0, 1), a1 = M(1, 1);
      poly([a0, a1, [a1[0], a1[1] + 7], [a0[0], a0[1] + 7]], wood[3]);
      poly([M(0, 0), M(1, 0), M(1, 1), M(0, 1)], wood[2]);
    });
    line(M(0, 1)[0], M(0, 1)[1] + 4, M(1, 1)[0], M(1, 1)[1] + 4, wood[4]);
    poly([M(.07, .09), M(.93, .09), M(.93, .91), M(.07, .91)], wood[0]);
    line(...M(.02, .02), ...M(.98, .02), wood[0], 2);
    for (let k = 0; k < 5; k++) line(...M(.1, .2 + k * .16), ...M(.9, .22 + k * .16), wood[1]);
    for (const [u, v] of holes) {
      const [x, y] = M(u, v);
      oval(x, y, 3, 3, wood[3]);
      oval(x, y + 0.5, 2.5, 2, "#1c0c08");
      px(x, y + 3, "#fff0c8");
    }
    for (const [u0, v0, u1, v1] of walls) {
      const [x0, y0] = M(u0, v0), [x1, y1] = M(u1, v1);
      line(x0 + 1, y0 + 2, x1 + 1, y1 + 2, wood[2], 3);
      line(x0, y0, x1, y1, wood[4], 3);
      line(x0, y0 - 1, x1, y1 - 1, wood[3]);
    }
    const seg = (t / 48) * (path.length - 1), i = Math.floor(seg), q = seg - i;
    const u = path[i][0] + (path[i + 1][0] - path[i][0]) * q, v = path[i][1] + (path[i + 1][1] - path[i][1]) * q;
    const [bx, by] = M(u, v);
    oval(bx + 2, by + 2, 3.5, 3, wood[3]);
    part("#2a2a48", () => oval(bx, by - 1, 4, 4, ball(bx, by - 1, 5, 5, ["#4a5478", "#8c9cc0", "#d0dcf0", "#ffffff"])));
    rect(bx - 2, by - 4, 2, 2, "#ffffff");
    for (const [u2, v2] of [[.035, .045], [.965, .045], [.035, .955], [.965, .955]]) {
      const [x, y] = M(u2, v2);
      rect(x - 1, y - 1, 2, 2, "#ffe8a8");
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
return wooden_labyrinth_16bit;
},
function(){
const wooden_pen_tray_16bit = (() => {
// Pixel Grove s1 6201-6225　#6222 木のペントレー　12fps
const N = 68;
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

const paint = (() => {
  const wal = ["#d8965c", "#aa6a3a", "#824a28", "#5e321c", "#3c1e12"];
  const base = bake(() => {
    part(K, () => {
      poly([[11, 21], [57, 21], [63, 48], [62, 55], [57, 58], [11, 58], [6, 55], [5, 48]], wal[3]);
    });
    part(K, () => poly([[12, 20], [56, 20], [63, 49], [57, 52], [11, 52], [5, 49]], wal[1]));
    line(12, 21, 56, 21, wal[0], 2);
    line(6, 49, 11, 51, wal[0]);
    line(11, 51, 57, 51, wal[0]);
    poly([[15, 25], [53, 25], [58, 46], [10, 46]], wal[3]);
    poly([[14, 29], [54, 29], [58, 46], [10, 46]], wal[2]);
    line(15, 25, 53, 25, wal[4]);
    line(11, 46, 57, 46, wal[0]);
    for (const [x, y, w] of [[18, 28, 14], [36, 35, 16], [14, 43, 18], [38, 44, 12], [16, 55, 20], [40, 56, 14]]) line(x, y, x + w, y + 1, y > 52 ? wal[4] : wal[3]);
    part(K, () => poly([[16, 27], [55, 27], [56, 33], [15, 33]], "#f0d890"));
    line(16, 28, 54, 28, "#fff4c4");
    line(16, 32, 55, 32, "#c8a450");
    for (let k = 0; k < 13; k++) rect(18 + k * 3, 28, 1, k % 4 ? 2 : 3, "#5a4418");
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const roll = Math.round(1.8 - 1.8 * Math.cos(a)), y = 39 + roll;
    line(21, y + 4, 56, y + 4, wal[4], 2);
    part(K, () => {
      poly([[10, y], [19, y - 3], [19, y + 3]], "#ffd040");
      rect(20, y - 3, 8, 7, "#3c3450");
      rect(28, y - 4, 31, 9, "#24488c");
      oval(58, y, 3, 4, "#24488c");
    });
    line(12, y - 1, 18, y - 2, "#fff6b0");
    line(12, y, 17, y, "#8a5a10");
    px(17, y, "#3c2408");
    for (const x of [27, 38, 40]) { rect(x, y - 4, 2, 9, "#ffcc38"); rect(x, y - 3, 2, 1, "#fff4b0"); rect(x, y + 3, 2, 2, "#b8801c"); }
    const hy = y - 3 + ((roll + 1) % 4);
    line(29, hy, 57, hy, "#6c9cf0");
    line(30, hy + 1, 36, hy + 1, "#c4dcff");
    line(29, y + 3, 57, y + 3, "#142a58", 2);
    line(42, y - 3, 55, y - 3, "#ffdc60", 2);
    oval(55, y - 3, 1, 1, "#fff4b0");
    if (t >= 10 && t < 22) {
      const r = t < 12 || t > 19 ? 2 : t < 14 || t > 17 ? 3 : 5;
      spark(13, y - 1, r, "#ffe060", "#ffffff");
    }
    if (t >= 24) spark(53, 23, t < 26 || t > 29 ? 1 : 2, "#ffe060", "#ffffff");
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
return wooden_pen_tray_16bit;
},
function(){
const floor_cushion_pouf_16bit = (() => {
// Pixel Grove s1 6201-6225　#6223 ニット編みの丸プフ　12fps
const N = 68;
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

const paint = (() => {
  const Y = ["#fffaec", "#f6e8c8", "#e2cc9c", "#bc9e6c", "#8c7048"];
  return f => {
    const t = f % 32;
    const s = [0, 0, 0, 0, 0, .1, .35, .65, .9, 1, 1, 1, 1, .95, .6, .15, -.25, -.35, -.2, 0, .14, .16, .05, -.07, -.06, 0, .03, 0, 0, 0, 0, 0][t];
    const rx = Math.round(23 + s * 3), ry = Math.round(18 - s * 6), cx = 34, cy = 57 - ry;
    part("#4a3420", () => {
      oval(cx, cy, rx, ry, ball(cx, cy - 2, rx * 1.3, ry * 1.4, [Y[3], Y[2], Y[1], Y[0]]));
    });
    const within = c => (x, y) => ((x - cx) / (rx - 0.5)) ** 2 + ((y - cy) / (ry - 0.5)) ** 2 < 1 ? c : null;
    for (let m = -2; m <= 2; m++) {
      for (let k = 0; k <= 7; k++) {
        const ph = -1.3 + k * 0.38;
        const x = Math.round(cx + Math.sin(m * 0.56) * rx * Math.cos(ph)), y = Math.round(cy + Math.sin(ph) * (ry - 1));
        const w = Math.max(2, Math.round((4 - Math.abs(m) * 0.7) * (0.5 + 0.5 * Math.cos(ph))));
        line(x - w, y - 2, x, y + 1, within(m < 1 ? Y[0] : Y[1]), 3);
        line(x + w, y - 2, x, y + 1, within(m < 0 ? Y[1] : Y[2]), 2);
        line(x - w - 1, y, x, y + 3, within(Y[3]));
        line(x, y + 3, x + w + 1, y, within(Y[3]));
      }
    }
    for (const m of [-0.84, -0.28, 0.28, 0.84]) {
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const ph = -1.45 + k * 0.29;
        pts.push([cx + Math.sin(m) * rx * Math.cos(ph), cy + Math.sin(ph) * ry]);
      }
      trail(pts, within(Y[4]));
    }
    part("#4a3420", () => oval(cx, cy - ry + 4 + s, 7, 3, Y[1]));
    oval(cx, cy - ry + 4 + s, 3, 1, Y[3]);
    px(cx - 1, cy - ry + 3 + s, Y[0]);
    arc(cx, cy, rx - 2, ry - 2, Math.PI * 1.08, Math.PI * 1.4, "#ffffff");
    arc(cx, cy, rx - 1, ry - 1, 0.25, Math.PI - 0.25, Y[4], 2);
    if (t >= 4 && t < 13) {
      const d = Math.min(5, t - 4);
      for (const x of [22, 34, 46]) {
        const y = cy - ry - 8 + d;
        line(x, y - 6, x, y, "#7a9cd8", 2);
        line(x - 2, y - 2, x, y + 1, "#7a9cd8");
        line(x + 3, y - 2, x + 1, y + 1, "#7a9cd8");
      }
    }
    if (t >= 9 && t < 16) {
      const d = t - 9;
      for (const side of [-1, 1]) {
        oval(34 + side * (26 + d * 0.3), 55 - d * 0.7, d < 3 ? 2 : 1, d < 3 ? 2 : 1, "#d8c8a8");
        px(34 + side * (24 + d * 0.5), 58, "#bc9e6c");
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
return floor_cushion_pouf_16bit;
},
function(){
const thermal_bimetallic_16bit = (() => {
// Pixel Grove s1 6201-6225　#6224 バイメタルの熱曲がり　12fps
const N = 68;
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

const paint = (() => {
  return f => {
    const t = f % 48;
    const raw = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 30 ? 1 : t < 44 ? 1 - (t - 30) / 14 : 0;
    const bend = raw * raw * (3 - 2 * raw);
    const heat = t < 26 ? 1 : t < 31 ? 0.5 : t < 43 ? 0 : 0.5;
    part(K, () => {
      rect(8, 30, 6, 30, "#5a5878");
      rect(5, 57, 17, 5, "#484664");
    });
    line(9, 31, 9, 56, "#8c8ab0");
    line(6, 58, 20, 58, "#8c8ab0");
    const Y = u => 33 - bend * 21 * u * u;
    part(K, () => {
      for (let x = 13; x <= 60; x++) {
        const u = (x - 13) / 47, y = Math.round(Y(u));
        rect(x, y, 1, 3, "#dce4f4");
        rect(x, y + 3, 1, 4, "#d8783c");
        px(x, y, "#ffffff");
        px(x, y + 2, "#a8b4d0");
        px(x, y + 3, "#ffb070");
        px(x, y + 6, "#8c3c1c");
        if (heat === 1 && u > 0.45 && u < 0.78) { px(x, y + 5, "#ff6428"); px(x, y + 6, bay(x, y) < 0.5 ? "#ffb040" : "#e83c18"); }
      }
    });
    part(K, () => {
      rect(8, 27, 11, 5, "#8c8ab0");
      rect(8, 40, 11, 5, "#706e94");
      rect(8, 31, 6, 10, "#5a5878");
    });
    rect(9, 28, 9, 1, "#d8d6f0");
    rect(12, 25, 4, 2, "#c8c4e4");
    px(13, 42, "#d8d6f0");
    part(K, () => {
      oval(42, 57, 10, 5, "#b8e4f4");
      rect(39, 49, 7, 4, "#c8c4dc");
    });
    oval(42, 58, 8, 3, "#8c58d8");
    oval(40, 57, 4, 1, "#c8a0ff");
    line(34, 56, 36, 54, "#ffffff");
    const h = heat === 1 ? 9 + [0, 1, 2, 0, 1, -1][t % 6] : heat > 0 ? 5 + t % 2 : 0;
    if (h) {
      const sw = [0, 1, 0, -1][(t >> 1) % 4];
      part("#c8321a", () => {
        poly([[38, 47], [39, 44], [42 + sw, 49 - h], [45, 44], [46, 47], [44, 49], [40, 49]], "#ff8a1c");
      });
      poly([[40, 47], [42 + sw, 50 - h * 0.65], [44, 47], [42, 49]], "#ffdc40");
      oval(42, 47, 1, 1, "#ffffff");
    } else rect(42, 48, 1, 2, "#3a2a20");
    if (bend > 0.5) {
      for (let k = 0; k < 3; k++) {
        const p = ((t + k * 4) % 12) / 12;
        const x = 26 + k * 9, y = Y((x - 13) / 47) - 5 - p * 7;
        if (y > 6) trail([[x, y + 4], [x + 2, y + 2], [x, y], [x + 2, y - 2]], "#ff8c48");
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
return thermal_bimetallic_16bit;
},
function(){
const rfid_reader_pad_16bit = (() => {
// Pixel Grove s1 6201-6225　#6225 非接触カード読取台　12fps
const N = 68;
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  return f => {
    const t = f % 32;
    const k = t < 9 ? t / 9 : t < 21 ? 1 : t < 29 ? 1 - (t - 21) / 8 : 0;
    const e = k * k * (3 - 2 * k);
    const on = t >= 8 && t < 24;
    part(K, () => {
      poly([[14, 52], [50, 52], [56, 59], [8, 59]], "#a8b0cc");
      rect(8, 59, 49, 3, "#6c749c");
    });
    part(K, () => {
      poly([[13, 27], [49, 27], [57, 52], [5, 52]], grad(20, 27, 40, 52, ["#ffffff", "#f2f4fc", "#d8ddf0"]));
      poly([[5, 52], [57, 52], [57, 56], [5, 56]], "#aab2d0");
      poly([[49, 27], [53, 29], [61, 53], [57, 56], [57, 52]], "#8c94b8");
    });
    line(14, 28, 48, 28, "#ffffff");
    part("#2c3450", () => rect(16, 29, 31, 3, on ? "#38e870" : "#56607c"));
    line(17, 29, 45, 29, on ? "#d0ffd8" : "#8c96b0");
    if (on) rect(14, 33, 35, 3, (x, y) => bay(x, y) < (y === 33 ? 0.6 : 0.3) ? "#74f4a0" : null);
    for (const [r, c] of [[4, "#8c96bc"], [7, "#a4acd0"], [10, "#bcc4e0"]]) arc(25, 44, r, r, -0.7, 0.7, on ? "#38b868" : c);
    rect(24, 43, 2, 2, "#8c96bc");
    const cx = Math.round(48 - 11 * e), cy = Math.round(14 + 27 * e);
    if (e > 0.6) poly([[cx - 11, cy + 8], [cx + 14, cy + 6], [cx + 12, cy + 12], [cx - 9, cy + 12]], (x, y) => bay(x, y) < 0.4 ? "#8890b4" : null);
    part("#0c2050", () => {
      poly([[cx - 14, cy - 4], [cx + 8, cy - 10], [cx + 14, cy + 4], [cx - 8, cy + 10]], grad(cx - 12, cy - 8, cx + 12, cy + 10, ["#7cc8ff", "#3c8cf0", "#2462cc", "#1c48a0"]));
    });
    line(cx - 12, cy - 4, cx + 7, cy - 9, "#c4ecff");
    part("#7a5010", () => poly([[cx - 8, cy - 1], [cx - 2, cy - 3], [cx, cy + 2], [cx - 6, cy + 4]], "#ffd048"));
    line(cx - 7, cy + 1, cx - 2, cy - 1, "#b8801c");
    for (const r of [3, 6]) arc(cx + 3, cy, r, r, -0.9, 0.5, "#ffffff");
    if (on) {
      for (let k2 = 0; k2 < 3; k2++) {
        const p = ((t - 8 + k2 * 4) % 12) / 12;
        const r = 6 + p * 15;
        arc(27, 27, r, r * 0.8, Math.PI * 1.18, Math.PI * 1.72, p < 0.45 ? "#1cc860" : "#7ce8a4", p < 0.6 ? 2 : 1);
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
return rfid_reader_pad_16bit;
},
function(){
const smart_trash_compactor_16bit = (() => {
// Pixel Grove #6226 太陽光圧縮ごみ箱　12fps・48コマ
const N = 68;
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
const scene = (t) => {
  const open = seg(t, 8, 16) - seg(t, 32, 40);
  const metal = ["#4b566b", "#6d7a90", "#97a4b8", "#c3cedc", "#e8eef5"];
  part(() => { tube(19, 55, 7, 5, ["#2b3040", "#454d60", "#636d82"]); tube(43, 55, 7, 5, ["#2b3040", "#454d60", "#636d82"]); }, K);
  part(() => {
    tube(17, 23, 35, 32, metal);
    oval(34, 54, 17, 2, sh(metal, lc(17, 35)));
    rect(17, 49, 35, 2, "#4b566b");
  }, K);
  // 投入口とすべる扉
  part(() => {
    rect(22, 27, 25, 10, "#1d2233");
    const h = Math.round(10 * (1 - open));
    if (h > 0) { rect(22, 27, 25, h, sh(metal, lv(14, 30))); rect(29, 27 + h - 3, 11, 2, "#4b566b"); }
    if (open > 0.6) { rect(27, 34, 5, 3, "#d8b46a"); rect(33, 35, 6, 2, "#e9e4d4"); rect(40, 33, 3, 4, "#7fb2d8"); }
  }, K);
  part(() => { rect(15, 21, 39, 4, sh(metal, lc(15, 39))); }, K);
  part(() => {
    const roof = [[16, 20], [23, 9], [46, 9], [53, 20]];
    poly(roof, sh(["#123a86", "#1c57bd", "#2f7fe0", "#69b0f5"], ld(20, 8, 52, 24)));
    for (const x of [-9, 0, 9]) line(34 + x * 0.75, 10, 34 + x * 1.2, 19, "#9fd0ff");
    line(20, 14, 49, 14, "#9fd0ff");
  }, K);
  const gl = (t % 24) * 2;
  if (gl < 22) line(22 + gl, 18, 27 + gl, 11, "#e6f6ff");
  part(() => { rect(23, 40, 14, 7, "#3c4558"); rect(25, 42, 10, 1, "#c3cedc"); rect(25, 44, 7, 1, "#c3cedc"); }, K);
  const on = Math.floor(t / 4) % 2 === 0 || open > 0.5;
  part(() => { oval(44, 43, 3, 3, on ? "#45e070" : "#1f6a44"); px(43, 42, on ? "#e2ffe8" : "#3c9a66"); }, K);
  if (on) { px(49, 43, "#45e070"); px(44, 38, "#45e070"); px(48, 39, "#45e070"); }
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
return smart_trash_compactor_16bit;
},
function(){
const neon_rain_alley_16bit = (() => {
// Pixel Grove #6227 ネオン雨のサイバー横丁　12fps・24コマ
const N = 68;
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
const scene = (t) => {
  const flick = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1][Math.floor(t / 2) % 12];
  const flick2 = Math.floor(t / 6) % 2;
  part(() => {
    rect(11, 8, 46, 52, sh(["#171334", "#221b4a", "#322662"], lv(8, 80)));
    rect(29, 16, 4, 27, "#1b1640"); rect(34, 22, 6, 21, "#2b2255");
    for (let y = 24; y < 40; y += 5) { rect(30, y, 1, 2, "#ffd27a"); rect(36, y + 2, 2, 1, "#6fe3ff"); }
    poly([[8, 7], [24, 17], [24, 43], [8, 58]], sh(["#1a1530", "#2a2247", "#3a305e"], ld(8, 58, 24, 17)));
    poly([[60, 7], [44, 17], [44, 43], [60, 58]], sh(["#141028", "#231c40", "#342a55"], ld(60, 58, 44, 17)));
    poly([[24, 43], [44, 43], [60, 58], [8, 58]], sh(["#1d2440", "#2c3858", "#425277"], lv(43, 30)));
    for (let y = 46; y < 58; y += 4) line(24 - (y - 43), y, 44 + (y - 43), y, "#19203a");
    for (const x of [-9, -3, 3, 9]) line(34 + x, 44, 34 + x * 2.6, 57, "#19203a");
  }, K);
  const cy = flick ? "#57f0ff" : "#1f7d9b", pu = flick2 ? "#e56bff" : "#a843d8";
  part(() => { rect(13, 17, 8, 19, "#2b1c4c"); rect(14, 18, 6, 17, cy); for (let y = 20; y < 33; y += 5) { rect(15, y, 4, 3, "#12314a"); px(16, y + 1, "#eaffff"); } }, K);
  part(() => { rect(47, 13, 9, 10, "#2b1c4c"); rect(48, 14, 7, 8, pu); oval(51, 18, 2, 2, "#ffe3ff"); px(51, 18, "#8b2fb0"); }, K);
  part(() => { rect(45, 27, 7, 8, pu); rect(46, 29, 5, 1, "#ffe3ff"); rect(46, 32, 4, 1, "#ffe3ff"); }, K);
  part(() => { rect(25, 25, 4, 9, pu); rect(26, 27, 2, 5, "#ffe3ff"); }, K);
  for (let y = 44; y < 57; y++) {
    const w = Math.round(wave(t + y * 3, 12) * 1.4);
    if (y % 2 === 0) { rect(14 + w + (y - 44) / 3, y, 6, 1, flick ? "#3fc6e8" : "#1f7d9b"); rect(45 - w, y, 7, 1, pu); }
    else rect(29 + w, y, 3, 1, "#8a5ec4");
  }
  for (let i = 0; i < 26; i++) {
    const x = 12 + Math.floor(hash(i, 3) * 46);
    const y = 8 + (Math.floor(hash(i, 7) * 48) + t * 2) % 48;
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
return neon_rain_alley_16bit;
},
function(){
const conveyor_lava_grate_16bit = (() => {
// Pixel Grove #6228 溶岩上の金網足場　12fps・24コマ
const N = 68;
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
const scene = (t) => {
  const pool = ["#8e1c12", "#c92f12", "#f2601a", "#ff9a24", "#ffd34a"];
  part(() => {
    oval(34, 49, 27, 9, sh(pool, (x, y) => 0.45 + 0.28 * Math.sin(x * 0.32 + t / 24 * TAU) * Math.cos(y * 0.55 - t / 24 * TAU) + (y < 49 ? 0.12 : -0.1)));
  }, K);
  for (let i = 0; i < 4; i++) {
    const p = ((t + i * 6) % 24) / 24, x = 14 + i * 13;
    oval(x, 52 + (i % 2) * 2, 1 + Math.floor(p * 2.4), 1 + Math.floor(p * 1.6), p > 0.75 ? "#ffd34a" : "#ff9a24");
  }
  const iron = ["#17121c", "#2a2430", "#453e4e", "#6b6274"];
  part(() => { for (const x of [9, 54]) { tube(x, 36, 6, 14, iron); } }, K);
  part(() => {
    poly([[8, 33], [19, 23], [58, 23], [49, 33]], "#2a2430");
    for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
      const y = 25 + r * 4, x = 17 + c * 6 - r * 4;
      poly([[x + 2, y], [x + 6, y], [x + 4, y + 2], [x, y + 2]], (c + r + Math.floor(t / 6)) % 3 ? "#f2601a" : "#ffb52e");
    }
    line(19, 23, 58, 23, "#8d8398");
    rect(8, 34, 42, 4, sh(iron, lv(33, 7)));
    poly([[50, 33], [58, 24], [58, 28], [50, 37]], "#17121c");
    for (let x = 11; x < 49; x += 8) { px(x, 35, "#a79cb2"); px(x + 4, 36, "#f2601a"); }
  }, K);
  for (let i = 0; i < 11; i++) {
    const p = ((t + Math.floor(hash(i, 1) * 24)) % 24) / 24;
    const x = 13 + i * 4 + Math.round(wave(p, 1, i) * 2), y = 30 - p * 21;
    rect(x, Math.round(y), p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, p < 0.35 ? "#ffd34a" : p < 0.7 ? "#ff8a1f" : "#d7431c");
  }
  for (const x0 of [20, 36, 50]) for (let y = 9; y < 21; y += 1) if ((y + t) % 4 < 2) px(x0 + Math.round(Math.sin((y + t) * TAU / 8) * 1.5), y, "#f0a070");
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
return conveyor_lava_grate_16bit;
},
function(){
const fur_earflap_hat_16bit = (() => {
// Pixel Grove #6229 耳当て付き防寒帽　12fps・36コマ
const N = 68;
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
const scene = (t) => {
  const s = wave(t, 36);
  const red = (x, y) => {
    const a = Math.floor((x + 1) / 5) % 2, b = Math.floor((y + 2) / 5) % 2;
    const lit = x < 31;
    if (a && b) return "#231822";
    if (a || b) return lit ? "#8e2430" : "#6e1a28";
    return lit ? "#e0424a" : "#b92c3a";
  };
  const fur = ["#a99fb4", "#d6cfd8", "#f2ecea", "#fffdf6"];
  for (const side of [-1, 1]) {
    const dx = Math.round(s * 1.6), lift = Math.round(Math.abs(s) * (s * side > 0 ? 2 : 0));
    part(() => {
      const x = 34 + side * 19;
      poly([[x - 7, 31], [x + 7, 31], [x + 6 + dx, 45 - lift], [x + dx, 50 - lift], [x - 6 + dx, 45 - lift]], red);
    }, K);
    part(() => { const x = 34 + side * 19; oval(x + dx, 42 - lift, 4, 6, sh(fur, lb(x + dx, 42 - lift, 5, 7))); }, K);
    const bx = 34 + side * 19 + Math.round(s * 4), by = 57 - lift;
    line(34 + side * 19 + dx, 49 - lift, bx, by - 2, "#4a2430", 2);
    part(() => { ball(bx, by, 3.4, 3.4, fur); }, K);
  }
  part(() => {
    oval(34, 30, 20, 19, red);
    rect(14, 31, 41, 1, null);
  }, K);
  part(() => { ball(34, 10, 4, 3, fur); }, K);
  part(() => {
    for (let i = 0; i < 9; i++) oval(16 + i * 4.5, 32 + (i % 2), 4, 5, sh(fur, lb(34, 32, 24, 8)));
  }, K);
  for (let i = 0; i < 14; i++) { const x = 17 + i * 2.6, y = 30 + (i * 5) % 6; px(x, y, "#c9bfcd"); px(x + 1, y - 1, "#c9bfcd"); }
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
return fur_earflap_hat_16bit;
},
function(){
const blue_hawaii_soda_16bit = (() => {
// Pixel Grove #6230 南国ブルーソーダ　12fps・36コマ
const N = 68;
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
const scene = (t) => {
  const s = wave(t, 36);
  const soda = ["#0b5fb8", "#0e86d8", "#19b2ee", "#56d6fa", "#a8f0ff"];
  part(() => {
    poly([[19, 23], [49, 23], [43, 56], [25, 56]], sh(soda, (x, y) => 0.25 + 0.6 * (1 - (y - 23) / 33) - (x - 34) / 70));
    rect(19, 21, 31, 2, "#dff8ff");
    rect(19, 23, 31, 2, "#a8f0ff");
  }, K);
  part(() => {
    rect(31, 57, 7, 3, "#bfe0f2"); rect(24, 60, 21, 3, "#dff3ff");
  }, K);
  for (const [x, y, a] of [[25, 28, 0.2], [36, 31, -0.3]]) {
    const yy = y + Math.round(wave(t, 36, x) * 1);
    const pts = [[x, yy], [x + 8, yy + 1], [x + 7, yy + 8], [x - 1, yy + 7]].map(p => rot(p[0], p[1], x + 4, yy + 4, a));
    poly(pts, "#8fe4fb");
    for (let i = 0; i < 4; i++) line(pts[i][0], pts[i][1], pts[(i + 1) % 4][0], pts[(i + 1) % 4][1], "#e6fcff");
  }
  for (let i = 0; i < 10; i++) {
    const p = ((t + i * 11) % 36) / 36;
    const x = 25 + (i * 7) % 19 + Math.round(wave(p, 0.5, i)), y = 53 - p * 27;
    if (i % 3 === 0) { rect(x, Math.round(y), 2, 2, "#e8fdff"); } else px(x, y, "#e8fdff");
  }
  line(23, 27, 27, 52, "#d5f8ff", 2);
  part(() => {
    oval(19, 21, 9, 9, "#ffd92e");
    oval(19, 21, 7, 7, "#fff3a6");
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; line(19, 21, 19 + Math.cos(a) * 7, 21 + Math.sin(a) * 7, "#ffffe4"); }
    oval(19, 21, 1, 1, "#ffffff");
  }, K);
  part(() => { line(38, 17, 41, 8, "#5a8a2a", 2); ball(37, 18, 4.5, 4.5, ["#8c0f22", "#d11f36", "#f4485a", "#ff9aa0"]); }, K);
  const tx = 52 + Math.round(s * 3);
  line(43, 30, tx, 13, "#caa05a", 2);
  part(() => {
    poly([[tx - 10, 15], [tx - 5, 8], [tx + 1, 6], [tx + 7, 10], [tx + 8, 17]], (x) => Math.floor((x - tx + 20) / 4) % 2 ? "#ff5a8c" : "#ffd23e");
    rect(tx - 1, 4, 3, 2, "#ff5a8c");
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
return blue_hawaii_soda_16bit;
}
]);
