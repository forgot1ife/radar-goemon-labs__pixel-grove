window.pixelBatch("6121-hi",[
function(){
const watchmaker_craft_hi = (() => {
// Pixel Grove s1 6101-6125　#6121 歯車を組む時計職人　12fps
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

const paint = (() => {
  const skin = ["#84402c", "#aa5e42", "#c87a58", "#e09a74", "#f4ba92", "#ffd6b4", "#ffead4"];
  const hairC = ["#54546e", "#72748e", "#9698b0", "#bcbed2", "#dee0ec", "#fafbff"];
  const shirt = ["#1c2c4c", "#2c426a", "#3e5a8a", "#5476a8", "#7496c4"];
  const apron = ["#3a1c10", "#5a2e1c", "#7c4426", "#a06034", "#c8864c"];
  const brass = ["#6a4204", "#9c6c08", "#d0981c", "#f4c438", "#ffe478", "#fff8c8"];
  const wood = ["#4a2410", "#6e3a1c", "#8a5028", "#b4763c", "#d9a25c", "#f4ce8e"];
  const out = "#1c0e14";
  const gear = (x, y, r, a) => {
    part("#4a2c04", () => {
      for (let i = 0; i < 10; i++) {
        const b = a + i * TAU / 10;
        line(x, y, x + Math.cos(b) * (r + 3), y + Math.sin(b) * (r + 3), brass[Math.cos(b + 2.2) > 0 ? 3 : 2], 3);
      }
      oval(x, y, r, r, ball(x - 2, y - 2, r * 1.6, r * 1.6, brass, 0.3));
    }, 1);
    arc(x, y, r * 0.6, r * 0.6, 0, TAU, brass[1]);
    oval(x, y, r * 0.25, r * 0.25, brass[0]);
    px(x - r * 0.5, y - r * 0.5, brass[5]);
  };
  const base = bake(() => {
    part(out, () => poly([[22, 123], [28, 93], [47, 80], [91, 80], [111, 93], [118, 123]], grad(30, 80, 110, 123, [shirt[4], shirt[3], shirt[2], shirt[1]], 0.6)), 2);
    part(out, () => poly([[50, 82], [89, 82], [95, 123], [45, 123]], grad(50, 82, 94, 123, [apron[4], apron[3], apron[2], apron[1]], 0.5)));
    for (let y = 87; y < 120; y += 4) { px(49 - (y - 87) / 8, y, apron[4]); px(90 + (y - 87) / 8, y, apron[4]); }
    line(50, 84, 65, 101, apron[1], 3);
    line(89, 84, 74, 101, apron[1], 3);
    part(out, () => rect(68, 101, 18, 13, apron[2]), 1);
    line(72, 94, 72, 106, "#c4cee4", 2);
    line(78, 97, 79, 105, brass[3], 2);
    part(out, () => rect(61, 70, 19, 16, bands(70, 10, [skin[4], skin[3], skin[2], skin[1]], 0.4)));
    part(out, () => oval(70, 50, 29, 29, ball(62, 42, 40, 40, skin.slice(1), 0.35)), 2);
    for (const x of [40, 100]) part(out, () => oval(x, 52, 5, 7, ball(x - 1, 50, 7, 9, skin.slice(1))), 1);
    part(out, () => {
      oval(70, 31, 31, 18, ball(60, 22, 40, 28, hairC, 0.4));
      rect(39, 31, 9, 17, bands(43, 5, [hairC[4], hairC[3], hairC[2]]));
      rect(93, 31, 9, 17, bands(97, 5, [hairC[2], hairC[1], hairC[0]]));
    }, 2);
    for (let k = 0; k < 14; k++) arc(42 + k * 4.4, 33 + (k % 3), 8, 17, 3.9, 4.9, k % 2 ? hairC[2] : hairC[5]);
    part(out, () => rect(39, 36, 63, 8, grad(0, 36, 0, 44, [apron[4], apron[2], apron[1]], 0.3)));
    for (const x of [56, 85]) {
      part("#4a2c04", () => oval(x, 37, 12, 12, ball(x - 4, 33, 17, 17, brass, 0.3)), 2);
      part("#4a2c04", () => oval(x, 37, 7.5, 7.5, ball(x + 2, 40, 11, 11, ["#d8f6ff", "#8cd4f8", "#4aa8e0", "#2874b0"], 0.3)), 1);
      line(x - 5, 36, x - 1, 32, "#ffffff", 2);
      px(x + 3, 41, "#ffffff");
    }
    rect(68, 36, 5, 2, brass[2]);
    for (const x of [58, 81]) {
      oval(x, 57, 3, 2, "#241418");
      px(x - 1, 56, "#ffffff");
      line(x - 5, 52, x + 4, 52, hairC[3], 2);
    }
    trail([[71, 56], [69, 65], [73, 66]], skin[1], 2);
    line(68, 57, 67, 63, skin[6]);
    part("#54546e", () => {
      line(58, 69, 82, 69, hairC[4], 5);
      line(55, 73, 60, 69, hairC[3], 5);
      line(85, 73, 80, 69, hairC[2], 5);
      line(60, 67, 70, 68, hairC[5]);
    }, 1);
    line(65, 76, 75, 76, skin[0], 2);
    oval(55, 64, 5, 2.4, "#e87c68");
    oval(86, 64, 5, 2.4, "#d86c58");
    part(out, () => {
      rect(15, 121, 134, 13, (x, y) => pick(wood, 4.4 - (y > 130 ? 1.6 : 0) + (Math.sin(y * 1.9 + Math.sin(x * 0.075) * 3) > 0.82 ? -1.4 : 0) - (x - 82) / 90 + (bay(x, y) - 0.5) * 0.5));
      rect(15, 121, 134, 2, wood[5]);
      rect(22, 134, 120, 15, grad(0, 134, 0, 149, [wood[0], wood[2], wood[1]], 0.6));
    }, 2);
    part(out, () => rect(32, 138, 34, 7, wood[3]), 1);
    part(out, () => oval(49, 141, 3, 2, brass[3]), 1);
    part(out, () => oval(95, 118, 24, 8.5, grad(71, 110, 119, 127, [brass[4], brass[3], brass[2], brass[1]], 0.4)), 2);
    oval(95, 117, 18, 5.5, "#2c2638");
    for (let x = 83; x < 109; x += 8) { arc(x, 117, 3, 2, 0, TAU, brass[3]); px(x, 117, "#ff6a7c"); }
  });
  return f => {
    const t = f % 32;
    const drop = pulse(t, 2, 14, 21, 30);
    const gy = 86 + Math.round(drop * 28);
    stamp(base);
    part(out, () => line(34, 95, 43, 116, shirt[3], 12));
    line(32, 95, 39, 113, shirt[4], 2);
    part(out, () => {
      oval(52, 116, 10, 7, ball(49, 113, 14, 11, skin.slice(1), 0.3));
      line(55, 116, 73, 114, skin[4], 5);
      line(56, 114, 72, 112, skin[5]);
    });
    line(48, 114, 48, 120, skin[1]);
    line(53, 115, 53, 121, skin[1]);
    gear(85, 116, 4, t > 14 ? (t - 14) * 0.12 : 0);
    part("#2c3854", () => {
      line(125, gy - 28, 104, gy - 2, "#dfe6f4", 3);
      line(132, gy - 23, 108, gy + 2, "#9aa8c4", 3);
    }, 1);
    gear(101, gy, 7, t > 14 ? -(t - 14) * 0.12 : 0);
    part(out, () => line(113, 92, 137, gy - 13, shirt[2], 12));
    line(111, 89, 134, gy - 17, shirt[3], 3);
    part(out, () => oval(129, gy - 23, 10, 9, ball(126, gy - 26, 14, 13, skin.slice(1), 0.3)));
    line(124, gy - 20, 130, gy - 18, skin[1]);
    if (t >= 14 && t < 20) spark(101, 113, t < 16 ? 14 : t < 18 ? 9 : 5, "#ffe478", "#ffffff");
    if (t >= 14 && t < 18) for (const [a, b] of [[-16, -13], [18, -7], [3, -19]]) spark(101 + a, 113 + b, 3, "#ffd048", "#ffffff");
    if (t > 23 && t < 29) spark(52, 33, 7, "#d8f6ff", "#ffffff");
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
return watchmaker_craft_hi;
},
function(){
const download_tray_drop_hi = (() => {
// Pixel Grove s1 6101-6125　#6122 トレイに落ちる保存矢印　12fps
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
  const blue = ["#0c2a6c", "#1c54c4", "#2876e8", "#3f9cff", "#8cd4ff", "#d6f0ff"];
  const shell = ["#56668a", "#74869f", "#98abc8", "#bccde2", "#dce8f6", "#f4f9ff", "#ffffff"];
  const green = ["#0c6a3a", "#1fae5a", "#34d878", "#6dffa0", "#c4ffd8", "#f4fff8"];
  const out = "#18223c";
  return f => {
    const t = f % 24;
    const fall = [34, 34, 37, 41, 48, 59, 72, 83, 91, 96, 93, 91, 91, 91, 89, 84, 77, 69, 60, 50, 43, 39, 37, 34][t];
    const squash = t === 9 || t === 10 ? 7 : t === 8 ? 2 : t === 11 ? -2 : 0;
    const glow = t >= 9 && t < 19 ? (t < 14 ? 2 : 1) : 0;
    part(out, () => {
      poly([[30, 89], [134, 89], [147, 113], [17, 113]], grad(0, 89, 0, 113, [shell[0], shell[1], shell[2]], 0.5));
      poly([[35, 94], [129, 94], [138, 110], [26, 110]], glow ? (x, y) => {
        const d = Math.hypot((x - 82) / 54, (y - 104) / 12);
        return pick(green, (glow === 2 ? 5.4 : 3.6) - d * 3 + (bay(x, y) - 0.5));
      } : grad(0, 94, 0, 110, [shell[1], shell[2], shell[3]], 0.5));
    }, 2);
    line(31, 90, 133, 90, shell[3]);
    const h = 60 - squash * 2, y = fall - 17 + squash * 2;
    part(blue[0], () => {
      const w = 19 + squash * 2, hw = 41 + squash * 2;
      poly([[82 - w, y], [82 + w, y], [82 + w, y + h - 33], [82 + hw, y + h - 33], [82, y + h + 1], [82 - hw, y + h - 33], [82 - w, y + h - 33]], (x, yy) => {
        const u = (x - 82) / 40;
        return pick(blue, 3.3 - u * 1.9 - (yy - y) / h * 1.2 + (bay(x, yy) - 0.5) * 0.6);
      });
      line(82 - w + 3, y + 3, 82 - w + 3, y + h - 32, blue[5], 3);
      line(82 - w + 8, y + 3, 82 - w + 8, y + h - 34, blue[4]);
      line(82 - hw + 7, y + h - 31, 82 - w, y + h - 31, blue[5], 2);
      line(82 - hw + 10, y + h - 28, 80, y + h - 3, blue[4], 2);
      line(83, y + h - 3, 82 + hw - 8, y + h - 30, blue[1], 2);
      rect(82 - w + 3, y + 1, w * 2 - 5, 2, blue[4]);
    }, 3);
    part(out, () => {
      poly([[17, 113], [147, 113], [145, 135], [137, 143], [27, 143], [19, 135]], grad(0, 113, 0, 143, [shell[6], shell[5], shell[4], shell[3], shell[2], shell[1]], 0.6));
      rect(17, 113, 131, 3, shell[6]);
    }, 2);
    line(20, 119, 144, 119, shell[3]);
    line(24, 138, 140, 138, shell[0]);
    part("#44587e", () => rect(65, 125, 35, 10, glow ? grad(0, 125, 0, 135, [green[4], green[3], green[2], green[1]], 0.4) : grad(0, 125, 0, 135, [shell[0], shell[1], shell[2]], 0.4)), 1);
    for (const x of [28, 136]) oval(x, 130, 2.4, 2.4, glow ? green[3] : shell[1]);
    if (glow === 2) for (const [x, yy, r] of [[25, 76, 7], [138, 71, 5], [37, 51, 3], [128, 47, 4], [52, 84, 3], [113, 82, 3]]) spark(x, yy, r, green[2], green[5]);
    if (t >= 2 && t < 8) for (const [x, d] of [[49, 0], [115, 4]]) {
      line(x, fall - 36 + d, x, fall - 17 + d, "#8cb4ee", 2);
      line(x + (x < 82 ? -6 : 6), fall - 28 + d, x + (x < 82 ? -6 : 6), fall - 17 + d, "#b4c8ee");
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
return download_tray_drop_hi;
},
function(){
const sea_angel_clione_hi = (() => {
// Pixel Grove s1 6101-6125　#6123 羽ばたく流氷のクリオネ　12fps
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

const paint = (() => {
  const body = ["#4a78c0", "#6a9cd8", "#93c4f0", "#b8ddff", "#d6efff", "#f0faff", "#ffffff"];
  const pink = ["#a82860", "#d84880", "#ff70a0", "#ff9cc0", "#ffd0e0"];
  const out = "#24427c";
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const bob = Math.round(Math.sin(ph) * 7);
    const flap = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      const Q = (u, v) => [82 + s * u, v + bob];
      const lift = flap * 24;
      part(out, () => {
        poly([Q(13, 65), Q(25, 59 - lift * 0.3), Q(39, 57 - lift * 0.65), Q(56, 57 - lift), Q(65, 67 - lift), Q(62, 77 - lift * 0.8), Q(50, 89 - lift * 0.4), Q(29, 87), Q(13, 81)], (x, y) => {
          const u = Math.abs(x - 82);
          const v = 4.6 - u / 22 + Math.sin((y - bob + lift * u / 60) * 0.55) * 0.7;
          if (u > 46 && bay(x, y) < (u - 46) / 18) return pink[u > 57 ? 3 : 4];
          return pick(body, v + (bay(x, y) - 0.5) * 0.7);
        });
        for (let k = 0; k < 4; k++) line(...Q(14, 68 + k * 3.4), ...Q(52 - k * 3, 62 + k * 7 - lift * (0.86 - k * 0.11)), k % 2 ? body[6] : body[2]);
      }, 1);
    }
    part(out, () => {
      poly([[66, 22 + bob], [75, 36 + bob], [64, 41 + bob]], grad(66, 22, 75, 40, [body[5], body[4], body[2]], 0.3));
      poly([[98, 22 + bob], [89, 36 + bob], [100, 41 + bob]], grad(89, 22, 100, 40, [body[4], body[2], body[1]], 0.3));
      oval(82, 46 + bob, 21, 19, ball(74, 38 + bob, 31, 29, body.slice(1), 0.35));
    }, 2);
    part(out, () => {
      const sway = Math.sin(ph - 1) * 7;
      poly([[68, 65 + bob], [96, 65 + bob], [103, 88 + bob], [97, 112 + bob], [88 + sway, 131 + bob], [82 + sway * 1.3, 142 + bob], [76 + sway, 123 + bob], [63, 102 + bob], [61, 86 + bob]], bands(82, 22, [body[3], body[5], body[6], body[5], body[4], body[3], body[2], body[1]], 0.6));
    }, 2);
    oval(82, 82 + bob, 10, 17, ball(78, 74 + bob, 15, 26, pink, 0.5));
    oval(82, 89 + bob, 6, 8, mix(null, pink[1], 0.5));
    oval(82, 102 + bob, 5.4, 7.4, ball(80, 99 + bob, 8, 11, ["#d8582c", "#ff8a48", "#ffb878", "#ffe0b4"], 0.4));
    oval(78, 74 + bob, 2.4, 5, pink[4]);
    px(77, 70 + bob, "#ffffff");
    oval(82, 37 + bob, 7, 5.4, ball(80, 35 + bob, 10, 8, pink.slice(1), 0.4));
    for (const x of [72, 92]) {
      oval(x, 49 + bob, 3.2, 4.6, "#10204c");
      rect(x - 2, 46 + bob, 2, 2, "#ffffff");
      px(x + 1, 51 + bob, "#6a9cd8");
    }
    oval(66, 55 + bob, 3, 1.6, pink[3]);
    oval(98, 55 + bob, 3, 1.6, pink[3]);
    arc(82, 55 + bob, 4, 3, 0.4, 2.7, out);
    line(66, 82 + bob, 68, 100 + bob, "#ffffff", 3);
    line(69, 105 + bob, 72, 112 + bob, "#ffffff");
    arc(79, 43 + bob, 15, 13, 3.4, 4.5, "#ffffff", 2);
    for (const [x, y0, lag] of [[32, 132, 0], [132, 125, 10], [43, 39, 17], [121, 34, 5]]) {
      const p = ((t + lag) % 24) / 24;
      const y = y0 - p * 19;
      if (p < 0.8) {
        const r = 3 + p * 2.4;
        arc(x, y, r, r, 0, TAU, "#6a9cd8");
        arc(x, y, r - 1, r - 1, 3.3, 4.6, "#d6efff");
        px(x - 1, y - 1, "#ffffff");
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
return sea_angel_clione_hi;
},
function(){
const matcha_parfait_cup_hi = (() => {
// Pixel Grove s1 6101-6125　#6124 層が美しい抹茶パフェ　12fps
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
  const tea = ["#1e4210", "#2e5c1a", "#447c24", "#5e9c30", "#7eba40", "#a4d65c", "#cdee8c"];
  const cream = ["#b8ac90", "#d8cfb8", "#ece4ce", "#fbf5e4", "#ffffff"];
  const bean = ["#2c0812", "#4a1420", "#7c2c38", "#a44852", "#d87880"];
  const glass = "#3c5a86";
  const base = bake(() => {
    part(glass, () => oval(82, 142, 31, 8, ball(72, 138, 42, 12, ["#8cb4e0", "#b8d6f4", "#dcecff", "#ffffff"], 0.4)), 1);
    part(glass, () => rect(77, 123, 11, 19, bands(82, 6, ["#dcecff", "#ffffff", "#b8d6f4", "#8cb4e0"], 0.3)), 1);
    part(glass, () => {
      poly([[40, 65], [125, 65], [113, 105], [96, 123], [69, 123], [52, 105]], "#d8ecff");
      oval(82.5, 65, 42.5, 9, "#eef8ff");
    }, 2);
    const half = y => y < 105 ? 41 - (y - 65) * 0.29 : 29 - (y - 105) * 0.85;
    for (let y = 68; y <= 119; y++) {
      const w = half(y) - 3.4;
      for (let x = Math.ceil(82.5 - w); x <= 82.5 + w; x++) {
        const u = (x - 82.5) / w;
        const wav = y + Math.round(Math.sin(x * 0.29) * 2 + Math.sin(x * 0.13));
        const side = u < -0.6 ? 0.6 : u > 0.7 ? -1.1 : u > 0.3 ? -0.5 : 0;
        let c;
        if (wav < 80) c = pick(cream, 3 + side + (bay(x, y) - 0.5) * 0.6);
        else if (wav < 92) c = hash(x >> 1, y >> 1) > 0.88 ? tea[6] : pick(tea, 4 + side - (wav - 80) / 14 + (bay(x, y) - 0.5) * 0.7);
        else if (wav < 101) {
          const row = (wav - 92) / 5 | 0, bx = (x + row * 4) / 8 | 0, ex = (x + row * 4) % 8, ey = (wav - 92) % 5;
          c = ex === 0 || ey === 4 ? bean[0] : ex === 2 && ey === 1 ? bean[4] : bean[1 + ((hash(bx, row) * 3) | 0)];
        } else if (wav < 110) c = pick(cream, 2.6 + side + (bay(x, y) - 0.5) * 0.6);
        else c = pick(tea, 2.2 + side + (bay(x, y) - 0.5) * 0.8);
        px(x, y, c);
      }
    }
    for (const yy of [80, 92, 101, 110]) for (let x = Math.ceil(82.5 - half(yy) + 4); x <= 82.5 + half(yy) - 4; x++) px(x, yy - Math.round(Math.sin(x * 0.29) * 2 + Math.sin(x * 0.13)), yy === 92 ? tea[1] : yy === 110 ? cream[1] : "#ffffff");
    line(48, 72, 58, 102, "#ffffff", 4);
    line(61, 106, 66, 113, "#ffffff", 3);
    line(116, 72, 109, 97, "#eef8ff", 2);
    part(tea[0], () => oval(99, 51, 19, 17, (x, y) => {
      const b = ball(92, 43, 28, 26, tea.slice(1), 0.5)(x, y);
      return hash(x >> 1, y >> 1) > 0.92 ? tea[6] : hash(y >> 1, x >> 1) > 0.93 ? tea[2] : b;
    }), 2);
    part("#8a7c60", () => oval(64, 55, 19, 14, ball(58, 48, 28, 22, cream, 0.35)), 2);
    part("#8a7c60", () => oval(68, 43, 13, 9.5, ball(63, 39, 19, 15, cream, 0.35)), 1);
    part("#8a7c60", () => {
      oval(68, 34, 6.5, 6, ball(65, 31, 10, 9, cream, 0.3));
      poly([[65, 31], [74, 22], [71, 33]], cream[4]);
    }, 1);
    arc(64, 55, 14, 8, 0.4, 2.6, cream[1], 2);
    arc(68, 43, 9, 5.5, 0.4, 2.6, cream[1]);
    for (const [x, y] of [[50, 61], [88, 62]]) {
      part("#6c6890", () => oval(x, y, 10.5, 9.5, ball(x - 4, y - 4, 15, 14, ["#a8a4c4", "#c8c4dc", "#e4e1f0", "#f8f6ff", "#ffffff"], 0.35)), 2);
      oval(x - 4, y - 4, 2.4, 1.8, "#ffffff");
    }
    for (const [x, y] of [[108, 63], [117, 65], [111, 57], [103, 67]]) {
      part(bean[0], () => oval(x, y, 4.8, 3.8, ball(x - 2, y - 1, 7, 6, bean.slice(1), 0.3)), 1);
      px(x - 2, y - 2, "#ffd0d4");
    }
    part("#8a5a24", () => poly([[34, 60], [46, 40], [51, 43], [42, 63]], "#e8b86c"), 1);
    for (let k = 0; k < 4; k++) line(37 + k * 3, 57 - k * 5, 42 + k * 3, 59 - k * 5, "#b4763c");
    arc(82.5, 65, 41, 8.5, 0.1, 3.05, "#ffffff", 2);
    arc(82.5, 66, 39, 8, 0.2, 2.9, "#8cb4e0");
  });
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    stamp(base);
    const s = Math.sin(ph) * 6, lift = Math.sin(ph) * 2;
    part(tea[0], () => line(83, 42, 87 + s * 0.3, 29, tea[3], 3), 1);
    part(tea[0], () => {
      poly([[86 + s * 0.3, 30], [88 + s * 0.45, 21], [97 + s * 0.8, 15], [110 + s, 13 + lift], [106 + s * 0.85, 25], [96 + s * 0.6, 31]], grad(88, 32, 108, 14, [tea[2], tea[3], tea[4], tea[5]], 0.5));
      line(88 + s * 0.3, 29, 108 + s, 15 + lift, tea[6]);
      for (let k = 1; k < 4; k++) {
        line(87 + k * 5 + s * 0.5, 29 - k * 3.4, 94 + k * 5 + s * 0.6, 29 - k * 3, tea[2]);
        line(87 + k * 5 + s * 0.5, 29 - k * 3.4, 88 + k * 5 + s * 0.6, 22 - k * 3, tea[2]);
      }
    }, 1);
    for (const [x, y, lag, c] of [[127, 39, 0, "#a4d65c"], [32, 45, 11, "#a4d65c"], [106, 94, 22, "#ffffff"], [46, 114, 6, "#b8d6f4"]]) {
      const k = (t + lag) % 32;
      if (k < 8) spark(x, y, k < 2 || k > 5 ? 3 : 7, c, "#ffffff");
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
return matcha_parfait_cup_hi;
},
function(){
const tiptoe_feet_hi = (() => {
// Pixel Grove s1 6101-6125　#6125 背伸びするつま先　12fps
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

const paint = (() => {
  const near = ["#7a3428", "#a9614f", "#c87c60", "#e29a7a", "#f6bd97", "#ffd6b8", "#ffeada"];
  const far = ["#5c2828", "#844440", "#a65e4c", "#c27a5e", "#d99a74", "#eab390", "#f6c8a8"];
  const denim = ["#141c48", "#24346c", "#34488c", "#4a62b4", "#6c86cc", "#a8bcec"];
  return f => {
    const t = f % 24;
    const h = pulse(t, 2, 9, 15, 22);
    const leg = (ox, oy, c, d) => {
      const lift = Math.round(h * 15);
      const ax = 58 + ox + h * 7, ay = 115 + oy - lift;
      part("#46181c", () => {
        const bulge = h * 6;
        const mid = y => 60 + ox + h * 6 - (y > 100 + oy ? 2 : 0);
        const skin = (x, y) => {
          const u = (x - mid(y)) / (y > 98 + oy ? 11 : 15);
          let v = 3.9 - u * 2.1 - Math.abs(u + 0.35) * 0.8;
          if (y > 138 + oy) v -= 1;
          return pick(c, v + (bay(x, y) - 0.5) * 0.6);
        };
        poly([[47 + ox + h * 5, 36 + oy - lift], [74 + ox + h * 5, 36 + oy - lift], [75 + ox + h * 6, 56 + oy - lift], [73 + ox + h * 6, 72 + oy - lift], [70 + ox + h * 7, ay], [ax + 7, ay + 7], [ax - 7, ay + 7], [52 + ox + h * 7, ay - 7], [49 + ox + h * 5 - bulge * 0.5, 88 + oy - lift], [46 + ox - bulge + h * 5, 72 + oy - lift], [43 + ox - bulge * 0.7 + h * 5, 56 + oy - lift]], skin);
        const toeY = 139 + oy;
        const foot = (x, y) => pick(c, 4.6 - (y - ay) / Math.max(10, toeY - ay) * 2 - (x - ax) / 40 + (bay(x, y) - 0.5) * 0.6);
        poly([[ax - 9, ay - 2], [ax + 8, ay - 5], [82 + ox + h * 2, toeY - 15 - h * 4], [102 + ox, toeY - 7], [102 + ox, toeY], [82 + ox, toeY], [ax + 5, ay + 15], [ax - 7, ay + 17], [ax - 14, ay + 7]], foot);
        oval(ax - 2, ay + 7, 11.5, 10.5, ball(ax - 6, ay + 2, 17, 16, c.slice(1), 0.4));
        oval(95 + ox, toeY - 5, 9.5, 6, ball(92 + ox, toeY - 8, 13, 10, c.slice(2), 0.4));
      }, 2);
      const toeY = 139 + oy;
      arc(ax + 2, ay + 1, 4, 4, 0.2, 2.2, c[1]);
      oval(ax + 1, ay, 2, 2, c[6]);
      trail([[ax - 7, ay + 15], [ax + 3, ay + 14], [ax + 10, ay + 9], [79 + ox, toeY - 2]], c[1]);
      for (let k = 0; k < 3; k++) {
        line(88 + ox + k * 4, toeY - 6 + k, 88 + ox + k * 4, toeY, c[1]);
        px(89 + ox + k * 4, toeY - 6 + k, c[6]);
      }
      line(97 + ox, toeY - 6, 100 + ox, toeY - 4, "#fff0f0", 2);
      line(52 + ox + h * 5, 58 + oy - lift, 57 + ox + h * 7, 88 + oy - lift, h > 0.5 ? c[2] : c[5]);
      if (h > 0.5) {
        arc(49 + ox + h * 5, 66 + oy - lift, 8, 14, -0.8, 0.9, c[1], 2);
        arc(52 + ox + h * 5, 77 + oy - lift, 7, 9, 0.2, 1.3, c[2]);
        line(48 + ox + h * 3, 62 + oy - lift, 47 + ox + h * 3, 74 + oy - lift, c[6], 2);
      }
      line(67 + ox + h * 6, 48 + oy - lift, 65 + ox + h * 7, ay - 18, c[6], 2);
      part("#0a1030", () => {
        rect(43 + ox + h * 5, 26 + oy - lift, 39, 14, bands(62 + ox + h * 5, 20, [denim[3 - d], denim[4 - d], denim[3 - d], denim[2], denim[2 - d]], 0.4));
        rect(41 + ox + h * 5, 38 + oy - lift, 43, 9, bands(62 + ox + h * 5, 22, [denim[4], denim[5], denim[4], denim[3], denim[2]], 0.4));
        for (let k = 0; k < 40; k += 3) {
          px(43 + ox + h * 5 + k, 42 + oy - lift, denim[1]);
          px(44 + ox + h * 5 + k, 35 + oy - lift, "#ffc85a");
        }
      }, 2);
    };
    leg(31, -5, far, 1);
    leg(-4, 7, near, 0);
    if (h > 0.3) {
      const b = Math.round(Math.sin(t * TAU / 6) * 2);
      arc(50, 136, 22 + b, 15 + b, 2.3, 3.7, "#f6901c", 3);
      arc(50, 136, 31 + b, 21 + b, 2.5, 3.5, "#ffc85a", 2);
      spark(125, 108 - b, 7 + b, "#f6a23c", "#fff2c0");
      spark(138, 92 + b, 3, "#f6a23c", "#fff2c0");
    } else {
      line(17, 147, 33, 147, "#8ba0c6", 2);
      line(116, 148, 140, 148, "#8ba0c6", 2);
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
return tiptoe_feet_hi;
},
function(){
const spirometer_tube_hi = (() => {
  // 肺活量測定の吹き筒　12fps・48コマ
  const S = 164, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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

  const scene = (() => {
  const OL = C("#10234d"), W = C("#ffffff");
  const glass = ["#6f9fc4", "#8fbcd9", "#b0d5ea", "#cbe8f6", "#e2f4fc", "#f4fcff"].map(C);
  const blue = ["#10306e", "#1a4a9c", "#2569c4", "#3a8be4", "#63aef6", "#9fd2ff"].map(C);
  const red = ["#6e0f2a", "#a51832", "#d92c3e", "#f45256", "#ff8a7c", "#ffc4b4"].map(C);
  const tubeV = x => { const u = (x - 90) / 30; return clamp(0.95 - Math.abs(u + 0.25) * 0.75); };
  return f => {
    const rise = ease(seg(f, 4, 18)), fall = ease(seg(f, 30, 44));
    const bounce = f >= 18 && f < 30 ? Math.abs(Math.sin((f - 18) * Math.PI / 6)) * 0.14 * (1 - seg(f, 18, 30)) : 0;
    const h = clamp(rise * (1 - fall) - bounce);
    layer("back", () => {
      ell(92, 150, 54, 6, C("#c3cde0"));
      const hose = bez([68, 120], [42, 150], [18, 124], [30, 82], 48);
      part(OL, 1.6, () => {
        path(hose, 12, blue[2]);
        path(hose.map(p => [p[0] + 2, p[1] + 1]), 6, blue[1]);
        path(hose.map(p => [p[0] - 3, p[1] - 1]), 3, blue[4]);
      });
      for (let i = 2; i < hose.length - 2; i += 3) {
        const [a, b] = hose[i - 1], [c, d] = hose[i + 1], l = Math.hypot(c - a, d - b) || 1;
        const nx = -(d - b) / l * 5.5, ny = (c - a) / l * 5.5;
        line(hose[i][0] - nx, hose[i][1] - ny, hose[i][0] + nx, hose[i][1] + ny, 1.6, blue[0]);
        line(hose[i][0] - nx + 1, hose[i][1] - ny + 2, hose[i][0] + nx + 1, hose[i][1] + ny + 2, 1, blue[4]);
      }
      part(OL, 1.6, () => {
        rrect(18, 66, 32, 19, 7, ramp(blue, cylh(72, 15)));
        rrect(24, 54, 19, 13, 3, ramp(glass, cylv(32, 13)));
        ell(33.5, 55, 9, 3, glass[1]);
      });
      line(22, 70, 45, 70, 2, blue[5]); line(21, 81, 46, 81, 1, blue[0]);
      part(OL, 1.6, () => {
        rrect(62, 24, 56, 100, 5, ramp(glass, tubeV));
        ell(90, 122, 28, 8, ramp(glass, tubeV));
      });
      line(69, 32, 69, 114, 4, W); line(75, 34, 75, 96, 1, W); line(110, 36, 110, 112, 2, glass[5]); line(114, 30, 114, 118, 2, glass[0]);
      for (let i = 0; i <= 20; i++) {
        const y = 36 + i * 4, big = i % 5 === 0;
        line(big ? 101 : 106, y, 112, y, 1, big ? OL : blue[1]);
        if (big) { rect(95, y - 2, 3, 5, blue[1]); rect(96, y - 1, 1, 3, glass[5]); }
      }
      part(OL, 1.6, () => {
        rrect(58, 14, 64, 12, 4, ramp(blue, cylv(86, 36)));
        ell(90, 15, 31, 5, ramp(blue, x => 0.95 - (x - 60) / 110));
      });
      ell(90, 14, 22, 3, blue[1]); ell(90, 15, 18, 2, blue[0]);
      part(OL, 1.6, () => {
        poly([[60, 122], [66, 128], [90, 132], [114, 128], [120, 122], [138, 142], [134, 148], [46, 148], [42, 142]], ramp(blue, cylv(86, 56)));
      });
      line(47, 141, 133, 141, 1, blue[5]); line(44, 145, 136, 145, 2, blue[0]);
      part(OL, 1, () => rrect(76, 134, 28, 7, 3, blue[1]));
      for (let i = 0; i < 5; i++) ell(80 + i * 5, 137, 1.4, 1.4, i < 3 ? C("#ffe27a") : blue[3]);
    });
    const y = Math.round(115 - h * 78);
    part(OL, 1.4, () => {
      ell(90, y + 5, 22, 6, ramp(red, x => cylv(88, 25)(x) * 0.65));
      rect(68, y, 45, 5, ramp(red, x => cylv(88, 25)(x) * 0.75));
      ell(90, y, 22, 6, ramp(red, lit(82, y - 4, 32, 14)));
    });
    ell(82, y - 2, 7, 1.6, red[5]); ell(96, y + 1, 4, 1, red[3]);
    line(69, y - 10, 69, y + 9, 2, W);
    if (f >= 3 && f < 22) for (let i = 0; i < 4; i++) {
      const t = (f * 3 + i * 9) % 26, x = 17 + i * 11;
      line(x, 22 + t, x, 28 + t, 2, blue[4]); put(x, 29 + t, blue[2]); put(x, 20 + t, glass[3]);
    }
    if (f >= 18 && f < 30) {
      spark(134, 30, 5 + (f % 3) * 2, blue[3], W); spark(48, 28, 4 + ((f + 1) % 3) * 2, blue[4], W); spark(132, 58, 3 + ((f + 2) % 3), C("#ffc83a"), W);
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
return spirometer_tube_hi;
},
function(){
const electric_shoe_polisher_hi = (() => {
  // 電動靴磨きマシン　12fps・24コマ
  const S = 164, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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

  const scene = (() => {
  const OL = C("#1b1830"), W = C("#ffffff");
  const steel = ["#373d59", "#56607f", "#7d88a6", "#a9b3cb", "#d0d8e8", "#f2f6fd"].map(C);
  const red = ["#4a0d22", "#7a142c", "#ab2034", "#d8383f", "#f4635a", "#ffa08a"].map(C);
  const dark = ["#14111f", "#221e33", "#332e4a", "#4a4466", "#6a6390", "#9a93bc"].map(C);
  function wheel(cx, cy, rot, cols) {
    part(OL, 1.6, () => {
      for (let y = -38; y <= 38; y++) for (let x = -38; x <= 38; x++) {
        const r = Math.hypot(x, y);
        if (r > 34) continue;
        const t = (Math.atan2(y, x) - rot) / TAU * 48 + 96, s = Math.floor(t) % 48, fr = t - Math.floor(t);
        const edge = 29 + hash(s, 3) * 5 - Math.abs(fr - 0.5) * 3;
        if (r > edge) continue;
        const light = clamp(0.55 - (x + y) / 80 + (hash(s, 5) - 0.5) * 0.55 - (fr > 0.72 ? 0.28 : 0) + (r > 26 ? 0.08 : 0) - (r < 16 ? 0.2 : 0));
        put(cx + x, cy + y, cols[Math.floor(light * 5.99)]);
      }
    });
    part(OL, 1.4, () => ell(cx, cy, 12, 12, ramp(steel, lit(cx, cy, 13, 13))));
    ell(cx, cy, 7, 7, ramp(steel, lit(cx + 3, cy + 3, 9, 9)));
    part(OL, 1, () => ell(cx, cy, 3, 3, steel[2]));
    for (let i = 0; i < 3; i++) { const a = rot * 4 + i * TAU / 3; ell(cx + Math.cos(a) * 8.5, cy + Math.sin(a) * 8.5, 1.3, 1.3, OL); }
    put(cx - 1, cy - 1, W);
  }
  return f => {
    const j = f % 4 < 2 ? 0 : 1;
    layer("base", () => {
      ell(82, 146, 70, 7, C("#c0c8dc"));
      part(OL, 1.6, () => {
        rrect(12, 110, 140, 30, 10, ramp(steel, (x, y) => 0.88 - (y - 110) / 40 - (x - 12) / 700));
        rrect(24, 139, 18, 7, 3, dark[2]); rrect(122, 139, 18, 7, 3, dark[2]);
      });
      line(20, 113, 144, 113, 2, steel[5]); line(14, 132, 150, 132, 1, steel[1]); line(16, 135, 148, 135, 1, steel[4]);
      for (let x = 70; x < 96; x += 5) line(x, 122, x - 3, 129, 2, steel[1]);
      part(OL, 1.6, () => {
        rrect(68, 54, 28, 58, 9, ramp(steel, cylv(80, 17)));
        ell(82, 56, 13, 5, steel[4]);
      });
      for (let y = 86; y < 108; y += 5) { line(73, y, 91, y, 2, steel[1]); line(73, y + 2, 91, y + 2, 1, steel[5]); }
      ell(20, 122, 3, 3, steel[1]); ell(20, 121, 2, 2, steel[4]); ell(144, 122, 3, 3, steel[1]); ell(144, 121, 2, 2, steel[4]);
    });
    const on = f % 12 < 6;
    part(OL, 1.4, () => ell(82, 68, 7, 7, ramp((on ? ["#c4761a", "#eea024", "#ffd03a", "#fff2a0"] : ["#3a3f5c", "#525a7a", "#6b7494", "#8d96b4"]).map(C), lit(82, 68, 8, 8))));
    put(79, 65, W); put(80, 65, W);
    wheel(43, 76 + j, f * TAU / 48, red);
    wheel(121, 76 + j, -f * TAU / 48, dark);
    part(OL, 1.4, () => {
      rrect(28, 112, 32, 14, 5, ramp(red, cylh(117, 11)));
      rrect(104, 112, 32, 14, 5, ramp(dark, cylh(117, 11)));
    });
    line(32, 115, 54, 115, 1, red[5]); line(108, 115, 130, 115, 1, dark[5]);
    const stars = [[24, 30], [70, 24], [104, 30], [142, 42], [83, 42], [40, 20], [128, 20]];
    for (let i = 0; i < stars.length; i++) {
      const t = (f + i * 4) % 24;
      if (t < 10) spark(stars[i][0], stars[i][1], [2, 4, 7, 9, 10, 8, 6, 4, 3, 2][t], C(i % 2 ? "#ffc22e" : "#ff9d2e"), W);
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
return electric_shoe_polisher_hi;
},
function(){
const paper_fortune_teller_hi = (() => {
  // 指のぱくぱく占い　12fps・48コマ
  const S = 164, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const hash = (x, y = 0) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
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
  const store = {};
  // 動かない部分は一度だけ描いて再利用する
  function layer(id, fn) {
    let L2 = store[id];
    if (!L2) { L2 = store[id] = new Uint32Array(N); const p = cur; cur = L2; fn(); cur = p; }
    for (let i = 0; i < N; i++) if (L2[i]) cur[i] = L2[i];
  }
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }

  const scene = (() => {
  const OL = C("#3a2c58"), W = C("#ffffff");
  const paper = ["#9d8fba", "#b7abd1", "#d0c7e3", "#e6e0f0", "#f6f3f8", "#fffdf6"].map(C);
  const panels = [
    ["#8e1f48", "#b92f55", "#dc4763", "#f56a79", "#ff9a9c"],
    ["#173d85", "#215aad", "#2f7bd4", "#52a0ee", "#8cc6ff"],
    ["#9a5608", "#c77a0e", "#eda018", "#ffc232", "#ffdf74"],
    ["#11603f", "#1b8352", "#2aa866", "#4ccd7e", "#8ce8a4"]
  ].map(p => p.map(C));
  function star(x, y, r, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4, rr = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    poly(p, c);
  }
  return f => {
    const open = Math.round(25 * Math.sin((f % 24) * Math.PI / 24));
    const dv = f < 24 ? open : 0, dh = f >= 24 ? open : 0, cx = 82, cy = 80, R = 58;
    layer("s" + dv + "_" + dh, () => {
    ell(cx, 146, 44 + dh * 0.6, 5, C("#c3cbe0"));
    if (open > 1) {
      part(OL, 1.6, () => {
        const inner = ramp(paper, (x, y) => 0.12 + Math.abs(dv ? y - cy : x - cx) / 40);
        if (dv) poly([[cx - R + 16, cy], [cx, cy - dv], [cx + R - 16, cy], [cx, cy + dv]], inner);
        else poly([[cx, cy - R + 16], [cx + dh, cy], [cx, cy + R - 16], [cx - dh, cy]], inner);
      });
      if (dv) line(cx - R + 16, cy, cx + R - 16, cy, 1, paper[0]); else line(cx, cy - R + 16, cx, cy + R - 16, 1, paper[0]);
      if (open >= 10) {
        const o = open * 0.5, r = Math.min(11, open * 0.45);
        const a = dv ? [cx, cy - o] : [cx - o, cy], b = dv ? [cx, cy + o] : [cx + o, cy];
        part(C("#a0620c"), 1.2, () => star(a[0], a[1], r, ramp(panels[2], lit(a[0], a[1], r, r))));
        put(a[0] - 2, a[1] - 3, W); put(a[0] - 1, a[1] - 3, W);
        for (let i = 0; i < 5; i++) {
          const px = b[0] + Math.cos(i * TAU / 5 - 1.57) * r * 0.62, py = b[1] + Math.sin(i * TAU / 5 - 1.57) * r * 0.62;
          part(panels[0][1], 1, () => ell(px, py, r * 0.4, r * 0.4, ramp(panels[0], lit(px, py, r * 0.5, r * 0.5))));
        }
        ell(b[0], b[1], r * 0.3, r * 0.3, panels[2][3]);
      }
    }
    let q = 0;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const c = [cx + sx * dh, cy + sy * dv], m1 = [cx + sx * dh * 0.3, cy + sy * (R - 17 + dv * 0.3)], m2 = [cx + sx * (R - 17 + dh * 0.3), cy + sy * dv * 0.3];
      const k = [cx + sx * R, cy + sy * R], a = [cx + sx * (26 + dh * 0.7), cy + sy * (26 + dv * 0.7)];
      const col = panels[q++];
      const faces = [[c, m1, a, -sx, 0], [m1, k, a, 0, sy], [k, m2, a, sx, 0], [m2, c, a, 0, -sy]];
      part(OL, 1.6, () => {
        for (const [p0, p1, p2, nx, ny] of faces) {
          const base = 0.68 - (nx + ny) * 0.24 - (nx ? 0.06 : 0);
          poly([p0, p1, p2], ramp(paper, (x, y) => base + 0.2 * (1 - Math.hypot(x - a[0], y - a[1]) / 46) + (hash(x, y) - 0.5) * 0.08));
        }
      });
      for (const n of [1, 2]) {
        const [p0, p1, p2, nx, ny] = faces[n];
        const g = [(p0[0] + p1[0] + p2[0]) / 3, (p0[1] + p1[1] + p2[1]) / 3];
        const tri = [p0, p1, p2].map(p => [g[0] + (p[0] - g[0]) * 0.74, g[1] + (p[1] - g[1]) * 0.74]);
        const base = 0.56 - (nx + ny) * 0.24;
        poly(tri, ramp(col, (x, y) => base + 0.34 * (1 - Math.hypot(x - a[0], y - a[1]) / 40)));
        const gx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, gy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        ell(gx, gy, 2.6, 2.6, paper[5]); ell(gx, gy, 1, 1, col[2]);
      }
      line(a[0], a[1], c[0], c[1], 1, paper[1]); line(a[0], a[1], m1[0], m1[1], 1, paper[1]); line(a[0], a[1], m2[0], m2[1], 1, paper[1]);
      line(a[0], a[1], k[0], k[1], 2, OL);
      line(a[0] - 1, a[1] - 1, c[0] - 1, c[1] - 1, 1, W);
    }
    });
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
return paper_fortune_teller_hi;
},
function(){
const paper_weight_glass_hi = (() => {
  // 花入り硝子文鎮　12fps・48コマ
  const S = 164, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
  }
  function lit(cx, cy, rx, ry) {
    return (x, y) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - a * a - b * b));
      return Math.max(0, Math.min(0.999, 0.14 - 0.42 * a - 0.5 * b + 0.66 * z));
    };
  }

  const scene = (() => {
  const OL = C("#1d3a6e"), W = C("#ffffff");
  const glass = ["#3f74ac", "#5b95c6", "#7fb8dd", "#a6d6ee", "#c8ebf8", "#e3f7fd", "#f4fdff"].map(C);
  const petal = ["#17216e", "#2735a0", "#3a52d0", "#5478f0", "#7ea2ff", "#b4ccff"].map(C);
  const leafc = ["#0f4a3a", "#186a45", "#279250", "#48ba5e", "#86dc7a"].map(C);
  const gold = ["#b06a0a", "#e39a14", "#ffc830", "#ffea80"].map(C);
  function flower(x, y, r, turn) {
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - 1.57 + turn, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.9;
      part(petal[0], 1.1, () => ell(px, py, r * 0.74, r * 0.72, ramp(petal, lit(px - 2, py - 3, r * 1.1, r * 1.1))));
      line(x, y, px, py, 1, petal[4]);
    }
    part(gold[0], 1, () => ell(x, y, r * 0.45, r * 0.42, ramp(gold, lit(x, y, r * 0.5, r * 0.5))));
    for (let i = 0; i < 6; i++) put(x + Math.cos(i) * r * 0.22, y + Math.sin(i * 2) * r * 0.22, gold[0]);
  }
  function leaf(x0, y0, x1, y1, w) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w;
    part(leafc[0], 1, () => {
      poly([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx, my]], leafc[2]);
      poly([[x0, y0], [mx - nx, my - ny], [x1, y1], [mx, my]], leafc[3]);
    });
    line(x0, y0, x1, y1, 1, leafc[4]);
    for (let i = 1; i < 4; i++) {
      const px = x0 + (x1 - x0) * i / 4, py = y0 + (y1 - y0) * i / 4;
      line(px, py, px + nx * 0.5 + (x1 - x0) * 0.1, py + ny * 0.5 + (y1 - y0) * 0.1, 1, leafc[1]);
    }
  }
  return f => {
    layer("dome", () => {
      ell(84, 142, 68, 10, C("#bccbe2"));
      part(OL, 1.8, () => {
        ell(82, 116, 66, 26, ramp(glass, (x, y) => 0.3 + (y - 110) / 60 - (x - 82) / 260));
        for (let y = 20; y <= 114; y++) {
          const u = (114 - y) / 94, s = 64 * Math.sqrt(Math.max(0, 1 - u * u));
          for (let x = Math.round(82 - s); x <= Math.round(82 + s); x++) {
            const d = Math.hypot((x - 74) / 66, (y - 72) / 68);
            put(x, y, ramp(glass, () => clamp(1.04 - d * d * 0.66 + (y > 100 ? -0.08 : 0)))(x, y));
          }
        }
      });
      ell(82, 112, 61, 19, ramp(glass, (x, y) => 0.38 + (y - 94) / 56));
      ell(82, 114, 48, 12, ramp(glass, (x, y) => 0.62 + (y - 102) / 60));
      path(bez([18, 114], [34, 144], [130, 144], [146, 114], 40), 2, glass[5]);
      path(bez([24, 124], [46, 140], [118, 140], [140, 124], 40), 1, glass[1]);
      for (const [a, b] of [[[82, 120], [50, 86]], [[82, 120], [115, 88]], [[82, 120], [82, 60]]]) {
        path(bez(a, [a[0], a[1] - 18], [(a[0] + b[0]) / 2, b[1] + 8], b, 20), 3, leafc[1]);
      }
      leaf(81, 118, 46, 112, 11); leaf(83, 116, 120, 108, 11); leaf(80, 96, 60, 70, 8); leaf(84, 92, 104, 68, 8); leaf(82, 122, 72, 102, 7); leaf(84, 120, 98, 104, 7);
      flower(49, 84, 11, 0.2); flower(115, 86, 11, -0.3); flower(82, 53, 14, 0);
      for (const [x, y] of [[66, 70], [100, 62], [64, 96], [101, 96]]) { for (let i = 0; i < 4; i++) ell(x + Math.cos(i * TAU / 4) * 2.4, y + Math.sin(i * TAU / 4) * 2.4, 1.3, 1.3, petal[4]); put(x, y, gold[3]); }
    });
    const bubbles = [[40, 60, 5], [119, 55, 6], [62, 34, 3], [97, 104, 4], [31, 96, 3], [105, 36, 2], [72, 106, 2], [132, 92, 3]];
    for (let i = 0; i < bubbles.length; i++) {
      const [x, y, r] = bubbles[i], dy = Math.round(Math.sin((f / 48 + i / 8) * TAU) * 3);
      ell(x, y + dy, r, r, glass[1]); ell(x + 0.5, y + dy + 0.5, r - 1, r - 1, glass[4]);
      put(x - r * 0.4, y + dy - r * 0.4, W); put(x - r * 0.4 + 1, y + dy - r * 0.4, W); put(x + r * 0.3, y + dy + r * 0.5, W);
    }
    path(bez([28, 84], [27, 52], [47, 33], [70, 30], 30), 4, W);
    path(bez([33, 92], [34, 96], [36, 100], [39, 103], 8), 3, W);
    path(bez([140, 78], [142, 90], [140, 100], [135, 108], 12), 2, glass[6]);
    const a = f * TAU / 48;
    const hues = ["#ff4f7e", "#ff8a3c", "#ffd034", "#52d67a", "#38b8ff", "#8a6cff"].map(C);
    for (let i = 0; i < 6; i++) {
      const p = [];
      for (let s = 0; s <= 10; s++) { const t = a - 0.34 + s * 0.068; p.push([82 + Math.cos(t) * (53 - i * 2), 78 + Math.sin(t) * (46 - i * 2)]); }
      path(p, 2, hues[i]);
    }
    const hx = 82 + Math.cos(a) * 48, hy = 78 + Math.sin(a) * 41;
    ell(hx, hy, 4, 4, W);
    spark(hx, hy, 10, W);
    spark(56, 44, f % 16 < 8 ? 3 + (f % 4) : 2, W);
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
return paper_weight_glass_hi;
},
function(){
const window_seat_bench_hi = (() => {
  // 収納付き窓辺ベンチ　12fps・48コマ
  const S = 164, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  function ramp(cols, v) {
    return (x, y) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v(x, y) * (cols.length - 1) + (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))];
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
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }

  const scene = (() => {
  const OL = C("#3d2740"), W = C("#ffffff");
  const white = ["#8f7c8c", "#b3a2a8", "#d2c4c0", "#e8ddd4", "#f7efe4", "#fffbf2"].map(C);
  const blue = ["#132a62", "#1d438e", "#2a61b6", "#3f82d8", "#6aa8f0", "#a8d2ff"].map(C);
  const cream = ["#b9884a", "#d8ac64", "#eecd86", "#fbe4ab", "#fff4d2"].map(C);
  const mustard = ["#8a5410", "#b87a14", "#e0a21e", "#f9c738", "#ffe47e"].map(C);
  const knit = ["#8c2c3c", "#c14a48", "#e8745a", "#ffa878", "#ffd4a8"].map(C);
  return f => {
    const up = Math.round(ease(seg(f, 8, 18)) * (1 - ease(seg(f, 30, 42))) * 24);
    layer("box", () => {
      ell(84, 148, 72, 6, C("#c2c8da"));
      part(OL, 1.6, () => {
        rect(15, 100, 112, 40, ramp(white, (x, y) => 0.9 - (y - 100) / 160 - (x - 15) / 900));
        poly([[126, 100], [148, 100], [148, 134], [126, 140]], ramp(white, (x, y) => 0.4 - (y - 100) / 200));
        rect(15, 136, 112, 6, white[2]);
        rect(20, 142, 11, 7, white[1]); rect(114, 142, 11, 7, white[1]); rect(138, 138, 8, 7, white[0]);
      });
      for (const x of [24, 74]) {
        rect(x, 106, 44, 25, white[1]); rect(x + 1, 107, 43, 24, white[5]); rect(x + 2, 108, 41, 22, white[2]);
        rect(x + 4, 110, 39, 20, ramp(white, (a, b) => 0.82 - (b - 110) / 90));
        line(x + 6, 112, x + 40, 112, 1, white[5]);
        const k = x === 24 ? 62 : 80;
        part(mustard[0], 1, () => ell(k, 119, 3, 3, ramp(mustard, lit(k, 119, 4, 4))));
      }
      line(127, 101, 127, 139, 1, white[5]);
      for (let x = 133; x < 146; x += 6) line(x, 104, x, 130, 1, white[0]);
    });
    if (up > 1) {
      rect(17, 100 - up, 108, up + 1, C("#3a2038"));
      part(knit[0], 1.4, () => {
        const top = 102 - Math.round(up * 0.8);
        for (let x = 23; x <= 118; x++) {
          const y = top + Math.round(Math.sin(x * 0.17) * 2.6 + Math.sin(x * 0.45));
          for (let j = y; j <= 99; j++) {
            const rib = (x + ((j - y) % 6 < 3 ? 1 : -1)) % 6;
            const band2 = ((j - y) >> 2) % 3 === 1;
            const v = (rib < 2 ? 1 : rib < 4 ? 2 : 3) - (j - y > up * 0.55 ? 1 : 0) + (j - y < 2 ? 1 : 0);
            put(x, j, band2 ? cream[clamp(v, 0, 4)] : knit[clamp(v, 0, 4)]);
          }
        }
      });
    }
    const t = 100 - up;
    part(OL, 1.6, () => {
      rrect(11, t - 8, 140, 9, 2, ramp(white, (x, y) => (y < t - 4 ? 0.98 : 0.55)));
    });
    line(13, t - 7, 148, t - 7, 1, W);
    part(OL, 1.6, () => {
      rrect(15, t - 26, 132, 18, 8, ramp(blue, cylh(t - 16, 14)));
    });
    for (let x = 22; x < 142; x += 14) {
      for (let y = t - 25; y < t - 9; y++) {
        const v = cylh(t - 16, 14)(x, y);
        rect(x, y, 6, 1, cream[clamp(Math.floor(v * 3 + 2), 0, 4)]);
        put(x + 8, y, blue[5]);
      }
    }
    line(19, t - 12, 143, t - 12, 1, blue[0]); line(19, t - 13, 143, t - 13, 1, blue[4]);
    part(OL, 1.6, () => {
      rrect(24, t - 48, 70, 23, 11, ramp(cream, cylh(t - 41, 17)));
    });
    for (const x of [35, 50, 65, 80]) { line(x, t - 47, x - 3, t - 27, 3, blue[3]); line(x - 1, t - 46, x - 3, t - 34, 1, blue[5]); line(x + 4, t - 47, x + 1, t - 27, 1, knit[2]); }
    for (const x of [26, 92]) { part(cream[0], 1, () => ell(x, t - 36, 3, 6, cream[2])); ell(x, t - 36, 1.4, 1.4, mustard[2]); }
    part(OL, 1.6, () => {
      poly([[99, t - 62], [119, t - 56], [141, t - 64], [134, t - 45], [143, t - 27], [121, t - 30], [99, t - 27], [106, t - 44]], ramp(mustard, lit(114, t - 52, 36, 32)));
    });
    for (let i = 0; i < 26; i++) put(108 + (i * 13) % 24, t - 55 + (i * 7) % 22, mustard[i % 2 ? 4 : 1]);
    part(mustard[1], 1, () => ell(120, t - 45, 3, 3, ramp(mustard, lit(120, t - 45, 4, 4))));
    for (const [x, y, dx] of [[99, t - 62, -1], [141, t - 64, 1]]) { line(x, y, x + dx * 4, y + 5, 2, mustard[2]); line(x, y, x + dx * 2, y + 7, 1, mustard[3]); }
    if (f >= 20 && f < 32) { spark(36, t - 62, 5 + (f % 4), C("#ffb82a"), W); spark(58, t - 56, 3, C("#ffb82a"), W); }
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
return window_seat_bench_hi;
}
]);
