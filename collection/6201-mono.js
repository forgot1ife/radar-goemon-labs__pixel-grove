window.pixelBatch("6201-mono",[
function(){
const kayak_slalom_gate_mono = (() => {
// Pixel Grove s1 6201-6225　#6201 カヌーの激流ゲート通過　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
function mball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(1, (-0.45 * u - 0.6 * v + 0.65 * z) * 1.2));
    return bay(x, y) < hi - (hi - lo) * l ? BK : WH;
  };
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function mbands(cx, rx, lo = 0) {
  return (x, y) => {
    const u = (x - cx) / rx;
    const d = u < -0.75 ? lo + 0.3 : u < -0.45 ? 0 : u < 0.25 ? lo + 0.12 : u < 0.65 ? 0.45 : 0.75;
    return bay(x, y) < d ? BK : WH;
  };
}

const paint = (() => {
  function pole(x, len, sway) {
    line(x, 19, x + sway, 28, BK, 2);
    ink(() => {
      for (let y = 27; y < len; y++) {
        const dx = Math.round(sway * (y - 19) / (len - 19));
        const dark = ((y - 27) / 11 | 0) % 2 === 0;
        for (let i = -5; i <= 5; i++) {
          px(x + dx + i, y, dark ? (i === -3 || i === -2 ? WH : BK) : (i > 2 || (i > 0 && y % 2) ? BK : WH));
        }
      }
      rect(x + sway - 6, len, 13, 3, BK);
    });
  }
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const bob = Math.round(2 * Math.sin(2 * a)), dx = Math.round(4 * Math.sin(a));
    ink(() => { rect(24, 15, 108, 5, hatch(4, -1, 2)); });
    pole(35, 82, Math.round(2 * Math.sin(a + 1)));
    const P = turn(76 + dx, 78 + bob, 0.52 * Math.sin(a));
    const cx = 76 + dx;
    ink(() => {
      poly([[cx - 11, 68 + bob], [cx + 11, 68 + bob], [cx + 16, 99 + bob], [cx - 16, 99 + bob]], mbands(cx, 16, 0.1));
      rect(cx - 2, 70 + bob, 4, 27, BK);
      for (const y of [76, 84]) { rect(cx - 13, y + bob, 10, 3, BK); rect(cx + 4, y + bob, 10, 3, BK); }
      rect(cx - 15, 93 + bob, 31, 5, BK);
    });
    ink(() => {
      oval(cx, 53 + bob, 13, 14, mball(cx - 2, 50 + bob, 20, 20, 0, 0.4));
    });
    ink(() => {
      oval(cx, 44 + bob, 17, 12, (x, y) => y > 46 + bob ? BK : mball(cx, 44 + bob, 17, 12, 0.35, 1)(x, y));
      rect(cx - 17, 46 + bob, 35, 4, BK);
    });
    arc(cx, 44 + bob, 13, 8, Math.PI * 1.1, Math.PI * 1.4, WH, 2);
    for (const x of [-7, 4, 11]) rect(cx + x - 2, 37 + bob, 2, 6, WH);
    for (const s of [-6, 6]) { oval(cx + s, 56 + bob, 2, 2.5, BK); px(cx + s - 1, 55 + bob, WH); line(cx + s - 3, 51 + bob, cx + s + 2, 51 + bob, BK); }
    arc(cx, 60 + bob, 4, 3, 0.2, Math.PI - 0.2, BK);
    ink(() => {
      line(...P(-46, 0), ...P(46, 0), WH, 4);
    });
    line(...P(-40, 1), ...P(40, 1), BK);
    for (const s of [-1, 1]) {
      const Q = (u, v) => P(s * u, v);
      ink(() => {
        poly([Q(39, -6), Q(54, -11), Q(63, -4), Q(59, 8), Q(41, 5)], hatch(5, s, 2));
      });
      line(...Q(41, -1), ...Q(59, -3), BK, 2);
      line(...Q(44, -5), ...Q(56, -8), WH, 2);
      const [hx, hy] = P(s * 18, 0);
      ink(() => oval(hx, hy, 5, 5, mball(hx - 1, hy - 1, 7, 7, 0, 0.5)));
      line(hx - 2, hy - 2, hx - 2, hy + 3, BK);
      line(hx + 1, hy - 2, hx + 1, hy + 3, BK);
    }
    ink(() => {
      poly([[18 + dx, 93 + bob], [42 + dx, 97 + bob], [112 + dx, 97 + bob], [137 + dx, 91 + bob], [123 + dx, 111 + bob], [103 + dx, 118 + bob], [49 + dx, 118 + bob], [29 + dx, 111 + bob]], WH);
      line(27 + dx, 106 + bob, 126 + dx, 104 + bob, BK, 5);
      line(31 + dx, 106 + bob, 122 + dx, 104 + bob, WH);
      poly([[31 + dx, 110 + bob], [122 + dx, 109 + bob], [106 + dx, 118 + bob], [48 + dx, 118 + bob]], hatch(4, 1, 2));
      rect(56 + dx, 96 + bob, 42, 4, BK);
    });
    line(30 + dx, 99 + bob, 52 + dx, 101 + bob, BK);
    for (let k = 0; k < 4; k++) rect(36 + dx + k * 4, 100 + bob, 2, 3, BK);
    pole(121, 92, Math.round(2 * Math.sin(a + 3)));
    ink(() => {
      for (let x = 17; x < 140; x++) {
        const top = 114 + Math.round(4 * Math.sin(x * 0.17 + a * 2) + 2 * Math.sin(x * 0.08 - a));
        const bot = 138 - (x < 24 || x > 132 ? 6 : 0);
        for (let y = top; y < bot; y++) {
          const d = y - top;
          const s1 = Math.sin(x * 0.2 - a * 2 + (d > 14 ? 2.5 : 0));
          const stripe = Math.abs(d - 9 - s1 * 2.5) < 1.6 || Math.abs(d - 17 - s1 * 2) < 2.2;
          px(x, y, d > 3 && stripe ? BK : d > 19 ? hatch(3, 1, 2)(x, y) : WH);
        }
      }
    });
    for (let k = 0; k < 8; k++) {
      const p = ((t + k * 3) % 12) / 12, s = k % 2 ? 1 : -1;
      const x = 78 + s * (44 + p * 16) + (k % 3) * 4, y = 111 - 22 * Math.sin(p * Math.PI) + (k % 3) * 3;
      if (p < 0.65) ink(() => oval(x, y, p < 0.35 ? 2 : 1, p < 0.35 ? 2 : 1, WH), 1);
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
return kayak_slalom_gate_mono;
},
function(){
const pressed_flower_frame_mono = (() => {
// Pixel Grove s1 6201-6225　#6202 押し花の木枠額縁　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  function bloom(x, y, r, rot, dense) {
    ink(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - TAU / 4 + rot;
        oval(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, r * 0.72, WH);
      }
    });
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - TAU / 4 + rot, cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
      oval(cx, cy, r * 0.62, r * 0.62, (u, v) => {
        const d = Math.hypot(u - x, v - y);
        return bay(u, v) < dense - (d - r * 0.4) / (r * 1.5) * dense ? BK : null;
      });
      line(x, y, x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35, BK);
      arc(cx, cy, r * 0.72, r * 0.72, a - 1.1, a + 1.1, BK);
    }
    ink(() => oval(x, y, 3, 3, WH), 1);
    px(x, y, BK);
    px(x + 1, y + 1, BK);
  }
  const base = bake(() => {
    ink(() => {
      poly([[18, 16], [138, 16], [120, 34], [36, 34]], WH);
      poly([[18, 16], [36, 34], [36, 122], [18, 140]], tone(0.2));
      poly([[138, 16], [138, 140], [120, 122], [120, 34]], hatch(4, 1, 2));
      poly([[18, 140], [36, 122], [120, 122], [138, 140]], hatch(3, -1, 2));
    }, 3);
    for (const [x0, y0, x1, y1] of [[18, 16, 36, 34], [138, 16, 120, 34], [18, 140, 36, 122], [138, 140, 120, 122]]) line(x0, y0, x1, y1, BK, 3);
    for (let k = 0; k < 7; k++) {
      const x = 34 + k * 13;
      arc(x + 6, 23 + (k % 3) * 2, 7, 2, 0, Math.PI, BK);
      line(x - 4, 19 + (k % 2) * 3, x + 6, 19 + (k % 2) * 3, BK);
      line(23 + (k % 3) * 4, 38 + k * 12, 23 + (k % 3) * 4, 47 + k * 12, BK);
      line(124 + (k % 2) * 5, 34 + k * 13, 124 + (k % 2) * 5, 42 + k * 13, WH);
      line(x, 129 + (k % 2) * 5, x + 8, 129 + (k % 2) * 5, WH);
    }
    for (const [a, b, c, d] of [[24, 16, 132, 16], [18, 22, 18, 134]]) line(a + 3, b + 3, c + (a === 24 ? -3 : 3), d + (a === 24 ? 3 : -3), BK);
    rect(36, 34, 85, 89, BK);
    rect(39, 37, 79, 83, WH);
    rect(39, 37, 79, 3, hatch(3, 1, 1));
    rect(39, 37, 3, 83, hatch(3, 1, 1));
    trail([[72, 116], [75, 92], [81, 68], [83, 44]], BK, 4);
    trail([[72, 115], [75, 92], [81, 68], [83, 45]], WH);
    trail([[75, 94], [59, 80]], BK, 2);
    trail([[80, 74], [97, 62]], BK, 2);
    for (const [x, y, rx, ry, s] of [[61, 105, 11, 5, -1], [86, 98, 12, 5, 1], [93, 80, 9, 4, 1]]) {
      ink(() => oval(x, y, rx, ry, hatch(4, s, 2)));
      line(x - rx + 1, y, x + rx - 1, y, WH, 2);
      line(x - rx + 1, y, x + rx - 1, y, BK);
    }
    bloom(83, 46, 7, 0, 0.75);
    bloom(68, 60, 8, 0.3, 0.55);
    bloom(98, 58, 7, -0.2, 0.9);
    bloom(55, 79, 7, 0.5, 0.75);
    bloom(87, 72, 6, 0.1, 0.45);
    for (const [x, y] of [[52, 101], [100, 100], [92, 111], [52, 52]]) {
      ink(() => { for (const [a, b] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) oval(x + a, y + b, 3, 3, WH); }, 1);
      oval(x, y, 2, 2, BK);
      px(x, y, WH);
      for (const [a, b] of [[-5, 0], [5, 0], [0, -5], [0, 5]]) px(x + a, y + b, BK);
    }
  });
  return f => {
    stamp(base);
    const t = f % 36, s = 50 + t * 9;
    rect(42, 40, 76, 80, (x, y) => {
      const d = x + y - s;
      if (d >= 0 && d < 12) return d === 0 || d === 11 ? (y % 3 ? BK : null) : WH;
      return d >= 17 && d < 20 ? (d === 18 ? WH : y % 3 ? BK : WH) : null;
    });
    line(45, 55, 57, 43, BK, 2);
    line(45, 62, 49, 58, BK, 2);
    const q = (t + 30) % 36;
    if (q < 10) star(118, 25, q < 3 ? 4 : q < 7 ? 9 : 6);
    if (t > 12 && t < 22) star(39, 120, t < 15 || t > 19 ? 3 : 6);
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
return pressed_flower_frame_mono;
},
function(){
const celesta_keyboard_mono = (() => {
// Pixel Grove s1 6201-6225　#6203 鐘の音のチェレスタ　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}
function mbands(cx, rx, lo = 0) {
  return (x, y) => {
    const u = (x - cx) / rx;
    const d = u < -0.75 ? lo + 0.3 : u < -0.45 ? 0 : u < 0.25 ? lo + 0.12 : u < 0.65 ? 0.45 : 0.75;
    return bay(x, y) < d ? BK : WH;
  };
}

const paint = (() => {
  const order = [2, 5, 7, 4];
  const base = bake(() => {
    ink(() => {
      rect(26, 119, 13, 22, mbands(32, 6, 0.3));
      rect(117, 119, 13, 22, hatch(3, 1, 2));
      rect(37, 126, 82, 6, hatch(4, -1, 2));
      rect(24, 139, 17, 4, BK);
      rect(115, 139, 17, 4, BK);
    });
    ink(() => {
      rect(22, 66, 113, 39, (x, y) => (y % 7 === 0 && (x + y * 3) % 23 > 6) || (x > 112 && (x + y) % 3 === 0) ? BK : bay(x, y) < 0.62 ? BK : WH);
      rect(18, 104, 121, 16, hatch(5, 1, 3));
    });
    ink(() => {
      poly([[26, 52], [130, 52], [142, 66], [14, 66]], WH);
      rect(14, 66, 129, 6, hatch(3, 1, 2));
    });
    for (let k = 0; k < 6; k++) line(30 + k * 17, 55 + (k % 3) * 3, 43 + k * 17, 55 + (k % 3) * 3, BK);
    line(20, 63, 136, 63, BK);
    for (const x of [30, 85]) {
      rect(x, 76, 42, 23, BK);
      rect(x + 2, 78, 38, 19, WH);
      rect(x + 4, 80, 34, 17, BK);
      arc(x + 21, 97, 15, 15, Math.PI, TAU, WH, 2);
      arc(x + 21, 97, 8, 8, Math.PI, TAU, WH);
      for (let k = -2; k <= 2; k++) line(x + 21, 96, x + 21 + Math.sin(k * 0.6) * 15, 97 - Math.cos(k * 0.6) * 15, WH);
    }
    ink(() => oval(78, 86, 4, 4, WH), 2);
    px(77, 85, BK);
    px(78, 86, BK);
    for (let x = 26; x < 132; x += 8) rect(x, 112, 3, 3, WH);
    rect(18, 117, 121, 2, WH);
  });
  return f => {
    stamp(base);
    const t = f % 32, beat = t / 8 | 0, age = t % 8, key = order[beat];
    rect(21, 99, 115, 19, BK);
    for (let i = 0; i < 10; i++) {
      const down = i === key && age < 4 ? (age < 1 || age > 2 ? 2 : 4) : 0;
      const x = 24 + i * 11;
      rect(x, 99 + down, 9, 16, WH);
      if (down) rect(x + 1, 103 + down, 7, 10, hatch(3, 1, 1));
      rect(x, 112 + down, 9, 1, BK);
    }
    for (const i of [0, 1, 3, 4, 5, 7, 8]) { rect(31 + i * 11, 99, 7, 10, BK); rect(32 + i * 11, 100, 1, 7, WH); }
    for (let k = 0; k < 4; k++) {
      const a = (t - k * 8 + 32) % 32;
      if (a >= 22) continue;
      const x = 28 + order[k] * 11 + Math.round(4 * Math.sin(a * 0.45 + k)), y = 47 - a * 1.6;
      const r = a < 2 ? 3 : a < 12 ? 7 : a < 17 ? 5 : 3;
      star(x, y, r);
      if (a > 3) { ink(() => oval(x + 9, y + 8, 1, 1, WH), 1); }
      if (a > 7) rect(x - 8, y + 13, 3, 3, BK);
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
return celesta_keyboard_mono;
},
function(){
const pressed_indigo_cake_mono = (() => {
// Pixel Grove s1 6201-6225　#6204 すくもの藍染め塊　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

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
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}
function hash(x, y) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const paint = (() => {
  const blobs = [[41, 76, 19], [69, 62, 23], [101, 66, 21], [121, 92, 17], [114, 114, 19], [78, 123, 19], [43, 115, 21], [30, 96, 15]];
  const base = bake(() => {
    const tex = (x, y) => {
      const u = (x - 66) / 66, v = (y - 80) / 62;
      const d = Math.max(0.34, Math.min(0.97, 0.55 + u * 0.3 + v * 0.42));
      return bay(x, y) < d ? BK : WH;
    };
    ink(() => {
      oval(78, 94, 54, 44, tex);
      for (const [x, y, r] of blobs) oval(x, y, r, r * 0.85, tex);
    }, 3);
    for (let y = 40; y < 142; y += 4) {
      for (let x = 14; x < 140; x += 4) {
        const h = hash(x, y);
        const i = y * N + x;
        if (!g[i] || !g[i + 3 * N + 3] || h < 0.72) continue;
        if (x + y < 160) { rect(x, y, 2, 2, WH); px(x + 2, y + 2, BK); }
        else { rect(x, y, 3, 2, BK); if (h > 0.93) px(x, y - 1, WH); }
      }
    }
    for (const pts of [[[40, 90], [55, 100], [64, 98], [75, 110], [78, 124]], [[96, 57], [101, 74], [115, 82], [127, 83]], [[66, 62], [72, 72], [68, 82]]]) {
      trail(pts, BK, 3);
      trail(pts.map(([x, y]) => [x + 3, y + 3]), WH);
    }
    for (const [x, y, r] of blobs.slice(0, 3)) arc(x, y, r - 4, r * 0.85 - 4, Math.PI * 1.05, Math.PI * 1.55, WH, 2);
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const gx = 52 + Math.round(7 * Math.sin(a)), gy = 68 - Math.round(4 * Math.sin(a));
    ink(() => { line(gx - 9, gy + 7, gx + 4, gy - 6, WH, 4); oval(gx + 12, gy - 9, 2, 2, WH); }, 1);
    for (let k = 0; k < 16; k++) {
      const p = ((t + k * 9) % 32) / 32;
      const x = 32 + (k * 37) % 92 + Math.round(6 * Math.sin(p * 6 + k)), y = 78 - p * 58 + (k % 4) * 7;
      if (p < 0.35) { oval(x, y, 3, 3, BK); px(x - 1, y - 1, WH); }
      else if (p < 0.7) rect(x, y, 3, 3, BK);
      else rect(x, y, 2, 2, BK);
    }
    if (t > 18 && t < 28) star(104, 96, t < 21 || t > 24 ? 5 : 8);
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
return pressed_indigo_cake_mono;
},
function(){
const folding_laundry_basket_mono = (() => {
// Pixel Grove s1 6201-6225　#6205 折りたたみメッシュ洗濯かご　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}

const paint = (() => {
  return f => {
    const t = f % 36;
    const hs = [1, 1, 1, 1, 1, 1, .95, .8, .62, .45, .33, .28, .26, .26, .26, .26, .26, .28, .26, .3, .55, .9, 1.1, 1.1, 1.08, .98, .93, .95, 1, 1.04, 1.02, 1, 1, 1, 1, 1];
    const H = 76 * hs[t], bot = 124, top = Math.round(bot - H);
    const rx = 46 + Math.round(Math.max(0, 1 - hs[t]) * 13);
    ink(() => {
      oval(78, bot, rx - 2, 16, BK);
      poly([[78 - rx, top], [78 + rx, top], [76 + rx, bot], [80 - rx, bot]], WH);
    }, 3);
    const k = Math.max(0.35, Math.min(1, hs[t]));
    for (let y = top + 4; y < bot + 14; y++) {
      for (let x = 78 - rx + 3; x <= 78 + rx - 3; x++) {
        const edgeY = bot + 13 * Math.sqrt(Math.max(0, 1 - ((x - 78) / rx) ** 2));
        if (y > edgeY) continue;
        const u = Math.asin((x - 78) / rx) * 34, v = (y - top) / k;
        const m = ((Math.round(u + v) % 11) + 11) % 11, n = ((Math.round(u - v) % 11) + 11) % 11;
        const shade = x > 78 + rx * 0.55;
        if (m >= (shade ? 5 : 4) && n >= (shade ? 5 : 4)) px(x, y, BK);
        else if (shade && bay(x, y) < 0.3) px(x, y, BK);
      }
    }
    const mid = Math.round((top + bot) / 2);
    for (const y of H > 36 ? [mid, bot] : [bot]) {
      arc(78, y, rx, 14, 0.02, Math.PI - 0.02, BK, 8);
      arc(78, y - 1, rx - 1, 14, 0.08, Math.PI - 0.08, WH, 3);
    }
    for (const s of [-1, 1]) {
      ink(() => arc(78 + s * (rx - 4), top, 9, 17, Math.PI, TAU, hatch(4, 1, 2), 5));
    }
    ink(() => oval(78, top, rx + 2, 18, WH), 3);
    oval(78, top, rx - 6, 12, BK);
    oval(78, top + 3, rx - 11, 8, hatch(4, -1, 3));
    arc(78, top, rx - 1, 15, 0.2, Math.PI * 0.55, hatch(3, 1, 2), 3);
    if (t >= 21 && t < 28) {
      const d = t - 21;
      for (const [x, y] of [[28, 52], [128, 54], [40, 32], [116, 32]]) {
        const s = x < 78 ? -1 : 1;
        line(x + s * d, y - d, x + s * (d + 7), y - d - 7, BK, 3);
      }
    }
    if (t >= 10 && t < 17) {
      const d = t - 10;
      for (const s of [-1, 1]) ink(() => oval(78 + s * (rx + 6 + d * 0.6), 134 - d, d < 4 ? 4 : 2, d < 4 ? 4 : 2, WH), 1);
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
return folding_laundry_basket_mono;
},
function(){
const bubble_pop_chain_mono = (() => {
// Pixel Grove s1 6201-6225　#6206 連なって弾けるシャボン玉　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  const list = [[50, 99, 28, 0], [103, 94, 30, 7], [85, 53, 19, 22], [39, 55, 14, 14], [117, 51, 16, 29], [78, 113, 14, 18]];
  return f => {
    const t = f % 36;
    for (const [x0, y0, R, lag] of list) {
      const p = ((t + lag + 6) % 36) / 36;
      if (p < 0.72) {
        const r = Math.max(4, Math.round(R * Math.min(1, 0.3 + p * 3.2)));
        const y = y0 + 12 - p * 24, x = x0 + Math.round(3 * Math.sin(p * 9 + lag));
        oval(x, y, r, r, (a, b) => {
          const u = (a - x) / r, v = (b - y) / r, d = Math.hypot(u, v);
          if (d > 0.93) return BK;
          if (d > 0.86) return WH;
          const an = Math.atan2(v, u) / TAU + 1 + p * 2;
          if (d > 0.68) {
            const band = Math.floor(an * 9) % 3;
            return band === 0 ? hatch(3, 1, 1)(a, b) : band === 1 ? (bay(a, b) < 0.4 ? BK : WH) : WH;
          }
          return u + v > 0.45 && d > 0.5 && bay(a, b) < 0.25 ? BK : null;
        });
        arc(x, y, r * 0.68, r * 0.68, 0, TAU, (a, b) => bay(a, b) < 0.25 ? BK : null);
        arc(x, y, r * 0.55, r * 0.55, Math.PI * 1.08, Math.PI * 1.45, BK, r > 12 ? 4 : 3);
        arc(x, y, r * 0.55, r * 0.55, Math.PI * 1.1, Math.PI * 1.43, WH, r > 12 ? 2 : 1);
        ink(() => oval(x + r * 0.36, y + r * 0.42, 2, 2, WH), 1);
      } else {
        const q = (p - 0.72) / 0.28, y = y0 + 12 - 0.72 * 24, x = x0 + Math.round(3 * Math.sin(0.72 * 9 + lag));
        const r = R * (0.92 + q * 0.3);
        if (q < 0.25) star(x, y, Math.max(4, R >> 1));
        for (let k = 0; k < 12; k++) {
          const a = k * TAU / 12 + lag;
          const u = x + Math.cos(a) * r, v = y + Math.sin(a) * r + q * q * 8;
          if (q < 0.6) {
            const s = k % 2 ? 3 : 2;
            ink(() => oval(u, v, s, s, WH), 1);
            line(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, BK);
          } else rect(u - 1, v - 1, 2, 2, BK);
        }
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
return bubble_pop_chain_mono;
},
function(){
const vintage_sidecar_scooter_mono = (() => {
// Pixel Grove s1 6201-6225　#6207 サイドカー付きレトロスクーター　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function mball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(1, (-0.45 * u - 0.6 * v + 0.65 * z) * 1.2));
    return bay(x, y) < hi - (hi - lo) * l ? BK : WH;
  };
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}

const paint = (() => {
  function wheel(x, y, r, a) {
    ink(() => oval(x, y, r, r, BK));
    arc(x, y, r - 3, r - 3, Math.PI * 0.9, Math.PI * 1.6, WH);
    oval(x, y, r - 6, r - 6, WH);
    for (let k = 0; k < 5; k++) {
      const c = Math.cos(a * 0.6 + k * TAU / 5) * (r - 6), s = Math.sin(a * 0.6 + k * TAU / 5) * (r - 6);
      line(x, y, x + c, y + s, BK, 2);
    }
    arc(x, y, r - 7, r - 7, 0, TAU, BK);
    ink(() => oval(x, y, 3, 3, WH), 1);
    px(x, y, BK);
  }
  return f => {
    const t = f % 24, a = t * TAU / 12, b = t % 6 < 3 ? 0 : 2;
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const x = 23 - p * 6, y = 83 - p * 26 + k * 2;
      ink(() => oval(x, y, p < 0.5 ? 4 : 2, p < 0.5 ? 4 : 2, hatch(3, 1, 1)), 1);
    }
    wheel(33, 93, 18, a);
    wheel(121, 93, 18, a + 1);
    ink(() => {
      poly([[99, 39 + b], [112, 37 + b], [121, 78 + b], [112, 95 + b], [53, 97 + b], [53, 86 + b], [101, 82 + b]], (x, y) => x > 112 ? hatch(3, 1, 2)(x, y) : y > 90 + b ? tone(0.5)(x, y) : WH);
      line(108, 37 + b, 103, 25 + b, BK, 4);
    });
    line(104, 43 + b, 112, 80 + b, BK);
    ink(() => {
      oval(39, 68 + b, 25, 18, mball(37, 63 + b, 31, 24, 0, 0.75));
      rect(20, 74 + b, 46, 8, hatch(4, 1, 2));
    });
    for (let k = 0; k < 4; k++) line(21 + k * 5, 66 + b, 21 + k * 5, 72 + b, BK, 2);
    ink(() => {
      oval(50, 46 + b, 23, 7, hatch(4, -1, 3));
      rect(34, 40 + b, 32, 4, WH);
    });
    ink(() => {
      rect(88, 20 + b, 28, 7, BK);
      oval(114, 36 + b, 11, 11, mball(111, 33 + b, 15, 15, 0, 0.8));
      arc(121, 93, 23, 23, Math.PI * 1.05, Math.PI * 1.9, tone(0.3), 7);
    });
    rect(90, 22 + b, 10, 1, WH);
    const lit = t % 12 < 8;
    ink(() => oval(125, 36 + b, 7, 7, WH));
    arc(125, 36 + b, 4, 4, 0, TAU, lit ? tone(0.2) : tone(0.6), 2);
    for (const dy of [-12, -4, 4, 12]) line(135, 36 + b + dy * 0.4, lit ? 143 : 139, 36 + b + dy, BK, 2);
    ink(() => {
      poly([[41, 93 + b], [57, 83 + b], [83, 83 + b], [114, 96 + b], [135, 110 + b], [114, 124 + b], [87, 129 + b], [55, 124 + b], [41, 110 + b]], (x, y) => {
        const d = y - b;
        if (d > 118) return hatch(3, 1, 2)(x, y);
        if (d > 112) return tone(0.35)(x, y);
        return WH;
      });
    }, 3);
    ink(() => oval(66, 90 + b, 18, 6, BK), 1);
    ink(() => { rect(52, 80 + b, 9, 10, tone(0.55)); });
    rect(54, 82 + b, 1, 7, WH);
    ink(() => poly([[84, 88 + b], [96, 70 + b], [105, 95 + b]], (x, y) => (x - y) % 9 === 0 ? BK : WH));
    line(48, 105 + b, 122, 105 + b, BK, 5);
    line(52, 105 + b, 116, 105 + b, WH);
    line(50, 112 + b, 118, 112 + b, BK, 2);
    for (const x of [60, 72, 84]) oval(x, 99 + b, 1, 1, BK);
    arc(71, 124, 17, 17, Math.PI * 1.05, Math.PI * 1.95, BK, 5);
    wheel(71, 124, 14, a + 2);
    arc(71, 124, 17, 17, Math.PI * 1.15, Math.PI * 1.85, WH, 4);
    arc(71, 124, 19, 19, Math.PI * 1.13, Math.PI * 1.87, BK, 2);
    for (let k = 0; k < 3; k++) {
      const x = 128 - ((t + k * 8) % 24) * 4.6;
      line(x, 140, x + 11, 140, BK, 2);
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
return vintage_sidecar_scooter_mono;
},
function(){
const skill_cooldown_clock_mono = (() => {
// Pixel Grove s1 6201-6225　#6208 回転する技能待機マーク　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  return f => {
    const t = (f + 24) % 48;
    const prog = t < 36 ? t / 36 : 1;
    const flash = t >= 36 && t < 45, hot = t >= 36 && t < 40;
    const frameInk = flash ? (hot ? WH : tone(0.18)) : (x, y) => bay(x, y) < 0.45 + (x + y - 156) / 190 ? BK : WH;
    ink(() => { oval(78, 78, 63, 63, frameInk); }, 3);
    arc(78, 78, 58, 58, Math.PI * 1.05, Math.PI * 1.5, WH, 2);
    oval(78, 78, 52, 52, BK);
    oval(78, 78, 47, 47, (x, y) => {
      const a = (Math.atan2(x - 78, -(y - 78)) / TAU + 1) % 1;
      const d = Math.hypot(x - 78, y - 78);
      if (a <= prog && t < 45) {
        if (flash && hot) return WH;
        if (prog < 1 && prog - a < 0.025) return WH;
        const ray = ((a * 36) % 1) < 0.3;
        return ray && d > 16 ? (d > 30 || bay(x, y) < 0.5 ? BK : WH) : d > 40 && bay(x, y) < 0.35 ? BK : WH;
      }
      return x % 6 === 0 && y % 6 === 0 ? WH : BK;
    });
    arc(78, 78, 48, 48, 0, TAU, BK, 2);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8, x = 78 + Math.cos(a) * 57.5, y = 78 + Math.sin(a) * 57.5;
      ink(() => oval(x, y, 3, 3, flash ? BK : WH), 2);
      px(x, y, flash ? WH : BK);
    }
    for (let k = 0; k < 40; k++) {
      const a = k * TAU / 40;
      if (k % 5) line(78 + Math.cos(a) * 50, 78 + Math.sin(a) * 50, 78 + Math.cos(a) * 51, 78 + Math.sin(a) * 51, WH);
    }
    if (prog > 0 && prog < 1) {
      const a = prog * TAU - TAU / 4;
      line(78, 78, 78 + Math.cos(a) * 46, 78 + Math.sin(a) * 46, BK, 4);
      line(78, 78, 78 + Math.cos(a) * 45, 78 + Math.sin(a) * 45, WH, 2);
      star(78 + Math.cos(a) * 46, 78 + Math.sin(a) * 46, 5);
    }
    line(78, 76, 78, 33, BK, 4);
    line(78, 76, 78, 34, WH, 2);
    ink(() => poly([[78, 66], [90, 78], [78, 90], [66, 78]], WH), 3);
    poly([[78, 80], [90, 78], [78, 90]], tone(0.75));
    poly([[78, 80], [66, 78], [78, 90]], tone(0.35));
    line(78, 66, 78, 90, BK);
    if (flash) {
      const d = t - 36;
      for (const [x, y, s] of [[24, 26, 0], [132, 33, 2], [128, 129, 1], [26, 124, 3]]) {
        const r = Math.max(3, 11 - 2 * Math.abs(d - 3 - s / 2) | 0);
        star(x, y, r);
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
return skill_cooldown_clock_mono;
},
function(){
const stilt_fishing_hut_mono = (() => {
// Pixel Grove s1 6201-6225　#6209 干潟の高床式釣り小屋　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function mbands(cx, rx, lo = 0) {
  return (x, y) => {
    const u = (x - cx) / rx;
    const d = u < -0.75 ? lo + 0.3 : u < -0.45 ? 0 : u < 0.25 ? lo + 0.12 : u < 0.65 ? 0.45 : 0.75;
    return bay(x, y) < d ? BK : WH;
  };
}

const paint = (() => {
  const base = bake(() => {
    for (const x of [30, 51, 77, 98]) {
      ink(() => rect(x, 98, 6, 38, mbands(x + 3, 3, 0.2)));
      for (let y = 103; y < 134; y += 9) line(x + 1, y, x + 4, y + 2, BK);
    }
    ink(() => {
      line(35, 106, 52, 124, hatch(3, 1, 2), 4);
      line(82, 124, 99, 106, hatch(3, 1, 2), 4);
      rect(56, 114, 22, 4, WH);
    });
    ink(() => rect(28, 55, 71, 39, WH));
    for (let x = 34; x < 98; x += 8) { line(x, 57, x, 93, BK); line(x + 1, 57, x + 1, 93, x % 16 ? BK : WH); }
    rect(28, 55, 71, 6, tone(0.7));
    for (let k = 0; k < 18; k++) px(30 + (k * 29) % 66, 66 + (k * 13) % 26, BK);
    ink(() => rect(37, 67, 20, 18, WH), 3);
    rect(39, 69, 16, 14, BK);
    line(46, 69, 46, 83, WH, 2);
    line(39, 75, 55, 75, WH, 2);
    line(41, 73, 43, 71, WH);
    ink(() => rect(34, 85, 26, 4, WH));
    ink(() => rect(69, 65, 20, 29, hatch(4, 0, 2)));
    rect(72, 70, 14, 2, BK);
    ink(() => oval(83, 81, 2, 2, WH), 1);
    ink(() => { rect(20, 92, 93, 9, WH); rect(20, 99, 93, 3, hatch(3, 1, 2)); });
    for (let x = 31; x < 110; x += 14) { line(x, 92, x, 98, BK); px(x - 3, 95, BK); }
    ink(() => {
      poly([[37, 25], [89, 25], [112, 56], [14, 56]], WH);
    }, 3);
    for (let k = 0; k < 10; k++) {
      const x0 = 39 + k * 5.4, x1 = 20 + k * 9.6;
      line(x0, 27, x1, 54, BK, 3);
      line(x0 + 3, 27, x1 + 5, 54, BK);
    }
    ink(() => rect(36, 22, 55, 5, BK));
    rect(14, 56, 99, 3, BK);
    ink(() => { rect(75, 12, 9, 11, hatch(3, 1, 1)); rect(72, 9, 15, 4, BK); });
  });
  return f => {
    stamp(base);
    const t = f % 32, a = t * TAU / 32;
    const dip = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 9, 11, 9, 3, -2, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const fy = 120 + dip + (dip ? 0 : Math.round(Math.sin(a * 2) * 1.5));
    ink(() => trail([[100, 88], [119, 62], [137, 45]], tone(0.25), 4));
    for (let k = 0; k < 3; k++) line(105 + k * 3, 79 - k * 4, 108 + k * 3, 82 - k * 4, BK, 2);
    line(137, 45, 131, fy - 7, BK);
    ink(() => {
      oval(131, fy, 5, 7, WH);
      rect(126, fy - 7, 11, 7, BK);
      rect(130, fy - 12, 3, 5, BK);
    });
    px(128, fy - 5, WH);
    ink(() => {
      for (let x = 12; x < 144; x++) {
        const top = 127 + Math.round(Math.sin(x * 0.15 + a * 2) * 2.5);
        const bot = 144 - (x < 19 || x > 136 ? 4 : 0);
        for (let y = top; y < bot; y++) {
          const d = y - top, s = Math.sin(x * 0.19 + a * 2 * (d > 9 ? -1 : 1));
          px(x, y, Math.abs(d - 6 - s * 2) < 1.2 || (d > 10 && s > -0.2) ? BK : WH);
        }
      }
    });
    for (const x of [33, 54, 80, 101]) line(x - 6, 130, x + 7, 130, BK, 2);
    if (t >= 14 && t < 26) {
      const r = 7 + (t - 14) * 0.7;
      arc(131, 130, r, r * 0.35, 0, TAU, BK, 2);
      if (t < 20) for (const s of [-1, 1]) ink(() => oval(131 + s * (5 + (t - 14) * 1.5), 116 - (t < 17 ? t - 14 : 19 - t) * 2, 2, 2, WH), 1);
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
return stilt_fishing_hut_mono;
},
function(){
const sunstone_mace_mono = (() => {
// Pixel Grove s1 6201-6225　#6210 太陽石の黄金メイス　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const memo = {};
const pool = [];
const K = "#251728", TAU = Math.PI * 2;
const BK = "#10101a", WH = "#fffffb";

function hatch(p, k = 1, w = 1) {
  return (x, y) => ((((x + k * y) % p) + p) % p < w ? BK : WH);
}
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
function tone(d) {
  return (x, y) => bay(x, y) < d ? BK : WH;
}
function mball(cx, cy, rx, ry, lo = 0, hi = 0.85) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(1, (-0.45 * u - 0.6 * v + 0.65 * z) * 1.2));
    return bay(x, y) < hi - (hi - lo) * l ? BK : WH;
  };
}
function ink(fn, t = 2) {
  part(BK, fn, t);
}
function star(x, y, r) {
  for (let dy = -2; dy <= 2; dy += 2) for (let dx = -2; dx <= 2; dx += 2) spark(x + dx, y + dy, r, BK);
  spark(x, y, r, WH);
}

const paint = (() => {
  return f => {
    const t = f % 24, a = t * TAU / 24, pv = 0.5 + 0.5 * Math.sin(a);
    ink(() => line(39, 119, 87, 71, WH, 11));
    line(41, 122, 89, 74, tone(0.45), 4);
    line(36, 117, 82, 71, BK);
    ink(() => line(43, 115, 62, 96, BK, 15));
    for (let k = 0; k < 5; k++) {
      line(40 + k * 4.5, 108 - k * 4.5, 50 + k * 4.5, 118 - k * 4.5, WH, 2);
    }
    ink(() => { oval(34, 124, 10, 10, mball(31, 121, 13, 13, 0, 0.85)); });
    arc(34, 124, 6, 6, Math.PI, Math.PI * 1.5, WH, 2);
    ink(() => { line(74, 74, 86, 86, WH, 9); });
    line(76, 79, 81, 84, BK, 2);
    ink(() => {
      for (let k = 0; k < 8; k++) {
        const q = turn(99, 57, k * TAU / 8 - TAU / 4 + 0.15);
        poly([q(18, -12), q(42, 0), q(18, 12)], WH);
        poly([q(18, 0), q(42, 0), q(18, 12)], k < 4 ? hatch(3, 1, 2) : hatch(4, -1, 2));
        line(...q(20, 0), ...q(41, 0), BK);
      }
    });
    ink(() => oval(99, 57, 25, 25, mball(94, 52, 32, 32, 0, 0.75)), 2);
    for (let k = 0; k < 12; k++) {
      const an = k * TAU / 12;
      oval(99 + Math.cos(an) * 20.5, 57 + Math.sin(an) * 20.5, 2, 2, BK);
      px(98 + Math.cos(an) * 20.5, 56 + Math.sin(an) * 20.5, WH);
    }
    ink(() => oval(99, 57, 15, 15, (x, y) => {
      const d = Math.hypot(x - 95, y - 53) / (20 + pv * 10);
      return bay(x, y) < d * d * 0.9 ? BK : WH;
    }), 3);
    line(99, 43, 109, 55, BK);
    line(109, 55, 100, 70, BK);
    line(86, 60, 100, 70, BK);
    line(90, 53, 96, 47, WH, 3);
    arc(99, 57, 10, 10, Math.PI * 0.05, Math.PI * 0.45, BK, 2);
    if (pv > 0.6) star(104, 53, 6);
    for (let k = 0; k < 9; k++) {
      const p = ((t + k * 8) % 24) / 24;
      const an = k * 2.4 + p * 1.5, r = 39 + p * 14;
      const x = 99 + Math.cos(an) * r, y = 61 + Math.sin(an) * r * 0.9 - p * 11;
      if (y < 14 || x > 141) continue;
      if (p < 0.5) star(x, y, 4);
      else { rect(x, y, 3, 3, BK); px(x + 1, y + 1, WH); }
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
return sunstone_mace_mono;
}
]);
