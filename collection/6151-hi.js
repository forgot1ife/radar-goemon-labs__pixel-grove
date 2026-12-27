window.pixelBatch("6151-hi",[
function(){
const cloud_sheep_spirit_hi = (() => {
  // 雷雲を纏う綿羊精　12fps・48コマ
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

  const K = C("#35264e"), W = pal("8289bd a3acda c4cef0 dfe7fc f2f6ff ffffff"), skin = pal("b9746a dc9c8c f2c0aa ffdac6 ffecdd"), pink = C("#ff7f9c");
  const leg = pal("34203f 563a64 7d5c8a a987b0"), bz = pal("b45a08 eb9a10 ffd028 ffea68 fffce0");
  const wool = [[92,84,31],[65,89,23],[118,91,23],[75,68,21],[106,65,21],[94,106,27],[68,108,19],[118,108,19],[131,77,12]];
  const body = layer(() => {
    group(K, () => { for (const [x, y, r] of wool) ell(x, y, r + 1, r + 1, W[1]); }, 1);
    for (const [x, y, r] of wool) {
      ell(x, y, r, r, ramp(W, (a, b) => {
        const u = (a - x) / r, v = (b - y) / r, gy = (b - 46) / 94;
        return clamp(1.12 - gy * 0.62 - Math.max(0, u + v) * 0.34 - Math.max(0, a - 100) / 190 + (noise(a / 3, b / 3) - 0.5) * 0.14);
      }, 0.8));
      ring(x, y, r - 1, r - 1, 0, 1, (a, b) => b - y > r * 0.45 && a > x - r * 0.6 ? W[1] : 0, 1);
    }
    for (const [x, y, r] of [[88,72,7],[112,84,8],[97,97,8],[76,100,6],[120,103,6],[107,59,6],[132,92,5],[84,116,6],[108,118,5]]) {
      ring(x, y, r, r * 0.72, 0, 1, W[1], 1);
      ring(x, y + 1, r, r * 0.72, 0, 1, W[2], 1);
      ring(x + 1, y - 2, r - 2, r * 0.45, 0, 1, W[5], -1);
    }
  }, 0);
  const head = layer(() => {
    for (const d of [-1, 1]) {
      group(K, () => curve([51 + d * 14, 80],[51 + d * 28, 76],[51 + d * 35, 90], 13, 5, skin[2]));
      curve([51 + d * 17, 81],[51 + d * 26, 80],[51 + d * 31, 87], 6, 2, skin[0]);
      curve([51 + d * 18, 80],[51 + d * 25, 79],[51 + d * 30, 85], 3, 1, C("#f79aa8"));
    }
    group(K, () => ell(51, 91, 20, 22, ramp(skin, (x, y) => clamp(1.0 - Math.pow((x - 45) / 27, 2) - Math.max(0, y - 92) / 42))));
    for (const x of [41, 60]) {
      ell(x, 89, 4, 5, K); ell(x, 90, 3, 3.5, C("#5a3152")); ell(x - 1.5, 86.5, 1.5, 1.8, W[5]); px(x + 2, 92, W[3]);
      curve([x - 6, 81],[x, 78],[x + 5, 81], 1, 1, skin[0]);
    }
    ell(35, 99, 5, 2.5, (x, y) => (x + y) % 2 ? pink : 0); ell(67, 99, 5, 2.5, (x, y) => (x + y) % 2 ? pink : 0);
    ell(51, 99, 5, 3, C("#d4788a")); rect(48, 97, 4, 1, C("#ffb4c0"));
    line(51, 101, 51, 104, 1, K); curve([45,104],[48,108],[51,104], 1, 1, K); curve([51,104],[54,108],[57,104], 1, 1, K);
    for (const [x, y, r] of [[40,72,9],[62,72,9],[51,68,12]]) {
      group(W[0], () => ell(x, y, r, r, ramp([W[2], W[3], W[4], W[5]], lit(x, y, r + 2, r + 2))));
      ring(x, y + 1, r * 0.5, r * 0.35, 0, 1, W[2], 1);
    }
  }, 0);
  function bolt(x, y) {
    group(bz[0], () => group(bz[1], () => poly([[x+9,y],[x+23,y],[x+15,y+13],[x+22,y+13],[x+2,y+36],[x+8,y+20],[x,y+20]], bz[2])));
    poly([[x+10,y+2],[x+16,y+2],[x+8,y+18],[x+4,y+18]], bz[3]);
    line(x + 12, y + 4, x + 6, y + 16, 2, bz[4]); line(x + 11, y + 20, x + 6, y + 29, 1, bz[4]);
    for (const [dx, dy] of [[-4,8],[26,5],[18,27]]) { rect(x + dx, y + dy, 2, 2, bz[2]); px(x + dx, y + dy, bz[4]); }
  }
  function paint(t) {
    const h = Math.round(Math.abs(Math.sin(t * Math.PI / 24)) * 14), tuck = h > 4 ? 5 : 0;
    for (const x of [56, 76, 104, 121]) {
      group(K, () => { rect(x, 117 - h, 9, 23 - tuck, leg[1]); });
      rect(x + 1, 117 - h, 2, 18 - tuck, leg[2]); rect(x + 7, 117 - h, 2, 18 - tuck, leg[0]);
      group(K, () => rect(x - 1, 134 - h - tuck, 11, 7, leg[0]));
      rect(x, 135 - h - tuck, 8, 2, leg[3]); line(x + 4, 137 - h - tuck, x + 4, 140 - h - tuck, 1, K);
    }
    stamp(body, 0, -h);
    stamp(head, 0, -h);
    const a = t % 24;
    if (a < 9) bolt(121, 33 - h);
    if (a < 5 || (a >= 12 && a < 20)) bolt(21, 28 - h);
    if (a >= 7 && a < 15) bolt(81, 20 - h);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return cloud_sheep_spirit_hi;
},
function(){
const baker_bread_peel_hi = (() => {
  // 焼き窯のパン職人　12fps・48コマ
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
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };

  const K = C("#33201c"), wh = pal("8f9ac2 b4bedd d6def2 eef2fc ffffff"), skin = pal("a85f48 d38a68 efb08a fccfa8 ffe4c8"), hair = pal("3a1c14 63301e 8c4a2a b46c3c");
  const red = pal("8a1830 c22a44 ee4c5c ff8a86"), apr = pal("a08a68 c8b48c e6d6ae f8ecca"), pant = pal("23243c 36385a 4c507a 686e9c"), shoe = pal("2a1410 4a2820 724234");
  const wood = pal("6c3a18 9a5a28 c88240 e8a85c fcc880"), crust = pal("6e2c08 a0480c cc7414 eea028 ffc850 ffe49a");
  const man = layer(() => {
    for (const x of [37, 59]) {
      group(K, () => rect(x, 116, 14, 24, ramp(pant, tube(x, x + 14))));
      line(x + 6, 120, x + 5, 138, 1, pant[0]); line(x + 2, 127, x + 9, 129, 1, pant[3]);
    }
    for (const [x, e] of [[31, 0],[57, 5]]) {
      group(K, () => { ell(x + 11 + e, 143, 12, 6, shoe[1]); rect(x + 2, 136, 14, 8, shoe[1]); });
      ell(x + 13 + e, 141, 7, 2, shoe[2]); rect(x, 147, 24 + e, 2, shoe[0]);
    }
    group(K, () => poly([[37,77],[71,77],[81,120],[29,120]], ramp(wh, (x, y) => clamp(1.15 - (x - 40) / 90 - (y - 77) / 130 - Math.max(0, 42 - x) / 20))));
    curve([43,86],[36,104],[37,118], 1, 1, wh[1]); curve([72,92],[70,106],[75,118], 1, 1, wh[1]);
    group(K, () => poly([[41,94],[69,94],[76,128],[35,128]], ramp(apr, (x, y) => clamp(0.95 - (x - 50) / 70 + Math.sin(x * 0.33 + (y - 94) * 0.02) * 0.14))));
    for (let x = 46; x < 72; x += 8) line(x, 105, x + 3, 126, 1, apr[0]);
    group(K, () => rect(42, 98, 28, 4, apr[1])); rect(43, 98, 26, 1, apr[3]);
    group(K, () => { poly([[46,76],[67,76],[57,89]], red[1]); ell(58, 88, 4, 4, red[2]); });
    poly([[48,77],[57,77],[54,83]], red[2]); curve([57,91],[53,96],[52,100], 3, 2, red[0]); curve([60,91],[63,95],[65,99], 3, 2, red[1]);
    group(K, () => ell(54, 60, 18, 19, ramp(skin, lit(58, 56, 24, 26))));
    group(K, () => ell(41, 57, 8, 12, ramp(hair, lit(43, 54, 11, 15))));
    for (let i = 0; i < 5; i++) curve([36, 50 + i * 4],[41, 49 + i * 4],[47, 53 + i * 4], 1, 1, hair[i % 2 ? 3 : 0]);
    rect(40, 40, 30, 8, hair[1]); line(42, 42, 66, 42, 1, hair[3]);
    group(skin[0], () => ell(46, 62, 4, 5.5, skin[2])); curve([47,59],[44,62],[47,65], 1, 1, skin[0]);
    ell(64, 58, 2.5, 3.5, K); px(63, 56, wh[4]); curve([59,52],[64,49],[69,52], 2, 2, hair[1]);
    group(skin[0], () => ell(73, 62, 4, 3.5, skin[3])); px(72, 60, skin[4]); px(73, 60, skin[4]);
    ell(62, 66, 4, 2.5, (x, y) => (x + y) % 2 ? C("#f2887a") : 0);
    curve([56,69],[65,65],[74,70], 5, 2, hair[1]); curve([58,68],[65,66],[72,68], 1, 1, hair[3]);
    curve([61,73],[66,76],[70,72], 1, 1, skin[0]);
    group(K, () => { ell(42, 27, 15, 13, wh[2]); ell(59, 24, 17, 14, wh[2]); ell(72, 31, 11, 11, wh[2]); rect(36, 32, 36, 14, wh[2]); });
    for (const [x, y, r] of [[41,26,12],[58,23,14],[71,30,9]]) ell(x, y, r, r, ramp([wh[2], wh[3], wh[4]], lit(x, y, r + 3, r + 3)));
    curve([55,13],[50,26],[54,40], 2, 1, wh[1]); curve([67,23],[64,30],[65,40], 2, 1, wh[1]); curve([36,26],[41,31],[46,29], 1, 1, wh[1]);
    group(K, () => rect(36, 40, 35, 7, wh[3])); rect(36, 45, 35, 2, wh[1]); rect(38, 41, 24, 1, wh[4]);
    for (const y of [84, 91]) { ell(66, y, 2, 2, C("#e8b040")); px(65, y - 1, crust[5]); }
  }, 0);
  const bread = ramp(crust, lit(118, 84, 30, 25), 0.8);
  function paint(t) {
    const dx = Math.round(4 * Math.sin(t * Math.PI / 24));
    stamp(man);
    group(K, () => line(41, 86, 41 + dx, 110, 11, wh[1]));
    line(39, 87, 39 + dx, 107, 3, wh[2]);
    group(K, () => line(35 + dx, 114, 100 + dx, 105, 7, wood[2]));
    line(36 + dx, 112, 98 + dx, 103, 2, wood[4]); line(36 + dx, 116, 98 + dx, 108, 1, wood[0]);
    group(K, () => { ell(120 + dx, 105, 28, 8, wood[1]); ell(120 + dx, 103, 28, 7, wood[3]); });
    ell(118 + dx, 102, 22, 4, wood[2]); curve([96 + dx, 102],[118 + dx, 95],[142 + dx, 101], 1, 1, wood[4]);
    line(108 + dx, 109, 134 + dx, 108, 1, wood[0]);
    group(C("#4c1c04"), () => ell(120 + dx, 96, 22, 19, (x, y) => y <= 101 ? bread(x - dx, y) : 0));
    for (const x of [106, 117, 129]) {
      curve([x + dx, 91],[x + 2 + dx, 84],[x + 9 + dx, 82], 4, 3, crust[4]);
      curve([x + 1 + dx, 91],[x + 3 + dx, 86],[x + 9 + dx, 84], 2, 1, crust[5]);
      curve([x - 1 + dx, 90],[x + dx, 82],[x + 8 + dx, 80], 1, 1, crust[1]);
    }
    for (let i = 0; i < 24; i++) { const x = 102 + (hash(i, 5) * 36 | 0), y = 84 + (hash(i, 6) * 15 | 0); px(x + dx, y, i % 3 ? crust[1] : crust[5]); }
    rect(100 + dx, 100, 40, 2, crust[0]);
    group(K, () => { line(63, 84, 67, 100, 12, wh[3]); line(67, 100, 81 + dx, 107, 11, wh[3]); });
    curve([61,88],[61,101],[72,104], 2, 2, wh[1]); line(65, 83, 69, 98, 2, wh[4]); line(76 + dx, 101, 78 + dx, 110, 3, wh[1]);
    for (const [x, y] of [[84,107],[43,112]]) {
      group(K, () => ell(x + dx, y, 6.5, 5.5, ramp([skin[1], skin[2], skin[3]], lit(x + dx, y, 8, 7))));
      for (const k of [-2, 1]) line(x + 1 + dx, y + k, x + 6 + dx, y + k, 1, skin[0]);
    }
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 8) % 24) / 24, y = 70 - u * 30, len = 8 + 16 * Math.sin(u * Math.PI), x = 103 + i * 16 + dx;
      group(wh[1], () => {
        for (let j = 0; j < len; j++) {
          const r = 0.8 + 1.4 * Math.sin((j / len) * Math.PI);
          ell(Math.round(x + 4 * Math.sin(j * 0.34 + t * Math.PI / 12 + i)), Math.round(y - j), r, 1, j > len * 0.6 ? wh[3] : wh[4]);
        }
      });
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
return baker_bread_peel_hi;
},
function(){
const pin_location_bounce_hi = (() => {
  // 跳ねる地図ピン印　12fps・36コマ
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

  const K = C("#520c2c"), R = pal("720c34 9c1038 c81a3e ec2e48 ff5258 ff8078 ffb8ac"), wh = C("#ffffff"), wS = pal("9aa6cc c4cee8 e6ecfa ffffff");
  const B = pal("24488c 3466b8 4c8ae0 7cb4fa b4daff");
  function paint(t) {
    const u = ((t + 5) % 18) / 18, h = Math.sin(Math.PI * u) * 17, dy = -Math.round(h), sq = h < 6 ? 3 : 0;
    for (let k = 0; k < 2; k++) {
      const v = ((t + k * 18 + 8) % 36) / 36, rx = 30 + 33 * v, ry = rx * 0.27;
      const w = v < 0.35 ? 5 : v < 0.7 ? 4 : 2;
      ring(82, 133, rx + 1, ry + 1, 0, w + 1, v < 0.6 ? B[2] : B[3]);
      ring(82, 133, rx - 1, ry - 1, 0, w - 1, v < 0.7 ? wh : B[4]);
    }
    ell(82, 133, 27 - h * 0.7, 9 - h * 0.2, ramp([B[0], B[1], B[2], B[3]], (x, y) => clamp(Math.hypot((x - 82) / (28 - h * 0.7), (y - 133) / (10 - h * 0.2))), 1));
    const cy = 60 + dy + sq, rx = 36 + sq, ry = 36 - sq;
    const shade = ramp(R, (x, y) => {
      const a = (x - 82) / 42, b = (y - cy) / 46, n = Math.sqrt(Math.max(0, 1 - a * a - b * b * 0.7));
      return clamp(0.34 - a * 0.42 - b * 0.3 + n * 0.34);
    }, 0.7);
    group(K, () => {
      poly([[82 - rx + 4, cy + 18],[82 + rx - 4, cy + 18],[85, 132 + dy],[80, 132 + dy]], shade);
      ell(82, cy, rx, ry, shade);
    });
    ring(82, cy, rx - 3, ry - 3, 0, 2, (x, y) => (x - 82) - (y - cy) > 24 ? R[4] : 0, 1);
    curve([50, cy + 16],[62, cy + 40],[79, cy + 66], 2, 1, R[4]);
    ell(82, cy + 1, 19, 19, R[0]);
    ell(82, cy + 1, 17, 17, R[1]);
    ell(83, cy + 2, 16, 16, ramp(wS, (x, y) => clamp(((x - 82) + (y - cy)) / 30 + 0.55)));
    ell(81, cy, 11, 11, wh);
    curve([55, cy - 6],[57, cy - 27],[76, cy - 30], 7, 3, R[5]);
    curve([56, cy - 9],[60, cy - 24],[72, cy - 29], 3, 1, R[6]);
    ell(57, cy - 15, 3, 5, wh); ell(54, cy - 3, 2, 2, R[6]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 36);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return pin_location_bounce_hi;
},
function(){
const quokka_smile_hi = (() => {
  // ほほえむクオッカ　12fps・48コマ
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

  const K = C("#361a18"), F = pal("542a18 74401f 96582c b47038 cc8a48 e4a65e f6c482"), cr = pal("c89668 e4b884 f8d4a4 ffe8c4"), pk = pal("d86878 ff94a0 ffc0c0"), wh = C("#ffffff");
  const fur = (cx, cy, rx, ry) => {
    const l = lit(cx, cy, rx, ry);
    return ramp(F, (x, y) => clamp(l(x, y) * 1.02 + 0.1 + (hash(x, (y + x * 2) >> 2) - 0.5) * 0.24), 0.6);
  };
  function tufts(cx, cy, rx, ry, a0, a1, n, c) {
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / (n - 1), x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      line(x, y, x + 3 * Math.cos(a) + 1, y + 3 * Math.sin(a) + 2, 1, c);
    }
  }
  const tail = layer(() => {
    group(K, () => curve([101,126],[143,148],[141,103], 18, 9, F[2]));
    curve([104,121],[136,139],[137,108], 7, 3, F[4]);
    for (let i = 0; i < 26; i++) { const p = bez([101,126],[143,148],[141,103], i / 27); line(p[0] - 2, p[1] + hash(i, 1) * 6 - 3, p[0] + 3, p[1] + hash(i, 1) * 6 - 6, 1, i % 2 ? F[1] : F[5]); }
  }, 0);
  const body = layer(() => {
    for (const [x, d] of [[58, -1],[106, 1]]) {
      group(K, () => ell(x, 141, 18, 8, fur(x, 137, 22, 12)));
      for (const k of [-7, -1, 5]) curve([x + d * 6 + k, 141],[x + d * 9 + k, 144],[x + d * 9 + k, 148], 1, 1, K);
      ell(x - 3, 137, 8, 2, F[5]);
    }
    group(K, () => ell(82, 114, 33, 29, fur(82, 110, 40, 36)));
    ell(82, 121, 21, 20, ramp(cr, lit(79, 114, 28, 27)));
    tufts(82, 121, 20, 19, 0.4, 2.8, 16, cr[2]);
  }, 0);
  const head = layer(() => {
    for (const x of [47, 117]) {
      group(K, () => ell(x, 34, 15, 15, fur(x, 30, 18, 18)));
      ell(x, 36, 9, 9, ramp(pk, (a, b) => clamp((b - 28) / 16)));
      for (let i = -1; i < 2; i++) curve([x + i * 4, 43],[x + i * 5, 39],[x + i * 6, 36], 1, 1, cr[2]);
    }
    group(K, () => ell(82, 65, 43, 35, fur(75, 55, 55, 48)));
    tufts(82, 65, 41, 33, 2.4, 3.7, 14, F[5]); tufts(82, 65, 41, 33, -0.55, 0.75, 14, F[2]);
    ell(82, 79, 28, 19, ramp(cr, lit(78, 72, 36, 26)));
    ell(82, 70, 14, 11, ramp([cr[1], cr[2], cr[3]], lit(79, 66, 17, 15)));
    for (const x of [64, 100]) ell(x, 47, 6, 3, F[5]);
  }, 0);
  function paint(t) {
    const u = t % 24, hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI) * 7) : 0, hy = -hop + (u >= 12 && u < 15 ? 2 : 0);
    stamp(tail, 0, -hop);
    stamp(body, 0, -hop);
    stamp(head, 0, hy);
    for (const x of [64, 100]) {
      if (t >= 38 && t < 42) curve([x - 7, 62 + hy],[x, 54 + hy],[x + 7, 62 + hy], 3, 3, K);
      else {
        ring(x, 59 + hy, 7, 9, 0, 1, F[2]);
        ell(x, 59 + hy, 6, 8, K); ell(x, 62 + hy, 4, 4, C("#6c3420")); ell(x, 58 + hy, 3, 4, K);
        ell(x - 2, 55 + hy, 2, 2.5, wh); ell(x + 2, 63 + hy, 1, 1, wh);
      }
    }
    group(K, () => poly([[75,69 + hy],[90,69 + hy],[85,75 + hy],[80,75 + hy]], C("#4a2830")));
    rect(78, 70 + hy, 5, 1, C("#b08490"));
    line(82, 75 + hy, 82, 79 + hy, 1, K);
    ell(82, 80 + hy, 14, 12, (x, y) => y >= 80 + hy ? K : 0);
    ell(82, 81 + hy, 12, 9, (x, y) => y >= 81 + hy ? C("#7a2434") : 0);
    ell(82, 87 + hy, 7, 3.5, pk[0]); ell(81, 86 + hy, 4, 1.5, pk[1]); line(82, 85 + hy, 82, 89 + hy, 1, C("#a83c50"));
    rect(78, 80 + hy, 4, 3, wh); rect(83, 80 + hy, 4, 3, wh);
    curve([63,76 + hy],[66,81 + hy],[69,80 + hy], 2, 1, K); curve([101,76 + hy],[98,81 + hy],[95,80 + hy], 2, 1, K);
    for (const x of [53, 111]) ell(x, 75 + hy, 7, 3.5, (a, b) => (a + b) % 2 ? pk[1] : 0);
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) curve([82 + d * 17, 74 + hy + i * 3],[82 + d * 32, 71 + hy + i * 4],[82 + d * 46, 72 + hy + i * 6], 1, 1, cr[3]);
    for (const d of [-1, 1]) {
      const x = 82 + d * 13, y = 111 - hop;
      group(K, () => { curve([82 + d * 29, 101 - hop],[82 + d * 27, 116 - hop],[x, y + 2], 11, 9, F[3]); ell(x, y, 8, 9, fur(x - 2, y - 4, 13, 14)); });
      for (const k of [-3, 1, 5]) line(x + k - 1, y + 2, x + k - 2, y + 8, 1, F[0]);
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
return quokka_smile_hi;
},
function(){
const baked_apple_cinnamon_hi = (() => {
  // 焼き林檎のバニラ添え　12fps・48コマ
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

  const K = C("#34101c"), A = pal("540a1c 7c1024 a81e2a ce2e2e e84a32 f87038 ffa250 ffd08a"), top = pal("4a1208 782410 a43c18 cc6420");
  const van = pal("d0ac6c e8cc8c f8e4b0 fff4d4 ffffff"), cin = pal("4a200c 7a3a14 a85a24 cc8240 e8ac68"), pl = pal("8c9ac4 b4c2e2 d8e2f6 eef4ff ffffff"), sauce = pal("a85a08 dc8a14 ffbc40");
  const base = layer(() => {
    group(pl[0], () => ell(82, 134, 63, 18, pl[1]));
    ell(82, 132, 62, 16, ramp([pl[2], pl[3], pl[4]], (x, y) => clamp((y - 118) / 30)));
    ring(82, 131, 55, 13, 0, 1, C("#d8b04a"));
    ell(82, 136, 47, 12, ramp([pl[1], pl[2], pl[3]], (x, y) => clamp((y - 126) / 18)));
    ring(82, 133, 60, 15, 0, 2, pl[4], 1);
    ell(43, 140, 9, 3, sauce[1]); ell(42, 139, 5, 1.5, sauce[2]); ell(120, 143, 11, 3, sauce[0]); ell(119, 142, 7, 2, sauce[1]);
    px(105, 147, sauce[1]); px(108, 146, sauce[2]);
    ell(84, 138, 40, 8, pl[1]);
  }, 0);
  const apple = layer(() => {
    const shade = (x, y) => {
      const u = (x - 74) / 62, v = (y - 96) / 52, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return clamp(0.16 - u * 0.36 - v * 0.34 + n * 0.55 + (noise(x / 5, y / 9) - 0.5) * 0.22);
    };
    group(K, () => { ell(63, 100, 31, 37, ramp(A, shade, 0.8)); ell(101, 100, 31, 37, ramp(A, shade, 0.8)); ell(82, 103, 38, 36, ramp(A, shade, 0.8)); });
    curve([57,76],[44,102],[62,133], 2, 1, A[1]); curve([108,77],[122,102],[104,132], 2, 1, A[0]);
    for (let i = 0; i < 130; i++) {
      const x = 36 + (hash(i, 1) * 92 | 0), y = 80 + (hash(i, 2) * 54 | 0);
      if (T[y * S + x]) px(x, y, hash(i, 3) < 0.55 ? A[6] : A[0]);
    }
    ell(67, 121, 8, 5, A[1]); ell(105, 114, 6, 7, A[1]); ell(67, 120, 4, 2, A[0]);
    group(A[0], () => ell(82, 70, 35, 10, ramp(top, (x, y) => clamp((y - 62) / 18))));
    ell(82, 70, 26, 6, top[0]); ring(82, 70, 31, 8, 0, 1, top[3], 1);
    curve([42,103],[40,80],[61,75], 7, 3, A[6]); curve([43,98],[45,83],[56,78], 3, 1, A[7]);
    ell(43, 112, 3, 5, A[7]); curve([116,118],[124,106],[124,95], 2, 1, A[5]);
  }, 0);
  const stick = layer(() => {
    group(K, () => line(89, 66, 125, 27, 14, cin[2]));
    line(86, 63, 121, 25, 3, cin[3]); line(85, 61, 119, 24, 1, cin[4]); line(93, 68, 128, 30, 3, cin[1]); line(91, 66, 124, 30, 1, cin[0]);
    group(K, () => ell(125, 27, 7.5, 7.5, cin[3]));
    ell(125, 27, 5, 5, cin[1]); ring(124, 28, 3, 3, 0, 1, cin[4]); ell(124, 28, 1, 1, cin[0]);
  }, 0);
  function paint(t) {
    const drip = Math.round(4 + 4 * Math.sin(t * Math.PI / 24));
    stamp(base);
    stamp(apple);
    stamp(stick);
    group(C("#8a5a30"), () => {
      ell(80, 68, 28, 8, van[2]);
      ell(77, 54, 22, 19, ramp(van, lit(72, 46, 30, 28)));
      rect(55, 66, 10, 16 + drip, van[2]); ell(59.5, 82 + drip, 5.5, 5.5, van[2]);
      rect(92, 68, 8, 9 + (8 - drip), van[2]); ell(95.5, 77 + (8 - drip), 4.5, 5.5, van[2]);
    });
    curve([58,56],[76,44],[96,55], 2, 1, van[1]); curve([64,65],[82,55],[99,63], 2, 1, van[1]); curve([64,46],[72,37],[84,37], 4, 2, van[4]);
    curve([55,69],[76,77],[104,68], 1, 1, van[1]);
    rect(57, 68, 3, 11 + drip, van[3]); px(57, 82 + drip, van[4]); px(58, 82 + drip, van[4]); rect(93, 70, 2, 6 + (8 - drip), van[3]);
    for (let i = 0; i < 26; i++) { const x = 64 + (hash(i, 8) * 30 | 0), y = 46 + (hash(i, 9) * 18 | 0); px(x, y, i % 4 ? C("#7a4a24") : sauce[1]); }
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24 + 12) % 48) / 48, y = 56 - u * 21, len = 9 + 17 * Math.sin(u * Math.PI), x = i ? 45 : 27;
      group(pl[0], () => {
        for (let j = 0; j < len; j++) {
          const r = 0.7 + 1.5 * Math.sin(j / len * Math.PI);
          ell(Math.round(x + 5 * Math.sin(j * 0.26 - t * Math.PI / 12 + i * 2)), Math.round(y - j + i * 5), r, 1, j > len * 0.55 ? pl[3] : pl[4]);
        }
      });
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
return baked_apple_cinnamon_hi;
},
function(){
const braided_beard_hi = (() => {
  // 三つ編みひげ　12fps・48コマ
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

  const K = C("#44200c"), H = pal("6e3408 9a520c c27614 e29a20 f8bc34 ffd85c ffea94 fff8cc"), skin = pal("9c5640 c47e5c e4a47c f8c49c ffdcba"), G = pal("6a3c04 a46a08 da9e18 ffcc34 ffec80 fffce0");
  const face = layer(() => {
    group(K, () => ell(82, 47, 44, 31, ramp(skin, lit(76, 40, 60, 46))));
    for (const x of [52, 112]) ell(x, 40, 10, 5, (a, b) => (a + b) % 2 ? C("#f08c74") : 0);
    group(skin[0], () => { ell(82, 36, 13, 13, ramp(skin, lit(79, 31, 17, 17))); ell(69, 42, 7, 6, skin[2]); ell(95, 42, 7, 6, skin[2]); });
    ell(82, 36, 11, 11, ramp(skin, lit(79, 31, 15, 15))); ell(78, 30, 2.5, 3, skin[4]);
    ell(73, 45, 3, 1.5, skin[0]); ell(91, 45, 3, 1.5, skin[0]);
    for (const x of [56, 108]) curve([x - 8, 27],[x, 23],[x + 8, 27], 4, 3, H[2]);
  }, 0);
  const mass = layer(() => {
    group(K, () => poly([[34,46],[130,46],[131,68],[116,95],[100,87],[82,102],[64,87],[48,95],[33,68]], ramp([H[1], H[2], H[3], H[4]], (x, y) => clamp(1.05 - (y - 46) / 62 - Math.abs(x - 72) / 150))));
    for (let i = 0; i < 40; i++) {
      const x = 36 + i * 2.35, len = 82 + hash(i, 3) * 16;
      curve([x, 52],[x + (82 - x) * 0.1 - 6, 70],[x + (82 - x) * 0.3, len], 1, 1, [H[1], H[5], H[2], H[4], H[0]][i % 5]);
    }
  }, 0);
  const stache = layer(() => {
    group(K, () => { curve([80,51],[52,38],[23,69], 19, 4, H[3]); curve([84,51],[112,38],[141,69], 19, 4, H[3]); });
    for (const d of [-1, 1]) {
      curve([82 + 3 * d,47],[82 + 28 * d,38],[82 + 55 * d,65], 6, 2, H[5]);
      curve([82 + 6 * d,45],[82 + 28 * d,37],[82 + 50 * d,56], 2, 1, H[6]);
      curve([82 + 4 * d,54],[82 + 28 * d,46],[82 + 52 * d,69], 3, 1, H[2]);
      curve([82 + 4 * d,59],[82 + 22 * d,54],[82 + 42 * d,65], 2, 1, H[1]);
      curve([82 + 9 * d,50],[82 + 30 * d,44],[82 + 47 * d,62], 1, 1, H[4]);
    }
    line(82, 45, 82, 58, 2, H[1]);
  }, 0);
  function braid(x, y, n, lean, sway) {
    const off = i => Math.round(lean * i + sway * (i / n) * (i / n));
    const ex = x + off(n), ey = y + n * 9.5;
    const tip = [[ex - 7, ey + 4],[ex + 8, ey + 4],[ex + 14 + sway, ey + 23],[ex + 6 + sway, ey + 18],[ex + sway, ey + 26],[ex - 5 + sway, ey + 18],[ex - 13 + sway, ey + 23]];
    group(K, () => poly(tip, H[3]));
    for (let k = -5; k <= 5; k += 2) curve([ex + k * 0.5, ey + 6],[ex + k, ey + 14],[ex + k * 1.8 + sway, ey + 20], 1, 1, [H[1], H[5], H[2], H[6], H[1], H[4]][(k + 5) / 2]);
    for (let i = n - 1; i >= 0; i--) {
      const s = i % 2 ? 1 : -1, cx = x + off(i) + s * 2, cy = Math.round(y + i * 9.5 + 3);
      group(K, () => ell(cx, cy, 10.5, 7.5, ramp([H[1], H[2], H[3], H[4], H[5]], lit(cx - 3, cy - 3, 14, 11))));
      curve([cx - s * 9, cy + 1],[cx, cy + 3],[cx + s * 7, cy - 5], 1, 1, H[1]);
      curve([cx - s * 7, cy + 4],[cx + s * 1, cy + 5],[cx + s * 9, cy - 2], 1, 1, H[2]);
      curve([cx - s * 7, cy - 2],[cx - s, cy - 1],[cx + s * 4, cy - 6], 2, 1, H[6]);
    }
    group(K, () => rect(ex - 9, ey - 3, 19, 10, ramp([G[1], G[2], G[3], G[4], G[3], G[2]], (a, b) => clamp((a - ex + 9) / 18))));
    rect(ex - 9, ey - 3, 19, 2, G[4]); rect(ex - 9, ey + 5, 19, 2, G[1]); rect(ex - 5, ey - 2, 2, 8, G[5]);
    for (const k of [-1, 4]) { ell(ex + k, ey + 1.5, 1.5, 1.5, G[0]); px(ex + k - 1, ey + 1, G[5]); }
  }
  function paint(t) {
    const s = Math.round(8 * Math.sin(t * Math.PI / 24)), s2 = Math.round(6 * Math.sin(t * Math.PI / 24 - 0.9));
    stamp(face);
    braid(50, 82, 3, -1.8, s2);
    braid(114, 82, 3, 1.8, s2);
    stamp(mass);
    braid(82, 88, 4, 0, s);
    ell(82, 61, 11, 3.5, C("#8a2c2c")); rect(76, 60, 11, 1, C("#d8706a"));
    stamp(stache);
    const n = Math.round(7 * Math.max(0, Math.sin(t * Math.PI / 12)));
    if (n > 1) star(125, 40, n, H[7], H[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return braided_beard_hi;
},
function(){
const cold_compress_pack_hi = (() => {
  // 保冷ジェルパック　12fps・48コマ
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
  const ball = (cx, cy, rx, ry, cols) => ell(cx, cy, rx, ry, ramp(cols, lit(cx, cy, rx, ry)));

  const K = C("#1c3a70"), pl = pal("6c9cd4 98c4ec bfe0fa dcf0ff f6fcff"), gel = pal("1c60ac 2a7cc8 3c98de 54b4ee 7cd0f8 aee6ff e4f8ff"), wh = C("#ffffff");
  const pack = layer(() => {
    group(K, () => poly([[32,48],[132,48],[141,57],[141,143],[132,151],[32,151],[23,143],[23,57]], ramp([pl[1], pl[2], pl[3], pl[4]], (x, y) => clamp(1.2 - (x - 23) / 200 - (y - 48) / 140))));
    for (let x = 34; x < 132; x += 6) {
      line(x, 51, x, 59, 2, pl[0]); line(x + 2, 51, x + 2, 59, 1, wh);
      line(x, 141, x, 148, 2, pl[0]); line(x + 2, 141, x + 2, 148, 1, wh);
    }
    group(pl[0], () => poly([[38,62],[126,62],[133,69],[133,131],[126,138],[38,138],[31,131],[31,69]], ramp([gel[0], gel[1], gel[2], gel[3], gel[4]], (x, y) => clamp(1.0 - (x - 31) / 170 - (y - 62) / 110 + (noise(x / 7, y / 7) - 0.5) * 0.35))));
    line(27, 62, 27, 134, 2, wh); line(137, 70, 137, 138, 2, pl[1]);
    curve([35,72],[35,65],[44,65], 2, 2, gel[5]);
  }, 0);
  const flakes = [[43,74,0],[113,122,16],[109,77,30],[50,123,40]];
  function paint(t) {
    stamp(pack);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const x = 42 + i * 17 + (j % 2 ? 5 : -2), y = 72 + j * 18 + Math.round(2 * Math.sin(t * Math.PI / 12 + i * 1.7 + j));
      if (x > 126) continue;
      ell(x + 1, y + 2, 8, 8, gel[0]);
      ball(x, y, 8, 8, [gel[1], gel[2], gel[3], gel[4], gel[5]]);
      ring(x, y, 6, 6, 0, 1, (a, b) => (a - x) + (b - y) > 4 ? gel[5] : 0);
      rect(x - 4, y - 4, 3, 2, gel[6]); px(x - 4, y - 2, gel[6]); px(x - 3, y - 4, wh);
    }
    const c = 96 + (t % 48) * 7;
    for (let y = 64; y < 137; y++) for (let k = 0; k < 11; k++) {
      const x = c - y + k;
      if (x > 33 && x < 131 && k !== 7) px(x, y, k > 7 ? gel[5] : bay(x, y) < 0.55 ? gel[6] : 0);
    }
    for (const [x, y, d] of flakes) {
      const u = (t + d) % 24, r = u < 12 ? Math.round(9 * Math.sin(u / 12 * Math.PI)) : 2;
      group(gel[1], () => {
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3 + Math.PI / 2;
          line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, wh);
          if (r > 5) {
            const mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6;
            for (const s of [-0.9, 0.9]) line(mx, my, mx + Math.cos(a + s) * r * 0.3, my + Math.sin(a + s) * r * 0.3, 1, gel[6]);
          }
        }
        ell(x, y, 1, 1, wh);
      });
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, x = 42 + i * 25 + Math.round(6 * Math.sin(u * 6.28 + i)), y = 38 - u * 19, r = 10 * (1 - u) + 3;
      group(pl[0], () => { ell(x, y, r, r * 0.75, pl[4]); ell(x + r, y + 2, r * 0.7, r * 0.55, pl[3]); ell(x - r * 0.9, y + 2, r * 0.6, r * 0.45, pl[3]); });
      ell(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.35, wh);
      curve([x - r * 0.6, y + r * 0.45],[x, y + r * 0.7],[x + r * 1.2, y + r * 0.4], 1, 1, pl[2]);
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
return cold_compress_pack_hi;
},
function(){
const electric_ice_crusher_hi = (() => {
  // 電動クラッシュ氷機　12fps・48コマ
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
  const lit = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, n = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    return clamp(0.12 - 0.42 * u - 0.52 * v + 0.62 * n);
  };
  const tube = (x0, x1) => x => { const u = clamp((x - x0) / (x1 - x0)); return clamp(1.02 - Math.abs(u - 0.3) * 1.35); };

  const K = C("#18294c"), B = pal("1e5684 2c78aa 3e9cca 5cbce2 84d6f2 b6ecfc e4faff"), st = pal("4e5872 78849e a6b2ca d0daec f8fcff"), red = pal("8c1830 c82a44 f44c60 ff9ca0");
  const ice = pal("5cb0dc 8cd0ee bce8fa e0f6ff ffffff"), gl = pal("8cc4e4 b8e0f4 dcf2fc f4fcff");
  const metal = (x0, x1, cols) => ramp(cols, tube(x0, x1), 0.6);
  const base = layer(() => {
    group(K, () => { rect(27, 137, 113, 14, metal(27, 140, [B[1], B[2], B[3], B[4], B[5]])); });
    rect(27, 137, 113, 2, B[6]); rect(27, 148, 113, 3, B[0]); line(29, 143, 137, 143, 1, B[1]);
    for (const x of [36, 126]) rect(x, 152, 8, 2, K);
    group(K, () => rect(111, 86, 26, 51, metal(111, 137, [B[0], B[1], B[2], B[3], B[4]])));
    line(117, 90, 117, 133, 3, B[5]); line(132, 90, 132, 133, 2, B[1]);
  }, 0);
  const head = layer(() => {
    group(K, () => poly([[38,27],[105,27],[97,55],[46,55]], ramp(gl, (x, y) => clamp(1.1 - (x - 38) / 90 + (bay(x, y) - 0.5) * 0.1))));
    poly([[88,29],[103,29],[95,53],[83,53]], gl[0]);
    line(43, 31, 50, 52, 3, gl[3]); line(52, 31, 56, 46, 1, gl[3]);
    group(K, () => rect(33, 22, 77, 8, metal(33, 110, [B[2], B[3], B[4], B[5], B[6]])));
    rect(34, 23, 70, 2, B[6]); rect(34, 28, 75, 2, B[2]);
    group(K, () => poly([[35,55],[122,55],[139,68],[139,90],[27,90],[27,61]], ramp(B, (x, y) => clamp(0.96 - Math.abs(x - 62) / 160 - (y - 55) / 90))));
    poly([[122,55],[139,68],[139,90],[122,90]], ramp([B[0], B[1], B[2]], (x, y) => clamp(1 - (y - 55) / 36)));
    rect(27, 79, 112, 3, B[1]); rect(27, 82, 112, 1, B[5]); rect(27, 87, 112, 3, B[0]);
    curve([31,66],[33,58],[48,58], 2, 2, B[6]); line(52, 58, 92, 58, 2, B[6]); line(96, 58, 100, 58, 2, B[6]);
    group(K, () => rect(54, 91, 30, 8, metal(54, 84, [st[0], st[1], st[2], st[3], st[4]])));
    ell(69, 72, 19, 19, K); ell(69, 72, 17, 17, ramp(st, (x, y) => clamp(0.5 - (x - 69 + y - 72) / 36))); ell(69, 72, 14, 14, K);
    ell(69, 72, 13, 13, ramp([C("#1c2c52"), C("#2c4272"), C("#3c5890")], lit(69, 72, 14, 14)));
    group(K, () => ell(111, 72, 10, 10, ramp(red, lit(108, 68, 14, 14)))); ell(107, 68, 2.5, 2, red[3]); px(106, 67, st[4]);
    for (let x = 36; x < 48; x += 4) { line(x, 66, x, 75, 2, B[1]); line(x + 2, 66, x + 2, 75, 1, B[5]); }
  }, 0);
  function cubeAt(x, y) {
    group(ice[0], () => poly([[x, y + 4],[x + 5, y],[x + 18, y],[x + 18, y + 13],[x + 13, y + 18],[x, y + 18]], ice[2]));
    poly([[x + 1, y + 4],[x + 6, y],[x + 17, y],[x + 12, y + 4]], ice[3]);
    poly([[x + 13, y + 5],[x + 18, y + 1],[x + 18, y + 12],[x + 13, y + 17]], ice[1]);
    rect(x + 2, y + 6, 8, 9, ice[3]); rect(x + 2, y + 6, 3, 3, ice[4]); line(x + 7, y + 14, x + 10, y + 10, 1, ice[1]);
    line(x + 1, y + 4, x + 12, y + 4, 1, ice[4]);
  }
  function paint(t) {
    const sh = [0, 2, 0, -2][t % 4], c = t % 24, h = 6 + Math.floor((t % 48) / 48 * 21);
    stamp(base);
    stamp(head, sh, 0);
    cubeAt(47 + sh, 36); cubeAt(75 + sh, 34);
    if (c < 12) cubeAt(61 + sh, 9 + c * 2);
    rect(34 + sh, 23, 72, 3, B[6]); rect(34 + sh, 28, 75, 2, B[2]);
    const a = t * Math.PI / 8;
    for (let k = 0; k < 4; k++) {
      const q = a + k * Math.PI / 2;
      poly([[69 + sh, 72],[69 + sh + 12 * Math.cos(q), 72 + 12 * Math.sin(q)],[69 + sh + 9 * Math.cos(q + 0.85), 72 + 9 * Math.sin(q + 0.85)]], st[3]);
      line(69 + sh, 72, 69 + sh + 11 * Math.cos(q), 72 + 11 * Math.sin(q), 1, st[4]);
    }
    ell(69 + sh, 72, 3.5, 3.5, st[2]); px(68 + sh, 71, st[4]);
    for (let x = 41; x <= 99; x++) {
      const hh = Math.round(h * (1 - Math.pow((x - 70) / 30, 2)) + hash(x >> 2, 3) * 4);
      for (let y = 137 - hh; y < 137; y++) {
        const v = hash((x + (y >> 1)) >> 2, y >> 2);
        px(x, y, v < 0.18 ? ice[1] : v < 0.45 ? ice[2] : v < 0.75 ? ice[3] : v < 0.9 ? ice[4] : ice[0]);
      }
      px(x, 137 - hh - 1, ice[0]);
    }
    for (let i = 0; i < 5; i++) { const x = 52 + i * 9, y = 134 - Math.round(h * 0.5 * (1 - Math.abs(i - 2) / 3)); if ((t + i * 7) % 16 < 5) { rect(x, y - 1, 1, 3, ice[4]); rect(x - 1, y, 3, 1, ice[4]); } }
    for (let i = 0; i < 9; i++) {
      const u = ((t * 2 + i * 4) % 16) / 16, x = 59 + (i * 7) % 20, y = Math.round(100 + u * (32 - h));
      rect(x, y, 4, 4, i % 2 ? ice[1] : ice[2]); rect(x, y, 2, 2, ice[4]);
    }
    for (const x of [33, 101]) {
      group(K, () => { rect(x, 103, 6, 34, gl[2]); rect(x - 2, 100, 10, 4, gl[1]); });
      rect(x + 1, 104, 2, 32, gl[3]); rect(x + 4, 104, 1, 32, gl[0]); rect(x - 1, 101, 8, 1, gl[3]);
    }
    line(42, 111, 42, 128, 2, gl[3]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return electric_ice_crusher_hi;
},
function(){
const table_curling_hi = (() => {
  // 卓上ミニカーリング　12fps・60コマ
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
  function star(x, y, r, c, edge) {
    if (r < 1) return;
    const draw = () => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, c);
    };
    if (edge) group(edge, draw); else draw();
  }

  const K = C("#361a10"), wd = pal("6e3a18 9a5a28 bc7a38 d89a50 ecb86a f8d48c ffe8b0"), bl = pal("14327c 1f50b0 2f74dc 58a0f8"), wh = pal("b8c4e0 e0e8f8 ffffff");
  const red = pal("6c0c24 9c1430 cc2440 f04050 ff7c7c ffbcb0"), gr = pal("545c70 828ca4 b4bed4 e4eaf8"), gold = pal("a86408 ffc820 ffee80");
  const lane = layer(() => {
    group(K, () => {
      poly([[9,104],[47,139],[47,148],[9,113]], wd[0]);
      poly([[47,139],[151,46],[151,55],[47,148]], wd[1]);
      poly([[9,104],[113,9],[151,46],[47,139]], ramp([wd[2], wd[3], wd[4], wd[5]], (x, y) => {
        const across = (x * 0.69 + y * 0.72) / 9, along = (x - y) / 1.4;
        return clamp(0.56 + (hash(Math.floor(across / 1.6), 3) - 0.5) * 0.5 + Math.sin(across * 3.4 + noise(along / 14, across / 2) * 6) * 0.2 + (y < 60 ? 0.1 : 0));
      }, 0.7));
    });
    line(47, 140, 151, 47, 1, wd[4]); line(10, 107, 46, 141, 1, wd[2]);
    for (let k = 1; k < 4; k++) { const x = 9 + 38 * k / 4, y = 104 + 35 * k / 4; line(x, y, x + 103, y - 93, 1, wd[1]); line(x + 1, y + 1, x + 104, y - 92, 1, wd[5]); }
    line(11, 104, 113, 11, 3, wd[6]); line(47, 137, 149, 46, 3, wd[2]);
    for (const [x, y] of [[50,101],[83,61]]) { ring(x, y, 4, 2.5, -0.75, 1, wd[1]); ell(x, y, 1.5, 1, wd[0]); }
    group(bl[0], () => ell(110, 46, 26, 23, ramp([bl[1], bl[2], bl[3]], (x, y) => clamp(0.9 - (x + y - 140) / 60))));
    ell(110, 46, 18, 16, wh[1]); ring(110, 46, 17, 15, 0, 1, wh[2], -1);
    ell(110, 46, 11, 10, ramp([bl[1], bl[2], bl[3]], (x, y) => clamp(0.8 - (x + y - 148) / 30)));
    ell(110, 46, 4, 4, red[3]); px(108, 44, red[5]); ring(110, 46, 27, 24, 0, 1, wd[6], 1);
  }, 0);
  function paint(t) {
    const tt = (t + 36) % 60;
    const e = tt < 30 ? 1 - Math.pow(1 - tt / 30, 3) : tt < 50 ? 1 : 1 - (tt - 50) / 10;
    const x = Math.round(40 + 70 * e), y = Math.round(111 - 65 * e);
    stamp(lane);
    if (tt > 1 && tt < 20) for (let i = 0; i < 4; i++) curve([x - 34 - i * 2, y + 16 + i * 5],[x - 24, y + i * 7],[x - 10 - i * 2, y - 10 + i * 8], 1, 3, i % 2 ? wh[2] : wh[0]);
    ell(x + 3, y + 9, 18, 11, wd[1]);
    group(K, () => {
      ell(x, y + 5, 17, 12, ramp(gr, tube(x - 17, x + 17)));
      ell(x, y - 1, 17, 12, ramp(gr, lit(x - 4, y - 6, 24, 18)));
    });
    for (let i = 0; i < 40; i++) { const a = hash(i, 4) * 6.28, r = 0.62 + hash(i, 5) * 0.35; px(x + 16 * r * Math.cos(a), y + 3 + 13 * r * Math.sin(a), i % 2 ? gr[0] : gr[3]); }
    ell(x, y - 2, 13, 9, red[0]);
    ell(x, y - 3, 12, 8, ramp([red[1], red[2], red[3], red[4]], lit(x - 3, y - 6, 16, 11)));
    ell(x - 5, y - 5, 3, 1.5, red[5]);
    group(K, () => { ell(x - 1, y - 4, 4, 2.5, gr[1]); line(x - 1, y - 4, x - 1, y - 12, 4, gr[2]); curve([x - 1, y - 12],[x + 1, y - 16],[x + 11, y - 13], 5, 5, red[3]); });
    curve([x, y - 14],[x + 3, y - 16],[x + 9, y - 14], 1, 1, red[5]); line(x - 2, y - 11, x - 2, y - 6, 1, wh[2]);
    if (tt >= 30 && tt < 46) {
      const r = Math.round(13 * Math.sin((tt - 30) / 16 * Math.PI));
      if (r > 1) { star(x + 22, y - 21, r, wh[2], gold[0]); ell(x + 22, y - 21, r / 5, r / 5, gold[2]); star(x - 27, y + 10, r - 5, gold[1], gold[0]); }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 60);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return table_curling_hi;
},
function(){
const clip_dispenser_hi = (() => {
  // 磁石のクリップ入れ　12fps・48コマ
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

  const K = C("#2a1c38"), navy = pal("182048 263266 364684 4c60a4 7486c4 aebcec"), gl = pal("6aacd4 94cce8 bce4f6 dcf4fc f4fcff"), wh = C("#ffffff"), cap = pal("484c66 6c7290 969cb8 c2c8dc eef2fc");
  const cols = [pal("8c1030 ee3050 ff98a0"), pal("a86c00 ffc418 fff098"), pal("144494 2c84ec 98ccff"), pal("14682c 30b454 a4f0a8"), pal("a82868 ff6cac ffc4dc"), pal("482088 9854e0 d4b0fc"), pal("a44c00 ff8818 ffd090")];
  const clipShape = [[-2,1],[4,1],[6,-1],[4,-3],[-5,-3],[-7,0],[-5,3],[5,3]];
  function clip(cx, cy, a, c) {
    const cs = Math.cos(a) * 2.3, sn = Math.sin(a) * 2.3;
    const p = clipShape.map(([u, v]) => [Math.round(cx + u * cs - v * sn), Math.round(cy + u * sn + v * cs)]);
    group(K, () => { for (let i = 1; i < p.length; i++) line(p[i-1][0], p[i-1][1], p[i][0], p[i][1], 4, c[1]); });
    for (let i = 1; i < p.length; i++) {
      line(p[i-1][0] + 1, p[i-1][1] + 1, p[i][0] + 1, p[i][1] + 1, 1, c[0]);
      line(p[i-1][0] - 1, p[i-1][1] - 1, p[i][0] - 1, p[i][1] - 1, 1, c[2]);
    }
  }
  const jar = layer(() => {
    group(K, () => { ell(82, 137, 45, 14, navy[1]); rect(37, 127, 91, 11, ramp([navy[1], navy[2], navy[3], navy[2], navy[0]], (x) => clamp((x - 37) / 90))); });
    ell(82, 127, 45, 13, ramp([navy[2], navy[3], navy[4]], (x, y) => clamp(1.3 - (x - 40) / 90))); ell(82, 125, 35, 9, navy[1]);
    ring(82, 127, 43, 12, 0, 1, navy[5], 1); curve([44,135],[58,147],[84,148], 2, 2, navy[4]);
    group(gl[0], () => ell(82, 95, 47, 41, (x, y) => {
      if (y > 126) return 0;
      const d = Math.hypot((x - 82) / 47.4, (y - 95) / 41.4);
      const v = d > 0.9 ? 1 : d > 0.78 ? 2 : d > 0.55 ? 3 : 4;
      return gl[bay(x, y) < 0.3 && v > 1 && x + y > 190 ? v - 1 : v];
    }));
    ell(82, 124, 30, 5, gl[1]);
    clip(64, 116, 0.3, cols[2]); clip(98, 117, -0.45, cols[0]); clip(82, 106, 1.9, cols[3]); clip(69, 101, -1.2, cols[1]);
    curve([45,101],[42,72],[68,61], 6, 2, wh); curve([46,110],[46,115],[49,118], 3, 2, wh); curve([113,113],[123,101],[123,88], 2, 1, gl[4]);
    group(K, () => { ell(82, 59, 26, 8, cap[1]); rect(56, 51, 53, 9, ramp(cap, tube(56, 108))); });
    ell(82, 51, 26, 8, ramp([cap[2], cap[3], cap[4]], (x, y) => clamp(1.2 - (x - 56) / 56))); ring(82, 51, 20, 5, 0, 1, cap[1]);
  }, 0);
  const list = [[58,43,-0.7,0],[79,28,1.35,1],[106,31,0.5,2],[113,50,-0.9,3],[64,34,0.45,4],[94,43,-1.45,5],[84,50,0.1,6]];
  function paint(t) {
    stamp(jar);
    list.forEach(([x, y, a, c], i) => {
      const s = Math.sin(t * Math.PI / 8 + i * 1.9) * Math.max(0.25, Math.sin(t * Math.PI / 48 + 0.6));
      clip(x + Math.round(2.4 * s), y, a + 0.28 * s, cols[c]);
    });
    const r = Math.round(9 * Math.max(0, Math.sin(t * Math.PI / 12)));
    if (r > 1) star(134, 27, r, wh, cap[1]);
  }

  return function(frame = 0) {
    out.fill(0);
    T = out;
    paint(frame % 48);
    ctx.putImageData(frameData, 0, 0);
    return canvas;
  };
})();
return clip_dispenser_hi;
}
]);
