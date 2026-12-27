window.pixelBatch("6211-mono",[
function(){
const morning_glory_trellis_mono = (() => {
// Pixel Grove s1 6201-6225　#6211 朝顔の竹垣つる花　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  const base = bake(() => {
    for (const x of [34, 112]) {
      ink(() => rect(x, 20, 11, 122, (u, v) => (u - x < 2 || (u - x > 6 && (u + v) % 3 !== 0)) ? BK : WH));
      for (const y of [39, 76, 121]) { ink(() => rect(x - 2, y, 15, 4, WH), 2); rect(x - 2, y + 4, 15, 2, BK); }
      ink(() => oval(x + 5, 20, 5, 3, WH), 2);
    }
    for (const y of [45, 108]) {
      ink(() => rect(16, y, 125, 9, (u, v) => v - y > 5 ? hatch(3, 1, 2)(u, v) : WH));
      for (const x of [62, 92]) { rect(x, y, 2, 9, BK); rect(x + 4, y, 1, 9, BK); }
      for (const x of [34, 112]) {
        ink(() => { line(x, y, x + 11, y + 8, WH, 3); line(x + 11, y, x, y + 8, WH, 3); }, 1);
      }
    }
  });
  function leaf(x, y, s) {
    ink(() => {
      oval(x - 5, y, 7, 7, WH);
      oval(x + 5, y, 7, 7, hatch(4, 1, 1));
      poly([[x - 12, y + 2], [x + 12, y + 2], [x + s * 5, y + 17]], WH);
    });
    poly([[x, y], [x + 11, y + 2], [x + s * 5, y + 15]], hatch(4, 1, 2));
    line(x, y - 4, x + s * 4, y + 14, BK, 2);
    for (const k of [0, 5]) { line(x + s, y + k, x - 6, y + k - 4, BK); line(x + s, y + k, x + 7, y + k - 4, BK); }
  }
  function flower(x, y, r, dark) {
    ink(() => oval(x, y, r, r - 1, WH), 3);
    oval(x, y, r - 1, r - 2, (u, v) => {
      const d = Math.hypot(u - x, v - y) / r;
      const an = Math.atan2(v - y, u - x);
      if (dark) return d > 0.48 && bay(u, v) < 0.55 + (d - 0.48) * 0.9 ? BK : WH;
      return d > 0.6 && Math.sin(an * 30) > 0.3 ? BK : WH;
    });
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - TAU / 4;
      line(x, y, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 3), WH, 3);
      line(x + Math.cos(a) * 7, y + Math.sin(a) * 7, x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 7), BK);
    }
    arc(x, y, r + 0.5, r - 0.5, 0, TAU, BK);
    ink(() => oval(x, y, 5, 5, WH), 1);
    for (const [a, b] of [[-2, -1], [2, 0], [0, 2], [0, -2]]) rect(x + a, y + b, 2, 2, BK);
  }
  return f => {
    stamp(base);
    const t = f % 32, sw = Math.sin(t * TAU / 32);
    const vine = pts => { trail(pts, BK, 5); trail(pts, WH); };
    vine([[39, 138], [30, 110], [46, 87], [37, 64], [55, 50], [78, 57], [96, 43], [115, 37]]);
    vine([[46, 87], [64, 105], [85, 101], [108, 92], [122, 110], [118, 128]]);
    trail([[115, 37], [119 + sw * 2, 28], [115 + sw * 7, 21], [106 + sw * 7, 23], [108 + sw * 5, 30], [113 + sw * 5, 28]], BK, 2);
    trail([[122, 110], [134 + sw * 5, 103], [138 + sw * 4, 91], [132 + sw * 4, 89]], BK, 2);
    leaf(83, 36, 1);
    leaf(31, 91, -1);
    leaf(92, 119, 1);
    leaf(126, 68 + Math.round(sw * 1.5), 1);
    flower(50, 48, 23, false);
    flower(101, 78, 25, true);
    flower(57, 115, 21, false);
    for (const [x, y, lag] of [[39, 39, 0], [114, 66, 11], [71, 119, 22], [87, 31, 16]]) {
      const s = (t + lag) % 32;
      ink(() => oval(x, y, 3, 3, WH), 2);
      rect(x, y, 2, 2, BK);
      px(x - 1, y - 1, WH);
      if (s < 8) star(x, y, s < 2 || s > 5 ? 5 : 9);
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
return morning_glory_trellis_mono;
},
function(){
const cooper_wooden_mallet_mono = (() => {
// Pixel Grove s1 6201-6225　#6212 樽職人の丸木槌　12fps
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

function turn(cx, cy, a) {
  const co = Math.cos(a), si = Math.sin(a);
  return (x, y) => [cx + x * co - y * si, cy + x * si + y * co];
}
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}

const paint = (() => {
  return f => {
    const t = f % 24;
    const deg = [8, 14, 26, 40, 54, 66, 72, 74, 74, 74, 72, 66, 40, 4, 2, 2, 9, 12, 10, 6, 3, 3, 4, 6][t];
    const a = deg * Math.PI / 180;
    const P = turn(124, 103, a);
    const L = -71;
    ink(() => {
      rect(25, 124, 53, 19, (x, y) => (y % 5 === 0 && (x * 3 + y) % 19 > 5) || (x > 68 && x % 2 === 0) ? BK : WH);
    });
    for (let x = 36; x < 78; x += 13) line(x, 126, x, 142, BK, 2);
    ink(() => { rect(25, 132, 53, 6, BK); }, 1);
    for (let x = 29; x < 76; x += 10) rect(x, 134, 3, 2, WH);
    ink(() => poly([P(L, -7), P(8, -8), P(18, -7), P(18, 7), P(8, 8), P(L, 7)], WH));
    line(...P(L + 14, 5), ...P(15, 5), BK, 2);
    line(...P(L + 20, -4), ...P(0, -4), BK);
    for (let u = -16; u <= 12; u += 6) line(...P(u, -7), ...P(u + 4, 7), BK, 2);
    ink(() => {
      poly([P(L - 19, -25), P(L - 12, -30), P(L + 12, -30), P(L + 19, -25), P(L + 19, 18), P(L + 12, 21), P(L - 12, 21), P(L - 19, 18)], WH);
    }, 3);
    for (let u = 4; u <= 17; u++) {
      for (let v = -25; v <= 18; v++) {
        const [x, y] = P(L + u, v);
        if (bay(Math.round(x), Math.round(y)) < (u - 3) / 17) rect(x, y, 1, 1, BK);
      }
    }
    for (const [u, v0, v1] of [[-13, -18, 6], [-7, -22, -6], [-2, -10, 12], [5, -20, 2], [-10, 9, 14]]) {
      line(...P(L + u, v0), ...P(L + u + 1, v1), BK);
    }
    for (const v of [-21, 11]) {
      line(...P(L - 18, v), ...P(L + 18, v), BK, 6);
      line(...P(L - 15, v - 1), ...P(L + 3, v - 1), WH);
      for (const u of [-12, 0, 12]) { const [x, y] = P(L + u, v + 1); px(x, y, WH); }
    }
    arc(...P(L, -28), 8, 2, Math.PI, TAU, BK);
    if (t >= 13 && t < 23) {
      const d = t - 13;
      for (let k = 0; k < 8; k++) {
        const vx = [-2, -1.4, -.6, .9, 1.7, 2.3, -1.8, 2][k], vy = [-2.2, -3.2, -3.6, -3.4, -2.6, -1.4, -1, -3][k];
        const x = 51 + vx * d * 2.4 + (k % 3) * 4, y = 121 + vy * d * 2.2 + d * d * 0.75;
        if (y > 136 || x < 15 || x > 136) continue;
        ink(() => poly([[x, y], [x + 6, y - (k % 2 ? 3 : -1)], [x + 5, y + 2], [x + 1, y + 4]], WH), 2);
      }
      if (d < 3) {
        for (const [x, y, u, v] of [[22, 119, 12, 111], [29, 112, 23, 99], [79, 119, 90, 110]]) line(x, y, u, v, BK, 3);
      }
    }
    if (t >= 11 && t < 14) for (const r of [62, 77]) arc(124, 103, r, r, Math.PI + 0.45, Math.PI + 1.15, BK, 2);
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
return cooper_wooden_mallet_mono;
},
function(){
const origami_crane_spirit_mono = (() => {
// Pixel Grove s1 6201-6225　#6213 舞い飛ぶ紙鶴の精霊　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
    const t = f % 24, a = t * TAU / 24;
    const lift = Math.sin(a + 1.2), b = Math.round(Math.sin(a + 1.6) * 3);
    const far = 57 - lift * 39;
    const L = (x, y) => [x, y + b];
    ink(() => {
      poly([L(80, 83), L(101, 85), [122, far + b + 5]], WH);
      poly([L(92, 83), L(101, 85), [122, far + b + 5]], hatch(3, 1, 2));
    });
    line(80, 83 + b, 122, far + b + 5, BK);
    ink(() => {
      poly([L(82, 97), L(106, 92), L(141, 47)], WH);
      poly([L(96, 97), L(106, 92), L(141, 47)], hatch(4, -1, 2));
      poly([L(126, 66), L(141, 47), L(121, 64)], BK);
      poly([L(55, 87), L(71, 92), L(32, 39), L(20, 43)], WH);
      poly([L(64, 89), L(71, 92), L(32, 39), L(30, 43)], tone(0.35));
      poly([L(32, 37), L(13, 55), L(25, 50), L(34, 46)], BK);
    });
    line(30, 40 + b, 21, 44 + b, WH, 2);
    ink(() => {
      poly([L(48, 87), L(78, 78), L(110, 89), L(80, 120)], WH);
      poly([L(78, 78), L(110, 89), L(80, 120)], hatch(5, 1, 2));
      poly([L(48, 87), L(78, 94), L(80, 120)], tone(0.12));
      poly([L(66, 104), L(80, 120), L(92, 106), L(80, 99)], BK);
    });
    for (let k = 0; k < 6; k++) oval(72 + k * 3.4, 106 + b + (k % 2) * 4, 1, 1, WH);
    line(48, 87 + b, 78, 94 + b, BK);
    line(78, 94 + b, 80, 119 + b, BK);
    const tip = [71 - 39 * (1 - Math.abs(lift)), 68 - lift * 52 + b];
    const l = L(55, 87), r = L(96, 89);
    const lerp = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const m = lerp(l, r, 0.5);
    ink(() => {
      poly([l, r, tip], WH);
      poly([m, r, tip], hatch(5, -1, 1));
      poly([lerp(l, tip, 0.68), tip, lerp(r, tip, 0.68), lerp(m, tip, 0.54)], BK);
    }, 3);
    line(...m, ...lerp(m, tip, 0.54), BK);
    line(...lerp(l, tip, 0.74), ...lerp(m, tip, 0.9), WH);
    for (const [u, k] of [[0.3, 0.17], [0.66, 0.22], [0.48, 0.38]]) {
      const [x, y] = lerp(lerp(l, r, u), tip, k);
      for (let j = 0; j < 5; j++) oval(x + Math.cos(j * TAU / 5) * 3.5, y + Math.sin(j * TAU / 5) * 3.5, 1.5, 1.5, BK);
      px(x, y, BK);
    }
    oval(23, 46 + b, 1.5, 1.5, WH);
    for (let k = 0; k < 12; k++) {
      const p = ((t + k * 7) % 24) / 24;
      const x = 20 + (k * 53) % 114 + Math.round(Math.sin(p * 6 + k) * 4), y = 82 + (k % 4) * 11 + p * 28 - 8;
      if ((t + k * 5) % 6 < 3) { ink(() => poly([[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]], WH), 1); }
      else line(x, y + 3, x + 6, y - 2, BK, 3);
    }
    if (t < 8) star(27, 112, t < 3 || t > 5 ? 5 : 8);
    if (t > 11 && t < 20) star(126, 128, t < 14 || t > 17 ? 4 : 8);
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
return origami_crane_spirit_mono;
},
function(){
const beekeeping_farmer_mono = (() => {
// Pixel Grove s1 6201-6225　#6214 面布帽子の養蜂家　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  function bee(x, y, up, dir) {
    ink(() => {
      oval(x - 2, y - (up ? 10 : 6), 4, up ? 5 : 3, WH);
      oval(x + 4, y - (up ? 8 : 5), 3, up ? 4 : 2, WH);
    }, 1);
    ink(() => oval(x, y, 8, 6, WH), 2);
    for (const k of [-3, 2]) rect(x + k, y - 5, 3, 11, BK);
    oval(x + dir * 7, y - 1, 3, 3, BK);
    px(x + dir * 8, y - 2, WH);
    line(x - dir * 8, y, x - dir * 11, y + 1, BK, 2);
    line(x + dir * 8, y - 3, x + dir * 11, y - 7, BK);
  }
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const lift = Math.round(5 - 5 * Math.cos(a));
    ink(() => {
      rect(55, 112, 19, 22, WH);
      rect(83, 112, 19, 22, hatch(5, 1, 2));
    });
    line(70, 112, 70, 133, BK);
    ink(() => {
      poly([[50, 132], [75, 132], [75, 142], [48, 142]], tone(0.75));
      poly([[81, 132], [106, 132], [108, 142], [81, 142]], BK);
    });
    line(52, 135, 62, 135, WH);
    line(84, 135, 94, 135, WH);
    ink(() => poly([[54, 70], [102, 70], [113, 117], [43, 117]], (x, y) => x > 96 && (x - y) % 4 === 0 ? BK : WH), 3);
    line(78, 72, 78, 116, BK, 2);
    for (let y = 80; y < 114; y += 9) oval(82, y, 1, 1, BK);
    for (const x of [58, 90]) { rect(x, 102, 10, 2, BK); line(x, 102, x, 110, BK); }
    ink(() => oval(78, 55, 22, 23, WH), 2);
    for (const x of [66, 87]) { oval(x + 1, 54, 3, 4, BK); px(x, 52, WH); line(x - 3, 47, x + 4, 46, BK, 2); }
    line(77, 57, 75, 63, BK); line(75, 63, 79, 63, BK);
    arc(78, 63, 8, 6, 0.3, Math.PI - 0.3, BK, 2);
    for (const x of [63, 93]) for (let k = 0; k < 3; k++) line(x + k * 3 - 3, 63, x + k * 3 - 5, 66, BK);
    for (let y = 36; y < 80; y++) {
      for (let x = 48; x < 110; x++) {
        const d = Math.hypot((x - 78) / 30, (y - 55) / 26);
        if (d < 1 && (x % 7 === 0 || y % 7 === 0) && (d > 0.72 || (x + y) % 3 === 0)) px(x, y, BK);
      }
    }
    ink(() => {
      line(48, 42, 48, 78, WH, 3);
      line(108, 42, 108, 78, hatch(3, 0, 1), 3);
      line(50, 79, 106, 79, WH, 5);
    }, 2);
    ink(() => {
      oval(78, 29, 24, 17, mball(70, 23, 34, 26, 0, 0.55));
    });
    ink(() => oval(78, 39, 40, 8, (x, y) => y > 40 ? hatch(3, 1, 2)(x, y) : ((x + y * 2) % 7 === 0 ? BK : WH)), 3);
    rect(56, 29, 45, 7, BK);
    for (let x = 59; x < 100; x += 6) rect(x, 32, 3, 1, WH);
    const fy = 96 - lift;
    ink(() => {
      line(52, 76, 33, fy + 9, WH, 14);
      line(104, 76, 121, fy + 9, hatch(5, 1, 2), 14);
    }, 3);
    ink(() => {
      rect(39, fy - 7, 79, 37, (x, y) => (x + y) % 6 === 0 ? BK : WH);
      rect(32, fy - 12, 93, 7, WH);
    }, 3);
    rect(44, fy - 2, 69, 27, BK);
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 8; i++) {
        const x = 48 + i * 9 + (j % 2) * 4, y = fy + 2 + j * 7;
        if (x > 108) continue;
        poly([[x - 3, y - 1], [x, y - 3], [x + 3, y - 1], [x + 3, y + 2], [x, y + 4], [x - 3, y + 2]], WH);
        const h = hash(i, j);
        if (h > 0.62) rect(x - 1, y - 1, 3, 3, BK);
        else if (h > 0.3) { px(x, y, BK); px(x + 1, y + 1, BK); px(x - 1, y + 1, BK); }
      }
    }
    ink(() => {
      oval(36, fy + 11, 9, 10, mball(33, fy + 8, 13, 14, 0, 0.6));
      oval(120, fy + 11, 9, 10, hatch(3, 1, 1));
    }, 2);
    for (const k of [-2, 3]) { line(36, fy + 11 + k, 45, fy + 9 + k, BK); line(120, fy + 11 + k, 111, fy + 9 + k, BK); }
    bee(27 + Math.round(6 * Math.cos(a * 2)), 49 + Math.round(11 * Math.sin(a * 2)), t % 4 < 2, 1);
    bee(129 + Math.round(6 * Math.cos(a * 2 + 3)), 72 + Math.round(15 * Math.sin(a + 3)), t % 4 >= 2, -1);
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
return beekeeping_farmer_mono;
},
function(){
const filter_funnel_spark_mono = (() => {
// Pixel Grove s1 6201-6225　#6215 絞り込みの漏斗アイコン　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
  function orb(x, y, kind) {
    ink(() => oval(x, y, 10, 10, WH), 2);
    oval(x, y, 9, 9, (u, v) => {
      const lit = (u - x) + (v - y);
      if (kind === 0) return lit > -5 && bay(u, v) < 0.7 ? BK : lit > -5 ? WH : null;
      if (kind === 1) return (u + v) % 5 < 2 ? BK : null;
      return lit > 4 && bay(u, v) < 0.45 ? BK : (u % 5 === 0 && v % 5 === 0) ? BK : null;
    });
    rect(x - 4, y - 5, 4, 3, WH);
  }
  return f => {
    const t = f % 32;
    ink(() => oval(78, 55, 53, 14, WH), 3);
    oval(78, 55, 46, 10, BK);
    oval(78, 58, 40, 6, hatch(3, 1, 1));
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 11) % 32) / 18;
      if (p < 1) {
        const x = [53, 103, 78][k], y = 27 + p * p * 29;
        orb(x, p < 0.85 ? y : 56, k);
        if (p > 0.2 && p < 0.7) for (const d of [-5, 0, 5]) line(x + d, y - 15 - (d ? 0 : 2), x + d, y - 13, BK, 2);
      }
    }
    ink(() => {
      poly([[26, 57], [130, 57], [89, 99], [89, 115], [67, 115], [67, 99]], (x, y) => {
        const u = (x - 78) / Math.max(11, 52 - (y - 57) * 0.98);
        if (u < -0.7) return tone(0.25)(x, y);
        if (u < -0.45) return WH;
        if (u < 0.2) return y % 5 === 0 ? BK : WH;
        if (u < 0.62) return hatch(4, 1, 2)(x, y);
        return (x + y) % 3 === 0 && x % 2 ? WH : BK;
      });
    }, 3);
    arc(78, 55, 52, 14, 0, Math.PI, BK, 2);
    arc(78, 57, 51, 14, 0.1, Math.PI - 0.1, WH, 2);
    arc(78, 60, 50, 14, 0.12, Math.PI - 0.12, BK);
    line(40, 74, 65, 98, WH, 4);
    ink(() => oval(78, 115, 13, 4, WH), 2);
    oval(78, 115, 8, 2, BK);
    const q = (t + 14) % 32;
    if (q < 26) {
      const y = 114 + Math.min(1, q / 8) * 11, r = q < 3 ? 7 : q < 6 ? 11 : 16;
      const pts = [], inner = [];
      for (let k = 0; k < 10; k++) {
        const an = k * TAU / 10 - TAU / 4 + (q < 10 ? (10 - q) * 0.15 : 0), rr = k % 2 ? r * 0.5 : r;
        pts.push([78 + Math.cos(an) * rr, y + Math.sin(an) * rr]);
      }
      ink(() => poly(pts, WH), 3);
      for (let k = 0; k < 10; k += 2) {
        poly([[78, y], pts[k], pts[k + 1]], hatch(3, 1, 1));
        line(78, y, ...pts[k], BK);
      }
      if (q > 7 && q < 20) {
        const s = q < 10 || q > 16 ? 4 : 7;
        star(48, 127, s);
        star(110, 130, s + 2);
        line(58, 118, 52, 112, BK, 2);
        line(98, 118, 104, 112, BK, 2);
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
return filter_funnel_spark_mono;
},
function(){
const axolotl_pink_gills_mono = (() => {
// Pixel Grove s1 6201-6225　#6216 ふさふさ鰓のウーパールーパー　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
  function gill(x, y, ang, len, sway) {
    const ex = x + Math.cos(ang + sway) * len, ey = y + Math.sin(ang + sway) * len;
    const mx = x + Math.cos(ang + sway * 0.4) * len * 0.55, my = y + Math.sin(ang + sway * 0.4) * len * 0.55;
    ink(() => {
      trail([[x, y], [mx, my], [ex, ey]], BK, 6);
      for (let k = 1; k <= 4; k++) {
        const u = k / 4.6;
        const bx = x + (ex - x) * u * 1.05, by = y + (ey - y) * u * 1.05;
        for (const s of [-1, 1]) {
          const u1 = bx + Math.cos(ang + sway * 1.6 + s * 1.15) * 10, v1 = by + Math.sin(ang + sway * 1.6 + s * 1.15) * 10;
          line(bx, by, u1, v1, BK, 4);
          line(bx, by, u1, v1, k % 2 ? BK : tone(0.6));
        }
      }
    }, 1);
    trail([[x, y], [mx, my], [ex, ey]], WH, 2);
  }
  return f => {
    const t = f % 32, a = t * TAU / 32, s = Math.sin(a) * 0.2, b = Math.round(Math.sin(a) * 2);
    ink(() => {
      trail([[87, 106], [114, 113], [128, 101], [135, 83 + b]], WH, 16);
      trail([[110, 108], [128, 98], [137, 78 + b]], hatch(4, 1, 2), 7);
    }, 3);
    ink(() => oval(82, 106, 32, 21, mball(76, 98, 44, 32, 0, 0.7)), 3);
    gill(41, 60 + b, Math.PI * 1.28, 28, s);
    gill(39, 76 + b, Math.PI * 1.02, 23, -s);
    gill(43, 89 + b, Math.PI * 0.8, 21, s);
    gill(101, 60 + b, -Math.PI * 0.28, 30, -s);
    gill(106, 76 + b, -Math.PI * 0.02, 25, s);
    gill(98, 89 + b, Math.PI * 0.2, 23, -s);
    for (const x of [50, 101]) {
      ink(() => { oval(x, 120, 9, 7, WH); for (const d of [-7, 0, 7]) { line(x, 122, x + d, 130, WH, 4); oval(x + d, 130, 2, 2, WH); } });
    }
    ink(() => oval(71, 75 + b, 39, 30, (x, y) => {
      const u = (x - 71) / 39, v = (y - 75 - b) / 30, d = u * u + v * v;
      const low = 0.45 * u + 0.75 * v;
      return d > 0.55 && bay(x, y) < low * 0.9 ? BK : WH;
    }), 3);
    for (let k = 0; k < 14; k++) px(48 + (k * 17) % 48, 56 + b + (k * 5) % 12, BK);
    const blink = t >= 24 && t < 26;
    for (const x of [48, 92]) {
      if (blink) { line(x - 6, 75 + b, x, 77 + b, BK, 2); line(x, 77 + b, x + 6, 75 + b, BK, 2); }
      else { oval(x, 73 + b, 6, 6.5, BK); oval(x - 2, 70 + b, 2, 2, WH); rect(x + 2, 76 + b, 2, 2, WH); }
      for (let k = 0; k < 4; k++) line(x + (x < 70 ? -6 : 0) + k * 3, 84 + b, x + (x < 70 ? -8 : -2) + k * 3, 89 + b, BK);
    }
    if (t >= 6 && t < 12) { ink(() => oval(71, 89 + b, 5, 5, BK), 1); oval(71, 92 + b, 3, 1, WH); }
    else { arc(65, 84 + b, 6, 5, 0.2, Math.PI * 0.85, BK, 2); arc(77, 84 + b, 6, 5, Math.PI * 0.15, Math.PI - 0.2, BK, 2); }
    if (t >= 9 && t < 30) {
      const d = t - 9;
      const x = 71 - d * 2.1 + Math.sin(d * 0.6) * 3, y = 89 - d * 3.4;
      const r = d < 4 ? 4 : d < 17 ? 7 : 5;
      ink(() => oval(x, y, r, r, WH), 2);
      arc(x, y, r - 3, r - 3, 0, Math.PI * 0.6, BK);
      if (d > 5 && d < 18) ink(() => oval(x + 12, y + 13, 3, 3, WH), 2);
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
return axolotl_pink_gills_mono;
},
function(){
const matcha_roll_cake_mono = (() => {
// Pixel Grove s1 6201-6225　#6217 渦巻く抹茶ロールケーキ　12fps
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  return f => {
    const t = f % 24;
    const j = [0, 1, 2, 3, 2, 0, -2, -2, -1, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const rx = 48 + j * 1.8, ry = 48 - j * 2.2, cx = 66, cy = 130 - ry;
    ink(() => {
      const side = (x, y) => {
        const h = hash(x >> 1, y >> 1);
        const d = x + y * 0.4 > cx + 52 ? 0.82 : 0.55;
        return h > 0.84 ? WH : bay(x, y) < d ? BK : WH;
      };
      oval(cx + 26, cy - 12 + j, rx, ry - 2, side);
      poly([[cx - 2, cy - ry], [cx + 26, cy - 14 - ry + j * 2], [cx + 26 + rx, cy - 12], [cx + rx, cy + 2], [cx + 18, cy + ry - 7]], side);
    }, 3);
    ink(() => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v), an = (Math.atan2(v, u) / TAU + 1) % 1;
        const h = hash(x, y);
        if (r > 0.9) return bay(x, y) < 0.75 ? BK : WH;
        const s = (r * 3.1 - an + 10) % 1;
        if (r < 0.3 || s < 0.46) return (u + v > 0.5 && h > 0.85) ? BK : WH;
        if (s < 0.52 || s > 0.94) return BK;
        return bay(x, y) < 0.42 || h > 0.9 ? BK : WH;
      });
    }, 3);
    for (const [u, v] of [[-0.1, -0.05], [0.14, 0.1], [-0.12, 0.2], [0.12, -0.18], [0.5, 0.15], [-0.45, -0.3], [-0.2, 0.55]]) {
      const x = cx + u * rx, y = cy + v * ry;
      ink(() => oval(x, y, 4, 3.5, BK), 1);
      rect(x - 2, y - 2, 2, 2, WH);
    }
    arc(cx, cy, rx - 3, ry - 3, Math.PI * 1.1, Math.PI * 1.5, WH, 2);
    for (let k = 0; k < 60; k++) {
      const x = cx - 20 + (k * 31) % 82, y = cy - ry - 9 + (k * 17) % 19 + Math.abs(x - cx - 18) * 0.18;
      const i = Math.round(y) * N + Math.round(x);
      if (g[i] && g[i + 2 * N + 2]) { rect(x, y, 2, 2, WH); if (k % 3 === 0) px(x + 2, y + 2, BK); }
    }
    for (const [x, y, lag] of [[48, 36, 0], [102, 27, 8], [129, 59, 16]]) {
      const s = (t + lag) % 24;
      if (s < 8) star(x, y + j * 2, s < 2 || s > 5 ? 5 : 8);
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
return matcha_roll_cake_mono;
},
function(){
const chameleon_eyes_mono = (() => {
// Pixel Grove s1 6201-6225　#6218 別々に動く目の玉　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
  const skin = bake(() => {
    ink(() => {
      poly([[46, 64], [78, 50], [110, 64], [101, 115], [78, 129], [55, 115]], (x, y) => ((x + y) % 7 === 0 || (x - y + 700) % 7 === 0 || (y > 100 && bay(x, y) < 0.35)) ? BK : WH);
    }, 3);
    arc(78, 105, 28, 16, 0.5, Math.PI - 0.5, BK, 3);
    for (const x of [71, 83]) { oval(x, 109, 3, 2, BK); px(x, 111, WH); }
    for (let y = 56; y < 80; y += 7) { oval(78, y, 3, 2.5, WH); arc(78, y, 3, 3, 0, Math.PI, BK); }
  });
  return f => {
    stamp(skin);
    const t = f % 48;
    let L, R;
    if (t < 28) {
      const s = t / 28;
      L = [Math.cos(s * TAU * 1.5 + 2.6) * 8, Math.sin(s * TAU * 1.5 + 2.6) * 8];
      R = [Math.cos(-s * TAU * 2 - 0.4) * 8, Math.sin(-s * TAU * 2 - 0.4) * 8];
    } else L = R = [0, 0];
    const lid = t === 33 || t === 37 ? 0.5 : t >= 34 && t <= 36 ? 0 : 1;
    for (const [cx, d] of [[46, L], [110, R]]) {
      ink(() => oval(cx, 76, 32, 32, mball(cx - 6, 70, 42, 42, 0, 0.72)), 3);
      for (const [rr, n] of [[28.5, 34], [23.5, 26]]) {
        for (let k = 0; k < n; k++) {
          const a = k * TAU / n;
          const x = cx + d[0] * (1 - rr / 34) + Math.cos(a) * rr, y = 76 + d[1] * (1 - rr / 34) + Math.sin(a) * rr;
          oval(x, y, 1.8, 1.8, WH);
          arc(x, y, 2.5, 2.5, 0.1, Math.PI * 0.9, BK);
        }
      }
      const ox = cx + d[0], oy = 76 + d[1];
      ink(() => oval(ox, oy, 19, 19, WH), 2);
      arc(ox, oy, 16.5, 16.5, 0.15, Math.PI * 0.85, hatch(3, 1, 2), 2);
      if (lid === 1) {
        ink(() => oval(ox, oy, 13, 13, WH), 2);
        oval(ox, oy, 12, 12, (x, y) => {
          const an = Math.atan2(y - oy, x - ox), rr = Math.hypot(x - ox, y - oy);
          return rr > 9 ? (bay(x, y) < 0.6 ? BK : WH) : Math.sin(an * 16) > 0.5 && rr > 6 ? BK : WH;
        });
        const qx = ox + d[0] * 0.55, qy = oy + d[1] * 0.55;
        oval(qx, qy, 5.5, 6.5, BK);
        rect(qx - 4, qy - 5, 4, 4, WH);
        px(qx + 2, qy + 3, WH);
      } else if (lid > 0) {
        ink(() => oval(ox, oy, 13, 6, WH), 2);
        oval(ox, oy, 4, 4, BK);
        arc(ox, oy + 2, 13, 9, Math.PI, TAU, BK, 4);
      } else {
        line(ox - 14, oy, ox + 14, oy, BK, 4);
        arc(ox, oy - 8, 12, 4, 0.2, Math.PI - 0.2, BK, 2);
        for (const k of [-10, -3, 4, 11]) line(ox + k, oy + 2, ox + k - 1, oy + 7, BK, 2);
      }
    }
    if (t >= 29 && t < 34) for (const x of [20, 136]) star(x, 40, t < 31 ? 5 : 8);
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
return chameleon_eyes_mono;
},
function(){
const surgical_retractor_mono = (() => {
// Pixel Grove s1 6201-6225　#6219 外科の開創器　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
    const t = f % 32;
    const k = t < 12 ? t / 12 : t < 18 ? 1 : t < 30 ? 1 - (t - 18) / 12 : 0;
    const open = k * k * (3 - 2 * k);
    const gap = Math.round(16 + open * 14);
    const turnW = Math.abs(Math.cos(t * TAU / 8));
    ink(() => rect(18, 108, 114, 11, (x, y) => y < 111 ? WH : y > 115 ? tone(0.6)(x, y) : hatch(2, 0, 1)(x, y)), 3);
    for (let x = 22; x < 128; x += 6) line(x + 3, 109, x, 117, BK, 2);
    ink(() => {
      rect(132, 105, 6, 17, tone(0.3));
      const w = Math.max(5, Math.round(turnW * 16));
      oval(135, 96, 5, w * 0.7 + 3, WH);
      oval(135, 131, 5, w * 0.7 + 3, hatch(3, 1, 2));
    }, 3);
    line(133, 92, 133, 100, BK);
    for (const s of [-1, 1]) {
      const x = 78 + s * gap;
      for (const [dx, dy, far] of [[-s * 7, -11, 1], [0, 0, 0]]) {
        const pts = [[x + dx, 104 + dy], [x + dx, 55 + dy], [x + dx + s * 5, 40 + dy], [x + dx + s * 16, 31 + dy], [x + dx + s * 25, 36 + dy], [x + dx + s * 27, 51 + dy]];
        ink(() => {
          trail(pts, far ? tone(0.45) : WH, 9);
          poly([[x + dx + s * 23, 49 + dy], [x + dx + s * 32, 49 + dy], [x + dx + s * 21, 65 + dy]], far ? tone(0.6) : WH);
        }, 3);
        trail(pts.map(([u, v]) => [u + 2, v + 1]), far ? BK : hatch(3, 1, 1));
        if (!far) trail(pts.slice(0, 4).map(([u, v]) => [u - 2, v]), WH);
      }
      ink(() => rect(x - 10, 99, 21, 26, (u, v) => u - x > 4 ? hatch(3, 1, 2)(u, v) : WH), 3);
      rect(x - 10, 103, 21, 2, BK);
      rect(x - 10, 120, 21, 2, BK);
      ink(() => oval(x, 112, 5, 5, WH), 2);
      line(x - 3, 115, x + 3, 109, BK, 2);
      ink(() => arc(x + s * 3, 133, 8, 8, 0, TAU, WH, 5), 2);
      arc(x + s * 3, 133, 10, 10, 0.1, Math.PI * 0.8, BK, 2);
    }
    if (t < 24) {
      const u = t / 24;
      for (const s of [-1, 1]) {
        const y = 100 - u * 60;
        star(78 + s * gap + (y < 46 ? s * 9 : 0), Math.max(32, y), t % 8 < 4 ? 7 : 5);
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
return surgical_retractor_mono;
},
function(){
const electric_knife_mono = (() => {
// Pixel Grove s1 6201-6225　#6220 電動カービングナイフ　12fps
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

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
function turn(cx, cy, a) {
  const co = Math.cos(a), si = Math.sin(a);
  return (x, y) => [cx + x * co - y * si, cy + x * si + y * co];
}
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
    const off = [5, 5, -5, -5][t % 4];
    const jit = t % 2;
    const P = turn(75, 78, -0.5);
    function blade(dv, du, front) {
      ink(() => {
        const pts = [P(5, dv - 7), P(-51 + du, dv - 7), P(-62 + du, dv - 2), P(-57 + du, dv + 5)];
        for (let u = -52; u < 4; u += 8) pts.push(P(u + du, dv + 5), P(u + 5 + du, dv + 12));
        pts.push(P(5, dv + 5));
        poly(pts, front ? WH : hatch(3, 1, 2));
      }, 3);
      if (front) {
        line(...P(-54 + du, dv + 1), ...P(2, dv + 1), BK);
        for (let u = -52; u < 0; u += 3) line(...P(u + du, dv + 2), ...P(u + du - 2, dv + 5), BK);
        line(...P(-52 + du, dv - 4), ...P(-20 + du, dv - 4), BK);
        line(...P(-12 + du, dv - 4), ...P(1, dv - 4), BK);
      } else line(...P(-52 + du, dv - 3), ...P(1, dv - 3), WH, 2);
    }
    blade(-9, -off, false);
    blade(3, off, true);
    ink(() => trail([P(57, 4), P(61, 13), P(59, 24), P(48, 29), P(39, 40 + jit)], BK, 6), 1);
    trail([P(57, 4), P(61, 13), P(59, 24), P(48, 29), P(39, 40 + jit)], (x, y) => (x + y) % 6 === 0 ? WH : BK);
    ink(() => {
      poly([P(0, -20), P(11, -25), P(54, -23), P(66, -11), P(66, 11), P(56, 21), P(39, 18), P(30, 11), P(7, 16), P(0, 9)], WH);
    }, 3);
    poly([P(3, 8), P(30, 5), P(41, 12), P(64, 8), P(56, 19), P(39, 16), P(30, 9), P(7, 14)], tone(0.45));
    poly([P(54, -20), P(66, -10), P(66, 8), P(58, 6)], hatch(4, 1, 2));
    line(...P(3, 7), ...P(30, 4), BK);
    ink(() => poly([P(20, -12), P(45, -12), P(50, -5), P(45, 0), P(20, 0)], BK), 2);
    line(...P(23, -9), ...P(42, -9), WH, 2);
    for (let u = 25; u < 44; u += 6) line(...P(u, -5), ...P(u, -2), WH);
    for (let u = 50; u < 64; u += 5) line(...P(u, -5), ...P(u, 5), BK, 2);
    ink(() => poly([P(0, -20), P(7, -22), P(7, 16), P(0, 11)], (x, y) => (x - y) % 3 === 0 ? WH : BK), 1);
    if (t >= 4 && t < 14) {
      const [x, y] = P(-59 + off, -5);
      star(x, y, t < 6 || t > 11 ? 5 : 10);
    }
    for (const [u, v] of [[-45, -26], [-22, -28]]) {
      const d = off > 0 ? 0 : 7;
      line(...P(u - d, v), ...P(u + 13 - d, v), BK, 2);
    }
    for (const u of [-40, -17]) {
      const d = off > 0 ? 7 : 0;
      line(...P(u - d, 25), ...P(u + 13 - d, 25), BK, 2);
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
return electric_knife_mono;
}
]);
