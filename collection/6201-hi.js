window.pixelBatch("6201-hi",[
function(){
const kayak_slalom_gate_hi = (() => {
// Pixel Grove s1 6201-6225　#6201 カヌーの激流ゲート通過　12fps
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
  const red = ["#ffb0a0", "#ff6a5c", "#e83440", "#b81c38", "#801436"];
  const white = ["#ffffff", "#f4f7ff", "#d8e0f4", "#aab6da", "#7c88b4"];
  function pole(x, len, sway) {
    line(x, 20, x + sway, 29, "#4c4868", 2);
    part("#3a1830", () => {
      for (let y = 29; y < len; y++) {
        const dx = Math.round(sway * (y - 20) / (len - 20));
        const c = ((y - 29) / 11 | 0) % 2 === 0 ? red : white;
        const cc = bands(x + dx, 5.5, c, 0.5);
        for (let i = -5; i <= 5; i++) px(x + dx + i, y, cc);
      }
      rect(x + sway - 6, len, 13, 3, "#4c4868");
    });
  }
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const bob = Math.round(2 * Math.sin(2 * a)), dx = Math.round(4 * Math.sin(a));
    const cx = 80 + dx;
    part("#241c38", () => {
      rect(24, 15, 116, 6, grad(0, 15, 0, 21, ["#d4d0ec", "#8a86a8", "#5c587c"], 0.5));
    });
    for (const x of [36, 128]) part("#241c38", () => oval(x, 18, 3, 3, "#c0bcd8"), 1);
    pole(36, 87, Math.round(2 * Math.sin(a + 1)));
    const P = turn(cx, 82 + bob, 0.52 * Math.sin(a));
    part("#4a1c14", () => {
      poly([[cx - 11, 70 + bob], [cx + 11, 70 + bob], [cx + 17, 103 + bob], [cx - 17, 103 + bob]], bands(cx, 17, ["#ffd070", "#ffa83c", "#f88420", "#e06418", "#b04414", "#80300f"], 0.6));
    });
    for (const y of [78, 87]) for (const s of [-1, 1]) { rect(cx + s * 9 - 5, y + bob, 10, 4, "#d65818"); rect(cx + s * 9 - 5, y + bob, 10, 1, "#ffc060"); rect(cx + s * 9 - 5, y + 3 + bob, 10, 1, "#8c3410"); }
    rect(cx - 2, 72 + bob, 4, 30, "#5a2414");
    for (let y = 74; y < 100; y += 4) rect(cx - 1, y + bob, 2, 2, "#c8c4e0");
    rect(cx - 16, 96 + bob, 33, 5, "#3b3560");
    rect(cx - 3, 95 + bob, 7, 7, "#ffd850");
    part("#5a2418", () => {
      oval(cx, 56 + bob, 13, 14, ball(cx - 3, 52 + bob, 20, 20, ["#d8805c", "#f0a47c", "#ffc69c", "#ffdcc0"]));
      rect(cx - 7, 67 + bob, 15, 5, "#e89a78");
    });
    part("#0c1c50", () => {
      oval(cx, 46 + bob, 17, 13, (x, y) => y < 52 + bob ? ball(cx, 46 + bob, 18, 14, ["#14307a", "#1d48a8", "#2668d0", "#3c92ec", "#70c0ff", "#c4ecff"])(x, y) : null);
      rect(cx - 17, 48 + bob, 35, 4, "#1d48a8");
      rect(cx - 16, 52 + bob, 3, 9, "#1d48a8");
      rect(cx + 14, 52 + bob, 3, 9, "#14307a");
    });
    rect(cx - 16, 48 + bob, 33, 1, "#70c0ff");
    for (const x of [-8, 3, 11]) { rect(cx + x - 1, 38 + bob, 2, 6, "#0c1c50"); px(cx + x + 1, 38 + bob, "#9ad8ff"); }
    line(cx - 13, 58 + bob, cx - 4, 69 + bob, "#2c2448");
    line(cx + 13, 58 + bob, cx + 4, 69 + bob, "#2c2448");
    for (const s of [-6, 6]) {
      oval(cx + s, 58 + bob, 2, 2.5, "#2a1430");
      px(cx + s - 1, 57 + bob, "#ffffff");
      line(cx + s - 3, 53 + bob, cx + s + 2, 53 + bob, "#8a4a2c");
      oval(cx + s + (s < 0 ? -3 : 3), 63 + bob, 2, 1, "#ff8a78");
    }
    arc(cx, 62 + bob, 4, 3, 0.2, Math.PI - 0.2, "#9a3830");
    part("#2c2448", () => {
      line(...P(-47, 0), ...P(47, 0), "#e8e4f4", 4);
    });
    line(...P(-44, 1), ...P(44, 1), "#9c98c0");
    for (const s of [-1, 1]) {
      const Q = (u, v) => P(s * u, v);
      part("#0c2458", () => {
        const [gx, gy] = Q(52, 0);
        poly([Q(40, -6), Q(53, -11), Q(63, -6), Q(64, 2), Q(58, 9), Q(42, 5)], grad(gx - 6, gy - 10, gx + 6, gy + 10, s < 0 ? ["#c4ecff", "#70c0ff", "#3c92ec", "#2668d0"] : ["#70c0ff", "#3c92ec", "#2668d0", "#1d48a8"]));
      });
      line(...Q(42, -1), ...Q(60, -3), "#ffffff");
      line(...Q(46, 3), ...Q(58, 4), "#14307a");
      const [hx, hy] = P(s * 19, 0);
      line(cx + s * 13, 74 + bob, hx, hy, "#f98a24", 8);
      line(cx + s * 13, 73 + bob, hx, hy - 1, "#ffb050", 3);
      part("#5a2418", () => oval(hx, hy, 5, 5, ball(hx - 1, hy - 1, 7, 7, ["#d8805c", "#f0a47c", "#ffc69c", "#ffdcc0"])));
      for (const k of [-2, 1]) line(hx + k, hy - 3, hx + k, hy + 2, "#c8704c");
    }
    part("#5a2c08", () => {
      poly([[18 + dx, 96 + bob], [32 + dx, 100 + bob], [52 + dx, 101 + bob], [112 + dx, 101 + bob], [144 + dx, 94 + bob], [130 + dx, 114 + bob], [108 + dx, 122 + bob], [52 + dx, 122 + bob], [30 + dx, 114 + bob]], grad(0, 97 + bob, 0, 122 + bob, ["#fffcd0", "#fff07c", "#ffdc30", "#ffc414", "#ee9c0c", "#c87008"], 0.7));
    }, 2);
    line(28 + dx, 109 + bob, 133 + dx, 107 + bob, "#e8343f", 4);
    line(28 + dx, 107 + bob, 133 + dx, 105 + bob, "#ff8a78");
    line(31 + dx, 113 + bob, 130 + dx, 111 + bob, "#ffffff", 2);
    line(32 + dx, 101 + bob, 56 + dx, 103 + bob, "#fffff0");
    line(112 + dx, 103 + bob, 137 + dx, 98 + bob, "#fffff0");
    part("#1c1830", () => oval(81 + dx, 101 + bob, 24, 3, "#3b3560"), 1);
    line(60 + dx, 99 + bob, 102 + dx, 99 + bob, "#8a86c0");
    for (let k = 0; k < 4; k++) oval(37 + dx + k * 5, 104 + bob, 1, 1, "#a85808");
    pole(128, 97, Math.round(2 * Math.sin(a + 3)));
    part("#0c2860", () => {
      for (let x = 18; x < 147; x++) {
        const top = 118 + Math.round(4 * Math.sin(x * 0.165 + a * 2) + 2 * Math.sin(x * 0.08 - a));
        const bot = 146 - (x < 26 || x > 138 ? 7 : x < 32 || x > 132 ? 3 : 0);
        for (let y = top; y < bot; y++) {
          const d = y - top;
          let c = pick(["#8ce4ff", "#54c4f8", "#34a4ec", "#2784d4", "#1d66b8", "#144890"], (d - 3) / 24 * 6 + bay(x, y) - 0.5);
          const s1 = Math.sin(x * 0.21 - a * 2 + (d > 14 ? 2.5 : 0));
          if (d < 2) c = "#ffffff";
          else if (d < 4) c = bay(x, y) < 0.5 ? "#ffffff" : "#b8f0ff";
          else if (Math.abs(d - 11 - s1 * 2.5) < 1 && s1 > -0.3) c = "#b8f0ff";
          else if (Math.abs(d - 19 - s1 * 2) < 1 && s1 < 0.2) c = "#6cd0fc";
          px(x, y, c);
        }
      }
    });
    for (let k = 0; k < 12; k++) {
      const p = ((t + k * 2) % 12) / 12, s = k % 2 ? 1 : -1;
      const x = 80 + s * (45 + p * 17) + (k % 3) * 4, y = 116 - 26 * Math.sin(p * Math.PI) + (k % 4) * 3;
      if (p < 0.6) part("#2c78c0", () => oval(x, y, p < 0.3 ? 2 : 1, p < 0.3 ? 2 : 1, "#f0fcff"), 1);
      else rect(x, y, 2, 2, "#8ce4ff");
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
return kayak_slalom_gate_hi;
},
function(){
const pressed_flower_frame_hi = (() => {
// Pixel Grove s1 6201-6225　#6202 押し花の木枠額縁　12fps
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
  const wood = ["#ffe0ac", "#f4bc74", "#dc9a50", "#c07c38", "#9c5c2a", "#784020", "#562a18"];
  const grain = (base, ang) => (x, y) => {
    const u = ang ? y : x, v = ang ? x : y;
    const s = Math.sin(v * 0.9 + Math.sin(u * 0.08 + v * 0.3) * 2.4);
    return pick(wood, base + (s > 0.75 ? 1 : s < -0.85 ? -1 : 0) + bay(x, y) - 0.5);
  };
  function bloom(x, y, r, rot, ramp) {
    part("#22205c", () => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - TAU / 4 + rot, cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
        oval(cx, cy, r * 0.74, r * 0.74, ball(cx - 1, cy - 1, r, r, ramp));
      }
    }, 1);
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - TAU / 4 + rot;
      line(x, y, x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4, ramp[0]);
      line(x + Math.cos(a + 0.25) * 3, y + Math.sin(a + 0.25) * 3, x + Math.cos(a + 0.22) * r, y + Math.sin(a + 0.22) * r, ramp[3]);
    }
    part("#3c2c80", () => oval(x, y, 3, 3, "#f4f0ff"), 1);
    rect(x - 1, y - 1, 2, 2, "#ffd23a");
    px(x + 1, y + 1, "#c87c10");
  }
  const base = bake(() => {
    part("#2c140c", () => {
      poly([[19, 17], [145, 17], [126, 36], [38, 36]], grain(1.6, 0));
      poly([[19, 17], [38, 36], [38, 128], [19, 147]], grain(2.6, 1));
      poly([[145, 17], [145, 147], [126, 128], [126, 36]], grain(3.6, 1));
      poly([[19, 147], [38, 128], [126, 128], [145, 147]], grain(4.4, 0));
    }, 3);
    line(21, 18, 143, 18, wood[0], 2);
    line(20, 20, 20, 143, wood[1], 2);
    line(23, 144, 141, 144, wood[5], 2);
    line(142, 23, 142, 143, wood[5], 2);
    for (const [x0, y0, x1, y1] of [[20, 18, 37, 35], [144, 18, 127, 35], [20, 146, 37, 129], [144, 146, 127, 129]]) { line(x0, y0, x1, y1, "#3c1c10", 2); line(x0 + (x0 < 80 ? 2 : -2), y0, x1 + (x0 < 80 ? 2 : -2), y1, wood[1]); }
    for (const [x, y] of [[29, 27], [135, 27], [29, 137], [135, 137]]) { part("#4a2808", () => oval(x, y, 3, 3, ball(x - 1, y - 1, 4, 4, ["#a86c14", "#e8a828", "#ffdc60", "#fff8c0"]))); }
    rect(37, 35, 91, 95, "#2c140c");
    rect(39, 37, 87, 91, "#b47c3c");
    rect(41, 39, 83, 87, grad(41, 39, 124, 126, ["#fffdf4", "#f6fbf8", "#eaf7fa", "#dcf0f8", "#cce6f4"]));
    rect(41, 39, 83, 2, "#90b0c4");
    rect(41, 39, 2, 87, "#a8c8da");
    for (let k = 0; k < 120; k++) { const x = 44 + (hash(k, 3) * 78 | 0), y = 42 + (hash(k, 9) * 80 | 0); px(x, y, "#e4dcc4"); }
    trail([[76, 122], [79, 98], [85, 72], [88, 46]], "#2c6a30", 4);
    trail([[75, 122], [78, 98], [84, 72], [87, 47]], "#66b84a", 1);
    trail([[79, 100], [62, 85], [58, 80]], "#3f8a3a", 2);
    trail([[84, 78], [101, 66], [105, 60]], "#3f8a3a", 2);
    trail([[83, 90], [96, 84]], "#3f8a3a", 2);
    for (const [x, y, rx, ry, a] of [[64, 110, 14, 6, 0.55], [91, 104, 15, 6, -0.5], [99, 85, 11, 5, -0.35], [68, 72, 8, 4, 0.7]]) {
      const Q = turn(x, y, a);
      part("#1c4428", () => poly([Q(-rx, 0), Q(-rx * 0.4, -ry), Q(rx * 0.4, -ry * 0.8), Q(rx, 0), Q(rx * 0.4, ry * 0.8), Q(-rx * 0.4, ry)], grad(x - rx, y - ry, x + rx, y + ry, ["#b4e878", "#80cc50", "#58a840", "#3c8434"])));
      line(...Q(-rx + 1, 0), ...Q(rx - 1, 0), "#d4f4a0");
      for (let k = -2; k <= 2; k++) { line(...Q(k * rx * 0.28, 0), ...Q(k * rx * 0.28 + 4, -ry * 0.6), "#3c8434"); line(...Q(k * rx * 0.28, 0), ...Q(k * rx * 0.28 + 4, ry * 0.6), "#3c8434"); }
    }
    const b1 = ["#d4e8ff", "#8cbcff", "#5a8cff", "#3c60dc", "#2c3ca8"];
    const b2 = ["#e4dcff", "#ac9cff", "#7c6cf0", "#5846c4", "#3c2c90"];
    const B1 = [b1[4], b1[3], b1[2], b1[1], b1[0]], B2 = [b2[4], b2[3], b2[2], b2[1], b2[0]];
    bloom(88, 48, 7, 0, B1);
    bloom(72, 63, 8, 0.3, B1);
    bloom(103, 61, 7, -0.2, B2);
    bloom(58, 83, 7.5, 0.5, B2);
    bloom(92, 76, 6, 0.1, B1);
    bloom(75, 87, 4, 0.8, B2);
    for (const [x, y, s] of [[55, 106, 1], [105, 105, 1], [96, 116, 0], [55, 54, 0], [112, 77, 0]]) {
      part("#80480c", () => { for (const [a, b] of [[-4, -2], [4, -2], [0, -5], [-3, 3], [3, 3]]) oval(x + a, y + b, 2.5 + s, 2.5 + s, ball(x + a - 1, y + b - 1, 4, 4, ["#e89c10", "#ffc820", "#ffe458", "#fff8b0"])); }, 1);
      oval(x, y, 2, 2, "#f07818");
      px(x - 1, y - 1, "#ffd060");
    }
    for (const [x, y] of [[48, 66], [113, 52], [110, 94], [50, 118], [112, 118]]) { oval(x, y, 1.5, 1.5, "#c8a4e8"); px(x, y - 3, "#c8a4e8"); px(x + 3, y + 1, "#a880d0"); }
  });
  return f => {
    stamp(base);
    const t = f % 36, s = 52 + t * 10;
    rect(43, 41, 81, 85, (x, y) => {
      const d = x + y - s;
      if (d >= 0 && d < 16) return bay(x, y) < (d > 3 && d < 12 ? 0.62 : 0.28) ? "#ffffff" : null;
      if (d >= 22 && d < 27) return bay(x, y) < 0.55 ? "#ffffff" : null;
      return null;
    });
    line(46, 62, 63, 45, "#ffffff", 2);
    line(46, 70, 52, 64, "#ffffff", 2);
    line(112, 122, 121, 113, "#ffffff");
    const q = (t + 30) % 36;
    if (q < 10) spark(125, 27, q < 3 ? 3 : q < 7 ? 9 : 5, "#ffdc80", "#ffffff");
    if (t > 12 && t < 22) spark(41, 125, t < 15 || t > 19 ? 3 : 7, "#c4ecff", "#ffffff");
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
return pressed_flower_frame_hi;
},
function(){
const celesta_keyboard_hi = (() => {
// Pixel Grove s1 6201-6225　#6203 鐘の音のチェレスタ　12fps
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

const paint = (() => {
  const W = ["#e89c60", "#c47a46", "#a25c34", "#834428", "#66301e", "#4a2016", "#30120e"];
  const gold = ["#8a5410", "#c88a20", "#f0bc40", "#ffe488", "#fff8d0"];
  const order = [2, 5, 7, 4];
  const wood = (base, k = 1) => (x, y) => {
    const s = Math.sin(y * 0.85 * k + Math.sin(x * 0.07 + y * 0.21) * 3);
    return pick(W, base + (s > 0.8 ? 1 : s < -0.9 ? -1 : 0) + bay(x, y) - 0.5);
  };
  const base = bake(() => {
    for (const [x, b] of [[27, 2], [123, 3.4]]) {
      part("#1c0a08", () => {
        rect(x, 124, 14, 26, bands(x + 7, 7, [W[b | 0], W[b - 1 | 0], W[b | 0], W[(b | 0) + 1], W[(b | 0) + 2]], 0.5));
        rect(x - 2, 146, 18, 5, W[4]);
        rect(x - 1, 124, 16, 4, W[1]);
      });
      rect(x - 2, 146, 18, 1, gold[2]);
    }
    part("#1c0a08", () => rect(40, 132, 84, 7, wood(3.6)));
    part("#1c0a08", () => {
      rect(23, 68, 118, 42, wood(2.8));
      rect(19, 108, 126, 18, wood(1.9, 0.6));
    }, 3);
    part("#1c0a08", () => {
      poly([[27, 54], [137, 54], [149, 68], [15, 68]], grad(0, 54, 0, 68, [W[0], W[0], W[1], W[2]]));
      rect(15, 68, 135, 6, W[3]);
    }, 3);
    line(28, 55, 136, 55, "#ffd4a0");
    line(16, 68, 148, 68, W[0]);
    for (let k = 0; k < 7; k++) line(32 + k * 15, 58 + (k % 3) * 3, 46 + k * 15, 58 + (k % 3) * 3, W[2]);
    line(70, 60, 90, 56, "#fff0d0");
    rect(23, 74, 119, 2, W[6]);
    for (const x of [31, 90]) {
      part(W[6], () => rect(x, 79, 44, 26, gold[1]), 2);
      rect(x + 1, 80, 42, 1, gold[3]);
      rect(x + 3, 82, 38, 21, "#2c100c");
      for (let k = 0; k < 9; k++) line(x + 6 + k * 4, 82, x + 6 + k * 4, 102, "#4a2016");
      arc(x + 22, 103, 17, 17, Math.PI, TAU, gold[2], 2);
      arc(x + 22, 103, 9, 9, Math.PI, TAU, gold[2], 2);
      for (let k = -2; k <= 2; k++) line(x + 22, 102, x + 22 + Math.sin(k * 0.6) * 16, 103 - Math.cos(k * 0.6) * 16, gold[1]);
      for (const s of [-13, 13]) oval(x + 22 + s, 99, 2, 2, gold[3]);
      oval(x + 22, 101, 3, 3, gold[2]);
    }
    part(W[6], () => oval(82, 90, 5, 6, ball(80, 88, 7, 8, gold)), 2);
    px(80, 87, "#ffffff");
    for (const x of [22, 142]) for (const y of [78, 100]) { oval(x, y, 1.5, 1.5, gold[3]); px(x + 1, y + 1, gold[0]); }
    rect(20, 123, 125, 2, gold[1]);
    rect(20, 123, 125, 1, gold[3]);
  });
  return f => {
    stamp(base);
    const t = f % 32, beat = t / 8 | 0, age = t % 8, key = order[beat];
    rect(23, 104, 118, 19, "#1c0a08");
    for (let i = 0; i < 10; i++) {
      const down = i === key && age < 4 ? (age < 1 || age > 2 ? 2 : 4) : 0;
      const x = 26 + i * 11.3;
      rect(x, 104 + down, 10, 17, grad(0, 104 + down, 0, 121 + down, down ? ["#bcd8ff", "#dcecff", "#eef6ff", "#a8c4f4"] : ["#e8dcd0", "#fffaf0", "#fffdf8", "#fffaf0"], 0.5));
      rect(x, 118 + down, 10, 2, down ? "#7c9cd8" : "#c4b4a8");
      rect(x + 9, 104 + down, 1, 16, down ? "#8cacdc" : "#d8ccc0");
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8]) {
      const x = 33 + i * 11.3;
      rect(x, 104, 7, 11, "#1c0c18");
      rect(x + 1, 105, 2, 8, "#5c4868");
      rect(x + 1, 113, 5, 1, "#3c2c48");
    }
    if (age < 4) rect(26 + key * 11.3, 102, 10, 2, "#c8e4ff");
    for (let k = 0; k < 4; k++) {
      const a = (t - k * 8 + 32) % 32;
      if (a >= 22) continue;
      const x = 30 + order[k] * 11.3 + Math.round(4 * Math.sin(a * 0.45 + k)), y = 49 - a * 1.65;
      const r = a < 2 ? 3 : a < 12 ? 8 : a < 17 ? 5 : 3;
      if (r > 4) { spark(x + 1, y + 1, r, "#6c7cb8", null); arc(x, y, r - 1, r - 1, 0, TAU, (u, v) => bay(u, v) < 0.3 ? "#a8bcf0" : null); }
      spark(x, y, r, "#a8bcf0", "#ffffff");
      spark(x, y, Math.max(1, r - 4), "#ffffff", "#ffffff");
      if (a > 3) { oval(x + 9, y + 9, 1.5, 1.5, "#8c9cd8"); px(x + 9, y + 9, "#ffffff"); }
      if (a > 7) spark(x - 8, y + 14, 2, "#8c9cd8", "#dce8ff");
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
return celesta_keyboard_hi;
},
function(){
const pressed_indigo_cake_hi = (() => {
// Pixel Grove s1 6201-6225　#6204 すくもの藍染め塊　12fps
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
  const ramp = ["#080a26", "#10144a", "#19206a", "#243088", "#3242a0", "#465cb8", "#6680d4", "#98b0ec"];
  const blobs = [[43, 80, 20], [72, 65, 25], [107, 69, 23], [128, 97, 18], [120, 120, 20], [82, 130, 20], [45, 121, 22], [31, 101, 16]];
  const base = bake(() => {
    const body = ball(82, 98, 72, 62, ramp.slice(0, 6), 1);
    part("#04051a", () => {
      oval(82, 99, 56, 46, body);
      for (const [x, y, r] of blobs) oval(x, y, r, r * 0.86, body);
    }, 3);
    const inside = (x, y) => g[y * N + x] && g[y * N + x + 2] && g[(y + 2) * N + x];
    for (const [x, y, r] of blobs.concat([[78, 96, 20], [100, 100, 14], [64, 108, 12]])) {
      for (let v = y - r; v <= y + r; v++) {
        for (let u = x - r; u <= x + r; u++) {
          const d = Math.hypot(u - x, (v - y) / 0.86) / r;
          if (d > 1 || !inside(u, Math.round(v))) continue;
          const l = (-(u - x) - (v - y) * 1.3) / r;
          if (d > 0.72 && l > 0.5 && bay(u, v) < 0.55) px(u, v, ramp[5]);
          else if (d > 0.8 && l < -0.8 && bay(u, v) < 0.6) px(u, v, ramp[1]);
        }
      }
    }
    for (let y = 40; y < 150; y += 3) {
      for (let x = 14; x < 150; x += 3) {
        const h = hash(x, y);
        if (!inside(x, y)) continue;
        const lit = x + y < 172;
        if (h > 0.86) { px(x, y, lit ? ramp[6] : ramp[4]); px(x + 1, y + 1, ramp[1]); }
        else if (h < 0.09) rect(x, y, 2, 2, lit ? ramp[2] : ramp[0]);
        else if (h < 0.11 && lit) px(x, y, ramp[7]);
      }
    }
    for (const pts of [[[42, 94], [57, 104], [66, 102], [78, 115], [82, 130]], [[100, 60], [106, 77], [121, 86], [134, 87]], [[68, 66], [76, 75], [72, 86], [78, 94]], [[108, 110], [118, 122], [128, 122]]]) {
      trail(pts, ramp[0], 2);
      trail(pts.map(([x, y]) => [x + 2, y + 2]), ramp[5]);
      for (const [x, y] of pts.slice(1, -1)) line(x, y, x - 4, y + 5, ramp[1]);
    }
    for (const [x, y, r] of blobs.slice(0, 3)) arc(x, y, r - 4, r * 0.86 - 4, Math.PI * 1.08, Math.PI * 1.5, ramp[6], 2);
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const gx = 55 + Math.round(8 * Math.sin(a)), gy = 71 - Math.round(5 * Math.sin(a));
    line(gx - 11, gy + 8, gx + 6, gy - 8, ramp[6], 5);
    line(gx - 8, gy + 5, gx + 4, gy - 6, "#b8ccff", 3);
    line(gx - 3, gy + 1, gx + 2, gy - 4, "#eef4ff", 2);
    oval(gx + 13, gy - 11, 2, 2, "#eef4ff");
    oval(gx - 13, gy + 14, 1.5, 1.5, "#98b0ec");
    for (let k = 0; k < 26; k++) {
      const p = ((t + k * 5) % 32) / 32;
      const x = 30 + (k * 37) % 106 + Math.round(6 * Math.sin(p * 6 + k)), y = 84 - p * 64 + (k % 5) * 6;
      if (p < 0.3) { oval(x, y, 2.5, 2.5, ramp[4]); rect(x - 1, y - 1, 2, 2, ramp[7]); }
      else if (p < 0.65) { rect(x, y, 3, 3, ramp[4]); px(x, y, ramp[6]); }
      else rect(x, y, 2, 2, ramp[3]);
      if (k % 7 === 0 && p < 0.5) spark(x + 7, y + 4, 2, "#6680d4", "#dce6ff");
    }
    if (t > 18 && t < 28) spark(110, 101, t < 21 || t > 24 ? 5 : 9, "#98b0ec", "#ffffff");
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
return pressed_indigo_cake_hi;
},
function(){
const folding_laundry_basket_hi = (() => {
// Pixel Grove s1 6201-6225　#6205 折りたたみメッシュ洗濯かご　12fps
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
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  const blue = ["#f0fdff", "#c8f2ff", "#98e0fa", "#6cc8f0", "#4caadc", "#3688c0", "#26689c", "#184870"];
  return f => {
    const t = f % 36;
    const hs = [1, 1, 1, 1, 1, 1, .95, .8, .62, .45, .33, .28, .26, .26, .26, .26, .26, .28, .26, .3, .55, .9, 1.1, 1.1, 1.08, .98, .93, .95, 1, 1.04, 1.02, 1, 1, 1, 1, 1];
    const H = 80 * hs[t], bot = 130, top = Math.round(bot - H);
    const rx = 49 + Math.round(Math.max(0, 1 - hs[t]) * 14);
    const k = Math.max(0.35, Math.min(1, hs[t]));
    part("#0c2844", () => {
      oval(82, bot, rx - 2, 17, blue[6]);
      poly([[82 - rx, top], [82 + rx, top], [80 + rx, bot], [84 - rx, bot]], bands(82, rx, [blue[5], blue[6], blue[7], blue[7], blue[6], blue[7]], 0.6));
    }, 3);
    const us = [], lows = [], tones = [];
    for (let x = 82 - rx + 3; x <= 82 + rx - 3; x++) {
      const nx = (x - 82) / rx;
      us[x] = Math.asin(nx) * 36;
      lows[x] = bot + 14 * Math.sqrt(Math.max(0, 1 - nx * nx));
      tones[x] = 2 + nx * 2.2;
    }
    for (let x = 82 - rx + 3; x <= 82 + rx - 3; x++) {
      for (let y = top + 4; y <= lows[x]; y++) {
        const v = (y - top) / k;
        const m = ((Math.round(us[x] + v) % 10) + 10) % 10, n = ((Math.round(us[x] - v) % 10) + 10) % 10;
        if (m < 3) px(x, y, pick(blue, tones[x] - (m === 0 ? 1.2 : 0) + bay(x, y) - 0.5));
        else if (n < 3) px(x, y, pick(blue, tones[x] + 0.8 - (n === 0 ? 1 : 0) + bay(x, y) - 0.5));
      }
    }
    const mid = Math.round((top + bot) / 2);
    const band = bands(82, rx, [blue[2], blue[1], blue[2], blue[3], blue[4], blue[5]]);
    for (const y of H > 38 ? [mid, bot] : [bot]) {
      for (let x = 82 - rx; x <= 82 + rx; x++) {
        const nx = (x - 82) / rx, cy = Math.round(y + 15 * Math.sqrt(Math.max(0, 1 - nx * nx)));
        const h = Math.abs(nx) > 0.96 ? 9 : 5;
        const y0 = Math.abs(nx) > 0.96 ? cy - 4 : cy - 2;
        px(x, y0 - 2, "#0c2844");
        px(x, y0 - 1, blue[0]);
        for (let q = 0; q < h; q++) px(x, y0 + q, band);
        px(x, y0 + h, "#0c2844");
        px(x, y0 + h + 1, "#0c2844");
        if (x % 14 === 0) for (let q = 0; q < h; q++) px(x, y0 + q, blue[6]);
      }
    }
    for (const s of [-1, 1]) {
      part("#0c2844", () => arc(82 + s * (rx - 4), top, 9, 18, Math.PI, TAU, "#dce8f8", 6));
      arc(82 + s * (rx - 4), top - 1, 8, 17, Math.PI * 1.1, Math.PI * 1.55, "#ffffff", 2);
      for (let y = top - 10; y < top - 3; y += 3) line(82 + s * (rx - 4) - 11, y, 82 + s * (rx - 4) - 7, y, "#8ca4c8");
    }
    part("#0c2844", () => oval(82, top, rx + 2, 19, bands(82, rx, [blue[1], blue[0], blue[1], blue[2], blue[3], blue[4]])), 3);
    oval(82, top, rx - 6, 13, blue[7]);
    oval(82, top + 2, rx - 9, 10, (x, y) => (x + y) % 6 < 2 || (x - y + 600) % 6 < 2 ? blue[5] : blue[6]);
    oval(82, top + 6, rx - 24, 5, blue[7]);
    arc(82, top, rx - 1, 16, Math.PI * 0.6, Math.PI * 1.4, "#ffffff", 2);
    arc(82, top, rx - 4, 15, 0.1, Math.PI * 0.55, blue[5]);
    arc(82, top, rx - 6, 13, 0, TAU, blue[5]);
    if (H > 50) {
      part("#0c2844", () => rect(72, mid + 18, 20, 11, "#fff6e8"), 2);
      for (let x = 75; x < 90; x += 4) rect(x, mid + 22, 2, 3, "#6c8cc0");
    }
    if (t >= 21 && t < 28) {
      const d = t - 21;
      for (const [x, y] of [[30, 55], [134, 57], [42, 34], [122, 34]]) {
        const s = x < 82 ? -1 : 1;
        line(x + s * d, y - d, x + s * (d + 8), y - d - 8, "#4caadc", 3);
        line(x + s * d, y - d, x + s * (d + 4), y - d - 4, "#c8f2ff");
      }
    }
    if (t >= 10 && t < 17) {
      const d = t - 10;
      for (const s of [-1, 1]) {
        part("#5c94c4", () => oval(82 + s * (rx + 6 + d * 0.6), 141 - d, d < 4 ? 4 : 2, d < 4 ? 4 : 2, "#e8faff"), 1);
        line(82 + s * (rx - 2 + d), 148, 82 + s * (rx + 4 + d), 148, "#8cc0e0", 2);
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
return folding_laundry_basket_hi;
},
function(){
const bubble_pop_chain_hi = (() => {
// Pixel Grove s1 6201-6225　#6206 連なって弾けるシャボン玉　12fps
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
  const rim = ["#ff8ccc", "#e090f4", "#a894ff", "#6cb0ff", "#4ce0ec", "#60ecac", "#b4f478", "#ffe868", "#ffb470", "#ff8c94"];
  const list = [[53, 104, 29, 0], [108, 99, 32, 7], [89, 56, 20, 22], [41, 58, 15, 14], [123, 54, 17, 29], [82, 119, 14, 18]];
  return f => {
    const t = f % 36;
    for (const [x0, y0, R, lag] of list) {
      const p = ((t + lag + 6) % 36) / 36;
      if (p < 0.72) {
        const r = Math.max(4, Math.round(R * Math.min(1, 0.3 + p * 3.2)));
        const y = y0 + 12 - p * 24, x = x0 + Math.round(3 * Math.sin(p * 9 + lag));
        oval(x, y, r, r, (a, b) => {
          const u = (a - x) / r, v = (b - y) / r, d = Math.hypot(u, v);
          const an = Math.atan2(v, u) / TAU + 1 + p * 1.5 + Math.sin(d * 7 + u * 3) * 0.08;
          const c = rim[Math.floor(an * 10) % 10];
          if (d > 0.955) return u + v > 0.3 ? "#3c2c80" : "#6450a8";
          if (d > 0.82) return c;
          if (d > 0.68 && bay(a, b) < (d - 0.6) * 4) return c;
          if (d > 0.45 && bay(a, b) < 0.14) return rim[(Math.floor(an * 10) + 4) % 10];
          if (u + v > 0.55 && bay(a, b) < 0.3) return "#c4ecff";
          return null;
        });
        arc(x, y, r * 0.66, r * 0.66, Math.PI * 1.06, Math.PI * 1.44, "#8cb8f4", r > 12 ? 5 : 3);
        arc(x, y, r * 0.66, r * 0.66, Math.PI * 1.08, Math.PI * 1.42, "#ffffff", r > 12 ? 3 : 2);
        arc(x, y, r * 0.72, r * 0.72, Math.PI * 0.12, Math.PI * 0.38, "#ffffff", 2);
        oval(x + r * 0.34, y + r * 0.44, r > 12 ? 2 : 1, r > 12 ? 2 : 1, "#ffffff");
        oval(x - r * 0.2, y - r * 0.68, 1, 1, "#ffffff");
      } else {
        const q = (p - 0.72) / 0.28, y = y0 + 12 - 0.72 * 24, x = x0 + Math.round(3 * Math.sin(0.72 * 9 + lag));
        const r = R * (0.92 + q * 0.3);
        if (q < 0.25) { spark(x, y, Math.max(5, R >> 1), "#ffe868", "#ffffff"); arc(x, y, r * 0.4, r * 0.4, 0, TAU, "#ffffff"); }
        for (let k = 0; k < 14; k++) {
          const a = k * TAU / 14 + lag, c = rim[k % 10];
          const u = x + Math.cos(a) * r, v = y + Math.sin(a) * r + q * q * 9;
          if (q < 0.6) {
            const s = k % 2 ? 3 : 2;
            part("#3c4090", () => oval(u, v, s, s, c), 1);
            px(u - 1, v - 1, "#ffffff");
            line(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, c);
          } else rect(u - 1, v - 1, 2, 2, c);
        }
        if (q < 0.5) arc(x, y, r * 0.82, r * 0.82, 0, TAU, (a, b) => bay(a, b) < 0.3 ? "#8cd4ff" : null, 2);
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
return bubble_pop_chain_hi;
},
function(){
const vintage_sidecar_scooter_hi = (() => {
// Pixel Grove s1 6201-6225　#6207 サイドカー付きレトロスクーター　12fps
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

const paint = (() => {
  const blue = ["#f2feff", "#c4f2fc", "#94e0f2", "#66c6e6", "#46a6d0", "#3484b0", "#26628c", "#1a446a"];
  const leather = ["#eaa870", "#c8804c", "#a05c34", "#784024", "#522a1a"];
  const chrome = ["#ffffff", "#e4ecfa", "#b8c4dc", "#8894b4", "#586488"];
  function wheel(x, y, r, a) {
    part("#141020", () => oval(x, y, r, r, "#3a3450"));
    arc(x, y, r - 2, r - 2, Math.PI * 0.9, Math.PI * 1.65, "#6c6488", 2);
    for (let k = 0; k < 14; k++) { const q = a * 0.6 + k * TAU / 14; line(x + Math.cos(q) * (r - 3), y + Math.sin(q) * (r - 3), x + Math.cos(q) * (r - 1), y + Math.sin(q) * (r - 1), "#241e34"); }
    oval(x, y, r - 5, r - 5, chrome[1]);
    oval(x, y, r - 7, r - 7, ball(x - 2, y - 2, r, r, [chrome[4], chrome[3], chrome[2], chrome[1]]));
    for (let k = 0; k < 5; k++) {
      const c = Math.cos(a * 0.6 + k * TAU / 5) * (r - 6), s = Math.sin(a * 0.6 + k * TAU / 5) * (r - 6);
      line(x, y, x + c, y + s, chrome[4], 3);
      line(x, y, x + c, y + s, chrome[0]);
    }
    part("#3c4060", () => oval(x, y, 4, 4, ball(x - 1, y - 1, 5, 5, [chrome[3], chrome[2], chrome[1], chrome[0]])), 1);
    px(x, y, chrome[4]);
  }
  return f => {
    const t = f % 24, a = t * TAU / 12, b = t % 6 < 3 ? 0 : 2;
    for (let k = 0; k < 4; k++) {
      const p = ((t + k * 6) % 24) / 24;
      const x = 24 - p * 7, y = 87 - p * 28 + k * 2;
      part("#8c90ac", () => oval(x, y, p < 0.5 ? 4 : 2, p < 0.5 ? 4 : 2, p < 0.5 ? "#e4e8f4" : "#c4c8dc"), 1);
    }
    wheel(35, 98, 19, a);
    wheel(127, 98, 19, a + 1);
    part("#102c48", () => {
      poly([[104, 41 + b], [110, 38 + b], [118, 39 + b], [125, 62 + b], [127, 82 + b], [118, 100 + b], [56, 102 + b], [56, 90 + b], [104, 88 + b], [106, 68 + b]], grad(100, 50, 128, 62, [blue[1], blue[2], blue[3], blue[4], blue[5]]));
    }, 2);
    line(109, 42 + b, 118, 82 + b, blue[0], 2);
    line(58, 92 + b, 108, 90 + b, chrome[1], 2);
    line(58, 98 + b, 112, 97 + b, blue[6]);
    part("#141020", () => line(113, 39 + b, 107, 26 + b, chrome[3], 4), 1);
    part("#102c48", () => {
      oval(41, 72 + b, 26, 19, ball(36, 64 + b, 34, 27, [blue[6], blue[5], blue[4], blue[3], blue[2], blue[1], blue[0]]));
      rect(21, 78 + b, 48, 9, bands(45, 26, [blue[2], blue[3], blue[4], blue[5]]));
    }, 2);
    for (let k = 0; k < 4; k++) { line(23 + k * 5, 69 + b, 23 + k * 5, 77 + b, blue[6], 2); line(25 + k * 5, 69 + b, 25 + k * 5, 77 + b, blue[1]); }
    line(22, 86 + b, 66, 86 + b, chrome[1], 2);
    part("#2a140c", () => {
      oval(53, 49 + b, 24, 7, grad(0, 42 + b, 0, 56 + b, leather));
      rect(36, 42 + b, 34, 5, leather[1]);
    }, 2);
    line(37, 43 + b, 68, 43 + b, leather[0]);
    for (let x = 40; x < 72; x += 4) px(x, 51 + b, leather[0]);
    part("#141020", () => {
      rect(92, 21 + b, 30, 7, "#3a3450");
      rect(88, 22 + b, 6, 5, chrome[2]);
    });
    line(94, 22 + b, 118, 22 + b, "#8c84a8");
    part("#102c48", () => {
      oval(120, 38 + b, 12, 12, ball(115, 33 + b, 17, 17, [blue[5], blue[4], blue[3], blue[2], blue[1], blue[0]]));
      arc(127, 98, 24, 24, Math.PI * 1.04, Math.PI * 1.92, blue[3], 7);
    }, 2);
    arc(127, 98, 26, 26, Math.PI * 1.1, Math.PI * 1.75, blue[1], 2);
    const lit = t % 12 < 8;
    part("#3c2c10", () => oval(131, 38 + b, 8, 8, chrome[2]), 2);
    oval(131, 38 + b, 6, 6, ball(129, 36 + b, 9, 9, lit ? ["#ffb820", "#ffdc48", "#fff4a0", "#ffffff"] : ["#d88c18", "#f0b828", "#ffdc60", "#fff0b0"]));
    for (const dy of [-13, -5, 5, 13]) {
      line(142, 38 + b + dy * 0.45, lit ? 150 : 146, 38 + b + dy, "#ffc420", 2);
      if (lit) line(143, 38 + b + dy * 0.45, 147, 38 + b + dy * 0.8, "#fff4a0");
    }
    part("#102c48", () => {
      poly([[43, 97 + b], [50, 90 + b], [62, 86 + b], [84, 86 + b], [105, 94 + b], [128, 107 + b], [142, 116 + b], [131, 124 + b], [112, 132 + b], [88, 136 + b], [58, 130 + b], [45, 118 + b]], grad(90, 86 + b, 96, 136 + b, [blue[0], blue[1], blue[2], blue[3], blue[4], blue[5], blue[6]]));
    }, 3);
    part("#141020", () => oval(68, 95 + b, 20, 6, "#2e2a48"), 2);
    part("#2a140c", () => { rect(54, 84 + b, 10, 11, grad(54, 0, 64, 0, leather)); oval(59, 84 + b, 5, 3, leather[1]); });
    line(56, 86 + b, 56, 93 + b, leather[0]);
    part("#3c6080", () => poly([[86, 92 + b], [99, 73 + b], [108, 99 + b]], (x, y) => ((x + y) % 13 < 3 ? "#ffffff" : y < 86 + b ? "#e4fbff" : "#c4eef8")), 2);
    line(50, 110 + b, 127, 111 + b, "#ffffff", 5);
    line(52, 115 + b, 122, 116 + b, "#e8545c", 3);
    line(52, 114 + b, 122, 115 + b, "#ff9498");
    part("#3c4060", () => oval(136, 115 + b, 4, 3, chrome[1]), 1);
    for (const x of [62, 76, 90, 104]) { px(x, 104 + b, "#ffffff"); px(x + 1, 105 + b, blue[5]); }
    arc(73, 130, 18, 18, Math.PI * 1.05, Math.PI * 1.95, "#141020", 5);
    wheel(73, 130, 15, a + 2);
    arc(73, 130, 19, 19, Math.PI * 1.14, Math.PI * 1.86, "#102c48", 6);
    arc(73, 130, 19, 19, Math.PI * 1.16, Math.PI * 1.84, blue[2], 4);
    arc(73, 129, 20, 20, Math.PI * 1.25, Math.PI * 1.6, blue[0]);
    for (let k = 0; k < 3; k++) {
      const x = 134 - ((t + k * 8) % 24) * 4.8;
      line(x, 148, x + 12, 148, "#8c94b4", 2);
      line(x + 3, 148, x + 8, 148, "#c4cce0");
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
return vintage_sidecar_scooter_hi;
},
function(){
const skill_cooldown_clock_hi = (() => {
// Pixel Grove s1 6201-6225　#6208 回転する技能待機マーク　12fps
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
    const flash = t >= 36 && t < 45, hot = t >= 36 && t < 40;
    const fr = hot ? ["#b8d4ff", "#d8e8ff", "#f0f8ff", "#ffffff"] : flash ? ["#5c7cc0", "#8caae4", "#c4d8fc", "#f0f6ff"] : ["#1c1a34", "#34314f", "#524f78", "#7c789f", "#aca8cc"];
    part(flash ? "#2a5ab8" : "#0c0818", () => { oval(82, 82, 66, 66, grad(128, 128, 36, 36, fr)); }, 3);
    arc(82, 82, 63, 63, Math.PI * 1.02, Math.PI * 1.48, flash ? "#ffffff" : "#d4d0ec", 2);
    arc(82, 82, 63, 63, 0.05, Math.PI * 0.5, flash ? "#5c7cc0" : "#141228", 2);
    oval(82, 82, 55, 55, grad(46, 46, 118, 118, flash ? ["#3c5ca0", "#8caae4", "#e8f2ff"] : ["#0c0a1c", "#282544", "#6c689c"]));
    oval(82, 82, 50, 50, (x, y) => {
      const a = (Math.atan2(x - 82, -(y - 82)) / TAU + 1) % 1;
      const d = Math.hypot(x - 82, y - 82);
      if (a <= prog && t < 45) {
        if (flash && hot) return pick(["#ffffff", "#eef9ff", "#cceaff", "#9cd4ff"], d / 50 * 4 + bay(x, y) - 0.5);
        if (prog < 1 && prog - a < 0.012) return "#ffffff";
        const trail_ = prog < 1 ? Math.max(0, 1 - (prog - a) * 7) : 0;
        const ring = Math.abs(d - 33) < 0.8 || Math.abs(d - 44) < 0.6;
        return pick(["#c8faff", "#8ce4ff", "#58c4ff", "#3c9cf8", "#2c78e4", "#2458c4", "#1c4098"], d / 50 * 6 - trail_ * 3 + (ring ? -1.5 : 0) + bay(x, y) - 0.5);
      }
      const ring = Math.abs(d - 33) < 0.8 || Math.abs(d - 44) < 0.6;
      return pick(["#3c3664", "#322d56", "#2a2548", "#211d3a", "#1a1630"], d / 50 * 5 + (ring ? -1.6 : 0) + bay(x, y) - 0.5);
    });
    arc(82, 82, 51, 51, 0, TAU, "#0c0818", 2);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, x = 82 + Math.cos(a) * 60.5, y = 82 + Math.sin(a) * 60.5;
      part(flash ? "#3c5ca0" : "#0c0818", () => oval(x, y, 3.5, 3.5, ball(x - 1, y - 1, 5, 5, flash ? ["#6c94dc", "#a8c8f8", "#ffffff"] : ["#2c2848", "#6c689c", "#c4c0e4"])), 1);
      px(x - 1, y - 1, "#ffffff");
    }
    for (let k = 0; k < 48; k++) {
      const a = k * TAU / 48;
      if (k % 6) line(82 + Math.cos(a) * 52, 82 + Math.sin(a) * 52, 82 + Math.cos(a) * 54, 82 + Math.sin(a) * 54, flash ? "#3c5ca0" : "#8884b0");
    }
    if (prog > 0 && prog < 1) {
      const a = prog * TAU - TAU / 4;
      line(82, 82, 82 + Math.cos(a) * 49, 82 + Math.sin(a) * 49, "#8ce4ff", 4);
      line(82, 82, 82 + Math.cos(a) * 49, 82 + Math.sin(a) * 49, "#ffffff", 2);
      spark(82 + Math.cos(a) * 49, 82 + Math.sin(a) * 49, 7, "#a8ecff", "#ffffff");
    }
    line(82, 80, 82, 34, "#2c78e4", 4);
    line(82, 80, 82, 34, "#c8faff", 2);
    part("#0c0818", () => poly([[82, 66], [98, 82], [82, 98], [66, 82]], "#a8a4cc"), 3);
    poly([[82, 69], [82, 82], [69, 82]], "#ffffff");
    poly([[82, 69], [95, 82], [82, 82]], "#d4d0ec");
    poly([[95, 82], [82, 95], [82, 82]], "#6c689c");
    poly([[69, 82], [82, 82], [82, 95]], "#9c98c0");
    part("#1c2868", () => poly([[82, 75], [89, 82], [82, 89], [75, 82]], flash ? "#ffffff" : "#3c9cf8"), 1);
    poly([[82, 77], [82, 82], [77, 82]], "#c8faff");
    if (!flash) arc(82, 82, 45, 45, Math.PI * 1.12, Math.PI * 1.3, (x, y) => bay(x, y) < 0.5 ? "#7c78ac" : null, 3);
    if (flash) {
      const d = t - 36;
      for (const [x, y, s] of [[26, 28, 0], [139, 35, 2], [135, 136, 1], [28, 131, 3]]) {
        const r = Math.max(3, 12 - 2 * Math.abs(d - 3 - s / 2) | 0);
        spark(x, y, r, "#5ca8ff", "#ffffff");
        spark(x, y, r >> 1, "#ffffff", "#ffffff");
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
return skill_cooldown_clock_hi;
},
function(){
const stilt_fishing_hut_hi = (() => {
// Pixel Grove s1 6201-6225　#6209 干潟の高床式釣り小屋　12fps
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
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => pick(cs, ((x - cx) / rx * 0.5 + 0.5) * cs.length + (bay(x, y) - 0.5) * d);
}
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  const wood = ["#fcd49c", "#e4ac6c", "#c48448", "#a06030", "#7c4424", "#582c1a", "#3a1c12"];
  const tin = ["#d0f4ff", "#94dcff", "#60baf4", "#3c94dc", "#2a70bc", "#1c5094", "#14386c"];
  const plank = (base, vertical) => (x, y) => {
    const s = Math.sin((vertical ? y : x) * 0.37 + Math.sin((vertical ? x : y) * 1.9) * 2);
    return pick(wood, base + (s > 0.85 ? 1 : 0) + bay(x, y) - 0.5);
  };
  const base = bake(() => {
    for (const x of [31, 53, 81, 103]) {
      part("#241008", () => rect(x, 102, 7, 40, bands(x + 3, 3.5, [wood[2], wood[3], wood[4], wood[5]])));
      for (let y = 108; y < 140; y += 11) { line(x + 1, y, x + 4, y + 2, wood[6]); px(x + 1, y + 4, wood[1]); }
      rect(x, 132, 7, 7, (u, v) => bay(u, v) < 0.5 ? "#4c7448" : null);
    }
    part("#241008", () => {
      line(37, 110, 55, 130, wood[3], 4);
      line(86, 130, 104, 110, wood[3], 4);
      rect(59, 119, 23, 5, wood[2]);
    });
    for (const x of [38, 54, 87, 103]) px(x, x < 45 || x > 100 ? 111 : 129, wood[0]);
    part("#241008", () => rect(29, 57, 75, 41, plank(2.6, true)), 2);
    for (let x = 36; x < 103; x += 9) { line(x, 59, x, 97, wood[5]); line(x + 1, 59, x + 1, 97, wood[1]); px(x - 4, 66, wood[5]); px(x - 3, 91, wood[5]); }
    rect(29, 57, 75, 6, (x, y) => bay(x, y) < 0.75 - (y - 57) * 0.1 ? wood[6] : null);
    part("#241008", () => rect(38, 69, 22, 20, wood[1]), 2);
    rect(41, 72, 16, 14, grad(41, 72, 57, 86, ["#fff4b0", "#ffd860", "#f0a838", "#c87420"]));
    rect(48, 72, 2, 14, wood[5]);
    rect(41, 78, 16, 2, wood[5]);
    line(43, 76, 46, 73, "#ffffff");
    part("#241008", () => rect(35, 89, 28, 4, wood[0]));
    part("#241008", () => rect(71, 67, 22, 31, plank(4.2, false)), 2);
    rect(73, 69, 18, 1, wood[2]);
    for (const x of [79, 85]) rect(x, 69, 1, 29, wood[6]);
    rect(71, 73, 8, 2, "#8c94b4");
    rect(71, 90, 8, 2, "#8c94b4");
    part("#5c3408", () => oval(87, 84, 2, 2, "#ffd850"), 1);
    part("#241008", () => {
      rect(21, 96, 98, 7, plank(0.8, false));
      rect(21, 103, 98, 4, wood[4]);
    }, 2);
    for (let x = 33; x < 118; x += 14) { line(x, 96, x, 102, wood[4]); px(x - 3, 99, wood[5]); px(x + 3, 99, wood[5]); }
    line(22, 96, 117, 96, wood[0]);
    part("#082048", () => {
      poly([[39, 26], [93, 26], [117, 58], [15, 58]], (x, y) => {
        const u = (x - 66) / (27 + (y - 26) * 0.75);
        const k = ((u * 9 + 100) % 1 + 1) % 1;
        const tn = k < 0.22 ? 0.5 : k < 0.5 ? 1.8 : k < 0.75 ? 3 : 4.4;
        return pick(tin, tn + (y - 26) / 32 - 0.5 + u * 0.6 + bay(x, y) - 0.5);
      });
    }, 3);
    line(17, 57, 115, 57, tin[6], 2);
    for (let x = 19; x < 116; x += 8) oval(x, 59, 2.5, 1.5, tin[4]);
    line(17, 44, 115, 44, (x, y) => bay(x, y) < 0.5 ? tin[5] : null);
    for (const [x, y] of [[48, 36], [78, 48], [90, 33]]) { oval(x, y, 3, 2, "#a86c48"); px(x, y + 3, "#8c5438"); }
    part("#082048", () => rect(37, 23, 59, 5, grad(0, 23, 0, 28, [tin[1], tin[3], tin[5]])), 2);
    part("#141020", () => {
      rect(78, 12, 10, 12, bands(83, 5, ["#d4d0ec", "#a8a4c8", "#7c789c", "#54506c"]));
      rect(76, 9, 14, 4, "#c4c0dc");
    });
    part("#241008", () => oval(110, 90, 6, 6, wood[2]), 1);
    oval(110, 90, 3, 3, wood[5]);
    rect(105, 92, 11, 5, "#d8dcec");
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const dip = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 9, 11, 9, 3, -2, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const fy = 126 + dip + (dip ? 0 : Math.round(Math.sin(a * 2) * 1.5));
    part("#241008", () => trail([[105, 93], [124, 66], [143, 47]], wood[2], 3));
    trail([[105, 92], [124, 65], [143, 46]], wood[0]);
    for (const [x, y] of [[121, 70], [133, 57], [143, 47]]) oval(x, y, 1.5, 1.5, "#d8dcec");
    line(143, 48, 138, fy - 8, "#7884ac");
    part("#501028", () => {
      oval(138, fy, 5, 7, (x, y) => y < fy ? "#ee3a42" : "#f4f6ff");
      rect(137, fy - 11, 2, 5, "#ee3a42");
    }, 2);
    px(135, fy - 4, "#ffb0a8");
    px(135, fy - 3, "#ffb0a8");
    part("#0c2860", () => {
      for (let x = 13; x < 151; x++) {
        const top = 134 + Math.round(Math.sin(x * 0.14 + a * 2) * 2.5);
        const bot = 151 - (x < 18 || x > 145 ? 6 : x < 24 || x > 139 ? 3 : 0);
        for (let y = top; y < bot; y++) {
          const d = y - top;
          let c = pick(["#8cdcfc", "#60c0f0", "#42a2e0", "#2e84c8", "#2068ac", "#164c8c"], d / 17 * 6 + bay(x, y) - 0.5);
          const s = Math.sin(x * 0.2 + a * 2 * (d > 9 ? -1 : 1));
          if (d < 1) c = "#f0fcff";
          else if (Math.abs(d - 6 - s * 2) < 1 && s > -0.4) c = "#b8ecff";
          else if (Math.abs(d - 11 - s * 1.5) < 0.8 && s < 0) c = "#7cd0fc";
          px(x, y, c);
        }
      }
    });
    for (const x of [34, 56, 84, 106]) { line(x - 7, 137, x + 7, 137, "#e4faff"); line(x - 2, 142, x + 2, 144, "#80502c"); line(x + 2, 146, x - 1, 148, "#6c4028"); }
    if (t >= 14 && t < 26) {
      const r = 8 + (t - 14) * 0.6;
      arc(138, 137, r, r * 0.35, 0, TAU, "#ffffff", 2);
      arc(138, 137, r * 0.55, r * 0.2, 0, TAU, "#b8ecff");
      if (t < 20) for (const s of [-1, 1]) part("#2c78c0", () => oval(138 + s * (5 + (t - 14) * 1.3), 122 - (t < 17 ? t - 14 : 19 - t) * 2, 1.5, 2, "#e4faff"), 1);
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
return stilt_fishing_hut_hi;
},
function(){
const sunstone_mace_hi = (() => {
// Pixel Grove s1 6201-6225　#6210 太陽石の黄金メイス　12fps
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

const paint = (() => {
  const gold = ["#5c2c08", "#8c4c0c", "#bc7414", "#e4a420", "#ffcc40", "#ffe888", "#fffad0"];
  const brass = ["#4a2408", "#7c4810", "#a8701c", "#d09c30", "#f0c858", "#fff0a8"];
  const base = bake(() => {
    part("#2c1004", () => line(42, 124, 92, 74, grad(58, 100, 68, 110, brass), 11), 2);
    line(38, 122, 88, 72, brass[5]);
    line(45, 128, 95, 78, brass[1], 2);
    part("#24080c", () => line(45, 121, 66, 100, "#8a3c30", 16), 2);
    for (let k = 0; k < 6; k++) {
      line(40 + k * 4.2, 112 - k * 4.2, 54 + k * 4.2, 126 - k * 4.2, "#c06848", 2);
      line(42 + k * 4.2, 110 - k * 4.2, 56 + k * 4.2, 124 - k * 4.2, "#5c201c");
      px(46 + k * 4.2, 117 - k * 4.2, "#f0a878");
    }
    for (const [x, y] of [[42, 124], [68, 98]]) part("#2c1004", () => line(x - 6, y - 6, x + 6, y + 6, grad(x - 6, y - 6, x + 6, y + 6, brass), 5), 1);
    part("#2c1004", () => oval(35, 131, 11, 11, ball(31, 127, 15, 15, brass)), 2);
    part("#5c1404", () => oval(35, 131, 4, 4, ball(33, 129, 6, 6, ["#c8321a", "#ff7a28", "#ffc860"])), 1);
    px(31, 126, "#ffffff");
    part("#2c1004", () => line(77, 77, 91, 91, grad(80, 88, 88, 80, brass), 9), 2);
    part("#3c1804", () => {
      for (let k = 0; k < 8; k++) {
        const q = turn(104, 60, k * TAU / 8 - TAU / 4 + 0.15);
        poly([q(20, -12), q(45, 0), q(20, 0)], k < 2 || k > 4 ? gold[5] : gold[4]);
        poly([q(20, 0), q(45, 0), q(20, 12)], k < 2 || k > 4 ? gold[3] : gold[2]);
        line(...q(22, 0), ...q(43, 0), gold[6]);
        line(...q(22, -9), ...q(36, -3), gold[6]);
      }
    }, 2);
    for (let k = 0; k < 8; k++) {
      const q = turn(104, 60, k * TAU / 8 + TAU / 16 - TAU / 4 + 0.15);
      part("#3c1804", () => poly([q(22, -6), q(34, 0), q(22, 6)], gold[3]), 1);
    }
    part("#3c1804", () => oval(104, 60, 27, 27, ball(97, 53, 38, 38, gold)), 2);
    arc(104, 60, 20, 20, 0, TAU, gold[1], 2);
    arc(104, 60, 24, 24, Math.PI * 1.05, Math.PI * 1.6, gold[6]);
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.13, x = 104 + Math.cos(a) * 23, y = 60 + Math.sin(a) * 23;
      oval(x, y, 1.5, 1.5, gold[1]);
      px(x - 1, y - 1, gold[6]);
    }
  });
  return f => {
    stamp(base);
    const t = f % 24, a = t * TAU / 24, pv = 0.5 + 0.5 * Math.sin(a);
    const gem = ["#8c1408", "#c42c10", "#ec5418", "#ff8420", "#ffac30", "#ffd454", "#fff098"];
    part("#5c1004", () => {
      oval(104, 60, 17, 17, (x, y) => {
        const d = Math.hypot(x - 99, y - 55) / 23;
        return pick(gem, 6.4 - d * (7.5 - pv * 3) + bay(x, y) - 0.5);
      });
    }, 2);
    for (const [p, q, c] of [[[104, 45], [116, 56], "#ffd454"], [[116, 56], [112, 71], "#c42c10"], [[112, 71], [96, 72], "#ff8420"], [[96, 72], [91, 57], "#c42c10"], [[91, 57], [104, 45], "#fff098"]]) line(...p, ...q, c);
    line(93, 55, 101, 48, "#ffffff", 3);
    px(96, 58, "#ffffff");
    oval(111, 68, 2, 1.5, "#ffe0a0");
    if (pv > 0.55) spark(108, 56, pv > 0.85 ? 8 : 5, "#fff098", "#ffffff");
    arc(104, 60, 30 + pv * 2, 30 + pv * 2, Math.PI * 0.2, Math.PI * 0.45, (x, y) => bay(x, y) < pv * 0.6 ? "#ffac30" : null, 2);
    for (let k = 0; k < 14; k++) {
      const p = ((t + k * 5) % 24) / 24;
      const an = k * 2.4 + p * 1.5, r = 40 + p * 15;
      const x = 104 + Math.cos(an) * r, y = 64 + Math.sin(an) * r * 0.9 - p * 12;
      if (y < 14 || x > 149) continue;
      if (p < 0.5) spark(x, y, k % 3 ? 2 : 4, "#ffac20", "#fff8c0");
      else { rect(x, y, 2, 2, "#e89810"); px(x, y, "#ffe070"); }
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
return sunstone_mace_hi;
}
]);
