window.pixelBatch("6211-16bit",[
function(){
const morning_glory_trellis_16bit = (() => {
// Pixel Grove s1 6201-6225　#6211 朝顔の竹垣つる花　12fps
const N = 68;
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
  const bam = ["#c4ec7c", "#7cc04c", "#4a8a3a", "#2c5a30"];
  const base = bake(() => {
    for (const x of [15, 49]) {
      part(K, () => rect(x, 9, 5, 53, bands(x + 2, 2.6, [bam[0], bam[1], bam[2]], 0.3)));
      for (const y of [17, 33, 53]) { rect(x - 1, y, 7, 2, bam[3]); rect(x, y, 5, 1, bam[0]); }
      rect(x, 9, 5, 2, "#e8f4b0");
    }
    for (const y of [20, 47]) {
      part(K, () => { rect(7, y, 54, 4, bam[1]); });
      rect(7, y, 54, 1, bam[0]);
      rect(7, y + 3, 54, 1, bam[2]);
      for (const x of [27, 40]) rect(x, y, 2, 4, bam[3]);
      for (const x of [15, 49]) { line(x, y, x + 4, y + 3, "#8a5a2a", 2); line(x + 4, y, x, y + 3, "#b4803c"); }
    }
  });
  function leaf(x, y, s) {
    part("#1c4a2a", () => {
      oval(x - 2, y, 3, 3, "#4aa848");
      oval(x + 2, y, 3, 3, "#3c923e");
      poly([[x - 5, y + 1], [x + 5, y + 1], [x + s * 2, y + 7]], "#4aa848");
    });
    line(x, y, x + s, y + 5, "#a4e070");
  }
  function flower(x, y, r, c) {
    part("#1e1858", () => oval(x, y, r, r - 0.5, c[1]));
    oval(x, y, r - 2, r - 2.5, c[2]);
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - TAU / 4;
      line(x, y, x + Math.cos(a) * (r - 0.5), y + Math.sin(a) * (r - 1), c[0]);
    }
    oval(x, y, 2.5, 2.5, "#ffffff");
    rect(x, y, 2, 2, "#ffe058");
    arc(x, y, r - 1, r - 1.5, Math.PI * 1.1, Math.PI * 1.5, c[0]);
  }
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32, sw = Math.sin(a);
    trail([[17, 60], [13, 48], [20, 38], [16, 28], [24, 22], [34, 25], [42, 19], [50, 16]], "#2c7a34", 2);
    trail([[20, 38], [28, 46], [37, 44], [47, 40], [53, 48], [51, 56]], "#2c7a34", 2);
    const tip = [[50, 16], [52 + sw, 12], [50 + sw * 3, 9], [46 + sw * 3, 10], [47 + sw * 2, 13]];
    trail(tip, "#4aa844");
    trail([[53, 48], [58 + sw * 2, 45], [60 + sw * 2, 40]], "#4aa844");
    leaf(36, 16, 1);
    leaf(14, 40 , -1);
    leaf(40, 52, 1);
    leaf(55, 30 + Math.round(sw * 0.6), 1);
    flower(22, 21, 10, ["#b8e8ff", "#3a9cf4", "#2a6cd8"]);
    flower(44, 34, 11, ["#e4c4ff", "#9a62e8", "#7440c4"]);
    flower(25, 50, 9, ["#b8e8ff", "#3a9cf4", "#2a6cd8"]);
    for (const [x, y, lag] of [[17, 17, 0], [50, 29, 11], [31, 52, 22], [38, 14, 16]]) {
      const s = (t + lag) % 32;
      part("#3a78a8", () => oval(x, y, 1, 1, "#d8f6ff"));
      px(x - 1, y - 1, "#ffffff");
      if (s < 8) spark(x, y, s < 2 || s > 5 ? 2 : 4, "#e8fbff", "#ffffff");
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
return morning_glory_trellis_16bit;
},
function(){
const cooper_wooden_mallet_16bit = (() => {
// Pixel Grove s1 6201-6225　#6212 樽職人の丸木槌　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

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

const paint = (() => {
  const wood = ["#fbe0a8", "#e8b870", "#c88c48", "#986030", "#6a3c20"];
  return f => {
    const t = f % 24;
    const deg = [8, 14, 26, 40, 54, 66, 72, 74, 74, 74, 72, 66, 40, 4, 2, 2, 9, 12, 10, 6, 3, 3, 4, 6][t];
    const a = deg * Math.PI / 180;
    const P = turn(54, 45, a);
    const L = -31;
    part(K, () => {
      rect(11, 54, 23, 9, "#a86c38");
      rect(11, 54, 23, 2, "#d89c5c");
    });
    for (let x = 16; x < 34; x += 6) rect(x, 56, 1, 7, "#6a3c20");
    rect(11, 58, 23, 2, "#8a8aa4");
    rect(11, 58, 23, 1, "#c4c4dc");
    part(K, () => {
      poly([P(L, -3), P(4, -3.5), P(8, -3), P(8, 3), P(4, 3.5), P(L, 3)], wood[2]);
    });
    line(...P(L + 6, -2), ...P(5, -2.5), wood[1]);
    line(...P(L + 6, 2), ...P(5, 2.5), wood[3]);
    for (let u = -6; u <= 4; u += 4) line(...P(u, -3), ...P(u + 1, 3), wood[4]);
    part(K, () => {
      poly([P(L - 8, -11), P(L - 5, -13), P(L + 5, -13), P(L + 8, -11), P(L + 8, 8), P(L + 5, 9), P(L - 5, 9), P(L - 8, 8)], wood[1]);
    });
    for (let u = -7; u <= 7; u++) {
      const c = u < -5 ? wood[1] : u < -1 ? wood[0] : u < 3 ? wood[1] : u < 6 ? wood[2] : wood[3];
      line(...P(L + u, -11), ...P(L + u, 8), c, 2);
    }
    for (const u of [-4, 1, 5]) line(...P(L + u, -8 + u % 3), ...P(L + u, 1 + u % 4), wood[2]);
    for (const v of [-9, 5]) {
      line(...P(L - 8, v), ...P(L + 8, v), "#5a4c64", 2);
      line(...P(L - 7, v - 1), ...P(L + 2, v - 1), "#b8aac8");
    }
    line(...P(L - 6, -12), ...P(L + 6, -12), "#fff2cc");
    if (t >= 13 && t < 23) {
      const d = t - 13;
      for (let k = 0; k < 8; k++) {
        const vx = [-2, -1.4, -.6, .9, 1.7, 2.3, -1.8, 2][k], vy = [-2.2, -3.2, -3.6, -3.4, -2.6, -1.4, -1, -3][k];
        const x = 22 + vx * d * 1.1 + (k % 3) * 2, y = 53 + vy * d + d * d * 0.33;
        if (y > 60 || x < 6 || x > 60) continue;
        part("#5a3418", () => rect(x, y, k % 2 ? 2 : 3, k % 3 ? 2 : 1, k % 2 ? wood[0] : wood[1]));
      }
      if (d < 3) {
        for (const [x, y, u, v] of [[10, 52, 5, 48], [13, 49, 10, 43], [34, 52, 39, 48]]) line(x, y, u, v, "#f0a020", 2);
      }
    }
    if (t >= 11 && t < 14) for (const r of [27, 34]) arc(54, 45, r, r, Math.PI + 0.45, Math.PI + 1.15, "#a8a4c8");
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
return cooper_wooden_mallet_16bit;
},
function(){
const origami_crane_spirit_16bit = (() => {
// Pixel Grove s1 6201-6225　#6213 舞い飛ぶ紙鶴の精霊　12fps
const N = 68;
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
  const W = ["#ffffff", "#f1ecf8", "#cfc6e2", "#a69cc4"], R = ["#ff6a68", "#e02c40", "#a8183a"];
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const lift = Math.sin(a + 1.2), b = Math.round(Math.sin(a + 1.6) * 1.5);
    const tipY = 25 - lift * 17;
    part("#3a2c58", () => {
      poly([[35, 36 + b], [44, 37 + b], [53, tipY + 2 + b]], W[2]);
      poly([[40, 36 + b], [44, 37 + b], [53, tipY + 2 + b]], W[3]);
      poly([[49, tipY + 9 - lift * 3 + b], [53, tipY + 2 + b], [46, tipY + 10 + b]], R[2]);
    });
    part("#3a2c58", () => {
      poly([[36, 42 + b], [46, 40 + b], [61, 21 + b]], W[1]);
      poly([[42, 42 + b], [46, 40 + b], [61, 21 + b]], W[2]);
      poly([[55, 29 + b], [61, 21 + b], [53, 28 + b]], R[1]);
      poly([[24, 38 + b], [31, 40 + b], [14, 17 + b], [9, 19 + b]], W[1]);
      poly([[28, 39 + b], [31, 40 + b], [14, 17 + b], [13, 19 + b]], W[2]);
      poly([[14, 16 + b], [6, 24 + b], [11, 22 + b], [15, 20 + b]], R[1]);
      line(14, 17 + b, 9, 19 + b, R[0], 2);
    });
    part("#3a2c58", () => {
      poly([[21, 38 + b], [34, 34 + b], [48, 39 + b], [35, 52 + b]], W[0]);
      poly([[34, 34 + b], [48, 39 + b], [35, 52 + b]], W[2]);
      poly([[21, 38 + b], [34, 41 + b], [35, 52 + b]], W[1]);
      poly([[29, 45 + b], [35, 52 + b], [40, 46 + b], [35, 43 + b]], R[1]);
    });
    part("#3a2c58", () => {
      const tip = [31 - 17 * (1 - Math.abs(lift)), 30 - lift * 23 + b];
      poly([[24, 38 + b], [42, 39 + b], tip], W[0]);
      poly([[33, 39 + b], [42, 39 + b], tip], W[1]);
      const mix2 = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      const l = [24, 38 + b], r = [42, 39 + b];
      poly([mix2(l, tip, 0.68), tip, mix2(r, tip, 0.68), mix2(mix2(l, r, 0.5), tip, 0.55)], R[1]);
      poly([tip, mix2(r, tip, 0.68), mix2(mix2(l, r, 0.5), tip, 0.55)], R[2]);
      for (const [u, k] of [[0.3, 0.18], [0.65, 0.22], [0.48, 0.4]]) {
        const [x, y] = mix2(mix2(l, r, u), tip, k);
        oval(x, y, 1.6, 1.6, R[1]);
        px(x, y, "#ffd860");
      }
      line(...mix2(l, r, 0.5), ...tip, "#d8d0ea");
    });
    px(10, 20 + b, K);
    for (let k = 0; k < 12; k++) {
      const p = ((t + k * 7) % 24) / 24;
      const x = 9 + (k * 23) % 50 + Math.round(Math.sin(p * 6 + k) * 2), y = 36 + (k % 4) * 5 + p * 12 - 4;
      if ((t + k * 5) % 6 < 3) { rect(x, y, 2, 2, "#ffcf30"); px(x, y, "#fff6b0"); }
      else { line(x, y + 1, x + 2, y - 1, "#e89c14"); }
    }
    if (t < 8) spark(12, 49, t < 3 || t > 5 ? 2 : 3, "#ffd23a", "#ffffff");
    if (t > 11 && t < 20) spark(55, 56, t < 14 || t > 17 ? 1 : 3, "#ffd23a", "#ffffff");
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
return origami_crane_spirit_16bit;
},
function(){
const beekeeping_farmer_16bit = (() => {
// Pixel Grove s1 6201-6225　#6214 面布帽子の養蜂家　12fps
const N = 68;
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const suit = ["#ffffff", "#e8eef8", "#c0cce4", "#8f9cc0"];
  function bee(x, y, up, dir) {
    part("#3a2a50", () => oval(x - 1, y - (up ? 4 : 2), 2, up ? 2 : 1, "#d8f4ff"));
    part("#2a1c18", () => oval(x, y, 3, 2, "#ffcf2a"));
    rect(x - dir, y - 2, 1, 5, "#2a1c18");
    px(x + dir * 2, y - 1, "#2a1c18");
    px(x - dir * 3, y, "#2a1c18");
  }
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const lift = Math.round(2 - 2 * Math.cos(a));
    part(K, () => {
      rect(24, 49, 8, 10, suit[1]);
      rect(36, 49, 8, 10, suit[2]);
    });
    part(K, () => {
      rect(22, 58, 11, 4, "#8a5230");
      rect(35, 58, 11, 4, "#6e3e24");
    });
    part(K, () => {
      poly([[24, 30], [44, 30], [49, 51], [19, 51]], bands(34, 15, [suit[1], suit[0], suit[1], suit[2]], 0.4));
    });
    line(34, 31, 34, 50, suit[3]);
    part(K, () => oval(34, 24, 10, 10, "#ffc99c"));
    rect(29, 23, 3, 3, K);
    rect(37, 23, 3, 3, K);
    px(29, 23, "#fff");
    px(37, 23, "#fff");
    rect(27, 27, 2, 1, "#f08a80");
    rect(39, 27, 2, 1, "#f08a80");
    arc(34, 27, 3, 2, 0.2, Math.PI - 0.2, "#8a3a30");
    for (let y = 16; y < 35; y++) {
      for (let x = 21; x < 48; x++) {
        if ((x % 3 === 0 || y % 3 === 0) && Math.hypot((x - 34) / 13, (y - 24) / 11) < 1 && bay(x, y) < 0.3) px(x, y, "#5a5c80");
      }
    }
    part(K, () => {
      line(21, 18, 21, 34, suit[2]);
      line(47, 18, 47, 34, suit[3]);
      line(22, 34, 46, 34, suit[2], 2);
    });
    part(K, () => {
      oval(34, 13, 10, 7, ball(34, 13, 11, 8, ["#c89048", "#e8b864", "#ffd888", "#fff0b8"]));
      oval(34, 17, 17, 3, "#f0c470");
      rect(23, 13, 23, 3, "#a86838");
    });
    line(19, 16, 40, 15, "#fff0b8");
    const fy = 42 - lift;
    part(K, () => {
      line(23, 33, 15, fy + 4, suit[1], 6);
      line(45, 33, 53, fy + 4, suit[2], 6);
    });
    part(K, () => {
      rect(17, fy - 3, 35, 16, "#b8763a");
      rect(14, fy - 5, 41, 3, "#e0a45c");
    });
    rect(19, fy - 1, 31, 12, "#f8a814");
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 8; i++) {
        const x = 19 + i * 4 + (j % 2) * 2, y = fy - 1 + j * 3;
        if (x > 46) continue;
        rect(x + 1, y, 2, 1, "#ffe458");
        rect(x, y + 1, 1, 2, "#c87408");
        rect(x + 1, y + 1, 2, 2, hash(i, j) > 0.45 ? "#ffc828" : "#e88c10");
      }
    }
    part(K, () => {
      oval(16, fy + 5, 4, 4, "#e8a850");
      oval(52, fy + 5, 4, 4, "#cc8c3c");
    });
    px(20, fy + 1, "#fff8c0");
    bee(12 + Math.round(3 * Math.cos(a * 2)), 22 + Math.round(5 * Math.sin(a * 2)), t % 4 < 2, 1);
    bee(56 + Math.round(3 * Math.cos(a * 2 + 3)), 32 + Math.round(7 * Math.sin(a + 3)), t % 4 >= 2, -1);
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
return beekeeping_farmer_16bit;
},
function(){
const filter_funnel_spark_16bit = (() => {
// Pixel Grove s1 6201-6225　#6215 絞り込みの漏斗アイコン　12fps
const N = 68;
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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

const paint = (() => {
  const blue = ["#d4f4ff", "#7ccaff", "#3c98f0", "#2468c8", "#18468c"];
  function orb(x, y, c) {
    part(K, () => oval(x, y, 4, 4, ball(x, y, 5, 5, c)));
    px(x - 1, y - 2, "#ffffff");
  }
  return f => {
    const t = f % 32;
    const cols = [["#8a1430", "#d82c48", "#ff5c6c", "#ffb0b8"], ["#146434", "#28a050", "#54d878", "#b4ffc4"], ["#4a2490", "#7440d0", "#a870ff", "#dcc0ff"]];
    part(K, () => oval(34, 24, 23, 6, blue[1]));
    oval(34, 24, 20, 4, blue[4]);
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 11) % 32) / 18;
      if (p < 1) {
        const x = [23, 45, 34][k], y = 10 + p * p * 15;
        if (p < 0.85) orb(x, y, cols[k]);
        else orb(x, 25, cols[k]);
        if (p > 0.2 && p < 0.7) { line(x - 2, y - 7, x - 2, y - 6, cols[k][2]); line(x + 2, y - 7, x + 2, y - 6, cols[k][2]); }
      }
    }
    part(K, () => {
      poly([[11, 25], [57, 25], [39, 43], [39, 50], [29, 50], [29, 43]], bands(34, 23, [blue[1], blue[0], blue[1], blue[2], blue[3], blue[3]], 0.6));
    });
    arc(34, 24, 22, 6, 0, Math.PI, blue[0], 2);
    arc(34, 25, 22, 6, 0.1, Math.PI - 0.1, blue[3]);
    line(16, 30, 29, 42, "#ffffff", 2);
    px(31, 45, "#ffffff");
    part(K, () => oval(34, 50, 6, 2, blue[2]));
    oval(34, 50, 3, 1, blue[4]);
    const q = (t + 14) % 32;
    if (q < 26) {
      const y = 49 + Math.min(1, q / 8) * 6, r = q < 3 ? 3 : q < 6 ? 5 : 7;
      part("#8a4a08", () => {
        const pts = [];
        for (let k = 0; k < 10; k++) {
          const an = k * TAU / 10 - TAU / 4 + (q < 10 ? (10 - q) * 0.15 : 0), rr = k % 2 ? r * 0.5 : r;
          pts.push([34 + Math.cos(an) * rr, y + Math.sin(an) * rr]);
        }
        poly(pts, "#ffd22a");
      });
      oval(33, y - 1, r > 4 ? 2 : 1, r > 4 ? 2 : 1, "#fff29a");
      px(32, y - 2, "#ffffff");
      if (q > 7 && q < 20) {
        const s = q < 10 || q > 16 ? 1 : 2;
        spark(22, 55, s, "#ffc020", "#fff8c0");
        spark(47, 56, s + 1, "#ffc020", "#fff8c0");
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
return filter_funnel_spark_16bit;
},
function(){
const axolotl_pink_gills_16bit = (() => {
// Pixel Grove s1 6201-6225　#6216 ふさふさ鰓のウーパールーパー　12fps
const N = 68;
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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

const paint = (() => {
  const pink = ["#fff0f2", "#ffd0da", "#ffaabe", "#e8809c", "#b85478"];
  function gill(x, y, ang, len, sway) {
    const ex = x + Math.cos(ang + sway) * len, ey = y + Math.sin(ang + sway) * len;
    const mx = x + Math.cos(ang + sway * 0.4) * len * 0.55, my = y + Math.sin(ang + sway * 0.4) * len * 0.55;
    part("#6a1030", () => {
      trail([[x, y], [mx, my], [ex, ey]], "#ee3458", 3);
      for (let k = 1; k <= 3; k++) {
        const u = k / 3.6;
        const bx = x + (ex - x) * u * 1.05, by = y + (ey - y) * u * 1.05;
        for (const s of [-1, 1]) line(bx, by, bx + Math.cos(ang + sway * 1.6 + s * 1.2) * 4.5, by + Math.sin(ang + sway * 1.6 + s * 1.2) * 4.5, "#ff5a74", 2);
      }
    });
    trail([[x, y], [mx, my], [ex, ey]], "#ff98a8");
  }
  return f => {
    const t = f % 32, a = t * TAU / 32, s = Math.sin(a) * 0.2, b = Math.round(Math.sin(a) * 1);
    part(K, () => {
      trail([[38, 46], [50, 49], [56, 44], [59, 36 + b]], pink[2], 7);
      trail([[48, 47], [56, 43], [60, 34 + b]], pink[3], 3);
    });
    part(K, () => oval(36, 46, 14, 9, ball(34, 43, 17, 12, [pink[3], pink[2], pink[1], pink[1]])));
    gill(18, 26 + b, Math.PI * 1.28, 12, s);
    gill(17, 33 + b, Math.PI * 1.02, 10, -s);
    gill(19, 39 + b, Math.PI * 0.8, 9, s);
    gill(44, 26 + b, -Math.PI * 0.28, 13, -s);
    gill(46, 33 + b, -Math.PI * 0.02, 11, s);
    gill(43, 39 + b, Math.PI * 0.2, 10, -s);
    for (const [x, y] of [[22, 52], [44, 53]]) {
      part(K, () => { oval(x, y, 4, 3, pink[2]); for (const d of [-3, 0, 3]) rect(x + d, y + 3, 2, 2, pink[2]); });
    }
    part(K, () => oval(31, 33 + b, 17, 13, ball(28, 29 + b, 22, 18, [pink[3], pink[2], pink[1], pink[0]])));
    const blink = t >= 24 && t < 26;
    for (const x of [21, 40]) {
      if (blink) rect(x - 2, 33 + b, 5, 1, K);
      else { oval(x, 32 + b, 2.5, 2.5, K); rect(x - 1, 30 + b, 2, 2, "#ffffff"); px(x + 1, 33 + b, "#8a70a8"); }
      oval(x + (x < 30 ? -1 : 1), 37 + b, 3, 1, "#ff7c98");
    }
    const open = t >= 6 && t < 12;
    if (open) { part(K, () => oval(31, 39 + b, 2, 2, "#9a2848")); px(31, 40 + b, "#ff8a9c"); }
    else { arc(28, 37 + b, 3, 2, 0.2, Math.PI * 0.8, "#8a2c50"); arc(34, 37 + b, 3, 2, Math.PI * 0.2, Math.PI - 0.2, "#8a2c50"); }
    arc(31, 33 + b, 13, 10, Math.PI * 1.2, Math.PI * 1.45, "#ffffff");
    if (t >= 9 && t < 30) {
      const d = t - 9;
      const x = 31 - d * 0.9 + Math.sin(d * 0.6) * 1.5, y = 39 - d * 1.5;
      const r = d < 4 ? 2 : d < 17 ? 3 : 2;
      part("#2c70b0", () => { arc(x, y, r, r, 0, TAU, "#b8ecff"); });
      px(x - 1, y - 1, "#ffffff");
      if (d > 5 && d < 18) part("#2c70b0", () => oval(x + 5, y + 6, 1, 1, "#d8f6ff"));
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
return axolotl_pink_gills_16bit;
},
function(){
const matcha_roll_cake_16bit = (() => {
// Pixel Grove s1 6201-6225　#6217 渦巻く抹茶ロールケーキ　12fps
const N = 68;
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const G = ["#c4e07c", "#92b84c", "#6a9236", "#48702a", "#2e4c22"];
  return f => {
    const t = f % 24;
    const j = [0, 1, 2, 3, 2, 0, -2, -2, -1, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const rx = 21 + j * 0.8, ry = 21 - j, cx = 29, cy = 57 - ry;
    part(K, () => {
      oval(cx + 11, cy - 5 + j * 0.4, rx, ry - 1, G[3]);
      poly([[cx - 1, cy - ry], [cx + 11, cy - 6 - ry + j], [cx + 11 + rx, cy - 5], [cx + rx, cy + 1], [cx + 8, cy + ry - 3]], G[3]);
    });
    for (let y = 10; y < 52; y++) {
      for (let x = 20; x < 63; x++) {
        if (!g[y * N + x]) continue;
        const h = hash(x, y);
        if (g[y * N + x] === col(G[3])) {
          if (y - (x - cx) * -0.2 < cy - 10) px(x, y, h > 0.8 ? G[1] : G[2]);
          else if (h > 0.86) px(x, y, G[4]);
        }
      }
    }
    part("#1c3014", () => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v), an = (Math.atan2(v, u) / TAU + 1) % 1;
        if (r > 0.9) return an > 0.55 && an < 0.95 ? G[2] : G[3];
        const s = (r * 3.1 - an + 10) % 1;
        const h = hash(x, y);
        if (r < 0.3) return h > 0.86 ? "#e8e4d0" : "#fffdf0";
        if (s < 0.46) return u + v > 0.5 ? "#e4dcc8" : h > 0.9 ? "#f0ead8" : "#fffdf2";
        return h > 0.85 ? G[0] : h < 0.14 ? G[2] : G[1];
      });
    });
    for (const [u, v] of [[-0.1, -0.05], [0.14, 0.1], [-0.12, 0.2], [0.12, -0.18], [0.5, 0.15], [-0.45, -0.3], [-0.2, 0.55]]) {
      const x = cx + u * rx, y = cy + v * ry;
      part("#2e0c14", () => oval(x, y, 2, 1.6, "#8a2a34"));
      px(x - 1, y - 1, "#d87478");
    }
    arc(cx, cy, rx - 1, ry - 1, Math.PI * 1.1, Math.PI * 1.5, G[0]);
    for (let k = 0; k < 26; k++) {
      const x = cx - 8 + (k * 13) % 36, y = cy - ry - 4 + (k * 7) % 8 + Math.abs(x - cx - 8) * 0.18;
      if (g[Math.round(y) * N + Math.round(x)]) px(x, y, k % 3 ? "#ffffff" : "#eaf6d0");
    }
    for (const [x, y, lag] of [[22, 16, 0], [45, 12, 8], [56, 26, 16]]) {
      const s = (t + lag) % 24;
      if (s < 8) spark(x, y + j, s < 2 || s > 5 ? 2 : 3, "#c8e880", "#ffffff");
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
return matcha_roll_cake_16bit;
},
function(){
const chameleon_eyes_16bit = (() => {
// Pixel Grove s1 6201-6225　#6218 別々に動く目の玉　12fps
const N = 68;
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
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
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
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
  const G = ["#c8f078", "#8cd048", "#58a83a", "#357c34", "#205028"];
  return f => {
    const t = f % 48;
    let L, R;
    if (t < 28) {
      const s = t / 28;
      L = [Math.cos(s * TAU * 1.5 + 2.6) * 3.5, Math.sin(s * TAU * 1.5 + 2.6) * 3.5];
      R = [Math.cos(-s * TAU * 2 - 0.4) * 3.5, Math.sin(-s * TAU * 2 - 0.4) * 3.5];
    } else L = R = [0, 0];
    const lid = t === 33 || t === 37 ? 0.5 : t >= 34 && t <= 36 ? 0 : 1;
    part("#122c18", () => {
      poly([[20, 28], [34, 22], [48, 28], [44, 50], [34, 56], [24, 50]], grad(20, 22, 48, 54, [G[1], G[2], G[3]]));
    });
    for (const x of [31, 36]) rect(x, 47, 2, 2, G[4]);
    arc(34, 46, 12, 7, 0.5, Math.PI - 0.5, G[4]);
    for (let k = 0; k < 22; k++) {
      const x = 24 + (k * 11) % 21, y = 25 + (k * 7) % 27;
      rect(x, y, 2, 1, k % 2 ? G[0] : G[3]);
    }
    for (const [cx, d] of [[20, L], [48, R]]) {
      part("#122c18", () => oval(cx, 33, 14, 14, ball(cx, 33, 16, 16, [G[4], G[3], G[2], G[1], G[0]])));
      const ox = cx + d[0], oy = 33 + d[1];
      arc(cx + d[0] * 0.35, 33 + d[1] * 0.35, 10.5, 10.5, 0, TAU, G[3]);
      arc(cx + d[0] * 0.35, 33 + d[1] * 0.35, 10, 10, Math.PI * 0.95, Math.PI * 1.7, G[0]);
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12 + 0.2;
        rect(cx + Math.cos(a) * 12, 33 + Math.sin(a) * 12, 2, 1, k > 5 ? G[0] : G[4]);
      }
      part(G[4], () => oval(ox, oy, 8, 8, G[1]));
      if (lid === 1) {
        part("#122c18", () => oval(ox, oy, 6, 6, ball(ox, oy, 7, 7, ["#b86410", "#e89818", "#ffcc28", "#fff070"])));
        const px_ = ox + d[0] * 0.55, py_ = oy + d[1] * 0.55;
        oval(px_, py_, 2.5, 3, "#16101c");
        rect(px_ - 2, py_ - 3, 2, 2, "#ffffff");
        px(px_ + 1, py_ + 1, "#8a6830");
      } else if (lid > 0) {
        oval(ox, oy, 6, 3, "#ffcc28");
        oval(ox, oy, 2, 2, "#16101c");
        arc(ox, oy + 1, 6, 4, Math.PI, TAU, G[4], 2);
      } else {
        line(ox - 6, oy, ox + 6, oy, G[4], 2);
        line(ox - 5, oy - 2, ox + 5, oy - 2, G[0]);
        for (const s of [-1, 1]) line(ox + s * 6, oy, ox + s * 8, oy + 2, G[4]);
      }
    }
    if (t >= 29 && t < 34) for (const x of [9, 59]) spark(x, 18, t < 31 ? 2 : 3, "#ffe860", "#ffffff");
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
return chameleon_eyes_16bit;
},
function(){
const surgical_retractor_16bit = (() => {
// Pixel Grove s1 6201-6225　#6219 外科の開創器　12fps
const N = 68;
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
  const S = ["#ffffff", "#dce6f4", "#a8b8d4", "#7484a8", "#4a5678"];
  return f => {
    const t = f % 32;
    const k = t < 12 ? t / 12 : t < 18 ? 1 : t < 30 ? 1 - (t - 18) / 12 : 0;
    const open = k * k * (3 - 2 * k);
    const gap = Math.round(7 + open * 6);
    const turnW = Math.abs(Math.cos(t * TAU / 8));
    part(K, () => rect(8, 47, 50, 5, S[2]));
    rect(8, 47, 50, 1, S[0]);
    rect(8, 51, 50, 1, S[3]);
    for (let x = 10; x < 55; x += 3) line(x + 1, 48, x, 50, S[4]);
    part(K, () => {
      rect(57, 46, 3, 7, S[3]);
      const w = Math.max(2, Math.round(turnW * 7));
      oval(59, 42, 2, w * 0.7 + 1, S[1]);
      oval(59, 57, 2, w * 0.7 + 1, S[2]);
    });
    for (const s of [-1, 1]) {
      const x = 34 + s * gap;
      for (const [dx, dy, c] of [[-s * 3, -5, 1], [0, 0, 0]]) {
        part(K, () => {
          trail([[x + dx, 45 + dy], [x + dx, 24 + dy], [x + dx + s * 2, 17 + dy], [x + dx + s * 7, 13 + dy], [x + dx + s * 11, 15 + dy], [x + dx + s * 12, 22 + dy]], c ? S[3] : S[2], 4);
          poly([[x + dx + s * 10, 21 + dy], [x + dx + s * 14, 21 + dy], [x + dx + s * 9, 28 + dy]], c ? S[3] : S[1]);
        });
        trail([[x + dx - 1, 44 + dy], [x + dx - 1, 24 + dy], [x + dx + s * 2, 16 + dy], [x + dx + s * 7, 12 + dy], [x + dx + s * 10, 14 + dy]], c ? S[2] : S[0]);
      }
      part(K, () => {
        rect(x - 4, 43, 9, 11, S[2]);
      });
      rect(x - 4, 43, 9, 2, S[0]);
      rect(x - 4, 52, 9, 2, S[3]);
      oval(x, 48, 2, 2, S[4]);
      px(x - 1, 47, S[0]);
      part(K, () => arc(x + s * 1, 58, 4, 4, 0, TAU, S[1], 2));
    }
    if (t < 24) {
      const u = t / 24;
      for (const s of [-1, 1]) {
        const y = 44 - u * 27;
        spark(34 + s * gap + (y < 20 ? s * 5 : 0), Math.max(14, y), t % 8 < 4 ? 3 : 2, "#8fe0ff", "#ffffff");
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
return surgical_retractor_16bit;
},
function(){
const electric_knife_16bit = (() => {
// Pixel Grove s1 6201-6225　#6220 電動カービングナイフ　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;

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
  return f => {
    const t = f % 24;
    const off = [2, 2, -2, -2][t % 4];
    const jit = t % 2;
    const P = turn(33, 34, -0.5);
    function blade(dv, du, main) {
      part(K, () => {
        const pts = [P(2, dv - 3), P(-23 + du, dv - 3), P(-28 + du, dv - 1), P(-26 + du, dv + 2)];
        for (let u = -24; u < 2; u += 4) pts.push(P(u + du, dv + 2), P(u + 2 + du, dv + 5));
        pts.push(P(2, dv + 2));
        poly(pts, main ? "#cfdcee" : "#8c9cbc");
      });
      line(...P(-23 + du, dv - 2), ...P(1, dv - 2), main ? "#ffffff" : "#c4d0e8");
      line(...P(-22 + du, dv), ...P(1, dv), main ? "#9cb0d0" : "#66769c");
    }
    blade(-4, -off, false);
    blade(1, off, true);
    part(K, () => {
      trail([P(25, 2), P(27, 6), P(26, 11), P(21, 13), P(17, 18 + jit)], "#8c8ca8", 3);
    });
    part(K, () => {
      poly([P(0, -9), P(5, -11), P(24, -10), P(30, -5), P(30, 5), P(25, 9), P(17, 8), P(13, 5), P(3, 7), P(0, 4)], "#f4f6fc");
    });
    poly([P(2, 3), P(13, 2), P(18, 5), P(28, 3), P(25, 8), P(17, 7), P(13, 4), P(3, 6)], "#c4cce0");
    line(...P(5, -9), ...P(23, -8), "#ffffff", 2);
    part(K, () => poly([P(9, -5), P(20, -5), P(22, -2), P(20, 0), P(9, 0)], "#e8444c"));
    line(...P(10, -4), ...P(19, -4), "#ff9a9c");
    for (let u = 22; u < 29; u += 3) line(...P(u, -3), ...P(u, 2), "#8c96b4");
    part(K, () => poly([P(0, -9), P(3, -10), P(3, 7), P(0, 5)], "#8c9cbc"));
    if (t >= 4 && t < 14) {
      const [x, y] = P(-27 + off, -2);
      spark(x, y, t < 6 || t > 11 ? 2 : 4, "#ffe870", "#ffffff");
    }
    for (const [u, v] of [[-18, -11], [-9, -12]]) {
      const d = off > 0 ? 0 : 3;
      line(...P(u - d, v), ...P(u + 5 - d, v), "#8fb8ec");
    }
    for (const u of [-18, -8]) {
      const d = off > 0 ? 3 : 0;
      line(...P(u - d, 11), ...P(u + 5 - d, 11), "#8fb8ec");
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
return electric_knife_16bit;
}
]);
