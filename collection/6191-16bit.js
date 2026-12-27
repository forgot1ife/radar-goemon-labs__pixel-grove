window.pixelBatch("6191-16bit",[
function(){
const folding_scissors_16bit = (() => {
// Pixel Grove s4 6176-6200　#6191 折りたたみ携帯はさみ　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const steel = ["#4c5474", "#7c88a8", "#b4c0da", "#e4ecfa", "#ffffff"];
const half = (s, open, u) => {
  const px0 = 34, py0 = 32;
  const len = 9 + 17 * u;
  const tx = px0 + Math.sin(s * open) * len, ty = py0 - Math.cos(open) * len;
  const lx = px0 + (s * 14) * (1 - u) - s * (Math.sin(open) * 17 + 6) * u;
  const ly = py0 + 5 * (1 - u) + 19 * u;
  part(K, () => poly([[px0 - 3, py0 + 1], [tx, ty], [px0 + s * 3, py0 - 1], [px0 + 3, py0 + 1]], s < 0 ? steel[3] : steel[2]));
  line(px0, py0 - 2, tx, ty + 1, s < 0 ? steel[4] : steel[3]);
  part(K, () => trail([[px0, py0], [px0 + (lx - px0) * 0.55, py0 + (ly - py0) * 0.4], [lx, ly - 7 * u]], steel[2], 3), 1, steel[4]);
  part(K, () => {
    oval(lx, ly, 8, 8, ball(lx - 3, ly - 3, 11, 11, steel));
    oval(lx, ly, 4, 4, "");
  });
  arc(lx, ly, 4, 4, 0, TAU, K);
};
return f => {
  const t = (f + 16) % 48;
  const u = t < 6 ? 0 : t < 14 ? ease(t, 6, 14) : t < 40 ? 1 : 1 - ease(t, 40, 47);
  let open = 0.05;
  if (t >= 14 && t < 19) open = 0.05 + ease(t, 14, 18) * 0.55;
  else if (t >= 19 && t < 34) {
    const k = (t - 19) % 8;
    open = [0.6, 0.45, 0.08, 0.02, 0.08, 0.3, 0.5, 0.6][k];
  } else if (t >= 34 && t < 40) open = 0.6 - ease(t, 34, 39) * 0.55;
  half(1, open * u, u);
  half(-1, open * u, u);
  part(K, () => oval(34, 32, 3, 3, ball(33, 31, 4, 4, ["#8a5a10", "#d8a020", "#ffd848", "#fff4b0"])));
  px(34, 32, K);
  if (t >= 21 && t < 25 || t >= 29 && t < 33) { spark(34, 8, t % 8 < 6 ? 3 : 1, "#48a0f8", "#ffffff"); line(23, 12, 27, 15, "#48a0f8"); line(45, 12, 41, 15, "#48a0f8"); }
  if (t >= 6 && t < 14) { arc(34, 33, 27, 25, 3.5 + t * 0.12, 4.1 + t * 0.12, "#9ab8e8"); arc(34, 33, 27, 25, 0.4 + t * 0.12, 1 + t * 0.12, "#9ab8e8"); }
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
return folding_scissors_16bit;
},
function(){
const modular_cube_shelf_16bit = (() => {
// Pixel Grove s4 6176-6200　#6192 組替えキューブ収納　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const white = ["#aab2c8", "#d4dae8", "#f2f4fa", "#ffffff"];
const wood = ["#8a5228", "#b97c3c", "#dba560", "#f4cc8c"];
const cube = (x, y, cs, back) => {
  part(K, () => rect(x, y, 16, 16, cs[2]), 1, cs[3], cs[0]);
  rect(x + 2, y + 2, 12, 12, back);
  rect(x + 2, y + 2, 12, 2, K);
  rect(x + 2, y + 2, 2, 12, cs[0]);
  rect(x + 4, y + 12, 10, 2, cs[1]);
};
const shelf = bake(() => {
  cube(9, 42, white, "#8c94ac");
  cube(26, 42, wood, "#6c3c20");
  cube(43, 42, white, "#8c94ac");
  cube(26, 25, white, "#8c94ac");
  cube(43, 25, wood, "#6c3c20");
  cube(43, 8, white, "#8c94ac");
  for (let k = 0; k < 10; k++) { rect(27 + (hash(k, 1) * 11 | 0), 42 + (k % 2 ? 0 : 15), 3, 1, wood[1]); rect(44 + (hash(k, 2) * 11 | 0), 25 + (k % 2 ? 0 : 15), 3, 1, wood[1]); }
  [["#e2554f", 12, 9], ["#f4b830", 15, 8], ["#48a878", 18, 10]].forEach(([c, x, h]) => part(K, () => rect(x, 56 - h, 2, h, c)));
  part(K, () => { oval(34, 53, 4, 3, "#f8f0e0"); rect(32, 46, 3, 4, "#f8f0e0"); });
  part(K, () => rect(47, 51, 8, 5, "#e8784c"), 1, "#ffb088");
  part("#1c4a2c", () => { oval(49, 48, 2, 3, "#58b058"); oval(53, 48, 2, 3, "#78c860"); oval(51, 46, 2, 3, "#98dc78"); });
  part(K, () => { oval(51, 36, 4, 4, ball(49, 34, 6, 6, ["#8c3c70", "#c8609c", "#f498c8", "#ffd0ec"])); });
  part(K, () => oval(51, 15, 3, 4, ball(50, 13, 5, 6, ["#247890", "#38b0c0", "#80e4e4", "#d8ffff"])));
  line(51, 11, 53, 9, "#48a050", 2);
});
return f => {
  const t = f % 48;
  const o = t < 8 ? 0 : t < 18 ? ease(t, 8, 18) : t < 30 ? 1 : 1 - ease(t, 30, 40);
  stamp(shelf);
  const d = Math.round(o * 7);
  const x = 28 - d, y = 27 + d;
  if (d) {
    part(K, () => {
      poly([[x, y], [28, 27], [40, 27], [x + 12, y]], "#8cc8f8");
      poly([[x + 12, y], [40, 27], [40, 39], [x + 12, y + 12]], "#1c4ea0");
    });
    rect(30, 28, 8, 2, "#24406c");
  }
  part(K, () => rect(x, y, 13, 13, grad(y, y + 13, ["#58a8f4", "#3c88e0", "#2c6cc0"])), 1, "#a8dcff", "#1c4ea0");
  rect(x + 4, y + 5, 5, 2, "#fff4c0");
  rect(x + 4, y + 7, 5, 1, "#1c4ea0");
  if (t >= 18 && t < 28) spark(x - 3, y - 2, t < 20 || t > 25 ? 1 : 3, "#f4b830", "#fffbe0");
  if (t % 24 < 8) spark(17, 21, t % 24 < 2 || t % 24 > 5 ? 1 : 2, "#f4b830", "#fffbe0");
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
return modular_cube_shelf_16bit;
},
function(){
const seismic_wave_model_16bit = (() => {
// Pixel Grove s4 6176-6200　#6193 ばねの地震波模型　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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

const paint = (() => {
const wood = ["#5a2e20", "#86482a", "#b46c38", "#dc9a54"];
const stand = bake(() => {
  part(K, () => rect(8, 47, 52, 7, grad(47, 54, [wood[3], wood[2], wood[1], wood[0]])));
  for (let x = 13; x < 57; x += 6) rect(x, 48, 1, 3, K);
  for (const x of [8, 55]) {
    part(K, () => rect(x, 19, 5, 29, bands(x + 2, 3, wood)));
    part(K, () => oval(x + 2, 18, 3, 3, ball(x + 1, 17, 4, 4, ["#8a5a10", "#d8a020", "#ffd848", "#fff4b0"])));
  }
});
return f => {
  const t = f % 32;
  const p = t < 16 ? t / 16 : (32 - t) / 16;
  stamp(stand);
  const n = 11, pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const e = (u - p) / 0.2;
    const shift = -e * Math.exp(-e * e) * 8 * Math.min(1, Math.min(u, 1 - u) * 7);
    pts.push([16 + u * 35 + shift, Math.abs(e) < 0.9]);
  }
  for (let i = 0; i < n - 1; i++) line(pts[i][0] + 1, 23, pts[i + 1][0] - 1, 43, "#6c7894");
  pts.forEach(([x, hot]) => {
    part(K, () => arc(x, 33, 2, 10, -1.57, 1.57, hot ? "#ffc830" : "#c4cee4", 2), 1, hot ? "#fff6b0" : "#ffffff");
  });
  line(13, 33, pts[0][0], 23, "#8c98b4", 2);
  line(pts[n - 1][0] + 1, 43, 55, 33, "#8c98b4", 2);
  const mx = 16 + p * 35, dir = t < 16 ? 1 : -1;
  part(K, () => poly([[mx - 4, 8], [mx + 4, 8], [mx, 16]], "#f8803c"), 1, "#ffc888");
  for (let k = 1; k <= 2; k++) rect(mx - dir * (k * 4 + 3), 10, 2, 2, ["#f8803c", "#f8a868"][k - 1]);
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
return seismic_wave_model_16bit;
},
function(){
const thermal_printer_pos_16bit = (() => {
// Pixel Grove s4 6176-6200　#6194 小型レシート発行機　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const black = ["#14141f", "#24253a", "#393c58", "#565c7e", "#848cb0"];
const body = bake(() => {
  part("#08080f", () => {
    const c = grad(37, 61, [black[3], black[2], black[2], black[1]]);
    rect(13, 41, 43, 17, c);
    rect(15, 39, 39, 22, c);
    rect(17, 37, 35, 8, c);
  }, 1, black[4], black[0]);
  rect(19, 38, 31, 3, "#08080f");
  rect(20, 41, 29, 1, black[4]);
  part("#08080f", () => rect(18, 46, 22, 10, black[1]), 1, black[0], black[4]);
  for (let y = 48; y < 55; y += 2) rect(21, y, 16, 1, black[3]);
  part("#08080f", () => oval(47, 53, 3, 3, ball(46, 52, 4, 4, ["#8c1c2c", "#c83440", "#f46464", "#ffc0b0"])));
});
return f => {
  const t = (f + 20) % 40;
  const cut = t >= 30;
  const h = cut ? 5 : Math.round(5 + Math.min(t, 28) / 28 * 27);
  stamp(body);
  const paper = (x0, y1, hh, scroll, dx) => {
    part(K, () => {
      rect(x0, y1 - hh, 25, hh, (x, y) => (x > x0 + 20 ? "#d8dce8" : "#fffdf6"));
      for (let x = 0; x < 25; x++) if (x % 4 < 2) rect(x0 + x, y1 - hh - 1, 1, 1, "#fffdf6");
    });
    for (let j = 3; j < hh - 1; j += 4) {
      const y = y1 - hh + j, k = ((j - scroll) >> 2) & 3;
      if (k === 3) { rect(x0 + 4, y, 8, 1, "#4a4c6c"); rect(x0 + 16, y, 5, 1, "#4a4c6c"); }
      else for (let x = 3; x < 22 - k * 3; x++) px(x0 + x, y + [0, 0, -1, -1][(x + k + dx) % 4], "#5a5c80");
    }
  };
  paper(22, 39, h, 0, 0);
  if (cut) {
    const u = t - 30, rise = u * 1.2 | 0;
    if (u < 8) paper(22 + Math.round(Math.sin(u / 2.4) * 3) + u * 0.5 | 0, 33 - rise, Math.max(8, 27 - u * 3), 0, 0);
    if (u < 3) { line(17, 34, 51, 34, "#f8b830"); spark(53, 33, 2 - u + 1, "#f8b830", "#ffffff"); spark(15, 33, 2 - u + 1, "#f8b830", "#ffffff"); }
  }
  rect(19, 39, 31, 1, "#08080f");
  px(49, 46, t % 8 < 4 || cut ? "#60f890" : "#1c6040");
  px(50, 46, t % 8 < 4 || cut ? "#60f890" : "#1c6040");
  px(49, 45, t % 8 < 4 ? "#d0ffe0" : "#1c6040");
  if (!cut && t < 28 && t % 4 < 2) { line(9, 36, 11, 38, "#58a8f0"); line(60, 36, 58, 38, "#58a8f0"); line(8, 42, 10, 42, "#58a8f0"); line(61, 42, 59, 42, "#58a8f0"); }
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
return thermal_printer_pos_16bit;
},
function(){
const public_clock_pillar_16bit = (() => {
// Pixel Grove s4 6176-6200　#6195 駅前の四面時計柱　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const green = ["#0e2c2a", "#17463c", "#236650", "#38886a", "#66b490"];
const gold = ["#8a5a14", "#c89024", "#f4c844", "#fff098"];
const tower = bake(() => {
  part(K, () => rect(22, 57, 25, 4, bands(34, 13, green)), 1, green[4]);
  part(K, () => rect(25, 53, 19, 5, bands(34, 10, green)), 1, green[4]);
  part(K, () => rect(29, 37, 11, 16, bands(34, 6, green)));
  for (const x of [32, 36]) rect(x, 39, 1, 12, green[0]);
  for (const y of [37, 49]) part(K, () => rect(27, y, 15, 3, bands(34, 8, gold)), 1, gold[3]);
  part(K, () => oval(34, 23, 15, 15, ball(29, 18, 22, 22, green)));
  oval(34, 23, 12, 12, gold[1]);
  oval(34, 23, 11, 11, ball(31, 19, 18, 18, ["#d8d0c4", "#f4ecdc", "#fffaec"], 0.4));
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    line(34 + Math.sin(a) * (i % 3 ? 10 : 8), 23 - Math.cos(a) * (i % 3 ? 10 : 8), 34 + Math.sin(a) * 10, 23 - Math.cos(a) * 10, K);
  }
  part(K, () => rect(32, 7, 5, 2, gold[2]));
  for (const s of [-1, 1]) part(K, () => trail([[34 + s * 6, 38], [34 + s * 17, 36], [34 + s * 18, 33]], green[2], 2));
});
return f => {
  const t = f % 48;
  stamp(tower);
  const glow = [t % 24 < 12, t % 24 >= 12, t % 24 >= 12];
  const lamp = (x, y, r, on) => {
    part(K, () => oval(x, y, r, r, on ? ball(x - 1, y - 1, r + 1, r + 1, ["#f49a20", "#ffcc3c", "#fff070", "#fffce0"]) : "#a87838"));
  };
  lamp(34, 5, 2, glow[0]);
  for (const s of [-1, 1]) {
    lamp(34 + s * 18, 31, 3, glow[s < 0 ? 1 : 2]);
    part(K, () => rect(34 + s * 18 - 2, 27, 5, 2, green[3]));
    if (glow[s < 0 ? 1 : 2]) for (const [dx, dy] of [[-5, 3], [5, 3], [0, 6]]) line(34 + s * 18 + dx * 0.9, 31 + dy * 0.9, 34 + s * 18 + dx * 1.3, 31 + dy * 1.3, "#f8b830");
  }
  if (glow[0]) for (const s of [-1, 1]) { line(34 + s * 5, 4, 34 + s * 8, 4, "#f8b830"); line(34 + s * 4, 2, 34 + s * 6, 1, "#f8b830"); }
  const m = t / 48 * TAU, h = 5.3 + t / 48 * TAU / 12;
  line(34, 23, 34 + Math.sin(h) * 5, 23 - Math.cos(h) * 5, K, 2);
  line(34, 23, 34 + Math.sin(m) * 9, 23 - Math.cos(m) * 9, "#c8342c");
  oval(34, 23, 1, 1, gold[2]);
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
return public_clock_pillar_16bit;
},
function(){
const alpine_train_viaduct_16bit = (() => {
// Pixel Grove s4 6176-6200　#6196 アルプスの石橋列車　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const clip = c => x => (x < 7 || x > 61 ? null : c);
const scene = bake(() => {
  part(K, () => { rect(6, 11, 57, 48, grad(11, 45, ["#3c8ce0", "#58a8ec", "#80c4f4", "#b4e0fa", "#e0f4ff"])); rect(8, 9, 53, 52, grad(11, 45, ["#3c8ce0", "#58a8ec", "#80c4f4", "#b4e0fa", "#e0f4ff"])); });
  const peak = (cx, top, w, c) => {
    poly([[cx - w, 46], [cx, top], [cx + w, 46]], clip(c[0]));
    poly([[cx, top], [cx + w, 46], [cx + w * 0.25, 46]], clip(c[1]));
    const h = (46 - top) * 0.4;
    poly([[cx - w * 0.4, top + h], [cx, top], [cx + w * 0.4, top + h], [cx + w * 0.2, top + h - 2], [cx + 1, top + h + 2], [cx - w * 0.2, top + h - 2]], clip("#ffffff"));
    poly([[cx, top], [cx + w * 0.4, top + h], [cx + w * 0.2, top + h - 2], [cx + 2, top + h]], clip("#c4d8f4"));
  };
  peak(16, 20, 17, ["#8498c4", "#64749c"]);
  peak(53, 17, 18, ["#8498c4", "#64749c"]);
  peak(35, 13, 20, ["#98acd4", "#7484b0"]);
  for (let x = 7; x <= 61; x++) {
    const y = 52 + Math.round(Math.sin(x / 7) * 2);
    rect(x, y, 1, 61 - y, "#3c8c50");
    px(x, y, "#70c060");
  }
  for (const [x, y] of [[11, 55], [25, 56], [38, 54], [51, 56], [59, 54]]) part("#143c2c", () => poly([[x - 3, y + 3], [x, y - 5], [x + 3, y + 3]], "#24684c"));
  part(K, () => {
    rect(7, 41, 55, 4, "#d8c8a8");
    rect(7, 45, 55, 13, (x, y) => ((y % 4 === 0) || (x + ((y / 4) | 0) * 3) % 7 === 0 ? "#8c7464" : "#b8a088"));
    for (const x of [17, 34, 51]) { oval(x, 52, 6, 5, ""); rect(x - 6, 52, 13, 7, ""); }
  });
  for (const x of [17, 34, 51]) {
    for (let y = 47; y < 58; y++) {
      for (let xx = x - 6; xx <= x + 6; xx++) {
        if (((xx - x) / 6.4) ** 2 + (Math.min(0, y - 52) / 5.4) ** 2 <= 1 && !g[y * N + xx]) px(xx, y, y > 54 ? "#3c8c50" : "#80c4f4");
      }
    }
    arc(x, 52, 7, 6, Math.PI, TAU, "#ecdcbc");
  }
  rect(7, 41, 55, 1, "#f8ecd0");
});
return f => {
  const t = f % 48;
  stamp(scene);
  const x0 = (t * 1.5 + 34) % 72 - 14;
  for (let k = 0; k < 3; k++) {
    const x = Math.round(x0 - k * 15);
    part(K, () => {
      rect(x, 32, 14, 8, clip("#d83438"));
      if (k === 0) poly([[x + 13, 32], [x + 17, 35], [x + 17, 39], [x + 13, 39]], clip("#d83438"));
      rect(x + 1, 30, 11, 2, clip("#e8ecf4"));
      rect(x, 38, 14, 2, clip("#8c1c2c"));
    });
    for (let i = 0; i < 3; i++) rect(x + 2 + i * 4, 34, 3, 3, clip(i === 0 ? "#d0f4ff" : "#90d8f8"));
    for (let xx = x; xx < x + 14; xx++) px(xx, 37, clip("#ffd848"));
    for (const w of [3, 10]) oval(x + w, 40.5, 1.5, 1, clip(K));
  }
  for (let k = 1; k <= 4; k++) {
    const sx = x0 + 9 - k * 7, sy = 28 - k * 2.6 + osc(t + k * 6, 12, 1);
    const r = 1.4 + k * 0.6;
    oval(sx, sy, r, r * 0.8, clip("#dce8f8"));
    oval(sx - 0.5, sy - 0.6, r * 0.7, r * 0.55, clip("#ffffff"));
  }
  for (const [x, y, lag] of [[12, 15, 0], [56, 13, 24]]) {
    const u = (t + lag) % 48;
    if (u < 10) spark(x, y, u < 3 || u > 7 ? 1 : 2, "#ffffff", "#fffbe0");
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
return alpine_train_viaduct_16bit;
},
function(){
const thorn_vine_ledge_16bit = (() => {
// Pixel Grove s4 6176-6200　#6197 茨が這う崖の足場　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
const rock = ["#43241e", "#6a3c2c", "#94593a", "#bc7e4e", "#e0a870"];
const ledge = bake(() => {
  part(K, () => poly([[9, 27], [18, 24], [30, 26], [43, 23], [57, 26], [60, 33], [54, 40], [50, 52], [42, 54], [34, 61], [27, 53], [18, 49], [14, 40], [8, 34]], (x, y) => pick(rock, 4.3 - (y - 23) / 9 - (x - 34) / 30 + (bay(x, y) - 0.5) * 0.8)), 1, rock[4], rock[0]);
  for (const c of [[[15, 34], [23, 39], [21, 47]], [[34, 31], [31, 43], [37, 49], [34, 57]], [[52, 31], [45, 39], [48, 47]], [[23, 39], [30, 37]], [[45, 39], [39, 38]]]) {
    trail(c, rock[0]);
    trail(c.map(([x, y]) => [x + 1, y]), rock[3]);
  }
  poly([[9, 27], [18, 24], [30, 26], [43, 23], [57, 26], [50, 30], [36, 31], [20, 30]], mix("#e0a870", "#f4c890", 0.4));
  for (let k = 0; k < 40; k++) { const x = 12 + (hash(k, 8) * 44 | 0), y = 33 + (hash(k, 9) * 22 | 0); if (g[y * N + x] && g[y * N + x] !== col(K)) px(x, y, k % 2 ? rock[1] : rock[3]); }
});
const green = ["#0e3426", "#1c5436", "#2e7a44", "#4ea454", "#8cd068"];
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(ledge);
  const vine = (pts, lag) => {
    const moved = pts.map(([x, y], i) => [x + (i % 2 ? Math.sin(ph + lag + i) * 1.2 : 0), y + Math.sin(ph + lag + i * 1.7) * 1.1]);
    part(K, () => trail(moved, green[2], 3), 1, green[3], green[1]);
    for (let i = 1; i < moved.length; i++) {
      const [ax, ay] = moved[i - 1], [bx, by] = moved[i];
      const mx = (ax + bx) / 2, my = (ay + by) / 2, s = i % 2 ? -1 : 1;
      part("#4a0c18", () => { px(mx, my + s * 3, "#ff5c5c"); px(mx - 1, my + s * 2, "#e8384c"); px(mx, my + s * 2, "#e8384c"); });
    }
  };
  vine([[11, 25], [18, 20], [25, 26], [33, 19], [41, 24], [48, 17], [55, 23], [57, 18]], 0);
  vine([[22, 25], [25, 33], [19, 39], [24, 47]], 2);
  vine([[46, 22], [42, 31], [48, 38], [43, 45], [45, 51]], 4);
  [[15, 22, -1], [28, 21, 1], [37, 21, -1], [52, 19, 1], [20, 41, -1], [49, 36, 1], [43, 48, -1], [23, 31, 1], [33, 20, 1]].forEach(([x, y, s], i) => {
    const sw = Math.sin(ph + i * 1.9) * 2;
    const tip = [x + s * 7, y - 4 + sw];
    part(K, () => poly([[x, y], [x + s * 2, y - 5 + sw * 0.5], tip, [x + s * 5, y + 1 + sw * 0.5]], i % 3 ? green[3] : green[2]), 1, green[4]);
    line(x, y, tip[0] - s * 2, tip[1] + 1, green[1]);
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
return thorn_vine_ledge_16bit;
},
function(){
const embroidered_apron_16bit = (() => {
// Pixel Grove s4 6176-6200　#6198 花刺繍のカフェエプロン　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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

const paint = (() => {
const linen = ["#8c6c50", "#b4946c", "#d4b88c", "#ead4a8", "#f8e8c4"];
const flower = (x, y, c, c2) => {
  for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) oval(x + dx, y + dy, 1, 1, c);
  px(x - 1, y - 2, c2);
  px(x, y, "#fff6c0");
};
const apron = bake(() => {
  part(K, () => {
    poly([[18, 19], [50, 19], [57, 54], [11, 54]], (x, y) => pick(linen, 3.2 - Math.abs(x - 28) / 14 - (y - 19) / 60 + (hash(x, y) - 0.5) * 0.9 + (bay(x, y) - 0.5) * 0.5));
    for (let x = 14; x < 57; x += 6) oval(x, 54, 3, 3, linen[2]);
  });
  for (const s of [-1, 1]) trail([[34 + s * 9, 22], [34 + s * 15, 52]], linen[1]);
  for (let x = 13; x < 56; x += 3) px(x, 51, "#c8343c");
  part(K, () => rect(17, 14, 35, 7, grad(14, 21, [linen[4], linen[3], linen[2], linen[1]])));
  for (let x = 19; x < 51; x += 3) { px(x, 16, "#8c6c50"); px(x, 19, "#8c6c50"); }
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  for (const s of [-1, 1]) {
    const a = Math.sin(ph + (s > 0 ? 1.6 : 0)) * 3;
    part(K, () => {
      trail([[34 + s * 17, 17], [34 + s * 23, 18], [34 + s * 24 + a * 0.4, 30], [34 + s * 23 + a, 42]], linen[2], 3);
    }, 1, linen[4]);
    part(K, () => rect(34 + s * 23 + a - 2, 42, 5, 4, linen[3]));
    for (let k = -2; k <= 2; k += 2) px(34 + s * 23 + a + k, 46, linen[1]);
  }
  stamp(apron);
  const w = Math.round(Math.sin(ph));
  part(K, () => poly([[21, 30 + w], [47, 30 - w], [46, 45], [42, 48], [26, 48], [22, 45]], (x, y) => pick(linen, 3.6 - (x - 21) / 18 + (bay(x, y) - 0.5) * 0.7)), 1, linen[4], linen[1]);
  line(22, 33 + w, 46, 33 - w, "#a8805c");
  for (let x = 23; x < 46; x += 3) px(x, 31 + Math.round(w * (34 - x) / 13), "#c8343c");
  part("#7c5434", () => {
    line(34, 37, 34, 45, "#4c9048");
    oval(31, 42, 2, 1, "#64ac54"); oval(37, 43, 2, 1, "#64ac54");
    flower(34, 37, "#e8404c", "#ff9a90");
    flower(27, 40, "#ffc02c", "#fff090");
    flower(41, 39, "#ffc02c", "#fff090");
  });
  flower(17, 46, "#e8404c", "#ff9a90");
  flower(52, 46, "#ffc02c", "#fff090");
  flower(23, 25, "#ffc02c", "#fff090");
  line(17, 46, 20, 49, "#4c9048");
  line(52, 46, 49, 49, "#4c9048");
  for (const [x, y, lag] of [[11, 27, 0], [57, 9, 16]]) {
    const u = (t + lag) % 32;
    spark(x, y, u < 8 ? 2 : u < 12 ? 1 : 0, "#f8b830", "#fffbe0");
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
return embroidered_apron_16bit;
},
function(){
const spiced_apple_cider_16bit = (() => {
// Pixel Grove s4 6176-6200　#6199 シナモン林檎ホット酒　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const mug = ["#1c5c6c", "#2c8490", "#48acb0", "#7cd4cc", "#c4f4e4"];
const cup = bake(() => {
  part(K, () => { oval(46, 43, 11, 11, ball(44, 39, 14, 14, mug)); oval(47, 43, 5, 5, ""); });
  part(K, () => { rect(13, 34, 34, 22, bands(30, 18, mug)); oval(30, 55, 17, 6, bands(30, 18, mug)); });
  rect(13, 45, 34, 4, bands(30, 18, ["#c8a468", "#e8c888", "#fff0c0"]));
  for (let x = 16; x < 46; x += 5) { px(x, 46, "#c8342c"); px(x + 1, 47, "#c8342c"); }
  part(K, () => oval(30, 34, 17, 6, mug[3]), 1, mug[4]);
  oval(30, 34, 14, 4, grad(30, 38, ["#8c3c10", "#c86418", "#ec9428", "#ffbc48"]));
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(cup);
  const bob = Math.round(Math.sin(ph));
  part(K, () => {
    line(37, 35, 50, 13, "#8c4a24", 4);
  });
  line(37, 33, 49, 13, "#c87c40");
  line(39, 35, 50, 16, "#6c3018");
  px(50, 13, "#5c2814");
  part(K, () => oval(18, 31 + bob, 8, 7, "#c8382c"), 1, "#f4705c");
  oval(18, 31 + bob, 6, 5, "#ffeeb4");
  oval(18, 31 + bob, 4, 3, "#fff8d8");
  for (const [dx, dy] of [[0, -2], [-2, 1], [2, 1]]) px(18 + dx, 31 + bob + dy, "#6c3018");
  part("#3c1808", () => {
    const x = 33, y = 35 - bob;
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 2.4, "#9c5428", 2); }
  });
  oval(33, 35 - bob, 1, 1, "#e8a860");
  arc(30, 34, 11, 3, 0.7, 1.4, "#fff0b8");
  for (const [x0, lag] of [[20, 0], [29, 11], [38, 22]]) {
    const u = (t + lag) % 32;
    for (let k = 0; k < 9; k++) {
      const y = 24 - (u * 0.45 | 0) - k + (x0 === 38 ? -1 : 0);
      if (y < 4 || (u > 24 && k % 2)) continue;
      const x = x0 + Math.round(Math.sin((k + u * 0.6) / 2.4) * 2);
      px(x, y, "#c4c0dc");
      if (k > 1 && k < 7) px(x + 1, y, "#e4e0f0");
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
return spiced_apple_cider_16bit;
},
function(){
const accordion_paper_dragon_16bit = (() => {
// Pixel Grove s4 6176-6200　#6200 蛇腹の紙ドラゴン玩具　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const red = ["#8c1c2c", "#c42c30", "#ec4c3c", "#ff8460"];
const gold = ["#a86410", "#e09c1c", "#ffcc34", "#fff08c"];
return f => {
  const t = f % 24, ph = t / 24 * TAU;
  const yAt = u => 32 + Math.sin(ph - u * 7) * 6 + Math.sin(ph) * (u - 0.5) * 4;
  for (const u of [0.1, 0.82]) {
    const x = 13 + u * 38, y = yAt(u);
    part(K, () => line(x, y, x + (u < 0.5 ? 1 : -1), 61, "#b47c40", 2), 1, "#e8b470");
    part(K, () => rect(x - 1, 55, 4, 7, "#6c3c24"), 1, "#a86c44");
  }
  const n = 14;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const x = 13 + u * 35, y = yAt(u), h = 5 + Math.sin(u * 3) * 3;
    const nx = 13 + (i + 1) / (n - 1) * 35, ny = yAt((i + 1) / (n - 1));
    const cs = i % 2 ? gold : red;
    part(K, () => poly([[x - 1, y - h], [nx + 1, ny - h - 1], [nx + 1, ny + h - 1], [x - 1, y + h]], cs[2]), 1, cs[3], cs[0]);
    line(x + 1, y - h + 2, x + 1, y + h - 2, cs[1]);
    if (i % 2 === 0) part(K, () => poly([[x - 1, y - h - 1], [x + 2, y - h - 6], [x + 3, y - h - 1]], gold[2]), 1, gold[3]);
  }
  const ty = yAt(0);
  part(K, () => { poly([[14, ty - 3], [8, ty - 9], [11, ty], [7, ty + 8], [14, ty + 4]], gold[2]); }, 1, gold[3], gold[0]);
  line(13, ty, 9, ty - 6, red[2]);
  line(13, ty + 1, 9, ty + 5, red[2]);
  const hy = yAt(1) - 2;
  part(K, () => { poly([[45, hy - 8], [42, hy - 17], [47, hy - 12], [50, hy - 9]], gold[2]); poly([[50, hy - 9], [51, hy - 16], [55, hy - 11], [53, hy - 7]], gold[2]); }, 1, gold[3], gold[0]);
  part(K, () => { oval(50, hy, 8, 9, ball(47, hy - 4, 12, 12, red)); oval(55, hy + 2, 5, 4, ball(53, hy, 7, 6, red)); }, 1);
  const jaw = 1 + Math.round((Math.sin(ph * 2) + 1) * 1.5);
  part(K, () => poly([[46, hy + 6], [59, hy + 5 + jaw], [55, hy + 8 + jaw], [47, hy + 10]], red[1]), 1, red[2]);
  rect(51, hy + 6, 8, 1, "#fffaf0");
  px(52, hy + 7, "#fffaf0"); px(56, hy + 7, "#fffaf0");
  part(K, () => oval(49, hy - 3, 3, 3, "#fffaf0"));
  rect(50, hy - 4, 2, 3, K);
  px(58, hy, K);
  trail([[55, hy + 3], [59, hy + 8 + Math.sin(ph) * 2], [56, hy + 13 + Math.sin(ph) * 2]], gold[1]);
  for (let k = 0; k < 4; k++) part(K, () => oval(43 - (k % 2), hy - 6 + k * 4, 2, 2, "#3ca878"), 1, "#8ce0b0");
  if (t % 12 < 7) { spark(20, 9, t % 12 < 2 || t % 12 > 4 ? 1 : 2, "#f8b830", "#fffbe0"); spark(36, 56, t % 12 < 2 || t % 12 > 4 ? 2 : 1, "#f8b830", "#fffbe0"); }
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
return accordion_paper_dragon_16bit;
}
]);
