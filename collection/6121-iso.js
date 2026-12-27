window.pixelBatch("6121-iso",[
function(){
const watchmaker_craft_iso = (() => {
// Pixel Grove s1 6101-6125　#6121 歯車を組む時計職人　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const skin = ["#c4785a", "#e8a882", "#f6c6a0", "#ffe0c4"];
  const I = iso(37, 48);
  const P = (X, Y, Z = 0) => I(X * 0.85, Y * 0.85, Z * 0.85);
  const gear = (x, y, r, a, c, hi) => part("#6a4204", () => {
    for (let i = 0; i < 8; i++) {
      const b = a + i * TAU / 8;
      line(x, y, x + Math.cos(b) * (r + 1.8), y + Math.sin(b) * (r + 1.8) * 0.55, c);
    }
    oval(x, y, r, r * 0.6, c);
    rect(x - r + 1, y + r * 0.6, r * 2 - 1, 1, "#b47c10");
    px(x - 1, y - 1, hi);
    px(x, y, "#6a4204");
  });
  const base = bake(() => {
    part(K, () => box(P, -18, -8, -4, 16, 24, 28, "#6c8cbc", "#4a6a9a", "#344c74"));
    poly([P(-2, -1, 24), P(-2, 9, 24), P(-2, 11, 2), P(-2, -3, 2)], "#8a5a34");
    const [hx, hy] = P(-8, 4, 34);
    part(K, () => oval(hx, hy, 10, 11, ball(hx - 2, hy - 2, 13, 14, skin)));
    part(K, () => {
      oval(hx - 1, hy - 7, 11, 7, "#8c8ea8");
      rect(hx - 11, hy - 6, 4, 9, "#8c8ea8");
      oval(hx - 4, hy - 10, 5, 2.4, "#c4c6da");
    });
    part(K, () => line(hx - 8, hy - 5, hx + 10, hy - 2, "#5a2e1c", 2));
    for (const [dx, dy] of [[-1, -4], [7, -2]]) {
      part(K, () => oval(hx + dx, hy + dy, 3.6, 3.8, "#e8b838"));
      oval(hx + dx, hy + dy, 2, 2.2, "#7ac8f0");
      px(hx + dx - 1, hy + dy - 1, "#ffffff");
    }
    rect(hx, hy + 2, 2, 1, K);
    rect(hx + 7, hy + 3, 2, 1, K);
    rect(hx + 4, hy + 2, 2, 3, skin[0]);
    part(K, () => { line(hx - 1, hy + 6, hx + 8, hy + 8, "#c4c6da", 2); });
    part(K, () => {
      box(P, 0, -14, -9, 4, 4, 17, "#8a5028", "#6e3a1c", "#4a2410");
      box(P, 0, 14, -9, 4, 4, 17, "#8a5028", "#6e3a1c", "#4a2410");
      box(P, 18, 14, -9, 4, 4, 17, "#8a5028", "#6e3a1c", "#4a2410");
    });
    part(K, () => box(P, -2, -16, 8, 26, 36, 4, "#d9a25c", "#b4763c", "#8a5028"));
    for (const y of [-9, 3, 13]) line(...P(-1, y, 12), ...P(23, y, 12), "#c48c4a");
    const q = P(14, 4, 12);
    part(K, () => oval(q[0], q[1], 9, 4.5, "#d9a020"));
    oval(q[0], q[1], 6.6, 3, "#3a3150");
  });
  return f => {
    const t = f % 32;
    const drop = pulse(t, 2, 14, 21, 30);
    const [tx, ty] = P(14, 4, 12);
    const gx = tx + 2, gy = ty - 13 + Math.round(drop * 12);
    stamp(base);
    const a = P(-5, -9, 24), b = P(8, -6, 13);
    part(K, () => {
      line(a[0], a[1], b[0], b[1], "#4a6a9a", 4);
      oval(b[0] + 2, b[1] + 1, 3.6, 2.8, skin[2]);
      line(b[0] + 3, b[1] + 1, b[0] + 8, b[1] + 1, skin[2], 2);
    });
    gear(tx - 3, ty, 2.4, t > 14 ? (t - 14) * 0.12 : 0, "#d9a020", "#fff2a0");
    const s = P(-5, 15, 24), e = P(6, 17, 13);
    part(K, () => trail([s, e, [gx + 12, gy - 6]], "#6c8cbc", 4));
    part(K, () => {
      line(gx + 9, gy - 8, gx + 1, gy - 1, "#dfe6f4", 2);
      line(gx + 12, gy - 6, gx + 3, gy + 1, "#9aa8c4", 2);
    });
    gear(gx, gy, 3.4, t > 14 ? -(t - 14) * 0.12 : 0, "#ffc830", "#fff8c0");
    part(K, () => oval(gx + 11, gy - 7, 3.6, 3.2, skin[2]));
    if (t >= 14 && t < 20) spark(tx + 2, ty - 1, t < 16 ? 5 : t < 18 ? 3 : 2, "#ffe768", "#ffffff");
    if (t > 23 && t < 29) { const [hx, hy] = P(-8, 4, 34); spark(hx - 1, hy - 4, 2, "#ffffff", "#ffffff"); }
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
return watchmaker_craft_iso;
},
function(){
const download_tray_drop_iso = (() => {
// Pixel Grove s1 6101-6125　#6122 トレイに落ちる保存矢印　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const P = iso(36, 41);
  return f => {
    const t = f % 24;
    const fall = [24, 24, 23, 22, 19, 16, 12, 8, 5, 3, 4, 5, 5, 5, 6, 7, 10, 14, 17, 20, 22, 23, 24, 24][t];
    const glow = t >= 9 && t < 19 ? (t < 14 ? 2 : 1) : 0;
    const floor = glow === 2 ? "#6dffa0" : glow === 1 ? "#34c878" : "#8799b4";
    part(K, () => box(P, 0, 0, 0, 30, 30, 3, floor, "#bccde2", "#8799b4"));
    if (glow) { const q = P(15, 15, 3); oval(q[0], q[1], glow === 2 ? 17 : 12, glow === 2 ? 8 : 6, glow === 2 ? "#c4ffd8" : "#6dffa0"); }
    part(K, () => box(P, -2, -2, 0, 34, 3, 11, "#eef7ff", "#8799b4", "#aabcd1"));
    part(K, () => box(P, -2, 1, 0, 3, 31, 11, "#eef7ff", "#aabcd1", "#66789a"));
    const z = fall + 3;
    const A = (u, v, w) => P(15 + u, 15 - u + w, z + v);
    const shape = w => [A(-4, 24, w), A(4, 24, w), A(4, 12, w), A(9, 12, w), A(0, 0, w), A(-9, 12, w), A(-4, 12, w)];
    part("#0c2a6c", () => {
      const back = shape(-3), front = shape(3);
      poly(back, "#1c54c4");
      for (let i = 0; i < 7; i++) {
        const j = (i + 1) % 7;
        poly([back[i], back[j], front[j], front[i]], i === 0 ? "#8cd4ff" : i === 2 || i === 5 ? "#6cc0ff" : "#1c54c4");
      }
      poly(front, grad(...A(-6, 22, 3), ...A(6, 8, 3), ["#6cc0ff", "#3f9cff", "#2876e8", "#2060cc"]));
    });
    line(...A(-2, 22, 3), ...A(-2, 13, 3), "#d6f0ff", 2);
    line(...A(-7, 11, 3), ...A(-1, 3, 3), "#d6f0ff");
    part(K, () => box(P, 29, 1, 0, 3, 31, 7, "#eef7ff", "#aabcd1", "#7b8cab"));
    part(K, () => box(P, 1, 29, 0, 28, 3, 7, "#eef7ff", "#bccde2", "#7b8cab"));
    poly([P(10, 32, 5), P(20, 32, 5), P(20, 32, 2), P(10, 32, 2)], glow ? floor : "#66789a");
    if (glow === 2) for (const [x, y, r] of [[9, 34, 3], [66, 30, 2], [14, 23, 1], [61, 19, 2]]) spark(x, y, r, "#2fd474", "#eaffef");
    if (t >= 2 && t < 8) {
      const q = A(0, 22, 0);
      for (const d of [-13, 13]) line(q[0] + d, q[1] + 1, q[0] + d, q[1] + 7, "#8cb4ee");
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
return download_tray_drop_iso;
},
function(){
const sea_angel_clione_iso = (() => {
// Pixel Grove s1 6101-6125　#6123 羽ばたく流氷のクリオネ　12fps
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

const paint = (() => {
  const body = ["#6a9cd8", "#93c4f0", "#bfe4ff", "#e4f6ff", "#ffffff"];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const bob = Math.round(Math.sin(ph) * 3);
    const flap = Math.sin(ph * 2);
    oval(40, 71, 12 + bob, 4 + bob / 3, mix(null, "#8ba0c6", 0.55));
    const P = iso(40, 49 - bob);
    const wing = (s, c) => {
      const lift = flap * 10;
      const Q = (u, v, z) => P(-v + s * u, -v - s * u, z);
      const W = (u, z) => P(s * u * 0.68, -s * u * 0.5, z);
      part("#34559a", () => {
        poly([W(6, 17), W(14, 21 + lift * 0.6), W(25, 20 + lift), W(28, 14 + lift), W(22, 8 + lift * 0.4), W(12, 8), W(6, 11)], c);
        line(...W(7, 15), ...W(23, 16 + lift * 0.8), "#ffffff");
        line(...W(8, 12), ...W(20, 10 + lift * 0.45), "#93c4f0");
        const q = W(26, 16 + lift);
        oval(q[0], q[1], 2, 2.4, "#f7b8d8");
      });
    };
    wing(-1, "#93c4f0");
    const y0 = 34 - bob;
    part("#34559a", () => {
      const sway = Math.sin(ph - 1) * 3;
      poly([[33, y0], [47, y0], [50, y0 + 11], [47, y0 + 20], [42 + sway, y0 + 28], [39 + sway * 1.3, y0 + 31], [36 + sway, y0 + 24], [31, y0 + 16], [30, y0 + 8]], bands(40, 11, ["#bfe4ff", "#ffffff", "#e4f6ff", "#bfe4ff", "#93c4f0"]));
    });
    part("#34559a", () => {
      poly([[33, y0 - 19], [37, y0 - 13], [32, y0 - 11]], body[2]);
      poly([[48, y0 - 18], [43, y0 - 13], [48, y0 - 10]], body[1]);
      oval(40, y0 - 7, 10.5, 9.5, ball(37, y0 - 11, 14, 13, body));
    });
    wing(1, "#bfe4ff");
    arc(40, y0 + 1, 9, 3.6, 0.2, 2.9, "#93c4f0");
    oval(41, y0 + 8, 4.6, 8, "#ff8fb4");
    oval(40, y0 + 6, 2.8, 4.6, "#ffb8d0");
    oval(41, y0 + 17, 2.6, 3.4, "#ff9a62");
    px(39, y0 + 4, "#ffffff");
    oval(42, y0 - 11, 3.4, 2.4, "#ff9ac0");
    for (const [x, y] of [[40, y0 - 6], [47, y0 - 7]]) {
      rect(x - 1, y - 1, 2, 3, "#1c2c60");
      px(x - 1, y - 1, "#ffffff");
    }
    px(44, y0 - 2, "#34559a");
    line(32, y0 + 8, 34, y0 + 16, "#ffffff", 2);
    for (const [x, y1, lag] of [[14, 62, 0], [66, 60, 10], [20, 22, 17], [60, 16, 5]]) {
      const p = ((t + lag) % 24) / 24;
      const y = y1 - p * 8;
      if (p < 0.8) {
        px(x, y - 1, "#6a9cd8");
        px(x - 1, y, "#6a9cd8");
        px(x + 1, y, "#93c4f0");
        px(x, y + 1, "#93c4f0");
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
return sea_angel_clione_iso;
},
function(){
const matcha_parfait_cup_iso = (() => {
// Pixel Grove s1 6101-6125　#6124 層が美しい抹茶パフェ　12fps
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
  const tea = ["#3a6a24", "#54902e", "#74b43c", "#a4d65c", "#d2f09a"];
  const base = bake(() => {
    part("#44587e", () => {
      oval(40, 70, 14, 6, bands(40, 14, ["#eef8ff", "#cfe4ff", "#8ba0c6"]));
      rect(38, 61, 5, 9, "#d9ecff");
    });
    const half = y => y < 50 ? 21 - (y - 32) * 0.3 : 15.6 - (y - 50) * 1.15;
    part("#44587e", () => {
      for (let y = 32; y <= 60; y++) {
        const w = half(y);
        for (let x = Math.ceil(40 - w); x <= 40 + w; x++) {
          const u = (x - 40) / w;
          const band = y - Math.sqrt(Math.max(0, 1 - u * u)) * 6;
          let c;
          if (Math.abs(u) > 0.88) c = u < 0 ? "#eef8ff" : "#a8c8ee";
          else if (band < 33) c = u < -0.4 ? "#ffffff" : u > 0.5 ? "#d8cfb8" : "#fbf5e4";
          else if (band < 40) c = u < -0.4 ? tea[3] : u > 0.45 ? tea[1] : tea[2];
          else if (band < 45) c = (x * 3 + y * 5) % 7 < 2 ? "#4a1420" : x % 4 === 0 ? "#a44852" : "#7c2c38";
          else if (band < 50) c = u > 0.3 ? "#d8cfb8" : "#fbf5e4";
          else c = u > 0.2 ? tea[0] : tea[1];
          px(x, y, c);
        }
      }
      oval(40, 32, 21, 9.5, "#eef8ff");
    });
    oval(40, 32, 19, 8, "#fbf5e4");
    line(23, 39, 27, 51, "#ffffff", 2);
    part(K, () => oval(49, 26, 9, 8, ball(47, 23, 11, 10, tea)));
    part(K, () => {
      oval(32, 28, 9, 6.5, "#fffaf0");
      oval(34, 23, 6, 4.4, "#fffaf0");
      oval(34, 19, 2.8, 2.6, "#fffaf0");
    });
    arc(32, 28, 6.5, 3, 0.4, 2.6, "#d8cfb8");
    arc(34, 23, 4.4, 2, 0.4, 2.6, "#d8cfb8");
    for (const [x, y] of [[27, 33], [42, 35]]) part(K, () => oval(x, y, 4.6, 4.2, ball(x - 1, y - 1, 6, 6, ["#b8b4cc", "#dcd8e8", "#f6f4ff", "#ffffff"])));
    part(K, () => oval(53, 33, 4.4, 2.8, "#7c2c38"));
    px(51, 32, "#d87880");
    px(54, 32, "#d87880");
    arc(40, 32, 20, 9, 0.5, 2.6, "#ffffff");
    for (const [x, y] of [[48, 23], [52, 27], [45, 26]]) px(x, y, tea[4]);
  });
  return f => {
    oval(41, 72, 20, 5, mix(null, "#8ba0c6", 0.5));
    const t = f % 32, ph = t * TAU / 32;
    stamp(base);
    const s = Math.sin(ph) * 3;
    part("#1e3c10", () => {
      line(41, 22, 43 + s * 0.3, 16, tea[1]);
      poly([[42 + s * 0.3, 17], [46 + s * 0.6, 11], [53 + s, 9 + Math.sin(ph)], [51 + s * 0.8, 15], [46 + s * 0.5, 17]], tea[2]);
      line(43 + s * 0.3, 16, 52 + s, 10 + Math.sin(ph), tea[4]);
    });
    for (const [x, y, lag] of [[63, 21, 0], [15, 24, 11], [46, 48, 22], [25, 54, 6]]) {
      const k = (t + lag) % 32;
      if (k < 8) spark(x, y, k < 2 || k > 5 ? 1 : 3, x > 18 && x < 56 ? "#ffffff" : "#74b43c", "#ffffff");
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
return matcha_parfait_cup_iso;
},
function(){
const tiptoe_feet_iso = (() => {
// Pixel Grove s1 6101-6125　#6125 背伸びするつま先　12fps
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
  const near = ["#a9614f", "#d98f6e", "#f6bd97", "#ffd9bc", "#ffeeda"];
  const far = ["#8a4a44", "#b4705a", "#d9996f", "#eab390", "#f6c6a4"];
  const P = iso(37, 47);
  return f => {
    const t = f % 24;
    const h = pulse(t, 2, 9, 15, 22);
    const lift = h * 6;
    part(K, () => box(P, -8, -8, -4, 30, 30, 4, "#d9b888", "#b4925e", "#8a6c40"));
    for (let k = 1; k < 22; k += 9) {
      line(...P(k, -8, 0), ...P(k, 22, 0), "#c4a270");
      line(...P(-8, k, 0), ...P(22, k, 0), "#c4a270");
    }
    const leg = (Y, c, pants) => {
      const A = (x, z, w = 0) => P(x, Y + w, z);
      const heel = A(0 + h * 2, 3 + lift), toeTip = A(17, 1);
      const sh = A(1 + h * 2, 0);
      oval(sh[0] + 9, sh[1] + 4, 12 - h * 4, 5 - h, mix(null, "#6a4c28", 0.6));
      part("#5a2c28", () => {
        const [hx, hy] = heel, [tx, ty] = toeTip;
        const knee = hy - 24;
        const bulge = h * 2.4;
        poly([[hx - 4, knee], [hx + 6, knee], [hx + 7 + h, knee + 8], [hx + 4 + h, hy - 6], [hx + 4 + h, hy], [hx - 3, hy + 2], [hx - 2, hy - 8], [hx - 6 - bulge, knee + 13], [hx - 7 - bulge * 0.6, knee + 6]], bands(hx, 8, [c[3], c[2], c[2], c[1]]));
        poly([[hx - 3, hy - 3], [hx + 5, hy - 5], [tx - 5, ty - 6 - h * 2], [tx + 2, ty - 3], [tx + 2, ty + 1], [tx - 6, ty + 1], [hx + 3, hy + 4], [hx - 3, hy + 4]], c[2]);
        oval(hx, hy + 1, 4.6, 4.2, c[2]);
        oval(tx - 2, ty - 1, 4.4, 2.8, c[2]);
      });
      const [hx, hy] = heel, [tx, ty] = toeTip;
      line(hx - 2, hy + 4, hx + 2, hy + 4, c[1]);
      line(hx + 3, hy + 3, tx - 7, ty, c[1]);
      px(hx + 1, hy - 3, c[4]);
      line(tx - 3, ty - 3, tx, ty - 1, c[4]);
      line(tx - 2, ty, tx - 2, ty + 1, c[0]);
      line(hx - 3 - h * 2, hy - 16, hx - 1, hy - 9, h > 0.5 ? c[1] : c[2]);
      if (h > 0.5) arc(hx - 4, hy - 15, 3, 5, -0.8, 0.9, c[0]);
      line(hx + 3, hy - 21, hx + 2 + h, hy - 9, c[3]);
      const q = [hx, hy - 24];
      part("#14204c", () => {
        cyl(q[0], q[1] - 4, q[1] + 1, 7.4, bands(q[0], 8, pants), pants[2]);
        cyl(q[0], q[1] + 1, q[1] + 3, 8, bands(q[0], 8, ["#a9b8f0", "#8ba0e0", "#6c86cc"]), null);
      });
    };
    leg(-4, far, ["#4a58a8", "#344488", "#222c64"]);
    leg(10, near, ["#6c86cc", "#4a62b4", "#34488c"]);
    if (h > 0.3) {
      const b = Math.round(Math.sin(t * TAU / 6));
      const q = P(-2, 12, 4);
      arc(q[0], q[1], 7 + b, 6 + b, 2.3, 3.8, "#f6901c", 2);
      arc(q[0], q[1], 11 + b, 9 + b, 2.5, 3.6, "#ffc85a");
      spark(62, 36 - b, 2 + b, "#f6901c", "#fff2c0");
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
return tiptoe_feet_iso;
},
function(){
const spirometer_tube_iso = (() => {
  // 肺活量測定の吹き筒　12fps・48コマ
  const S = 80, N = S * S, L = 48;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#1c1c40"), W = C("#ffffff");
  const G1 = C("#dff4ff"), G2 = C("#b4def4"), G3 = C("#84b8dc");
  const B0 = C("#8ed4ff"), B1 = C("#3f96e8"), B2 = C("#2868bc"), B3 = C("#1c4484");
  const R0 = C("#ff9a8a"), R1 = C("#e83a44"), R2 = C("#9c1c38");
  const P = iso(46, 45);
  return f => {
    const rise = ease(seg(f, 4, 18)), fall = ease(seg(f, 30, 44));
    const bounce = f >= 18 && f < 30 ? Math.abs(Math.sin((f - 18) * Math.PI / 6)) * 0.16 * (1 - seg(f, 18, 30)) : 0;
    const h = clamp(rise * (1 - fall) - bounce);
    part(OL, 1, () => box(P, 0, 0, 0, 26, 26, 6, B1, B2, B3));
    line(...P(1, 1, 6), ...P(25, 1, 6), 1, B0); line(...P(1, 1, 6), ...P(1, 25, 6), 1, B0);
    for (let i = 0; i < 3; i++) { const p = P(8 + i * 5, 26, 3); rect(p[0], p[1] - 1, 2, 2, i < 2 ? C("#ffe27a") : B0); }
    part(OL, 1, () => cyl(46, 58, 13, 38, G2, [G3, G2, G1]));
    part(OL, 1, () => ell(46, 20, 13, 6, B1)); ell(46, 19, 9, 4, B3); ell(46, 20, 7, 3, B2); line(36, 18, 42, 15, 1, B0);
    for (let i = 0; i < 6; i++) line(52, 25 + i * 5, 57, 23 + i * 5, 1, i % 2 ? B2 : OL);
    const y = Math.round(55 - h * 27);
    part(OL, 1, () => cyl(46, y, 10, 3, R0, [R2, R1, R1]));
    ell(43, y - 4, 3, 1, W);
    line(36, 26, 36, 51, 2, W); line(39, 30, 39, 40, 1, W);
    part(OL, 1, () => path(bez([34, 58], [20, 66], [10, 52], [17, 38], 24), 4, B1));
    path(bez([34, 57], [20, 64], [11, 52], [17, 39], 24), 1, B0);
    for (const p of [[29, 60], [22, 60], [17, 55], [15, 48]]) line(p[0] - 1, p[1] - 2, p[0] + 1, p[1] + 2, 1, B3);
    part(OL, 1, () => box(iso(17, 27), 0, 0, 0, 7, 11, 6, B0, B1, B2));
    part(OL, 1, () => cyl(16, 29, 4, 4, G1, [G3, G2, G1]));
    if (f >= 3 && f < 22) for (let i = 0; i < 3; i++) { const t = (f * 2 + i * 6) % 14; line(10 + i * 5, 8 + t, 10 + i * 5, 11 + t, 1, B1); }
    if (f >= 18 && f < 30) { spark(64, 18, 2 + (f % 3), B1, W); spark(28, 12, 1 + ((f + 1) % 3), B1, W); }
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
return spirometer_tube_iso;
},
function(){
const electric_shoe_polisher_iso = (() => {
  // 電動靴磨きマシン　12fps・24コマ
  const S = 80, N = S * S, L = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#1b1830"), W = C("#ffffff");
  const S0 = C("#e4eaf6"), S1 = C("#a8b2cc"), S2 = C("#737d9c"), S3 = C("#474e6c");
  const red = [C("#8e1f37"), C("#d8343d"), C("#ff7d68")], dark = [C("#231d36"), C("#443c60"), C("#7a7098")];
  const P = iso(28, 34);
  function brush(x, y, rot, c) {
    part(OL, 1, () => cyl(x, y, 6, 4, S1, [S3, S2, S0]));
    part(OL, 1, () => {
      ell(x, y - 4, 14, 7, c[0]);
      rect(x - 14, y - 10, 29, 6, c[0]);
      for (let dx = -14; dx <= 14; dx++) {
        const s = Math.floor((Math.asin(Math.max(-1, Math.min(1, dx / 14.5))) / TAU * 36 + rot / TAU * 36) + 72);
        const d = Math.round(7 * Math.sqrt(Math.max(0, 1 - (dx / 14.5) ** 2)));
        rect(x + dx, y - 10 + d, 1, 6 + (s % 2), s % 2 ? c[1] : c[0]);
      }
      for (let py = -7; py <= 7; py++) for (let px = -14; px <= 14; px++) {
        if ((px / 14.4) ** 2 + (py / 7.4) ** 2 > 1) continue;
        const a = Math.atan2(py * 2, px) - rot, s = Math.floor(a / TAU * 18 + 36);
        put(x + px, y - 10 + py, s % 3 === 0 ? c[2] : s % 3 === 1 ? c[1] : c[0]);
      }
    });
    part(OL, 1, () => ell(x, y - 11, 4, 2, S1)); line(x - 2, y - 12, x, y - 12, 1, W);
  }
  return f => {
    const j = f % 4 < 2 ? 0 : 1;
    part(OL, 1, () => box(P, 0, 0, 0, 44, 22, 9, S1, S2, S3));
    line(...P(1, 1, 9), ...P(43, 1, 9), 1, S0); line(...P(1, 1, 9), ...P(1, 21, 9), 1, S0);
    for (let i = 0; i < 4; i++) { const p = P(10 + i * 6, 22, 5); rect(p[0], p[1] - 1, 3, 2, S3); }
    for (const u of [4, 34]) { const p = P(u, 22, -1); rect(p[0], p[1], 5, 2, OL); }
    const led = P(44, 8, 5); part(OL, 1, () => ell(led[0], led[1], 2, 2, f % 12 < 6 ? C("#ffd34a") : S3));
    brush(28, 40 + j, f * TAU / 24, red);
    brush(53, 52 + j, -f * TAU / 24, dark);
    const stars = [[14, 20], [30, 11], [46, 18], [66, 30], [58, 16], [12, 38]];
    for (let i = 0; i < stars.length; i++) {
      const t = (f + i * 4) % 24;
      if (t < 10) spark(stars[i][0], stars[i][1], [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][t], C("#ffb822"), W);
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
return electric_shoe_polisher_iso;
},
function(){
const paper_fortune_teller_iso = (() => {
  // 指のぱくぱく占い　12fps・48コマ
  const S = 80, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#35264e"), W = C("#fffdf6"), W2 = C("#e0d8ee"), W3 = C("#b4a6cc"), IN = C("#8d7eac"), IN2 = C("#70628e");
  const cols = [[C("#ff8a96"), C("#d63d5e")], [C("#70bcff"), C("#2f6fc4")], [C("#ffdc66"), C("#e0961c")], [C("#76e092"), C("#2f9a62")]];
  const P = iso(40, 47);
  return f => {
    const open = Math.round(5 * Math.sin((f % 24) * Math.PI / 24));
    const dv = f < 24 ? open : 0, dh = f >= 24 ? open : 0, R = 15;
    ell(40, 62, 27 + open, 8, C("#c4cae0"));
    if (open) {
      part(OL, 1, () => {
        if (dv) {
          poly([P(-R, 0, 1), P(0, -dv, 3), P(R, 0, 1)], IN2);
          poly([P(-R, 0, 1), P(0, dv, 3), P(R, 0, 1)], IN);
        } else {
          poly([P(0, -R, 1), P(-dh, 0, 3), P(0, R, 1)], IN2);
          poly([P(0, -R, 1), P(dh, 0, 3), P(0, R, 1)], IN);
        }
      });
      if (open >= 3) {
        const a = dv ? P(0, -dv * 0.5, 2) : P(-dh * 0.5, 0, 2), b = dv ? P(0, dv * 0.5, 2) : P(dh * 0.5, 0, 2);
        spark(a[0], a[1], 2, C("#ffd93c"), W);
        ell(b[0], b[1], 2, 1, C("#ff79ab")); put(b[0], b[1], C("#ffd93c"));
      }
    }
    for (const [su, sv, n] of [[-1, -1, 0], [1, -1, 1], [-1, 1, 3], [1, 1, 2]]) {
      const c = P(su * dh, sv * dv, 4), m1 = P(su * dh * 0.3, sv * R, 1), m2 = P(su * R, sv * dv * 0.3, 1);
      const k = P(su * (R + 1), sv * (R + 1), 0), a = P(su * (7 + dh), sv * (7 + dv), 19);
      const col = cols[n];
      const faces = [[c, m1, a, -su, 0], [m2, c, a, 0, -sv], [m1, k, a, 0, sv], [k, m2, a, su, 0]];
      faces.sort((p, q) => (p[3] + p[4]) - (q[3] + q[4]));
      part(OL, 1, () => {
        for (const [p0, p1, p2, nx, ny] of faces) {
          const tone3 = nx > 0 ? 2 : ny > 0 ? 1 : 0;
          part(W3, 0.6, () => poly([p0, p1, p2], [W, W2, W3][tone3]));
          const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
          poly([lerp(p2, p0, 0.66), lerp(p2, p1, 0.66), p2], col[tone3 === 2 ? 1 : 0]);
        }
      });
      put(a[0], a[1], W);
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
return paper_fortune_teller_iso;
},
function(){
const paper_weight_glass_iso = (() => {
  // 花入り硝子文鎮　12fps・48コマ
  const S = 80, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const TAU = Math.PI * 2;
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
  function cyl(x, y, rx, h, top, cols) {
    const side = px => { const u = (px - x) / rx; return cols[u < -0.55 ? 1 : u < -0.15 ? 2 : u < 0.45 ? 1 : 0]; };
    ell(x, y, rx, rx / 2, side);
    rect(Math.ceil(x - rx - 0.35), y - h, Math.floor(x + rx + 0.35) - Math.ceil(x - rx - 0.35) + 1, h, side);
    ell(x, y - h, rx, rx / 2, top);
  }

  const scene = (() => {
  const OL = C("#1d3a6e"), W = C("#ffffff");
  const G0 = C("#eafaff"), G1 = C("#c4ebfb"), G2 = C("#93cdee"), G3 = C("#5d99cc"), G4 = C("#3c6ea4");
  const B1 = C("#8aaeff"), B2 = C("#5074ec"), B3 = C("#2c3cac"), Y = C("#ffd93c"), L1 = C("#6cd47c"), L2 = C("#2e8a5c");
  function flower(x, y) {
    part(B3, 1, () => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; ell(x + Math.cos(a) * 3.6, y + Math.sin(a) * 2.8, 2.6, 2.2, i < 1 || i > 3 ? B1 : B2); } });
    ell(x, y, 1.5, 1, Y);
  }
  return f => {
    layer("dome", () => {
      ell(40, 66, 34, 10, C("#c2cce2"));
      part(OL, 1, () => {
        cyl(40, 57, 31, 5, G2, [G4, G3, G2]);
        for (let y = 11; y <= 52; y++) {
          const u = (52 - y) / 42, s = 28 * Math.sqrt(Math.max(0, 1 - u * u));
          for (let x = Math.round(40 - s); x <= Math.round(40 + s); x++) {
            const d = Math.hypot((x - 35) / 28, (y - 31) / 30);
            put(x, y, d < 0.6 ? G0 : d < 0.9 ? G1 : G2);
          }
        }
        ell(40, 51, 28, 13, G1);
      });
      ell(40, 52, 24, 10, G2); ell(40, 53, 18, 7, G1);
      for (const [a, b] of [[[40, 56], [27, 42]], [[40, 56], [53, 43]], [[40, 56], [40, 30]]]) path(bez(a, [a[0], a[1] - 9], [b[0], b[1] + 6], b, 10), 2, L2);
      for (const [x, y, rx, ry, c] of [[31, 55, 6, 2, L1], [49, 54, 6, 2, L1], [34, 45, 4, 2, L2], [46, 40, 4, 2, L1], [40, 58, 3, 2, L2]]) part(L2, 1, () => ell(x, y, rx, ry, c));
      flower(27, 41); flower(53, 42); flower(40, 28);
      line(12, 56, 24, 62, 1, G0);
    });
    const bubbles = [[21, 33, 2], [57, 30, 2], [32, 20, 1], [47, 49, 1], [18, 46, 1]];
    for (let i = 0; i < bubbles.length; i++) {
      const [x, y, r] = bubbles[i], dy = Math.round(Math.sin((f / 48 + i / 5) * TAU) * 1.5);
      ell(x, y + dy, r, r, G3); put(x - (r > 1 ? 1 : 0), y + dy - (r > 1 ? 1 : 0), W);
    }
    path(bez([16, 40], [16, 24], [26, 16], [36, 14], 16), 2, W);
    const a = f * TAU / 48;
    for (let i = 0; i < 3; i++) {
      const p = [];
      for (let s = 0; s <= 6; s++) { const t = a + s * 0.11 - 0.3; p.push([40 + Math.cos(t) * (24 - i * 2), 37 + Math.sin(t) * (18 - i * 2)]); }
      path(p, 2, [C("#ff5f86"), C("#ffb63d"), C("#3fd6a0")][i]);
    }
    spark(40 + Math.cos(a) * 22, 37 + Math.sin(a) * 16, 3, W);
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
return paper_weight_glass_iso;
},
function(){
const window_seat_bench_iso = (() => {
  // 収納付き窓辺ベンチ　12fps・48コマ
  const S = 84, N = S * S, L = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let cur = out;
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >>> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const seg = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = t => t * t * (3 - 2 * t);
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 3; y += 2;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }
  function tube(x0, y0, x1, y1, w, cols) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (0.5 * nx + 0.7 * ny > 0) { nx = -nx; ny = -ny; }
    line(x0, y0, x1, y1, w, (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / (w / 2)));
      const v = 0.36 + 0.42 * s + 0.26 * Math.sqrt(1 - s * s);
      return cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v * cols.length)))];
    });
  }
  function box(P, u, v, w, du, dv, dw, top, left, right) {
    poly([P(u, v + dv, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], left);
    poly([P(u + du, v, w), P(u + du, v + dv, w), P(u + du, v + dv, w + dw), P(u + du, v, w + dw)], right);
    poly([P(u, v, w + dw), P(u + du, v, w + dw), P(u + du, v + dv, w + dw), P(u, v + dv, w + dw)], top);
  }
  const iso = (ox, oy) => (u, v, w = 0) => [ox + u - v, oy + (u + v) / 2 - w];

  const scene = (() => {
  const OL = C("#3d2740"), W = C("#fffaf0"), W2 = C("#e8ddd2"), W3 = C("#bfaeac"), D = C("#4a2846");
  const B0 = C("#a8d4ff"), B1 = C("#5498e8"), B2 = C("#3470c4"), B3 = C("#244e94");
  const CR = C("#fff0c4"), CR2 = C("#eccb8c"), CR3 = C("#c89c60"), Y0 = C("#ffe070"), Y1 = C("#f4b42c"), Y2 = C("#c88418");
  const O1 = C("#ffb35c"), O2 = C("#e4704c"), O3 = C("#b44440");
  const P = iso(28, 40);
  return f => {
    const up = Math.round(ease(seg(f, 8, 18)) * (1 - ease(seg(f, 30, 42))) * 8);
    ell(40, 66, 31, 8, C("#c6c8da"));
    for (const [u, v] of [[1, 17], [39, 17], [39, 1]]) part(OL, 1, () => box(P, u, v, -3, 4, 4, 4, W3, W3, W3));
    part(OL, 1, () => box(P, 0, 0, 0, 43, 22, 16, W, W2, W3));
    for (const u of [4, 24]) {
      poly([P(u, 22, 3), P(u + 15, 22, 3), P(u + 15, 22, 13), P(u, 22, 13)], W3);
      poly([P(u + 2, 22, 4), P(u + 14, 22, 4), P(u + 14, 22, 11), P(u + 2, 22, 11)], W);
      const k = P(u + (u < 10 ? 12 : 4), 22, 8); rect(k[0], k[1], 2, 2, Y2);
    }
    if (up > 1) {
      poly([P(0, 22, 16), P(43, 22, 16), P(43, 22, 16 + up), P(0, 22, 16 + up)], D);
      poly([P(43, 0, 16), P(43, 22, 16), P(43, 22, 16 + up)], D);
      for (let u = 2; u < 42; u++) {
        const top = 15 + Math.round(up * 0.72 + Math.sin(u * 0.5) * 1.2);
        for (let w = 16; w <= top; w++) { const p = P(u, 22, w); put(p[0], p[1], (u >> 3) % 2 ? (w > top - 2 ? O1 : O2) : (w > top - 2 ? CR : O1)); put(p[0], p[1] + 1, (u >> 3) % 2 ? O3 : O2); }
      }
    }
    const t = 16 + up;
    part(OL, 1, () => box(P, -1, -1, t, 45, 24, 3, W, W2, W3));
    part(OL, 1, () => box(P, 0, 0, t + 3, 43, 22, 5, B1, B2, B3));
    for (let u = 4; u < 40; u += 9) {
      poly([P(u, 0, t + 8), P(u + 4, 0, t + 8), P(u + 4, 22, t + 8), P(u, 22, t + 8)], B0);
      poly([P(u, 22, t + 3), P(u + 4, 22, t + 3), P(u + 4, 22, t + 8), P(u, 22, t + 8)], B1);
    }
    const a = P(4, 8, t + 13), b = P(24, 8, t + 13);
    part(OL, 1, () => tube(a[0], a[1], b[0], b[1], 10, [CR3, CR2, CR, CR]));
    for (const q of [0.25, 0.55, 0.85]) { const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q; line(x + 2, y - 4, x - 2, y + 4, 2, B1); }
    part(OL, 1, () => box(P, 31, 4, t + 8, 5, 14, 14, Y0, Y1, Y2));
    const c = P(36, 11, t + 15); ell(c[0], c[1], 1, 1, W);
    for (const v of [4, 18]) { const e = P(36, v, t + 22); put(e[0], e[1] - 1, Y1); put(e[0], e[1] - 2, Y0); }
    if (f >= 20 && f < 30) spark(16, 14, f % 4 < 2 ? 2 : 3, Y1, W);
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
return window_seat_bench_iso;
}
]);
