window.pixelBatch("6101-iso",[
function(){
const midi_pad_grid_iso = (() => {
// Pixel Grove s1 6101-6125　#6101 光るMIDIパッド盤　12fps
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
  const hue = [["#ffb0bd", "#ff5c7a", "#b4224c"], ["#ffd59a", "#ff9c32", "#b45a0c"], ["#fff6b0", "#ffe14d", "#b48c10"], ["#b8ffc6", "#58e07a", "#1c8a48"], ["#b5f1ff", "#39d5ff", "#1478b4"], ["#c3c8ff", "#6f7bff", "#38389c"], ["#e9c2ff", "#c56bff", "#7a28ac"]];
  const P = iso(40, 25);
  const base = bake(() => {
    part(K, () => {
      box(P, 0, 0, 0, 33, 33, 6, "#3a3756", "#2a2840", "#1a1828");
    });
    line(...P(0, 33, 6), ...P(33, 33, 6), "#7a769c");
    line(...P(33, 0, 6), ...P(33, 33, 6), "#5a5678");
    for (let k = 4; k < 30; k += 5) rect(...P(k, 33, 3), 2, 1, k === 14 ? "#39d5ff" : "#8884a8");
  });
  return f => {
    stamp(base);
    const t = (f + 5) % 32, half = t < 16, age = t % 16;
    const ox = half ? 1 : 2, oy = half ? 2 : 1;
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 4; i++) {
        const d = Math.hypot(i - ox, j - oy), w = age * 0.3;
        const lit = age < 13 && Math.abs(d - w) < 0.7;
        const after = !lit && age < 15 && d < w && w - d < 1.4;
        const h = hue[(Math.round(d * 2) + (half ? 0 : 3)) % 7];
        const x = 2 + i * 8, y = 2 + j * 8, z = 6, tall = lit && Math.abs(d - w) < 0.35 ? 1 : 3;
        part("#14121f", () => box(P, x, y, z, 6, 6, tall,
          lit ? h[1] : after ? mix("#8886b0", h[1], 0.5) : "#8886b0",
          lit ? h[2] : "#5c5a84", lit ? h[2] : "#46446a"));
        const q = P(x + 2, y + 2, z + tall);
        if (lit) {
          rect(q[0] - 1, q[1], 3, 2, h[0]);
          px(q[0], q[1], "#ffffff");
          if (tall === 1) for (const [a, b] of [[-7, 2], [7, 2], [0, -4]]) px(q[0] + a, q[1] + b, h[0]);
        } else px(q[0] - 1, q[1] + 1, "#c4c2e4");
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
return midi_pad_grid_iso;
},
function(){
const water_refill_station_iso = (() => {
// Pixel Grove s1 6101-6125　#6102 マイボトル給水スタンド　12fps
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
  const P = iso(36, 49);
  const base = bake(() => {
    part(K, () => box(P, -3, -3, 0, 28, 26, 5, "#cfdeec", "#8799b4", "#5c6e90"));
    part(K, () => box(P, 0, 0, 5, 24, 13, 39, "#eef7ff", "#bccbdd", "#7b8cab"));
    box(P, 0, 0, 37, 24, 13, 7, "#c6fbff", "#46cfe6", "#1c7ca0");
    line(...P(0, 13, 37), ...P(24, 13, 37), "#1d5f86");
    line(...P(24, 0, 37), ...P(24, 13, 37), "#10405e");
    line(...P(0, 13, 44), ...P(24, 13, 44), "#f0feff");
    const q = P(24, 6.5, 41);
    poly([[q[0], q[1] - 3], [q[0] + 3, q[1] + 1], [q[0] + 1, q[1] + 3], [q[0] - 2, q[1] + 2]], "#d9fbff");
    part("#44587e", () => poly([P(3, 13, 34), P(21, 13, 34), P(21, 13, 9), P(3, 13, 9)], "#1d2b47"));
    poly([P(3, 13, 34), P(6, 13, 34), P(6, 13, 9), P(3, 13, 9)], "#3a5078");
    poly([P(6, 13, 34), P(21, 13, 34), P(21, 13, 32), P(6, 13, 32)], "#101a30");
    part(K, () => box(P, 9, 13, 28, 6, 5, 4, "#e4eefa", "#aabcd1", "#66789a"));
    part(K, () => box(P, 3, 13, 7, 18, 8, 3, "#aabcd1", "#7b8cab", "#56688a"));
    for (let k = 6; k < 20; k += 4) line(...P(k, 15, 10), ...P(k, 20, 10), "#2a3854");
  });
  return f => {
    stamp(base);
    const t = f % 24;
    const [bx, by] = P(12, 17, 10);
    const lv = by - 9 - Math.round(Math.sin(t * TAU / 24));
    part("#2b4c74", () => {
      cyl(bx, by - 11, by - 1, 6, bands(bx, 6, ["#dff4ff", "#f4fdff", "#cfeeff", "#a8d8f8", "#80b8e0"]), "#e8f8ff");
      rect(bx - 2, by - 17, 5, 5, "#cfeeff");
    });
    cyl(bx, lv, by - 1, 5, bands(bx, 5, ["#8fe6ff", "#45c4ee", "#2a9fd4", "#1a70a8"]), "#c8f6ff");
    line(bx - 4, by - 9, bx - 4, by - 3, "#ffffff");
    const [sx, sy] = P(12, 16, 28);
    for (let y = sy + 1; y <= lv; y++) {
      const s = (y - t * 2 + 96) % 6;
      px(sx - 1, y, s < 3 ? "#e6fcff" : "#7ad8f7");
      px(sx, y, s < 2 ? "#ffffff" : "#45c4ee");
      px(sx + 1, y, s < 4 ? "#7ad8f7" : "#2a9fd4");
    }
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 3) % 12) / 12, side = k % 2 ? 1 : -1;
      px(sx + side * (2 + p * 7), lv - 2 - 10 * p + 13 * p * p, p < 0.5 ? "#dffaff" : "#5ccdf0");
    }
    px(bx - 1 + Math.round(Math.sin(t * TAU / 8)), by - 3 - (t % 12) / 2, "#ffffff");
    const q = t % 12;
    if (q < 7) spark(62, 24, q < 2 || q > 4 ? 1 : 3, "#46cfe6", "#ffffff");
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
return water_refill_station_iso;
},
function(){
const bioluminescent_bay_iso = (() => {
// Pixel Grove s1 6101-6125　#6103 青く光る夜の入り江　12fps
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

const paint = (() => {
  const ox = 40, oy = 30;
  const P = iso(ox, oy);
  const S = 34;
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    const shore = X => 24 + 2.2 * Math.sin(X * 0.3 + 1) + 3 * Math.sin(ph);
    part(K, () => {
      box(P, 0, 0, 0, S, S, 9, "#173055", "#102848", "#0a1a38");
      for (let y = oy - 9; y <= oy - 9 + S; y++) {
        for (let x = ox - S; x <= ox + S; x++) {
          const a = x - ox, b = (y - oy + 9) * 2;
          const X = (b + a) / 2, Y = (b - a) / 2;
          if (X < 0 || Y < 0 || X > S || Y > S) continue;
          const sh = shore(X);
          let c = pick(["#0e2244", "#132c54", "#1b3a66"], Y / 26 * 3 + (bay(x, y) - 0.5));
          if (Math.sin(Y * 0.9 - ph * 2 + Math.sin(X * 0.4) * 2) > 0.9) c = "#2e5a86";
          const w2 = 7 + Math.sin(X * 0.45) * 1.4 + ((t % 16) / 16) * 7;
          if (Math.abs(Y - w2) < 0.7 && Math.sin(X * 0.35 + 2) > -0.3) c = "#2ad9e8";
          const d = sh - Y;
          if (d < 3.4) c = "#1286b0";
          if (d < 2.4) c = "#5ff5ff";
          if (d < 0.8) c = "#f0ffff";
          if (d < -0.6) c = "#27d3ea";
          if (d < -2) c = bay(x, y) < 0.3 ? "#40355c" : "#352c50";
          if (d < -3 && Math.sin(X * 2.3 + Y * 1.7) > 0.8) c = Math.sin(ph + X) > 0 ? "#6ff0ff" : "#1f8fb4";
          px(x, y, c);
        }
      }
    });
    const sh0 = shore(0), shS = shore(S);
    poly([P(S, shS, 9), P(S, S, 9), P(S, S, 5)], "#2a2244");
    poly([P(0, S, 9), P(S, S, 9), P(S, S, 5), P(0, S, 5)], "#2a2244");
    line(...P(S, 0, 9), ...P(S, shS, 9), "#2a6ca0");
    line(...P(S, shS, 9), ...P(S, shS, 3), "#5ff5ff");
    line(...P(0, sh0, 9), ...P(0, S, 9), "#40355c");
    for (let k = 3; k < S; k += 7) line(...P(S, k, 4), ...P(S, k + 3, 4), "#1a3a64");
    part("#8a7a40", () => oval(60, 13, 6, 6, "#fff4cf"));
    oval(57, 11, 5, 5, "");
    for (const [x, y, lag] of [[14, 22, 0], [23, 12, 9], [36, 17, 17], [46, 8, 4], [68, 27, 23], [11, 34, 13], [31, 26, 27]]) {
      const s = (t + lag) % 32;
      if (s < 4) spark(x, y, 2, "#5a6cc0", "#8c9cf0");
      else {
        px(x, y, "#3c4490");
        if (s < 22) spark(x, y, 1, "#8c9cd8", "#3c4490");
      }
    }
    for (const [X, lag] of [[6, 0], [15, 11], [24, 21], [31, 5]]) {
      const p = ((t + lag) % 32) / 14;
      if (p >= 1) continue;
      const q = P(X, shore(X) - 1, 9);
      for (let k = -1; k <= 1; k++) px(q[0] + k * (1 + p * 4), q[1] - 1 - 8 * Math.sin(p * Math.PI) + Math.abs(k) * 2, p < 0.5 ? "#eaffff" : "#27d3ea");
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
return bioluminescent_bay_iso;
},
function(){
const crystal_bridge_iso = (() => {
// Pixel Grove s1 6101-6125　#6104 透き通る水晶の架け橋　12fps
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
  const P = iso(28, 36);
  const V = ["#e6d2ff", "#b58cf2", "#8a5cd0", "#5a3a9c"], A = ["#d6fdff", "#7fe4f0", "#3fb4d4", "#24739f"];
  const zAt = X => 4 + 16 * Math.sin(Math.max(0, Math.min(1, X / 42)) * Math.PI);
  const crystal = (X, Y, z, w, h, c) => part("#1c1040", () => {
    const [x, y] = P(X, Y, z);
    poly([[x - w, y - w / 2], [x, y], [x, y - h + w], [x - w, y - h + w]], c[1]);
    poly([[x, y], [x + w, y - w / 2], [x + w, y - h + w], [x, y - h + w]], c[2]);
    poly([[x - w, y - h + w], [x, y - h - 1], [x + w, y - h + w], [x, y - h + w + 1]], c[0]);
    line(x - w + 1, y - 2, x - w + 1, y - h + w, c[0]);
  });
  const base = bake(() => {
    crystal(1, -1, 0, 3, 15, V);
    crystal(41, -1, 0, 3, 15, A);
    for (let k = 1; k < 6; k += 2) crystal(k * 7 + 3.5, 0, zAt(k * 7 + 3.5), 2, 8, k === 3 ? V : A);
    for (let k = 0; k < 6; k++) {
      const x0 = k * 7, x1 = x0 + 7, c = k % 2 ? A : V, z0 = zAt(x0), z1 = zAt(x1), d = 13;
      part("#1c1040", () => {
        poly([P(x0, d, z0), P(x1, d, z1), P(x1, d, z1 - 6), P(x0, d, z0 - 6)], c[2]);
        poly([P(x0, d, z0), P(x1, d, z1), P(x0, d, z0 - 6)], c[1]);
        if (k === 5) poly([P(x1, 0, z1), P(x1, d, z1), P(x1, d, z1 - 6), P(x1, 0, z1 - 6)], c[3]);
        poly([P(x0, 0, z0), P(x1, 0, z1), P(x1, d, z1), P(x0, d, z0)], k % 2 ? "#a8eef8" : "#c8a8f8");
        poly([P(x0, 0, z0), P(x1, 0, z1), P(x0, d / 2, z0)], c[0]);
        line(...P(x0, d, z0 - 1), ...P(x1, d, z1 - 6), c[0]);
      });
    }
    crystal(-1, 14, 0, 4, 19, A);
    crystal(43, 14, 0, 4, 19, V);
    crystal(6, 17, 0, 2, 9, V);
    crystal(37, 17, 0, 2, 9, A);
    crystal(46, 7, 0, 2, 10, A);
  });
  return f => {
    stamp(base);
    const t = f % 32, pos = -0.12 + (t / 32) * 1.3;
    for (let i = -8; i <= 0; i++) {
      const u = pos + i * 0.018;
      if (u < 0 || u > 1) continue;
      const [x, y] = P(u * 42, 7, zAt(u * 42));
      rect(x - 1, y, 2, i === 0 ? 2 : 1, i > -3 ? "#ffffff" : "#e0f8ff");
      if (i === 0) spark(x, y, 4, "#d9fbff", "#ffffff");
    }
    for (const [X, Y, z, lag] of [[-1, 14, 17, 0], [43, 14, 17, 16], [24, 0, 27, 24], [1, -1, 13, 8]]) {
      const [x, y] = P(X, Y, z);
      const s = (t + lag) % 32;
      if (s < 8) spark(x, y, s < 2 || s > 5 ? 1 : s < 3 || s > 4 ? 2 : 3, "#e6d2ff", "#ffffff");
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
return crystal_bridge_iso;
},
function(){
const pleated_hakama_skirt_iso = (() => {
// Pixel Grove s1 6101-6125　#6105 行灯袴の和装スカート　12fps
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
function bay(x, y) {
  return ([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}

const paint = (() => {
  const navy = ["#151a3e", "#1e2452", "#2a3370", "#35418a", "#4654a0", "#5d6dbc"];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    part(K, () => {
      for (let x = 10; x <= 70; x++) {
        for (let y = 14; y <= 74; y++) {
          const k = Math.max(0, Math.min(1, (y - 18) / 40));
          const w = 14 + k * 15;
          const u = (x - 40) / w;
          if (Math.abs(u) > 1) continue;
          const arcv = Math.sqrt(1 - u * u);
          const top = 18 - w * 0.0 - 7 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 14) * ((x - 40) / 14)));
          const ang = Math.asin(u);
          const hem = 56 + arcv * w * 0.45 + 2 * Math.sin(ang * 6 - ph) + Math.abs(Math.sin(ang * 5.5)) * 1.5;
          if (y < top || y > hem) continue;
          const pleat = ((ang + 1.62) * 3.4) % 1;
          let v = 2.8 - u * 1.6 + (pleat < 0.22 ? 1.4 : pleat > 0.75 ? -1.6 : 0);
          if (y > hem - 1.5) v += 1;
          px(x, y, pick(navy, v + (bay(x, y) - 0.5) * 0.6));
        }
      }
    });
    oval(40, 18, 13.5, 6.5, "#151a3e");
    part(K, () => {
      for (let x = 26; x <= 54; x++) {
        const u = (x - 40) / 14.3, a = Math.sqrt(Math.max(0, 1 - u * u));
        const y = 18 + Math.round(a * 6.5);
        rect(x, y - 1, 1, 6, u < -0.4 ? "#7484d0" : u < 0.4 ? "#5d6dbc" : "#3c4890");
        px(x, y - 1, "#a9b8f0");
        if (x % 4 === 0) px(x, y + 2, "#e8c878");
      }
    });
    arc(40, 18, 13.5, 6.5, 3.14, TAU, "#7484d0");
    const sw = Math.sin(ph) * 3;
    part(K, () => {
      poly([[34, 27], [37, 28], [32 + sw, 47], [29 + sw * 1.2, 49], [27 + sw, 45]], "#7484d0");
      poly([[37, 27], [40, 27], [44 + sw, 43], [41 + sw * 1.2, 45], [39 + sw, 43]], "#4654a0");
    });
    part(K, () => {
      poly([[35, 26], [27, 21 - Math.sin(ph) * 1.5], [26, 29 - Math.sin(ph)], [35, 29]], "#8b9be0");
      poly([[37, 26], [45, 22 + Math.sin(ph) * 1.5], [46, 31 + Math.sin(ph)], [37, 29]], "#5d6dbc");
      rect(34, 24, 5, 6, "#a9b8f0");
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
return pleated_hakama_skirt_iso;
},
function(){
const chamomile_honey_cup_iso = (() => {
// Pixel Grove s1 6101-6125　#6106 カモミール蜂蜜茶　12fps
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
function cyl(cx, top, bot, rx, side, cap) {
  oval(cx, bot, rx, rx / 2, side);
  for (let y = Math.round(top); y <= bot; y++) for (let x = Math.ceil(cx - rx - 0.35); x <= cx + rx + 0.35; x++) px(x, y, side);
  if (cap) oval(cx, top, rx, rx / 2, cap);
}

const paint = (() => {
  const base = bake(() => {
    part("#44587e", () => {
      cyl(39, 59, 61, 29, bands(39, 29, ["#eef6ff", "#dceafb", "#bccfea", "#9cb2d4", "#7c90b8"]), "#eef6ff");
    });
    oval(39, 59, 22, 10, "#c8d8f0");
    oval(39, 60, 19, 8, "#9cb2d4");
    part("#44587e", () => arc(59, 44, 9, 10, -1.5, 1.6, "#d5ecff", 4));
    part("#44587e", () => {
      for (let y = 37; y <= 57; y++) {
        const w = 22 - (y - 37) * 0.28 - (y > 52 ? (y - 52) * 0.9 : 0);
        for (let x = Math.ceil(39 - w); x <= 39 + w; x++) {
          const u = (x - 39) / w;
          const yy = y + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 7);
          const tea = y > 39 && y < 55 && Math.abs(u) < 0.88;
          px(x, yy, tea ? pick(["#ffd35c", "#ffb52c", "#f29a18", "#d4780c"], u * 2 + 2 + (bay(x, yy) - 0.5)) : u < -0.5 ? "#eef8ff" : u < 0.5 ? "#cfe8ff" : "#a8c8ee");
        }
      }
      oval(39, 37, 22, 11, "#eef8ff");
    });
    oval(39, 37, 20, 9.4, "#cfe8ff");
    oval(39, 38, 19, 8.4, "#ffb52c");
    oval(39, 39, 16, 6.4, "#ffcb45");
    arc(39, 38, 16, 6.6, 0.3, 2.8, "#ffe27a");
    line(22, 45, 25, 58, "#ffffff", 2);
  });
  return f => {
    stamp(base);
    const t = f % 32;
    part("#a8741c", () => {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + t * TAU / 32 / 4;
        oval(38 + Math.cos(a) * 7, 39 + Math.sin(a) * 3.5, 3, 1.7, Math.sin(a) < 0 ? "#dfe6f8" : "#ffffff");
      }
    });
    oval(38, 38, 3.4, 2.4, "#f0a010");
    px(36, 37, "#fff08a");
    px(37, 37, "#fff08a");
    for (const [x0, lag, h] of [[31, 0, 24], [46, 16, 21]]) {
      for (let j = 0; j < h; j++) {
        const p = j / h, x = x0 + Math.sin(p * 7 - t * TAU / 16 + lag) * (1 + p * 3);
        px(x, 30 - j, p > 0.8 ? mix(null, "#ffffff", 0.5) : "#ffffff");
        px(x + 1, 30 - j, p > 0.75 ? mix(null, "#9cb4e0", 0.5) : "#9cb4e0");
      }
    }
    if (t < 8) spark(62, 28, t < 2 || t > 5 ? 1 : 3, "#ffb52c", "#ffffff");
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
return chamomile_honey_cup_iso;
},
function(){
const wind_up_chattering_teeth_iso = (() => {
// Pixel Grove s1 6101-6125　#6107 ぜんまいカタカタロボット犬　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function cyl(cx, top, bot, rx, side, cap) {
  oval(cx, bot, rx, rx / 2, side);
  for (let y = Math.round(top); y <= bot; y++) for (let x = Math.ceil(cx - rx - 0.35); x <= cx + rx + 0.35; x++) px(x, y, side);
  if (cap) oval(cx, top, rx, rx / 2, cap);
}

const paint = (() => {
  const tin = ["#1d3f7c", "#2b65b4", "#4694e4", "#78c0fa", "#c2e6ff"];
  return f => {
    const t = f % 24;
    const hop = Math.abs(Math.sin(t * Math.PI / 12));
    const dy = -Math.round(hop * 4), step = Math.round(Math.sin(t * TAU / 12) * 2);
    oval(40, 64, 22 - hop * 4, 8 - hop * 2, mix(null, "#8ba0c6", 0.55));
    const P = iso(40, 46);
    const leg = (X, Y, s, c) => {
      const [x, y] = P(X + s, Y, 0);
      part(K, () => cyl(x, y - 6 + dy, y + dy * 0.6, 3.6, bands(x, 4, [c[2], c[1], c[0]]), c[2]));
    };
    leg(-6, -8, -step, tin);
    leg(12, -8, step, tin);
    const wag = Math.sin(t * TAU / 8);
    const [tx, ty] = P(-14, 0, 14);
    part(K, () => {
      line(tx + 3, ty + 2 + dy, tx - 5 + wag * 2, ty - 7 + dy, tin[2], 4);
      oval(tx - 5 + wag * 2, ty - 8 + dy, 2.5, 2.5, "#f6c64a");
    });
    part(K, () => oval(38, 45 + dy, 17, 13, ball(36, 42 + dy, 20, 16, tin)));
    const kw = Math.cos(t * TAU / 8);
    part(K, () => {
      rect(31, 26 + dy, 3, 9, "#c99a2e");
      for (const s of [-1, 1]) {
        const x = 32 + s * kw * 5.5, y = 23 + dy + s * kw * 2.7;
        oval(x, y, Math.max(1, Math.abs(kw) * 4.4), 3.6, "#f6c64a");
        oval(x, y, Math.max(0, Math.abs(kw) * 1.5), 1.2, "#8a5a14");
      }
    });
    arc(38, 45 + dy, 9, 12, -1.2, 1.9, tin[1]);
    for (const [x, y] of [[25, 43], [31, 54], [43, 40]]) px(x, y + dy, "#e8f6ff");
    leg(-6, 8, step, tin);
    leg(12, 8, -step, tin);
    part(K, () => oval(50, 41 + dy, 13, 12, ball(48, 38 + dy, 15, 14, tin)));
    part(K, () => oval(56, 49 + dy, 8, 5.5, ball(54, 47 + dy, 10, 8, ["#8ba0c6", "#c4d4ee", "#eef4ff", "#ffffff"])));
    part(K, () => oval(61, 49 + dy, 2.6, 2, "#251728"));
    px(60, 48 + dy, "#8b88a8");
    line(52, 52 + dy, 57, 54 + dy, "#44405c");
    if (t % 12 < 6) rect(53, 54 + dy, 3, 2, "#ff7a8a");
    part(K, () => poly([[40, 30 + dy], [47, 30 + dy], [44, 44 + dy + wag], [39, 46 + dy + wag], [36, 40 + dy + wag]], tin[1]));
    part(K, () => poly([[58, 29 + dy], [63, 32 + dy], [65, 42 + dy - wag], [61, 41 + dy - wag]], tin[0]));
    for (const [x, y] of [[50, 39], [59, 42]]) {
      oval(x, y + dy, 2, 2.6, "#251728");
      px(x - 1, y - 1 + dy, "#ffffff");
    }
    oval(46, 46 + dy, 2, 1.2, "#ff9aa8");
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
return wind_up_chattering_teeth_iso;
},
function(){
const bmx_flatland_spin_iso = (() => {
// Pixel Grove s1 6101-6125　#6108 BMXの片輪スピン技　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  return f => {
    const t = f % 24, a = t * TAU / 24 + 0.35;
    const P0 = iso(40, 58), P = (x, y, z = 0) => P0(x * 0.8, y * 0.8, z * 0.86);
    const dx = Math.cos(a), dy = Math.sin(a);
    const at = (v, z) => P(dx * v, dy * v, z);
    const depth = v => (dx + dy) * v;
    const wheel = v => {
      const pts = [], rim = [];
      for (let k = 0; k <= 32; k++) {
        const b = k * TAU / 32;
        pts.push(at(v + Math.cos(b) * 10, 11 + Math.sin(b) * 10));
        rim.push(at(v + Math.cos(b) * 7.5, 11 + Math.sin(b) * 7.5));
      }
      part(K, () => trail(pts, "#3b3550", 3));
      trail(rim, "#c9d3ea");
      for (let k = 0; k < 4; k++) {
        const b = k * TAU / 8 + a * 3;
        line(...at(v - Math.cos(b) * 7, 11 - Math.sin(b) * 7), ...at(v + Math.cos(b) * 7, 11 + Math.sin(b) * 7), "#8b93b4");
      }
      oval(...at(v, 11), 1, 1, "#ffd24a");
    };
    const rear = () => {
      wheel(-19);
      part(K, () => {
        trail([at(-19, 11), at(-10, 23), at(-1, 22), at(-8, 9), at(-19, 11)], "#f4442e", 2);
        line(...at(-8, 9), ...at(-10, 27), "#f4442e", 2);
        line(...at(-13, 28), ...at(-6, 28), "#3b3550", 2);
      });
    };
    const ring = [], ring2 = [];
    for (let k = 0; k <= 12; k++) {
      const b = a + 0.5 + k * 0.16;
      ring.push(P(Math.cos(b) * 24, Math.sin(b) * 24, 0));
      ring2.push(P(Math.cos(b + Math.PI) * 24, Math.sin(b + Math.PI) * 24, 0));
    }
    trail(ring, "#8ba6d8");
    trail(ring2, "#8ba6d8");
    if (depth(-1) <= 0) rear();
    wheel(0);
    part(K, () => {
      line(...at(0, 11), ...at(3, 26), "#ff6a3c", 2);
      line(...at(3, 26), ...at(2, 31), "#c9d3ea", 2);
      line(...P(dx * 2 + dy * 6, dy * 2 - dx * 6, 31), ...P(dx * 2 - dy * 6, dy * 2 + dx * 6, 31), "#c9d3ea", 2);
    });
    if (depth(-1) > 0) rear();
    const side = (v, s, z) => P(dx * v - dy * s, dy * v + dx * s, z);
    const hip = at(-3, 31), chest = at(-1, 41), head = at(1, 49);
    part(K, () => trail([hip, side(3, -5, 24), side(1, -4, 13)], "#34478c", 4));
    part(K, () => trail([hip, side(5, 5, 24), side(1, 4, 13)], "#4a62b4", 4));
    for (const s of [-4, 4]) part(K, () => { const q = side(1, s, 12); rect(q[0] - 2, q[1], 5, 2, "#f2f2ff"); });
    part(K, () => {
      line(...hip, ...chest, "#ffd03a", 8);
      line(hip[0] - 2, hip[1], chest[0] - 2, chest[1] + 2, "#e09a12", 2);
    });
    for (const s of [-6, 6]) part(K, () => {
      const hand = side(2, s, 31);
      trail([[chest[0] + s * 0.4, chest[1] + 1], hand], "#ffd03a", 3);
      oval(hand[0], hand[1], 1.4, 1.4, "#f6bd97");
    });
    part(K, () => {
      oval(head[0], head[1], 5, 5, "#f6bd97");
      oval(head[0], head[1] - 3, 6, 3.6, "#e8364a");
      line(head[0] + dx * 3 - dy * 3, head[1] - 1, head[0] + (dx - dy) * 8, head[1] - 1 + (dx + dy) * 3, "#b81f3c", 2);
    });
    px(head[0] + Math.round((dx - dy) * 3), head[1] + 1, K);
    px(head[0] - 2, head[1] - 5, "#ff9aa0");
    if (t % 8 < 4) spark(...at(t < 12 ? 9 : -19, 3), t % 8 === 1 || t % 8 === 2 ? 3 : 1, "#f6c64a", "#ffffff");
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
return bmx_flatland_spin_iso;
},
function(){
const wooden_nutcracker_ornament_iso = (() => {
// Pixel Grove s1 6101-6125　#6109 ミニくるみ割り飾り　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const P = iso(40, 50);
  return f => {
    const t = f % 24;
    const open = Math.round(2 - 2 * Math.cos(t * TAU / 12));
    part(K, () => arc(40, 8, 3, 3, 0, TAU, "#ffd03a", 2));
    line(40, 11, 40, 15, "#e09a12");
    part(K, () => {
      line(49, 45 - open, 60, 33 + open * 2, "#c98a45", 3);
      oval(60, 32 + open * 2, 2.6, 2.6, "#f0c27a");
    });
    for (const [x, y] of [[0, -6], [0, 2]]) {
      part(K, () => box(P, x, y, -16, 6, 5, 4, "#55486c", "#2a2240", "#1a1428"));
      part(K, () => box(P, x, y, -12, 5, 4, 10, "#6c88cc", "#4a62b4", "#2d3f80"));
    }
    part(K, () => box(P, 0, -10, 0, 7, 4, 14, "#ff6a5c", "#b81f3c", "#841636"));
    part(K, () => box(P, -2, -6, -2, 10, 13, 16, "#ff6a5c", "#e63244", "#a81c3c"));
    for (const z of [2, 6, 10]) {
      line(...P(8, -3, z), ...P(8, 4, z), "#ffd03a");
      px(...P(8, 0.5, z), "#fff3a0");
    }
    box(P, -2, -6, -2, 10, 13, 3, "#3a3150", "#2a2240", "#1a1428");
    part(K, () => box(P, 0, 7, 0, 6, 4, 13, "#ff6a5c", "#e63244", "#a81c3c"));
    for (const y of [-10, 7]) {
      part(K, () => box(P, 0, y, 13, 7, 4, 2, "#fff3a0", "#ffd03a", "#e09a12"));
      part(K, () => { const q = P(5, y + 3, -1); oval(q[0], q[1], 2.4, 2.4, "#f6bd97"); });
    }
    part(K, () => box(P, -3, -5, 14, 11, 11, 11, "#ffd9bc", "#f6bd97", "#d9996f"));
    for (const y of [-2, 3]) {
      const q = P(8, y, 21);
      rect(q[0], q[1], 2, 2, K);
      px(q[0], q[1], "#ffffff");
    }
    box(P, 8, -0.5, 18, 2, 2, 3, "#ff9a8a", "#e8826a", "#c8604a");
    poly([P(8, -3, 17), P(8, 5, 17), P(8, 5, 15 - open), P(8, -3, 15 - open)], "#501a2c");
    part(K, () => box(P, -1, -4, 10 - open, 10, 9, 4, "#ffd9bc", "#f6bd97", "#d9996f"));
    poly([P(9, -4, 12 - open), P(9, 5, 12 - open), P(9, 3, 7 - open), P(9, 0, 6 - open), P(9, -3, 8 - open)], "#eef0ff");
    line(...P(8, -3, 17), ...P(8, 5, 17), "#ffffff");
    for (const s of [-1, 1]) line(...P(9, 0.5, 18), ...P(9, 0.5 + s * 6, 16), "#f2f2ff", 2);
    part(K, () => box(P, -3, -5, 25, 11, 11, 3, "#fff3a0", "#ffd03a", "#c88c10"));
    part(K, () => box(P, -2, -4, 28, 9, 9, 8, "#6a5c90", "#3a3150", "#2a2240"));
    const q = P(7, 0.5, 33);
    oval(q[0], q[1], 2.4, 2.4, "#ffd03a");
    px(q[0] - 1, q[1] - 1, "#fff3a0");
    part(K, () => { const r = P(2, 0.5, 38); oval(r[0], r[1], 2.6, 2.6, "#e63244"); px(r[0] - 1, r[1] - 1, "#ffa890"); });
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
return wooden_nutcracker_ornament_iso;
},
function(){
const wooden_frog_guiro_iso = (() => {
// Pixel Grove s1 6101-6125　#6110 鳴く木彫りカエルギロ　12fps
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
  const wood = ["#5e2f17", "#8a4a22", "#b56f30", "#d89a4c", "#f4c983"];
  const base = bake(() => {
    part(K, () => oval(58, 50, 9, 6, ball(56, 47, 11, 9, wood)));
    part(K, () => oval(20, 52, 6, 3, wood[2]));
    part(K, () => {
      oval(42, 47, 22, 16, ball(36, 40, 28, 22, wood));
    });
    for (let k = 0; k < 5; k++) {
      const x = 42 + k * 4.6, y = 32 + k * 2.4 + (k - 2) * (k - 2) * 0.5;
      part(K, () => {
        poly([[x - 4, y + 3], [x + 1, y - 4], [x + 2, y + 5]], wood[4]);
        poly([[x + 1, y - 4], [x + 6, y + 1], [x + 2, y + 5]], wood[2]);
      });
    }
    part(K, () => oval(27, 47, 14, 12, ball(23, 43, 18, 16, wood)));
    for (const [x, y, r] of [[19, 38, 6], [35, 38, 5]]) {
      part(K, () => oval(x, y, r, r, ball(x - 1, y - 1, r + 3, r + 3, wood)));
      oval(x - 1, y + 1, r - 2.4, r - 2.4, "#fff6dc");
      oval(x - 2, y + 2, r - 4, r - 3, K);
      px(x - 3, y, "#ffffff");
    }
    trail([[15, 50], [21, 55], [29, 57], [37, 53]], wood[0], 2);
    trail([[17, 53], [24, 58], [33, 58]], wood[4]);
    px(20, 46, wood[0]);
    px(27, 48, wood[0]);
    oval(38, 49, 2.4, 1.6, "#e8825c");
    part(K, () => oval(53, 57, 12, 8, ball(50, 54, 15, 11, wood)));
    arc(53, 58, 8, 6, 3.4, 5.6, wood[0]);
    part(K, () => oval(49, 66, 10, 3, wood[3]));
    part(K, () => oval(28, 62, 8, 3.5, ball(26, 60, 10, 6, wood)));
    for (const x of [25, 29, 46, 50]) line(x, 63, x - 1, 66, wood[0]);
  });
  return f => {
    oval(41, 62, 27, 10, mix(null, "#8ba0c6", 0.5));
    const t = f % 24;
    const u = (1 - Math.cos(t * TAU / 12)) / 2;
    const x = 43 + u * 17, y = 28 + u * 9 + Math.abs(u - 0.5) * 4 - (t % 3 === 0 ? 2 : 1);
    stamp(base);
    part(K, () => {
      line(x, y, x + 8, y - 18, "#e8bc74", 4);
      line(x, y - 2, x + 7, y - 18, "#ffe0a0");
      oval(x + 8, y - 19, 2.8, 2.8, "#b8702c");
    });
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 4) % 12) / 12;
      const r = 4 + p * 11, c = p < 0.5 ? "#e8641c" : "#f6a23c";
      arc(30, 30, r, r, Math.PI * 1.1, Math.PI * 1.45, p < 0.7 ? c : mix(null, c, 0.55), 2);
    }
    if (t % 12 < 4) spark(x, y - 1, 2, "#e8641c", "#ffffff");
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
return wooden_frog_guiro_iso;
}
]);
