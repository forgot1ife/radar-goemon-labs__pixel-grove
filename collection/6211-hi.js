window.pixelBatch("6211-hi",[
function(){
const morning_glory_trellis_hi = (() => {
// Pixel Grove s1 6201-6225　#6211 朝顔の竹垣つる花　12fps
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
  const bam = ["#f0f8b4", "#c8e87c", "#98cc54", "#6ca83c", "#488430", "#2c5c28", "#183c1c"];
  const bamV = x0 => (x, y) => pick(bam, ((x - x0) / 12) * 6 + (bay(x, y) - 0.5) * 0.8);
  const bamH = y0 => (x, y) => pick(bam, ((y - y0) / 10) * 6 + (bay(x, y) - 0.5) * 0.8);
  const base = bake(() => {
    for (const x of [36, 118]) {
      part("#12280c", () => rect(x, 21, 12, 128, bamV(x)), 2);
      for (const y of [40, 80, 126]) {
        part("#12280c", () => rect(x - 1, y, 14, 4, bamV(x - 1)), 1);
        rect(x, y + 5, 12, 1, bam[5]);
        line(x + 1, y - 2, x + 10, y - 2, bam[0]);
      }
      oval(x + 5.5, 22, 5, 3, "#e8dc98");
      oval(x + 5.5, 22, 3, 1.5, "#a89c58");
      for (let k = 0; k < 14; k++) rect(x + 3 + (k % 3) * 3, 28 + k * 8, 1, 3, bam[4]);
    }
    for (const y of [47, 113]) {
      part("#12280c", () => rect(17, y, 132, 10, bamH(y)), 2);
      for (const x of [66, 96]) { rect(x, y - 1, 3, 12, bam[4]); rect(x, y - 1, 1, 12, bam[1]); }
      for (let k = 0; k < 12; k++) rect(22 + k * 11, y + 3 + (k % 2) * 3, 4, 1, bam[4]);
      oval(148, y + 4.5, 2, 4, "#e8dc98");
      for (const x of [36, 118]) {
        part("#3c2008", () => { line(x, y, x + 11, y + 9, "#d0a050", 3); line(x + 11, y, x, y + 9, "#a87830", 3); }, 1);
        line(x + 1, y, x + 10, y + 8, "#f0cc80");
        line(x + 4, y + 10, x + 1, y + 16, "#a87830", 2);
      }
    }
  });
  function leaf(x, y, s, tilt) {
    const Q = turn(x, y, tilt);
    part("#0c3418", () => {
      poly([Q(0, -6), Q(5, -10), Q(11, -9), Q(14, -3), Q(12, 4), Q(s * 5, 18), Q(-12, 4), Q(-14, -3), Q(-11, -9), Q(-5, -10)], grad(x - 13, y - 9, x + 9, y + 14, ["#c4f084", "#90d458", "#68bc44", "#48a038", "#348430", "#246428"]));
    }, 2);
    line(...Q(0, -5), ...Q(s * 4, 15), "#d8fca0", 2);
    for (const v of [-2, 4]) { line(...Q(s, v), ...Q(-9, v - 5), "#b4e474"); line(...Q(s * 2, v + 2), ...Q(10, v - 3), "#2c6c28"); }
  }
  function flower(x, y, r, c) {
    part("#161058", () => {
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - TAU / 4 + 0.63; oval(x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.4, r * 0.62, r * 0.6, c[2]); }
    }, 2);
    oval(x, y, r - 2, r - 3, (u, v) => {
      const d = Math.hypot(u - x, v - y) / r;
      const lit = ((u - x) + (v - y)) / r;
      return pick(c, 5 - d * 4.2 - lit * 1.1 + (bay(u, v) - 0.5) * 0.9);
    });
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - TAU / 4;
      const tx = x + Math.cos(a) * (r - 1), ty = y + Math.sin(a) * (r - 2);
      line(x, y, x + Math.cos(a) * (r * 0.72), y + Math.sin(a) * (r * 0.72), c[5], 3);
      line(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, tx, ty, c[4]);
      for (const s of [-0.2, 0.2]) line(x + Math.cos(a + s) * r * 0.42, y + Math.sin(a + s) * r * 0.42, x + Math.cos(a + s * 1.3) * r * 0.66, y + Math.sin(a + s * 1.3) * r * 0.66, c[4]);
    }
    arc(x, y, r - 1, r - 2, Math.PI * 1.08, Math.PI * 1.5, c[5], 2);
    oval(x, y, 7, 6.5, (u, v) => bay(u, v) < 0.5 ? c[5] : "#ffffff");
    oval(x, y, 4.5, 4, "#ffffff");
    for (const [a, b] of [[-2, -1], [2, 0], [0, 2], [0, -2], [0, 0]]) { rect(x + a, y + b, 2, 2, "#ffd830"); px(x + a + 1, y + b + 1, "#c88c10"); }
  }
  return f => {
    stamp(base);
    const t = f % 32, sw = Math.sin(t * TAU / 32);
    const vine = pts => { part("#0c3418", () => trail(pts, "#3c903c", 3), 1); trail(pts.map(([x, y]) => [x - 1, y - 1]), "#80cc54"); };
    vine([[41, 145], [32, 116], [48, 92], [39, 67], [58, 52], [82, 60], [101, 45], [121, 39]]);
    vine([[48, 92], [67, 110], [89, 106], [114, 96], [128, 115], [124, 134]]);
    trail([[121, 39], [125 + sw * 2, 29], [121 + sw * 7, 22], [112 + sw * 7, 24], [114 + sw * 5, 31], [119 + sw * 5, 29]], "#3c903c", 2);
    trail([[128, 115], [141 + sw * 5, 108], [145 + sw * 4, 95], [139 + sw * 4, 93], [138 + sw * 4, 98]], "#58ac44", 2);
    trail([[39, 67], [25 - sw * 3, 62], [22 - sw * 3, 70], [27 - sw * 2, 71]], "#58ac44", 2);
    leaf(87, 38, 1, -0.25);
    leaf(33, 95, -1, 0.5);
    leaf(97, 125, 1, -0.5);
    leaf(133, 72 + Math.round(sw * 1.5), 1, -0.8);
    leaf(84, 93, -1, 0.1);
    const blue = ["#1c2894", "#2848c4", "#3470e4", "#44a0fc", "#78ccff", "#c8ecff"];
    const purple = ["#3c1884", "#5828ac", "#7844d0", "#9c68ec", "#c498fc", "#ecd4ff"];
    flower(53, 50, 25, blue);
    flower(106, 81, 27, purple);
    flower(60, 121, 23, blue);
    part("#161058", () => poly([[94, 133], [99, 118], [105, 122], [100, 136]], grad(94, 130, 105, 122, ["#9c68ec", "#c498fc", "#7844d0"])), 2);
    line(99, 119, 96, 133, "#ecd4ff");
    oval(97, 136, 3, 3, "#48a038");
    for (const [x, y, lag] of [[41, 41, 0], [119, 69, 11], [75, 126, 22], [92, 32, 16]]) {
      const s = (t + lag) % 32;
      part("#1c5c94", () => oval(x, y, 3, 3.5, ball(x - 1, y - 1, 5, 5, ["#78c8f4", "#b8e8ff", "#f4fdff"])), 1);
      rect(x - 2, y - 2, 2, 2, "#ffffff");
      if (s < 8) spark(x, y, s < 2 || s > 5 ? 5 : 9, "#d8f6ff", "#ffffff");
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
return morning_glory_trellis_hi;
},
function(){
const cooper_wooden_mallet_hi = (() => {
// Pixel Grove s1 6201-6225　#6212 樽職人の丸木槌　12fps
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
function grad(x0, y0, x1, y1, cs, d = 0.8) {
  const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
  return (x, y) => pick(cs, ((x - x0) * dx + (y - y0) * dy) / L * cs.length + (bay(x, y) - 0.5) * d);
}

const paint = (() => {
  const wood = ["#fff0cc", "#fcdca4", "#ecbc74", "#d09850", "#ac7434", "#845020", "#5c3414", "#3c200c"];
  return f => {
    const t = f % 24;
    const deg = [8, 14, 26, 40, 54, 66, 72, 74, 74, 74, 72, 66, 40, 4, 2, 2, 9, 12, 10, 6, 3, 3, 4, 6][t];
    const a = deg * Math.PI / 180;
    const P = turn(130, 108, a);
    const L = -74;
    const co = Math.cos(a), si = Math.sin(a);
    const local = (x, y) => [(x - 130) * co + (y - 108) * si, -(x - 130) * si + (y - 108) * co];
    part("#24100a", () => {
      rect(26, 130, 56, 21, (x, y) => pick(wood, 3.6 + (Math.sin(y * 1.1 + Math.sin(x * 0.2) * 2) > 0.8 ? 1.2 : 0) + (x - 26) / 40 + bay(x, y) - 0.5));
      rect(26, 130, 56, 3, wood[2]);
    }, 2);
    for (let x = 37; x < 82; x += 14) { line(x, 133, x, 150, wood[7]); line(x + 1, 133, x + 1, 150, wood[3]); }
    part("#14101c", () => rect(26, 139, 56, 7, grad(0, 139, 0, 146, ["#e4e0f4", "#a8a4c0", "#6c6888", "#484460"])), 1);
    for (let x = 31; x < 80; x += 10) { oval(x, 142, 1.5, 1.5, "#d4d0e8"); px(x + 1, 143, "#2c2840"); }
    part("#24100a", () => poly([P(L, -8), P(6, -8), P(16, -9), P(21, -7), P(21, 7), P(16, 9), P(6, 8), P(L, 8)], (x, y) => {
      const [u, v] = local(x, y);
      return pick(wood, 3 + v / 4.5 + (Math.sin(v * 1.5 + Math.sin(u * 0.12) * 2) > 0.85 ? 1 : 0) + bay(x, y) - 0.5);
    }), 2);
    line(...P(L + 20, -6), ...P(14, -7), wood[0]);
    for (let u = -18; u <= 14; u += 5) { line(...P(u, -8), ...P(u + 5, 8), "#5c2c18", 2); line(...P(u + 2, -7), ...P(u + 6, 6), "#c4784c"); }
    part("#24100a", () => {
      poly([P(L - 20, -26), P(L - 13, -32), P(L + 13, -32), P(L + 20, -26), P(L + 20, 19), P(L + 13, 22), P(L - 13, 22), P(L - 20, 19)], (x, y) => {
        const [u0, v] = local(x, y), u = u0 - L;
        const ring = Math.sin(u * 0.75 + Math.sin(v * 0.11) * 2.6 + Math.sin(u * 0.2) * 2);
        return pick(wood, 2.4 + u / 9 + (ring > 0.82 ? 1.3 : ring < -0.9 ? -0.8 : 0) + Math.max(0, v - 8) / 12 + bay(x, y) - 0.5);
      });
    }, 3);
    for (const v of [-22, 12]) {
      part("#14101c", () => poly([P(L - 20, v - 4), P(L + 20, v - 4), P(L + 20, v + 3), P(L - 20, v + 3)], (x, y) => {
        const [u0] = local(x, y);
        return pick(["#d4d0ec", "#f4f2ff", "#b4b0d0", "#8884a8", "#605c80", "#484464"], (u0 - L + 20) / 40 * 6 + bay(x, y) - 0.5);
      }), 1);
      for (const u of [-13, 0, 12]) { const [x, y] = P(L + u, v); oval(x, y, 1.5, 1.5, "#2c2848"); px(x - 1, y - 1, "#ffffff"); }
    }
    line(...P(L - 11, -31), ...P(L + 6, -31), wood[0], 2);
    { const [x, y] = P(L - 6, -6); oval(x, y, 3, 2, wood[5]); oval(x, y, 1, 1, wood[7]); }
    if (t >= 13 && t < 23) {
      const d = t - 13;
      for (let k = 0; k < 11; k++) {
        const vx = [-2, -1.4, -.6, .9, 1.7, 2.3, -1.8, 2, -.9, .4, 1.2][k], vy = [-2.2, -3.2, -3.6, -3.4, -2.6, -1.4, -1, -3, -2, -4, -1.8][k];
        const x = 54 + vx * d * 2.5 + (k % 3) * 4, y = 127 + vy * d * 2.2 + d * d * 0.75;
        if (y > 143 || x < 15 || x > 143) continue;
        const Q = turn(x, y, d * 0.7 + k);
        const s = k % 3 ? 1 : 1.5;
        part("#4a2810", () => poly([Q(-4 * s, -1), Q(3 * s, -3 * s), Q(4 * s, 1), Q(-2, 2 * s)], k % 2 ? wood[1] : wood[2]), 1);
      }
      if (d < 3) {
        for (const [x, y, u, v] of [[23, 125, 13, 117], [30, 117, 24, 104], [84, 125, 96, 116], [20, 134, 12, 133]]) { line(x, y, u, v, "#f89c14", 3); line(x, y, u, v, "#fff0a0"); }
      }
    }
    if (t >= 11 && t < 14) for (const r of [65, 80, 92]) arc(130, 108, r, r, Math.PI + 0.45, Math.PI + (r > 90 ? 0.8 : 1.15), (x, y) => bay(x, y) < 0.6 ? "#a8a4cc" : null, 3);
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
return cooper_wooden_mallet_hi;
},
function(){
const origami_crane_spirit_hi = (() => {
// Pixel Grove s1 6201-6225　#6213 舞い飛ぶ紙鶴の精霊　12fps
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
  const W = ["#ffffff", "#f8f5fd", "#e8e2f4", "#d2cae8", "#b6acd4", "#9488bc", "#74689c"];
  const R = ["#ff9484", "#ff5a5c", "#e82e44", "#bc1c3c", "#8c1038"];
  const G = ["#a86408", "#e8a014", "#ffcc30", "#ffee80"];
  function washi(x, y, r) {
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - TAU / 4; oval(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.55, r * 0.55, R[2]); px(x + Math.cos(a) * r, y + Math.sin(a) * r, R[0]); }
    oval(x, y, r * 0.45, r * 0.45, G[2]);
    px(x, y, G[0]);
  }
  return f => {
    const t = f % 24, a = t * TAU / 24;
    const lift = Math.sin(a + 1.2), b = Math.round(Math.sin(a + 1.6) * 3);
    const far = 60 - lift * 41;
    const L = (x, y) => [x, y + b];
    const E = "#2c1c4c";
    part(E, () => {
      poly([L(84, 87), L(106, 89), [128, far + b + 5]], W[3]);
      poly([L(96, 89), L(106, 89), [128, far + b + 5]], W[5]);
      poly([[117, far + 23 - lift * 7 + b], [128, far + b + 5], [110, far + 26 - lift * 7 + b]], R[3]);
    }, 2);
    line(84, 87 + b, 128, far + b + 5, W[1]);
    part(E, () => {
      poly([L(86, 102), L(111, 97), L(149, 49)], grad(100, 100, 148, 50, [W[2], W[2], W[3], W[4]]));
      poly([L(100, 102), L(111, 97), L(149, 49)], W[5]);
      poly([L(132, 70), L(149, 49), L(128, 68)], R[2]);
      poly([L(132, 70), L(149, 49), L(139, 66)], R[3]);
    }, 2);
    line(86, 101 + b, 149, 49 + b, W[0]);
    part(E, () => {
      poly([L(58, 92), L(75, 97), L(34, 41), L(21, 45)], grad(30, 40, 70, 96, [W[0], W[1], W[2], W[2]]));
      poly([L(68, 94), L(75, 97), L(34, 41), L(31, 45)], W[4]);
      poly([L(34, 39), L(13, 58), L(25, 53), L(36, 49)], R[2]);
      poly([L(34, 39), L(25, 53), L(36, 49)], R[3]);
    }, 2);
    line(33, 40 + b, 15, 56 + b, R[0]);
    line(34, 41 + b, 71, 95 + b, W[5]);
    part(E, () => {
      poly([L(50, 92), L(82, 82), L(116, 94), L(84, 126)], W[1]);
      poly([L(82, 82), L(116, 94), L(84, 126)], W[4]);
      poly([L(50, 92), L(82, 99), L(84, 126)], W[2]);
      poly([L(82, 99), L(116, 94), L(84, 126)], W[3]);
      poly([L(68, 109), L(84, 126), L(97, 112), L(83, 104)], R[2]);
      poly([L(83, 104), L(97, 112), L(84, 126)], R[3]);
    }, 2);
    line(50, 92 + b, 82, 99 + b, W[0], 2);
    line(82, 99 + b, 116, 94 + b, W[1]);
    line(82, 99 + b, 84, 124 + b, W[5]);
    for (const [x, y] of [[65, 99], [101, 100], [92, 108]]) washi(x, y + b, 3);
    for (let k = 0; k < 5; k++) { px(76 + k * 4, 112 + b + (k % 2) * 4, G[3]); px(77 + k * 4, 113 + b + (k % 2) * 4, G[1]); }
    const tip = [75 - 41 * (1 - Math.abs(lift)), 71 - lift * 55 + b];
    const l = L(58, 92), r = L(101, 94);
    const lerp = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    const m = lerp(l, r, 0.5);
    part(E, () => {
      poly([l, m, tip], grad(l[0], l[1], tip[0], tip[1], [W[2], W[1], W[0], W[0]]));
      poly([m, r, tip], grad(r[0], r[1], tip[0], tip[1], [W[4], W[3], W[2], W[1]]));
      poly([lerp(l, tip, 0.66), tip, lerp(m, tip, 0.52)], R[1]);
      poly([tip, lerp(r, tip, 0.66), lerp(m, tip, 0.52)], R[3]);
      poly([l, r, lerp(m, tip, 0.1)], R[2]);
    }, 3);
    line(...m, ...lerp(m, tip, 0.52), W[0], 2);
    line(...lerp(l, tip, 0.72), ...lerp(m, tip, 0.9), R[0]);
    line(...lerp(m, tip, 0.52), ...tip, R[0]);
    line(...lerp(l, r, 0.08), ...lerp(lerp(m, tip, 0.1), r, 0.1), G[2]);
    for (const [u, k, s] of [[0.28, 0.24, 4], [0.7, 0.28, 3.5], [0.48, 0.42, 3]]) washi(...lerp(lerp(l, r, u), tip, k), s);
    oval(23, 48 + b, 2, 2, "#1c0c2c");
    px(22, 47 + b, "#ffffff");
    for (let k = 0; k < 16; k++) {
      const p = ((t + k * 7) % 24) / 24;
      const x = 20 + (k * 53) % 122 + Math.round(Math.sin(p * 6 + k) * 4), y = 86 + (k % 5) * 9 + p * 30 - 10;
      const q = (t + k * 5) % 8;
      if (q < 3) part(G[0], () => poly([[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]], G[2]), 1);
      else if (q < 5) { rect(x - 2, y - 1, 5, 3, G[1]); line(x - 2, y - 1, x + 2, y - 1, G[3]); }
      else line(x - 2, y + 2, x + 3, y - 2, G[2], 2);
      if (q === 1) px(x - 1, y - 1, G[3]);
    }
    if (t < 8) spark(28, 118, t < 3 || t > 5 ? 5 : 8, "#ffc420", "#ffffff");
    if (t > 11 && t < 20) spark(132, 134, t < 14 || t > 17 ? 4 : 8, "#ffc420", "#ffffff");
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
return origami_crane_spirit_hi;
},
function(){
const beekeeping_farmer_hi = (() => {
// Pixel Grove s1 6201-6225　#6214 面布帽子の養蜂家　12fps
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
  const suit = ["#ffffff", "#f0f5fd", "#dce4f4", "#c0cce6", "#9ca8cc", "#7880a8"];
  const skin = ["#c87458", "#e89c78", "#fcc09c", "#ffd8bc", "#ffecd8"];
  const straw = ["#8c5418", "#b87c2c", "#dca448", "#f4c868", "#ffe498", "#fff6c8"];
  function bee(x, y, up, dir) {
    part("#3c5c8c", () => {
      oval(x - 2, y - (up ? 11 : 7), 4, up ? 6 : 3.5, "#dcf4ff");
      oval(x + 4, y - (up ? 9 : 6), 3, up ? 5 : 3, "#b8e4fc");
    }, 1);
    part("#1c1008", () => oval(x, y, 9, 7, ball(x - 2, y - 3, 12, 10, ["#c87c08", "#f0a810", "#ffd028", "#ffee78"])), 2);
    for (const k of [-3, 3]) for (let v = -6; v <= 6; v++) if (Math.abs(v) < 7 - Math.abs(k) / 2) rect(x + k - 1, y + v, 3, 1, "#2c1c14");
    part("#1c1008", () => oval(x + dir * 9, y - 1, 4, 4, "#3c2c24"), 1);
    px(x + dir * 10, y - 2, "#ffffff");
    line(x + dir * 9, y - 5, x + dir * 13, y - 10, "#2c1c14");
    line(x - dir * 9, y, x - dir * 12, y + 1, "#2c1c14", 2);
  }
  return f => {
    const t = f % 32, a = t * TAU / 32;
    const lift = Math.round(5 - 5 * Math.cos(a));
    part("#343c64", () => {
      rect(58, 116, 20, 25, bands(68, 10, [suit[2], suit[1], suit[2], suit[3]]));
      rect(86, 116, 20, 25, bands(96, 10, [suit[2], suit[2], suit[3], suit[4]]));
    }, 2);
    for (const x of [59, 87]) { rect(x, 134, 18, 2, suit[4]); line(x + 4, 122, x + 8, 126, suit[4]); }
    part("#2c140c", () => {
      poly([[53, 139], [78, 139], [79, 150], [49, 150], [49, 144]], grad(0, 139, 0, 150, ["#d8985c", "#a86838", "#784020"]));
      poly([[86, 139], [111, 139], [115, 144], [115, 150], [85, 150]], grad(0, 139, 0, 150, ["#b87844", "#8c5028", "#5c3018"]));
    }, 2);
    line(50, 148, 78, 148, "#4a2410"); line(86, 148, 114, 148, "#4a2410");
    part("#343c64", () => {
      poly([[56, 72], [108, 72], [119, 122], [45, 122]], (x, y) => pick(suit, Math.abs(x - 72) / 14 + (x > 96 ? 1 : 0) + bay(x, y) - 0.5));
    }, 3);
    line(82, 74, 82, 121, suit[4], 2);
    line(84, 74, 84, 121, suit[0]);
    for (let y = 80; y < 118; y += 8) oval(83, y, 1.5, 1.5, suit[5]);
    for (const x of [60, 94]) { rect(x, 107, 12, 2, suit[4]); line(x, 107, x, 118, suit[3]); line(x + 11, 107, x + 11, 118, suit[3]); }
    part("#5c2c1c", () => oval(82, 57, 23, 24, ball(75, 49, 34, 34, skin)), 2);
    part("#3c2014", () => { poly([[62, 46], [72, 40], [94, 40], [102, 48], [94, 46], [86, 49], [76, 45], [68, 50]], "#8c5430"); }, 1);
    for (const x of [72, 92]) {
      oval(x, 57, 3, 4, "#24102c"); rect(x - 2, 54, 2, 2, "#ffffff"); px(x + 1, 59, "#7c6090");
      line(x - 4, 50, x + 3, 49, "#6c3c20", 2);
      oval(x + (x < 82 ? -4 : 4), 65, 3.5, 2, "#ff9080");
    }
    line(82, 59, 81, 65, skin[1], 2);
    arc(82, 66, 8, 6, 0.3, Math.PI - 0.3, "#a83c34", 2);
    for (let y = 38; y < 84; y++) {
      for (let x = 50; x < 115; x++) {
        const d = Math.hypot((x - 82) / 32, (y - 57) / 27);
        if (d >= 1) continue;
        if ((x % 6 === 0 || y % 6 === 0) && ((x + y) % 2 === 0) && (d > 0.66 || (x + y) % 4 === 0)) px(x, y, d > 0.8 ? "#4c5484" : "#7880a8");
      }
    }
    line(60, 45, 68, 39, "#ffffff", 2);
    part("#343c64", () => {
      line(50, 44, 50, 82, suit[2], 4);
      line(113, 44, 113, 82, suit[3], 4);
      line(52, 83, 111, 83, suit[1], 6);
    }, 2);
    line(53, 81, 110, 81, suit[0]);
    part("#4a2808", () => oval(82, 30, 26, 18, ball(74, 22, 38, 30, straw)), 2);
    part("#4a2808", () => oval(82, 41, 43, 9, (x, y) => {
      const weave = ((x + y * 3) % 7 === 0 || (x - y * 3 + 700) % 7 === 0);
      return pick(straw, 4.2 - (y - 34) / 7 - (weave ? 1.4 : 0) - Math.max(0, x - 100) / 20 + bay(x, y) - 0.5);
    }), 3);
    part("#4a1810", () => rect(58, 30, 49, 8, grad(58, 0, 107, 0, ["#e86848", "#d04830", "#b83428", "#8c2420"])), 1);
    for (let y = 16; y < 29; y += 4) for (let x = 64; x < 102; x += 6) px(x + (y % 8 ? 0 : 3), y, straw[2]);
    const fy = 100 - lift;
    for (const [x0, x1, c] of [[54, 35, 1], [110, 129, 2]]) {
      part("#343c64", () => line(x0, 79, x1, fy + 9, suit[c], 15), 2);
      line(x0, 76, x1, fy + 5, suit[c - 1], 3);
      line((x0 + x1) / 2 - 4, (79 + fy + 9) / 2, (x0 + x1) / 2 + 4, (79 + fy + 9) / 2 + 3, suit[4]);
    }
    part("#3c1c08", () => {
      rect(41, fy - 7, 83, 39, (x, y) => pick(["#f4bc74", "#d89c58", "#b87838", "#945c28"], (Math.sin(y * 1.3 + Math.sin(x * 0.15) * 2) > 0.8 ? 2 : 1) + (x > 112 ? 1 : 0) + bay(x, y) - 0.5));
      rect(33, fy - 13, 99, 8, grad(0, fy - 13, 0, fy - 5, ["#ffd898", "#e8ac64", "#b87838"]));
    }, 2);
    rect(46, fy - 2, 73, 29, "#a85c04");
    for (let y = fy - 2; y < fy + 27; y++) {
      for (let x = 46; x < 119; x++) {
        const row = Math.floor((y - fy + 2) / 7), xx = x - 46 + (row % 2) * 4;
        const i = Math.floor(xx / 8), u = xx % 8 - 3.5, v = (y - fy + 2) % 7 - 3;
        const d = Math.abs(u) + Math.max(0, Math.abs(v) - 1) * 1.3;
        const h = hash(i, row);
        if (d > 3.4) px(x, y, "#c47808");
        else if (d > 2.4) px(x, y, v + u < 0 ? "#ffe468" : "#e89410");
        else if (h > 0.6) px(x, y, u + v < -1 ? "#ffd048" : "#d87c08");
        else px(x, y, u + v < -2 ? "#fff6a0" : u + v < 1 ? "#ffc420" : "#f4a410");
      }
    }
    for (let k = 0; k < 6; k++) { const x = 52 + k * 12; px(x, fy + 1 + (k % 3) * 7, "#ffffff"); px(x + 1, fy + 1 + (k % 3) * 7, "#fff6a0"); }
    part("#4a2c0c", () => {
      oval(37, fy + 12, 10, 11, ball(33, fy + 7, 15, 16, ["#b47c34", "#dca454", "#f8cc80", "#ffe8b4"]));
      oval(126, fy + 12, 10, 11, ball(122, fy + 7, 15, 16, ["#946424", "#bc8838", "#dca454", "#f8cc80"]));
    }, 2);
    for (const k of [-2, 4]) { line(37, fy + 12 + k, 46, fy + 10 + k, "#8c5c20"); line(126, fy + 12 + k, 117, fy + 10 + k, "#8c5c20"); }
    bee(28 + Math.round(6 * Math.cos(a * 2)), 52 + Math.round(12 * Math.sin(a * 2)), t % 4 < 2, 1);
    bee(136 + Math.round(6 * Math.cos(a * 2 + 3)), 76 + Math.round(16 * Math.sin(a + 3)), t % 4 >= 2, -1);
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
return beekeeping_farmer_hi;
},
function(){
const filter_funnel_spark_hi = (() => {
// Pixel Grove s1 6201-6225　#6215 絞り込みの漏斗アイコン　12fps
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
  const blue = ["#f0fcff", "#c4ecff", "#8cd0ff", "#58aefc", "#3888ec", "#2464c8", "#18469c", "#0c2c6c"];
  const sets = [["#741028", "#b4183c", "#e83454", "#ff6c74", "#ffacac"], ["#0c5030", "#148044", "#28b45c", "#64e488", "#c4ffcc"], ["#34147c", "#5428b0", "#8048e4", "#ac80ff", "#e0ccff"]];
  function orb(x, y, c) {
    part("#1c0c30", () => oval(x, y, 10.5, 10.5, ball(x - 3, y - 3, 15, 15, c)), 2);
    oval(x - 4, y - 4, 2.5, 2, "#ffffff");
    px(x + 4, y + 5, c[4]); px(x + 5, y + 4, c[4]); px(x + 3, y + 6, c[3]);
  }
  return f => {
    const t = f % 32;
    part("#08183c", () => oval(82, 58, 56, 15, grad(30, 46, 134, 70, [blue[0], blue[1], blue[2], blue[4]])), 3);
    oval(82, 58, 49, 11, grad(0, 47, 0, 69, [blue[7], blue[7], blue[6], blue[5]]));
    arc(82, 58, 40, 7, 0.2, Math.PI - 0.2, blue[4]);
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 11) % 32) / 18;
      if (p < 1) {
        const x = [56, 108, 82][k], y = 29 + p * p * 30;
        orb(x, p < 0.85 ? y : 59, sets[k]);
        if (p > 0.2 && p < 0.7) for (const d of [-6, 0, 6]) { line(x + d, y - 16 - (d ? 0 : 3), x + d, y - 13, sets[k][3], 2); }
      }
    }
    part("#08183c", () => {
      poly([[27, 60], [137, 60], [94, 104], [94, 121], [70, 121], [70, 104]], (x, y) => {
        const half = Math.max(12, 55 - (y - 60) * 0.98);
        const u = (x - 82) / half;
        const stop = u < -0.82 ? 3 : u < -0.6 ? 0.6 : u < -0.42 ? 1.8 : u < 0 ? 2.6 : u < 0.35 ? 3.4 : u < 0.68 ? 4.4 : u < 0.86 ? 5.4 : 4.2;
        return pick(blue, stop + (y > 100 ? 0.4 : 0) + (bay(x, y) - 0.5) * 0.9);
      });
    }, 3);
    arc(82, 58, 55, 15, 0, Math.PI, blue[0], 3);
    arc(82, 61, 54, 15, 0.1, Math.PI - 0.1, blue[5], 2);
    line(40, 77, 68, 103, blue[0], 4);
    line(46, 77, 61, 91, blue[1]);
    line(73, 107, 73, 118, blue[1], 2);
    rect(70, 104, 25, 2, blue[5]);
    part("#08183c", () => oval(82, 121, 14, 5, grad(68, 118, 96, 124, [blue[1], blue[3], blue[5]])), 2);
    oval(82, 121, 9, 3, blue[7]);
    const q = (t + 14) % 32;
    if (q < 26) {
      const y = 120 + Math.min(1, q / 8) * 14, r = q < 3 ? 7 : q < 6 ? 12 : 17;
      const pts = [];
      for (let k = 0; k < 10; k++) {
        const an = k * TAU / 10 - TAU / 4 + (q < 10 ? (10 - q) * 0.15 : 0), rr = k % 2 ? r * 0.5 : r;
        pts.push([82 + Math.cos(an) * rr, y + Math.sin(an) * rr]);
      }
      part("#6c3404", () => poly(pts, "#ffc820"), 2);
      for (let k = 0; k < 10; k += 2) {
        poly([[82, y], pts[k], pts[(k + 9) % 10]], k < 4 ? "#f0a010" : "#ffd838");
        poly([[82, y], pts[k], pts[k + 1]], k < 4 ? "#ffdc40" : "#fff098");
        line(82, y, ...pts[k], "#fff8c8");
      }
      oval(82, y, r * 0.18, r * 0.18, "#ffffff");
      if (q > 7 && q < 20) {
        const s = q < 10 || q > 16 ? 4 : 8;
        spark(52, 133, s, "#ffc420", "#fff8c0");
        spark(115, 137, s + 2, "#ffc420", "#fff8c0");
        for (const [u, v] of [[62, 120], [104, 122], [60, 145]]) { rect(u, v - (q % 4), 3, 3, "#ffd838"); px(u, v - (q % 4), "#ffffff"); }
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
return filter_funnel_spark_hi;
},
function(){
const axolotl_pink_gills_hi = (() => {
// Pixel Grove s1 6201-6225　#6216 ふさふさ鰓のウーパールーパー　12fps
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

const paint = (() => {
  const pink = ["#fff6f8", "#ffe0e8", "#ffc4d4", "#ffa4bc", "#f084a0", "#cc6088", "#9c4070"];
  const gillc = ["#ffb0b8", "#ff7488", "#f04464", "#cc244c", "#94143c"];
  function gill(x, y, ang, len, sway) {
    const ex = x + Math.cos(ang + sway) * len, ey = y + Math.sin(ang + sway) * len;
    const mx = x + Math.cos(ang + sway * 0.4) * len * 0.55, my = y + Math.sin(ang + sway * 0.4) * len * 0.55;
    part("#5c0c2c", () => {
      for (let k = 1; k <= 5; k++) {
        const u = k / 5.6;
        const bx = x + (ex - x) * u * 1.04, by = y + (ey - y) * u * 1.04;
        for (const s of [-1, 1]) {
          const u1 = bx + Math.cos(ang + sway * 1.7 + s * 1.1) * (11 - k * 0.6), v1 = by + Math.sin(ang + sway * 1.7 + s * 1.1) * (11 - k * 0.6);
          line(bx, by, u1, v1, s < 0 ? gillc[1] : gillc[2], 4);
          oval(u1, v1, 1.5, 1.5, gillc[0]);
        }
      }
      trail([[x, y], [mx, my], [ex, ey]], gillc[3], 6);
    }, 1);
    trail([[x, y - 1], [mx, my - 1], [ex, ey - 1]], gillc[1], 2);
  }
  return f => {
    const t = f % 32, a = t * TAU / 32, s = Math.sin(a) * 0.2, b = Math.round(Math.sin(a) * 2);
    part("#5c1838", () => {
      trail([[91, 112], [119, 119], [135, 108], [142, 89 + b]], pink[3], 16);
      trail([[115, 115], [134, 104], [144, 84 + b]], pink[4], 8);
    }, 2);
    trail([[94, 108], [118, 113], [133, 103], [140, 90 + b]], pink[2], 4);
    for (let k = 0; k < 7; k++) px(108 + k * 5, 119 - (k > 3 ? (k - 3) * 6 : 0), pink[5]);
    part("#5c1838", () => oval(86, 111, 34, 22, ball(76, 100, 48, 36, [pink[5], pink[4], pink[3], pink[2], pink[1]])), 2);
    gill(43, 63 + b, Math.PI * 1.28, 30, s);
    gill(41, 80 + b, Math.PI * 1.02, 25, -s);
    gill(45, 94 + b, Math.PI * 0.8, 22, s);
    gill(106, 63 + b, -Math.PI * 0.28, 32, -s);
    gill(111, 80 + b, -Math.PI * 0.02, 27, s);
    gill(103, 94 + b, Math.PI * 0.2, 24, -s);
    for (const x of [53, 106]) {
      part("#5c1838", () => {
        oval(x, 126, 9, 8, ball(x - 3, 123, 13, 12, [pink[4], pink[3], pink[2], pink[1]]));
        for (const d of [-8, 0, 8]) { line(x, 129, x + d, 137, pink[3], 4); oval(x + d, 137, 2.5, 2.5, pink[2]); }
      }, 2);
    }
    part("#5c1838", () => oval(75, 79 + b, 41, 32, ball(62, 65 + b, 64, 52, [pink[5], pink[4], pink[3], pink[2], pink[1], pink[0]])), 3);
    for (let k = 0; k < 22; k++) { const x = 50 + (k * 17) % 52, y = 55 + b + (k * 7) % 15; px(x, y, pink[4]); if (k % 4 === 0) px(x + 1, y, pink[4]); }
    const blink = t >= 24 && t < 26;
    for (const x of [51, 97]) {
      if (blink) { line(x - 6, 79 + b, x, 81 + b, "#3c1028", 2); line(x, 81 + b, x + 6, 79 + b, "#3c1028", 2); }
      else {
        oval(x, 77 + b, 6.5, 7, "#24081c");
        oval(x, 79 + b, 4, 4, "#4c2040");
        oval(x - 2, 74 + b, 2.5, 2.5, "#ffffff");
        rect(x + 2, 80 + b, 2, 2, "#ffc4e0");
      }
      oval(x + (x < 75 ? -3 : 3), 89 + b, 7, 3.5, (u, v) => bay(u, v) < 0.7 ? "#ff7c9c" : null);
    }
    if (t >= 6 && t < 12) {
      part("#5c0c2c", () => oval(75, 93 + b, 5.5, 5.5, "#8c1c40"), 1);
      oval(75, 96 + b, 3, 2, "#ff8ca0");
    } else {
      arc(69, 88 + b, 6, 5, 0.2, Math.PI * 0.85, "#80244c", 2);
      arc(81, 88 + b, 6, 5, Math.PI * 0.15, Math.PI - 0.2, "#80244c", 2);
    }
    px(70, 84 + b, pink[5]); px(80, 84 + b, pink[5]);
    arc(75, 79 + b, 34, 26, Math.PI * 1.18, Math.PI * 1.42, "#ffffff", 2);
    if (t >= 9 && t < 30) {
      const d = t - 9;
      const x = 75 - d * 2.2 + Math.sin(d * 0.6) * 3, y = 93 - d * 3.6;
      const r = d < 4 ? 4 : d < 17 ? 7.5 : 5;
      part("#2c70b0", () => oval(x, y, r, r, (u, v) => {
        const q = Math.hypot(u - x, v - y) / r;
        return q > 0.72 ? "#a8e4ff" : q > 0.5 && bay(u, v) < 0.5 ? "#c8f0ff" : u + v > x + y + r * 0.5 ? "#d8f8ff" : null;
      }), 1);
      rect(x - r * 0.45, y - r * 0.45, 2, 2, "#ffffff");
      if (d > 5 && d < 18) { part("#2c70b0", () => oval(x + 13, y + 14, 3, 3, "#d8f6ff"), 1); px(x + 12, y + 13, "#ffffff"); }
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
return axolotl_pink_gills_hi;
},
function(){
const matcha_roll_cake_hi = (() => {
// Pixel Grove s1 6201-6225　#6217 渦巻く抹茶ロールケーキ　12fps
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
  const G = ["#e8f4a8", "#c8e480", "#a8cc60", "#88b048", "#6c9438", "#54782c", "#3c5c24", "#28421c"];
  const Cm = ["#ffffff", "#fffbee", "#f6efd8", "#e4d8bc", "#c8b894"];
  return f => {
    const t = f % 24;
    const j = [0, 1, 2, 3, 2, 0, -2, -2, -1, 1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const rx = 50 + j * 1.9, ry = 50 - j * 2.4, cx = 69, cy = 137 - ry;
    part("#14240c", () => {
      const side = (x, y) => {
        const h = hash(x, y);
        const l = 4.4 + (x + y * 0.6 - cx - 80) / 22;
        return pick(G, l + (h > 0.86 ? -1.6 : h < 0.14 ? 1.2 : 0) + bay(x, y) - 0.5);
      };
      oval(cx + 27, cy - 13 + j, rx, ry - 2, side);
      poly([[cx - 2, cy - ry], [cx + 27, cy - 15 - ry + j * 2], [cx + 27 + rx, cy - 13], [cx + rx, cy + 2], [cx + 19, cy + ry - 7]], side);
    }, 3);
    arc(cx + 27, cy - 13 + j, rx - 4, ry - 6, Math.PI * 1.45, Math.PI * 1.95, G[3], 2);
    part("#14240c", () => {
      oval(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const r = Math.hypot(u, v), an = (Math.atan2(v, u) / TAU + 1) % 1;
        const h = hash(x, y), d = bay(x, y) - 0.5;
        if (r > 0.94) return pick(G, 5.5 + (u + v) + d);
        if (r > 0.89) return G[3];
        const s = (r * 3.1 - an + 10) % 1;
        if (r < 0.3 || s < 0.46) {
          const e = r < 0.3 ? 0.2 : Math.abs(s - 0.23) / 0.23;
          return pick(Cm, e * e * 2.6 + (u + v) * 0.9 + 0.5 + (h > 0.92 ? 1 : 0) + d);
        }
        if (s < 0.52) return G[5];
        if (s > 0.95) return G[4];
        return pick(G, 2.2 + (u + v) * 1.1 + (h > 0.84 ? -1.5 : h < 0.14 ? 1.5 : 0) + d);
      });
    }, 3);
    for (const [u, v] of [[-0.1, -0.05], [0.14, 0.1], [-0.12, 0.2], [0.12, -0.18], [0.5, 0.15], [-0.45, -0.3], [-0.2, 0.55]]) {
      const x = cx + u * rx, y = cy + v * ry;
      part("#2c0810", () => oval(x, y, 4.5, 3.8, ball(x - 2, y - 2, 7, 6, ["#54101c", "#7c2030", "#a43840", "#cc6060"])), 1);
      rect(x - 2, y - 2, 2, 1, "#f4b0a8");
      px(x + 2, y + 1, "#f0e4d0");
    }
    arc(cx, cy, rx - 3, ry - 3, Math.PI * 1.08, Math.PI * 1.52, G[0], 2);
    for (let k = 0; k < 110; k++) {
      const x = cx - 24 + (k * 31) % 92, y = cy - ry - 10 + (k * 17) % 21 + Math.abs(x - cx - 19) * 0.18 + (k % 5);
      const i = Math.round(y) * N + Math.round(x);
      if (g[i] && g[i + 2 * N] && g[i - N]) { px(x, y, "#ffffff"); if (k % 3 === 0) rect(x, y, 2, 2, k % 2 ? "#ffffff" : "#eef8d8"); }
    }
    for (const [x, y, lag] of [[50, 38, 0], [108, 28, 8], [136, 62, 16]]) {
      const s = (t + lag) % 24;
      if (s < 8) spark(x, y + j * 2, s < 2 || s > 5 ? 5 : 9, "#c4e470", "#ffffff");
    }
    line(30, 147, 108, 147, (x, y) => x % 2 ? "#b8c4a0" : null);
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
return matcha_roll_cake_hi;
},
function(){
const chameleon_eyes_hi = (() => {
// Pixel Grove s1 6201-6225　#6218 別々に動く目の玉　12fps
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
  const G = ["#163820", "#24582c", "#357c34", "#4ea038", "#72c040", "#9cdc50", "#c8f070", "#eaffa4"];
  const skin = bake(() => {
    part("#0c2414", () => {
      poly([[49, 68], [82, 52], [115, 68], [106, 120], [82, 137], [58, 120]], (x, y) => {
        const cell = hash(x + (y >> 2) >> 2, y >> 2);
        return pick(G, 5.4 - (y - 52) / 24 - Math.max(0, x - 94) / 12 + (cell > 0.75 ? 1 : cell < 0.2 ? -1 : 0) + bay(x, y) - 0.5);
      });
    }, 3);
    arc(82, 110, 30, 17, 0.5, Math.PI - 0.5, G[0], 3);
    arc(82, 107, 30, 17, 0.6, Math.PI - 0.6, G[6]);
    for (const x of [74, 89]) { oval(x, 115, 3, 2, G[0]); px(x - 1, 113, G[6]); }
    for (let y = 58; y < 84; y += 7) { part("#163820", () => oval(82, y, 3.5, 2.5, ball(80, y - 1, 5, 4, [G[3], G[4], G[5], G[6]])), 1); }
    for (const [x, y] of [[64, 112], [100, 112], [70, 122], [94, 122], [82, 128]]) { oval(x, y, 2, 1.5, G[5]); px(x, y + 2, G[1]); }
  });
  return f => {
    stamp(skin);
    const t = f % 48;
    let L, R;
    if (t < 28) {
      const s = t / 28;
      L = [Math.cos(s * TAU * 1.5 + 2.6) * 8.5, Math.sin(s * TAU * 1.5 + 2.6) * 8.5];
      R = [Math.cos(-s * TAU * 2 - 0.4) * 8.5, Math.sin(-s * TAU * 2 - 0.4) * 8.5];
    } else L = R = [0, 0];
    const lid = t === 33 || t === 37 ? 0.5 : t >= 34 && t <= 36 ? 0 : 1;
    for (const [cx, d] of [[48, L], [116, R]]) {
      part("#0c2414", () => oval(cx, 80, 34, 34, ball(cx - 9, 70, 50, 50, G)), 3);
      for (const [rr, n, z] of [[31, 40, 1.8], [26, 32, 1.6], [21.5, 26, 1.3]]) {
        for (let k = 0; k < n; k++) {
          const a = k * TAU / n + rr;
          const x = Math.round(cx + d[0] * (1 - rr / 36) + Math.cos(a) * rr), y = Math.round(80 + d[1] * (1 - rr / 36) + Math.sin(a) * rr);
          const l = Math.round(4 - (Math.cos(a) + Math.sin(a)) * 1.8);
          oval(x, y, z, z, G[Math.min(7, l + 1)]);
          px(x + 1, y + 2, G[Math.max(0, l - 2)]);
          px(x + 2, y + 1, G[Math.max(0, l - 2)]);
        }
      }
      const ox = cx + d[0], oy = 80 + d[1];
      part("#163820", () => oval(ox, oy, 20, 20, ball(ox - 7, oy - 7, 29, 29, [G[2], G[3], G[4], G[5], G[6], G[7]])), 2);
      arc(ox, oy, 17, 17, 0, TAU, G[2]);
      if (lid === 1) {
        part("#3c1c04", () => oval(ox, oy, 14, 14, (x, y) => {
          const an = Math.atan2(y - oy, x - ox), q = Math.hypot(x - ox, y - oy) / 14;
          if (q > 0.82) return bay(x, y) < 0.5 ? "#8c4408" : "#b86410";
          const fib = Math.sin(an * 22) > 0.6 ? 0.9 : 0;
          return pick(["#c87410", "#e89814", "#ffbc20", "#ffdc40", "#fff478", "#ffffc4"], 4.6 - q * 4 + ((x - ox) + (y - oy)) / 14 - fib + bay(x, y) - 0.5);
        }), 2);
        const qx = ox + d[0] * 0.55, qy = oy + d[1] * 0.55;
        oval(qx, qy, 6, 7, "#14081c");
        arc(qx, qy, 7, 8, 0, TAU, (x, y) => bay(x, y) < 0.5 ? "#7c4008" : null);
        oval(qx - 3, qy - 3, 2.5, 2.5, "#ffffff");
        rect(qx + 2, qy + 3, 2, 2, "#b8a0d0");
      } else if (lid > 0) {
        part("#3c1c04", () => oval(ox, oy, 14, 7, grad(0, oy - 7, 0, oy + 7, ["#ffdc40", "#ffbc20", "#e89814"])), 1);
        oval(ox, oy, 4.5, 4.5, "#14081c");
        px(ox - 2, oy - 2, "#ffffff");
        arc(ox, oy + 2, 14, 10, Math.PI, TAU, G[3], 5);
        arc(ox, oy + 2, 14, 9, Math.PI, TAU, G[6]);
      } else {
        line(ox - 15, oy, ox + 15, oy, G[0], 3);
        arc(ox, oy - 8, 13, 5, 0.2, Math.PI - 0.2, G[7], 2);
        arc(ox, oy + 8, 13, 5, Math.PI + 0.2, TAU - 0.2, G[2], 2);
        for (const k of [-10, -3, 4, 11]) line(ox + k, oy + 2, ox + k - 1, oy + 7, G[1]);
      }
      arc(cx, 80, 31, 31, Math.PI * 1.1, Math.PI * 1.4, G[7], 2);
    }
    if (t >= 29 && t < 34) for (const x of [22, 142]) spark(x, 42, t < 31 ? 5 : 9, "#ffe040", "#ffffff");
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
return chameleon_eyes_hi;
},
function(){
const surgical_retractor_hi = (() => {
// Pixel Grove s1 6201-6225　#6219 外科の開創器　12fps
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
  const S = ["#ffffff", "#eef4fe", "#d2deef", "#aebcd8", "#8696b8", "#647298", "#465074", "#2c3458"];
  const steelH = (y0, h) => (x, y) => {
    const v = (y - y0) / h;
    const l = v < 0.18 ? 2 : v < 0.36 ? 0 : v < 0.55 ? 2 : v < 0.75 ? 5 : v < 0.9 ? 4 : 2;
    return pick(S, l + bay(x, y) - 0.5);
  };
  const steelV = (x0, w) => (x, y) => {
    const v = (x - x0) / w;
    const l = v < 0.15 ? 3 : v < 0.34 ? 0 : v < 0.55 ? 2 : v < 0.78 ? 4 : v < 0.9 ? 5 : 3;
    return pick(S, l + bay(x, y) - 0.5);
  };
  return f => {
    const t = f % 32;
    const k = t < 12 ? t / 12 : t < 18 ? 1 : t < 30 ? 1 - (t - 18) / 12 : 0;
    const open = k * k * (3 - 2 * k);
    const gap = Math.round(17 + open * 15);
    const turnW = Math.abs(Math.cos(t * TAU / 8));
    part("#141830", () => rect(19, 113, 120, 12, steelH(113, 12)), 2);
    for (let x = 24; x < 136; x += 6) { line(x + 3, 116, x, 122, S[6], 2); line(x + 5, 116, x + 2, 122, S[1]); }
    part("#141830", () => {
      rect(139, 110, 7, 18, steelV(139, 7));
      const w = Math.max(5, Math.round(turnW * 17));
      oval(142, 101, 5, w * 0.7 + 3, ball(140, 101 - w * 0.4, 8, w + 4, [S[5], S[4], S[3], S[1], S[0]]));
      oval(142, 137, 5, w * 0.7 + 3, ball(140, 137 - w * 0.4, 8, w + 4, [S[6], S[5], S[4], S[2], S[1]]));
    }, 2);
    px(140, 98, S[0]); px(140, 99, S[0]);
    for (const s of [-1, 1]) {
      const x = 82 + s * gap;
      for (const [dx, dy, far] of [[-s * 8, -12, 1], [0, 0, 0]]) {
        const X = x + dx;
        const pts = [[X, 110 + dy], [X, 58 + dy], [X + s * 3, 46 + dy], [X + s * 9, 37 + dy], [X + s * 18, 33 + dy], [X + s * 25, 37 + dy], [X + s * 28, 45 + dy], [X + s * 28, 53 + dy]];
        part("#141830", () => {
          trail(pts, far ? S[4] : S[3], 9);
          poly([[X + s * 24, 51 + dy], [X + s * 33, 51 + dy], [X + s * 22, 68 + dy]], far ? S[4] : S[2]);
        }, 2);
        trail(pts.map(([u, v]) => [u - 2, v - 1]), far ? S[3] : S[1], 3);
        trail(pts.slice(0, 6).map(([u, v]) => [u - 3, v - 2]), far ? S[2] : S[0]);
        trail(pts.map(([u, v]) => [u + 2, v + 1]), far ? S[6] : S[5], 2);
        line(X + s * 31, 52 + dy, X + s * 23, 65 + dy, far ? S[2] : S[0]);
      }
      part("#141830", () => rect(x - 11, 104, 23, 27, steelV(x - 11, 23)), 2);
      rect(x - 11, 108, 23, 2, S[6]); rect(x - 11, 110, 23, 1, S[0]);
      rect(x - 11, 126, 23, 2, S[6]); rect(x - 11, 128, 23, 1, S[0]);
      part("#2c3458", () => oval(x, 118, 5.5, 5.5, ball(x - 2, 116, 8, 8, [S[5], S[3], S[1], S[0]])), 1);
      line(x - 3, 121, x + 3, 115, S[6], 2);
      part("#141830", () => arc(x + s * 3, 139, 9, 9, 0, TAU, S[3], 5), 2);
      arc(x + s * 3, 139, 10, 10, Math.PI * 1.05, Math.PI * 1.65, S[0], 2);
      arc(x + s * 3, 139, 8, 8, 0.2, Math.PI * 0.8, S[5], 2);
    }
    if (t < 24) {
      const u = t / 24;
      for (const s of [-1, 1]) {
        const y = 106 - u * 64;
        const X = 82 + s * gap + (y < 50 ? s * 10 : 0);
        line(X - 2, Math.min(108, y + 10), X - 2, Math.min(108, y + 2), "#c4ecff", 2);
        spark(X, Math.max(34, y), t % 8 < 4 ? 8 : 5, "#7cd4ff", "#ffffff");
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
return surgical_retractor_hi;
},
function(){
const electric_knife_hi = (() => {
// Pixel Grove s1 6201-6225　#6220 電動カービングナイフ　12fps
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
  const S = ["#ffffff", "#eaf2fe", "#c8d6ec", "#a0b0d0", "#788ab0", "#566488"];
  const P0 = ["#ffffff", "#f6f8ff", "#e4e8f6", "#c8cee4", "#a4accc", "#7c84ac"];
  return f => {
    const t = f % 24;
    const off = [5, 5, -5, -5][t % 4];
    const jit = t % 2;
    const a = -0.5, P = turn(79, 82, a);
    const co = Math.cos(a), si = Math.sin(a);
    const lv = (x, y) => -(x - 79) * si + (y - 82) * co;
    function blade(dv, du, front) {
      part("#141830", () => {
        const pts = [P(6, dv - 8), P(-54 + du, dv - 8), P(-65 + du, dv - 4), P(-64 + du, dv), P(-60 + du, dv + 5)];
        for (let u = -55; u < 4; u += 7) pts.push(P(u + du, dv + 6), P(u + 5 + du, dv + 12), P(u + 6 + du, dv + 6));
        pts.push(P(6, dv + 6));
        poly(pts, (x, y) => {
          const v = lv(x, y) - dv;
          const l = v < -5 ? 1 : v < -2 ? 0 : v < 1 ? 2 : v < 2.5 ? 4 : v < 5 ? 1 : 3;
          return pick(S, l + (front ? 0 : 1.6) + bay(x, y) - 0.5);
        });
      }, 2);
      line(...P(-54 + du, dv - 7), ...P(2, dv - 7), front ? S[0] : S[2]);
      for (let u = -52; u < 2; u += 7) line(...P(u + du, dv + 6), ...P(u + 4 + du, dv + 10), front ? S[0] : S[3]);
      if (front) { line(...P(-44 + du, dv - 2), ...P(-24 + du, dv - 2), S[0], 2); for (const u of [-6, 0]) { const [x, y] = P(u, dv - 1); oval(x, y, 1.5, 1.5, S[5]); px(x - 1, y - 1, S[0]); } }
    }
    blade(-10, -off, false);
    blade(3, off, true);
    const cord = [P(60, 4), P(64, 13), P(62, 24), P(52, 30), P(43, 33), P(41, 42 + jit)];
    part("#141428", () => trail(cord, "#585878", 5), 1);
    trail(cord.map(([x, y]) => [x - 1, y - 1]), "#9494b4");
    part("#1c1c38", () => {
      poly([P(0, -21), P(5, -25), P(14, -27), P(54, -25), P(66, -18), P(71, -8), P(71, 10), P(64, 18), P(54, 23), P(40, 20), P(32, 12), P(8, 17), P(0, 10)], (x, y) => {
        const v = lv(x, y);
        return pick(P0, (v + 24) / 10.5 + (bay(x, y) - 0.5) * 0.8);
      });
    }, 3);
    line(...P(10, -23), ...P(52, -22), "#ffffff", 3);
    line(...P(8, 12), ...P(30, 8), P0[4], 2);
    line(...P(31, 9), ...P(41, 16), P0[5]);
    part("#8c94b4", () => poly([P(36, 8), P(62, 4), P(64, 12), P(56, 18), P(42, 16)], (x, y) => (x + y) % 5 === 0 ? P0[2] : P0[4]), 1);
    part("#4c0c20", () => poly([P(18, -15), P(22, -17), P(44, -16), P(51, -8), P(45, -2), P(20, -2), P(16, -8)], grad(...P(30, -18), ...P(30, 0), ["#ffa0a0", "#ff6068", "#e83848", "#b81c38"])), 2);
    line(...P(22, -14), ...P(40, -13), "#ffd0d0", 2);
    for (let u = 24; u < 43; u += 6) { line(...P(u, -8), ...P(u, -5), "#8c1030", 2); }
    for (let u = 53; u < 66; u += 5) { line(...P(u, -8), ...P(u, 1), P0[4], 2); line(...P(u + 2, -8), ...P(u + 2, 1), P0[0]); }
    part("#141830", () => poly([P(-1, -21), P(8, -23), P(8, 17), P(-1, 12)], (x, y) => pick(S, 2 + (lv(x, y) + 20) / 14 + bay(x, y) - 0.5)), 1);
    line(...P(2, -18), ...P(2, 9), S[0]);
    if (t >= 4 && t < 14) {
      const [x, y] = P(-62 + off, -6);
      spark(x, y, t < 6 || t > 11 ? 5 : 11, "#ffe050", "#ffffff");
    }
    for (const [u, v] of [[-46, -28], [-23, -30]]) {
      const d = off > 0 ? 0 : 7;
      line(...P(u - d, v), ...P(u + 14 - d, v), "#78a8e8", 2);
      line(...P(u + 4 - d, v), ...P(u + 10 - d, v), "#c4e0ff");
    }
    for (const u of [-41, -18]) {
      const d = off > 0 ? 7 : 0;
      line(...P(u - d, 26), ...P(u + 14 - d, 26), "#78a8e8", 2);
      line(...P(u + 4 - d, 26), ...P(u + 10 - d, 26), "#c4e0ff");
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
return electric_knife_hi;
}
]);
