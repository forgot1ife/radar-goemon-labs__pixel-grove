window.pixelBatch("6171-iso",[
function(){
const brass_armillary_ornament_iso = (() => {
  // 卓上の小さな天球飾り　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  function ring(cx, cy, rx, ry, rot, w, c, side) {
    const n = Math.ceil(Math.max(rx, ry) * (w > 4 ? 5 : 8)) + 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (side && Math.sin(a) * side < 0) continue;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry, x = cx + u * cs - v * sn, y = cy + u * sn + v * cs;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const ball = (cx, cy, rx, ry, cols) => ell(cx, cy, rx, ry, ramp(cols, lit(cx, cy, rx, ry)));
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);
  function cyl(cx, y, rx, h, top, side) {
    ell(cx, y + h, rx, rx / 2, side);
    rect(Math.ceil(cx - rx - 0.4), Math.round(y), Math.floor(cx + rx + 0.4) - Math.ceil(cx - rx - 0.4) + 1, Math.round(h), side);
    ell(cx, y, rx, rx / 2, top);
  }
  function box(ox, oy, x, y, z, w, d, h, top, left, right) {
    const p = (a, b, c) => [ox + a - b, oy + (a + b) / 2 - c];
    poly([p(x, y + d, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x, y + d, z)], left);
    poly([p(x + w, y, z + h), p(x + w, y + d, z + h), p(x + w, y + d, z), p(x + w, y, z)], right);
    poly([p(x, y, z + h), p(x + w, y, z + h), p(x + w, y + d, z + h), p(x, y + d, z + h)], top);
  }

  const K = C("#2e1a0c"), G = pal("744808 a87410 dc9c1c f8c83c ffe678 fffad0"), wd = pal("40200e 6c381c 985830 bc7c48"), bl = pal("18306c 2c60c0 58a4f8 d0ecff"), land = C("#54b85c");
  const metal = ramp([G[1], G[2], G[3], G[4], G[5]], (x, y) => clamp(0.55 - (x - 40 + y - 31) / 60 + 0.18 * Math.sin((x - y) / 6)), 0.5);
  function band(rx, ry, rot, side) {
    ring(40, 31, rx, ry, rot, 3, K, side);
    ring(40, 31, rx, ry, rot, 2, metal, side);
  }
  const base = layer(() => {
    group(K, () => box(40, 64, -11, -11, 0, 22, 22, 5, wd[3], wd[2], wd[1]));
    seg([30, 64], [39, 69], 1, wd[0]); seg([42, 58], [50, 62], 1, wd[2]);
    group(K, () => cyl(40, 56, 9, 3, G[3], G[1]));
    group(K, () => { rect(38, 49, 3, 8, G[3]); rect(41, 49, 2, 8, G[1]); ell(40, 49, 6, 3, G[2]); });
    rect(38, 52, 5, 1, G[4]);
  }, 0);
  function paint(t) {
    const a = t * Math.PI / 24;
    stamp(base);
    group(K, () => ring(40, 31, 22, 22, 0, 4, metal));
    ring(40, 31, 23, 23, 0, 1, (x, y) => (x + y) % 6 < 2 && x > 40 ? G[0] : 0);
    band(23, 11.5, 0, -1);
    group(K, () => line(22, 46, 55, 13, 2, G[2]));
    band(17, 4 + 5 * Math.abs(Math.sin(a + 0.9)), -0.55 + 0.25 * Math.sin(a), 0);
    const rx = Math.max(2, 17 * Math.abs(Math.cos(a + 0.6)));
    band(rx, 17, 0.5, -1);
    group(K, () => ball(40, 31, 8, 8, bl));
    ell(37, 29, 3, 2, land); ell(43, 34, 2, 3, land); px(44, 28, land); px(45, 29, land); px(36, 35, land);
    ring(40, 31, 8, 4, 0, 1, G[3], 1);
    px(37, 26, bl[3]); px(38, 26, bl[3]);
    band(rx, 17, 0.5, 1);
    band(23, 11.5, 0, 1);
    for (const [x, y, r] of [[22,46,2],[55,13,3],[40,8,2]]) { group(K, () => ell(x, y, r, r, G[3])); px(x - 1, y - 1, G[5]); }
    star(17, 14, Math.round(5 * Math.max(0, Math.sin(t * Math.PI / 12))), G[5], G[0]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_armillary_ornament_iso;
},
function(){
const frame_drum_bendir_iso = (() => {
  // 丸枠のフレームドラム　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  function extrude(l, n, c) {
    const side = l.map(v => v ? c : 0);
    for (let k = n; k > 0; k--) stamp(side, k, -(k >> 1));
    stamp(l);
  }

  const K = C("#2a1206"), wd = pal("4a2410 70381a 9c5828 c87c38 eca858 ffcc88"), sk = pal("c4a070 dcbc8a eed8ac fcecc8"), wave = C("#a06c40"), yel = pal("c4780c ffd42c fff4a0");
  const F = (u, v) => [36 + u, 40 + v + u * 0.45];
  const disc = (cu, cv, r, c) => poly(Array.from({ length: 56 }, (_, i) => { const a = i / 56 * 6.2832; return F(cu + Math.cos(a) * r * 0.92 + Math.sin(a) * r * 0.1, cv + Math.sin(a) * r * 1.04 - Math.cos(a) * r * 0.36); }), c);
  const rim0 = (r, w, c) => { for (let i = 0; i < 110; i++) { const a = i / 110 * 6.2832, p = F(Math.cos(a) * r * 0.92 + Math.sin(a) * r * 0.1, Math.sin(a) * r * 1.04 - Math.cos(a) * r * 0.36); if (w > 1) rect(Math.round(p[0]), Math.round(p[1]), w, w, c); else px(p[0], p[1], c); } };
  const drum = layer(() => {
    const front = layer(() => disc(0, 0, 25, ramp([wd[2], wd[3], wd[4]], (x, y) => clamp(1.1 - (x - 14) / 56 - (y - 14) / 70))));
    group(K, () => extrude(front, 11, wd[1]));
    for (let k = 3; k <= 9; k += 3) for (let y = 3; y < 74; y++) for (let x = 40; x < 70; x++) if (T[y * S + x] === wd[1] && hash(x, y) < 0.05) px(x, y, wd[0]);
    stamp(front);
    rim0(25, 1, wd[5]);
    disc(0, 0, 21, wd[0]);
    disc(0, 0, 20, ramp(sk, (x, y) => clamp(1.0 - Math.hypot(x - 30, y - 30) / 40 + (noise(x / 4, y / 4) - 0.5) * 0.4)));
    for (let i = 0; i < 40; i++) { const a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 18, p = F(r * Math.cos(a) * 0.9, r * Math.sin(a)); px(p[0], p[1], sk[0]); }
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + 0.2, p = F(Math.cos(a) * 23 * 0.92 + Math.sin(a) * 2.3, Math.sin(a) * 23 * 1.04 - Math.cos(a) * 8.3); px(p[0], p[1], K); px(p[0] - 1, p[1] - 1, wd[5]); }
    ell(62, 57, 2.5, 3, K); px(63, 58, wd[3]);
  }, 0);
  function paint(t) {
    const tt = (t + 8) % 24, dy = tt === 1 ? 1 : tt === 2 ? -1 : 0;
    stamp(drum, 0, dy);
    for (let k = 0; k < 3; k++) {
      const r = (tt - k * 3) * 1.5 + 3;
      if (tt - k * 3 >= 0 && r < 20) rim0(r, r < 12 ? 2 : 1, wave);
    }
    const [cx, cy] = F(0, 0);
    if (tt < 6) {
      const r = 10 - tt;
      group(yel[0], () => poly(Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, q = i % 2 ? r * 0.4 : r; return [cx + q * Math.cos(a), cy + dy + q * Math.sin(a)]; }), yel[1]));
      ell(cx, cy + dy, r * 0.3, r * 0.3, yel[2]);
    } else ell(cx, cy + dy, 2, 2, wave);
    if (tt < 9) for (const [x0, y0, x1, y1] of [[11,21,8,18],[18,11,15,7],[30,8,30,4],[10,35,6,34]]) {
      group(yel[0], () => line(x0 - (tt >> 3), y0, x1 - (tt >> 2), y1, 2, yel[1]));
    }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return frame_drum_bendir_iso;
},
function(){
const pine_bark_slab_iso = (() => {
  // 香り立つ松の樹皮片　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  function curve(a, b, c, w0, w1, col) {
    const n = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (Math.max(w0, w1) > 4 ? 0.8 : 1.6)) + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = bez(a, b, c, u), w = w0 + (w1 - w0) * u;
      if (w <= 1.4) px(p[0], p[1], col);
      else ell(Math.round(p[0]), Math.round(p[1]), (w - 1) / 2, (w - 1) / 2, col);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  const seg = (a, b, w, c) => line(a[0], a[1], b[0], b[1], w, c);

  const K = C("#210c06"), bk = pal("361208 5a200c 843416 ac5024 d07638 f0a060"), rs = pal("7a3200 c46404 ee9408 ffbc20 ffdc54 fff6b8"), wd = pal("9c6434 c8945a ecc488 fce0ac");
  const P = (x, y, z) => [34 + x - y, 55 + (x + y) / 2 - z];
  const scales = (shift, ox, oy) => (x, y) => {
    const u = x - ox, v = y - oy - u * shift;
    let d1 = 1e9, d2 = 1e9, sx = 0, sy = 0, id = 0;
    const gx = Math.floor(u / 10), gy = Math.floor(v / 12);
    for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
      const cx = i * 10 + 3 + hash(i + 20, j + 30) * 6 + (j % 2 ? 4 : 0), cy = j * 12 + 3 + hash(i + 50, j + 60) * 6;
      const d = Math.hypot((u - cx) * 1.25, (v - cy) * 0.8);
      if (d < d1) { d2 = d1; d1 = d; sx = cx; sy = cy; id = i * 7 + j; } else if (d < d2) d2 = d;
    }
    if (d2 - d1 < 1.4) return bk[0];
    const w = (u - sx) * 0.5 + (v - sy);
    let c = w < -3 ? 4.6 : w < 0 ? 3.6 : w < 3 ? 2.8 : 2;
    c += (hash(x, y >> 1) - 0.5) * 1.3 + (hash(id, 3) - 0.5) - (shift < 0 ? 1.1 : 0);
    return bk[Math.round(clamp(c, 1, 5))];
  };
  const slab = layer(() => {
    group(K, () => {
      poly([P(-17, -8, 38), P(-6, -10, 41), P(4, -8, 37), P(17, -9, 40), P(18, 0, 39), P(16, 8, 38), P(2, 9, 41), P(-8, 7, 37), P(-18, 8, 39), P(-19, 0, 40)], wd[2]);
      poly([P(-18, 8, 39), P(-8, 7, 37), P(2, 9, 41), P(16, 8, 38), P(18, 9, 28), P(15, 8, 18), P(18, 9, 7), P(14, 8, 0), P(2, 9, 3), P(-9, 8, -1), P(-18, 9, 4), P(-16, 8, 16), P(-19, 9, 27)], scales(0.5, 8, 14));
      poly([P(16, 8, 38), P(18, 0, 39), P(17, -9, 40), P(18, -8, 24), P(16, -9, 3), P(14, 8, 0), P(18, 9, 7), P(15, 8, 18), P(18, 9, 28)], scales(-0.5, 42, 40));
    });
    seg(P(-12, -5, 40), P(12, -5, 40), 1, wd[1]); seg(P(-13, 1, 40), P(11, 1, 40), 1, wd[1]); seg(P(-10, 5, 39), P(8, 5, 39), 1, wd[0]); seg(P(-8, -2, 40), P(8, -2, 40), 1, wd[3]);
  }, 0);
  function paint(t) {
    const u = (t % 48) / 48, g = u < 0.75 ? u / 0.75 : 1 - (u - 0.75) * 4;
    const [sx, sy] = P(-3, 9, 34), by = Math.round(sy + 18 + 5 * g), r = 3 + 2 * g;
    stamp(slab);
    group(rs[0], () => {
      ell(sx, sy, 7, 3.5, rs[2]); ell(sx + 5, sy + 3, 3, 3, rs[2]);
      curve([sx, sy],[sx + 3, sy + 9],[sx + 1, by], 4, 3, rs[3]);
      ell(sx + 1, by + 2, r, r + 1, ramp([rs[1], rs[2], rs[3], rs[4]], (x, y) => clamp(0.3 + (y - by) / 9 + (x - sx) / 14)));
    });
    line(sx - 4, sy - 1, sx + 2, sy - 1, 1, rs[4]); line(sx + 1, sy + 3, sx + 2, by - 4, 1, rs[4]);
    rect(sx + 1, Math.round(sy + 2 + (t % 24) / 24 * (by - sy - 4)), 1, 3, rs[5]);
    rect(sx - 1, by, 2, 3, rs[5]); px(sx - 1, by + 3, rs[4]);
    star(sx + 8, by + 3, Math.round(4 * Math.max(0, Math.sin(t * Math.PI / 12))), rs[5], rs[0]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pine_bark_slab_iso;
},
function(){
const brass_shoe_horn_long_iso = (() => {
  // 真鍮の長柄靴べら　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function poly(p, c) {
    let y0 = 1e9, y1 = -1e9;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) span(Math.ceil(xs[k] - 0.01), Math.floor(xs[k + 1] + 0.01), y, c);
    }
  }
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  function curve(a, b, c, w0, w1, col) {
    const n = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (Math.max(w0, w1) > 4 ? 0.8 : 1.6)) + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = bez(a, b, c, u), w = w0 + (w1 - w0) * u;
      if (w <= 1.4) px(p[0], p[1], col);
      else ell(Math.round(p[0]), Math.round(p[1]), (w - 1) / 2, (w - 1) / 2, col);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  function extrude(l, n, c) {
    const side = l.map(v => v ? c : 0);
    for (let k = n; k > 0; k--) stamp(side, k, -(k >> 1));
    stamp(l);
  }

  const K = C("#2c1806"), Br = pal("5c3804 8c5c08 c48810 eeb424 ffd850 fff09c fffce4"), L = pal("461c0c 743a1c a86034");
  function paint(t) {
    const a = 0.05 * Math.sin(t * Math.PI / 24), cs = Math.cos(a), sn = Math.sin(a);
    const R = ([x, y]) => [56 + (x - 56) * cs - (y - 14) * sn, 14 + (x - 56) * sn + (y - 14) * cs];
    const P0 = R([54, 16]), P1 = R([44, 40]), P2 = R([27, 52]);
    const sw = Math.round(2 * Math.sin(t * Math.PI / 24 - 1.1));
    const strap = layer(() => {
      curve([59, 13],[72 + sw, 21],[65 + sw, 41], 3, 3, L[2]);
      curve([65 + sw, 41],[58 + sw, 30],[57, 17], 3, 3, L[1]);
    });
    group(K, () => extrude(strap, 2, L[0]));
    const horn = layer(() => {
      poly([[23,47],[32,50],[33,57],[29,63],[21,69],[12,69],[8,64],[10,59],[17,52]].map(R), Br[3]);
      curve(P0, P1, P2, 6, 9, Br[3]);
      const e = R([56, 14]);
      ell(e[0], e[1], 6, 6, Br[3]);
    });
    group(K, () => extrude(horn, 5, Br[1]));
    poly([[23,51],[28,53],[27,59],[21,65],[14,65],[12,62],[17,56]].map(R), Br[2]);
    poly([[23,53],[26,55],[25,59],[20,63],[15,63],[18,58]].map(R), Br[3]);
    curve(R([22, 52]), R([13, 58]), R([12, 64]), 2, 1, Br[5]);
    curve(R([31, 55]), R([28, 66]), R([15, 68]), 1, 1, Br[4]);
    curve([P0[0] - 2, P0[1] - 1], [P1[0] - 2, P1[1] - 2], [P2[0] - 2, P2[1] - 2], 2, 2, Br[4]);
    curve([P0[0] + 2, P0[1] + 1], [P1[0] + 2, P1[1] + 2], [P2[0] + 4, P2[1] + 2], 1, 1, Br[2]);
    const e = R([56, 14]);
    ell(e[0] - 1, e[1] - 1, 4, 4, Br[4]); ell(e[0], e[1], 2.5, 2.5, K); px(e[0] - 3, e[1] - 3, Br[6]);
    const h = ((t + 14) % 48) / 36;
    for (let v = Math.max(0, h - 0.14); v < Math.min(1.2, h + 0.14); v += 0.02) {
      const p = v <= 1 ? bez(P0, P1, P2, v) : R([27 - (v - 1) * 34, 52 + (v - 1) * 58]);
      const w = 1 - Math.abs(v - h) / 0.14;
      rect(Math.round(p[0] - 1), Math.round(p[1] - 1), w > 0.5 ? 3 : 2, 2, w > 0.35 ? Br[6] : Br[5]);
    }
    if (h < 1) { const q = bez(P0, P1, P2, h); star(Math.round(q[0]) - 4, Math.round(q[1]) - 3, 3, Br[6], Br[1]); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_shoe_horn_long_iso;
},
function(){
const crimson_slash_cross_iso = (() => {
  // 交差する紅蓮のX斬撃　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 80;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const pal = s => s.split(" ").map(h => C("#" + h));
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) T[y * S + x] = v;
  }
  function span(a, b, y, c) {
    if (y < 0 || y >= S) return;
    if (a < 0) a = 0;
    if (b >= S) b = S - 1;
    const f = typeof c === "function";
    for (let x = a, i = y * S + a; x <= b; x++, i++) {
      const v = f ? c(x, y) : c;
      if (v) T[i] = v;
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) span(x, x + Math.round(w) - 1, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const d = (y - cy) / (ry + 0.4), w = (rx + 0.4) * Math.sqrt(Math.max(0, 1 - d * d));
      span(Math.ceil(cx - w), Math.floor(cx + w), y, c);
    }
  }
  function line(x0, y0, x1, y1, w, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * (w > 4 ? 0.8 : 1.4)) + 1, r = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { rect(Math.round(x), Math.round(y), 2, 2, c); }
      else ell(Math.round(x), Math.round(y), r, r, c);
    }
  }
  const bez = (a, b, c, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * b[0] + u * u * c[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * b[1] + u * u * c[1]];
  function ring(cx, cy, rx, ry, rot, w, c, side) {
    const n = Math.ceil(Math.max(rx, ry) * (w > 4 ? 5 : 8)) + 8, cs = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      if (side && Math.sin(a) * side < 0) continue;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry, x = cx + u * cs - v * sn, y = cy + u * sn + v * cs;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else ell(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function rim(c, n = 1) {
    let x0 = S, y0 = S, x1 = -1, y1 = -1;
    for (let i = 0; i < T.length; i++) {
      if (!T[i]) continue;
      const x = i % S, y = i / S | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let k = 1; k <= n; k++) {
      const add = [];
      for (let y = Math.max(0, y0 - k); y <= Math.min(S - 1, y1 + k); y++) {
        for (let x = Math.max(0, x0 - k), i = y * S + x; x <= Math.min(S - 1, x1 + k); x++, i++) {
          if (!T[i] && ((x > 0 && T[i - 1]) || (x < S - 1 && T[i + 1]) || (y > 0 && T[i - S]) || (y < S - 1 && T[i + S]))) add.push(i);
        }
      }
      for (const i of add) T[i] = c;
    }
  }
  function layer(fn, edge, n) {
    const b = new Uint32Array(S * S), prev = T;
    T = b; fn(); if (edge) rim(edge, n); T = prev;
    return b;
  }
  function stamp(b, dx = 0, dy = 0) {
    for (let i = 0; i < b.length; i++) {
      const v = b[i];
      if (!v) continue;
      const x = i % S + dx, y = (i / S | 0) + dy;
      if (x >= 0 && y >= 0 && x < S && y < S) T[y * S + x] = v;
    }
  }
  const group = (edge, fn, n) => stamp(layer(fn, edge, n));
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }
  function extrude(l, n, c) {
    const side = l.map(v => v ? c : 0);
    for (let k = n; k > 0; k--) stamp(side, k, -(k >> 1));
    stamp(l);
  }

  const K = C("#30020e"), R = pal("5c0420 8c0828 c81432 f22c3a ff7a1c ffcc34 fffbe4"), wh = C("#ffffff");
  function slash(a, c, b, prog, th) {
    const l = layer(() => {
      if (prog <= 0) return;
      const pass = (k, col, o) => {
        for (let i = 0; i <= 50; i++) {
          const u = i / 50 * prog, p = bez(a, c, b, u), w = th * Math.pow(Math.sin(Math.PI * u), 0.8) * k;
          if (w >= 0.9) ell(Math.round(p[0]), Math.round(p[1] + o), (w - 1) / 2, (w - 1) / 2, col);
        }
      };
      pass(1.15, R[2], 0); pass(0.85, R[3], 0); pass(0.56, R[4], -1); pass(0.32, R[5], -1); pass(0.14, R[6], -1);
    });
    group(K, () => extrude(l, 4, R[0]));
  }
  function paint(t) {
    const tt = (t + 10) % 24;
    const p1 = Math.min(1, (tt + 1) / 5), p2 = clamp((tt - 2) / 5), th = tt < 17 ? 11 : Math.max(4, 11 - (tt - 16) * 1.2);
    ring(40, 40, 24, 12, 0, 1, (x, y) => tt > 7 && tt < 15 && (x + y) % 3 === 0 ? R[3] : 0);
    slash([10, 25], [46, 32], [62, 67], p1, th);
    slash([66, 14], [34, 34], [13, 62], p2, th);
    const age = (tt + 18) % 24;
    for (let i = 0; i < 18; i++) {
      const a = i * 0.349 + hash(i, 2) * 0.35, v = 0.65 + hash(i, 5) * 0.5;
      const r = Math.min(31, 8 + age * 1.7 * v);
      const x = Math.round(38 + r * Math.cos(a)), y = Math.round(40 + r * 0.72 * Math.sin(a) + age * age * 0.008);
      if (age > 19 && i % 2) continue;
      const col = age < 5 ? R[5] : age < 12 ? R[4] : R[3], s = age < 14 ? 2 : 1;
      group(K, () => {
        if (age < 9 && i % 3 === 0) { line(x, y, x - 4 * Math.cos(a), y - 3 * Math.sin(a), 2, col); px(x, y, R[6]); }
        else rect(x, y, s, s, col);
      });
    }
    if (tt >= 5) star(38, 40, Math.max(3, Math.round(11 - Math.abs(tt - 9))), R[6], R[4]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crimson_slash_cross_iso;
},
function(){
const cargo_airship_iso = (() => {
// Pixel Grove s4 6176-6200　#6176 荷室付きの貨物飛行船　12fps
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
const silver = ["#4c5478", "#6c769c", "#929cbc", "#b8c2da", "#dce4f2", "#fbfdff"];
const red = ["#8c2038", "#c0343c", "#ec5848", "#ff9474"];
const co = 0.894, si = 0.447;
const hull = bake(() => {
  part(K, () => poly([[20, 19], [9, 6], [17, 7], [29, 20]], red[2]), 1, red[3], red[1]);
  part(K, () => {
    for (let y = 4; y < 54; y++) {
      for (let x = 6; x < 76; x++) {
        const dx = x - 41, dy = y - 28;
        const a = (dx * co + dy * si) / 31, b = (-dx * si + dy * co) / 15.5;
        const r = a * a + b * b;
        if (r > 1) continue;
        const z = Math.sqrt(1 - r);
        const lx = a * co - b * si, ly = a * si + b * co;
        const l = Math.max(0, Math.min(0.999, (-0.4 * lx - 0.65 * ly + 0.65 * z) * 0.85 + 0.18));
        const stripe = Math.abs(b - 0.32 - a * a * 0.1) < 0.11;
        const seam = Math.abs(Math.abs(a) - 0.45 * z - 0.02) < 0.028;
        px(x, y, stripe ? pick(red, l * 4 + (bay(x, y) - 0.5) * 0.6) : pick(silver, l * 6 + (bay(x, y) - 0.5) * 0.7 - (seam ? 1.4 : 0)));
      }
    }
  });
  part(K, () => poly([[24, 28], [8, 30], [12, 34], [30, 33]], red[1]), 1, red[2], red[0]);
});
const cargo = bake(() => {
  line(30, 33, 29, 50, "#4c4660"); line(46, 41, 46, 56, "#4c4660"); line(56, 44, 56, 54, "#4c4660");
  box(-11, -5, 0, 22, 11, 11, ["#ffc468", "#e87828", "#b4501c"], K, "#ffe4a4");
  for (let x = -9; x < 11; x += 4) { const a = at(x, 6, 9), b = at(x, 6, 1); line(a[0], a[1], b[0], b[1], "#b4501c"); line(a[0] + 1, a[1], b[0] + 1, b[1], "#ffa048"); }
  for (let y = -2; y < 6; y += 3) { const a = at(11, y, 9), b = at(11, y, 2); line(a[0], a[1], b[0], b[1], "#8c381c"); }
  part(K, () => left3(-5, 6, 3, 9, 5, "#38a8d0"), 1, "#a4ecfc");
  for (const [x, y] of [[-11, -5], [9, -5], [-11, 4], [9, 4]]) { const p = at(x + 1, y + 1, 11); rect(p[0] - 1, p[1] - 1, 2, 2, "#c4ccdc"); }
});
return f => {
  const t = f % 24, dy = osc(t, 24, 2);
  const prop = (x, y, back) => {
    part(K, () => { oval(x, y, 4, 3, ball(x - 1, y - 1, 6, 5, ["#7c4c1c", "#b88028", "#ecbc44", "#ffe894"])); }, 1);
    const len = [8, 5, 2, 5][(f + (back ? 1 : 0)) % 4];
    part(K, () => { line(x + 5, y + 2 - len, x + 5, y + 2 + len, f % 4 === 2 ? "#8c94b0" : "#e8f0fc", 2); });
    px(x + 4, y + 1, red[1]); px(x + 5, y + 2, red[2]);
  };
  line(56, 36 + dy, 64, 36 + dy, "#4c4660", 2);
  prop(64, 36 + dy, true);
  stamp(hull, 0, dy);
  stamp(cargo, 0, dy);
  line(29, 36 + dy, 17, 46 + dy, "#4c4660", 2);
  prop(15, 47 + dy, false);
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
return cargo_airship_iso;
},
function(){
const weather_forecast_dial_iso = (() => {
// Pixel Grove s4 6176-6200　#6177 ゲーム内天気予報盤　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 37;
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

const paint = (() => {
const wd = ["#4c221c", "#743820", "#a05828", "#cc8438", "#ecb458", "#ffdc90"];
const sky = [["#4c9ce0", "#8cd4fc"], ["#6c84ac", "#a4bcdc"], ["#34508c", "#5c84c8"], ["#241c50", "#4a3c88"]];
const base = bake(() => {
  const side = bands(40, 33, wd.slice(0, 5));
  part(K, () => { oval(40, 46, 33, 16.5, side); rect(7, 37, 67, 9, side); oval(40, 37, 33, 16.5, wd[4]); }, 1);
  arc(40, 46, 33, 16.5, 0.1, 3.04, wd[0]);
  arc(40, 40, 33, 16.5, 0.05, 3.09, "#f4bc38");
  for (let i = 1; i < 8; i++) { const a = i * Math.PI / 8; rect(40 + Math.cos(a) * 31, 44 + Math.sin(a) * 15.5, 2, 2, "#ffd860"); }
  oval(40, 37, 28.5, 14, wd[1]);
  arc(40, 37, 31, 15.3, 3.4, 4.8, wd[5]);
});
return f => {
  const t = f % 48, k = (t / 12) | 0, u = t % 12;
  const turn = ease(u, 0, 6), pos = k - 1 + turn;
  const now = turn > 0.5 ? k : (k + 3) % 4;
  stamp(base);
  oval(40, 37, 26.5, 13, (x, y) => {
    const a = x - 40, b = (y - 37) * 2;
    const s = Math.abs(a) > Math.abs(b) ? (a > 0 ? 1 : 3) : (b > 0 ? 2 : 0);
    if (Math.abs(Math.abs(a) - Math.abs(b)) < 1.6) return "#ecb83c";
    return sky[s][s === now ? 1 : 0];
  });
  const up = s => (s === now ? 2 : 0);
  oval(40, 29, 4, 2, "#2c5c94");
  part("#a8581c", () => oval(40, 26 - up(0), 4, 4, ball(39, 25 - up(0), 6, 6, ["#f49420", "#ffc42c", "#ffe454", "#fff8b0"])));
  if (now === 0) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t / 8; px(40 + Math.cos(a) * 7, 24 + Math.sin(a) * 6, "#fff48c"); }
  oval(57, 39, 7, 2.5, "#4c5c84");
  part("#46567c", () => { oval(54, 36 - up(1), 3, 3, "#f4f8ff"); oval(58, 33 - up(1), 4, 4, "#ffffff"); oval(62, 36 - up(1), 3, 2.5, "#d4def4"); rect(54, 36 - up(1), 9, 3, "#d4def4"); });
  for (let i = 0; i < 3; i++) {
    const x = 34 + i * 6, y = 40 - up(2) + (now === 2 ? (t + i * 2) % 5 : i % 2 * 2);
    part("#142c60", () => { px(x, y, "#d4f4ff"); rect(x - 1, y + 1, 3, 2, "#7cc8ff"); px(x, y + 3, "#3c84d8"); });
  }
  oval(23, 40, 5, 2, "#1c1440");
  part("#6c4c1c", () => { oval(22, 33 - up(3), 5, 5, "#ffe478"); oval(25, 31 - up(3), 4, 4, ""); });
  if (now === 3) { px(16, 36, "#ffffff"); px(27, 41, "#ffffff"); spark(29, 27, t % 4 < 2 ? 1 : 0, "#cfc4ff"); }
  const a = -Math.PI / 2 + pos * TAU / 4, ca = Math.cos(a), sa = Math.sin(a);
  const q = (r, s) => [40 + ca * r - sa * s, 34 + (sa * r + ca * s) * 0.5];
  line(40, 37, 40 + ca * 14, 37 + sa * 7, "#1c1440", 2);
  rect(39, 34, 3, 4, "#8c5c14");
  part(K, () => { poly([q(17, 0), q(0, 5), q(-7, 0), q(0, -5)], "#f4a820"); poly([q(17, 0), q(0, 5), q(0, 0)], "#ffd848"); line(40, 34, q(14, 0)[0], q(14, 0)[1], "#fff4a8"); });
  part(K, () => oval(40, 33, 3, 2, ball(39, 32, 4, 3, ["#a46c18", "#dca428", "#ffd848", "#fff8c8"])));
  if (u > 5) {
    const spots = [[40, 14], [68, 29], [40, 59], [11, 29]];
    spark(spots[now][0], spots[now][1], u % 4 < 2 ? 3 : 2, "#ffc830", "#ffffff");
    arc(40, 37, 26, 13, a - 0.65, a + 0.65, "#fff8c0", 2);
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
return weather_forecast_dial_iso;
},
function(){
const desert_spice_stall_iso = (() => {
// Pixel Grove s4 6176-6200　#6178 彩り香辛料の露店　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 56;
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
function pick(cs, v) {
  return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v)))];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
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
const wd = ["#54281c", "#7c3c24", "#a85c2c", "#d08840", "#ecb464"];
const stall = bake(() => {
  box(-19, -12, 0, 3, 3, 32, [wd[4], wd[2], wd[1]]);
  box(16, -12, 0, 3, 3, 32, [wd[4], wd[2], wd[1]]);
  box(-19, -8, 0, 38, 17, 11, [wd[4], wd[2], wd[1]], K, "#ffd898");
  for (let x = -12; x < 19; x += 8) { const a = at(x, 9, 10), b = at(x, 9, 1); line(a[0], a[1], b[0], b[1], wd[0]); }
  for (let y = -4; y < 9; y += 6) { const a = at(19, y, 10), b = at(19, y, 1); line(a[0], a[1], b[0], b[1], wd[0]); }
  const heaps = [[-12, ["#84182c", "#bc2c30", "#e44c38", "#ff8c60"]], [0, ["#a46c14", "#dc9c1c", "#fcc828", "#fff478"]], [12, ["#943814", "#c85818", "#f08024", "#ffb458"]]];
  heaps.forEach(([x, cs], i) => {
    const [sx, sy] = at(x, 1, 11);
    part(cs[0], () => {
      oval(sx, sy, 8, 3.5, cs[1]);
      poly([[sx - 8, sy], [sx - 1, sy - 11], [sx + 1, sy - 11], [sx + 8, sy]], (xx, y) => pick(cs, 2.6 - (xx - sx) / 4 - (y - sy + 5) / 8 + (hash(xx, y) - 0.5) * 1.6));
    });
    for (let k = 0; k < 7; k++) px(sx - 4 + (hash(k, i) * 9 | 0), sy - 6 + (hash(i, k + 2) * 7 | 0), cs[3]);
  });
  box(-19, 6, 0, 3, 3, 32, [wd[4], wd[2], wd[1]]);
  box(16, 6, 0, 3, 3, 32, [wd[4], wd[2], wd[1]]);
});
const red = ["#a0283c", "#d8443c", "#f4684c"];
const cream = ["#d4b08c", "#f0d8ac", "#fff4d4"];
return f => {
  const t = f % 32;
  stamp(stall);
  part(K, () => {
    const n = 7, w = 42 / n;
    for (let i = 0; i < n; i++) {
      const x = -21 + i * w, cs = i % 2 ? cream : red;
      poly([at(x, -13, 32), at(x + w, -13, 32), at(x + w, -2, 41), at(x, -2, 41)], cs[0]);
      poly([at(x, -2, 41), at(x + w, -2, 41), at(x + w, 13, 31), at(x, 13, 31)], cs[2]);
      const wv = Math.sin(t / 32 * TAU - i * 0.8) * 1.4;
      poly([at(x, 13, 31), at(x + w, 13, 31), at(x + w, 13, 28 + wv), at(x + w / 2, 13, 25 + wv), at(x, 13, 28 + wv)], cs[1]);
    }
    poly([at(21, -13, 32), at(21, -2, 41), at(21, 13, 31)], red[0]);
  });
  const a = at(-21, -2, 41), b = at(21, -2, 41);
  line(a[0], a[1], b[0], b[1], "#ffe8c0");
  const [hx, hy] = at(8, 11, 29);
  const sw = Math.round(Math.sin(t / 32 * TAU) * 2);
  line(hx, hy, hx + sw, hy + 6, "#4c2430");
  const lx = hx + sw, ly = hy + 6;
  part(K, () => {
    rect(lx - 2, ly, 5, 2, "#b87c2c");
    rect(lx - 3, ly + 2, 7, 6, (x, y) => (Math.abs(x - lx) < 2 && t % 8 < 4 ? "#fffbd0" : y < ly + 4 ? "#ffd848" : "#f49424"));
    rect(lx - 2, ly + 8, 5, 1, "#b87c2c");
  });
  line(lx, ly + 2, lx, ly + 7, "#b87c2c");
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
return desert_spice_stall_iso;
},
function(){
const clockwork_crossbow_iso = (() => {
// Pixel Grove s4 6176-6200　#6179 ぜんまい連射の機械弩　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 38, OY = 41;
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
const brass = ["#6c3c18", "#a46c20", "#d8a030", "#fcd454", "#fff4b4"];
const wd = ["#48201c", "#743420", "#a4542c", "#cc8440", "#ecb464"];
const stock = bake(() => {
  box(-23, -4, 3, 43, 9, 6, [wd[3], wd[2], wd[1]], K, wd[4]);
  box(-25, -5, 0, 9, 11, 9, [wd[3], wd[2], wd[1]], K, wd[4]);
  box(-23, -1, 9, 41, 3, 1, [brass[3], brass[2], brass[1]], brass[0]);
  const a = at(-3, 5, 3), b = at(-6, 5, -5), c = at(2, 5, -5), d = at(5, 5, 3);
  part(K, () => trail([a, b, c, d], brass[2], 2));
  box(16, -5, 2, 7, 11, 9, [brass[3], brass[2], brass[1]], K, brass[4]);
});
return f => {
  const t = (f + 24) % 36;
  const draw = t < 4 ? 0 : t < 31 ? ease(t, 4, 17) : 1 - ease(t, 31, 33);
  const nock = 14 - 27 * draw, flex = draw * 4;
  const limb = s => [at(19, s * 5, 7), at(20, s * 12, 8), at(17 - flex, s * 19 - s * flex * 0.3, 9), at(12 - flex, s * 22 - s * flex * 0.5, 10)];
  const nk = at(nock, 0, 11);
  const arm = s => {
    const p = limb(s);
    part(K, () => { trail(p.slice(0, 3), brass[1], 3); trail([p[2], p[3]], brass[2], 2); trail(p.slice(0, 3).map(([x, y]) => [x, y - 1]), brass[3]); });
    part(K, () => oval(p[3][0], p[3][1], 1.6, 1.6, brass[4]));
    line(p[3][0], p[3][1], nk[0], nk[1], "#5c6488", 1);
  };
  arm(-1);
  stamp(stock);
  arm(1);
  const gear = (x, y, z, r, a) => {
    const [sx, sy] = at(x, y, z);
    part(K, () => {
      for (let i = 0; i < 8; i++) { const b = a + i * TAU / 8; line(sx, sy + 2, sx + Math.cos(b) * (r + 2), sy + 2 + Math.sin(b) * (r + 2) * 0.55, brass[1], 2); }
      oval(sx, sy + 2, r, r * 0.55, brass[1]);
      for (let i = 0; i < 8; i++) { const b = a + i * TAU / 8; line(sx, sy, sx + Math.cos(b) * (r + 2), sy + Math.sin(b) * (r + 2) * 0.55, brass[3], 2); }
      oval(sx, sy, r, r * 0.55, ball(sx - 1, sy - 1, r + 1, r, brass));
    });
    oval(sx, sy, 1.4, 0.8, K);
  };
  gear(-14, 7, 9, 5, f * TAU / 24);
  gear(-2, 7, 8, 3.5, -f * TAU / 16);
  part(K, () => rect(nk[0] - 2, nk[1] - 2, 4, 4, brass[2]), 1, brass[4]);
  if (t >= 13 && t < 34) {
    const slide = t >= 31 ? (t - 30) * 3 : -Math.round((1 - ease(t, 13, 20)) * 6);
    const x0 = (t >= 31 ? -13 : nock) + slide, x1 = Math.min(x0 + 34, 27);
    const h = 12 + Math.round((1 - ease(t, 13, 20)) * 8);
    const a = at(x0, 0, h), b = at(x1, 0, h);
    part(K, () => {
      line(a[0], a[1], b[0], b[1], "#d4dcf0", 2);
      poly([a, at(x0 - 3, 0, h + 5), at(x0 + 4, 0, h + 4), at(x0 + 8, 0, h)], "#e4484c");
      poly([a, at(x0 - 3, -5, h), at(x0 + 4, -4, h), at(x0 + 8, 0, h)], "#a82c44");
      poly([a, at(x0 - 3, 5, h), at(x0 + 4, 4, h), at(x0 + 8, 0, h)], "#f4746c");
    });
    part("#0c3c74", () => {
      poly([at(x1 - 1, -5, h), at(x1 + 7, 0, h), at(x1 - 1, 0, h + 3)], "#a4f4ff");
      poly([at(x1 - 1, 5, h), at(x1 + 7, 0, h), at(x1 - 1, 0, h + 3)], "#2cb4f0");
    });
    const tip = at(x1 + 4, 0, h);
    if (t >= 20 && t < 31) {
      if (t % 4 < 2) { spark(tip[0] + 2, tip[1] - 8, 2, "#48c8ff", "#ffffff"); px(tip[0] - 8, tip[1] + 6, "#48c8ff"); }
      else { spark(tip[0] - 6, tip[1] + 9, 2, "#48c8ff", "#ffffff"); px(tip[0] + 4, tip[1] - 5, "#48c8ff"); }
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
return clockwork_crossbow_iso;
},
function(){
const blooming_night_cactus_iso = (() => {
// Pixel Grove s4 6176-6200　#6180 月夜に咲くサボテン花　12fps
const N = 80;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#291b26";
const OX = 40, OY = 62;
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
const green = ["#0c3434", "#165038", "#247440", "#3c9c4c", "#6cc460", "#a8e484"];
const sand = ["#8c5834", "#b88048", "#e0ac64", "#f8d490", "#ffecbc"];
const base = bake(() => {
  cyl(40, 57, 24, 5, [sand[0], sand[1], sand[2], sand[3]], sand[3]);
  arc(40, 57, 23, 11.5, 3.3, 5.2, sand[4]);
  for (let k = 0; k < 40; k++) { const x = 18 + hash(k, 1) * 44, y = 47 + hash(k, 2) * 20; if (((x - 40) / 22) ** 2 + ((y - 57) / 10) ** 2 < 1) px(x, y, k % 2 ? sand[4] : sand[1]); }
  for (const [sx, sy] of [[22, 59], [59, 55], [52, 66]]) part(sand[0], () => oval(sx, sy, 3, 2, ball(sx - 1, sy - 1, 4, 3, ["#6c5864", "#a4949c", "#dcd0cc"])));
  oval(40, 56, 16, 6, sand[1]);
  part(K, () => oval(40, 43, 18, 15, (x, y) => {
    const u = (x - 40) / 18, v = (y - 43) / 15, w = Math.sqrt(Math.max(0.05, 1 - v * v));
    const k = Math.asin(Math.max(-1, Math.min(1, u / w))) * 2.9, fr = k - Math.floor(k);
    return pick(green, 3.1 - u * 1.6 - v * 1.7 - (fr - 0.45) * 2 + (bay(x, y) - 0.5) * 0.7);
  }));
  for (let j = -3; j <= 3; j++) for (let k = 0; k < 3; k++) {
    const y = 35 + k * 8 + (j % 2 ? 4 : 0), w = Math.sqrt(Math.max(0, 1 - ((y - 43) / 16) ** 2));
    const x = 40 + Math.sin(j / 2.9) * 18 * w;
    px(x, y, "#fffbe0"); px(x - 1, y - 1, "#e8d498"); px(x + 1, y - 1, "#e8d498");
  }
});
return f => {
  const t = f % 48, o = 0.62 + 0.38 * Math.sin(t / 48 * TAU);
  const cx = 40, cy = 28;
  stamp(base);
  const petal = (a, len, wid, rise, cs) => {
    const ca = Math.cos(a), sa = Math.sin(a) * 0.55;
    const tx = cx + ca * len, ty = cy + sa * len - rise;
    const mx = cx + ca * len * 0.6, my = cy + sa * len * 0.6 - rise * 0.45;
    part("#64548c", () => { poly([[cx, cy + 2], [mx - sa * wid * 1.4, my + ca * wid * 0.8], [tx, ty], [mx + sa * wid * 1.4, my - ca * wid * 0.8]], cs[0]); line(cx, cy + 1, tx, ty, cs[1]); });
  };
  for (let i = 0; i < 10; i++) petal(i * TAU / 10 + 0.3, 14 + 6 * o, 5, 1 + 3 * (1 - o), ["#dcd4f8", "#b0a4d8"]);
  for (let i = 0; i < 8; i++) petal(i * TAU / 8, 11 + 3 * o, 4.5, 5 + 4 * (1 - o), ["#f4f0ff", "#ccc0ec"]);
  for (let i = 0; i < 6; i++) petal(i * TAU / 6 + 0.5, 7 + 2 * o, 4, 7 + 3 * (1 - o), ["#ffffff", "#f4ecd0"]);
  part("#a0641c", () => oval(cx, cy - 2, 5, 3, "#ffc834"));
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7;
    const x = cx + Math.cos(a) * (3 + 2 * o), y = cy - 7 - 2 * o + Math.sin(a) * 2;
    line(cx, cy - 2, x, y, "#e8a020");
    px(x, y, (t + i * 3) % 12 < 6 ? "#fff8a0" : "#ffcc28");
    px(x, y - 1, (t + i * 3) % 12 < 6 ? "#ffffff" : "#ffe458");
  }
  part("#8c6428", () => { oval(66, 13, 6, 6, grad(7, 19, ["#fffbd0", "#ffe478", "#e8b848"])); oval(70, 10, 5, 5, ""); });
  for (const [x, y, lag] of [[14, 16, 0], [68, 34, 16], [11, 36, 30]]) {
    const s = (t + lag) % 24;
    spark(x, y, s < 8 ? 2 : s < 12 ? 1 : 0, "#f8c838", "#fffbe0");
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
return blooming_night_cactus_iso;
}
]);
