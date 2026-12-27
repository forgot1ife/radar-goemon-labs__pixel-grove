window.pixelBatch("6201-iso",[
function(){
const kayak_slalom_gate_iso = (() => {
// Pixel Grove s1 6201-6225　#6201 カヌーの激流ゲート通過　12fps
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
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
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
  const p = iso(38, 36);
  function pole(X, Y, sway) {
    const [x, y] = p(X, Y, 37);
    line(x, y, x + sway, y + 4, "#59587b");
    part(K, () => {
      for (let j = 0; j < 19; j++) {
        const dx = Math.round(sway * j / 19);
        const red = (j / 5 | 0) % 2 === 0;
        px(x + dx - 1, y + 4 + j, red ? "#ff6a5c" : "#ffffff");
        px(x + dx, y + 4 + j, red ? "#e8343f" : "#e4eaf8");
        px(x + dx + 1, y + 4 + j, red ? "#a81e38" : "#aab6d6");
      }
      oval(x + sway, y + 23, 1.5, 1, "#59587b");
    });
  }
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const bob = Math.round(Math.sin(2 * a)), sx = 2 * Math.sin(a);
    part("#123468", () => {
      box(p, 0, 0, -5, 34, 32, 5, "#45b4f0", "#2a86d8", "#1d5fb4");
    });
    for (let k = 0; k < 11; k++) {
      const X = (k * 13 + t / 2) % 28 + 2, Y = (k * 7) % 27 + 2;
      const [x0, y0] = p(X, Y, Math.round(Math.sin(a * 2 + k) * 0.6)), [x1, y1] = p(X + 4, Y, 0);
      line(x0, y0, x1, y1, k % 3 ? "#b8ecff" : "#ffffff");
    }
    part(K, () => { const [x0, y0] = p(17, -1, 37), [x1, y1] = p(17, 33, 37); line(x0, y0, x1, y1, "#c0bcd8", 2); });
    pole(17, 2, Math.round(Math.sin(a + 1)));
    const X = v => v + sx;
    const hull = [[1, 16], [8, 10], [25, 10], [33, 16], [25, 22], [8, 22]];
    part("#5a2c08", () => {
      for (let z = 0; z <= 5; z++) poly(hull.map(([u, v]) => p(X(u), v, z + bob)), z < 2 ? "#e08a0c" : z < 3 ? "#e8343f" : "#ffc015");
      poly(hull.map(([u, v]) => p(X(u), v, 6 + bob)), "#ffe640");
    });
    for (let v = 14; v <= 18; v++) { const [x0, y0] = p(X(13), v, 6 + bob), [x1, y1] = p(X(22), v, 6 + bob); line(x0, y0, x1, y1, "#3b3560"); }
    line(...p(X(3), 16, 6 + bob), ...p(X(9), 12, 6 + bob), "#fffbd0");
    const [cx, cy] = p(X(17), 16, 8 + bob);
    part(K, () => {
      poly([[cx - 6, cy - 9], [cx + 6, cy - 9], [cx + 5, cy + 1], [cx - 5, cy + 1]], "#f98a24");
      poly([[cx + 2, cy - 9], [cx + 6, cy - 9], [cx + 5, cy + 1], [cx + 2, cy + 1]], "#c8561a");
      rect(cx - 2, cy - 8, 2, 9, "#7a2e18");
    });
    part(K, () => oval(cx, cy - 13, 4, 4, "#ffc9a0"));
    part(K, () => {
      oval(cx, cy - 16, 5, 3.5, ball(cx, cy - 16, 6, 5, ["#1d3f8f", "#2668c8", "#3fa0f0", "#9ad8ff"]));
      rect(cx - 5, cy - 15, 3, 2, "#2668c8");
    });
    px(cx - 2, cy - 12, K); px(cx + 1, cy - 12, K);
    const dip = Math.sin(a) * 9;
    const A = p(X(17), 1, 14 + bob + dip), B = p(X(17), 31, 14 + bob - dip);
    part(K, () => {
      line(...A, ...B, "#e8e4f4", 2);
      for (const [x, y] of [A, B]) poly([[x - 2, y - 4], [x + 3, y - 2], [x + 2, y + 4], [x - 3, y + 2]], "#3fa0f0");
    });
    for (const k of [0.34, 0.66]) part(K, () => oval(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, 1.5, 1.5, "#ffc9a0"));
    pole(17, 30, Math.round(Math.sin(a + 3)));
    for (let k = 0; k < 8; k++) {
      const q = ((t + k * 3) % 12) / 12, side = k % 2 ? 1 : -1;
      const [x, y] = p(X(17 + side * (13 + q * 4)) + (k % 3), 16 + (k % 4) * 3 - 4, 3 + 8 * Math.sin(q * Math.PI));
      rect(x, y, q < 0.5 ? 2 : 1, q < 0.5 ? 2 : 1, q < 0.6 ? "#ffffff" : "#b8ecff");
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
return kayak_slalom_gate_iso;
},
function(){
const pressed_flower_frame_iso = (() => {
// Pixel Grove s1 6201-6225　#6202 押し花の木枠額縁　12fps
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
  const p = iso(21, 45);
  const F = (u, v) => p(u, 9, v);
  const faceUV = (x, y) => { const u = x - 12; return [u, 45 + (u + 9) / 2 - y]; };
  const base = bake(() => {
    part(K, () => {
      box(p, 0, 0, 0, 42, 9, 44, "#f6c07a", (x, y) => {
        const [u, v] = faceUV(x, y);
        const edge = Math.min(u, 42 - u) < Math.min(v, 44 - v);
        return pick(["#834a26", "#b06a32", "#d8914c", "#e8a860"], (edge ? 1.2 : 2.3) + (Math.sin((edge ? u : v) * 1.7) > 0.7 ? -0.9 : 0) + bay(x, y) - 0.5);
      }, "#7a4222");
    });
    for (let u = 3; u < 40; u += 7) line(...p(u, 3, 44), ...p(u + 4, 3, 44), "#c8823e");
    poly([F(0, 44), F(42, 44), F(42, 43), F(0, 43)], "#ffd8a0");
    for (const [u, v, a, b] of [[0, 0, 6, 6], [42, 0, 36, 6], [0, 44, 6, 38], [42, 44, 36, 38]]) line(...F(u, v), ...F(a, b), "#5c301c");
    part("#4a2814", () => poly([F(6, 6), F(36, 6), F(36, 38), F(6, 38)], (x, y) => {
      const [u, v] = faceUV(x, y);
      if (u < 8 || v > 36) return "#9cbccc";
      return pick(["#d4ecf4", "#e8f6f8", "#fdfaf0"], (v - 6) / 32 * 3 + bay(x, y) - 0.5);
    }));
    trail([F(20, 8), F(21, 18), F(23, 27), F(24, 34)], "#3f8a3a", 2);
    trail([F(21, 17), F(14, 23)], "#3f8a3a");
    trail([F(22, 24), F(29, 28)], "#3f8a3a");
    for (const [u, v] of [[15, 12], [27, 15], [29, 22]]) {
      part("#24532c", () => poly([F(u - 5, v), F(u, v + 2), F(u + 5, v + 1), F(u, v - 3)], "#62b84a"));
      line(...F(u - 3, v), ...F(u + 3, v), "#b4e47c");
    }
    for (const [u, v, r, c] of [[24, 33, 3, "#5a8cff"], [18, 29, 3, "#7ab4ff"], [30, 29, 2.6, "#7c6cf0"], [13, 22, 2.6, "#5a8cff"], [25, 24, 2.4, "#8cc0ff"]]) {
      const [x, y] = F(u, v);
      part("#2a2466", () => { for (let k = 0; k < 5; k++) { const q = k * TAU / 5 - TAU / 4; const du = Math.cos(q) * r, dv = Math.sin(q) * r; oval(x + du, y + du / 2 + dv, r * 0.7, r * 0.7, c); } });
      px(x, y, "#ffffff"); px(x + 1, y, "#ffd23a");
    }
    for (const [u, v] of [[11, 12], [31, 11], [21, 9], [11, 32]]) {
      const [x, y] = F(u, v);
      part("#8a5410", () => { for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) oval(x + a, y + b, 1, 1, "#ffdc3c"); });
      px(x, y, "#f08418");
    }
  });
  return f => {
    stamp(base);
    const t = f % 36, s = 10 + t * 3.4;
    poly([F(8, 8), F(35, 8), F(35, 36), F(8, 36)], (x, y) => {
      const [u, v] = faceUV(x, y), d = u + (38 - v) - s;
      if (d >= 0 && d < 6) return bay(x, y) < (d > 1 && d < 4 ? 0.62 : 0.3) ? "#ffffff" : null;
      return d >= 9 && d < 11 && bay(x, y) < 0.6 ? "#ffffff" : null;
    });
    line(...F(9, 30), ...F(15, 36), "#ffffff");
    const q = (t + 30) % 36;
    if (q < 10) { const [x, y] = F(40, 45); spark(x, y, q < 3 ? 1 : q < 7 ? 4 : 2, "#ffe9a8", "#ffffff"); }
    if (t > 12 && t < 22) { const [x, y] = F(5, 4); spark(x, y, t < 15 || t > 19 ? 1 : 3, "#ffffff", "#ffffff"); }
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
return pressed_flower_frame_iso;
},
function(){
const celesta_keyboard_iso = (() => {
// Pixel Grove s1 6201-6225　#6203 鐘の音のチェレスタ　12fps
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
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const p = iso(27, 36);
  const order = [2, 5, 7, 4];
  const base = bake(() => {
    part(K, () => {
      for (const [X, Y] of [[1, 1], [34, 1], [1, 15], [34, 15]]) box(p, X, Y, -7, 4, 4, 13, "#c47a46", "#98542e", "#4e2618");
    });
    part(K, () => box(p, 0, 0, 5, 38, 19, 22, "#c47a46", "#8a4a28", "#5a2c18"));
    for (const [u0, u1] of [[4, 17], [21, 34]]) {
      poly([p(u0, 19, 25), p(u1, 19, 25), p(u1, 19, 15), p(u0, 19, 15)], "#341810");
      const m = (u0 + u1) / 2;
      for (const du of [-5, -3, 0, 3, 5]) line(...p(m, 19, 15), ...p(m + du, 19, 24 - Math.abs(du) * 0.7), "#d8a84a");
      line(...p(u0, 19, 26), ...p(u1, 19, 26), "#e8b870");
    }
    for (let v = 3; v < 18; v += 4) line(...p(38, v, 8), ...p(38, v, 24), "#4a2214");
    part(K, () => box(p, -2, -2, 27, 42, 23, 3, "#e89c60", "#a25c34", "#66301e"));
    line(...p(-1, 21, 30), ...p(39, 21, 30), "#ffd4a0");
    for (let k = 0; k < 4; k++) line(...p(3 + k * 9, 5 + k % 2 * 8, 30), ...p(9 + k * 9, 5 + k % 2 * 8, 30), "#c47a46");
    part(K, () => box(p, -1, 19, 5, 40, 10, 6, "#4e2618", "#98542e", "#5a2c18"));
    line(...p(0, 29, 9), ...p(38, 29, 9), "#d8a84a");
  });
  return f => {
    stamp(base);
    const t = f % 32, beat = t / 8 | 0, age = t % 8, key = order[beat];
    part(K, () => {
      for (let i = 0; i < 9; i++) {
        const down = i === key && age < 4 ? (age < 1 || age > 2 ? 1 : 2) : 0;
        box(p, 1 + i * 4, 21, 11, 4, 8, 2 - down, down ? "#bcd8ff" : "#fffaf0", down ? "#7c9cd8" : "#d8ccc0", down ? "#6c84b8" : "#b0a49c");
      }
    });
    for (let i = 0; i < 9; i++) line(...p(1 + i * 4, 22, 13), ...p(1 + i * 4, 28, 13), "#8c7c78");
    for (const i of [1, 2, 4, 5, 6, 8]) box(p, i * 4, 20, 13, 2, 5, 2, "#4c3c58", "#241420", "#140c14");
    for (let k = 0; k < 4; k++) {
      const a = (t - k * 8 + 32) % 32;
      if (a >= 22) continue;
      const [x0, y0] = p(3 + order[k] * 4, 8, 34);
      const x = x0 + Math.round(2 * Math.sin(a * 0.45 + k)), y = y0 - a * 0.75;
      const r = a < 2 ? 1 : a < 12 ? 4 : a < 17 ? 2 : 1;
      if (r > 1) spark(x, y + 1, r, "#6c78b0");
      spark(x, y, r, "#c8d4f8", "#ffffff");
      if (a > 3) px(x + 5, y + 4, "#8c9cd8");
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
return celesta_keyboard_iso;
},
function(){
const pressed_indigo_cake_iso = (() => {
// Pixel Grove s1 6201-6225　#6204 すくもの藍染め塊　12fps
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
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const R = ["#0a0c2c", "#141a52", "#1e2870", "#2e3c94", "#465ab4", "#6c84d8", "#a0b4f0"];
  const base = bake(() => {
    oval(40, 63, 27, 9, (x, y) => bay(x, y) < 0.35 ? "#8c90b8" : null);
    part("#04051a", () => {
      const shape = [[12, 42], [15, 30], [24, 22], [34, 18], [47, 18], [58, 22], [67, 31], [69, 43], [65, 54], [54, 63], [40, 67], [26, 63], [15, 54]];
      poly(shape, (x, y) => {
        const top = y < 36 + 8 * (1 - Math.abs(x - 40) / 30) - (x > 40 ? (x - 40) * 0.18 : (40 - x) * 0.18);
        const n = hash(x >> 1, y >> 1);
        const l = top ? 4.5 - Math.max(0, x - 36) / 18 : x < 41 ? 2.8 - (y - 45) / 16 : 1.4 - (y - 45) / 18;
        return pick(R, l + (n > 0.88 ? 1.4 : n < 0.1 ? -1 : 0) + bay(x, y) - 0.5);
      });
      for (const [x, y, r] of [[22, 30, 7], [52, 24, 8], [62, 46, 6], [20, 50, 7]]) oval(x, y, r, r * 0.8, ball(x, y, r * 1.6, r * 1.3, R.slice(1, 6)));
    });
    trail([[16, 41], [27, 45], [33, 43], [40, 47], [50, 42], [65, 41]], "#3a4ca4");
    trail([[40, 47], [42, 55], [39, 62]], "#0a0c2c", 2);
    trail([[26, 46], [28, 53], [24, 58]], "#0a0c2c");
    trail([[36, 23], [40, 30], [48, 33]], "#1e2870");
    trail([[37, 23], [41, 29], [49, 32]], "#a0b4f0");
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const gx = 28 + Math.round(4 * Math.sin(a)), gy = 30 - Math.round(2 * Math.sin(a));
    line(gx - 5, gy + 2, gx + 3, gy - 3, "#a0b4f0", 2);
    line(gx - 2, gy, gx + 1, gy - 2, "#eef4ff");
    px(gx + 7, gy - 4, "#eef4ff");
    for (let k = 0; k < 15; k++) {
      const q = ((t + k * 9) % 32) / 32;
      const x = 16 + (k * 19) % 49 + Math.round(3 * Math.sin(q * 6 + k)), y = 38 - q * 30 + (k % 4) * 3;
      const c = q < 0.35 ? "#465ab4" : q < 0.7 ? "#2e3c94" : "#1e2870";
      if (q < 0.4) { rect(x, y, 2, 2, c); px(x, y, "#a0b4f0"); }
      else px(x, y, c);
    }
    if (t > 18 && t < 28) spark(56, 48, t < 21 || t > 24 ? 2 : 4, "#8ca4f0", "#ffffff");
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
return pressed_indigo_cake_iso;
},
function(){
const folding_laundry_basket_iso = (() => {
// Pixel Grove s1 6201-6225　#6205 折りたたみメッシュ洗濯かご　12fps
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

const paint = (() => {
  const blue = ["#e4faff", "#a8e6fa", "#72c8f0", "#479cd0", "#2a6a9e", "#173f66"];
  return f => {
    const t = f % 36;
    const hs = [1, 1, 1, 1, 1, 1, .95, .8, .62, .45, .33, .28, .26, .26, .26, .26, .26, .28, .26, .3, .55, .9, 1.1, 1.1, 1.08, .98, .93, .95, 1, 1.04, 1.02, 1, 1, 1, 1, 1];
    const H = 33 * hs[t], bot = 55, top = Math.round(bot - H);
    const rx = 25 + Math.round(Math.max(0, 1 - hs[t]) * 7), ry = rx / 2;
    part("#10304c", () => {
      oval(40, bot, rx - 1, ry - 1, blue[3]);
      poly([[40 - rx, top], [40 + rx, top], [39 + rx, bot], [41 - rx, bot]], blue[3]);
    });
    const k = Math.max(0.4, Math.min(1, hs[t]));
    for (let x = 40 - rx + 1; x <= 40 + rx - 1; x++) {
      const nx = (x - 40) / rx, edge = Math.sqrt(Math.max(0, 1 - nx * nx));
      const u = Math.asin(nx) * 18;
      for (let y = Math.round(top + ry * edge); y <= bot + (ry - 1) * edge; y++) {
        const v = (y - top) / k;
        const m = ((Math.round(u + v) % 5) + 5) % 5, n = ((Math.round(u - v) % 5) + 5) % 5;
        const face = nx < -0.1 ? 1 : nx < 0.45 ? 2 : 3;
        px(x, y, m < 2 || n < 2 ? blue[face] : blue[face + 2]);
      }
    }
    for (const y of H > 16 ? [Math.round((top + bot) / 2), bot] : [bot]) {
      arc(40, y, rx - 0.5, ry, 0, Math.PI, "#10304c", 4);
      arc(40, y - 1, rx - 1, ry, 0.05, Math.PI - 0.05, (x, yy) => x < 40 ? blue[1] : blue[2], 2);
    }
    for (const s of [-1, 1]) part("#10304c", () => arc(40 + s * (rx - 3), top, 4, 8, Math.PI, TAU, "#ffffff", 2));
    part("#10304c", () => oval(40, top, rx, ry, (x, y) => x + y < 40 + top - 4 ? blue[0] : blue[1]));
    oval(40, top, rx - 4, ry - 3, blue[5]);
    oval(40, top + 2, rx - 7, ry - 6, blue[4]);
    arc(40, top, rx - 2, ry - 1.5, Math.PI * 0.6, Math.PI * 1.35, "#ffffff");
    if (t >= 21 && t < 28) {
      const d = t - 21;
      for (const [x, y] of [[15, 23], [65, 24], [21, 13], [59, 13]]) {
        const s = x < 40 ? -1 : 1;
        line(x + s * d / 2, y - d / 2, x + s * (d / 2 + 3), y - d / 2 - 3, "#5aaee0", 2);
      }
    }
    if (t >= 10 && t < 17) {
      const d = t - 10;
      for (const s of [-1, 1]) oval(40 + s * (rx + 1 + d * 0.3), 64 - d * 0.5, d < 4 ? 2 : 1, d < 4 ? 2 : 1, "#a8dcf4");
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
return folding_laundry_basket_iso;
},
function(){
const bubble_pop_chain_iso = (() => {
// Pixel Grove s1 6201-6225　#6206 連なって弾けるシャボン玉　12fps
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

const paint = (() => {
  const rim = ["#ff8fd0", "#c58cff", "#62a8ff", "#4fe4e0", "#8cf08a", "#ffe56a", "#ff9e78"];
  const list = [[24, 50, 13, 0, 68], [55, 49, 14, 7, 67], [44, 27, 10, 22, 56], [20, 28, 7, 14, 50], [61, 25, 8, 29, 48], [40, 58, 7, 18, 71]];
  return f => {
    const t = f % 36;
    for (const [x0, y0, R, lag, floor] of list) {
      const q0 = ((t + lag + 6) % 36) / 36;
      const s = q0 < 0.72 ? Math.max(0.3, 1 - q0 * 0.8) : 0.3;
      oval(x0, floor, R * s, R * s / 2, (x, y) => bay(x, y) < 0.4 ? "#8c90c0" : null);
    }
    for (const [x0, y0, R, lag] of list) {
      const q = ((t + lag + 6) % 36) / 36;
      if (q < 0.72) {
        const r = Math.max(2, Math.round(R * Math.min(1, 0.3 + q * 3.2)));
        const y = y0 + 6 - q * 12, x = x0 + Math.round(1.5 * Math.sin(q * 9 + lag));
        oval(x, y, r, r, (a, b) => {
          const u = (a - x) / (r + 0.35), v = (b - y) / (r + 0.35), d = Math.hypot(u, v);
          const c = rim[Math.floor((Math.atan2(v, u) / TAU + 1 + q) * 7) % 7];
          if (d > 0.9) return u + v > 0.2 ? "#3c2c80" : "#5c4c9c";
          if (d > 0.72) return c;
          if (u + v > 0.5 && bay(a, b) < 0.55) return u + v > 0.85 ? "#8cc4ff" : "#c4e8ff";
          const eq = Math.hypot(u, v * 2.2 - 0.3);
          if (eq > 0.78 && eq < 0.92 && v > 0 && bay(a, b) < 0.6) return c;
          return null;
        });
        arc(x, y, r * 0.6, r * 0.6, Math.PI * 1.05, Math.PI * 1.45, "#ffffff", r > 6 ? 2 : 1);
        oval(x + r * 0.35, y + r * 0.45, 1, 1, "#ffffff");
      } else {
        const k = (q - 0.72) / 0.28, y = y0 + 6 - 0.72 * 12, x = x0 + Math.round(1.5 * Math.sin(0.72 * 9 + lag));
        const r = R * (0.92 + k * 0.35);
        if (k < 0.25) spark(x, y, Math.max(2, R >> 1), "#ffe56a", "#ffffff");
        for (let j = 0; j < 10; j++) {
          const a = j * TAU / 10 + lag;
          const u = x + Math.cos(a) * r, v = y + Math.sin(a) * r * 0.55 + k * k * 6;
          if (k < 0.6) part("#3a4a90", () => rect(u - 0.5, v - 0.5, 2, 2, rim[j % 7]));
          else px(u, v, rim[j % 7]);
        }
        if (k < 0.6) arc(x, y, r * 0.65, r * 0.33, 0, TAU, "#8fd0ff");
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
return bubble_pop_chain_iso;
},
function(){
const vintage_sidecar_scooter_iso = (() => {
// Pixel Grove s1 6201-6225　#6207 サイドカー付きレトロスクーター　12fps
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

function ext(p, pts, y0, y1, side, face) {
  for (let y = y0; y < y1; y += 0.5) poly(pts.map(([X, Z]) => p(X, y, Z)), side);
  poly(pts.map(([X, Z]) => p(X, y1, Z)), face);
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}

const paint = (() => {
  const p = iso(29, 33);
  const blue = ["#e4fbff", "#9fe2f4", "#5fc0e4", "#3a92c4", "#2a6794"];
  function wheel(X, Y, R, a) {
    const ring = (r, y) => { const pts = []; for (let k = 0; k < 20; k++) pts.push(p(X + Math.cos(k * TAU / 20) * r, y, R + Math.sin(k * TAU / 20) * r)); return pts; };
    part(K, () => { for (let y = Y - 3; y <= Y; y += 0.5) poly(ring(R, y), "#2a2440"); });
    poly(ring(R - 2.5, Y), "#dfe8f8");
    for (let k = 0; k < 3; k++) line(...p(X, Y, R), ...p(X + Math.cos(a + k * TAU / 3) * (R - 3), Y, R + Math.sin(a + k * TAU / 3) * (R - 3)), "#66708e", 2);
    const [x, y] = p(X, Y, R);
    oval(x, y, 1, 1, "#9aa4c0"); px(x, y, "#ffffff");
  }
  return f => {
    const t = f % 24, a = t * TAU / 12, b = t % 6 < 3 ? 0 : 1;
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24;
      const [x, y] = p(-3 - q * 5, 7, 8 + q * 12);
      oval(x, y, q < 0.5 ? 2 : 1, q < 0.5 ? 2 : 1, q < 0.5 ? "#c8cce0" : "#9ea4c0");
    }
    wheel(7, 8, 8, a);
    wheel(40, 8, 8, a + 1);
    part("#122c48", () => ext(p, [[11, 8 + b], [31, 8 + b], [34, 13 + b], [11, 13 + b]], 3, 9, blue[3], blue[2]));
    part("#122c48", () => ext(p, [[0, 11 + b], [2, 20 + b], [10, 23 + b], [18, 21 + b], [17, 11 + b]], 1, 10, blue[1], blue[2]));
    part(K, () => ext(p, [[4, 22 + b], [7, 26 + b], [17, 26 + b], [18, 22 + b]], 3, 8, "#d08a58", "#a8603a"));
    part("#122c48", () => ext(p, [[31, 8 + b], [37, 8 + b], [41, 29 + b], [36, 31 + b]], 2, 9, blue[0], blue[2]));
    part("#122c48", () => ext(p, [[35, 16 + b], [39, 20 + b], [46, 17 + b], [47, 13 + b], [43, 16 + b]], 4, 9, blue[1], blue[3]));
    part(K, () => ext(p, [[35, 31 + b], [40, 31 + b], [40, 36 + b], [35, 35 + b]], 3, 9, blue[0], blue[2]));
    part(K, () => { line(...p(36, -2, 38 + b), ...p(36, 14, 38 + b), "#3b3450", 2); });
    const lit = t % 12 < 8;
    const [lx, ly] = p(41, 6, 33 + b);
    part(K, () => oval(lx, ly, 2.5, 2.5, lit ? "#ffe25a" : "#ffc848"));
    px(lx - 1, ly - 1, "#fffbe0");
    for (const dy of [-4, 0, 4]) line(lx + 4, ly + dy * 0.5 + 2, lx + (lit ? 8 : 6), ly + dy + 4, "#ffc420");
    line(...p(16, 9, 9 + b), ...p(21, 24, 9 + b), "#59587b", 2);
    line(...p(30, 9, 9 + b), ...p(35, 24, 9 + b), "#59587b", 2);
    const nose = [[21, 7 + b], [24, 13 + b], [36, 14 + b], [45, 10 + b], [49, 7 + b], [42, 3 + b], [27, 3 + b]];
    part("#122c48", () => ext(p, nose, 22, 31, blue[1], blue[2]));
    poly(nose.map(([X, Z]) => p(X, 31, Math.min(Z, 6 + b))), blue[3]);
    line(...p(24, 31, 9 + b), ...p(45, 31, 9 + b), "#ffffff");
    line(...p(24, 31, 7 + b), ...p(44, 31, 7 + b), "#e8545c");
    part(K, () => poly([p(25, 23, 14 + b), p(35, 23, 14 + b), p(35, 29, 14 + b), p(25, 29, 14 + b)], "#2e2a48"));
    part(K, () => ext(p, [[24, 13 + b], [25, 19 + b], [28, 19 + b], [29, 13 + b]], 23, 29, "#d08a58", "#a8603a"));
    part("#2c5478", () => poly([p(36, 23, 14 + b), p(39, 24, 20 + b), p(39, 28, 20 + b), p(36, 29, 14 + b)], "#d8f8ff"));
    wheel(33, 35, 6, a + 2);
    part("#122c48", () => arc(...p(33, 35, 6), 7, 7, Math.PI * 1.1, Math.PI * 1.8, blue[1], 3));
    for (let k = 0; k < 3; k++) {
      const X = 46 - ((t + k * 8) % 24) * 1.3;
      line(...p(X, 39, 0), ...p(X + 4, 39, 0), "#9aa4c0");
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
return vintage_sidecar_scooter_iso;
},
function(){
const skill_cooldown_clock_iso = (() => {
// Pixel Grove s1 6201-6225　#6208 回転する技能待機マーク　12fps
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

const paint = (() => {
  const cx = 43, cy = 38, R = 29;
  const uv = (x, y) => { const u = x - cx; return [u, cy + u / 2 - y]; };
  const disc = (ox, oy, r, c) => {
    for (let x = Math.ceil(cx + ox - r); x <= cx + ox + r; x++) {
      const u = x - cx - ox, h = Math.sqrt(Math.max(0, r * r - u * u));
      for (let y = Math.round(cy + oy + u / 2 - h); y <= cy + oy + u / 2 + h; y++) px(x, y, c);
    }
  };
  return f => {
    const t = (f + 24) % 48;
    const prog = t < 36 ? t / 36 : 1;
    const flash = t >= 36 && t < 45, hot = t >= 36 && t < 40;
    const front = hot ? "#ffffff" : flash ? "#c4d8fc" : "#5c5984";
    const side = hot ? "#c4dcff" : flash ? "#7c98d0" : "#2c2946";
    const top = hot ? "#ffffff" : flash ? "#e4eeff" : "#8c89b4";
    part(flash ? "#2a5ab8" : K, () => {
      for (let d = 7; d > 0; d--) disc(d, -d / 2, R, (x, y) => uv(x - d, y + d / 2)[1] > 6 ? top : side);
      disc(0, 0, R, front);
    });
    disc(0, 0, R - 4, "#16122a");
    disc(0, 0, R - 6, (x, y) => {
      const [u, v] = uv(x, y);
      const a = (Math.atan2(u, v) / TAU + 1) % 1, d = Math.hypot(u, v);
      if (a <= prog && t < 45) {
        if (flash && hot) return pick(["#ffffff", "#e4f6ff", "#aee0ff"], d / 23 * 3 + bay(x, y) - 0.5);
        if (prog < 1 && prog - a < 0.04) return "#d8fbff";
        return pick(["#a8f0ff", "#55c8ff", "#2f88f0", "#2458c8"], d / 23 * 4 + bay(x, y) - 0.5);
      }
      return pick(["#322c52", "#27223f", "#1f1a34"], d / 23 * 3 + bay(x, y) - 0.5);
    });
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, u = Math.sin(a) * (R - 2), v = Math.cos(a) * (R - 2);
      rect(cx + u - 1, cy + u / 2 - v - 1, 2, 2, flash ? "#3c5ca0" : "#1f1b36");
      px(cx + u - 1, cy + u / 2 - v - 1, flash ? "#ffffff" : "#c4c0e4");
    }
    if (prog > 0 && prog < 1) {
      const a = prog * TAU, u = Math.sin(a) * (R - 6), v = Math.cos(a) * (R - 6);
      line(cx, cy, cx + u, cy + u / 2 - v, "#ffffff");
      spark(cx + u, cy + u / 2 - v, 2, "#a8f0ff", "#ffffff");
    }
    line(cx, cy, cx, cy - R + 6, "#a8f0ff");
    part(K, () => { poly([[cx + 3, cy - 7], [cx + 8, cy - 1], [cx + 3, cy + 3], [cx - 2, cy - 2]], "#7c78a8"); });
    part(K, () => poly([[cx, cy - 6], [cx + 5, cy + 1], [cx, cy + 6], [cx - 5, cy - 1]], flash ? "#ffffff" : "#c8c4ec"));
    poly([[cx, cy - 4], [cx, cy], [cx - 3, cy - 1]], "#ffffff");
    poly([[cx, cy], [cx + 3, cy + 1], [cx, cy + 4]], "#7c78a8");
    if (flash) {
      const d = t - 36;
      for (const [x, y, s] of [[14, 14, 0], [68, 22, 2], [65, 66, 1], [13, 56, 3]]) spark(x, y, Math.max(1, 4 - Math.abs(d - 3 - s / 2) | 0), "#5ca8ff", "#ffffff");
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
return skill_cooldown_clock_iso;
},
function(){
const stilt_fishing_hut_iso = (() => {
// Pixel Grove s1 6201-6225　#6209 干潟の高床式釣り小屋　12fps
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const p = iso(34, 38);
  const base = bake(() => {
    for (const [X, Y] of [[3, 3], [28, 3], [3, 23], [28, 23], [16, 23], [28, 13]]) {
      part(K, () => box(p, X, Y, -14, 3, 3, 14, "#e0a864", "#8c522a", "#5e321e"));
    }
    line(...p(5, 26, -11), ...p(17, 26, -3), "#8c522a", 2);
    line(...p(31, 5, -3), ...p(31, 14, -11), "#5e321e", 2);
    part(K, () => box(p, 0, 0, 0, 34, 29, 3, "#e0a864", "#b8763c", "#8c522a"));
    for (let v = 4; v < 29; v += 5) line(...p(0, v, 3), ...p(34, v, 3), "#b8763c");
    part(K, () => box(p, 3, 3, 3, 24, 19, 17, "#b8763c", "#c4844a", "#8c522a"));
    for (let u = 7; u < 27; u += 4) line(...p(u, 22, 4), ...p(u, 22, 19), "#9c6030");
    for (let v = 7; v < 22; v += 4) line(...p(27, v, 4), ...p(27, v, 19), "#6e3e20");
    part(K, () => poly([p(7, 22, 16), p(15, 22, 16), p(15, 22, 8), p(7, 22, 8)], "#8fe0f4"));
    line(...p(11, 22, 16), ...p(11, 22, 8), "#5e321e");
    line(...p(7, 22, 12), ...p(15, 22, 12), "#5e321e");
    part(K, () => poly([p(27, 17, 15), p(27, 8, 15), p(27, 8, 3), p(27, 17, 3)], "#5e321e"));
    { const [x, y] = p(27, 10, 9); px(x, y, "#ffdc60"); }
    part("#123468", () => {
      poly([p(27, 0, 20), p(27, 25, 20), p(27, 12.5, 32)], "#b8763c");
      poly([p(0, 0, 20), p(30, 0, 20), p(30, 12.5, 32), p(0, 12.5, 32)], "#2a6cbc");
      poly([p(0, 25, 20), p(30, 25, 20), p(30, 12.5, 32), p(0, 12.5, 32)], "#3c96e0");
    });
    for (let u = 3; u < 30; u += 4) {
      line(...p(u, 25, 20), ...p(u, 13, 32), "#7cd0ff");
      line(...p(u + 1, 25, 20), ...p(u + 1, 13, 32), "#1f5496");
    }
    line(...p(0, 12.5, 32), ...p(30, 12.5, 32), "#9ce0ff", 2);
    line(...p(0, 25, 20), ...p(30, 25, 20), "#14386c");
    part(K, () => box(p, 7, 5, 27, 4, 4, 8, "#c0bcd8", "#8a86a8", "#59587b"));
  });
  return f => {
    const t = f % 32, a = t * TAU / 32;
    part("#1c4a80", () => box(p, -1, 0, -16, 36, 37, 3, "#3c9ad8", "#2870b4", "#1d5590"));
    for (let k = 0; k < 9; k++) {
      const X = (k * 11 + t / 2) % 30, Y = (k * 13) % 34 + 1;
      line(...p(X, Y, -13), ...p(X + 4, Y, -13), k % 3 ? "#8cd4f8" : "#e4faff");
    }
    stamp(base);
    for (const [X, Y] of [[3, 23], [16, 23], [28, 23], [28, 3]]) line(...p(X - 1, Y + 3, -13), ...p(X + 4, Y + 3, -13), "#e4faff");
    const dip = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 5, 4, 1, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const tip = p(46, 22, 19), fl = p(42, 29, -11);
    const fy = fl[1] + dip + (dip ? 0 : Math.round(Math.sin(a * 2) * 0.7));
    part(K, () => trail([p(30, 22, 6), p(39, 22, 15), tip], "#c48448", 2));
    line(tip[0], tip[1], fl[0], fy - 3, "#7e8ab0");
    part(K, () => { oval(fl[0], fy, 2, 2.5, "#ffffff"); rect(fl[0] - 2, fy - 3, 5, 3, "#ee3a42"); });
    if (t >= 14 && t < 26) {
      const r = 3 + (t - 14) * 0.35;
      arc(fl[0], fl[1] + 2, r, r / 2, 0, TAU, "#ffffff");
      if (t < 20) for (const s of [-1, 1]) rect(fl[0] + s * (2 + t - 14), fl[1] - 2 - (t < 17 ? t - 14 : 19 - t), 2, 2, "#c8f0ff");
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
return stilt_fishing_hut_iso;
},
function(){
const sunstone_mace_iso = (() => {
// Pixel Grove s1 6201-6225　#6210 太陽石の黄金メイス　12fps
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

function rod(p, a, b, r, shade, cap) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
  const w = d.map(q => q / L);
  let u = Math.abs(w[2]) < 0.9 ? [w[1], -w[0], 0] : [1, 0, 0];
  const ul = Math.hypot(u[0], u[1], u[2]);
  u = u.map(q => q / ul);
  const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
  const at = (c, k) => {
    const t = k * TAU / 16, co = Math.cos(t) * r, si = Math.sin(t) * r;
    return p(c[0] + co * u[0] + si * v[0], c[1] + co * u[1] + si * v[1], c[2] + co * u[2] + si * v[2]);
  };
  for (let k = 0; k < 16; k++) {
    const t = (k + 0.5) * TAU / 16;
    const n = [0, 1, 2].map(i => Math.cos(t) * u[i] + Math.sin(t) * v[i]);
    if (n[0] + n[1] + n[2] < -0.25) continue;
    const l = (n[2] * 0.75 + n[1] * 0.3 - n[0] * 0.2 + 0.6) / 1.5;
    poly([at(a, k), at(a, k + 1), at(b, k + 1), at(b, k)], shade[Math.max(0, Math.min(shade.length - 1, Math.round(l * (shade.length - 1))))]);
  }
  const end = w[0] + w[1] + w[2] >= 0 ? b : a, pts = [];
  for (let k = 0; k < 16; k++) pts.push(at(end, k));
  poly(pts, cap);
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
function iso(ox, oy) {
  return (X, Y, Z = 0) => [ox + X - Y, oy + (X + Y) / 2 - Z];
}
function box(p, x, y, z, w, d, h, top, left, right) {
  poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
  poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
  poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
}

const paint = (() => {
  const p = iso(51, 48);
  const gold = ["#8c4c0c", "#bc7414", "#e4a420", "#ffcc40", "#ffe888"];
  const brass = ["#5c3410", "#8c5818", "#c08c28", "#f0c858", "#fff0a8"];
  const C = [0, 0, 20];
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  function spike(dir, from, to) {
    const L = Math.hypot(dir[0], dir[1], dir[2]), d = dir.map(v => v / L);
    let u = Math.abs(d[2]) < 0.9 ? [d[1], -d[0], 0] : [1, 0, 0];
    const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    const base = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => add(add(add(C, d, from), u, i * 4.5), v, j * 4.5));
    const tip = add(C, d, to);
    const faces = base.map((b, k) => [b, base[(k + 1) % 4], tip]);
    const near = f => f.reduce((s, q) => s + q[0] + q[1] + q[2], 0);
    faces.sort((a, b) => near(a) - near(b));
    part("#3c1804", () => faces.forEach(f => {
      const m = [0, 1, 2].map(n => (f[0][n] + f[1][n] + f[2][n]) / 3 - C[n] - d[n] * (from + 3));
      const s = m[2] * 0.6 + m[1] * 0.35 - m[0] * 0.2;
      poly(f.map(q => p(...q)), s > 0.8 ? gold[4] : s > -0.2 ? gold[3] : s > -1 ? gold[2] : gold[1]);
    }));
  }
  const back = bake(() => {
    for (const d of [[0, 0, -1], [-1, 0, 0], [0, -1, 0]]) spike(d, 8, 18);
  });
  return f => {
    const t = f % 24, a = t * TAU / 24, pv = 0.5 + 0.5 * Math.sin(a);
    const gem = ["#8c1408", "#c42c10", "#ec5418", "#ff8420", "#ffac30", "#ffd454", "#fff098"];
    part("#2c1004", () => {
      rod(p, [0, 40, 0], [0, 8, 16], 3, brass, brass[2]);
      rod(p, [0, 37, 1.5], [0, 25, 7.5], 4, ["#4a1008", "#6c201c", "#8a3c30", "#b45c44", "#d88468"], "#8a3c30");
    });
    for (const [y, z] of [[34, 3], [29, 5.5]]) { const [x, q] = p(0, y, z); line(x - 3, q - 3, x + 3, q + 3, "#f0c858"); }
    part("#2c1004", () => { const [x, y] = p(0, 40, -0.5); oval(x, y, 4.5, 4.5, ball(x - 2, y - 2, 7, 7, brass)); });
    stamp(back);
    part("#3c1804", () => box(p, -8, -8, 12, 16, 16, 16, gold[4], gold[3], gold[1]));
    for (const [a0, b0] of [[[-8, 8, 28], [8, 8, 28]], [[8, -8, 28], [8, 8, 28]]]) line(...p(...a0), ...p(...b0), gold[4]);
    line(...p(8, 8, 28), ...p(8, 8, 12), gold[4]);
    const gemAt = (face, r) => {
      const pts = [];
      for (let k = 0; k < 14; k++) {
        const q = k * TAU / 14, u = Math.cos(q) * r, v = Math.sin(q) * r;
        pts.push(face === 0 ? p(u, 8, 20 + v) : p(8, u, 20 + v));
      }
      return pts;
    };
    for (const face of [0, 1]) {
      const [cx, cy] = face ? p(8, 0, 20) : p(0, 8, 20);
      part("#5c1004", () => poly(gemAt(face, 6), (x, y) => pick(gem, (face ? 4.4 : 5.6) - Math.hypot(x - cx + 2, y - cy + 2) * (0.75 - pv * 0.3) + bay(x, y) - 0.5)));
      px(cx - 2, cy - 2, "#ffffff");
      if (pv > 0.6 && !face) spark(cx, cy, pv > 0.88 ? 4 : 2, "#fff098", "#ffffff");
    }
    spike([0, 0, 1], 8, 18);
    spike([-1, 1, 0], 9, 16);
    spike([1, -1, 0], 9, 16);
    for (let k = 0; k < 9; k++) {
      const q = ((t + k * 5) % 24) / 24;
      const an = k * 2.4 + q * 1.5, r = 19 + q * 9;
      const x = 51 + Math.cos(an) * r, y = 28 + Math.sin(an) * r * 0.9 - q * 4;
      if (y < 7 || x > 71) continue;
      if (q < 0.5) spark(x, y, k % 3 ? 1 : 2, "#ffac20", "#fff8c0");
      else px(x, y, "#e89810");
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
return sunstone_mace_iso;
}
]);
