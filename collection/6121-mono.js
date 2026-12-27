window.pixelBatch("6121-mono",[
function(){
const watchmaker_craft_mono = (() => {
// Pixel Grove s1 6101-6125　#6121 歯車を組む時計職人　12fps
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
  const gear = (x, y, r, a, d) => {
    ink(() => {
      for (let i = 0; i < 9; i++) {
        const b = a + i * TAU / 9;
        line(x, y, x + Math.cos(b) * (r + 3), y + Math.sin(b) * (r + 3), tone(d), 3);
      }
      oval(x, y, r, r, mball(x - 2, y - 2, r * 1.5, r * 1.5, 0, d + 0.3));
    }, 1);
    oval(x, y, r * 0.35, r * 0.35, BK);
    px(x - 1, y - 1, WH);
  };
  const base = bake(() => {
    ink(() => {
      poly([[21, 117], [27, 88], [45, 76], [87, 76], [106, 88], [112, 117]], tone(0.62));
      poly([[48, 78], [85, 78], [90, 117], [43, 117]], mgrad(43, 0, 90, 0, 0.1, 0.5));
    });
    line(48, 80, 62, 96, BK, 3);
    line(85, 80, 71, 96, BK, 3);
    for (let y = 98; y < 114; y += 5) rect(66, y, 2, 2, BK);
    line(30, 92, 38, 84, WH, 2);
    ink(() => rect(58, 66, 18, 16, tone(0.3)));
    ink(() => oval(67, 48, 28, 28, mball(58, 40, 36, 36, 0, 0.5)));
    ink(() => {
      oval(67, 30, 30, 17, tone(0.2));
      rect(37, 30, 9, 28, tone(0.25));
      rect(89, 30, 9, 23, tone(0.55));
    });
    for (let k = 0; k < 11; k++) arc(42 + k * 5, 34, 9, 18, 3.9, 4.9, k % 2 ? BK : WH);
    ink(() => rect(37, 34, 61, 7, tone(0.85)));
    for (const x of [53, 81]) {
      ink(() => oval(x, 35, 11, 11, mball(x - 3, 31, 14, 14, 0, 0.7)));
      ink(() => oval(x, 35, 6.5, 6.5, WH), 1);
      arc(x, 35, 4, 4, 0.3, 1.9, BK);
      line(x - 4, 34, x, 30, tone(0.5), 2);
    }
    rect(50, 55, 8, 3, BK);
    rect(77, 55, 8, 3, BK);
    line(49, 51, 57, 50, BK);
    line(77, 50, 86, 51, BK);
    trail([[68, 54], [66, 62], [70, 63]], BK, 2);
    ink(() => {
      line(55, 66, 78, 66, WH, 5);
      line(53, 69, 57, 66, WH, 5);
      line(80, 69, 76, 66, WH, 5);
    }, 1);
    line(62, 73, 72, 73, BK, 2);
    ink(() => {
      rect(14, 115, 128, 12, (x, y) => Math.sin(y * 1.9 + Math.sin(x * 0.08) * 3) > 0.8 ? BK : bay(x, y) < 0.18 ? BK : WH);
      rect(21, 127, 114, 15, tone(0.7));
      rect(21, 127, 114, 4, BK);
    });
    ink(() => rect(30, 132, 30, 6, tone(0.3)), 1);
    ink(() => oval(90, 112, 23, 8, mgrad(67, 105, 113, 120, 0, 0.65)));
    oval(90, 111, 17, 5, BK);
    for (let x = 78; x < 104; x += 8) arc(x, 111, 3, 2, 0, TAU, WH);
  });
  return f => {
    const t = f % 32;
    const drop = pulse(t, 2, 14, 21, 30);
    const gy = 82 + Math.round(drop * 26);
    stamp(base);
    ink(() => line(32, 90, 41, 111, tone(0.55), 12));
    ink(() => {
      oval(50, 110, 10, 7, mball(47, 107, 13, 10, 0, 0.45));
      line(52, 110, 70, 108, tone(0.1), 5);
    });
    line(46, 108, 46, 115, BK);
    line(51, 109, 51, 116, BK);
    gear(80, 110, 4, t > 14 ? (t - 14) * 0.12 : 0, 0.45);
    ink(() => {
      line(120, gy - 27, 99, gy - 2, WH, 3);
      line(127, gy - 22, 103, gy + 2, tone(0.45), 3);
    }, 1);
    gear(96, gy, 7, t > 14 ? -(t - 14) * 0.12 : 0, 0.2);
    ink(() => line(108, 88, 131, gy - 12, tone(0.55), 12));
    ink(() => oval(124, gy - 22, 10, 9, mball(121, gy - 25, 13, 12, 0, 0.45)));
    line(119, gy - 19, 125, gy - 17, BK);
    if (t >= 14 && t < 20) star(96, 108, t < 16 ? 13 : t < 18 ? 9 : 5);
    if (t >= 14 && t < 18) for (const [a, b] of [[-15, -12], [17, -6], [3, -18]]) star(96 + a, 108 + b, 2);
    if (t > 23 && t < 29) star(49, 31, 6);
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
return watchmaker_craft_mono;
},
function(){
const download_tray_drop_mono = (() => {
// Pixel Grove s1 6101-6125　#6122 トレイに落ちる保存矢印　12fps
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
    const t = f % 24;
    const fall = [32, 32, 35, 39, 46, 57, 69, 80, 87, 92, 89, 87, 87, 87, 85, 80, 73, 66, 57, 48, 41, 37, 35, 32][t];
    const squash = t === 9 || t === 10 ? 7 : t === 8 ? 2 : t === 11 ? -2 : 0;
    const glow = t >= 9 && t < 19 ? (t < 14 ? 2 : 1) : 0;
    ink(() => {
      poly([[28, 85], [128, 85], [140, 108], [16, 108]], tone(0.75));
      poly([[33, 90], [123, 90], [131, 105], [25, 105]], glow === 2 ? WH : glow === 1 ? tone(0.2) : tone(0.5));
    });
    if (glow === 2) for (let x = 36; x < 124; x += 11) line(x, 104, x + (x - 78) * 0.25, 92, BK);
    const h = 57 - squash * 2, y = fall - 16 + squash * 2;
    ink(() => {
      const w = 18 + squash * 2, hw = 39 + squash * 2;
      poly([[78 - w, y], [78 + w, y], [78 + w, y + h - 31], [78 + hw, y + h - 31], [78, y + h + 1], [78 - hw, y + h - 31], [78 - w, y + h - 31]], (x, yy) => {
        const d = x < 78 - w + 8 ? 0.05 : x < 78 ? 0.25 : x < 78 + w ? 0.55 : 0.75;
        return bay(x, yy) < d ? BK : WH;
      });
      line(78 - w + 4, y + 4, 78 - w + 4, y + h - 31, WH, 3);
      line(78 - hw + 9, y + h - 28, 78 - w, y + h - 28, WH, 2);
      line(78 - hw + 12, y + h - 25, 77, y + h - 4, WH, 2);
    }, 3);
    ink(() => {
      poly([[16, 108], [140, 108], [138, 129], [130, 136], [26, 136], [18, 129]], mgrad(0, 108, 0, 136, 0, 0.7));
      rect(16, 108, 125, 4, WH);
    });
    line(19, 114, 137, 114, BK);
    ink(() => rect(62, 119, 33, 9, glow === 2 ? WH : glow === 1 ? tone(0.3) : tone(0.8)), 1);
    if (glow === 2) for (const [x, yy, r] of [[24, 72, 7], [132, 68, 5], [35, 49, 3], [122, 45, 4]]) star(x, yy, r);
    if (t >= 2 && t < 8) for (const [x, d] of [[47, 0], [109, 4]]) {
      line(x, fall - 34 + d, x, fall - 16 + d, BK, 2);
      line(x + (x < 78 ? -6 : 6), fall - 26 + d, x + (x < 78 ? -6 : 6), fall - 16 + d, BK);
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
return download_tray_drop_mono;
},
function(){
const sea_angel_clione_mono = (() => {
// Pixel Grove s1 6101-6125　#6123 羽ばたく流氷のクリオネ　12fps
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
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const bob = Math.round(Math.sin(ph) * 7);
    const flap = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      const Q = (u, v) => [78 + s * u, v + bob];
      const lift = flap * 23;
      ink(() => {
        poly([Q(13, 62), Q(36, 55 - lift * 0.6), Q(58, 57 - lift), Q(62, 71 - lift), Q(48, 85 - lift * 0.4), Q(27, 83), Q(13, 78)], (x, y) => {
          const u = Math.abs(x - 78);
          return bay(x, y) < (u > 50 ? 0.55 : u > 38 ? 0.25 : 0.08) ? BK : WH;
        });
        for (let k = 0; k < 4; k++) line(...Q(14, 66 + k * 3), ...Q(50 - k * 2, 60 + k * 7 - lift * (0.85 - k * 0.1)), k % 2 ? BK : tone(0.4));
      });
    }
    ink(() => {
      poly([[63, 21 + bob], [71, 34 + bob], [61, 39 + bob]], tone(0.15));
      poly([[93, 21 + bob], [85, 34 + bob], [95, 39 + bob]], tone(0.3));
      oval(78, 44 + bob, 20, 18, mball(70, 36 + bob, 26, 24, 0, 0.45));
    });
    ink(() => {
      const sway = Math.sin(ph - 1) * 7;
      poly([[65, 62 + bob], [91, 62 + bob], [98, 84 + bob], [92, 107 + bob], [83 + sway, 125 + bob], [78 + sway * 1.3, 135 + bob], [72 + sway, 118 + bob], [60, 98 + bob], [58, 82 + bob]], (x, y) => {
        const u = (x - 78) / 21;
        return bay(x, y) < (u > 0.62 ? 0.45 : u > 0.3 ? 0.18 : 0.02) ? BK : WH;
      });
    });
    ink(() => oval(78, 76 + bob, 9, 16, mball(74, 70 + bob, 12, 21, 0.3, 0.95)), 1);
    oval(75, 70 + bob, 2.4, 4, WH);
    ink(() => oval(78, 96 + bob, 5, 7, tone(0.55)), 1);
    ink(() => oval(78, 36 + bob, 6, 5, tone(0.5)), 1);
    for (const x of [69, 87]) {
      oval(x, 47 + bob, 3, 4.4, BK);
      rect(x - 2, 44 + bob, 2, 2, WH);
    }
    arc(78, 53 + bob, 4, 3, 0.4, 2.7, BK);
    line(62, 80 + bob, 64, 96 + bob, BK);
    line(66, 34 + bob, 71, 30 + bob, BK);
    for (const [x, y0, lag] of [[30, 126, 0], [126, 119, 10], [41, 37, 17], [115, 32, 5]]) {
      const p = ((t + lag) % 24) / 24;
      const y = y0 - p * 18;
      if (p < 0.8) {
        const r = 3 + p * 2;
        ink(() => arc(x, y, r, r, 0, TAU, WH), 1);
        px(x - 1, y - 2, BK);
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
return sea_angel_clione_mono;
},
function(){
const matcha_parfait_cup_mono = (() => {
// Pixel Grove s1 6101-6125　#6124 層が美しい抹茶パフェ　12fps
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
  const base = bake(() => {
    ink(() => {
      oval(78, 136, 29, 7, mgrad(50, 130, 107, 143, 0, 0.6));
      rect(73, 118, 11, 18, mbands(78, 5, 0));
      poly([[38, 62], [119, 62], [108, 100], [92, 118], [65, 118], [49, 100]], WH);
      oval(78.5, 62, 40.5, 9, WH);
    });
    const half = y => y < 100 ? 39 - (y - 62) * 0.29 : 28 - (y - 100) * 0.85;
    for (let y = 65; y <= 114; y++) {
      const w = half(y) - 3;
      for (let x = Math.ceil(78.5 - w); x <= 78.5 + w; x++) {
        const wav = y + Math.round(Math.sin(x * 0.31) * 2);
        const shade = (x - 78.5) / w > 0.55 ? 0.25 : 0;
        let c;
        if (wav < 77) c = bay(x, y) < shade ? BK : WH;
        else if (wav < 88) c = bay(x, y) < 0.3 + shade || (x * 5 + y * 3) % 17 === 0 ? BK : WH;
        else if (wav < 97) {
          const bx = Math.floor((x + (Math.floor(wav / 5) % 2) * 3) / 7), ex = x - bx * 7 + (Math.floor(wav / 5) % 2) * 3, ey = wav % 5;
          c = (ey === 1 && ex === 2) ? WH : ey === 4 ? tone(0.3)(x, y) : BK;
        } else if (wav < 105) c = bay(x, y) < shade ? BK : WH;
        else c = bay(x, y) < 0.7 ? BK : WH;
        px(x, y, c);
      }
    }
    for (const yy of [77, 88, 97, 105]) for (let x = Math.ceil(78.5 - half(yy) + 3); x <= 78.5 + half(yy) - 3; x++) px(x, yy - Math.round(Math.sin(x * 0.31) * 2), BK);
    line(46, 68, 55, 97, WH, 4);
    line(58, 101, 61, 105, WH, 4);
    ink(() => oval(95, 49, 18, 16, (x, y) => {
      const b = mball(89, 43, 23, 21, 0.1, 0.85)(x, y);
      return (x * 7 + y * 11) % 29 === 0 ? WH : b;
    }));
    ink(() => {
      oval(61, 52, 18, 13, mball(55, 46, 24, 19, 0, 0.35));
      oval(65, 41, 12, 9, mball(61, 37, 16, 13, 0, 0.3));
      oval(65, 32, 6, 5.5, WH);
      poly([[63, 29], [70, 21], [68, 30]], WH);
    });
    arc(61, 52, 13, 7, 0.4, 2.6, BK);
    arc(65, 41, 9, 5, 0.4, 2.6, BK);
    for (const [x, y] of [[48, 57], [84, 59]]) ink(() => oval(x, y, 10, 9, mball(x - 3, y - 4, 13, 12, 0, 0.45)));
    for (const [x, y] of [[104, 60], [112, 62], [107, 55]]) {
      ink(() => oval(x, y, 4.5, 3.6, BK), 1);
      px(x - 2, y - 2, WH); px(x - 1, y - 2, WH);
    }
    arc(78.5, 62, 39, 8, 0.1, 3.05, BK, 2);
  });
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    stamp(base);
    const s = Math.sin(ph) * 6;
    ink(() => line(79, 40, 83 + s * 0.3, 27, tone(0.6), 3), 1);
    ink(() => {
      poly([[82 + s * 0.3, 28], [90 + s * 0.6, 16], [105 + s, 13 + Math.sin(ph) * 2], [101 + s * 0.8, 24], [91 + s * 0.5, 29]], mgrad(82, 30, 105, 14, 0.7, 0.15));
      line(84 + s * 0.3, 27, 102 + s, 15 + Math.sin(ph) * 2, WH, 2);
      for (let k = 1; k < 4; k++) line(84 + k * 5 + s * 0.5, 27 - k * 3, 90 + k * 5 + s * 0.6, 27 - k * 3, BK);
    });
    for (const [x, y, lag] of [[120, 37, 0], [31, 43, 11], [102, 90, 22], [43, 109, 6]]) {
      const k = (t + lag) % 32;
      if (k < 8) star(x, y, k < 2 || k > 5 ? 3 : 7);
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
return matcha_parfait_cup_mono;
},
function(){
const tiptoe_feet_mono = (() => {
// Pixel Grove s1 6101-6125　#6125 背伸びするつま先　12fps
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
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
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
    const t = f % 24;
    const h = pulse(t, 2, 9, 15, 22);
    const leg = (ox, oy, shade, hem) => {
      const lift = Math.round(h * 14);
      const ax = 55 + ox + h * 7, ay = 110 + oy - lift;
      ink(() => {
        const bulge = h * 6;
        const skin = (x, y) => bay(x, y) < shade + Math.max(0, (x - (ox + 62 + h * 6)) / 30) ? BK : WH;
        poly([[44 + ox + h * 5, 34 + oy - lift], [71 + ox + h * 5, 34 + oy - lift], [71 + ox + h * 6, 62 + oy - lift], [67 + ox + h * 7, ay], [ax + 7, ay + 7], [ax - 7, ay + 7], [49 + ox + h * 7, ay - 7], [44 + ox - bulge + h * 5, 69 + oy - lift], [40 + ox - bulge * 0.7 + h * 5, 53 + oy - lift]], skin);
        const toeY = 133 + oy;
        poly([[ax - 9, ay - 2], [ax + 9, ay - 5], [78 + ox + h * 2, toeY - 14 - h * 4], [97 + ox, toeY - 7], [97 + ox, toeY], [78 + ox, toeY], [ax + 5, ay + 14], [ax - 7, ay + 16], [ax - 14, ay + 7]], skin);
        oval(ax - 2, ay + 7, 11, 10, skin);
        oval(90 + ox, toeY - 5, 9, 5.5, skin);
      });
      arc(ax + 2, ay + 1, 4, 4, 0.2, 2.2, BK);
      trail([[ax - 7, ay + 14], [ax + 3, ay + 13], [ax + 9, ay + 8], [76 + ox, 131 + oy]], BK);
      for (let k = 0; k < 3; k++) line(84 + ox + k * 4, 128 + oy + k, 84 + ox + k * 4, 133 + oy, BK);
      line(92 + ox, 128 + oy, 95 + ox, 130 + oy, BK);
      line(52 + ox + h * 5, 55 + oy - lift, 56 + ox + h * 7, 83 + oy - lift, h > 0.5 ? BK : tone(0.3));
      if (h > 0.5) {
        arc(46 + ox + h * 5, 63 + oy - lift, 7, 13, -0.8, 0.9, BK, 2);
        arc(49 + ox + h * 5, 74 + oy - lift, 6, 8, 0.2, 1.3, BK);
      }
      line(63 + ox + h * 6, 44 + oy - lift, 62 + ox + h * 7, ay - 16, tone(0.3));
      ink(() => {
        rect(40 + ox + h * 5, 26 + oy - lift, 38, 14, hem);
        rect(38 + ox + h * 5, 37 + oy - lift, 42, 8, WH);
        for (let k = 0; k < 40; k += 3) px(40 + ox + h * 5 + k, 41 + oy - lift, BK);
      });
    };
    leg(30, -5, 0.32, tone(0.85));
    leg(-4, 7, 0.02, tone(0.6));
    if (h > 0.3) {
      const b = Math.round(Math.sin(t * TAU / 6) * 2);
      ink(() => arc(47, 130, 21 + b, 15 + b, 2.3, 3.7, WH, 3), 1);
      ink(() => arc(47, 130, 30 + b, 21 + b, 2.5, 3.5, WH, 2), 1);
      star(119, 103 - b, 6 + b);
    } else {
      line(16, 141, 31, 141, BK, 2);
      line(110, 142, 134, 142, BK, 2);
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
return tiptoe_feet_mono;
},
function(){
const spirometer_tube_mono = (() => {
  // 肺活量測定の吹き筒　12fps・48コマ
  const S = 156, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  function cylv(cx, r) {
    return x => {
      const u = Math.max(-1, Math.min(1, (x - cx) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  function cylh(cy, r) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - cy) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  return f => {
    const rise = ease(seg(f, 4, 18)), fall = ease(seg(f, 30, 44));
    const bounce = f >= 18 && f < 30 ? Math.abs(Math.sin((f - 18) * Math.PI / 6)) * 0.14 * (1 - seg(f, 18, 30)) : 0;
    const h = clamp(rise * (1 - fall) - bounce);
    layer("body", () => {
      const hose = bez([70, 112], [40, 140], [20, 112], [30, 80], 40);
      part(INK, 3, () => { path(hose, 11, PAPER); });
      for (let i = 2; i < hose.length - 1; i += 2) {
        const [a, b] = hose[i - 1], [c, d] = hose[i + 1], l = Math.hypot(c - a, d - b) || 1;
        const nx = -(d - b) / l * 5, ny = (c - a) / l * 5;
        line(hose[i][0] - nx, hose[i][1] - ny, hose[i][0] + nx, hose[i][1] + ny, 2, INK);
      }
      part(INK, 3, () => {
        rrect(19, 61, 30, 21, 8, tone(cylh(70, 14)));
        rrect(25, 52, 16, 10, 2, PAPER);
      });
      line(24, 76, 44, 76, 2, INK); line(29, 55, 37, 55, 2, INK);
      part(INK, 3, () => {
        rrect(64, 20, 52, 102, 8, PAPER);
        rect(103, 26, 12, 92, tone((x, y) => 0.95 - (x - 103) * 0.05));
        rect(65, 26, 5, 92, tone(0.75));
      });
      line(74, 30, 74, 92, 2, tone(0.6));
      for (let i = 0; i <= 16; i++) {
        const y = 34 + i * 5, big = i % 4 === 0;
        line(big ? 101 : 107, y, 114, y, big ? 2 : 1, INK);
      }
      part(INK, 3, () => { rrect(60, 11, 60, 12, 4, tone(cylv(84, 34))); });
      line(64, 15, 108, 15, 2, PAPER);
      part(INK, 3, () => {
        poly([[60, 122], [120, 122], [131, 143], [49, 143]], tone(cylv(80, 48)));
      });
      line(62, 126, 118, 126, 2, PAPER); line(52, 138, 128, 138, 2, INK);
      for (let x = 60; x < 122; x += 9) rect(x, 132, 4, 3, INK);
    });
    const y = Math.round(110 - h * 76);
    part(INK, 2.5, () => { ell(88, y + 3, 17, 6, INK); ell(88, y, 17, 6, tone(lit(84, y - 3, 22, 10))); });
    ell(81, y - 2, 5, 1.5, PAPER);
    if (f >= 3 && f < 22) for (let i = 0; i < 4; i++) {
      const t = (f * 3 + i * 9) % 24, x = 15 + i * 12;
      line(x, 20 + t, x + 1, 27 + t, 2, INK);
    }
    if (f >= 18 && f < 30) { spark(134, 30, 5 + (f % 3) * 2, INK, PAPER); spark(48, 30, 4 + ((f + 1) % 3) * 2, INK, PAPER); spark(130, 56, 3 + ((f + 2) % 3), INK); }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spirometer_tube_mono;
},
function(){
const electric_shoe_polisher_mono = (() => {
  // 電動靴磨きマシン　12fps・24コマ
  const S = 164, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 4; y += 4;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  function cylv(cx, r) {
    return x => {
      const u = Math.max(-1, Math.min(1, (x - cx) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  function wheel(cx, cy, a, dark) {
    part(INK, 3, () => {
      for (let y = -36; y <= 36; y++) for (let x = -36; x <= 36; x++) {
        const r = Math.hypot(x, y), t = (Math.atan2(y, x) - a) / TAU * 36 + 72, s = Math.floor(t), fr = t - s;
        if (r > 31 + (s % 2) * 3 - Math.abs(fr - 0.5) * 3) continue;
        let c;
        if (dark) c = fr < 0.22 && r > 12 + (s % 3) * 4 ? PAPER : INK;
        else c = fr < 0.3 && r > 10 + (s % 3) * 3 ? INK : (-x - y) / 46 + 0.72 > (BM[((cy + y) & 3) * 4 + ((cx + x) & 3)] + 0.5) / 16 ? PAPER : INK;
        put(cx + x, cy + y, c);
      }
    });
    part(INK, 3, () => ell(cx, cy, 10, 10, tone(lit(cx, cy, 11, 11))));
    ell(cx, cy, 3, 3, INK);
    for (let i = 0; i < 3; i++) ell(cx + Math.cos(a * 4 + i * TAU / 3) * 6.5, cy + Math.sin(a * 4 + i * TAU / 3) * 6.5, 1.2, 1.2, INK);
  }
  return f => {
    const j = f % 4 < 2 ? 0 : 1;
    layer("base", () => {
      part(INK, 3, () => {
        rrect(14, 104, 128, 30, 9, tone((x, y) => 0.92 - (y - 104) / 42));
        rrect(24, 134, 16, 7, 2, INK); rrect(116, 134, 16, 7, 2, INK);
      });
      line(22, 109, 134, 109, 2, PAPER); line(16, 124, 140, 124, 2, INK);
      part(INK, 3, () => { rrect(68, 52, 20, 54, 7, tone(cylv(76, 13))); });
      for (let y = 78; y < 98; y += 5) line(72, y, 84, y, 2, INK);
      for (let i = 0; i < 4; i++) ell(63 + i * 10, 116, 2.5, 2.5, INK);
    });
    part(INK, 2, () => { ell(78, 62, 6, 6, f % 12 < 6 ? PAPER : tone(0.35)); });
    wheel(41, 74 + j, f * TAU / 48, false);
    wheel(115, 74 + j, -f * TAU / 48, true);
    for (const [x, d] of [[28, 0], [100, 1]]) part(INK, 3, () => { rrect(x, 106, 28, 14, 5, d ? tone(0.2) : tone(0.8)); });
    const stars = [[20, 30], [70, 22], [102, 27], [138, 40], [80, 40], [34, 22]];
    for (let i = 0; i < 6; i++) {
      const t = (f + i * 4) % 24;
      if (t < 10) spark(stars[i][0], stars[i][1], [2, 4, 7, 9, 9, 7, 6, 4, 3, 2][t], INK, PAPER);
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_shoe_polisher_mono;
},
function(){
const paper_fortune_teller_mono = (() => {
  // 指のぱくぱく占い　12fps・48コマ
  const S = 156, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  const pats = [
    (x, y) => (((x % 6) - 2.5) ** 2 + ((y % 6) - 2.5) ** 2 < 4.2 ? INK : PAPER),
    (x, y) => ((x + y) % 6 < 2 ? INK : PAPER),
    (x, y) => ((x + y) % 7 < 2 || (x - y + 700) % 7 < 2 ? INK : PAPER),
    (x, y) => (y % 5 < 2 ? INK : PAPER)
  ];
  function star(x, y, r, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4, rr = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    poly(p, c);
  }
  return f => {
    const open = Math.round(24 * Math.sin((f % 24) * Math.PI / 24));
    const dv = f < 24 ? open : 0, dh = f >= 24 ? open : 0, cx = 78, cy = 78, R = 53;
    if (open > 1) {
      part(INK, 3, () => {
        if (dv) poly([[cx - R + 14, cy], [cx, cy - dv], [cx + R - 14, cy], [cx, cy + dv]], tone(0.3));
        else poly([[cx, cy - R + 14], [cx + dh, cy], [cx, cy + R - 14], [cx - dh, cy]], tone(0.3));
      });
      if (open >= 10) {
        const o = open * 0.5, r = Math.min(10, open * 0.45);
        const a = dv ? [cx, cy - o] : [cx - o, cy], b = dv ? [cx, cy + o] : [cx + o, cy];
        part(INK, 2, () => star(a[0], a[1], r, PAPER));
        part(INK, 2, () => { for (let i = 0; i < 6; i++) ell(b[0] + Math.cos(i * TAU / 6) * r * 0.6, b[1] + Math.sin(i * TAU / 6) * r * 0.6, r * 0.36, r * 0.36, PAPER); });
        ell(b[0], b[1], r * 0.3, r * 0.3, INK);
      }
    }
    let q = 0;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const c = [cx + sx * dh, cy + sy * dv], m1 = [cx + sx * dh * 0.3, cy + sy * (R - 16 + dv * 0.3)], m2 = [cx + sx * (R - 16 + dh * 0.3), cy + sy * dv * 0.3];
      const k = [cx + sx * R, cy + sy * R], a = [cx + sx * (24 + dh * 0.7), cy + sy * (24 + dv * 0.7)];
      const pat = pats[q++];
      const faces = [[c, m1, a, -sx, 0], [m1, k, a, 0, sy], [k, m2, a, sx, 0], [m2, c, a, 0, -sy]];
      part(INK, 3, () => {
        for (const [p0, p1, p2, nx, ny] of faces) poly([p0, p1, p2], nx + ny < 0 ? PAPER : tone(0.72));
      });
      for (const n of [1, 2]) {
        const [p0, p1, p2] = faces[n];
        const g = [(p0[0] + p1[0] + p2[0]) / 3, (p0[1] + p1[1] + p2[1]) / 3];
        const tri = [p0, p1, p2].map(p => [g[0] + (p[0] - g[0]) * 0.7, g[1] + (p[1] - g[1]) * 0.7]);
        poly(tri, pat);
        path([...tri, tri[0]], 1, INK);
      }
      for (const p of [c, m1, m2]) line(a[0], a[1], p[0], p[1], 2, INK);
      line(a[0], a[1], k[0], k[1], 3, INK);
    }
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_fortune_teller_mono;
},
function(){
const paper_weight_glass_mono = (() => {
  // 花入り硝子文鎮　12fps・48コマ
  const S = 156, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const TAU = Math.PI * 2;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function bez(a, b, c, d, n = 16) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      o.push([p * a[0] + q * b[0] + r * c[0] + s * d[0], p * a[1] + q * b[1] + r * c[1] + s * d[1]]);
    }
    return o;
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  function cylv(cx, r) {
    return x => {
      const u = Math.max(-1, Math.min(1, (x - cx) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }

  const scene = (() => {
  function flower(x, y, r, turn) {
    part(INK, 2.5, () => {
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 - 1.57 + turn, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.92;
        part(INK, 2, () => ell(px, py, r * 0.72, r * 0.72, tone(lit(px - 3, py - 3, r, r))));
      }
    });
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57 + turn; line(x, y, x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r, 1, INK); }
    part(INK, 2, () => ell(x, y, r * 0.42, r * 0.42, PAPER));
    for (let i = 0; i < 5; i++) put(x + Math.cos(i * 2.4) * r * 0.22, y + Math.sin(i * 2.4) * r * 0.22, INK);
  }
  function leaf(x0, y0, x1, y1, w) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w;
    part(INK, 2, () => { poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], tone(0.42)); });
    line(x0, y0, x1, y1, 2, PAPER);
  }
  return f => {
    layer("dome", () => {
      part(INK, 3.5, () => {
        ell(78, 112, 62, 24, tone(cylv(70, 66)));
        for (let y = 24; y <= 108; y++) {
          const u = (108 - y) / 84, s = 60 * Math.sqrt(Math.max(0, 1 - u * u));
          for (let x = Math.round(78 - s); x <= Math.round(78 + s); x++) {
            const d = Math.hypot((x - 68) / 62, (y - 74) / 62);
            put(x, y, d < 0.66 ? PAPER : tone(1.0 - (d - 0.66) * 0.8)(x, y));
          }
        }
        ell(78, 108, 60, 18, tone((x, y) => 0.95 - (y - 96) / 60));
      });
      path(bez([18, 108], [36, 130], [120, 130], [138, 108], 30), 2, INK);
      path(bez([26, 122], [50, 134], [106, 134], [130, 122], 30), 2, PAPER);
      for (const [a, b] of [[[78, 116], [46, 84]], [[78, 116], [110, 84]], [[78, 116], [78, 58]]]) line(a[0], a[1], b[0], b[1], 3, INK);
      leaf(77, 114, 50, 108, 8); leaf(79, 112, 108, 106, 8); leaf(76, 92, 58, 70, 6); leaf(80, 88, 96, 66, 6);
      flower(46, 82, 10, 0.2); flower(111, 82, 10, -0.3); flower(78, 52, 13, 0);
    });
    const bubbles = [[40, 60, 5], [114, 55, 6], [62, 34, 3], [94, 102, 4], [30, 96, 3], [101, 36, 2]];
    for (let i = 0; i < bubbles.length; i++) {
      const [x, y, r] = bubbles[i], dy = Math.round(Math.sin((f / 48 + i / 6) * TAU) * 3);
      ell(x, y + dy, r, r, INK); ell(x, y + dy, r - 1.6, r - 1.6, PAPER); put(x + 1, y + dy + 1, INK);
    }
    path(bez([28, 82], [28, 50], [48, 33], [70, 31], 30), 3, PAPER);
    const a = f * TAU / 48;
    const hx = 78 + Math.cos(a) * 46, hy = 80 + Math.sin(a) * 38;
    for (let i = 0; i < 3; i++) {
      const p = [];
      for (let s = 0; s <= 10; s++) { const t = a - 0.35 + s * 0.07; p.push([78 + Math.cos(t) * (50 - i * 4), 80 + Math.sin(t) * (42 - i * 4)]); }
      path(p, i === 1 ? 3 : 2, i === 1 ? PAPER : INK);
    }
    part(INK, 2, () => ell(hx, hy, 5, 5, PAPER));
    spark(hx, hy, 9, INK, PAPER);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_weight_glass_mono;
},
function(){
const window_seat_bench_mono = (() => {
  // 収納付き窓辺ベンチ　12fps・48コマ
  const S = 160, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (c && x >= 0 && y >= 0 && x < S && y < S) cur[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const r = w / 2, dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    const ya = Math.floor(Math.min(y0, y1) - r), yb = Math.ceil(Math.max(y0, y1) + r);
    const xa = Math.floor(Math.min(x0, x1) - r), xb = Math.ceil(Math.max(x0, x1) + r);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
      const ex = x - x0 - dx * t, ey = y - y0 - dy * t;
      if (ex * ex + ey * ey <= r * r + 0.01) put(x, y, c);
    }
  }
  function path(pts, w, c) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, c);
  }
  function poly(pts, c) {
    let top = 1e9, bot = -1e9;
    for (const p of pts) { top = Math.min(top, p[1]); bot = Math.max(bot, p[1]); }
    for (let y = Math.ceil(top); y <= Math.floor(bot); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.2); x <= xs[k + 1] + 0.2; x++) put(x, y, c);
    }
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) line(pts[j][0], pts[j][1], pts[i][0], pts[i][1], 1, c);
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) {
      const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
      if (dx * dx + dy * dy <= r * r + 0.2) put(i, j, c);
    }
  }
  const pool = [];
  let depth = 0;
  // 描いた形のまわりに輪郭色 oc を幅 ow で付けて重ねる
  function part(oc, ow, fn) {
    const tgt = cur, buf = pool[depth] || (pool[depth] = new Uint32Array(N));
    buf.fill(0); depth++; cur = buf; fn(); cur = tgt; depth--;
    const r = Math.ceil(ow), lim = ow * ow + ow * 0.6;
    for (let i = S + 1; i < N - S - 1; i++) {
      if (!buf[i] || (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S])) continue;
      const x = i % S, y = (i / S) | 0;
      for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
        const X = x + a, Y = y + b;
        if (a * a + b * b <= lim && X >= 0 && Y >= 0 && X < S && Y < S && !buf[Y * S + X]) tgt[Y * S + X] = oc;
      }
    }
    for (let i = 0; i < N; i++) if (buf[i]) tgt[i] = buf[i];
  }
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }
  function cylh(cy, r) {
    return (x, y) => {
      const u = Math.max(-1, Math.min(1, (y - cy) / r));
      return Math.max(0, Math.min(0.999, 0.12 - 0.42 * u + 0.72 * Math.sqrt(1 - u * u)));
    };
  }
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  function tone(v) {
    return (x, y) => ((typeof v === "function" ? v(x, y) : v) * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? PAPER : INK);
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }

  const scene = (() => {
  return f => {
    const up = Math.round(ease(seg(f, 8, 18)) * (1 - ease(seg(f, 30, 42))) * 22);
    layer("box", () => {
      part(INK, 3, () => {
        rect(16, 94, 106, 40, PAPER);
        rect(122, 94, 20, 40, tone(0.6));
        rect(16, 128, 126, 6, tone(0.45));
        rect(21, 134, 12, 7, tone(0.3)); rect(125, 134, 12, 7, tone(0.3));
      });
      for (const x of [26, 75]) {
        rect(x, 101, 40, 23, INK); rect(x + 2, 103, 36, 19, tone(0.8)); rect(x + 5, 106, 33, 16, PAPER);
        line(x + 8, 110, x + 22, 110, 1, tone(0.4)); line(x + 14, 116, x + 32, 116, 1, tone(0.4));
      }
      line(122, 95, 122, 134, 2, INK);
      for (let y = 100; y < 126; y += 7) line(126, y, 138, y, 1, INK);
    });
    if (up > 1) {
      rect(18, 94 - up, 102, up + 1, INK);
      part(INK, 2, () => {
        const top = 96 - Math.round(up * 0.78);
        for (let x = 24; x <= 114; x++) {
          const y = top + Math.round(Math.sin(x * 0.2) * 2.5);
          for (let j = y; j <= 93; j++) {
            const a = (x % 16) < 8, b = ((j - y) % 12) < 6;
            put(x, j, a && b ? tone(0.25) : a || b ? tone(0.65) : PAPER);
          }
        }
      });
    }
    const t = 94 - up;
    part(INK, 3, () => { rrect(12, t - 7, 134, 8, 2, PAPER); rect(13, t - 2, 132, 3, tone(0.5)); });
    part(INK, 3, () => {
      rrect(16, t - 25, 126, 18, 7, PAPER);
      for (let x = 24; x < 138; x += 16) rect(x, t - 25, 8, 18, tone(0.2));
    });
    line(20, t - 12, 138, t - 12, 2, INK); line(22, t - 22, 134, t - 22, 1, PAPER);
    part(INK, 3, () => { rrect(24, t - 46, 66, 22, 11, tone(cylh(t - 39, 16))); });
    for (const x of [34, 47, 60, 73]) line(x, t - 45, x - 3, t - 25, 3, INK);
    ell(27, t - 35, 2, 2, INK); ell(87, t - 35, 2, 2, INK);
    part(INK, 3, () => {
      poly([[97, t - 59], [115, t - 54], [136, t - 61], [130, t - 43], [138, t - 26], [118, t - 29], [98, t - 26], [104, t - 42]], tone(lit(112, t - 50, 30, 30)));
    });
    path([[101, t - 55], [116, t - 51], [131, t - 56], [127, t - 43], [133, t - 30], [118, t - 33], [102, t - 30], [108, t - 43], [101, t - 55]], 1, INK);
    part(INK, 1.5, () => ell(118, t - 43, 3, 3, PAPER));
    if (f >= 20 && f < 32) spark(38, t - 62, 5 + (f % 4), INK, PAPER);
  };
})();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % L) + L) % L;
    out.fill(0);
    cur = out;
    scene(f);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return window_seat_bench_mono;
}
]);
