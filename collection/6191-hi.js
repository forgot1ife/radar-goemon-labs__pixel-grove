window.pixelBatch("6191-hi",[
function(){
const folding_scissors_hi = (() => {
// Pixel Grove s4 6176-6200　#6191 折りたたみ携帯はさみ　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

const paint = (() => {
const steel = ["#2c3454", "#465074", "#667298", "#8c9abc", "#b4c2dc", "#d8e2f4", "#f4f8ff", "#ffffff"];
const half = (s, open, u) => {
  const ox = 82, oy = 77;
  const len = 21 + 42 * u;
  const dx = Math.sin(s * open), dy = -Math.cos(open);
  const tx = ox + dx * len, ty = oy + dy * len;
  const lx = ox + (s * 34) * (1 - u) - s * (Math.sin(open) * 40 + 15) * u;
  const ly = oy + 13 * (1 - u) + 46 * u;
  part(K, () => poly([[ox - 9, oy + 3], [tx, ty], [ox + s * 9, oy - 2], [ox + 9, oy + 3]], (x, y) => pick(steel, (s < 0 ? 5.6 : 4.4) - (y - oy + len * 0.5) / 40 + (bay(x, y) - 0.5) * 0.6)), 2);
  line(ox, oy - 5, tx, ty + 3, steel[2]);
  line(ox + s * 3, oy - 4, tx + s, ty + 4, steel[7]);
  part(K, () => trail([[ox, oy], [ox + (lx - ox) * 0.55, oy + (ly - oy) * 0.4], [lx, ly - 17 * u]], steel[s < 0 ? 4 : 3], 8), 2, steel[6], steel[1]);
  part(K, () => {
    oval(lx, ly, 20, 20, ball(lx - 7, ly - 7, 28, 28, steel, 0.6));
    oval(lx, ly, 11, 11, "");
  }, 2);
  arc(lx, ly, 11, 11, 0, TAU, K, 2);
  arc(lx, ly, 13, 13, 0.4, 2.3, steel[6]);
  arc(lx, ly, 16, 16, 3.4, 4.7, steel[7], 3);
  arc(lx, ly, 17, 17, 0.5, 1.2, "#8cc4f0", 2);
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
  part(K, () => oval(82, 77, 7, 7, ball(79, 74, 10, 10, ["#6c4410", "#a47018", "#dca428", "#fcd448", "#fff094", "#fffce0"])), 2);
  line(79, 77, 85, 77, "#8c5c14", 2); line(80, 75, 84, 75, "#fff8c0");
  if (t >= 21 && t < 25 || t >= 29 && t < 33) {
    spark(82, 20, t % 8 < 6 ? 8 : 4, "#48a0f8", "#ffffff");
    line(55, 30, 65, 36, "#48a0f8", 2); line(109, 30, 99, 36, "#48a0f8", 2);
  }
  if (t >= 6 && t < 14) { arc(82, 80, 66, 61, 3.5 + t * 0.12, 4.1 + t * 0.12, "#8cacdc", 2); arc(82, 80, 66, 61, 0.4 + t * 0.12, 1 + t * 0.12, "#8cacdc", 2); }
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
return folding_scissors_hi;
},
function(){
const modular_cube_shelf_hi = (() => {
// Pixel Grove s4 6176-6200　#6192 組替えキューブ収納　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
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

const paint = (() => {
const white = ["#646c8c", "#8c94b0", "#b4bcd4", "#d8deee", "#eef2fa", "#ffffff"];
const wd = ["#4c2418", "#74381c", "#9c5424", "#c47830", "#e09c48", "#f4c070", "#ffdc9c"];
const cube = (x, y, isWood) => {
  const face = isWood ? (xx, yy) => {
    const ring = (((yy + Math.sin(xx / 8) * 2.5) | 0) % 5 === 0 && hash(xx >> 3, yy) > 0.2);
    return pick(wd, (ring ? 2.6 : 4.4) - (xx - x - 10) / 30 + (bay(xx, yy) - 0.5) * 0.6);
  } : (xx, yy) => pick(white, 5 - (xx - x + yy - y - 20) / 26 + (bay(xx, yy) - 0.5) * 0.5);
  part(K, () => rect(x, y, 39, 39, face), 2, isWood ? wd[6] : white[5], isWood ? wd[1] : white[1]);
  const inn = isWood ? wd : white;
  part(inn[0], () => rect(x + 4, y + 4, 31, 31, inn[isWood ? 1 : 1]), 1);
  poly([[x + 4, y + 4], [x + 34, y + 4], [x + 28, y + 10], [x + 10, y + 10]], inn[0]);
  poly([[x + 4, y + 4], [x + 10, y + 10], [x + 10, y + 28], [x + 4, y + 34]], isWood ? wd[2] : white[2]);
  poly([[x + 4, y + 34], [x + 10, y + 28], [x + 28, y + 28], [x + 34, y + 34]], isWood ? wd[4] : white[3]);
  rect(x + 10, y + 10, 25, 18, grad(y + 10, y + 28, [inn[0], inn[1], inn[1], inn[2]]));
  for (const [dx, dy] of [[2, 2], [36, 2], [2, 36], [36, 36]]) px(x + dx, y + dy, isWood ? wd[0] : white[0]);
};
const shelf = bake(() => {
  cube(23, 105, false);
  cube(62, 105, true);
  cube(101, 105, false);
  cube(62, 66, false);
  cube(101, 66, true);
  cube(101, 27, false);
  const books = [[30, 117, 7, ["#8c1c30", "#d8404c", "#ff8c80"]], [38, 121, 6, ["#8c5c10", "#e8a824", "#ffe078"]], [45, 115, 8, ["#14603c", "#2c9c60", "#74d498"]]];
  for (const [x, y, w, cs] of books) {
    part(K, () => rect(x, y, w, 139 - y, cs[1]), 1, cs[2], cs[0]);
    rect(x + 1, y + 4, w - 2, 2, "#fff4d0"); rect(x + 1, 134, w - 2, 1, "#fff4d0");
  }
  part(K, () => { oval(81, 132, 11, 7, ball(77, 128, 14, 11, ["#8c8478", "#c4bcac", "#ece4d4", "#fffaf0"])); rect(78, 116, 7, 10, bands(81, 4, ["#c4bcac", "#ece4d4", "#fffaf0"])); rect(76, 114, 11, 3, "#fffaf0"); }, 2);
  part(K, () => poly([[110, 126], [130, 126], [127, 139], [113, 139]], bands(120, 11, ["#84341c", "#b85028", "#e4783c", "#ffa864"])), 2);
  rect(109, 125, 23, 3, "#ffa864");
  const leaf = (x, y, rx, ry, c) => part("#144028", () => oval(x, y, rx, ry, ball(x - 2, y - 2, rx + 3, ry + 3, ["#24703c", "#3c9c48", "#68c058", "#a0e074", "#d0f4a0"])), 1);
  leaf(114, 119, 4, 7); leaf(126, 119, 4, 7); leaf(120, 113, 5, 9);
  line(120, 114, 120, 126, "#24703c");
  part(K, () => oval(121, 89, 12, 12, ball(116, 84, 15, 15, ["#6c1c58", "#a43c84", "#d864ac", "#f894cc", "#ffc8e8", "#fff0f8"])), 2);
  arc(128, 95, 9, 9, 3.4, 4.6, "#fff0f8"); arc(130, 98, 14, 14, 3.7, 4.4, "#a43c84");
  part(K, () => {
    poly([[121, 38], [130, 49], [121, 61], [112, 49]], "#38b0c0");
    poly([[121, 38], [121, 49], [112, 49]], "#d8fcff");
    poly([[121, 38], [130, 49], [121, 49]], "#80e0e4");
    poly([[121, 61], [121, 49], [130, 49]], "#1c7490");
  }, 2);
});
return f => {
  const t = f % 48;
  const o = t < 8 ? 0 : t < 18 ? ease(t, 8, 18) : t < 30 ? 1 : 1 - ease(t, 30, 40);
  stamp(shelf);
  const d = Math.round(o * 17);
  const x = 66 - d, y = 70 + d;
  const blue = ["#0c2458", "#143c84", "#1c5cb4", "#2c80dc", "#48a4f4", "#7cc4fc", "#c4e8ff"];
  if (d) {
    part(K, () => {
      poly([[x, y], [66, 70], [97, 70], [x + 31, y]], grad(70, y, [blue[6], blue[5]]));
      poly([[x + 31, y], [97, 70], [97, 101], [x + 31, y + 31]], blue[1]);
    }, 2);
    part(blue[0], () => poly([[x + 4, y - 2], [68, 73], [93, 73], [x + 28, y - 2]], blue[0]), 1);
  }
  part(K, () => rect(x, y, 31, 31, (xx, yy) => pick(blue, 5 - (yy - y) / 12 - (xx - x) / 40 + (bay(xx, yy) - 0.5) * 0.6)), 2, blue[6], blue[1]);
  part(blue[0], () => rect(x + 9, y + 12, 13, 6, "#fff0b4"), 1, "#fffce8", "#d8ac48");
  rect(x + 11, y + 15, 9, 1, blue[1]);
  if (t >= 18 && t < 28) spark(x - 7, y - 4, t < 20 || t > 25 ? 4 : 7, "#f4b830", "#fffbe0");
  if (t % 24 < 10) spark(46, 55, t % 24 < 3 || t % 24 > 6 ? 3 : 6, "#f4b830", "#fffbe0");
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
return modular_cube_shelf_hi;
},
function(){
const seismic_wave_model_hi = (() => {
// Pixel Grove s4 6176-6200　#6193 ばねの地震波模型　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
const wd = ["#40201c", "#643424", "#8c4c2c", "#b06c38", "#d09048", "#ecb864", "#fcdc90"];
const brass = ["#5c3414", "#8c5a18", "#c48c24", "#ecbc38", "#ffe070", "#fff8c4"];
const stand = bake(() => {
  part(K, () => rect(19, 113, 126, 13, (x, y) => pick(wd, (((y + Math.sin(x / 11) * 2) | 0) % 4 === 0 && hash(x >> 3, y) > 0.2 ? 2.8 : 4.6) - (y - 113) / 7 + (bay(x, y) - 0.5) * 0.6)), 2, wd[6], wd[1]);
  part(K, () => rect(21, 126, 122, 7, wd[1]), 2, wd[2], wd[0]);
  for (let x = 32; x < 136; x += 13) line(x, 115, x, (x - 32) % 26 ? 119 : 123, wd[0], 2);
  for (const x of [19, 132]) {
    part(K, () => rect(x, 45, 13, 69, bands(x + 6, 7, wd)), 2);
    line(x + 4, 52, x + 3, 108, wd[2]);
    for (const y of [50, 102]) part(K, () => rect(x - 1, y, 15, 5, bands(x + 6, 8, brass)), 1, brass[5]);
    part(K, () => oval(x + 6, 41, 8, 8, ball(x + 3, 38, 11, 11, brass)), 2);
    part(K, () => rect(x - 3, 112, 19, 4, brass[2]), 1, brass[4], brass[1]);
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
    pts.push([39 + u * 86 + shift, Math.abs(e)]);
  }
  for (let i = 0; i < n - 1; i++) { line(pts[i][0] + 3, 55, pts[i + 1][0] - 3, 104, "#4c5478", 3); line(pts[i][0] + 3, 55, pts[i + 1][0] - 3, 104, "#7c88ac"); }
  pts.forEach(([x, e]) => {
    const hot = e < 0.55 ? 2 : e < 1.1 ? 1 : 0;
    const cs = [["#8c9abc", "#c4d0e8", "#ffffff", "#667298"], ["#c4a468", "#f4dc98", "#fffce0", "#8c7444"], ["#e49420", "#ffcc38", "#fff8b4", "#a46414"]][hot];
    part(K, () => arc(x, 79.5, 4, 24, -1.57, 1.57, (xx, y) => (y < 68 ? cs[1] : y > 92 ? cs[3] : cs[0]), 4), 2);
    arc(x, 79.5, 4, 24, -1.1, -0.2, cs[2], 2);
    px(x + 4, 87, cs[2]);
  });
  line(32, 79, pts[0][0], 55, "#465074", 4); line(32, 78, pts[0][0], 54, "#c4d0e8");
  line(pts[n - 1][0] + 2, 104, 132, 79, "#465074", 4); line(pts[n - 1][0] + 2, 103, 132, 78, "#c4d0e8");
  const mx = Math.round(39 + p * 86), dir = t < 16 ? 1 : -1;
  part("#5c1c14", () => poly([[mx - 10, 19], [mx + 10, 19], [mx, 38]], (x, y) => pick(["#b8381c", "#e4582c", "#ff8840", "#ffb868", "#ffe0a4"], 3.6 - (x - mx) / 5 - (y - 19) / 10 + (bay(x, y) - 0.5) * 0.6)), 2);
  for (let k = 1; k <= 3; k++) { const ax = mx - dir * (k * 7 + 9); if (ax > 19 && ax < 140) rect(ax, 24, 5 - k, 4, ["#ff8840", "#ffac6c", "#ffd4ac"][k - 1]); }
  for (let k = -1; k <= 1; k++) line(mx + k * 7, 43, mx + k * 9, 49, "#e4582c", 2);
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
return seismic_wave_model_hi;
},
function(){
const thermal_printer_pos_hi = (() => {
// Pixel Grove s4 6176-6200　#6194 小型レシート発行機　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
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
const black = ["#0a0a16", "#16172a", "#242640", "#343858", "#4a5074", "#6a7298", "#98a0c4", "#ccd2ec"];
const body = bake(() => {
  part("#04040c", () => {
    const c = (x, y) => pick(black, 4.6 - (y - 92) / 18 - Math.max(0, (x - 90) / 30) + (bay(x, y) - 0.5) * 0.6);
    rect(31, 98, 103, 40, c); rect(35, 94, 95, 50, c); rect(40, 89, 85, 20, c);
  }, 2, black[6], black[0]);
  arc(82, 105, 48, 8, 3.4, 4.4, black[6], 2);
  line(40, 112, 40, 137, black[5], 2);
  part(black[0], () => rect(45, 91, 77, 8, black[0]), 2, black[0], black[5]);
  part(black[0], () => rect(43, 111, 55, 24, grad(111, 135, [black[0], black[1], black[2]])), 2);
  rect(44, 135, 54, 1, black[5]);
  for (let y = 115; y < 132; y += 4) { rect(49, y, 40, 2, black[0]); rect(49, y + 2, 40, 1, black[4]); }
  part(black[0], () => oval(113, 126, 9, 9, ball(109, 122, 12, 12, ["#4c0c20", "#8c1830", "#c82c3c", "#ec5054", "#ff8c84", "#ffd4cc"])), 2);
  for (const x of [36, 128]) for (const y of [104, 138]) part(black[0], () => oval(x, y, 1.5, 1.5, black[6]), 1);
  rect(104, 106, 18, 2, black[5]); rect(104, 109, 12, 1, black[4]);
});
return f => {
  const t = (f + 20) % 40;
  const cut = t >= 30;
  const h = cut ? 11 : Math.round(11 + Math.min(t, 28) / 28 * 66);
  stamp(body);
  const paper = (x0, y1, hh, dx) => {
    part("#5c5874", () => {
      const c = (x, y) => pick(["#b4b4cc", "#d4d4e4", "#ece8f0", "#fbf8f4", "#fffef8"], 4.6 - Math.max(0, (x - x0 - 44) / 4) - Math.max(0, (y - y1 + 9) / 3) + (bay(x, y) - 0.5) * 0.6);
      rect(x0, y1 - hh, 61, hh, c);
      for (let x = 0; x < 61; x++) rect(x0 + x, y1 - hh - 3 + Math.abs((x % 8) - 4) * 0.8, 1, 4, "#fffef8");
    }, 2);
    for (let j = 8; j < hh - 4; j += 9) {
      const y = y1 - hh + j, k = (j / 9 | 0) % 4;
      if (k === 3) { rect(x0 + 8, y, 20, 3, "#3c3c60"); rect(x0 + 37, y, 14, 3, "#3c3c60"); }
      else {
        let prev = y;
        for (let x = 8; x < 54 - k * 7; x++) {
          const yy = y + Math.round(Math.sin((x + k * 3 + dx) / 2.2) * 2);
          line(x0 + x - 1, prev, x0 + x, yy, k === 1 ? "#4c70a4" : "#4c4c74");
          prev = yy;
        }
      }
    }
  };
  paper(53, 93, h, 0);
  if (cut) {
    const u = t - 30;
    if (u < 8) paper(Math.round(53 + Math.sin(u / 2.4) * 6 + u), 80 - u * 3, Math.max(14, 62 - u * 7), u);
    if (u < 3) { line(36, 84, 128, 84, "#f8b830", 2); for (const x of [33, 132]) spark(x, 82, 8 - u * 2, "#f8b830", "#ffffff"); }
  }
  rect(45, 93, 77, 5, black[0]);
  line(46, 98, 120, 98, black[6]);
  for (let x = 50; x < 118; x += 5) px(x, 95, "#c4c8e0");
  const on = t % 8 < 4 || cut;
  part(black[0], () => oval(117, 114, 3, 3, on ? "#58f894" : "#14603c"), 1, on ? "#d4ffe4" : "#1c7c4c");
  if (!cut && t < 28 && t % 4 < 2) for (const [a, b, c, d] of [[19, 84, 26, 88], [16, 101, 24, 101], [144, 84, 137, 88], [147, 101, 139, 101]]) line(a, b, c, d, "#58a8f0", 2);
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
return thermal_printer_pos_hi;
},
function(){
const public_clock_pillar_hi = (() => {
// Pixel Grove s4 6176-6200　#6195 駅前の四面時計柱　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}

const paint = (() => {
const green = ["#081c24", "#103434", "#184c40", "#24684c", "#38885c", "#5cac74", "#94d498", "#d0f4c4"];
const gold = ["#5c3810", "#8c5c14", "#bc8820", "#e4b434", "#fcd858", "#fff098", "#fffce0"];
const tower = bake(() => {
  part(K, () => rect(52, 140, 61, 9, bands(82, 31, green)), 2, green[6], green[0]);
  part(K, () => rect(60, 128, 45, 12, bands(82, 23, green)), 2, green[6], green[0]);
  part(K, () => rect(69, 89, 27, 39, bands(82, 14, green)), 2);
  for (const x of [74, 82, 90]) { rect(x, 94, 2, 29, green[1]); rect(x + 2, 94, 1, 29, green[5]); }
  for (const y of [87, 120]) part(K, () => rect(64, y, 37, 7, bands(82, 19, gold)), 2, gold[6], gold[1]);
  part(K, () => rect(63, 137, 39, 3, gold[3]), 1, gold[5], gold[1]);
  part(K, () => oval(82, 54, 37, 37, ball(70, 42, 54, 54, green)), 2);
  arc(82, 54, 34, 34, 3.3, 4.7, green[7]);
  part(gold[0], () => oval(82, 54, 29, 29, ball(72, 44, 44, 44, gold)), 2);
  part(gold[1], () => oval(82, 54, 25, 25, ball(74, 46, 46, 46, ["#c4b4a8", "#dcd0bc", "#f0e8d4", "#fcf6e4", "#fffcf0"], 0.5)), 1);
  for (let i = 0; i < 60; i++) {
    const a = i * TAU / 60, r = i % 15 === 0 ? 18 : i % 5 === 0 ? 20 : 23;
    line(82 + Math.sin(a) * r, 54 - Math.cos(a) * r, 82 + Math.sin(a) * 23, 54 - Math.cos(a) * 23, "#44344c", i % 15 === 0 ? 2 : 1);
  }
  arc(82, 54, 14, 14, 0.5, 1.1, "#dcd0bc");
  part(K, () => rect(77, 17, 11, 4, gold[3]), 2, gold[5], gold[1]);
  for (const s of [-1, 1]) {
    part(K, () => trail([[82 + s * 14, 91], [82 + s * 31, 89], [82 + s * 43, 81], [82 + s * 43, 75]], green[3], 5), 2, green[5], green[1]);
    arc(82 + s * 31, 99, 8, 8, s < 0 ? 4 : -0.8, s < 0 ? 5.6 : 0.8, green[3], 2);
  }
});
return f => {
  const t = f % 48;
  stamp(tower);
  const on = t % 24 < 12;
  const lamp = (x, y, r, lit) => {
    part(K, () => oval(x, y, r, r, lit ? ball(x - 2, y - 2, r + 4, r + 4, ["#f49420", "#ffc02c", "#ffe050", "#fff494", "#fffce4"]) : ball(x - 2, y - 2, r + 4, r + 4, ["#5c3c24", "#846030", "#ac8844", "#d4b468"])), 2);
    if (lit) for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + Math.PI / 8;
      if (Math.sin(a) < 0.95) line(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7), "#f8b430", 2);
    }
  };
  lamp(82, 14, 4, on);
  for (const s of [-1, 1]) {
    lamp(82 + s * 43, 70, 7, !on);
    part(K, () => rect(82 + s * 43 - 6, 60, 13, 4, gold[2]), 1, gold[5], gold[1]);
    rect(82 + s * 43 - 1, 57, 3, 3, gold[3]);
  }
  const m = t / 48 * TAU, h = 5.3 + t / 48 * TAU / 12;
  part("#14101c", () => line(82, 54, 82 + Math.sin(h) * 13, 54 - Math.cos(h) * 13, "#3c2c48", 4), 1);
  part("#5c1020", () => line(82, 54, 82 + Math.sin(m) * 21, 54 - Math.cos(m) * 21, "#e43c40", 2), 1);
  part(K, () => oval(82, 54, 3, 3, gold[4]), 1, gold[6], gold[2]);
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
return public_clock_pillar_hi;
},
function(){
const alpine_train_viaduct_hi = (() => {
// Pixel Grove s4 6176-6200　#6196 アルプスの石橋列車　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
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

const paint = (() => {
const clip = c => (x, y) => (x < 16 || x > 148 ? null : typeof c === "function" ? c(x, y) : c);
const skyC = ["#2c74cc", "#388ce0", "#4ca4ec", "#6cbcf4", "#90d0f8", "#b8e4fc", "#dcf4ff"];
const sky = grad(22, 112, skyC);
const stone = ["#4c3840", "#6c5454", "#8c7464", "#ac9478", "#ccb48c", "#e4d0a4", "#f8ecc4"];
const scene = bake(() => {
  part(K, () => { rect(14, 25, 137, 116, sky); rect(19, 20, 127, 126, sky); }, 2);
  const peak = (cx, top, w, cs) => {
    poly([[cx - w, 112], [cx, top], [cx + w, 112]], clip(grad(top, 112, [cs[2], cs[2], cs[1]])));
    poly([[cx, top], [cx + w, 112], [cx + w * 0.18, 112]], clip(grad(top, 112, [cs[1], cs[0], cs[0]])));
    const h = (112 - top) * 0.4;
    poly([[cx - w * 0.4, top + h], [cx, top], [cx + w * 0.4, top + h], [cx + w * 0.22, top + h - 5], [cx + w * 0.08, top + h + 6], [cx - w * 0.08, top + h - 3], [cx - w * 0.22, top + h + 4]], clip("#fcfdff"));
    poly([[cx, top], [cx + w * 0.4, top + h], [cx + w * 0.22, top + h - 5], [cx + w * 0.08, top + h + 6], [cx + 2, top + h - 4]], clip("#b4ccf4"));
    line(cx, top + 1, cx - w * 0.3, top + h - 3, clip("#ffffff"), 2);
    for (let k = 0; k < 16; k++) {
      const v = 0.45 + hash(k, cx) * 0.5, y = top + (112 - top) * v, x = cx - w * v * hash(cx, k) * 0.9 + (k % 3 ? 0 : w * v * 0.6);
      line(x, y, x - 4, y + 7, clip(cs[k % 2 ? 3 : 0]));
    }
  };
  peak(38, 48, 40, ["#546494", "#6c80b0", "#8c9ccc", "#b4c0e4"]);
  peak(127, 41, 42, ["#546494", "#6c80b0", "#8c9ccc", "#b4c0e4"]);
  peak(83, 29, 48, ["#64749c", "#8494bc", "#a4b4d8", "#d0daf4"]);
  const grass = ["#14443c", "#1c6440", "#2c8448", "#4ca850", "#84cc60", "#b8e878"];
  for (let x = 16; x <= 148; x++) {
    const y = 127 + Math.round(Math.sin(x / 15) * 4);
    for (let yy = y; yy < 145; yy++) px(x, yy, pick(grass, 4.6 - (yy - y) / 4 + (hash(x, yy) - 0.5) * 1.4));
    px(x, y, grass[5]);
  }
  for (const [x, y] of [[26, 136], [60, 140], [92, 135], [124, 139], [142, 134], [44, 141]]) {
    part("#08242c", () => { poly([[x - 8, y + 6], [x, y - 8], [x + 8, y + 6]], "#1c5444"); poly([[x - 6, y - 1], [x, y - 14], [x + 6, y - 1]], "#24684c"); }, 1, "#4c9c60");
  }
  part(K, () => {
    rect(16, 99, 133, 8, grad(99, 107, [stone[6], stone[5], stone[3]]));
    rect(16, 107, 133, 31, (x, y) => {
      const row = (y / 7) | 0, m = y % 7 === 0 || (x + row * 6) % 13 === 0;
      return m ? stone[1] : pick(stone, 3.2 + (hash((x + row * 6) / 13 | 0, row) - 0.5) * 2 + (y % 7 === 1 ? 1 : 0) - (y - 107) / 40);
    });
    for (const x of [42, 82, 122]) { oval(x, 126, 15, 14, ""); rect(x - 15, 126, 31, 13, ""); }
  }, 2);
  for (const x of [42, 82, 122]) {
    for (let y = 111; y < 140; y++) {
      for (let xx = x - 15; xx <= x + 15; xx++) {
        if (((xx - x) / 15.5) ** 2 + (Math.min(0, y - 126) / 14.5) ** 2 <= 1 && !g[y * N + xx]) px(xx, y, y > 129 + Math.sin(xx / 6) * 2 ? pick(["#2c8448", "#1c6440", "#14443c"], (y - 129) / 4) : sky(xx, y));
      }
    }
    arc(x, 126, 18, 17, Math.PI, TAU, stone[5], 3);
    for (let a = 3.4; a < 6.1; a += 0.34) line(x + Math.cos(a) * 16, 126 + Math.sin(a) * 15, x + Math.cos(a) * 20, 126 + Math.sin(a) * 19, stone[1]);
    line(x - 15, 127, x - 15, 137, stone[0], 2);
  }
  line(16, 99, 148, 99, "#484868", 2);
  for (let x = 19; x < 149; x += 8) rect(x, 102, 2, 3, stone[1]);
});
return f => {
  const t = f % 48;
  stamp(scene);
  const x0 = (t * 3.6 + 80) % 173 - 34;
  const red = ["#64102c", "#94182c", "#c42830", "#ec4438", "#ff7454", "#ffac80"];
  for (let k = 0; k < 3; k++) {
    const x = Math.round(x0 - k * 36);
    part("#2c0c20", () => {
      rect(x, 78, 33, 19, clip(grad(78, 97, [red[4], red[3], red[3], red[2], red[1]])));
      if (k === 0) poly([[x + 32, 78], [x + 42, 87], [x + 42, 96], [x + 32, 96]], clip(red[2]));
      rect(x + 2, 73, 28, 5, clip(grad(73, 78, ["#ffffff", "#d4dcec", "#949cb8"])));
      rect(x, 91, 33, 2, clip("#ffd450"));
    }, 2);
    for (let i = 0; i < 3; i++) {
      const xx = x + 3 + i * 10;
      rect(xx, 81, 8, 8, clip("#2c2c4c")); rect(xx + 1, 82, 6, 6, clip("#88d4f8"));
      line(xx + 2, 86, xx + 5, 83, clip("#e8fcff"));
    }
    if (k === 0) { rect(x + 34, 86, 5, 4, clip("#88d4f8")); oval(x + 40, 93, 2, 2, clip("#fff4a0")); }
    rect(x + 33, 92, 3, 3, clip("#484868"));
    for (const w of [7, 25]) { part("#14101c", () => oval(x + w, 97, 3.5, 3, clip("#5c5c7c")), 1); px(x + w, 97, clip("#d4dcec")); }
  }
  for (let k = 1; k <= 4; k++) {
    const sx = x0 + 22 - k * 17, sy = 68 - k * 6 + osc(t + k * 6, 12, 2);
    const r = 3 + k * 1.5;
    part("#8ca4cc", () => { oval(sx, sy, r, r * 0.75, clip("#e4ecfc")); oval(sx - r * 0.7, sy + 2, r * 0.65, r * 0.55, clip("#d4e0f8")); }, 1);
    oval(sx - 1, sy - 2, r * 0.65, r * 0.4, clip("#ffffff"));
  }
  for (const [x, y, lag] of [[29, 34, 0], [137, 28, 24]]) {
    const u = (t + lag) % 48;
    if (u < 12) spark(x, y, u < 3 || u > 8 ? 3 : 6, "#ffffff", "#fffbe0");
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
return alpine_train_viaduct_hi;
},
function(){
const thorn_vine_ledge_hi = (() => {
// Pixel Grove s4 6176-6200　#6197 茨が這う崖の足場　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
const rock = ["#2c1420", "#4c2428", "#70382c", "#945238", "#b47048", "#d09460", "#e8bc84", "#f8dcac"];
const green = ["#08242c", "#10443a", "#1c6440", "#2c8844", "#4cac48", "#84cc54", "#bce878"];
const ledge = bake(() => {
  const face = (x, y) => pick(rock, 5.2 - (y - 58) / 17 - (x - 78) / 50 + (hash(x >> 2, y >> 1) - 0.5) * 2 + (bay(x, y) - 0.5) * 0.5);
  part(K, () => poly([[21, 65], [43, 58], [72, 63], [104, 55], [138, 63], [145, 80], [131, 97], [122, 126], [101, 132], [82, 149], [65, 129], [43, 119], [33, 97], [19, 82]], face), 2, rock[6], rock[0]);
  part(rock[2], () => poly([[21, 65], [43, 58], [72, 63], [104, 55], [138, 63], [121, 74], [87, 76], [48, 73]], (x, y) => pick(rock, 6.4 - (y - 58) / 9 + (hash(x, y) - 0.5) * 1.2)), 1);
  for (const c of [[[36, 82], [56, 95], [50, 114]], [[82, 76], [75, 104], [89, 119], [82, 139]], [[125, 76], [108, 95], [116, 114]], [[56, 95], [73, 91]], [[108, 95], [95, 92]], [[35, 100], [44, 103]], [[120, 100], [128, 96]]]) {
    trail(c, rock[0], 2);
    trail(c.map(([x, y]) => [x + 3, y]), rock[6]);
  }
  for (const [x, y, r] of [[47, 108, 5], [99, 116, 6], [131, 85, 4], [68, 122, 3]]) part(rock[1], () => oval(x, y, r, r * 0.8, ball(x - 2, y - 2, r + 2, r + 2, rock.slice(2, 7))), 1);
  for (let k = 0; k < 60; k++) { const x = 28 + (hash(k, 8) * 110 | 0), y = 72 + (hash(k, 9) * 60 | 0); if (g[y * N + x] && g[y * N + x] !== col(K)) { px(x, y, rock[1]); px(x, y + 1, rock[6]); } }
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(ledge);
  const vine = (pts, lag) => {
    const moved = pts.map(([x, y], i) => [x + (i % 2 ? Math.sin(ph + lag + i) * 2.5 : 0), y + Math.sin(ph + lag + i * 1.7) * 2.2]);
    part(green[0], () => trail(moved, green[2], 6), 2, green[4], green[1]);
    trail(moved.map(([x, y]) => [x - 1, y - 1]), green[4]);
    for (let i = 1; i < moved.length; i++) {
      const [ax, ay] = moved[i - 1], [bx, by] = moved[i];
      for (const q of [0.35, 0.7]) {
        const mx = ax + (bx - ax) * q, my = ay + (by - ay) * q, s = (i + (q > 0.5 ? 1 : 0)) % 2 ? -1 : 1;
        part("#4c0818", () => poly([[mx - 3, my + s * 2], [mx + s, my + s * 9], [mx + 3, my + s * 2]], "#dc2c40"), 1);
        px(mx + (s > 0 ? 0 : -1), my + s * 6, "#ff9c94");
      }
    }
  };
  vine([[26, 61], [43, 48], [60, 61], [79, 46], [97, 57], [115, 41], [132, 55], [138, 43]], 0);
  vine([[52, 61], [60, 80], [46, 93], [58, 109]], 2);
  vine([[110, 54], [101, 75], [116, 89], [104, 105], [108, 120]], 4);
  [[36, 54, -1], [67, 51, 1], [89, 51, -1], [125, 46, 1], [48, 91, -1], [118, 87, 1], [104, 114, -1], [56, 76, 1], [79, 48, 1], [138, 45, -1]].forEach(([x, y, s], i) => {
    const sw = Math.sin(ph + i * 1.9) * 4;
    const tip = [x + s * 17, y - 9 + sw];
    const base = i % 3 ? 4 : 3;
    part(green[0], () => poly([[x, y], [x + s * 4, y - 11 + sw * 0.5], [x + s * 11, y - 13 + sw * 0.8], tip, [x + s * 13, y + 1 + sw * 0.7], [x + s * 6, y + 3 + sw * 0.3]], (xx, yy) => pick(green, base + (yy - y - (tip[1] - y) * Math.abs(xx - x) / 17 < -4 ? 1 : -1) + (bay(xx, yy) - 0.5) * 0.6)), 2);
    line(x, y, tip[0] - s * 3, tip[1] + 2, green[6]);
    for (const q of [0.35, 0.6]) line(x + (tip[0] - x) * q, y + (tip[1] - y) * q, x + (tip[0] - x) * q + s, y + (tip[1] - y) * q - 5, green[5]);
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
return thorn_vine_ledge_hi;
},
function(){
const embroidered_apron_hi = (() => {
// Pixel Grove s4 6176-6200　#6198 花刺繍のカフェエプロン　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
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

const paint = (() => {
const linen = ["#6c4c44", "#8c6c54", "#ac8c68", "#c8a87c", "#dcc090", "#ecd4a8", "#f8e8c4", "#fff8e0"];
const weave = (lift) => (x, y) => pick(linen, lift - Math.max(0, (x - 66) / 26) - Math.max(0, (y - 88) / 34) + ((x % 3 === 0) !== (y % 3 === 0) ? -0.8 : 0) + (hash(x, y) - 0.5) * 0.8);
const flower = (x, y, cs) => {
  part(cs[0], () => {
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; oval(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.5, 3.5, cs[1]); }
  }, 1, cs[2]);
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; line(x + Math.cos(a) * 3, y + Math.sin(a) * 3, x + Math.cos(a) * 6, y + Math.sin(a) * 6, cs[3]); }
  part(cs[0], () => oval(x, y, 2.5, 2.5, "#ffe86c"), 1, "#fffce0", "#d49c28");
};
const rose = ["#6c1028", "#d8343c", "#ff7468", "#ffb0a0"];
const sun = ["#8c5410", "#f4ac24", "#ffd858", "#fff4b4"];
const leaf = (x, y, s) => part("#1c4c28", () => poly([[x, y], [x + s * 5, y - 5], [x + s * 11, y - 3], [x + s * 6, y + 2]], "#54a448"), 1, "#94d464", "#347c38");
const apron = bake(() => {
  part(K, () => {
    poly([[43, 45], [121, 45], [137, 132], [27, 132]], weave(6));
    for (let x = 33; x < 136; x += 12) oval(x, 132, 6, 7, weave(5));
  }, 2, linen[7], linen[2]);
  for (const s of [-1, 1]) {
    trail([[82 + s * 22, 52], [82 + s * 32, 94], [82 + s * 39, 130]], linen[2], 2);
    trail([[82 + s * 25, 52], [82 + s * 35, 94], [82 + s * 44, 130]], linen[7]);
  }
  for (let x = 33; x < 134; x += 6) { line(x, 126, x + 3, 126, "#c8343c", 2); px(x + 4, 129, "#f4ac24"); }
  part(K, () => rect(41, 33, 83, 16, (x, y) => pick(linen, 6.6 - (y - 33) / 4 - Math.max(0, (x - 100) / 14) + (x % 3 === 0 ? -0.7 : 0) + (bay(x, y) - 0.5) * 0.5)), 2, linen[7], linen[2]);
  for (let x = 45; x < 120; x += 6) { line(x, 37, x + 2, 37, "#c8343c"); line(x, 45, x + 2, 45, "#c8343c"); }
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  for (const s of [-1, 1]) {
    const a = Math.sin(ph + (s > 0 ? 1.6 : 0)) * 6;
    const x = 82 + s * 56 + a;
    part(K, () => trail([[82 + s * 41, 39], [82 + s * 55, 42], [82 + s * 58 + a * 0.4, 72], [x, 101]], linen[4], 7), 2, linen[7], linen[2]);
    part(K, () => rect(x - 5, 100, 11, 9, bands(x, 6, linen.slice(1, 7))), 2);
    line(x - 5, 103, x + 5, 103, "#c8343c", 2);
    for (let k = -4; k <= 4; k += 2) line(x + k, 110, x + k + a * 0.2, 119, linen[k % 4 ? 2 : 4]);
  }
  stamp(apron);
  const w = Math.round(Math.sin(ph) * 2);
  part(K, () => poly([[50, 71 + w], [114, 71 - w], [112, 108], [102, 116], [62, 116], [52, 108]], weave(6.8)), 2, linen[7], linen[2]);
  part(linen[1], () => poly([[50, 71 + w], [114, 71 - w], [114, 79 - w], [50, 79 + w]], weave(5.4)), 1);
  for (let x = 54; x < 112; x += 5) line(x, 82 + w * (82 - x) / 30, x + 2, 82 + w * (82 - x) / 30, "#c8343c");
  trail([[82, 95], [81, 105], [83, 113]], "#347c38", 2);
  leaf(82, 107, -1); leaf(82, 104, 1);
  flower(82, 93, rose);
  flower(65, 99, sun);
  flower(99, 97, sun);
  leaf(46, 115, -1); flower(41, 113, rose);
  leaf(118, 115, 1); flower(125, 113, sun);
  leaf(60, 60, 1); flower(56, 59, sun);
  for (const s of [-1, 1]) trail([[82 + s * 41, 116], [82 + s * 35, 122], [82 + s * 28, 120]], "#347c38", 2);
  for (const [x, y, lag] of [[25, 65, 0], [137, 21, 16]]) {
    const u = (t + lag) % 32;
    spark(x, y, u < 8 ? 6 : u < 12 ? 4 : 2, "#f8b830", "#fffbe0");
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
return embroidered_apron_hi;
},
function(){
const spiced_apple_cider_hi = (() => {
// Pixel Grove s4 6176-6200　#6199 シナモン林檎ホット酒　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
const glaze = ["#0c2c44", "#144860", "#1c687c", "#2c8c98", "#48acac", "#78ccc0", "#b4ecd8", "#e8fff4"];
const cider = ["#6c2408", "#9c3c0c", "#c85c14", "#e8841c", "#fca830", "#ffcc5c", "#ffe89c"];
const cup = bake(() => {
  part(K, () => { oval(112, 103, 27, 27, ball(105, 94, 36, 36, glaze)); oval(114, 103, 13, 13, ""); }, 2);
  part(K, () => { rect(33, 82, 81, 52, bands(73, 42, glaze)); oval(73, 132, 40, 13, bands(73, 42, glaze)); }, 2);
  arc(73, 132, 36, 11, 0.4, 2.7, glaze[6]);
  const cream = bands(73, 42, ["#8c6444", "#b48c5c", "#d4b07c", "#ecd4a0", "#fcecc4", "#fffae4"]);
  for (let x = 33; x <= 113; x++) {
    const y = Math.round(101 + Math.sin((x - 33) / 80 * Math.PI) * 9);
    rect(x, y, 1, 13, cream);
    px(x, y - 1, glaze[1]); px(x, y + 13, glaze[1]);
  }
  for (let x = 39; x < 108; x += 11) {
    const y = 107 + Math.sin((x - 33) / 80 * Math.PI) * 9;
    part("#6c1828", () => oval(x, y, 3, 3, "#d8343c"), 0);
    px(x - 1, y - 1, "#ff9c90");
    line(x + 4, y + 2, x + 6, y - 1, "#347c38");
  }
  part(K, () => oval(73, 82, 40, 14, grad(68, 96, [glaze[7], glaze[6], glaze[5], glaze[4]])), 2);
  part(glaze[1], () => oval(73, 82, 34, 10, (x, y) => pick(cider, (y - 72) / 3.6 + Math.max(0, 1 - Math.hypot(x - 60, (y - 85) * 2) / 26) * 3 + (bay(x, y) - 0.5) * 0.7)), 1);
  line(38, 94, 38, 122, glaze[7], 3); line(43, 98, 43, 116, glaze[6]);
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(cup);
  const bob = Math.round(Math.sin(ph) * 2);
  const bark = ["#40140c", "#6c2c14", "#9c4c20", "#c47834", "#e4a458"];
  part("#2c0c08", () => line(90, 84, 121, 32, (x, y) => pick(bark, 2.6 + (((x * 2 + y) % 11) < 3 ? -1 : 0.6) + (x - 90 + (y - 84) * 0.6 < -1 ? 1 : -0.6) + (bay(x, y) - 0.5) * 0.6), 11), 2);
  trail([[88, 79], [118, 28]], bark[4], 2);
  part("#2c0c08", () => oval(121, 31, 5, 5, bark[3]), 1, bark[4], bark[1]);
  arc(121, 31, 2.5, 2.5, 0, 4.6, bark[1]);
  part("#5c1020", () => oval(43, 74 + bob, 19, 17, ball(36, 68 + bob, 24, 22, ["#7c1428", "#ac2430", "#dc3c38", "#f8644c"])), 2);
  oval(43, 74 + bob, 16, 14, "#f8d888");
  oval(43, 74 + bob, 14, 12, "#fff0b8");
  oval(41, 72 + bob, 9, 8, "#fff8d8");
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * TAU / 5;
    const x = 43 + Math.cos(a) * 5, y = 74 + bob + Math.sin(a) * 4.5;
    part("#c49454", () => oval(x, y, 1.5, 2, "#6c2c14"), 1);
  }
  oval(43, 74 + bob, 1.5, 1.5, "#e8c070");
  const sx = 80, sy = 85 - bob;
  part("#2c0c08", () => {
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.2;
      poly([[sx, sy - 2], [sx + Math.cos(a - 0.3) * 6, sy + Math.sin(a - 0.3) * 4], [sx + Math.cos(a) * 12, sy + Math.sin(a) * 7.5], [sx + Math.cos(a + 0.3) * 6, sy + Math.sin(a + 0.3) * 4]], i < 4 ? bark[1] : bark[2]);
    }
  }, 1);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; oval(sx + Math.cos(a) * 6, sy + Math.sin(a) * 3.7, 1.5, 1, "#e8a860"); }
  oval(sx, sy, 2, 1.5, bark[4]);
  arc(73, 82, 28, 8, 0.7, 1.4, cider[6], 2);
  arc(73, 82, 37, 12, 3.5, 4.4, "#ffffff", 2);
  for (const [x0, lag] of [[50, 0], [70, 11], [93, 22]]) {
    const u = (t + lag) % 32;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const y = 55 - (u * 1.15 | 0) - k * 3 + (x0 === 93 ? -2 : 0);
      if (y > 11) pts.push([x0 + Math.sin((k * 3 + u * 0.6) / 5) * 5, y]);
    }
    const q = u > 24 ? pts.slice(0, 4) : pts;
    trail(q, "#b8b0d0", 3);
    trail(q.slice(1, -1), "#ece8f8", 1);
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
return spiced_apple_cider_hi;
},
function(){
const accordion_paper_dragon_hi = (() => {
// Pixel Grove s4 6176-6200　#6200 蛇腹の紙ドラゴン玩具　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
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
const red = ["#4c0820", "#7c1028", "#ac1c2c", "#d83430", "#f4543c", "#ff8458", "#ffbc90"];
const gold = ["#7c4408", "#ac6c10", "#dc9c18", "#fcc82c", "#ffe45c", "#fff8b4"];
const jade = ["#0c4434", "#1c7454", "#34a878", "#70d8a0", "#c0f8d4"];
const bamboo = ["#5c3418", "#8c5824", "#bc8438", "#e4b058", "#ffd888"];
return f => {
  const t = f % 24, ph = t / 24 * TAU;
  const yAt = u => 78 + Math.sin(ph - u * 7) * 14 + Math.sin(ph) * (u - 0.5) * 9;
  for (const u of [0.1, 0.82]) {
    const x = 33 + u * 84, y = yAt(u), bx = x + (u < 0.5 ? 2 : -2);
    part(K, () => line(x, y, bx, 147, bands(bx, 4, bamboo), 5), 2);
    for (let k = 0.45; k < 0.8; k += 0.3) line(x + (bx - x) * k - 3, y + (147 - y) * k, x + (bx - x) * k + 3, y + (147 - y) * k, bamboo[0]);
    part(K, () => rect(bx - 4, 134, 9, 14, grad(134, 148, [red[4], red[3], red[2], red[1]])), 2);
    for (const yy of [136, 145]) rect(bx - 4, yy, 9, 2, gold[3]);
  }
  const n = 14;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), x = 33 + u * 80, y = yAt(u), h = 13 + Math.sin(u * 3) * 6;
    const nx = 33 + (i + 1) / (n - 1) * 80, ny = yAt((i + 1) / (n - 1));
    const cs = i % 2 ? gold : red;
    if (i % 2 === 0) part(K, () => poly([[x - 2, y - h - 1], [x + 4, y - h - 14], [x + 8, y - h - 1]], grad(y - h - 14, y - h, [gold[5], gold[3], gold[2]])), 2);
    part(K, () => {
      poly([[x - 2, y - h], [nx + 2, ny - h - 2], [nx + 2, ny + h - 2], [x - 2, y + h]], (xx, yy) => pick(cs, (i % 2 ? 4.4 : 3.9) - (yy - y) / (h * 0.8) - (xx - x) / 7 + (bay(xx, yy) - 0.5) * 0.6));
    }, 1, cs[5], cs[1]);
    line(x + 4, y - h + 4, x + 4, y + h - 4, cs[1]);
    line(x + 5, y - h + 4, x + 5, y + h - 4, cs[5]);
    arc(x + 2, y + h * 0.25, 4, 4, 0.3, 2.8, i % 2 ? red[3] : gold[3]);
    arc(x + 2, y - h * 0.3, 4, 4, 0.3, 2.8, i % 2 ? red[3] : gold[3]);
    px(x + 2, y + h - 3, i % 2 ? red[2] : gold[4]);
  }
  const ty = yAt(0);
  part(K, () => poly([[35, ty - 7], [16, ty - 23], [26, ty - 2], [14, ty + 20], [35, ty + 9]], (x, y) => pick(gold, 4.6 - Math.abs(y - ty) / 8 - (x - 14) / 30 + (bay(x, y) - 0.5) * 0.6)), 2);
  for (const d of [-16, -7, 4, 14]) line(33, ty + d * 0.2, 21, ty + d, red[3], 2);
  const hy = yAt(1) - 4;
  part(K, () => { poly([[108, hy - 18], [100, hy - 41], [111, hy - 30], [118, hy - 22]], gold[3]); poly([[119, hy - 22], [121, hy - 42], [130, hy - 28], [126, hy - 17]], gold[2]); }, 2, gold[5], gold[0]);
  part(K, () => { oval(120, hy, 19, 21, ball(113, hy - 9, 28, 28, red)); oval(132, hy + 4, 12, 10, ball(128, hy, 17, 15, red)); }, 2);
  arc(120, hy, 15, 17, 3.3, 4.2, red[6], 2);
  for (const [dx, dy] of [[-8, 6], [-2, 11], [-10, -2], [-4, 2]]) arc(120 + dx, hy + dy, 3, 3, 0.2, 2.9, gold[2]);
  const jaw = 2 + Math.round((Math.sin(ph * 2) + 1) * 3.5);
  rect(111, hy + 15, 31, Math.max(1, jaw - 1), red[0]);
  part(K, () => poly([[110, hy + 15], [142, hy + 13 + jaw], [133, hy + 20 + jaw], [112, hy + 24]], red[2]), 2, red[4], red[0]);
  for (let x = 122; x < 142; x += 5) part("#8c6c74", () => poly([[x, hy + 13], [x + 5, hy + 13], [x + 2, hy + 19]], "#fffaf0"), 1);
  part(K, () => oval(117, hy - 7, 7.5, 7.5, "#fffdf4"), 2, "#ffffff", "#d4c4d4");
  oval(118, hy - 7, 3.5, 4.5, "#3c1420");
  rect(116, hy - 10, 2, 3, "#ffffff");
  part(K, () => arc(117, hy - 9, 11, 9, 3.6, 5.6, gold[3], 3), 1);
  oval(139, hy, 2, 1.5, red[0]);
  part("#6c3c08", () => trail([[132, hy + 7], [144, hy + 17 + Math.sin(ph) * 4], [137, hy + 31 + Math.sin(ph) * 4]], gold[3], 2), 1);
  oval(137, hy + 31 + Math.sin(ph) * 4, 2, 2, gold[4]);
  for (let k = 0; k < 5; k++) part(K, () => oval(104 - (k % 2) * 2, hy - 15 + k * 8, 5.5, 5.5, ball(102, hy - 17 + k * 8, 7, 7, jade)), 2);
  if (t % 12 < 8) {
    spark(47, 23, t % 12 < 2 || t % 12 > 5 ? 3 : 6, "#f8b830", "#fffbe0");
    spark(83, 136, t % 12 < 2 || t % 12 > 5 ? 6 : 3, "#f8b830", "#fffbe0");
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
return accordion_paper_dragon_hi;
}
]);
