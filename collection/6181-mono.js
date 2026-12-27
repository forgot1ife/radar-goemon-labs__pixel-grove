window.pixelBatch("6181-mono",[
function(){
const apothecary_scale_mono = (() => {
// Pixel Grove s4 6176-6200　#6181 真鍮の薬屋はかり　12fps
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
const post = bake(() => {
  part(K, () => oval(78, 132, 39, 9, ballT(68, 127, 46, 16, 0, 0.95)), 2, W);
  part(K, () => rect(60, 119, 37, 10, bandT(78, 19, 0, 0.95)), 2);
  part(K, () => rect(73, 36, 11, 86, bandT(78, 6, 0, 0.95)), 2);
  for (const [y, w] of [[48, 9], [53, 7], [82, 10], [108, 9], [116, 12]]) part(K, () => rect(78 - w, y, w * 2 + 1, 4, bandT(78, w)), 2, W);
  part(K, () => oval(78, 70, 8, 9, ballT(75, 67, 11, 12)), 2, W);
  part(K, () => { oval(78, 20, 6, 6, ballT(76, 18, 8, 8)); rect(76, 27, 5, 9, T(0.4)); poly([[78, 9], [81, 15], [75, 15]], W); }, 2);
});
return f => {
  const t = f % 48;
  const lift = Math.sin(t / 16 * TAU) * 11 * (1 - t / 56);
  stamp(post);
  const L = 34, R = 122;
  part(K, () => trail([[L, 38 + lift], [56, 35 + lift * 0.5], [78, 37], [100, 35 - lift * 0.5], [R, 38 - lift]], T(0.45), 6), 2, W);
  line(L, 37 + lift, R, 37 - lift, K);
  part(K, () => oval(78, 38, 7, 7, ballT(76, 36, 10, 10)), 2, W);
  oval(78, 38, 2, 2, K);
  [[L, 38 + lift], [R, 38 - lift]].forEach(([x, y0], i) => {
    const y = Math.round(y0), py = y + 54;
    part(K, () => oval(x, y, 4, 4, W), 2);
    rect(x - 1, y - 1, 2, 2, K);
    for (const s of [-1, 1]) {
      for (let k = 4; k < 52; k += 5) {
        const xx = x + s * k * 18 / 52, yy = y + k;
        arc(xx + s, yy + 1, 1.5, 3, 0, TAU, K);
      }
    }
    if (i === 0) {
      part(K, () => rect(x - 15, py - 16, 15, 18, bandT(x - 8, 8, 0, 0.95)), 2, W);
      part(K, () => rect(x - 10, py - 21, 5, 4, T(0.5)), 2);
      part(K, () => rect(x + 3, py - 9, 12, 11, bandT(x + 9, 6, 0, 0.95)), 2, W);
      part(K, () => rect(x + 7, py - 13, 4, 3, T(0.5)), 2);
      line(x - 14, py - 6, x - 2, py - 6, K);
    } else {
      line(x, py, x - 2, py - 24, K, 2);
      for (const [dx, dy, s] of [[-10, -6, -1], [9, -9, 1], [-7, -17, -1], [8, -20, 1], [-1, -26, -1], [-13, 0, -1], [13, -1, 1]]) {
        part(K, () => poly([[x + dx - s * 8, py + dy + 4], [x + dx - s * 2, py + dy - 4], [x + dx + s * 6, py + dy - 3], [x + dx + s * 1, py + dy + 3]], T(s < 0 ? 0.15 : 0.45)), 1);
        line(x + dx - s * 7, py + dy + 3, x + dx + s * 4, py + dy - 2, K);
      }
      for (const [dx, dy] of [[-3, -3], [5, -15], [-9, -11]]) part(K, () => oval(x + dx, py + dy, 2, 2, W), 1);
    }
    part(K, () => poly([[x - 21, py + 2], [x + 21, py + 2], [x + 13, py + 11], [x - 13, py + 11]], bandT(x, 22, 0, 0.95)), 2);
    part(K, () => rect(x - 22, py + 1, 45, 3, W), 1);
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
return apothecary_scale_mono;
},
function(){
const scroll_mimic_mono = (() => {
// Pixel Grove s4 6176-6200　#6182 巻物化けの小さな妖怪　12fps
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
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
function gradT(y0, y1, d0, d1) {
  return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) ? K : W;
}

const paint = (() => {
const roll = bake(() => {
  part(K, () => rect(32, 38, 94, 70, (x, y) => {
    const v = (y - 38) / 70;
    const d = v < 0.12 ? 0.35 - v * 2.5 : v < 0.62 ? 0 : (v - 0.62) * 1.9;
    return bay(x, y) < d || hash(x, y) > 0.975 ? K : W;
  }), 2);
  for (const x of [36, 108]) {
    part(K, () => rect(x, 38, 14, 70, (xx, y) => {
      const dia = (Math.abs((xx - x) - 7) + Math.abs(((y - 38) % 14) - 7));
      return dia === 6 || dia < 2 ? W : bay(xx, y) < 0.85 - (y < 50 ? 0.3 : 0) ? K : W;
    }), 2);
    rect(x - 3, 38, 2, 70, K);
    rect(x + 15, 38, 2, 70, K);
  }
  for (const x of [55, 102]) {
    for (let y = 48; y < 98; y += 7) {
      line(x - 2, y, x + 2, y + 1, K, 2);
      line(x + (hash(x, y) > 0.5 ? 2 : -2), y + 1, x, y + 4, K);
    }
  }
  part(K, () => rect(30, 35, 98, 6, gradT(35, 41, 0, 0.6)), 2);
  part(K, () => rect(30, 105, 98, 7, gradT(105, 112, 0.15, 0.8)), 2);
});
return f => {
  const t = (f + 12) % 32;
  const open = t < 8 ? ease(t, 2, 7) : t < 22 ? 1 : 1 - ease(t, 22, 27);
  for (const s of [-1, 1]) {
    const tw = (t + (s > 0 ? 5 : 0)) % 16;
    const lift = [0, -6, -9, -3, 2, 0, 0, 0, -4, -2, 0, 0, 0, 0, 0, 0][tw];
    const x = 79 + s * 54, y = 66 + lift;
    part(K, () => line(79 + s * 46, 72, x, y, T(0.65), 11), 2);
    part(K, () => oval(x + s * 3, y - 2, 7, 14, ballT(x + s * 2, y - 7, 11, 17, 0.05, 0.95)), 2, W);
    part(K, () => oval(x + s * 10, y - 2, 3, 7, W), 2);
    arc(x + s * 1, y - 2, 4, 14, 1.6, 4.7, W);
  }
  stamp(roll);
  for (const s of [-1, 1]) {
    const x = 79 + s * 15;
    part(K, () => oval(x, 55, 10, 10, W), 2);
    if (t === 14 || t === 15) { oval(x, 55, 10, 10, T(0.1)); arc(x, 54, 8, 4, 0.2, 2.95, K, 3); }
    else {
      arc(x, 55, 7, 7, 0, TAU, K);
      oval(x + (t < 16 ? 1 : -1), 55, 2, 7, K);
      rect(x - 4, 50, 3, 3, W);
    }
    line(x - 11 * s, 40, x + 8 * s, 44 - 3, K, 4);
  }
  const h = 3 + Math.round(open * 20);
  part(K, () => oval(79, 74 + h / 2, 28, h / 2 + 2, K), 2);
  for (let k = -24; k <= 18; k += 8) {
    part(K, () => poly([[79 + k, 71], [79 + k + 7, 71], [79 + k + 3, 79]], W), 1);
    if (h > 9) part(K, () => poly([[79 + k + 2, 77 + h], [79 + k + 9, 77 + h], [79 + k + 5, 70 + h]], W), 1);
  }
  const len = Math.round(open * 32), sway = osc(t, 16, 5);
  if (len > 2) {
    const ty = 74 + h - 7;
    part(K, () => {
      poly([[68, ty], [91, ty], [91 + sway, ty + len], [86 + sway, ty + len + 7], [73 + sway, ty + len + 7], [67 + sway, ty + len]], (x, y) => (bay(x, y) < 0.45 + (x - 79) / 60 ? K : W));
    }, 2);
    trail([[79, ty + 3], [79 + sway * 0.5, ty + len * 0.6], [80 + sway, ty + len]], K, 2);
    trail([[72, ty + 3], [72 + sway * 0.5, ty + len * 0.6]], W, 2);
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
return scroll_mimic_mono;
},
function(){
const street_cellist_mono = (() => {
// Pixel Grove s4 6176-6200　#6183 街角のチェロ奏者　12fps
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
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
const man = bake(() => {
  part(K, () => rect(26, 104, 56, 8, (x, y) => (y < 107 ? W : bay(x, y) < 0.55 ? K : W)), 2);
  part(K, () => { rect(30, 112, 5, 28, bandT(32, 3)); rect(72, 112, 5, 28, bandT(74, 3)); rect(32, 126, 44, 3, T(0.5)); }, 2);
  part(K, () => { poly([[40, 92], [60, 92], [50, 112], [48, 132], [34, 132], [36, 102]], hatch(1, 1, 4, 2)); poly([[76, 92], [100, 96], [118, 110], [121, 132], [108, 132], [104, 114], [76, 108]], hatch(1, -1, 4, 2)); }, 2);
  part(K, () => { oval(40, 136, 11, 5, T(0.85)); oval(114, 136, 12, 5, T(0.85)); }, 2, W);
  part(K, () => poly([[46, 49], [74, 49], [78, 62], [83, 102], [38, 102], [42, 66]], (x, y) => ((x * 2 + y) % 6 < 2 || bay(x, y) < (x - 60) / 40 ? K : bay(x, y) < 0.45 ? K : W)), 2, W);
  trail([[57, 62], [52, 80], [54, 101]], K, 2);
  for (let y = 66; y < 98; y += 9) part(K, () => oval(59, y, 1, 1, W), 1);
  part(K, () => oval(59, 30, 15, 17, ballT(54, 26, 21, 22, 0, 0.3)), 2);
  part(K, () => { oval(57, 16, 18, 8, T(0.85)); oval(43, 24, 5, 10, T(0.85)); poly([[62, 14], [76, 19], [74, 28]], T(0.85)); }, 2);
  for (let i = 0; i < 4; i++) arc(56, 19 + i, 15 - i, 6 - i, 3.5, 4.6 + i * 0.15, W);
  arc(52, 31, 3, 2, 3.4, 6, K); arc(65, 31, 3, 2, 3.4, 6, K);
  line(59, 33, 61, 37, K); arc(58, 39, 4, 2, 0.3, 2.8, K);
  for (const x of [48, 69]) { px(x, 37, K); px(x + 2, 37, K); px(x + 4, 37, K); }
  part(K, () => { poly([[43, 44], [75, 44], [73, 54], [45, 54]], hatch(1, 2, 5, 3)); poly([[46, 52], [57, 52], [49, 83], [37, 79]], hatch(2, -1, 5, 3)); }, 2);
  for (let x = 38; x < 50; x += 3) line(x, 80 + (x - 38) / 3, x - 1, 87 + (x - 38) / 3, K);
});
const cello = bake(() => {
  part(K, () => line(86, 84, 104, 28, K, 7), 2);
  line(85, 80, 102, 28, W);
  part(K, () => { oval(107, 24, 7, 7, ballT(105, 22, 9, 9, 0.2, 0.9)); rect(95, 20, 6, 3, K); rect(96, 30, 6, 3, K); rect(110, 33, 7, 3, K); }, 2);
  arc(107, 24, 3, 3, 0, 5, W);
  const grain = (x, y) => {
    const d = Math.hypot((x - 84) * 1.9, y - 100);
    return (((d + Math.sin(y / 7) * 3) | 0) % 6 === 0) || bay(x, y) < Math.max(0, (x - 84) / 48 + (y - 100) / 90) ? K : bay(x, y) < 0.14 ? K : W;
  };
  part(K, () => { oval(85, 84, 17, 17, grain); oval(82, 113, 24, 22, grain); oval(85, 98, 12, 9, grain); }, 2);
  oval(67, 98, 4, 7, ""); oval(103, 100, 4, 7, "");
  arc(67, 98, 5, 8, -1.4, 1.4, K, 2); arc(103, 100, 5, 8, 1.75, 4.55, K, 2);
  for (const [x, s] of [[71, 1], [95, -1]]) { trail([[x + s * 2, 99], [x - s, 107], [x + s, 116], [x - s * 2, 119]], K, 2); part(K, () => oval(x + s * 2, 99, 1, 1, K), 1); }
  part(K, () => poly([[79, 110], [87, 110], [90, 114], [76, 114]], W), 2);
  for (let i = 0; i < 4; i++) line(84 + i * 2, 72, 79 + i * 3, 122, i % 2 ? K : W);
  part(K, () => poly([[78, 121], [89, 121], [84, 133]], K), 1);
  line(83, 134, 82, 142, K, 2);
});
return f => {
  const t = f % 24, s = Math.sin(t / 24 * TAU);
  const bx = Math.round(s * 15);
  stamp(man);
  stamp(cello);
  part(K, () => trail([[72, 56], [93, 66], [98, 52]], T(0.75), 8), 2, W);
  part(K, () => oval(97, 50 + osc(t, 6, 2), 5, 6, W), 2);
  for (let k = -2; k <= 2; k += 2) line(95, 50 + k + osc(t, 6, 2), 100, 49 + k + osc(t, 6, 2), K);
  part(K, () => line(45 + bx, 105, 116 + bx, 93, T(0.6), 3), 1);
  line(47 + bx, 109, 115 + bx, 97, K);
  line(47 + bx, 108, 115 + bx, 96, W);
  part(K, () => trail([[47, 56], [30 + bx * 0.3, 79], [45 + bx, 102]], T(0.75), 9), 2, W);
  part(K, () => { oval(46 + bx, 103, 6, 5, W); }, 2);
  line(44 + bx, 101, 50 + bx, 103, K); line(43 + bx, 104, 49 + bx, 106, K);
  [[120, 76, 0], [128, 118, 12], [22, 56, 6]].forEach(([x, y, lag]) => {
    const u = (t + lag) % 24;
    if (u > 19) return;
    const nx = x + Math.round(Math.sin(u / 4) * 4), ny = y - (u * 1.8 | 0);
    part(W, () => part(K, () => { oval(nx, ny, 5, 3, K); line(nx + 4, ny, nx + 4, ny - 15, K, 2); trail([[nx + 5, ny - 14], [nx + 10, ny - 10], [nx + 10, ny - 5]], K, 2); }, 0), 1);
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
return street_cellist_mono;
},
function(){
const shield_verified_pulse_mono = (() => {
// Pixel Grove s4 6176-6200　#6184 認証済みの青い盾マーク　12fps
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
const outer = [[78, 14], [134, 35], [127, 100], [78, 141], [29, 100], [22, 35]];
const inner = [[78, 28], [120, 44], [115, 94], [78, 125], [41, 94], [36, 44]];
const plate = bake(() => {
  part(K, () => poly(outer, K), 2);
  const mid = [78, 78];
  const tones = [0.08, 0.6, 0.82, 0.55, 0.3, 0.04];
  for (let i = 0; i < 6; i++) {
    const a = outer[i], b = outer[(i + 1) % 6], c = inner[(i + 1) % 6], d = inner[i];
    const shrink = p => [mid[0] + (p[0] - mid[0]) * 0.94, mid[1] + (p[1] - mid[1]) * 0.94];
    part(K, () => poly([shrink(a), shrink(b), c, d], T(tones[i])), 1);
  }
  part(K, () => poly(inner, (x, y) => (x < 78 ? (bay(x, y) < 0.5 + (y - 80) / 200 ? K : W) : (bay(x, y) < 0.72 + (y - 80) / 200 ? K : W))), 2);
  line(78, 29, 78, 124, K);
  trail([[78, 31], [39, 46], [44, 92], [78, 121]], W);
});
return f => {
  const t = f % 36;
  stamp(plate);
  const pop = t >= 18 && t < 24 ? 3 : 0;
  part(K, () => {
    part(W, () => trail([[53, 74 - pop], [71, 94], [106, 56 - pop]], W, 14), 1);
  }, 3);
  trail([[53, 76], [71, 97], [105, 61]], T(0.3), 2);
  const s = t * 9 - 30;
  const inside = bake(() => poly(outer, W));
  for (let y = 14; y <= 141; y++) {
    for (let x = 22; x <= 134; x++) {
      const d = x + y * 0.6 - s;
      if (d < 0 || d >= 22 || !inside.d[y * N + x]) continue;
      if (d < 11 || (d > 16 && d < 20)) { if (bay(x, y) < (d < 3 || d > 8 ? 0.55 : 0.95)) px(x, y, W); }
    }
  }
  for (const [x, y, lag] of [[130, 22, 0], [22, 108, 12], [130, 120, 24]]) {
    const u = (t + lag) % 36;
    if (u < 12) part(K, () => spark(x, y, u < 3 || u > 8 ? 4 : 8, W, W), 1);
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
return shield_verified_pulse_mono;
},
function(){
const capybara_yuzu_bath_mono = (() => {
// Pixel Grove s4 6176-6200　#6185 ゆず風呂の丸いカピバラ　12fps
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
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
const fur = (cx, cy, rx, ry, extra = 0) => {
  const base = ballT(cx, cy, rx, ry, 0.08 + extra, 0.85);
  return (x, y) => (hash(x, (y >> 1) + x * 7) > 0.88 ? K : base(x, y));
};
const tub = bake(() => {
  part(K, () => { poly([[18, 105], [138, 105], [127, 137], [29, 137]], bandT(78, 62, 0.05, 0.9)); oval(78, 136, 49, 6, bandT(78, 62, 0.05, 0.9)); }, 2);
  for (let x = 34; x < 126; x += 13) line(x, 108, 78 + (x - 78) * 0.86, 141, K, 2);
  for (const y of [115, 130]) { const w = 61 - (y - 105) * 0.34; part(K, () => rect(78 - w, y, w * 2 + 1, 5, (x, yy) => (yy < y + 2 ? W : T(0.6)(x, yy))), 1); for (let x = 78 - w + 8; x < 78 + w; x += 18) rect(x, y + 1, 2, 2, K); }
  part(K, () => oval(78, 104, 61, 13, T(0.25)), 2, W);
  part(K, () => oval(78, 104, 54, 9, (x, y) => (Math.sin(x / 5 + Math.sin(y)) > 0.75 && y % 3 === 0 ? K : W)), 2);
});
const head = bake(() => {
  part(K, () => oval(78, 89, 35, 18, fur(68, 82, 44, 27, 0.08)), 2);
  part(K, () => { oval(78, 62, 30, 25, fur(68, 52, 42, 35)); oval(78, 76, 24, 18, fur(70, 68, 33, 26)); }, 2);
  part(K, () => oval(78, 81, 17, 12, fur(72, 74, 26, 20, 0.35)), 2, W);
  for (const s of [-1, 1]) {
    oval(78 + s * 8, 76, 3, 2, K);
    arc(78 + s * 17, 57, 7, 4, 0.2, 2.95, K, 2);
    for (let k = 0; k < 3; k++) line(78 + s * 22 + k * s * 3, 68, 78 + s * 20 + k * s * 3, 72, W);
  }
  line(78, 81, 78, 87, K, 2);
  trail([[69, 90], [74, 88], [78, 87], [82, 88], [87, 90]], K, 2);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) px(78 + s * (8 + k * 3), 83 + (k % 2) * 3, K);
});
return f => {
  const t = f % 48, bob = osc(t, 24, 2);
  stamp(tub);
  const tw = t >= 30 && t < 36 ? [4, 7, 0, 4, 7, 2][t - 30] : 0;
  for (const s of [-1, 1]) {
    const x = 78 + s * 26, y = 41 + bob + (s > 0 ? tw : 0);
    part(K, () => oval(x, y, 7, 9, fur(x - 2, y - 3, 10, 13, 0.2)), 2, W);
    oval(x, y + 2, 3, 5, K);
  }
  stamp(head, 0, bob);
  part(K, () => oval(78, 28 + bob, 14, 12, (x, y) => (hash(x, y) > 0.93 ? K : ballT(73, 23 + bob, 18, 16, 0, 0.6)(x, y))), 2);
  part(K, () => poly([[79, 17 + bob], [89, 9 + bob], [100, 13 + bob], [91, 20 + bob]], hatch(1, 1, 4, 2)), 2);
  line(80, 17 + bob, 96, 13 + bob, W);
  line(77, 17 + bob, 80, 11 + bob, K, 3);
  arc(78, 103 + bob, 40, 4, 0.1, 3.04, K);
  arc(78, 107 + bob, 33, 3, 0.4, 2.7, K);
  const yz = 104 + osc(t, 16, 2, 0.3);
  part(K, () => oval(33, yz, 9, 7, ballT(30, yz - 3, 11, 9, 0, 0.6)), 2);
  px(33, yz - 3, K); px(37, yz + 1, K); px(30, yz + 2, K);
  for (const [x, lag] of [[24, 0], [128, 9], [116, 26]]) {
    const u = (t + lag) % 24;
    const pts = [];
    for (let k = 0; k <= 5; k++) {
      const y = 82 - u * 2 - k * 4;
      pts.push([x + Math.sin((y + lag * 3) / 7) * 5, y]);
    }
    trail(u < 20 ? pts : pts.slice(0, 3), K, 2);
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
return capybara_yuzu_bath_mono;
},
function(){
const melon_pan_crust_mono = (() => {
// Pixel Grove s4 6176-6200　#6186 格子模様の焼きたてメロンパン　12fps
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
const bread = bake(() => {
  part(K, () => oval(78, 114, 61, 18, (x, y) => (hash(x, y) > 0.94 ? K : bay(x, y) < (y - 108) / 30 + (x - 78) / 300 ? K : W)), 2);
  part(K, () => oval(78, 84, 62, 43, (x, y) => (y > 112 - ((x - 78) / 62) ** 2 * 11 ? null : ballT(70, 70, 72, 52, 0.07, 0.95)(x, y))), 2);
  const inside = g.slice();
  const white = col(W), black = col(K);
  const groove = (x, y) => {
    const i = Math.round(y) * N + Math.round(x);
    if (inside[i] !== white && inside[i] !== black) return;
    if (((x - 78) / 60) ** 2 + ((y - 84) / 41) ** 2 > 0.92) return;
    rect(x, y, 2, 2, K);
    px(x + 2, y + 1, W); px(x + 3, y + 1, W); px(x + 2, y + 2, W);
  };
  for (let k = -3; k <= 3; k++) {
    for (const s of [-1, 1]) {
      for (let y = 44; y < 110; y++) {
        const v = (y - 84) / 43, w = Math.sqrt(Math.max(0, 1 - v * v));
        const u = k * 0.34 + s * v * 0.46;
        if (Math.abs(u) <= 0.96) groove(78 + 61 * u * (0.45 + 0.55 * w), y);
      }
    }
  }
  for (let k = 0; k < 110; k++) {
    const x = 24 + (hash(k, 3) * 108 | 0), y = 48 + (hash(k, 5) * 58 | 0);
    if (((x - 78) / 56) ** 2 + ((y - 84) / 36) ** 2 < 1) part(K, () => rect(x, y, 2, 2, W), 1);
  }
  arc(78, 84, 52, 35, 3.6, 4.5, W, 3);
});
return f => {
  const t = f % 36;
  stamp(bread);
  [[43, 66, 0], [94, 55, 12], [116, 88, 24], [63, 96, 18]].forEach(([x, y, lag]) => {
    const u = (t + lag) % 36;
    if (u < 10) part(K, () => spark(x, y, u < 3 || u > 6 ? 4 : 8, W, W), 1);
  });
  for (let i = 0; i < 3; i++) {
    const u = (t + i * 12) % 36, x = 52 + i * 27;
    if (u >= 30) continue;
    const pts = [];
    for (let k = 0; k <= 5; k++) {
      const y = 39 - (u * 0.6 | 0) - k * 3;
      if (y > 11) pts.push([x + Math.sin((k * 3 + u) / 4) * 5, y]);
    }
    trail(pts, K, 2);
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
return melon_pan_crust_mono;
},
function(){
const cat_paw_stretch_mono = (() => {
// Pixel Grove s4 6176-6200　#6187 ぱっと開く猫の肉球　12fps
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
return f => {
  const t = f % 36;
  const s = t < 6 ? 0 : t < 24 ? ease(t, 6, 14) : 1 - ease(t, 24, 32);
  const toes = [[-40, -12, -1], [-17, -37, -0.4], [17, -37, 0.4], [40, -12, 1]];
  const pos = toes.map(([x, y, d]) => [78 + x * (0.76 + 0.26 * s), 85 + y * (0.8 + 0.2 * s), d]);
  for (const [x, y, d] of pos) {
    if (s > 0.25) {
      const len = 8 + s * 9;
      part(K, () => poly([[x - 4 + d * 2, y - 12], [x + d * 4 + d * len * 0.45, y - 14 - len], [x + 5 + d * 2, y - 13]], W), 2);
    }
  }
  const furT = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const d = Math.max(0, u * 0.5 + v * 0.6 + (u * u + v * v) * 0.45 - 0.35);
    return bay(x, y) < d * 0.7 ? K : W;
  };
  part(K, () => {
    poly([[50, 100], [106, 100], [101, 143], [55, 143]], (x, y) => (bay(x, y) < (x - 70) / 55 ? K : W));
    oval(78, 92, 33 + s * 2, 30 + s * 2, furT(70, 84, 42, 40));
    for (const [x, y] of pos) { oval(x, y, 15 + s * 1.5, 16 + s * 1.5, furT(x - 3, y - 4, 19, 20)); line(78, 92, x, y, W, 17); }
  }, 2);
  for (const [x, y, d] of pos) {
    part(K, () => oval(x, y + 1, 7 + s, 9 + s, ballT(x - 3, y - 3, 11, 13, 0.15, 0.85)), 2);
    line(x - 4, y - 4, x - 2, y - 6, W, 2);
    arc(x, y, 14.5, 15.5, 0.5 - d * 0.3, 2.3 - d * 0.3, K, 2);
  }
  const w = 19 + s * 3;
  part(K, () => {
    const c = ballT(70, 90, 30, 26, 0.12, 0.85);
    oval(78, 99, w - 5, 14, c);
    oval(78 - w * 0.6, 106, 10, 10, c);
    oval(78 + w * 0.6, 106, 10, 10, c);
    oval(78, 103, w * 0.7, 10, c);
  }, 2);
  arc(72, 95, 8, 7, 3.4, 4.8, W, 3);
  for (let x = 55; x <= 100; x += 5) line(x, 124 + (x % 2) * 3, x + 1, 130 + (x % 2) * 3, K);
  for (const x of [64, 78, 92]) line(x, 132, x, 142, K);
  if (t >= 14 && t < 22) for (const x of [22, 134]) spark(x, 32, t < 16 || t > 19 ? 4 : 7, K, W);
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
return cat_paw_stretch_mono;
},
function(){
const medical_otoscope_stand_mono = (() => {
// Pixel Grove s4 6176-6200　#6188 診察台の耳鼻ライト　12fps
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

const paint = (() => {
const stand = bake(() => {
  part(K, () => oval(50, 126, 32, 9, ballT(42, 122, 38, 15, 0, 0.9)), 2, W);
  for (const x of [25, 50, 75]) { part(K, () => oval(x, 137, 6, 6, T(0.85)), 2, W); oval(x, 137, 1.5, 1.5, W); }
  part(K, () => rect(45, 58, 11, 66, bandT(50, 6, 0, 0.95)), 2);
  part(K, () => trail([[50, 58], [50, 38], [72, 20], [100, 29], [105, 43]], bandT(75, 45, 0.02, 0.5), 9), 2);
  trail([[48, 57], [48, 38], [71, 18], [99, 27]], W, 2);
  for (const [x, y] of [[50, 58], [70, 22], [100, 30]]) { part(K, () => oval(x, y, 6, 6, T(0.55)), 2, W); oval(x, y, 1.5, 1.5, K); }
  part(K, () => rect(40, 90, 21, 14, bandT(50, 11, 0.2, 0.95)), 2, W);
  for (const y of [94, 98]) line(44, y, 56, y, W);
  part(K, () => { poly([[94, 40], [117, 40], [135, 66], [76, 66]], bandT(105, 30, 0, 0.95)); oval(105, 41, 11, 4, T(0.6)); }, 2, W);
  for (const x of [88, 105, 122]) line(105 + (x - 105) * 0.35, 46, x, 63, K);
});
return f => {
  const t = f % 24, p = (Math.sin(t / 24 * TAU) + 1) / 2;
  for (let i = 0; i < 6; i++) {
    const x = 82 + i * 9.2, x2 = 66 + i * 15.6;
    const len = 0.5 + 0.5 * ((t + i * 5) % 24 < 12 ? p : 1 - p);
    const ex = x + (x2 - x) * len, ey = 80 + 54 * len;
    for (let k = (t % 6) / 24; k < 1; k += 0.25) {
      const e = Math.min(1, k + 0.16);
      line(x + (ex - x) * k, 80 + (ey - 80) * k, x + (ex - x) * e, 80 + (ey - 80) * e, K, 2);
    }
  }
  stamp(stand);
  part(K, () => oval(105, 69, 31, 9, T(0.55)), 2, W);
  oval(105, 69, 25, 6, K);
  oval(105, 69, 23, 5, W);
  oval(105, 69, 10 + p * 9, 2 + p * 2, W);
  arc(105, 69, 17 + p * 4, 3 + p, 0, TAU, K);
  arc(105, 72, 36 + p * 3, 12 + p * 2, 0.35, 2.8, K, 2);
  if (t % 12 < 8) part(K, () => spark(137, 87, t % 12 < 2 || t % 12 > 5 ? 3 : 6, W, W), 1);
  part(K, () => oval(105, 50, 3, 3, t % 12 < 6 ? W : K), 2);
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
return medical_otoscope_stand_mono;
},
function(){
const smart_air_monitor_mono = (() => {
// Pixel Grove s4 6176-6200　#6189 空気質モニター家電　12fps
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
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}

const paint = (() => {
const unit = bake(() => {
  part(K, () => { rect(42, 130, 16, 11, T(0.8)); rect(98, 130, 16, 11, T(0.8)); }, 2);
  part(K, () => {
    const c = bandT(78, 56, 0, 0.82);
    rect(27, 50, 103, 64, c); rect(31, 44, 95, 78, c); rect(38, 39, 81, 93, c);
    oval(78, 39, 40, 9, T(0.04));
  }, 2);
  arc(78, 119, 45, 8, 0.45, 2.7, K);
  part(K, () => rect(39, 55, 78, 55, T(0.3)), 2);
  rect(42, 58, 72, 49, K);
  for (let x = 46; x < 113; x += 10) for (let y = 60; y < 106; y += 3) px(x, y, W);
  for (let y = 70; y < 105; y += 12) for (let x = 43; x < 113; x += 3) px(x, y, W);
  line(44, 108, 112, 108, W);
});
return f => {
  const t = f % 24, p = (Math.sin(t / 24 * TAU) + 1) / 2;
  stamp(unit);
  part(K, () => oval(78, 33, 31, 11, T(0.2 + p * 0.55)), 2, W);
  part(K, () => oval(78, 32, 21, 6, W), 2);
  arc(78, 32, 13, 3, 3.3, 5.4, K);
  const spread = Math.round(p * 5);
  for (const s of [-1, 1]) {
    line(78 + s * (38 + spread), 27, 78 + s * (47 + spread), 22, K, 3);
    line(78 + s * (25 + spread / 2), 19, 78 + s * (29 + spread), 12, K, 3);
  }
  let prev = null;
  for (let x = 43; x <= 111; x++) {
    const a = (x - 43) / 68 * TAU;
    const y = Math.round(85 - Math.sin(a * 2 - t * TAU / 24) * 11 - Math.sin(a * 3 + t * TAU / 24) * 3);
    for (let yy = y + 3; yy < 106; yy++) if (bay(x, yy) < 0.4 - (yy - y) * 0.012) px(x, yy, W);
    if (prev !== null) line(x - 1, prev, x, y, W, 3);
    prev = y;
  }
  for (let i = 0; i < 3; i++) { const x = 48 + i * 8; oval(x, 63, 2, 2, W); if (i !== ((t / 8) | 0)) oval(x, 63, 1, 1, K); }
  rect(94, 61, 15, 5, W); rect(96, 63, 11, 1, K);
  for (let i = 0; i < 4; i++) part(K, () => oval(58 + i * 13, 120, 3, 3, i === ((t / 6) | 0) ? K : W), 2);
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
return smart_air_monitor_mono;
},
function(){
const bottle_cap_flick_mono = (() => {
// Pixel Grove s4 6176-6200　#6190 ふた弾きサッカー遊び　12fps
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
const board = bake(() => {
  part(K, () => poly([[19, 50], [136, 50], [142, 124], [13, 124]], (x, y) => ((y + Math.sin(x / 13) * 2 | 0) % 4 === 0 && hash(x >> 3, y) > 0.3 ? K : bay(x, y) < 0.3 ? K : W)), 2);
  part(K, () => rect(13, 124, 130, 11, hatch(1, 1, 4, 3)), 2);
  part(K, () => poly([[28, 58], [128, 58], [133, 116], [23, 116]], (x, y) => (hash(x, y) > 0.9 || bay(x, y) < 0.06 + Math.max(0, (70 - y) / 40) ? K : W)), 2);
  line(78, 59, 78, 115, K, 2);
  arc(78, 87, 18, 14, 0, TAU, K, 2);
  oval(78, 87, 2, 2, K);
});
const goal = bake(() => {
  part(K, () => rect(115, 56, 17, 50, (x, y) => ((x + y) % 6 === 0 || (x - y + 120) % 6 === 0 ? K : W)), 2);
  part(K, () => { rect(108, 52, 5, 50, W); rect(108, 52, 24, 5, W); rect(108, 100, 24, 5, W); }, 2);
  for (let y = 62; y < 100; y += 12) line(109, y, 112, y + 3, K, 2);
});
const cap = (x, y, dark) => {
  part(K, () => {
    const side = dark ? bandT(x, 19, 0.45, 0.98) : bandT(x, 19, 0.05, 0.7);
    oval(x, y + 7, 18, 11, side);
    rect(x - 18, y, 37, 7, side);
    for (let i = 0; i < 18; i++) {
      const a = i * TAU / 18;
      oval(x + Math.cos(a) * 18, y + Math.sin(a) * 11 + 3, 2, 3, i % 2 ? side : W);
    }
    oval(x, y, 18, 11, dark ? T(0.6) : W);
  }, 2);
  for (let i = 0; i < 9; i++) { const a = 0.25 + i * 0.33; line(x + Math.cos(a) * 17, y + Math.sin(a) * 10 + 4, x + Math.cos(a) * 17, y + Math.sin(a) * 10 + 9, K); }
  part(K, () => oval(x, y, 12, 7, dark ? ballT(x - 4, y - 3, 16, 10, 0.3, 0.98) : ballT(x - 4, y - 3, 16, 10, 0, 0.5)), 1);
  arc(x, y, 14.5, 8.5, 3.4, 4.6, W, 2);
  if (!dark) for (const [dx, dy] of [[-4, 0], [0, -2], [4, 0], [0, 2]]) rect(x + dx - 1, y + dy - 1, 2, 2, K);
};
return f => {
  const t = f % 36;
  stamp(board);
  stamp(goal);
  const hit = 9;
  const blue = t < 4 ? 46 : t < 6 ? 46 - (t - 3) * 4 : t < hit ? 38 + (t - 5) * 8 : t < 16 ? 62 - ease(t, hit, 16) * 4 : t < 28 ? 58 : 58 - ease(t, 28, 34) * 12;
  const bx = t < hit ? 86 : t < 20 ? 86 + ease(t, hit, 20) * 36 : t < 28 ? 122 - (t > 21 && t < 24 ? 2 : 0) : 86;
  const hop = t >= hit && t < 17 ? Math.round(Math.sin((t - hit) / 8 * Math.PI) * 9) : 0;
  const red = 75 - (t >= 11 && t < 26 ? Math.round(Math.sin((t - 11) / 15 * Math.PI) * 6) : 0);
  cap(96, red, false);
  if (t < 28 || t > 31) {
    part(K, () => oval(bx, 93 - hop, 7, 7, (x, y) => (hash(x >> 1, y >> 1) > 0.78 ? K : ballT(bx - 3, 90 - hop, 10, 10, 0, 0.5)(x, y))), 2);
    trail([[bx - 4, 91 - hop], [bx, 94 - hop], [bx + 4, 92 - hop]], K);
  }
  cap(blue, 96, true);
  if (t >= 4 && t < 10) for (let k = 0; k < 3; k++) line(blue - 34 + k * 3, 90 + k * 9, blue - 23 + k * 2, 90 + k * 9, K, 2);
  if (t >= 3 && t < 7) part(K, () => { line(blue - 27, 108, 22, 134, ballT(blue - 30, 106, 30, 30, 0, 0.6), 11); oval(blue - 25, 106, 6, 6, W); }, 2);
  if (t >= hit && t < 13) part(K, () => spark(72, 82, t < 11 ? 9 : 5, W, W), 2);
  if (t >= 20 && t < 28) for (const [x, y, r] of [[108, 34, 8], [134, 28, 5], [86, 36, 6]]) part(K, () => spark(x, y, t % 4 < 2 ? r : r - 2, W, W), 2);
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
return bottle_cap_flick_mono;
}
]);
