window.pixelBatch("6101-mono",[
function(){
const midi_pad_grid_mono = (() => {
// Pixel Grove s1 6101-6125　#6101 光るMIDIパッド盤　12fps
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
  const base = bake(() => {
    ink(() => {
      rect(19, 18, 118, 113, mgrad(19, 18, 137, 131, 0.72, 0.94));
      rect(19, 131, 118, 9, BK);
      for (let x = 24; x < 134; x += 4) rect(x, 134, 2, 3, WH);
    });
    rect(21, 20, 114, 2, WH);
    rect(21, 22, 2, 105, mix(BK, WH, 0.6));
    rect(23, 127, 110, 2, mix(BK, WH, 0.3));
    for (const [x, y] of [[24, 23], [131, 23], [24, 125], [131, 125]]) {
      oval(x, y, 2.6, 2.6, WH);
      line(x - 1, y - 1, x + 1, y + 1, BK);
    }
  });
  return f => {
    stamp(base);
    const t = (f + 5) % 32, half = t < 16, age = t % 16;
    const ox = half ? 1 : 2, oy = half ? 2 : 1;
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        const x = 26 + i * 27, y = 24 + j * 26;
        const d = Math.hypot(i - ox, j - oy), w = age * 0.3;
        const lit = age < 13 && Math.abs(d - w) < 0.7;
        const after = !lit && age < 15 && d < w && w - d < 1.4;
        const kind = (Math.round(d * 2) + (half ? 0 : 3)) % 3;
        const s = lit && Math.abs(d - w) < 0.35 ? 2 : 0;
        rect(x, y + 1, 23, 23, BK);
        const face = lit ? WH : after ? tone(0.2) : mgrad(x, y, x + 22, y + 22, 0.42, 0.7);
        rect(x + 2, y + s, 19, 21 - s, face);
        rect(x + 1, y + 1 + s, 21, 19 - s, face);
        rect(x + 2, y + 1 + s, 19, 2, WH);
        rect(x + 2, y + 3 + s, 2, 15 - s, lit ? WH : tone(0.15));
        rect(x + 3, y + 19, 18, 2, lit ? tone(0.5) : tone(0.85));
        const cx = x + 11, cy = y + 10 + s;
        if (lit) {
          if (kind === 0) {
            oval(cx, cy, 6, 6, BK);
            oval(cx, cy, 4, 4, WH);
            oval(cx, cy, 1.6, 1.6, BK);
          } else if (kind === 1) {
            for (let k = -6; k <= 6; k += 4) line(cx + k - 3, cy + 6, cx + k + 3, cy - 6, BK);
          } else {
            spark(cx, cy, 6, BK);
            oval(cx, cy, 2, 2, WH);
          }
          if (age > 1) for (const [a, b] of [[-1, -1], [23, -1], [-1, 24], [23, 24]]) star(x + a, y + b, 2);
        } else {
          rect(x + 6, y + 5, 4, 2, WH);
          px(x + 6, y + 7, WH);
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
return midi_pad_grid_mono;
},
function(){
const water_refill_station_mono = (() => {
// Pixel Grove s1 6101-6125　#6102 マイボトル給水スタンド　12fps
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
    const steel = mbands(78, 34, 0);
    ink(() => {
      oval(78, 31, 34, 15, mball(78, 36, 38, 24, 0, 0.7));
      rect(44, 31, 69, 101, (x, y) => {
        const u = (x - 78) / 34;
        const d = u < -0.82 ? 0.45 : u < -0.6 ? 0 : u < 0.25 ? 0.08 : u < 0.55 ? 0.3 : u < 0.82 ? 0.55 : 0.8;
        return bay(x, y) < d ? BK : WH;
      });
      rect(38, 132, 81, 10, mgrad(38, 0, 119, 0, 0.3, 0.85));
    });
    rect(39, 133, 79, 2, WH);
    rect(44, 32, 69, 17, BK);
    rect(44, 34, 69, 2, WH);
    for (let x = 48; x < 110; x += 5) rect(x, 40, 2, 6, tone(0.55));
    ink(() => poly([[78, 16], [88, 30], [86, 36], [82, 39], [74, 39], [70, 36], [68, 30]], WH));
    arc(78, 30, 6, 6, 1.7, 3.0, BK, 2);
    ink(() => rect(52, 55, 53, 72, BK));
    rect(54, 57, 49, 2, tone(0.4));
    rect(55, 59, 3, 64, tone(0.35));
    rect(98, 59, 2, 64, tone(0.12));
    ink(() => { rect(69, 55, 19, 9, mbands(78, 10, 0)); rect(69, 55, 19, 9, tone(0.3)); rect(74, 64, 9, 4, WH); });
    rect(52, 121, 53, 6, WH);
    for (let x = 56; x < 102; x += 6) rect(x, 123, 3, 4, BK);
    for (let y = 72; y < 126; y += 7) { rect(46, y, 4, 1, BK); }
  });
  return f => {
    stamp(base);
    const t = f % 24;
    const lv = 99 + Math.round(2.4 * Math.sin(t * TAU / 24));
    part(WH, () => {
      rect(72, 84, 13, 9, BK);
      poly([[72, 89], [85, 89], [94, 97], [94, 120], [63, 120], [63, 97]], BK);
    }, 2);
    rect(74, 86, 9, 7, BK);
    rect(71, 82, 15, 3, WH);
    rect(65, lv, 28, 119 - lv, mgrad(65, 0, 93, 0, 0.15, 0.75));
    for (let x = 65; x < 93; x++) {
      const y = lv + Math.round(1.4 * Math.sin(x * 0.45 + t * TAU / 8));
      rect(x, y - 1, 1, 2, WH);
      px(x, y + 1, BK);
    }
    for (let k = 0; k < 5; k++) {
      const p = ((t + k * 5) % 24) / 24;
      const x = 70 + (k * 11) % 19 + Math.sin(p * 9) * 2, y = 117 - p * (117 - lv);
      oval(x, y, 1.6, 1.6, WH);
      px(x, y, BK);
    }
    rect(66, 98, 3, 19, WH);
    rect(89, 102, 2, 8, WH);
    for (let y = 68; y < lv; y++) {
      const s = (y - t * 3 + 240) % 12;
      rect(75, y, 7, 1, WH);
      px(74, y, s < 6 ? WH : BK);
      px(82, y, s < 6 ? BK : WH);
      if (s < 4) px(77, y, BK);
      if (s > 5 && s < 9) px(80, y, BK);
    }
    for (let k = 0; k < 6; k++) {
      const p = ((t + k * 4) % 12) / 12, side = k % 2 ? 1 : -1;
      const x = 78 + side * (6 + p * 15 + k), y = lv - 4 - 30 * p + 34 * p * p;
      oval(x, y, p < 0.5 ? 2 : 1, p < 0.5 ? 2.4 : 1, WH);
    }
    const q = t % 12;
    if (q < 8) star(106, 66, q < 2 || q > 5 ? 3 : 7);
    if (t > 11 && t < 21) star(40, 102, t > 13 && t < 19 ? 6 : 3);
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
return water_refill_station_mono;
},
function(){
const bioluminescent_bay_mono = (() => {
// Pixel Grove s1 6101-6125　#6103 青く光る夜の入り江　12fps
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}

const paint = (() => {
  const inside = (x, y) => {
    const dx = Math.max(0, 26 - x, x - 130), dy = Math.max(0, 32 - y, y - 124);
    return dx * dx + dy * dy <= 144;
  };
  const stars = [[28, 30, 0], [45, 25, 9], [60, 40, 17], [76, 27, 4], [97, 36, 23], [128, 50, 13], [34, 55, 27], [86, 52, 30], [52, 62, 7], [137, 32, 19], [110, 62, 3], [20, 44, 15]];
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    ink(() => {
      for (let y = 18; y < 138; y++) {
        for (let x = 14; x < 143; x++) {
          if (!inside(x, y)) continue;
          const shore = 106 - (x - 78) * 0.2 + 5 * Math.sin(x * 0.072 + 1) + 7 * Math.sin(ph) * (0.75 + 0.25 * Math.sin(x * 0.05));
          let c = BK;
          if (y < 72) {
            if (y > 58 && bay(x, y) < (y - 58) / 34) c = WH;
          } else if (y < shore) {
            const s = Math.sin(y * 0.9 - ph * 2 + Math.sin(x * 0.11) * 2.6);
            if (s > 0.86 && Math.sin(x * 0.19 + y * 0.43) > 0.15) c = WH;
            const w2 = 86 + Math.sin(x * 0.11) * 3 + ((t % 16) / 16) * 12;
            const dd = y - w2;
            if (Math.sin(x * 0.13 + 2) > -0.35) {
              if (dd > -1 && dd < 1.6) c = WH;
              else if (dd > -5 && dd <= -1 && bay(x, y) < 0.3) c = WH;
            }
            const d = shore - y;
            const scallop = 4 + 2.5 * Math.abs(Math.sin(x * 0.21 + ph));
            if (d < scallop) c = WH;
            else if (d < scallop + 1.6) c = BK;
            else if (d < scallop + 10 && bay(x, y) < (scallop + 10 - d) / 13) c = WH;
          } else {
            const d = y - shore;
            if (d < 2) c = WH;
            else if (d < 3.6) c = BK;
            else c = bay(x, y) < 0.5 - Math.min(0.28, d / 70) ? WH : BK;
            if (d > 5 && ((x * 7 + y * 13) % 31 === 0)) c = WH;
            if (d > 3 && d < 11 && Math.sin(x * 1.3 + y * 0.9) > 0.9) c = Math.sin(ph + x * 0.4) > 0 ? WH : BK;
          }
          px(x, y, c);
        }
      }
    }, 3);
    for (let x = 14; x < 143; x++) if (inside(x, 72)) rect(x, 72, 1, 1, WH);
    poly([[100, 72], [110, 65], [121, 62], [131, 66], [141, 64], [141, 73], [100, 73]], BK);
    trail([[100, 72], [110, 65], [121, 62], [131, 66], [141, 64]], WH);
    for (const [x, y, lag] of stars) {
      const s = (t + lag) % 32;
      if (s < 3) spark(x, y, 3, WH);
      else if (s < 22) spark(x, y, 1, WH);
      else px(x, y, WH);
    }
    oval(116, 40, 11, 11, WH);
    oval(110, 35, 10, 10, BK);
    px(120, 44, BK); px(121, 45, BK); px(117, 48, BK);
    for (const [x0, lag] of [[42, 0], [67, 11], [96, 21], [118, 5]]) {
      const p = ((t + lag) % 32) / 14;
      if (p >= 1) continue;
      const sy = 104 - (x0 - 78) * 0.2;
      for (let k = -2; k <= 2; k++) {
        oval(x0 + k * (2 + p * 6), sy - 6 - 22 * Math.sin(p * Math.PI) + Math.abs(k) * 4, p < 0.5 ? 1.6 : 0.6, p < 0.5 ? 1.6 : 0.6, WH);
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
return bioluminescent_bay_mono;
},
function(){
const crystal_bridge_mono = (() => {
// Pixel Grove s1 6101-6125　#6104 透き通る水晶の架け橋　12fps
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
  const P = (a, r) => [78 + r * Math.cos(a), 119 + r * 0.92 * Math.sin(a)];
  const a0 = Math.PI * 1.07, a1 = Math.PI * 1.93, seg = (a1 - a0) / 7;
  const crystal = (x, y, w, h) => ink(() => {
    poly([[x - w, y], [x - w, y - h + w * 1.3], [x, y - h], [x, y]], mgrad(0, y - h, 0, y, 0, 0.25));
    poly([[x, y], [x, y - h], [x + w, y - h + w * 1.3], [x + w, y]], mgrad(0, y - h, 0, y, 0.35, 0.85));
    line(x, y - h, x, y, BK);
    line(x - w + 2, y - 3, x - w + 2, y - h + w * 1.4, WH, 2);
    line(x + 1, y - h + 5, x + w - 2, y - h * 0.45, WH);
  });
  const base = bake(() => {
    for (let k = 1; k < 7; k++) {
      const [x, y] = P(a0 + seg * k, 63);
      crystal(x, y - 2, k % 2 ? 6 : 4, k % 2 ? 22 : 15);
    }
    for (let k = 0; k < 7; k++) {
      const a = a0 + seg * k, b = a + seg, m = (a + b) / 2;
      ink(() => {
        poly([P(a, 66), P(m, 70), P(b, 66), P(b, 48), P(m, 46), P(a, 48)], tone(0.08));
        poly([P(a, 66), P(m, 59), P(a, 48)], tone(k % 2 ? 0.3 : 0.52));
        poly([P(b, 66), P(m, 59), P(b, 48)], tone(k % 2 ? 0.7 : 0.45));
        poly([P(a, 48), P(m, 59), P(b, 48), P(m, 46)], tone(0.88));
        trail([P(a, 66), P(m, 59), P(b, 66)], BK);
        trail([P(a, 48), P(m, 59), P(b, 48)], BK);
        line(...P(m, 59), ...P(m, 70), BK);
        line(...P(a + 0.02, 64), ...P(m - 0.01, 68), WH, 2);
      });
      ink(() => {
        poly([P(a + seg * 0.2, 47), P(m, 37), P(b - seg * 0.2, 47)], tone(0.75));
        line(...P(a + seg * 0.28, 46), ...P(m, 39), WH);
      }, 1);
    }
    crystal(23, 135, 8, 40);
    crystal(133, 135, 8, 40);
    crystal(34, 136, 5, 23);
    crystal(122, 136, 5, 23);
    crystal(15, 136, 3, 18);
    crystal(141, 136, 3, 18);
    for (let x = 14; x < 144; x += 3) if (x < 45 || x > 110) rect(x, 138 + (x % 2), 2, 1, BK);
  });
  return f => {
    stamp(base);
    const t = f % 32, pos = -0.12 + (t / 32) * 1.3;
    for (let i = -10; i <= 0; i++) {
      const u = pos + i * 0.012;
      if (u < 0 || u > 1) continue;
      const [x, y] = P(a0 + (a1 - a0) * u, 57);
      oval(x, y, 4, 4, BK);
    }
    for (let i = -10; i <= 0; i++) {
      const u = pos + i * 0.012;
      if (u < 0 || u > 1) continue;
      const [x, y] = P(a0 + (a1 - a0) * u, 57);
      oval(x, y, i > -4 ? 2.4 : 1.2, i > -4 ? 2.4 : 1.2, WH);
      if (i === 0) star(x, y, 9);
    }
    for (const [x, y, lag] of [[23, 100, 0], [133, 106, 16], [78, 44, 24], [47, 66, 8]]) {
      const s = (t + lag) % 32;
      if (s < 8) star(x, y, s < 2 || s > 5 ? 3 : s < 3 || s > 4 ? 5 : 8);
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
return crystal_bridge_mono;
},
function(){
const pleated_hakama_skirt_mono = (() => {
// Pixel Grove s1 6101-6125　#6105 行灯袴の和装スカート　12fps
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

const paint = (() => {
  const top = i => 51 + i * 9, bot = i => 22 + i * 18.7;
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const wave = i => 3.8 * Math.sin(i * 1.45 - ph);
    ink(() => {
      for (let i = 0; i < 6; i++) {
        const a = [top(i), 40], b = [top(i + 1), 40];
        const c = [bot(i + 1) + wave(i + 1) * 0.5, 130 + wave(i + 1)], d = [bot(i) + wave(i) * 0.5, 130 + wave(i)];
        const mid = [(c[0] + d[0]) / 2 + 2, (c[1] + d[1]) / 2 + 5];
        const fold = [d[0] + 8, d[1]];
        poly([a, b, c, mid, d], tone(0.82));
        poly([a, [a[0] + 4, 40], [fold[0] - 1, fold[1] + 2], d], mgrad(0, 40, 0, 135, 0.45, 0.18));
        poly([[b[0] - 3, 40], b, c, [c[0] - 6, c[1]]], BK);
        line(a[0], 56, d[0], d[1] - 1, BK, 2);
        line(a[0] + 3, 56, fold[0], fold[1] - 2, WH);
        line(d[0] + 2, d[1] - 2, mid[0], mid[1] - 3, WH, 2);
        line(mid[0], mid[1] - 3, c[0] - 7, c[1] - 2, WH);
      }
      line(78, 78, 78 + wave(3) * 0.5, 135, BK, 3);
    });
    ink(() => {
      rect(49, 30, 58, 13, mgrad(49, 30, 49, 43, 0.2, 0.75));
      rect(51, 36, 54, 1, BK);
      for (let x = 52; x < 105; x += 5) rect(x, 33, 3, 1, WH);
      for (let x = 54; x < 105; x += 5) rect(x, 40, 3, 1, WH);
    });
    const sw = Math.sin(ph) * 6;
    ink(() => {
      poly([[73, 41], [80, 41], [72 + sw, 80], [66 + sw * 1.2, 85], [63 + sw, 77]], WH);
      poly([[76, 41], [83, 41], [95 + sw, 73], [90 + sw * 1.2, 77], [85 + sw, 75]], tone(0.25));
      line(76, 45, 68 + sw, 76, BK);
      line(81, 45, 90 + sw, 71, BK);
    });
    ink(() => {
      poly([[75, 36], [57, 27 - Math.sin(ph) * 3], [55, 43 - Math.sin(ph) * 2], [75, 43]], WH);
      poly([[81, 36], [99, 27 + Math.sin(ph) * 3], [101, 43 + Math.sin(ph) * 2], [81, 43]], tone(0.2));
      line(58, 31 - Math.sin(ph) * 2, 71, 37, BK);
      line(60, 39 - Math.sin(ph), 71, 40, BK);
      line(98, 31 + Math.sin(ph) * 2, 85, 37, BK);
    });
    ink(() => { rect(73, 34, 11, 11, WH); rect(76, 34, 5, 11, tone(0.4)); });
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
return pleated_hakama_skirt_mono;
},
function(){
const chamomile_honey_cup_mono = (() => {
// Pixel Grove s1 6101-6125　#6106 カモミール蜂蜜茶　12fps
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
  const base = bake(() => {
    ink(() => oval(72, 128, 55, 13, mgrad(20, 118, 125, 142, 0, 0.7)));
    arc(72, 126, 40, 7, 0.1, 3.05, BK);
    oval(72, 126, 33, 5, tone(0.65));
    ink(() => {
      arc(111, 91, 22, 21, -1.35, 1.5, WH, 7);
    });
    arc(111, 91, 22, 21, -0.9, 1.3, tone(0.45), 2);
    ink(() => {
      poly([[30, 73], [115, 73], [108, 105], [97, 122], [48, 122], [37, 105]], WH);
      oval(72.5, 120, 25, 6, WH);
      oval(72.5, 73, 42.5, 12, WH);
    });
    poly([[36, 82], [109, 82], [104, 105], [93, 118], [52, 118], [41, 105]], (x, y) => {
      const u = (x - 72.5) / 36;
      const d = u < -0.55 ? 0.2 : u < 0.1 ? 0.34 : u < 0.6 ? 0.55 : 0.75;
      return bay(x, y) < d + (y - 82) / 140 ? BK : WH;
    });
    oval(72.5, 116, 19, 4, tone(0.8));
    oval(72.5, 76, 37, 9, BK);
    oval(72.5, 77, 35, 8, tone(0.22));
    oval(72.5, 79, 29, 5, tone(0.1));
    arc(72.5, 73, 40, 10.5, 0.05, 3.09, BK);
    line(40, 87, 45, 108, WH, 4);
    line(45, 112, 47, 114, WH, 4);
    line(103, 87, 97, 109, WH, 2);
    arc(72.5, 120, 23, 4, 0.4, 2.7, BK);
  });
  return f => {
    stamp(base);
    const t = f % 32;
    ink(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + t * TAU / 32 / 4;
        const x = 71 + Math.cos(a) * 12, y = 76 + Math.sin(a) * 5.4;
        ink(() => {
          oval(x, y, 6, 3.2, WH);
          line(71 + Math.cos(a) * 7, 76 + Math.sin(a) * 3, x, y, tone(0.5));
        }, 1);
      }
    });
    ink(() => oval(71, 74, 6, 4, tone(0.55)), 1);
    px(68, 72, WH); px(69, 72, WH); px(69, 71, WH);
    for (const [x0, lag, h] of [[56, 0, 48], [86, 16, 42]]) {
      ink(() => {
        for (let j = 0; j < h; j++) {
          const p = j / h, x = x0 + Math.sin(p * 7 - t * TAU / 16 + lag) * (2 + p * 6);
          const w = p < 0.15 || p > 0.85 ? 2 : p < 0.3 || p > 0.65 ? 3 : 4;
          rect(x, 58 - j, w, 1, WH);
        }
      }, 1);
    }
    if (t < 10) star(108, 62, t < 3 || t > 6 ? 4 : 8);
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
return chamomile_honey_cup_mono;
},
function(){
const wind_up_chattering_teeth_mono = (() => {
// Pixel Grove s1 6101-6125　#6107 ぜんまいカタカタロボット犬　12fps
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
  return f => {
    const t = f % 24;
    const hop = Math.abs(Math.sin(t * Math.PI / 12));
    const dy = -Math.round(hop * 9), step = Math.round(Math.sin(t * TAU / 12) * 4);
    const short = Math.round(hop * 3);
    for (const [x, s] of [[55, -step], [96, step]]) {
      ink(() => { rect(x + s + 4, 110 + dy, 12, 19 - short, tone(0.75)); oval(x + s + 11, 127 + dy * 0.6, 8, 4.5, tone(0.82)); });
    }
    const wag = Math.sin(t * TAU / 8);
    ink(() => line(38, 89 + dy, 24 + wag * 5, 67 + dy + Math.abs(wag) * 4, tone(0.3), 9));
    ink(() => oval(24 + wag * 5, 64 + dy + Math.abs(wag) * 4, 6, 6, mball(24 + wag * 5, 64 + dy, 7, 7)));
    const kw = Math.cos(t * TAU / 8);
    ink(() => {
      rect(61, 53 + dy, 7, 18, tone(0.3));
      for (const s of [-1, 1]) {
        const cx = 64 + s * kw * 12.5;
        oval(cx, 46 + dy, Math.max(2, Math.abs(kw) * 10), 9, mball(cx - 2, 44 + dy, 13, 12, 0, 0.6));
        oval(cx, 46 + dy, Math.max(0.5, Math.abs(kw) * 4), 3.4, BK);
      }
    });
    ink(() => oval(70, 93 + dy, 36, 27, mball(68, 88 + dy, 40, 32, 0.02, 0.85)));
    for (const [x, s] of [[43, step], [82, -step]]) {
      ink(() => { rect(x + s, 110 + dy, 14, 19 - short, mbands(x + s + 7, 7, 0)); rect(x + s, 110 + dy, 14, 19 - short, mgrad(x + s, 0, x + s + 14, 0, 0.05, 0.6)); });
      ink(() => oval(x + s + 7, 127 + dy * 0.6, 10, 5.5, mgrad(x + s - 3, 122, x + s + 17, 132, 0, 0.45)));
    }
    arc(70, 93 + dy, 21, 25, -1.5, 1.6, BK);
    arc(70, 93 + dy, 24, 27, -1.3, 1.4, tone(0.5));
    for (const [x, y] of [[47, 85], [54, 108], [88, 108], [90, 80]]) {
      oval(x, y + dy, 2.6, 2.6, BK);
      px(x - 1, y - 1 + dy, WH);
    }
    ink(() => oval(104, 68 + dy, 27, 25, mball(100, 63 + dy, 31, 29, 0, 0.8)));
    ink(() => oval(124, 77 + dy, 14, 10, mball(120, 72 + dy, 18, 14, 0, 0.35)));
    ink(() => oval(133, 72 + dy, 5, 4, BK));
    px(131, 70 + dy, WH); px(132, 70 + dy, WH);
    trail([[115, 83 + dy], [121, 85 + dy], [128, 82 + dy]], BK, 2);
    if (t % 12 < 6) { rect(119, 86 + dy, 6, 5, BK); rect(121, 86 + dy, 2, 3, WH); }
    ink(() => {
      poly([[84, 46 + dy], [97, 44 + dy], [95, 70 + dy + wag * 2], [87, 82 + dy + wag * 2], [79, 70 + dy + wag * 2]], mgrad(80, 0, 96, 0, 0.55, 0.9));
      line(87, 50 + dy, 84, 70 + dy + wag * 2, WH);
    });
    oval(113, 62 + dy, 5.5, 7, BK);
    rect(111, 57 + dy, 4, 4, WH);
    px(115, 66 + dy, WH);
    arc(113, 52 + dy, 6, 4, 3.6, 5.6, BK, 2);
    for (let k = 0; k < 3; k++) line(105 + k * 4, 77 + dy, 103 + k * 4, 81 + dy, BK);
    if (t < 4 || (t >= 12 && t < 16)) {
      line(25, 132, 37, 132, BK, 2);
      line(120, 134, 133, 134, BK, 2);
      line(30, 137, 34, 137, BK);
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
return wind_up_chattering_teeth_mono;
},
function(){
const bmx_flatland_spin_mono = (() => {
// Pixel Grove s1 6101-6125　#6108 BMXの片輪スピン技　12fps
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const c = Math.cos(a), s = Math.sin(a);
    const X = v => 78 + v * c;
    const tyre = (x, y, rx, r) => {
      ink(() => arc(x, y, rx, r, 0, TAU, BK, 5));
      if (rx > 4) {
        arc(x, y, rx, r, 0, TAU, tone(0.25));
        arc(x, y, rx - 4, r - 4, 0, TAU, BK, 2);
        for (let k = 0; k < 6; k++) {
          const b = k * TAU / 12 + a * 3;
          line(x - Math.cos(b) * (rx - 5), y - Math.sin(b) * (r - 5), x + Math.cos(b) * (rx - 5), y + Math.sin(b) * (r - 5), BK);
        }
      } else line(x, y - r + 3, x, y + r - 3, WH);
      ink(() => oval(x, y, 3, 3, WH), 2);
      px(x, y, BK);
    };
    const tube = (pts, w = 5) => ink(() => {
      trail(pts, tone(0.85), w);
      trail(pts.map(p => [p[0] - 1, p[1] - 1]), WH);
    }, 1);
    const rear = () => {
      tyre(X(-44), 111, Math.max(3, 21 * Math.abs(c)), 21);
      tube([[X(-44), 111], [X(-21), 83], [X(-2), 87], [X(-16), 113], [X(-44), 111]]);
      tube([[X(-16), 113], [X(-23), 78]], 4);
      ink(() => line(X(-29), 76, X(-14), 76, BK, 4));
      ink(() => oval(X(-16), 113, 5, 5, WH));
      line(X(-16), 108, X(-16), 118, BK);
    };
    arc(78, 136, 50, 8, a + 0.5, a + 2.4, BK, 2);
    arc(78, 136, 50, 8, a + 3.6, a + 5.5, BK, 2);
    arc(78, 136, 40, 5, a + 1.0, a + 2.0, BK);
    if (s <= 0) rear();
    tyre(78, 111, 7 + 19 * Math.abs(c), 26);
    tube([[78, 111], [X(7), 78], [X(4), 69]]);
    tube([[X(-4), 67], [X(17), 67]], 4);
    tube([[X(-2), 87], [X(7), 78]]);
    ink(() => oval(X(17), 67, 2, 4, BK));
    if (s > 0) rear();
    const d = c >= 0 ? 1 : -1, lean = Math.round(Math.sin(a * 2) * 2);
    const hx = 78 - 7 * c + lean, hy = 30;
    ink(() => {
      trail([[78 - 7 * c, 71], [78 - 16 * c, 87], [78 - 5 * c, 108]], tone(0.8), 10);
      trail([[78 - 2 * c, 71], [78 + 12 * c, 87], [78 + 7 * c, 105]], tone(0.62), 10);
    });
    line(78 - 2 * c, 74, 78 + 10 * c, 87, WH);
    for (const [u, v] of [[-5, 109], [7, 106]]) ink(() => { rect(78 + u * c - 6, v, 13, 5, WH); rect(78 + u * c - 6, v + 3, 13, 2, BK); });
    ink(() => {
      line(78 - 7 * c, 68, hx, 49, tone(0.12), 17);
      line(78 - 7 * c - d * 5, 66, hx - d * 5, 51, tone(0.55), 5);
      line(hx - d * 2, 56, 78 - 6 * c - d, 63, BK);
    });
    ink(() => trail([[hx + d * 2, 49], [78 + 7 * c, 60], [X(13), 66]], tone(0.3), 7));
    ink(() => oval(X(14), 66, 3.5, 3.5, WH));
    ink(() => oval(hx + d * 2, hy + 2, 11, 11, mball(hx - 2, hy - 2, 14, 14, 0, 0.35)));
    ink(() => {
      oval(hx + d, hy - 5, 13, 8, mball(hx - 3, hy - 8, 16, 11, 0.1, 0.95));
      line(hx + d * 6, hy - 1, hx + d * 16, hy, BK, 3);
    });
    rect(hx - 5, hy - 10, 4, 2, WH);
    oval(hx + d * 8, hy + 3, 1.6, 2, BK);
    line(hx + d * 6, hy + 8, hx + d * 10, hy + 8, BK);
    if (t % 8 < 4) star(X(t < 12 ? 22 : -54), 130, t % 8 === 1 || t % 8 === 2 ? 7 : 3);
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
return bmx_flatland_spin_mono;
},
function(){
const wooden_nutcracker_ornament_mono = (() => {
// Pixel Grove s1 6101-6125　#6109 ミニくるみ割り飾り　12fps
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
  return f => {
    const t = f % 24;
    const open = Math.round(4.5 - 4.5 * Math.cos(t * TAU / 12));
    ink(() => arc(78, 13, 6, 6, 0, TAU, WH, 3));
    line(78, 20, 78, 27, BK, 2);
    ink(() => line(103, 97 - open * 2, 119, 72 + open * 2, tone(0.45), 7));
    ink(() => oval(119, 69 + open * 2, 5.5, 5.5, mball(117, 67 + open * 2, 7, 7)));
    ink(() => {
      rect(57, 32, 43, 25, mbands(78, 22, 0));
      rect(57, 32, 43, 25, mgrad(57, 0, 100, 0, 0.6, 0.98));
      line(63, 34, 63, 50, WH, 2);
      rect(57, 30, 43, 3, BK);
      rect(57, 50, 43, 7, WH);
      for (let x = 60; x < 98; x += 5) rect(x, 52, 2, 3, BK);
    });
    ink(() => { oval(78, 37, 7, 7, WH); spark(78, 37, 4, BK); });
    ink(() => oval(78, 26, 5, 5, mball(76, 24, 7, 7)));
    ink(() => {
      rect(52, 88, 12, 29, tone(0.6));
      rect(93, 88, 12, 29, tone(0.8));
      rect(52, 112, 12, 3, WH);
      rect(93, 112, 12, 3, WH);
      oval(58, 121, 6, 6, mball(56, 119, 8, 8, 0, 0.3));
      oval(99, 121, 6, 6, mball(97, 119, 8, 8, 0, 0.5));
    });
    ink(() => {
      rect(64, 87, 29, 30, mgrad(64, 0, 93, 0, 0.45, 0.85));
      line(68, 89, 68, 108, WH, 2);
      for (let y = 92; y < 108; y += 7) {
        rect(70, y, 17, 2, WH);
        oval(78, y + 1, 2.6, 2.6, WH);
        px(78, y + 1, BK);
      }
      rect(64, 109, 29, 7, BK);
      rect(73, 109, 11, 7, WH);
      rect(76, 111, 5, 3, BK);
    });
    for (const x of [62, 94]) ink(() => {
      oval(x, 90, 9, 5, WH);
      for (let k = -7; k <= 7; k += 3) line(x + k, 93, x + k, 98, WH);
      line(x - 6, 90, x + 6, 90, BK);
    });
    ink(() => {
      rect(66, 117, 11, 18, tone(0.55));
      rect(80, 117, 11, 18, tone(0.78));
      line(69, 118, 69, 132, WH);
      rect(62, 133, 17, 9, BK);
      rect(79, 133, 17, 9, BK);
      rect(65, 135, 7, 2, WH);
      rect(82, 135, 7, 2, WH);
    });
    ink(() => {
      rect(60, 57, 37, 19, mgrad(60, 0, 97, 0, 0, 0.4));
      rect(56, 60, 4, 17, WH);
      rect(97, 60, 4, 17, tone(0.4));
      for (let y = 62; y < 76; y += 3) { line(56, y, 59, y + 2, BK); line(97, y, 100, y + 2, BK); }
    });
    for (const x of [68, 85]) {
      rect(x, 62, 5, 5, BK);
      px(x + 1, 63, WH);
      line(x - 2, 59, x + 6, 58, BK, 2);
    }
    ink(() => poly([[76, 64], [81, 64], [83, 72], [74, 72]], tone(0.25)), 1);
    oval(65, 70, 4, 2, tone(0.45));
    oval(92, 70, 4, 2, tone(0.45));
    rect(67, 76, 23, open + 2, BK);
    ink(() => {
      rect(63, 79 + open, 31, 9, WH);
      rect(68, 88 + open, 21, 2, WH);
      for (let x = 66; x < 92; x += 4) line(x, 81 + open, x + 1, 87 + open, tone(0.6));
    });
    rect(69, 75, 19, 3, WH);
    for (let x = 72; x < 88; x += 4) line(x, 75, x, 77, BK);
    ink(() => {
      line(75, 73, 62, 78, WH, 4);
      line(82, 73, 95, 78, WH, 4);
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
return wooden_nutcracker_ornament_mono;
},
function(){
const wooden_frog_guiro_mono = (() => {
// Pixel Grove s1 6101-6125　#6110 鳴く木彫りカエルギロ　12fps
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

const paint = (() => {
  const wood = (cx, cy, rx, ry, lo = 0.02, hi = 0.8) => {
    const b = mball(cx, cy, rx, ry, lo, hi);
    return (x, y) => Math.sin((x * 0.08 + y * 0.4) + Math.sin(x * 0.07) * 2) > 0.975 ? BK : b(x, y);
  };
  const base = bake(() => {
    ink(() => {
      for (let k = 0; k < 6; k++) {
        const x = 69 + k * 10.5, u = (x + 4 - 80) / 56, y = 104 - 30 * Math.sqrt(1 - u * u);
        ink(() => {
          poly([[x - 3, y + 9], [x + 2, y - 9], [x + 8, y - 7], [x + 10, y + 11]], tone(k % 2 ? 0.2 : 0.05));
          poly([[x + 4, y - 8], [x + 8, y - 7], [x + 10, y + 11], [x + 5, y + 8]], tone(0.7));
        }, 1);
      }
    });
    ink(() => oval(61, 70, 14, 16, wood(57, 66, 17, 19)));
    ink(() => {
      oval(78, 104, 56, 30, wood(70, 96, 64, 42));
      rect(20, 128, 120, 10, "");
    });
    ink(() => oval(37, 74, 17, 17, wood(33, 69, 21, 21)));
    for (const [x, y, r] of [[34, 73, 10.5], [62, 68, 8]]) {
      ink(() => oval(x, y, r, r, mgrad(x - r, y - r, x + r, y + r, 0, 0.35)));
      oval(x - 2, y, r * 0.52, r * 0.68, BK);
      rect(x - 5, y - 4, 3, 3, WH);
    }
    trail([[23, 101], [31, 108], [43, 112], [59, 113], [75, 105]], BK, 4);
    trail([[29, 110], [44, 118], [63, 116]], WH, 2);
    oval(26, 93, 1.4, 1.8, BK);
    oval(38, 95, 1.4, 1.8, BK);
    ink(() => oval(108, 115, 26, 17, wood(102, 110, 30, 21)));
    arc(108, 117, 19, 13, 3.4, 5.6, BK, 2);
    arc(108, 117, 16, 10, 3.6, 5.2, WH);
    ink(() => oval(99, 132, 21, 6, mgrad(78, 126, 120, 138, 0.05, 0.6)));
    ink(() => oval(46, 130, 17, 6, mgrad(29, 124, 63, 136, 0, 0.55)));
    for (const x of [36, 45, 90, 100]) line(x, 130, x, 137, BK, 2);
    for (let x = 20; x < 135; x += 5) if (x % 3) rect(x, 141, 3, 1, BK);
  });
  return f => {
    const t = f % 24;
    const u = (1 - Math.cos(t * TAU / 12)) / 2;
    const x = 77 + u * 46, v = (x - 80) / 56;
    const y = 99 - 30 * Math.sqrt(1 - v * v) - (t % 3 === 0 ? 6 : 4);
    stamp(base);
    ink(() => {
      line(x, y, x + 14, y - 36, tone(0.22), 8);
      line(x - 1, y - 2, x + 12, y - 35, WH, 2);
    });
    ink(() => oval(x + 15, y - 39, 6.5, 6.5, mball(x + 13, y - 41, 8, 8, 0.1, 0.95)));
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 4) % 12) / 12;
      const r = 9 + p * 24;
      ink(() => arc(54, 56, r, r, Math.PI * 1.08, Math.PI * 1.43, p < 0.6 ? BK : mix(null, BK, 0.55), p < 0.4 ? 4 : 2), 1);
    }
    if (t % 12 < 4) star(x, y - 2, 6);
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
return wooden_frog_guiro_mono;
}
]);
