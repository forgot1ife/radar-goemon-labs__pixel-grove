window.pixelBatch("6191-iso",[
function(){
const folding_scissors_iso = (() => {
// Pixel Grove s4 6176-6200　#6191 折りたたみ携帯はさみ　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 37, OY = 40;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + (x - y) * 0.81, OY + ((x + y) / 2 - z) * 0.81];
}

const paint = (() => {
const steel = ["#465074", "#667298", "#8c9abc", "#b4c2dc", "#e0e8f8", "#ffffff"];
const G = (x, y, z) => at(x, y, z);
const half = (s, open, u, z) => {
  const len = 10 + 17 * u;
  const tip = [-Math.cos(open) * len, Math.sin(s * open) * len];
  const lx = 5 * (1 - u) + 19 * u;
  const ly = (s * 15) * (1 - u) - s * (Math.sin(open) * 17 + 7) * u;
  const blade = k => [G(1, -4, z + k), G(tip[0], tip[1], z + k), G(-1, s * 3, z + k), G(2, 4, z + k)];
  const shank = k => [G(0, 0, z + k), G(lx * 0.45, ly * 0.6, z + k), G(lx - 6 * u, ly, z + k)];
  const [ox, oy] = G(lx, ly, z);
  part(K, () => {
    for (let k = 0; k < 3; k++) {
      poly(blade(k), k === 2 ? (s < 0 ? steel[4] : steel[3]) : steel[0]);
      trail(shank(k), k === 2 ? steel[2] : steel[0], 3);
      oval(ox, oy - k, 9, 5.5, k === 2 ? ball(ox - 3, oy - 5, 13, 9, steel) : steel[0]);
    }
    oval(ox, oy - 2, 4.5, 2.5, "");
  });
  arc(ox, oy - 2, 4.5, 2.5, 0, TAU, K);
  arc(ox, oy - 2, 7.5, 4.2, 3.4, 4.8, steel[5]);
  line(...G(0, s, z + 3), ...G(tip[0] * 0.9, tip[1] * 0.9, z + 3), steel[5]);
};
return f => {
  const t = (f + 16) % 48;
  const u = t < 6 ? 0 : t < 14 ? ease(t, 6, 14) : t < 40 ? 1 : 1 - ease(t, 40, 47);
  let open = 0.05;
  if (t >= 14 && t < 19) open = 0.05 + ease(t, 14, 18) * 0.55;
  else if (t >= 19 && t < 34) open = [0.6, 0.45, 0.08, 0.02, 0.08, 0.3, 0.5, 0.6][(t - 19) % 8];
  else if (t >= 34 && t < 40) open = 0.6 - ease(t, 34, 39) * 0.55;
  oval(40, 53, 24, 9, mix(null, "#8c94b4", 0.4));
  const lift = t >= 6 && t < 14 ? Math.round(Math.sin((t - 6) / 8 * Math.PI) * 7) : 0;
  half(1, open * u, u, lift);
  half(-1, open * u, u, lift + 3);
  const [ox, oy] = G(0, 0, lift + 6);
  part(K, () => oval(ox, oy, 3, 2, ball(ox - 1, oy - 1, 4, 3, ["#8c5c14", "#dca428", "#ffd848", "#fff8c0"])));
  if (t >= 21 && t < 25 || t >= 29 && t < 33) { spark(18, 17, t % 8 < 6 ? 3 : 1, "#48a0f8", "#ffffff"); line(26, 19, 30, 22, "#48a0f8"); line(14, 27, 18, 28, "#48a0f8"); }
  if (t >= 6 && t < 14) { arc(40, 40, 30, 20, 3.5 + t * 0.12, 4.2 + t * 0.12, "#8cacdc"); arc(40, 40, 30, 20, 0.4 + t * 0.12, 1.1 + t * 0.12, "#8cacdc"); }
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
return folding_scissors_iso;
},
function(){
const modular_cube_shelf_iso = (() => {
// Pixel Grove s4 6176-6200　#6192 組替えキューブ収納　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 55;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const white = ["#7c849c", "#aab2c8", "#d4dae8", "#f6f8fd"];
const wd = ["#6c3820", "#9c5c28", "#cc8c40", "#f4c070"];
const S = 17;
const cube = (x, z, cs, hi) => {
  box(x, -8, z, S, S, S, [cs[3], cs[2], cs[1]], K, hi);
  poly([at(x + 2, 9, z + 2), at(x + S - 2, 9, z + 2), at(x + S - 2, 9, z + S - 2), at(x + 2, 9, z + S - 2)], cs[0]);
  poly([at(x + 2, 9, z + 2), at(x + S - 2, 9, z + 2), at(x + S - 2, 9, z + 5), at(x + 5, 9, z + 5)], cs[1]);
  poly([at(x + 2, 9, z + S - 2), at(x + S - 2, 9, z + S - 2), at(x + 4, 9, z + S - 5), at(x + 2, 9, z + S - 4)], K);
  line(...at(x + 2, 9, z + S - 2), ...at(x + 2, 9, z + 2), K);
};
const shelf = bake(() => {
  cube(-26, 0, white, "#ffffff");
  cube(-9, 0, wd, "#ffe4a8");
  cube(8, 0, white, "#ffffff");
  cube(-9, S, white, "#ffffff");
  cube(8, S, wd, "#ffe4a8");
  cube(8, S * 2, white, "#ffffff");
  [["#e2484c", -22, 9], ["#f4b830", -19, 11], ["#38a870", -16, 8]].forEach(([c, x, h]) => part(K, () => poly([at(x, 9, 4), at(x + 2, 9, 4), at(x + 2, 9, 4 + h), at(x, 9, 4 + h)], c)));
  const [vx, vy] = at(0, 9, 7);
  part(K, () => { oval(vx, vy - 1, 4, 3, ball(vx - 1, vy - 2, 5, 4, ["#c4bcac", "#ece4d4", "#fffaf0"])); rect(vx - 1, vy - 8, 3, 5, "#ece4d4"); });
  const [px0, py0] = at(17, 9, 6);
  part(K, () => poly([[px0 - 4, py0 - 3], [px0 + 4, py0 - 1], [px0 + 3, py0 + 3], [px0 - 3, py0 + 2]], "#e4783c"), 1, "#ffa864");
  part("#144028", () => { oval(px0 - 2, py0 - 6, 2, 3, "#48a44c"); oval(px0 + 3, py0 - 5, 2, 3, "#70c85c"); oval(px0 + 1, py0 - 9, 2, 3, "#a4e478"); });
  const [ox, oy] = at(17, 9, S + 7);
  part(K, () => oval(ox, oy, 4, 4, ball(ox - 2, oy - 2, 6, 6, ["#6c1c58", "#b44c94", "#f07cc4", "#ffc8e8"])));
  const [dx, dy] = at(17, 9, S * 2 + 8);
  part(K, () => { poly([[dx, dy - 6], [dx + 4, dy], [dx, dy + 6], [dx - 4, dy]], "#38b0c0"); poly([[dx, dy - 6], [dx, dy], [dx - 4, dy]], "#d8fcff"); poly([[dx, dy + 6], [dx, dy], [dx + 4, dy]], "#1c7490"); });
});
return f => {
  const t = f % 48;
  const o = t < 8 ? 0 : t < 18 ? ease(t, 8, 18) : t < 30 ? 1 : 1 - ease(t, 30, 40);
  const [ax, ay] = at(-4, 6, 0);
  oval(ax + 2, ay + 8, 22, 6, mix(null, "#8c94b4", 0.4));
  stamp(shelf);
  const d = Math.round(o * 11);
  if (d) {
    box(-7, -4 + d, S + 2, 13, 13, 12, ["#1c4c94", "#48a4f4", "#1c5cb4"], K);
    poly([at(-5, -2 + d, S + 14), at(4, -2 + d, S + 14), at(4, 7 + d, S + 14), at(-5, 7 + d, S + 14)], "#14387c");
  }
  part(K, () => poly([at(-7, 9 + d, S + 2), at(6, 9 + d, S + 2), at(6, 9 + d, S + 14), at(-7, 9 + d, S + 14)], (x, y) => pick(["#2c74d4", "#3c8cec", "#58a8f8", "#8cccfc"], 3 - (y - 35) / 10 + (bay(x, y) - 0.5))), 1, "#c4e8ff", "#1c5cb4");
  line(...at(-3, 9 + d, S + 9), ...at(2, 9 + d, S + 9), "#fff0b4", 2);
  if (t >= 18 && t < 28) { const q = at(-10, 9 + d, S + 16); spark(q[0], q[1], t < 20 || t > 25 ? 1 : 3, "#f4b830", "#fffbe0"); }
  if (t % 24 < 10) spark(20, 17, t % 24 < 3 || t % 24 > 6 ? 1 : 3, "#f4b830", "#fffbe0");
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
return modular_cube_shelf_iso;
},
function(){
const seismic_wave_model_iso = (() => {
// Pixel Grove s4 6176-6200　#6193 ばねの地震波模型　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 50;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + (x - y) * 0.83, OY + ((x + y) / 2 - z) * 0.83];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const wd = ["#54281c", "#8c4c2c", "#bc7838", "#e8a854", "#ffd48c"];
const brass = ["#8c5a18", "#dca828", "#ffe070", "#fff8c4"];
const stand = bake(() => {
  box(-30, -10, -7, 60, 20, 7, [wd[3], wd[2], wd[1]], K, wd[4]);
  for (let x = -22; x < 26; x += 6) line(...at(x, -2, 0), ...at(x, (x + 22) % 12 ? 2 : 4, 0), wd[0]);
});
const post = x => bake(() => {
  box(x, -3, 0, 4, 6, 24, [wd[3], wd[2], wd[1]], K, wd[4]);
  const [sx, sy] = at(x + 2, 0, 27);
  part(K, () => oval(sx, sy, 3, 3, ball(sx - 1, sy - 1, 4, 4, brass)));
});
const left = post(-28), right = post(24);
return f => {
  const t = f % 32;
  const p = t < 16 ? t / 16 : (32 - t) / 16;
  stamp(stand);
  stamp(left);
  const n = 12, pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const e = (u - p) / 0.19;
    const shift = -e * Math.exp(-e * e) * 8 * Math.min(1, Math.min(u, 1 - u) * 7);
    pts.push([-20 + u * 40 + shift, Math.abs(e) < 0.9]);
  }
  const ring = (x, a0, a1) => {
    const r = [];
    for (let k = 0; k <= 12; k++) { const a = a0 + (a1 - a0) * k / 12; r.push(at(x, Math.cos(a) * 8, 14 + Math.sin(a) * 9)); }
    return r;
  };
  const q0 = at(-24, 0, 14);
  line(q0[0], q0[1], ...at(pts[0][0], 0, 23), "#98a4c4", 2);
  pts.forEach(([x, hot], i) => {
    trail(ring(x, 2.2, 5.4), "#4c5478", 1);
    part(K, () => trail(ring(x, -0.9, 2.3), hot ? "#ffc428" : "#c4d0e8", 2));
    const g0 = at(x, 3, 22);
    px(g0[0], g0[1], hot ? "#fff8b4" : "#ffffff");
    if (i < n - 1) line(...at(x, -1, 23), ...at(pts[i + 1][0], -6, 8), "#667298");
  });
  line(...at(pts[n - 1][0], 0, 5), ...at(24, 0, 14), "#98a4c4", 2);
  stamp(right);
  const [mx, my] = at(-20 + p * 40, 0, 33), dir = t < 16 ? 1 : -1;
  part("#6c2414", () => { poly([[mx - 5, my - 6], [mx + 5, my - 6], [mx, my + 3]], (x, y) => (x < mx ? "#ff9848" : "#e4582c")); oval(mx, my - 6, 5, 2, "#ffc484"); });
  for (let k = 1; k <= 3; k++) { const q = at(-20 + p * 40 - dir * (k * 5 + 4), 0, 33); if (q[0] > 8 && q[0] < 70) rect(q[0], q[1] - 5, 2, 2, ["#e4582c", "#ff9848", "#ffc484"][k - 1]); }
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
return seismic_wave_model_iso;
},
function(){
const thermal_printer_pos_iso = (() => {
// Pixel Grove s4 6176-6200　#6194 小型レシート発行機　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 52;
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const black = ["#0c0c18", "#1c1d32", "#2e3150", "#484e74", "#6c759c", "#a4acd0"];
const body = bake(() => {
  oval(42, 64, 32, 9, mix(null, "#8c94b4", 0.5));
  box(-17, -13, 0, 34, 27, 17, [black[3], black[2], black[1]], "#05050c", black[5]);
  box(-15, -11, 17, 30, 12, 4, [black[4], black[3], black[2]], "#05050c", black[5]);
  part(black[0], () => top3(-13, -7, 21, 26, 4, black[0]));
  part(black[0], () => poly([at(-13, 14, 13), at(6, 14, 13), at(6, 14, 4), at(-13, 14, 4)], black[0]));
  for (const z of [6, 9]) line(...at(-11, 14, z), ...at(4, 14, z), black[4]);
  const [rx, ry] = at(9, 8, 18);
  part(black[0], () => { oval(rx, ry + 1, 4, 2.5, "#8c1830"); oval(rx, ry, 4, 2.5, "#e4404c"); });
  px(rx - 2, ry - 1, "#ffc4bc"); px(rx - 1, ry - 1, "#ff8c84");
});
return f => {
  const t = (f + 20) % 40;
  const cut = t >= 30;
  const h = cut ? 4 : Math.round(4 + Math.min(t, 28) / 28 * 12);
  stamp(body);
  const paper = (z0, hh, dx) => {
    const P = (u, z) => at(-12 + u + dx, -5, z);
    part("#5c5874", () => {
      poly([P(0, z0), P(24, z0), P(24, z0 + hh), P(0, z0 + hh)], (x, y) => (x > 48 + dx ? "#d8d8e8" : "#fffdf6"));
      for (let u = 0; u < 24; u += 4) poly([P(u, z0 + hh), P(u + 2, z0 + hh + 2), P(u + 4, z0 + hh)], "#fffdf6");
    });
    for (let z = hh - 4; z > 1; z -= 4) {
      const k = ((hh - z) / 4 | 0) % 4;
      if (k === 3) { line(...P(3, z0 + z), ...P(11, z0 + z), "#3c3c60"); line(...P(16, z0 + z), ...P(21, z0 + z), "#3c3c60"); }
      else for (let u = 3; u < 22 - k * 3; u++) { const q = P(u, z0 + z + [0, 0, 1, 1][(u + k) % 4]); px(q[0], q[1], "#545880"); }
    }
  };
  paper(21, h, 0);
  if (cut) {
    const u = t - 30;
    if (u < 8) paper(22 + u, Math.max(4, 14 - u * 2), Math.round(Math.sin(u / 2.4) * 2 + u * 0.4));
    if (u < 3) { line(...at(-17, -5, 23), ...at(17, -5, 23), "#f8b830"); spark(64, 46, 3 - u, "#f8b830", "#ffffff"); spark(20, 25, 3 - u, "#f8b830", "#ffffff"); }
  }
  const q = at(13, 14, 11);
  rect(q[0] - 1, q[1] - 1, 2, 2, t % 8 < 4 || cut ? "#58f894" : "#14603c");
  if (!cut && t < 28 && t % 4 < 2) { line(8, 36, 12, 38, "#58a8f0"); line(72, 36, 68, 38, "#58a8f0"); line(7, 45, 11, 45, "#58a8f0"); line(73, 45, 69, 45, "#58a8f0"); }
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
return thermal_printer_pos_iso;
},
function(){
const public_clock_pillar_iso = (() => {
// Pixel Grove s4 6176-6200　#6195 駅前の四面時計柱　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 65;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}
// 画面座標の円柱。(cx, ty) が上面の中心。cs は暗→明
function cyl(cx, ty, rx, h, cs, top, oc = K) {
  const ry = rx / 2;
  part(oc, () => {
    oval(cx, ty + h, rx, ry, bands(cx, rx, cs));
    rect(cx - rx, ty, rx * 2 + 1, h, bands(cx, rx, cs));
    oval(cx, ty, rx, ry, top);
  });
}

const paint = (() => {
const green = ["#0c2c2c", "#184840", "#286c50", "#408c5c", "#70bc7c"];
const gold = ["#8c5c14", "#c89024", "#f4c440", "#fff098"];
const tower = bake(() => {
  box(-9, -9, 0, 18, 18, 4, [green[3], green[2], green[1]], K, green[4]);
  box(-6, -6, 4, 12, 12, 4, [green[3], green[2], green[1]], K, green[4]);
  cyl(40, 40, 4, 16, green, green[3]);
  cyl(40, 52, 5, 2, [gold[0], gold[1], gold[2]], gold[3]);
  cyl(40, 43, 5, 2, [gold[0], gold[1], gold[2]], gold[3]);
  box(-10, -10, 22, 20, 20, 3, [gold[3], gold[2], gold[1]]);
  box(-10, -10, 25, 20, 20, 20, [green[3], green[2], green[1]], K, green[4]);
  box(-11, -11, 45, 22, 22, 3, [gold[3], gold[2], gold[1]]);
  box(-5, -5, 48, 10, 10, 3, [green[4], green[3], green[2]], K);
  for (const map of [(u, v) => at(u, 10, 35 + v), (u, v) => at(10, -u, 35 + v)]) {
    const pts = [], rim = [];
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24; pts.push(map(Math.cos(a) * 8, Math.sin(a) * 8)); rim.push(map(Math.cos(a) * 9, Math.sin(a) * 9)); }
    poly(rim, gold[2]);
    poly(pts, "#fffaec");
    trail(rim.concat([rim[0]]), gold[0]);
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4; const q = map(Math.cos(a) * 6.5, Math.sin(a) * 6.5); px(q[0], q[1], K); }
  }
});
return f => {
  const t = f % 48;
  oval(42, 69, 24, 6, mix(null, "#8c94b4", 0.4));
  stamp(tower);
  const m = t / 48 * TAU, h = 5.3 + t / 48 * TAU / 12;
  for (const map of [(u, v) => at(u, 10, 35 + v), (u, v) => at(10, -u, 35 + v)]) {
    line(...map(0, 0), ...map(Math.sin(h) * 4, Math.cos(h) * 4), "#3c2c48", 2);
    line(...map(0, 0), ...map(Math.sin(m) * 7, Math.cos(m) * 7), "#d4303c");
    const c = map(0, 0); px(c[0], c[1], gold[2]);
  }
  const on = t % 24 < 12;
  const lamp = (x, y, r, lit) => {
    part(K, () => oval(x, y, r, r, lit ? ball(x - 1, y - 1, r + 2, r + 2, ["#f49420", "#ffc830", "#ffee70", "#fffce4"]) : "#a47c40"), 1, lit ? null : "#d4ac64");
  };
  const top = at(0, 0, 54);
  lamp(top[0], top[1], 2.5, on);
  if (on) for (const s of [-1, 1]) { line(top[0] + s * 5, top[1], top[0] + s * 8, top[1], "#f8b430"); line(top[0] + s * 4, top[1] - 3, top[0] + s * 6, top[1] - 4, "#f8b430"); }
  for (const [x, y] of [[-10, 10], [10, -10]]) {
    const q = at(x, y, 20);
    lamp(q[0], q[1], 2, !on);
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
return public_clock_pillar_iso;
},
function(){
const alpine_train_viaduct_iso = (() => {
// Pixel Grove s4 6176-6200　#6196 アルプスの石橋列車　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 49;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + (x - y) * 0.74, OY + ((x + y) / 2 - z) * 0.74];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const stone = ["#6c5454", "#8c7464", "#b49c80", "#d8c098", "#f4e4bc"];
const grass = ["#1c5c40", "#2c8448", "#4cac50", "#84cc60", "#b4e478"];
const ground = bake(() => {
  box(-28, -18, -8, 56, 36, 5, ["#8c5c3c", "#70442c", "#543020"]);
  box(-28, -18, -3, 56, 36, 3, [grass[2], grass[1], grass[0]], K, grass[4]);
  for (let k = 0; k < 90; k++) { const q = at(-26 + hash(k, 1) * 52, -16 + hash(k, 2) * 32, 0); px(q[0], q[1], k % 2 ? grass[3] : grass[1]); }
  top3(-26, 9, 0, 52, 6, "#58b4e8");
  top3(-20, 11, 0, 12, 1, "#c4ecff"); top3(6, 12, 0, 10, 1, "#c4ecff");
  const mountain = (x, y, r, h) => {
    const [sx, sy] = at(x, y, 0);
    part("#28344c", () => {
      poly([[sx - r, sy], [sx, sy - h], [sx, sy + r * 0.5]], "#94a4cc");
      poly([[sx, sy - h], [sx + r, sy], [sx, sy + r * 0.5]], "#647098");
      poly([[sx - r * 0.42, sy - h * 0.58], [sx, sy - h], [sx, sy - h * 0.5], [sx - r * 0.16, sy - h * 0.62]], "#ffffff");
      poly([[sx, sy - h], [sx + r * 0.42, sy - h * 0.58], [sx + r * 0.18, sy - h * 0.62], [sx, sy - h * 0.5]], "#c4d4f4");
    });
  };
  mountain(-17, -10, 8, 20);
  mountain(14, -12, 8, 17);
  mountain(-2, -11, 11, 27);
  part(K, () => {
    left3(-28, 6, 0, 56, 16, (x, y) => (y % 4 === 0 || (x + ((y / 4) | 0) * 3) % 8 === 0 ? stone[1] : stone[2]));
    top3(-28, -2, 16, 56, 8, stone[3]);
    right3(28, -2, 0, 8, 16, stone[0]);
    for (const x of [-22, -4, 14]) {
      const pts = [at(x, 6, 0)];
      for (let i = 0; i <= 10; i++) { const a = Math.PI - i * Math.PI / 10; pts.push(at(x + 5 + Math.cos(a) * 5, 6, 7 + Math.sin(a) * 5)); }
      pts.push(at(x + 10, 6, 0));
      poly(pts, "#3c2c34");
      trail(pts, stone[4]);
    }
  });
  line(...at(-28, 6, 16), ...at(28, 6, 16), stone[4]);
  for (const y of [0, 3]) line(...at(-28, y, 16), ...at(28, y, 16), "#484868");
  for (const [x, y] of [[-24, 15], [-6, 16], [20, 14], [25, -10]]) {
    const [sx, sy] = at(x, y, 0);
    part("#08242c", () => poly([[sx - 3, sy], [sx, sy - 8], [sx + 3, sy]], (xx, yy) => (xx < sx ? "#38885c" : "#1c5444")));
  }
});
return f => {
  const t = f % 48;
  stamp(ground);
  const x0 = (t * 1.5 + 30) % 72 - 30;
  const car = (x, head) => {
    const a = Math.max(-28, x), b = Math.min(28, x + 13);
    if (b - a < 2) return;
    box(a, -2, 18, b - a, 7, 9, ["#e8ecf8", "#dc3840", "#9c1c30"], "#2c0c20");
    for (let u = x + 2; u < x + 12; u += 4) if (u >= a && u + 2 <= b) poly([at(u, 5, 21), at(u + 2, 5, 21), at(u + 2, 5, 25), at(u, 5, 25)], "#a4e0fc");
    line(...at(a + 1, 5, 19), ...at(b - 1, 5, 19), "#ffd048");
    for (const u of [x + 3, x + 10]) if (u >= a && u <= b) { const q = at(u, 5, 17); oval(q[0], q[1], 1.3, 1.3, "#1c1c30"); }
    if (head && x + 13 <= 28) { const q = at(x + 13, 3, 21); rect(q[0] - 1, q[1] - 1, 2, 2, "#fff4a0"); }
  };
  car(x0 - 30, false);
  car(x0 - 15, false);
  car(x0, true);
  for (let k = 1; k <= 4; k++) {
    const u = x0 + 8 - k * 9;
    if (u < -24 || u > 26) continue;
    const q = at(u, 1, 30 + k * 2.4 + osc(t + k * 6, 12, 1));
    const r = 1.4 + k * 0.6;
    part("#8ca4cc", () => { oval(q[0], q[1], r, r * 0.8, "#e4ecfc"); oval(q[0] - r * 0.7, q[1] + 1, r * 0.65, r * 0.55, "#d4e0f8"); });
    px(q[0] - 1, q[1] - 1, "#ffffff");
  }
  for (const [x, y, lag] of [[13, 13, 0], [66, 17, 24]]) { const u = (t + lag) % 48; spark(x, y, u < 3 ? 1 : u < 9 ? 2 : 0, "#f8b830", "#fffbe0"); }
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
return alpine_train_viaduct_iso;
},
function(){
const thorn_vine_ledge_iso = (() => {
// Pixel Grove s4 6176-6200　#6197 茨が這う崖の足場　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 37, OY = 34;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + (x - y) * 0.84, OY + ((x + y) / 2 - z) * 0.84];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}

const paint = (() => {
const rock = ["#3c1c24", "#5c3028", "#804434", "#a86040", "#cc8858", "#ecb880", "#fcdcac"];
const green = ["#0c3030", "#185038", "#287838", "#48a444", "#84cc54", "#bce878"];
const ledge = bake(() => {
  const face = base => (x, y) => pick(rock, base - (y - 40) / 16 + (hash(x >> 1, y >> 1) - 0.5) * 1.8 + (bay(x, y) - 0.5) * 0.5);
  part(K, () => {
    poly([at(-20, 16, 0), at(22, 16, 0), at(22, 14, -10), at(15, 14, -13), at(9, 12, -23), at(0, 12, -18), at(-6, 14, -28), at(-13, 14, -15), at(-19, 15, -11)], face(4.4));
    poly([at(22, -16, 0), at(22, 16, 0), at(22, 14, -10), at(19, 6, -12), at(18, 0, -22), at(20, -8, -13), at(21, -15, -9)], face(2.8));
    top3(-20, -16, 0, 42, 32, (x, y) => pick(rock, 5 - (x - 40) / 40 + (hash(x, y) - 0.5) * 1.2));
  });
  for (const p of [[[-12, 16, -2], [-8, 15, -9], [-10, 14, -14]], [[4, 16, -1], [1, 14, -10], [4, 13, -16], [0, 13, -20]], [[16, 16, -2], [11, 14, -12]], [[22, 4, -2], [21, 1, -11], [21, -4, -12]]]) {
    const q = p.map(v => at(...v));
    trail(q, rock[0]);
    trail(q.map(([x, y]) => [x + 1, y]), rock[5]);
  }
  line(...at(-20, 16, 0), ...at(22, 16, 0), rock[6]);
  line(...at(22, 16, 0), ...at(22, -16, 0), rock[5]);
  for (const [x, y] of [[-12, -9], [10, 7], [4, -11]]) { const [sx, sy] = at(x, y, 1); part(rock[1], () => oval(sx, sy, 3, 2, ball(sx - 1, sy - 1, 4, 3, rock.slice(2, 7)))); }
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(ledge);
  const vine = (v, lag) => {
    const pts = v.map(([x, y, z], i) => { const q = at(x, y, z); return [q[0] + (i % 2 ? Math.sin(ph + lag + i) * 1.3 : 0), q[1] + Math.sin(ph + lag + i * 1.7) * 1.2]; });
    part(green[0], () => trail(pts, green[2], 3), 1, green[4], green[1]);
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1][0] + pts[i][0]) / 2, my = (pts[i - 1][1] + pts[i][1]) / 2, s = i % 2 ? -1 : 1;
      part("#4c0818", () => { px(mx, my + s * 3, "#ff6c6c"); px(mx, my + s * 2, "#dc2c40"); px(mx - 1, my + s * 2, "#dc2c40"); });
    }
  };
  vine([[-20, 8, 2], [-13, 3, 7], [-6, 7, 2], [1, 0, 8], [8, 2, 2], [14, -6, 8], [20, -10, 2], [22, -14, 4]], 0);
  vine([[-6, 10, 2], [-8, 17, 1], [-2, 17, -7], [-7, 16, -13], [-4, 16, -18]], 2);
  vine([[14, 3, 2], [15, 16, 1], [10, 16, -7], [15, 16, -12]], 4);
  [[-19, 7, 4, -1], [-10, 2, 7, 1], [1, 0, 9, -1], [14, -7, 10, 1], [-7, 17, -6, -1], [-6, 17, -15, 1], [13, 17, -6, 1], [22, -13, 5, 1], [-1, 9, 3, 1]].forEach(([x, y, z, s], i) => {
    const [sx, sy] = at(x, y, z);
    const sw = Math.sin(ph + i * 1.9) * 2;
    const tip = [sx + s * 8, sy - 4 + sw];
    part(green[0], () => poly([[sx, sy], [sx + s * 2, sy - 5 + sw * 0.5], tip, [sx + s * 5, sy + 1 + sw * 0.5]], i % 3 ? green[4] : green[3]), 1, green[5]);
    line(sx, sy, tip[0] - s * 2, tip[1] + 1, green[2]);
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
return thorn_vine_ledge_iso;
},
function(){
const embroidered_apron_iso = (() => {
// Pixel Grove s4 6176-6200　#6198 花刺繍のカフェエプロン　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 42;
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
const linen = ["#7c5c48", "#a48060", "#c8a87c", "#e4c898", "#f4e0b4", "#fff4d8"];
const F = (u, v, d = 0) => [39 + u * 0.92 + d, 40 + (u * 0.5 + v) * 0.92 - d * 0.5];
const quad = (pts, d, c) => poly(pts.map(([u, v]) => F(u, v, d)), c);
const bodyPts = [[-14, -18], [14, -18], [25, 24], [18, 29], [12, 24], [6, 29], [0, 24], [-6, 29], [-12, 24], [-18, 29], [-25, 24]];
const flower = (u, v, c, c2, d) => {
  const [x, y] = F(u, v, d);
  for (const [dx, dy] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) oval(x + dx, y + dy, 1, 1, c);
  px(x - 1, y - 2, c2);
  px(x, y, "#fff8c0");
};
const apron = bake(() => {
  part(K, () => {
    quad(bodyPts, 2, linen[1]);
    quad(bodyPts, 0, (x, y) => pick(linen, 4.4 - Math.max(0, (x - 30) / 16) - (y - 20) / 60 + (hash(x, y) - 0.5) * 0.9 + (bay(x, y) - 0.5) * 0.4));
  });
  for (const s of [-1, 1]) { trail([F(s * 11, -16), F(s * 19, 23)], linen[2], 2); trail([F(s * 11 - 2, -16), F(s * 19 - 2, 22)], linen[5]); }
  for (let u = -22; u < 24; u += 3) { const [x, y] = F(u, 21); px(x, y, "#c8343c"); px(x, y - 1, "#c8343c"); }
  part(K, () => { quad([[-17, -24], [17, -24], [17, -17], [-17, -17]], 2, "#8c1c2c"); quad([[-17, -24], [17, -24], [17, -17], [-17, -17]], 0, "#d8444c"); quad([[-17, -24], [17, -24], [17, -22], [-17, -22]], 0, "#ff847c"); });
  for (let u = -14; u < 16; u += 3) { const a = F(u, -19); px(a[0], a[1], "#fff4d8"); }
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  const [sx, sy] = F(0, 33);
  oval(sx + 2, sy + 1, 22, 4, mix(null, "#8c94b4", 0.4));
  for (const s of [-1, 1]) {
    const a = Math.sin(ph + (s > 0 ? 1.6 : 0)) * 3;
    const pts = [F(s * 17, -21), F(s * 27, -21), [F(s * 29, -9)[0] + a * 0.4, F(s * 29, -9)[1]], [F(s * 27, 4)[0] + a, F(s * 27, 4)[1]]];
    part(K, () => trail(pts, "#d8444c", 3), 1, "#ff847c");
    const [ex, ey] = pts[3];
    part(K, () => rect(ex - 2, ey, 5, 4, "#d8444c"), 1, "#ff847c");
    for (let k = -2; k <= 2; k += 2) px(ex + k, ey + 5, "#8c1c2c");
  }
  stamp(apron);
  const w = Math.sin(ph) * 1.2;
  part(K, () => {
    const pk = [[-14, -5 + w], [14, -5 - w], [13, 13], [8, 17], [-8, 17], [-13, 13]];
    quad(pk, 1, linen[1]);
    quad(pk, -2, (x, y) => pick(linen, 5 - (x - 26) / 14 + (bay(x, y) - 0.5) * 0.7));
  });
  line(...F(-13, -3 + w, -2), ...F(13, -3 - w, -2), linen[1]);
  for (let u = -11; u < 13; u += 3) { const q = F(u, -1 - w * u / 12, -2); px(q[0], q[1], "#c8343c"); }
  part("#8c5c40", () => {
    line(...F(0, 5, -2), ...F(0, 13, -2), "#3c8c40");
    const [ax, ay] = F(-3, 10, -2), [bx, by] = F(3, 11, -2);
    oval(ax, ay, 2, 1, "#64b454"); oval(bx, by, 2, 1, "#64b454");
    flower(0, 5, "#e43c48", "#ff948c", -2);
    flower(-7, 8, "#fcb428", "#fff090", -2);
    flower(7, 7, "#fcb428", "#fff090", -2);
  });
  flower(-17, 17, "#e43c48", "#ff948c", -1);
  flower(17, 16, "#fcb428", "#fff090", -1);
  flower(-10, -12, "#fcb428", "#fff090", -1);
  for (const [x, y, lag] of [[11, 24, 0], [69, 17, 16]]) { const u = (t + lag) % 32; spark(x, y, u < 8 ? 2 : u < 12 ? 1 : 0, "#f8b830", "#fffbe0"); }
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
return embroidered_apron_iso;
},
function(){
const spiced_apple_cider_iso = (() => {
// Pixel Grove s4 6176-6200　#6199 シナモン林檎ホット酒　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 52;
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
const glaze = ["#144458", "#1c6878", "#2c9098", "#50b4ac", "#90d8c8", "#e0fcf0"];
const cider = ["#8c340c", "#c05814", "#e8841c", "#fcac34", "#ffd46c"];
const cup = bake(() => {
  oval(39, 66, 29, 11, "#8c5c44");
  part(K, () => { oval(38, 63, 29, 12, "#a46c4c"); oval(38, 60, 29, 12, ball(30, 54, 38, 20, ["#b47c58", "#d8a87c", "#f4d0a0", "#fff0cc"])); });
  oval(38, 60, 22, 8.5, "#d8a87c");
  part(K, () => { oval(58, 45, 10, 11, ball(55, 40, 13, 14, glaze)); oval(59, 45, 4.5, 6, ""); });
  part(K, () => { const c = bands(36, 21, glaze.slice(0, 5)); oval(36, 56, 19, 9, c); rect(15, 34, 43, 8, c); poly([[15, 40], [57, 40], [55, 56], [17, 56]], c); });
  arc(36, 41, 21, 10, 0.05, 3.09, "#fcecc0", 2);
  arc(36, 45, 20, 10, 0.05, 3.09, "#fcecc0");
  for (const a of [0.5, 1.1, 1.7, 2.3]) oval(36 + Math.cos(a) * 20, 44 + Math.sin(a) * 9, 1, 1, "#d8343c");
  part(K, () => oval(36, 34, 21, 10.5, glaze[4]), 1, glaze[5]);
  part(glaze[1], () => oval(36, 34, 17, 8, (x, y) => pick(cider, (y - 27) / 3.4 + Math.max(0, 1 - Math.hypot(x - 29, (y - 36) * 2) / 14) * 2 + (bay(x, y) - 0.5) * 0.7)));
});
return f => {
  const t = f % 32, ph = t / 32 * TAU;
  stamp(cup);
  const bob = Math.round(Math.sin(ph));
  part("#2c0c08", () => line(44, 35, 59, 12, (x, y) => (((x * 2 + y) % 7) < 2 ? "#6c2c14" : x - 44 + (y - 35) * 0.65 < 0 ? "#c47834" : "#9c4c20"), 5));
  line(44, 32, 57, 12, "#e4a458");
  part("#6c2c14", () => oval(59, 12, 2.2, 2.2, "#c47834"));
  px(59, 12, "#6c2c14");
  part("#4c0c18", () => oval(22, 30 + bob, 9, 8, ball(19, 27 + bob, 12, 11, ["#8c1830", "#c42c34", "#f05444"])));
  oval(23, 31 + bob, 7, 6, "#ffe8a4");
  oval(22, 30 + bob, 5, 4, "#fff8d0");
  for (const [dx, dy] of [[0, -3], [-3, 1], [3, 1]]) px(23 + dx, 31 + bob + dy, "#6c2c14");
  px(23, 31 + bob, "#d8a860");
  const x = 40, y = 37 - bob;
  part("#2c0c08", () => {
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; line(x, y, x + Math.cos(a) * 5.5, y + Math.sin(a) * 2.8, i < 4 ? "#7c3418" : "#ac5c28", 2); }
  });
  oval(x, y, 1, 1, "#f0b46c");
  arc(36, 34, 13, 5.5, 0.8, 1.5, cider[4]);
  for (const [x0, lag] of [[24, 0], [34, 11], [45, 22]]) {
    const u = (t + lag) % 32;
    for (let k = 0; k < 9; k++) {
      const yy = 22 - (u * 0.45 | 0) - k + (x0 === 45 ? -1 : 0);
      if (yy < 7 || (u > 24 && k % 2)) continue;
      const xx = x0 + Math.round(Math.sin((k + u * 0.6) / 2.4) * 2);
      px(xx, yy, "#b4accc");
      if (k > 1 && k < 7) px(xx + 1, yy, "#e4e0f4");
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
return spiced_apple_cider_iso;
},
function(){
const accordion_paper_dragon_iso = (() => {
// Pixel Grove s4 6176-6200　#6200 蛇腹の紙ドラゴン玩具　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 38, OY = 57;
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + (x - y) * 0.94, OY + ((x + y) / 2 - z) * 0.94];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const red = ["#741028", "#ac1c2c", "#e43c34", "#ff8058"];
const gold = ["#9c5c10", "#dc9c18", "#ffcc30", "#fff094"];
const bamboo = ["#6c4018", "#b47c34", "#e8b860"];
return f => {
  const t = f % 24, ph = t / 24 * TAU;
  const zAt = u => 27 - Math.sin(ph - u * 7) * 6 - Math.sin(ph) * (u - 0.5) * 4;
  for (const u of [0.12, 0.84]) {
    const x = -24 + u * 44;
    const top = at(x, 0, zAt(u)), bot = at(x, 0, 0);
    oval(bot[0] + 1, bot[1] + 1, 6, 2.5, mix(null, "#8c94b4", 0.5));
    part(K, () => line(top[0], top[1], bot[0], bot[1], bamboo[1], 2), 1, bamboo[2]);
    part(K, () => rect(bot[0] - 1, bot[1] - 7, 3, 7, red[2]), 1, red[3], red[0]);
  }
  const n = 12;
  for (let i = 0; i < n; i++) {
    const u = i / n, x = -24 + u * 42, z = zAt(u), x1 = -24 + (i + 1) / n * 42, z1 = zAt((i + 1) / n);
    const cs = i % 2 ? gold : red, h = 5 + Math.sin(u * 3) * 2;
    part(K, () => {
      poly([at(x, 4, z - h), at(x1, 4, z1 - h), at(x1, 4, z1 + h), at(x, 4, z + h)], cs[2]);
      poly([at(x, -4, z + h), at(x1, -4, z1 + h), at(x1, 4, z1 + h), at(x, 4, z + h)], cs[3]);
      poly([at(x1, -4, z1 - h), at(x1, 4, z1 - h), at(x1, 4, z1 + h), at(x1, -4, z1 + h)], cs[1]);
    });
    line(...at(x, 4, z - h + 1), ...at(x, 4, z + h - 1), cs[1]);
    if (i % 2 === 0) { const q = at(x + 2, 0, z + h); part(K, () => poly([[q[0] - 2, q[1]], [q[0] + 1, q[1] - 6], [q[0] + 4, q[1] + 1]], gold[2]), 1, gold[3]); }
  }
  const tail = at(-25, 0, zAt(0));
  part(K, () => poly([tail, [tail[0] - 9, tail[1] - 9], [tail[0] - 4, tail[1]], [tail[0] - 9, tail[1] + 8]], gold[2]), 1, gold[3], gold[0]);
  const hz = zAt(1) + 2, hx = 17;
  const c = at(hx + 5, 0, hz);
  part(K, () => { poly([[c[0] - 6, c[1] - 9], [c[0] - 8, c[1] - 20], [c[0] - 1, c[1] - 11]], gold[2]); poly([[c[0] + 1, c[1] - 11], [c[0] + 5, c[1] - 20], [c[0] + 6, c[1] - 8]], gold[1]); }, 1, gold[3], gold[0]);
  box(hx, -7, hz - 7, 11, 14, 15, [red[3], red[2], red[1]], K, "#ffb490");
  box(hx + 11, -5, hz - 6, 5, 10, 7, [red[3], red[2], red[1]], K, "#ffb490");
  const jaw = Math.round((Math.sin(ph * 2) + 1) * 1.5);
  box(hx + 6, -4, hz - 11 - jaw, 9, 8, 3, [red[1], red[1], red[0]], K);
  for (let y = -3; y < 5; y += 3) { const q = at(hx + 15, y, hz - 7); rect(q[0], q[1], 1, 2, "#fffaf0"); }
  const eye = at(hx + 5, 7, hz + 3);
  part(K, () => oval(eye[0], eye[1], 3, 3, "#fffdf4"));
  rect(eye[0], eye[1] - 1, 2, 3, "#3c1420");
  px(eye[0] - 1, eye[1] - 2, "#ffffff");
  for (const y of [-2, 3]) { const q = at(hx + 16, y, hz - 1); px(q[0], q[1], red[0]); }
  const w = at(hx + 14, 6, hz - 3);
  trail([w, [w[0] - 2, w[1] + 7 + Math.sin(ph) * 2], [w[0] - 6, w[1] + 10 + Math.sin(ph) * 2]], gold[2]);
  for (let k = 0; k < 4; k++) { const q = at(hx, 7, hz - 5 + k * 4); part(K, () => oval(q[0] - 1, q[1], 2, 2, "#38a87c"), 1, "#94e8b8"); }
  if (t % 12 < 8) { spark(20, 16, t % 12 < 2 || t % 12 > 5 ? 1 : 2, "#f8b830", "#fffbe0"); spark(38, 68, t % 12 < 2 || t % 12 > 5 ? 2 : 1, "#f8b830", "#fffbe0"); }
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
return accordion_paper_dragon_iso;
}
]);
