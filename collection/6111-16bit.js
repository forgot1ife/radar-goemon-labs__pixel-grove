window.pixelBatch("6111-16bit",[
function(){
const raw_silk_cocoon_16bit = (() => {
// Pixel Grove s1 6101-6125　#6111 白く輝く生糸の繭玉　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const silk = ["#9d9cc0", "#c6c7e0", "#e4e6f4", "#f7f8ff", "#ffffff"];
  const cocoon = bake(() => {
    part(K, () => oval(24, 32, 14, 20, ball(24, 32, 15, 21, silk)));
    for (let k = 0; k < 9; k++) {
      const y = 18 + k * 3.6, w = 13 * Math.sqrt(Math.max(0, 1 - ((y - 32) / 20) * ((y - 32) / 20)));
      arc(24, y - 4, w, 5, 0.5 + (k % 3) * 0.2, 1.7 + (k % 4) * 0.3, k % 2 ? "#cfd0e8" : "#ffffff");
    }
  });
  const wood = ["#f0c27a", "#c98a45", "#9a5f2c", "#6e401e"];
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(Math.sin(a));
    stamp(cocoon, 0, bob);
    const gy = 20 + (t / 32) * 20;
    oval(18, gy + bob, 2.6, 5, mix(null, "#ffffff", 0.75));
    spark(18, gy + bob, t % 16 < 8 ? 2 : 1, "#e8f4ff", "#ffffff");
    part(K, () => { rect(38, 38, 22, 4, wood[1]); rect(38, 55, 22, 4, wood[2]); rect(38, 38, 22, 1, wood[0]); });
    part(K, () => rect(41, 42, 16, 13, bands(49, 8, ["#ffffff", "#f7f8ff", "#e4e6f4", "#c6c7e0"])));
    for (let y = 43; y < 55; y++) {
      const off = (y * 3 + t) % 8;
      for (let x = 41; x < 57; x++) if ((x + off + 8) % 8 === 0 && y % 2 === 0) line(x, y, Math.min(56, x + 3), y, "#b4b6d8");
    }
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      pts.push([34 + u * 8, 26 + u * u * 22 + Math.sin(u * 10 - a * 4) * 1.3 * Math.sin(u * Math.PI) + bob * (1 - u)]);
    }
    part("#8486b0", () => trail(pts, "#ffffff"));
    oval(49, 36, 2, 2, wood[2]);
    const sx = Math.cos(a * 2) * 6;
    line(49 - sx, 36, 49 + sx, 36, K, 2);
    px(49 + sx, 35, "#ffe0a0");
    if (t < 10) spark(33, 15, t < 3 || t > 6 ? 1 : 3, "#cfd8ff", "#ffffff");
    if (t > 15 && t < 25) spark(52, 24, t < 18 || t > 22 ? 1 : 2, "#cfd8ff", "#ffffff");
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
return raw_silk_cocoon_16bit;
},
function(){
const wooden_coat_brush_16bit = (() => {
// Pixel Grove s1 6101-6125　#6112 馬毛の洋服ブラシ　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const brush = bake(() => {
    part(K, () => {
      for (let x = 15; x <= 53; x++) {
        const u = (x - 34) / 19, yb = 36 - 6 * (1 - u * u);
        const len = 14 - Math.abs(u) * 3 + (x % 3 === 0 ? 2 : x % 3 === 1 ? 0 : 1);
        rect(x, yb, 1, len, x % 4 === 0 ? "#4b2c24" : x % 4 === 2 ? "#8a5c48" : "#69412f");
        px(x, yb + len - 1, "#b98a70");
        if (x % 5 === 1) px(x, yb + 5, "#d9b098");
      }
    });
    part(K, () => {
      for (let x = 13; x <= 55; x++) {
        const u = (x - 34) / 21, yb = 36 - 6 * (1 - u * u);
        const th = 11 * Math.sqrt(Math.max(0.08, 1 - u * u * u * u));
        rect(x, yb - th, 1, th, "#8a3f22");
        px(x, yb - th, "#e8935a");
        px(x, yb - th + 1, "#c8683a");
        rect(x, yb - 2, 1, 2, "#57231a");
      }
    });
    trail([[17, 24], [24, 21], [34, 20], [42, 21]], "#d97a44");
    trail([[18, 27], [27, 25], [38, 26], [50, 25]], "#66291a");
    line(22, 22, 27, 21, "#ffc890");
  });
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const sx = Math.sin(a) * 4, sy = -Math.abs(Math.cos(a)) * 3 + 6;
    spin(brush, 34, 34, Math.sin(a) * 0.17, 1, sx, sy);
    for (let k = 0; k < 7; k++) {
      const p = ((t + k * 7) % 24) / 14;
      if (p >= 1) continue;
      const x = 18 + k * 6 - p * (k % 2 ? 6 : -5), y = 54 - p * (3 + k % 3 * 2) + (k % 3) * 2;
      const c = p < 0.5 ? "#b9925e" : "#d9c49c";
      px(x, y, c);
      if (p < 0.45) {
        px(x + 1, y, c);
        px(x, y - 1, "#f0e0c0");
      }
    }
    const d = Math.cos(a);
    if (Math.abs(d) > 0.5) {
      const x = d > 0 ? 15 + sx : 53 + sx;
      arc(x, 46, 5, 8, d > 0 ? 2.1 : -0.9, d > 0 ? 3.9 : 0.9, "#8ba0c6");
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
return wooden_coat_brush_16bit;
},
function(){
const golden_feather_burst_16bit = (() => {
// Pixel Grove s1 6101-6125　#6113 黄金の羽根の炸裂光　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    part("#7a3c08", () => {
      poly([P(0, 0), P(len * 0.35, -len * 0.24), P(len * 0.8, -len * 0.18), P(len, 0), P(len * 0.7, len * 0.2), P(len * 0.3, len * 0.18)], shade ? "#f4a818" : "#ffc52c");
      line(...P(len * 0.2, -len * 0.12), ...P(len * 0.75, -len * 0.1), "#fff08a");
      line(...P(-2, 0), ...P(len * 0.8, 0), "#fff8d0");
      line(...P(len * 0.45, len * 0.04), ...P(len * 0.62, len * 0.18), "#c87808");
    });
  };
  return f => {
    const t = f % 32, a = t * TAU / 32;
    for (let k = 0; k < 8; k++) {
      const b = k * TAU / 8 + 0.2;
      const r0 = 9, r1 = 14 + (k % 2) * 4 + 3 * Math.sin(a * 2 + k);
      line(34 + Math.cos(b) * r0, 34 + Math.sin(b) * r0, 34 + Math.cos(b) * r1, 34 + Math.sin(b) * r1, "#f8b828");
    }
    for (let w = 0; w < 2; w++) {
      const p = ((t + w * 16) % 32) / 32;
      const r = 6 + 16 * Math.sqrt(p);
      const len = p < 0.65 ? 8 + p * 8 : 13 * (1 - (p - 0.65) / 0.4);
      for (let k = 0; k < 5; k++) {
        const b = k * TAU / 5 + w * TAU / 10 + p * 0.5 - 1.57;
        feather(34 + Math.cos(b) * r * 0.85, 34 + Math.sin(b) * r * 0.85, b + 0.15, Math.max(3, len), w);
      }
      for (let k = 0; k < 6; k++) {
        const b = k * TAU / 6 + w * 0.6 + 0.3;
        const x = 34 + Math.cos(b) * (8 + 21 * p), y = 34 + Math.sin(b) * (8 + 21 * p);
        spark(x, y, p < 0.3 ? 2 : p < 0.7 ? 1 : 0, "#ffd84a", "#fffbe0");
      }
    }
    const q = Math.cos(a * 2);
    part("#e08c10", () => {
      spark(34, 34, 11 + Math.round(q * 2), "#ffe768");
      for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) line(34, 34, 34 + dx * (6 + q), 34 + dy * (6 + q), "#ffe768", 2);
      oval(34, 34, 6 + q, 6 + q, "#ffe768");
    });
    oval(34, 34, 4.4 + q * 0.6, 4.4 + q * 0.6, "#fff8c0");
    oval(34, 34, 2.4, 2.4, "#ffffff");
    line(34 - 8, 34, 34 + 8, 34, "#ffffff");
    line(34, 34 - 8, 34, 34 + 8, "#ffffff");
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
return golden_feather_burst_16bit;
},
function(){
const wooden_river_raft_16bit = (() => {
// Pixel Grove s1 6101-6125　#6114 丸太組の川下りいかだ　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const log = ["#5a3018", "#8a5028", "#b4763c", "#d9a25c", "#f4ce8e"];
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(1.6 * Math.sin(a * 2));
    part(K, () => {
      line(33, 9 + bob, 33, 45 + bob, log[2], 3);
      line(22, 13 + bob, 45, 13 + bob, log[1], 2);
    });
    part(K, () => {
      const w = 2 * Math.sin(a * 2 + 1);
      poly([[23, 15 + bob], [44, 15 + bob], [44 + w, 26 + bob], [43, 37 + bob], [23, 37 + bob], [22 + w, 26 + bob]], grad(23, 15, 44, 37, ["#fff8dc", "#f7e6b4", "#e6c98a", "#c9a466"]));
    });
    for (let x = 23; x < 44; x++) rect(x, 24 + bob + Math.round(Math.sin((x - 23) / 21 * Math.PI) * 2), 1, 4, "#d8503c");
    poly([[33, 7 + bob], [33, 11 + bob], [41 + Math.sin(a * 4), 9 + bob]], "#d8503c");
    for (let k = 3; k >= 0; k--) {
      part(K, () => {
        const y = 45 + bob + (3 - k) * 3.3, x = 9 + k * 1.6;
        rect(x, y, 45, 5, log[2]);
        rect(x, y, 45, 1, log[4]);
        rect(x, y + 1, 45, 1, log[3]);
        rect(x, y + 4, 45, 1, log[1]);
        oval(x + 45, y + 2, 2, 2.4, log[3]);
        oval(x, y + 2, 2.6, 2.4, log[4]);
        oval(x, y + 2, 1, 1, log[1]);
        for (let i = 8; i < 42; i += 13) line(x + i + k * 2, y + 2, x + i + k * 2 + 5, y + 2, log[1]);
      });
    }
    for (const x of [18, 45]) {
      line(x + 4, 45 + bob, x, 58 + bob, "#f2e3bc", 2);
      line(x + 6, 45 + bob, x + 2, 58 + bob, "#8a7040");
    }
    const row = Math.sin(a * 2);
    part(K, () => {
      line(47 + row * 2, 31 + bob, 57 + row * 3, 52 + bob - row, "#d9a25c", 2);
      oval(58 + row * 3, 55 + bob - row, 2.6, 5, "#b4763c");
    });
    for (let x = 6; x < 63; x++) {
      const y = 58 + Math.round(Math.sin(x * 0.35 - a * 2) * 1.2);
      px(x, y, "#dff6ff");
      px(x, y + 1, "#4fb8e8");
      px(x, y + 2, "#2f86c4");
      if ((x + t) % 9 < 4) px(x, y + 4, "#4fb8e8");
    }
    if (row > 0.3) for (const [dx, dy] of [[-4, 0], [4, -2], [2, -4]]) px(58 + dx + row * 3, 56 + dy, "#dff6ff");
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
return wooden_river_raft_16bit;
},
function(){
const treasure_radar_ping_16bit = (() => {
// Pixel Grove s1 6101-6125　#6115 宝箱探知のレーダー円　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const marks = [[44, 20], [20, 27], [27, 47], [47, 43]];
  return f => {
    const t = f % 32, a = t * TAU / 32 - 1.57;
    part(K, () => {
      oval(34, 34, 27, 27, ball(34, 34, 28, 28, ["#4c5c7c", "#687a9a", "#8799b4", "#aabcd1", "#e4eefa"]));
    });
    part("#1a2b30", () => oval(34, 34, 23, 23, "#0f4a2e"));
    for (let y = 11; y <= 57; y++) {
      for (let x = 11; x <= 57; x++) {
        const r = Math.hypot(x - 34, y - 34);
        if (r > 23) continue;
        let back = (a - Math.atan2(y - 34, x - 34)) % TAU;
        if (back < 0) back += TAU;
        let c = null;
        if (Math.abs(r - 8) < 0.6 || Math.abs(r - 16) < 0.6 || x === 34 || y === 34) c = "#23754a";
        if (back < 1.7) {
          const s = 1 - back / 1.7;
          if (bay(x, y) < s * 1.1) c = s > 0.6 ? "#3fce72" : "#23894f";
        }
        if (c) px(x, y, c);
      }
    }
    line(34, 34, 34 + Math.cos(a) * 22.5, 34 + Math.sin(a) * 22.5, "#baffd0", 2);
    oval(34, 34, 2, 2, "#eaffef");
    for (const [x, y] of marks) {
      let age = (a - Math.atan2(y - 34, x - 34)) % TAU;
      if (age < 0) age += TAU;
      const k = age / TAU * 32;
      if (k < 18) {
        part("#6a4a08", () => oval(x, y, k < 4 ? 2.4 : 1.4, k < 4 ? 2.4 : 1.4, k < 10 ? "#ffd83a" : "#c99a18"));
        px(x - 1, y - 1, "#fffbe0");
        if (k < 10) {
          const r = 3 + k * 0.6;
          arc(x, y, r, r, 0, TAU, k < 6 ? "#ffe978" : mix(null, "#ffe978", 0.5));
        }
      } else px(x, y, "#4a8a4a");
    }
    arc(34, 34, 25.4, 25.4, 3.5, 4.5, "#ffffff");
    for (let k = 0; k < 4; k++) {
      const b = k * TAU / 4 + TAU / 8;
      px(34 + Math.cos(b) * 25, 34 + Math.sin(b) * 25, K);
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
return treasure_radar_ping_16bit;
},
function(){
const windmill_bakery_16bit = (() => {
// Pixel Grove s1 6101-6125　#6116 風車羽根の小さなパン屋　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const base = bake(() => {
    part(K, () => { rect(15, 22, 6, 14, "#b86a4c"); rect(14, 21, 8, 3, "#d98a62"); });
    part(K, () => {
      rect(13, 37, 40, 22, "#f7e8c4");
      poly([[22, 37], [39, 23], [53, 37]], "#f7e8c4");
    });
    rect(48, 37, 5, 22, "#dcc394");
    for (const [x, y] of [[15, 40], [20, 55], [45, 41], [42, 55], [14, 50], [46, 49]]) {
      rect(x, y, 4, 2, "#cdb282");
      rect(x, y, 4, 1, "#fff8e0");
    }
    part(K, () => {
      poly([[10, 38], [22, 25], [34, 25], [24, 38]], "#c22f3a");
      trail([[21, 39], [39, 23], [56, 39]], "#e8484c", 4);
      for (let y = 28; y < 37; y += 3) line(12 + (37 - y), y, 27 + (37 - y) * 0.2, y, "#96202f");
    });
    part(K, () => {
      rect(29, 47, 11, 12, "#9a5a2a");
      oval(34, 47, 5, 4, "#9a5a2a");
    });
    rect(31, 46, 1, 13, "#c4823c");
    rect(35, 46, 1, 13, "#6e3a1c");
    px(37, 53, "#ffd83a");
    part(K, () => rect(17, 45, 8, 8, "#ffd86a"));
    rect(17, 45, 8, 2, "#fff2b0");
    line(21, 45, 21, 52, "#9a5a2a");
    line(17, 49, 24, 49, "#9a5a2a");
    part(K, () => { oval(46, 50, 5.5, 3.5, "#d8913e"); });
    for (let x = 43; x <= 49; x += 3) line(x, 48, x + 1, 50, "#ffd592");
    rect(10, 59, 46, 3, "#7a9a48");
    rect(10, 59, 46, 1, "#a9cc62");
  });
  return f => {
    const t = f % 32;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16 * 2 / 3) % 16) / 16;
      const r = 2 + p * 2.6;
      part("#8c90b0", () => oval(18 - p * 5 + Math.sin(p * 6), 17 - p * 9, r, r * 0.85, "#f4f5ff"));
    }
    stamp(base);
    const a = t * TAU / 4 / 32;
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4 + 0.35;
      const c = Math.cos(b), s = Math.sin(b);
      const P = (u, v) => [39 + c * u - s * v, 30 + s * u + c * v];
      part(K, () => {
        poly([P(5, 1), P(20, 1), P(20, 7), P(7, 6)], "#f2d9a4");
        for (let u = 9; u < 20; u += 4) line(...P(u, 1), ...P(u, 6), "#b4763c");
        line(...P(6, 3.5), ...P(19, 4), "#b4763c");
        line(...P(0, 0), ...P(21, 0), "#8a5028", 2);
      });
    }
    part(K, () => oval(39, 30, 3, 3, "#d9a25c"));
    px(38, 29, "#fff2c0");
    if (t % 16 < 8) rect(18, 47, 2, 1, "#ffffff");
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
return windmill_bakery_16bit;
},
function(){
const alchemist_satchel_16bit = (() => {
// Pixel Grove s1 6101-6125　#6117 錬金術師の薬瓶鞄　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const leather = ["#3a1c14", "#5a2e1c", "#7c4426", "#a06034", "#c8864c"];
  const liquid = [["#ff8a9a", "#e8364a", "#a81c40"], ["#a0ffb0", "#32cc66", "#1a8a50"], ["#a8e4ff", "#3a9cf0", "#2060b4"]];
  const bag = bake(() => {
    part(K, () => {
      arc(34, 25, 15, 15, Math.PI, TAU, leather[2], 4);
      arc(34, 25, 16, 16, 3.5, 4.6, leather[4]);
    });
    part(K, () => {
      rect(12, 27, 45, 27, grad(12, 27, 57, 54, [leather[3], leather[2], leather[1]]));
      oval(34, 52, 22, 6, leather[1]);
    });
    part(K, () => {
      rect(11, 23, 47, 9, leather[3]);
      oval(34, 31, 23.5, 6, leather[3]);
      rect(12, 23, 45, 2, leather[4]);
    });
    for (let x = 14; x < 56; x += 3) px(x, 27, "#f0c890");
    part(K, () => rect(31, 31, 7, 8, "#e8b838"));
    rect(33, 33, 3, 4, leather[0]);
    px(32, 32, "#fff2a0");
  });
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const tilt = Math.sin(ph) * 0.09;
    const scene = bake(() => {
      stamp(bag);
      [17, 34, 51].forEach((x, i) => {
        const c = liquid[i];
        const slosh = Math.sin(ph + i * 1.3) * 1.4;
        part(K, () => {
          rect(x - 2, 37, 5, 5, "#d9ecff");
          oval(x, 47, 5, 6, "#d9ecff");
          rect(x - 2, 34, 5, 3, "#c98a45");
        });
        for (let dx = -4; dx <= 4; dx++) {
          const y = Math.round(42 + slosh * dx / 4);
          for (let yy = y; yy <= 52; yy++) {
            if (dx * dx / 20 + (yy - 47) * (yy - 47) / 33 <= 1) px(x + dx, yy, dx < -1 ? c[0] : dx < 3 ? c[1] : c[2]);
          }
          if (Math.abs(dx) < 4) px(x + dx, y, "#ffffff");
        }
        rect(x - 3, 43, 1, 4, "#ffffff");
      });
      part(K, () => {
        rect(11, 49, 47, 5, leather[2]);
        rect(11, 49, 47, 1, leather[4]);
      });
      for (const x of [25, 43]) rect(x, 50, 3, 3, "#e8b838");
    });
    spin(scene, 34, 14, tilt);
    [[17, 0], [34, 8], [51, 16]].forEach(([x, lag]) => {
      const s = (t + lag) % 24;
      if (s < 7) spark(x - Math.round(Math.sin(tilt) * 30), 42, s < 2 || s > 4 ? 1 : 3, "#fff8c0", "#ffffff");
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
return alchemist_satchel_16bit;
},
function(){
const autumn_ginkgo_fan_16bit = (() => {
// Pixel Grove s1 6101-6125　#6118 舞い落ちる銀杏の扇葉　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const gold = ["#c87808", "#f0a814", "#ffcc28", "#ffe458", "#fff6a0"];
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    const leaf = (bx, by, ang, len, sh) => {
      part("#7a3c08", () => {
        const pts = [[bx, by]];
        for (let i = 0; i <= 24; i++) {
          const u = i / 24, b = ang - 0.82 + u * 1.64;
          const notch = Math.max(0, 1 - Math.abs(u - 0.5) * 9) * len * 0.26;
          const r = len - notch + Math.sin(u * 22) * 1.1;
          pts.push([bx + Math.sin(b) * r, by - Math.cos(b) * r]);
        }
        poly(pts, (x, y) => pick(gold, 1 + sh + (Math.hypot(x - bx, y - by) / len) * 2.6 + (bay(x, y) - 0.5)));
        for (let i = -4; i <= 4; i++) {
          const b = ang + i * 0.17;
          line(bx, by, bx + Math.sin(b) * len * 0.82, by - Math.cos(b) * len * 0.82, i % 2 ? gold[1] : gold[4]);
        }
      });
    };
    const stem = (x0, y0, x1, y1) => part("#5a3008", () => line(x0, y0, x1, y1, "#c89018", 2));
    const s = Math.sin(ph) * 0.09;
    stem(34, 60, 24, 47);
    leaf(24, 47, -0.64 + s, 17, -1);
    stem(34, 60, 44, 47);
    leaf(44, 47, 0.66 + Math.sin(ph - 1.2) * 0.09, 17, 0);
    stem(35, 60, 34, 43);
    leaf(34, 43, Math.sin(ph - 2.2) * 0.11, 27, 0);
    const gx = 6 + t * 2.6;
    for (let y = 8; y < 55; y++) {
      const x = Math.round(gx - (y - 30) * 0.5);
      for (let k = 0; k < 3; k++) {
        if (x + k > 0 && x + k < 67 && g[y * N + x + k] && g[y * N + x + k] !== col("#7a3c08") && bay(x + k, y) < 0.6) px(x + k, y, "#fffbe0");
      }
    }
    if (t < 9) spark(50, 17, t < 2 || t > 6 ? 1 : 3, "#ffe458", "#ffffff");
    if (t > 16 && t < 25) spark(12, 24, t < 19 || t > 22 ? 1 : 2, "#ffe458", "#ffffff");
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
return autumn_ginkgo_fan_16bit;
},
function(){
const bookbinder_press_16bit = (() => {
// Pixel Grove s1 6101-6125　#6119 製本職人のねじ締め機　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
}
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
}

const paint = (() => {
  const iron = ["#1c1a2a", "#322f46", "#4a4766", "#6c6a90", "#a4a2c8"];
  return f => {
    const t = f % 32;
    const k = pulse(t, 2, 14, 20, 30);
    const down = Math.round(k * 5);
    part(K, () => {
      rect(10, 24, 7, 33, iron[2]);
      rect(51, 24, 7, 33, iron[1]);
      rect(11, 24, 2, 33, iron[3]);
      rect(10, 21, 48, 8, iron[2]);
      rect(10, 21, 48, 2, iron[4]);
      rect(10, 27, 48, 2, iron[1]);
      rect(7, 54, 54, 7, iron[2]);
      rect(7, 54, 54, 2, iron[3]);
    });
    for (const x of [13, 54]) { oval(x, 25, 1.4, 1.4, iron[4]); oval(x, 57, 1.4, 1.4, iron[4]); }
    const py = 36 + down;
    part(K, () => {
      rect(30, 29, 8, py - 29, "#aab0c8");
      for (let y = 30 + (t % 3); y < py; y += 3) line(30, y, 37, y - 1, "#5a5e80");
    });
    part(K, () => {
      const h = 54 - py - 5;
      rect(18, 54 - h, 32, h, "#f7efd8");
      for (let y = 54 - h + 2; y < 53; y += 2) rect(19, y, 30, 1, "#cbbf9a");
      rect(17, 54 - h - 0, 34, 2, "#c22f3a");
      rect(17, 52, 34, 2, "#96202f");
      rect(17, 54 - h, 3, h, "#c22f3a");
    });
    part(K, () => {
      rect(17, py, 34, 5, iron[2]);
      rect(17, py, 34, 1, iron[4]);
      rect(17, py + 4, 34, 1, iron[0]);
    });
    const spinA = k * TAU * 0.75 + (t > 14 && t < 20 ? 0 : 0);
    part(K, () => rect(32, 10, 4, 11, "#aab0c8"));
    part(K, () => {
      arc(34, 12, 18, 6, 0, TAU, iron[3], 3);
      for (let i = 0; i < 4; i++) {
        const b = spinA + i * TAU / 4;
        line(34, 12, 34 + Math.cos(b) * 17, 12 + Math.sin(b) * 5.4, iron[2], 2);
      }
    });
    arc(34, 12, 18, 6, 3.4, 4.6, iron[4]);
    for (let i = 0; i < 2; i++) {
      const b = spinA + i * Math.PI;
      part(K, () => oval(34 + Math.cos(b) * 18, 12 + Math.sin(b) * 6, 2.4, 3, "#c98a45"));
    }
    part(K, () => oval(34, 11, 3.5, 2.4, "#e8b838"));
    if (t > 13 && t < 21) for (const s of [-1, 1]) {
      line(34 + s * 20, 46, 34 + s * 23, 44, "#f6a23c");
      line(34 + s * 20, 50, 34 + s * 24, 50, "#f6a23c");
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
return bookbinder_press_16bit;
},
function(){
const crystal_crab_16bit = (() => {
// Pixel Grove s1 6101-6125　#6120 水晶甲羅の小さなカニ　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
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
function edge(oc, t = 1) {
  const c = col(oc);
  for (let k = 0; k < t; k++) {
    const s = g.slice();
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        if (!s[i] && (s[i - 1] || s[i + 1] || s[i - N] || s[i + N])) g[i] = c;
      }
    }
  }
}
function part(oc, fn, t) {
  const prev = g;
  g = new Uint32Array(N * N);
  fn();
  edge(oc, t);
  const top = g;
  g = prev;
  for (let i = 0; i < top.length; i++) if (top[i]) g[i] = top[i];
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

const paint = (() => {
  const aq = ["#14607c", "#1f8fac", "#35c0d8", "#77e4f0", "#d2fcff"];
  const vio = [["#e6d2ff", "#b58cf2", "#7a48c0"], ["#f8d8ff", "#d58cf0", "#9a44b4"]];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const dx = Math.round(Math.sin(ph) * 3);
    const cx = 34 + dx;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const lift = Math.max(0, Math.sin(ph * 2 + k * 2.1 + (s > 0 ? 0 : 3.14))) * 3;
        part(K, () => trail([[cx + s * (11 + k), 45 + k * 2], [cx + s * (19 + k), 45 + k * 3 - lift], [cx + s * (18 + k * 2), 54 + k * 2.4 - lift]], aq[1], 2));
      }
    }
    for (const s of [-1, 1]) {
      const open = Math.max(0, Math.sin(ph * 2 + (s > 0 ? 0 : Math.PI)));
      const x = cx + s * 18, y = 29 - Math.round(open * 2);
      part(K, () => trail([[cx + s * 13, 42], [cx + s * 20, 37], [x, y + 3]], aq[2], 3));
      part(K, () => {
        oval(x, y, 6, 6, ball(x, y, 7, 7, aq));
        poly([[x - 1, y - 10], [x + 2, y - 10], [x + 1, y - 3], [x - 5, y - 4]], "");
        const gap = 1 + open * 5;
        poly([[x - gap * 0.5 - 4, y - 7 + (1 - open) * 2], [x - 4, y - 1], [x - 1, y - 3]], aq[3]);
        poly([[x + gap * 0.5 + 3, y - 8 + (1 - open) * 2], [x + 5, y - 1], [x + 1, y - 3]], aq[2]);
      });
    }
    const shard = (x, y, w, h, lean, c) => part(K, () => {
      poly([[x - w, y], [x - w + lean, y - h + w], [x + lean, y - h], [x, y]], c[1]);
      poly([[x, y], [x + lean, y - h], [x + w + lean, y - h + w], [x + w, y]], c[2]);
      line(x - w + 1, y - 2, x - w + 1 + lean, y - h + w, c[0]);
    });
    shard(cx - 8, 40, 3, 17, -4, vio[1]);
    shard(cx + 9, 40, 3, 15, 4, vio[0]);
    shard(cx, 39, 4, 24, 0, vio[0]);
    shard(cx - 4, 41, 3, 12, -1, vio[0]);
    shard(cx + 4, 42, 3, 11, 2, vio[1]);
    part(K, () => {
      oval(cx, 46, 16, 9, ball(cx, 45, 18, 11, aq));
    });
    for (const s of [-1, 1]) {
      part(K, () => { line(cx + s * 5, 41, cx + s * 6, 37, aq[2], 2); oval(cx + s * 6, 36, 3, 3, "#f4fdff"); });
      oval(cx + s * 6, 36, 1.4, 1.8, K);
      px(cx + s * 6 - 1, 35, "#ffffff");
      oval(cx + s * 9, 47, 2, 1, "#ff9ac0");
    }
    trail([[cx - 4, 48], [cx - 2, 50], [cx + 2, 50], [cx + 4, 48]], "#0e3a4c");
    for (const [x, y, lag] of [[0, 17, 0], [-13, 24, 9], [13, 27, 16]]) {
      const s = (t + lag) % 24;
      if (s < 7) spark(cx + x, y, s < 2 || s > 4 ? 1 : 3, "#ecd8ff", "#ffffff");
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
return crystal_crab_16bit;
}
]);
