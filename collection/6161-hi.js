window.pixelBatch("6161-hi",[
function(){
const vanity_stool_hi = (() => {
  // 丸いドレッサー椅子　12fps・48コマ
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

  const K = C("#3a1430"), P = pal("5c1040 82205a ac3074 d4488e f068a6 ff8cbc ffb4d4 ffe0ee"), G = pal("6a4004 9c6808 cc9418 f4c030 ffe070 fff8c8"), wh = C("#ffffff");
  const legs = layer(() => {
    group(K, () => { curve([82,78],[75,108],[82,134], 9, 6, G[1]); ell(82, 136, 5, 4, G[2]); });
    line(79, 84, 78, 126, 2, G[2]);
    group(K, () => ring(82, 112, 35, 11, 0, 5, G[2]));
    ring(82, 111, 35, 11, 0, 1, G[4]); ring(82, 113, 35, 11, 0, 1, G[1]);
    for (const s of [-1, 1]) {
      const Q = (x, y) => [82 + x * s, y];
      group(K, () => {
        curve(Q(34, 76), Q(64, 103), Q(39, 128), 14, 9, G[2]);
        curve(Q(39, 128), Q(28, 142), Q(48, 145), 9, 7, G[2]);
        ell(82 + 49 * s, 145, 7, 5.5, G[2]);
      });
      curve(Q(35, 77), Q(61, 102), Q(40, 124), 5, 3, G[3]);
      curve(Q(34, 79), Q(58, 101), Q(40, 120), 2, 1, G[5]);
      curve(Q(41, 130), Q(32, 140), Q(47, 143), 2, 2, G[4]);
      curve(Q(38, 80), Q(59, 101), Q(36, 128), 1, 1, G[0]);
      ring(82 + 37 * s, 86, 5, 5, 0, 1, G[5], -s); ring(82 + 37 * s, 86, 3, 3, 0, 1, G[1]); px(82 + 37 * s, 86, G[5]);
      ell(82 + 49 * s, 143, 3, 2, G[4]); ell(82 + 48 * s, 142, 1, 1, G[5]);
    }
  }, 0);
  const velvet = ramp([P[0], P[1], P[2], P[3], P[4]], (x, y) => clamp(0.86 - Math.abs(x - 58) / 78 - (y - 66) / 70 + (hash(x, y) - 0.5) * 0.12), 0.7);
  const topV = ramp([P[2], P[3], P[4], P[5], P[6]], (x, y) => clamp(1.02 - Math.hypot((x - 68) / 66, (y - 42) / 32) + (hash(x, y) - 0.5) * 0.14), 0.7);
  function paint(t) {
    const p = Math.min(1, t / 24), rot = Math.PI * p * p * (3 - 2 * p);
    stamp(legs);
    group(K, () => { ell(82, 72, 54, 20, velvet); rect(28, 49, 109, 24, velvet); });
    ring(82, 72, 54, 20, 0, 6, G[1], 1); ring(82, 71, 54, 20, 0, 3, G[3], 1);
    ring(82, 70, 54, 20, 0, 1, (x, y) => x % 7 < 3 ? G[5] : G[4], 1);
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + Math.PI / 6;
      if (Math.sin(a) > 0.08) {
        const x = Math.round(82 + 54 * Math.cos(a)), y = Math.round(49 + 20 * Math.sin(a));
        curve([x, y + 2],[x + 3, y + 11],[x, y + 20], 3, 3, P[0]); curve([x + 3, y + 3],[x + 6, y + 11],[x + 3, y + 19], 1, 1, P[4]);
      }
    }
    ell(82, 49, 54, 20, P[1]); ell(82, 49, 52, 18, topV);
    ring(82, 49, 52, 18, 0, 1, P[6], 1); ring(82, 49, 46, 15, 0, 1, P[2]);
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), x = 82 + 31 * c, y = 49 + 11 * s;
      curve([82 + 6 * c, 49 + 2 * s],[82 + 19 * c - 3 * s, 49 + 7 * s + 2 * c],[x, y], 3, 1, P[2]);
      curve([82 + 6 * c, 48 + 2 * s],[82 + 19 * c - 3 * s, 48 + 7 * s + 2 * c],[x, y - 1], 1, 1, P[6]);
      ell(x, y + 1, 5, 3.5, P[1]); ell(x, y, 3, 2, P[3]); px(x - 1, y - 1, P[7]); px(x, y - 1, P[7]);
    }
    ell(82, 49, 6, 4, P[1]); ell(82, 48, 4, 2.5, P[4]); px(80, 47, P[7]); px(81, 47, P[7]);
    if (t < 26) {
      const sx = 20 + t * 5;
      for (let y = 33; y <= 66; y++) {
        const x = Math.round(sx + (49 - y) * 0.8), dy = (y - 49) / 18;
        for (let k = 0; k < 9; k++) if (Math.pow((x + k - 82) / 51, 2) + dy * dy < 0.93) px(x + k, y, k > 2 && k < 5 ? wh : bay(x + k, y) < 0.45 ? P[7] : 0);
      }
    }
    curve([37,45],[46,35],[64,32], 3, 1, P[7]);
    const r = Math.round(11 * Math.max(0, Math.sin((t - 22) * Math.PI / 16)));
    if (r > 1) star(128, 27, r, wh, G[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return vanity_stool_hi;
},
function(){
const anemometer_cups_hi = (() => {
  // 三杯式の風速計　12fps・48コマ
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
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };

  const K = C("#262440"), S0 = pal("3a425e 58627e 7c88a4 a2aec8 c8d4ea e8f0fc ffffff"), teal = pal("143c44 1f5c62 2e8288 46aaae 76d0cc b8f0e8"), face = pal("d8ccae f0e6c8 fdf8ea"), red = C("#e0304a"), brass = pal("8a5c10 d0a030 ffe488");
  const chrome = (x0, x1) => ramp(S0, x => { const u = (x - x0) / (x1 - x0); return clamp(0.55 + 0.4 * Math.sin(u * 6.6 + 0.6) - u * 0.2); }, 0.6);
  const stand = layer(() => {
    group(K, () => rect(77, 41, 11, 45, chrome(77, 88)));
    for (const y of [60, 78]) { group(K, () => rect(75, y, 15, 4, chrome(75, 90))); }
    group(K, () => { rect(71, 135, 23, 9, chrome(71, 94)); ell(82, 147, 31, 6, S0[2]); rect(51, 143, 63, 4, chrome(51, 114)); });
    ell(82, 143, 31, 5, S0[4]); ring(82, 143, 24, 3, 0, 1, S0[6]);
    group(K, () => ell(82, 110, 31, 31, ramp(teal, (x, y) => clamp(0.55 - (x - 82 + y - 110) / 60))));
    ring(82, 110, 28, 28, 0, 1, teal[5], -1); ring(82, 110, 29, 29, 0, 1, teal[0], 1);
    ell(82, 110, 25, 25, brass[0]); ell(82, 110, 24, 24, brass[1]); ring(82, 110, 23, 23, 0, 1, brass[2], -1);
    ell(82, 110, 22, 22, ramp(face, lit(76, 102, 34, 34)));
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI * (0.8 + i * 0.0778), r = i % 3 ? 18 : 15;
      line(82 + r * Math.cos(a), 110 + r * Math.sin(a), 82 + 20 * Math.cos(a), 110 + 20 * Math.sin(a), 1, i >= 14 ? red : K);
    }
    ring(82, 110, 20, 20, 0, 1, (x, y) => x > 92 && y < 108 ? red : 0);
    rect(75, 121, 15, 6, K); for (const x of [77, 81, 85]) rect(x, 123, 2, 2, face[2]);
    for (const x of [77, 81, 85]) px(x, 100, teal[1]);
  }, 0);
  function cup(x, y, a) {
    const s = Math.sin(a), c = Math.cos(a);
    if (Math.abs(s) > 0.55) {
      const dir = s > 0 ? -1 : 1, sh = ramp(S0, lit(x + dir * 3, y - 4, 22, 22), 0.6);
      group(K, () => ell(x, y, 17, 17, (p, q) => (p - x) * dir >= 0 ? sh(p, q) : 0));
      ell(x, y, 6, 17, K); ell(x, y, 5, 16, S0[4]); ell(x + dir, y, 3, 14, ramp([S0[0], S0[1], S0[2]], (p, q) => clamp((q - y + 14) / 28)));
      curve([x + dir * 7, y - 12],[x + dir * 14, y - 7],[x + dir * 13, y + 2], 3, 1, S0[6]);
    } else if (c > 0) {
      group(K, () => ell(x, y, 18, 18, ramp(S0, lit(x - 3, y - 4, 23, 23), 0.6)));
      ell(x - 7, y - 8, 4, 5, S0[6]); ring(x, y, 15, 15, 0, 1, (p, q) => (p - x) + (q - y) > 10 ? S0[4] : 0);
    } else {
      group(K, () => ell(x, y, 18, 18, S0[4]));
      ring(x, y, 17, 17, 0, 1, S0[6], -1);
      ell(x, y, 14, 14, ramp([S0[0], S0[1], S0[2], S0[3]], (p, q) => clamp(0.3 + (p - x + q - y) / 34)));
      curve([x - 6, y + 9],[x + 6, y + 10],[x + 10, y - 2], 2, 1, S0[4]);
    }
  }
  function paint(t) {
    const arms = [0, 1, 2].map(k => t * Math.PI / 12 + k * Math.PI * 2 / 3 + 0.35).sort((a, b) => Math.sin(a) - Math.sin(b));
    const draw = a => {
      const x = Math.round(82 + 51 * Math.cos(a)), y = Math.round(41 + 14 * Math.sin(a));
      line(82, 41, x, y, 7, K); line(82, 41, x, y, 4, S0[2]); line(82, 40, x, y - 1, 1, S0[5]);
      cup(x, y, a);
    };
    for (const a of arms) if (Math.sin(a) < 0) draw(a);
    stamp(stand);
    group(K, () => ell(82, 41, 8, 7, ramp(brass, lit(79, 37, 11, 10)))); px(79, 38, S0[6]); px(80, 38, S0[6]);
    for (const a of arms) if (Math.sin(a) >= 0) draw(a);
    const n = -Math.PI / 2 + 0.85 * Math.sin(t * Math.PI / 24) + 0.14 * Math.sin(t * Math.PI / 4);
    line(83, 112, 83 + 17 * Math.cos(n), 112 + 17 * Math.sin(n), 1, face[0]);
    line(82, 110, 82 + 19 * Math.cos(n), 110 + 19 * Math.sin(n), 2, red);
    line(82, 110, 82 - 7 * Math.cos(n), 110 - 7 * Math.sin(n), 2, K);
    ell(82, 110, 4, 4, K); ell(82, 110, 2.5, 2.5, brass[1]); px(81, 109, brass[2]);
    curve([64,104],[68,91],[81,87], 3, 1, S0[6]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return anemometer_cups_hi;
},
function(){
const network_rack_switch_hi = (() => {
  // 光るネットワークスイッチ　12fps・48コマ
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
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };

  const K = C("#10101c"), m = pal("1c1e30 2c3046 3e4260 545a7a 6e7494 9298b4 c4cade"), dk = C("#0c0e18"), gold = pal("8c6410 f0c040"), wh = C("#ffffff");
  const gr = pal("164830 3cf070 c8ffd8"), or = pal("5a3c12 ffac20 ffe4a0");
  const chassis = layer(() => {
    group(K, () => {
      poly([[15,58],[34,39],[153,39],[134,58]], ramp([m[3], m[4], m[5]], (x, y) => clamp(1.1 - (x - 15) / 150 + (hash(x, y * 3) - 0.5) * 0.25)));
      poly([[134,58],[153,39],[153,87],[134,106]], ramp([m[0], m[1], m[2]], (x, y) => clamp(1 - (y - 45) / 70)));
      rect(15, 58, 120, 49, ramp([m[1], m[2], m[3]], (x, y) => clamp(1.05 - (y - 58) / 52 + (hash(x >> 3, y) - 0.5) * 0.3)));
    });
    line(15, 58, 134, 58, 2, m[6]); line(134, 58, 153, 39, 1, m[5]); line(35, 40, 151, 40, 1, m[6]); rect(15, 104, 120, 3, m[0]);
    for (let x = 56; x < 124; x += 8) { line(x, 44, x - 8, 53, 2, m[1]); line(x + 2, 44, x - 6, 53, 1, m[6]); }
    for (let y = 0; y < 5; y++) { line(139, 66 + y * 7, 148, 57 + y * 7, 2, dk); line(139, 68 + y * 7, 148, 59 + y * 7, 1, m[3]); }
    for (const x of [17, 123]) {
      rect(x, 61, 10, 43, ramp([m[3], m[4], m[5]], tube(x, x + 10))); rect(x, 61, 10, 1, m[6]);
      for (const y of [66, 98]) { ell(x + 4.5, y, 3, 3, m[0]); ell(x + 4.5, y, 2, 2, m[6]); line(x + 3, y, x + 6, y, 1, m[1]); }
    }
    for (let i = 0; i < 6; i++) for (const y of [68, 87]) {
      const x = 29 + i * 16;
      rect(x - 1, y - 1, 14, 14, m[0]); rect(x, y, 12, 12, ramp([m[4], m[5], m[6]], (a, b) => clamp(1 - (b - y) / 12)));
      rect(x + 2, y + 2, 8, 9, dk); rect(x + 4, y + 2, 4, 3, m[1]);
      for (let k = 0; k < 4; k++) rect(x + 3 + k * 2, y + 8, 1, 3, gold[k % 2]);
    }
    for (let i = 0; i < 6; i++) rect(32 + i * 16, 101, 5, 1, m[6]);
  }, 0);
  const plugs = [[1, pal("123e8c 1d60c8 2f86f0 6cb4ff c0e4ff"), [51,100],[39,142],[19,143]], [3, pal("8a5c04 c48c10 f4bc1c ffd85c fff4b8"), [83,100],[90,150],[58,146]], [5, pal("7a0c28 b4203a ee3b50 ff7884 ffc4c4"), [115,100],[105,139],[143,144]]];
  function paint(t) {
    stamp(chassis);
    const f = t / 3 | 0;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = 29 + i * 16, y = j ? 100 : 63;
      const a = f === 0 ? (i + j) % 3 !== 0 : hash(i * 5 + j, f) < 0.6;
      const b = f === 0 ? (i + j) % 3 === 0 : hash(i * 5 + j + 40, f) < 0.4;
      for (const [dx, on, c] of [[0, a, gr],[7, b, or]]) {
        rect(x + dx, y - 1, 5, 4, dk); rect(x + dx + 1, y, 3, 2, on ? c[1] : c[0]);
        if (on) { px(x + dx + 1, y, c[2]); px(x + dx + 2, y - 2, c[1]); }
      }
    }
    for (const [i, c, a, b, e] of plugs) {
      const sway = Math.round(3 * Math.sin(t * Math.PI / 24 + i)), x = 29 + i * 16;
      const B = [b[0] + sway, b[1]], E = [e[0] + sway, e[1]];
      group(K, () => curve(a, B, E, 10, 10, c[2]));
      curve([a[0] + 2, a[1]], [B[0] + 2, B[1] + 1], [E[0], E[1] + 2], 4, 4, c[1]);
      curve([a[0] - 2, a[1]], [B[0] - 2, B[1] - 2], [E[0], E[1] - 2], 2, 2, c[3]);
      curve([a[0] - 2, a[1] + 8], [B[0] - 3, B[1] - 8], [E[0] - 2, E[1] - 4], 1, 1, c[4]);
      group(K, () => rect(x - 2, 84, 16, 20, ramp([c[0], c[1], c[2], c[3], c[2], c[1]], tube(x - 2, x + 14))));
      rect(x - 2, 84, 16, 2, c[4]); rect(x + 2, 80, 8, 5, m[5]); rect(x + 2, 80, 8, 1, m[6]); rect(x + 3, 89, 6, 2, c[0]); rect(x + 3, 91, 6, 1, c[3]);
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
return network_rack_switch_hi;
},
function(){
const storm_drain_basin_hi = (() => {
  // 雨水の集水ます　12fps・24コマ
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

  const K = C("#17172a"), cb = pal("7c7c90 a4a4b6 c8c8d6 e6e6f0"), rd = pal("303244 41445a 54586e 6a6e86 888ca4"), ir = pal("3c4258 5c6480 868ea8 b0b8d0 dce4f6");
  const cc = pal("56505e 706a78 8c8692 aaa4ae"), wa = pal("0e2c50 184a7c 246ca8 3696d0 66c4f0 b4e8ff f0fcff"), hole = C("#0c1020"), rust = C("#9a5a34");
  const scene = layer(() => {
    group(K, () => {
      poly([[24,46],[140,46],[143,58],[21,58]], ramp([cb[2], cb[3]], (x, y) => clamp(1 - (y - 46) / 12 + (noise(x / 4, y / 4) - 0.5))));
      poly([[21,58],[143,58],[143,73],[21,73]], ramp([cb[0], cb[1], cb[2]], (x, y) => clamp(1 - (y - 58) / 16 + (hash(x, y) - 0.5) * 0.3)));
      poly([[21,73],[143,73],[152,112],[12,112]], ramp([rd[0], rd[1], rd[2], rd[3]], (x, y) => clamp(0.56 + (noise(x / 9, y / 3) - 0.5) * 0.7 + (hash(x, y) - 0.5) * 0.45)));
      poly([[12,112],[152,112],[148,151],[16,151]], ramp([cc[0], cc[1], cc[2]], (x, y) => clamp(0.9 - (y - 112) / 60 + (noise(x / 5, y / 5) - 0.5) * 0.6)));
    });
    line(21, 59, 143, 59, 1, cb[3]); line(21, 72, 143, 72, 2, cb[0]); line(12, 112, 152, 112, 3, rd[0]); line(13, 114, 151, 114, 1, cc[3]);
    for (const x of [50, 83, 116]) { line(x, 47, x, 72, 1, cb[0]); line(x + 1, 47, x + 1, 72, 1, cb[3]); }
    for (let i = 0; i < 130; i++) { const x = 16 + (hash(i, 7) * 132 | 0), y = 76 + (hash(i, 9) * 34 | 0); if (T[y * S + x]) { px(x, y, i % 3 ? rd[3] : rd[4]); px(x + 1, y + 1, rd[0]); } }
    for (let y = 118; y < 150; y += 10) { line(16, y, 148, y, 1, cc[0]); line(16, y + 1, 148, y + 1, 1, cc[3]); for (let x = 22 + (y % 4 ? 10 : 0); x < 146; x += 20) line(x, y, x, y + 10, 1, cc[0]); }
    group(K, () => rect(31, 116, 103, 32, ramp([hole, C("#141c34"), C("#1c2c4c")], (x, y) => clamp((y - 116) / 32))));
    group(K, () => poly([[43,76],[121,76],[134,106],[30,106]], ramp([ir[1], ir[2], ir[3]], (x, y) => clamp(1.1 - (x - 30) / 120 + (noise(x / 3, y / 3) - 0.5) * 0.4))));
    line(43, 77, 121, 77, 2, ir[4]); line(31, 105, 133, 105, 2, ir[0]);
    for (let i = 0; i < 7; i++) {
      const a = 47 + i * 10.5, b = 36 + i * 13.7;
      poly([[a,81],[a + 7,81],[b + 9,102],[b,102]], hole);
      line(a + 8, 81, b + 10, 101, 1, ir[4]); line(a - 1, 81, b - 1, 101, 1, ir[0]);
      line(b + 1, 102, b + 8, 102, 1, wa[2]);
    }
    for (const [x, y] of [[38,101],[126,101],[48,80],[116,80]]) { ell(x, y, 2.5, 2, ir[0]); px(x - 1, y - 1, ir[4]); }
    for (let i = 0; i < 40; i++) { const x = 36 + (hash(i, 31) * 92 | 0), y = 78 + (hash(i, 32) * 26 | 0); if (T[y * S + x] !== hole && i % 2) rect(x, y, 2, 1, rust); }
    curve([24,96],[30,88],[40,90], 2, 1, rd[4]); curve([134,108],[142,104],[146,96], 2, 1, rd[4]);
  }, 0);
  function raindrop(x, y) {
    group(wa[1], () => { poly([[x, y - 8],[x + 4, y + 2],[x - 3, y + 2]], wa[4]); ell(x, y + 3, 4, 4, wa[3]); });
    ell(x - 1, y + 2, 2, 3, wa[4]); rect(x - 2, y + 1, 1, 3, wa[6]); px(x, y - 4, wa[5]);
  }
  function paint(t) {
    stamp(scene);
    for (let x = 33; x < 132; x++) {
      const s = 134 + Math.round(2 * Math.sin(x * 0.2 + t * Math.PI / 6));
      for (let y = s; y < 147; y++) px(x, y, y === s ? wa[5] : y < s + 3 ? wa[3] : y < s + 7 ? wa[2] : wa[1]);
      for (let y = s + 3; y < 147; y += 4) if ((x + y * 3 + t * (y % 8 ? 1 : -1) + 240) % 24 < 7) px(x, y, wa[4]);
    }
    for (const [x, o] of [[55, 0],[80, 3],[109, 5]]) {
      for (let y = 99; y < 135; y++) {
        const k = ((y - t * 2 + o) % 12 + 12) % 12;
        px(x - 1, y, wa[2]); px(x, y, k < 4 ? wa[6] : k < 8 ? wa[5] : wa[4]); px(x + 1, y, k < 6 ? wa[4] : wa[3]); px(x + 2, y, k < 3 ? wa[5] : wa[2]);
      }
      const r = (t + o) % 6;
      for (const d of [-1, 1]) { rect(x + d * (5 + r * 2), 133 - r + (r > 3 ? (r - 3) * 2 : 0), 2, 2, wa[6]); px(x + d * (3 + r), 130 + r % 3, wa[4]); }
      ring(x, 135, 4 + r * 1.5, 2, 0, 1, wa[5]);
    }
    [[31,0],[48,7],[65,3],[82,10],[99,5],[116,1],[133,8]].forEach(([x, o], i) => {
      const u = ((t + o) % 12) / 12, land = 83 + (i % 3) * 7;
      if (u < 0.82) raindrop(x, Math.round(21 + u / 0.82 * (land - 27)));
      else {
        const k = Math.round((u - 0.82) * 55);
        for (const d of [-1, 1]) group(wa[1], () => { ell(x + d * (5 + k), land - k, 1.5, 1.5, wa[5]); px(x + d * (3 + k), land - 2 - k, wa[6]); });
        ring(x, land + 2, 6 + k, 3, 0, 1, wa[5]); ring(x, land + 2, 3 + k, 1.5, 0, 1, wa[4]);
      }
    });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return storm_drain_basin_hi;
},
function(){
const lavender_windmill_hi = (() => {
  // ラベンダー畑と風車　12fps・48コマ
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

  const K = C("#2e2248"), sky = pal("4894e4 62aaf0 80c0fa a0d4ff c0e6ff e0f4ff fff4e4"), cl = pal("bcd4f4 e0eefc ffffff"), hill = pal("4c7c5c 629a62 7cb866 9ed270 c6e890");
  const P = pal("3a2064 543084 7044a4 8c5cc4 a878dc c49af0 e0c0ff"), leaf = pal("2e5c34 4a8444 6cac54 98cc6c");
  const wall = pal("9a8e8c beb4ac ded6ca f4efe2 fffcf2"), roof = pal("5c1c20 8c2e2a b84a36 d87048"), wd = pal("3c2418 644028 90603c"), sail = pal("c4a878 e4cc9c fff0cc");
  const inside = (x, y) => {
    const dx = Math.max(29 - x, x - 135, 0), dy = Math.max(29 - y, y - 135, 0);
    return dx * dx + dy * dy <= 289;
  };
  const scene = layer(() => {
    const s = ramp(sky, (x, y) => (y - 12) / 74);
    for (let y = 12; y <= 152; y++) for (let x = 12; x <= 152; x++) if (inside(x, y)) px(x, y, s);
    for (const [x, y, r] of [[29,37,10],[40,32,13],[52,38,9],[21,40,7],[129,27,10],[139,30,8],[118,30,7],[136,56,7],[144,58,5]]) {
      ell(x, y, r, r * 0.55, cl[1]); ell(x - 2, y - 2, r * 0.7, r * 0.35, cl[2]); ring(x, y, r - 1, r * 0.5, 0, 1, cl[0], 1);
    }
    for (let x = 12; x <= 152; x++) {
      const h = Math.round(74 + 5 * Math.sin(x * 0.045 + 2.4)), g = Math.round(83 + 7 * Math.sin(x * 0.04 + 0.5));
      for (let y = h; y <= 100; y++) if (inside(x, y)) px(x, y, y < g ? (y === h ? sky[5] : bay(x, y) < 0.4 ? sky[2] : hill[1]) : y === g ? hill[4] : noise(x / 4, y / 2) > 0.55 ? hill[3] : hill[2]);
      if (x % 9 < 3 && inside(x, h + 6)) { ell(x, h + 6, 2, 3, hill[0]); px(x - 1, h + 4, hill[2]); }
    }
    for (let y = 93; y <= 152; y++) for (let x = 12; x <= 152; x++) {
      if (!inside(x, y)) continue;
      const depth = (y - 93) / 59, k = (x - 82) / (y - 76) * 3.8, f = k - Math.floor(k);
      const n = hash(x >> (depth > 0.5 ? 1 : 0), y >> 1);
      let c;
      if (f < 0.1) c = leaf[0];
      else if (f < 0.26) c = n < 0.5 ? leaf[1] : P[1];
      else if (f < 0.46) c = n < 0.3 ? P[4] : n < 0.75 ? P[3] : P[2];
      else if (f < 0.72) c = n < 0.35 ? P[5] : n < 0.8 ? P[4] : P[6];
      else c = n < 0.5 ? P[2] : P[1];
      if (y < 96) c = P[4];
      px(x, y, c);
    }
    group(K, () => poly([[74,54],[101,54],[109,108],[66,108]], ramp(wall, (x, y) => clamp(1.15 - (x - 66) / 46), 0.5)));
    for (let y = 60; y < 106; y += 6) {
      for (let x = 68 + (y % 12 ? 5 : 0); x < 106; x += 11) {
        const w = 66 + (108 - y) * 0.15;
        if (x > w + 1 && x < 175 - w - 5) { line(x, y, x + 5, y, 1, x > 92 ? wall[0] : wall[1]); px(x, y - 1, wall[1]); }
      }
    }
    group(K, () => { rect(81, 89, 13, 18, wd[1]); ell(87, 89, 6.5, 5, wd[1]); });
    for (const x of [84, 88, 91]) line(x, 86, x, 106, 1, wd[0]); rect(82, 89, 2, 16, wd[2]); ell(91, 99, 1.5, 1.5, sail[2]); rect(78, 107, 19, 3, wall[1]);
    group(K, () => rect(83, 69, 9, 11, C("#3c5a8c"))); rect(84, 70, 3, 4, sky[4]); rect(87, 69, 1, 11, wall[3]); rect(83, 74, 9, 1, wall[3]); rect(81, 80, 13, 2, wd[2]);
    group(K, () => poly([[68,56],[87,28],[108,56]], ramp(roof, (x, y) => clamp(1.0 - (x - 68) / 44))));
    for (let y = 34; y < 56; y += 4) line(87 - (y - 28) * 0.66, y, 87 + (y - 28) * 0.72, y, 1, roof[0]);
    line(86, 30, 70, 54, 1, roof[3]); rect(67, 55, 43, 3, wd[0]); ell(87, 28, 2, 3, sail[1]);
  }, K);
  function paint(t) {
    stamp(scene);
    const a = t * Math.PI / 48 + 0.3;
    for (let k = 0; k < 4; k++) {
      const c = Math.cos(a + k * Math.PI / 2), s = Math.sin(a + k * Math.PI / 2);
      const p = (r, w) => [87 + c * r - s * w, 54 + s * r + c * w];
      group(K, () => poly([p(11, 1), p(41, 1), p(41, 14), p(11, 12)], k % 2 ? sail[2] : sail[1]));
      for (let r = 16; r < 41; r += 6) line(p(r, 2)[0], p(r, 2)[1], p(r, 13)[0], p(r, 13)[1], 1, wd[2]);
      line(p(11, 7)[0], p(11, 7)[1], p(40, 8)[0], p(40, 8)[1], 1, wd[2]);
      line(p(11, 13)[0], p(11, 12)[1], p(40, 13)[0], p(40, 13)[1], 1, sail[0]);
      line(87, 54, 87 + c * 44, 54 + s * 44, 3, wd[1]);
    }
    group(K, () => ell(87, 54, 6, 6, wd[1])); ell(87, 54, 3, 3, wd[2]); px(86, 53, sail[2]);
    for (let i = 0; i < 17; i++) {
      const bx = 21 + i * 7.7, by = 148 - (i % 3 === 0 ? 5 : i % 3 === 1 ? 1 : 0), h = 22 + (i * 7) % 13;
      const sw = 4 * Math.sin(t * Math.PI / 12 + i * 0.55);
      curve([bx, by],[bx, by - h * 0.5],[bx + sw, by - h], 1, 1, leaf[2]);
      curve([bx + 1, by],[bx + 1, by - h * 0.3],[bx + 4, by - h * 0.55], 1, 1, leaf[3]);
      for (let j = 0; j < 5; j++) {
        const x = Math.round(bx + sw * (1 - j * 0.13)), y = by - h + j * 3 - 2;
        for (const d of [-1, 1]) { ell(x + d * 2, y + (d > 0 ? 1 : 0), 1.6, 1.4, P[j < 2 ? 5 : j < 4 ? 4 : 3]); px(x + d * 2 - 1, y - 1, P[6]); }
        px(x, y + 1, P[1]);
      }
      ell(Math.round(bx + sw), by - h - 4, 1.4, 2, P[5]);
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
return lavender_windmill_hi;
},
function(){
const mossy_stepping_stones_hi = (() => {
  // 苔むす飛び石の浅瀬　12fps・48コマ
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
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#122438"), W = pal("0e3c68 16588c 2078ac 2e98c8 4cb8dc 7cd4ec b8ecf8 eafcff"), sd = pal("7c6444 a4885c c8ae7c e4d0a0");
  const rk = pal("2c3044 424860 5c6278 788094 98a0b0 bcc2cc dce0e4"), ms = pal("1c4420 2e6428 468c30 66b03a 90cc48 bce460 e0f894");
  const stones = [[119,54,24,15],[89,87,29,19],[49,117,26,17]];
  const pond = layer(() => {
    group(K, () => ell(82, 89, 70, 56, ramp(sd, (x, y) => clamp(0.55 + (noise(x / 3, y / 3) - 0.5) * 1.1 - (x + y - 170) / 300))));
    for (let i = 0; i < 80; i++) {
      const a = hash(i, 3) * 6.283, r = 0.93 + hash(i, 4) * 0.05, x = 82 + 70 * r * Math.cos(a), y = 89 + 56 * r * Math.sin(a);
      ell(x, y, 2, 1.5, sd[hash(i, 5) * 3 | 0]); px(x - 1, y - 1, sd[3]);
    }
    ell(82, 89, 63, 50, W[6]);
    ell(82, 89, 61, 48, ramp([W[0], W[1], W[2], W[3], W[4], W[5]], (x, y) => {
      const d = Math.hypot((x - 76) / 66, (y - 82) / 52);
      return clamp(0.12 + d * d * 0.8 + (noise(x / 11, y / 5) - 0.5) * 0.3);
    }));
    for (let y = 46; y < 134; y += 1) for (let x = 24; x < 142; x += 1) {
      if (Math.pow((x - 82) / 59, 2) + Math.pow((y - 89) / 46, 2) > 1) continue;
      const c = Math.abs(noise(x / 9 + noise(y / 7, x / 13) * 2, y / 5) - 0.5);
      if (c < 0.018) px(x, y, W[5]);
    }
    for (const [x, y, n] of [[36,74,14],[54,58,9],[108,126,16],[124,102,9],[40,86,6]]) { line(x, y, x + n, y, 2, W[6]); line(x + 2, y, x + n - 3, y, 1, W[7]); }
  }, 0);
  const rocks = layer(() => {
    for (const [x, y, rx, ry] of stones) {
      ell(x + 4, y + 12, rx + 1, ry, W[0]);
      group(K, () => {
        ell(x, y + 7, rx, ry, ramp([rk[0], rk[1], rk[2]], tube(x - rx, x + rx)));
        ell(x, y, rx, ry, ramp(rk, (a, b) => clamp(lit(x - 3, y - 3, rx * 1.3, ry * 1.3)(a, b) + (noise(a / 4, b / 4) - 0.5) * 0.45)));
      });
      ring(x, y + 1, rx - 1, ry - 1, 0, 1, rk[5], -1);
      ring(x, y + 8, rx - 1, ry - 1, 0, 1, W[5], 1);
      for (const [ox, oy, mx, my] of [[-0.3,-0.3,0.6,0.52],[0.45,0.08,0.34,0.42],[-0.52,0.26,0.24,0.24],[0.12,-0.62,0.3,0.24]]) {
        const cx = x + rx * ox, cy = y + ry * oy;
        for (let k = 0; k < 110; k++) {
          const a = hash(k, x + mx * 9) * 6.283, r = Math.sqrt(hash(k, y + oy * 17));
          const p = cx + rx * mx * r * Math.cos(a), q = cy + ry * my * r * Math.sin(a);
          const v = clamp(0.62 - (q - cy) / (ry * my * 2.4) - (p - cx) / (rx * mx * 4) + (hash(k, 77) - 0.5) * 0.45);
          rect(p, q, 2, 2, ms[1 + Math.round(v * 4)]);
        }
        for (let k = 0; k < 7; k++) px(cx - rx * mx * 0.6 + hash(k, x) * rx * mx, cy - ry * my * 0.7 + hash(k, y) * ry * my * 0.7, ms[6]);
      }
      curve([x + 3, y + ry * 0.35],[x + rx * 0.3, y + ry * 0.6],[x + rx * 0.62, y + ry * 0.45], 1, 1, rk[1]);
      curve([x - rx * 0.1, y + ry * 0.45],[x, y + ry * 0.75],[x - rx * 0.15, y + ry * 0.92], 1, 1, rk[1]);
    }
  }, 0);
  function paint(t) {
    stamp(pond);
    const water = c => (a, b) => Math.pow((a - 82) / 60, 2) + Math.pow((b - 89) / 47, 2) < 1 ? c : 0;
    stones.forEach(([x, y, rx, ry], i) => {
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 24 + i * 9) % 48) / 48;
        ring(x, y + 8, rx + 3 + u * 19, ry + 2 + u * 12, 0, u < 0.4 ? 3 : 2, water(u < 0.4 ? W[6] : u < 0.7 ? W[5] : W[4]));
        ring(x, y + 10, rx + 3 + u * 19, ry + 2 + u * 12, 0, 1, water(W[1]), 1);
      }
    });
    stamp(rocks);
    [[140,49,0],[111,96,16],[29,114,32]].forEach(([x, y, d]) => {
      const u = (t + d) % 48;
      if (u < 16) star(x, y, Math.round(9 * Math.sin(u / 16 * Math.PI)), W[7], W[2]);
    });
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return mossy_stepping_stones_hi;
},
function(){
const leather_suspenders_hi = (() => {
  // 革のサスペンダー帯　12fps・36コマ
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

  const K = C("#200c06"), L = pal("341408 4e2210 6c3418 8a4824 a86032 c87e48"), st = C("#f0c890"), G = pal("643c04 946008 c28c14 eab830 ffdc60 fff2a8 fffce8");
  const grain = ramp([L[1], L[2], L[3]], (x, y) => clamp(0.55 + (noise(x / 2, y / 2) - 0.5) * 0.9), 0.6);
  function strap(a, b, c) {
    group(K, () => curve(a, b, c, 18, 18, grain));
    curve([a[0] - 6, a[1]], [b[0] - 6, b[1]], [c[0] - 6, c[1]], 3, 3, L[4]);
    curve([a[0] - 7, a[1]], [b[0] - 7, b[1]], [c[0] - 7, c[1]], 1, 1, L[5]);
    curve([a[0] + 6, a[1]], [b[0] + 6, b[1]], [c[0] + 6, c[1]], 3, 3, L[0]);
    for (let u = 0.03; u < 1; u += 0.07) {
      for (const off of [-4, 3]) {
        const p = bez(a, b, c, u), q = bez(a, b, c, Math.min(1, u + 0.035));
        line(p[0] + off + 1, p[1] + 1, q[0] + off + 1, q[1] + 1, 1, L[0]);
        line(p[0] + off, p[1], q[0] + off, q[1], 1, st);
      }
    }
  }
  const brass = (x0, x1) => ramp([G[1], G[2], G[3], G[4], G[5], G[3], G[2]], x => clamp((x - x0) / (x1 - x0)), 0.6);
  function buckle(x, y) {
    group(K, () => rect(x - 15, y - 11, 31, 23, brass(x - 15, x + 16)));
    rect(x - 14, y - 10, 29, 2, G[5]); rect(x - 14, y + 9, 29, 2, G[1]);
    rect(x - 9, y - 6, 19, 13, G[0]); rect(x - 8, y - 5, 17, 11, K); rect(x - 8, y - 2, 17, 6, grain); rect(x - 8, y - 2, 17, 1, L[4]);
    group(G[0], () => rect(x - 1, y - 8, 3, 16, G[4])); rect(x - 1, y - 8, 1, 15, G[6]);
    rect(x - 12, y - 8, 2, 4, G[6]); px(x + 12, y + 6, G[5]);
  }
  function clip(x, y) {
    group(K, () => { rect(x - 7, y - 7, 15, 8, brass(x - 7, x + 8)); rect(x - 10, y, 21, 12, brass(x - 10, x + 11)); poly([[x - 9, y + 12],[x + 10, y + 12],[x + 7, y + 22],[x - 6, y + 22]], brass(x - 9, x + 10)); });
    rect(x - 3, y - 4, 7, 3, L[1]); rect(x - 6, y - 6, 13, 1, G[5]);
    rect(x - 10, y, 21, 2, G[5]); rect(x - 10, y + 10, 21, 2, G[0]); rect(x - 7, y + 3, 2, 5, G[6]);
    for (let k = -5; k <= 6; k += 3) { line(x + k, y + 17, x + k, y + 21, 1, G[0]); px(x + k + 1, y + 21, G[6]); }
    ell(x + 1, y + 6, 4, 4, G[0]); ell(x, y + 5, 3, 3, G[4]); px(x - 1, y + 4, G[6]);
  }
  function paint(t) {
    const s = Math.sin(t * Math.PI / 18), j = [82, 82 + Math.round(5 * s)], b = Math.round(7 * s);
    strap([42, 31], [56 - b, 60], j);
    strap([122, 31], [108 + b, 60], j);
    strap(j, [82 + b, 108], [82, 127]);
    clip(42, 16); clip(122, 16);
    const p = bez([42, 31], [56 - b, 60], j, 0.36), q = bez([122, 31], [108 + b, 60], j, 0.36), r = bez(j, [82 + b, 108], [82, 127], 0.6);
    buckle(Math.round(p[0]), Math.round(p[1])); buckle(Math.round(q[0]), Math.round(q[1])); buckle(Math.round(r[0]), Math.round(r[1]));
    const y = j[1];
    group(K, () => poly([[82, y - 22],[106, y],[82, y + 23],[58, y]], ramp([L[1], L[2], L[3], L[4]], (a, c) => clamp(0.75 - (a - 82 + (c - y)) / 50 + (noise(a / 2, c / 2) - 0.5) * 0.4))));
    for (const [a, c] of [[[82, y - 18],[101, y]],[[101, y],[82, y + 18]],[[82, y + 18],[63, y]],[[63, y],[82, y - 18]]]) {
      for (let k = 0.05; k < 1; k += 0.2) line(a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k, a[0] + (c[0] - a[0]) * (k + 0.09), a[1] + (c[1] - a[1]) * (k + 0.09), 1, st);
    }
    group(G[0], () => ell(82, y, 7, 7, ramp([G[1], G[2], G[3], G[4], G[5]], lit(80, y - 3, 9, 9))));
    ring(82, y, 4, 4, 0, 1, G[1]); ell(80, y - 2, 1.5, 1.5, G[6]);
    clip(82, 127);
    const spots = [[p[0] - 10, p[1] - 8], [q[0] + 10, q[1] - 8], [72, 129]];
    const k = t / 12 | 0, u = t % 12, n = Math.round(11 * Math.sin(u / 12 * Math.PI));
    if (n > 1) star(Math.round(spots[k][0]), Math.round(spots[k][1]), n, G[6], G[0]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return leather_suspenders_hi;
},
function(){
const yuzu_squash_hi = (() => {
  // ゆずスカッシュの杯　12fps・24コマ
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
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };

  const K = C("#44300c"), Y = pal("c87400 e89600 f8b400 ffce10 ffe03c ffee70 fff8ac"), gl = pal("6ca8cc 9cd0ea c8e8f8 e8f8ff ffffff"), rind = pal("a85c00 e08c00 ffb00c ffcc30"), pith = C("#fff6cc"), grn = pal("146430 2c944c 58c470");
  const half = y => 41 - 10 * (y - 34) / 111;
  function slice(cx, cy, r) {
    group(rind[0], () => ell(cx, cy, r, r, ramp([rind[1], rind[2], rind[3]], lit(cx - 3, cy - 3, r + 4, r + 4))));
    for (let k = 0; k < 40; k++) { const a = k * 0.157; if (k % 3 === 0) px(cx + (r - 1) * Math.cos(a), cy + (r - 1) * Math.sin(a), rind[1]); }
    ell(cx, cy, r - 3, r - 3, pith);
    ell(cx, cy, r - 5, r - 5, ramp([Y[3], Y[4], Y[5]], lit(cx - 4, cy - 4, r, r)));
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.3;
      line(cx, cy, cx + (r - 4) * Math.cos(a), cy + (r - 4) * Math.sin(a), 2, pith);
      for (const [d, q] of [[0.3, 0.55],[0.5, 0.66],[0.38, 0.4]]) {
        const x = cx + (r - 4) * q * Math.cos(a + d), y = cy + (r - 4) * q * Math.sin(a + d);
        line(x, y, x + 3 * Math.cos(a + d), y + 3 * Math.sin(a + d), 1, Y[6]);
      }
    }
    ell(cx, cy, 2.5, 2.5, pith); px(cx, cy, Y[2]);
  }
  const cup = layer(() => {
    group(gl[0], () => { poly([[41,34],[124,34],[114,145],[51,145]], ramp([gl[2], gl[3]], tube(41, 124))); ell(82, 145, 31.5, 7, gl[2]); });
    ell(82, 146, 27, 5, gl[1]); ring(82, 143, 29, 6, 0, 1, gl[4], 1); ring(82, 148, 26, 4, 0, 1, gl[4], 1);
    const liq = ramp([Y[1], Y[2], Y[3], Y[4], Y[5]], (x, y) => clamp(1.12 - (y - 52) / 108 - Math.abs(x - 66) / 150 - Math.max(0, x - 100) / 40), 0.8);
    for (let y = 52; y <= 138; y++) span(Math.ceil(82 - half(y) + 4), Math.floor(82 + half(y) - 4), y, liq);
    ell(82, 138, 26, 4, Y[1]);
    ell(82, 52, 34, 7, Y[5]); ring(82, 52, 34, 7, 0, 1, Y[6], 1); ring(82, 52, 32, 6, 0, 1, Y[3], -1);
  }, 0);
  const gloss = layer(() => {
    ring(82, 34, 41, 9, 0, 1, gl[0], -1);
    ring(82, 34, 41, 9, 0, 3, gl[2], 1); ring(82, 33, 41, 9, 0, 1, gl[4], 1); ring(82, 36, 41, 9, 0, 1, gl[0], 1);
    line(48, 48, 55, 128, 4, gl[4]); line(54, 50, 58, 92, 1, gl[4]);
    line(113, 92, 110, 130, 2, gl[4]); line(118, 46, 115, 76, 1, gl[3]);
  }, 0);
  function cubeAt(x, y, a) {
    const c = Math.cos(a) * 14, s = Math.sin(a) * 14;
    group(Y[1], () => poly([[x + c, y + s],[x - s, y + c],[x - c, y - s],[x + s, y - c]], ramp([Y[4], Y[5], Y[6], pith], (p, q) => clamp(0.55 - (p - x + q - y) / 30))));
    poly([[x + c * 0.5, y + s * 0.5],[x - s * 0.5, y + c * 0.5],[x - c * 0.5, y - s * 0.5],[x + s * 0.5, y - c * 0.5]], (p, q) => (p + q) % 2 ? Y[6] : 0);
    line(x - c, y - s, x + s, y - c, 2, gl[4]); line(x - c * 0.9, y - s * 0.9, x - s * 0.9, y + c * 0.9, 1, pith);
    rect(x - 6, y - 6, 4, 3, gl[4]); line(x + 1, y + 4, x + 6, y + 1, 1, Y[3]);
  }
  function paint(t) {
    const b = Math.round(2.5 * Math.sin(t * Math.PI / 12));
    stamp(cup);
    group(K, () => line(88, 110, 114, 15, 7, gl[4]));
    for (let i = 0; i < 8; i++) { const u = i / 8 + 0.04; line(88 + 26 * u, 110 - 95 * u, 88 + 26 * (u + 0.055), 110 - 95 * (u + 0.055), 7, grn[1]); }
    line(86, 108, 112, 16, 1, grn[2]); line(91, 110, 116, 19, 1, gl[1]);
    cubeAt(65, 70 + b, 0.35);
    cubeAt(99, 81 - b, 0.95);
    cubeAt(81, 97 + b, 0.1);
    slice(66, 118 + (b >> 1), 19);
    for (const [x, y, d] of [[94,58,0],[55,57,2],[99,111,1]]) {
      const o = Math.round(Math.sin(t * Math.PI / 12 + d * 2) * 4);
      group(rind[0], () => curve([x - 7, y + o],[x, y + 10 + o],[x + 9, y + 2 + o], 5, 5, rind[2]));
      curve([x - 5, y + o],[x, y + 7 + o],[x + 7, y + 2 + o], 2, 2, pith);
      curve([x - 6, y + 2 + o],[x, y + 11 + o],[x + 8, y + 4 + o], 1, 1, rind[3]);
    }
    for (let i = 0; i < 24; i++) {
      const u = ((t + i * 5.7) % 24) / 24, y = Math.round(136 - u * 80);
      const x = Math.round(57 + hash(i, 4) * 50 + 3 * Math.sin(u * 9 + i)), r = i % 4 === 0 ? 3 : i % 4 === 1 ? 2 : 1;
      if (r > 1) { ring(x, y, r, r, 0, 1, Y[6]); px(x - 1, y - 1, gl[4]); px(x, y - r + 1, gl[4]); }
      else rect(x, y, 2, 2, i % 3 ? Y[6] : gl[4]);
    }
    stamp(gloss);
    slice(125, 41, 20);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 24);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return yuzu_squash_hi;
},
function(){
const pocket_water_pinball_hi = (() => {
  // 水中の輪投げポケット機　12fps・48コマ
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
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };

  const K = C("#44122c"), cs = pal("7c1434 a8203e d43450 f65466 ff7c84 ffa8a8 ffdcd4"), wa = pal("2890c8 3eacdc 5ac6ea 7cdaf4 a6ebfc d0f8ff ffffff");
  const gold = pal("9a5c04 d8960c ffc824 ffe668 fffac4"), peg = pal("b88818 ecc444 fff0a0 fffce4");
  const ringCol = [pal("8c0c4c e82c88 ff5cac ffb4da"), pal("8a5400 e09800 ffc61c fff088"), pal("0c5830 1c9448 3cc864 a0f4b0"), pal("3c1878 6c34bc 9860e8 d4b4ff")];
  const shell = layer(() => {
    group(K, () => poly([[45,12],[119,12],[135,28],[135,136],[119,152],[44,152],[29,136],[29,28]], ramp([cs[1], cs[2], cs[3], cs[4]], (x, y) => clamp(1.15 - (x - 29) / 130 - (y - 12) / 260))));
    poly([[45,13],[119,13],[126,20],[44,20],[37,29],[37,136],[30,136],[30,28]], cs[5]);
    poly([[134,44],[134,136],[119,151],[44,151],[44,143],[117,143],[126,134],[126,44]], cs[0]);
    line(44, 15, 112, 15, 2, cs[6]); line(33, 30, 33, 92, 2, cs[6]);
    group(cs[0], () => poly([[47,22],[117,22],[126,31],[126,108],[117,117],[47,117],[38,108],[38,31]], ramp([wa[1], wa[2], wa[3], wa[4], wa[5]], (x, y) => clamp(1.05 - (y - 22) / 100 + (noise(x / 9, y / 4) - 0.5) * 0.2), 0.8)));
    for (let y = 70; y < 114; y += 9) for (let x = 45 + (y % 2) * 8; x < 116; x += 23) { line(x, y, x + 7, y, 1, wa[5]); line(x + 2, y + 1, x + 9, y + 1, 1, wa[1]); }
    line(45, 34, 45, 72, 5, wa[6]); line(51, 36, 51, 70, 1, wa[6]); ell(45, 82, 2.5, 3.5, wa[6]); curve([103,28],[118,29],[119,45], 3, 1, wa[6]);
    group(K, () => rect(74, 110, 17, 7, ramp([wa[0], wa[2], wa[5]], tube(74, 91))));
    for (const x of [40, 107]) { group(cs[0], () => rect(x, 129, 17, 7, cs[5])); rect(x + 2, 130, 11, 2, cs[6]); }
    ell(82, 134, 22, 14, cs[1]); ring(82, 134, 22, 14, 0, 1, cs[5], 1);
  }, 0);
  function hoop(x, y, k) {
    const c = ringCol[k];
    ring(x, y, 13, 7, 0, 8, K);
    ring(x, y, 13, 7, 0, 5, c[1]);
    ring(x, y - 1, 13, 7, 0, 2, c[2]);
    ring(x, y - 1, 13, 7, 0, 1, (a, b) => b < y - 3 && a < x + 2 ? c[3] : 0);
    ring(x, y + 2, 13, 7, 0, 1, c[0], 1);
  }
  function paint(t) {
    stamp(shell);
    for (const [x, y] of [[60, 63],[104, 76]]) {
      group(K, () => { rect(x - 10, 107, 23, 9, peg[1]); rect(x - 2, y, 6, 108 - y, peg[2]); ell(x + 1, y, 6, 6, peg[2]); });
      rect(x - 9, 108, 21, 2, peg[2]); rect(x + 2, y + 5, 2, 102 - y, peg[1]); rect(x - 2, y + 5, 1, 102 - y, peg[3]);
      ell(x - 1, y - 2, 2, 2, peg[3]); ring(x + 1, y, 4, 4, 0, 1, peg[0], 1);
    }
    for (let i = 0; i < 16; i++) {
      const u = ((t + i * 3.1) % 24) / 24, y = Math.round(106 - u * 74);
      const x = Math.round(82 + Math.sin(i * 2.3 + u * 7) * (5 + u * 28));
      const r = i % 4 === 0 ? 4 : i % 4 === 2 ? 3 : 2;
      ring(x, y, r, r, 0, 1, wa[6]); px(x - 1, y - 1, wa[6]); ring(x, y + 1, r, r, 0, 1, wa[1], 1);
    }
    hoop(104, 104, 2); hoop(104, 95, 1);
    [[60, 0, 55, 18], [82, 12, 63, -12], [80, 24, 40, 15], [73, 36, 67, -7]].forEach(([bx, d, h, sway], i) => {
      const u = ((t + d) % 48) / 48, k = Math.pow(Math.sin(u * Math.PI), 0.8);
      hoop(Math.round(bx + sway * Math.sin(u * Math.PI * 2)), Math.round(104 - h * k), [0, 1, 3, 0][i]);
    });
    const down = t < 8 ? 3 : 0;
    group(K, () => { ell(82, 137, 18, 11, gold[1]); ell(82, 135, 17, 10, gold[0]); });
    ell(82, 131 + down, 16, 9, gold[1]); ell(82, 130 + down, 15, 8, ramp([gold[1], gold[2], gold[3]], lit(76, 126, 22, 13)));
    ell(76, 127 + down, 4, 2, gold[4]); ring(82, 130 + down, 11, 5, 0, 1, gold[3], 1);
    if (t < 8) for (const s of [-1, 1]) for (const k of [0, 7]) { line(82 + 24 * s, 125 + k, 82 + 32 * s, 122 + k * 1.6, 3, K); line(82 + 24 * s, 125 + k, 82 + 32 * s, 122 + k * 1.6, 1, wa[6]); }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pocket_water_pinball_hi;
},
function(){
const weightlifting_snatch_hi = (() => {
  // 重量挙げのスナッチ　12fps・48コマ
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
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ramp = (cols, f, d = 0.9) => (x, y) => {
    const i = Math.floor(f(x, y) * (cols.length - 1) + 0.5 + (bay(x, y) - 0.5) * d);
    return cols[i < 0 ? 0 : i >= cols.length ? cols.length - 1 : i];
  };
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#241428"), sk = pal("8c4a3c b86c50 da9270 f2b48c ffd2ac"), rd = pal("6c0c28 9c1834 cc2c44 f04c58 ff8880"), hr = pal("24140e 462a1c 6e4630");
  const bk = pal("14101c 2a2436 423a52 625a76"), st = pal("4c546c 78829c aab4cc dce4f4 ffffff"), bl = pal("0c2460 143c94 1e58c4 2c78ec 58a4ff a8d4ff"), gold = pal("a86808 ffc824 fff2a0");
  const skin = (x0, x1) => ramp([sk[1], sk[2], sk[3], sk[4]], tube(x0, x1), 0.6);
  function limb(x0, y0, x1, y1, x2, y2, w, v) {
    group(K, () => { line(x0, y0, x1, y1, w, sk[2]); line(x1, y1, x2, y2, v, sk[2]); });
    line(x0 - 1, y0, x1 - 1, y1, w - 4, sk[3]); line(x1 - 1, y1, x2 - 1, y2, v - 4, sk[3]);
    line(x0 - 2, y0, x1 - 2, y1, 2, sk[4]); line(x1 - 2, y1, x2 - 2, y2, 2, sk[4]);
  }
  function plates(x, y, d) {
    group(K, () => rect(x - 8, y - 25, 16, 51, ramp([bl[1], bl[2], bl[3], bl[4], bl[3], bl[2]], a => clamp((a - x + 8) / 15), 0.6)));
    rect(x - 6, y - 24, 3, 49, bl[5]); rect(x + 6, y - 24, 2, 49, bl[0]); rect(x - 8, y - 25, 16, 2, bl[5]);
    rect(x - 1, y - 8, 4, 17, st[3]); rect(x - 1, y - 8, 1, 17, st[4]);
    const ix = x + 13 * d;
    group(K, () => rect(ix - 5, y - 18, 10, 37, ramp([bl[0], bl[1], bl[2], bl[3], bl[2]], a => clamp((a - ix + 5) / 9), 0.6)));
    rect(ix - 3, y - 17, 2, 35, bl[4]); rect(ix - 5, y - 18, 10, 2, bl[4]);
  }
  const poses = {};
  function pose(s, shake, strain) {
    const barY = Math.round(124 - 87 * s), hipY = Math.round(116 - 12 * s), shY = Math.round(94 - 22 * s), headY = shY - 17;
    for (const d of [-1, 1]) {
      const kx = 82 + Math.round((31 - 7 * s) * d), ky = Math.round(123 + 2 * s), fx = 82 + 27 * d;
      limb(82 + 10 * d, hipY, kx, ky, fx, 141, 14, 11);
      curve([kx - 3, ky + 2], [kx, ky + 4], [kx + 3, ky + 2], 1, 1, sk[1]);
      group(K, () => { line(fx, 133, fx, 141, 11, st[3]); }); rect(fx - 5, 134, 11, 2, rd[2]); rect(fx - 5, 137, 11, 1, rd[2]);
      group(K, () => { rect(fx - 9, 142, 19, 9, bk[2]); ell(fx + d * 7, 147, 7, 4, bk[2]); });
      rect(fx - 8, 142, 17, 2, bk[3]); rect(fx - 12, 150, 25, 2, st[2]); line(fx - 6, 145, fx + 2, 147, 1, st[4]);
      group(K, () => line(82 + 10 * d, hipY, 82 + 10 * d + (kx - 82 - 10 * d) * 0.45, (hipY + ky) / 2, 17, rd[1]));
      line(81 + 10 * d, hipY, 81 + 10 * d + (kx - 82 - 10 * d) * 0.4, (hipY + ky) / 2 - 2, 9, rd[2]);
    }
    group(K, () => poly([[60, shY],[104, shY],[97, hipY + 8],[67, hipY + 8]], ramp([rd[0], rd[1], rd[2], rd[3]], (x, y) => clamp(0.95 - Math.abs(x - 74) / 40 - (y - shY) / 110), 0.7)));
    curve([66, shY + 12],[73, shY + 19],[81, shY + 14], 2, 1, rd[1]); curve([83, shY + 14],[91, shY + 19],[98, shY + 12], 2, 1, rd[0]);
    line(66, shY + 3, 70, hipY - 7, 1, rd[4]);
    group(K, () => rect(67, hipY - 6, 31, 8, bk[1])); rect(67, hipY - 6, 31, 2, bk[3]);
    group(gold[0], () => rect(77, hipY - 6, 11, 8, gold[1])); rect(80, hipY - 4, 5, 4, bk[0]); rect(77, hipY - 6, 11, 1, gold[2]);
    poly([[71, shY - 1],[94, shY - 1],[82, shY + 13]], sk[2]); poly([[72, shY - 1],[86, shY - 1],[80, shY + 8]], sk[3]);
    for (const d of [-1, 1]) {
      const sx = 82 + 21 * d, hx = 82 + 39 * d + shake, ex = Math.round((sx + hx) / 2 + 3 * d * (1 - s)), ey = Math.round((shY + barY) / 2 + 3);
      limb(sx, shY + 4, ex, ey, hx, barY + 3, 13, 11);
      ell(sx - d, shY + 4, 6, 5.5, ramp([sk[2], sk[3], sk[4]], lit(sx - 3, shY + 1, 9, 8)));
      curve([sx - 5, shY + 9], [sx + d, shY + 11], [sx + 6, shY + 7], 1, 1, sk[1]);
      group(K, () => line(hx - d, barY + 9, hx - d * 2, barY + 14, 9, st[3])); line(hx - d, barY + 10, hx - d * 2, barY + 13, 3, st[4]);
    }
    rect(77, shY - 4, 11, 6, sk[1]);
    group(K, () => ell(82, headY, 15, 16, ramp([sk[1], sk[2], sk[3], sk[4]], lit(77, headY - 2, 22, 22))));
    for (const d of [-1, 1]) group(K, () => ell(82 + 16 * d, headY + 1, 3, 4, sk[2]));
    group(K, () => ell(82, headY - 2, 16, 15, (x, y) => y < headY - 6 || (y < headY - 1 && Math.abs(x - 82) > 11) ? hr[1] : 0));
    curve([71, headY - 13],[78, headY - 18],[88, headY - 15], 2, 1, hr[2]); curve([75, headY - 9],[83, headY - 11],[91, headY - 8], 1, 1, hr[0]);
    for (const d of [-1, 1]) { line(82 + 3 * d, headY - 2, 82 + 10 * d, headY - 4, 2, hr[0]); ell(82 + 6 * d, headY + 2, 2, 2, K); px(82 + 6 * d - 1, headY + 1, st[4]); ell(82 + 9 * d, headY + 6, 2.5, 1.5, rd[4]); }
    line(83, headY + 2, 84, headY + 5, 1, sk[0]);
    if (strain) { rect(75, headY + 7, 15, 6, K); rect(76, headY + 8, 13, 3, st[4]); line(82, headY + 8, 82, headY + 10, 1, st[2]); rect(76, headY + 12, 13, 1, rd[1]); }
    else curve([76, headY + 9],[82, headY + 11],[88, headY + 9], 2, 2, rd[1]);
    group(K, () => rect(19, barY - 2 + shake, 127, 6, st[2])); rect(19, barY - 2 + shake, 127, 2, st[4]); rect(19, barY + 2 + shake, 127, 2, st[0]);
    for (let x = 50; x < 66; x += 3) { rect(x, barY + shake, 1, 3, st[1]); rect(164 - x, barY + shake, 1, 3, st[1]); }
    plates(21, barY + shake, 1); plates(143, barY + shake, -1);
    for (const d of [-1, 1]) {
      const hx = 82 + 39 * d + shake;
      group(K, () => rect(hx - 6, barY - 6, 13, 13, skin(hx - 6, hx + 7)));
      for (const k of [-2, 1]) line(hx + k, barY - 5, hx + k, barY + 4, 1, sk[1]);
      rect(hx - 4, barY - 5, 2, 3, sk[4]);
    }
  }
  function paint(t) {
    const tt = (t + 28) % 48;
    const q = tt < 8 ? 0 : tt < 18 ? (tt - 8) / 10 : tt < 40 ? 1 : 1 - (tt - 40) / 8;
    const s = q * q * (3 - 2 * q), barY = Math.round(124 - 87 * s), headY = Math.round(94 - 22 * s) - 17;
    const shake = tt >= 18 && tt < 28 ? [0, 2, 0, -2][t % 4] : 0, strain = tt >= 8 && tt < 40;
    const key = barY + ":" + shake + ":" + strain;
    if (!poses[key]) poses[key] = layer(() => pose(s, shake, strain));
    stamp(poses[key]);
    if (tt >= 20 && tt < 40) {
      const r = Math.round(10 * Math.abs(Math.sin((tt - 20) * Math.PI / 10)));
      if (r > 1) star(42, barY + 41, r, gold[2], gold[0]);
      if (10 - r > 1) star(125, barY + 58, 10 - r, st[4], gold[0]);
      const y = headY - 6 + (tt % 6) * 2;
      group(bl[2], () => { poly([[104, y - 6],[108, y + 2],[101, y + 2]], bl[5]); ell(104, y + 3, 4, 3, bl[5]); }); px(103, y + 2, st[4]);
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
return weightlifting_snatch_hi;
}
]);
