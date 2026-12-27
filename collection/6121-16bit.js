window.pixelBatch("6121-16bit",[
function(){
const watchmaker_craft_16bit = (() => {
// Pixel Grove s1 6101-6125　#6121 歯車を組む時計職人　12fps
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

const paint = (() => {
  const skin = ["#c4785a", "#e8a882", "#f6c6a0", "#ffe0c4"];
  const gear = (x, y, r, a, c, hi) => part("#6a4204", () => {
    for (let i = 0; i < 8; i++) {
      const b = a + i * TAU / 8;
      line(x, y, x + Math.cos(b) * (r + 1.6), y + Math.sin(b) * (r + 1.6), c);
    }
    oval(x, y, r, r, c);
    px(x - 1, y - 1, hi);
    px(x, y, "#6a4204");
  });
  const base = bake(() => {
    part(K, () => {
      poly([[9, 51], [12, 38], [20, 33], [38, 33], [46, 38], [49, 51]], "#4a6a9a");
      poly([[21, 34], [37, 34], [39, 51], [19, 51]], "#8a5a34");
    });
    line(21, 35, 27, 42, "#c4905a");
    line(37, 35, 31, 42, "#c4905a");
    part(K, () => rect(25, 29, 8, 7, skin[1]));
    part(K, () => oval(29, 21, 12, 12, ball(29, 21, 14, 14, skin)));
    part(K, () => {
      oval(29, 13, 13, 7, "#8c8ea8");
      rect(16, 13, 4, 12, "#8c8ea8");
      rect(39, 13, 4, 10, "#6c6e88");
      oval(25, 10, 6, 3, "#c4c6da");
    });
    part(K, () => rect(17, 15, 26, 3, "#5a2e1c"));
    for (const x of [23, 35]) {
      part(K, () => oval(x, 15, 4.6, 4.6, "#e8b838"));
      oval(x, 15, 2.8, 2.8, "#7ac8f0");
      px(x - 1, 14, "#ffffff");
      px(x - 2, 14, "#ffffff");
    }
    rect(22, 24, 3, 1, K);
    rect(33, 24, 3, 1, K);
    rect(29, 24, 2, 3, skin[0]);
    part(K, () => { line(24, 29, 34, 29, "#c4c6da", 2); line(23, 30, 25, 29, "#c4c6da", 2); line(35, 30, 33, 29, "#c4c6da", 2); });
    part(K, () => {
      rect(6, 50, 56, 5, "#c4823c");
      rect(6, 50, 56, 1, "#f0c27a");
      rect(9, 55, 50, 7, "#8a5028");
      rect(9, 55, 50, 2, "#6e3a1c");
    });
    part(K, () => oval(39, 49, 10, 3.5, "#d9a020"));
    oval(39, 48.5, 7.6, 2.4, "#3a3150");
  });
  return f => {
    const t = f % 32;
    const drop = pulse(t, 2, 14, 21, 30);
    const gy = 36 + Math.round(drop * 11);
    stamp(base);
    part(K, () => {
      line(14, 39, 18, 48, "#4a6a9a", 5);
      oval(22, 48, 4, 3, skin[2]);
      line(23, 48, 30, 47, skin[2], 2);
    });
    gear(35, 48, 2, t > 14 ? (t - 14) * 0.12 : 0, "#d9a020", "#fff2a0");
    part(K, () => {
      line(52, gy - 12, 43, gy - 1, "#dfe6f4", 2);
      line(55, gy - 10, 45, gy + 1, "#9aa8c4", 2);
    });
    gear(42, gy, 3, t > 14 ? -(t - 14) * 0.12 : 0, "#ffc830", "#fff8c0");
    part(K, () => {
      line(47, 38, 57, gy - 6, "#4a6a9a", 5);
      oval(54, gy - 10, 4, 3.5, skin[2]);
    });
    if (t >= 14 && t < 20) spark(42, 47, t < 16 ? 5 : t < 18 ? 3 : 2, "#ffe768", "#ffffff");
    if (t >= 14 && t < 18) { px(36, 42, "#ffe768"); px(49, 45, "#ffe768"); }
    if (t > 23 && t < 29) spark(21, 13, 2, "#ffffff", "#ffffff");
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
return watchmaker_craft_16bit;
},
function(){
const download_tray_drop_16bit = (() => {
// Pixel Grove s1 6101-6125　#6122 トレイに落ちる保存矢印　12fps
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
    const fall = [14, 14, 15, 17, 20, 25, 30, 35, 38, 40, 39, 38, 38, 38, 37, 35, 32, 29, 25, 21, 18, 16, 15, 14][t];
    const squash = t === 9 || t === 10 ? 3 : t === 8 ? 1 : t === 11 ? -1 : 0;
    const glow = t >= 9 && t < 19 ? (t < 14 ? 2 : 1) : 0;
    const floor = glow === 2 ? "#6dffa0" : glow === 1 ? "#34c878" : "#8799b4";
    part(K, () => {
      poly([[12, 37], [56, 37], [61, 47], [7, 47]], "#66789a");
      poly([[14, 39], [54, 39], [57, 46], [11, 46]], floor);
    });
    if (glow) oval(34, 43, glow === 2 ? 14 : 10, 2, glow === 2 ? "#eaffef" : "#8cf4b4");
    const h = 25 - squash * 2, y = fall - 7 + squash * 2;
    part("#0c2a6c", () => {
      const w = 8 + squash, hw = 17 + squash;
      poly([[34 - w, y], [34 + w + 1, y], [34 + w + 1, y + h - 14], [34 + hw, y + h - 14], [34, y + h + 1], [34 - hw + 1, y + h - 14], [34 - w, y + h - 14]], grad(20, 0, 50, 0, ["#8cd4ff", "#3f9cff", "#2876e8", "#1c54c4"]));
      line(34 - w + 2, y + 2, 34 - w + 2, y + h - 14, "#d6f0ff", 2);
      line(34 - hw + 4, y + h - 13, 34 - w, y + h - 13, "#d6f0ff");
    });
    part(K, () => {
      poly([[7, 47], [61, 47], [60, 57], [56, 60], [12, 60], [8, 57]], grad(34, 47, 34, 60, ["#eef7ff", "#cfdeec", "#aabcd1", "#8799b4"]));
      rect(7, 47, 55, 2, "#ffffff");
    });
    part("#44587e", () => rect(27, 52, 15, 3, glow ? floor : "#66789a"));
    if (glow === 2) {
      for (const [x, yy, r] of [[10, 34, 3], [58, 33, 2], [15, 25, 1], [54, 22, 2]]) spark(x, yy, r, "#2fd474", "#eaffef");
    }
    if (t >= 2 && t < 8) {
      line(20, fall - 14, 20, fall - 7, "#8cb4ee");
      line(48, fall - 12, 48, fall - 5, "#8cb4ee");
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
return download_tray_drop_16bit;
},
function(){
const sea_angel_clione_16bit = (() => {
// Pixel Grove s1 6101-6125　#6123 羽ばたく流氷のクリオネ　12fps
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
  const body = ["#6a9cd8", "#93c4f0", "#bfe4ff", "#e4f6ff", "#ffffff"];
  return f => {
    const t = f % 24, ph = t * TAU / 24;
    const bob = Math.round(Math.sin(ph) * 3);
    const flap = Math.sin(ph * 2);
    for (const s of [-1, 1]) {
      part("#34559a", () => {
        const P = (u, v) => [34 + s * u, v + bob];
        const lift = flap * 10;
        poly([P(6, 27), P(16, 24 - lift * 0.6), P(25, 25 - lift), P(27, 31 - lift), P(21, 37 - lift * 0.4), P(12, 36), P(6, 34)], grad(34, 0, 34 + s * 27, 0, ["#cfeeff", "#bfe4ff", "#93c4f0", "#f7b8d8"]));
        line(...P(8, 30), ...P(22, 29 - lift * 0.8), "#ffffff");
        line(...P(9, 33), ...P(20, 35 - lift * 0.5), "#e4f6ff");
      });
    }
    part("#34559a", () => {
      poly([[28, 9 + bob], [31, 15 + bob], [27, 17 + bob]], body[2]);
      poly([[40, 9 + bob], [37, 15 + bob], [41, 17 + bob]], body[2]);
      oval(34, 19 + bob, 9, 8, ball(34, 19 + bob, 11, 10, body));
    });
    part("#34559a", () => {
      const sway = Math.sin(ph - 1) * 3;
      poly([[28, 27 + bob], [40, 27 + bob], [43, 37 + bob], [40, 47 + bob], [36 + sway, 55 + bob], [34 + sway * 1.3, 59 + bob], [31 + sway, 52 + bob], [26, 43 + bob], [25, 36 + bob]], bands(34, 10, ["#bfe4ff", "#e4f6ff", "#d0ecff", "#93c4f0"]));
    });
    oval(34, 33 + bob, 4.4, 7, "#ff8fb4");
    oval(33, 31 + bob, 2.6, 4, "#ffb8d0");
    oval(34, 41 + bob, 2.4, 3, "#ff9a62");
    px(32, 29 + bob, "#ffffff");
    oval(34, 16 + bob, 3, 2.4, "#ff9ac0");
    for (const x of [30, 38]) {
      rect(x - 1, 20 + bob, 2, 3, "#1c2c60");
      px(x - 1, 20 + bob, "#ffffff");
    }
    px(34, 24 + bob, "#34559a");
    line(27, 34 + bob, 28, 42 + bob, "#ffffff", 2);
    line(29, 15 + bob, 31, 13 + bob, "#ffffff");
    for (const [x, y0, lag] of [[13, 55, 0], [55, 52, 10], [18, 16, 17], [50, 14, 5]]) {
      const p = ((t + lag) % 24) / 24;
      const y = y0 - p * 8;
      if (p < 0.8) {
        px(x, y - 1, "#8ab8ee");
        px(x - 1, y, "#8ab8ee");
        px(x + 1, y, "#cfeeff");
        px(x, y + 1, "#cfeeff");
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
return sea_angel_clione_16bit;
},
function(){
const matcha_parfait_cup_16bit = (() => {
// Pixel Grove s1 6101-6125　#6124 層が美しい抹茶パフェ　12fps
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
  const tea = ["#3a6a24", "#54902e", "#74b43c", "#a4d65c", "#d2f09a"];
  const base = bake(() => {
    part("#44587e", () => {
      oval(34, 60, 13, 3, "#cfe4ff");
      rect(32, 52, 5, 8, "#d9ecff");
      poly([[17, 27], [52, 27], [47, 44], [40, 52], [29, 52], [22, 44]], "#d9ecff");
      oval(34.5, 27, 18, 4, "#eef8ff");
    });
    const inner = y => 16 - (y - 28) * (y < 44 ? 0.3 : 0) - (y >= 44 ? 4.8 + (y - 44) * 0.95 : 0);
    for (let y = 29; y <= 50; y++) {
      const w = inner(y);
      for (let x = Math.ceil(34.5 - w); x <= 34.5 + w; x++) {
        const wav = y + Math.round(Math.sin(x * 0.7) * 0.9);
        let c;
        if (wav < 34) c = x < 26 ? "#ffffff" : x > 44 ? "#d8cfb8" : "#fbf5e4";
        else if (wav < 39) c = x < 26 ? tea[3] : x > 43 ? tea[1] : tea[2];
        else if (wav < 43) c = (x * 3 + y * 5) % 7 < 2 ? "#4a1420" : x % 4 === 0 ? "#a44852" : "#7c2c38";
        else if (wav < 47) c = x > 40 ? "#d8cfb8" : "#fbf5e4";
        else c = x > 38 ? tea[0] : tea[1];
        px(x, y, c);
      }
    }
    line(20, 30, 24, 42, "#ffffff", 2);
    line(27, 48, 30, 50, "#ffffff");
    part(K, () => oval(42, 22, 8, 7, ball(42, 22, 9, 8, tea)));
    part(K, () => {
      oval(27, 23, 8, 6, "#fffaf0");
      oval(29, 18, 5, 4, "#fffaf0");
      oval(29, 14, 2.6, 2.4, "#fffaf0");
    });
    arc(27, 23, 6, 3, 0.4, 2.6, "#d8cfb8");
    arc(29, 18, 4, 2, 0.4, 2.6, "#d8cfb8");
    for (const [x, y] of [[21, 25], [37, 26]]) {
      part(K, () => oval(x, y, 4.4, 4, ball(x, y, 5, 5, ["#b8b4cc", "#dcd8e8", "#f6f4ff", "#ffffff"])));
    }
    part(K, () => oval(47, 27, 4, 2.6, "#7c2c38"));
    px(45, 26, "#d87880"); px(48, 26, "#d87880");
    line(22, 29, 46, 30, "#ffffff");
    for (const [x, y] of [[41, 19], [45, 23], [38, 22]]) px(x, y, tea[4]);
  });
  return f => {
    const t = f % 32, ph = t * TAU / 32;
    stamp(base);
    const s = Math.sin(ph) * 3;
    part("#1e3c10", () => {
      line(35, 18, 37 + s * 0.3, 12, tea[1]);
      poly([[36 + s * 0.3, 13], [40 + s * 0.6, 7], [46 + s, 6 + Math.sin(ph)], [44 + s * 0.8, 11], [40 + s * 0.5, 13]], tea[2]);
      line(37 + s * 0.3, 12, 45 + s, 7 + Math.sin(ph), tea[4]);
    });
    for (const [x, y, lag] of [[53, 17, 0], [14, 19, 11], [44, 40, 22], [19, 47, 6]]) {
      const k = (t + lag) % 32;
      if (k < 8) spark(x, y, k < 2 || k > 5 ? 1 : 3, x > 16 && x < 50 ? "#ffffff" : "#b8d870", "#ffffff");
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
return matcha_parfait_cup_16bit;
},
function(){
const tiptoe_feet_16bit = (() => {
// Pixel Grove s1 6101-6125　#6125 背伸びするつま先　12fps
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

const paint = (() => {
  const near = ["#a9614f", "#d98f6e", "#f6bd97", "#ffd9bc", "#ffeeda"];
  const far = ["#8a4a44", "#b4705a", "#d9996f", "#eab390", "#f6c6a4"];
  return f => {
    const t = f % 24;
    const h = pulse(t, 2, 9, 15, 22);
    const leg = (ox, oy, c, pants) => {
      const lift = Math.round(h * 6);
      const ax = 24 + ox + h * 3, ay = 48 + oy - lift;
      part("#5a2c28", () => {
        const bulge = h * 2.5;
        poly([[19 + ox + h * 2, 15 + oy - lift], [31 + ox + h * 2, 15 + oy - lift], [31 + ox + h * 2.5, 27 + oy - lift], [29 + ox + h * 3, ay], [ax + 3, ay + 3], [ax - 3, ay + 3], [21 + ox + h * 3, ay - 3], [19 + ox - bulge + h * 2, 30 + oy - lift], [17 + ox - bulge * 0.7 + h * 2, 23 + oy - lift]], bands(25 + ox + h * 2, 8, [c[3], c[2], c[2], c[1]]));
        const toeY = 58 + oy;
        poly([[ax - 4, ay - 1], [ax + 4, ay - 2], [34 + ox + h, toeY - 6 - h * 2], [42 + ox, toeY - 3], [42 + ox, toeY], [34 + ox, toeY], [ax + 2, ay + 6], [ax - 3, ay + 7], [ax - 6, ay + 3]], c[2]);
        oval(ax - 1, ay + 3, 5, 4.4, c[2]);
        oval(39 + ox, toeY - 2, 4, 2.4, c[2]);
      });
      line(ax - 3, ay + 6, ax + 1, ay + 6, c[1]);
      line(ax + 3, ay + 4, 33 + ox, 57 + oy, c[1]);
      px(ax + 1, ay, c[4]);
      px(ax + 1, ay + 1, c[4]);
      line(41 + ox, 55 + oy, 42 + ox, 56 + oy, c[4]);
      line(37 + ox, 56 + oy, 37 + ox, 58 + oy, c[0]);
      line(22 + ox + h * 2, 24 + oy - lift, 24 + ox + h * 3, 36 + oy - lift, h > 0.5 ? c[1] : c[2]);
      if (h > 0.5) arc(20 + ox + h * 2, 27 + oy - lift, 3, 6, -0.8, 0.9, c[0]);
      line(28 + ox + h * 2, 19 + oy - lift, 28 + ox + h * 3, ay - 6, c[3]);
      part("#14204c", () => {
        rect(17 + ox + h * 2, 12 + oy - lift, 17, 6, pants);
        rect(16 + ox + h * 2, 16 + oy - lift, 19, 3, "#8ba0e0");
      });
    };
    leg(13, -2, far, "#344488");
    leg(-2, 3, near, "#4a62b4");
    if (h > 0.3) {
      const b = Math.round(Math.sin(t * TAU / 6));
      arc(21, 57, 8 + b, 6 + b, 2.3, 3.7, "#f6a23c", 2);
      arc(21, 57, 11 + b, 8 + b, 2.5, 3.5, "#ffc85a");
      spark(52, 45 - b, 2 + b, "#f6a23c", "#fff2c0");
    } else {
      line(8, 61, 14, 61, "#8ba0c6");
      line(48, 61, 58, 61, "#8ba0c6");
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
return tiptoe_feet_16bit;
},
function(){
const spirometer_tube_16bit = (() => {
  // 肺活量測定の吹き筒　12fps・48コマ
  const S = 70, N = S * S, L = 48;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#251728"), W = C("#fffefd"), G1 = C("#e4f6ff"), G2 = C("#b4dcf4"), G3 = C("#7fb2da");
  const B1 = C("#7fd0ff"), B2 = C("#2f86e0"), B3 = C("#1d55a8"), R1 = C("#ff8a7a"), R2 = C("#e8333f"), R3 = C("#9c1b35");
  return f => {
    const rise = ease(seg(f, 4, 18)), fall = ease(seg(f, 30, 44));
    const bounce = f >= 18 && f < 30 ? Math.abs(Math.sin((f - 18) * Math.PI / 6)) * 0.16 * (1 - seg(f, 18, 30)) : 0;
    const h = clamp(rise * (1 - fall) - bounce);
    // 吸い口とホース
    part(K, 2, () => {
      path(bez([33, 50], [20, 56], [13, 48], [15, 36]), 4, B2);
      path(bez([33, 49], [21, 54], [14, 47], [16, 36]), 1, B1);
      rrect(9, 29, 14, 8, 3, B2); rect(11, 30, 10, 2, B1); rect(10, 35, 12, 1, B3);
      rect(12, 26, 8, 3, G1);
    });
    part(K, 2, () => {
      rrect(30, 9, 22, 47, 4, G2);
      rect(33, 12, 4, 41, G1); rect(48, 12, 3, 41, G3);
      rect(34, 14, 1, 30, W);
    });
    for (let i = 0; i < 6; i++) { rect(44, 18 + i * 6, 5, 1, K); rect(46, 21 + i * 6, 3, 1, G3); }
    const dy = Math.round(49 - h * 33);
    part(K, 1, () => { ell(40, dy + 1, 7, 3, R3); ell(40, dy, 7, 3, R2); ell(38, dy - 1, 3, 1, R1); });
    part(K, 2, () => {
      rrect(28, 6, 26, 6, 2, B2); rect(30, 7, 22, 2, B1);
      poly([[27, 54], [55, 54], [59, 61], [23, 61]], B2);
      rect(28, 55, 26, 2, B1); rect(25, 60, 32, 2, B3);
    });
    if (f >= 3 && f < 20) for (let i = 0; i < 3; i++) {
      const t = (f * 2 + i * 5) % 15;
      line(8 + i * 6, 9 + t, 8 + i * 6, 12 + t, 1, B2);
    }
    if (f >= 18 && f < 28) { spark(58, 15, 2 + (f % 3), B2, W); spark(24, 14, 1 + ((f + 1) % 3), B2, W); }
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
return spirometer_tube_16bit;
},
function(){
const electric_shoe_polisher_16bit = (() => {
  // 電動靴磨きマシン　12fps・24コマ
  const S = 70, N = S * S, L = 24;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#251728"), W = C("#fffefd"), M1 = C("#e3e9f2"), M2 = C("#a7b1c6"), M3 = C("#65708c");
  const R1 = C("#ff7d68"), R2 = C("#d8343d"), R3 = C("#8e1f37"), D1 = C("#8d84a6"), D2 = C("#4a4260"), D3 = C("#2f2842");
  const Y = C("#ffd34a");
  function wheel(cx, cy, a, c1, c2, c3) {
    part(K, 2, () => {
      for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
        const r = Math.hypot(x, y), s = Math.floor(((Math.atan2(y, x) - a) / TAU + 2) * 18);
        if (r > 12.4 + (s % 2) * 1.3) continue;
        put(cx + x, cy + y, s % 3 === 0 ? c1 : s % 3 === 1 ? c2 : c3);
      }
    });
    part(K, 1, () => { ell(cx, cy, 4, 4, M2); ell(cx - 1, cy - 1, 2, 2, M1); });
    put(cx + Math.round(Math.cos(a * 3) * 2), cy + Math.round(Math.sin(a * 3) * 2), K);
  }
  return f => {
    const j = f % 4 < 2 ? 0 : 1;
    part(K, 2, () => {
      rrect(7, 46, 56, 14, 4, M2);
      rect(10, 47, 50, 2, M1); rect(9, 56, 52, 3, M3);
      rect(12, 60, 6, 2, D2); rect(52, 60, 6, 2, D2);
    });
    part(K, 2, () => { rrect(29, 24, 12, 24, 4, M1); rect(37, 27, 3, 20, M2); });
    part(K, 1, () => { ell(35, 30, 3, 3, f % 12 < 6 ? Y : M3); });
    wheel(19, 34 + j, f * TAU / 24, R1, R2, R3);
    wheel(51, 34 + j, -f * TAU / 24, D1, D2, D3);
    part(K, 1, () => { rrect(13, 49, 12, 6, 2, R2); rrect(45, 49, 12, 6, 2, D2); });
    for (let i = 0; i < 3; i++) rect(30 + i * 4, 51, 2, 3, M3);
    const stars = [[8, 16], [30, 12], [46, 13], [62, 19], [35, 17], [14, 11]];
    for (let i = 0; i < stars.length; i++) {
      const t = (f + i * 4) % 24;
      if (t < 10) spark(stars[i][0], stars[i][1], [1, 2, 3, 4, 4, 3, 3, 2, 1, 1][t], Y, W);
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
return electric_shoe_polisher_16bit;
},
function(){
const paper_fortune_teller_16bit = (() => {
  // 指のぱくぱく占い　12fps・48コマ
  const S = 70, N = S * S, L = 48;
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

  const scene = (() => {
  const K = C("#251728"), W = C("#fffdf6"), W2 = C("#dcd3ea"), W3 = C("#b8abd0"), IN = C("#8f82ad"), Y = C("#ffd93c"), P = C("#ff79ab");
  const cols = [[C("#ff7a86"), C("#d63d5e")], [C("#63b4ff"), C("#2f6fc4")], [C("#ffd65c"), C("#e39a1f")], [C("#6fd98a"), C("#2f9a62")]];
  function star(x, y, r, c) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 - TAU / 4, rr = i % 2 ? r * 0.45 : r;
      p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
    }
    poly(p, c);
  }
  function flower(x, y) {
    for (let i = 0; i < 5; i++) ell(x + Math.cos(i * TAU / 5 - 1.57) * 2.4, y + Math.sin(i * TAU / 5 - 1.57) * 2.4, 1.4, 1.4, P);
    ell(x, y, 1, 1, Y);
  }
  return f => {
    const open = Math.round(11 * Math.sin((f % 24) * Math.PI / 24));
    const dv = f < 24 ? open : 0, dh = f >= 24 ? open : 0, cx = 35, cy = 35, R = 24;
    if (open > 0) {
      part(K, 2, () => {
        if (dv) poly([[cx - R + 6, cy], [cx, cy - dv], [cx + R - 6, cy], [cx, cy + dv]], IN);
        else poly([[cx, cy - R + 6], [cx + dh, cy], [cx, cy + R - 6], [cx - dh, cy]], IN);
      });
      if (open >= 5) {
        const o = Math.round(open * 0.5);
        if (dv) { star(cx, cy - o + 1, 4, Y); flower(cx, cy + o); }
        else { star(cx - o, cy, 4, Y); flower(cx + o, cy); }
      }
    }
    let q = 0;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const c = [cx + sx * dh, cy + sy * dv], m1 = [cx + sx * dh * 0.3, cy + sy * (R - 7 + dv * 0.3)], m2 = [cx + sx * (R - 7 + dh * 0.3), cy + sy * dv * 0.3];
      const k = [cx + sx * R, cy + sy * R], a = [cx + sx * (11 + dh * 0.7), cy + sy * (11 + dv * 0.7)];
      const col = cols[q++];
      const faces = [[c, m1, a, -sx, 0], [m1, k, a, 0, sy], [k, m2, a, sx, 0], [m2, c, a, 0, -sy]];
      part(K, 2, () => {
        for (const [p0, p1, p2, nx, ny] of faces) poly([p0, p1, p2], nx + ny < 0 ? W : W2);
      });
      for (const n of [1, 2]) {
        const [p0, p1, p2, nx, ny] = faces[n];
        const g = [(p0[0] + p1[0] + p2[0]) / 3, (p0[1] + p1[1] + p2[1]) / 3];
        poly([p0, p1, p2].map(p => [g[0] + (p[0] - g[0]) * 0.66, g[1] + (p[1] - g[1]) * 0.66]), col[nx + ny < 0 ? 0 : 1]);
      }
      line(c[0], c[1], a[0], a[1], 1, W3); line(a[0], a[1], k[0], k[1], 1, K);
      line(a[0], a[1], m1[0], m1[1], 1, W3); line(a[0], a[1], m2[0], m2[1], 1, W3);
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
return paper_fortune_teller_16bit;
},
function(){
const paper_weight_glass_16bit = (() => {
  // 花入り硝子文鎮　12fps・48コマ
  const S = 70, N = S * S, L = 48;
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

  const scene = (() => {
  const K = C("#251728"), W = C("#ffffff"), G0 = C("#eafaff"), G1 = C("#c4ebfb"), G2 = C("#93cdee"), G3 = C("#5d99cc");
  const B1 = C("#7aa2ff"), B2 = C("#3b55d4"), Y = C("#ffd93c"), L1 = C("#63cf7a"), L2 = C("#2e8a5c");
  const RB = [C("#ff5f86"), C("#ffb63d"), C("#3fd6a0")];
  function flower(x, y, r) {
    part(C("#232a78"), 1, () => {
      for (let i = 0; i < 5; i++) {
        const a = i * TAU / 5 - 1.57;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, r * 0.72, r * 0.72, i < 2 || i === 4 ? B1 : B2);
      }
    });
    ell(x, y, 1, 1, Y);
  }
  return f => {
    layer("dome", () => {
      part(K, 2, () => {
        ell(35, 49, 27, 11, G3);
        for (let y = 12; y <= 48; y++) {
          const u = (48 - y) / 36, s = 27 * Math.sqrt(Math.max(0, 1 - u * u));
          for (let x = Math.round(35 - s); x <= Math.round(35 + s); x++) {
            const d = Math.hypot((x - 31) / 25, (y - 34) / 27);
            put(x, y, d < 0.55 ? G0 : d < 0.9 ? G1 : G2);
          }
        }
        ell(35, 48, 26, 8, G2); ell(35, 46, 24, 6, G1);
      });
      for (const [a, b, c, d] of [[35, 50, 22, 38], [35, 50, 48, 39], [35, 50, 36, 26]]) { line(a, b, c, d, 2, L2); }
      ell(28, 46, 5, 2, L1); ell(43, 45, 5, 2, L1); ell(30, 40, 3, 2, L2); ell(42, 34, 3, 2, L1);
      flower(23, 37, 4); flower(48, 38, 4); flower(35, 26, 5);
    });
    const bubbles = [[18, 30, 2], [50, 27, 2], [28, 19, 1], [41, 44, 1], [16, 43, 1]];
    for (let i = 0; i < bubbles.length; i++) {
      const [x, y, r] = bubbles[i], dy = Math.round(Math.sin((f / 48 + i / 5) * TAU) * 1.5);
      ell(x, y + dy, r, r, G3); put(x - (r > 1 ? 1 : 0), y + dy - (r > 1 ? 1 : 0), W);
    }
    path(bez([13, 38], [13, 24], [22, 16], [32, 15]), 2, W);
    line(14, 43, 15, 45, 2, W);
    const a = f * TAU / 48;
    for (let i = 0; i < 3; i++) {
      const p = [];
      for (let s = 0; s <= 6; s++) {
        const t = a + s * 0.11;
        p.push([35 + Math.cos(t) * (21 - i * 2), 35 + Math.sin(t) * (17 - i * 2)]);
      }
      path(p, 2, RB[i]);
    }
    const hx = Math.round(35 + Math.cos(a) * 21), hy = Math.round(35 + Math.sin(a) * 17);
    ell(hx, hy, 2, 2, W);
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
return paper_weight_glass_16bit;
},
function(){
const window_seat_bench_16bit = (() => {
  // 収納付き窓辺ベンチ　12fps・48コマ
  const S = 70, N = S * S, L = 48;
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
  function spark(x, y, r, c, core) {
    if (r < 1) return;
    line(x - r, y, x + r, y, 1, c); line(x, y - r, x, y + r, 1, c);
    if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
    put(x, y, core || c);
  }

  const scene = (() => {
  const K = C("#251728"), W = C("#fffaf0"), W2 = C("#e4d8cc"), W3 = C("#b9a7a4"), D = C("#4a2f45");
  const B1 = C("#8fc8ff"), B2 = C("#3d7fd6"), B3 = C("#2b589e"), CR = C("#fff0c8"), CR2 = C("#e8c489");
  const O1 = C("#ffb35c"), O2 = C("#e8724a"), Y1 = C("#ffd866"), Y2 = C("#e0a02c");
  return f => {
    const o = ease(seg(f, 8, 18)) * (1 - ease(seg(f, 30, 42))), up = Math.round(o * 10);
    part(K, 2, () => {
      rect(9, 42, 52, 18, W);
      rect(52, 42, 9, 18, W2); rect(9, 58, 52, 2, W3);
      rect(10, 60, 5, 3, W3); rect(55, 60, 5, 3, W3);
    });
    for (const x of [13, 33]) { rect(x, 46, 16, 10, W3); rect(x + 1, 47, 15, 9, W); rect(x + 2, 48, 13, 7, W2); }
    if (up > 1) {
      rect(10, 41 - up, 50, up + 1, D);
      part(K, 1, () => {
        const top = 43 - Math.round(up * 0.75);
        for (let x = 12; x <= 57; x++) {
          const y = top + Math.round(Math.sin(x * 0.42) * 1.4);
          for (let j = y; j <= 41; j++) put(x, j, ((x >> 3) + (j >> 2)) % 2 ? O1 : O2);
        }
      });
    }
    const t = 42 - up;
    part(K, 2, () => {
      rrect(7, t - 3, 56, 4, 1, W); rect(8, t - 1, 54, 1, W3);
    });
    part(K, 2, () => {
      rrect(9, t - 11, 52, 8, 3, B2);
      for (let x = 14; x < 58; x += 9) rect(x, t - 11, 4, 8, B1);
      rect(11, t - 5, 48, 2, B3);
    });
    // 抱き枕
    part(K, 2, () => {
      rrect(12, t - 20, 29, 10, 5, CR);
      rect(16, t - 13, 22, 2, CR2);
      for (let x = 19; x < 36; x += 7) rect(x, t - 20, 2, 9, B1);
    });
    part(K, 2, () => {
      poly([[43, t - 26], [50, t - 24], [58, t - 27], [56, t - 18], [59, t - 11], [50, t - 13], [43, t - 11], [45, t - 19]], Y1);
      line(46, t - 13, 56, t - 14, 2, Y2);
    });
    ell(51, t - 19, 1, 1, W);
    if (f >= 20 && f < 30) spark(16, t - 27, f % 4 < 2 ? 2 : 3, Y2, Y1);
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
return window_seat_bench_16bit;
}
]);
