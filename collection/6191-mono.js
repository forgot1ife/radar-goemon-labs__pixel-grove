window.pixelBatch("6191-mono",[
function(){
const folding_scissors_mono = (() => {
// Pixel Grove s4 6176-6200　#6191 折りたたみ携帯はさみ　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}

const paint = (() => {
const half = (s, open, u) => {
  const ox = 78, oy = 73;
  const len = 20 + 40 * u;
  const dx = Math.sin(s * open), dy = -Math.cos(open);
  const tx = ox + dx * len, ty = oy + dy * len;
  const lx = ox + (s * 32) * (1 - u) - s * (Math.sin(open) * 38 + 14) * u;
  const ly = oy + 12 * (1 - u) + 44 * u;
  part(K, () => poly([[ox - 8, oy + 3], [tx, ty], [ox + s * 8, oy - 2], [ox + 8, oy + 3]], s < 0 ? T(0.03) : T(0.28)), 2);
  line(ox, oy - 4, tx, ty + 3, K);
  line(ox - 3, oy - 3, tx - 1, ty + 4, W, 2);
  part(K, () => trail([[ox, oy], [ox + (lx - ox) * 0.55, oy + (ly - oy) * 0.4], [lx, ly - 16 * u]], s < 0 ? T(0.2) : T(0.5), 8), 2, W);
  part(K, () => {
    oval(lx, ly, 19, 19, ballT(lx - 7, ly - 7, 26, 26, 0, 0.92));
    oval(lx, ly, 10, 10, "");
  }, 2);
  arc(lx, ly, 10, 10, 0, TAU, K, 2);
  arc(lx, ly, 15, 15, 3.4, 4.7, W, 3);
};
return f => {
  const t = (f + 16) % 48;
  const u = t < 6 ? 0 : t < 14 ? ease(t, 6, 14) : t < 40 ? 1 : 1 - ease(t, 40, 47);
  let open = 0.05;
  if (t >= 14 && t < 19) open = 0.05 + ease(t, 14, 18) * 0.55;
  else if (t >= 19 && t < 34) open = [0.6, 0.45, 0.08, 0.02, 0.08, 0.3, 0.5, 0.6][(t - 19) % 8];
  else if (t >= 34 && t < 40) open = 0.6 - ease(t, 34, 39) * 0.55;
  half(1, open * u, u);
  half(-1, open * u, u);
  part(K, () => oval(78, 73, 7, 7, ballT(76, 71, 9, 9)), 2, W);
  line(75, 73, 81, 73, K); line(78, 70, 78, 76, K);
  if (t >= 21 && t < 25 || t >= 29 && t < 33) {
    part(K, () => spark(78, 19, t % 8 < 6 ? 8 : 4, W, W), 1);
    line(52, 29, 62, 35, K, 2); line(104, 29, 94, 35, K, 2);
  }
  if (t >= 6 && t < 14) { arc(78, 76, 63, 58, 3.5 + t * 0.12, 4.1 + t * 0.12, K, 2); arc(78, 76, 63, 58, 0.4 + t * 0.12, 1 + t * 0.12, K, 2); }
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
return folding_scissors_mono;
},
function(){
const modular_cube_shelf_mono = (() => {
// Pixel Grove s4 6176-6200　#6192 組替えキューブ収納　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}
// 斜線の版画調。(x*a + y*b) を p ごとに w 本ぶん黒
function hatch(a, b, p, w = 1, bg) {
  return (x, y) => ((((x * a + y * b) % p) + p) % p < w ? K : bg === undefined ? W : bg);
}

const paint = (() => {
const cube = (x, y, wood, back) => {
  part(K, () => rect(x, y, 37, 37, wood ? ((xx, yy) => ((((yy + Math.sin(xx / 8) * 2.5) | 0) % 5 === 0 && hash(xx >> 3, yy) > 0.2) || bay(xx, yy) < 0.22 ? K : W)) : T(0.04)), 2);
  rect(x + 4, y + 4, 29, 29, K);
  rect(x + 5, y + 5, 27, 27, back);
  poly([[x + 5, y + 5], [x + 32, y + 5], [x + 26, y + 10], [x + 10, y + 10]], T(0.85));
  poly([[x + 5, y + 5], [x + 10, y + 10], [x + 10, y + 27], [x + 5, y + 32]], T(0.65));
  poly([[x + 5, y + 32], [x + 10, y + 27], [x + 32, y + 27], [x + 32, y + 32]], T(0.1));
  for (const [dx, dy] of [[2, 2], [34, 2], [2, 34], [34, 34]]) px(x + dx, y + dy, K);
};
const shelf = bake(() => {
  cube(23, 100, false, T(0.35));
  cube(60, 100, true, T(0.55));
  cube(97, 100, false, T(0.35));
  cube(60, 63, false, T(0.35));
  cube(97, 63, true, T(0.55));
  cube(97, 26, false, T(0.35));
  [[31, 112, 6, 0.85], [38, 116, 5, 0.3], [44, 110, 7, 0.6]].forEach(([x, y, w, d]) => part(K, () => { rect(x, y, w, 132 - y, T(d)); rect(x, y + 4, w, 2, W); }, 2));
  part(K, () => { oval(78, 126, 10, 7, ballT(74, 122, 13, 10, 0, 0.6)); rect(75, 111, 7, 9, bandT(78, 4, 0, 0.6)); rect(73, 109, 11, 3, W); }, 2);
  part(K, () => poly([[106, 120], [125, 120], [122, 132], [109, 132]], hatch(1, 1, 4, 2)), 2);
  part(K, () => { oval(110, 113, 4, 7, T(0.25)); oval(121, 113, 4, 7, T(0.55)); oval(115, 108, 4, 8, T(0.05)); }, 2);
  line(115, 110, 115, 120, K);
  part(K, () => oval(115, 84, 11, 11, (x, y) => (Math.abs(Math.hypot(x - 108, y - 90) % 6) < 1.5 ? K : ballT(111, 80, 14, 14, 0, 0.7)(x, y))), 2);
  part(K, () => { poly([[115, 37], [123, 47], [115, 57], [107, 47]], T(0.1)); poly([[115, 37], [123, 47], [115, 47]], T(0.5)); poly([[115, 47], [123, 47], [115, 57]], T(0.8)); }, 2);
});
return f => {
  const t = f % 48;
  const o = t < 8 ? 0 : t < 18 ? ease(t, 8, 18) : t < 30 ? 1 : 1 - ease(t, 30, 40);
  stamp(shelf);
  const d = Math.round(o * 16);
  const x = 64 - d, y = 67 + d;
  if (d) {
    part(K, () => {
      poly([[x, y], [64, 67], [93, 67], [x + 29, y]], T(0.15));
      poly([[x + 29, y], [93, 67], [93, 96], [x + 29, y + 29]], T(0.8));
    }, 2);
    part(K, () => poly([[x + 4, y - 2], [66, 70], [89, 70], [x + 26, y - 2]], T(0.9)), 1);
  }
  part(K, () => rect(x, y, 29, 29, (xx, yy) => (bay(xx, yy) < 0.5 + (yy - y) / 90 ? K : W)), 2, W);
  part(K, () => rect(x + 8, y + 11, 13, 7, W), 2);
  rect(x + 11, y + 14, 7, 2, K);
  if (t >= 18 && t < 28) part(K, () => spark(x - 7, y - 4, t < 20 || t > 25 ? 4 : 7, W, W), 1);
  if (t % 24 < 10) part(K, () => spark(44, 52, t % 24 < 3 || t % 24 > 6 ? 3 : 6, W, W), 1);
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
return modular_cube_shelf_mono;
},
function(){
const seismic_wave_model_mono = (() => {
// Pixel Grove s4 6176-6200　#6193 ばねの地震波模型　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}

const paint = (() => {
const stand = bake(() => {
  part(K, () => rect(18, 108, 120, 17, (x, y) => (y < 111 ? W : (((y + Math.sin(x / 11) * 2) | 0) % 4 === 0 && hash(x >> 3, y) > 0.2) || bay(x, y) < (y - 108) / 24 ? K : W)), 2);
  for (let x = 30; x < 130; x += 12) line(x, 112, x, (x - 30) % 24 ? 116 : 120, K, 2);
  for (const x of [18, 126]) {
    part(K, () => rect(x, 43, 12, 66, bandT(x + 6, 7, 0.1, 0.95)), 2);
    part(K, () => oval(x + 6, 40, 8, 8, ballT(x + 3, 37, 11, 11)), 2, W);
    part(K, () => rect(x - 3, 108, 18, 4, T(0.4)), 1);
  }
});
return f => {
  const t = f % 32;
  const p = t < 16 ? t / 16 : (32 - t) / 16;
  stamp(stand);
  const n = 13, pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const e = (u - p) / 0.19;
    const shift = -e * Math.exp(-e * e) * 15 * Math.min(1, Math.min(u, 1 - u) * 7);
    pts.push([37 + u * 82 + shift, Math.abs(e) < 0.9]);
  }
  for (let i = 0; i < n - 1; i++) line(pts[i][0] + 3, 53, pts[i + 1][0] - 3, 99, T(0.65), 2);
  pts.forEach(([x, hot]) => {
    part(K, () => arc(x, 76, 4, 23, -1.57, 1.57, hot ? T(0.0) : T(0.45), 4), 2);
    arc(x, 76, 4, 23, -1.1, -0.2, W, 2);
    if (hot) arc(x, 76, 4, 23, 0.2, 1.3, W, 2);
  });
  line(30, 76, pts[0][0], 53, K, 3);
  line(pts[n - 1][0] + 2, 99, 126, 76, K, 3);
  const mx = Math.round(37 + p * 82), dir = t < 16 ? 1 : -1;
  part(K, () => poly([[mx - 9, 19], [mx + 9, 19], [mx, 36]], ballT(mx - 4, 22, 14, 16, 0.2, 0.9)), 2, W);
  for (let k = 1; k <= 3; k++) { const ax = mx - dir * (k * 7 + 8); if (ax > 18 && ax < 134) rect(ax, 23, 5 - k, 3, K); }
  for (let k = -1; k <= 1; k++) line(mx + k * 7, 41, mx + k * 9, 47, K, 2);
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
return seismic_wave_model_mono;
},
function(){
const thermal_printer_pos_mono = (() => {
// Pixel Grove s4 6176-6200　#6194 小型レシート発行機　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}

const paint = (() => {
const body = bake(() => {
  part(K, () => {
    const c = (x, y) => (bay(x, y) < 0.6 + (x - 78) / 140 + (y - 110) / 90 ? K : W);
    rect(30, 94, 99, 38, c); rect(34, 90, 91, 48, c); rect(39, 85, 81, 18, c);
  }, 2, W);
  arc(78, 101, 45, 7, 3.4, 4.3, W, 2);
  part(K, () => rect(43, 87, 73, 7, K), 2, W);
  part(K, () => rect(41, 106, 52, 23, T(0.82)), 2);
  rect(42, 107, 50, 1, K);
  for (let y = 111; y < 126; y += 4) { rect(47, y, 38, 2, K); rect(47, y + 2, 38, 1, W); }
  part(K, () => oval(108, 121, 8, 8, ballT(105, 118, 11, 11, 0, 0.9)), 2, W);
  for (const x of [34, 124]) for (const y of [99, 132]) part(K, () => oval(x, y, 1, 1, W), 1);
});
return f => {
  const t = (f + 20) % 40;
  const cut = t >= 30;
  const h = cut ? 11 : Math.round(11 + Math.min(t, 28) / 28 * 63);
  stamp(body);
  const paper = (x0, y1, hh, dx) => {
    part(K, () => {
      rect(x0, y1 - hh, 57, hh, (x, y) => (x > x0 + 46 && bay(x, y) < (x - x0 - 44) / 24 ? K : W));
      for (let x = 0; x < 57; x++) rect(x0 + x, y1 - hh - 3 + Math.abs((x % 8) - 4) * 0.8, 1, 4, W);
    }, 2);
    for (let j = 8; j < hh - 3; j += 9) {
      const y = y1 - hh + j, k = (j / 9 | 0) % 4;
      if (k === 3) { rect(x0 + 8, y, 18, 3, K); rect(x0 + 34, y, 12, 3, K); }
      else {
        let prev = y;
        for (let x = 7; x < 50 - k * 7; x++) {
          const yy = y + Math.round(Math.sin((x + k * 3 + dx) / 2.2) * 2);
          line(x0 + x - 1, prev, x0 + x, yy, K);
          prev = yy;
        }
      }
    }
  };
  paper(51, 89, h, 0);
  if (cut) {
    const u = t - 30;
    if (u < 8) paper(Math.round(51 + Math.sin(u / 2.4) * 6 + u), 76 - u * 3, Math.max(14, 60 - u * 7), u);
    if (u < 3) { line(34, 80, 122, 80, K, 2); for (const x of [31, 126]) part(K, () => spark(x, 78, 8 - u * 2, W, W), 1); }
  }
  rect(43, 89, 73, 4, K);
  part(K, () => oval(112, 107, 3, 3, t % 8 < 4 || cut ? W : K), 2);
  if (!cut && t < 28 && t % 4 < 2) for (const [a, b, c, d] of [[18, 80, 25, 84], [15, 96, 23, 96], [138, 80, 131, 84], [141, 96, 133, 96]]) line(a, b, c, d, K, 2);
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
return thermal_printer_pos_mono;
},
function(){
const public_clock_pillar_mono = (() => {
// Pixel Grove s4 6176-6200　#6195 駅前の四面時計柱　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}

const paint = (() => {
const tower = bake(() => {
  part(K, () => rect(50, 133, 57, 7, bandT(78, 29, 0.2, 0.95)), 2, W);
  part(K, () => rect(57, 122, 43, 12, bandT(78, 22, 0.1, 0.95)), 2, W);
  part(K, () => rect(66, 85, 25, 37, bandT(78, 13, 0.1, 0.98)), 2);
  for (const x of [71, 78, 85]) { rect(x, 90, 2, 27, K); rect(x + 2, 90, 1, 27, W); }
  for (const y of [83, 114]) part(K, () => rect(61, y, 35, 7, bandT(78, 18, 0, 0.8)), 2, W);
  part(K, () => oval(78, 52, 35, 35, ballT(66, 40, 50, 50, 0.15, 0.95)), 2, W);
  part(K, () => oval(78, 52, 28, 28, T(0.45)), 2, W);
  part(K, () => oval(78, 52, 25, 25, ballT(70, 44, 45, 45, 0, 0.18)), 2);
  for (let i = 0; i < 60; i++) {
    const a = i * TAU / 60, r = i % 15 === 0 ? 18 : i % 5 === 0 ? 20 : 23;
    if (i % 5 === 0 || i % 1 === 0) line(78 + Math.sin(a) * r, 52 - Math.cos(a) * r, 78 + Math.sin(a) * 23, 52 - Math.cos(a) * 23, K, i % 15 === 0 ? 2 : 1);
  }
  part(K, () => rect(73, 17, 11, 3, T(0.5)), 1);
  for (const s of [-1, 1]) {
    part(K, () => trail([[78 + s * 13, 88], [78 + s * 30, 86], [78 + s * 42, 78], [78 + s * 42, 72]], T(0.75), 5), 2);
    arc(78 + s * 30, 95, 8, 8, s < 0 ? 4 : -0.8, s < 0 ? 5.6 : 0.8, K, 2);
  }
});
return f => {
  const t = f % 48;
  stamp(tower);
  const on = t % 24 < 12;
  const lamp = (x, y, r, lit) => {
    part(K, () => oval(x, y, r, r, lit ? ballT(x - 2, y - 2, r + 5, r + 5, 0, 0.2) : T(0.7)), 2, W);
    if (lit) for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + Math.PI / 8;
      if (Math.sin(a) < 0.95) line(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7), K, 2);
    }
  };
  lamp(78, 14, 4, on);
  for (const s of [-1, 1]) {
    lamp(78 + s * 42, 68, 7, !on);
    part(K, () => rect(78 + s * 42 - 5, 59, 11, 4, T(0.6)), 2);
  }
  const m = t / 48 * TAU, h = 5.3 + t / 48 * TAU / 12;
  part(W, () => line(78, 52, 78 + Math.sin(h) * 12, 52 - Math.cos(h) * 12, K, 4), 1);
  part(W, () => line(78, 52, 78 + Math.sin(m) * 20, 52 - Math.cos(m) * 20, K, 2), 1);
  part(K, () => oval(78, 52, 3, 3, W), 2);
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
return public_clock_pillar_mono;
},
function(){
const alpine_train_viaduct_mono = (() => {
// Pixel Grove s4 6176-6200　#6196 アルプスの石橋列車　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}

const paint = (() => {
const clip = c => (x, y) => (x < 15 || x > 141 ? null : typeof c === "function" ? c(x, y) : c);
const sky = (x, y) => (bay(x, y) < Math.max(0, 0.5 - (y - 20) / 110) ? K : W);
const scene = bake(() => {
  part(K, () => { rect(13, 24, 131, 110, sky); rect(18, 19, 121, 120, sky); }, 2);
  const peak = (cx, top, w, tone) => {
    poly([[cx - w, 104], [cx, top], [cx + w, 104]], clip(W));
    poly([[cx, top], [cx + w, 104], [cx + w * 0.15, 104]], clip(T(tone)));
    const h = (104 - top) * 0.4;
    trail([[cx - w, 104], [cx, top], [cx + w, 104]], clip(K), 2);
    trail([[cx - w * 0.4, top + h], [cx - w * 0.2, top + h - 5], [cx - 2, top + h + 4], [cx + w * 0.15, top + h - 3], [cx + w * 0.4, top + h]], clip(K), 1);
    for (let k = 0; k < 14; k++) {
      const v = 0.45 + hash(k, cx) * 0.5, y = top + (104 - top) * v, x = cx - w * v * hash(cx, k) * 0.9;
      line(x, y, x - 4, y + 7, clip(K));
    }
  };
  peak(36, 46, 38, 0.55);
  peak(121, 39, 40, 0.55);
  peak(79, 28, 45, 0.45);
  for (let x = 15; x <= 141; x++) {
    const y = 120 + Math.round(Math.sin(x / 15) * 4);
    for (let yy = y; yy < 138; yy++) px(x, yy, bay(x, yy) < 0.35 + (yy - y) / 60 ? K : W);
    px(x, y, K);
  }
  for (const [x, y] of [[25, 129], [57, 132], [87, 128], [117, 131], [135, 127]]) {
    part(W, () => part(K, () => { poly([[x - 8, y + 7], [x, y - 8], [x + 8, y + 7]], T(0.8)); poly([[x - 6, y], [x, y - 13], [x + 6, y]], T(0.7)); }, 1), 1);
  }
  part(K, () => {
    rect(15, 93, 127, 7, W);
    rect(15, 100, 127, 30, (x, y) => (y % 7 === 0 || (x + ((y / 7) | 0) * 6) % 13 === 0 ? K : bay(x, y) < 0.18 ? K : W));
    for (const x of [40, 78, 116]) { oval(x, 119, 14, 13, ""); rect(x - 14, 119, 29, 13, ""); }
  }, 2);
  for (const x of [40, 78, 116]) {
    for (let y = 105; y < 131; y++) {
      for (let xx = x - 14; xx <= x + 14; xx++) {
        if (((xx - x) / 14.5) ** 2 + (Math.min(0, y - 119) / 13.5) ** 2 <= 1 && !g[y * N + xx]) px(xx, y, y > 121 + Math.sin(xx / 6) * 2 ? (bay(xx, y) < 0.6 ? K : W) : sky(xx, y));
      }
    }
    arc(x, 119, 17, 16, Math.PI, TAU, K, 2);
    for (let a = 3.4; a < 6.1; a += 0.38) line(x + Math.cos(a) * 15, 119 + Math.sin(a) * 14, x + Math.cos(a) * 19, 119 + Math.sin(a) * 18, K);
  }
  for (let x = 18; x < 142; x += 8) rect(x, 95, 2, 3, K);
});
return f => {
  const t = f % 48;
  stamp(scene);
  const x0 = (t * 3.4 + 76) % 163 - 32;
  for (let k = 0; k < 3; k++) {
    const x = Math.round(x0 - k * 34);
    part(K, () => {
      rect(x, 73, 31, 18, clip(T(0.72)));
      if (k === 0) poly([[x + 30, 73], [x + 39, 81], [x + 39, 90], [x + 30, 90]], clip(T(0.6)));
      rect(x + 2, 68, 26, 5, clip(W));
      rect(x, 86, 31, 2, clip(W));
    }, 2);
    for (let i = 0; i < 3; i++) { const xx = x + 3 + i * 9; rect(xx, 76, 7, 8, clip(K)); rect(xx + 1, 77, 5, 6, clip(W)); line(xx + 2, 81, xx + 4, 78, clip(K)); }
    for (const w of [6, 23]) { part(K, () => oval(x + w, 92, 3, 3, clip(K)), 1); px(x + w, 92, clip(W)); }
  }
  for (let k = 1; k <= 4; k++) {
    const sx = x0 + 20 - k * 16, sy = 63 - k * 6 + osc(t + k * 6, 12, 2);
    const r = 3 + k * 1.4;
    part(K, () => { oval(sx, sy, r, r * 0.75, clip(W)); oval(sx - r * 0.7, sy + 2, r * 0.6, r * 0.5, clip(W)); }, 1);
    arc(sx + 1, sy + 1, r * 0.6, r * 0.45, 0.2, 2, clip(K));
  }
  for (const [x, y, lag] of [[28, 33, 0], [130, 27, 24]]) {
    const u = (t + lag) % 48;
    if (u < 12) part(K, () => spark(x, y, u < 3 || u > 8 ? 3 : 6, W, W), 1);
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
return alpine_train_viaduct_mono;
},
function(){
const thorn_vine_ledge_mono = (() => {
// Pixel Grove s4 6176-6200　#6197 茨が這う崖の足場　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}

const paint = (() => {
const ledge = bake(() => {
  const rock = (x, y) => {
    const d = 0.18 + (y - 60) / 120 + (x - 78) / 260;
    return hash(x >> 1, y >> 1) > 0.87 || bay(x, y) < d ? K : W;
  };
  part(K, () => poly([[20, 62], [41, 55], [69, 60], [99, 52], [131, 60], [138, 76], [124, 92], [115, 120], [96, 125], [78, 141], [62, 122], [41, 113], [32, 92], [18, 78]], rock), 2);
  part(K, () => poly([[20, 62], [41, 55], [69, 60], [99, 52], [131, 60], [115, 70], [83, 72], [46, 69]], (x, y) => (hash(x, y) > 0.93 ? K : W)), 2);
  for (const c of [[[34, 78], [53, 90], [48, 108]], [[78, 72], [71, 99], [85, 113], [78, 132]], [[119, 72], [103, 90], [110, 108]], [[53, 90], [69, 86]], [[103, 90], [90, 87]], [[33, 95], [42, 98]]]) {
    trail(c, K, 2);
    trail(c.map(([x, y]) => [x + 3, y]), W);
  }
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(ledge);
  const vine = (pts, lag) => {
    const moved = pts.map(([x, y], i) => [x + (i % 2 ? Math.sin(ph + lag + i) * 2.5 : 0), y + Math.sin(ph + lag + i * 1.7) * 2.2]);
    part(W, () => part(K, () => trail(moved, T(0.8), 6), 1), 1);
    trail(moved.map(([x, y]) => [x - 1, y - 1]), W);
    for (let i = 1; i < moved.length; i++) {
      const [ax, ay] = moved[i - 1], [bx, by] = moved[i];
      for (const q of [0.35, 0.7]) {
        const mx = ax + (bx - ax) * q, my = ay + (by - ay) * q, s = (i + (q > 0.5 ? 1 : 0)) % 2 ? -1 : 1;
        part(W, () => part(K, () => poly([[mx - 3, my + s], [mx + s, my + s * 9], [mx + 3, my + s]], K), 0), 1);
      }
    }
  };
  vine([[25, 58], [41, 46], [57, 58], [75, 44], [93, 54], [110, 39], [126, 52], [131, 41]], 0);
  vine([[50, 58], [57, 76], [44, 89], [55, 104]], 2);
  vine([[105, 51], [96, 71], [110, 85], [99, 100], [103, 114]], 4);
  [[34, 51, -1], [64, 49, 1], [85, 49, -1], [119, 44, 1], [46, 87, -1], [112, 83, 1], [99, 108, -1], [53, 72, 1], [75, 46, 1]].forEach(([x, y, s], i) => {
    const sw = Math.sin(ph + i * 1.9) * 4;
    const tip = [x + s * 17, y - 9 + sw];
    part(K, () => poly([[x, y], [x + s * 4, y - 11 + sw * 0.5], [x + s * 11, y - 13 + sw * 0.8], tip, [x + s * 13, y + 1 + sw * 0.7], [x + s * 6, y + 3 + sw * 0.3]], i % 3 ? T(0.1) : T(0.45)), 2);
    line(x, y, tip[0] - s * 3, tip[1] + 2, K);
    for (const q of [0.35, 0.6]) line(x + (tip[0] - x) * q, y + (tip[1] - y) * q, x + (tip[0] - x) * q + s * 1, y + (tip[1] - y) * q - 5, K);
  });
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
return thorn_vine_ledge_mono;
},
function(){
const embroidered_apron_mono = (() => {
// Pixel Grove s4 6176-6200　#6198 花刺繍のカフェエプロン　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}

const paint = (() => {
const weave = (base) => (x, y) => {
  const d = base + Math.max(0, (x - 90) / 110) + Math.max(0, (y - 90) / 200);
  return (x % 4 === 0 && y % 4 === 0) || bay(x, y) < d - 0.05 ? K : W;
};
const flower = (x, y, dark) => {
  part(K, () => {
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; oval(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3, 3, dark ? T(0.72) : W); }
  }, 1);
  part(K, () => oval(x, y, 2, 2, dark ? W : K), 1);
};
const apron = bake(() => {
  part(K, () => {
    poly([[41, 43], [115, 43], [131, 126], [25, 126]], weave(0.06));
    for (let x = 31; x < 130; x += 12) oval(x, 126, 6, 7, weave(0.06));
  }, 2);
  for (const s of [-1, 1]) {
    trail([[78 + s * 21, 49], [78 + s * 30, 90], [78 + s * 37, 124]], K);
    trail([[78 + s * 24, 49], [78 + s * 34, 90], [78 + s * 43, 124]], W, 2);
  }
  for (let x = 30; x < 128; x += 6) line(x, 120, x + 3, 120, K, 2);
  part(K, () => rect(39, 31, 79, 16, (x, y) => (y < 35 ? W : bay(x, y) < (y - 33) / 22 ? K : W)), 2);
  for (let x = 43; x < 115; x += 6) { line(x, 36, x + 2, 36, K); line(x, 43, x + 2, 43, K); }
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  for (const s of [-1, 1]) {
    const a = Math.sin(ph + (s > 0 ? 1.6 : 0)) * 6;
    const x = 78 + s * 53 + a;
    part(K, () => trail([[78 + s * 39, 37], [78 + s * 52, 40], [78 + s * 55 + a * 0.4, 68], [x, 96]], T(0.18), 7), 2);
    part(K, () => rect(x - 5, 95, 11, 9, T(0.4)), 2);
    for (let k = -4; k <= 4; k += 2) line(x + k, 104, x + k + a * 0.2, 112, K);
  }
  stamp(apron);
  const w = Math.round(Math.sin(ph) * 2);
  part(K, () => poly([[48, 68 + w], [108, 68 - w], [106, 103], [97, 110], [59, 110], [50, 103]], weave(0.12)), 2, W);
  line(50, 74 + w, 106, 74 - w, K, 2);
  for (let x = 52; x < 106; x += 5) line(x, 79 + w * (78 - x) / 28, x + 2, 79 + w * (78 - x) / 28, K);
  trail([[78, 89], [77, 99], [79, 107]], K, 2);
  for (const s of [-1, 1]) part(K, () => poly([[78, 100], [78 + s * 7, 94], [78 + s * 12, 97], [78 + s * 6, 102]], T(0.45)), 1);
  flower(78, 88, true);
  flower(62, 94, false);
  flower(94, 92, false);
  flower(39, 108, true);
  flower(119, 108, false);
  flower(53, 56, false);
  for (const s of [-1, 1]) trail([[78 + s * 39, 111], [78 + s * 33, 117], [78 + s * 27, 115]], K, 2);
  for (const [x, y, lag] of [[24, 62, 0], [130, 20, 16]]) {
    const u = (t + lag) % 32;
    part(K, () => spark(x, y, u < 8 ? 6 : u < 12 ? 4 : 2, W, W), 1);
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
return embroidered_apron_mono;
},
function(){
const spiced_apple_cider_mono = (() => {
// Pixel Grove s4 6176-6200　#6199 シナモン林檎ホット酒　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}

const paint = (() => {
const cup = bake(() => {
  part(K, () => { oval(106, 98, 26, 26, ballT(100, 90, 34, 34, 0, 0.9)); oval(108, 98, 12, 12, ""); }, 2, W);
  part(K, () => { rect(31, 78, 77, 50, bandT(69, 40, 0, 0.92)); oval(69, 126, 38, 13, bandT(69, 40, 0, 0.92)); }, 2);
  for (const y of [102, 114]) arc(69, y - 8, 39, 11, 0.06, 3.08, K, 2);
  for (let x = 37; x < 104; x += 11) {
    const y = 103 + Math.sin((x - 31) / 77 * Math.PI) * 9;
    poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], K);
    px(x, y, W);
  }
  part(K, () => oval(69, 78, 38, 13, W), 2);
  part(K, () => oval(69, 78, 32, 9, (x, y) => (bay(x, y) < 0.75 - (y - 72) / 22 ? K : W)), 2);
  line(36, 90, 36, 118, W, 3);
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(cup);
  const bob = Math.round(Math.sin(ph) * 2);
  part(W, () => part(K, () => line(85, 80, 115, 30, (x, y) => (((x * 2 + y) % 9) < 3 ? K : bay(x, y) < 0.35 ? K : W), 10), 2), 1);
  trail([[83, 76], [113, 27]], K);
  part(K, () => oval(115, 29, 4, 4, W), 2);
  arc(115, 29, 2, 2, 0, 4.5, K);
  part(K, () => oval(41, 71 + bob, 18, 16, (x, y) => (bay(x, y) < 0.7 ? K : W)), 2, W);
  oval(41, 71 + bob, 14, 12, W);
  arc(41, 71 + bob, 11, 9, 0, TAU, K);
  for (const [dx, dy] of [[0, -5], [-5, 3], [5, 3], [-5, -2], [5, -2]]) {
    part(K, () => oval(41 + dx * 0.9, 71 + bob + dy * 0.9, 1, 2, K), 0);
  }
  oval(41, 71 + bob, 1, 1, K);
  const sx = 76, sy = 81 - bob;
  part(K, () => {
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.2;
      poly([[sx, sy - 2], [sx + Math.cos(a - 0.3) * 6, sy + Math.sin(a - 0.3) * 4], [sx + Math.cos(a) * 11, sy + Math.sin(a) * 7], [sx + Math.cos(a + 0.3) * 6, sy + Math.sin(a + 0.3) * 4]], T(0.55));
    }
  }, 1);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; px(sx + Math.cos(a) * 6, sy + Math.sin(a) * 3.6, W); }
  oval(sx, sy, 2, 1, W);
  arc(69, 78, 26, 7, 0.7, 1.4, W, 2);
  for (const [x0, lag] of [[47, 0], [66, 11], [88, 22]]) {
    const u = (t + lag) % 32;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const y = 52 - (u * 1.1 | 0) - k * 3 + (x0 === 88 ? -2 : 0);
      if (y > 11) pts.push([x0 + Math.sin((k * 3 + u * 0.6) / 5) * 5, y]);
    }
    trail(u > 24 ? pts.slice(0, 4) : pts, K, 2);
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
return spiced_apple_cider_mono;
},
function(){
const accordion_paper_dragon_mono = (() => {
// Pixel Grove s4 6176-6200　#6200 蛇腹の紙ドラゴン玩具　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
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
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
    else if (w === 2) rect(x - 0.5, y - 0.5, 2, 2, c);
    else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
  }
}
function trail(pts, c, w) {
  for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
}
function arc(cx, cy, rx, ry, a0, a1, c, w) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
  let x = cx + rx * Math.cos(a0), y = cy + ry * Math.sin(a0);
  for (let i = 1; i <= n; i++) {
    const a = a0 + (a1 - a0) * i / n;
    const u = cx + rx * Math.cos(a), v = cy + ry * Math.sin(a);
    line(x, y, u, v, c, w);
    x = u;
    y = v;
  }
}
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}
// 斜線の版画調。(x*a + y*b) を p ごとに w 本ぶん黒
function hatch(a, b, p, w = 1, bg) {
  return (x, y) => ((((x * a + y * b) % p) + p) % p < w ? K : bg === undefined ? W : bg);
}

const paint = (() => {
return f => {
  const t = f % 24, ph = t / 24 * TAU;
  const yAt = u => 74 + Math.sin(ph - u * 7) * 13 + Math.sin(ph) * (u - 0.5) * 9;
  for (const u of [0.1, 0.82]) {
    const x = 31 + u * 80, y = yAt(u), bx = x + (u < 0.5 ? 2 : -2);
    part(K, () => line(x, y, bx, 140, bandT(bx, 5, 0, 0.8), 5), 2);
    part(K, () => rect(bx - 4, 127, 9, 14, hatch(0, 1, 4, 2)), 2);
  }
  const n = 14;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), x = 31 + u * 76, y = yAt(u), h = 12 + Math.sin(u * 3) * 6;
    const nx = 31 + (i + 1) / (n - 1) * 76, ny = yAt((i + 1) / (n - 1));
    if (i % 2 === 0) part(K, () => poly([[x - 2, y - h - 1], [x + 4, y - h - 13], [x + 7, y - h - 1]], T(0.1)), 2);
    part(K, () => {
      poly([[x - 2, y - h], [nx + 2, ny - h - 2], [nx + 2, ny + h - 2], [x - 2, y + h]], i % 2 ? T(0.06) : T(0.62));
    }, 2);
    line(x + 3, y - h + 4, x + 3, y + h - 4, i % 2 ? K : W);
    arc(x + 2, y + h * 0.25, 4, 4, 0.3, 2.8, i % 2 ? K : W);
    arc(x + 2, y - h * 0.3, 4, 4, 0.3, 2.8, i % 2 ? K : W);
  }
  const ty = yAt(0);
  part(K, () => poly([[33, ty - 7], [15, ty - 22], [24, ty - 2], [13, ty + 19], [33, ty + 9]], T(0.15)), 2);
  for (const d of [-16, -7, 4, 14]) line(31, ty + d * 0.2, 19, ty + d, K);
  const hy = yAt(1) - 4;
  part(K, () => { poly([[103, hy - 18], [95, hy - 40], [106, hy - 29], [113, hy - 21]], T(0.1)); poly([[114, hy - 21], [116, hy - 40], [125, hy - 27], [121, hy - 16]], T(0.3)); }, 2);
  part(K, () => { oval(115, hy, 18, 20, ballT(108, hy - 9, 27, 27, 0.2, 0.95)); oval(126, hy + 4, 12, 9, ballT(122, hy, 17, 14, 0.1, 0.8)); }, 2, W);
  const jaw = 2 + Math.round((Math.sin(ph * 2) + 1) * 3.5);
  part(K, () => poly([[106, hy + 14], [136, hy + 12 + jaw], [127, hy + 19 + jaw], [108, hy + 23]], T(0.8)), 2, W);
  for (let x = 117; x < 137; x += 5) part(K, () => poly([[x, hy + 13], [x + 5, hy + 13], [x + 2, hy + 18]], W), 1);
  part(K, () => oval(112, hy - 7, 7, 7, W), 2);
  oval(113, hy - 7, 3, 4, K);
  rect(111, hy - 10, 2, 2, W);
  arc(112, hy - 9, 11, 9, 3.6, 5.6, K, 3);
  oval(133, hy, 2, 1.5, K);
  part(W, () => part(K, () => trail([[127, hy + 7], [138, hy + 17 + Math.sin(ph) * 4], [131, hy + 30 + Math.sin(ph) * 4]], K, 2), 0), 1);
  for (let k = 0; k < 5; k++) part(K, () => oval(99 - (k % 2) * 2, hy - 15 + k * 8, 5, 5, ballT(97, hy - 17 + k * 8, 7, 7, 0, 0.8)), 2, W);
  if (t % 12 < 8) {
    part(K, () => spark(45, 22, t % 12 < 2 || t % 12 > 5 ? 3 : 6, W, W), 1);
    part(K, () => spark(79, 128, t % 12 < 2 || t % 12 > 5 ? 6 : 3, W, W), 1);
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
return accordion_paper_dragon_mono;
}
]);
