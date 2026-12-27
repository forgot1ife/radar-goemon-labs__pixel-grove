window.pixelBatch("6221-mono",[
function(){
const wooden_labyrinth_mono = (() => {
// Pixel Grove s1 6201-6225　#6221 傾け玉転がし迷路　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function mball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(1, (-0.45 * u - 0.6 * v + 0.65 * z) * 1.2));
    return bay(x, y) < hi - (hi - lo) * l ? BK : WH;
  };
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}

const paint = (() => {
  const path = [[.12, .14], [.48, .13], [.52, .36], [.84, .38], [.86, .82], [.62, .85], [.55, .62], [.30, .60], [.26, .84], [.12, .80], [.13, .46], [.12, .14]];
  const holes = [[.35, .20], [.77, .17], [.80, .67], [.52, .80], [.42, .585]];
  const walls = [[.22, .28, .22, .62], [.22, .28, .40, .28], [.30, .47, .62, .47], [.62, .12, .62, .47], [.62, .28, .80, .28], [.40, .70, .40, .92], [.70, .50, .70, .74], [.70, .50, .90, .50], [.08, .66, .22, .66], [.48, .66, .70, .74]];
  const cache = {};
  return f => {
    const t = f % 48, a = t * TAU / 48, tilt = Math.round(Math.sin(a) * 9);
    const M = (u, v) => [20 + u * 115 + (v - 0.5) * (u - 0.5) * 7, 30 + v * 92 + (0.5 - u) * 2 * tilt];
    stamp(cache[tilt] || (cache[tilt] = bake(() => {
      const a0 = M(0, 1), a1 = M(1, 1);
      ink(() => {
        poly([a0, a1, [a1[0], a1[1] + 15], [a0[0], a0[1] + 15]], (x, y) => (x + y * 2) % 4 === 0 ? WH : BK);
        poly([M(0, 0), M(1, 0), M(1, 1), M(0, 1)], (x, y) => bay(x, y) < 0.45 ? BK : WH);
      }, 3);
      line(a0[0] + 3, a0[1] + 9, a1[0] - 3, a1[1] + 9, WH);
      poly([M(.07, .09), M(.93, .09), M(.93, .91), M(.07, .91)], WH);
      const inner = [M(.07, .09), M(.93, .09), M(.93, .91), M(.07, .91), M(.07, .09)];
      trail(inner, BK, 2);
      for (const [u, v, x1, y1] of [[0, 0, .07, .09], [1, 0, .93, .09], [0, 1, .07, .91], [1, 1, .93, .91]]) line(...M(u, v), ...M(x1, y1), BK);
      for (let k = 0; k < 6; k++) {
        const v = .17 + k * .135;
        for (let s = 0; s < 3; s++) line(...M(.11 + s * .3 + (k % 2) * .05, v), ...M(.21 + s * .3 + (k % 2) * .05, v + .006), BK);
      }
      for (const [u, v] of holes) {
        const [x, y] = M(u, v);
        ink(() => oval(x, y, 7, 6, BK), 1);
        arc(x, y - 1, 5, 4, 0.2, Math.PI - 0.2, WH);
        arc(x, y, 9, 8, Math.PI * 0.1, Math.PI * 0.9, BK);
      }
      for (const [u0, v0, u1, v1] of walls) {
        const [x0, y0] = M(u0, v0), [x1, y1] = M(u1, v1);
        line(x0 + 3, y0 + 4, x1 + 3, y1 + 4, hatch(2, 1, 1), 5);
        line(x0, y0, x1, y1, BK, 6);
        line(x0, y0 - 1, x1, y1 - 1, WH);
      }
    })));
    const seg = (t / 48) * (path.length - 1), i = Math.floor(seg), q = seg - i;
    const u = path[i][0] + (path[i + 1][0] - path[i][0]) * q, v = path[i][1] + (path[i + 1][1] - path[i][1]) * q;
    const [bx, by] = M(u, v);
    oval(bx + 5, by + 4, 8, 7, tone(0.55));
    ink(() => oval(bx, by - 2, 9, 9, mball(bx - 3, by - 5, 12, 12, 0, 1)), 2);
    rect(bx - 5, by - 8, 4, 3, WH);
    arc(bx, by - 2, 6, 6, 0.3, 1.3, WH);
    for (const [u2, v2] of [[.035, .045], [.965, .045], [.035, .955], [.965, .955]]) {
      const [x, y] = M(u2, v2);
      ink(() => oval(x, y, 2, 2, WH), 1);
      px(x, y, BK);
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
return wooden_labyrinth_mono;
},
function(){
const wooden_pen_tray_mono = (() => {
// Pixel Grove s1 6201-6225　#6222 木のペントレー　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  const base = bake(() => {
    ink(() => {
      poly([[25, 48], [131, 48], [144, 110], [141, 126], [130, 133], [25, 133], [14, 126], [11, 110]], (x, y) => (y % 4 === 0 && (x + y) % 17 > 4) ? WH : BK);
    }, 3);
    ink(() => poly([[27, 46], [129, 46], [144, 112], [130, 119], [25, 119], [11, 112]], (x, y) => {
      const w = y + Math.round(2 * Math.sin(x * 0.09));
      return w % 6 === 0 && (x * 7 + w) % 41 > 9 ? BK : WH;
    }), 2);
    line(12, 112, 25, 118, BK, 2);
    line(25, 118, 130, 118, BK, 2);
    line(130, 118, 143, 112, BK, 2);
    ink(() => poly([[34, 56], [122, 56], [133, 105], [23, 105]], (x, y) => {
      if (y < 61) return BK;
      const w = y + Math.round(3 * Math.sin(x * 0.07 + 2));
      return w % 5 === 0 || bay(x, y) < 0.22 ? BK : WH;
    }), 2);
    ink(() => poly([[37, 62], [126, 62], [128, 77], [35, 77]], WH), 3);
    line(39, 74, 125, 74, BK);
    for (let k = 0; k < 29; k++) rect(41 + k * 3, 63, 1, k % 4 ? 4 : 7, BK);
    for (const x of [46, 72, 98]) { ink(() => oval(x + 8, 74, 1, 1, WH), 1); }
    for (let k = 0; k < 5; k++) line(30 + k * 22, 126 + (k % 2) * 3, 44 + k * 22, 126 + (k % 2) * 3, WH);
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const roll = Math.round(4 - 4 * Math.cos(a)), y = 89 + roll;
    line(48, y + 10, 128, y + 10, hatch(2, 1, 1), 4);
    ink(() => {
      poly([[22, y], [43, y - 7], [43, y + 7]], WH);
      rect(44, y - 7, 18, 15, hatch(3, 0, 1));
      rect(62, y - 9, 70, 19, BK);
      oval(131, y, 6, 9, BK);
    }, 3);
    line(27, y, 37, y, BK);
    ink(() => oval(37, y, 1, 1, BK), 1);
    line(30, y - 2, 42, y - 6, BK);
    line(31, y + 3, 42, y + 6, BK);
    for (const x of [61, 86, 91]) { rect(x, y - 9, 4, 19, WH); rect(x + 3, y - 9, 1, 19, BK); px(x + 1, y + 7, BK); }
    const hy = y - 6 + (roll % 4);
    line(66, hy, 129, hy, WH, 2);
    line(68, hy + 3, 82, hy + 3, tone(0.4));
    line(66, y + 6, 129, y + 6, (x, yy) => x % 3 === 0 ? WH : BK);
    ink(() => line(95, y - 7, 124, y - 7, WH, 4), 1);
    ink(() => oval(125, y - 7, 2, 2, WH), 1);
    if (t >= 10 && t < 22) star(28, y - 2, t < 12 || t > 19 ? 5 : t < 14 || t > 17 ? 7 : 11);
    if (t >= 24) star(121, 52, t < 26 || t > 29 ? 4 : 7);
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
return wooden_pen_tray_mono;
},
function(){
const floor_cushion_pouf_mono = (() => {
// Pixel Grove s1 6201-6225　#6223 ニット編みの丸プフ　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function mball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(1, (-0.45 * u - 0.6 * v + 0.65 * z) * 1.2));
    return bay(x, y) < hi - (hi - lo) * l ? BK : WH;
  };
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}

const paint = (() => {
  const cache = {};
  return f => {
    const t = f % 32;
    const s = [0, 0, 0, 0, 0, .1, .35, .65, .9, 1, 1, 1, 1, .95, .6, .15, -.25, -.35, -.2, 0, .14, .16, .05, -.07, -.06, 0, .03, 0, 0, 0, 0, 0][t];
    const rx = Math.round(54 + s * 7), ry = Math.round(42 - s * 13), cx = 78, cy = 132 - ry;
    const key = rx + "," + ry;
    stamp(cache[key] || (cache[key] = bake(() => {
      ink(() => {
        oval(cx, cy, rx, ry, mball(cx - 8, cy - 8, rx * 1.3, ry * 1.4, 0, 0.6));
      }, 3);
      const within = c => (x, y) => ((x - cx) / (rx - 1)) ** 2 + ((y - cy) / (ry - 1)) ** 2 < 1 ? (typeof c === "function" ? c(x, y) : c) : null;
      for (let m = -2; m <= 2; m++) {
        for (let k = 0; k <= 8; k++) {
          const ph = -1.35 + k * 0.34;
          const x = Math.round(cx + Math.sin(m * 0.56) * rx * Math.cos(ph)), y = Math.round(cy + Math.sin(ph) * (ry - 2));
          const w = Math.max(4, Math.round((10 - Math.abs(m) * 2) * (0.5 + 0.5 * Math.cos(ph))));
          for (const side of [-1, 1]) {
            line(x + side * w, y - 5, x, y + 2, within(BK), 7);
            line(x + side * w, y - 5, x, y + 2, within(side < 0 && m < 2 ? WH : hatch(4, 1, 1)), 4);
          }
          line(x, y + 2, x, y + 6, within(BK), 2);
        }
      }
      for (const m of [-0.84, -0.28, 0.28, 0.84]) {
        const pts = [];
        for (let k = 0; k <= 12; k++) {
          const ph = -1.45 + k * 0.242;
          pts.push([cx + Math.sin(m) * rx * Math.cos(ph), cy + Math.sin(ph) * ry]);
        }
        trail(pts, within(BK), 3);
      }
    })));
    ink(() => oval(cx, cy - ry + 9 + s * 2, 17, 7, WH), 3);
    for (let k = 0; k < 8; k++) line(cx, cy - ry + 9 + s * 2, cx + Math.cos(k * TAU / 8) * 14, cy - ry + 9 + s * 2 + Math.sin(k * TAU / 8) * 5, BK);
    ink(() => oval(cx, cy - ry + 9 + s * 2, 5, 2.5, WH), 2);
    arc(cx, cy, rx - 3, ry - 3, 0.3, Math.PI - 0.3, hatch(3, 1, 2), 4);
    if (t >= 4 && t < 13) {
      const d = Math.min(5, t - 4) * 2;
      for (const x of [50, 78, 106]) {
        const y = cy - ry - 19 + d;
        ink(() => {
          rect(x - 2, y - 13, 5, 10, BK);
          poly([[x - 7, y - 4], [x + 7, y - 4], [x, y + 4]], BK);
        }, 1);
        line(x, y - 11, x, y - 4, WH);
      }
    }
    if (t >= 9 && t < 16) {
      const d = t - 9;
      for (const side of [-1, 1]) {
        ink(() => oval(78 + side * (59 + d * 0.7), 128 - d * 1.6, d < 3 ? 5 : 3, d < 3 ? 5 : 3, WH), 2);
        line(78 + side * (55 + d), 134, 78 + side * (60 + d), 134, BK, 2);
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
return floor_cushion_pouf_mono;
},
function(){
const thermal_bimetallic_mono = (() => {
// Pixel Grove s1 6201-6225　#6224 バイメタルの熱曲がり　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function mbands(cx, rx, lo = 0) {
  return (x, y) => {
    const u = (x - cx) / rx;
    const d = u < -0.75 ? lo + 0.3 : u < -0.45 ? 0 : u < 0.25 ? lo + 0.12 : u < 0.65 ? 0.45 : 0.75;
    return bay(x, y) < d ? BK : WH;
  };
}

const paint = (() => {
  return f => {
    const t = f % 48;
    const raw = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 30 ? 1 : t < 44 ? 1 - (t - 30) / 14 : 0;
    const bend = raw * raw * (3 - 2 * raw);
    const heat = t < 26 ? 1 : t < 31 ? 0.5 : t < 43 ? 0 : 0.5;
    ink(() => {
      rect(19, 68, 13, 70, mbands(25, 7, 0.4));
      rect(12, 131, 38, 11, (x, y) => y < 134 ? WH : BK);
    }, 3);
    const Y = u => 75 - bend * 48 * u * u;
    ink(() => {
      for (let x = 30; x <= 137; x++) {
        const u = (x - 30) / 107, y = Math.round(Y(u));
        rect(x, y, 1, 7, WH);
        rect(x, y + 7, 1, 9, hatch(3, 1, 2)(x, y + 8) === BK ? BK : WH);
        for (let k = 8; k < 16; k++) px(x, y + k, (x + y + k) % 3 === 0 ? WH : BK);
        px(x, y + 7, BK);
        if (x % 7 < 3) px(x, y + 4, BK);
        if (heat === 1 && u > 0.45 && u < 0.78) for (let k = 11; k < 16; k++) px(x, y + k, bay(x, y + k) < (k - 10) / 6 ? WH : BK);
      }
    }, 3);
    ink(() => {
      rect(18, 61, 25, 12, (x, y) => y < 64 ? WH : hatch(3, 1, 1)(x, y));
      rect(18, 91, 25, 12, hatch(3, -1, 2));
      rect(18, 72, 13, 20, BK);
    }, 3);
    ink(() => { rect(27, 54, 9, 6, WH); rect(23, 50, 17, 5, BK); }, 2);
    ink(() => oval(30, 97, 3, 3, WH), 1);
    ink(() => {
      oval(96, 129, 23, 12, WH);
      rect(89, 111, 17, 9, (x) => x % 4 === 0 ? BK : WH);
    }, 3);
    oval(96, 132, 19, 7, (x, y) => y < 128 ? null : bay(x, y) < 0.6 ? BK : WH);
    line(78, 128, 114, 128, BK, 2);
    line(78, 127, 82, 122, BK);
    rect(94, 118, 4, 11, BK);
    const h = heat === 1 ? 22 + [0, 3, 5, 0, 3, -2][t % 6] : heat > 0 ? 11 + t % 2 * 3 : 0;
    if (h) {
      const sw = [0, 3, 0, -3][(t >> 1) % 4];
      ink(() => poly([[87, 106], [89, 99], [96 + sw, 111 - h], [103, 99], [105, 106], [100, 111], [92, 111]], WH), 3);
      poly([[91, 106], [96 + sw, 113 - h * 0.65], [101, 106], [96, 110]], tone(0.45));
      oval(96, 106, 3, 3, WH);
    } else { rect(95, 107, 3, 5, BK); px(96, 103, BK); px(97, 100, BK); }
    if (bend > 0.5) {
      for (let k = 0; k < 3; k++) {
        const p = ((t + k * 4) % 12) / 12;
        const x = 60 + k * 21, y = Y((x - 30) / 107) - 11 - p * 15;
        if (y > 14) trail([[x, y + 9], [x + 5, y + 5], [x, y], [x + 5, y - 5]], BK, 3);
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
return thermal_bimetallic_mono;
},
function(){
const rfid_reader_pad_mono = (() => {
// Pixel Grove s1 6201-6225　#6225 非接触カード読取台　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}

const paint = (() => {
  return f => {
    const t = f % 32;
    const k = t < 9 ? t / 9 : t < 21 ? 1 : t < 29 ? 1 - (t - 21) / 8 : 0;
    const e = k * k * (3 - 2 * k);
    const on = t >= 8 && t < 24;
    ink(() => {
      poly([[32, 118], [114, 118], [128, 134], [18, 134]], hatch(4, 1, 1));
      rect(18, 135, 111, 7, BK);
    }, 3);
    ink(() => {
      poly([[30, 62], [112, 62], [130, 118], [12, 118]], (x, y) => (x + y) > 200 && (x - y) % 5 === 0 ? BK : WH);
      poly([[12, 119], [130, 119], [130, 128], [12, 128]], hatch(3, 1, 1));
      poly([[113, 62], [122, 67], [140, 121], [131, 128], [130, 118]], (x, y) => bay(x, y) < 0.65 ? BK : WH);
    }, 3);
    line(12, 119, 130, 119, BK, 2);
    line(112, 62, 130, 118, BK, 2);
    ink(() => rect(37, 67, 68, 8, on ? WH : BK), 3);
    if (on) { for (let x = 41; x < 102; x += 8) rect(x, 69, 4, 4, hatch(2, 1, 1)); rect(37, 79, 68, 6, (x, y) => (x % 4 === 0 && y % 2 === 0) ? BK : null); }
    else { line(41, 69, 101, 69, WH); }
    for (const r of [9, 16, 23]) arc(56, 100, r, r, -0.7, 0.7, BK, on ? 4 : 2);
    ink(() => oval(56, 100, 3, 3, BK), 1);
    const cx = Math.round(110 - 25 * e), cy = Math.round(32 + 62 * e);
    if (e > 0.6) poly([[cx - 26, cy + 18], [cx + 31, cy + 14], [cx + 27, cy + 27], [cx - 21, cy + 27]], (x, y) => bay(x, y) < 0.4 ? BK : null);
    ink(() => {
      poly([[cx - 31, cy - 9], [cx + 18, cy - 23], [cx + 31, cy + 9], [cx - 18, cy + 22]], (x, y) => ((x - cx) + (y - cy) * 2 > 8 && (x + y) % 2 === 0) || bay(x, y) < 0.55 ? BK : WH);
    }, 3);
    line(cx - 27, cy - 8, cx + 16, cy - 20, WH, 2);
    ink(() => poly([[cx - 19, cy - 2], [cx - 5, cy - 6], [cx - 1, cy + 5], [cx - 15, cy + 9]], WH), 2);
    line(cx - 17, cy + 2, cx - 3, cy - 2, BK);
    line(cx - 16, cy + 5, cx - 2, cy + 1, BK);
    line(cx - 12, cy - 4, cx - 8, cy + 7, BK);
    for (const r of [7, 13]) { arc(cx + 7, cy, r, r, -0.9, 0.5, BK, 4); arc(cx + 7, cy, r, r, -0.9, 0.5, WH, 2); }
    if (on) {
      for (let k2 = 0; k2 < 3; k2++) {
        const p = ((t - 8 + k2 * 4) % 12) / 12;
        const r = 14 + p * 33;
        arc(61, 62, r, r * 0.8, Math.PI * 1.18, Math.PI * 1.72, p < 0.6 ? BK : (x, y) => (x + y) % 4 < 2 ? BK : null, p < 0.45 ? 4 : 2);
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
return rfid_reader_pad_mono;
},
function(){
const smart_trash_compactor_mono = (() => {
// Pixel Grove #6226 太陽光圧縮ごみ箱　12fps・48コマ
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
  const open = seg(t, 8, 16) - seg(t, 32, 40);
  stamp(keep("base", () => {
    part(() => { rect(48, 127, 16, 11, K); rect(92, 127, 16, 11, K); rect(51, 129, 3, 7, W); rect(95, 129, 3, 7, W); }, K, 1);
    part(() => {
      const f = shade(lc(38, 81), 0, 0.82);
      rect(38, 52, 81, 74, f); oval(78, 124, 40, 6, f);
    }, K, 2);
    line(39, 113, 117, 113, K, 2); line(39, 116, 117, 116, W, 2);
    for (const x of [43, 112]) for (const y of [57, 107]) { oval(x, y, 2, 2, K); px(x - 1, y - 1, W); }
    part(() => { rect(33, 45, 91, 10, shade(lc(33, 91), 0, 0.7)); }, K, 2);
  }, null));
  part(() => {
    rect(50, 60, 57, 24, K);
    if (open > 0.5) { poly([[58, 82], [64, 73], [72, 82]], W); rect(76, 74, 13, 8, tone(0.25)); rect(93, 69, 8, 13, W); line(95, 72, 99, 72, K); }
    const h = Math.round(24 * (1 - open));
    if (h > 0) {
      rect(50, 60, 57, h, shade(lv(40, 70), 0.05, 0.5));
      const y = 60 + h - 8;
      if (y > 60) { rect(66, y, 25, 5, K); rect(68, y + 1, 21, 1, W); }
      for (let x = 54; x < 104; x += 5) if (h > 12) line(x, 62, x + 6, 62 + Math.min(8, h - 12), W);
    }
  }, K, 2);
  part(() => {
    const roof = [[36, 44], [52, 18], [104, 18], [120, 44]];
    poly(roof, tone(0.82));
    for (let i = 0; i <= 4; i++) line(52 + i * 13, 19, 36 + i * 21, 43, W, 2);
    line(46, 28, 110, 28, W, 2); line(41, 36, 115, 36, W, 2);
    line(52, 19, 103, 19, W);
  }, K, 2);
  const gl = (t % 24) * 5;
  if (gl < 60) { line(46 + gl, 42, 60 + gl, 21, W, 3); line(53 + gl, 42, 67 + gl, 21, W); }
  part(() => {
    rect(50, 91, 32, 17, W); rect(54, 95, 24, 2, K); rect(54, 99, 18, 2, K); rect(54, 103, 21, 2, K);
  }, K, 2);
  const on = Math.floor(t / 4) % 2 === 0 || open > 0.5;
  part(() => { oval(99, 99, 9, 9, K); oval(99, 99, 6, 6, W); if (!on) oval(99, 99, 5, 5, tone(0.75)); else { oval(99, 99, 2, 2, K); } }, K, 1);
  if (on) for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(99 + Math.cos(a) * 12, 99 + Math.sin(a) * 12, 99 + Math.cos(a) * 15, 99 + Math.sin(a) * 15, K, 2); }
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
return smart_trash_compactor_mono;
},
function(){
const neon_rain_alley_mono = (() => {
// Pixel Grove #6227 ネオン雨のサイバー横丁　12fps・24コマ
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
  const a = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1][Math.floor(t / 2) % 12];
  const b = Math.floor(t / 6) % 2;
  stamp(keep("street", () => {
    part(() => {
      rect(20, 16, 117, 124, tone((x, y) => 0.95 - (y / 156) * 0.25));
      rect(66, 34, 24, 66, tone(0.7));
      rect(68, 30, 8, 4, K); rect(80, 26, 6, 8, K);
      for (let y = 40; y < 94; y += 10) for (const x of [70, 80]) rect(x, y, 4, 5, (x + y) % 3 ? W : K);
      poly([[20, 16], [56, 40], [56, 100], [20, 138]], tone(0.6));
      poly([[136, 16], [100, 40], [100, 100], [136, 138]], tone(0.82));
      for (let i = 0; i < 12; i++) { line(20, 22 + i * 10, 56, 43 + i * 4.8, K); line(136, 22 + i * 10, 100, 43 + i * 4.8, K); }
      for (let i = 0; i < 22; i++) { const x = 23 + (i % 4) * 9, y = 30 + Math.floor(i / 4) * 17; line(x, y + (x - 20) * 0.3, x, y + 7 + (x - 20) * 0.2, K); line(156 - x, y + (x - 20) * 0.3, 156 - x, y + 7 + (x - 20) * 0.2, K); }
      line(56, 40, 56, 100, W); line(100, 40, 100, 100, W);
      poly([[56, 100], [100, 100], [136, 138], [20, 138]], tone(0.72));
      for (let r = 0; r < 4; r++) {
        const y = 103 + r * r * 1.4 + r * 3, half = 22 + (y - 100);
        line(78 - half, y, 78 + half, y, K);
        for (let x = 78 - half + (r % 2) * 6; x < 78 + half; x += 12 + r * 2) line(x, y, x + (x - 78) * 0.12, Math.min(137, y + 5 + r * 2), K);
      }
    }, K, 2);
  }, null));
  const lit = a ? W : tone(0.45);
  part(() => {
    rect(26, 36, 20, 50, K); rect(29, 39, 14, 44, lit);
    for (let y = 43; y < 78; y += 12) { rect(32, y, 8, 2, K); rect(35, y + 2, 2, 6, K); rect(32, y + 6, 8, 2, K); }
  }, W, 1);
  part(() => {
    rect(105, 28, 26, 26, K); oval(118, 41, 10, 10, b ? W : tone(0.3)); oval(118, 41, 5, 5, K); oval(118, 41, 2, 2, W);
  }, W, 1);
  part(() => { rect(103, 62, 20, 22, K); for (let i = 0; i < 4; i++) rect(106, 65 + i * 5, i % 2 ? 10 : 14, 2, b ? tone(0.3) : W); }, W, 1);
  part(() => { rect(58, 56, 9, 24, K); rect(60, 58, 5, 20, b ? W : tone(0.3)); }, W, 1);
  for (let y = 104; y < 136; y += 3) {
    const w = Math.round(wave(t + y, 12) * 3);
    rect(28 + w + (y - 104) / 6, y, 16 - (y % 5), 1, a ? W : tone(0.4));
    rect(108 - w - (y - 104) / 8, y + 1, 18 - (y % 7), 1, W);
    if (y % 2) rect(68 + w, y, 8, 1, W);
  }
  for (let i = 0; i < 40; i++) {
    const x = 26 + Math.floor(hash(i, 3) * 108);
    const y = 18 + (Math.floor(hash(i, 7) * 120) + t * 5) % 120;
    line(x, y, x - 3, y + Math.min(9, 138 - y), W);
    if (i % 3 === 0) line(x + 1, y + 1, x - 1, y + 7, W);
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
return neon_rain_alley_mono;
},
function(){
const conveyor_lava_grate_mono = (() => {
// Pixel Grove #6228 溶岩上の金網足場　12fps・24コマ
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
  const ph = t / 24 * TAU;
  part(() => {
    oval(78, 111, 62, 21, (x, y) => {
      const v = Math.sin(x * 0.13 + ph + Math.sin(y * 0.21) * 1.7) + Math.sin(y * 0.33 - ph + x * 0.05);
      if (v > 1.15) return W;
      if (v > 0.55) return bay(x, y) < 0.3 ? K : W;
      return bay(x, y) < (v > -0.3 ? 0.62 : 0.88) ? K : W;
    });
  }, K, 3);
  for (let i = 0; i < 6; i++) {
    const p = ((t + i * 4) % 24) / 24, x = 30 + i * 19, y = 117 + (i % 2) * 8, r = 2 + p * 5;
    part(() => { oval(x, y, r, r * 0.6, W); }, K, p > 0.7 ? 1 : 2);
  }
  stamp(keep("grate", () => {
    for (const x of [20, 123]) part(() => { tube(x, 80, 14, 34, [K, K, K, W, K]); rect(x - 2, 110, 18, 5, K); }, K, 1);
    part(() => {
      poly([[16, 76], [44, 50], [141, 50], [113, 76]], K);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
        const y = 54 + r * 7, x = 42 + c * 12 - r * 7.5;
        poly([[x + 5, y], [x + 13, y], [x + 8, y + 4], [x, y + 4]], tone((i, j) => 0.12 + 0.1 * ((i + j) % 2)));
        line(x + 4, y + 2, x + 9, y + 2, K);
      }
      line(45, 51, 139, 51, W);
      rect(16, 78, 98, 12, K); line(17, 79, 112, 79, W, 2); line(17, 87, 112, 87, tone(0.5), 2);
      poly([[115, 78], [141, 54], [141, 63], [115, 90]], tone(0.8)); line(115, 77, 141, 53, W);
      for (let x = 23; x < 112; x += 14) { oval(x, 83, 2.5, 2.5, W); px(x, 83, K); px(x + 1, 84, K); }
    }, K, 2);
  }, null));
  for (let i = 0; i < 16; i++) {
    const p = ((t + Math.floor(hash(i, 1) * 24)) % 24) / 24;
    const x = 26 + i * 7 + Math.round(wave(p, 1, i) * 4), y = 68 - p * 52;
    part(() => { const r = p < 0.4 ? 2.4 : p < 0.7 ? 1.6 : 0.8; oval(x, y, r, r, p < 0.4 ? W : K); if (p < 0.4) line(x, y + 3, x, y + 7, K); }, K, 1);
  }
  for (const x0 of [44, 80, 114]) for (let y = 18; y < 45; y++) if ((y + t) % 8 < 5) rect(x0 + Math.round(Math.sin((y + t) * TAU / 16) * 4), y, 2, 1, K);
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
return conveyor_lava_grate_mono;
},
function(){
const fur_earflap_hat_mono = (() => {
// Pixel Grove #6229 耳当て付き防寒帽　12fps・36コマ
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
  const s = wave(t, 36);
  const check = (x, y) => {
    const a = Math.floor((x + 2) / 11) % 2, b = Math.floor((y + 5) / 11) % 2;
    if (a && b) return bay(x, y) < 0.94 ? K : W;
    if (a || b) return (x + y) % 3 === 0 ? W : K;
    return (x % 4 === 0 && y % 4 === 0) || (x + y > 170 && bay(x, y) < 0.35) ? K : W;
  };
  const furT = (cx, cy, rx, ry) => shade(lb(cx, cy, rx, ry), 0, 0.55);
  const curls = (x0, y0, w, h, n, seed) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i, seed) * w, y = y0 + hash(i, seed + 1) * h;
      if (g[Math.round(y) * N + Math.round(x)]) trail([[x, y], [x + 2, y + 2], [x + 4, y + 1]], K);
    }
  };
  for (const side of [-1, 1]) {
    const dx = Math.round(s * 4), lift = Math.round(Math.abs(s) * (s * side > 0 ? 5 : 0));
    const x = 78 + side * 44;
    part(() => { poly([[x - 16, 70], [x + 16, 70], [x + 14 + dx, 102 - lift], [x + dx, 114 - lift], [x - 14 + dx, 102 - lift]], check); }, K, 2);
    part(() => { oval(x + dx, 94 - lift, 10, 14, furT(x + dx, 94 - lift, 12, 16)); curls(x + dx - 9, 82 - lift, 17, 24, 12, side + 7); }, K, 1);
    const bx = x + Math.round(s * 10), by = 130 - lift;
    line(x + dx, 112 - lift, bx, by - 6, K, 3);
    part(() => { oval(bx, by, 8, 8, furT(bx, by, 9, 9)); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(bx + Math.cos(a) * 7, by + Math.sin(a) * 7, bx + Math.cos(a + 0.2) * 10, by + Math.sin(a + 0.2) * 10, K); } curls(bx - 6, by - 6, 10, 10, 6, 4); }, K, 1);
  }
  part(() => { oval(78, 68, 46, 44, check); }, K, 2);
  trail([[52, 36], [62, 29], [74, 26]], W, 2);
  part(() => { oval(78, 23, 10, 8, furT(78, 23, 11, 9)); curls(70, 18, 14, 9, 8, 11); }, K, 2);
  part(() => {
    for (let i = 0; i < 10; i++) oval(36 + i * 9.4, 74 + (i % 2) * 2, 8, 12, furT(78, 70, 55, 18));
    curls(30, 63, 94, 22, 75, 21);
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
return fur_earflap_hat_mono;
},
function(){
const blue_hawaii_soda_mono = (() => {
// Pixel Grove #6230 南国ブルーソーダ　12fps・36コマ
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
  const s = wave(t, 36);
  part(() => {
    poly([[42, 52], [112, 52], [97, 126], [57, 126]], (x, y) => {
      if (y < 58) return (y > 55 && x % 3 === 0) ? K : W;
      const d = 0.12 + 0.62 * ((y - 58) / 68) + 0.25 * clamp((x - 80) / 30);
      return bay(x, y) < d ? K : W;
    });
  }, K, 3);
  line(45, 53, 109, 53, K);
  part(() => { rect(73, 128, 9, 9, shade(lc(73, 9), 0, 0.7)); poly([[52, 141], [62, 136], [93, 136], [103, 141]], W); line(56, 140, 99, 140, K); }, K, 2);
  for (const [x, y, ang] of [[56, 62, 0.25], [80, 68, -0.35], [68, 84, 0.15]]) {
    const yy = y + Math.round(wave(t, 36, x) * 2);
    const q = [[x, yy], [x + 18, yy], [x + 18, yy + 17], [x, yy + 17]].map(p => rot(p[0], p[1], x + 9, yy + 9, ang));
    poly(q, tone(0.08));
    trail([...q, q[0]], K); trail([...q, q[0]].map(p => [p[0] + 1, p[1] + 1]), W);
    line(q[0][0] + 3, q[0][1] + 4, q[0][0] + 3, q[0][1] + 11, W, 2);
  }
  for (let i = 0; i < 18; i++) {
    const p = ((t + i * 7) % 36) / 36, x = 58 + (i * 11) % 40 + Math.round(wave(p, 0.5, i) * 2), y = 120 - p * 60;
    const r = i % 4 === 0 ? 3 : i % 2 ? 2 : 1;
    oval(x, y, r, r, K); oval(x, y, r - 1, r - 1, W);
  }
  line(50, 62, 61, 118, W, 4); line(58, 62, 66, 106, W, 1);
  part(() => {
    oval(42, 48, 22, 22, tone(0.3)); oval(42, 48, 18, 18, W);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(42, 48, 42 + Math.cos(a) * 17, 48 + Math.sin(a) * 17, K); }
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.39; oval(42 + Math.cos(a) * 11, 48 + Math.sin(a) * 11, 2, 2, tone(0.4)); }
    oval(42, 48, 3, 3, W);
  }, K, 2);
  trail([[85, 40], [87, 28], [94, 20]], K, 3);
  part(() => { oval(83, 45, 10, 10, shade(lb(83, 45, 11, 11), 0.5, 1)); oval(79, 41, 2.5, 2, W); }, K, 2);
  const tx = 118 + Math.round(s * 7);
  line(97, 72, tx, 30, K, 4); line(97, 71, tx, 31, W, 1);
  part(() => {
    const cx = tx, top = 12;
    poly([[cx - 24, 38], [cx - 18, 23], [cx - 7, 14], [cx + 3, top], [cx + 14, 18], [cx + 21, 29], [cx + 22, 42]], (x, y) => {
      const a = Math.floor((Math.atan2(y - 10, x - cx) + 3.2) * 3.2);
      return a % 2 ? (bay(x, y) < 0.75 ? K : W) : W;
    });
    rect(cx - 2, top - 5, 5, 5, K);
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
return blue_hawaii_soda_mono;
}
]);
