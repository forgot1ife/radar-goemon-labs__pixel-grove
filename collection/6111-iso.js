window.pixelBatch("6111-iso",[
function(){
const raw_silk_cocoon_iso = (() => {
// Pixel Grove s1 6101-6125　#6111 白く輝く生糸の繭玉　12fps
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
function cyl(cx, top, bot, rx, side, cap) {
  oval(cx, bot, rx, rx / 2, side);
  for (let y = Math.round(top); y <= bot; y++) for (let x = Math.ceil(cx - rx - 0.35); x <= cx + rx + 0.35; x++) px(x, y, side);
  if (cap) oval(cx, top, rx, rx / 2, cap);
}

const paint = (() => {
  const silk = ["#9d9cc0", "#c6c7e0", "#e4e6f4", "#f7f8ff", "#ffffff"];
  const wood = ["#f0c27a", "#c98a45", "#9a5f2c", "#6e401e"];
  const cocoon = bake(() => {
    part("#4a466c", () => oval(27, 37, 15, 21, ball(23, 29, 21, 29, silk)));
    for (let k = 0; k < 9; k++) {
      const y = 22 + k * 3.8, w = 13 * Math.sqrt(Math.max(0, 1 - ((y - 37) / 21) * ((y - 37) / 21)));
      arc(27, y - 4, w, 6, 0.5 + (k % 3) * 0.2, 1.8 + (k % 4) * 0.3, k % 2 ? "#cfd0e8" : "#ffffff");
    }
  });
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(Math.sin(a));
    oval(29, 63, 14 - bob, 5, mix(null, "#8ba0c6", 0.55));
    oval(56, 66, 15, 7, mix(null, "#8ba0c6", 0.55));
    stamp(cocoon, 0, bob);
    const gy = 25 + (t / 32) * 20;
    oval(21, gy + bob, 2.6, 5, mix(null, "#ffffff", 0.75));
    spark(21, gy + bob, t % 16 < 8 ? 2 : 1, "#e8f4ff", "#ffffff");
    part(K, () => cyl(55, 60, 64, 13, bands(55, 13, [wood[1], wood[2], wood[3]]), wood[0]));
    part("#4a466c", () => cyl(55, 46, 60, 9, bands(55, 9, ["#ffffff", "#f7f8ff", "#e4e6f4", "#c6c7e0", "#9d9cc0"]), null));
    for (let y = 47; y < 63; y += 3) {
      arc(55, y, 9, 4.5, 0.1, 3.04, "#b4b6d8");
      const u = ((y * 5 + t * 2) % 30) / 10 + 0.1;
      arc(55, y - 1, 9, 4.5, u, u + 0.4, "#ffffff");
    }
    part(K, () => cyl(55, 42, 45, 13, bands(55, 13, [wood[1], wood[2], wood[3]]), wood[0]));
    oval(55, 42, 7, 3.5, wood[1]);
    const sx = Math.cos(a * 2) * 6, sy = Math.sin(a * 2) * 3;
    part(K, () => line(55 - sx, 42 - sy, 55 + sx, 42 + sy, wood[2], 2));
    px(55 + sx, 40 + sy, "#ffe0a0");
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      pts.push([39 + u * 8, 31 + u * u * 24 + Math.sin(u * 10 - a * 4) * 1.4 * Math.sin(u * Math.PI) + bob * (1 - u)]);
    }
    part("#8486b0", () => trail(pts, "#ffffff"));
    if (t < 10) spark(38, 14, t < 3 || t > 6 ? 1 : 3, "#8c9cd8", "#ffffff");
    if (t > 15 && t < 25) spark(63, 28, t < 18 || t > 22 ? 1 : 2, "#8c9cd8", "#ffffff");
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
return raw_silk_cocoon_iso;
},
function(){
const wooden_coat_brush_iso = (() => {
// Pixel Grove s1 6101-6125　#6112 馬毛の洋服ブラシ　12fps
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  const brush = bake(() => {
    const P = iso(28, 37);
    part(K, () => {
      for (let x = 1; x <= 33; x++) {
        const len = 13 + (x % 3 === 0 ? 2 : x % 3 === 1 ? 0 : 1);
        const q = P(x, 13, 0);
        rect(q[0], q[1] - 1, 1, len, x % 4 === 0 ? "#4b2c24" : x % 4 === 2 ? "#8a5c48" : "#69412f");
        px(q[0], q[1] + len - 2, "#d9b098");
      }
      for (let y = 0; y <= 13; y++) {
        const len = 13 + (y % 3 === 0 ? 2 : y % 3 === 1 ? 0 : 1);
        const q = P(34, y, 0);
        rect(q[0], q[1] - 1, 1, len, y % 3 === 0 ? "#38201a" : "#54342a");
        px(q[0], q[1] + len - 2, "#a8806c");
      }
    });
    part(K, () => {
      for (let k = 0; k < 9; k++) {
        const x = -2 + k * 4.3, x1 = x + 4.3;
        const zz = v => 3 + 6 * Math.sqrt(Math.max(0.1, 1 - ((v - 17) / 19.5) * ((v - 17) / 19.5)));
        const z0 = zz(x), z1 = zz(x1);
        poly([P(x, 15, z0), P(x1, 15, z1), P(x1, 15, 0), P(x, 15, 0)], "#8a3f22");
        poly([P(x, -2, z0), P(x1, -2, z1), P(x1, 15, z1), P(x, 15, z0)], k < 3 ? "#d97a44" : k < 6 ? "#c8683a" : "#ac542c");
        if (k === 8) poly([P(x1, -2, z1), P(x1, 15, z1), P(x1, 15, 0), P(x1, -2, 0)], "#57231a");
      }
    });
    for (let x = 1; x < 34; x++) px(...P(x, 15, 2), "#57231a");
    trail([P(2, 4, 9), P(11, 4, 12), P(21, 4, 11)], "#ffc890");
    trail([P(4, 10, 9), P(16, 10, 12), P(30, 10, 9)], "#8a3f22");
  });
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const s = Math.sin(a) * 4, lift = Math.abs(Math.cos(a)) * 4;
    oval(42 + s, 67 + s / 2, 24 - lift, 8 - lift / 2, mix(null, "#8ba0c6", 0.5));
    stamp(brush, s, s / 2 - lift + 2);
    for (let k = 0; k < 8; k++) {
      const p = ((t + k * 7) % 24) / 14;
      if (p >= 1) continue;
      const x = 14 + k * 7 - p * (k % 2 ? 6 : -5), y = 57 + k * 1.8 - p * (3 + k % 3 * 2) + (k % 3) * 2;
      const c = p < 0.5 ? "#b9925e" : "#d9c49c";
      px(x, y, c);
      if (p < 0.45) {
        px(x + 1, y, c);
        px(x, y - 1, "#f0e0c0");
      }
    }
    const d = Math.cos(a);
    if (Math.abs(d) > 0.5) {
      const x = d > 0 ? 14 + s : 67 + s;
      arc(x, 52 + (d > 0 ? 0 : 7), 4, 8, d > 0 ? 2.1 : -0.9, d > 0 ? 3.9 : 0.9, "#8ba0c6");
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
return wooden_coat_brush_iso;
},
function(){
const golden_feather_burst_iso = (() => {
// Pixel Grove s1 6101-6125　#6113 黄金の羽根の炸裂光　12fps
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
  const feather = (x, y, a, len, shade) => {
    const c = Math.cos(a), s = Math.sin(a) * 0.62;
    const Q = (u, v) => [x + c * u - Math.sin(a) * v, y + s * u + Math.cos(a) * v * 0.75];
    part("#7a3c08", () => {
      poly([Q(0, 0), Q(len * 0.35, -len * 0.26), Q(len * 0.8, -len * 0.2), Q(len, 0), Q(len * 0.7, len * 0.22), Q(len * 0.3, len * 0.2)], shade ? "#f4a818" : "#ffc52c");
      line(...Q(len * 0.2, -len * 0.13), ...Q(len * 0.75, -len * 0.11), "#fff08a");
      line(...Q(-2, 0), ...Q(len * 0.8, 0), "#fff8d0");
    });
  };
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const q = Math.cos(a * 2);
    for (let k = 0; k < 2; k++) {
      const r = 7 + ((t + k * 16) % 32) * 0.66;
      for (let i = 0; i < 80; i++) {
        const b = i * TAU / 80;
        if (r < 26 && (i + k) % 3) px(40 + Math.cos(b) * r, 58 + Math.sin(b) * r / 2, r < 18 ? "#f8b828" : "#e8c878");
      }
    }
    oval(40, 58, 9 + q, 4.5 + q / 2, mix(null, "#ffd84a", 0.6));
    for (let w = 0; w < 2; w++) {
      const p = ((t + w * 16) % 32) / 32;
      const r = 7 + 16 * Math.sqrt(p);
      const len = p < 0.65 ? 8 + p * 8 : 13 * (1 - (p - 0.65) / 0.4);
      for (let k = 0; k < 5; k++) {
        const b = k * TAU / 5 + w * TAU / 10 + p * 0.6 - 1.57;
        feather(40 + Math.cos(b) * r, 37 + Math.sin(b) * r * 0.7 - 7 * Math.sin(p * Math.PI) + p * 5, b + 0.2, Math.max(3, len), w);
      }
      for (let k = 0; k < 6; k++) {
        const b = k * TAU / 6 + w * 0.6 + 0.3;
        spark(40 + Math.cos(b) * (9 + 20 * p), 37 + Math.sin(b) * (9 + 20 * p) * 0.75, p < 0.3 ? 2 : p < 0.7 ? 1 : 0, "#f0a410", "#fffbe0");
      }
    }
    part("#e08c10", () => {
      spark(40, 37, 12 + Math.round(q * 2), "#ffe768");
      for (const [dx, dy] of [[2, 1], [2, -1], [-2, 1], [-2, -1]]) line(40, 37, 40 + dx * (4 + q), 37 + dy * (4 + q), "#ffe768", 2);
      oval(40, 37, 7 + q, 7 + q, ball(38, 35, 9, 9, ["#ffb818", "#ffd84a", "#ffee80", "#fff8c0"]));
    });
    oval(39, 36, 3, 3, "#ffffff");
    line(31, 37, 49, 37, "#ffffff");
    line(40, 28, 40, 46, "#ffffff");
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
return golden_feather_burst_iso;
},
function(){
const wooden_river_raft_iso = (() => {
// Pixel Grove s1 6101-6125　#6114 丸太組の川下りいかだ　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  const wood = ["#5a3018", "#8a5028", "#b4763c", "#d9a25c", "#f4ce8e"];
  const ox = 37, oy = 40;
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(1.6 * Math.sin(a * 2));
    const W = iso(ox, oy), P = (x, y, z = 0) => W(x, y, z - bob);
    part("#1c5c94", () => poly([W(-2, -4, -2), W(33, -4, -2), W(33, 29, -2), W(-2, 29, -2)], "#3ca4e0"));
    for (let k = 0; k < 9; k++) {
      const x = (k * 17 + 3) % 30, y = ((k * 11 + t / 2) % 31) - 3;
      line(...W(x, y, -2), ...W(x + 3, y, -2), k % 2 ? "#8cd4f8" : "#1c74b8");
    }
    for (let k = 0; k < 5; k++) {
      const y = k * 5;
      part(K, () => {
        poly([P(0, y, 3), P(30, y, 3), P(30, y + 5, 3), P(0, y + 5, 3)], wood[3]);
        poly([P(30, y, 3), P(30, y + 5, 3), P(30, y + 4, 0), P(30, y + 1, 0)], wood[4]);
        line(...P(0, y + 1, 3), ...P(30, y + 1, 3), wood[4]);
        line(...P(0, y + 5, 3), ...P(30, y + 5, 3), wood[1]);
        if (k === 4) poly([P(0, 25, 3), P(30, 25, 3), P(30, 25, 0), P(0, 25, 0)], wood[2]);
        px(...P(30, y + 2.5, 2), wood[1]);
        line(...P(8 + k * 2, y + 3, 3), ...P(13 + k * 2, y + 3, 3), wood[1]);
      });
    }
    for (const x of [6, 24]) {
      line(...P(x, 0, 4), ...P(x, 25, 4), "#f2e3bc", 2);
      line(...P(x, 25, 3), ...P(x, 25, 0), "#a8884c", 2);
    }
    part(K, () => {
      line(...P(14, 12, 3), ...P(14, 12, 39), wood[2], 3);
      line(...P(14, 2, 34), ...P(14, 23, 34), wood[1], 2);
    });
    const w = Math.sin(a * 2 + 1) * 2;
    part(K, () => {
      poly([P(14, 3, 33), P(14, 22, 33), P(15 + w, 22, 22), P(14, 22, 13), P(14, 3, 13), P(15 + w, 3, 22)], grad(...P(14, 3, 33), ...P(14, 22, 13), ["#fff8dc", "#f7e6b4", "#e6c98a", "#c9a466"]));
    });
    poly([P(15, 3, 26), P(15, 22, 26), P(15, 22, 21), P(15, 3, 21)], "#d8503c");
    poly([P(14, 12, 43), P(14, 12, 38), P(14, 19 + Math.sin(a * 4), 40)], "#d8503c");
    const row = Math.sin(a * 2);
    part(K, () => {
      line(...P(28, 20, 12), ...P(35 + row * 2, 22 + row * 2, 0), wood[3], 2);
      const q = P(36 + row * 2, 23 + row * 2, -1);
      oval(q[0], q[1], 3, 4, wood[2]);
    });
    line(...W(-2, 29, -3), ...W(33, 29, -3), "#1c74b8", 2);
    line(...W(33, -4, -3), ...W(33, 29, -3), "#145c94", 2);
    for (let k = 0; k < 24; k += 5) px(...W(31, k + (t / 4) % 4, -1), "#ffffff");
    if (row > 0.3) {
      const q = W(36 + row * 2, 23 + row * 2, 0);
      for (const [dx, dy] of [[-4, 0], [4, -2], [1, -4]]) px(q[0] + dx, q[1] + dy, "#ffffff");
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
return wooden_river_raft_iso;
},
function(){
const treasure_radar_ping_iso = (() => {
// Pixel Grove s1 6101-6125　#6115 宝箱探知のレーダー円　12fps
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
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
  const cx = 40, cy = 37, R = 27;
  const marks = [[10, -12], [-15, -5], [-6, 15], [14, 10]];
  const base = bake(() => {
    const rim = bands(cx, 33, ["#dce8f8", "#aabcd1", "#8799b4", "#687a9a", "#4c5c7c"]);
    part(K, () => {
      oval(cx, cy + 9, 33, 16.5, rim);
      rect(cx - 33, cy, 67, 10, rim);
      oval(cx, cy, 33, 16.5, "#c4d4ea");
    });
    arc(cx, cy, 33, 16.5, 3.14, TAU, "#eef6ff");
    arc(cx, cy + 4, 33, 16.5, 0.05, 3.09, "#4c5c7c");
    for (let k = 1; k < 8; k++) px(cx + Math.cos(k * Math.PI / 8) * 32, cy + 8 + Math.sin(k * Math.PI / 8) * 16, "#dce8f8");
    oval(cx, cy + 1, R + 1, R / 2 + 1, "#1a2b30");
    oval(cx, cy + 1, R, R / 2, "#0f4a2e");
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32 - 1.57;
    for (let y = cy - 14; y <= cy + 16; y++) {
      for (let x = cx - R; x <= cx + R; x++) {
        const X = x - cx, Y = (y - cy - 1) * 2, r = Math.hypot(X, Y);
        if (r > R) continue;
        let back = (a - Math.atan2(Y, X)) % TAU;
        if (back < 0) back += TAU;
        let c = null;
        if (Math.abs(r - 9) < 0.8 || Math.abs(r - 18) < 0.8 || x === cx || y === cy + 1) c = "#23754a";
        if (back < 1.7) {
          const s = 1 - back / 1.7;
          if (bay(x, y) < s * 1.1) c = s > 0.6 ? "#3fce72" : "#23894f";
        }
        if (c) px(x, y, c);
      }
    }
    line(cx, cy + 1, cx + Math.cos(a) * (R - 1), cy + 1 + Math.sin(a) * (R - 1) / 2, "#baffd0", 2);
    oval(cx, cy + 1, 2.4, 1.4, "#eaffef");
    for (const [X, Y] of marks) {
      let age = (a - Math.atan2(Y, X)) % TAU;
      if (age < 0) age += TAU;
      const k = age / TAU * 32, x = cx + X, y = cy + 1 + Math.round(Y / 2);
      if (k < 18) {
        const h = k < 4 ? 7 : k < 10 ? 4 : 1;
        part("#6a4a08", () => {
          rect(x - 1, y - h, 3, h, "#e8b020");
          oval(x, y - h, 2, 1.4, "#ffe978");
        });
        px(x - 1, y - h - 1, "#fffbe0");
        if (k < 10) arc(x, y, 3 + k * 0.7, 1.5 + k * 0.35, 0, TAU, k < 6 ? "#ffe978" : mix(null, "#ffe978", 0.5));
        if (k < 3) spark(x, y - h - 4, 2, "#ffe978", "#ffffff");
      } else oval(x, y, 1, 0.6, "#4a8a4a");
    }
    arc(cx, cy + 1, R + 2, R / 2 + 2, 3.5, 4.4, "#ffffff");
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
return treasure_radar_ping_iso;
},
function(){
const windmill_bakery_iso = (() => {
// Pixel Grove s1 6101-6125　#6116 風車羽根の小さなパン屋　12fps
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

const paint = (() => {
  const I = iso(39, 45);
  const P = (X, Y, Z = 0) => I(X * 0.87, Y * 0.87, Z * 0.87);
  const base = bake(() => {
    part(K, () => box(P, -5, -4, -4, 34, 32, 4, "#8ab850", "#6a9040", "#4c6c30"));
    part(K, () => box(P, 3, 2, 18, 6, 6, 20, "#d98a62", "#b86a4c", "#8a4434"));
    part(K, () => {
      box(P, 0, 0, 0, 24, 22, 19, "#f7e8c4", "#f7e8c4", "#dcc394");
      poly([P(24, 0, 19), P(24, 11, 31), P(24, 22, 19)], "#dcc394");
    });
    for (const [u, z] of [[3, 14], [18, 5], [16, 15]]) line(...P(u, 22, z), ...P(u + 3, 22, z), "#cdb282", 2);
    part(K, () => {
      poly([P(-2, 11, 32), P(26, 11, 32), P(26, 24, 18), P(-2, 24, 18)], "#c22f3a");
      for (let k = 1; k < 4; k++) line(...P(-2, 11 + k * 3.3, 32 - k * 3.6), ...P(26, 11 + k * 3.3, 32 - k * 3.6), "#96202f");
      line(...P(-2, 11, 32), ...P(26, 11, 32), "#ff7a70", 2);
      line(...P(26, 11, 32), ...P(26, 24, 18), "#e8484c", 2);
    });
    part(K, () => poly([P(4, 22, 0), P(12, 22, 0), P(12, 22, 11), P(10, 22, 13), P(6, 22, 13), P(4, 22, 11)], "#9a5a2a"));
    line(...P(8, 22, 1), ...P(8, 22, 12), "#6e3a1c");
    px(...P(10.5, 22, 6), "#ffd83a");
    part(K, () => poly([P(15, 22, 6), P(22, 22, 6), P(22, 22, 13), P(15, 22, 13)], "#ffd86a"));
    line(...P(18.5, 22, 6), ...P(18.5, 22, 13), "#9a5a2a");
    line(...P(15, 22, 9.5), ...P(22, 22, 9.5), "#9a5a2a");
    part(K, () => { const q = P(20, 29, 1); oval(q[0], q[1] - 2, 4.5, 3, "#d8913e"); });
    const q = P(20, 29, 1);
    for (let x = -2; x <= 2; x += 2) line(q[0] + x, q[1] - 4, q[0] + x + 1, q[1] - 2, "#ffd592");
  });
  return f => {
    const t = f % 32;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16 * 2 / 3) % 16) / 16;
      const r = 2 + p * 2.4;
      const q = P(6, 5, 40);
      part("#8c90b0", () => oval(q[0] - p * 4 + Math.sin(p * 6), q[1] - p * 7, r, r * 0.85, "#f4f5ff"));
    }
    stamp(base);
    const a = t * TAU / 4 / 32 + 0.4;
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4;
      const c = Math.cos(b), s = Math.sin(b);
      const Q = (u, v) => P(28, 11 - (c * u - s * v), 21 + s * u + c * v);
      part(K, () => {
        poly([Q(4, 1), Q(18, 1), Q(18, 6), Q(6, 5)], "#f2d9a4");
        for (let u = 8; u < 18; u += 4) line(...Q(u, 1), ...Q(u, 5), "#b4763c");
        line(...Q(5, 3), ...Q(17, 3.5), "#b4763c");
        line(...Q(0, 0), ...Q(19, 0), "#8a5028", 2);
      });
    }
    line(...P(24, 11, 21), ...P(28, 11, 21), "#6e3a1c", 3);
    part(K, () => { const q = P(29, 11, 21); oval(q[0], q[1], 2.6, 2.8, "#d9a25c"); });
    if (t % 16 < 8) rect(...P(17, 22, 12), 2, 1, "#ffffff");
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
return windmill_bakery_iso;
},
function(){
const alchemist_satchel_iso = (() => {
// Pixel Grove s1 6101-6125　#6117 錬金術師の薬瓶鞄　12fps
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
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
function cyl(cx, top, bot, rx, side, cap) {
  oval(cx, bot, rx, rx / 2, side);
  for (let y = Math.round(top); y <= bot; y++) for (let x = Math.ceil(cx - rx - 0.35); x <= cx + rx + 0.35; x++) px(x, y, side);
  if (cap) oval(cx, top, rx, rx / 2, cap);
}

const paint = (() => {
  const P = iso(31, 46);
  const liquid = [["#ff8a9a", "#e8364a", "#a81c40"], ["#a0ffb0", "#32cc66", "#1a8a50"], ["#a8e4ff", "#3a9cf0", "#2060b4"]];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const sway = Math.sin(ph) * 2.4;
    const S = (x, y, z = 0) => P(x + sway * z / 40, y, z);
    oval(41, 63, 28, 9, mix(null, "#8ba0c6", 0.5));
    const strap = [];
    for (let k = 0; k <= 16; k++) {
      const u = k / 16 * Math.PI;
      strap.push(S(20 - Math.cos(u) * 15, 8, 25 + Math.sin(u) * 19));
    }
    part(K, () => trail(strap, "#7c4426", 4));
    trail(strap.slice(2, 9), "#c8864c");
    part(K, () => box(S, 0, 0, 0, 40, 14, 25, "#a06034", "#7c4426", "#4c2416"));
    part(K, () => {
      poly([S(0, 0, 26), S(40, 0, 26), S(40, 15, 26), S(0, 15, 26)], "#c8864c");
      poly([S(0, 15, 26), S(40, 15, 26), S(40, 15, 17), S(34, 15, 14), S(6, 15, 14), S(0, 15, 17)], "#a06034");
      poly([S(40, 0, 26), S(40, 15, 26), S(40, 15, 17), S(40, 0, 17)], "#5a2e1c");
    });
    for (let x = 3; x < 39; x += 4) px(...S(x, 15, 23), "#f0c890");
    part(K, () => box(S, 17, 15, 16, 6, 2, 7, "#fff2a0", "#e8b838", "#b48418"));
    part(K, () => box(S, 1, 15, 0, 38, 7, 4, "#a06034", "#7c4426", "#4c2416"));
    for (const x of [13, 25]) rect(...S(x, 22, 3), 3, 2, "#e8b838");
    liquid.forEach((c, i) => {
      const [x, y] = S(7 + i * 12.5, 19, 5);
      const lv = y - 6 + Math.round(Math.sin(ph + i * 1.3));
      part(K, () => {
        cyl(x, y - 8, y, 4.4, bands(x, 5, ["#f4fbff", "#d9ecff", "#b4d0f0"]), "#eef8ff");
        rect(x - 2, y - 11, 4, 3, "#d9ecff");
        rect(x - 2, y - 13, 4, 2, "#c98a45");
      });
      cyl(x, lv, y, 3.2, bands(x, 4, c), c[0]);
      line(x - 3, y - 6, x - 3, y - 1, "#ffffff");
      if ((t + i * 8) % 24 < 7) spark(x + 1, lv - 1, (t + i * 8) % 24 > 1 && (t + i * 8) % 24 < 5 ? 3 : 1, "#fff8c0", "#ffffff");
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
return alchemist_satchel_iso;
},
function(){
const autumn_ginkgo_fan_iso = (() => {
// Pixel Grove s1 6101-6125　#6118 舞い落ちる銀杏の扇葉　12fps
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  const gold = ["#c87808", "#f0a814", "#ffcc28", "#ffe458", "#fff6a0"];
  const P = iso(40, 45);
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    oval(40, 62, 23, 9, mix(null, "#8ba0c6", 0.5));
    const leaf = (dir, len, z, lift, sh) => {
      const Q = (u, v, dz = 0) => {
        const c = Math.cos(dir), s = Math.sin(dir);
        return P(12 + c * u - s * v, 12 + s * u + c * v, z + lift * u / len + Math.abs(v) / len * 3 + dz);
      };
      const pts = [], under = [];
      pts.push(Q(9, 0));
      under.push(Q(9, 0, -3));
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, b = -0.85 + u * 1.7;
        const r = len - Math.max(0, 1 - Math.abs(u - 0.5) * 9) * len * 0.25 + Math.sin(u * 22);
        pts.push(Q(9 + Math.cos(b) * r, Math.sin(b) * r));
        under.push(Q(9 + Math.cos(b) * r, Math.sin(b) * r, -3));
      }
      part("#7a3c08", () => {
        poly(under, "#b87008");
        poly(pts, (x, y) => {
          const o = Q(9, 0);
          return pick(gold, 1 + sh + Math.hypot(x - o[0], (y - o[1]) * 1.4) / len * 2.2 + (bay(x, y) - 0.5));
        });
        for (let i = -4; i <= 4; i++) {
          const b = i * 0.17;
          line(...Q(9, 0), ...Q(9 + Math.cos(b) * len * 0.82, Math.sin(b) * len * 0.82), i % 2 ? gold[1] : gold[4]);
        }
        line(...Q(-4, 0), ...Q(10, 0), "#c89018", 2);
      });
    };
    leaf(-3.3 + Math.sin(ph) * 0.07, 15.5, 2, 7, -1);
    leaf(-1.41 + Math.sin(ph - 1.2) * 0.07, 15.5, 4, 8, 0);
    leaf(-2.356 + Math.sin(ph - 2.2) * 0.1, 22, 7, 11, 0);
    const gx = 4 + t * 2.8;
    for (let y = 8; y < 62; y++) {
      const x = Math.round(gx - (y - 36) * 0.5);
      for (let k = 0; k < 3; k++) {
        const i = y * N + x + k;
        if (x + k > 1 && x + k < N - 2 && g[i] && g[i] !== col("#7a3c08") && bay(x + k, y) < 0.55) px(x + k, y, "#fffbe0");
      }
    }
    if (t < 9) spark(66, 19, t < 2 || t > 6 ? 1 : 3, "#f0a814", "#ffffff");
    if (t > 16 && t < 25) spark(13, 22, t < 19 || t > 22 ? 1 : 2, "#f0a814", "#ffffff");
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
return autumn_ginkgo_fan_iso;
},
function(){
const bookbinder_press_iso = (() => {
// Pixel Grove s1 6101-6125　#6119 製本職人のねじ締め機　12fps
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
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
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
  const iron = ["#1c1a2a", "#322f46", "#4a4766", "#6c6a90", "#a4a2c8"];
  const I = iso(32, 41);
  const P = (X, Y, Z = 0) => I(X * 0.85, Y * 0.85, Z * 0.85);
  return f => {
    const t = f % 32;
    const k = pulse(t, 2, 14, 20, 30);
    const down = Math.round(k * 5);
    part(K, () => box(P, -4, -2, -7, 44, 22, 7, iron[3], iron[2], iron[1]));
    part(K, () => box(P, -2, 6, 0, 6, 7, 30, iron[4], iron[3], iron[1]));
    const h = 13 - down;
    part(K, () => {
      box(P, 7, 0, 0, 22, 17, h, "#e8364a", "#f7efd8", "#c22f3a");
      for (let z = 3; z < h - 2; z += 2) line(...P(7, 17, z), ...P(29, 17, z), "#cbbf9a");
      line(...P(7, 17, 1), ...P(29, 17, 1), "#96202f", 2);
      line(...P(7, 17, h - 1), ...P(29, 17, h - 1), "#c22f3a", 2);
    });
    part(K, () => box(P, 15, 6, h + 4, 6, 6, 29 - h - 4, "#dfe6f4", "#aab0c8", "#66728c"));
    for (let z = h + 5 + (t % 3); z < 28; z += 3) line(...P(15, 12, z), ...P(21, 12, z), "#5a5e80");
    part(K, () => box(P, 5, -1, h, 26, 19, 4, iron[4], iron[2], iron[1]));
    part(K, () => box(P, 32, 6, 0, 6, 7, 30, iron[4], iron[3], iron[1]));
    part(K, () => box(P, -3, 5, 29, 42, 9, 6, iron[4], iron[2], iron[1]));
    const [cx, cy] = P(18, 9.5, 42);
    part(K, () => rect(cx - 2, cy, 4, 8, "#aab0c8"));
    const spinA = k * TAU * 0.75;
    part(K, () => {
      arc(cx, cy, 14, 7, 0, TAU, iron[3], 3);
      for (let i = 0; i < 4; i++) {
        const b = spinA + i * TAU / 4;
        line(cx, cy, cx + Math.cos(b) * 13, cy + Math.sin(b) * 6.4, iron[2], 2);
      }
    });
    arc(cx, cy - 1, 14, 7, 3.4, 4.7, iron[4]);
    for (let i = 0; i < 2; i++) {
      const b = spinA + i * Math.PI;
      part(K, () => oval(cx + Math.cos(b) * 14, cy + Math.sin(b) * 7 - 2, 2.4, 3.2, "#c98a45"));
    }
    part(K, () => oval(cx, cy - 1, 3.6, 2.4, "#e8b838"));
    if (t > 13 && t < 21) for (const [x, y, d] of [[10, 42, -1], [69, 39, 1]]) {
      line(x, y, x + d * 3, y - 2, "#f6a23c");
      line(x, y + 4, x + d * 4, y + 4, "#f6a23c");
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
return bookbinder_press_iso;
},
function(){
const crystal_crab_iso = (() => {
// Pixel Grove s1 6101-6125　#6120 水晶甲羅の小さなカニ　12fps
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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

const paint = (() => {
  const aq = ["#14607c", "#1f8fac", "#35c0d8", "#77e4f0", "#d2fcff"];
  const vio = [["#e6d2ff", "#b58cf2", "#7a48c0"], ["#f8d8ff", "#d58cf0", "#9a44b4"]];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const m = Math.sin(ph) * 2.5;
    const W = iso(39, 48), P = (x, y, z = 0) => W(x * 0.92 + m, y * 0.92 - m * 0.3, z * 0.92);
    oval(40 + m, 55, 24, 11, mix(null, "#8ba0c6", 0.55));
    const legs = side => {
      for (let k = 0; k < 3; k++) {
        const x = -8 + k * 7, lift = Math.max(0, Math.sin(ph * 2 + k * 2.1 + (side > 0 ? 0 : 3.14))) * 4;
        part(K, () => trail([P(x, side * 9, 8), P(x - 1 + k, side * 17, 11 + lift), P(x - 2 + k * 2, side * 21, lift)], side > 0 ? aq[2] : aq[1], 2));
      }
    };
    const claw = side => {
      const open = Math.max(0, Math.sin(ph * 2 + (side > 0 ? 0 : Math.PI)));
      const [x, y] = P(14, side * 14, 14 + open * 3);
      part(K, () => trail([P(6, side * 9, 9), P(12, side * 17, 9), [x, y + 2]], aq[2], 3));
      part(K, () => {
        oval(x, y, 5.6, 5.6, ball(x, y, 7, 7, aq));
        const gap = 1 + open * 4;
        poly([[x, y - 9], [x + 3, y - 9], [x + 2, y - 3], [x - 4, y - 4]], "");
        poly([[x - gap / 2 - 3, y - 8 + (1 - open) * 2], [x - 4, y - 1], [x - 1, y - 3]], aq[3]);
        poly([[x + gap / 2 + 4, y - 7 + (1 - open) * 2], [x + 5, y], [x + 2, y - 3]], aq[2]);
      });
    };
    legs(-1);
    claw(-1);
    const [bx, by] = P(0, 0, 10);
    part(K, () => oval(bx, by, 17, 12, ball(bx - 2, by - 4, 21, 16, aq)));
    const shard = (X, Y, z, w, h, lean, c) => {
      const [x, y] = P(X, Y, z);
      part(K, () => {
        poly([[x - w, y - w / 2], [x, y], [x + lean, y - h + w], [x - w + lean, y - h + w - w / 2]], c[1]);
        poly([[x, y], [x + w, y - w / 2], [x + w + lean, y - h + w - w / 2], [x + lean, y - h + w]], c[2]);
        poly([[x - w + lean, y - h + w / 2], [x + lean, y - h - 1], [x + w + lean, y - h + w / 2], [x + lean, y - h + w]], c[0]);
        line(x - w + 1, y - 2, x - w + 1 + lean, y - h + w, c[0]);
      });
    };
    shard(-8, -5, 17, 3, 15, -3, vio[1]);
    shard(-3, 5, 17, 3, 12, -2, vio[0]);
    shard(-3, -3, 19, 4, 22, 0, vio[0]);
    shard(3, -7, 17, 3, 13, 3, vio[1]);
    shard(3, 2, 18, 3, 10, 2, vio[1]);
    legs(1);
    for (const s of [-1, 1]) {
      const [x, y] = P(12, s * 5, 17);
      part(K, () => { line(x, y + 4, x, y, aq[2], 2); oval(x, y - 1, 3, 3, "#f4fdff"); });
      oval(x + 1, y - 1, 1.4, 1.8, K);
      px(x, y - 2, "#ffffff");
    }
    trail([P(16, -3, 9), P(16, 0, 7), P(16, 3, 9)], "#0e3a4c");
    claw(1);
    for (const [x, y, lag] of [[38, 14, 0], [22, 22, 9], [52, 20, 16]]) {
      const s = (t + lag) % 24;
      if (s < 7) spark(x + m, y, s < 2 || s > 4 ? 1 : 3, "#b58cf2", "#ffffff");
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
return crystal_crab_iso;
}
]);
