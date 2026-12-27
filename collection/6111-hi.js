window.pixelBatch("6111-hi",[
function(){
const raw_silk_cocoon_hi = (() => {
// Pixel Grove s1 6101-6125　#6111 白く輝く生糸の繭玉　12fps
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
  const silk = ["#8a86b0", "#a6a3c8", "#c2c1de", "#d9daee", "#eaebf8", "#f7f8ff", "#ffffff"];
  const wood = ["#3e2008", "#6e401e", "#9a5f2c", "#c98a45", "#f0c27a", "#ffe2ac"];
  const cocoon = bake(() => {
    part("#4a466c", () => oval(58, 77, 34, 49, ball(50, 62, 48, 66, silk, 0.4)), 2);
    for (let k = 0; k < 90; k++) {
      const u = hash(k, 1) * 2 - 1, v = hash(k, 2) * 2 - 1;
      if (u * u + v * v > 0.78) continue;
      const x = 58 + u * 32, y = 77 + v * 46, len = 5 + hash(k, 3) * 11;
      const c = u + v < -0.2 ? "#ffffff" : u + v > 0.7 ? "#a6a3c8" : "#c2c1de";
      arc(x, y - 5, len, 6 + hash(k, 4) * 4, 0.6 + hash(k, 5) * 0.6, 1.8 + hash(k, 6) * 0.6, c);
    }
    for (let y = 40; y < 64; y++) {
      const x = 40 + Math.round((y - 52) * (y - 52) / 40);
      rect(x, y, y % 4 === 0 ? 3 : 4, 1, "#ffffff");
    }
    for (let k = 0; k < 14; k++) {
      const a = hash(k, 9) * TAU;
      const x = 58 + Math.cos(a) * 35, y = 77 + Math.sin(a) * 50;
      line(x, y, x + Math.cos(a + 0.9) * 5, y + Math.sin(a + 0.9) * 5, "#b4b2d4");
    }
  });
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(Math.sin(a) * 2);
    stamp(cocoon, 0, bob);
    const gy = 50 + (t / 32) * 48;
    oval(44, gy + bob, 7, 13, mix(null, "#ffffff", 0.75));
    spark(44, gy + bob, t % 16 < 8 ? 7 : 4, "#dce8ff", "#ffffff");
    part("#2a1406", () => {
      rect(91, 91, 52, 10, bands(117, 27, [wood[4], wood[5], wood[4], wood[3], wood[2], wood[1]], 0.4));
      oval(117, 91, 26, 4, grad(91, 87, 143, 95, [wood[5], wood[4], wood[3]], 0.3));
      rect(91, 132, 52, 10, bands(117, 27, [wood[3], wood[4], wood[3], wood[2], wood[1], wood[0]], 0.4));
      rect(91, 132, 52, 1, wood[5]);
    }, 2);
    part("#4a466c", () => rect(98, 101, 38, 31, bands(117, 20, [silk[3], silk[5], silk[6], silk[4], silk[3], silk[2], silk[1]], 0.4)), 1);
    for (let y = 103; y < 131; y += 3) {
      line(98, y, 135, y + 2, silk[1]);
      const off = (y * 5 + t * 2) % 30;
      line(99 + off, y - 1 + off / 18, 105 + off, y - 1 + off / 18, "#ffffff");
    }
    const pts = [];
    for (let i = 0; i <= 36; i++) {
      const u = i / 36;
      pts.push([84 + u * 19, 63 + u * u * 51 + Math.sin(u * 10 - a * 4) * 3 * Math.sin(u * Math.PI) + bob * (1 - u)]);
    }
    trail(pts.map(p => [p[0] + 1, p[1] + 1]), "#6c6896");
    trail(pts, "#ffffff");
    part("#2a1406", () => oval(117, 87, 7, 5, ball(115, 85, 10, 8, wood.slice(1), 0.3)));
    const sx = Math.cos(a * 2) * 13;
    part("#2a1406", () => line(117 - sx, 87, 117 + sx, 87, wood[2], 4), 1);
    part("#2a1406", () => oval(117 + sx, 83, 3.4, 3.4, ball(115 + sx, 81, 5, 5, wood.slice(2))), 1);
    if (t < 10) spark(82, 30, t < 3 || t > 6 ? 4 : 9, "#b4c4ff", "#ffffff");
    if (t > 15 && t < 25) spark(126, 58, t < 18 || t > 22 ? 3 : 7, "#b4c4ff", "#ffffff");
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
return raw_silk_cocoon_hi;
},
function(){
const wooden_coat_brush_hi = (() => {
// Pixel Grove s1 6101-6125　#6112 馬毛の洋服ブラシ　12fps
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const wood = ["#280c08", "#47180e", "#6a2816", "#8a3f22", "#ac582e", "#cc7a44", "#eaa466", "#ffd098"];
  const hairC = ["#1e100e", "#38201a", "#54342a", "#71493a", "#90634e", "#b4866a", "#d8ae90"];
  const out = "#160606";
  const brush = bake(() => {
    part(out, () => {
      for (let x = 37; x <= 127; x++) {
        const u = (x - 82) / 45, yb = 86 - 14 * (1 - u * u);
        const len = 34 - Math.abs(u) * 7 + hash(x >> 1, 4) * 6;
        const tone0 = 1 + hash(x, 8) * 2.6 + (u < -0.2 ? 0.8 : u > 0.5 ? -0.7 : 0);
        for (let y = Math.round(yb); y < yb + len; y++) {
          const k = (y - yb) / len;
          const sheen = Math.abs(k - 0.52 - u * 0.08) < 0.07 ? 1.6 : 0;
          px(x + u * k * 4, y, pick(hairC, tone0 + sheen + (k > 0.86 ? 1.8 : 0) + (k < 0.12 ? -1.2 : 0)));
        }
      }
    }, 2);
    part(out, () => {
      for (let x = 30; x <= 134; x++) {
        const u = (x - 82) / 52, yb = 86 - 14 * (1 - u * u);
        const th = 29 * Math.sqrt(Math.max(0.08, 1 - u * u * u * u));
        for (let y = Math.round(yb - th); y <= yb; y++) {
          const q = (y - (yb - th)) / th;
          const grain = Math.sin(q * 19 + Math.sin(x * 0.055) * 3.4 + u * u * 6);
          let v = 5.6 - q * 3.6 - u * 0.9 + (grain > 0.72 ? -1.3 : grain < -0.8 ? 0.6 : 0);
          if (q < 0.07) v = 7;
          if (q > 0.86) v = q > 0.93 ? 0.5 : 4.6;
          px(x, y, pick(wood, v + (bay(x, y) - 0.5) * 0.5));
        }
      }
    }, 2);
    trail([[43, 55], [59, 47], [80, 44], [96, 46]], "#ffd098", 2);
    trail([[48, 58], [61, 52], [76, 50]], "#eaa466");
    line(105, 49, 115, 54, "#ffd098", 2);
    for (let x = 44; x <= 120; x += 9.5) {
      const u = (x - 82) / 52, y = 80 - 14 * (1 - u * u);
      oval(x, y, 2, 2, ball(x, y, 3, 3, ["#9c6208", "#e09a12", "#ffd03a", "#fff3a0"]));
    }
  });
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const sx = Math.sin(a) * 9, sy = -Math.abs(Math.cos(a)) * 7 + 14;
    spin(brush, 82, 82, Math.sin(a) * 0.17, 1, sx, sy);
    for (let k = 0; k < 12; k++) {
      const p = ((t + k * 4) % 24) / 16;
      if (p >= 1) continue;
      const x = 36 + k * 8 - p * (k % 2 ? 15 : -12) + hash(k, 2) * 6, y = 137 - p * (8 + k % 3 * 6) + (k % 3) * 3;
      if (p < 0.35) {
        oval(x, y, 2, 2, "#a8804c");
        px(x - 1, y - 1, "#f4e0b8");
      } else if (p < 0.7) {
        rect(x, y, 2, 2, "#c0a070");
        px(x, y, "#f4e0b8");
      } else px(x, y, "#a8804c");
    }
    const d = Math.cos(a);
    if (Math.abs(d) > 0.5) {
      const x = d > 0 ? 36 + sx : 128 + sx;
      arc(x, 112, 10, 20, d > 0 ? 2.1 : -0.9, d > 0 ? 3.9 : 0.9, "#7c94c4", 2);
      arc(x + (d > 0 ? 6 : -6), 112, 9, 14, d > 0 ? 2.3 : -0.7, d > 0 ? 3.7 : 0.7, "#b4c8ee");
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
return wooden_coat_brush_hi;
},
function(){
const golden_feather_burst_hi = (() => {
// Pixel Grove s1 6101-6125　#6113 黄金の羽根の炸裂光　12fps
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
  const gold = ["#7a3c04", "#a85c04", "#d8880c", "#f8ac14", "#ffcc30", "#ffe468", "#fff6b0", "#ffffff"];
  const feather = (x, y, a, len, dim) => {
    const c = Math.cos(a), s = Math.sin(a);
    const Q = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    part("#6a3204", () => {
      poly([Q(0, 0), Q(len * 0.2, -len * 0.2), Q(len * 0.5, -len * 0.25), Q(len * 0.8, -len * 0.18), Q(len, 0), Q(len * 0.78, len * 0.17), Q(len * 0.45, len * 0.22), Q(len * 0.2, len * 0.16)], (i, j) => {
        const u = ((i - x) * c + (j - y) * s) / len, v = (-(i - x) * s + (j - y) * c) / len;
        const barb = Math.sin((u - Math.abs(v) * 1.3) * len * 1.25);
        return pick(gold, (v < 0 ? 5 : 3.6) - dim + u * 1.2 - Math.abs(v) * 4 + (barb > 0.55 ? -1.2 : 0.3) + (bay(i, j) - 0.5) * 0.5);
      });
      line(...Q(-5, 0), ...Q(len * 0.92, 0), gold[7]);
      line(...Q(len * 0.55, len * 0.22), ...Q(len * 0.62, len * 0.07), "");
    }, 1);
  };
  return f => {
    const t = f % 32, a = t * TAU / 32;
    for (let k = 0; k < 24; k++) {
      const b = k * TAU / 24 + 0.1;
      const r0 = 20, r1 = 30 + (k % 3) * 8 + 6 * Math.sin(a * 2 + k);
      line(82 + Math.cos(b) * r0, 82 + Math.sin(b) * r0, 82 + Math.cos(b) * r1, 82 + Math.sin(b) * r1, k % 3 ? "#f8ac14" : "#d8880c");
    }
    for (let w = 0; w < 2; w++) {
      const p = ((t + w * 16) % 32) / 32;
      const r = 14 + 39 * Math.sqrt(p);
      const len = p < 0.65 ? 19 + p * 20 : 32 * (1 - (p - 0.65) / 0.4);
      for (let k = 0; k < 5; k++) {
        const b = k * TAU / 5 + w * TAU / 10 + p * 0.5 - 1.57;
        feather(82 + Math.cos(b) * r * 0.85, 82 + Math.sin(b) * r * 0.85, b + 0.15, Math.max(6, len), w * 0.5 + (p > 0.75 ? 1 : 0));
      }
      for (let k = 0; k < 8; k++) {
        const b = k * TAU / 8 + w * 0.4 + 0.3;
        const x = 82 + Math.cos(b) * (18 + 50 * p), y = 82 + Math.sin(b) * (18 + 50 * p);
        spark(x, y, p < 0.3 ? 5 : p < 0.7 ? 3 : 1, "#e8980c", "#ffffff");
        if (p < 0.5) spark(x, y, 2, "#ffe468", "#ffffff");
      }
    }
    const q = Math.cos(a * 2);
    for (let y = 40; y < 125; y++) {
      for (let x = 40; x < 125; x++) {
        const d = Math.hypot(x - 82, y - 82), ang = Math.atan2(y - 82, x - 82);
        const ray = Math.pow(Math.abs(Math.cos(ang * 4)), 10) * (Math.cos(ang * 2) > 0 || Math.sin(ang * 2) === 0 ? 1 : 0.75);
        const rim = 15 + q * 2 + ray * (17 + q * 4);
        if (d > rim + 4) continue;
        if (d > rim) {
          if (bay(x, y) < 0.45) px(x, y, "#f8ac14");
          continue;
        }
        const v = d < 6 + q ? 7 : d < 10 + q ? 6.2 : d < 14 + q ? 5.3 : 4.6 - (d - 14) / 12;
        px(x, y, pick(gold, v + (bay(x, y) - 0.5) * 0.8));
      }
    }
    spark(82, 82, 20 + Math.round(q * 3), "#fff6b0", "#ffffff");
    oval(82, 82, 4, 4, "#ffffff");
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
return golden_feather_burst_hi;
},
function(){
const wooden_river_raft_hi = (() => {
// Pixel Grove s1 6101-6125　#6114 丸太組の川下りいかだ　12fps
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const wood = ["#341a0a", "#5a3018", "#7c4622", "#9e602e", "#bc7e3e", "#da9e56", "#f0c078", "#fce0a8"];
  const cloth = ["#a8864c", "#c8a868", "#e2c688", "#f4e0ac", "#fff2cc", "#fffbe8"];
  const out = "#20100a";
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const bob = Math.round(3.5 * Math.sin(a * 2));
    part(out, () => {
      rect(77, 22 + bob, 9, 88, bands(81, 5, [wood[6], wood[5], wood[4], wood[2]], 0.3));
      rect(52, 30 + bob, 60, 6, grad(0, 30 + bob, 0, 36 + bob, [wood[6], wood[4], wood[2]], 0.3));
    });
    part(out, () => {
      const w = 5 * Math.sin(a * 2 + 1);
      poly([[54, 36 + bob], [108, 36 + bob], [109 + w, 63 + bob], [106, 91 + bob], [54, 91 + bob], [52 + w, 63 + bob]], (x, y) => {
        const u = (x - 54 - w * Math.sin((y - 36 - bob) / 55 * Math.PI)) / 54;
        return pick(cloth, 1.4 + Math.sin(u * 3.4) * 3.4 - Math.max(0, (y - 70 - bob) / 16) + (bay(x, y) - 0.5) * 0.7 + (y % 9 === 0 ? -0.8 : 0));
      });
      for (let x = 53; x < 109; x++) {
        const y = 58 + bob + Math.round(Math.sin((x - 53) / 55 * Math.PI) * 6);
        const u = (x - 53) / 55;
        rect(x, y, 1, 10, pick(["#8a1c20", "#c23432", "#e8584a", "#c23432", "#8a1c20"], u * 4.6));
        px(x, y, "#ff8a70");
      }
    }, 2);
    part("#5a0c14", () => poly([[81, 13 + bob], [81, 23 + bob], [102 + Math.sin(a * 4) * 2, 18 + bob + Math.sin(a * 4) * 2]], grad(81, 0, 102, 0, ["#e8584a", "#c23432", "#8a1c20"], 0.4)), 1);
    for (let k = 3; k >= 0; k--) {
      part(out, () => {
        const y = 106 + bob + (3 - k) * 8.5, x = 22 + k * 4;
        rect(x, y, 110, 12, (i, j) => {
          const v = (j - y) / 11;
          const grain = Math.sin(j * 2.3 + Math.sin(i * 0.065 + k * 2) * 2.6);
          const d = v < 0.1 ? 6.6 : v < 0.35 ? 5.8 : v < 0.6 ? 4.6 : v < 0.82 ? 3.2 : 2;
          return pick(wood, d + (grain > 0.84 ? -1.4 : 0) - k * 0.12 + (hash(i >> 2, j) > 0.9 ? -0.6 : 0) + (bay(i, j) - 0.5) * 0.5);
        });
        oval(x + 110, y + 6, 4, 5.5, wood[3]);
        oval(x, y + 6, 6.5, 5.8, wood[6]);
        arc(x, y + 6, 4.4, 4, 0, TAU, wood[4]);
        arc(x, y + 6, 2.2, 2, 0, TAU, wood[3]);
        px(x, y + 6, wood[1]);
        for (let i = 26; i < 100; i += 37) {
          oval(x + i + k * 5, y + 5, 3, 1.4, wood[2]);
          px(x + i + k * 5, y + 5, wood[1]);
        }
      }, 1);
    }
    for (const x of [44, 108]) {
      part(out, () => {
        for (let k = 0; k < 3; k++) line(x + 9 + k * 4, 105 + bob, x - 3 + k * 4, 141 + bob, "#e8d4a0", 3);
      }, 1);
      for (let y = 108; y < 139; y += 3) {
        const ox = x - (y - 105) * 0.33;
        line(ox + 7, y + bob, ox + 10, y + 1 + bob, "#a8884c");
        px(ox + 11, y + bob, "#fff2cc");
        px(ox + 15, y + bob, "#a8884c");
      }
    }
    const row = Math.sin(a * 2);
    part(out, () => {
      line(113 + row * 4, 74 + bob, 137 + row * 6, 123 + bob - row * 2, wood[5], 5);
      line(112 + row * 4, 73 + bob, 136 + row * 6, 121 + bob - row * 2, wood[7]);
      oval(139 + row * 6, 131 + bob - row * 2, 6, 12, ball(137 + row * 6, 126 + bob, 9, 15, wood.slice(1)));
      line(139 + row * 6, 122 + bob - row * 2, 140 + row * 6, 139 + bob - row * 2, wood[2]);
    });
    for (let x = 15; x < 151; x++) {
      const y = 139 + Math.round(Math.sin(x * 0.15 - a * 2) * 2.6);
      px(x, y - 1, (x + t) % 7 < 3 ? "#ffffff" : "#c8ecff");
      rect(x, y, 1, 2, "#8cd4f8");
      rect(x, y + 2, 1, 3, "#3ca4e0");
      rect(x, y + 5, 1, 2, "#1c74b8");
      if ((x + t * 2) % 16 < 8) rect(x, y + 8 + ((x >> 4) % 2), 1, 2, "#3ca4e0");
      else if (bay(x, y) < 0.3) px(x, y + 7, "#1c74b8");
    }
    if (row > 0.3) for (const [dx, dy] of [[-10, 0], [8, -4], [3, -10], [-5, -7]]) {
      part("#1c74b8", () => oval(139 + dx + row * 5, 133 + dy, 1.4, 2, "#e8f8ff"), 1);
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
return wooden_river_raft_hi;
},
function(){
const treasure_radar_ping_hi = (() => {
// Pixel Grove s1 6101-6125　#6115 宝箱探知のレーダー円　12fps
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
  const metal = ["#2c3854", "#45567a", "#62769c", "#8a9ec0", "#b4c6e0", "#dce8f8", "#ffffff"];
  const marks = [[106, 48], [48, 65], [65, 114], [114, 104]];
  const screen = ["#04180f", "#072417", "#0a3220", "#0e422a"];
  const base = bake(() => {
    part("#10182c", () => oval(82, 82, 65, 65, ball(72, 70, 80, 80, metal, 0.35)), 2);
    arc(82, 82, 62, 62, 3.3, 4.9, "#ffffff", 2);
    arc(82, 82, 61, 61, 0.3, 1.5, "#8a9ec0", 2);
    part("#10182c", () => oval(82, 82, 56, 56, "#45567a"));
    oval(82, 82, 53, 53, (x, y) => pick(screen, 3.8 - Math.hypot(x - 70, y - 68) / 22 + (bay(x, y) - 0.5) * 0.8));
    for (let k = 0; k < 40; k++) {
      const b = k * TAU / 40;
      line(82 + Math.cos(b) * 58, 82 + Math.sin(b) * 58, 82 + Math.cos(b) * (k % 5 ? 60 : 62), 82 + Math.sin(b) * (k % 5 ? 60 : 62), "#2c3854");
    }
    for (const [x, y] of [[38, 38], [126, 38], [38, 126], [126, 126]]) {
      part("#10182c", () => oval(x, y, 4, 4, ball(x - 1, y - 1, 6, 6, metal.slice(1), 0.3)), 1);
      line(x - 2, y - 2, x + 2, y + 2, "#2c3854");
    }
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32 - 1.57;
    for (let y = 29; y <= 135; y++) {
      for (let x = 29; x <= 135; x++) {
        const r = Math.hypot(x - 82, y - 82);
        if (r > 52.5) continue;
        let back = (a - Math.atan2(y - 82, x - 82)) % TAU;
        if (back < 0) back += TAU;
        const s = back < 2 ? 1 - back / 2 : 0;
        const ring = Math.abs(r - 18) < 0.6 || Math.abs(r - 35) < 0.6 || Math.abs(r - 51) < 0.6 || x === 82 || y === 82;
        let c = null;
        if (s > 0) c = pick(["#0f4a2c", "#146036", "#1c7c44", "#269c54", "#38c068", "#62e28a"], s * 6 - 0.4 + (bay(x, y) - 0.5));
        if (ring) c = s > 0.5 ? "#8cf2ae" : "#1f6a44";
        if (c) px(x, y, c);
      }
    }
    line(82, 82, 82 + Math.cos(a) * 52, 82 + Math.sin(a) * 52, "#62e28a", 3);
    line(82, 82, 82 + Math.cos(a) * 52, 82 + Math.sin(a) * 52, "#e8fff0");
    part("#0c3a22", () => oval(82, 82, 4, 4, ball(81, 81, 6, 6, ["#38c068", "#8cf2ae", "#ffffff"])), 1);
    for (const [x, y] of marks) {
      let age = (a - Math.atan2(y - 82, x - 82)) % TAU;
      if (age < 0) age += TAU;
      const k = age / TAU * 32;
      if (k < 20) {
        const r = k < 4 ? 6 : k < 10 ? 4.5 : 3;
        if (k < 14) for (const q of [8 + k * 1.3, 4 + k * 1.3]) {
          if (q < 7) continue;
          arc(x, y, q, q, 0, TAU, k < 7 ? "#ffe468" : mix(null, "#d8ac10", 0.6), k < 5 ? 2 : 1);
        }
        part("#5a3c04", () => oval(x, y, r, r, ball(x - 1, y - 1, r * 1.5, r * 1.5, k < 12 ? ["#d8880c", "#ffcc30", "#ffe468", "#fff6b0"] : ["#6a5004", "#a87c08", "#d8ac10"], 0.3)), 1);
        px(x - 1, y - 2, "#ffffff");
        if (k < 3) spark(x, y, 9, "#ffe468", "#ffffff");
      } else {
        oval(x, y, 1, 1, "#2c7a4a");
      }
    }
    for (let i = 0; i < 70; i++) {
      const b = 3.6 + i * 0.012;
      px(82 + Math.cos(b) * 48, 82 + Math.sin(b) * 48, i % 17 < 12 ? mix(null, "#b4f4d0", 0.55) : null);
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
return treasure_radar_ping_hi;
},
function(){
const windmill_bakery_hi = (() => {
// Pixel Grove s1 6101-6125　#6116 風車羽根の小さなパン屋　12fps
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
  const stone = ["#8a7448", "#b49c68", "#d4bd88", "#ead6a4", "#f8e9c0", "#fff6dc"];
  const tile = ["#560a1c", "#82142a", "#b02434", "#d83c40", "#f86458", "#ffa080"];
  const wood = ["#341a0a", "#5a3018", "#82491f", "#aa682c", "#d29046", "#f0bc70", "#fcdca4"];
  const out = "#241018";
  const base = bake(() => {
    part(out, () => {
      rect(36, 54, 15, 36, (x, y) => {
        const mortar = y % 6 === 0 || (x + (y / 6 | 0) * 4) % 8 === 0;
        return mortar ? "#d8a888" : x < 40 ? "#c8785a" : x < 46 ? "#a85a44" : "#843c30";
      });
      rect(33, 50, 21, 7, grad(33, 50, 54, 57, ["#e8a080", "#b86a4c", "#843c30"], 0.4));
    });
    part(out, () => {
      const wall = (x, y) => {
        const row = y / 9 | 0, bx = x + (row % 2) * 8;
        const mortar = y % 9 === 0 || bx % 17 === 0;
        const v = 4.4 - (x > 112 ? 1.8 : 0) - (y < 94 && x > 60 ? 0.4 : 0) + (hash(bx / 17 | 0, row) - 0.5) * 1.4 + (mortar ? -1.6 : y % 9 === 1 ? 0.8 : 0);
        return pick(stone, v + (bay(x, y) - 0.5) * 0.5);
      };
      rect(32, 89, 96, 52, wall);
      poly([[52, 89], [93, 56], [128, 89]], wall);
    }, 2);
    part(out, () => {
      poly([[25, 92], [52, 60], [82, 60], [59, 92]], (x, y) => {
        const row = (y - 60) / 6 | 0, k = (x + row * 4) % 9;
        return pick(tile, (y % 6 === 0 ? 0.6 : y % 6 === 1 ? 4 : 2.8) + (k === 0 ? -1.4 : k < 3 ? 0.6 : 0) + (bay(x, y) - 0.5) * 0.4);
      });
      trail([[53, 94], [93, 60], [136, 95]], tile[2], 9);
      trail([[52, 91], [93, 57], [135, 91]], tile[4], 3);
      trail([[53, 97], [93, 64], [134, 98]], tile[1], 2);
      trail([[53, 89], [93, 56]], tile[5]);
    }, 2);
    part(out, () => {
      rect(69, 113, 29, 28, "#5a3018");
      oval(83, 113, 14, 11, "#5a3018");
    });
    for (let x = 71; x < 97; x++) {
      const top = 113 - Math.round(9 * Math.sqrt(Math.max(0, 1 - ((x - 83.5) / 13) * ((x - 83.5) / 13))));
      rect(x, top, 1, 141 - top, (x - 71) % 6 === 0 ? wood[1] : (x - 71) % 6 === 1 ? wood[5] : x < 84 ? wood[3] : wood[2]);
    }
    rect(71, 119, 8, 3, "#2a2240");
    rect(71, 133, 8, 3, "#2a2240");
    part("#6a3c04", () => oval(91, 127, 2.6, 2.6, ball(90, 126, 4, 4, ["#e09a12", "#ffd03a", "#fff3a0"])), 1);
    part(out, () => rect(41, 108, 20, 20, grad(41, 108, 61, 128, ["#fff6c0", "#ffe478", "#ffc040", "#f09a20"], 0.6)));
    rect(50, 108, 2, 20, wood[2]);
    rect(41, 117, 20, 2, wood[2]);
    line(43, 111, 47, 115, "#ffffff");
    part(out, () => rect(38, 128, 26, 5, grad(0, 128, 0, 133, [wood[5], wood[3], wood[2]], 0.3)), 1);
    for (let k = 0; k < 5; k++) oval(41 + k * 5, 127, 2, 2, k % 2 ? "#e8364a" : "#ff8ab0");
    part("#6a3408", () => oval(112, 119, 14, 9, ball(107, 114, 20, 14, ["#8a4a10", "#b86c1c", "#d8913e", "#f0b864", "#ffd89c"], 0.4)), 1);
    for (let x = 104; x <= 118; x += 7) line(x, 113, x + 4, 119, "#ffe8bc", 2);
    part(out, () => rect(23, 142, 116, 6, grad(0, 142, 0, 148, ["#a9cc62", "#7a9a48", "#54703a"], 0.6)));
    for (let x = 24; x < 138; x += 2) {
      line(x, 143, x + (x % 3) - 1, 139 - (hash(x, 1) * 4 | 0), hash(x, 2) > 0.5 ? "#a9cc62" : "#7a9a48");
      if (hash(x, 3) > 0.93) oval(x, 141, 1, 1, "#fff0f4");
    }
  });
  return f => {
    const t = f % 32;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16 * 2 / 3) % 16) / 16;
      const r = 4 + p * 7;
      const x = 43 - p * 12 + Math.sin(p * 6) * 2, y = 42 - p * 21;
      part("#7c84ac", () => {
        const cs = ["#b4bcdc", "#d4daf0", "#eef1ff", "#ffffff"];
        oval(x, y, r, r * 0.85, ball(x - 2, y - 2, r * 1.3, r * 1.2, cs, 0.4));
        oval(x + r * 0.7, y + r * 0.3, r * 0.6, r * 0.5, ball(x + r * 0.5, y, r, r, cs, 0.4));
      }, 1);
    }
    stamp(base);
    const a = t * TAU / 4 / 32;
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4 + 0.35;
      const c = Math.cos(b), s = Math.sin(b);
      const Q = (u, v) => [94 + c * u - s * v, 72 + s * u + c * v];
      part(out, () => {
        poly([Q(11, 2), Q(49, 2), Q(49, 17), Q(16, 15)], grad(...Q(12, 2), ...Q(48, 16), ["#fff0cc", "#f8dca4", "#e8c488", "#d0a66c"], 0.5));
        for (let u = 19; u < 49; u += 7) line(...Q(u, 2), ...Q(u, 15), wood[3]);
        line(...Q(14, 9), ...Q(48, 9.5), wood[3]);
        line(...Q(13, 16), ...Q(49, 17), wood[2]);
        line(...Q(0, 0), ...Q(52, 0), wood[3], 5);
        line(...Q(2, -1), ...Q(50, -1), wood[5]);
      }, 1);
    }
    part(out, () => oval(94, 72, 8, 8, ball(91, 69, 11, 11, wood.slice(1), 0.3)));
    oval(94, 72, 2.4, 2.4, "#4c4668");
    px(93, 71, "#ffffff");
    if (t % 16 < 8) spark(46, 113, 3, "#ffffff", "#ffffff");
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
return windmill_bakery_hi;
},
function(){
const alchemist_satchel_hi = (() => {
// Pixel Grove s1 6101-6125　#6117 錬金術師の薬瓶鞄　12fps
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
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
  const leather = ["#220e08", "#3a1a10", "#56291a", "#743c24", "#945230", "#b46e40", "#d29060", "#eeb888"];
  const out = "#180804";
  const hide = (cx, cy, bias) => (x, y) => pick(leather, bias - (x - cx) / 38 - (y - cy) / 24 + (hash(x >> 1, y >> 1) - 0.5) * 0.9 + (bay(x, y) - 0.5) * 0.4);
  const liquid = [["#6a0c28", "#a81c40", "#e8364a", "#ff7a88", "#ffc4cc"], ["#0c5030", "#1a8a50", "#32cc66", "#86f0a4", "#d8ffe4"], ["#123878", "#2060b4", "#3a9cf0", "#8cd0ff", "#dcf2ff"]];
  const brass = ["#7a4a08", "#a86c10", "#d8a020", "#ffd048", "#fff0a8"];
  const bag = bake(() => {
    part(out, () => arc(82, 60, 37, 37, Math.PI, TAU, leather[3], 10), 2);
    arc(82, 60, 40, 40, 3.3, 4.8, leather[6], 2);
    arc(82, 60, 37, 37, 3.3, 6.1, leather[1]);
    for (let k = 0; k < 18; k++) {
      const b = 3.3 + k * 0.165;
      px(82 + Math.cos(b) * 34, 60 + Math.sin(b) * 34, leather[7]);
    }
    for (const x of [45, 119]) part("#3a2404", () => {
      rect(x - 6, 54, 13, 13, grad(x - 6, 54, x + 7, 67, brass.slice().reverse(), 0.3));
      oval(x, 60, 2.4, 2.4, leather[1]);
    });
    part(out, () => {
      rect(29, 65, 107, 63, hide(70, 88, 3.4));
      oval(82, 124, 53, 14, hide(70, 118, 2.4));
    }, 2);
    part(out, () => {
      rect(27, 55, 111, 21, hide(60, 62, 4.8));
      oval(82, 74, 55, 14, hide(60, 68, 4.6));
      rect(29, 56, 107, 2, leather[6]);
    }, 2);
    for (let x = 32; x < 134; x += 6) {
      const y = 64 + Math.round(Math.sqrt(Math.max(0, 1 - ((x - 82) / 55) * ((x - 82) / 55))) * 18);
      rect(x, y, 3, 1, leather[7]);
      px(x + 1, y + 1, leather[1]);
    }
    part("#3a2404", () => rect(73, 73, 19, 19, grad(73, 73, 92, 92, brass.slice().reverse(), 0.3)));
    part("#3a2404", () => rect(79, 79, 7, 10, leather[1]), 1);
    rect(75, 75, 4, 2, "#ffffff");
  });
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const tilt = Math.sin(ph) * 0.09;
    const scene = bake(() => {
      stamp(bag);
      [42, 82, 122].forEach((x, i) => {
        const c = liquid[i];
        const slosh = Math.sin(ph + i * 1.3) * 3;
        part("#2c4470", () => {
          rect(x - 5, 89, 11, 12, bands(x, 6, ["#e8f6ff", "#ffffff", "#c8e4fc", "#a8ccee"], 0.3));
          oval(x, 112, 12.5, 14.5, bands(x, 13, ["#e8f6ff", "#ffffff", "#d0e8fc", "#c0dcf8", "#a8ccee", "#8cb4e0"], 0.4));
        }, 2);
        for (let dx = -10; dx <= 10; dx++) {
          const y = Math.round(104 + slosh * dx / 10);
          for (let yy = y; yy <= 125; yy++) {
            if (dx * dx / 112 + (yy - 112) * (yy - 112) / 160 > 1) continue;
            const depth = (yy - y) / 22;
            px(x + dx, yy, pick(c, 3.2 - depth * 2.6 - dx / 9 + (bay(x + dx, yy) - 0.5) * 0.7));
          }
          if (Math.abs(dx) < 10) {
            px(x + dx, y, c[4]);
            px(x + dx, y + 1, c[3]);
          }
        }
        rect(x - 7, 89, 15, 3, "#e8f6ff");
        rect(x - 7, 91, 15, 1, "#8cb4e0");
        part(out, () => rect(x - 6, 80, 13, 8, bands(x, 7, ["#e8b86c", "#f8d498", "#c98a45", "#9a5f2c"], 0.4)), 1);
        for (let k = 0; k < 8; k++) px(x - 5 + (k * 5) % 11, 81 + (k * 3) % 6, "#7a4a20");
        line(x - 8, 108, x - 7, 118, "#ffffff", 2);
        line(x - 6, 104, x - 4, 102, "#ffffff");
        rect(x - 3, 93, 2, 7, "#ffffff");
        const by = 122 - ((t + i * 8) % 12) * 1.1;
        oval(x + 3, by, 1.4, 1.4, c[4]);
        oval(x - 2, by + 4, 1, 1, c[3]);
      });
      part(out, () => {
        rect(28, 119, 109, 12, hide(60, 120, 4.2));
        rect(28, 120, 109, 2, leather[6]);
        for (let x = 33; x < 134; x += 6) rect(x, 127, 3, 1, leather[7]);
      });
      for (const x of [62, 102]) part("#3a2404", () => {
        rect(x - 4, 120, 9, 9, grad(x - 4, 120, x + 5, 129, brass.slice().reverse(), 0.3));
        rect(x - 1, 123, 3, 3, leather[1]);
      }, 1);
    });
    spin(scene, 82, 34, tilt);
    [[42, 0], [82, 8], [122, 16]].forEach(([x, lag]) => {
      const s = (t + lag) % 24;
      if (s < 7) spark(x - Math.round(Math.sin(tilt) * 70), 103, s < 2 || s > 4 ? 3 : 7, "#fff0a8", "#ffffff");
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
return alchemist_satchel_hi;
},
function(){
const autumn_ginkgo_fan_hi = (() => {
// Pixel Grove s1 6101-6125　#6118 舞い落ちる銀杏の扇葉　12fps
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
  const gold = ["#8a4c04", "#b87008", "#e09610", "#f8b818", "#ffd030", "#ffe45c", "#fff29c", "#fffce0"];
  const out = "#5a2c04";
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    const leaf = (bx, by, ang, len, bias) => {
      part(out, () => {
        const pts = [[bx, by]];
        for (let i = 0; i <= 48; i++) {
          const u = i / 48, b = ang - 0.83 + u * 1.66;
          const notch = Math.max(0, 1 - Math.abs(u - 0.5) * 10) * len * 0.27;
          const r = len - notch + Math.sin(u * 37) * 1.6 + Math.sin(u * 13) * 1.2;
          pts.push([bx + Math.sin(b) * r, by - Math.cos(b) * r]);
        }
        poly(pts, (x, y) => {
          const d = Math.hypot(x - bx, y - by);
          const q = d / len, th = Math.atan2(x - bx, by - y) - ang;
          const vein = Math.sin(th * 34 + q * 3);
          const v = bias + 1.6 + q * 3.6 + Math.sin(th * 3.4 - 1) * 0.8 + (vein > 0.72 ? 1 : vein < -0.8 ? -0.8 : 0) + (q > 0.93 ? 0.9 : 0);
          return pick(gold, v + (bay(x, y) - 0.5) * 0.6);
        });
      }, 2);
    };
    const stem = (x0, y0, x1, y1) => part(out, () => {
      line(x0, y0, x1, y1, "#c89018", 5);
      line(x0 - 1, y0, x1 - 1, y1, "#ffd860");
    }, 1);
    stem(82, 146, 58, 114);
    leaf(58, 114, -0.64 + Math.sin(ph) * 0.09, 43, -0.4);
    stem(82, 146, 106, 114);
    leaf(106, 114, 0.66 + Math.sin(ph - 1.2) * 0.09, 43, -0.8);
    stem(84, 149, 82, 105);
    leaf(82, 105, Math.sin(ph - 2.2) * 0.11, 68, 0.2);
    const gx = 14 + t * 6.4;
    for (let y = 22; y < 132; y++) {
      const x = Math.round(gx - (y - 74) * 0.5);
      for (let k = 0; k < 9; k++) {
        const i = y * N + x + k;
        if (x + k > 2 && x + k < N - 3 && g[i] && g[i - 3] && g[i + 3] && g[i] !== col(out)) {
          if (bay(x + k, y) < 0.85 - Math.abs(k - 4) * 0.16) px(x + k, y, k === 4 ? gold[7] : gold[6]);
        }
      }
    }
    if (t < 9) spark(122, 42, t < 2 || t > 6 ? 4 : 8, "#ffd030", "#ffffff");
    if (t > 16 && t < 25) spark(32, 58, t < 19 || t > 22 ? 3 : 6, "#ffd030", "#ffffff");
    for (const [x0, y0, lag] of [[28, 128, 0], [134, 132, 16]]) {
      const p = ((t + lag) % 32) / 32;
      const x = x0 + Math.sin(p * TAU) * 6, y = y0 - 8 + p * 20;
      if (p < 0.9) part(out, () => poly([[x, y], [x - 4, y - 5], [x, y - 7], [x + 1, y - 5], [x + 4, y - 6]], gold[4]), 1);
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
return autumn_ginkgo_fan_hi;
},
function(){
const bookbinder_press_hi = (() => {
// Pixel Grove s1 6101-6125　#6119 製本職人のねじ締め機　12fps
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
function pulse(t, a, b, c, d) {
  return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
}
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const iron = ["#0e0c18", "#1c1a2a", "#2c2940", "#3e3b58", "#545174", "#706e96", "#9a98be", "#c8c6e4"];
  const brass = ["#7a4a08", "#a86c10", "#d8a020", "#ffd048", "#fff0a8"];
  const wood = ["#5a3018", "#8a5028", "#b4763c", "#d9a25c", "#f4ce8e"];
  const out = "#08060f";
  const post = cx => bands(cx, 9, [iron[4], iron[6], iron[4], iron[3], iron[2], iron[3]], 0.4);
  const frame = bake(() => {
    part(out, () => {
      rect(24, 58, 18, 76, post(33));
      rect(122, 58, 18, 76, post(131));
    }, 2);
    part(out, () => {
      rect(24, 50, 116, 19, grad(0, 50, 0, 69, [iron[5], iron[4], iron[3], iron[2]], 0.6));
      rect(26, 51, 112, 2, iron[7]);
      rect(26, 65, 112, 1, iron[1]);
    }, 2);
    part(out, () => {
      rect(17, 130, 130, 15, grad(0, 130, 0, 145, [iron[5], iron[4], iron[3], iron[2], iron[1]], 0.6));
      rect(19, 131, 126, 2, iron[7]);
    }, 2);
    for (const [x, y] of [[33, 59], [131, 59], [33, 138], [131, 138]]) {
      part(out, () => oval(x, y, 3.6, 3.6, ball(x - 1, y - 1, 5, 5, brass, 0.3)), 1);
      line(x - 2, y, x + 2, y, brass[0]);
    }
    for (let i = 0; i < 160; i++) px(26 + hash(i, 1) * 112, 55 + hash(i, 2) * 10, iron[hash(i, 3) > 0.5 ? 5 : 2]);
  });
  return f => {
    const t = f % 32;
    const k = pulse(t, 2, 14, 20, 30);
    const down = Math.round(k * 11);
    stamp(frame);
    const py = 86 + down;
    part(out, () => {
      rect(73, 69, 19, py - 69, bands(82, 10, ["#dfe6f4", "#ffffff", "#c4cee4", "#9aa8c4", "#66728c", "#8a98b4"], 0.3));
      for (let y = 71 + (t % 6); y < py; y += 6) {
        line(73, y + 2, 91, y - 2, "#3c465c", 2);
        line(73, y + 4, 91, y, "#eef4ff");
      }
    });
    part(out, () => {
      const top = py + 12;
      rect(42, top, 80, 130 - top, (x, y) => y % 4 === 0 ? "#cbbf9a" : x > 108 ? "#e8dcb8" : y % 4 === 1 ? "#fffdf2" : "#f7efd8");
      rect(40, top, 84, 5, grad(0, top, 0, top + 5, ["#ff7a70", "#c22f3a", "#8a1c28"], 0.3));
      rect(40, 125, 84, 5, grad(0, 125, 0, 130, ["#c22f3a", "#8a1c28", "#5c0c1c"], 0.3));
      rect(40, top, 11, 130 - top, bands(45, 6, ["#c22f3a", "#e8584a", "#c22f3a", "#8a1c28"], 0.3));
      rect(40, top + 6, 11, 1, brass[3]);
      rect(40, 122, 11, 1, brass[3]);
    });
    part(out, () => {
      rect(40, py, 84, 12, grad(0, py, 0, py + 12, [iron[6], iron[4], iron[3], iron[2], iron[1]], 0.5));
      rect(42, py + 1, 80, 2, iron[7]);
    }, 2);
    const spinA = k * TAU * 0.75;
    part(out, () => rect(77, 23, 11, 28, bands(82, 6, ["#dfe6f4", "#ffffff", "#9aa8c4", "#66728c"], 0.3)));
    const rim = (a0, a1) => {
      arc(82, 30, 45, 15, a0, a1, iron[3], 8);
      arc(82, 28, 45, 15, a0, a1, iron[5], 3);
    };
    part(out, () => rim(3.14, TAU), 1);
    part(out, () => {
      for (let i = 0; i < 6; i++) {
        const b = spinA + i * TAU / 6;
        line(82, 29, 82 + Math.cos(b) * 42, 29 + Math.sin(b) * 13.5, iron[4], 5);
        line(82, 28, 82 + Math.cos(b) * 40, 28 + Math.sin(b) * 12.5, iron[6]);
      }
    }, 1);
    part(out, () => rim(0, 3.14), 1);
    arc(82, 27, 45, 15, 3.4, 4.8, iron[7], 2);
    arc(82, 27, 45, 15, 0.5, 1.4, iron[6]);
    for (let i = 0; i < 2; i++) {
      const b = spinA + i * Math.PI;
      const x = 82 + Math.cos(b) * 45, y = 30 + Math.sin(b) * 15;
      part(out, () => oval(x, y - 1, 5.4, 9, ball(x - 2, y - 4, 8, 12, wood, 0.3)), 1);
    }
    part("#3a2404", () => oval(82, 27, 10, 7, ball(79, 24, 14, 11, brass, 0.3)));
    oval(82, 26, 2.4, 1.8, brass[0]);
    if (t > 13 && t < 21) for (const s of [-1, 1]) {
      line(82 + s * 50, 108, 82 + s * 60, 102, "#f6a23c", 2);
      line(82 + s * 50, 117, 82 + s * 63, 117, "#ffc85a", 2);
      spark(82 + s * 55, 98, 3, "#ffd048", "#ffffff");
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
return bookbinder_press_hi;
},
function(){
const crystal_crab_hi = (() => {
// Pixel Grove s1 6101-6125　#6120 水晶甲羅の小さなカニ　12fps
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
  const aq = ["#062c44", "#0e4c6a", "#14708e", "#1f94b0", "#35bcd4", "#6adcea", "#aaf4f8", "#eaffff"];
  const vio = ["#2a1050", "#4a2080", "#6c34a8", "#9050cc", "#b478e8", "#d4a8fa", "#f0d8ff", "#ffffff"];
  const out = "#04182c";
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const dx = Math.round(Math.sin(ph) * 7);
    const cx = 82 + dx;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const lift = Math.max(0, Math.sin(ph * 2 + k * 2.1 + (s > 0 ? 0 : 3.14))) * 7;
        const knee = [cx + s * (45 + k * 2), 108 + k * 7 - lift], foot = [cx + s * (42 + k * 4), 129 + k * 6 - lift];
        part(out, () => {
          trail([[cx + s * (25 + k * 2), 109 + k * 4], knee], aq[3], 7);
          trail([knee, foot], aq[2], 4);
          line(cx + s * (27 + k * 2), 107 + k * 4, knee[0], knee[1] - 2, aq[5]);
          oval(knee[0], knee[1], 3, 3, aq[4]);
          px(knee[0] - 1, knee[1] - 1, aq[7]);
        }, 1);
      }
    }
    for (const s of [-1, 1]) {
      const open = Math.max(0, Math.sin(ph * 2 + (s > 0 ? 0 : Math.PI)));
      const x = cx + s * 43, y = 71 - Math.round(open * 5);
      part(out, () => {
        trail([[cx + s * 29, 100], [cx + s * 48, 91], [x, y + 9]], aq[3], 9);
        oval(cx + s * 48, 91, 6, 6, ball(cx + s * 48 - 2, 89, 8, 8, aq.slice(1), 0.3));
      });
      part(out, () => {
        oval(x, y, 15, 15, ball(x - 4, y - 5, 21, 21, aq, 0.35));
        poly([[x - 3, y - 23], [x + 4, y - 23], [x + 2, y - 7], [x - 12, y - 10]], "");
        const gap = 2 + open * 11;
        poly([[x - gap * 0.5 - 10, y - 18 + (1 - open) * 4], [x - 11, y - 2], [x - 2, y - 7]], grad(x - 12, y - 20, x, y - 4, [aq[7], aq[5], aq[3]], 0.4));
        poly([[x + gap * 0.5 + 8, y - 20 + (1 - open) * 4], [x + 12, y - 2], [x + 2, y - 7]], grad(x + 2, y - 20, x + 12, y - 4, [aq[6], aq[4], aq[2]], 0.4));
      }, 2);
      arc(x, y, 10, 10, 3.3, 4.4, aq[7], 2);
    }
    const shard = (x, y, w, h, lean) => part("#1c0838", () => {
      const tip = [x + lean, y - h], sl = [x - w + lean * 0.7, y - h + w * 1.3], sr = [x + w + lean * 0.7, y - h + w * 1.3], mid = [x + lean * 0.55, y - h + w * 1.9];
      poly([[x - w, y], sl, mid, [x, y]], grad(x, y - h, x, y, [vio[6], vio[5], vio[4], vio[3]], 0.5));
      poly([[x, y], mid, sr, [x + w, y]], grad(x, y - h, x, y, [vio[4], vio[3], vio[2], vio[1]], 0.5));
      poly([sl, tip, mid], vio[5]);
      poly([mid, tip, sr], vio[3]);
      line(x, y - 2, ...mid, vio[6]);
      line(...mid, ...tip, vio[7]);
      line(x - w + 3, y - 5, sl[0] + 3, sl[1] + 3, vio[6]);
    }, 2);
    shard(cx - 19, 97, 7, 41, -10);
    shard(cx + 21, 97, 7, 37, 10);
    shard(cx, 95, 11, 59, 0);
    shard(cx - 10, 100, 7, 30, -2);
    shard(cx + 11, 102, 7, 28, 4);
    part(out, () => oval(cx, 112, 37, 21, ball(cx - 7, 104, 50, 33, aq, 0.35)), 2);
    for (const [x, y, r] of [[-26, 113, 2], [-15, 124, 3], [19, 123, 2], [28, 110, 3], [-4, 128, 2], [8, 98, 2]]) {
      oval(cx + x, y, r, r * 0.8, aq[2]);
      px(cx + x - 1, y - 1, aq[6]);
    }
    arc(cx - 4, 110, 26, 14, 3.5, 4.5, aq[7], 2);
    for (const s of [-1, 1]) {
      part(out, () => {
        line(cx + s * 12, 100, cx + s * 14, 91, aq[4], 5);
        oval(cx + s * 14, 87, 7.5, 7.5, ball(cx + s * 14 - 2, 85, 11, 11, ["#a8c8e8", "#d8ecff", "#f4fbff", "#ffffff"], 0.3));
      });
      oval(cx + s * 14, 88, 3.6, 4.4, "#0a1430");
      rect(cx + s * 14 - 3, 85, 2, 2, "#ffffff");
      px(cx + s * 14 + 1, 90, "#6adcea");
      oval(cx + s * 22, 114, 5, 2.4, "#ff9ac0");
    }
    trail([[cx - 9, 113], [cx - 4, 118], [cx + 4, 118], [cx + 9, 113]], out, 2);
    for (const [x, y, lag] of [[0, 37, 0], [-30, 55, 9], [31, 61, 16]]) {
      const s = (t + lag) % 24;
      if (s < 7) spark(cx + x, y, s < 2 || s > 4 ? 3 : 8, "#e6c8ff", "#ffffff");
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
return crystal_crab_hi;
}
]);
