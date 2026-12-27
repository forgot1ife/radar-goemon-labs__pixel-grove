window.pixelBatch("6181-iso",[
function(){
const apothecary_scale_iso = (() => {
// Pixel Grove s4 6176-6200　#6181 真鍮の薬屋はかり　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 64;
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 画面座標の円柱。(cx, ty) が上面の中心。cs は暗→明
function cyl(cx, ty, rx, h, cs, top, oc = K) {
  const ry = rx / 2;
  part(oc, () => {
    oval(cx, ty + h, rx, ry, bands(cx, rx, cs));
    rect(cx - rx, ty, rx * 2 + 1, h, bands(cx, rx, cs));
    oval(cx, ty, rx, ry, top);
  });
}

const paint = (() => {
const brass = ["#5c3414", "#8c5a18", "#c08c24", "#ecbc3c", "#ffe470", "#fff8c4"];
const post = bake(() => {
  cyl(40, 60, 16, 5, brass.slice(0, 5), ball(36, 57, 19, 10, brass.slice(1)));
  cyl(40, 55, 9, 4, brass.slice(0, 5), brass[4]);
  cyl(40, 17, 2.5, 38, brass.slice(0, 5), brass[4]);
  for (const y of [28, 45]) cyl(40, y, 4, 2, brass.slice(0, 5), brass[4]);
  part(K, () => { oval(40, 9, 3, 3, ball(39, 8, 4, 4, brass)); rect(39, 12, 3, 3, brass[2]); });
});
return f => {
  const t = f % 48;
  const lift = Math.sin(t / 16 * TAU) * 4 * (1 - t / 56);
  stamp(post);
  const ends = [[18, 11 + lift, 0], [62, 23 - lift, 1]];
  const pan = ([x, y0, i]) => {
    const y = Math.round(y0), py = y + 23;
    part(K, () => oval(x, y, 2, 2, brass[4]));
    for (let k = 2; k < 22; k++) {
      line(x - k * 0.42, y + k, x - k * 0.42, y + k, k % 2 ? brass[3] : brass[1]);
      px(x + k * 0.42, y + k, k % 2 ? brass[3] : brass[1]);
      if (k < 19) px(x, y + k * 0.95, k % 2 ? brass[2] : brass[0]);
    }
    part(K, () => { oval(x, py + 3, 10, 5, bands(x, 10, brass.slice(0, 5))); rect(x - 10, py, 21, 3, bands(x, 10, brass.slice(0, 5))); oval(x, py, 10, 5, brass[4]); });
    oval(x, py, 8, 3.5, brass[2]);
    if (i === 0) {
      const iron = ["#4c3424", "#745228", "#a87c34", "#d8ac48", "#fcdc80"];
      cyl(x - 3, py - 7, 3.5, 7, iron, iron[4]);
      rect(x - 4, py - 10, 3, 2, iron[3]);
      cyl(x + 4, py - 3, 2.5, 4, iron, iron[4]);
    } else {
      line(x, py, x - 1, py - 9, "#2c6438", 2);
      for (const [dx, dy, c] of [[-4, -2, "#3c8c40"], [4, -3, "#58ac48"], [-3, -7, "#6cc050"], [3, -9, "#98dc68"], [0, -12, "#b8ec80"], [0, -1, "#48a044"]]) part("#143c28", () => oval(x + dx, py + dy, 3, 2, c));
      px(x - 5, py - 5, "#ec84cc"); px(x + 5, py - 7, "#ffa4e0"); px(x + 1, py - 3, "#ec84cc");
    }
    arc(x, py, 10, 5, 0.1, 3.04, brass[5]);
  };
  pan(ends[0]);
  part(K, () => line(18, 11 + lift, 62, 23 - lift, brass[3], 3));
  line(19, 10 + lift, 61, 22 - lift, brass[5]);
  part(K, () => oval(40, 17, 4, 4, ball(39, 16, 5, 5, brass)));
  oval(40, 17, 1, 1, "#e4485c");
  pan(ends[1]);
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
return apothecary_scale_iso;
},
function(){
const scroll_mimic_iso = (() => {
// Pixel Grove s4 6176-6200　#6182 巻物化けの小さな妖怪　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 40;
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}

const paint = (() => {
const paper = ["#a4805c", "#c8a474", "#e4c890", "#f8e4b4", "#fff6d8"];
const silk = ["#3c2060", "#5c3488", "#8450ac", "#a878cc"];
const lac = ["#3c1818", "#6c2c24", "#984c2c", "#c87c3c"];
const R = 12, L = 17;
const roll = bake(() => {
  part(K, () => {
    for (let i = 0; i < 24; i++) {
      const a = -0.9 + i * 3.4 / 24, b = a + 3.4 / 24 + 0.02;
      const l = Math.sin(a) * 0.8 + 0.3 + Math.cos(a) * 0.25;
      const seg = (x0, x1, cs, n) => poly([at(x0, Math.cos(a) * R, Math.sin(a) * R), at(x1, Math.cos(a) * R, Math.sin(a) * R), at(x1, Math.cos(b) * R, Math.sin(b) * R), at(x0, Math.cos(b) * R, Math.sin(b) * R)], (x, y) => pick(cs, l * n + (bay(x, y) - 0.5) * 0.8));
      seg(-L, L, paper, 4.6);
      seg(-L + 3, -L + 10, silk, 3.8);
      seg(L - 10, L - 3, silk, 3.8);
      for (const x of [-L + 2, -L + 10, L - 11, L - 3]) seg(x, x + 1, ["#a87420", "#e8b834", "#ffe070"], 3);
    }
  });
  for (let k = 0; k < 12; k++) { const a = 0.1 + (k % 4) * 0.35; for (const x of [-L + 6, L - 7]) { const p = at(x, Math.cos(a) * R, Math.sin(a) * R); px(p[0], p[1], k % 2 ? "#ffe070" : "#e8b834"); } }
  part(K, () => {
    const pts = [];
    for (let i = 0; i < 20; i++) { const a = i * TAU / 20; pts.push(at(L, Math.cos(a) * R, Math.sin(a) * R)); }
    poly(pts, paper[1]);
  });
  for (const r of [0.75, 0.5, 0.25]) for (let i = 0; i < 30; i++) { const a = i * TAU / 30; const p = at(L, Math.cos(a) * R * r, Math.sin(a) * R * r); px(p[0], p[1], r === 0.5 ? paper[3] : paper[0]); }
});
return f => {
  const t = (f + 12) % 32;
  const open = t < 8 ? ease(t, 2, 7) : t < 22 ? 1 : 1 - ease(t, 22, 27);
  const rod = (x, s) => {
    const tw = (t + (s > 0 ? 5 : 0)) % 16;
    const lift = [0, -2, -4, -1, 1, 0, 0, 0, -2, -1, 0, 0, 0, 0, 0, 0][tw];
    const a = at(x, 0, 0), b = at(x + s * 5, 0, 0);
    b[1] += lift;
    part(K, () => line(a[0], a[1], b[0], b[1], lac[2], 4), 1, lac[3], lac[0]);
    part(K, () => oval(b[0] + s * 1.5, b[1], 3.5, 5.5, ball(b[0], b[1] - 2, 5, 7, lac)));
    part(K, () => oval(b[0] + s * 3.5, b[1], 1.3, 2.6, "#f4c040"), 1, "#fff4a0");
  };
  rod(-L, -1);
  stamp(roll);
  rod(L, 1);
  const q = (x, z) => [...at(x, R * Math.cos(Math.asin(Math.max(-0.9, Math.min(0.9, z / R)))), z)];
  for (const x of [-6, 6]) {
    const [sx, sy] = q(x, 7);
    part(K, () => oval(sx, sy, 4.5, 4.5, "#ffe858"), 1, "#fffbc0", "#e0a020");
    if (t === 14 || t === 15) { oval(sx, sy, 4.5, 4.5, paper[2]); line(sx - 3, sy, sx + 3, sy, K); }
    else { rect(sx - 1 + (t < 16 ? 1 : 0), sy - 3, 2, 7, K); px(sx - 2, sy - 2, "#ffffff"); }
    line(sx - 5, sy - 6 + (x < 0 ? -1 : 2), sx + 4, sy - 6 + (x < 0 ? 2 : -1), K, 2);
  }
  const h = 1 + open * 7;
  const mouth = [q(-10, -1), q(-4, 0), q(4, 0), q(10, -1), q(7, -2 - h), q(0, -3 - h), q(-7, -2 - h)];
  part(K, () => poly(mouth, "#4c0c2c"));
  for (let x = -8; x <= 6; x += 4) {
    const a = q(x, -0.5), b = q(x + 3, -0.5), c = q(x + 1.5, -3.5);
    poly([a, b, c], "#fffcf0");
    if (h > 3) poly([q(x + 1, -2 - h), q(x + 3, -2 - h), q(x + 2, -h + 0.5)], "#fffcf0");
  }
  const len = Math.round(open * 13), sway = osc(t, 16, 2);
  if (len > 1) {
    const [tx, ty] = q(0, -h - 0.5);
    part("#6c1030", () => {
      poly([[tx - 5, ty - 2], [tx + 5, ty + 2], [tx + 5 + sway - 3, ty + len], [tx + sway - 4, ty + len + 3], [tx - 7 + sway, ty + len + 1], [tx - 8, ty + len - 4]], (x, y) => (x < tx - 2 + sway * 0.5 ? "#ff7c88" : "#e4405c"));
      line(tx, ty, tx - 3 + sway, ty + len, "#ac2440");
    });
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
return scroll_mimic_iso;
},
function(){
const street_cellist_iso = (() => {
// Pixel Grove s4 6176-6200　#6183 街角のチェロ奏者　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 64;
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const skin = ["#cc8064", "#f4b48c", "#ffd8b4"];
const coat = ["#222444", "#363c64", "#505a8c", "#7280b0"];
const amber = ["#4c1c18", "#84301c", "#bc541c", "#e88830", "#ffbc5c", "#ffe4a0"];
const man = bake(() => {
  oval(38, 70, 26, 6, mix(null, "#8c94b4", 0.5));
  box(-19, -5, 0, 14, 14, 13, ["#d89c5c", "#a8683c", "#7c4428"], K, "#ffd094");
  const hip = at(-12, 2, 14);
  part(K, () => { trail([hip, [hip[0] - 4, hip[1] + 5], [hip[0] - 6, hip[1] + 14]], coat[1], 6); }, 1, coat[2], coat[0]);
  part(K, () => oval(hip[0] - 7, hip[1] + 16, 5, 2.5, "#5c2c24"), 1, "#a45c3c");
  part(K, () => trail([hip, [hip[0] + 15, hip[1] + 7], [hip[0] + 19, hip[1] + 17]], coat[2], 6), 1, coat[3], coat[0]);
  part(K, () => oval(hip[0] + 21, hip[1] + 19, 5, 2.5, "#5c2c24"), 1, "#a45c3c");
  part(K, () => poly([[24, 27], [33, 24], [40, 29], [40, 50], [28, 52], [22, 46]], (x, y) => pick(coat, 3.2 - (x - 22) / 9 - (y - 24) / 40 + (bay(x, y) - 0.5) * 0.7)), 1, coat[3], coat[0]);
  part(K, () => oval(33, 17, 7, 8, ball(30, 15, 10, 11, skin)), 1);
  part(K, () => { oval(31, 11, 9, 5, ball(28, 9, 11, 8, ["#3c1820", "#682c28", "#944c30", "#bc7844"])); oval(25, 15, 4, 6, "#682c28"); }, 1);
  line(31, 17, 33, 17, K); line(36, 18, 38, 18, K);
  px(32, 20, "#ff9484"); px(39, 21, "#ff9484"); line(34, 22, 36, 22, "#a43c3c");
  part(K, () => { poly([[25, 23], [33, 27], [41, 25], [40, 30], [31, 31], [24, 27]], "#dc343c"); poly([[26, 28], [32, 29], [27, 42], [21, 39]], "#b42438"); }, 1, "#ff7460", "#7c1430");
});
const cello = bake(() => {
  part(K, () => line(51, 44, 59, 14, "#3c1820", 4));
  line(50, 42, 57, 15, "#7c3c2c");
  part(K, () => { oval(60, 12, 3.5, 3.5, ball(59, 11, 5, 5, amber)); rect(55, 10, 3, 2, K); rect(56, 16, 3, 2, K); });
  const body = (dx, dy, c) => { oval(49 + dx, 43 + dy, 8, 8, c); oval(48 + dx, 56 + dy, 11, 10, c); oval(49 + dx, 49 + dy, 6, 5, c); };
  part(K, () => { for (let k = 4; k > 0; k--) body(k, -(k >> 1), k > 2 ? amber[0] : amber[1]); body(0, 0, ball(44, 47, 17, 19, amber)); });
  arc(48, 56, 9, 8.5, 2.2, 3.7, amber[5]); arc(49, 43, 6.5, 6.5, 3.4, 4.8, amber[5]);
  oval(40, 49, 2, 3, ""); oval(58, 50, 2, 3, "");
  arc(43, 53, 2, 5, -1.4, 1.4, K); arc(54, 54, 2, 5, 1.75, 4.55, K);
  line(49, 37, 47, 60, "#fff4d8"); line(51, 37, 49, 60, "#c8ac88");
  rect(45, 60, 6, 2, K);
  line(48, 66, 48, 70, "#c8d0e4", 2);
});
return f => {
  const t = f % 24, s = Math.sin(t / 24 * TAU);
  const bx = Math.round(s * 6);
  stamp(man);
  stamp(cello);
  part(K, () => trail([[39, 29], [52, 34], [55, 26]], coat[2], 3), 1, coat[3]);
  part(K, () => oval(55, 25 + osc(t, 6, 1), 2.4, 2.6, skin[1]), 1, skin[2]);
  part(K, () => line(30 + bx, 55, 63 + bx, 46, "#a45c28"), 1);
  line(31 + bx, 57, 62 + bx, 49, "#fff8e4");
  part(K, () => trail([[27, 29], [19 + bx * 0.3, 42], [29 + bx, 53]], coat[2], 4), 1, coat[3], coat[0]);
  part(K, () => oval(31 + bx, 54, 2.6, 2.6, skin[1]), 1, skin[2]);
  [[66, 36, 0], [68, 60, 12], [12, 32, 6]].forEach(([x, y, lag]) => {
    const u = (t + lag) % 24;
    if (u > 19) return;
    const nx = x + Math.round(Math.sin(u / 4) * 2), ny = y - (u * 0.9 | 0);
    part("#7c4814", () => { oval(nx, ny, 2, 1.5, "#ffc830"); line(nx + 2, ny, nx + 2, ny - 7, "#ffc830"); line(nx + 2, ny - 7, nx + 5, ny - 5, "#fff090"); });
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
return street_cellist_iso;
},
function(){
const shield_verified_pulse_iso = (() => {
// Pixel Grove s4 6176-6200　#6184 認証済みの青い盾マーク　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 40;
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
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
const blue = ["#101c58", "#1c3488", "#2450b4", "#2c74dc", "#48a0f8", "#84ccff", "#d4f0ff"];
const at2 = (u, v, d = 0) => [39 + u + d, 41 + u * 0.5 - v - d * 0.5];
const outer = [[0, 27], [22, 19], [19, -10], [0, -29], [-19, -10], [-22, 19]];
const inner = [[0, 22], [17, 16], [15, -8], [0, -23], [-15, -8], [-17, 16]];
const plate = bake(() => {
  oval(41, 72, 15, 3, mix(null, "#8c94b4", 0.5));
  part(K, () => {
    for (let d = 8; d > 0; d--) poly(outer.map(([u, v]) => at2(u, v, d)), d > 6 ? blue[0] : d > 3 ? blue[1] : blue[2]);
    poly(outer.map(([u, v]) => at2(u, v)), (x, y) => pick(blue, 5.4 - (x - 16) / 24 - (y - 10) / 24 + (bay(x, y) - 0.5) * 0.7));
  });
  part(blue[0], () => poly(inner.map(([u, v]) => at2(u, v)), (x, y) => pick(blue, (x < 39 ? 3.8 : 2.8) - (y - 30) / 30 + (bay(x, y) - 0.5) * 0.6)));
  trail(outer.concat([outer[0]]).map(([u, v]) => at2(u, v)), blue[5]);
  trail([at2(0, 27), at2(0, 27, 8), at2(22, 19, 8), at2(22, 19)], blue[4]);
  trail([at2(0, 20), at2(-15, 14), at2(-13, -7), at2(0, -21)], blue[4]);
});
return f => {
  const t = f % 36;
  stamp(plate);
  const pop = t >= 18 && t < 24 ? 1 : 0;
  const tick = d => [at2(-11, 1 + pop, d), at2(-3, -8, d), at2(12, 9 + pop, d)];
  part("#0c1c58", () => { for (let d = 0; d >= -2; d--) trail(tick(d - pop), d === -2 ? "#ffffff" : "#8cb4e8", 5); });
  const s = t * 8 - 32;
  const light = {};
  for (let i = 0; i < 6; i++) light[col(blue[i])] = col(blue[Math.min(6, i + 2)]);
  for (let y = 5; y < 74; y++) {
    for (let x = 12; x < 72; x++) {
      const d = x + y * 0.6 - s, i = y * N + x, v = light[g[i]];
      if (v && d >= 0 && d < 12 && (d < 6 || d > 8)) g[i] = v;
    }
  }
  for (const [x, y, lag] of [[68, 13, 0], [12, 54, 12], [66, 62, 24]]) {
    const u = (t + lag) % 36;
    if (u < 12) spark(x, y, u < 3 || u > 8 ? 2 : 4, "#48a8ff", "#ffffff");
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
return shield_verified_pulse_iso;
},
function(){
const capybara_yuzu_bath_iso = (() => {
// Pixel Grove s4 6176-6200　#6185 ゆず風呂の丸いカピバラ　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 54;
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
}
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}

const paint = (() => {
const fur = ["#48241c", "#6c3c24", "#945830", "#b87c40", "#d8a45c", "#f4cc8c"];
const wd = ["#54281c", "#7c4024", "#ac6430", "#d49048", "#f4bc6c"];
const yuzu = ["#c87c14", "#f4ac1c", "#ffd430", "#ffee68", "#fffbc0"];
const tub = bake(() => {
  const side = bands(40, 31, wd);
  part(K, () => { oval(40, 62, 29, 13, side); poly([[8, 49], [72, 49], [69, 62], [11, 62]], side); });
  for (let i = 1; i < 10; i++) { const a = i * Math.PI / 10; line(40 + Math.cos(a) * 31, 49 + Math.sin(a) * 15, 40 + Math.cos(a) * 29, 62 + Math.sin(a) * 13, wd[0]); }
  for (const [y, rx] of [[53, 31], [61, 29.5]]) { arc(40, y, rx, 14.5, 0.04, 3.1, "#c4ccdc"); arc(40, y + 1, rx, 14.5, 0.04, 3.1, "#646c8c"); }
  part(K, () => oval(40, 49, 32, 15.5, wd[4]), 1, "#ffe4a4", wd[2]);
  oval(40, 49, 28, 13, grad(36, 62, ["#3c9cb0", "#5cc0cc", "#90e0dc", "#c4f8ec"]));
});
const head = bake(() => {
  part(K, () => oval(36, 47, 17, 9, ball(30, 43, 23, 15, fur)));
  part(K, () => {
    oval(36, 33, 13, 12, ball(30, 27, 20, 18, fur));
    poly([[36, 25], [50, 32], [52, 41], [44, 46], [34, 42]], ball(36, 30, 19, 17, fur));
  });
  part(fur[0], () => { poly([[44, 33], [52, 37], [53, 42], [47, 46], [41, 43], [40, 37]], (x, y) => pick(["#4c2820", "#6c3c2c", "#8c5438", "#ac7048"], 3.4 - (y - 33) / 4 + (bay(x, y) - 0.5))); });
  px(47, 38, K); px(48, 38, K); px(51, 40, K); px(50, 40, K);
  line(46, 42, 48, 44, K);
  arc(33, 33, 3, 2, 0.2, 2.95, K); arc(45, 30, 2.5, 1.8, 0.2, 2.95, K);
  oval(34, 39, 2, 1, "#e87864");
});
return f => {
  const t = f % 48, bob = osc(t, 24, 1);
  stamp(tub);
  const tw = t >= 30 && t < 36 ? [2, 3, 0, 2, 3, 1][t - 30] : 0;
  const ear = (x, y) => { part(K, () => oval(x, y, 3, 4, fur[2]), 1, fur[4]); oval(x, y + 1, 1, 2, fur[0]); };
  ear(25, 22 + bob);
  ear(45, 21 + bob + tw);
  stamp(head, 0, bob);
  part("#8c5414", () => oval(36, 17 + bob, 6.5, 5.5, ball(33, 14 + bob, 9, 8, yuzu)));
  px(34, 18 + bob, "#e89c18"); px(39, 16 + bob, "#e89c18"); px(37, 20 + bob, "#e89c18");
  part("#143c24", () => poly([[37, 12 + bob], [42, 8 + bob], [47, 10 + bob], [42, 14 + bob]], "#4cac48"), 1, "#94dc6c");
  line(36, 12 + bob, 37, 9 + bob, "#5c3420", 2);
  arc(36, 51 + bob, 19, 6, 0.1, 3.04, "#e8fffc");
  const yz = 53 + osc(t, 16, 1, 0.3);
  part("#8c5414", () => oval(58, yz, 4.5, 3.5, ball(56, yz - 2, 6, 5, yuzu)));
  part("#8c5414", () => oval(19, 55 - (yz - 53), 3.5, 3, ball(18, 54 - (yz - 53), 5, 4, yuzu)));
  for (const [x, lag] of [[13, 0], [66, 9], [58, 26]]) {
    const u = (t + lag) % 24;
    for (let k = 0; k < 10; k++) {
      const y = 41 - u - k;
      if (u < 20 || k < 5) px(x + Math.round(Math.sin((y + lag) / 3) * 2), y, "#a8c8e0");
      if (k < 7) px(x + 1 + Math.round(Math.sin((y + lag) / 3) * 2), y, "#e4f2fc");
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
return capybara_yuzu_bath_iso;
},
function(){
const melon_pan_crust_iso = (() => {
// Pixel Grove s4 6176-6200　#6186 格子模様の焼きたてメロンパン　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 47;
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}

const paint = (() => {
const crust = ["#743414", "#a0501c", "#cc7c20", "#ec9c2c", "#fcbc40", "#ffd864", "#ffec98"];
const dough = ["#a46c40", "#cc9858", "#e8c07c", "#fce0a8", "#fff4d0"];
const R = 24, H = 20;
const hz = (x, y) => H * Math.pow(Math.max(0, 1 - (x * x + y * y) / (R * R)), 0.5);
const bread = bake(() => {
  oval(40, 61, 34, 9, mix(null, "#8c94b4", 0.5));
  part(K, () => { oval(40, 52, 34, 16, grad(45, 68, [dough[3], dough[2], dough[1], dough[0]])); oval(40, 48, 34, 16, grad(34, 64, [dough[4], dough[3], dough[2]])); });
  part(crust[0], () => {
    oval(40, 47, 33, 15.5, ball(33, 40, 42, 28, crust));
    oval(40, 40, 31, 22, ball(32, 30, 42, 32, crust));
  });
  for (let k = -3; k <= 3; k++) {
    const c = k * 7 + 2;
    for (let s = -R; s <= R; s += 0.5) {
      for (const [x, y] of [[c, s], [s, c]]) {
        if (x * x + y * y > R * R * 0.93) continue;
        const [sx, sy] = at(x, y, hz(x, y));
        px(sx, sy, crust[x + y > 10 ? 1 : 2]);
        px(sx, sy - 1, crust[x + y > 10 ? 4 : 6]);
      }
    }
  }
  for (let k = 0; k < 60; k++) {
    const x = -18 + hash(k, 3) * 36, y = -18 + hash(k, 5) * 36;
    if (x * x + y * y > 300) continue;
    const [sx, sy] = at(x, y, hz(x, y));
    px(sx, sy - 1, k % 3 ? "#fffaf0" : "#fff0c4");
    if (k % 4 === 0) px(sx + 1, sy - 1, "#fffaf0");
  }
  arc(38, 38, 24, 16, 3.6, 4.4, "#fff8d0", 2);
});
return f => {
  const t = f % 36;
  stamp(bread);
  [[24, 35, 0], [48, 28, 12], [59, 45, 24], [34, 47, 18]].forEach(([x, y, lag]) => {
    const u = (t + lag) % 36;
    if (u < 9) spark(x, y, u < 2 || u > 6 ? 1 : 3, "#fff4b0", "#ffffff");
  });
  for (let i = 0; i < 3; i++) {
    const u = (t + i * 12) % 36, x = 26 + i * 14;
    for (let k = 0; k < 8 && u < 30; k++) {
      const y = 19 - (u * 0.3 | 0) - k;
      if (y < 6) continue;
      const xx = x + Math.round(Math.sin((k + u) / 2.2) * 2);
      px(xx, y, "#b8a8c4");
      if (k > 1 && k < 6) px(xx + 1, y, "#e8dcec");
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
return melon_pan_crust_iso;
},
function(){
const cat_paw_stretch_iso = (() => {
// Pixel Grove s4 6176-6200　#6187 ぱっと開く猫の肉球　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 39;
const memo = {};
let B = [N, N, 0, 0];
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
// 球面陰影 (cs は暗→明、光源は左上)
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}

const paint = (() => {
const cream = ["#a4705c", "#cc9c7c", "#ecc8a0", "#fce0bc", "#fff0d8", "#fffbf0"];
const pink = ["#a43c64", "#d45478", "#f47890", "#ff9cac", "#ffc8cc"];
return f => {
  const t = f % 36;
  const s = t < 6 ? 0 : t < 24 ? ease(t, 6, 14) : 1 - ease(t, 24, 32);
  const toes = [[1, -17, -1], [-13, -9.5, -0.35], [-13, 7.5, 0.35], [1, 16, 1]].map(([x, y, d]) => [x * (x < 0 ? 0.82 + 0.3 * s : 0.8), y * (0.8 + 0.26 * s), d]);
  const P3 = (x, y, z) => at(x * 0.88, y * 0.88, z);
  const flat = (x, y, z, r, c) => { const [sx, sy] = P3(x, y, z); oval(sx, sy, r * 1.14, r * 0.6, c); };
  const [ax, ay] = P3(3, 0, 0);
  oval(ax + 2, ay + 15, 20, 6, mix(null, "#8c94b4", 0.5));
  part(K, () => {
    for (let z = 0; z <= 8; z++) {
      const c = z === 8 ? ball(34, 30, 34, 26, cream.slice(2)) : cream[z < 3 ? 1 : 2];
      poly([P3(2, -9, z), P3(21, -8, z), P3(21, 8, z), P3(2, 9, z)], z === 8 ? cream[4] : c);
      flat(21, 0, z, 8, c);
      flat(2, 0, z, 13 + s, c);
      for (const [x, y] of toes) flat(x, y, z, 6.3 + s * 0.5, c);
    }
  });
  for (const [x, y] of toes) { const [sx, sy] = P3(x, y, 8); arc(sx, sy, (6.3 + s * 0.5) * 1.14, (6.3 + s * 0.5) * 0.6, -0.2, 2.6, cream[1]); }
  if (s > 0.25) {
    for (const [x, y, d] of toes) {
      const len = 3 + s * 5;
      const dx = x - 6, dy = y, m = Math.hypot(dx, dy) || 1;
      const base = P3(x + dx / m * 5, y + dy / m * 5, 9), tip = P3(x + dx / m * (5 + len), y + dy / m * (5 + len), 9);
      part("#54405c", () => poly([[base[0] - 2, base[1]], [tip[0], tip[1] - 2], [base[0] + 2, base[1] + 1]], "#ffffff"));
    }
  }
  for (const [x, y] of toes) {
    for (let z = 9; z <= 10; z++) flat(x - 0.5, y, z, 3.5 + s * 0.4, z === 10 ? pink[2] : pink[0]);
    const [sx, sy] = P3(x - 0.5, y, 10);
    line(sx - 2, sy - 1, sx, sy - 1, pink[4]);
  }
  part(pink[0], () => {
    for (let z = 9; z <= 10; z++) {
      const c = z === 10 ? ball(34, 34, 18, 12, pink.slice(1)) : pink[1];
      flat(2, 0, z, 6.5 + s, c);
      flat(8, -6 - s, z, 4, c);
      flat(8, 6 + s, z, 4, c);
      flat(6, 0, z, 6, c);
    }
  });
  const [hx, hy] = P3(0, 1, 11);
  line(hx - 4, hy - 1, hx, hy - 2, pink[4]);
  for (const x of [13, 16, 19]) { const a = P3(x, 0, 8), b = P3(x + 2, 0, 8); line(a[0], a[1], b[0], b[1], cream[2]); }
  if (t >= 14 && t < 22) { spark(11, 15, t < 16 || t > 19 ? 1 : 3, "#ff7ca0", "#ffffff"); spark(67, 17, t < 16 || t > 19 ? 1 : 3, "#ffb430", "#ffffff"); }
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
return cat_paw_stretch_iso;
},
function(){
const medical_otoscope_stand_iso = (() => {
// Pixel Grove s4 6176-6200　#6188 診察台の耳鼻ライト　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 57;
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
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
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}
// 画面座標の円柱。(cx, ty) が上面の中心。cs は暗→明
function cyl(cx, ty, rx, h, cs, top, oc = K) {
  const ry = rx / 2;
  part(oc, () => {
    oval(cx, ty + h, rx, ry, bands(cx, rx, cs));
    rect(cx - rx, ty, rx * 2 + 1, h, bands(cx, rx, cs));
    oval(cx, ty, rx, ry, top);
  });
}

const paint = (() => {
const metal = ["#4c5478", "#6c769c", "#98a2c4", "#c4cee4", "#e8eefa", "#ffffff"];
const teal = ["#14486c", "#2478a4", "#48acd4", "#94dcf0"];
const stand = bake(() => {
  const [bx, by] = at(-12, 4, 0);
  for (const [dx, dy] of [[-11, 3], [0, 9], [11, 3], [0, -4]]) part(K, () => oval(bx + dx, by + dy, 2.5, 2.5, "#3c4060"), 1, "#8c94b4");
  cyl(bx, by - 4, 12, 4, metal.slice(1, 5), ball(bx - 3, by - 6, 15, 9, metal.slice(2)));
  cyl(bx, by - 32, 2.5, 27, metal.slice(1), metal[4]);
  cyl(bx, by - 22, 4, 5, teal, teal[3]);
  part(K, () => trail([[bx, by - 32], [bx, by - 38], [bx + 10, by - 46], [bx + 23, by - 41], [bx + 26, by - 34]], metal[3], 4), 1, metal[5], metal[1]);
  for (const [x, y] of [[bx, by - 33], [bx + 10, by - 45], [bx + 23, by - 41]]) part(K, () => oval(x, y, 3, 3, ball(x - 1, y - 1, 4, 4, teal)));
});
return f => {
  const t = f % 24, p = (Math.sin(t / 24 * TAU) + 1) / 2;
  const [bx, by] = at(-12, 4, 0);
  const hx = bx + 29, hy = by - 26;
  const [fx, fy] = at(16, 0, 0);
  const gr = 12 + p * 3;
  oval(fx, fy, gr * 1.2, gr * 0.6, mix(null, "#f8c848", 0.5));
  oval(fx, fy, gr * 0.75, gr * 0.38, mix("#fff29c", "#ffd850", 0.5));
  oval(fx, fy, 4 + p * 3, 2 + p * 1.5, "#fff8c4");
  for (let i = 0; i < 5; i++) {
    const a = -0.1 + i * 0.83;
    const x0 = hx + Math.cos(a) * 9, y0 = hy + Math.sin(a) * 4.5, x1 = fx + Math.cos(a) * gr, y1 = fy + Math.sin(a) * gr * 0.5;
    for (let k = (t % 6) / 18; k < 0.83; k += 0.33) line(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, x0 + (x1 - x0) * (k + 0.17), y0 + (y1 - y0) * (k + 0.17), "#f4bc38");
  }
  stamp(stand);
  part(K, () => {
    poly([[hx - 5, hy - 10], [hx + 4, hy - 10], [hx + 12, hy], [hx - 13, hy]], bands(hx, 12, metal.slice(1)));
    oval(hx, hy, 12.5, 6, metal[3]);
    oval(hx, hy - 10, 4.5, 2, metal[4]);
  });
  oval(hx, hy + 0.5, 10, 4.5, "#e8a828");
  oval(hx, hy + 0.5, 8, 3.5, "#ffd850");
  oval(hx - 1, hy + 0.5, 4 + p * 2, 1.5 + p, "#ffffff");
  if (t % 12 < 8) spark(hx + 16, hy + 8, t % 12 < 2 || t % 12 > 5 ? 1 : 2, "#f4b830", "#fffbe0");
  px(hx, hy - 7, t % 12 < 6 ? "#58f8a0" : "#1c6c48"); px(hx + 1, hy - 7, t % 12 < 6 ? "#58f8a0" : "#1c6c48");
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
return medical_otoscope_stand_iso;
},
function(){
const smart_air_monitor_iso = (() => {
// Pixel Grove s4 6176-6200　#6189 空気質モニター家電　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 50;
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
}
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + x - y, OY + (x + y) / 2 - z];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const shell = ["#747ca0", "#a4acc8", "#ccd4e8", "#eef2fc", "#ffffff"];
const W2 = 36, D = 22, H = 32;
const unit = bake(() => {
  oval(43, 64, 34, 10, mix(null, "#8c94b4", 0.5));
  for (const [x, y] of [[-16, 7], [11, 7], [11, -11]]) box(x, y, -4, 5, 5, 4, ["#6c7498", "#4c5474", "#343a54"]);
  box(-18, -11, 0, W2, D, H, [shell[3], shell[2], shell[1]], K, shell[4]);
  part(shell[0], () => poly([at(-15, 11, 29), at(15, 11, 29), at(15, 11, 8), at(-15, 11, 8)], "#1a2442"));
  for (const u of [-9, -3, 3, 9]) line(...at(u, 11, 27), ...at(u, 11, 10), "#243458");
  for (const z of [14, 20]) line(...at(-13, 11, z), ...at(13, 11, z), "#243458");
  for (let z = 7; z < 25; z += 4) line(...at(18, -7, z), ...at(18, 2, z), shell[0]);
});
return f => {
  const t = f % 24, p = (Math.sin(t / 24 * TAU) + 1) / 2;
  stamp(unit);
  const cs = p > 0.66 ? ["#24c4a4", "#7cf4d0", "#d4fff0"] : p > 0.33 ? ["#14a490", "#44dcb8", "#a4f8e0"] : ["#0c7c78", "#24b8a0", "#6ce4c8"];
  const [cx, cy] = at(0, 0, H);
  part(K, () => { oval(cx, cy, 17, 8, cs[1]); });
  part(cs[0], () => oval(cx, cy - 1, 11, 5, grad(cy - 6, cy + 4, ["#d4dcec", "#ffffff"])));
  arc(cx, cy, 14, 6.5, 3.5, 4.6, cs[2]);
  const sp = Math.round(p * 3);
  for (const s of [-1, 1]) line(cx + s * (19 + sp), cy - 4, cx + s * (23 + sp), cy - 7, cs[0], 2);
  let prev = null;
  for (let u = -13; u <= 13; u++) {
    const a = (u + 13) / 26 * TAU;
    const z = 18 + Math.sin(a * 2 - t * TAU / 24) * 5 + Math.sin(a * 3 + t * TAU / 24) * 1.5;
    const q = at(u, 11, z);
    const low = at(u, 11, 9);
    for (let y = Math.round(q[1]) + 2; y < low[1]; y++) px(q[0], y, bay(q[0], y) < 0.6 - (y - q[1]) * 0.04 ? "#1c7c54" : null);
    if (prev) line(prev[0], prev[1], q[0], q[1], "#54f894", 2);
    prev = q;
  }
  for (let i = 0; i < 3; i++) { const q = at(-12 + i * 4, 11, 26); px(q[0], q[1], i === ((t / 8) | 0) ? "#ffe458" : "#4c6488"); px(q[0] + 1, q[1], i === ((t / 8) | 0) ? "#ffe458" : "#4c6488"); }
  for (let i = 0; i < 4; i++) { const q = at(-10 + i * 6, 11, 4); oval(q[0], q[1], 1, 1, ["#38d478", "#38d478", "#f8c838", "#747ca0"][i]); }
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
return smart_air_monitor_iso;
},
function(){
const bottle_cap_flick_iso = (() => {
// Pixel Grove s4 6176-6200　#6190 ふた弾きサッカー遊び　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 38;
const memo = {};
let B = [N, N, 0, 0];
const TAU = Math.PI * 2;
function col(c) {
  let v = memo[c];
  if (v === undefined) {
    const n = parseInt(c.slice(1), 16);
    v = memo[c] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  return v;
}
function mark(x, y) {
  if (x < B[0]) B[0] = x;
  if (y < B[1]) B[1] = y;
  if (x > B[2]) B[2] = x;
  if (y > B[3]) B[3] = y;
}
// c: "#rrggbb" / "" は消去 / (x, y) => 色 (null は塗らない)
function px(x, y, c) {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
  if (typeof c === "function") c = c(x, y);
  if (c === null) return;
  g[y * N + x] = c ? col(c) : 0;
  mark(x, y);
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
  for (let y = Math.round(lo); y <= Math.round(hi); y++) {
    const s = Math.max(lo + 0.01, Math.min(hi - 0.01, y));
    const xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] <= s && b[1] > s) || (b[1] <= s && a[1] > s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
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
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2.5));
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
    const x0 = Math.max(1, B[0] - 1), y0 = Math.max(1, B[1] - 1);
    const x1 = Math.min(N - 2, B[2] + 1), y1 = Math.min(N - 2, B[3] + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0, i = y * N + x0; x <= x1; x++, i++) {
        if (!g[i] && (g[i - 1] || g[i + 1] || g[i - N] || g[i + N])) {
          add.push(i);
          mark(x, y);
        }
      }
    }
    for (const i of add) g[i] = c;
  }
}
// 部品の内側に、左上の光と右下の影を付ける
function rim(hi, lo, w = 1) {
  const a = hi ? col(hi) : 0, b = lo ? col(lo) : 0;
  const set = [];
  for (let y = B[1]; y <= B[3]; y++) {
    for (let x = B[0], i = y * N + x; x <= B[2]; x++, i++) {
      if (!g[i]) continue;
      if (a && (!g[i - N * w] || !g[i - w])) set.push(i, a);
      else if (b && (!g[i + N * w] || !g[i + w])) set.push(i, b);
    }
  }
  for (let k = 0; k < set.length; k += 2) g[set[k]] = set[k + 1];
}
const pool = [];
let depth = 0;
// 部品を別レイヤーに描き、光と影と輪郭を付けて重ねる
function part(oc, fn, t = 1, hi, lo, w) {
  const prev = g, pb = B;
  const layer = pool[depth] || (pool[depth] = new Uint32Array(N * N));
  depth++;
  g = layer;
  B = [N, N, 0, 0];
  fn();
  if (hi || lo) rim(hi, lo, w);
  if (oc) edge(oc, t);
  const b = B;
  g = prev;
  B = pb;
  depth--;
  for (let y = b[1]; y <= b[3]; y++) {
    for (let x = b[0], i = y * N + x; x <= b[2]; x++, i++) {
      if (layer[i]) {
        g[i] = layer[i];
        layer[i] = 0;
        mark(x, y);
      }
    }
  }
}
function bake(fn) {
  const prev = g, pb = B;
  g = new Uint32Array(N * N);
  B = [N, N, 0, 0];
  fn();
  const r = { d: g, b: B };
  g = prev;
  B = pb;
  return r;
}
// 焼き込みレイヤーを重ねる。shift(y) で行ごとの横ずれ
function stamp(s, dx = 0, dy = 0, shift) {
  dx = Math.round(dx);
  dy = Math.round(dy);
  for (let y = s.b[1]; y <= s.b[3]; y++) {
    const ty = y + dy;
    if (ty < 1 || ty > N - 2) continue;
    const ox = shift ? dx + Math.round(shift(y)) : dx;
    for (let x = s.b[0]; x <= s.b[2]; x++) {
      const v = s.d[y * N + x];
      if (v && x + ox > 0 && x + ox < N - 1) {
        g[ty * N + x + ox] = v;
        mark(x + ox, ty);
      }
    }
  }
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function bay(x, y) {
  return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
}
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
// 球面陰影 (cs は暗→明、光源は左上)
function ball(cx, cy, rx, ry, cs, d = 0.7) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = Math.max(0, Math.min(0.999, (-0.45 * u - 0.6 * v + 0.62 * z) * 0.82 + 0.16));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
// 円柱の陰影 (左寄りがいちばん明るい)
function bands(cx, rx, cs, d = 0.7) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const l = Math.max(0, Math.min(0.999, 1 - Math.abs(u + 0.38) * 0.78));
    return pick(cs, l * cs.length + (bay(x, y) - 0.5) * d);
  };
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
// 2:1 の斜め投影。x は右下、y は左下、z は上
function at(x, y, z = 0) {
  return [OX + (x - y) * 0.78, OY + ((x + y) / 2 - z) * 0.78];
}
function top3(x, y, z, w, d, c) {
  poly([at(x, y, z), at(x + w, y, z), at(x + w, y + d, z), at(x, y + d, z)], c);
}
function left3(x, y, z, w, h, c) {
  poly([at(x, y, z + h), at(x + w, y, z + h), at(x + w, y, z), at(x, y, z)], c);
}
function right3(x, y, z, d, h, c) {
  poly([at(x, y, z + h), at(x, y + d, z + h), at(x, y + d, z), at(x, y, z)], c);
}
// (x,y,z) を奥の角にした直方体。cs = [上面, 左面, 右面]
function box(x, y, z, w, d, h, cs, oc = K, hl) {
  part(oc, () => {
    left3(x, y + d, z, w, h, cs[1]);
    right3(x + w, y, z, d, h, cs[2]);
    top3(x, y, z + h, w, d, cs[0]);
    if (hl) {
      const a = at(x, y + d, z + h), b = at(x + w, y + d, z + h), c = at(x + w, y, z + h);
      line(a[0] + 1, a[1], b[0], b[1], hl);
      line(b[0], b[1], c[0] - 1, c[1], hl);
      const e = at(x + w, y + d, z);
      line(b[0], b[1] + 1, e[0], e[1] - 1, hl);
    }
  });
}

const paint = (() => {
const wd = ["#54281c", "#8c4c2c", "#bc7838", "#e8a854"];
const felt = ["#1c6c48", "#2c9058", "#48b068", "#74d07c"];
const board = bake(() => {
  box(-27, -15, -6, 54, 32, 6, [wd[3], wd[2], wd[1]], K, "#ffd488");
  part(wd[0], () => top3(-24, -12, 0, 48, 26, (x, y) => pick(felt, 1.8 - (x - 40) / 50 + (hash(x, y) - 0.5) * 0.9 + (bay(x, y) - 0.5) * 0.5)));
  line(...at(0, -11, 0), ...at(0, 13, 0), "#d4f4d8");
  const [mx, my] = at(0, 1, 0);
  arc(mx, my, 11, 5.5, 0, TAU, "#d4f4d8");
});
const goal = bake(() => {
  part(K, () => {
    poly([at(23, -7, 0), at(23, 9, 0), at(23, 9, 10), at(23, -7, 10)], (x, y) => ((x + y) % 4 === 0 || (x - y + 80) % 4 === 0 ? "#f0f4fc" : "#586890"));
    poly([at(18, -7, 10), at(23, -7, 10), at(23, 9, 10), at(18, 9, 10)], (x, y) => ((x + y) % 3 === 0 ? "#f0f4fc" : null));
  });
  part(K, () => { for (const y of [-7, 9]) line(...at(18, y, 0), ...at(18, y, 11), "#ffffff", 2); line(...at(18, -7, 11), ...at(18, 9, 11), "#ffffff", 2); });
});
const cap = (x, y, z, cs) => {
  const [sx, sy] = at(x, y, z);
  part(K, () => {
    oval(sx, sy, 7, 4, cs[0]);
    rect(sx - 7, sy - 3, 15, 3, bands(sx, 7, cs.slice(0, 4)));
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; oval(sx + Math.cos(a) * 7, sy - 1 + Math.sin(a) * 4, 1, 1, i % 2 ? cs[0] : cs[2]); }
    oval(sx, sy - 3, 7, 4, cs[2]);
  });
  oval(sx, sy - 3, 4.5, 2.5, cs[1]);
  oval(sx, sy - 4, 3.5, 1.5, ball(sx - 1, sy - 5, 5, 2.5, cs.slice(1)));
  arc(sx, sy - 3, 5.5, 3, 3.4, 4.6, cs[4]);
};
return f => {
  const t = f % 36;
  stamp(board);
  const hit = 9;
  const blue = t < 4 ? -15 : t < 6 ? -15 - (t - 3) * 2 : t < hit ? -19 + (t - 5) * 4 : t < 16 ? -7 - ease(t, hit, 16) * 2 : t < 28 ? -9 : -9 - ease(t, 28, 34) * 6;
  const bx = t < hit ? 1 : t < 20 ? 1 + ease(t, hit, 20) * 20 : t < 28 ? 21 - (t > 21 && t < 24 ? 1 : 0) : 1;
  const hop = t >= hit && t < 17 ? Math.round(Math.sin((t - hit) / 8 * Math.PI) * 6) : 0;
  const red = -6 - (t >= 11 && t < 26 ? Math.round(Math.sin((t - 11) / 15 * Math.PI) * 4) : 0);
  const ball0 = () => {
    if (t >= 28 && t <= 31) return;
    const [ux, uy] = at(bx, 3, 0);
    oval(ux, uy, 3, 1.5, felt[0]);
    part("#545070", () => oval(ux, uy - 3 - hop, 3, 3, ball(ux - 1, uy - 4 - hop, 4, 4, ["#a8a4bc", "#dcd8e8", "#ffffff"])));
    px(ux, uy - 2 - hop, "#a8a4bc");
  };
  cap(0, red - 2, 1, ["#741428", "#b4242c", "#e4444c", "#ff847c", "#ffd4cc"]);
  if (bx < 18) stamp(goal);
  ball0();
  if (bx >= 18) stamp(goal);
  cap(blue, 3, 1, ["#14307c", "#2054b4", "#3484ec", "#74bcff", "#dcf4ff"]);
  if (t >= 4 && t < 10) for (let k = -1; k <= 1; k++) { const a = at(blue - 16 - k * 2, 3 + k * 5, 3); line(a[0], a[1], a[0] + 6, a[1] + 3, "#e4fff0"); }
  if (t >= 3 && t < 7) {
    const [hx, hy] = at(blue - 11, 3, 3);
    part(K, () => { line(hx, hy, hx - 8, hy + 12, "#f4b48c", 5); oval(hx, hy, 3, 3, "#f4b48c"); }, 1, "#ffd8b4", "#cc8064");
  }
  if (t >= hit && t < 13) { const q = at(-3, 3, 8); spark(q[0], q[1], t < 11 ? 4 : 2, "#ffd830", "#ffffff"); }
  if (t >= 20 && t < 28) { spark(53, 24, t % 4 < 2 ? 3 : 2, "#ffc028", "#ffffff"); spark(70, 26, t % 4 < 2 ? 1 : 2, "#ff6458", "#ffffff"); spark(39, 16, t % 4 < 2 ? 2 : 1, "#48a4fc", "#ffffff"); }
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
return bottle_cap_flick_iso;
}
]);
