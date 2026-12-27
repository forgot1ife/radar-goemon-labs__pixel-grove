window.pixelBatch("6171-16bit",[
function(){
const brass_armillary_ornament_16bit = (() => {
  // 卓上の小さな天球飾り　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#2e1a10"), G = pal("7a4c0a b57a14 e9ad27 ffd75a fff6c0"), wd = pal("4a2416 7a3e22 a86036"), bl = pal("1c3478 2f68c8 6cb4ff d8f4ff");
  const metal = (cx, cy) => (x, y) => (x - cx) + (y - cy) < -10 ? G[4] : (x - cx) + (y - cy) > 12 ? G[1] : (x - cx) + (y - cy) > 2 ? G[2] : G[3];
  const base = layer(() => {
    group(K, () => { ell(34, 59, 15, 3, wd[0]); rect(19, 55, 31, 5, wd[1]); ell(34, 55, 15, 3, wd[2]); });
    group(K, () => { ell(34, 54, 9, 2, G[1]); rect(25, 52, 19, 2, G[2]); ell(34, 52, 9, 2, G[3]); });
    group(K, () => { rect(32, 47, 5, 6, G[2]); rect(32, 47, 2, 6, G[3]); ell(34, 48, 5, 2, G[2]); });
  }, 0);
  const outer = layer(() => {
    group(K, () => ring(34, 27, 21, 21, 0, 4, metal(34, 27)));
    ring(34, 27, 21, 21, 0, 1, (x, y) => (x + y) % 6 < 2 ? G[0] : 0);
  });
  function paint(t) {
    const a = t * Math.PI / 24;
    stamp(base);
    stamp(outer);
    group(K, () => ring(34, 27, 21, 6, 0, 2, G[1], -1));
    group(K, () => line(20, 42, 48, 12, 2, G[1]));
    group(K, () => ring(34, 27, 15, 3 + 5 * Math.abs(Math.sin(a + 0.9)), -0.55 + 0.25 * Math.sin(a), 2, metal(34, 29)));
    const rx = Math.max(2, 16 * Math.abs(Math.cos(a + 0.6)));
    group(K, () => ring(34, 27, rx, 16, 0.45, 2, metal(34, 27), -1));
    group(K, () => {
      ball(34, 27, 7, 7, bl);
      ell(31, 25, 2, 2, C("#5cb860")); px(37, 29, C("#5cb860")); px(36, 30, C("#5cb860")); px(38, 28, C("#5cb860"));
      ring(34, 27, 7, 2, -0.3, 1, G[3], 1);
      px(31, 23, bl[3]); px(32, 23, bl[3]);
    });
    group(K, () => ring(34, 27, rx, 16, 0.45, 2, metal(34, 27), 1));
    group(K, () => ring(34, 27, 21, 6, 0, 2, metal(34, 30), 1));
    group(K, () => { ell(20, 42, 2, 2, G[3]); ell(48, 12, 3, 3, G[3]); ell(34, 6, 2, 2, G[3]); });
    px(47, 11, G[4]); px(33, 5, G[4]);
    star(16, 14, Math.round(5 * Math.max(0, Math.sin(t * Math.PI / 12))), G[4], G[0]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_armillary_ornament_16bit;
},
function(){
const frame_drum_bendir_16bit = (() => {
  // 丸枠のフレームドラム　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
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

  const K = C("#2c1408"), wd = pal("5a2e16 8a4a22 b87034 e09a52 ffc880"), sk = pal("cdac7c e6ca9c f4e0b6 fff2d4"), spot = C("#c8a474"), wave = C("#a8764a"), wh = C("#ffffff"), yel = C("#ffe45a"), yelD = C("#c4780c");
  const drum = layer(() => {
    group(K, () => ell(35, 37, 24, 24, ramp([wd[0], wd[1], wd[2]], lit(33, 34, 34, 34))));
    group(K, () => ell(33, 34, 24, 24, ramp([wd[1], wd[2], wd[3], wd[4]], lit(33, 34, 30, 30))));
    ell(33, 34, 21, 21, K);
    ell(33, 34, 20, 20, ramp(sk, lit(33, 34, 34, 34)));
    for (let i = 0; i < 90; i++) {
      const a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 18;
      px(33 + r * Math.cos(a), 34 + r * Math.sin(a), spot);
    }
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI / 9 + 0.15;
      px(33 + 22.5 * Math.cos(a), 34 + 22.5 * Math.sin(a), K);
      px(33 + 22.5 * Math.cos(a) - 1, 34 + 22.5 * Math.sin(a) - 1, wd[4]);
    }
    ell(51, 53, 2.5, 2.5, K); px(52, 54, wd[0]);
  });
  function paint(t) {
    const tt = (t + 8) % 24, dy = tt === 1 ? 1 : tt === 2 ? -1 : 0;
    stamp(drum, 0, dy);
    for (let k = 0; k < 3; k++) {
      const r = (tt - k * 3) * 1.5 + 3;
      if (tt - k * 3 >= 0 && r < 20) {
        ring(33, 34 + dy, r, r, 0, r < 13 ? 2 : 1, wave);
        ring(33, 33 + dy, r - 1, r - 1, 0, 1, wh, -1);
      }
    }
    if (tt < 6) star(33, 34 + dy, 10 - tt, yel, yelD);
    else ell(33, 34 + dy, 2, 2, wave);
    if (tt < 8) {
      for (const a of [-2.75, -2.35, -0.75, -0.35]) {
        const r = 27 + tt * 0.25;
        line(33 + r * Math.cos(a), 34 + r * Math.sin(a), 33 + (r + 3) * Math.cos(a), 34 + (r + 3) * Math.sin(a), 2, yelD);
      }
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
return frame_drum_bendir_16bit;
},
function(){
const pine_bark_slab_16bit = (() => {
  // 香り立つ松の樹皮片　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#24100a"), bk = pal("3c1408 682612 92401e b95c2a da8444 f0a868"), R = pal("a85004 e8880a ffb41c ffd848 fff6b8"), rk = C("#7a3200"), wh = C("#ffffff");
  const shape = [[11,15],[20,9],[32,11],[44,8],[49,17],[46,29],[51,38],[47,51],[50,58],[38,62],[27,58],[14,61],[12,48],[9,38],[13,28]];
  const seeds = [[17,16],[31,17],[44,15],[14,30],[27,29],[40,28],[20,42],[35,41],[47,42],[15,55],[29,53],[43,54]];
  const slab = layer(() => {
    group(K, () => {
      poly(shape.map(([x, y]) => [x + 9, y - 3]), bk[1]);
      for (let y = 8; y < 56; y += 4) line(52 + (y % 3), y, 60, y - 2, 1, bk[0]);
      line(20, 6, 52, 5, 2, bk[4]);
    });
    group(K, () => poly(shape, (x, y) => {
      let d1 = 1e9, d2 = 1e9, n = 0;
      seeds.forEach(([sx, sy], i) => {
        const d = Math.hypot((x - sx) * 1.2 + Math.sin(y * 0.7) * 0.8, (y - sy) * 0.85);
        if (d < d1) { d2 = d1; d1 = d; n = i; } else if (d < d2) d2 = d;
      });
      if (d2 - d1 < 1.6) return bk[0];
      const [sx, sy] = seeds[n];
      const v = (x - sx) * 0.5 + (y - sy);
      let c = v < -4 ? 4 : v < -1 ? 3 : v < 4 ? 2 : 1;
      if (hash(x, y >> 1) < 0.1) c = Math.max(1, c - 1);
      if (hash(x, y) > 0.96) c = 5;
      return bk[c];
    }));
  });
  function paint(t) {
    const u = (t % 48) / 48, g = u < 0.75 ? u / 0.75 : 1 - (u - 0.75) * 4;
    const by = Math.round(39 + 4 * g), r = 3.5 + 2 * g;
    stamp(slab);
    group(rk, () => {
      ell(28, 19, 6, 3, R[2]); ell(32, 21, 3, 3, R[2]);
      curve([28, 19],[31, 28],[29, by], 4, 3, R[2]);
      ell(29, by + 1, r, r + 1, ramp([R[1], R[2], R[3]], (x, y) => clamp(0.3 + (y - by) / 9 + (x - 29) / 14)));
    });
    line(24, 18, 29, 18, 1, R[4]); line(28, 22, 29, by - 5, 1, R[3]);
    const p = 20 + (t % 24) / 24 * (by - 22);
    rect(29, Math.round(p), 1, 3, R[4]);
    rect(27, by - 1, 2, 3, wh); px(27, by + 2, R[4]);
    star(33, by + 3, Math.round(4 * Math.max(0, Math.sin(t * Math.PI / 12))), R[4], rk);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pine_bark_slab_16bit;
},
function(){
const brass_shoe_horn_long_16bit = (() => {
  // 真鍮の長柄靴べら　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#2e1a08"), Br = pal("6e440a a8720f dc9e1e ffca42 ffe98a fffbe0"), L = pal("4a2214 7c4224 b06a38");
  function paint(t) {
    const a = 0.055 * Math.sin(t * Math.PI / 24), cs = Math.cos(a), sn = Math.sin(a);
    const R = ([x, y]) => [49 + (x - 49) * cs - (y - 12) * sn, 12 + (x - 49) * sn + (y - 12) * cs];
    const P0 = R([47, 14]), P1 = R([35, 27]), P2 = R([25, 45]);
    const sw = Math.round(3 * Math.sin(t * Math.PI / 24 - 1.1));
    group(K, () => {
      curve([52, 10],[66 + sw, 14],[57 + sw, 34], 3, 3, L[1]);
      curve([57 + sw, 34],[49 + sw, 24],[50, 13], 3, 3, L[2]);
    });
    group(K, () => {
      poly([[22,42],[29,45],[29,51],[25,57],[20,61],[14,60],[11,56],[13,51],[18,46]].map(R), Br[2]);
      poly([[22,45],[27,47],[25,53],[20,58],[15,58],[13,55],[18,49]].map(R), Br[3]);
      curve(R([22, 47]), R([17, 51]), R([15, 56]), 3, 2, Br[4]);
      curve(R([28, 46]), R([27, 56]), R([18, 60]), 2, 2, Br[1]);
      curve(P0, P1, P2, 6, 8, Br[3]);
      curve([P0[0] + 2, P0[1] + 1], [P1[0] + 2, P1[1] + 1], [P2[0] + 3, P2[1]], 2, 2, Br[1]);
      curve([P0[0] - 1, P0[1] - 1], [P1[0] - 1, P1[1] - 1], [P2[0] - 1, P2[1] - 1], 2, 2, Br[4]);
    });
    group(K, () => {
      const p = R([50, 11]);
      ell(p[0], p[1], 5, 5, Br[3]); ell(p[0] - 1, p[1] - 1, 3, 3, Br[4]); ell(p[0], p[1], 2, 2, K);
    });
    const h = ((t + 14) % 48) / 36;
    for (let u = Math.max(0, h - 0.14); u < Math.min(1.3, h + 0.14); u += 0.02) {
      const p = u <= 1 ? bez(P0, P1, P2, u) : R([25 - (u - 1) * 30, 45 + (u - 1) * 40]);
      const w = 1 - Math.abs(u - h) / 0.14;
      rect(Math.round(p[0] - 1), Math.round(p[1] - 1), w > 0.5 ? 3 : 2, 2, w > 0.35 ? Br[5] : Br[4]);
    }
    const q = bez(P0, P1, P2, Math.min(1, h));
    if (h < 1) star(Math.round(q[0]) - 4, Math.round(q[1]) - 3, 3, Br[5], Br[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_shoe_horn_long_16bit;
},
function(){
const crimson_slash_cross_16bit = (() => {
  // 交差する紅蓮のX斬撃　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 68;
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

  const K = C("#3a0414"), R = pal("8a0828 c41030 f0263a ff7a1a ffd040 fffbe4"), wh = C("#ffffff");
  function slash(a, c, b, prog, th) {
    if (prog <= 0) return;
    const pass = (k, col, ox) => {
      for (let i = 0; i <= 90; i++) {
        const u = i / 90 * prog, p = bez(a, c, b, u), w = th * Math.pow(Math.sin(Math.PI * u), 0.8) * k;
        ell(Math.round(p[0] + ox), Math.round(p[1]), w / 2, w / 2, col);
      }
    };
    group(K, () => { pass(1.15, R[1], 0); pass(0.8, R[2], 0); pass(0.52, R[3], 0); pass(0.3, R[4], 0); pass(0.12, R[5], 0); });
  }
  function paint(t) {
    const tt = (t + 10) % 24;
    const p1 = Math.min(1, (tt + 1) / 5), p2 = clamp((tt - 2) / 5), th = tt < 17 ? 10 : Math.max(3, 10 - (tt - 16) * 1.1);
    slash([11, 12], [42, 27], [57, 57], p1, th);
    slash([57, 11], [26, 27], [11, 56], p2, th);
    const age = (tt + 24 - 6) % 24;
    for (let i = 0; i < 18; i++) {
      const a = i * 0.349 + hash(i, 2) * 0.35, v = 0.65 + hash(i, 5) * 0.5;
      const r = Math.min(26, 7 + age * 1.5 * v);
      const x = Math.round(34 + r * Math.cos(a)), y = Math.round(33 + r * Math.sin(a) + age * age * 0.006);
      if (age > 19 && i % 2) continue;
      const col = age < 5 ? R[4] : age < 12 ? R[3] : R[2];
      group(K, () => {
        if (age < 9 && i % 3 === 0) { line(x, y, x - 3 * Math.cos(a), y - 3 * Math.sin(a), 2, col); px(x, y, R[5]); }
        else rect(x, y, age < 14 ? 2 : 1, age < 14 ? 2 : 1, col);
      });
    }
    if (tt >= 5) star(34, 33, Math.max(3, Math.round(11 - Math.abs(tt - 9))), R[5], R[3]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return crimson_slash_cross_16bit;
},
function(){
const cargo_airship_16bit = (() => {
// Pixel Grove s4 6176-6200　#6176 荷室付きの貨物飛行船　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
function grad(y0, y1, cs, d = 0.9) {
  return (x, y) => pick(cs, (y - y0) / (y1 - y0 + 0.001) * cs.length + (bay(x, y) - 0.5) * d);
}
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}

const paint = (() => {
const silver = ["#56607e", "#7f8ba8", "#a9b6cc", "#d3dcea", "#f6f9ff"];
const hull = bake(() => {
  part(K, () => { poly([[15, 20], [6, 9], [15, 10], [23, 16]], "#e2554f"); poly([[15, 24], [6, 35], [15, 34], [23, 28]], "#a93248"); });
  part(K, () => oval(35, 22, 25, 13, ball(33, 20, 28, 16, silver)));
  arc(35, 22, 11, 13, -1.45, 1.45, "#8b98b4");
  arc(35, 22, 22, 13, 1.95, 4.3, "#8b98b4");
  arc(35, 19, 25, 7, 0.22, 2.9, "#e2554f", 2);
  part(K, () => rect(6, 21, 7, 2, "#e2554f"));
});
const cargo = bake(() => {
  line(25, 34, 23, 43, "#4a4660");
  line(46, 34, 48, 43, "#4a4660");
  line(35, 36, 35, 43, "#4a4660");
  part(K, () => rect(21, 43, 29, 12, grad(43, 55, ["#ffb04a", "#f48a2c", "#d9661f"])), 1, "#ffd385", "#a8431c");
  for (let x = 25; x < 48; x += 5) { rect(x, 45, 1, 8, "#a8431c"); rect(x + 1, 45, 1, 8, "#ffc873"); }
  rect(21, 43, 29, 1, "#ffe2a8");
  part(K, () => rect(30, 46, 11, 5, "#2f8fb8"), 1, "#8fe0ee");
});
return f => {
  const t = f % 24, dy = osc(t, 24, 2);
  stamp(hull, 0, dy);
  stamp(cargo, 0, dy);
  for (const s of [-1, 1]) {
    const x = 35 + s * 22, y = 37 + dy;
    line(35 + s * 17, 31 + dy, x, y, "#4a4660", 2);
    part(K, () => oval(x, y, 4, 3, ball(x, y, 5, 4, ["#8a5a2c", "#c98d3a", "#f2c45a", "#ffe9a0"])));
    const len = [8, 5, 2, 5][f % 4];
    part(K, () => { line(x + s * 4, y - len, x + s * 4, y + len, f % 4 === 2 ? "#aeb8d0" : "#e8eefc", 2); });
    px(x + s * 4, y, "#c0392f");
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
return cargo_airship_16bit;
},
function(){
const weather_forecast_dial_16bit = (() => {
// Pixel Grove s4 6176-6200　#6177 ゲーム内天気予報盤　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}

const paint = (() => {
const C = 34;
const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const bg = [["#6fc0ee", "#bdeaff"], ["#7d93b8", "#b4c6e0"], ["#3f63a8", "#6a92d4"], ["#322b66", "#554a9c"]];
const sector = (x, y) => {
  const u = x - C, v = y - C;
  return Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : (v > 0 ? 2 : 0);
};
const rim0 = bake(() => {
  part(K, () => oval(C, C, 28, 28, ball(C, C, 32, 32, ["#5c2e22", "#8a4a2a", "#b4703a", "#d99a54", "#f2c478"])));
  oval(C, C, 24, 24, K);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + TAU / 16;
    px(C + Math.cos(a) * 26, C + Math.sin(a) * 26, "#ffe7a6");
  }
});
return f => {
  const t = f % 48, k = (t / 12) | 0, u = t % 12;
  const turn = ease(u, 0, 6), pos = k - 1 + turn;
  const now = turn > 0.5 ? k : (k + 3) % 4;
  stamp(rim0);
  oval(C, C, 22.5, 22.5, (x, y) => {
    const s = sector(x, y);
    return Math.abs(Math.abs(x - C) - Math.abs(y - C)) < 1 ? "#f2c478" : bg[s][s === now ? 1 : 0];
  });
  const lift = s => (s === now ? 1 : 0);
  part("#a8641c", () => {
    oval(C, 18, 4 + lift(0), 4 + lift(0), ball(C - 1, 17, 6, 6, ["#f09a24", "#ffc62e", "#ffe35c", "#fff6b0"]));
  });
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + (now === 0 ? t / 12 : 0);
    if (i !== 4 || now !== 0) px(C + Math.cos(a) * 7, 18 + Math.sin(a) * 6, now === 0 ? "#fff6b0" : "#ffd23c");
  }
  const cx = 49 + (now === 1 ? osc(t, 12, 1) : 0);
  part("#4a5478", () => { oval(cx - 3, 35, 3, 3, "#f4f8ff"); oval(cx + 1, 32, 4, 4, "#ffffff"); oval(cx + 4, 36, 2, 2, "#dbe4f6"); rect(cx - 3, 35, 8, 4, "#dbe4f6"); });
  for (let i = 0; i < 3; i++) {
    const x = 29 + i * 5, y = 46 + (now === 2 ? (t + i * 2) % 5 : i % 2 * 2);
    part("#1f3368", () => { px(x, y, "#bfeaff"); rect(x - 1, y + 1, 3, 2, "#7cc8ff"); px(x, y + 3, "#4a9ce8"); });
  }
  part("#7a5a2c", () => { oval(19, 34, 5, 5, "#ffe98a"); oval(21.5, 32, 4, 4, ""); });
  if (now === 3) { spark(15, 25, t % 4 < 2 ? 1 : 0, "#fff6c8"); spark(17, 45, t % 4 < 2 ? 0 : 1, "#fff6c8"); }
  const a = -Math.PI / 2 + pos * TAU / 4;
  const ca = Math.cos(a), sa = Math.sin(a);
  part(K, () => {
    poly([[C + ca * 13, C + sa * 13], [C - sa * 3, C + ca * 3], [C - ca * 5, C - sa * 5], [C + sa * 3, C - ca * 3]], "#ffc530");
    line(C, C, C + ca * 11, C + sa * 11, "#fff0a0");
  });
  part(K, () => oval(C, C, 3, 3, ball(C, C, 4, 4, ["#a8641c", "#e8a020", "#ffdc50", "#fff6c0"])));
  if (u > 6 && u < 11) spark(C + dirs[now][0] * 20 + 6 * Math.abs(dirs[now][1]), C + dirs[now][1] * 20 + 6 * Math.abs(dirs[now][0]), u === 8 || u === 9 ? 3 : 1, "#fff8d0", "#ffffff");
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
return weather_forecast_dial_16bit;
},
function(){
const desert_spice_stall_16bit = (() => {
// Pixel Grove s4 6176-6200　#6178 彩り香辛料の露店　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}

const paint = (() => {
const wood = ["#5e2f24", "#8a4a2c", "#b06c38", "#d0904c"];
const stall = bake(() => {
  for (const x of [9, 56]) part(K, () => rect(x, 20, 3, 36, bands(x + 1, 2, wood)));
  part(K, () => rect(7, 45, 55, 4, wood[3]), 1, "#f0bc72");
  part(K, () => rect(9, 49, 51, 11, grad(49, 60, [wood[2], wood[1], wood[0]])));
  for (let x = 17; x < 58; x += 10) rect(x, 50, 1, 10, wood[0]);
  const heaps = [[18, ["#8a1c2a", "#c02c30", "#e8503c", "#ff8a62"]], [34, ["#a8701c", "#e0a21e", "#ffcc30", "#fff07a"]], [50, ["#9a3c18", "#cc5c1c", "#f28426", "#ffb45c"]]];
  heaps.forEach(([x, cs], i) => {
    const top = i === 1 ? 29 : 32;
    part(K, () => poly([[x - 7, 43], [x - 1, top], [x + 1, top], [x + 7, 43]], ball(x, 40, 9, 12, cs)));
    for (let k = 0; k < 9; k++) px(x - 4 + (hash(k, i) * 9 | 0), top + 4 + (hash(i, k + 3) * 8 | 0), cs[3]);
    part(K, () => { rect(x - 7, 42, 15, 2, "#c99a5a"); rect(x - 6, 44, 13, 1, "#8a5a34"); });
  });
});
return f => {
  const t = f % 32;
  stamp(stall);
  const stripe = x => ((((x - 6) / 7) | 0) % 2 ? ["#f7e2b8", "#d8b88a", "#fff4d8"] : ["#d9483e", "#a42c38", "#f47a58"]);
  part(K, () => {
    poly([[12, 8], [56, 8], [62, 19], [6, 19]], (x, y) => stripe(x)[y < 11 ? 2 : 0]);
    for (let x = 6; x <= 62; x++) {
      const k = ((x - 6) / 7) | 0, wav = osc(t, 32, 1.4, -k / 8);
      const h = 4 + wav + [0, 1, 2, 2, 2, 1, 0][(x - 6) % 7];
      rect(x, 19, 1, h, stripe(x)[1]);
      px(x, 19, stripe(x)[2]);
    }
  });
  const sw = Math.sin(t / 32 * TAU) * 3, lx = 42 + sw, ly = 26;
  line(42, 19, lx, ly, "#4a2a30");
  part(K, () => {
    rect(lx - 2, ly, 5, 2, "#8a5a2c");
    rect(lx - 3, ly + 2, 7, 6, (x, y) => (Math.abs(x - Math.round(lx)) < 2 && t % 8 < 4 ? "#fff6b0" : y < ly + 4 ? "#ffd24a" : "#f49a28"));
    rect(lx - 2, ly + 8, 5, 1, "#8a5a2c");
  });
  line(lx, ly + 2, lx, ly + 7, "#8a5a2c");
  px(lx, ly + 10, "#d9483e");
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
return desert_spice_stall_16bit;
},
function(){
const clockwork_crossbow_16bit = (() => {
// Pixel Grove s4 6176-6200　#6179 ぜんまい連射の機械弩　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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
const brass = ["#7a4a1e", "#b07a26", "#e0ac38", "#ffd868", "#fff2b0"];
const wood = ["#4e261e", "#7c3f26", "#a55e30", "#cc8444"];
const gear = (cx, cy, r, a) => {
  part(K, () => {
    for (let i = 0; i < 8; i++) {
      const b = a + i * TAU / 8;
      line(cx, cy, cx + Math.cos(b) * (r + 1.6), cy + Math.sin(b) * (r + 1.6), brass[1], 2);
    }
    oval(cx, cy, r, r, ball(cx, cy, r + 1, r + 1, brass));
  });
  oval(cx, cy, 1.5, 1.5, K);
};
const stock = bake(() => {
  part(K, () => {
    poly([[5, 30], [13, 31], [20, 31], [52, 31], [52, 38], [28, 38], [20, 40], [14, 45], [5, 46]], grad(30, 46, [wood[3], wood[2], wood[1], wood[0]]));
  });
  line(7, 34, 18, 33, wood[3]);
  line(8, 41, 15, 39, wood[0]);
  rect(20, 31, 32, 2, "#e6b84a");
  part(K, () => trail([[27, 39], [26, 46], [31, 47]], brass[2], 2));
  part(K, () => rect(47, 29, 7, 11, bands(50, 4, brass)), 1, brass[4]);
});
return f => {
  const t = (f + 24) % 36;
  const draw = t < 4 ? 0 : t < 31 ? ease(t, 4, 17) : 1 - ease(t, 31, 33);
  const nock = 44 - 25 * draw, flex = draw * 3;
  const up = [[50, 31], [51, 21], [46 - flex, 11 + flex * 0.4], [40 - flex, 8 + flex]];
  const tipx = up[3][0], tipy = up[3][1];
  for (const m of [1, -1]) {
    const Y = y => (m > 0 ? y : 69 - y);
    part(K, () => {
      trail(up.slice(0, 3).map(p => [p[0], Y(p[1])]), brass[1], 3);
      trail([[up[2][0], Y(up[2][1])], [tipx, Y(tipy)]], brass[2], 2);
      trail(up.slice(0, 3).map(p => [p[0] - 1, Y(p[1])]), brass[3], 1);
    });
    part(K, () => oval(tipx, Y(tipy), 1.5, 1.5, brass[3]));
    line(tipx, Y(tipy), nock, 34, "#eef4ff");
  }
  stamp(stock);
  gear(22, 37, 4.5, f * TAU / 24);
  gear(35, 40, 3, -f * TAU / 16);
  line(Math.min(nock, 30), 34, nock, 34, "#eef4ff");
  px(nock, 34, K);
  if (t >= 13 && t < 34) {
    const slide = t >= 31 ? (t - 30) * 3 : -Math.round((1 - ease(t, 13, 20)) * 6);
    const x0 = (t >= 31 ? 19 : nock) + slide, x1 = Math.min(x0 + 34, 57);
    const by = 34 - Math.round((1 - ease(t, 13, 20)) * 7);
    part(K, () => {
      rect(x0, by - 1, x1 - x0, 2, "#c9d2e8");
      poly([[x0, by - 1], [x0 - 2, by - 4], [x0 + 5, by - 1]], "#e2554f");
      poly([[x0, by], [x0 - 2, by + 3], [x0 + 5, by]], "#a93248");
    });
    part("#14528a", () => poly([[x1 - 1, by - 4], [x1 + 6, by], [x1 - 1, by + 4], [x1 + 1, by]], (x, y) => (y < by ? "#9ff4ff" : "#2cb4f0")));
    if (t >= 20 && t < 31 && t % 4 < 2) spark(x1 + 1, by - 7, 2, "#8fefff", "#ffffff");
    if (t >= 20 && t < 31 && t % 4 >= 2) spark(x1 + 3, by + 7, 2, "#8fefff", "#ffffff");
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
return clockwork_crossbow_16bit;
},
function(){
const blooming_night_cactus_16bit = (() => {
// Pixel Grove s4 6176-6200　#6180 月夜に咲くサボテン花　12fps
const N = 68;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#251728";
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

const paint = (() => {
const green = ["#14463c", "#1f6e48", "#34985a", "#62c06a", "#a6e488"];
const base = bake(() => {
  part(K, () => oval(34, 45, 17, 13, ball(31, 41, 22, 18, green)));
  for (const s of [-1, -0.5, 0.5, 1]) {
    arc(34, 45, Math.abs(s) * 14, 13, s < 0 ? 1.75 : -1.4, s < 0 ? 4.5 : 1.4, green[1]);
    for (let k = 0; k < 4; k++) {
      const a = -1 + k * 0.66;
      const x = 34 + s * 14 * Math.cos(a), y = 46 + 11 * Math.sin(a);
      px(x, y, "#fff4c8");
      px(x + (s < 0 ? -1 : 1), y - 1, "#fff4c8");
    }
  }
  for (let k = 0; k < 4; k++) { px(34, 39 + k * 5, "#fff4c8"); px(33, 38 + k * 5, "#d8c88c"); }
  part(K, () => { oval(34, 58, 22, 4, grad(54, 62, ["#f2d08c", "#d9a862", "#a8743e"])); });
  for (let k = 0; k < 14; k++) px(16 + (hash(k, 1) * 37 | 0), 56 + (hash(k, 2) * 5 | 0), k % 2 ? "#ffe6b0" : "#8a5a34");
});
return f => {
  const t = f % 48, o = 0.62 + 0.38 * Math.sin(t / 48 * TAU);
  const cx = 34, cy = 29;
  stamp(base);
  const petal = (a, len, wid, cs) => {
    const ca = Math.cos(a), sa = Math.sin(a) * 0.82;
    const tx = cx + ca * len, ty = cy + sa * len;
    const mx = cx + ca * len * 0.6, my = cy + sa * len * 0.6;
    part("#7a6a9c", () => {
      poly([[cx, cy + 2], [mx - sa * wid, my + ca * wid], [tx, ty], [mx + sa * wid, my - ca * wid]], cs[0]);
      line(cx, cy + 1, tx, ty, cs[1]);
    });
  };
  const spread = 0.45 + 0.55 * o;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.66 * spread;
    petal(a, 14 + 5 * o, 4.5, ["#e6e0ff", "#b9b0e0"]);
  }
  for (const i of [-1, 1]) petal(Math.PI / 2 + i * (1.6 - 0.5 * o), 13 + 4 * o, 4, ["#f2eeff", "#c4bce6"]);
  for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + (i - 2) * 0.58 * spread, 11 + 3 * o, 4, ["#ffffff", "#e8e2f8"]);
  part("#a8701c", () => oval(cx, cy + 1, 5, 3, "#ffc83a"));
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.45;
    const x = cx + Math.cos(a) * (5 + 2 * o), y = cy + Math.sin(a) * (6 + 2 * o);
    line(cx, cy, x, y, "#e8a020");
    px(x, y, (t + i * 3) % 12 < 6 ? "#fff6a0" : "#ffcc30");
    px(x, y - 1, "#ffe458");
  }
  part("#8a6a2c", () => { oval(54, 12, 5, 5, "#ffe98a"); oval(57, 10, 4, 4, ""); });
  for (const [x, y, lag] of [[12, 14, 0], [57, 27, 16], [11, 31, 30]]) {
    const s = (t + lag) % 24;
    spark(x, y, s < 8 ? 2 : s < 12 ? 1 : 0, "#ffe58a", "#fffbe0");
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
return blooming_night_cactus_16bit;
}
]);
