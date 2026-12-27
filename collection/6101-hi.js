window.pixelBatch("6101-hi",[
function(){
const midi_pad_grid_hi = (() => {
// Pixel Grove s1 6101-6125　#6101 光るMIDIパッド盤　12fps
const N = 164;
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
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  const ramps = [
    ["#8a1c4a", "#d62f64", "#ff5c7a", "#ff93a6", "#ffd0d8"], ["#8a3c08", "#d86a0c", "#ff9c32", "#ffc56e", "#ffe8bc"],
    ["#8a6a04", "#d8ac10", "#ffe14d", "#fff08c", "#fffbd0"], ["#0c6a3a", "#1fae5a", "#58e07a", "#9cf2ae", "#dcffe2"],
    ["#0c5a8a", "#1496d4", "#39d5ff", "#8ce8ff", "#d8faff"], ["#28288a", "#4448d4", "#6f7bff", "#a8b0ff", "#dde0ff"],
    ["#5a188a", "#9438cc", "#c56bff", "#dca6ff", "#f4e2ff"]
  ];
  const frost = ["#3a3858", "#4d4b70", "#636188", "#7d7ba4", "#a3a1c6"];
  const base = bake(() => {
    part(K, () => {
      rect(16, 14, 132, 126, grad(16, 14, 148, 140, ["#4a4668", "#3c3858", "#2e2b45", "#242136"], 0.4));
      rect(16, 140, 132, 11, grad(0, 140, 0, 151, ["#242136", "#171524", "#0f0d1a"], 0.5));
    }, 2);
    rect(17, 14, 130, 2, "#8a86ac");
    rect(16, 16, 2, 122, "#6a668c");
    rect(145, 18, 2, 120, "#1c1a2c");
    rect(18, 137, 128, 2, "#5a5678");
    for (let x = 24; x < 142; x += 5) rect(x, 144, 3, 3, x % 15 === 4 ? "#39d5ff" : "#2e2b45");
    for (const [x, y] of [[22, 20], [141, 20], [22, 133], [141, 133]]) {
      oval(x, y, 3, 3, ball(x, y, 4, 4, ["#3a3850", "#77749a", "#c8c6e8"]));
      line(x - 1, y + 1, x + 1, y - 1, "#242136");
    }
  });
  return f => {
    stamp(base);
    const t = (f + 5) % 32, half = t < 16, age = t % 16;
    const ox = half ? 1 : 2, oy = half ? 2 : 1;
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        const x = 27 + i * 29, y = 23 + j * 28;
        const d = Math.hypot(i - ox, j - oy), w = age * 0.3;
        const lit = age < 13 && Math.abs(d - w) < 0.7;
        const after = !lit && age < 15 && d < w && w - d < 1.4;
        const h = ramps[(Math.round(d * 2) + (half ? 0 : 3)) % 7];
        const s = lit && Math.abs(d - w) < 0.35 ? 2 : 0;
        rect(x - 1, y - 1, 26, 26, "#141222");
        rect(x, y + 25, 24, 1, "#6a668c");
        if (lit) {
          rect(x - 3, y + 1, 30, 22, mix(null, h[0], 0.4));
          rect(x + 1, y - 3, 22, 30, mix(null, h[0], 0.4));
          rect(x - 1, y - 1, 26, 26, "#141222");
        }
        const top = y + s;
        const cs = lit ? h : frost;
        rect(x + 2, top, 20, 23 - s, cs[1]);
        rect(x, top + 2, 24, 19 - s, cs[1]);
        rect(x + 1, top + 1, 22, 21 - s, grad(x, top, x + 24, top + 23, [cs[3], cs[2], cs[2], cs[1]], 0.5));
        if (after) rect(x + 4, top + 6, 16, 12, mix(null, h[2], 0.45));
        rect(x + 3, top + 1, 18, 1, cs[4]);
        rect(x + 1, top + 3, 1, 15 - s, cs[4]);
        rect(x + 4, y + 21, 17, 1, cs[0]);
        if (lit) {
          oval(x + 12, top + 11, 8, 7, ball(x + 12, top + 11, 9, 8, [h[2], h[3], h[4]]));
          oval(x + 12, top + 11, 3, 2.4, "#ffffff");
        }
        rect(x + 4, top + 4, 7, 2, lit ? "#ffffff" : cs[4]);
        rect(x + 4, top + 6, 2, 3, lit ? "#ffffff" : cs[4]);
        px(x + 19, top + 18 - s, cs[4]);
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
return midi_pad_grid_hi;
},
function(){
const water_refill_station_hi = (() => {
// Pixel Grove s1 6101-6125　#6102 マイボトル給水スタンド　12fps
const N = 164;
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const steel = ["#eef8ff", "#ffffff", "#e2eef9", "#cbdcec", "#b4c8de", "#9db2cc", "#8499b6", "#6b809f", "#566a8a", "#7b93b4"];
  const out = "#1c2a48";
  const base = bake(() => {
    part(out, () => {
      oval(82, 34, 36, 17, ball(70, 30, 52, 34, ["#6b809f", "#8499b6", "#b4c8de", "#e2eef9", "#ffffff"], 0.35));
      rect(46, 34, 73, 105, bands(82, 37, steel, 0.35));
      oval(82, 141, 44, 8, bands(82, 45, steel.slice(3), 0.4));
    }, 2);
    rect(46, 36, 73, 18, bands(82, 37, ["#7ff0ff", "#d8fdff", "#8cebf8", "#4fd4e8", "#2fb8d8", "#2399c0", "#1a7aa2", "#2a92b4"], 0.35));
    rect(46, 54, 73, 2, "#155a80");
    rect(46, 35, 73, 1, "#eaffff");
    part("#0c4a70", () => {
      poly([[82, 19], [91, 33], [89, 39], [85, 42], [79, 42], [75, 39], [73, 33]], ball(80, 33, 12, 14, ["#1670a8", "#1c90c4", "#48bce4", "#a8ecff"]));
    });
    line(77, 33, 79, 28, "#eaffff", 2);
    part(out, () => rect(54, 60, 57, 72, grad(54, 60, 90, 132, ["#2c4268", "#223456", "#1a2844", "#131e36"], 0.5)), 1);
    rect(55, 60, 55, 3, "#0b1224");
    rect(55, 63, 4, 68, "#3a527c");
    rect(106, 63, 4, 68, "#101a30");
    line(62, 66, 62, 122, "#3a527c");
    part(out, () => {
      rect(70, 60, 25, 8, bands(82, 13, steel, 0.3));
      rect(77, 68, 11, 5, bands(82, 6, steel, 0.3));
    });
    part(out, () => rect(54, 126, 57, 7, grad(0, 126, 0, 133, ["#e2eef9", "#9db2cc", "#6b809f"], 0.3)));
    for (let x = 58; x < 108; x += 6) rect(x, 128, 3, 4, "#2a3854");
    for (let k = 0; k < 3; k++) {
      oval(51, 78 + k * 12, 2.4, 2.4, k === 1 ? "#48bce4" : "#6b809f");
      px(50, 77 + k * 12, "#ffffff");
    }
    for (let x = 50; x < 116; x += 2) if (hash(x, 7) > 0.6) rect(x, 134, 1, 3, "#cbdcec");
  });
  return f => {
    stamp(base);
    const t = f % 24;
    const lv = 104 + Math.round(2.6 * Math.sin(t * TAU / 24));
    part("#173a62", () => {
      rect(76, 87, 13, 10, "#bfe6ff");
      poly([[76, 93], [89, 93], [99, 101], [100, 124], [97, 126], [68, 126], [65, 124], [66, 101]], grad(65, 0, 100, 0, ["#9cd0f4", "#dff4ff", "#bfe6ff", "#a8d8f8", "#8cc4ee", "#6ca8dc"], 0.3));
    });
    part("#173a62", () => rect(74, 84, 17, 4, bands(82, 9, ["#ffb04a", "#ffd89a", "#f08c1c", "#c86408"])));
    for (let y = lv; y < 124; y++) {
      for (let x = 68; x < 98; x++) {
        const u = (x - 68) / 30, k = (y - lv) / (124 - lv);
        px(x, y, pick(["#8ce8ff", "#48ccf4", "#2aaee4", "#1c8ecc", "#1872b0", "#145a94"], u * 2.6 + k * 3 + (bay(x, y) - 0.5) * 0.6));
      }
    }
    for (let x = 68; x < 98; x++) {
      const y = lv + Math.round(1.6 * Math.sin(x * 0.4 + t * TAU / 8));
      px(x, y - 1, "#ffffff");
      px(x, y, "#c8f6ff");
      px(x, y + 1, "#8ce8ff");
    }
    for (let k = 0; k < 7; k++) {
      const p = ((t + k * 24 / 7) % 24) / 24;
      const x = 72 + (k * 13) % 22 + Math.sin(p * 9 + k) * 2, y = 122 - p * (122 - lv - 3);
      oval(x, y, 1, 1, "#aef0ff");
      px(x - 1, y - 1, "#ffffff");
    }
    line(69, 103, 69, 121, "#ffffff", 2);
    line(70, 100, 74, 96, "#ffffff");
    line(95, 106, 95, 116, "#dff4ff", 2);
    for (let y = 73; y < lv; y++) {
      const wob = Math.round(Math.sin(y * 0.3 - t * TAU / 8) * 0.7);
      const s = (y - t * 3 + 240) % 12;
      const set = ["#48ccf4", "#8ce8ff", "#ffffff", "#c8f6ff", "#8ce8ff", "#2aaee4"];
      for (let i = 0; i < 6; i++) px(80 + i + wob, y, s < 3 && i > 0 && i < 5 ? "#ffffff" : s > 8 && i === 3 ? "#2aaee4" : set[i]);
    }
    for (let k = 0; k < 9; k++) {
      const p = ((t + k * 8 / 3) % 12) / 12, side = k % 2 ? 1 : -1;
      const x = 82 + side * (5 + p * (10 + k * 2)), y = lv - 4 - (24 + k) * p + 30 * p * p;
      if (p < 0.55) {
        oval(x, y, 1.4, 2, "#8ce8ff");
        px(x, y - 1, "#ffffff");
      } else px(x, y, "#c8f6ff");
    }
    const q = t % 12;
    if (q < 8) spark(108, 68, q < 2 || q > 5 ? 3 : 7, "#bff4ff", "#ffffff");
    if (t > 11 && t < 21) spark(52, 108, t > 13 && t < 19 ? 6 : 3, "#ffffff", "#ffffff");
    for (let y = 66; y < 118; y++) if (y % 9 < 6) px(108 - ((y - 66) >> 3), y, mix(null, "#8cc4ee", 0.5));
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
return water_refill_station_hi;
},
function(){
const bioluminescent_bay_hi = (() => {
// Pixel Grove s1 6101-6125　#6103 青く光る夜の入り江　12fps
const N = 164;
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const inside = (x, y) => {
    const dx = Math.max(0, 30 - x, x - 134), dy = Math.max(0, 36 - y, y - 128);
    return dx * dx + dy * dy <= 196;
  };
  const sky = ["#07071c", "#0a0b26", "#0e1032", "#131740", "#1a2050", "#232c64", "#2e3a7a"];
  const sea = ["#2c4278", "#203566", "#182b56", "#122448", "#0e1e3e", "#0b1833"];
  const sand = ["#1c1830", "#251f3c", "#2f2848", "#3b3256", "#483d64"];
  const still = bake(() => {
    for (let y = 18; y < 147; y++) {
      for (let x = 16; x < 149; x++) {
        if (!inside(x, y)) continue;
        const neb = Math.max(0, 1 - Math.abs(y - 30 - (x - 16) * 0.22) / 15);
        let c = y < 76 ? pick(sky, (y - 18) / 58 * 7 + (bay(x, y) - 0.5)) : pick(sea, (y - 76) / 45 * 6 + (bay(x, y) - 0.5));
        if (y < 66 && neb > 0.25 && hash(x, y) < neb * 0.14) c = hash(y, x) < 0.5 ? "#5a5aa8" : "#8a70b8";
        if (y < 72 && hash(x, y) > 0.992) c = hash(y, x) < 0.3 ? "#ffffff" : "#8c9cd8";
        px(x, y, c);
      }
    }
    oval(122, 42, 11, 11, ball(118, 38, 16, 16, ["#d8c890", "#f2e6b4", "#fff8da", "#ffffff"]));
    oval(116, 38, 10, 10, (x, y) => pick(sky, (y - 18) / 58 * 7));
    poly([[100, 76], [108, 70], [118, 66], [126, 68], [134, 72], [142, 67], [150, 69], [150, 77], [100, 77]], "#090a1c");
    trail([[108, 69], [118, 66], [126, 68], [134, 72], [142, 67], [148, 69]], "#38447c");
    for (let x = 16; x < 149; x++) if (inside(x, 76)) px(x, 76, "#4a5ca0");
    for (let y = 78; y < 104; y += 2) {
      const w = (y - 76) * 0.35;
      for (let x = Math.round(118 - w); x <= 118 + w; x++) if (hash(x, y) > 0.62) px(x, y, hash(y, x) > 0.5 ? "#c8d0a8" : "#6c80a8");
    }
  });
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    stamp(still);
    for (let x = 16; x < 149; x++) {
      const shore = 112 - (x - 82) * 0.2 + 5 * Math.sin(x * 0.068 + 1) + 7 * Math.sin(ph) * (0.75 + 0.25 * Math.sin(x * 0.047));
      const w2 = 89 + Math.sin(x * 0.105) * 3 + Math.sin(x * 0.31) + ((t % 16) / 16) * 14;
      const scallop = 2.5 + 2 * Math.abs(Math.sin(x * 0.19 + ph)) + hash(x, 3) * 1.6;
      for (let y = 77; y < 147; y++) {
        if (!inside(x, y)) continue;
        const d = shore - y;
        let c = null;
        if (d > 0) {
          const s = Math.sin(y * 0.85 - ph * 2 + Math.sin(x * 0.1) * 2.6);
          if (s > 0.9 && Math.sin(x * 0.17 + y * 0.4) > 0.1) c = d < 30 ? "#2a7aa0" : "#3c5a94";
          const dd = y - w2;
          if (Math.sin(x * 0.12 + 2) > -0.35) {
            if (dd > -1 && dd < 1) c = bay(x, y) < 0.6 ? "#8ff8ff" : "#2ad9e8";
            else if (dd > -4 && dd <= -1 && bay(x, y) < (dd + 4) / 4) c = "#17a0c8";
            else if (dd >= 1 && dd < 3) c = "#0a1630";
          }
          if (d < scallop) c = d < 1.4 ? "#ffffff" : "#bffcff";
          else if (d < scallop + 2.5) c = "#48ecfa";
          else if (d < scallop + 6) c = bay(x, y) < 0.7 ? "#18c0e0" : "#48ecfa";
          else if (d < scallop + 11 && bay(x, y) < (scallop + 11 - d) / 6) c = "#1486b4";
          else if (d < scallop + 16 && bay(x, y) < 0.2) c = "#12648c";
          if (d > 3 && d < 14 && hash(x + t % 8 * 31, y) > 0.975) c = "#ffffff";
        } else {
          const e = -d;
          c = pick(sand, e / 22 * 4 + (bay(x, y) - 0.5) + hash(x, y) * 1.2);
          if (e < 1.5) c = "#8ff8ff";
          else if (e < 3.5) c = "#27d3ea";
          else if (e < 7 && bay(x, y) < (7 - e) / 5) c = "#1a7c9c";
          else if (e < 14 && hash(x, y) > 0.955) c = Math.sin(ph + hash(y, x) * 7) > 0.2 ? "#8ff8ff" : "#1f8fb4";
        }
        if (c) px(x, y, c);
      }
    }
    for (const [x, y, lag] of [[28, 32, 0], [46, 26, 9], [62, 44, 17], [80, 28, 4], [99, 38, 23], [134, 56, 13], [36, 60, 27], [90, 56, 30], [55, 66, 7], [142, 34, 19]]) {
      const s = (t + lag) % 32;
      if (s < 4) spark(x, y, s === 1 || s === 2 ? 4 : 2, "#8c9cd8", "#ffffff");
      else {
        px(x, y, "#ffffff");
        if (s < 22) spark(x, y, 1, "#6c7cc0", "#ffffff");
      }
    }
    for (const [x0, lag] of [[42, 0], [69, 11], [100, 21], [124, 5]]) {
      const p = ((t + lag) % 32) / 16;
      if (p >= 1) continue;
      const sy = 110 - (x0 - 82) * 0.2;
      for (let k = -4; k <= 4; k++) {
        const x = x0 + k * (1.4 + p * 3.6) + hash(k + 9, x0) * 3;
        const y = sy - 3 - (16 + hash(k + 20, x0) * 16) * Math.sin(p * Math.PI) + Math.abs(k) * 2;
        oval(x, y, p < 0.4 ? 1 : 0, p < 0.4 ? 1 : 0, p < 0.6 ? "#bffcff" : "#27d3ea");
        if (p < 0.5) px(x, y - 1, "#ffffff");
      }
    }
    edge("#05051a", 2);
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
return bioluminescent_bay_hi;
},
function(){
const crystal_bridge_hi = (() => {
// Pixel Grove s1 6101-6125　#6104 透き通る水晶の架け橋　12fps
const N = 164;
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const V = ["#3c2272", "#5a3a9c", "#7a50c0", "#9b6be0", "#b890f2", "#dcc4ff", "#f6eeff"];
  const A = ["#10486c", "#1c6e94", "#2a96ba", "#45bcd8", "#76dcea", "#b4f4fa", "#eaffff"];
  const P = (a, r) => [82 + r * Math.cos(a), 126 + r * 0.92 * Math.sin(a)];
  const a0 = Math.PI * 1.07, a1 = Math.PI * 1.93, seg = (a1 - a0) / 7;
  const gem = (x, y, w, h, c, lean) => part("#1c1040", () => {
    const tip = [x + lean, y - h], sl = [x - w + lean * 0.75, y - h + w * 1.4], sr = [x + w + lean * 0.75, y - h + w * 1.4], mid = [x - w * 0.15 + lean * 0.6, y - h + w * 1.9];
    poly([[x - w, y], sl, mid, [x - w * 0.15, y]], grad(x, y - h, x, y, [c[5], c[4], c[3], c[2]], 0.5));
    poly([[x - w * 0.15, y], mid, sr, [x + w, y]], grad(x, y - h, x, y, [c[3], c[2], c[1], c[0]], 0.5));
    poly([sl, tip, mid], c[5]);
    poly([mid, tip, sr], c[3]);
    line(x - w * 0.15, y - 1, ...mid, c[6]);
    line(...mid, ...tip, c[6]);
    line(x - w + 2, y - 3, sl[0] + 2, sl[1] + 3, c[5]);
    line(x + w - 2, y - 5, x + w - 2 + lean * 0.5, y - h * 0.5, c[4]);
  });
  const base = bake(() => {
    for (let k = 1; k < 7; k++) {
      const [x, y] = P(a0 + seg * k, 68);
      gem(x, y - 2, k % 2 ? 6 : 4, k % 2 ? 25 : 17, k % 2 ? A : V, (k - 3.5) * 2);
    }
    for (let k = 0; k < 7; k++) {
      const c = k % 2 ? A : V, a = a0 + seg * k, b = a + seg, m = (a + b) / 2;
      part("#1c1040", () => {
        poly([P(a, 71), P(m, 74), P(b, 71), P(b, 52), P(m, 49), P(a, 52)], c[3]);
        poly([P(a, 71), P(m, 62), P(a, 52)], grad(...P(a, 71), ...P(m, 50), [c[2], c[3], c[4]], 0.6));
        poly([P(b, 71), P(m, 62), P(b, 52)], grad(...P(b, 52), ...P(m, 72), [c[3], c[2], c[1]], 0.6));
        poly([P(a, 71), P(m, 74), P(b, 71), P(m, 62)], c[4]);
        poly([P(a, 52), P(m, 62), P(b, 52), P(m, 49)], c[1]);
        trail([P(a, 71), P(m, 62), P(b, 71)], c[5]);
        trail([P(a, 52), P(m, 62), P(b, 52)], c[0]);
        line(...P(m, 62), ...P(m, 73), c[6]);
        line(...P(a + 0.02, 70), ...P(m - 0.01, 73), c[6], 2);
        line(...P(a + 0.03, 56), ...P(a + 0.03, 66), c[5]);
      });
      part("#1c1040", () => {
        poly([P(a + seg * 0.18, 51), P(m, 39), P(m, 51)], c[2]);
        poly([P(m, 51), P(m, 39), P(b - seg * 0.18, 51)], c[0]);
        line(...P(a + seg * 0.28, 50), ...P(m, 41), c[5]);
      });
    }
    gem(27, 143, 9, 46, V, -4);
    gem(137, 143, 9, 46, A, 4);
    gem(39, 145, 6, 27, A, 3);
    gem(125, 145, 6, 27, V, -3);
    gem(20, 146, 4, 20, A, -3);
    gem(144, 146, 4, 20, V, 3);
    for (let x = 18; x < 147; x++) if ((x < 46 || x > 118) && hash(x, 2) > 0.45) rect(x, 146 + (x % 3 === 0 ? 1 : 0), 2, 2, x < 82 ? "#5a3a9c" : "#2a96ba");
  });
  return f => {
    stamp(base);
    const t = f % 32, pos = -0.12 + (t / 32) * 1.3;
    for (let i = -18; i <= 0; i++) {
      const u = pos + i * 0.008;
      if (u < 0 || u > 1) continue;
      const [x, y] = P(a0 + (a1 - a0) * u, 62);
      const r = i > -3 ? 3 : i > -9 ? 2 : 1;
      if (i < -12) oval(x, y, r, r, mix(null, "#b4f4fa", 0.6));
      else oval(x, y, r, r, i > -3 ? "#ffffff" : i > -9 ? "#eaffff" : "#b4f4fa");
      if (i === 0) {
        spark(x, y, 10, "#d8fbff", "#ffffff");
        oval(x, y, 3, 3, "#ffffff");
      }
    }
    for (const [x, y, lag] of [[23, 101, 0], [141, 108, 16], [82, 49, 24], [50, 70, 8], [116, 68, 28]]) {
      const s = (t + lag) % 32;
      if (s < 8) spark(x, y, s < 2 || s > 5 ? 2 : s < 3 || s > 4 ? 5 : 8, "#e6d2ff", "#ffffff");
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
return crystal_bridge_hi;
},
function(){
const pleated_hakama_skirt_hi = (() => {
// Pixel Grove s1 6101-6125　#6105 行灯袴の和装スカート　12fps
const N = 164;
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

const paint = (() => {
  const navy = ["#0f1234", "#181d48", "#222960", "#2d3778", "#3a4790", "#4c5ca8", "#6677c0", "#8ea0da"];
  const top = i => 54 + i * 9.5, bot = i => 23 + i * 19.7;
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const wave = i => 4 * Math.sin(i * 1.45 - ph);
    part("#0a0c24", () => {
      for (let i = 0; i < 6; i++) {
        const a = [top(i), 43], b = [top(i + 1), 43];
        const c = [bot(i + 1) + wave(i + 1) * 0.5, 137 + wave(i + 1)], d = [bot(i) + wave(i) * 0.5, 137 + wave(i)];
        const mid = [(c[0] + d[0]) / 2 + 2, (c[1] + d[1]) / 2 + 6];
        const light = 4.6 - i * 0.35;
        const cloth = (x, y) => {
          const u = (x - (a[0] + (d[0] - a[0]) * (y - 43) / 95)) / (10 + (y - 43) * 0.11);
          return pick(navy, light - u * 2.2 - (y < 56 ? 1 : 0) + (y > 120 ? 0.6 : 0) + (bay(x, y) - 0.5) * 0.7 + (((x + y) % 3 === 0) ? -0.35 : 0));
        };
        poly([a, b, c, mid, d], cloth);
        const fold = [d[0] + 9, d[1] + 2];
        poly([a, [a[0] + 3.5, 43], fold, d], grad(a[0], 43, d[0], 137, [navy[4], navy[5], navy[6]], 0.8));
        poly([[b[0] - 3.5, 43], b, c, [c[0] - 7, c[1] + 2]], grad(0, 43, 0, 140, [navy[0], navy[1], navy[2]], 0.8));
        line(a[0], 58, d[0], d[1] - 1, navy[0], 2);
        line(a[0] + 4, 60, fold[0], fold[1] - 3, navy[7]);
        line(d[0] + 2, d[1] - 2, mid[0], mid[1] - 2, navy[7], 2);
        line(mid[0], mid[1] - 2, c[0] - 8, c[1], navy[6]);
        line(d[0] + 3, d[1] - 6, mid[0], mid[1] - 6, navy[1]);
      }
      line(82, 82, 82 + wave(3) * 0.5, 142, navy[0], 3);
      line(80, 90, 80 + wave(3) * 0.5, 138, navy[6]);
    }, 2);
    part("#0a0c24", () => {
      rect(52, 31, 61, 15, grad(52, 31, 52, 46, [navy[6], navy[5], navy[4], navy[3], navy[2]], 0.5));
      rect(52, 31, 61, 1, navy[7]);
      rect(52, 38, 61, 1, navy[1]);
      for (let x = 55; x < 111; x += 4) {
        rect(x, 34, 2, 1, "#ffe09a");
        rect(x + 2, 42, 2, 1, "#c89a4a");
      }
    });
    const sw = Math.sin(ph) * 6;
    const cord = ["#4c5ca8", "#6677c0", "#8ea0da", "#c4d0f8"];
    part("#0a0c24", () => {
      poly([[76, 43], [84, 43], [76 + sw, 86], [69 + sw * 1.2, 92], [66 + sw, 83]], grad(66 + sw, 0, 80, 0, [cord[1], cord[3], cord[2], cord[1]], 0.5));
      line(79, 46, 71 + sw, 83, cord[0]);
      for (let k = 0; k < 3; k++) px(68 + sw * 1.1 + k * 2, 88 - k, "#ffe09a");
    });
    part("#0a0c24", () => {
      poly([[80, 43], [87, 43], [100 + sw, 77], [95 + sw * 1.2, 82], [90 + sw, 80]], grad(84, 0, 100 + sw, 0, [cord[2], cord[1], cord[0]], 0.5));
      line(84, 47, 95 + sw, 76, cord[3]);
    });
    for (const s of [-1, 1]) {
      part("#0a0c24", () => {
        const lift = Math.sin(ph) * 3 * s;
        const Q = (u, v) => [82 + s * u, v + lift * u / 24];
        poly([Q(3, 37), Q(19, 29), Q(26, 30), Q(27, 43), Q(21, 47), Q(3, 43)], grad(...Q(3, 30), ...Q(27, 46), [cord[3], cord[2], cord[1], cord[0]], 0.5));
        poly([Q(9, 38), Q(22, 34), Q(23, 40)], cord[0]);
        line(...Q(5, 37), ...Q(19, 31), "#eef2ff");
      });
    }
    part("#0a0c24", () => {
      rect(76, 34, 13, 13, ball(80, 38, 12, 12, cord, 0.4));
      rect(79, 34, 1, 13, cord[0]);
      rect(85, 34, 1, 13, cord[0]);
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
return pleated_hakama_skirt_hi;
},
function(){
const chamomile_honey_cup_hi = (() => {
// Pixel Grove s1 6101-6125　#6106 カモミール蜂蜜茶　12fps
const N = 164;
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
  const glass = "#3c5a86";
  const tea = ["#8a3c04", "#b05a06", "#d07a0a", "#ea9a14", "#fab82a", "#ffd048", "#ffe47a", "#fff4b8"];
  const china = ["#7c90b8", "#9cb0d4", "#bccde8", "#d8e4f6", "#eef4fd", "#ffffff"];
  const base = bake(() => {
    part("#2c3c60", () => oval(76, 135, 60, 14, grad(30, 122, 120, 150, china.slice().reverse(), 0.4)), 2);
    arc(76, 133, 44, 8, 0.05, 3.1, "#9cb0d4", 2);
    arc(76, 134, 52, 11, 3.5, 6.0, "#ffffff");
    oval(76, 133, 36, 6, "#9cb0d4");
    oval(76, 131, 32, 4, "#7c90b8");
    part(glass, () => arc(116, 95, 24, 23, -1.35, 1.5, "#d5ecff", 8), 1);
    arc(116, 95, 24, 23, -1.0, 1.2, "#a8c8ee", 2);
    arc(116, 95, 26, 25, -1.1, 0.2, "#ffffff", 2);
    part(glass, () => {
      poly([[31, 76], [122, 76], [116, 108], [103, 128], [50, 128], [37, 108]], bands(76.5, 46, ["#d8ecff", "#ffffff", "#cfe6fc", "#bcd8f6", "#cfe6fc", "#a8c8ee", "#e4f2ff"], 0.4));
      oval(76.5, 126, 27, 6, "#a8c8ee");
      oval(76.5, 76, 45.5, 13, "#eef8ff");
    }, 2);
    poly([[37, 86], [116, 86], [111, 108], [99, 123], [54, 123], [42, 108]], (x, y) => {
      const u = (x - 76.5) / 40, k = (y - 86) / 37;
      let v = 5.6 - Math.abs(u + 0.25) * 2.6 - k * 2.4;
      if (u > 0.72) v += 1.4;
      return pick(tea, v + (bay(x, y) - 0.5) * 0.8);
    });
    oval(76.5, 122, 22, 4, tea[5]);
    oval(76.5, 123, 14, 2, tea[6]);
    oval(76.5, 80, 41, 10, "#c6dcf8");
    oval(76.5, 82, 39, 9, ball(70, 80, 50, 14, [tea[3], tea[4], tea[5], tea[6]], 0.6));
    arc(76.5, 82, 36, 8, 0.3, 2.9, tea[7]);
    arc(76.5, 82, 33, 7, 3.5, 5.9, tea[3]);
    arc(76.5, 76, 43, 11.5, 0.05, 3.09, "#ffffff");
    arc(76.5, 76, 44, 12, 3.3, 6.1, "#ffffff");
    line(41, 90, 47, 112, "#ffffff", 4);
    line(48, 116, 51, 119, "#ffffff", 3);
    line(108, 90, 103, 110, "#fff4b8", 2);
    line(112, 92, 108, 106, "#ffffff");
    for (const [x, y] of [[58, 104], [88, 112], [72, 96], [96, 99]]) {
      px(x, y, tea[7]);
      arc(x, y, 1.4, 1.4, 0, TAU, tea[6]);
    }
  });
  return f => {
    stamp(base);
    const t = f % 32;
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 + t * TAU / 32 / 5;
      part("#a87c28", () => {
        const c = Math.cos(a), s = Math.sin(a);
        const Q = (u, v) => [75 + c * u - s * v, 81 + (s * u + c * v) * 0.45];
        poly([Q(3, -2), Q(10, -4), Q(16, -2), Q(17, 1), Q(12, 4), Q(3, 2)], s < 0 ? "#dfe6f8" : "#ffffff");
        line(...Q(5, 0), ...Q(14, 0), "#c8d2ec");
      });
    }
    part("#8a4c04", () => oval(75, 79, 6, 4, ball(73, 77, 8, 6, ["#c86c04", "#f09c0c", "#ffc828", "#ffee80"])));
    for (let k = 0; k < 7; k++) px(72 + (k * 3) % 8, 77 + (k * 5) % 5, "#a85804");
    for (const [x0, lag, h] of [[60, 0, 52], [92, 16, 45], [77, 8, 30]]) {
      for (let j = 0; j < h; j++) {
        const p = j / h, x = x0 + Math.sin(p * 7 - t * TAU / 16 + lag) * (2 + p * 6);
        const y = 62 - j;
        const w = p < 0.15 || p > 0.85 ? 1 : p < 0.3 || p > 0.65 ? 2 : 3;
        for (let i = 0; i < w + 2; i++) {
          const c = i === 0 || i === w + 1 ? mix(null, "#9cb4e0", 0.5) : p > 0.7 ? mix(null, "#eef4ff", 0.7) : "#ffffff";
          px(x + i, y, c);
        }
      }
    }
    if (t < 10) spark(114, 66, t < 3 || t > 6 ? 4 : 8, "#ffe47a", "#ffffff");
    if (t > 15 && t < 25) spark(38, 68, t < 18 || t > 22 ? 2 : 5, "#cfe6fc", "#ffffff");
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
return chamomile_honey_cup_hi;
},
function(){
const wind_up_chattering_teeth_hi = (() => {
// Pixel Grove s1 6101-6125　#6107 ぜんまいカタカタロボット犬　12fps
const N = 164;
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
  const tin = ["#12285a", "#1d3f7c", "#27559c", "#336fbe", "#428cda", "#5ca8ee", "#84c6fc", "#b4e0ff", "#e8f7ff"];
  const brass = ["#7a4a08", "#a86c10", "#d0981c", "#f0c038", "#ffdf70", "#fff5b8"];
  const out = "#0c1634";
  return f => {
    const t = f % 24;
    const hop = Math.abs(Math.sin(t * Math.PI / 12));
    const dy = -Math.round(hop * 9), step = Math.round(Math.sin(t * TAU / 12) * 4);
    const short = Math.round(hop * 3);
    const leg = (x, s, d) => {
      part(out, () => rect(x + s, 116 + dy, 15, 18 - short, bands(x + s + 7, 8, tin.slice(1 + d, 6 + d), 0.4)));
      part(out, () => oval(x + s + 8, 134 + dy * 0.6, 11, 6, ball(x + s + 5, 131 + dy, 14, 9, tin.slice(2 + d, 7 + d), 0.4)));
      px(x + s + 7, 120 + dy, tin[8]);
    };
    leg(59, -step, -1);
    leg(101, step, -1);
    const wag = Math.sin(t * TAU / 8);
    part(out, () => line(40, 94 + dy, 25 + wag * 5, 70 + dy + Math.abs(wag) * 4, tin[4], 9));
    line(39, 92 + dy, 26 + wag * 5, 72 + dy + Math.abs(wag) * 4, tin[6], 2);
    part(out, () => oval(25 + wag * 5, 67 + dy + Math.abs(wag) * 4, 7, 7, ball(25 + wag * 5, 67 + dy, 8, 8, brass, 0.4)));
    const kw = Math.cos(t * TAU / 8);
    part("#3c2404", () => {
      rect(64, 55 + dy, 8, 20, bands(68, 4, brass, 0.4));
      for (const s of [-1, 1]) {
        const cx = 68 + s * kw * 13, rx = Math.max(2, Math.abs(kw) * 11);
        oval(cx, 47 + dy, rx, 10, ball(cx - 3, 43 + dy, 16, 15, brass, 0.4));
        oval(cx, 47 + dy, Math.max(0.5, Math.abs(kw) * 4.6), 4, brass[0]);
        px(cx - rx * 0.5, 41 + dy, "#ffffff");
      }
      oval(68, 57 + dy, 5, 3, brass[3]);
    });
    part(out, () => oval(74, 98 + dy, 38, 29, ball(70, 92 + dy, 46, 38, tin, 0.4)), 2);
    arc(74, 98 + dy, 23, 27, -1.5, 1.6, tin[1]);
    arc(74, 98 + dy, 25, 28, -1.4, 1.5, tin[7]);
    arc(74, 98 + dy, 34, 25, 0.7, 2.6, tin[6]);
    for (const [x, y] of [[49, 90], [56, 114], [92, 114], [95, 84], [72, 123]]) {
      oval(x, y + dy, 2.4, 2.4, ball(x, y + dy, 3, 3, [tin[1], tin[5], tin[8]]));
    }
    part(out, () => {
      oval(63, 100 + dy, 9, 9, "#ffd860");
      spark(63, 100 + dy, 6, "#e8364a");
      oval(63, 100 + dy, 3, 3, "#ffffff");
    });
    leg(45, step, 1);
    leg(87, -step, 1);
    part(out, () => oval(111, 71 + dy, 29, 27, ball(105, 63 + dy, 38, 36, tin, 0.4)), 2);
    part(out, () => oval(132, 80 + dy, 15, 11, ball(128, 75 + dy, 21, 17, ["#8ba0c6", "#b4c6e6", "#d8e4f8", "#eef4ff", "#ffffff"], 0.4)));
    part(out, () => oval(141, 75 + dy, 6, 4.4, ball(139, 73 + dy, 8, 6, ["#140c20", "#2c2040", "#55486c"])));
    rect(138, 72 + dy, 3, 2, "#c8c4e0");
    trail([[123, 86 + dy], [129, 88 + dy], [137, 85 + dy]], out, 2);
    if (t % 12 < 6) part(out, () => {
      rect(126, 89 + dy, 8, 7, "#ff6a7c");
      rect(130, 89 + dy, 1, 6, "#c82c48");
    });
    oval(120, 62 + dy, 6.4, 8, "#140c20");
    oval(119, 59 + dy, 2.4, 2.4, "#ffffff");
    px(122, 66 + dy, "#84c6fc");
    arc(120, 50 + dy, 7, 4, 3.7, 5.7, tin[1], 2);
    oval(116, 77 + dy, 5, 2.4, "#ff9ab0");
    part(out, () => {
      poly([[90, 48 + dy], [103, 45 + dy], [102, 72 + dy + wag * 2], [93, 87 + dy + wag * 2], [83, 73 + dy + wag * 2]], grad(83, 0, 103, 0, [tin[3], tin[4], tin[2], tin[1]], 0.5));
      line(93, 52 + dy, 89, 73 + dy + wag * 2, tin[6], 2);
    });
    if (t < 4 || (t >= 12 && t < 16)) {
      line(26, 139, 40, 139, "#8ba0c6", 2);
      line(124, 141, 140, 141, "#8ba0c6", 2);
      line(32, 144, 37, 144, "#b4c6e6");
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
return wind_up_chattering_teeth_hi;
},
function(){
const bmx_flatland_spin_hi = (() => {
// Pixel Grove s1 6101-6125　#6108 BMXの片輪スピン技　12fps
const N = 164;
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
  const paint = ["#6a0c1c", "#b4142c", "#e83838", "#ff6a48", "#ffb090"];
  const chrome = ["#3c465c", "#66728c", "#9aa8c4", "#ccd8ee", "#ffffff"];
  const jeans = ["#18224a", "#24346c", "#34488c", "#4a64ac", "#6c88cc"];
  const shirt = ["#8a5204", "#c87c08", "#f0a814", "#ffd03a", "#fff08c"];
  const skin = ["#a8604a", "#d98f6e", "#f6bd97", "#ffd9bc"];
  const out = "#140c20";
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const c = Math.cos(a), s = Math.sin(a);
    const X = v => 82 + v * c;
    const limb = (pts, w, cs) => part(out, () => {
      trail(pts, cs[1], w);
      trail(pts.map(p => [p[0] - w * 0.12, p[1] - w * 0.12]), cs[2], Math.max(1, w - 4));
      trail(pts.map(p => [p[0] - w * 0.25, p[1] - w * 0.25]), cs[3], 1);
    });
    const tyre = (x, y, rx, r) => {
      if (rx > 4) {
        part(out, () => arc(x, y, rx, r, 0, TAU, "#2c2838", 6));
        arc(x, y, rx + 1, r + 1, 3.4, 4.8, "#6a6488");
        for (let k = 0; k < 24; k++) {
          const b = k * TAU / 24 + a * 3;
          px(x + Math.cos(b) * (rx + 2), y + Math.sin(b) * (r + 2), "#55506c");
        }
        arc(x, y, rx - 4, r - 4, 0, TAU, chrome[2], 2);
        arc(x, y, rx - 4, r - 4, 3.3, 4.9, chrome[4]);
        for (let k = 0; k < 8; k++) {
          const b = k * TAU / 16 + a * 3;
          line(x - Math.cos(b) * (rx - 5), y - Math.sin(b) * (r - 5), x + Math.cos(b) * (rx - 5), y + Math.sin(b) * (r - 5), k % 2 ? chrome[1] : chrome[2]);
        }
      } else {
        part(out, () => rect(x - 3, y - r - 2, 7, r * 2 + 5, bands(x, 4, ["#4c4668", "#2c2838", "#1c1828"])));
        for (let k = -r; k < r; k += 5) rect(x - 1, y + k + (t % 5), 3, 2, "#55506c");
      }
      part(out, () => oval(x, y, 4, 4, ball(x - 1, y - 1, 6, 6, chrome, 0.3)));
    };
    const rear = () => {
      tyre(X(-46), 117, Math.max(3, 22 * Math.abs(c)), 22);
      limb([[X(-46), 117], [X(-22), 88], [X(-2), 92], [X(-17), 119], [X(-46), 117]], 6, paint);
      limb([[X(-17), 119], [X(-24), 82]], 5, paint);
      part(out, () => line(X(-30), 80, X(-15), 80, "#2c2838", 5));
      part(out, () => oval(X(-17), 119, 6, 6, ball(X(-17) - 1, 117, 8, 8, chrome, 0.3)));
      oval(X(-17), 119, 2, 2, "#2c2838");
      line(X(-17), 119, X(-17) + Math.cos(a * 2) * 9, 119 + Math.sin(a * 2) * 9, chrome[3], 2);
    };
    arc(82, 143, 54, 8, a + 0.5, a + 2.4, "#8ba6d8", 2);
    arc(82, 143, 54, 8, a + 3.6, a + 5.5, "#8ba6d8", 2);
    arc(82, 143, 42, 5, a + 1.0, a + 2.0, "#b4c8ee");
    if (s <= 0) rear();
    tyre(82, 117, 7 + 20 * Math.abs(c), 27);
    limb([[82, 117], [X(7), 82], [X(4), 72]], 6, chrome);
    limb([[X(-5), 69], [X(18), 69]], 5, chrome);
    limb([[X(-2), 92], [X(7), 82]], 6, paint);
    part(out, () => oval(X(18), 69, 2, 4, "#2c2838"));
    part(out, () => rect(X(10) - 3, 116, 7, 3, chrome[2]));
    if (s > 0) rear();
    const d = c >= 0 ? 1 : -1, lean = Math.round(Math.sin(a * 2) * 2);
    const hx = 82 - 7 * c + lean, hy = 31;
    limb([[82 - 7 * c, 74], [82 - 17 * c, 91], [82 - 5 * c, 113]], 10, jeans);
    limb([[82 - 2 * c, 74], [82 + 12 * c, 91], [82 + 8 * c, 110]], 11, jeans);
    for (const [u, v] of [[-5, 114], [8, 111]]) part(out, () => {
      rect(82 + u * c - 7, v, 14, 6, "#eef2ff");
      rect(82 + u * c - 7, v + 4, 14, 2, "#8ba0c6");
      rect(82 + u * c - 3, v + 1, 6, 1, paint[2]);
    });
    limb([[82 - 7 * c, 71], [hx, 51]], 18, shirt);
    line(hx - d * 6, 54, 82 - 8 * c - d * 5, 70, shirt[0], 3);
    part(out, () => rect(82 - 7 * c - 9, 71, 18, 5, jeans[0]));
    limb([[hx + d * 2, 51], [82 + 7 * c, 63], [X(13), 68]], 8, shirt);
    part(out, () => oval(X(15), 68, 4, 4, ball(X(14), 67, 5, 5, skin)));
    part(out, () => rect(hx - 3, 40, 7, 6, skin[1]));
    part(out, () => oval(hx + d * 2, hy + 2, 11, 11, ball(hx - 2, hy - 2, 15, 15, skin, 0.3)));
    part(out, () => {
      oval(hx + d, hy - 5, 13, 9, ball(hx - 4, hy - 9, 18, 13, paint, 0.35));
      line(hx + d * 6, hy - 1, hx + d * 17, hy, paint[1], 3);
    });
    arc(hx + d, hy - 4, 8, 6, 3.6, 4.6, paint[4], 2);
    oval(hx + d * 8, hy + 3, 1.6, 2.4, out);
    px(hx + d * 8 - 1, hy + 2, "#ffffff");
    line(hx + d * 6, hy + 9, hx + d * 10, hy + 8, "#8a3c3c");
    oval(hx + d * 5, hy + 7, 2, 1, "#ff9a8c");
    if (t % 8 < 4) spark(X(t < 12 ? 24 : -58), 138, t % 8 === 1 || t % 8 === 2 ? 7 : 3, "#ffe47a", "#ffffff");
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
return bmx_flatland_spin_hi;
},
function(){
const wooden_nutcracker_ornament_hi = (() => {
// Pixel Grove s1 6101-6125　#6109 ミニくるみ割り飾り　12fps
const N = 164;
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
  const red = ["#560a22", "#841636", "#b81f3c", "#e63244", "#ff6a5c", "#ffa890"];
  const gold = ["#6a3c04", "#9c6208", "#e09a12", "#ffd03a", "#fff3a0"];
  const skin = ["#b06a50", "#d9996f", "#f6bd97", "#ffd9bc", "#ffece0"];
  const white = ["#9ca0c8", "#c8cce8", "#e8eaf8", "#ffffff"];
  const out = "#1c0c1c";
  return f => {
    const t = f % 24;
    const open = Math.round(4.5 - 4.5 * Math.cos(t * TAU / 12));
    part(gold[0], () => arc(82, 14, 6, 6, 0, TAU, gold[3], 3), 1);
    px(79, 10, gold[4]);
    line(82, 21, 82, 29, gold[2], 2);
    part(out, () => line(108, 102 - open * 2, 125, 76 + open * 2, "#c98a45", 7));
    line(108, 99 - open * 2, 122, 77 + open * 2, "#f0c27a", 2);
    part(out, () => oval(125, 73 + open * 2, 6, 6, ball(123, 71 + open * 2, 8, 8, ["#6e401e", "#9a5f2c", "#c98a45", "#f0c27a"])));
    part(out, () => {
      rect(60, 34, 45, 26, bands(82, 23, ["#453c60", "#5a5078", "#453c60", "#3a3150", "#2a2240", "#1c1630"], 0.4));
      oval(82, 34, 22, 3, "#6a5c90");
      rect(60, 52, 45, 8, bands(82, 23, [gold[3], gold[4], gold[3], gold[2], gold[1]], 0.3));
      for (let x = 63; x < 103; x += 5) rect(x, 55, 2, 2, gold[0]);
    }, 2);
    part(gold[0], () => oval(82, 41, 8, 8, ball(80, 39, 11, 11, gold, 0.3)));
    spark(82, 41, 5, gold[1], gold[4]);
    part(out, () => oval(82, 27, 6, 6, ball(80, 25, 8, 8, red, 0.3)));
    for (const [x, d] of [[54, 0], [98, 1]]) {
      part(out, () => {
        rect(x, 92, 13, 30, bands(x + 6, 7, [red[3], red[2], red[1]].map((c, i) => d ? red[Math.max(0, 2 - i)] : c), 0.4));
        rect(x, 116, 13, 4, gold[2]);
        rect(x, 117, 13, 1, gold[4]);
      });
      part(out, () => oval(x + 6, 127, 6, 6, ball(x + 4, 125, 9, 9, skin)));
    }
    part(out, () => {
      rect(67, 90, 31, 32, bands(82, 16, [red[3], red[4], red[3], red[2], red[2], red[1]], 0.4));
      for (let y = 95; y < 113; y += 7) {
        rect(72, y, 21, 2, gold[2]);
        rect(72, y, 21, 1, gold[3]);
        oval(75, y + 1, 2, 2, gold[3]);
        oval(89, y + 1, 2, 2, gold[3]);
        px(74, y, gold[4]);
        px(88, y, gold[4]);
      }
      rect(67, 113, 31, 8, "#2a2240");
      rect(67, 113, 31, 1, "#6a5c90");
      rect(77, 112, 11, 10, gold[2]);
      rect(79, 114, 7, 6, "#2a2240");
      rect(77, 112, 11, 1, gold[4]);
    }, 2);
    for (const x of [65, 100]) part(out, () => {
      oval(x, 93, 10, 5, ball(x - 3, 91, 14, 8, gold, 0.3));
      for (let k = -8; k <= 8; k += 3) rect(x + k, 96, 2, 5, k < 0 ? gold[3] : gold[2]);
    });
    part(out, () => {
      for (const [x, d] of [[69, 0], [84, 1]]) {
        rect(x, 122, 12, 18, bands(x + 6, 6, d ? ["#34488c", "#24346c", "#18224a"] : ["#6c88cc", "#4a64ac", "#34488c"], 0.4));
        rect(x + (d ? 9 : 2), 122, 1, 16, gold[2]);
      }
      rect(65, 138, 17, 10, grad(0, 138, 0, 148, ["#55486c", "#2a2240", "#140c20"]));
      rect(83, 138, 17, 10, grad(0, 138, 0, 148, ["#453c60", "#2a2240", "#140c20"]));
      rect(68, 140, 6, 2, "#c8c4e0");
      rect(86, 140, 6, 2, "#8a86ac");
    }, 2);
    part(out, () => {
      rect(63, 60, 39, 20, bands(82, 20, [skin[3], skin[4], skin[3], skin[2], skin[2], skin[1]], 0.4));
      rect(59, 63, 4, 18, white[2]);
      rect(102, 63, 4, 18, white[1]);
      for (let y = 65; y < 80; y += 4) {
        line(59, y, 62, y + 3, white[0]);
        line(102, y, 105, y + 3, white[0]);
      }
    });
    for (const x of [72, 90]) {
      oval(x, 68, 3, 3.4, "#24346c");
      oval(x, 68, 1.6, 2, "#0c0c20");
      px(x - 1, 66, "#ffffff");
      line(x - 5, 63, x + 4, 62, white[3], 2);
      line(x - 5, 65, x + 3, 64, white[0]);
    }
    part("#8a3c2c", () => poly([[80, 68], [85, 68], [88, 76], [77, 76]], ball(80, 71, 8, 8, ["#d8604c", "#e8826a", "#ffb098"])), 1);
    oval(68, 75, 4.4, 2.4, "#ff8a80");
    oval(96, 75, 4.4, 2.4, "#ee7068");
    rect(71, 80, 23, open + 2, "#3c0c1c");
    if (open > 4) rect(76, 82 + open - 3, 13, 3, "#c83c54");
    part(out, () => {
      rect(66, 83 + open, 33, 9, bands(82, 17, [skin[3], skin[2], skin[1]]));
      poly([[66, 86 + open], [99, 86 + open], [94, 95 + open], [82, 98 + open], [71, 95 + open]], bands(82, 17, [white[3], white[3], white[2], white[1], white[0]], 0.5));
      for (let x = 71; x < 96; x += 4) line(x, 88 + open, x + (x < 82 ? 1 : -1), 93 + open, white[0]);
    });
    rect(73, 79, 19, 3, "#ffffff");
    for (let x = 76; x < 92; x += 4) line(x, 79, x, 81, white[0]);
    for (const s of [-1, 1]) part("#4c4c78", () => {
      poly([[82, 76], [82 + s * 10, 75], [82 + s * 18, 81], [82 + s * 14, 82], [82 + s * 7, 80], [82, 80]], s < 0 ? white[3] : white[2]);
      line(82 + s * 3, 78, 82 + s * 13, 79, white[0]);
    }, 1);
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
return wooden_nutcracker_ornament_hi;
},
function(){
const wooden_frog_guiro_hi = (() => {
// Pixel Grove s1 6101-6125　#6110 鳴く木彫りカエルギロ　12fps
const N = 164;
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const wood = ["#3a1a0c", "#5e2f17", "#7e421f", "#9d5a28", "#bc7834", "#d99a4c", "#efbc6c", "#fcdc9c"];
  const out = "#2a1008";
  const carved = (cx, cy, rx, ry, bias = 0) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const ring = Math.sin(Math.hypot((x - cx - 18) * 0.55, y - cy + 30) * 0.75 + Math.sin(x * 0.09) * 1.8);
    return pick(wood, 2.2 + l * 5 + bias + (ring > 0.86 ? -1.1 : ring > 0.6 ? 0.4 : 0) + (bay(x, y) - 0.5) * 0.6);
  };
  const base = bake(() => {
    for (let k = 0; k < 6; k++) {
      const x = 72 + k * 11, u = (x + 4 - 84) / 59, y = 108 - 32 * Math.sqrt(1 - u * u);
      part(out, () => {
        poly([[x - 3, y + 10], [x + 2, y - 10], [x + 8, y - 8], [x + 11, y + 12]], grad(x, y - 10, x + 8, y + 10, [wood[7], wood[6], wood[4], wood[3]], 0.4));
        poly([[x + 6, y - 7], [x + 8, y - 8], [x + 11, y + 12], [x + 6, y + 9]], wood[2]);
        line(x - 1, y + 6, x + 2, y - 8, wood[7]);
      }, 1);
    }
    part(out, () => oval(64, 73, 15, 17, carved(64, 73, 17, 19, -0.8)), 2);
    part(out, () => {
      oval(82, 108, 59, 32, carved(74, 102, 68, 44));
      rect(20, 134, 126, 12, "");
    }, 2);
    part(out, () => oval(39, 77, 18, 18, carved(36, 72, 23, 23, 0.3)), 2);
    for (const [x, y, r] of [[36, 76, 11], [65, 71, 8.5]]) {
      part(out, () => oval(x, y, r, r, ball(x - 2, y - 2, r * 1.6, r * 1.6, ["#d8b878", "#f4dca8", "#fff4d4", "#ffffff"], 0.3)), 1);
      oval(x - 2, y + 1, r * 0.56, r * 0.72, "#1c0c10");
      oval(x - 2, y + 2, r * 0.3, r * 0.44, "#46242c");
      rect(x - 5, y - 4, 3, 3, "#ffffff");
      px(x + 1, y + 4, "#fcdc9c");
      arc(x, y, r + 2, r + 2, 3.5, 5.5, wood[7], 2);
    }
    trail([[25, 107], [34, 114], [46, 118], [62, 119], [79, 111]], wood[0], 3);
    trail([[29, 114], [45, 123], [66, 122]], wood[6], 2);
    trail([[30, 117], [46, 126], [64, 125]], wood[2]);
    oval(27, 97, 1.4, 1.8, wood[0]);
    oval(40, 99, 1.4, 1.8, wood[0]);
    oval(70, 101, 7, 4, ball(68, 100, 10, 7, ["#c85838", "#e8825c", "#f8a078"]));
    part(out, () => oval(114, 120, 27, 18, carved(108, 115, 32, 23, 0.4)), 2);
    arc(114, 122, 20, 14, 3.4, 5.6, wood[1], 3);
    arc(114, 122, 17, 11, 3.6, 5.2, wood[6]);
    part(out, () => oval(105, 139, 22, 6.5, grad(84, 133, 126, 145, [wood[6], wood[5], wood[4], wood[2]], 0.4)), 1);
    part(out, () => oval(49, 137, 18, 6.5, grad(31, 131, 67, 143, [wood[7], wood[6], wood[5], wood[3]], 0.4)), 1);
    for (const x of [38, 47, 96, 106]) line(x, 137, x, 143, wood[1], 2);
    for (let x = 20; x < 144; x++) if (hash(x, 5) > 0.55) rect(x, 147 + (x % 4 === 0 ? 1 : 0), 2, 1, "#8ba0c6");
  });
  return f => {
    const t = f % 24;
    const u = (1 - Math.cos(t * TAU / 12)) / 2;
    const x = 80 + u * 49, v = (x - 84) / 59;
    const y = 102 - 32 * Math.sqrt(1 - v * v) - (t % 3 === 0 ? 6 : 4);
    stamp(base);
    part(out, () => {
      line(x, y, x + 14, y - 38, "#d99a4c", 8);
      line(x - 1, y - 2, x + 12, y - 37, "#fcdc9c", 3);
      line(x + 3, y, x + 16, y - 36, "#9d5a28", 2);
    });
    part(out, () => oval(x + 15, y - 41, 7, 7, ball(x + 13, y - 43, 9, 9, ["#6a2408", "#a8440c", "#d86a18", "#ffa848", "#ffd898"], 0.3)));
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 4) % 12) / 12;
      const r = 10 + p * 25;
      const c = p < 0.34 ? "#c8400c" : p < 0.67 ? "#f07820" : "#ffb04a";
      arc(57, 59, r, r, Math.PI * 1.08, Math.PI * 1.43, p < 0.7 ? c : mix(null, c, 0.55), p < 0.4 ? 4 : 3);
      if (p < 0.5) arc(57, 59, r - 1, r - 1, Math.PI * 1.13, Math.PI * 1.36, "#ffd898");
    }
    if (t % 12 < 4) spark(x, y - 2, 6, "#ffd860", "#ffffff");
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
return wooden_frog_guiro_hi;
}
]);
