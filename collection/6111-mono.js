window.pixelBatch("6111-mono",[
function(){
const raw_silk_cocoon_mono = (() => {
// Pixel Grove s1 6101-6125　#6111 白く輝く生糸の繭玉　12fps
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
function mball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(1, (-0.45 * u - 0.6 * v + 0.65 * z) * 1.2));
    return bay(x, y) < hi - (hi - lo) * l ? BK : WH;
  };
}
function mgrad(x0, y0, x1, y1, d0, d1) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) ? BK : WH;
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}
function mbands(cx, rx, lo = 0) {
  return (x, y) => {
    const u = (x - cx) / rx;
    const d = u < -0.75 ? lo + 0.3 : u < -0.45 ? 0 : u < 0.25 ? lo + 0.12 : u < 0.65 ? 0.45 : 0.75;
    return bay(x, y) < d ? BK : WH;
  };
}

const paint = (() => {
  const cocoon = bake(() => {
    ink(() => oval(55, 73, 32, 46, mball(48, 62, 40, 56, 0, 0.72)));
    for (let k = 0; k < 14; k++) {
      const y = 33 + k * 6, w = 30 * Math.sqrt(Math.max(0, 1 - ((y - 73) / 46) * ((y - 73) / 46)));
      arc(55, y - 9, w, 11, 0.45 + (k % 3) * 0.25, 1.6 + (k % 4) * 0.3, BK);
      arc(55, y - 6, w, 11, 1.8 + (k % 2) * 0.2, 2.6, WH);
      arc(55, y - 12, w * 0.9, 9, 0.9, 1.5, WH);
    }
  });
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(Math.sin(a) * 2);
    stamp(cocoon, 0, bob);
    const gy = 48 + (t / 32) * 44;
    oval(41, gy + bob, 6, 12, mix(null, WH, 0.8));
    star(41, gy + bob, t % 16 < 8 ? 7 : 4);
    ink(() => { rect(87, 86, 50, 10, mbands(112, 25, 0)); rect(87, 86, 50, 10, mgrad(87, 0, 137, 0, 0.1, 0.8)); });
    ink(() => rect(87, 126, 50, 10, mgrad(87, 0, 137, 0, 0.25, 0.92)));
    line(89, 88, 134, 88, WH, 2);
    ink(() => rect(94, 96, 36, 30, mgrad(94, 0, 130, 0, 0, 0.55)));
    for (let y = 99; y < 125; y += 4) {
      line(95, y, 129, y + 2, BK);
      const off = (y * 3 + t * 2) % 30;
      line(95 + off, y + off / 17, 100 + off, y + off / 17, WH, 2);
    }
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      pts.push([79 + u * 19, 59 + u * u * 48 + Math.sin(u * 10 - a * 4) * 3 * Math.sin(u * Math.PI) + bob * (1 - u)]);
    }
    part(WH, () => trail(pts, BK, 2), 1);
    ink(() => oval(112, 82, 6, 5, tone(0.6)));
    const sx = Math.cos(a * 2) * 13;
    ink(() => line(112 - sx, 82, 112 + sx, 82, tone(0.4), 4), 1);
    ink(() => oval(112 + sx, 79, 3, 3, WH), 1);
    if (t < 10) star(78, 27, t < 3 || t > 6 ? 4 : 9);
    if (t > 15 && t < 25) star(120, 54, t < 18 || t > 22 ? 3 : 7);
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
return raw_silk_cocoon_mono;
},
function(){
const wooden_coat_brush_mono = (() => {
// Pixel Grove s1 6101-6125　#6112 馬毛の洋服ブラシ　12fps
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
function spin(s, cx, cy, a, sx = 1, dx = 0, dy = 0) {
  const co = Math.cos(a), si = Math.sin(a);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + (X * co + Y * si) / sx), v = Math.round(cy - X * si + Y * co);
      if (u >= 0 && v >= 0 && u < N && v < N && s[v * N + u]) g[y * N + x] = s[v * N + u];
    }
  }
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

const paint = (() => {
  const brush = bake(() => {
    ink(() => {
      rect(34, 68, 89, 14, BK);
      for (let x = 34; x <= 120; x += 5) {
        const u = (x - 78) / 44, yb = 82 - 14 * (1 - u * u);
        const len = 33 - Math.abs(u) * 7 + ((x * 7) % 11) * 0.5;
        [BK, tone(0.6), tone(0.2), WH, tone(0.75)].forEach((c, k) => line(x + k, yb, x + k + u * 3, yb + len - (k % 2) * 4 - (k === 3 ? 5 : 0), c));
      }
    });
    ink(() => {
      for (let x = 27; x <= 129; x++) {
        const u = (x - 78) / 51, yb = 82 - 14 * (1 - u * u);
        const th = 27 * Math.sqrt(Math.max(0.08, 1 - u * u * u * u));
        for (let y = Math.round(yb - th); y <= yb; y++) {
          const q = (y - (yb - th)) / th;
          const grain = Math.sin(q * 17 + Math.sin(x * 0.06) * 3 + u * u * 5);
          const d = q < 0.08 ? 0 : q < 0.2 ? 0.35 : q > 0.88 ? 1 : grain > 0.75 ? 0.95 : 0.55 + q * 0.25;
          px(x, y, bay(x, y) < d ? BK : WH);
        }
      }
    });
    trail([[40, 52], [56, 45], [78, 42], [97, 45]], WH, 3);
    line(103, 47, 111, 52, WH, 2);
    for (let x = 40; x <= 116; x += 9) {
      const u = (x - 78) / 51;
      oval(x, 76 - 14 * (1 - u * u), 1.5, 1.5, WH);
    }
  });
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const sx = Math.sin(a) * 9, sy = -Math.abs(Math.cos(a)) * 7 + 14;
    spin(brush, 78, 78, Math.sin(a) * 0.17, 1, sx, sy);
    for (let k = 0; k < 9; k++) {
      const p = ((t + k * 5) % 24) / 15;
      if (p >= 1) continue;
      const x = 36 + k * 10.5 - p * (k % 2 ? 15 : -12), y = 131 - p * (8 + k % 3 * 5) + (k % 3) * 3;
      if (p < 0.4) {
        oval(x, y, 2.4, 2.4, BK);
        px(x - 1, y - 1, WH);
      } else if (p < 0.75) {
        rect(x, y, 2, 2, BK);
      } else px(x, y, BK);
    }
    const d = Math.cos(a);
    if (Math.abs(d) > 0.5) {
      const x = d > 0 ? 34 + sx : 122 + sx;
      arc(x, 107, 10, 19, d > 0 ? 2.1 : -0.9, d > 0 ? 3.9 : 0.9, BK, 2);
      arc(x + (d > 0 ? 6 : -6), 107, 9, 13, d > 0 ? 2.3 : -0.7, d > 0 ? 3.7 : 0.7, BK);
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
return wooden_coat_brush_mono;
},
function(){
const golden_feather_burst_mono = (() => {
// Pixel Grove s1 6101-6125　#6113 黄金の羽根の炸裂光　12fps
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
  const feather = (x, y, a, len, dark) => {
    const c = Math.cos(a), s = Math.sin(a);
    const Q = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    ink(() => {
      poly([Q(0, 0), Q(len * 0.3, -len * 0.23), Q(len * 0.75, -len * 0.19), Q(len, 0), Q(len * 0.72, len * 0.19), Q(len * 0.3, len * 0.18)], WH);
      poly([Q(len * 0.15, 0), Q(len * 0.3, len * 0.18), Q(len * 0.72, len * 0.19), Q(len, 0)], tone(dark ? 0.55 : 0.25));
      for (let k = 0.25; k < 0.85; k += 0.16) {
        line(...Q(len * k, 0), ...Q(len * (k + 0.12), -len * 0.16), BK);
        line(...Q(len * k, 0), ...Q(len * (k + 0.12), len * 0.15), BK);
      }
      line(...Q(-5, 0), ...Q(len * 0.9, 0), BK, 2);
      line(...Q(len * 0.55, len * 0.19), ...Q(len * 0.62, len * 0.06), WH, 2);
    });
  };
  return f => {
    const t = f % 32, a = t * TAU / 32;
    for (let k = 0; k < 16; k++) {
      const b = k * TAU / 16 + 0.1;
      const r0 = 22, r1 = 30 + (k % 2) * 9 + 6 * Math.sin(a * 2 + k);
      line(78 + Math.cos(b) * r0, 78 + Math.sin(b) * r0, 78 + Math.cos(b) * r1, 78 + Math.sin(b) * r1, BK, k % 2 ? 2 : 1);
    }
    for (let w = 0; w < 2; w++) {
      const p = ((t + w * 16) % 32) / 32;
      const r = 14 + 37 * Math.sqrt(p);
      const len = p < 0.65 ? 18 + p * 20 : 31 * (1 - (p - 0.65) / 0.4);
      for (let k = 0; k < 5; k++) {
        const b = k * TAU / 5 + w * TAU / 10 + p * 0.5 - 1.57;
        feather(78 + Math.cos(b) * r * 0.85, 78 + Math.sin(b) * r * 0.85, b + 0.15, Math.max(6, len), w);
      }
      for (let k = 0; k < 6; k++) {
        const b = k * TAU / 6 + w * 0.6 + 0.3;
        star(78 + Math.cos(b) * (18 + 47 * p), 78 + Math.sin(b) * (18 + 47 * p), p < 0.3 ? 5 : p < 0.7 ? 3 : 1);
      }
    }
    const q = Math.cos(a * 2);
    ink(() => {
      const L = 27 + Math.round(q * 4);
      for (let k = 0; k < 8; k++) {
        const b = k * TAU / 8, len = k % 2 ? L * 0.62 : L;
        poly([[78 + Math.cos(b - 1.2) * 9, 78 + Math.sin(b - 1.2) * 9], [78 + Math.cos(b) * len, 78 + Math.sin(b) * len], [78 + Math.cos(b + 1.2) * 9, 78 + Math.sin(b + 1.2) * 9]], WH);
      }
      oval(78, 78, 13, 13, WH);
    });
    arc(78, 78, 10 + q, 10 + q, 0, TAU, tone(0.45), 2);
    oval(78, 78, 5, 5, WH);
    for (let k = 0; k < 8; k++) {
      const b = k * TAU / 8 + 0.39;
      px(78 + Math.cos(b) * 7, 78 + Math.sin(b) * 7, BK);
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
return golden_feather_burst_mono;
},
function(){
const wooden_river_raft_mono = (() => {
// Pixel Grove s1 6101-6125　#6114 丸太組の川下りいかだ　12fps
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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function mgrad(x0, y0, x1, y1, d0, d1) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) ? BK : WH;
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
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(3.5 * Math.sin(a * 2));
    ink(() => {
      rect(73, 20 + bob, 8, 84, mbands(77, 4, 0));
      rect(50, 28 + bob, 56, 5, tone(0.7));
    });
    ink(() => {
      const w = 5 * Math.sin(a * 2 + 1);
      poly([[52, 34 + bob], [102, 34 + bob], [103 + w, 60 + bob], [100, 86 + bob], [52, 86 + bob], [50 + w, 60 + bob]], mgrad(52, 34, 108, 86, 0, 0.55));
      for (const u of [66, 86]) trail([[u, 35 + bob], [u + w * 0.6, 60 + bob], [u - 1, 85 + bob]], BK);
      for (let x = 52; x < 101; x++) rect(x, 55 + bob + Math.round(Math.sin((x - 52) / 49 * Math.PI) * 6), 1, 9, (x % 6 < 3) ? BK : tone(0.5));
    });
    ink(() => poly([[77, 12 + bob], [77, 22 + bob], [96 + Math.sin(a * 4) * 2, 17 + bob + Math.sin(a * 4) * 2]], tone(0.6)), 1);
    for (let k = 3; k >= 0; k--) {
      ink(() => {
        const y = 101 + bob + (3 - k) * 8, x = 21 + k * 4;
        rect(x, y, 104, 12, (i, j) => {
          const v = (j - y) / 11;
          const grain = Math.sin(j * 2.1 + Math.sin(i * 0.07 + k) * 2.5) > 0.86 && Math.sin(i * 0.11 + k * 2) > -0.2;
          const d = v < 0.12 ? 0.3 : v < 0.45 ? 0.02 : v < 0.7 ? 0.25 : 0.68;
          return grain && v > 0.15 ? BK : bay(i, j) < d ? BK : WH;
        });
        oval(x + 104, y + 6, 4, 5.5, tone(0.55));
        oval(x, y + 6, 6, 5.5, WH);
        arc(x, y + 6, 4, 3.6, 0, TAU, BK);
        arc(x, y + 6, 2, 1.8, 0, TAU, BK);
      }, 1);
    }
    for (const x of [42, 103]) {
      ink(() => {
        for (let k = 0; k < 3; k++) line(x + 9 + k * 4, 100 + bob, x - 2 + k * 4, 134 + bob, WH, 3);
      }, 1);
      for (let y = 104; y < 132; y += 4) line(x + 6 - (y - 104) * 0.3, y + bob, x + 14 - (y - 104) * 0.3, y + 1 + bob, BK);
    }
    const row = Math.sin(a * 2);
    ink(() => {
      line(108 + row * 4, 70 + bob, 131 + row * 6, 118 + bob - row * 2, tone(0.2), 5);
      oval(133 + row * 6, 126 + bob - row * 2, 6, 11, mgrad(127, 115, 140, 137, 0, 0.75));
      line(133 + row * 6, 117 + bob - row * 2, 134 + row * 6, 134 + bob - row * 2, BK);
    });
    for (let x = 14; x < 143; x++) {
      const y = 134 + Math.round(Math.sin(x * 0.16 - a * 2) * 2.6);
      rect(x, y, 1, 3, BK);
      rect(x, y + 3, 1, 3, WH);
      px(x, y + 6, BK);
      if ((x + t * 2) % 16 < 8) rect(x, y + 8, 1, 2, BK);
    }
    if (row > 0.3) for (const [dx, dy] of [[-10, 0], [9, -4], [3, -10], [-5, -7]]) ink(() => oval(133 + dx + row * 6, 128 + dy, 2, 2.4, WH), 1);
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
return wooden_river_raft_mono;
},
function(){
const treasure_radar_ping_mono = (() => {
// Pixel Grove s1 6101-6125　#6115 宝箱探知のレーダー円　12fps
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
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  const marks = [[101, 46], [46, 62], [62, 108], [108, 99]];
  const base = bake(() => {
    ink(() => oval(78, 78, 61, 61, mball(70, 68, 74, 74, 0, 0.85)));
    arc(78, 78, 57, 57, 3.4, 4.7, WH, 3);
    ink(() => oval(78, 78, 52, 52, BK));
    for (let k = 0; k < 40; k++) {
      const b = k * TAU / 40;
      line(78 + Math.cos(b) * 54, 78 + Math.sin(b) * 54, 78 + Math.cos(b) * (k % 5 ? 56 : 58), 78 + Math.sin(b) * (k % 5 ? 56 : 58), BK);
    }
    for (const [x, y] of [[36, 36], [120, 36], [36, 120], [120, 120]]) {
      ink(() => oval(x, y, 4, 4, WH), 1);
      line(x - 2, y - 2, x + 2, y + 2, BK);
    }
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32 - 1.57;
    for (let y = 26; y <= 130; y++) {
      for (let x = 26; x <= 130; x++) {
        const r = Math.hypot(x - 78, y - 78);
        if (r > 51) continue;
        let back = (a - Math.atan2(y - 78, x - 78)) % TAU;
        if (back < 0) back += TAU;
        let c = null;
        if (back < 1.7 && bay(x, y) < (1 - back / 1.7) * 0.95) c = WH;
        const ring = Math.abs(r - 18) < 0.6 || Math.abs(r - 35) < 0.6 || x === 78 || y === 78;
        if (ring && (x + y) % 3) c = c ? BK : WH;
        if (c) px(x, y, c);
      }
    }
    ink(() => line(78, 78, 78 + Math.cos(a) * 50, 78 + Math.sin(a) * 50, WH, 3), 1);
    ink(() => oval(78, 78, 5, 5, WH));
    oval(78, 78, 2, 2, BK);
    for (const [x, y] of marks) {
      let age = (a - Math.atan2(y - 78, x - 78)) % TAU;
      if (age < 0) age += TAU;
      const k = age / TAU * 32;
      if (k < 18) {
        const r = k < 4 ? 6 : k < 10 ? 4.5 : 3;
        ink(() => poly([[x, y - r], [x + r, y], [x, y + r + 1], [x - r, y]], WH));
        px(x, y, BK);
        if (k < 11) {
          const rr = 7 + k * 1.4;
          for (const q of [rr, rr - 4]) {
            if (q < 6) continue;
            arc(x, y, q, q, 0, TAU, k < 7 ? WH : mix(null, WH, 0.5), 2);
          }
        }
        if (k < 3) star(x, y, 8);
      } else {
        rect(x - 1, y - 1, 2, 2, WH);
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
return treasure_radar_ping_mono;
},
function(){
const windmill_bakery_mono = (() => {
// Pixel Grove s1 6101-6125　#6116 風車羽根の小さなパン屋　12fps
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
function mgrad(x0, y0, x1, y1, d0, d1) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) ? BK : WH;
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
  const base = bake(() => {
    ink(() => {
      rect(34, 51, 14, 34, (x, y) => (y % 6 === 0 || (x + (y / 6 | 0) * 5) % 9 === 0) ? BK : bay(x, y) < 0.35 ? BK : WH);
      rect(31, 48, 20, 6, tone(0.2));
    });
    ink(() => {
      rect(30, 85, 92, 50, WH);
      poly([[50, 85], [89, 53], [122, 85]], WH);
      rect(108, 86, 14, 49, mgrad(108, 0, 122, 0, 0.25, 0.55));
    });
    for (let y = 90; y < 134; y += 8) {
      for (let x = 32 + ((y / 8 | 0) % 2) * 9; x < 118; x += 18) {
        line(x, y, x + 8, y, BK);
        line(x + 8, y, x + 9, y + 3, BK);
        if ((x + y) % 4 === 0) rect(x + 2, y + 2, 5, 2, tone(0.25));
      }
    }
    ink(() => {
      poly([[23, 88], [50, 57], [78, 57], [56, 88]], (x, y) => y % 7 === 0 ? WH : ((x + (y / 7 | 0) * 4) % 8 === 0) ? WH : bay(x, y) < 0.72 ? BK : WH);
      trail([[50, 89], [89, 56], [130, 91]], tone(0.55), 9);
      trail([[50, 86], [89, 53], [130, 88]], WH, 2);
      trail([[50, 93], [89, 61], [128, 94]], BK, 2);
    });
    ink(() => {
      rect(67, 108, 26, 27, mbands(80, 13, 0.3));
      oval(80, 108, 13, 10, tone(0.5));
    });
    for (let x = 71; x < 93; x += 6) line(x, 103, x, 134, BK);
    rect(68, 114, 6, 3, BK);
    rect(68, 127, 6, 3, BK);
    ink(() => oval(87, 122, 2.5, 2.5, WH), 1);
    ink(() => rect(39, 104, 19, 19, WH));
    rect(41, 106, 15, 3, tone(0.3));
    line(48, 104, 48, 122, BK, 3);
    line(39, 113, 57, 113, BK, 3);
    ink(() => rect(37, 123, 23, 4, tone(0.3)), 1);
    ink(() => oval(106, 115, 13, 8, mball(102, 111, 17, 12, 0, 0.65)));
    for (let x = 99; x <= 113; x += 7) line(x, 110, x + 3, 115, WH, 2);
    ink(() => rect(22, 136, 110, 6, tone(0.55)));
    for (let x = 23; x < 131; x += 3) line(x, 137, x + 1, 134 - (x % 7 === 0 ? 2 : 0), BK);
  });
  return f => {
    const t = f % 32;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16 * 2 / 3) % 16) / 16;
      const r = 4 + p * 6;
      const x = 41 - p * 12 + Math.sin(p * 6) * 2, y = 40 - p * 21;
      ink(() => {
        oval(x, y, r, r * 0.85, mball(x - 2, y - 2, r * 1.5, r * 1.3, 0, 0.35));
        oval(x + r * 0.7, y + r * 0.3, r * 0.6, r * 0.5, WH);
      }, 1);
    }
    stamp(base);
    const a = t * TAU / 4 / 32;
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4 + 0.35;
      const c = Math.cos(b), s = Math.sin(b);
      const Q = (u, v) => [90 + c * u - s * v, 69 + s * u + c * v];
      ink(() => {
        poly([Q(11, 2), Q(47, 2), Q(47, 16), Q(16, 14)], WH);
        for (let u = 19; u < 47; u += 7) line(...Q(u, 2), ...Q(u, 14), BK);
        line(...Q(14, 8), ...Q(46, 9), BK);
        line(...Q(0, 0), ...Q(49, 0), tone(0.75), 5);
      }, 1);
    }
    ink(() => oval(90, 69, 7, 7, mball(88, 67, 9, 9)));
    oval(90, 69, 2, 2, BK);
    if (t % 16 < 8) rect(42, 108, 4, 3, BK);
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
return windmill_bakery_mono;
},
function(){
const alchemist_satchel_mono = (() => {
// Pixel Grove s1 6101-6125　#6117 錬金術師の薬瓶鞄　12fps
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
function spin(s, cx, cy, a, sx = 1, dx = 0, dy = 0) {
  const co = Math.cos(a), si = Math.sin(a);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const X = x - cx - dx, Y = y - cy - dy;
      const u = Math.round(cx + (X * co + Y * si) / sx), v = Math.round(cy - X * si + Y * co);
      if (u >= 0 && v >= 0 && u < N && v < N && s[v * N + u]) g[y * N + x] = s[v * N + u];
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
function mbands(cx, rx, lo = 0) {
  return (x, y) => {
    const u = (x - cx) / rx;
    const d = u < -0.75 ? lo + 0.3 : u < -0.45 ? 0 : u < 0.25 ? lo + 0.12 : u < 0.65 ? 0.45 : 0.75;
    return bay(x, y) < d ? BK : WH;
  };
}

const paint = (() => {
  const stipple = (d0, d1) => (x, y) => bay(x, y) < d0 + (d1 - d0) * ((x - 27) * 0.5 + (y - 52)) / 130 || ((x * 13 + y * 7) % 23 === 0) ? BK : WH;
  const bag = bake(() => {
    ink(() => arc(78, 57, 35, 35, Math.PI, TAU, tone(0.65), 9));
    arc(78, 57, 37, 37, 3.4, 4.7, WH, 2);
    for (const x of [43, 113]) ink(() => { rect(x - 5, 52, 11, 11, tone(0.3)); oval(x, 57, 2, 2, BK); });
    ink(() => {
      rect(28, 62, 101, 60, stipple(0.55, 0.95));
      oval(78, 118, 50, 13, stipple(0.75, 0.98));
    });
    ink(() => {
      rect(26, 52, 105, 20, stipple(0.2, 0.5));
      oval(78, 70, 52, 13, stipple(0.25, 0.6));
      rect(28, 53, 101, 3, WH);
    });
    for (let x = 31; x < 128; x += 7) rect(x, 61, 4, 2, BK);
    ink(() => rect(70, 71, 17, 18, mbands(78, 9, 0)));
    ink(() => rect(75, 76, 7, 9, BK), 1);
    rect(72, 73, 4, 2, WH);
  });
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const tilt = Math.sin(ph) * 0.09;
    const scene = bake(() => {
      stamp(bag);
      [39, 78, 117].forEach((x, i) => {
        const slosh = Math.sin(ph + i * 1.3) * 3;
        ink(() => {
          rect(x - 5, 84, 11, 12, WH);
          oval(x, 107, 12, 14, WH);
          rect(x - 6, 76, 13, 8, tone(0.55));
        });
        rect(x - 4, 78, 2, 5, WH);
        rect(x - 7, 84, 15, 2, BK);
        for (let dx = -10; dx <= 10; dx++) {
          const y = Math.round(99 + slosh * dx / 10);
          for (let yy = y; yy <= 119; yy++) {
            if (dx * dx / 108 + (yy - 107) * (yy - 107) / 150 > 1) continue;
            const c = i === 0 ? (bay(x + dx, yy) < 0.8 ? BK : WH)
              : i === 1 ? ((x + dx + yy) % 5 < 2 ? BK : WH)
              : (((x + dx) >> 1) + (yy >> 1)) % 2 ? BK : WH;
            px(x + dx, yy, c);
          }
          if (Math.abs(dx) < 10) rect(x + dx, y - 1, 1, 2, BK);
        }
        line(x - 8, 103, x - 7, 113, WH, 2);
        rect(x - 3, 87, 2, 7, tone(0.3));
        oval(x + 3, 111 - ((t + i * 8) % 12) * 0.8, 1.4, 1.4, WH);
      });
      ink(() => {
        rect(27, 113, 103, 11, stipple(0.35, 0.6));
        rect(27, 114, 103, 2, WH);
      });
      for (const x of [58, 98]) ink(() => { rect(x - 3, 115, 7, 7, WH); rect(x - 1, 117, 3, 3, BK); }, 1);
    });
    spin(scene, 78, 32, tilt);
    [[39, 0], [78, 8], [117, 16]].forEach(([x, lag]) => {
      const s = (t + lag) % 24;
      if (s < 7) star(x - Math.round(Math.sin(tilt) * 70), 98, s < 2 || s > 4 ? 3 : 7);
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
return alchemist_satchel_mono;
},
function(){
const autumn_ginkgo_fan_mono = (() => {
// Pixel Grove s1 6101-6125　#6118 舞い落ちる銀杏の扇葉　12fps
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
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    const leaf = (bx, by, ang, len, base) => {
      ink(() => {
        const pts = [[bx, by]];
        for (let i = 0; i <= 40; i++) {
          const u = i / 40, b = ang - 0.82 + u * 1.64;
          const notch = Math.max(0, 1 - Math.abs(u - 0.5) * 10) * len * 0.27;
          const r = len - notch + Math.sin(u * 34) * 1.8;
          pts.push([bx + Math.sin(b) * r, by - Math.cos(b) * r]);
        }
        poly(pts, (x, y) => {
          const q = Math.hypot(x - bx, y - by) / len;
          const d = q < 0.45 ? base + (0.45 - q) * 1.5 : q > 0.82 ? 0.12 : base * 0.3;
          return bay(x, y) < d ? BK : WH;
        });
        for (let i = -7; i <= 7; i++) {
          const b = ang + i * 0.105, q = i % 2 ? 0.86 : 0.7;
          line(bx, by, bx + Math.sin(b) * len * q, by - Math.cos(b) * len * q, BK);
        }
      });
    };
    const stem = (x0, y0, x1, y1) => ink(() => line(x0, y0, x1, y1, tone(0.35), 5), 1);
    stem(78, 139, 55, 108);
    leaf(55, 108, -0.64 + Math.sin(ph) * 0.09, 40, 0.3);
    stem(78, 139, 101, 108);
    leaf(101, 108, 0.66 + Math.sin(ph - 1.2) * 0.09, 40, 0.45);
    stem(80, 141, 78, 99);
    leaf(78, 99, Math.sin(ph - 2.2) * 0.11, 63, 0.18);
    const gx = 14 + t * 6;
    for (let y = 20; y < 126; y++) {
      const x = Math.round(gx - (y - 70) * 0.5);
      for (let k = 0; k < 7; k++) {
        const i = y * N + x + k;
        if (x + k > 1 && x + k < N - 2 && g[i] && g[i - 2] && g[i + 2]) px(x + k, y, WH);
      }
    }
    if (t < 9) star(116, 40, t < 2 || t > 6 ? 4 : 8);
    if (t > 16 && t < 25) star(30, 55, t < 19 || t > 22 ? 3 : 6);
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
return autumn_ginkgo_fan_mono;
},
function(){
const bookbinder_press_mono = (() => {
// Pixel Grove s1 6101-6125　#6119 製本職人のねじ締め機　12fps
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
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
function mbands(cx, rx, lo = 0) {
  return (x, y) => {
    const u = (x - cx) / rx;
    const d = u < -0.75 ? lo + 0.3 : u < -0.45 ? 0 : u < 0.25 ? lo + 0.12 : u < 0.65 ? 0.45 : 0.75;
    return bay(x, y) < d ? BK : WH;
  };
}

const paint = (() => {
  return f => {
    const t = f % 32;
    const k = pulse(t, 2, 14, 20, 30);
    const down = Math.round(k * 11);
    ink(() => {
      rect(23, 55, 17, 74, mbands(31, 8, 0.45));
      rect(116, 55, 17, 74, mbands(124, 8, 0.55));
      rect(23, 48, 110, 18, tone(0.8));
      rect(25, 50, 106, 3, WH);
      rect(16, 124, 124, 15, tone(0.82));
      rect(18, 126, 120, 3, WH);
      rect(18, 130, 120, 1, BK);
    });
    for (const [x, y] of [[31, 57], [124, 57], [31, 132], [124, 132]]) {
      ink(() => oval(x, y, 3.5, 3.5, mball(x - 1, y - 1, 5, 5)), 1);
      line(x - 2, y, x + 2, y, BK);
    }
    const py = 82 + down;
    ink(() => {
      rect(69, 66, 18, py - 66, mbands(78, 9, 0));
      for (let y = 68 + (t % 6); y < py; y += 6) line(69, y + 2, 86, y - 2, BK, 2);
    });
    ink(() => {
      const top = py + 11;
      rect(40, top, 76, 124 - top, WH);
      for (let y = top + 6; y < 120; y += 4) { rect(48, y, 66, 1, BK); rect(102, y + 2, 12, 1, tone(0.5)); }
      rect(38, top, 80, 5, tone(0.6));
      rect(38, 119, 80, 5, tone(0.75));
      rect(38, top, 10, 124 - top, tone(0.65));
      line(41, top + 2, 41, 122, WH, 2);
    });
    ink(() => {
      rect(38, py, 80, 11, tone(0.75));
      rect(40, py + 1, 76, 3, WH);
    });
    const spinA = k * TAU * 0.75;
    ink(() => rect(73, 22, 10, 27, mbands(78, 5, 0)));
    ink(() => {
      arc(78, 28, 43, 14, 0, TAU, tone(0.7), 7);
      for (let i = 0; i < 4; i++) {
        const b = spinA + i * TAU / 4;
        line(78, 28, 78 + Math.cos(b) * 40, 28 + Math.sin(b) * 12.5, tone(0.45), 5);
      }
    });
    arc(78, 26, 43, 14, 3.4, 4.8, WH, 2);
    for (let i = 0; i < 2; i++) {
      const b = spinA + i * Math.PI;
      const x = 78 + Math.cos(b) * 43, y = 28 + Math.sin(b) * 14;
      ink(() => { oval(x, y, 5, 8, mball(x - 2, y - 3, 7, 11, 0, 0.7)); });
    }
    ink(() => oval(78, 26, 9, 6, mball(75, 24, 12, 9, 0, 0.6)));
    oval(78, 25, 2, 1.5, BK);
    if (t > 13 && t < 21) for (const s of [-1, 1]) {
      ink(() => {
        line(78 + s * 47, 104, 78 + s * 56, 98, WH, 2);
        line(78 + s * 47, 112, 78 + s * 59, 112, WH, 2);
      }, 1);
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
return bookbinder_press_mono;
},
function(){
const crystal_crab_mono = (() => {
// Pixel Grove s1 6101-6125　#6120 水晶甲羅の小さなカニ　12fps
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
function mball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(1, (-0.45 * u - 0.6 * v + 0.65 * z) * 1.2));
    return bay(x, y) < hi - (hi - lo) * l ? BK : WH;
  };
}
function mgrad(x0, y0, x1, y1, d0, d1) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L)) ? BK : WH;
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const dx = Math.round(Math.sin(ph) * 7);
    const cx = 78 + dx;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const lift = Math.max(0, Math.sin(ph * 2 + k * 2.1 + (s > 0 ? 0 : 3.14))) * 7;
        ink(() => {
          trail([[cx + s * (24 + k * 2), 103 + k * 4], [cx + s * (42 + k * 2), 102 + k * 7 - lift]], tone(0.55), 6);
          trail([[cx + s * (42 + k * 2), 102 + k * 7 - lift], [cx + s * (40 + k * 4), 122 + k * 6 - lift]], tone(0.35), 4);
        }, 1);
      }
    }
    for (const s of [-1, 1]) {
      const open = Math.max(0, Math.sin(ph * 2 + (s > 0 ? 0 : Math.PI)));
      const x = cx + s * 41, y = 67 - Math.round(open * 5);
      ink(() => trail([[cx + s * 28, 95], [cx + s * 46, 86], [x, y + 8]], tone(0.45), 9));
      ink(() => {
        oval(x, y, 14, 14, mball(x - 4, y - 4, 18, 18, 0, 0.75));
        poly([[x - 3, y - 22], [x + 4, y - 22], [x + 2, y - 7], [x - 11, y - 9]], "");
        const gap = 2 + open * 11;
        poly([[x - gap * 0.5 - 9, y - 17 + (1 - open) * 4], [x - 10, y - 2], [x - 2, y - 7]], tone(0.1));
        poly([[x + gap * 0.5 + 7, y - 19 + (1 - open) * 4], [x + 11, y - 2], [x + 2, y - 7]], tone(0.4));
      });
      line(x - 9, y - 3, x - 5, y - 8, WH, 2);
    }
    const shard = (x, y, w, h, lean) => ink(() => {
      poly([[x - w, y], [x - w + lean, y - h + w * 1.2], [x + lean, y - h], [x, y]], mgrad(0, y - h, 0, y, 0.02, 0.4));
      poly([[x, y], [x + lean, y - h], [x + w + lean, y - h + w * 1.2], [x + w, y]], mgrad(0, y - h, 0, y, 0.45, 0.9));
      line(x, y - 3, x + lean, y - h, BK);
      line(x - w + 3, y - 5, x - w + 3 + lean, y - h + w * 1.3, WH, 2);
    });
    shard(cx - 18, 92, 7, 39, -9);
    shard(cx + 20, 92, 7, 35, 9);
    shard(cx, 90, 10, 56, 0);
    shard(cx - 9, 95, 7, 28, -2);
    shard(cx + 10, 97, 7, 26, 4);
    ink(() => oval(cx, 106, 35, 20, mball(cx - 6, 100, 44, 28, 0, 0.8)));
    for (const [x, y] of [[-24, 108], [-14, 118], [18, 117], [26, 105], [-3, 121]]) oval(cx + x, y, 1.6, 1.6, BK);
    for (const s of [-1, 1]) {
      ink(() => { line(cx + s * 11, 95, cx + s * 13, 86, tone(0.3), 5); oval(cx + s * 13, 83, 7, 7, WH); });
      oval(cx + s * 13, 84, 3.4, 4.2, BK);
      rect(cx + s * 13 - 3, 81, 2, 2, WH);
      for (let k = 0; k < 3; k++) line(cx + s * (19 + k * 3), 107, cx + s * (17 + k * 3), 110, BK);
    }
    trail([[cx - 9, 108], [cx - 4, 113], [cx + 4, 113], [cx + 9, 108]], BK, 2);
    for (const [x, y, lag] of [[0, 34, 0], [-29, 52, 9], [30, 58, 16]]) {
      const s = (t + lag) % 24;
      if (s < 7) star(cx + x, y, s < 2 || s > 4 ? 3 : 8);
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
return crystal_crab_mono;
}
]);
