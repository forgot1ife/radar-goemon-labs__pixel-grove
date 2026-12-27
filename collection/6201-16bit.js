window.pixelBatch("6201-16bit",[
function(){
const kayak_slalom_gate_16bit = (() => {
// Pixel Grove s1 6201-6225　#6201 カヌーの激流ゲート通過　12fps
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

const paint = (() => {
  function pole(x, len, sway) {
    line(x, 7, x + sway, 11, "#5a5570");
    part(K, () => {
      for (let y = 11; y < len; y++) {
        const dx = Math.round(sway * (y - 7) / (len - 7));
        const red = ((y - 11) / 5 | 0) % 2 === 0;
        px(x + dx - 2, y, red ? "#ff7a70" : "#ffffff");
        rect(x + dx - 1, y, 2, 1, red ? "#e8343f" : "#e9eefa");
        px(x + dx + 1, y, red ? "#a81e38" : "#aab6d6");
      }
    });
  }
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const bob = Math.round(Math.sin(2 * a)), dx = Math.round(2 * Math.sin(a));
    part(K, () => { rect(10, 6, 49, 2, "#8a86a8"); });
    pole(15, 36, Math.round(Math.sin(a + 1)));
    const tilt = 0.52 * Math.sin(a);
    const P = turn(33 + dx, 34 + bob, tilt);
    part(K, () => {
      poly([[28 + dx, 30 + bob], [38 + dx, 30 + bob], [40 + dx, 43 + bob], [26 + dx, 43 + bob]], bands(33 + dx, 7, ["#ffb04a", "#f98a24", "#d65a18"]));
      rect(32 + dx, 31 + bob, 2, 11, "#7a2e18");
      rect(27 + dx, 37 + bob, 13, 2, "#3b3560");
    });
    part(K, () => {
      oval(33 + dx, 24 + bob, 6, 6, "#ffc9a0");
      rect(29 + dx, 28 + bob, 9, 2, "#e89a78");
    });
    part(K, () => {
      oval(33 + dx, 20 + bob, 7, 5, ball(33 + dx, 20 + bob, 8, 6, ["#1d3f8f", "#2668c8", "#3fa0f0", "#9ad8ff"]));
      rect(27 + dx, 22 + bob, 13, 2, "#2668c8");
    });
    rect(30 + dx, 25 + bob, 2, 2, K);
    rect(36 + dx, 25 + bob, 2, 2, K);
    px(33 + dx, 28 + bob, "#8a3a30");
    part(K, () => {
      const [x0, y0] = P(-18, 0), [x1, y1] = P(18, 0);
      line(x0, y0, x1, y1, "#e8e4f4", 2);
      for (const s of [-1, 1]) {
        const Q = (u, v) => P(s * u, v);
        poly([Q(15, -3), Q(21, -5), Q(24, -1), Q(22, 4), Q(16, 2)], s < 0 ? "#3fa0f0" : "#2668c8");
        line(...Q(17, -1), ...Q(22, -2), "#bfe8ff");
      }
    });
    for (const s of [-1, 1]) {
      const [hx, hy] = P(s * 8, 0);
      part(K, () => oval(hx, hy, 2, 2, "#ffc9a0"));
    }
    part(K, () => {
      poly([[9 + dx, 41 + bob], [18 + dx, 42 + bob], [48 + dx, 42 + bob], [59 + dx, 40 + bob], [53 + dx, 49 + bob], [46 + dx, 52 + bob], [20 + dx, 52 + bob], [14 + dx, 49 + bob]], grad(0, 42 + bob, 0, 52 + bob, ["#fff08a", "#ffd829", "#ffc015", "#e08a0c"]));
      line(13 + dx, 46 + bob, 54 + dx, 45 + bob, "#e8343f", 2);
      rect(24 + dx, 41 + bob, 19, 2, "#3b3560");
      line(13 + dx, 43 + bob, 22 + dx, 43 + bob, "#fffbd0");
    });
    pole(53, 41, Math.round(Math.sin(a + 3)));
    part("#173c78", () => {
      for (let x = 8; x < 61; x++) {
        const top = 50 + Math.round(1.8 * Math.sin(x * 0.38 + a * 2) + Math.sin(x * 0.19 - a));
        for (let y = top; y < 61 - (x < 12 || x > 56 ? 3 : 0); y++) {
          const d = y - top;
          px(x, y, d < 1 ? "#ffffff" : d < 2 ? "#b8ecff" : pick(["#45b4f0", "#2a86d8", "#1d5fb4"], (d - 2) / 7 * 3 + bay(x, y) - 0.5));
        }
      }
    });
    for (let k = 0; k < 7; k++) {
      const p = ((t + k * 4) % 12) / 12, s = k % 2 ? 1 : -1;
      const x = 33 + s * (18 + p * 6) + (k % 3) * 2, y = 49 - 9 * Math.sin(p * Math.PI) + (k % 3);
      rect(x, y, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, p < 0.6 ? "#ffffff" : "#8fd8ff");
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
return kayak_slalom_gate_16bit;
},
function(){
const pressed_flower_frame_16bit = (() => {
// Pixel Grove s1 6201-6225　#6202 押し花の木枠額縁　12fps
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
  const wood = ["#f6c07a", "#d8914c", "#b06a32", "#834a26"];
  function bloom(x, y, r, c, c2) {
    part("#2a2466", () => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - TAU / 4;
        oval(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, r * 0.75, k < 3 ? c : c2);
      }
    });
    oval(x, y, 1, 1, "#e8e4ff");
    px(x, y, "#ffd23a");
  }
  const base = bake(() => {
    part(K, () => {
      poly([[8, 7], [60, 7], [52, 15], [16, 15]], wood[0]);
      poly([[8, 7], [16, 15], [16, 53], [8, 61]], wood[1]);
      poly([[60, 7], [60, 61], [52, 53], [52, 15]], wood[2]);
      poly([[8, 61], [16, 53], [52, 53], [60, 61]], wood[3]);
    });
    for (let k = 0; k < 5; k++) {
      line(16 + k * 8, 9 + (k % 3), 21 + k * 8, 9 + (k % 3), wood[1]);
      line(10 + (k % 3), 17 + k * 8, 10 + (k % 3), 22 + k * 8, wood[2]);
      line(55 + (k % 3), 14 + k * 9, 55 + (k % 3), 19 + k * 9, wood[3]);
      line(18 + k * 8, 56 + (k % 2) * 2, 23 + k * 8, 56 + (k % 2) * 2, "#63341c");
    }
    for (const [x, y, u, v] of [[8, 7, 16, 15], [60, 7, 52, 15], [8, 61, 16, 53], [60, 61, 52, 53]]) line(x, y, u, v, "#5c301c");
    rect(16, 15, 37, 39, K);
    rect(17, 16, 35, 37, grad(17, 16, 52, 53, ["#fdfaf0", "#eef8fa", "#d8eef6"]));
    rect(17, 16, 35, 1, "#a8c4d4");
    rect(17, 16, 1, 37, "#bcd6e2");
    trail([[32, 51], [33, 40], [36, 30], [37, 20]], "#3f8a3a", 2);
    trail([[33, 42], [26, 36]], "#3f8a3a");
    trail([[35, 33], [43, 28]], "#3f8a3a");
    for (const [x, y, rx, ry] of [[27, 47, 5, 2], [38, 44, 5, 2], [41, 36, 4, 2]]) {
      part("#24532c", () => oval(x, y, rx, ry, "#62b84a"));
      line(x - rx + 1, y, x + rx - 1, y, "#b4e47c");
    }
    bloom(37, 21, 3, "#5a8cff", "#3656d8");
    bloom(31, 27, 3.4, "#6aa8ff", "#3f68e0");
    bloom(44, 26, 3, "#7c7cf8", "#4a46c8");
    bloom(25, 35, 3, "#5a8cff", "#3656d8");
    bloom(39, 32, 2.6, "#8cc0ff", "#4f86e8");
    for (const [x, y] of [[23, 45], [44, 44], [41, 49], [23, 23]]) {
      part("#8a5410", () => {
        for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) oval(x + a, y + b, 1, 1, "#ffdc3c");
      });
      rect(x, y, 1, 1, "#f08418");
    }
  });
  return f => {
    stamp(base);
    const t = f % 36, s = 20 + t * 4;
    rect(18, 17, 34, 36, (x, y) => {
      const d = x + y - s;
      if (d >= 0 && d < 5) return bay(x, y) < (d > 0 && d < 4 ? 0.62 : 0.3) ? "#ffffff" : null;
      return d >= 8 && d < 10 && bay(x, y) < 0.6 ? "#ffffff" : null;
    });
    line(20, 24, 25, 19, "#ffffff");
    px(20, 27, "#ffffff");
    const q = (t + 30) % 36;
    if (q < 10) spark(51, 12, q < 3 ? 1 : q < 7 ? 3 : 2, "#ffe9a8", "#ffffff");
    if (t > 12 && t < 22) spark(17, 52, t < 15 || t > 19 ? 1 : 2, "#ffffff", "#ffffff");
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
return pressed_flower_frame_16bit;
},
function(){
const celesta_keyboard_16bit = (() => {
// Pixel Grove s1 6201-6225　#6203 鐘の音のチェレスタ　12fps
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
  const W = ["#c47a46", "#98542e", "#713a22", "#4e2618", "#341810"];
  const order = [2, 5, 7, 4];
  const base = bake(() => {
    part(K, () => {
      rect(11, 52, 6, 10, W[2]);
      rect(51, 52, 6, 10, W[3]);
      rect(16, 55, 36, 3, W[3]);
    });
    part(K, () => {
      rect(9, 29, 50, 17, bands(34, 27, [W[1], W[1], W[2], W[3]], 0.5));
      rect(8, 46, 52, 7, W[2]);
    });
    part(K, () => {
      poly([[11, 23], [57, 23], [62, 29], [6, 29]], grad(0, 23, 0, 29, [W[0], W[1]]));
      rect(6, 29, 57, 2, W[2]);
    });
    line(12, 24, 56, 24, "#e8a870");
    rect(9, 31, 50, 1, W[4]);
    for (const x of [13, 37]) {
      rect(x, 33, 18, 9, W[4]);
      rect(x + 1, 34, 16, 8, W[3]);
      arc(x + 9, 42, 6, 6, Math.PI, TAU, "#d8a84a");
      for (let k = -1; k <= 1; k++) line(x + 9, 41, x + 9 + k * 4, 37 + Math.abs(k), "#d8a84a");
    }
    oval(34, 37, 1, 1, "#ffdc70");
    rect(9, 51, 50, 1, W[1]);
    rect(9, 52, 50, 1, W[4]);
  });
  return f => {
    stamp(base);
    const t = f % 32, beat = t / 8 | 0, age = t % 8, key = order[beat];
    rect(10, 43, 48, 8, K);
    for (let i = 0; i < 10; i++) {
      const down = i === key && age < 4 ? (age < 1 || age > 2 ? 1 : 2) : 0;
      const x = 11 + i * 4.7;
      rect(x, 43 + down, 4, 7, down ? "#cfe4ff" : "#fffaf0");
      rect(x, 49 + down, 4, 1, down ? "#8fb0e8" : "#c8bcb4");
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8]) rect(14 + i * 4.7, 43, 3, 4, "#241420");
    for (let k = 0; k < 4; k++) {
      const a = (t - k * 8 + 32) % 32;
      if (a >= 22) continue;
      const x = 14 + order[k] * 4.7 + Math.round(2 * Math.sin(a * 0.45 + k)), y = 21 - a * 0.65;
      const r = a < 2 ? 1 : a < 12 ? 3 : a < 17 ? 2 : 1;
      if (r > 1) spark(x, y + 1, r, "#6c78b0");
      spark(x, y, r, "#c8d4f8", "#ffffff");
      if (a > 3) px(x + 4, y + 4, "#a8b8ec");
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
return celesta_keyboard_16bit;
},
function(){
const pressed_indigo_cake_16bit = (() => {
// Pixel Grove s1 6201-6225　#6204 すくもの藍染め塊　12fps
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
  const ramp = ["#0c0e32", "#161c55", "#222e78", "#324499", "#4a62bc", "#7890e0"];
  const base = bake(() => {
    part("#06071c", () => {
      const shade = ball(34, 40, 27, 23, ramp, 0.9);
      oval(34, 41, 24, 19, shade);
      for (const [x, y, r] of [[18, 33, 8], [30, 27, 10], [44, 29, 9], [53, 40, 7], [50, 50, 8], [34, 54, 8], [19, 50, 9], [13, 42, 6]]) oval(x, y, r, r * 0.85, shade);
    });
    for (let y = 18; y < 62; y++) {
      for (let x = 7; x < 62; x++) {
        if (!g[y * N + x]) continue;
        const h = hash(x >> 1, y >> 1), lit = x + y < 66;
        if (h > 0.9) px(x, y, lit ? "#8ca4f0" : "#3a4e9c");
        else if (h < 0.09) px(x, y, lit ? "#222e78" : "#0c0e32");
      }
    }
    trail([[18, 40], [24, 44], [28, 43], [33, 48], [34, 54]], "#0c0e32");
    trail([[19, 41], [24, 45], [28, 44], [32, 48]], "#4a62bc");
    trail([[42, 25], [44, 32], [50, 36], [55, 36]], "#161c55");
    trail([[43, 25], [45, 31], [50, 35]], "#7890e0");
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const gx = 23 + Math.round(3 * Math.sin(a)), gy = 30 - Math.round(2 * Math.sin(a));
    line(gx - 4, gy + 3, gx + 2, gy - 3, "#a8c0ff", 2);
    line(gx - 1, gy + 1, gx + 1, gy - 1, "#eef4ff");
    px(gx + 6, gy - 4, "#eef4ff");
    for (let k = 0; k < 14; k++) {
      const p = ((t + k * 9) % 32) / 32;
      const x = 14 + (k * 17) % 41 + Math.round(3 * Math.sin(p * 6 + k)), y = 34 - p * 26 + (k % 4) * 3;
      const c = p < 0.35 ? "#7890e0" : p < 0.7 ? "#4a62bc" : "#324499";
      if (p < 0.4) rect(x, y, 2, 2, c);
      else px(x, y, c);
      if (p < 0.2) px(x, y, "#b8ccff");
    }
    if (t > 18 && t < 28) spark(46, 42, t < 21 || t > 24 ? 2 : 3, "#8ca4f0", "#ffffff");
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
return pressed_indigo_cake_16bit;
},
function(){
const folding_laundry_basket_16bit = (() => {
// Pixel Grove s1 6201-6225　#6205 折りたたみメッシュ洗濯かご　12fps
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
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  const blue = ["#d8f8ff", "#9ce4fa", "#66c2ec", "#3e94cc", "#2a6a9e"];
  return f => {
    const t = f % 36;
    const hs = [1, 1, 1, 1, 1, 1, .95, .8, .62, .45, .33, .28, .26, .26, .26, .26, .26, .28, .26, .3, .55, .9, 1.12, 1.17, 1.1, .98, .93, .95, 1, 1.04, 1.02, 1, 1, 1, 1, 1];
    const h = Math.min(1.1, hs[t]), H = 32 * h, bot = 54, top = Math.round(bot - H);
    const rx = 20 + Math.round(Math.max(0, 1 - h) * 6);
    part("#173a5c", () => {
      oval(34, bot, rx - 1, 7, blue[3]);
      poly([[34 - rx, top], [34 + rx, top], [33 + rx, bot], [35 - rx, bot]], bands(34, rx, [blue[1], blue[1], blue[2], blue[2], blue[3]], 0.6));
    });
    const step = Math.max(2, Math.round(6 * h));
    for (let y = top + 3; y < bot + 6; y++) {
      for (let x = 34 - rx + 2; x <= 34 + rx - 2; x++) {
        if (y > bot + 6 * Math.sqrt(Math.max(0, 1 - ((x - 34) / rx) ** 2))) continue;
        const u = Math.asin((x - 34) / rx) * 14, v = (y - top) * 6 / step;
        const m = ((Math.round(u + v) % 5) + 5) % 5, n = ((Math.round(u - v) % 5) + 5) % 5;
        if (m > 1 && n > 1) px(x, y, x < 40 ? "#1f5684" : "#183f66");
      }
    }
    const mid = Math.round((top + bot) / 2);
    arc(34, mid, rx, 6, 0, Math.PI, "#173a5c", 3);
    arc(34, mid - 1, rx - 1, 6, 0, Math.PI, blue[1]);
    arc(34, bot, rx - 1, 6, 0, Math.PI, "#173a5c", 4);
    arc(34, bot - 1, rx - 2, 6, 0, Math.PI, blue[2], 2);
    for (const s of [-1, 1]) {
      part("#173a5c", () => arc(34 + s * (rx - 2), top, 4, 7, Math.PI, TAU, "#ffffff", 2));
    }
    part("#173a5c", () => oval(34, top, rx + 1, 8, blue[1]));
    oval(34, top, rx - 3, 5, "#173f66");
    oval(34, top + 1, rx - 5, 3, "#225c8a");
    arc(34, top, rx, 7, Math.PI * 0.55, Math.PI * 1.45, "#ffffff");
    arc(34, top, rx - 1, 7, 0.1, Math.PI - 0.1, blue[0], 2);
    if (t >= 21 && t < 28) {
      const d = (t - 21);
      for (const [x, y] of [[12, 23], [56, 24], [18, 15], [50, 15]]) {
        const s = x < 34 ? -1 : 1;
        line(x + s * d / 2, y - d / 2, x + s * (d / 2 + 3), y - d / 2 - 3, "#5aaee0", 2);
      }
    }
    if (t >= 10 && t < 17) {
      const d = t - 10;
      for (const s of [-1, 1]) oval(34 + s * (rx + 1 + d * 0.3), 58 - d * 0.4, d < 4 ? 2 : 1, d < 4 ? 2 : 1, "#b8e4f8");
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
return folding_laundry_basket_16bit;
},
function(){
const bubble_pop_chain_16bit = (() => {
// Pixel Grove s1 6201-6225　#6206 連なって弾けるシャボン玉　12fps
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
  const list = [[22, 43, 12, 0], [45, 41, 13, 7], [37, 23, 8, 22], [17, 24, 6, 14], [51, 22, 7, 29], [34, 49, 6, 18]];
  return f => {
    const t = f % 36;
    for (const [x0, y0, R, lag] of list) {
      const p = ((t + lag + 6) % 36) / 36;
      if (p < 0.72) {
        const r = Math.max(2, Math.round(R * Math.min(1, 0.3 + p * 3.2)));
        const y = y0 + 6 - p * 12, x = x0 + Math.round(1.5 * Math.sin(p * 9 + lag));
        const hue = (px_, py_) => rim[(Math.floor((Math.atan2(py_ - y, px_ - x) / TAU + 1 + p) * 7)) % 7];
        oval(x, y, r, r, (a, b) => {
          const d = Math.hypot(a - x, b - y) / (r + 0.35);
          if (d > 0.93) return "#4a3a8a";
          if (d > 0.72) return hue(a, b);
          if (d > 0.52 && bay(a, b) < 0.4) return hue(a, b);
          return a + b > x + y + r * 0.5 && bay(a, b) < 0.18 ? "#bfe8ff" : null;
        });
        arc(x, y, r * 0.6, r * 0.6, Math.PI * 1.08, Math.PI * 1.45, "#ffffff", r > 6 ? 2 : 1);
        px(x + r * 0.38, y + r * 0.45, "#ffffff");
      } else {
        const q = (p - 0.72) / 0.28, y = y0 + 6 - 0.72 * 12, x = x0 + Math.round(1.5 * Math.sin(0.72 * 9 + lag));
        const r = R * (0.92 + q * 0.3);
        if (q < 0.25) spark(x, y, Math.max(2, R >> 1), "#ffe56a", "#ffffff");
        for (let k = 0; k < 10; k++) {
          const a = k * TAU / 10 + lag;
          const u = x + Math.cos(a) * r, v = y + Math.sin(a) * r + q * q * 4;
          if (q < 0.6) {
            part("#3a4a90", () => rect(u - 0.5, v - 0.5, 2, 2, rim[k % 7]));
          } else px(u, v, rim[k % 7]);
        }
        if (q < 0.5) arc(x, y, r * 0.65, r * 0.65, 0, TAU, (a, b) => bay(a, b) < 0.5 ? "#8fd0ff" : null);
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
return bubble_pop_chain_16bit;
},
function(){
const vintage_sidecar_scooter_16bit = (() => {
// Pixel Grove s1 6201-6225　#6207 サイドカー付きレトロスクーター　12fps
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

const paint = (() => {
  const blue = ["#e4fbff", "#9fe2f4", "#5fc0e4", "#3a92c4", "#2a6794"];
  function wheel(x, y, r, a) {
    part(K, () => oval(x, y, r, r, "#3b3450"));
    oval(x, y, r - 2, r - 2, "#dfe8f8");
    for (let k = 0; k < 3; k++) {
      const c = Math.cos(a + k * TAU / 3) * (r - 2), s = Math.sin(a + k * TAU / 3) * (r - 2);
      line(x, y, x + c, y + s, "#66708e", 2);
    }
    oval(x, y, 1, 1, "#9aa4c0");
    px(x, y, "#ffffff");
  }
  return f => {
    const t = f % 24, a = t * TAU / 12, b = t % 6 < 3 ? 0 : 1;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const x = 10 - p * 3, y = 36 - p * 12 + k;
      oval(x, y, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, p < 0.5 ? "#c8cce0" : "#9ea4c0");
    }
    wheel(14, 41, 8, a);
    wheel(53, 41, 8, a + 1);
    part(K, () => {
      poly([[43, 17 + b], [49, 16 + b], [53, 34 + b], [49, 42 + b], [23, 43 + b], [23, 38 + b], [44, 36 + b]], grad(42, 18, 54, 40, [blue[1], blue[2], blue[3]]));
      line(47, 17 + b, 45, 11 + b, "#66708e", 2);
    });
    part(K, () => {
      oval(17, 30 + b, 11, 8, ball(17, 28 + b, 13, 10, [blue[4], blue[3], blue[2], blue[1], blue[0]]));
      rect(8, 33 + b, 20, 3, blue[3]);
    });
    part(K, () => {
      oval(22, 20 + b, 10, 3, "#a8603a");
      rect(15, 18 + b, 14, 2, "#d08a58");
    });
    part(K, () => {
      rect(39, 9 + b, 12, 3, "#3b3450");
      oval(50, 16 + b, 5, 5, ball(50, 16 + b, 6, 6, [blue[3], blue[2], blue[1], blue[0]]));
      arc(53, 41, 10, 10, Math.PI * 1.05, Math.PI * 1.9, blue[2], 3);
    });
    const lit = t % 12 < 8;
    part(K, () => oval(55, 16 + b, 3, 3, lit ? "#ffe25a" : "#ffc848"));
    rect(54, 14 + b, 2, 2, "#fffbe0");
    for (const dy of [-5, 0, 5]) line(60, 16 + b + dy * 0.5, lit ? 62 : 61, 16 + b + dy, "#ffd23a");
    part(K, () => {
      poly([[18, 41 + b], [25, 37 + b], [36, 37 + b], [50, 43 + b], [59, 49 + b], [50, 55 + b], [38, 57 + b], [24, 55 + b], [18, 49 + b]], grad(36, 37, 40, 57, [blue[0], blue[1], blue[2], blue[3], blue[4]]));
    });
    part(K, () => oval(29, 40 + b, 8, 3, "#2e2a48"));
    part(K, () => rect(23, 37 + b, 4, 4, "#d08a58"));
    part(K, () => poly([[37, 39 + b], [42, 31 + b], [46, 42 + b]], "#d8f8ff"));
    line(21, 47 + b, 54, 47 + b, "#ffffff", 2);
    line(22, 50 + b, 52, 50 + b, "#e8545c", 2);
    arc(31, 54, 7, 7, Math.PI * 1.05, Math.PI * 1.95, K, 3);
    wheel(31, 54, 6, a + 2);
    arc(31, 54, 7, 7, Math.PI * 1.15, Math.PI * 1.85, blue[1], 3);
    for (let k = 0; k < 3; k++) {
      const x = 56 - ((t + k * 8) % 24) * 2;
      line(x, 61, x + 4, 61, "#9aa4c0");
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
return vintage_sidecar_scooter_16bit;
},
function(){
const skill_cooldown_clock_16bit = (() => {
// Pixel Grove s1 6201-6225　#6208 回転する技能待機マーク　12fps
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
    const t = (f + 24) % 48;
    const prog = t < 36 ? t / 36 : 1;
    const flash = t >= 36 && t < 45;
    const hot = t >= 36 && t < 40;
    const frame = hot ? ["#ffffff", "#f2f8ff", "#d4e6ff"] : flash ? ["#f0f6ff", "#b4ccf4", "#7c98d0"] : ["#6c6a92", "#474466", "#2c2946"];
    part(flash ? "#2a5ab8" : K, () => {
      oval(34, 34, 28, 28, grad(14, 14, 54, 54, frame));
    });
    oval(34, 34, 23, 23, "#16122a");
    oval(34, 34, 21, 21, (x, y) => {
      const a = (Math.atan2(x - 34, -(y - 34)) / TAU + 1) % 1;
      const d = Math.hypot(x - 34, y - 34);
      if (a <= prog && t < 45) {
        if (flash && hot) return pick(["#ffffff", "#e4f6ff", "#aee0ff"], d / 22 * 3 + bay(x, y) - 0.5);
        const lead = prog < 1 && prog - a < 0.04;
        return lead ? "#d8fbff" : pick(["#a8f0ff", "#55c8ff", "#2f88f0", "#2458c8"], d / 22 * 4 + bay(x, y) - 0.5);
      }
      return pick(["#322c52", "#27223f", "#1f1a34"], d / 22 * 3 + bay(x, y) - 0.5);
    });
    arc(34, 34, 22, 22, 0, TAU, K);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, x = 34 + Math.cos(a) * 25.5, y = 34 + Math.sin(a) * 25.5;
      rect(x - 1, y - 1, 3, 3, flash ? "#5a86d8" : "#1f1b36");
      px(x - 1, y - 1, flash ? "#ffffff" : "#a8a4d0");
    }
    if (prog > 0 && prog < 1) {
      const a = prog * TAU - TAU / 4;
      line(34, 34, 34 + Math.cos(a) * 21, 34 + Math.sin(a) * 21, "#ffffff");
      spark(34 + Math.cos(a) * 21, 34 + Math.sin(a) * 21, 2, "#a8f0ff", "#ffffff");
    }
    line(34, 34, 34, 13, "#a8f0ff");
    part(K, () => poly([[34, 29], [39, 34], [34, 39], [29, 34]], flash ? "#ffffff" : "#c8c4ec"));
    poly([[34, 31], [37, 34], [34, 34]], "#ffffff");
    poly([[34, 37], [37, 34], [34, 34]], "#7c78a8");
    if (flash) {
      const d = t - 36;
      for (const [x, y, s] of [[11, 12, 0], [57, 15, 2], [55, 55, 1], [12, 53, 3]]) {
        const r = Math.max(1, 4 - Math.abs(d - 3 - s / 2) | 0);
        spark(x, y, r, "#8fc8ff", "#ffffff");
      }
    }
    arc(34, 34, 26, 26, Math.PI * 1.08, Math.PI * 1.42, flash ? "#ffffff" : "#9e9ac4");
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
return skill_cooldown_clock_16bit;
},
function(){
const stilt_fishing_hut_16bit = (() => {
// Pixel Grove s1 6201-6225　#6209 干潟の高床式釣り小屋　12fps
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
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  const wood = ["#e0a864", "#b8763c", "#8c522a", "#5e321e"];
  const base = bake(() => {
    for (const x of [13, 22, 33, 42]) {
      part(K, () => rect(x, 43, 3, 16, wood[2]));
      line(x, 44, x, 57, wood[0]);
    }
    part(K, () => {
      line(15, 46, 22, 54, wood[2]);
      line(35, 54, 42, 46, wood[2]);
      line(25, 50, 33, 50, wood[2], 2);
    });
    part(K, () => {
      rect(12, 24, 31, 17, wood[1]);
    });
    for (let x = 15; x < 43; x += 4) {
      rect(x, 25, 1, 16, wood[2]);
      rect(x + 1, 25, 1, 16, wood[0]);
    }
    rect(12, 25, 31, 2, wood[3]);
    part(K, () => rect(16, 29, 9, 8, "#8fe0f4"));
    rect(20, 29, 1, 8, wood[3]);
    rect(16, 33, 9, 1, wood[3]);
    px(17, 30, "#ffffff");
    rect(16, 37, 9, 2, wood[0]);
    part(K, () => rect(30, 28, 9, 13, wood[3]));
    rect(31, 29, 7, 12, wood[2]);
    px(36, 35, "#ffdc60");
    part(K, () => {
      rect(9, 40, 41, 4, wood[0]);
      rect(9, 43, 41, 1, wood[2]);
    });
    for (let x = 16; x < 50; x += 7) px(x, 41, wood[3]);
    part(K, () => {
      poly([[16, 11], [39, 11], [49, 25], [7, 25]], grad(0, 11, 0, 25, ["#7cd0ff", "#3c96e0", "#2a6cbc"]));
    });
    for (let k = 0; k < 8; k++) {
      line(17 + k * 3, 12, 10 + k * 5.3, 24, "#1f5496");
      line(18 + k * 3, 12, 11 + k * 5.3, 24, "#9ce0ff");
    }
    rect(16, 10, 24, 2, "#1f5496");
    rect(7, 25, 42, 1, "#14386c");
    part(K, () => { rect(33, 6, 4, 4, "#8a86a8"); rect(32, 5, 6, 2, "#c0bcd8"); });
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const dip = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 4, 5, 4, 1, -1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const fy = 52 + dip + (dip ? 0 : Math.round(Math.sin(a * 2) * 0.7));
    part(K, () => trail([[43, 38], [52, 27], [60, 20]], wood[1], 2));
    line(60, 20, 57, fy - 3, "#7e8ab0");
    part(K, () => {
      oval(57, fy, 2, 3, "#ffffff");
      rect(55, fy - 3, 5, 3, "#ee3a42");
    });
    px(57, fy - 4, "#ee3a42");
    part("#1c4a80", () => {
      for (let x = 6; x < 63; x++) {
        const top = 55 + Math.round(Math.sin(x * 0.33 + a * 2) * 1.2);
        for (let y = top; y < 62 - (x < 9 || x > 59 ? 2 : 0); y++) {
          px(x, y, y === top ? "#e4faff" : pick(["#66c8f0", "#3c9ad8", "#2870b4"], (y - top) / 7 * 3 + bay(x, y) - 0.5));
        }
      }
    });
    for (let k = 0; k < 5; k++) {
      const x = 8 + (k * 13 + t / 2) % 50;
      line(x, 58 + k % 3, x + 3, 58 + k % 3, "#a8e4fc");
    }
    for (const x of [14, 23, 34, 43]) line(x - 2, 56, x + 3, 56, "#e4faff");
    if (t >= 14 && t < 26) {
      const r = 3 + (t - 14) * 0.35;
      arc(57, 56, r, r * 0.35, 0, TAU, "#ffffff");
      if (t < 20) for (const s of [-1, 1]) rect(57 + s * (2 + t - 14), 51 - (t < 17 ? t - 14 : 19 - t), 2, 2, "#c8f0ff");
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
return stilt_fishing_hut_16bit;
},
function(){
const sunstone_mace_16bit = (() => {
// Pixel Grove s1 6201-6225　#6210 太陽石の黄金メイス　12fps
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
  const gold = ["#fff3a8", "#ffcf3f", "#e09418", "#a85c14"];
  return f => {
    const t = f % 24, a = t * TAU / 24, pulseV = 0.5 + 0.5 * Math.sin(a);
    part(K, () => {
      line(17, 52, 38, 31, "#c88a2a", 5);
    });
    line(16, 51, 36, 31, "#ffe27a");
    line(19, 53, 39, 33, "#8a5618");
    part(K, () => line(19, 50, 27, 42, "#8a3c30", 6));
    for (let k = 0; k < 4; k++) line(18 + k * 3, 47 - k * 3, 23 + k * 3, 52 - k * 3, "#c86a48");
    part(K, () => oval(15, 54, 4, 4, ball(15, 54, 5, 5, ["#8a4c10", "#c8821c", "#ffcf3f", "#fff3a8"])));
    part(K, () => line(33, 33, 38, 38, "#ffcf3f", 4));
    const P = turn(43, 25, 0);
    part(K, () => {
      for (let k = 0; k < 8; k++) {
        const q = turn(43, 25, k * TAU / 8 - TAU / 4 + 0.15);
        poly([q(8, -5), q(18, 0), q(8, 5)], k < 3 || k > 6 ? gold[1] : gold[2]);
        line(...q(9, -2), ...q(16, 0), gold[0]);
      }
    });
    part(K, () => oval(43, 25, 11, 11, ball(43, 25, 12, 12, [gold[3], gold[2], gold[1], gold[0]])));
    part("#7a2a0c", () => {
      oval(43, 25, 7, 7, ball(41, 23, 10 + pulseV * 2, 10 + pulseV * 2, ["#c8321a", "#f0621c", "#ff9a28", pulseV > 0.5 ? "#ffe05a" : "#ffc040"]));
    });
    line(39, 22, 42, 19, "#ffffff", 2);
    px(46, 29, "#ffe8a0");
    if (pulseV > 0.6) spark(45, 23, 2, "#fff2b0", "#ffffff");
    for (let k = 0; k < 9; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const an = k * 2.4 + p * 1.5, r = 17 + p * 6;
      const x = 43 + Math.cos(an) * r, y = 27 + Math.sin(an) * r * 0.9 - p * 5;
      if (y < 6 || x > 61) continue;
      if (p < 0.5) spark(x, y, 1, "#ffc83a", "#fff8c8");
      else px(x, y, "#e8a020");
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
return sunstone_mace_16bit;
}
]);
