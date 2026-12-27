window.pixelBatch("6171-hi",[
function(){
const brass_armillary_ornament_hi = (() => {
  // 卓上の小さな天球飾り　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164;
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
  function curve(a, b, c, w0, w1, col) {
    const n = Math.ceil((Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) * (Math.max(w0, w1) > 4 ? 0.8 : 1.6)) + 1;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = bez(a, b, c, u), w = w0 + (w1 - w0) * u;
      if (w <= 1.4) px(p[0], p[1], col);
      else ell(Math.round(p[0]), Math.round(p[1]), (w - 1) / 2, (w - 1) / 2, col);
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

  const K = C("#30180c"), G = pal("502c04 7c4c08 a87410 d09c1c f0c434 ffe260 fff4a8 fffdea"), wd = pal("2e140c 4c2414 723c20 9a5a30 c07c46"), bl = pal("10204c 1c3c84 2c64c0 4894ea 86c4ff d8f0ff"), land = pal("2c6c3c 4ca850 90d468");
  const metal = (cx, cy) => ramp([G[1], G[2], G[3], G[4], G[5], G[6]], (x, y) => {
    const a = Math.atan2(y - cy, x - cx);
    return clamp(0.52 + 0.3 * Math.cos(a + 2.2) + 0.22 * Math.sin(a * 3 + 0.8));
  }, 0.6);
  function band(rx, ry, rot, w, side) {
    ring(82, 65, rx, ry, rot, w + 3, K, side);
    ring(82, 65, rx, ry, rot, w, metal(82, 65), side);
    ring(82, 64, rx, ry, rot, 1, (x, y) => x + y < 136 ? G[7] : 0, side);
  }
  const base = layer(() => {
    group(K, () => { ell(82, 144, 38, 9, wd[1]); rect(44, 135, 77, 10, ramp([wd[1], wd[2], wd[3], wd[2], wd[0]], x => clamp((x - 44) / 76))); });
    ell(82, 135, 38, 8, ramp([wd[2], wd[3], wd[4]], (x, y) => clamp(1.1 - (x - 46) / 70 + (noise(x / 8, y / 2) - 0.5) * 0.6)));
    curve([46,142],[64,151],[90,150], 1, 1, wd[3]);
    group(K, () => { ell(82, 132, 22, 5, G[1]); rect(60, 127, 45, 5, ramp([G[2], G[3], G[5], G[3], G[1]], x => clamp((x - 60) / 44))); ell(82, 127, 22, 4, G[4]); });
    ring(82, 127, 16, 2.5, 0, 1, G[6]);
    group(K, () => { rect(76, 116, 13, 11, ramp([G[2], G[4], G[6], G[3], G[1]], x => clamp((x - 76) / 12))); ell(82, 116, 13, 4, G[4]); });
    ring(82, 116, 9, 2, 0, 1, G[6], -1);
  }, 0);
  const outer = layer(() => {
    band(50, 50, 0, 8, 0);
    for (let i = 0; i < 36; i++) {
      const a = i * Math.PI / 18;
      line(82 + 48 * Math.cos(a), 65 + 48 * Math.sin(a), 82 + (i % 3 ? 50 : 52) * Math.cos(a), 65 + (i % 3 ? 50 : 52) * Math.sin(a), 1, G[0]);
    }
  }, 0);
  function paint(t) {
    const a = t * Math.PI / 24;
    stamp(base);
    stamp(outer);
    band(50, 14, 0, 5, -1);
    line(48, 101, 116, 29, 6, K); line(48, 101, 116, 29, 3, G[3]); line(47, 100, 115, 28, 1, G[6]);
    band(37, 7 + 13 * Math.abs(Math.sin(a + 0.9)), -0.55 + 0.25 * Math.sin(a), 4, 0);
    const rx = Math.max(3, 39 * Math.abs(Math.cos(a + 0.6)));
    band(rx, 39, 0.45, 4, -1);
    group(K, () => ell(82, 65, 18, 18, ramp(bl, lit(76, 58, 25, 25), 0.7)));
    ell(82, 65, 17, 17, (x, y) => noise((x + 3) / 6, y / 5) > 0.6 ? (x + y < 144 ? land[2] : x + y < 156 ? land[1] : land[0]) : 0);
    ring(82, 65, 18, 5, -0.3, 2, G[3], 1); ring(82, 64, 18, 5, -0.3, 1, G[6], 1);
    ell(75, 57, 3, 2.5, bl[5]); px(74, 56, G[7]); px(79, 54, bl[5]);
    band(rx, 39, 0.45, 4, 1);
    band(50, 14, 0, 5, 1);
    for (let k = -3; k <= 3; k++) { const x = 82 + k * 13, y = 65 + 14 * Math.sqrt(1 - Math.pow(k * 13 / 50, 2)); ell(x, y, 1.5, 1.5, G[0]); px(x - 1, y - 1, G[7]); }
    for (const [x, y, r] of [[48,101,5],[116,29,7],[82,14,5]]) { group(K, () => ell(x, y, r, r, ramp(G, lit(x - 2, y - 2, r + 3, r + 3), 0.6))); px(x - 2, y - 3, G[7]); px(x - 3, y - 2, G[7]); }
    const n = Math.round(11 * Math.max(0, Math.sin(t * Math.PI / 12)));
    if (n > 1) star(39, 32, n, G[7], G[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return brass_armillary_ornament_hi;
},
function(){
const frame_drum_bendir_hi = (() => {
  // 丸枠のフレームドラム　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 164;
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

  const K = C("#2a1206"), wd = pal("3c1c0a 5e3012 824a1c a86628 cc883a e8ac58 fccc80"), sk = pal("b4946a ccae80 dec596 ecd8ac f6e8c4 fff6e0"), wave = pal("96683c ba9060");
  const yel = pal("c4780c ffc820 ffe85a fffbd0");
  const drum = layer(() => {
    group(K, () => ell(86, 88, 57, 57, ramp([wd[0], wd[1], wd[2], wd[3]], (x, y) => clamp(0.75 - (x + y - 185) / 110 + Math.sin(Math.atan2(y - 88, x - 86) * 40) * 0.07))));
    group(K, () => ell(80, 82, 59, 59, ramp([wd[2], wd[3], wd[4], wd[5], wd[6]], (x, y) => clamp(0.55 - (x + y - 162) / 130 + Math.sin(Math.hypot(x - 80, y - 82) * 2.1 + noise(x / 9, y / 9) * 5) * 0.14))));
    ring(80, 82, 57, 57, 0, 1, wd[6], -1);
    ell(80, 82, 50, 50, wd[0]);
    ell(80, 82, 48, 48, ramp(sk, (x, y) => clamp(1.0 - Math.hypot(x - 68, y - 68) / 90 + (noise(x / 9, y / 9) - 0.5) * 0.4 + (noise(x / 3, y / 3) - 0.5) * 0.18), 0.8));
    ring(80, 82, 47, 47, 0, 2, sk[0]); ring(80, 83, 45, 45, 0, 1, sk[5], -1);
    for (let i = 0; i < 120; i++) { const a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 44; px(80 + r * Math.cos(a), 82 + r * Math.sin(a), sk[i % 3 ? 1 : 0]); }
    for (let i = 0; i < 18; i++) {
      const a = i * Math.PI / 9 + 0.15, x = 80 + 53.5 * Math.cos(a), y = 82 + 53.5 * Math.sin(a);
      ell(x + 1, y + 1, 3, 3, wd[0]); ell(x, y, 2.5, 2.5, yel[0]); px(x - 1, y - 1, yel[3]); px(x, y - 1, yel[2]);
    }
    ell(124, 126, 6.5, 6.5, wd[1]); ell(124, 126, 5, 5, K); ring(125, 127, 4, 4, 0, 1, wd[4], 1);
  }, 0);
  function paint(t) {
    const tt = (t + 8) % 24, dy = tt === 1 ? 2 : tt === 2 ? -2 : 0;
    stamp(drum, 0, dy);
    for (let k = 0; k < 3; k++) {
      const r = (tt - k * 3) * 3.5 + 7;
      if (tt - k * 3 >= 0 && r < 46) {
        ring(80, 82 + dy, r, r, 0, r < 30 ? 3 : 2, r < 36 ? wave[0] : wave[1]);
        ring(80, 81 + dy, r - 2, r - 2, 0, 1, sk[5], -1);
        ring(80, 83 + dy, r + 2, r + 2, 0, 1, sk[1], 1);
      }
    }
    if (tt < 6) {
      const r = 24 - tt * 3;
      group(yel[0], () => {
        const p = [];
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? r * 0.4 : r; p.push([80 + q * Math.cos(a), 82 + dy + q * Math.sin(a)]); }
        poly(p, yel[1]);
      });
      ell(80, 82 + dy, r * 0.45, r * 0.45, yel[2]); ell(80, 82 + dy, r * 0.22, r * 0.22, yel[3]);
    } else { ell(80, 82 + dy, 5, 5, wave[1]); ell(79, 81 + dy, 3, 3, sk[3]); }
    if (tt < 9) {
      for (const a of [-2.75, -2.4, -2.05, -0.95, -0.6, -0.25]) {
        const r = 64 + tt * 0.5;
        group(K, () => line(80 + r * Math.cos(a), 82 + r * Math.sin(a), 80 + (r + 7) * Math.cos(a), 82 + (r + 7) * Math.sin(a), 3, yel[1]));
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
return frame_drum_bendir_hi;
},
function(){
const pine_bark_slab_hi = (() => {
  // 香り立つ松の樹皮片　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164;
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
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#220c06"), bk = pal("2c1006 46180a 66280e 863a16 a85022 c86c32 e08e4c f4b474"), rs = pal("7a3000 b85c02 e4860a ffac18 ffcc34 ffe874 fffbd0"), wd = pal("a8703c d09c60 ecc488");
  const shape = [[26,36],[48,22],[77,26],[106,19],[118,41],[111,69],[123,92],[114,124],[121,143],[91,151],[65,140],[34,146],[28,116],[22,91],[32,67]];
  const seeds = [[41,39],[75,40],[106,36],[33,74],[65,70],[97,66],[48,101],[84,99],[113,101],[36,133],[70,127],[104,130]];
  const slab = layer(() => {
    group(K, () => {
      poly(shape.map(([x, y]) => [x + 22, y - 8]), ramp([bk[0], bk[1], bk[2], bk[3]], (x, y) => clamp(0.55 - (x - 130) / 50 + (noise(x / 3, y / 6) - 0.5) * 0.9)));
      for (let y = 17; y < 138; y += 7) { line(122 + (y % 3) * 2, y, 147, y - 7, 2, bk[0]); line(124 + (y % 5), y + 2, 140, y - 3, 1, bk[4]); }
      poly([[48,22],[70,14],[99,18],[128,11],[106,19],[77,26]], wd[1]);
      curve([60,21],[88,16],[118,14], 1, 1, wd[0]); curve([56,23],[84,20],[104,20], 1, 1, wd[2]);
    });
    group(K, () => poly(shape, (x, y) => {
      let d1 = 1e9, d2 = 1e9, n = 0;
      const wx = x + (noise(x / 7, y / 7) - 0.5) * 7, wy = y + (noise(x / 7 + 9, y / 7) - 0.5) * 7;
      for (let i = 0; i < seeds.length; i++) {
        const d = Math.hypot((wx - seeds[i][0]) * 1.2, (wy - seeds[i][1]) * 0.85);
        if (d < d1) { d2 = d1; d1 = d; n = i; } else if (d < d2) d2 = d;
      }
      const gap = d2 - d1;
      if (gap < 2.2) return bk[0];
      if (gap < 3.6) return bk[1];
      const [sx, sy] = seeds[n], v = (wx - sx) * 0.45 + (wy - sy);
      if (gap < 6 && v < -5) return bk[7];
      let i = 4.6 - v / 8 + (noise(x / 2.5, y / 8) - 0.5) * 2.6 + (hash(x, y) - 0.5) * 0.9 + (hash(n, 2) - 0.5) * 1.4;
      if (Math.sin((wx + n * 7) * 0.8 + noise(x / 9, y / 9) * 6) > 0.92) i -= 2;
      return bk[Math.round(clamp(i, 1, 6))];
    }));
  }, 0);
  function paint(t) {
    const u = (t % 48) / 48, g = u < 0.75 ? u / 0.75 : 1 - (u - 0.75) * 4;
    const by = Math.round(95 + 10 * g), r = 8.5 + 4.5 * g;
    stamp(slab);
    const amber = ramp([rs[1], rs[2], rs[3], rs[4]], (x, y) => clamp(0.45 + (x - 70) / 30 + (y - 60) / 120 - (x - 66) / 60));
    group(rs[0], () => {
      ell(66, 46, 16, 7.5, amber); ell(77, 51, 9, 7, amber);
      curve([66, 46],[74, 67],[69, by], 10, 7, rs[3]);
      ell(69, by + 3, r, r + 2, ramp([rs[1], rs[2], rs[3], rs[4], rs[5]], (x, y) => clamp(0.25 + (y - by) / 22 + (x - 69) / 26)));
      poly([[66, by - 13],[73, by - 13],[69 + r, by + 1],[69 - r, by + 1]], rs[3]);
    });
    curve([55, 45],[64, 39],[76, 44], 3, 1, rs[5]); curve([66, 51],[73, 67],[70, by - 12], 2, 2, rs[4]); curve([71, 52],[78, 68],[73, by - 14], 1, 1, rs[1]);
    ell(71, by + 8, r * 0.5, r * 0.35, rs[5]);
    const p = Math.round(48 + (t % 24) / 24 * (by - 54));
    line(70, p, 71, p + 7, 2, rs[5]); px(70, p + 1, rs[6]);
    ell(64, by, 2.5, 4, rs[6]); ell(66, by + 8, 1.5, 1.5, rs[6]); ell(59, 45, 4, 2, rs[6]);
    const n = Math.round(11 * Math.max(0, Math.sin(t * Math.PI / 12)));
    if (n > 1) star(87, by + 6, n, rs[6], rs[0]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pine_bark_slab_hi;
},
function(){
const brass_shoe_horn_long_hi = (() => {
  // 真鍮の長柄靴べら　12fps・48コマ
  const canvas = document.createElement("canvas");
  const S = 164;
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
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#2c1804"), Br = pal("4c2c02 744804 a06c08 c8960e eabc24 ffd84a ffec8c fffbe0"), L = pal("341408 562614 7a3c20 a05832"), st = C("#f0c890");
  function paint(t) {
    const a = 0.055 * Math.sin(t * Math.PI / 24), cs = Math.cos(a), sn = Math.sin(a);
    const R = ([x, y]) => [118 + (x - 118) * cs - (y - 29) * sn, 29 + (x - 118) * sn + (y - 29) * cs];
    const P0 = R([114, 34]), P1 = R([84, 65]), P2 = R([60, 108]);
    const sw = Math.round(7 * Math.sin(t * Math.PI / 24 - 1.1));
    const loop = [[125, 24],[157 + sw, 34],[138 + sw, 82],[118 + sw, 58],[121, 32]];
    group(K, () => { curve(loop[0], loop[1], loop[2], 9, 9, L[2]); curve(loop[2], loop[3], loop[4], 9, 9, L[1]); });
    curve([loop[0][0], loop[0][1] - 2], [loop[1][0] - 2, loop[1][1]], [loop[2][0] - 2, loop[2][1] - 1], 2, 2, L[3]);
    for (let k = 1; k < 14; k++) { const p = bez(loop[0], loop[1], loop[2], k / 14), q = bez(loop[0], loop[1], loop[2], (k + 0.4) / 14); line(p[0] + 1, p[1], q[0] + 1, q[1], 1, st); }
    group(K, () => {
      poly([[52,101],[71,108],[72,123],[62,138],[48,146],[35,144],[26,133],[30,121],[43,112]].map(R), Br[3]);
      curve(P0, P1, P2, 14, 20, Br[4]);
    });
    poly([[53,108],[65,113],[61,127],[50,138],[38,140],[31,133],[37,122]].map(R), ramp([Br[2], Br[3], Br[4], Br[5], Br[6]], (x, y) => clamp(((x + y) - 156) / 46), 0.7));
    curve(R([52, 109]), R([36, 120]), R([34, 133]), 3, 2, Br[1]);
    curve(R([70, 111]), R([66, 136]), R([42, 143]), 4, 3, Br[2]);
    curve(R([47, 118]), R([39, 125]), R([37, 133]), 5, 2, Br[7]);
    curve([P0[0] + 4, P0[1] + 3], [P1[0] + 5, P1[1] + 3], [P2[0] + 7, P2[1] + 2], 4, 5, Br[2]);
    curve([P0[0] + 5, P0[1] + 4], [P1[0] + 7, P1[1] + 4], [P2[0] + 9, P2[1] + 3], 1, 2, Br[1]);
    curve([P0[0] - 1, P0[1] - 1], [P1[0] - 1, P1[1] - 1], [P2[0] - 1, P2[1] - 1], 4, 6, Br[5]);
    curve([P0[0] - 3, P0[1] - 3], [P1[0] - 3, P1[1] - 3], [P2[0] - 4, P2[1] - 3], 2, 3, Br[6]);
    curve([P0[0] - 3, P0[1] - 3], [P1[0] - 4, P1[1] - 3], [P2[0] - 4, P2[1] - 4], 1, 1, Br[7]);
    const e = R([119, 27]);
    group(K, () => ell(e[0], e[1], 13, 13, ramp([Br[2], Br[3], Br[4], Br[5], Br[6]], lit(e[0] - 4, e[1] - 4, 17, 17))));
    ell(e[0], e[1], 6, 6, Br[1]); ell(e[0] + 1, e[1] + 1, 4.5, 4.5, K); ring(e[0], e[1], 9, 9, 0, 1, Br[7], -1);
    ell(e[0] - 6, e[1] - 6, 2, 2, Br[7]);
    const h = ((t + 14) % 48) / 36;
    for (let v = Math.max(0, h - 0.16); v < Math.min(1.2, h + 0.16); v += 0.012) {
      const p = v <= 1 ? bez(P0, P1, P2, v) : R([60 - (v - 1) * 70, 108 + (v - 1) * 115]);
      const w = 1 - Math.abs(v - h) / 0.16;
      ell(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 1 + w * 3, 1 + w * 2, w > 0.45 ? Br[7] : Br[6]);
    }
    if (h < 1.1) {
      const p = h <= 1 ? bez(P0, P1, P2, h) : R([60 - (h - 1) * 70, 108 + (h - 1) * 115]);
      star(Math.round(p[0]) - 4, Math.round(p[1]) - 3, 10, Br[7], Br[2]);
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
return brass_shoe_horn_long_hi;
},
function(){
const crimson_slash_cross_hi = (() => {
  // 交差する紅蓮のX斬撃　12fps・24コマ
  const canvas = document.createElement("canvas");
  const S = 164;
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
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;

  const K = C("#2c0210"), R = pal("5c0420 90082a c61030 f02838 ff5424 ff8a14 ffbe28 ffe868 fffce4"), wh = C("#ffffff");
  function slash(a, c, b, prog, th) {
    if (prog <= 0) return;
    const pass = (k, col, ox, oy) => {
      for (let i = 0; i <= 64; i++) {
        const u = i / 64 * prog, p = bez(a, c, b, u), w = th * Math.pow(Math.sin(Math.PI * u), 0.8) * k;
        if (w >= 0.9) ell(Math.round(p[0] + ox), Math.round(p[1] + oy), (w - 1) / 2, (w - 1) / 2, col);
      }
    };
    group(K, () => pass(1.25, R[1], 0, 0));
    pass(1.0, R[2], 0, 0); pass(0.8, R[3], 0, -1); pass(0.62, R[4], 0, -1); pass(0.46, R[5], 0, -1); pass(0.3, R[6], 0, -2); pass(0.18, R[7], 0, -2); pass(0.08, R[8], 0, -2);
  }
  const blades = {};
  function paint(t) {
    const tt = (t + 10) % 24;
    const p1 = Math.min(1, (tt + 1) / 5), p2 = clamp((tt - 2) / 5), th = tt < 17 ? 25 : Math.max(8, 25 - (tt - 16) * 2.7);
    const key = p1 + ":" + p2 + ":" + th;
    if (!blades[key]) blades[key] = layer(() => {
      slash([27, 29], [102, 65], [137, 137], p1, th);
      slash([137, 27], [63, 65], [27, 135], p2, th);
    });
    stamp(blades[key]);
    const age = (tt + 18) % 24;
    for (let i = 0; i < 26; i++) {
      const a = i * 0.2417 + hash(i, 2) * 0.35, v = 0.55 + hash(i, 5) * 0.6;
      const r = Math.min(63, 17 + age * 3.6 * v);
      const x = Math.round(82 + r * Math.cos(a)), y = Math.round(79 + r * Math.sin(a) + age * age * 0.012);
      if (age > 19 && i % 2) continue;
      const c = age < 6 ? 7 : age < 11 ? 6 : age < 16 ? 4 : 3;
      if (age < 10 && i % 3 === 0) {
        const tail = [x - 11 * Math.cos(a), y - 11 * Math.sin(a)], mid = [x - 5 * Math.cos(a), y - 5 * Math.sin(a)];
        curve(tail, mid, [x, y], 3, 6, R[0]); curve(tail, mid, [x, y], 1, 4, R[c - 1]);
        rect(x - 1, y - 1, 2, 2, R[8]);
      } else {
        const s = age < 14 ? (i % 2 ? 2.5 : 1.5) : 1;
        ell(x, y, s + 1, s + 1, R[0]); ell(x, y, s, s, R[c]); px(x, y - 1, R[Math.min(8, c + 2)]);
      }
    }
    if (tt >= 5) {
      const r = Math.max(9, Math.round(29 - Math.abs(tt - 9) * 2));
      const burst = q0 => { const p = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, q = (i % 2 ? 0.28 : i % 4 ? 0.6 : 1) * q0; p.push([82 + q * Math.cos(a), 79 + q * Math.sin(a)]); } return p; };
      group(R[4], () => poly(burst(r), R[6]));
      poly(burst(r * 0.72), R[7]); poly(burst(r * 0.45), R[8]);
      ell(82, 79, r * 0.18, r * 0.18, wh);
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
return crimson_slash_cross_hi;
},
function(){
const cargo_airship_hi = (() => {
// Pixel Grove s4 6176-6200　#6176 荷室付きの貨物飛行船　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
const silver = ["#3d4266", "#545d84", "#707ca0", "#8f9cbc", "#aebad4", "#cdd7ea", "#e6edf8", "#fbfdff"];
const red = ["#6e1c34", "#a22c3c", "#d84446", "#f86c54", "#ffa078"];
const wood = ["#43222a", "#6c3830", "#955238", "#bc7444"];
const hull = bake(() => {
  part(K, () => { poly([[44, 46], [16, 18], [32, 18], [62, 34]], grad(18, 46, [red[4], red[3], red[2], red[1]])); }, 2, red[4], red[0]);
  part(K, () => { poly([[44, 60], [16, 90], [34, 90], [62, 72]], grad(60, 90, [red[2], red[1], red[1], red[0]])); }, 2, red[3], red[0]);
  part(K, () => poly([[36, 51], [12, 49], [12, 57], [36, 55]], red[2]), 2, red[4], red[0]);
  part(K, () => oval(86, 53, 60, 32, ball(80, 46, 70, 42, silver, 0.6)), 2);
  for (const rx of [14, 32, 49]) {
    arc(86, 53, rx, 32, -1.55, 1.55, "#8390b2");
    arc(86, 53, rx, 32, 1.6, 4.68, "#8390b2");
    arc(87, 53, rx, 31, 3.4, 4.3, "#f4f8ff");
  }
  arc(86, 45, 59, 15, 0.12, 3.02, red[2], 7);
  arc(86, 43, 59, 15, 0.18, 2.96, red[3], 2);
  arc(86, 48, 58, 15, 0.2, 2.94, red[0]);
  arc(86, 51, 58, 16, 0.25, 2.89, "#f4c450", 2);
  for (let a = 0.3; a < 2.9; a += 0.17) px(86 + Math.cos(a) * 55, 57 + Math.sin(a) * 22, "#545d84");
  arc(86, 53, 52, 26, 3.55, 4.35, "#ffffff", 3);
  arc(86, 53, 52, 26, 4.5, 4.65, "#ffffff", 3);
  part(K, () => oval(146, 53, 3, 6, red[2]), 1, red[4]);
});
const cargo = bake(() => {
  for (const [a, c] of [[60, 56], [112, 116]]) { line(a, 80, c, 102, "#3c3450", 2); line(a + 1, 80, c + 1, 102, "#b4a890"); }
  line(60, 84, 86, 102, "#5c5470"); line(112, 84, 86, 102, "#5c5470"); line(86, 84, 86, 102, "#3c3450", 2);
  const box = ["#8a3418", "#b4481c", "#d86420", "#f4862a", "#ffa844", "#ffcc74"];
  part(K, () => rect(50, 102, 74, 33, grad(102, 135, [box[4], box[3], box[3], box[2], box[1]])), 2, box[5], box[0]);
  for (let x = 55; x < 122; x += 8) { rect(x, 107, 2, 23, box[1]); rect(x + 2, 107, 1, 23, box[5]); rect(x + 3, 107, 2, 23, box[4]); }
  part(K, () => { rect(50, 102, 74, 4, box[4]); rect(50, 131, 74, 4, box[1]); }, 1, box[5], box[0]);
  for (const x of [50, 118]) for (const y of [102, 129]) part(K, () => rect(x, y, 6, 6, "#8f9cbc"), 1, "#e6edf8", "#545d84");
  part(K, () => rect(71, 110, 32, 17, grad(110, 127, ["#3cb8d8", "#2690bc", "#186c9c"])), 2, "#a4f0f8", "#10486c");
  rect(86, 110, 2, 17, "#10486c");
  rect(74, 113, 8, 2, "#e4fcff"); rect(90, 113, 5, 2, "#e4fcff");
  line(83, 118, 83, 121, "#ffd860", 2); line(90, 118, 90, 121, "#ffd860", 2);
});
return f => {
  const t = f % 24, dy = osc(t, 24, 4);
  stamp(hull, 0, dy);
  stamp(cargo, 0, dy);
  for (const s of [-1, 1]) {
    const x = 86 + s * 50, y = 94 + dy;
    part(K, () => line(86 + s * 42, 76 + dy, x, y, "#707ca0", 4), 1, "#cdd7ea");
    part(K, () => { oval(x, y, 10, 8, ball(x - 3, y - 3, 13, 11, ["#5c3418", "#8c5a20", "#c08a2c", "#e8b844", "#ffdc70", "#fff4b8"])); rect(x - s * 9 - 3, y - 4, 7, 8, "#c08a2c"); }, 2);
    rect(x - 2, y - 7, 2, 14, "#8c5a20");
    const len = [21, 15, 4, 15][f % 4];
    part(K, () => {
      poly([[x + s * 12 - 2, y - 2], [x + s * 12 - 3, y - len], [x + s * 12 + 1, y - len - 2], [x + s * 12 + 2, y - 2]], wood[3]);
      poly([[x + s * 12 - 2, y + 2], [x + s * 12 - 1, y + len + 2], [x + s * 12 + 3, y + len], [x + s * 12 + 2, y + 2]], wood[2]);
    }, 1, "#e8b070");
    part(K, () => oval(x + s * 12, y, 3, 3, red[2]), 1, red[4]);
    if (f % 4 === 2) { arc(x + s * 12, y, 5, 22, s < 0 ? 2.4 : -0.8, s < 0 ? 3.9 : 0.8, "#aebad4"); }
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
return cargo_airship_hi;
},
function(){
const weather_forecast_dial_hi = (() => {
// Pixel Grove s4 6176-6200　#6177 ゲーム内天気予報盤　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function osc(t, p, amp, ph = 0) {
  return Math.round(Math.sin((t / p + ph) * TAU) * amp);
}

const paint = (() => {
const C = 82;
const sectorOf = (x, y) => {
  const u = x - C, v = y - C;
  return Math.abs(u) > Math.abs(v) ? (u > 0 ? 1 : 3) : (v > 0 ? 2 : 0);
};
const skies = [
  [["#3c88d8", "#4ea4e8", "#6cc0f4", "#98dcfc"], ["#54aef0", "#78ccfc", "#a4e4ff", "#d4f6ff"]],
  [["#526690", "#647aa4", "#7c92bc", "#98aed0"], ["#6c84b0", "#8aa4cc", "#acc4e4", "#d0e0f4"]],
  [["#243c74", "#2e4c8c", "#3c60a4", "#5078bc"], ["#3458a0", "#4674bc", "#6094d4", "#84b8ec"]],
  [["#181438", "#221c4c", "#2e2662", "#403478"], ["#2a2260", "#3c3080", "#52449c", "#6c5cb8"]]
];
const wd = ["#45201c", "#6a3420", "#8e4c28", "#b26c32", "#d29244", "#ecb860", "#fcd888"];
const base = bake(() => {
  part(K, () => oval(C, C, 67, 67, ball(C, C, 76, 76, wd, 0.7)), 2);
  for (let r = 58; r < 66; r += 3) for (let i = 0; i < 9; i++) { const a = i * 0.72 + r * 0.7; arc(C, C, r, r, a, a + 0.25 + hash(i, r) * 0.3, r % 2 ? wd[1] : wd[2]); }
  arc(C, C, 65, 65, 3.4, 4.6, "#ffe8a8", 2);
  part(K, () => oval(C, C, 55, 55, wd[1]), 1);
  oval(C, C, 53, 53, ball(C, C, 56, 56, ["#8a5a1c", "#c48c28", "#ecbc3c", "#ffe070"]));
  for (let i = 0; i < 16; i++) {
    const a = i * TAU / 16 + TAU / 32;
    part(wd[0], () => oval(C + Math.cos(a) * 61, C + Math.sin(a) * 61, 2, 2, "#ffd860"), 1);
    px(C + Math.cos(a) * 61 - 1, C + Math.sin(a) * 61 - 1, "#fff8d0");
  }
});
return f => {
  const t = f % 48, k = (t / 12) | 0, u = t % 12;
  const turn = ease(u, 0, 6), pos = k - 1 + turn;
  const now = turn > 0.5 ? k : (k + 3) % 4;
  stamp(base);
  oval(C, C, 50, 50, (x, y) => {
    const s = sectorOf(x, y), d = Math.hypot(x - C, y - C);
    return pick(skies[s][s === now ? 1 : 0], d / 13 + (bay(x, y) - 0.5) * 0.9);
  });
  for (const s of [-1, 1]) { line(C - 35, C - 35 * s, C + 35, C + 35 * s, "#ecbc3c", 2); line(C - 34, C - 35 * s + 2, C + 34, C + 35 * s + 2, "#8a5a1c"); }
  const big = s => (s === now ? 1 : 0);
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + (now === 0 ? t / 24 : 0);
    const r1 = 12 + big(0), r2 = 16 + big(0) * 3;
    if (Math.sin(a) < 0.8) line(C + Math.cos(a) * r1, 49 + Math.sin(a) * r1, C + Math.cos(a) * r2, 49 + Math.sin(a) * r2, "#ffe25c", 2);
  }
  part("#a8581c", () => oval(C, 49, 9 + big(0), 9 + big(0), ball(C - 3, 46, 13, 13, ["#ee8a20", "#fcac24", "#ffcc30", "#ffe454", "#fff48c", "#fffcd4"])), 2);
  rect(C - 5, 44, 3, 2, "#ffffff");
  const cx = 116 + (now === 1 ? osc(t, 12, 2) : 0);
  part("#46567c", () => {
    const c = grad(68, 92, ["#ffffff", "#f4f8ff", "#dce6f8", "#b4c4e4"]);
    oval(cx - 8, 85, 8, 7, c); oval(cx + 1, 78, 11, 11, c); oval(cx + 10, 85, 7, 7, c); rect(cx - 8, 85, 19, 8, c);
  }, 2);
  arc(cx + 1, 78, 7, 7, 3.5, 4.6, "#ffffff", 2);
  arc(cx - 7, 85, 5, 4, 3.3, 4.6, "#ffffff");
  for (let i = 0; i < 3; i++) {
    const x = 70 + i * 12, y = 107 + (now === 2 ? (t * 2 + i * 5) % 11 : (i % 2) * 6);
    part("#142c60", () => { poly([[x, y - 1], [x + 4, y + 7], [x - 4, y + 7]], "#7cc8ff"); oval(x, y + 8, 4, 3, "#7cc8ff"); }, 1, "#d4f4ff", "#3c84d8");
    rect(x - 2, y + 6, 2, 3, "#f0fcff");
  }
  part("#6c4c1c", () => { oval(47, 82, 12, 12, grad(70, 94, ["#fff8c0", "#ffe478", "#f4c850", "#d0a038"])); oval(53, 77, 11, 11, ""); }, 2);
  oval(42, 86, 2, 1, "#d0a038"); px(46, 90, "#d0a038");
  for (const [x, y, lag] of [[36, 64, 0], [40, 102, 5], [55, 96, 9], [54, 66, 3]]) spark(x, y, now === 3 && (t + lag) % 6 < 3 ? 3 : 1, "#cfc4ff", "#ffffff");
  const a = -Math.PI / 2 + pos * TAU / 4, ca = Math.cos(a), sa = Math.sin(a);
  part(K, () => {
    poly([[C + ca * 30, C + sa * 30], [C - sa * 6, C + ca * 6], [C - ca * 13, C - sa * 13], [C + sa * 6, C - ca * 6]], "#e89c20");
    poly([[C + ca * 30, C + sa * 30], [C - sa * 6, C + ca * 6], [C, C]], "#ffd040");
    poly([[C - ca * 13, C - sa * 13], [C + sa * 6, C - ca * 6], [C, C]], "#ffc030");
    line(C, C, C + ca * 27, C + sa * 27, "#fff4a8");
  }, 2);
  part(K, () => oval(C, C, 7, 7, ball(C - 2, C - 2, 9, 9, ["#8a5a1c", "#c48c28", "#ecbc3c", "#ffe070", "#fff8c8"])), 2);
  oval(C, C, 1.5, 1.5, wd[1]);
  if (u > 5) {
    const b = -Math.PI / 2 + now * TAU / 4;
    arc(C, C, 52, 52, b - 0.72, b + 0.72, "#fff8c0", 3);
    for (const d of [-0.5, 0.5]) spark(C + Math.cos(b + d) * 65, C + Math.sin(b + d) * 65, u % 4 < 2 ? 6 : 4, "#ffe25c", "#ffffff");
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
return weather_forecast_dial_hi;
},
function(){
const desert_spice_stall_hi = (() => {
// Pixel Grove s4 6176-6200　#6178 彩り香辛料の露店　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
const wd = ["#40201e", "#663224", "#8c482a", "#b06432", "#d28840", "#ecac5c"];
const cloth = [["#7c1c30", "#aa2c34", "#d8443c", "#f4664c", "#ff9472"], ["#b0906c", "#d4b48c", "#eed4a8", "#fcecc8", "#fffae8"]];
const stall = bake(() => {
  for (const x of [23, 133]) {
    part(K, () => rect(x, 48, 8, 92, bands(x + 4, 4, wd)), 2);
    for (let y = 60; y < 136; y += 9) line(x + 2 + (y % 3), y, x + 2 + (y % 3), y + 4, wd[1]);
  }
  part(K, () => rect(17, 106, 130, 10, grad(106, 116, [wd[5], wd[4], wd[3]])), 2, "#ffd488", wd[1]);
  part(K, () => rect(22, 117, 120, 24, grad(117, 141, [wd[3], wd[2], wd[2], wd[1]])), 2, wd[4], wd[0]);
  for (let x = 42; x < 135; x += 20) { rect(x, 117, 2, 24, wd[0]); rect(x + 2, 117, 1, 24, wd[4]); }
  for (let y = 121; y < 139; y += 5) for (let x = 26; x < 138; x += 2) if (hash(x >> 3, y) > 0.55) px(x, y + (hash(x >> 4, y) > 0.5 ? 1 : 0), wd[1]);
  const heaps = [
    [46, 75, ["#5c1024", "#8c1c2c", "#b82c2c", "#dc4830", "#f46c40", "#ff9c64"]],
    [82, 65, ["#8c5414", "#bc7c14", "#e4a81c", "#fcc828", "#ffe048", "#fff490"]],
    [118, 75, ["#782814", "#a84414", "#d06418", "#f08820", "#ffa834", "#ffcc6c"]]
  ];
  heaps.forEach(([x, top, cs], i) => {
    part(cs[0], () => poly([[x - 18, 101], [x - 10, top + 13], [x - 3, top + 1], [x, top], [x + 4, top + 2], [x + 10, top + 14], [x + 18, 101]], (xx, y) => pick(cs, 3.6 - (xx - x) / 8 - (y - top) / 22 + (hash(xx, y) - 0.5) * 1.8)), 2);
    for (let k = 0; k < 26; k++) { const xx = x - 13 + (hash(k, i) * 27 | 0), y = 85 + (hash(i + 3, k) * 15 | 0); px(xx, y, cs[5]); px(xx + 1, y + 1, cs[1]); }
    part(K, () => { rect(x - 19, 99, 39, 4, "#e0b878"); rect(x - 16, 103, 33, 3, "#a87444"); }, 1, "#fce4ac", "#704428");
  });
});
return f => {
  const t = f % 32;
  stamp(stall);
  const kind = x => (((x - 14) / 17) | 0) % 2;
  part(K, () => {
    poly([[30, 20], [134, 20], [150, 48], [14, 48]], (x, y) => {
      const k = (((x - 82) * 56 / (y + 8) + 68) / 17) | 0;
      return pick(cloth[Math.abs(k) % 2], 4.4 - (y - 20) / 11 + (bay(x, y) - 0.5) * 0.7);
    });
    for (let x = 14; x <= 150; x++) {
      const k = ((x - 14) / 17) | 0, wv = osc(t, 32, 3, -k / 8);
      const s = Math.sin(((x - 14) % 17) / 17 * Math.PI);
      const h = 9 + wv + Math.round(s * 6);
      rect(x, 48, 1, h, cloth[kind(x)][s > 0.6 ? 2 : 1]);
      px(x, 48, cloth[kind(x)][4]);
      px(x, 48 + h - 2, "#f4bc44");
    }
  }, 2);
  line(30, 20, 134, 20, "#fff4d4", 2);
  const sw = Math.sin(t / 32 * TAU) * 6, lx = Math.round(103 + sw), ly = 64;
  line(103, 56, lx, ly, K, 2);
  part(K, () => {
    rect(lx - 5, ly, 11, 4, "#c08830");
    oval(lx, ly + 13, 9, 10, (x, y) => {
      const d = Math.hypot((x - lx) / 1.2, (y - ly - 14) / 1.5);
      return pick(["#fffbd4", "#ffe66c", "#ffc42c", "#f49420", "#c85c1c"], d / (t % 8 < 4 ? 1.8 : 1.5) + (bay(x, y) - 0.5) * 0.8);
    });
    rect(lx - 5, ly + 22, 11, 3, "#c08830");
  }, 2);
  for (const d of [-5, 5]) arc(lx, ly + 13, 6, 10, d < 0 ? 1.6 : -1.5, d < 0 ? 4.7 : 1.5, "#8c5420");
  rect(lx - 5, ly, 11, 1, "#ffe488");
  line(lx, ly + 26, lx, ly + 31, "#d8443c", 3);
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
return desert_spice_stall_hi;
},
function(){
const clockwork_crossbow_hi = (() => {
// Pixel Grove s4 6176-6200　#6179 ぜんまい連射の機械弩　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

const paint = (() => {
const brass = ["#4c2a18", "#7c4a1c", "#ac7424", "#d8a434", "#f8d054", "#ffec94", "#fffbd8"];
const wood = ["#32141c", "#54241e", "#7a3822", "#a05028", "#c27034", "#de9a4c"];
const gear = (cx, cy, r, n, a) => {
  part(K, () => {
    const pts = [];
    for (let i = 0; i < n * 4; i++) {
      const b = a + i * TAU / (n * 4), rr = i % 4 < 2 ? r + 4 : r;
      pts.push([cx + Math.cos(b) * rr, cy + Math.sin(b) * rr]);
    }
    poly(pts, ball(cx - 3, cy - 3, r + 7, r + 7, brass, 0.6));
  }, 2);
  arc(cx, cy, r - 3, r - 3, 0, TAU, brass[1]);
  arc(cx, cy, r - 2, r - 2, 3.3, 5, brass[5]);
  for (let i = 0; i < 4; i++) { const b = a + i * TAU / 4; oval(cx + Math.cos(b) * r * 0.48, cy + Math.sin(b) * r * 0.48, r * 0.16, r * 0.16, brass[0]); }
  part(K, () => oval(cx, cy, 3, 3, "#aebcd8"), 1, "#ffffff", "#5c6488");
};
const stock = bake(() => {
  const grain = (x, y) => {
    const v = y + Math.sin(x / 8) * 2 + Math.sin(x / 21) * 3;
    const l = 4.6 - (y - 73) / 8 + (bay(x, y) - 0.5) * 0.6;
    return pick(wood, ((v | 0) % 5 === 0 && hash(x >> 3, v | 0) > 0.3) ? l - 1.6 : l);
  };
  part(K, () => poly([[12, 72], [30, 75], [48, 75], [124, 75], [124, 91], [68, 91], [49, 97], [35, 110], [12, 112]], grain), 2, wood[5], wood[0]);
  part(K, () => rect(48, 74, 76, 5, grad(74, 79, [brass[5], brass[4], brass[2]])), 1);
  for (let x = 54; x < 122; x += 9) px(x, 76, brass[1]);
  part(K, () => trail([[66, 93], [63, 110], [74, 113], [77, 107]], brass[3], 4), 1, brass[5], brass[1]);
  part(K, () => rect(12, 72, 6, 40, grad(72, 112, [brass[4], brass[2], brass[1]])), 1, brass[5]);
  for (const y of [80, 103]) part(brass[0], () => oval(24, y, 2, 2, brass[4]), 1);
  part(K, () => rect(113, 69, 18, 28, bands(122, 10, brass)), 2, brass[6], brass[1]);
  for (const y of [74, 91]) part(brass[0], () => oval(123, y, 2, 2, brass[4]), 1);
});
return f => {
  const t = (f + 24) % 36;
  const draw = t < 4 ? 0 : t < 31 ? ease(t, 4, 17) : 1 - ease(t, 31, 33);
  const nock = 106 - 61 * draw, flex = draw * 7;
  const up = [[122, 72], [124, 50], [112 - flex, 27 + flex * 0.4], [97 - flex, 19 + flex]];
  const [tx, ty] = up[3];
  for (const m of [1, -1]) {
    const Y = y => (m > 0 ? y : 165 - y);
    part(K, () => {
      trail(up.slice(0, 3).map(p => [p[0], Y(p[1])]), brass[2], 10);
      trail([[up[2][0], Y(up[2][1])], [tx, Y(ty)]], brass[3], 6);
    }, 2);
    trail(up.slice(0, 3).map(p => [p[0] - 3, Y(p[1])]), brass[4], 2);
    trail(up.slice(0, 3).map(p => [p[0] + 2, Y(p[1])]), brass[1], 2);
    for (const k of [1, 2]) part(K, () => oval(up[k][0], Y(up[k][1]), 3, 3, "#aebcd8"), 1, "#ffffff", "#5c6488");
    part(K, () => oval(tx, Y(ty), 4, 4, brass[4]), 2, brass[6], brass[2]);
    line(tx, Y(ty), nock, 82.5, "#4c5478", 2);
    line(tx, Y(ty) - 1, nock, 81.5, "#e4ecff");
  }
  stamp(stock);
  gear(52, 93, 11, 10, f * TAU / 40);
  gear(83, 98, 8, 8, -f * TAU / 32 + 0.3);
  line(Math.min(nock, 72), 82, nock, 82, "#e4ecff", 2);
  part(K, () => rect(nock - 3, 78, 6, 10, brass[2]), 1, brass[5]);
  if (t >= 13 && t < 34) {
    const slide = t >= 31 ? (t - 30) * 5 : -Math.round((1 - ease(t, 13, 20)) * 14);
    const x0 = (t >= 31 ? 46 : nock) + slide, x1 = Math.min(x0 + 81, 138);
    const by = 82 - Math.round((1 - ease(t, 13, 20)) * 17);
    part(K, () => {
      rect(x0, by - 2, x1 - x0, 5, grad(by - 2, by + 3, ["#ffffff", "#c8d4ec", "#7c88ac"]));
      poly([[x0 + 1, by - 2], [x0 - 6, by - 11], [x0 + 6, by - 11], [x0 + 16, by - 2]], "#e4484c");
      poly([[x0 + 1, by + 2], [x0 - 6, by + 11], [x0 + 6, by + 11], [x0 + 16, by + 2]], "#a82c44");
    }, 1);
    for (let k = 0; k < 3; k++) { line(x0 - 2 + k * 4, by - 9, x0 + 3 + k * 4, by - 4, "#ffa488"); line(x0 - 2 + k * 4, by + 9, x0 + 3 + k * 4, by + 4, "#e4607c"); }
    part("#0c3c74", () => poly([[x1 - 2, by - 10], [x1 + 15, by], [x1 - 2, by + 10], [x1 + 3, by]], (x, y) => (y < by - 3 ? "#d4fcff" : y < by ? "#7ce8ff" : y < by + 4 ? "#2cb8f4" : "#1878cc")), 2);
    if (t >= 20 && t < 31) {
      const big = t % 4 < 2;
      spark(x1 + 3, by - (big ? 18 : 15), big ? 6 : 3, "#5cd4ff", "#ffffff");
      spark(x1 + 9, by + (big ? 15 : 20), big ? 3 : 6, "#5cd4ff", "#ffffff");
      arc(x1 + 2, by, 17, 14, -0.55, 0.55, "#8ce8ff", 2);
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
return clockwork_crossbow_hi;
},
function(){
const blooming_night_cactus_hi = (() => {
// Pixel Grove s4 6176-6200　#6180 月夜に咲くサボテン花　12fps
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const out = new Uint32Array(img.data.buffer);
let g = new Uint32Array(N * N);
const K = "#2b1a2e";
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
const green = ["#0a2c34", "#124638", "#1c6440", "#2c8448", "#44a454", "#68c064", "#94da7c", "#c4ee9c"];
const sand = ["#6c3c2c", "#94603c", "#bc8850", "#dcac68", "#f4cc8c", "#ffe8b4"];
const base = bake(() => {
  part(K, () => oval(82, 108, 41, 31, (x, y) => {
    const u = (x - 82) / 41, v = (y - 108) / 31, w = Math.sqrt(Math.max(0.05, 1 - v * v));
    const k = Math.asin(Math.max(-1, Math.min(1, u / w))) * 2.9, fr = k - Math.floor(k);
    const l = 4 - u * 2.2 - v * 2.4 - (fr - 0.45) * 2.8;
    return pick(green, l + (bay(x, y) - 0.5) * 0.7);
  }), 2);
  for (let j = -3; j <= 3; j++) {
    for (let k = 0; k < 4; k++) {
      const y = 87 + k * 13 + (j % 2 ? 4 : 0), w = Math.sqrt(Math.max(0, 1 - ((y - 108) / 33) ** 2));
      const x = 82 + Math.sin(j / 2.9) * 41 * w;
      line(x - 4, y - 3, x, y, "#fff4c8"); line(x + 4, y - 2, x, y, "#e8d498"); line(x - 3, y + 3, x, y, "#c8b070"); line(x + 3, y + 4, x, y, "#c8b070");
      part(green[1], () => oval(x, y, 1, 1, "#fffbe0"), 1);
    }
  }
  part(K, () => oval(82, 139, 56, 9, grad(130, 148, [sand[5], sand[4], sand[3], sand[2], sand[1]])), 2);
  for (let k = 0; k < 90; k++) { const x = 32 + (hash(k, 1) * 100 | 0), y = 133 + (hash(k, 2) * 14 | 0); if (((x - 82) / 53) ** 2 + ((y - 139) / 8) ** 2 < 1) px(x, y, k % 2 ? sand[5] : sand[1]); }
  for (const [x, y] of [[40, 141], [56, 145], [108, 144], [125, 139]]) part(sand[0], () => oval(x, y, 4, 2, ball(x - 1, y - 1, 5, 3, ["#6c5c6c", "#9c8c94", "#ccc0bc", "#ece4d8"])), 1);
});
return f => {
  const t = f % 48, o = 0.62 + 0.38 * Math.sin(t / 48 * TAU);
  const cx = 82, cy = 72;
  stamp(base);
  const petal = (a, len, wid, cs, line0) => {
    const ca = Math.cos(a), sa = Math.sin(a) * 0.82;
    const tx = cx + ca * len, ty = cy + sa * len;
    const mx = cx + ca * len * 0.62, my = cy + sa * len * 0.62;
    part(line0, () => poly([[cx, cy + 4], [mx - sa * wid, my + ca * wid], [tx - sa * 2, ty + ca * 2], [tx + ca * 3, ty + sa * 3], [tx + sa * 2, ty - ca * 2], [mx + sa * wid, my - ca * wid]], (x, y) => pick(cs, Math.hypot(x - cx, y - cy) / len * cs.length + (bay(x, y) - 0.5) * 0.7)), 1);
    line(cx + ca * 6, cy + sa * 6, mx, my, cs[1]);
    line(mx + sa * wid * 0.45, my - ca * wid * 0.45, tx, ty, "#ffffff");
  };
  const spread = 0.45 + 0.55 * o;
  for (let i = 0; i < 9; i++) petal(-Math.PI / 2 + (i - 4) * 0.5 * spread, 36 + 12 * o, 9, ["#8c74b4", "#ac98d0", "#ccc0ec", "#e8e2fc"], "#4c3c74");
  for (const i of [-1, 1]) petal(Math.PI / 2 + i * (1.6 - 0.5 * o), 33 + 9 * o, 9, ["#a48cc4", "#c4b4e0", "#e4dcf8", "#fbf8ff"], "#54447c");
  for (let i = 0; i < 7; i++) petal(-Math.PI / 2 + (i - 3) * 0.48 * spread, 29 + 9 * o, 9, ["#c8b8e4", "#e4dcf6", "#f8f4ff", "#ffffff"], "#6c5c94");
  for (let i = 0; i < 5; i++) petal(-Math.PI / 2 + (i - 2) * 0.55 * spread, 20 + 6 * o, 8, ["#f4d890", "#fceec0", "#fffbec", "#ffffff"], "#8c7488");
  part("#8c4c14", () => oval(cx, cy + 2, 11, 6, grad(cy - 4, cy + 8, ["#ffe460", "#f8bc28", "#d88818"])), 1);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i - 5) * 0.23;
    const x = cx + Math.cos(a) * (11 + 6 * o + (i % 2) * 5), y = cy + Math.sin(a) * (14 + 5 * o + (i % 2) * 5);
    line(cx, cy + 1, x, y, "#e09820");
    const on = (t + i * 3) % 12 < 6;
    part("#b06c14", () => oval(x, y, on ? 2 : 1.4, on ? 2 : 1.4, on ? "#fff48c" : "#ffd438"), 1);
    if (on) px(x - 1, y - 1, "#ffffff");
  }
  part("#8c6428", () => { oval(130, 28, 13, 13, grad(15, 41, ["#fffbd0", "#ffec90", "#f8d060", "#dca844"])); oval(138, 22, 12, 12, ""); }, 2);
  oval(122, 32, 2, 1.5, "#dca844");
  for (const [x, y, lag] of [[29, 34, 0], [139, 66, 16], [25, 76, 30], [47, 20, 8]]) {
    const s = (t + lag) % 24;
    spark(x, y, s < 8 ? 6 : s < 12 ? 4 : 2, "#f8c838", "#fffdf0");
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
return blooming_night_cactus_hi;
}
]);
