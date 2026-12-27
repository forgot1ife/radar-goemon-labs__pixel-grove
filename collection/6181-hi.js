window.pixelBatch("6181-hi",[
function(){
const apothecary_scale_hi = (() => {
// Pixel Grove s4 6176-6200　#6181 真鍮の薬屋はかり　12fps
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
const brass = ["#452414", "#6e3e18", "#9c6420", "#cc902c", "#ecbc44", "#fce074", "#fff6bc", "#fffdf0"];
const post = bake(() => {
  part(K, () => oval(82, 140, 41, 9, ball(70, 135, 48, 18, brass, 0.6)), 2);
  arc(82, 138, 34, 5, 0.3, 2.8, brass[2]);
  part(K, () => rect(62, 126, 41, 11, bands(82, 21, brass)), 2, brass[6], brass[1]);
  part(K, () => rect(68, 121, 29, 5, bands(82, 15, brass)), 2, brass[6], brass[1]);
  part(K, () => rect(77, 38, 11, 84, bands(82, 6, brass)), 2);
  line(79, 42, 79, 118, brass[6]);
  for (const [y, w] of [[50, 9], [55, 7], [86, 10], [110, 9], [118, 12]]) part(K, () => rect(82 - w, y, w * 2 + 1, 4, bands(82, w, brass)), 2, brass[6], brass[1]);
  part(K, () => oval(82, 74, 8, 10, ball(79, 70, 11, 13, brass)), 2);
  part(K, () => { oval(82, 21, 6, 6, ball(80, 19, 8, 8, brass)); rect(80, 28, 5, 10, bands(82, 3, brass)); poly([[82, 9], [86, 16], [78, 16]], brass[4]); }, 2, brass[6]);
});
return f => {
  const t = f % 48;
  const lift = Math.sin(t / 16 * TAU) * 11 * (1 - t / 56);
  stamp(post);
  const L = 36, R = 128;
  part(K, () => trail([[L, 40 + lift], [59, 37 + lift * 0.5], [82, 39], [105, 37 - lift * 0.5], [R, 40 - lift]], brass[3], 6), 2, brass[6], brass[1]);
  part(K, () => oval(82, 40, 8, 8, ball(79, 37, 11, 11, brass)), 2);
  part(K, () => oval(82, 40, 2, 2, "#e4485c"), 1, "#ffb4bc");
  [[L, 40 + lift], [R, 40 - lift]].forEach(([x, y0], i) => {
    const y = Math.round(y0), py = y + 56;
    part(K, () => oval(x, y, 5, 5, ball(x - 2, y - 2, 7, 7, brass)), 2);
    oval(x, y, 1, 1, brass[0]);
    for (const s of [-1, 1]) {
      for (let k = 5; k < 55; k += 4) {
        const xx = x + s * k * 19 / 55, yy = y + k;
        if (k % 8 < 4) { arc(xx, yy + 1, 2, 3, 0, TAU, brass[2]); px(xx - 1, yy, brass[5]); }
        else line(xx, yy - 1, xx + s, yy + 2, brass[4], 2);
      }
    }
    if (i === 0) {
      const iron = ["#4c3020", "#6c4824", "#94682c", "#bc8c38", "#dcb04c", "#f4d478"];
      part(K, () => rect(x - 16, py - 17, 16, 19, bands(x - 8, 8, iron)), 2, "#fce8a0", "#3c2418");
      part(K, () => { rect(x - 11, py - 22, 6, 5, iron[2]); rect(x - 13, py - 24, 10, 3, iron[4]); }, 1, "#fce8a0");
      part(K, () => rect(x + 3, py - 10, 13, 12, bands(x + 9, 7, iron)), 2, "#fce8a0", "#3c2418");
      part(K, () => rect(x + 7, py - 15, 5, 4, iron[3]), 1, "#fce8a0");
      line(x - 14, py - 8, x - 3, py - 8, iron[1]);
    } else {
      line(x, py, x - 2, py - 25, "#2c5c30", 2);
      const leaf = ["#3c7c3c", "#5ca448", "#88c85c", "#b8e47c"];
      for (const [dx, dy, s, c] of [[-10, -6, -1, 1], [9, -9, 1, 2], [-7, -17, -1, 2], [8, -20, 1, 1], [-1, -27, -1, 3], [-13, 0, -1, 0], [13, -1, 1, 1]]) {
        part("#163c24", () => poly([[x + dx - s * 8, py + dy + 4], [x + dx - s * 3, py + dy - 4], [x + dx + s * 6, py + dy - 4], [x + dx + s * 1, py + dy + 3]], leaf[c]), 1, leaf[Math.min(3, c + 1)]);
        line(x + dx - s * 7, py + dy + 3, x + dx + s * 4, py + dy - 3, "#2c5c30");
      }
      for (const [dx, dy] of [[-4, -3], [6, -15], [-9, -12]]) {
        part("#742c64", () => { oval(x + dx, py + dy, 2.5, 2.5, "#e47cc4"); }, 1, "#ffc4ec");
        px(x + dx, py + dy, "#ffe458");
      }
    }
    part(K, () => poly([[x - 22, py + 2], [x + 22, py + 2], [x + 14, py + 12], [x - 14, py + 12]], bands(x, 22, brass)), 2, brass[6], brass[1]);
    part(K, () => rect(x - 23, py + 1, 47, 3, grad(py + 1, py + 4, [brass[7], brass[5], brass[3]])), 1);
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
return apothecary_scale_hi;
},
function(){
const scroll_mimic_hi = (() => {
// Pixel Grove s4 6176-6200　#6182 巻物化けの小さな妖怪　12fps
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
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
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

const paint = (() => {
const paper = ["#8c6448", "#ac845c", "#c8a474", "#e0c08c", "#f0d8a4", "#faecbc", "#fff8d8"];
const silk = ["#2c1448", "#48246c", "#663890", "#8854b0", "#ac78cc", "#d0a4e4"];
const goldc = ["#9c6818", "#d49c28", "#f8cc48", "#ffee90"];
const roll = bake(() => {
  part(K, () => rect(34, 40, 98, 74, (x, y) => {
    const v = (y - 40) / 74;
    const l = v < 0.12 ? 3 + v * 25 : v < 0.55 ? 5.6 : 5.6 - (v - 0.55) * 11;
    return pick(paper, l + (bay(x, y) - 0.5) * 0.8 - (hash(x, y) > 0.96 ? 1 : 0));
  }), 2);
  for (const x of [38, 113]) {
    part(K, () => rect(x, 40, 15, 74, (xx, y) => {
      const dia = Math.abs((xx - x) - 7) + Math.abs(((y - 40) % 16) - 8);
      if (dia === 6 || dia === 7) return goldc[2];
      if (dia < 2) return goldc[3];
      return pick(silk, 4.2 - Math.abs(y - 60) / 16 + (bay(xx, y) - 0.5) * 0.8);
    }), 1);
    for (const xx of [x - 3, x + 16]) { rect(xx, 40, 2, 74, grad(40, 114, [goldc[2], goldc[3], goldc[1], goldc[0]])); }
  }
  for (const x of [58, 106]) {
    for (let y = 50; y < 104; y += 8) {
      line(x - 3, y, x + 2, y + 1, "#4c2c34", 2);
      line(x + (hash(x, y) > 0.5 ? 2 : -2), y + 1, x - 1, y + 5, "#4c2c34");
      px(x + 3, y + 4, "#4c2c34");
    }
  }
  part("#8c2028", () => rect(100, 100, 10, 9, "#d43c3c"), 1, "#f47860");
  rect(103, 102, 4, 1, "#fff0d0"); rect(104, 104, 2, 3, "#fff0d0");
  part(K, () => rect(32, 37, 102, 7, grad(37, 44, [paper[6], paper[4], paper[2]])), 2);
  part(K, () => rect(32, 111, 102, 8, grad(111, 119, [paper[5], paper[3], paper[1], paper[0]])), 2);
});
return f => {
  const t = (f + 12) % 32;
  const open = t < 8 ? ease(t, 2, 7) : t < 22 ? 1 : 1 - ease(t, 22, 27);
  const lac = ["#2c1018", "#4c1c20", "#6c2c24", "#944428", "#bc6834", "#e09850"];
  for (const s of [-1, 1]) {
    const tw = (t + (s > 0 ? 5 : 0)) % 16;
    const lift = [0, -6, -9, -3, 2, 0, 0, 0, -4, -2, 0, 0, 0, 0, 0, 0][tw];
    const x = 83 + s * 56, y = 70 + lift;
    part(K, () => line(83 + s * 48, 77, x, y, lac[2], 11), 2, lac[4], lac[0]);
    part(K, () => oval(x + s * 3, y - 2, 7, 15, ball(x + s, y - 8, 11, 18, lac)), 2);
    part(K, () => oval(x + s * 11, y - 2, 3, 8, ball(x + s * 10, y - 5, 5, 10, goldc)), 2);
    arc(x + s, y - 2, 4, 14, 1.7, 4.6, goldc[2]);
  }
  stamp(roll);
  for (const s of [-1, 1]) {
    const x = 83 + s * 16;
    part(K, () => oval(x, 58, 11, 11, ball(x - 2, 55, 14, 14, ["#e8a820", "#ffd434", "#ffec6c", "#fffbc0"])), 2);
    if (t === 14 || t === 15) {
      oval(x, 58, 11, 11, paper[3]);
      arc(x, 57, 9, 4, 0.2, 2.95, K, 3);
    } else {
      oval(x + (t < 16 ? 1 : -1), 58, 2.5, 8, "#2c0c20");
      rect(x - 5, 52, 4, 4, "#ffffff");
      px(x + 4, 62, "#ffffff");
      arc(x, 58, 11, 11, 0.4, 2.7, "#c87c18", 2);
    }
    line(x - 12 * s, 42, x + 8 * s, 45, "#4c2c34", 4);
  }
  const h = 3 + Math.round(open * 21);
  part(K, () => oval(83, 78 + h / 2, 29, h / 2 + 2, grad(76, 80 + h, ["#2c0820", "#4c0c2c", "#781c3c"])), 3);
  arc(83, 78 + h / 2, 30, h / 2 + 3, 0.1, 3.04, "#e47c80", 2);
  for (let k = -25; k <= 19; k += 9) {
    part("#6c5468", () => poly([[83 + k, 75], [83 + k + 7, 75], [83 + k + 3, 83]], "#fffdf4"), 1);
    px(83 + k + 1, 76, "#d8ccd8");
    if (h > 9) part("#6c5468", () => poly([[83 + k + 2, 82 + h], [83 + k + 9, 82 + h], [83 + k + 5, 74 + h]], "#f4eee4"), 1);
  }
  const len = Math.round(open * 32), sway = osc(t, 16, 5);
  if (len > 2) {
    const ty = 78 + h - 7;
    const tongue = ["#7c1434", "#ac2440", "#d83c54", "#f4586c", "#ff8490", "#ffb4b8"];
    part("#500824", () => {
      poly([[72, ty], [95, ty], [95 + sway, ty + len], [90 + sway, ty + len + 7], [77 + sway, ty + len + 7], [71 + sway, ty + len]], (x, y) => pick(tongue, 3.8 - (x - 83 - sway * 0.6) / 6 + (bay(x, y) - 0.5) * 0.7));
    }, 2);
    trail([[83, ty + 3], [83 + sway * 0.5, ty + len * 0.6], [84 + sway, ty + len]], tongue[1], 2);
    trail([[76, ty + 3], [76 + sway * 0.5, ty + len * 0.6], [78 + sway, ty + len]], tongue[5], 2);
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
return scroll_mimic_hi;
},
function(){
const street_cellist_hi = (() => {
// Pixel Grove s4 6176-6200　#6183 街角のチェロ奏者　12fps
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}

const paint = (() => {
const skin = ["#a45c50", "#cc8064", "#eca880", "#fcc89c", "#ffe4c4"];
const coat = ["#181a34", "#262a4c", "#383e68", "#505a88", "#6c7aa8"];
const hair = ["#2c101c", "#4c2024", "#70342c", "#985034", "#c07844"];
const amber = ["#3c1418", "#641e1c", "#8c3420", "#b45024", "#d8742c", "#f49c40", "#ffc868", "#ffe8a0"];
const man = bake(() => {
  const w = ["#40201c", "#6c3c28", "#986034", "#c48c48", "#e4b46c"];
  part(K, () => { rect(32, 118, 6, 30, bands(34, 3, w)); rect(76, 118, 6, 30, bands(78, 3, w)); rect(36, 134, 42, 3, w[2]); }, 2);
  part(K, () => rect(28, 108, 58, 10, grad(108, 118, [w[4], w[3], w[2], w[1]])), 2, "#fcdc9c", w[0]);
  part(K, () => poly([[42, 96], [62, 96], [52, 118], [50, 139], [36, 139], [38, 108]], coat[1]), 2, coat[3], coat[0]);
  part(K, () => poly([[78, 96], [102, 100], [122, 115], [126, 139], [112, 139], [108, 119], [78, 112]], coat[2]), 2, coat[3], coat[0]);
  for (const [x, rx] of [[42, 11], [120, 12]]) { part(K, () => oval(x, 143, rx, 6, ball(x - 3, 140, rx + 5, 9, ["#2c141c", "#4c2424", "#743c2c", "#a45c38"])), 2); line(x - 6, 140, x + 2, 140, "#d89458"); }
  part(K, () => poly([[48, 52], [76, 52], [82, 66], [87, 108], [39, 108], [43, 70]], (x, y) => pick(coat, 3.8 - (x - 48) / 14 - (y - 52) / 60 + (bay(x, y) - 0.5) * 0.8)), 2, coat[4], coat[0]);
  trail([[59, 66], [54, 84], [56, 107]], coat[0], 2);
  trail([[57, 66], [52, 84], [54, 107]], coat[4]);
  for (let y = 70; y < 104; y += 10) part(coat[0], () => oval(61, y, 2, 2, "#ecbc48"), 1, "#fff0a0");
  part(K, () => oval(61, 34, 15, 17, ball(56, 30, 22, 23, skin)), 2);
  part(K, () => oval(75, 36, 3, 4, skin[2]), 1, skin[3], skin[1]);
  part(K, () => { oval(59, 20, 19, 9, ball(52, 16, 24, 13, hair)); oval(45, 28, 5, 11, hair[2]); poly([[64, 18], [79, 23], [77, 34]], hair[1]); poly([[44, 22], [52, 24], [46, 32]], hair[2]); }, 2);
  for (let i = 0; i < 5; i++) arc(56 + i, 24 + i, 15 - i * 2, 10 - i, 3.6, 4.7, hair[i % 2 ? 4 : 3]);
  arc(54, 36, 3, 2, 3.4, 6, K, 2); arc(67, 36, 3, 2, 3.4, 6, K, 2);
  line(52, 31, 57, 30, hair[1]); line(65, 30, 70, 31, hair[1]);
  line(61, 38, 62, 42, skin[1]); px(60, 43, skin[1]);
  arc(60, 44, 4, 2, 0.4, 2.7, "#98383c");
  for (const x of [50, 70]) { oval(x, 42, 3, 1.5, "#fc9484"); }
  const red = ["#6c1428", "#9c2030", "#cc3038", "#ec4c44", "#ff7c60"];
  part(K, () => { poly([[48, 46], [56, 50], [68, 50], [76, 46], [77, 57], [66, 60], [50, 58]], (x, y) => pick(red, 3.6 - (y - 46) / 6 + (bay(x, y) - 0.5) * 0.7)); poly([[48, 54], [59, 55], [51, 87], [39, 83]], (x, y) => pick(red, 3.4 - (x - 40) / 12 - (y - 54) / 30 + (bay(x, y) - 0.5) * 0.7)); }, 2, red[4], red[0]);
  for (let x = 40; x < 52; x += 3) line(x, 84 + (x - 40) / 3, x - 1, 91 + (x - 40) / 3, red[2], 2);
  for (let y = 64; y < 80; y += 7) line(43 + (80 - y) / 6, y, 54 + (80 - y) / 6, y + 3, red[1]);
});
const cello = bake(() => {
  part(K, () => line(90, 88, 108, 32, "#2c141c", 8), 2);
  line(88, 85, 105, 32, "#6c3c34", 2);
  part(K, () => { oval(111, 27, 8, 8, ball(108, 24, 11, 11, amber)); for (const [x, y] of [[98, 22], [99, 33], [115, 38]]) { rect(x, y, 6, 4, "#3c2028"); } }, 2, amber[6], amber[1]);
  arc(111, 27, 4, 4, 0, 5, amber[2]); arc(111, 27, 2, 2, 1, 5, amber[6]);
  const body = (x, y) => {
    const d = Math.hypot((x - 88) * 1.9, y - 104);
    const l = 5 - Math.hypot((x - 80) / 16, (y - 100) / 26) * 1.7 + (bay(x, y) - 0.5) * 0.8;
    return pick(amber, ((d + Math.sin(y / 7) * 3) | 0) % 7 === 0 ? l - 1.1 : l);
  };
  part(K, () => { oval(89, 88, 18, 18, body); oval(86, 118, 25, 23, body); oval(89, 102, 13, 10, body); }, 2, amber[6], amber[0]);
  arc(89, 88, 15, 15, 3.4, 4.8, amber[7], 2);
  arc(86, 118, 22, 20, 2.3, 3.6, amber[7], 2);
  oval(70, 102, 4, 7, ""); oval(108, 104, 4, 7, "");
  arc(70, 102, 5, 8, -1.4, 1.4, K, 2); arc(108, 104, 5, 8, 1.75, 4.55, K, 2);
  for (const [x, s] of [[74, 1], [100, -1]]) { trail([[x + s * 2, 104], [x - s, 112], [x + s, 120], [x - s * 2, 124]], "#2c0c14", 2); oval(x + s * 2, 103, 1.5, 1.5, "#2c0c14"); }
  part("#5c3c28", () => poly([[83, 115], [92, 115], [95, 119], [80, 119]], "#ffe4ac"), 1);
  for (let i = 0; i < 4; i++) line(88 + i * 2, 74, 83 + i * 3, 127, i % 2 ? "#fff4d8" : "#c8b490");
  part(K, () => poly([[82, 126], [93, 126], [88, 138]], "#34141c"), 1, "#6c3c34");
  line(87, 139, 86, 149, "#c8d0e4", 2);
});
return f => {
  const t = f % 24, s = Math.sin(t / 24 * TAU);
  const bx = Math.round(s * 15);
  stamp(man);
  stamp(cello);
  part(K, () => trail([[75, 58], [97, 69], [102, 55]], coat[2], 9), 2, coat[4], coat[0]);
  part(K, () => oval(101, 52 + osc(t, 6, 2), 5, 6, ball(99, 50, 7, 8, skin)), 2);
  for (let k = -2; k <= 2; k += 2) line(99, 52 + k + osc(t, 6, 2), 104, 51 + k + osc(t, 6, 2), skin[1]);
  part(K, () => line(48 + bx, 110, 121 + bx, 97, "#8c4c28", 3), 1, "#e4a460");
  line(50 + bx, 114, 120 + bx, 101, "#fff8e4", 2);
  part(K, () => trail([[49, 59], [32 + bx * 0.3, 83], [47 + bx, 107]], coat[2], 10), 2, coat[4], coat[0]);
  part(K, () => rect(42 + bx, 101, 9, 11, "#e8e0f0"), 1, "#ffffff", "#a89cc0");
  part(K, () => oval(50 + bx, 108, 6, 5, ball(48 + bx, 106, 8, 7, skin)), 2);
  line(48 + bx, 106, 54 + bx, 108, skin[1]); line(47 + bx, 109, 53 + bx, 111, skin[1]);
  [[126, 80, 0], [134, 122, 12], [24, 60, 6]].forEach(([x, y, lag]) => {
    const u = (t + lag) % 24;
    if (u > 19) return;
    const nx = x + Math.round(Math.sin(u / 4) * 4), ny = y - (u * 1.9 | 0);
    part("#6c3c10", () => { oval(nx, ny, 5, 3.5, "#ffc830"); line(nx + 4, ny, nx + 4, ny - 16, "#ffc830", 2); trail([[nx + 5, ny - 15], [nx + 10, ny - 11], [nx + 10, ny - 5]], "#ffc830", 3); }, 2, "#fff4a4", "#e08c1c");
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
return street_cellist_hi;
},
function(){
const shield_verified_pulse_hi = (() => {
// Pixel Grove s4 6176-6200　#6184 認証済みの青い盾マーク　12fps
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
const outer = [[82, 15], [141, 37], [134, 105], [82, 149], [30, 105], [23, 37]];
const mid = [[82, 23], [133, 42], [127, 101], [82, 139], [37, 101], [31, 42]];
const inner = [[82, 31], [125, 47], [120, 97], [82, 130], [44, 97], [39, 47]];
const blue = ["#0c1448", "#142468", "#1c3c94", "#245abc", "#2c7ce0", "#48a0f4", "#7cc4fc", "#b8e4ff", "#e8f8ff"];
const plate = bake(() => {
  part(K, () => poly(outer, (x, y) => pick(blue, 8 - (x - 23) / 28 - (y - 15) / 24 + (bay(x, y) - 0.5) * 0.7)), 3);
  part(blue[1], () => poly(mid, (x, y) => pick(blue, 1.4 + (x - 30) / 34 + (y - 20) / 46 + (bay(x, y) - 0.5) * 0.7)), 1);
  part(blue[0], () => poly(inner, (x, y) => pick(blue, (x < 82 ? 6.3 : 5) - (y - 31) / 26 - Math.abs(x - 82) / 90 + (bay(x, y) - 0.5) * 0.6)), 2);
  trail([[82, 33], [41, 48], [46, 96], [82, 127]], blue[7]);
  trail([[82, 33], [123, 48], [118, 96], [82, 127]], blue[4]);
  line(82, 17, 82, 23, blue[8]);
  trail([[82, 17], [25, 38], [32, 104]], blue[8], 2);
  for (const [x, y] of [[82, 19], [136, 40], [130, 103], [82, 144], [34, 103], [28, 40]]) {
    part(blue[0], () => oval(x, y, 3, 3, ball(x - 1, y - 1, 4, 4, ["#4c5c8c", "#8c9cc8", "#ccd8f4", "#ffffff"])), 1);
  }
});
return f => {
  const t = f % 36;
  stamp(plate);
  const pop = t >= 18 && t < 24 ? 3 : 0;
  part("#0c1c58", () => {
    part("#8cbcf4", () => trail([[57, 77 - pop], [75, 97], [110, 59 - pop]], (x, y) => pick(["#c8d8f4", "#e8f0ff", "#ffffff", "#ffffff"], 4.4 - (y - 50) / 14 + (bay(x, y) - 0.5) * 0.6), 15), 1);
  }, 3);
  trail([[55, 74 - pop], [75, 94 - pop], [108, 55 - pop]], "#ffffff", 3);
  const s = t * 9.5 - 30;
  const light = {};
  for (let i = 0; i < blue.length - 1; i++) light[col(blue[i])] = col(blue[Math.min(8, i + 3)]);
  for (let y = 15; y <= 149; y++) {
    for (let x = 23; x <= 141; x++) {
      const d = x + y * 0.6 - s;
      if (d < 0 || d >= 23) continue;
      const i = y * N + x, v = light[g[i]];
      if (v && (d < 12 || (d > 17 && d < 21))) g[i] = v;
    }
  }
  for (const [x, y, lag] of [[137, 23, 0], [23, 114, 12], [136, 126, 24]]) {
    const u = (t + lag) % 36;
    if (u < 12) { spark(x, y, u < 3 || u > 8 ? 4 : 9, "#48a0f4", "#ffffff"); oval(x, y, 1.5, 1.5, "#ffffff"); }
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
return shield_verified_pulse_hi;
},
function(){
const capybara_yuzu_bath_hi = (() => {
// Pixel Grove s4 6176-6200　#6185 ゆず風呂の丸いカピバラ　12fps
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}

const paint = (() => {
const fur = ["#3c1c1c", "#5c3020", "#7c4628", "#9c5e30", "#b87a3c", "#d09850", "#e8b870", "#f8d498"];
const wd = ["#40201c", "#643424", "#8c4c2c", "#b06c38", "#d09048", "#ecb864", "#fcdc90"];
const furred = (cx, cy, rx, ry, lift = 0) => {
  const b = ball(cx, cy, rx, ry, fur, 0.5);
  return (x, y) => {
    const c = b(x, y), h = hash(x, (y >> 2) + x * 7);
    const i = fur.indexOf(c);
    return fur[Math.max(0, Math.min(7, i + lift + (h > 0.86 ? -1 : h < 0.1 ? 1 : 0)))];
  };
};
const tub = bake(() => {
  part(K, () => { poly([[19, 110], [145, 110], [134, 144], [30, 144]], bands(82, 65, wd)); oval(82, 143, 52, 6, bands(82, 65, wd)); }, 2);
  for (let x = 36; x < 132; x += 13) { const bx = 82 + (x - 82) * 0.86; line(x, 113, bx, 148, wd[1], 2); line(x + 2, 113, bx + 2, 147, wd[5]); }
  for (const y of [121, 136]) {
    const w = 64 - (y - 110) * 0.34;
    part(K, () => rect(82 - w, y, w * 2 + 1, 6, grad(y, y + 6, ["#d8dcec", "#9ca4c0", "#6c7494", "#484c6c"])), 1);
    for (let x = 82 - w + 9; x < 82 + w; x += 19) part("#383854", () => rect(x, y + 2, 2, 2, "#e8ecf8"), 1);
  }
  part(K, () => oval(82, 109, 64, 14, grad(95, 123, [wd[6], wd[5], wd[4], wd[3]])), 2, "#fff0b8", wd[1]);
  part(wd[1], () => oval(82, 109, 57, 10, grad(99, 119, ["#2c8ca4", "#48b4c0", "#78d4d4", "#a8ece4", "#d0fcf4"])), 1);
});
const head = bake(() => {
  part(K, () => oval(82, 93, 37, 19, furred(70, 85, 48, 30)), 2);
  part(K, () => { oval(82, 65, 31, 26, furred(70, 53, 46, 39)); oval(82, 80, 25, 19, furred(72, 70, 37, 30)); }, 2);
  part(fur[1], () => oval(82, 85, 18, 13, ball(76, 78, 27, 22, ["#341820", "#4c2624", "#683828", "#844c34", "#a06844", "#b8825c"])), 2);
  for (const s of [-1, 1]) {
    oval(82 + s * 9, 80, 3, 2.5, K);
    px(82 + s * 9 - 1, 79, "#8c6054");
    arc(82 + s * 18, 60, 7, 4, 0.2, 2.95, K, 3);
    arc(82 + s * 18, 58, 8, 4, 3.6, 5.8, fur[6]);
    oval(82 + s * 22, 72, 6, 3, mix(null, "#e47060", 0.6));
    for (let k = 0; k < 3; k++) px(82 + s * (7 + k * 3), 88 + (k % 2) * 3, "#f0cca0");
  }
  line(82, 85, 82, 91, K, 2);
  trail([[73, 94], [78, 92], [82, 91], [86, 92], [91, 94]], K, 2);
  arc(82, 83, 14, 9, 3.6, 4.6, "#c8946c", 2);
});
return f => {
  const t = f % 48, bob = osc(t, 24, 2);
  stamp(tub);
  const tw = t >= 30 && t < 36 ? [4, 7, 0, 4, 7, 2][t - 30] : 0;
  for (const s of [-1, 1]) {
    const x = 82 + s * 27, y = 43 + bob + (s > 0 ? tw : 0);
    part(K, () => oval(x, y, 7, 9, furred(x - 2, y - 3, 10, 13)), 2);
    part(fur[0], () => oval(x, y + 2, 3, 5, "#a45c4c"), 1);
  }
  stamp(head, 0, bob);
  const yuzu = ["#a86414", "#d8901c", "#f4b420", "#ffd430", "#ffea5c", "#fff694", "#fffcd4"];
  const yb = ball(76, 24 + bob, 20, 18, yuzu);
  part("#7c4410", () => oval(82, 30 + bob, 14, 12.5, (x, y) => (hash(x, y) > 0.9 ? "#e8a41c" : yb(x, y))), 2);
  part("#123c24", () => poly([[83, 19 + bob], [93, 10 + bob], [105, 14 + bob], [95, 22 + bob]], grad(10 + bob, 22 + bob, ["#94dc6c", "#54b048", "#2c7c38"])), 1);
  line(85, 19 + bob, 101, 14 + bob, "#c4f090");
  line(81, 19 + bob, 84, 12 + bob, "#5c3420", 3);
  rect(74, 24 + bob, 4, 3, "#fffdf0");
  arc(82, 107 + bob, 42, 4, 0.1, 3.04, "#e8fffc", 2);
  arc(82, 112 + bob, 35, 3, 0.4, 2.7, "#c8f4f0");
  const yz = 108 + osc(t, 16, 2, 0.3);
  part("#7c4410", () => oval(35, yz, 10, 8, ball(31, yz - 4, 13, 11, yuzu)), 2);
  oval(35, yz - 5, 2, 1, "#3c8c3c");
  arc(35, yz + 6, 12, 2, 0.2, 2.9, "#e8fffc");
  for (const [x, lag] of [[24, 0], [135, 9], [123, 26]]) {
    const u = (t + lag) % 24;
    const pts = [];
    for (let k = 0; k <= 5; k++) { const y = 86 - u * 2 - k * 4; pts.push([x + Math.sin((y + lag * 3) / 7) * 5, y]); }
    trail(u < 20 ? pts : pts.slice(0, 3), "#a4c4e0", 3);
    trail(u < 20 ? pts.slice(1, 5) : pts.slice(0, 2), "#e8f6fc", 1);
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
return capybara_yuzu_bath_hi;
},
function(){
const melon_pan_crust_hi = (() => {
// Pixel Grove s4 6176-6200　#6186 格子模様の焼きたてメロンパン　12fps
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
const crust = ["#642c14", "#8c441a", "#b4641e", "#d88424", "#f0a430", "#fcc044", "#ffd864", "#ffec94", "#fff8c8"];
const dough = ["#8c5c38", "#b4824c", "#d4a868", "#ecc888", "#fce0a8", "#fff0c8"];
const bread = bake(() => {
  part(K, () => oval(82, 120, 64, 19, (x, y) => pick(dough, 6.4 - (y - 101) / 8 - (x - 50) / 60 + (hash(x, y) - 0.5) * 0.9)), 2);
  part(crust[0], () => oval(82, 89, 65, 45, (x, y) => (y > 118 - ((x - 82) / 65) ** 2 * 12 ? null : ball(74, 76, 82, 64, crust, 0.7)(x, y))), 2);
  const groove = (x, y) => {
    const i = Math.round(y) * N + Math.round(x);
    if (!g[i] || g[i] === col(crust[0])) return;
    if (((x - 82) / 63) ** 2 + ((y - 89) / 43) ** 2 > 0.93) return;
    const l = (y - 89) / 14 + (x - 82) / 34;
    const k = Math.max(0, Math.min(2, Math.round(1.2 - l * 0.7)));
    rect(x, y, 3, 2, crust[k + 1]);
    px(x + 1, y + 2, crust[Math.max(5, 7 - Math.max(0, Math.round(l)))]);
  };
  for (let k = -3; k <= 3; k++) {
    for (const s of [-1, 1]) {
      for (let y = 46; y < 117; y++) {
        const v = (y - 89) / 45, w = Math.sqrt(Math.max(0, 1 - v * v));
        const u = k * 0.34 + s * v * 0.46;
        if (Math.abs(u) <= 0.96) groove(82 + 64 * u * (0.45 + 0.55 * w), y);
      }
    }
  }
  for (let k = 0; k < 130; k++) {
    const x = 26 + (hash(k, 3) * 112 | 0), y = 50 + (hash(k, 5) * 62 | 0);
    if (((x - 82) / 58) ** 2 + ((y - 89) / 38) ** 2 < 1) {
      rect(x, y, 2, 2, "#fffaf0");
      px(x + 2, y + 1, "#e8a860"); px(x + 1, y + 2, "#c07c34");
    }
  }
  arc(82, 89, 55, 37, 3.6, 4.5, "#fff8d8", 3);
  arc(82, 89, 55, 37, 4.65, 4.8, "#fff8d8", 3);
});
return f => {
  const t = f % 36;
  stamp(bread);
  [[45, 70, 0], [99, 58, 12], [122, 93, 24], [66, 101, 18], [80, 66, 6]].forEach(([x, y, lag]) => {
    const u = (t + lag) % 36;
    if (u < 10) { spark(x, y, u < 3 || u > 6 ? 4 : 8, "#fff6b0", "#ffffff"); oval(x, y, 1.5, 1.5, "#ffffff"); }
  });
  for (let i = 0; i < 3; i++) {
    const u = (t + i * 12) % 36, x = 55 + i * 28;
    if (u >= 30) continue;
    const pts = [];
    for (let k = 0; k <= 5; k++) { const y = 40 - (u * 0.6 | 0) - k * 3; if (y > 11) pts.push([x + Math.sin((k * 3 + u) / 4) * 5, y]); }
    trail(pts, "#c0acc8", 3);
    trail(pts.slice(1, -1), "#f0e8f4", 1);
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
return melon_pan_crust_hi;
},
function(){
const cat_paw_stretch_hi = (() => {
// Pixel Grove s4 6176-6200　#6187 ぱっと開く猫の肉球　12fps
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
const cream = ["#8c5c54", "#b4806c", "#d4a484", "#ecc49c", "#fcdcb4", "#ffedd0", "#fff9ea"];
const pink = ["#8c2c54", "#b44068", "#dc5c7c", "#f47c90", "#ff9ca8", "#ffbcc0", "#ffdcdc"];
return f => {
  const t = f % 36;
  const s = t < 6 ? 0 : t < 24 ? ease(t, 6, 14) : 1 - ease(t, 24, 32);
  const toes = [[-42, -13, -1], [-18, -39, -0.4], [18, -39, 0.4], [42, -13, 1]];
  const pos = toes.map(([x, y, d]) => [82 + x * (0.76 + 0.26 * s), 89 + y * (0.8 + 0.2 * s), d]);
  for (const [x, y, d] of pos) {
    if (s > 0.25) {
      const len = 8 + s * 10;
      part("#54405c", () => poly([[x - 4 + d * 2, y - 12], [x + d * 2 + d * len * 0.15, y - 14 - len * 0.6], [x + d * 4 + d * len * 0.55, y - 13 - len], [x + 5 + d * 2, y - 13]], "#f8f4fc"), 2, "#ffffff", "#b4a8c8");
    }
  }
  const soft = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    return pick(cream, 7.4 - Math.max(0, u * 1.8 + v * 2.2 + (u * u + v * v) * 1.6) + (hash(x, y >> 1) > 0.9 ? -1 : 0) + (bay(x, y) - 0.5) * 0.7);
  };
  part(cream[0], () => {
    poly([[53, 105], [111, 105], [106, 150], [58, 150]], (x, y) => pick(cream, 6.4 - (x - 68) / 12 + (hash(x, y >> 2) > 0.85 ? -1 : 0) + (bay(x, y) - 0.5) * 0.6));
    oval(82, 97, 35 + s * 2, 31 + s * 2, soft(74, 88, 40, 38));
    for (const [x, y] of pos) { oval(x, y, 16 + s * 1.5, 17 + s * 1.5, soft(x - 3, y - 4, 19, 20)); line(82, 97, x, y, cream[5], 18); }
  }, 2);
  for (const [x, y, d] of pos) {
    arc(x, y, 15.5, 16.5, 0.5 - d * 0.3, 2.3 - d * 0.3, cream[2], 2);
    part(pink[1], () => oval(x, y + 1, 7.5 + s, 9.5 + s, ball(x - 3, y - 3, 11, 13, pink, 0.6)), 2);
    line(x - 4, y - 4, x - 2, y - 6, "#fff0f0", 2);
    px(x - 4, y - 1, "#fff0f0");
  }
  const w = 20 + s * 3;
  part(pink[1], () => {
    const c = ball(74, 94, 34, 29, pink, 0.6);
    oval(82, 104, w - 5, 14, c);
    oval(82 - w * 0.6, 111, 10, 10, c);
    oval(82 + w * 0.6, 111, 10, 10, c);
    oval(82, 108, w * 0.7, 10, c);
  }, 2);
  arc(76, 101, 9, 8, 3.4, 4.8, "#fff0f0", 3);
  oval(66, 108, 2, 1.5, "#ffdcdc");
  for (let x = 59; x <= 104; x += 5) line(x, 130 + (x % 2) * 3, x + 1, 137 + (x % 2) * 3, cream[3]);
  for (const x of [68, 82, 96]) line(x, 139, x, 149, cream[2]);
  if (t >= 14 && t < 22) { for (const [x, c] of [[24, "#ff7ca0"], [140, "#ffb430"]]) spark(x, 34, t < 16 || t > 19 ? 4 : 8, c, "#ffffff"); }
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
return cat_paw_stretch_hi;
},
function(){
const medical_otoscope_stand_hi = (() => {
// Pixel Grove s4 6176-6200　#6188 診察台の耳鼻ライト　12fps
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
const metal = ["#3c4468", "#566088", "#7884ac", "#9ca8cc", "#c0cce4", "#dce6f6", "#f4f8ff", "#ffffff"];
const teal = ["#12385c", "#1c5c8c", "#2c84b4", "#48acd4", "#78d0e8", "#b4ecf8"];
const stand = bake(() => {
  part(K, () => oval(52, 133, 34, 9, ball(42, 128, 40, 16, metal, 0.6)), 2);
  arc(52, 131, 28, 5, 0.3, 2.8, metal[2]);
  for (const x of [26, 52, 78]) {
    part(K, () => oval(x, 144, 6, 6, ball(x - 2, 142, 8, 8, ["#14162c", "#282c48", "#444c70", "#6c7498"])), 2);
    part(K, () => oval(x, 144, 2, 2, metal[5]), 1);
  }
  part(K, () => rect(47, 60, 11, 70, bands(52, 6, metal)), 2);
  part(K, () => trail([[52, 60], [52, 40], [74, 21], [103, 30], [109, 45]], metal[4], 9), 2, metal[7], metal[1]);
  trail([[50, 59], [50, 40], [73, 19], [102, 28]], metal[7], 2);
  for (const [x, y] of [[52, 60], [72, 23], [103, 31]]) {
    part(K, () => oval(x, y, 7, 7, ball(x - 2, y - 2, 9, 9, teal)), 2);
    part(teal[0], () => oval(x, y, 2, 2, metal[5]), 1, metal[7], metal[2]);
  }
  part(K, () => rect(41, 94, 23, 16, bands(52, 12, teal)), 2, teal[5], teal[0]);
  for (const y of [98, 102, 106]) line(46, y, 58, y, teal[1]);
  rect(46, 97, 12, 1, teal[5]);
  part(K, () => { poly([[98, 42], [120, 42], [139, 68], [79, 68]], bands(109, 31, metal)); oval(109, 43, 11, 4, metal[4]); }, 2);
  for (const x of [93, 109, 125]) { line(109 + (x - 109) * 0.36, 48, x, 65, metal[2]); line(110 + (x - 109) * 0.36, 48, x + 1, 65, metal[6]); }
  part(K, () => oval(109, 39, 5, 3, teal[3]), 1, teal[5], teal[1]);
});
return f => {
  const t = f % 24, p = (Math.sin(t / 24 * TAU) + 1) / 2;
  for (let i = 0; i < 6; i++) {
    const x = 85 + i * 9.6, x2 = 69 + i * 16;
    const len = 0.5 + 0.5 * ((t + i * 5) % 24 < 12 ? p : 1 - p);
    const ex = x + (x2 - x) * len, ey = 82 + 57 * len;
    line(x, 82, ex, ey, "#f4bc38", 4);
    line(x, 82, x + (ex - x) * 0.75, 82 + (ey - 82) * 0.75, "#ffe070", 2);
    line(x, 82, x + (ex - x) * 0.4, 82 + (ey - 82) * 0.4, "#fff8c4", 2);
    px(x2, 143, i % 2 ? "#f4bc38" : "#ffe070");
  }
  stamp(stand);
  part(K, () => oval(109, 71, 33, 10, grad(61, 81, [metal[6], metal[4], metal[2], metal[1]])), 2);
  oval(109, 72, 27, 7, "#e8a828");
  oval(109, 72, 24, 6, "#ffd850");
  oval(109, 72, 17 + p * 4, 4 + p, "#fff29c");
  oval(109, 72, 9 + p * 6, 2 + p * 2, "#ffffff");
  arc(109, 76, 38 + p * 3, 12 + p * 2, 0.4, 2.74, "#f4bc38", 2);
  for (const x of [80, 138]) oval(x, 70, 1.5, 1.5, metal[7]);
  if (t % 12 < 8) spark(141, 92, t % 12 < 2 || t % 12 > 5 ? 3 : 6, "#f4bc38", "#fffbe0");
  const on = t % 12 < 6;
  part(K, () => oval(109, 53, 3, 3, on ? "#60f8a8" : "#1c7048"), 1);
  if (on) px(108, 52, "#e0fff0");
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
return medical_otoscope_stand_hi;
},
function(){
const smart_air_monitor_hi = (() => {
// Pixel Grove s4 6176-6200　#6189 空気質モニター家電　12fps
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
const shell = ["#545c80", "#747ca0", "#9ca4c4", "#c0c8e0", "#dce2f2", "#eef2fc", "#fbfcff"];
const unit = bake(() => {
  part(K, () => { rect(44, 136, 17, 11, grad(136, 147, ["#8c94b0", "#545a78", "#343a54"])); rect(103, 136, 17, 11, grad(136, 147, ["#8c94b0", "#545a78", "#343a54"])); }, 2);
  part(K, () => {
    const c = bands(82, 59, shell, 0.6);
    rect(28, 52, 109, 68, c); rect(32, 46, 101, 82, c); rect(39, 41, 87, 98, c);
    oval(82, 41, 43, 10, grad(31, 51, [shell[6], shell[5], shell[4]]));
  }, 2);
  arc(82, 123, 48, 9, 0.45, 2.7, shell[1]);
  arc(82, 125, 48, 9, 0.45, 2.7, shell[6]);
  part(shell[1], () => rect(40, 57, 85, 59, "#3c4464"), 2);
  rect(43, 60, 79, 53, grad(60, 113, ["#243458", "#1a2644", "#121a32", "#0c1224"]));
  for (let x = 48; x < 120; x += 10) line(x, 62, x, 111, "#1c3454");
  for (let y = 74; y < 110; y += 12) line(45, y, 120, y, "#1c3454");
  line(46, 63, 58, 63, "#8ca4d4"); line(46, 63, 46, 74, "#8ca4d4");
  for (let x = 37; x < 46; x += 3) for (let y = 126; y < 134; y += 3) px(x, y, shell[1]);
});
return f => {
  const t = f % 24, p = (Math.sin(t / 24 * TAU) + 1) / 2;
  stamp(unit);
  const sets = [["#0c5c64", "#14948c", "#24c4a4", "#50e4bc"], ["#14747c", "#20b4a0", "#44dcb8", "#8cf4d4"], ["#1c8c90", "#38d4b4", "#7cf4d0", "#d4fff0"]];
  const cs = sets[p > 0.66 ? 2 : p > 0.33 ? 1 : 0];
  part(K, () => oval(82, 34, 33, 12, grad(22, 46, [cs[3], cs[2], cs[1], cs[0]])), 2);
  part(cs[0], () => oval(82, 33, 23, 7, grad(26, 40, ["#c0c8e0", "#eef2fc", "#ffffff"])), 1);
  arc(82, 33, 15, 4, 3.4, 5.2, "#ffffff");
  arc(82, 34, 29, 10, 3.5, 4.3, "#e8fff8", 2);
  const spread = Math.round(p * 5);
  for (const s of [-1, 1]) {
    line(82 + s * (40 + spread), 28, 82 + s * (49 + spread), 23, cs[2], 3);
    line(82 + s * (26 + spread / 2), 19, 82 + s * (31 + spread), 12, cs[2], 3);
  }
  let prev = null;
  for (let x = 44; x <= 120; x++) {
    const a = (x - 44) / 76 * TAU;
    const y = Math.round(90 - Math.sin(a * 2 - t * TAU / 24) * 12 - Math.sin(a * 3 + t * TAU / 24) * 3);
    for (let yy = y + 2; yy < 111; yy++) {
      const d = (yy - y) / 22;
      if (bay(x, yy) > d) px(x, yy, d < 0.35 ? "#1c8c5c" : "#146448");
    }
    if (prev !== null) { line(x - 1, prev, x, y, "#48ec8c", 3); line(x - 1, prev - 1, x, y - 1, "#c4ffd8"); }
    prev = y;
  }
  for (let i = 0; i < 3; i++) oval(50 + i * 8, 66, 2, 2, i === ((t / 8) | 0) ? "#ffe458" : "#4c6488");
  rect(100, 64, 16, 5, "#48c4f0"); rect(101, 65, 8 + ((t / 4) | 0), 1, "#d4f6ff");
  for (let i = 0; i < 4; i++) {
    const c = [["#146c48", "#38d478", "#b4ffd0"], ["#146c48", "#38d478", "#b4ffd0"], ["#8c6414", "#f8c838", "#fff4b0"], ["#545c80", "#9ca4c4", "#eef2fc"]][i];
    part(c[0], () => oval(61 + i * 14, 126, 3, 3, c[1]), 1, c[2]);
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
return smart_air_monitor_hi;
},
function(){
const bottle_cap_flick_hi = (() => {
// Pixel Grove s4 6176-6200　#6190 ふた弾きサッカー遊び　12fps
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
const wd = ["#40201c", "#643424", "#8c4c2c", "#b06c38", "#d09048", "#ecb864"];
const felt = ["#14503c", "#1c6c48", "#288854", "#38a460", "#50bc6c", "#74d47c"];
const board = bake(() => {
  const grain = (x, y) => pick(wd, (((y + Math.sin(x / 13) * 2) | 0) % 4 === 0 && hash(x >> 3, y) > 0.3 ? 2.4 : 3.9) - (x - 82) / 100 + (bay(x, y) - 0.5) * 0.7);
  part(K, () => poly([[20, 52], [143, 52], [149, 130], [14, 130]], grain), 2, wd[5], wd[1]);
  part(K, () => rect(14, 130, 136, 12, grad(130, 142, [wd[3], wd[2], wd[1]])), 2, wd[4], wd[0]);
  part(wd[0], () => poly([[30, 60], [134, 60], [140, 122], [24, 122]], (x, y) => pick(felt, 5 - (y - 60) / 20 - (x - 50) / 110 + (hash(x, y) - 0.5) * 0.9)), 2);
  line(31, 61, 133, 61, felt[0], 2);
  line(82, 62, 82, 121, "#d4f4d8", 2);
  arc(82, 91, 19, 15, 0, TAU, "#d4f4d8", 2);
  oval(82, 91, 2.5, 2, "#d4f4d8");
  for (const [x, y] of [[20, 57], [142, 57], [19, 124], [143, 124]]) part(wd[0], () => oval(x, y, 2, 2, "#f8d060"), 1, "#fff4b0");
});
const goal = bake(() => {
  part(K, () => rect(121, 58, 18, 53, (x, y) => ((x + y) % 6 === 0 || (x - y + 120) % 6 === 0 ? "#f0f4fc" : x > 134 ? "#384460" : "#506084")), 2);
  part(K, () => { rect(113, 54, 6, 52, bands(115, 3, ["#8c94b0", "#c8d0e4", "#f4f8ff", "#ffffff"])); rect(113, 54, 26, 6, grad(54, 60, ["#ffffff", "#dce4f4", "#a4acc8"])); rect(113, 101, 26, 6, grad(101, 107, ["#ffffff", "#dce4f4", "#a4acc8"])); }, 2);
  for (const y of [65, 78, 91]) rect(113, y, 6, 4, "#e4484c");
});
const cap = (x, y, cs) => {
  part(K, () => {
    const side = bands(x, 20, cs);
    oval(x, y + 8, 19, 12, side);
    rect(x - 19, y, 39, 8, side);
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20;
      oval(x + Math.cos(a) * 19, y + Math.sin(a) * 12 + 3, 2, 3, i % 2 ? cs[1] : cs[3]);
    }
    oval(x, y, 19, 12, grad(y - 12, y + 12, [cs[5], cs[4], cs[3], cs[2]]));
  }, 2);
  for (let i = 0; i < 10; i++) { const a = 0.2 + i * 0.3; line(x + Math.cos(a) * 18, y + Math.sin(a) * 11 + 4, x + Math.cos(a) * 18, y + Math.sin(a) * 11 + 10, cs[0]); }
  part(cs[1], () => oval(x, y, 13, 8, ball(x - 4, y - 3, 17, 11, cs)), 1);
  arc(x, y, 15.5, 9.5, 3.4, 4.6, cs[6], 2);
  arc(x, y, 15.5, 9.5, 0.3, 1.2, cs[1]);
  for (const [dx, dy] of [[0, -3], [-4, 1], [4, 1], [0, 0]]) oval(x + dx, y + dy, 1.5, 1, cs[6]);
};
return f => {
  const t = f % 36;
  stamp(board);
  stamp(goal);
  const hit = 9;
  const blue = t < 4 ? 48 : t < 6 ? 48 - (t - 3) * 4 : t < hit ? 40 + (t - 5) * 8 : t < 16 ? 64 - ease(t, hit, 16) * 4 : t < 28 ? 60 : 60 - ease(t, 28, 34) * 12;
  const bx = t < hit ? 90 : t < 20 ? 90 + ease(t, hit, 20) * 38 : t < 28 ? 128 - (t > 21 && t < 24 ? 2 : 0) : 90;
  const hop = t >= hit && t < 17 ? Math.round(Math.sin((t - hit) / 8 * Math.PI) * 9) : 0;
  const red = 78 - (t >= 11 && t < 26 ? Math.round(Math.sin((t - 11) / 15 * Math.PI) * 6) : 0);
  oval(101, red + 12, 20, 9, mix(null, felt[0], 0.6));
  cap(100, red, ["#4c0c20", "#7c1428", "#ac2030", "#d83438", "#f45448", "#ff8468", "#ffd4c4"]);
  if (t < 28 || t > 31) {
    oval(bx + 1, 104, 7 - hop / 3, 3, felt[0]);
    part("#5c5870", () => oval(bx, 97 - hop, 7.5, 7.5, (x, y) => (hash(x >> 1, y >> 1) > 0.78 ? "#c4c0d4" : ball(bx - 3, 94 - hop, 11, 11, ["#9c98b4", "#c4c0d4", "#e4e0ec", "#f8f6fc", "#ffffff"])(x, y))), 2);
    trail([[bx - 4, 95 - hop], [bx, 98 - hop], [bx + 4, 96 - hop]], "#9c98b4");
    line(bx - 2, 93 - hop, bx + 2, 95 - hop, "#c4c0d4");
  }
  oval(blue + 1, 112, 20, 9, mix(null, felt[0], 0.6));
  cap(blue, 100, ["#0c1c54", "#14348c", "#1c50b8", "#2c74e0", "#4c9cfc", "#80c4ff", "#dcf4ff"]);
  if (t >= 4 && t < 10) for (let k = 0; k < 3; k++) line(blue - 36 + k * 3, 94 + k * 9, blue - 24 + k * 2, 94 + k * 9, "#e4fff0", 2);
  if (t >= 3 && t < 7) {
    const skin = ["#a45c50", "#cc8064", "#eca880", "#fcc89c", "#ffe4c4"];
    part(K, () => { line(blue - 28, 112, 23, 140, skin[2], 12); oval(blue - 26, 110, 6, 6, ball(blue - 28, 108, 8, 8, skin)); }, 2, skin[4], skin[1]);
    oval(blue - 24, 108, 2, 2, "#ffd4d4");
  }
  if (t >= hit && t < 13) spark(75, 85, t < 11 ? 9 : 5, "#ffd830", "#ffffff");
  if (t >= 20 && t < 28) for (const [x, y, r, c] of [[113, 34, 8, "#ffc028"], [140, 28, 5, "#ff6458"], [90, 37, 6, "#48a4fc"]]) spark(x, y, t % 4 < 2 ? r : r - 2, c, "#ffffff");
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
return bottle_cap_flick_hi;
}
]);
