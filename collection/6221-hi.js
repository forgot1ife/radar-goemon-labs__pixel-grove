window.pixelBatch("6221-hi",[
function(){
const wooden_labyrinth_hi = (() => {
// Pixel Grove s1 6201-6225　#6221 傾け玉転がし迷路　12fps
const N = 164;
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
  const wood = ["#fff0c4", "#ffdc9c", "#ecbc74", "#cc9450", "#a87034", "#805020", "#583414", "#38200c"];
  const path = [[.12, .14], [.48, .13], [.52, .36], [.84, .38], [.86, .82], [.62, .85], [.55, .62], [.30, .60], [.26, .84], [.12, .80], [.13, .46], [.12, .14]];
  const holes = [[.35, .20], [.77, .17], [.80, .67], [.52, .80], [.42, .585]];
  const walls = [[.22, .28, .22, .62], [.22, .28, .40, .28], [.30, .47, .62, .47], [.62, .12, .62, .47], [.62, .28, .80, .28], [.40, .70, .40, .92], [.70, .50, .70, .74], [.70, .50, .90, .50], [.08, .66, .22, .66], [.48, .66, .70, .74]];
  const cache = {};
  return f => {
    const t = f % 48, a = t * TAU / 48, tilt = Math.round(Math.sin(a) * 10);
    const M = (u, v) => [21 + u * 121 + (v - 0.5) * (u - 0.5) * 8, 31 + v * 97 + (0.5 - u) * 2 * tilt];
    const grain = base => (x, y) => {
      const yy = y + (x - 82) / 121 * 2 * tilt;
      const s = Math.sin(yy * 0.55 + Math.sin(x * 0.06 + yy * 0.12) * 3);
      return pick(wood, base + (s > 0.8 ? 0.9 : s < -0.92 ? -0.7 : 0) + bay(x, y) - 0.5);
    };
    stamp(cache[tilt] || (cache[tilt] = bake(() => {
      const a0 = M(0, 1), a1 = M(1, 1);
      part("#1c0c04", () => {
        poly([a0, a1, [a1[0], a1[1] + 16], [a0[0], a0[1] + 16]], grain(5));
        poly([M(0, 0), M(1, 0), M(1, 1), M(0, 1)], grain(3));
      }, 3);
      line(a0[0], a0[1] + 9, a1[0], a1[1] + 9, wood[6]);
      line(a0[0], a0[1] + 1, a1[0], a1[1] + 1, wood[4], 2);
      poly([M(.07, .09), M(.93, .09), M(.93, .91), M(.07, .91)], grain(1.3));
      line(...M(.07, .09), ...M(.93, .09), wood[6], 3);
      line(...M(.07, .09), ...M(.07, .91), wood[5], 2);
      line(...M(.07, .91), ...M(.93, .91), wood[0], 2);
      line(...M(.93, .09), ...M(.93, .91), wood[0], 2);
      line(...M(.015, .02), ...M(.985, .02), wood[0], 2);
      line(...M(.015, .02), ...M(.015, .98), wood[1]);
      for (const [u, v, x1, y1] of [[0, 0, .07, .09], [1, 0, .93, .09], [0, 1, .07, .91], [1, 1, .93, .91]]) line(...M(u, v), ...M(x1, y1), wood[5]);
      trail(path.map(([u, v]) => M(u, v)), (x, y) => (x + y) % 5 === 0 ? "#c8844c" : null);
      for (const [u, v] of holes) {
        const [x, y] = M(u, v);
        oval(x, y, 8.5, 7.5, wood[4]);
        oval(x, y, 7, 6, "#140804");
        arc(x, y + 1, 5, 4, 0.2, Math.PI - 0.2, "#4a2410");
        arc(x, y, 8, 7, Math.PI * 0.1, Math.PI * 0.9, wood[0]);
        arc(x, y, 8, 7, Math.PI * 1.1, Math.PI * 1.9, wood[6]);
      }
      for (const [u0, v0, u1, v1] of walls) {
        const [x0, y0] = M(u0, v0), [x1, y1] = M(u1, v1);
        line(x0 + 3, y0 + 5, x1 + 3, y1 + 5, wood[3], 6);
        line(x0, y0 + 1, x1, y1 + 1, wood[7], 7);
        line(x0, y0 - 1, x1, y1 - 1, wood[4], 5);
        line(x0 - 1, y0 - 3, x1 - 1, y1 - 3, wood[2], 2);
      }
    })));
    const seg = (t / 48) * (path.length - 1), i = Math.floor(seg), q = seg - i;
    const u = path[i][0] + (path[i + 1][0] - path[i][0]) * q, v = path[i][1] + (path[i + 1][1] - path[i][1]) * q;
    const [bx, by] = M(u, v);
    oval(bx + 5, by + 4, 9, 7.5, (x, y) => bay(x, y) < 0.6 ? wood[5] : null);
    part("#181830", () => oval(bx, by - 2, 9.5, 9.5, (x, y) => {
      const dx = (x - bx + 3) / 12, dy = (y - by + 5) / 12, d = Math.hypot(dx, dy);
      const horizon = y - by + 2;
      if (horizon > 3 && horizon < 6) return "#c89c70";
      return pick(["#ffffff", "#e8f0fc", "#b8c8e4", "#8c9cc4", "#5c6894", "#3c4470"], d * 6.2 + bay(x, y) - 0.5);
    }), 2);
    rect(bx - 5, by - 8, 3, 3, "#ffffff");
    px(bx - 1, by - 8, "#ffffff");
    arc(bx, by - 2, 7, 7, 0.4, 1.3, "#dce8ff");
    for (const [u2, v2] of [[.035, .045], [.965, .045], [.035, .955], [.965, .955]]) {
      const [x, y] = M(u2, v2);
      part("#4a2808", () => oval(x, y, 2.5, 2.5, ball(x - 1, y - 1, 4, 4, ["#a86c14", "#e8a828", "#ffdc60", "#fff8c0"])), 1);
      px(x, y, wood[6]);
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
return wooden_labyrinth_hi;
},
function(){
const wooden_pen_tray_hi = (() => {
// Pixel Grove s1 6201-6225　#6222 木のペントレー　12fps
const N = 164;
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

const paint = (() => {
  const wal = ["#f4bc80", "#d8945c", "#b4703c", "#925428", "#743e1e", "#582c16", "#3c1c0e", "#241008"];
  const grain = base => (x, y) => {
    const s = Math.sin(y * 0.62 + Math.sin(x * 0.055 + y * 0.09) * 3.4);
    return pick(wal, base + (s > 0.82 ? 1.1 : s < -0.9 ? -0.8 : 0) + bay(x, y) - 0.5);
  };
  const base = bake(() => {
    part("#140804", () => {
      poly([[27, 50], [137, 50], [151, 115], [148, 132], [136, 140], [28, 140], [16, 132], [13, 115]], grain(4.6));
    }, 3);
    part("#140804", () => poly([[29, 48], [135, 48], [151, 117], [136, 125], [28, 125], [13, 117]], grain(2.4)), 2);
    line(30, 49, 134, 49, wal[0], 2);
    line(30, 50, 15, 116, wal[1], 2);
    line(134, 50, 149, 116, wal[3], 2);
    line(15, 117, 29, 124, wal[0], 2);
    line(29, 124, 135, 124, wal[0], 2);
    line(135, 124, 149, 117, wal[1], 2);
    poly([[36, 59], [128, 59], [140, 110], [24, 110]], grain(5.2));
    poly([[36, 66], [128, 66], [140, 110], [24, 110]], grain(3.8));
    line(36, 59, 128, 59, wal[7], 2);
    line(36, 59, 24, 110, wal[6], 2);
    line(128, 59, 140, 110, wal[2], 2);
    line(26, 110, 139, 110, wal[1], 2);
    part("#3c2408", () => poly([[39, 65], [132, 65], [134, 81], [37, 81]], (x, y) => pick(["#fff8d0", "#fce8a4", "#f0d47c", "#d8b458"], (y - 65) / 5 + (Math.sin(y * 1.7 + Math.sin(x * 0.1)) > 0.85 ? 1 : 0) + bay(x, y) - 0.5)), 2);
    for (let k = 0; k < 44; k++) rect(42 + k * 2, 66, 1, k % 10 === 0 ? 7 : k % 5 === 0 ? 5 : 3, "#5c440c");
    for (let k = 0; k < 4; k++) { const x = 58 + k * 20; rect(x, 75, 1, 4, "#5c440c"); rect(x + 2, 75, 3, 4, "#5c440c"); px(x + 3, 76, "#f0d47c"); px(x + 3, 77, "#f0d47c"); }
    for (const x of [44, 126]) { oval(x, 77, 2, 2, "#8c94b4"); px(x, 77, "#2c3048"); }
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const roll = Math.round(4 - 4 * Math.cos(a)), y = 94 + roll;
    line(50, y + 11, 134, y + 11, wal[6], 5);
    const barrel = (top, h) => (x, yy) => {
      const v = (yy - top) / h + (roll / 40);
      const l = v < 0.14 ? 2 : v < 0.26 ? 0 : v < 0.38 ? 1 : v < 0.64 ? 3 : v < 0.86 ? 4 : 3;
      return pick(["#e4f2ff", "#8cbcf8", "#4c80d4", "#2c58a8", "#18346c", "#0c1c44"], l + bay(x, yy) - 0.5);
    };
    part("#080c24", () => {
      rect(65, y - 10, 73, 21, barrel(y - 10, 21));
      oval(137, y, 7, 10, barrel(y - 10, 21));
    }, 2);
    part("#0c0c20", () => rect(46, y - 8, 19, 17, (x, yy) => pick(["#8c84a8", "#645c80", "#484064", "#342c4c", "#241c38"], (yy - y + 8) / 4 + (x % 4 === 0 ? 1 : 0) + bay(x, yy) - 0.5)), 2);
    part("#5c3404", () => poly([[22, y], [32, y - 3], [42, y - 8], [47, y - 8], [47, y + 8], [42, y + 8], [32, y + 3]], (x, yy) => pick(["#fffad0", "#ffe070", "#ffc830", "#e8a018", "#b0700c"], (yy - y + 8) / 3.4 + bay(x, yy) - 0.5)), 2);
    line(24, y, 38, y, "#4a2804");
    oval(39, y, 1.8, 1.8, "#4a2804");
    line(31, y - 2, 41, y - 6, "#fff8c0");
    for (const [x, w] of [[64, 5], [90, 6], [98, 3]]) {
      rect(x, y - 10, w, 21, (u, v) => pick(["#e8a820", "#fff4a8", "#ffd440", "#e8a820", "#b87c0c", "#8c5808"], (v - y + 10) / 3.6 + bay(u, v) - 0.5));
      rect(x + w, y - 10, 1, 21, "#3c2404");
    }
    line(70, y - 6 + (roll % 3), 86, y - 6 + (roll % 3), "#ffffff");
    line(106, y - 6 + (roll % 3), 134, y - 6 + (roll % 3), "#ffffff");
    part("#5c3404", () => {
      line(98, y - 8, 129, y - 8, "#ffd440", 4);
      oval(130, y - 7, 3, 2.5, "#ffc830");
    }, 1);
    line(99, y - 9, 127, y - 9, "#fff4a8");
    if (t >= 10 && t < 22) spark(29, y - 2, t < 12 || t > 19 ? 5 : t < 14 || t > 17 ? 8 : 12, "#ffdc40", "#ffffff");
    if (t >= 24) spark(127, 54, t < 26 || t > 29 ? 4 : 8, "#ffdc40", "#ffffff");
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
return wooden_pen_tray_hi;
},
function(){
const floor_cushion_pouf_hi = (() => {
// Pixel Grove s1 6201-6225　#6223 ニット編みの丸プフ　12fps
const N = 164;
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
  const Y = ["#fffdf4", "#fcf4dc", "#f4e4bc", "#e6d09c", "#d0b47c", "#b09460", "#8c7048", "#664e30"];
  const cache = {};
  return f => {
    const t = f % 32;
    const s = [0, 0, 0, 0, 0, .1, .35, .65, .9, 1, 1, 1, 1, .95, .6, .15, -.25, -.35, -.2, 0, .14, .16, .05, -.07, -.06, 0, .03, 0, 0, 0, 0, 0][t];
    const rx = Math.round(57 + s * 7), ry = Math.round(44 - s * 14), cx = 82, cy = 139 - ry;
    const key = rx + "," + ry;
    stamp(cache[key] || (cache[key] = bake(() => {
      oval(cx, 142, rx - 8, 6, (x, y) => bay(x, y) < 0.35 ? "#a8a8c0" : null);
      part("#3c2810", () => oval(cx, cy, rx, ry, ball(cx - 14, cy - 14, rx * 1.55, ry * 1.65, [Y[6], Y[5], Y[4], Y[3], Y[2], Y[1]])), 3);
      const lim = (rx - 1.2) * (rx - 1.2), lim2 = (ry - 1.2) * (ry - 1.2);
      const within = c => (x, y) => (x - cx) * (x - cx) / lim + (y - cy) * (y - cy) / lim2 < 1 ? c : null;
      for (let m = -3; m <= 3; m++) {
        const off = Math.abs(m) === 3 ? m * 0.45 : m * 0.44;
        for (let k = 0; k <= 9; k++) {
          const ph = -1.36 + k * 0.3;
          const x = Math.round(cx + Math.sin(off) * rx * Math.cos(ph)), y = Math.round(cy + Math.sin(ph) * (ry - 2));
          const w = Math.max(3, Math.round((9 - Math.abs(m) * 1.6) * (0.45 + 0.55 * Math.cos(ph))));
          const tn = Math.max(0, Math.min(5, Math.round((Math.sin(ph) + Math.sin(off)) * 1.4 + 2)));
          for (const side of [-1, 1]) {
            const q = tn + (side > 0 ? 1 : 0);
            line(x + side * w, y - 5, x + side, y + 2, within(Y[q + 1]), 6);
            line(x + side * w, y - 6, x + side, y + 1, within(Y[q]), 4);
            line(x + side * (w - 1), y - 6, x + side * 2, y - 1, within(Y[Math.max(0, q - 1)]));
            line(x + side * (w + 1), y - 2, x + side, y + 5, within(Y[Math.min(7, q + 3)]));
          }
        }
      }
      for (const off of [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1]) {
        const pts = [];
        for (let k = 0; k <= 12; k++) {
          const ph = -1.45 + k * 0.242;
          pts.push([cx + Math.sin(off) * rx * Math.cos(ph), cy + Math.sin(ph) * ry]);
        }
        trail(pts, within(Y[6]), 2);
      }
    })));
    part("#4a3418", () => oval(cx, cy - ry + 10 + s * 2, 17, 7, ball(cx - 5, cy - ry + 6, 24, 12, [Y[5], Y[4], Y[2], Y[1], Y[0]])), 2);
    for (let k = 0; k < 10; k++) line(cx, cy - ry + 10 + s * 2, cx + Math.cos(k * TAU / 10) * 15, cy - ry + 10 + s * 2 + Math.sin(k * TAU / 10) * 6, Y[5]);
    part("#664e30", () => oval(cx, cy - ry + 10 + s * 2, 5, 2.5, Y[3]), 1);
    px(cx - 2, cy - ry + 9 + s * 2, Y[0]);
    arc(cx, cy, rx - 4, ry - 4, Math.PI * 1.1, Math.PI * 1.36, Y[0], 2);
    arc(cx, cy, rx - 2, ry - 2, 0.3, Math.PI - 0.3, (x, y) => bay(x, y) < 0.5 ? Y[7] : null, 4);
    if (t >= 4 && t < 13) {
      const d = Math.min(5, t - 4) * 2;
      for (const x of [52, 82, 112]) {
        const y = cy - ry - 20 + d;
        part("#1c3870", () => {
          rect(x - 3, y - 13, 7, 11, "#6c9cf0");
          poly([[x - 8, y - 3], [x + 8, y - 3], [x, y + 5]], "#6c9cf0");
        }, 2);
        line(x - 1, y - 12, x - 1, y - 2, "#c4dcff", 2);
      }
    }
    if (t >= 9 && t < 16) {
      const d = t - 9;
      for (const side of [-1, 1]) {
        part("#a89068", () => oval(82 + side * (62 + d * 0.7), 135 - d * 1.6, d < 3 ? 5 : 3, d < 3 ? 5 : 3, "#f4e8cc"), 1);
        line(82 + side * (58 + d), 142, 82 + side * (64 + d), 142, "#c8ac7c", 2);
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
return floor_cushion_pouf_hi;
},
function(){
const thermal_bimetallic_hi = (() => {
// Pixel Grove s1 6201-6225　#6224 バイメタルの熱曲がり　12fps
const N = 164;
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
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
}
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  const iron = ["#d4d0ec", "#a8a4c8", "#7c789c", "#5c587c", "#44405c", "#2c2840"];
  const silver = ["#ffffff", "#eef4ff", "#ccd8f0", "#a4b4d8", "#7c8cb4"];
  const copper = ["#ffd0a0", "#ffa868", "#e88040", "#c05c28", "#8c3818", "#5c2010"];
  return f => {
    const t = f % 48;
    const raw = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 30 ? 1 : t < 44 ? 1 - (t - 30) / 14 : 0;
    const bend = raw * raw * (3 - 2 * raw);
    const heat = t < 26 ? 1 : t < 31 ? 0.5 : t < 43 ? 0 : 0.5;
    part("#0c0818", () => {
      rect(20, 72, 14, 72, bands(27, 7, [iron[2], iron[0], iron[2], iron[3], iron[4]]));
      rect(13, 137, 40, 12, grad(0, 137, 0, 149, [iron[1], iron[2], iron[4], iron[5]]));
    }, 2);
    line(14, 138, 51, 138, iron[0]);
    const Y = u => 79 - bend * 50 * u * u;
    part("#1c1024", () => {
      for (let x = 32; x <= 144; x++) {
        const u = (x - 32) / 112, y = Math.round(Y(u));
        for (let k = 0; k < 16; k++) {
          let c;
          if (k < 8) c = pick(silver, [2, 0, 1, 1, 2, 2, 3, 4][k] + (bay(x, y + k) - 0.5) * 0.8 + ((x * 3 + k) % 37 < 2 ? -1 : 0));
          else c = pick(copper, [0, 1, 2, 2, 2, 3, 3, 4][k - 8] + (bay(x, y + k) - 0.5) * 0.8);
          if (heat > 0 && k > 7) {
            const h = Math.max(0, 1 - Math.abs(u - 0.62) / 0.24) * heat * (k - 7) / 8;
            if (bay(x, y + k) < h * 1.3) c = h > 0.6 ? "#ffe060" : h > 0.3 ? "#ff8c20" : "#f04818";
          }
          px(x, y + k, c);
        }
        px(x, y + 8, copper[5]);
      }
    }, 2);
    part("#0c0818", () => {
      rect(19, 65, 27, 12, grad(0, 65, 0, 77, [iron[0], iron[1], iron[3]]));
      rect(19, 96, 27, 12, grad(0, 96, 0, 108, [iron[2], iron[3], iron[4]]));
      rect(19, 76, 13, 21, bands(25, 7, [iron[2], iron[1], iron[2], iron[3], iron[4]]));
    }, 2);
    line(20, 66, 44, 66, "#f4f2ff");
    for (const [x, y] of [[40, 71], [40, 102]]) { oval(x, y, 3, 3, iron[4]); line(x - 2, y - 2, x + 2, y + 2, iron[0]); }
    part("#3c2808", () => { rect(28, 58, 10, 6, "#e8b030"); rect(24, 53, 18, 6, "#ffd050"); }, 2);
    line(25, 54, 40, 54, "#fff4a8");
    for (let x = 27; x < 42; x += 4) rect(x, 55, 1, 4, "#a87810");
    part("#0c3450", () => {
      oval(101, 136, 24, 13, ball(93, 129, 34, 22, ["#5ca4cc", "#88c8e8", "#b8e4f8", "#e0f6ff", "#ffffff"]));
      rect(93, 117, 18, 10, bands(102, 9, ["#d4d0ec", "#ffffff", "#c4c0dc", "#8c88a8", "#605c80"]));
    }, 2);
    for (let y = 119; y < 126; y += 3) line(94, y, 109, y, "#8c88a8");
    oval(101, 139, 20, 8, (x, y) => y < 135 ? null : pick(["#d4a8ff", "#a870f0", "#8048d0", "#5c2ca8"], (y - 135) / 3 + bay(x, y) - 0.5));
    line(82, 135, 120, 135, "#dcc0ff");
    line(84, 133, 89, 127, "#ffffff", 2);
    line(101, 135, 101, 118, "#e8dcc0", 3);
    rect(100, 112, 4, 6, "#4a3828");
    const h = heat === 1 ? 24 + [0, 3, 5, 0, 3, -2][t % 6] : heat > 0 ? 12 + t % 2 * 3 : 0;
    if (h) {
      const sw = [0, 3, 0, -3][(t >> 1) % 4];
      part("#c02c14", () => poly([[92, 110], [93, 103], [97, 101], [101 + sw, 115 - h], [106, 100], [109, 103], [111, 110], [106, 116], [96, 116]], "#ff7018"), 1);
      poly([[95, 110], [101 + sw, 117 - h * 0.75], [108, 110], [104, 115], [98, 115]], "#ffa820");
      poly([[97, 111], [101 + sw * 0.7, 117 - h * 0.45], [106, 111], [101, 115]], "#ffe050");
      oval(101, 111, 3, 3, "#ffffc8");
      arc(101, 114, 6, 3, 0.2, Math.PI - 0.2, "#70b8ff", 2);
    } else {
      px(101, 109, "#ff7018"); px(102, 106, "#c4c0d8"); px(101, 103, "#c4c0d8"); px(103, 100, "#c4c0d8");
    }
    if (bend > 0.5) {
      for (let k = 0; k < 3; k++) {
        const p = ((t + k * 4) % 12) / 12;
        const x = 63 + k * 22, y = Y((x - 32) / 112) - 11 - p * 16;
        if (y > 14) {
          const pts = [[x, y + 9], [x + 4, y + 6], [x + 4, y + 3], [x, y], [x, y - 3], [x + 4, y - 6]];
          trail(pts, p < 0.6 ? "#ff7830" : "#ffac70", 3);
          trail(pts, "#ffd098");
        }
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
return thermal_bimetallic_hi;
},
function(){
const rfid_reader_pad_hi = (() => {
// Pixel Grove s1 6201-6225　#6225 非接触カード読取台　12fps
const N = 164;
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
  const W = ["#ffffff", "#f8f9ff", "#ebeefa", "#d8ddf0", "#bcc4e0", "#98a0c4", "#747ca4"];
  const B = ["#d4f0ff", "#94d0ff", "#58a8fc", "#3884ec", "#2464cc", "#1c4ca4", "#10307c"];
  return f => {
    const t = f % 32;
    const k = t < 9 ? t / 9 : t < 21 ? 1 : t < 29 ? 1 - (t - 21) / 8 : 0;
    const e = k * k * (3 - 2 * k);
    const on = t >= 8 && t < 24;
    part("#1c2040", () => {
      poly([[34, 124], [120, 124], [134, 141], [20, 141]], grad(0, 124, 0, 141, [W[5], W[4], W[5]]));
      rect(20, 141, 115, 8, grad(0, 141, 0, 149, [W[5], W[6], "#545c84"]));
    }, 2);
    part("#1c2040", () => {
      poly([[32, 65], [118, 65], [137, 124], [13, 124]], (x, y) => pick(W, (x - 30) / 48 + (y - 65) / 44 + bay(x, y) - 0.5));
      poly([[13, 125], [137, 125], [137, 134], [13, 134]], grad(0, 125, 0, 134, [W[3], W[4], W[5]]));
      poly([[119, 65], [128, 70], [147, 127], [138, 134], [137, 124]], grad(120, 70, 146, 126, [W[4], W[5], W[6]]));
    }, 3);
    line(33, 66, 117, 66, W[0], 2);
    line(32, 67, 14, 122, W[0], 2);
    line(14, 124, 136, 124, W[0]);
    line(119, 66, 137, 123, W[2]);
    line(17, 130, 133, 130, W[5]);
    oval(126, 130, 2, 1.5, on ? "#38e870" : "#56607c");
    part("#0c1024", () => rect(39, 70, 72, 9, on ? grad(0, 70, 0, 79, ["#d8ffe0", "#60f890", "#20d060", "#109c48"]) : grad(0, 70, 0, 79, ["#9ca4c0", "#6c7490", "#484f6c"])), 2);
    for (let x = 43; x < 108; x += 8) { rect(x, 72, 4, 4, on ? "#c4ffd4" : "#7c84a0"); px(x, 72, "#ffffff"); }
    if (on) rect(36, 81, 78, 9, (x, y) => bay(x, y) < (90 - y) / 14 ? "#8cf8b0" : null);
    for (const r of [10, 17, 24]) {
      arc(58, 105, r, r, -0.75, 0.75, on ? "#1ca850" : W[5], 3);
      arc(57, 104, r, r, -0.75, 0.75, on ? "#64f094" : W[0]);
    }
    part(on ? "#1ca850" : "#747ca4", () => oval(58, 105, 3.5, 3.5, on ? "#64f094" : W[4]), 1);
    const cx = Math.round(115 - 26 * e), cy = Math.round(33 + 66 * e);
    if (e > 0.6) poly([[cx - 27, cy + 19], [cx + 32, cy + 14], [cx + 28, cy + 28], [cx - 22, cy + 28]], (x, y) => bay(x, y) < 0.45 ? W[5] : null);
    part("#08143c", () => {
      poly([[cx - 33, cy - 9], [cx - 29, cy - 12], [cx + 17, cy - 25], [cx + 21, cy - 23], [cx + 33, cy + 7], [cx + 30, cy + 11], [cx - 16, cy + 24], [cx - 20, cy + 22]], (x, y) => {
        const d = (x - cx) * 0.6 + (y - cy);
        return pick(B, 3 + d / 9 + (Math.abs((x - cx) + (y - cy) * 0.5 + 8) < 4 ? -2 : 0) + bay(x, y) - 0.5);
      });
    }, 3);
    line(cx - 29, cy - 10, cx + 16, cy - 23, B[0]);
    line(cx - 18, cy + 21, cx + 29, cy + 8, B[6]);
    part("#5c3c04", () => poly([[cx - 20, cy - 2], [cx - 6, cy - 6], [cx - 1, cy + 5], [cx - 15, cy + 9]], grad(cx - 18, cy - 4, cx - 3, cy + 8, ["#fff4b0", "#ffd048", "#e0a020"])), 1);
    line(cx - 18, cy + 2, cx - 4, cy - 2, "#8c6008");
    line(cx - 16, cy + 6, cx - 2, cy + 2, "#8c6008");
    line(cx - 13, cy - 4, cx - 8, cy + 7, "#8c6008");
    for (let n = 0; n < 4; n++) rect(cx - 12 + n * 7, cy + 14 - n * 2, 5, 2, B[0]);
    for (const r of [7, 13, 19]) arc(cx + 6, cy - 2, r, r, -0.85, 0.5, "#ffffff", 2);
    if (on) {
      for (let k2 = 0; k2 < 3; k2++) {
        const p = ((t - 8 + k2 * 4) % 12) / 12;
        const r = 14 + p * 36;
        arc(64, 66, r, r * 0.8, Math.PI * 1.18, Math.PI * 1.72, p < 0.4 ? "#10b450" : p < 0.7 ? "#40dc7c" : (x, y) => bay(x, y) < 0.6 ? "#8cf0b0" : null, p < 0.45 ? 4 : 2);
        if (p < 0.4) arc(64, 66, r - 1, (r - 1) * 0.8, Math.PI * 1.22, Math.PI * 1.68, "#a8ffc4");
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
return rfid_reader_pad_hi;
},
function(){
const smart_trash_compactor_hi = (() => {
// Pixel Grove #6226 太陽光圧縮ごみ箱　12fps・48コマ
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
  const open = seg(t, 8, 16) - seg(t, 32, 40), O = "#1c2233";
  const metal = ["#2f3850", "#414c66", "#56627e", "#6f7c98", "#8d9ab4", "#adb9ce", "#ccd6e4", "#e9eff7", "#ffffff"];
  const green = ["#0f4a2c", "#1a7a44", "#2fb862", "#57e88a", "#c8ffd8"];
  stamp(keep("base", () => {
    part(() => { for (const x of [50, 99]) { tube(x, 134, 16, 12, ["#141824", "#232a3c", "#3a4258", "#59627c"]); rect(x + 2, 143, 12, 2, "#141824"); } }, O);
    part(() => {
      const f = tex(metal, lc(40, 85), 0.07, 0.45);
      rect(40, 56, 85, 78, f); oval(82, 133, 42, 6, f);
    }, O);
    line(42, 120, 122, 120, "#2f3850", 2); line(42, 122, 122, 122, "#e9eff7");
    line(46, 62, 46, 116, "#ffffff", 2); line(119, 62, 119, 116, "#414c66");
    for (const x of [44, 119]) for (const y of [61, 115]) { oval(x, y, 1.5, 1.5, "#2f3850"); px(x - 1, y - 1, "#ffffff"); }
    part(() => { rect(35, 49, 95, 10, sh(metal, lc(35, 95))); rect(37, 49, 91, 2, "#e9eff7"); }, O);
  }, null));
  part(() => {
    rect(52, 63, 61, 27, "#111624");
    rect(54, 65, 57, 3, "#05070d");
    if (open > 0.4) {
      poly([[60, 88], [65, 77], [74, 79], [72, 89]], sh(["#8a5a2a", "#c08a4a", "#e8bd78"], ld(62, 78, 74, 90)));
      tube(79, 76, 12, 13, ["#1d6e9a", "#39a8d0", "#8fe0f4"]); rect(79, 79, 12, 3, "#e8eef5");
      oval(100, 84, 8, 6, tex(["#8c8a86", "#c4c2bc", "#f2f0e8"], lb(100, 82, 9, 7), 0.4, 0.5));
    }
    const h = Math.round(27 * (1 - open));
    if (h > 0) {
      rect(52, 63, 61, h, sh(metal, (x, y) => 0.75 - (y - 63) / 60 - Math.abs(x - 70) / 300));
      if (h > 9) { const y = 63 + h - 8; rect(70, y, 25, 4, "#2f3850"); rect(71, y + 1, 23, 1, "#8d9ab4"); }
      line(52, 63 + h - 1, 112, 63 + h - 1, "#414c66");
    }
  }, O);
  part(() => {
    poly([[38, 48], [55, 20], [110, 20], [127, 48]], sh(["#0a1c4c", "#102e74", "#17459c", "#2262c4", "#3e86e0", "#70b2f4", "#b8dcff"], (x, y) => 0.85 - (x - 38) / 130 - (y - 20) / 110 + (Math.abs((x + y) % 57 - 8) < 5 ? 0.22 : 0)));
    for (let i = 0; i <= 5; i++) line(55 + i * 11, 21, 38 + i * 17.8, 47, "#a9d4ff");
    for (const [y, a, b] of [[29, 50, 115], [38, 44, 121]]) line(a, y, b, y, "#a9d4ff");
    line(56, 21, 109, 21, "#e8f4ff", 2); line(39, 47, 126, 47, "#dfe8f4", 2);
  }, O);
  const gl = (t % 24) * 5;
  if (gl < 62) { line(48 + gl, 45, 63 + gl, 23, "#e8f6ff", 2); line(55 + gl, 45, 70 + gl, 23, "#a9d4ff"); }
  part(() => {
    rect(52, 96, 34, 19, sh(metal, lv(92, 30))); rect(55, 99, 28, 13, "#1c2a44");
    rect(58, 101, 18, 2, "#7fd8f0"); rect(58, 105, 22, 1, "#7fd8f0"); rect(58, 108, 13, 1, "#7fd8f0");
  }, O);
  const on = Math.floor(t / 4) % 2 === 0 || open > 0.5;
  part(() => { oval(103, 105, 9, 9, sh(metal, lb(103, 105, 9, 9))); }, O);
  part(() => { ball(103, 105, 6, 6, on ? green : ["#0c2c1c", "#144a30", "#1f6a44", "#2f8a5a"]); if (on) rect(100, 102, 2, 2, "#ffffff"); }, "#0c2c1c");
  if (on) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.39; line(103 + Math.cos(a) * 11, 105 + Math.sin(a) * 11, 103 + Math.cos(a) * 13, 105 + Math.sin(a) * 13, "#57e88a"); }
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
return smart_trash_compactor_hi;
},
function(){
const neon_rain_alley_hi = (() => {
// Pixel Grove #6227 ネオン雨のサイバー横丁　12fps・24コマ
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
  const a = [1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1][Math.floor(t / 2) % 12];
  const b = Math.floor(t / 6) % 2, O = "#08061a";
  const cyan = a ? ["#0f4a66", "#18809c", "#2cc4e0", "#6cf4ff", "#e4ffff"] : ["#0a2436", "#0f4a66", "#18607c", "#207a94", "#2a94ac"];
  const mag = b ? ["#4c1666", "#8a26a8", "#cc44e0", "#f482ff", "#ffe4ff"] : ["#2c0e42", "#4c1666", "#6e2088", "#9230a8", "#b648c4"];
  stamp(keep("street", () => {
    part(() => {
      rect(22, 16, 121, 132, sh(["#0c0a22", "#141034", "#1e1848", "#2a2260", "#3c2e76", "#55408c"], (x, y) => clamp((y - 16) / 110 - Math.abs(x - 82) / 220)));
      rect(70, 34, 25, 72, "#1a1540");
      rect(73, 28, 9, 6, "#1a1540"); rect(86, 22, 2, 12, "#1a1540");
      for (let y = 40; y < 98; y += 8) for (const x of [73, 80, 87]) if (hash(x, y) > 0.4) rect(x, y, 3, 4, hash(y, x) > 0.5 ? "#ffd27a" : "#6fc8ff");
      const wallL = tex(["#0e0b20", "#171230", "#221a40", "#2e2452", "#3c3064"], ld(22, 148, 60, 40), 0.3, 0.3);
      poly([[22, 16], [60, 42], [60, 106], [22, 148]], wallL);
      poly([[143, 16], [105, 42], [105, 106], [143, 148]], tex(["#0a0818", "#120e28", "#1c1636", "#281f48", "#352a5a"], ld(143, 148, 105, 40), 0.3, 0.3));
      for (let i = 0; i < 13; i++) { line(22, 24 + i * 10, 60, 45 + i * 4.8, "#0c0a1c"); line(143, 24 + i * 10, 105, 45 + i * 4.8, "#0c0a1c"); }
      line(60, 42, 60, 106, "#55408c"); line(105, 42, 105, 106, "#55408c");
      poly([[60, 106], [105, 106], [143, 148], [22, 148]], tex(["#10142a", "#1a2240", "#263258", "#354672", "#4a608c"], lv(106, 60), 0.35, 0.25));
      for (let r = 0; r < 6; r++) {
        const y = 108 + r * r * 0.9 + r * 3, half = 24 + (y - 106);
        line(82 - half, y, 82 + half, y, "#0e1226");
        for (let x = 82 - half + (r % 2) * 5; x < 82 + half; x += 9 + r * 2) line(x, y, x + (x - 82) * 0.1, Math.min(147, y + 3 + r * 2), "#0e1226");
      }
      trail([[23, 30], [50, 40], [82, 36], [115, 46], [142, 32]], "#0a0818");
    }, O, 2);
  }, null));
  part(() => {
    rect(27, 40, 22, 56, "#1c1238"); rect(29, 42, 18, 52, sh(cyan, (x) => 0.75 - Math.abs(x - 38) / 26));
    rect(32, 45, 12, 46, "#0f2440");
    for (let y = 49; y < 84; y += 13) { rect(34, y, 8, 2, cyan[4]); rect(37, y + 2, 2, 6, cyan[3]); rect(34, y + 7, 8, 2, cyan[4]); px(34, y + 4, cyan[3]); px(41, y + 4, cyan[3]); }
  }, O);
  part(() => { rect(110, 30, 27, 27, "#1c1238"); oval(123, 43, 11, 11, sh(mag, lb(123, 43, 12, 12))); oval(123, 43, 6, 6, "#1c1238"); oval(123, 43, 3, 3, mag[4]); }, O);
  part(() => { rect(108, 66, 21, 23, mag[1]); rect(110, 68, 17, 19, "#1c1238"); for (let i = 0; i < 4; i++) rect(112, 71 + i * 4, i % 2 ? 9 : 13, 2, mag[i % 2 ? 2 : 3]); }, O);
  part(() => { rect(62, 58, 9, 27, mag[0]); rect(64, 60, 5, 23, mag[2]); for (let y = 63; y < 81; y += 6) rect(65, y, 3, 3, mag[4]); }, O);
  for (let y = 110; y < 145; y += 2) {
    const w = Math.round(wave(t + y, 12) * 3), k = (y - 110) / 35;
    rect(30 + w + k * 10, y, 17 - (y % 5), 1, cyan[k < 0.5 ? 2 : 1]);
    rect(110 - w - k * 10, y, 19 - (y % 7), 1, mag[k < 0.5 ? 2 : 1]);
    if (y % 4 === 0) { rect(72 + w, y, 8, 1, mag[1]); rect(88 - w, y + 1, 5, 1, "#8a7ab0"); }
  }
  for (const [x, y, c] of [[38, 67, "#2cc4e0"], [123, 43, "#cc44e0"]]) for (let i = 0; i < 40; i++) { const an = hash(i, x) * TAU, r = 16 + hash(i, y) * 14; const qx = x + Math.cos(an) * r * 0.7, qy = y + Math.sin(an) * r; if (qx > 23 && qx < 142 && bay(Math.round(qx), Math.round(qy)) < 0.4 && (a || x > 80)) px(qx, qy, c); }
  for (let i = 0; i < 52; i++) {
    const x = 27 + Math.floor(hash(i, 3) * 113);
    const y = 18 + (Math.floor(hash(i, 7) * 120) + t * 5) % 120;
    const len = 4 + (i % 5);
    line(x, y, x - len / 3, y + len, i % 4 === 0 ? "#dcecff" : i % 4 < 3 ? "#7f9ad8" : "#566cb0");
  }
  for (let i = 0; i < 6; i++) { const p = ((t + i * 4) % 24) / 24, x = 34 + i * 19, y = 134 + (i % 3) * 4; if (p < 0.5) { px(x - p * 8, y, "#dcecff"); px(x + p * 8, y, "#dcecff"); px(x, y - p * 6, "#dcecff"); } }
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
return neon_rain_alley_hi;
},
function(){
const conveyor_lava_grate_hi = (() => {
// Pixel Grove #6228 溶岩上の金網足場　12fps・24コマ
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
  const ph = t / 24 * TAU, O = "#1a0c14";
  const lava = ["#4a0a10", "#73120f", "#a41f10", "#d03a10", "#ee6214", "#ff8c1e", "#ffb52c", "#ffde55", "#fff6b0"];
  part(() => { oval(82, 119, 65, 25, tex(["#1c0e14", "#341820", "#4e2428", "#6c342c"], lb(82, 112, 70, 32), 0.5, 0.18)); }, O);
  part(() => {
    oval(82, 116, 59, 19, (x, y) => {
      const v = 0.5 + 0.2 * Math.sin(x * 0.14 + ph + Math.sin(y * 0.2) * 2) + 0.18 * Math.sin(y * 0.34 - ph + x * 0.06) + (noise(x * 0.16, y * 0.3) - 0.5) * 0.55 + (y - 116) / 140;
      return lava[clamp(Math.floor(v * 9 + (bay(x, y) - 0.5) * 0.8), 1, 8)];
    });
  }, "#4a0a10");
  for (let i = 0; i < 6; i++) {
    const p = ((t + i * 4) % 24) / 24, x = 36 + i * 18, y = 122 + (i % 2) * 7, r = 2 + p * 5;
    part(() => { ball(x, y, r, r * 0.65, p > 0.6 ? lava.slice(5) : lava.slice(3, 8)); if (p > 0.75) oval(x, y, r * 0.5, r * 0.3, "#a41f10"); }, "#a41f10");
  }
  const iron = ["#0e0a12", "#1a1520", "#282230", "#383042", "#4c4258", "#665a74", "#8a7c98", "#b4a6c0"];
  stamp(keep("grate", () => {
    for (const x of [23, 127]) part(() => { tube(x, 83, 15, 36, iron.slice(0, 7)); rect(x - 2, 115, 19, 6, iron[2]); rect(x - 2, 115, 19, 1, iron[5]); oval(x + 7, 96, 2, 2, iron[6]); oval(x + 7, 108, 2, 2, iron[6]); }, O);
    part(() => {
      poly([[18, 80], [48, 52], [148, 52], [118, 80]], iron[2]);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) {
        const y = 55 + r * 8, x = 45 + c * 12.5 - r * 8.5;
        poly([[x + 6, y], [x + 14, y], [x + 8, y + 5], [x, y + 5]], sh(lava.slice(2, 8), (i, j) => 0.45 + 0.4 * noise(i * 0.2, j * 0.3) + 0.15 * (r / 2)));
        line(x + 6, y - 1, x + 14, y - 1, iron[6]); line(x + 6, y, x, y + 5, iron[0]);
        line(x + 14, y + 1, x + 9, y + 5, "#ffb52c");
      }
      line(48, 52, 147, 52, iron[7]); line(18, 80, 48, 52, iron[6]);
      rect(18, 81, 101, 13, tex(iron.slice(1, 6), lv(78, 20), 0.25, 0.35));
      line(19, 81, 118, 81, iron[7]); line(19, 93, 118, 93, "#c2451c"); line(19, 92, 118, 92, "#73281c");
      poly([[119, 81], [149, 53], [149, 63], [119, 94]], sh(iron.slice(0, 4), ld(118, 80, 150, 60)));
      line(119, 81, 148, 53, iron[5]);
      for (let x = 25; x < 118; x += 15) { ball(x, 87, 3, 3, iron.slice(2, 8)); px(x + 2, 89, iron[0]); }
    }, O);
  }, null));
  for (let i = 0; i < 20; i++) {
    const p = ((t + Math.floor(hash(i, 1) * 24)) % 24) / 24;
    const x = 26 + i * 6 + Math.round(wave(p, 1, i) * 4), y = 73 - p * 55;
    const r = p < 0.35 ? 1.8 : p < 0.7 ? 1.1 : 0.4;
    oval(x, y, r, r, p < 0.25 ? "#fff6b0" : p < 0.5 ? "#ffb52c" : p < 0.75 ? "#ee6214" : "#a41f10");
    if (p < 0.4) { px(x, y + 3, "#d03a10"); px(x, y + 4, "#a41f10"); }
  }
  for (const x0 of [46, 80, 116]) for (let y = 20; y < 49; y++) if ((y + t) % 8 < 5) { const x = x0 + Math.round(Math.sin((y + t) * TAU / 16) * 4); px(x, y, y < 32 ? "#e8b8a0" : "#e89070"); px(x + 1, y, "#f0c8b0"); }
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
return conveyor_lava_grate_hi;
},
function(){
const fur_earflap_hat_hi = (() => {
// Pixel Grove #6229 耳当て付き防寒帽　12fps・36コマ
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
  const s = wave(t, 36), O = "#2a1420";
  const red = ["#4a0c18", "#6e1322", "#92202c", "#b83038", "#d84648", "#f06a60"];
  const dk = ["#100a12", "#1c121c", "#2a1a24", "#3a2430", "#4e323c", "#64424a"];
  const fur = ["#7c708c", "#a498b0", "#c8bed0", "#e4dde6", "#f6f2f4", "#fffdf8"];
  const plaid = (lf) => (x, y) => {
    const a = Math.floor((x + 3) / 12) % 2, b = Math.floor((y + 6) / 12) % 2;
    const v = clamp(lf(x, y) + ((x + y) % 4 === 0 ? -0.12 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14);
    const i = clamp(Math.floor(v * 6 + (bay(x, y) - 0.5) * 0.6), 0, 5);
    if ((x + 3) % 24 === 6 || (y + 6) % 24 === 6) return "#e8c890";
    return a && b ? dk[i] : a || b ? red[Math.max(0, i - 2)] : red[i];
  };
  const fluff = (cx, cy, rx, ry, seed, n) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (hash(i, seed) - 0.5) * 2 * rx, y = cy + (hash(i, seed + 1) - 0.5) * 2 * ry;
      if (g[Math.round(y) * N + Math.round(x)]) { const up = y < cy; trail([[x, y], [x + 1, y + 1], [x + 3, y + 1]], up ? fur[5] : fur[1]); }
    }
  };
  for (const side of [-1, 1]) {
    const dx = Math.round(s * 4), lift = Math.round(Math.abs(s) * (s * side > 0 ? 5 : 0));
    const x = 82 + side * 46;
    part(() => { poly([[x - 17, 73], [x + 17, 73], [x + 15 + dx, 107 - lift], [x + dx, 120 - lift], [x - 15 + dx, 107 - lift]], plaid(lc(x - 17, 35))); }, O);
    part(() => { oval(x + dx, 98 - lift, 11, 15, tex(fur, lb(x + dx, 98 - lift, 13, 17), 0.3, 0.3)); fluff(x + dx, 98 - lift, 10, 13, side + 9, 24); }, "#5a4460");
    const bx = x + Math.round(s * 10), by = 137 - lift;
    line(x + dx, 118 - lift, bx, by - 6, "#3a1c28", 4); line(x + dx - 1, 118 - lift, bx - 1, by - 7, "#b83038");
    part(() => {
      oval(bx, by, 9, 9, tex(fur, lb(bx, by, 10, 10), 0.35, 0.4));
      for (let i = 0; i < 16; i++) { const a = i * TAU / 16; line(bx + Math.cos(a) * 8, by + Math.sin(a) * 8, bx + Math.cos(a + 0.2) * 11, by + Math.sin(a + 0.2) * 11, Math.sin(a) < 0 ? fur[4] : fur[2]); }
    }, "#5a4460");
  }
  stamp(keep("crown", () => {
    part(() => { oval(82, 71, 48, 46, plaid(lb(82, 71, 52, 50))); }, O);
    for (let a = 3.5; a < 4.5; a += 0.03) px(82 + Math.cos(a) * 43, 71 + Math.sin(a) * 41, "#ff9a88");
    trail([[82, 26], [78, 44], [78, 68]], "#4a0c18"); trail([[83, 26], [79, 44], [79, 68]], "#f06a60");
  }, null));
  part(() => { oval(82, 24, 11, 9, tex(fur, lb(82, 24, 12, 10), 0.35, 0.4)); fluff(82, 24, 10, 8, 31, 18); }, O);
  stamp(keep("brim", () => {
    part(() => {
      const f = tex(fur, lb(82, 72, 58, 20), 0.3, 0.25);
      for (let i = 0; i < 11; i++) oval(37 + i * 9, 77 + (i % 2) * 3, 8, 13, f);
      fluff(82, 77, 52, 13, 41, 190);
    }, "#5a4460");
  }, null));
  if (t % 18 < 6) spark(56, 36, t % 18 < 3 ? 3 : 2, "#ffd8c0");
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
return fur_earflap_hat_hi;
},
function(){
const blue_hawaii_soda_hi = (() => {
// Pixel Grove #6230 南国ブルーソーダ　12fps・36コマ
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
  const s = wave(t, 36), O = "#0c2c50";
  const soda = ["#06327c", "#08489c", "#0a62bc", "#0c80d4", "#12a0e8", "#28bef4", "#54d8fa", "#92ecff", "#d0faff"];
  part(() => {
    poly([[44, 54], [118, 54], [102, 132], [60, 132]], sh(soda, (x, y) => clamp(0.82 - (y - 58) / 120 - Math.abs(x - 72) / 150 + (noise(x * 0.12, y * 0.08 + t / 9) - 0.5) * 0.2)));
    rect(44, 54, 75, 5, sh(["#7ccce8", "#b8ecfa", "#e8fcff"], lc(44, 75)));
    rect(45, 59, 73, 2, "#d0faff");
  }, O);
  line(47, 55, 115, 55, "#ffffff");
  part(() => { tube(76, 134, 11, 10, ["#4a7c9c", "#7cb0cc", "#b4dcee", "#eafaff"]); }, O);
  part(() => { oval(81, 146, 26, 6, sh(["#5a90b0", "#8cc0da", "#bce2f2", "#eafaff", "#ffffff"], ld(60, 140, 102, 152))); oval(81, 144, 16, 3, "#cdeefa"); }, O);
  for (const [x, y, ang] of [[58, 65, 0.25], [84, 72, -0.35], [70, 89, 0.15]]) {
    const yy = y + Math.round(wave(t, 36, x) * 2);
    const q = [[x, yy], [x + 19, yy], [x + 19, yy + 18], [x, yy + 18]].map(p => rot(p[0], p[1], x + 10, yy + 9, ang));
    poly(q, sh(soda.slice(4), ld(x + 2, yy + 2, x + 18, yy + 18)));
    trail([...q, q[0]], "#e8fdff");
    trail([q[0], q[1]], "#ffffff", 2); line(q[0][0] + 4, q[0][1] + 5, q[0][0] + 4, q[0][1] + 11, "#ffffff", 2);
    trail([q[1], q[2], q[3]], "#0c80d4");
  }
  for (let i = 0; i < 26; i++) {
    const p = ((t + i * 7) % 36) / 36, x = 61 + (i * 11) % 40 + Math.round(wave(p, 0.5, i) * 2), y = 127 - p * 65;
    const r = i % 5 === 0 ? 2.6 : i % 2 ? 1.5 : 0.6;
    oval(x, y, r, r, "#d0faff"); if (r > 2) { oval(x + 0.6, y + 0.6, r - 1.4, r - 1.4, "#54d8fa"); px(x - 1, y - 1, "#ffffff"); }
  }
  line(52, 64, 64, 124, "#92ecff", 3); line(52, 64, 58, 94, "#ffffff", 2); line(111, 62, 101, 118, "#54d8fa", 2);
  part(() => {
    oval(44, 50, 24, 24, sh(["#c89408", "#f0bc10", "#ffd828", "#ffee60"], lb(44, 50, 26, 26)));
    oval(44, 50, 20, 20, "#fffbe0");
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9;
      poly([[44 + Math.cos(a) * 3, 50 + Math.sin(a) * 3], [44 + Math.cos(a + 0.09) * 17.5, 50 + Math.sin(a + 0.09) * 17.5], [44 + Math.cos(a + 0.35) * 18.5, 50 + Math.sin(a + 0.35) * 18.5], [44 + Math.cos(a + 0.6) * 17.5, 50 + Math.sin(a + 0.6) * 17.5]], tex(["#f0c418", "#ffdc34", "#ffec6c", "#fff8b0"], ld(30, 36, 60, 66), 0.4, 0.45));
    }
    oval(44, 50, 3, 3, "#fffbe0");
  }, "#8a5c04");
  trail([[88, 42], [90, 30], [97, 21], [103, 19]], "#2c5014", 3); trail([[88, 40], [90, 30], [97, 22]], "#7cb83c");
  part(() => { ball(86, 47, 11, 11, ["#4c0414", "#74081e", "#a41028", "#d01c38", "#ee3c50", "#ff7c84"]); oval(82, 43, 3, 2.5, "#ffc0c4"); px(81, 42, "#ffffff"); }, "#380410");
  const tx = 123 + Math.round(s * 7);
  line(101, 76, tx, 32, "#6a4418", 4); line(101, 75, tx, 33, "#e0b060");
  part(() => {
    const pts = [[tx - 25, 40], [tx - 19, 24], [tx - 8, 15], [tx + 3, 12], [tx + 15, 19], [tx + 22, 30], [tx + 23, 45]];
    for (let i = 0; i < 6; i++) {
      poly([[tx, 13], pts[i], pts[i + 1]], sh(i % 2 ? ["#b8245c", "#e83c78", "#ff6c98", "#ffa8c0"] : ["#d89008", "#f8b818", "#ffd840", "#fff088"], ld(tx - 14, 10, tx + 18, 48)));
      line(tx, 13, pts[i + 1][0], pts[i + 1][1], "#7a2040");
    }
    oval(tx, 9, 2.5, 3, "#ff6c98");
  }, "#4c1428");
  if (t % 18 < 8) spark(108, 60, t % 18 < 4 ? 4 : 2, "#ffffff");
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
return blue_hawaii_soda_hi;
}
]);
