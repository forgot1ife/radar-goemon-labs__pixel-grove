window.pixelBatch("6171-mono",[
function(){
const brass_armillary_ornament_mono = (() => {
  // 卓上の小さな天球飾り　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  const sph = (cx, cy, rx, ry, k = 0.9, b = -0.2) => {
    const l = lit(cx, cy, rx, ry);
    return tone((x, y) => (1 - l(x, y)) * k + b);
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

  const K = C("#10101a"), W = C("#fffffb");
  const metal = (cx, cy) => (x, y) => {
    const v = (x - cx) + (y - cy);
    return v < -16 ? W : v < 8 ? (bay(x, y) < 0.14 ? K : W) : (x + y) % 3 === 0 ? K : v > 34 && bay(x, y) < 0.5 ? K : W;
  };
  function band(rx, ry, rot, w, side, cx = 78, cy = 62) {
    ring(cx, cy, rx, ry, rot, w + 4, K, side);
    ring(cx, cy, rx, ry, rot, w, metal(cx, cy), side);
  }
  const base = layer(() => {
    group(K, () => { ell(78, 137, 36, 8, tone(0.8)); rect(42, 129, 73, 9, tone(0.65)); ell(78, 129, 36, 7, W); }, 2);
    ell(78, 129, 30, 5, hatch(3, 0));
    group(K, () => { ell(78, 125, 21, 5, tone(0.4)); rect(57, 120, 43, 5, W); ell(78, 120, 21, 4, W); }, 2);
    group(K, () => { rect(72, 110, 13, 11, W); ell(78, 110, 13, 4, W); }, 2);
    rect(80, 111, 5, 10, hatch(2, 1));
  }, 0);
  const outer = layer(() => {
    band(48, 48, 0, 8, 0);
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18;
      line(78 + 46 * Math.cos(a), 62 + 46 * Math.sin(a), 78 + 49 * Math.cos(a), 62 + 49 * Math.sin(a), 1, K);
    }
  }, 0);
  function paint(t) {
    const a = t * Math.PI / 24;
    stamp(base);
    stamp(outer);
    band(48, 13, 0, 4, -1);
    line(46, 96, 111, 28, 7, K); line(46, 96, 111, 28, 3, metal(78, 62));
    band(35, 7 + 12 * Math.abs(Math.sin(a + 0.9)), -0.55 + 0.25 * Math.sin(a), 4, 0);
    const rx = Math.max(3, 37 * Math.abs(Math.cos(a + 0.6)));
    band(rx, 37, 0.45, 4, -1);
    ell(78, 62, 18, 18, K); ell(78, 62, 16, 16, sph(78, 62, 17, 17, 1.2, -0.12));
    for (const [x, y, r, s] of [[72,56,6,4],[82,67,5,4],[86,58,3,3],[70,69,3,2]]) { ell(x, y, r, s, K); px(x - 2, y - 1, W); px(x + 1, y + 1, W); }
    ring(78, 62, 17, 5, -0.3, 3, K, 1); ring(78, 62, 17, 5, -0.3, 1, W, 1);
    ell(72, 55, 3, 3, W);
    band(rx, 37, 0.45, 4, 1);
    band(48, 13, 0, 4, 1);
    for (const [x, y, r] of [[46,96,5],[111,28,7],[78,13,5]]) { ell(x, y, r + 1.5, r + 1.5, K); ell(x, y, r - 0.5, r - 0.5, metal(x, y)); px(x - 2, y - 2, W); }
    const n = Math.round(11 * Math.max(0, Math.sin(t * Math.PI / 12)));
    if (n > 1) star(36, 30, n, W, K);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_armillary_ornament_mono;
},
function(){
const frame_drum_bendir_mono = (() => {
  // 丸枠のフレームドラム　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  const sph = (cx, cy, rx, ry, k = 0.9, b = -0.2) => {
    const l = lit(cx, cy, rx, ry);
    return tone((x, y) => (1 - l(x, y)) * k + b);
  };

  const K = C("#10101a"), W = C("#fffffb");
  const drum = layer(() => {
    group(K, () => ell(81, 84, 55, 55, tone((x, y) => clamp(0.45 + (x + y - 165) / 150, 0.3, 0.9))), 3);
    ell(76, 79, 57, 57, K);
    ell(76, 79, 55, 55, W);
    ell(76, 79, 54, 54, (x, y) => {
      const d = Math.hypot(x - 76, y - 79), a = Math.atan2(y - 79, x - 76);
      if (Math.sin(d * 1.9 + Math.sin(a * 7) * 1.6) > 0.82) return K;
      return bay(x, y) < (x + y - 150) / 200 ? K : 0;
    });
    ell(76, 79, 47, 47, K);
    ell(76, 79, 45, 45, sph(76, 79, 68, 68, 0.55, -0.16));
    for (let i = 0; i < 150; i++) {
      const a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 42;
      const x = 76 + r * Math.cos(a), y = 79 + r * Math.sin(a);
      px(x, y, K); if (i % 4 === 0) px(x + 1, y, K);
    }
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI / 9 + 0.15, x = 76 + 51 * Math.cos(a), y = 79 + 51 * Math.sin(a);
      ell(x, y, 3, 3, K); ell(x, y, 1.5, 1.5, W); px(x + 1, y + 1, K);
    }
    ell(118, 121, 6, 6, W); ell(118, 121, 4.5, 4.5, K); ell(119, 122, 1.5, 1.5, hatch(2, 0));
  }, 0);
  function paint(t) {
    const tt = (t + 8) % 24, dy = tt === 1 ? 2 : tt === 2 ? -2 : 0;
    stamp(drum, 0, dy);
    for (let k = 0; k < 3; k++) {
      const r = (tt - k * 3) * 3.3 + 7;
      if (tt - k * 3 >= 0 && r < 44) {
        ring(76, 79 + dy, r, r, 0, r < 30 ? 3 : 2, K);
        ring(76, 79 + dy, r - 3, r - 3, 0, 1, hatch(4, 1, 2), -1);
      }
    }
    if (tt < 6) {
      const r = 23 - tt * 3;
      group(K, () => {
        const p = [];
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * 0.4 : r; p.push([76 + q * Math.cos(a), 79 + dy + q * Math.sin(a)]); }
        poly(p, W);
      }, 3);
    } else { ell(76, 79 + dy, 5, 5, K); ell(76, 79 + dy, 3, 3, tone(0.3)); }
    if (tt < 9) {
      for (const a of [-2.75, -2.4, -2.05, -0.95, -0.6, -0.25]) {
        const r = 60 + tt * 0.5, len = a % 1 < -0.5 ? 8 : 6;
        line(76 + r * Math.cos(a), 79 + r * Math.sin(a), 76 + (r + len) * Math.cos(a), 79 + (r + len) * Math.sin(a), 3, K);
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
return frame_drum_bendir_mono;
},
function(){
const pine_bark_slab_mono = (() => {
  // 香り立つ松の樹皮片　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#10101a"), W = C("#fffffb");
  const shape = [[25,34],[46,21],[73,25],[101,18],[112,39],[105,66],[117,87],[108,118],[115,136],[87,143],[62,133],[32,139],[27,110],[21,87],[30,64]];
  const seeds = [[39,37],[71,38],[101,34],[32,70],[62,66],[92,63],[46,96],[80,94],[108,96],[34,126],[66,121],[99,124]];
  const slab = layer(() => {
    group(K, () => {
      poly(shape.map(([x, y]) => [x + 21, y - 7]), tone(0.7));
      for (let y = 16; y < 132; y += 7) line(118 + (y % 3) * 2, y, 139, y - 6, 2, K);
      for (let y = 20; y < 130; y += 9) line(121, y, 134, y - 3, 1, W);
      line(47, 14, 120, 11, 6, tone(0.25));
    }, 3);
    group(K, () => poly(shape, (x, y) => {
      let d1 = 1e9, d2 = 1e9, n = 0;
      for (let i = 0; i < seeds.length; i++) {
        const d = Math.hypot((x - seeds[i][0]) * 1.2 + Math.sin(y * 0.3) * 2, (y - seeds[i][1]) * 0.85);
        if (d < d1) { d2 = d1; d1 = d; n = i; } else if (d < d2) d2 = d;
      }
      if (d2 - d1 < 3.6) return K;
      const [sx, sy] = seeds[n], v = (x - sx) * 0.5 + (y - sy);
      if (d2 - d1 < 6 && v < -3) return W;
      if (v > 2 && (x * 2 + y + n * 3) % 6 === 0) return K;
      if (Math.sin((x + n * 7) * 0.9 + Math.sin(y * 0.17) * 3) > 0.9) return K;
      return bay(x, y) < 0.14 + v / 34 ? K : W;
    }), 3);
  }, 0);
  function paint(t) {
    const u = (t % 48) / 48, g = u < 0.75 ? u / 0.75 : 1 - (u - 0.75) * 4;
    const by = Math.round(90 + 9 * g), r = 8 + 4.5 * g;
    stamp(slab);
    group(K, () => {
      ell(63, 44, 15, 7, W); ell(73, 49, 8, 7, W);
      curve([63, 44],[70, 64],[66, by], 9, 7, W);
      ell(66, by + 3, r, r + 2, W);
      poly([[63, by - 12],[70, by - 12],[66 + r, by + 1],[66 - r, by + 1]], W);
    }, 4);
    ell(67, by + 5, r - 3, r - 2, (x, y) => (x - 66) + (y - by - 3) > 2 && bay(x, y) < ((x - 66) + (y - by - 3)) / 14 ? K : 0);
    curve([54, 42],[62, 39],[72, 44], 2, 1, K); curve([66, 49],[72, 66],[69, by - 10], 1, 1, hatch(2, 0));
    const p = Math.round(46 + (t % 24) / 24 * (by - 52));
    line(67, p, 68, p + 7, 2, K);
    ell(61, by, 2.5, 4, K); px(61, by - 1, W); ell(63, by + 8, 1.5, 1.5, K);
    const n = Math.round(11 * Math.max(0, Math.sin(t * Math.PI / 12)));
    if (n > 1) star(83, by + 6, n, W, K);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pine_bark_slab_mono;
},
function(){
const brass_shoe_horn_long_mono = (() => {
  // 真鍮の長柄靴べら　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const tone = d => (x, y) => bay(x, y) < (typeof d === "function" ? d(x, y) : d) ? K : W;
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#10101a"), W = C("#fffffb");
  function paint(t) {
    const a = 0.055 * Math.sin(t * Math.PI / 24), cs = Math.cos(a), sn = Math.sin(a);
    const R = ([x, y]) => [112 + (x - 112) * cs - (y - 27) * sn, 27 + (x - 112) * sn + (y - 27) * cs];
    const P0 = R([108, 32]), P1 = R([80, 62]), P2 = R([57, 103]);
    const sw = Math.round(7 * Math.sin(t * Math.PI / 24 - 1.1));
    const loop = [[119, 23],[150 + sw, 32],[131 + sw, 78],[112 + sw, 55],[115, 30]];
    for (const [w, c] of [[11, K],[7, tone(0.72)]]) { curve(loop[0], loop[1], loop[2], w, w, c); curve(loop[2], loop[3], loop[4], w, w, c); }
    for (let k = 1; k < 14; k++) { const p = bez(loop[0], loop[1], loop[2], k / 14); rect(Math.round(p[0]), Math.round(p[1]), 2, 2, W); }
    group(K, () => {
      poly([[50,96],[67,103],[68,117],[59,131],[46,139],[33,137],[25,127],[29,115],[41,107]].map(R), W);
      curve(P0, P1, P2, 14, 19, W);
    }, 3);
    poly([[50,103],[62,108],[58,121],[47,131],[36,132],[30,126],[36,117]].map(R), tone((x, y) => clamp((x + y - 162) / 46, 0.03, 0.6)));
    curve(R([50, 104]), R([34, 115]), R([33, 126]), 2, 2, K);
    curve(R([66, 107]), R([63, 130]), R([40, 136]), 4, 3, hatch(3, 1, 2));
    curve(R([46, 111]), R([38, 118]), R([36, 125]), 4, 2, W);
    for (let k = 0; k <= 70; k++) {
      const u = k / 70, p = bez(P0, P1, P2, u), w = 3 + u * 3;
      for (let d = 1; d <= w + 1; d++) { const x = Math.round(p[0] + d * 0.85), y = Math.round(p[1] + d * 0.55); px(x, y, (x + y) % 4 < (d > w / 2 ? 3 : 1) ? K : W); }
    }
    curve([P0[0] - 4, P0[1] - 2], [P1[0] - 4, P1[1] - 3], [P2[0] - 5, P2[1] - 3], 1, 1, K);
    const e = R([113, 25]);
    ell(e[0], e[1], 14, 14, K); ell(e[0], e[1], 11, 11, W);
    ell(e[0] + 1, e[1] + 1, 9, 9, (x, y) => (x - e[0]) + (y - e[1]) > 4 && bay(x, y) < 0.55 ? K : 0);
    ell(e[0], e[1], 5, 5, K); ell(e[0] + 1, e[1] + 1, 2, 2, tone(0.3));
    const h = ((t + 14) % 48) / 36;
    if (h < 1.15) {
      const q = bez(P0, P1, P2, Math.min(1, h));
      const p = h <= 1 ? q : R([57 - (h - 1) * 70, 103 + (h - 1) * 110]);
      star(Math.round(p[0]) - 3, Math.round(p[1]) - 2, 11, W, K);
    }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_shoe_horn_long_mono;
},
function(){
const crimson_slash_cross_mono = (() => {
  // 交差する紅蓮のX斬撃　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 156;
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(S, S);
  const out = new Uint32Array(frameData.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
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
  const hatch = (p, s = 1, w = 1) => (x, y) => (((x + y * s) % p) + p) % p < w ? K : W;

  const K = C("#10101a"), W = C("#fffffb");
  function slash(a, c, b, prog, th) {
    if (prog <= 0) return;
    const pass = (k, col, o) => {
      for (let i = 0; i <= 90; i++) {
        const u = i / 90 * prog, p = bez(a, c, b, u), w = th * Math.pow(Math.sin(Math.PI * u), 0.8) * k;
        if (w >= 1) ell(Math.round(p[0] + o), Math.round(p[1]), w / 2, w / 2, col);
      }
    };
    group(K, () => { pass(1.2, W, 0); }, 2);
    pass(1.0, K, 0); pass(0.66, hatch(3, a[0] < b[0] ? -1 : 1), 0); pass(0.34, W, 0);
  }
  function paint(t) {
    const tt = (t + 10) % 24;
    const p1 = Math.min(1, (tt + 1) / 5), p2 = clamp((tt - 2) / 5), th = tt < 17 ? 23 : Math.max(8, 23 - (tt - 16) * 2.5);
    slash([25, 27], [97, 62], [131, 131], p1, th);
    slash([131, 25], [60, 62], [25, 129], p2, th);
    const age = (tt + 18) % 24;
    for (let i = 0; i < 18; i++) {
      const a = i * 0.349 + hash(i, 2) * 0.35, v = 0.65 + hash(i, 5) * 0.5;
      const r = Math.min(60, 16 + age * 3.4 * v);
      const x = Math.round(78 + r * Math.cos(a)), y = Math.round(75 + r * Math.sin(a) + age * age * 0.012);
      if (age > 19 && i % 2) continue;
      if (age < 9 && i % 3 === 0) {
        line(x, y, x - 9 * Math.cos(a), y - 9 * Math.sin(a), 5, K); line(x, y, x - 9 * Math.cos(a), y - 9 * Math.sin(a), 1, W);
      } else {
        const s = age < 14 ? 3 : 2;
        ell(x, y, s + 1, s + 1, K); ell(x, y, s - 1.4, s - 1.4, W);
      }
    }
    if (tt >= 5) {
      const r = Math.max(9, Math.round(27 - Math.abs(tt - 9) * 2));
      group(K, () => {
        const p = [];
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * 0.3 : i % 4 ? r * 0.6 : r; p.push([78 + q * Math.cos(a), 75 + q * Math.sin(a)]); }
        poly(p, W);
      }, 3);
      ell(78, 75, 3, 3, K); px(78, 75, W);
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
return crimson_slash_cross_mono;
},
function(){
const cargo_airship_mono = (() => {
// Pixel Grove s4 6176-6200　#6176 荷室付きの貨物飛行船　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
// 斜線の版画調。(x*a + y*b) を p ごとに w 本ぶん黒
function hatch(a, b, p, w = 1, bg) {
  return (x, y) => ((((x * a + y * b) % p) + p) % p < w ? K : bg === undefined ? W : bg);
}

const paint = (() => {
const hull = bake(() => {
  part(K, () => { poly([[40, 46], [14, 16], [34, 18], [58, 34]], hatch(1, 1, 5, 2)); poly([[40, 56], [14, 86], [34, 84], [58, 68]], hatch(1, -1, 4, 2)); poly([[36, 49], [10, 49], [10, 53], [36, 53]], T(0.7)); }, 2);
  part(K, () => oval(82, 50, 58, 30, ballT(76, 45, 68, 38, 0, 0.92)), 2, W);
  for (const rx of [12, 30, 47]) { arc(82, 50, rx, 30, -1.56, 1.56, K); arc(82, 50, rx, 30, 1.58, 4.7, K); arc(81, 50, rx, 29, 3.3, 4.2, W); }
  arc(82, 42, 57, 14, 0.14, 3.0, K, 5);
  arc(82, 42, 57, 14, 0.2, 2.94, W, 1);
  for (let a = 0.3; a < 2.9; a += 0.22) px(82 + Math.cos(a) * 53, 50 + Math.sin(a) * 24, K);
  arc(82, 50, 50, 24, 3.5, 4.4, W, 3);
});
const cargo = bake(() => {
  for (const [a, b] of [[56, 52], [108, 112], [82, 82]]) { line(a, 76, b, 98, K, 2); }
  line(56, 80, 82, 98, K); line(108, 80, 82, 98, K);
  part(K, () => rect(46, 98, 72, 32, (x, y) => ((x - 46) % 7 < 2 ? K : (x - 46) % 7 === 2 ? W : bay(x, y) < (y - 98) / 60 ? K : W)), 2);
  part(K, () => { rect(46, 98, 72, 4, W); rect(46, 126, 72, 4, T(0.6)); }, 1);
  part(K, () => rect(68, 106, 28, 16, W), 2);
  rect(81, 106, 2, 16, K);
  for (const x of [72, 86]) { rect(x, 109, 6, 5, T(0.5)); line(x, 118, x + 6, 118, K); }
  for (const x of [49, 114]) for (const y of [100, 127]) { rect(x, y, 2, 2, K); }
});
return f => {
  const t = f % 24, dy = osc(t, 24, 4);
  stamp(hull, 0, dy);
  stamp(cargo, 0, dy);
  for (const s of [-1, 1]) {
    const x = 82 + s * 48, y = 88 + dy;
    part(K, () => line(82 + s * 40, 70 + dy, x, y, T(0.6), 4), 1);
    part(K, () => { oval(x, y, 9, 7, ballT(x - 2, y - 2, 11, 10)); rect(x - s * 8 - 3, y - 3, 6, 6, K); }, 2);
    const len = [19, 13, 4, 13][f % 4];
    part(K, () => { oval(x + s * 11, y - len / 2 - 1, 2, len / 2 + 1, W); oval(x + s * 11, y + len / 2 + 1, 2, len / 2 + 1, T(0.3)); }, 1);
    part(K, () => oval(x + s * 11, y, 2, 2, W), 1);
    if (f % 4 === 2) arc(x + s * 11, y, 5, 19, s < 0 ? 2.3 : -0.8, s < 0 ? 4 : 0.8, K);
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
return cargo_airship_mono;
},
function(){
const weather_forecast_dial_mono = (() => {
// Pixel Grove s4 6176-6200　#6177 ゲーム内天気予報盤　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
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
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
// 斜線の版画調。(x*a + y*b) を p ごとに w 本ぶん黒
function hatch(a, b, p, w = 1, bg) {
  return (x, y) => ((((x * a + y * b) % p) + p) % p < w ? K : bg === undefined ? W : bg);
}

const paint = (() => {
const C = 78;
const sectorOf = (x, y) => {
  const u = x - C, v = y - C;
  return Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : (v > 0 ? 2 : 0);
};
const fills = [(x, y) => (bay(x, y) < 0.08 ? K : W), T(0.28), hatch(1, 2, 7, 2), (x, y) => (hash(x, y) > 0.985 ? W : bay(x, y) < 0.88 ? K : W)];
const base = bake(() => {
  part(K, () => oval(C, C, 63, 63, ballT(C, C, 70, 70, 0.1, 0.85)), 2, W);
  for (let r = 54; r < 63; r += 3) for (let i = 0; i < 7; i++) { const a = i * 0.9 + r; arc(C, C, r, r, a, a + 0.35 + hash(i, r) * 0.3, K); }
  oval(C, C, 52, 52, K);
  oval(C, C, 50, 50, W);
  oval(C, C, 48, 48, (x, y) => fills[sectorOf(x, y)](x, y));
  for (const s of [-1, 1]) { line(C - 34, C - 34 * s, C + 34, C + 34 * s, K, 3); line(C - 33, C - 34 * s, C + 35, C + 34 * s, W); }
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.26; part(K, () => oval(C + Math.cos(a) * 57, C + Math.sin(a) * 57, 2, 2, W), 1); }
});
return f => {
  const t = f % 48, k = (t / 12) | 0, u = t % 12;
  const turn = ease(u, 0, 6), pos = k - 1 + turn;
  const now = turn > 0.5 ? k : (k + 3) % 4;
  stamp(base);
  const grow = s => (s === now ? 1 : 0);
  part(K, () => oval(C, 46, 8 + grow(0), 8 + grow(0), ballT(C - 3, 43, 12, 12, 0, 0.7)), 2);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + i * Math.PI / 8 + (now === 0 ? (t % 4) * 0.08 : 0);
    line(C + Math.cos(a) * 12, 46 + Math.sin(a) * 12, C + Math.cos(a) * (15 + grow(0) * 2), 46 + Math.sin(a) * (15 + grow(0) * 2), K, 2);
  }
  const cx = 110 + (now === 1 ? osc(t, 12, 2) : 0);
  part(K, () => { oval(cx - 7, 81, 7, 7, W); oval(cx + 1, 74, 10, 10, W); oval(cx + 9, 81, 6, 6, W); rect(cx - 7, 80, 17, 9, W); oval(cx + 1, 84, 10, 4, T(0.25)); }, 2);
  arc(cx + 1, 74, 6, 6, 3.4, 4.6, K);
  for (let i = 0; i < 3; i++) {
    const x = 66 + i * 12, y = 103 + (now === 2 ? (t * 2 + i * 4) % 9 : (i % 2) * 5);
    part(K, () => { poly([[x, y - 2], [x + 3, y + 5], [x - 3, y + 5]], W); oval(x, y + 6, 3, 3, W); }, 2);
    px(x - 1, y + 5, K);
  }
  part(K, () => { oval(45, 78, 11, 11, W); oval(50, 74, 10, 10, ""); }, 2);
  for (const [x, y] of [[36, 62], [38, 96], [52, 92]]) spark(x, y, now === 3 && (t + x) % 4 < 2 ? 3 : 1, W);
  const a = -Math.PI / 2 + pos * TAU / 4, ca = Math.cos(a), sa = Math.sin(a);
  part(W, () => {
    part(K, () => poly([[C + ca * 30, C + sa * 30], [C - sa * 6, C + ca * 6], [C - ca * 12, C - sa * 12], [C + sa * 6, C - ca * 6]], K), 1);
    line(C - ca * 8, C - sa * 8, C + ca * 24, C + sa * 24, W);
  }, 1);
  part(K, () => oval(C, C, 6, 6, ballT(C - 2, C - 2, 8, 8)), 2, W);
  rect(C - 1, C - 1, 2, 2, K);
  if (u > 5) {
    const bx = [0, 1, 0, -1][now], by = [-1, 0, 1, 0][now];
    for (const d of [-0.55, 0.55]) {
      const b = -Math.PI / 2 + now * TAU / 4 + d;
      part(K, () => spark(C + Math.cos(b) * 61, C + Math.sin(b) * 61, u % 4 < 2 ? 6 : 4, W, W), 1);
    }
    arc(C, C, 45, 45, Math.atan2(by, bx) - 0.6, Math.atan2(by, bx) + 0.6, K, 2);
    arc(C, C, 47, 47, Math.atan2(by, bx) - 0.65, Math.atan2(by, bx) + 0.65, W, 2);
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
return weather_forecast_dial_mono;
},
function(){
const desert_spice_stall_mono = (() => {
// Pixel Grove s4 6176-6200　#6178 彩り香辛料の露店　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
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
function mix(a, b, t) {
  return (x, y) => bay(x, y) < t ? b : a;
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}
function gradT(y0, y1, d0, d1) {
  return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) ? K : W;
}

const paint = (() => {
const stall = bake(() => {
  for (const x of [22, 128]) part(K, () => rect(x, 48, 7, 84, bandT(x + 3, 4)), 2);
  part(K, () => rect(16, 102, 124, 9, (x, y) => (y < 105 ? W : bay(x, y) < 0.3 ? K : W)), 2);
  part(K, () => rect(20, 112, 116, 24, gradT(112, 136, 0.3, 0.8)), 2);
  for (let x = 36; x < 130; x += 19) { rect(x, 112, 2, 24, K); rect(x + 2, 112, 1, 24, W); }
  for (let y = 116; y < 134; y += 5) for (let x = 24; x < 130; x += 3) if (hash(x >> 3, y) > 0.6) px(x, y + (hash(x >> 4, y) > 0.5 ? 1 : 0), K);
  const heaps = [[42, 70, (x, y) => (hash(x, y) > 0.55 ? K : bay(x, y) < 0.35 ? K : W)], [78, 62, (x, y) => (hash(x, y) > 0.9 ? K : W)], [114, 70, T(0.3)]];
  heaps.forEach(([x, top, fill], i) => {
    part(K, () => {
      poly([[x - 17, 97], [x - 9, top + 12], [x - 3, top], [x + 3, top], [x + 9, top + 12], [x + 17, 97]], fill);
      poly([[x + 3, top], [x + 9, top + 12], [x + 17, 97], [x + 5, 97]], mix(fill(x + 1, 90), K, 0.45));
    }, 2);
    line(x - 4, top + 5, x - 11, 92, W, 2);
    for (let k = 0; k < 20; k++) px(x - 12 + (hash(k, i) * 24 | 0), 80 + (hash(i, k) * 16 | 0), k % 2 ? K : W);
    part(K, () => { rect(x - 17, 95, 35, 4, W); rect(x - 14, 99, 29, 3, T(0.5)); }, 1);
  });
});
return f => {
  const t = f % 32;
  stamp(stall);
  const odd = x => (((x - 14) / 16) | 0) % 2;
  part(K, () => {
    poly([[28, 20], [128, 20], [142, 46], [14, 46]], (x, y) => {
      const k = (((x - 78) * 26 / (y - 20 + 50) * 1.9 + 64) / 16) | 0;
      return k % 2 ? (bay(x, y) < 0.82 ? K : W) : (bay(x, y) < (y - 20) / 110 ? K : W);
    });
    for (let x = 14; x <= 142; x++) {
      const k = ((x - 14) / 16) | 0, wv = osc(t, 32, 3, -k / 8);
      const s = Math.sin(((x - 14) % 16) / 16 * Math.PI);
      const h = 8 + wv + Math.round(s * 5);
      rect(x, 46, 1, h, odd(x) ? (bay(x, 0) < 0.8 ? K : W) : W);
      if (odd(x) === 0) px(x, 46 + h - 3, K);
    }
  }, 2);
  line(14, 46, 142, 46, K, 2);
  line(15, 45, 141, 45, W);
  const sw = Math.sin(t / 32 * TAU) * 6, lx = Math.round(98 + sw), ly = 60;
  line(98, 52, lx, ly, K, 2);
  part(K, () => {
    rect(lx - 5, ly, 11, 4, T(0.7));
    oval(lx, ly + 12, 8, 9, (x, y) => (Math.abs(x - lx) < 4 || t % 8 < 4 && Math.abs(x - lx) < 5 ? W : T(0.35)(x, y)));
    rect(lx - 5, ly + 20, 11, 3, T(0.7));
  }, 2);
  for (const d of [-5, 0, 5]) arc(lx, ly + 12, Math.abs(d) + 1, 9, d < 0 ? 1.6 : -1.5, d < 0 ? 4.7 : 1.5, K);
  line(lx, ly + 24, lx, ly + 30, K, 2);
  if (t % 8 < 4) for (const s of [-1, 1]) line(lx + s * 11, ly + 12, lx + s * 15, ly + 12, K, 2);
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
return desert_spice_stall_mono;
},
function(){
const clockwork_crossbow_mono = (() => {
// Pixel Grove s4 6176-6200　#6179 ぜんまい連射の機械弩　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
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
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
function bandT(cx, rx, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = Math.max(-1, Math.min(1, (x - cx) / rx));
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, Math.abs(u + 0.38) * 0.9 - 0.12));
    return bay(x, y) < d ? K : W;
  };
}
// 斜線の版画調。(x*a + y*b) を p ごとに w 本ぶん黒
function hatch(a, b, p, w = 1, bg) {
  return (x, y) => ((((x * a + y * b) % p) + p) % p < w ? K : bg === undefined ? W : bg);
}

const paint = (() => {
const gear = (cx, cy, r, n, a) => {
  part(K, () => {
    const pts = [];
    for (let i = 0; i < n * 4; i++) {
      const b = a + i * TAU / (n * 4), rr = i % 4 < 2 ? r + 4 : r;
      pts.push([cx + Math.cos(b) * rr, cy + Math.sin(b) * rr]);
    }
    poly(pts, ballT(cx - 3, cy - 3, r + 7, r + 7, 0, 0.85));
  }, 2);
  arc(cx, cy, r - 3, r - 3, 0, TAU, K);
  for (let i = 0; i < 3; i++) { const b = a + i * TAU / 3; oval(cx + Math.cos(b) * r * 0.48, cy + Math.sin(b) * r * 0.48, r * 0.17, r * 0.17, K); }
  part(K, () => oval(cx, cy, 2, 2, W), 1);
};
const stock = bake(() => {
  const wood = (x, y) => {
    const v = y + Math.sin(x / 9) * 2 + Math.sin(x / 23) * 3;
    return ((v | 0) % 5 === 0 && hash(x >> 3, v | 0) > 0.25) || bay(x, y) < (y - 70) / 45 ? K : bay(x, y) < 0.22 ? K : W;
  };
  part(K, () => poly([[12, 70], [28, 72], [46, 72], [118, 72], [118, 87], [64, 87], [46, 92], [33, 104], [12, 106]], wood), 2);
  rect(46, 72, 72, 4, W); rect(46, 76, 72, 1, K); rect(46, 71, 72, 1, K);
  part(K, () => trail([[62, 90], [60, 106], [70, 108], [72, 102]], T(0.4), 3), 1);
  for (const x of [16, 24]) { part(K, () => oval(x, 78, 2, 2, W), 1); part(K, () => oval(x, 98, 2, 2, W), 1); }
  part(K, () => rect(108, 66, 16, 26, bandT(115, 9, 0, 0.95)), 2);
  for (const y of [70, 87]) { part(K, () => oval(116, y, 2, 2, W), 1); }
});
return f => {
  const t = (f + 24) % 36;
  const draw = t < 4 ? 0 : t < 31 ? ease(t, 4, 17) : 1 - ease(t, 31, 33);
  const nock = 101 - 58 * draw, flex = draw * 7;
  const up = [[116, 70], [118, 48], [106 - flex, 26 + flex * 0.4], [92 - flex, 18 + flex]];
  const [tx, ty] = up[3];
  for (const m of [1, -1]) {
    const Y = y => (m > 0 ? y : 159 - y);
    part(K, () => {
      trail(up.slice(0, 3).map(p => [p[0], Y(p[1])]), T(0.75), 9);
      trail([[up[2][0], Y(up[2][1])], [tx, Y(ty)]], T(0.5), 5);
    }, 2);
    trail(up.slice(0, 3).map(p => [p[0] - 2, Y(p[1])]), W, 2);
    part(K, () => oval(tx, Y(ty), 4, 4, W), 2);
    line(tx, Y(ty), nock, 79, K, 2);
  }
  stamp(stock);
  gear(50, 87, 11, 9, f * TAU / 36);
  gear(79, 93, 8, 7, -f * TAU / 28 + 0.3);
  line(Math.min(nock, 68), 79, nock, 79, K, 2);
  part(K, () => rect(nock - 3, 75, 5, 9, K), 1);
  if (t >= 13 && t < 34) {
    const slide = t >= 31 ? (t - 30) * 5 : -Math.round((1 - ease(t, 13, 20)) * 14);
    const x0 = (t >= 31 ? 44 : nock) + slide, x1 = Math.min(x0 + 78, 132);
    const by = 79 - Math.round((1 - ease(t, 13, 20)) * 16);
    part(K, () => {
      rect(x0, by - 2, x1 - x0, 5, W);
      poly([[x0 + 1, by - 2], [x0 - 5, by - 11], [x0 + 6, by - 11], [x0 + 14, by - 2]], hatch(1, 1, 4, 2));
      poly([[x0 + 1, by + 2], [x0 - 5, by + 11], [x0 + 6, by + 11], [x0 + 14, by + 2]], hatch(1, -1, 4, 2));
    }, 2);
    line(x0 + 2, by + 1, x1 - 1, by + 1, K);
    part(K, () => { poly([[x1 - 2, by - 9], [x1 + 14, by], [x1 - 2, by + 9], [x1 + 3, by]], (x, y) => (y < by ? W : K)); }, 2);
    if (t >= 20 && t < 31) {
      const big = t % 4 < 2;
      part(K, () => spark(x1 + 3, by - (big ? 18 : 15), big ? 6 : 4, W, W), 1);
      part(K, () => spark(x1 + 8, by + (big ? 15 : 19), big ? 4 : 6, W, W), 1);
      arc(x1 + 2, by, 17, 14, -0.5, 0.5, K);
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
return clockwork_crossbow_mono;
},
function(){
const blooming_night_cactus_mono = (() => {
// Pixel Grove s4 6176-6200　#6180 月夜に咲くサボテン花　12fps
const N = 156;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#10101a", W = "#fffffb";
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
// 白黒の網点。d は黒の割合
function T(d) {
  return (x, y) => bay(x, y) < d ? K : W;
}
function ballT(cx, cy, rx, ry, lo = 0, hi = 0.82) {
  return (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry;
    const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = -0.45 * u - 0.6 * v + 0.62 * z;
    const d = lo + (hi - lo) * Math.max(0, Math.min(1, 0.72 - l * 0.85));
    return bay(x, y) < d ? K : W;
  };
}
function gradT(y0, y1, d0, d1) {
  return (x, y) => bay(x, y) < d0 + (d1 - d0) * Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) ? K : W;
}

const paint = (() => {
const base = bake(() => {
  const rib = (x, y) => {
    const u = (x - 78) / 39, w = Math.sqrt(Math.max(0.05, 1 - ((y - 103) / 31) ** 2));
    const k = Math.asin(Math.max(-1, Math.min(1, u / w))) * 2.9;
    const fr = k - Math.floor(k);
    const light = -0.45 * u - 0.5 * (y - 103) / 31 + 0.3;
    return bay(x, y) < Math.max(0.05, Math.min(0.92, 0.5 - light * 0.55 + (fr - 0.5) * 0.55)) ? K : W;
  };
  part(K, () => oval(78, 103, 39, 29, rib), 2);
  for (let j = -3; j <= 3; j++) {
    for (let k = 0; k < 4; k++) {
      const y = 84 + k * 12 + (j % 2 ? 4 : 0), w = Math.sqrt(Math.max(0, 1 - ((y - 103) / 31) ** 2));
      const x = 78 + Math.sin(j / 2.9) * 39 * w;
      part(K, () => oval(x, y, 1, 1, W), 1);
      line(x - 4, y - 2, x + 4, y + 2, K); line(x - 2, y + 4, x + 2, y - 4, K); line(x - 3, y - 2, x - 5, y - 4, W);
    }
  }
  part(K, () => oval(78, 133, 52, 9, (x, y) => (hash(x, y) > 0.9 ? K : bay(x, y) < (y - 126) / 24 ? K : W)), 2);
  for (const [x, y] of [[38, 134], [54, 138], [101, 137], [118, 133]]) part(K, () => oval(x, y, 4, 2, ballT(x - 1, y - 1, 5, 3)), 1);
});
return f => {
  const t = f % 48, o = 0.62 + 0.38 * Math.sin(t / 48 * TAU);
  const cx = 78, cy = 68;
  stamp(base);
  const petal = (a, len, wid, tone) => {
    const ca = Math.cos(a), sa = Math.sin(a) * 0.82;
    const tx = cx + ca * len, ty = cy + sa * len;
    const mx = cx + ca * len * 0.62, my = cy + sa * len * 0.62;
    part(K, () => poly([[cx, cy + 4], [mx - sa * wid, my + ca * wid], [tx - sa * 2, ty + ca * 2], [tx + ca * 3, ty + sa * 3], [tx + sa * 2, ty - ca * 2], [mx + sa * wid, my - ca * wid]], (x, y) => (bay(x, y) < tone * Math.max(0, 1 - Math.hypot(x - cx, y - cy) / len) ? K : W)), 2);
    line(cx + ca * 8, cy + sa * 8, mx, my, K);
  };
  const spread = 0.45 + 0.55 * o;
  for (let i = 0; i < 7; i++) petal(-Math.PI / 2 + (i - 3) * 0.66 * spread, 33 + 12 * o, 10, 1.1);
  for (const i of [-1, 1]) petal(Math.PI / 2 + i * (1.6 - 0.5 * o), 30 + 9 * o, 9, 0.8);
  for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + (i - 2) * 0.58 * spread, 26 + 8 * o, 9, 0.6);
  part(K, () => oval(cx, cy + 2, 11, 6, T(0.6)), 2);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.27;
    const x = cx + Math.cos(a) * (12 + 5 * o + (i % 2) * 4), y = cy + Math.sin(a) * (14 + 5 * o + (i % 2) * 4);
    line(cx, cy + 1, x, y, K);
    part(K, () => oval(x, y, (t + i * 3) % 12 < 6 ? 2 : 1, (t + i * 3) % 12 < 6 ? 2 : 1, W), 1);
  }
  part(K, () => { oval(123, 27, 12, 12, gradT(15, 39, 0, 0.35)); oval(130, 22, 11, 11, ""); }, 2);
  for (const [x, y, lag] of [[28, 32, 0], [132, 62, 16], [24, 72, 30]]) {
    const s = (t + lag) % 24;
    part(K, () => spark(x, y, s < 8 ? 6 : s < 12 ? 4 : 2, W, W), 1);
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
return blooming_night_cactus_mono;
}
]);
