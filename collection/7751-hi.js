window.pixelBatch("7751-hi",[
function(){
const electric_heel_buffer_hi = (() => {
  // かかとを滑らかにする電動角質ローラー　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const WHITE = M(["#7d86a8", "#a9b4cf", "#cfd8ea", "#e9eff8", "#f8fbff", "#ffffff"], TX.soft, 1);
  const AQUA = M(["#1d5f86", "#2b8bb4", "#45b3d4", "#76d2e6", "#b0ecf4", "#e2fcff"], TX.soft, 1);
  const BLUE = ["#0f2462", "#183c8f", "#2259c2", "#3a82e4", "#66acf6", "#a8d8ff", "#e6f6ff"].map(C);
  const AX = 0.70, AY = 0.714, CX = 108, CY = 49, HL = 34, R = 20;
  function roller(f) {
    scan(CX - 45, CY - 45, CX + 45, CY + 45, (x, y) => {
      const u = (x - CX) * AX + (y - CY) * AY, v = -(x - CX) * AY + (y - CY) * AX;
      const cap = Math.sqrt(Math.max(0, 1 - (v / R) * (v / R))) * 6;
      if (Math.abs(v) > R || u < -HL - cap || u > HL - 6 + cap) return 0;
      const n = v / R, th = Math.asin(n);
      let t = 0.56 - n * 0.4 + Math.sqrt(1 - n * n) * 0.14 - 0.12;
      const roll = th * R + f * 2;
      const gu = Math.floor((u + 60) / 2), gv = Math.floor(((roll % 24) + 24) % 24 / 2);
      const g = hash(gu, gv);
      if (g > 0.82) t += 0.2; else if (g < 0.16) t -= 0.16;
      if (((roll + u * 0.25) % 12 + 12) % 12 < 1.6) t -= 0.14;
      if (n < -0.5 && n > -0.68) t += 0.3;
      if (u < -HL + 3 && u >= -HL - cap) t -= 0.18;
      if (u > HL - 6) { const d = Math.hypot((u - (HL - 6)) / 6, v / R); t = d < 0.32 ? 0.75 : d < 0.55 ? 0.22 : d < 0.82 ? 0.5 : 0.34; }
      const k = Math.round(t * 6 + (hash(x, y) - 0.5) * 0.35);
      return BLUE[k < 0 ? 0 : k > 6 ? 6 : k];
    });
  }
  function body() {
    const neck = bez([48, 133], [31, 108], [50, 82], [84, 70], 20);
    part(() => tube(neck, 16, 10, WHITE));
    part(() => {
      tube([[80, 72], [88, 76], [93, 83]], 8, 7, WHITE);
      tube([[80, 72], [78, 61], [79, 50], [83, 30]], 9, 6, WHITE);
    });
    part(() => tube(bez([47, 130], [37, 112], [46, 98], [59, 89], 14), 9, 7, AQUA), "#2a5878");
    for (let i = 0; i < 16; i++) {
      const row = Math.floor(i / 2), side = i % 2;
      const x = 40 + side * 7 + Math.max(0, row - 3) * 2.6 - (row < 2 ? 0 : 1), y = 125 - row * 5 - side * 2;
      if (row < 6) { px(x, y, "#1d5f86"); px(x + 1, y, "#1d5f86"); px(x, y + 1, "#b0ecf4"); px(x + 1, y + 1, "#b0ecf4"); }
    }
    path(bez([35, 126], [29, 108], [44, 89], [68, 76], 16), "#ffffff", 2);
    part(() => ell(63, 81, 8, 8, AQUA), "#2a5878");
    part(() => ell(63, 81, 5, 5, WHITE), "#4a7898");
    path([[63, 77], [63, 81]], "#2b8bb4", 2);
    path([[60, 80], [59, 83], [61, 85], [65, 85], [67, 83], [66, 80]], "#2b8bb4");
    part(() => ell(50, 136, 12, 7, AQUA, -0.5), "#2a5878");
    ell(50, 138, 3, 2, "#1b3a58");
  }
  function scene(f, t) {
    cached("body", body, null);
    part(() => roller(f), "#0d1438");
    part(() => tube([[83, 24], [86, 22], [90, 25]], 5, 5, AQUA), "#2a5878");
    part(() => ell(134, 75, 6, 6, AQUA), "#2a5878");
    ell(134, 75, 2, 2, "#e2fcff");
    const sweep = -28 + (f % 24) * 2.4;
    if (sweep < 26) for (let i = -9; i <= -3; i += 1) px(CX + AX * (sweep + i * 0.3) - AY * i, CY + AY * (sweep + i * 0.3) + AX * i, "#ffffff");
    for (let k = 0; k < 3; k++) {
      const a = 0.2 + ((f + k * 4) % 12) / 12 * 0.5;
      for (let s = 0; s < 8; s++) px(CX + Math.cos(-1.5 + a + s * 0.06) * (39 + k * 3), CY + Math.sin(-1.5 + a + s * 0.06) * (39 + k * 3), s < 4 ? "#76d2e6" : "#b0ecf4");
    }
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16) % 24) / 24;
      const x = 120 + hash(i, 2) * 8 + p * (14 + hash(i, 5) * 12), y = 71 + hash(i, 7) * 6 + p * p * 38 - p * 8;
      if (p < 0.85) { px(x, y, "#f4e2cc"); px(x + 1, y, "#d8b89a"); if (p < 0.4) px(x, y + 1, "#d8b89a"); }
    }
    twinkle(f, 2, 132, 32, "#8fe4ff", 6);
    twinkle(f, 18, 96, 27, "#8fe4ff", 4);
    twinkle(f, 32, 140, 58, "#8fe4ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_heel_buffer_hi;
},
function(){
const eyelet_punch_pliers_hi = (() => {
  // 穴に金属ハトメを打ち込むハトメパンチ　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const STEEL = M(["#3d4260", "#636b8c", "#8e98b6", "#bcc6da", "#e2e9f4", "#ffffff"], TX.metal, 1);
  const GRIP = M(["#0f1d52", "#172f80", "#2148b4", "#316ae0", "#5a93f4", "#9cc4ff"], TX.soft, 1);
  const GOLD = M(["#6e3f0c", "#a86a12", "#dc9e24", "#f8cc4a", "#ffec94", "#fffbe0"], null, 1);
  const LEATHER = M(["#4a2414", "#6e381c", "#955228", "#bc7238", "#dc9a58"], TX.speck);
  const PX = 90, PY = 68, UX = 0.707, UY = -0.707;
  function at(s, n, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const s2 = s * ca - n * sa, n2 = s * sa + n * ca;
    return [PX + UX * s2 - UY * n2, PY + UY * s2 + UX * n2];
  }
  function half(side, a) {
    const q = (s, n) => at(s, n * side, -a * side);
    part(() => tube([q(-4, -1), q(-20, 7), q(-38, 11)], 7.5, 5.5, STEEL), "#1c1c38");
    part(() => tube([q(-32, 10), q(-52, 15), q(-72, 15), q(-87, 9)], 7.5, 7, GRIP), "#0c1030", true);
    for (let i = 0; i < 9; i++) {
      const s = -48 - i * 4, n = 15 - Math.pow((s + 62) / 30, 2) * 4;
      const a0 = q(s, n - 5), a1 = q(s - 2, n + 4);
      line(a0[0], a0[1], a1[0], a1[1], "#10225e");
      line(a0[0] + 1, a0[1] + 1, a1[0] + 1, a1[1] + 1, "#5a93f4");
    }
    path([q(-36, 6), q(-54, 10.5), q(-72, 10.5), q(-82, 7)], "#b8d6ff");
    part(() => {
      const t = q(-34, 4.5), u = q(-34, 16);
      line(t[0], t[1], u[0], u[1], "#dc9e24", 3);
    }, "#1c1c38");
    part(() => poly([q(-9, -8), q(8, -9), q(20, 0), q(34, 2), q(46, 3), q(50, 9), q(46, 15), q(36, 15), q(30, 9), q(14, 12), q(2, 9), q(-9, 6)], STEEL), "#1c1c38", true);
    const h0 = q(6, -5), h1 = q(22, 5), h2 = q(40, 6);
    path([h0, h1, h2], "#ffffff");
    const k = q(17, 6);
    ell(k[0], k[1], 2, 2, "#3d4260");
    px(k[0] - 1, k[1] - 1, "#e2e9f4");
  }
  function ring(x, y, rx, ry) {
    part(() => scan(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (X, Y) => {
      const u = (X - x) / rx, v = (Y - y) / ry, d = Math.sqrt(u * u + v * v);
      if (d > 1.05 || d < 0.46) return 0;
      return tone(GOLD, 0.6 - u * 0.24 - v * 0.34 + (d < 0.66 ? (v > 0 ? 0.22 : -0.3) : 0), X, Y);
    }), "#4c2808");
  }
  function scene(f) {
    const sq = ease(f, 6, 15) - ease(f, 30, 42);
    const a = 0.19 - 0.135 * sq;
    part(() => poly([[108, 24], [142, 56], [150, 49], [151, 42], [123, 15], [116, 16]], LEATHER), "#2c1408");
    for (let i = 0; i < 7; i++) { px(115 + i * 5, 24 + i * 5, "#f4cc8c"); px(116 + i * 5, 25 + i * 5, "#f4cc8c"); }
    ring(138, 46, 5, 5);
    half(1, a);
    half(-1, a);
    part(() => ell(PX, PY, 8, 8, STEEL), "#1c1c38");
    ell(PX, PY, 4, 4, "#636b8c");
    line(PX - 2, PY - 2, PX + 2, PY + 2, "#e2e9f4", 2);
    const tip = at(44, 0, 0);
    ring(tip[0], tip[1], 8, 8);
    const s1 = at(-24, 0, 0);
    if (a > 0.1) path([[s1[0] - 9, s1[1] - 4], [s1[0] - 2, s1[1] - 1], [s1[0] - 4, s1[1] + 4], [s1[0] + 4, s1[1] + 8]], "#8e98b6", 2);
    ring(118, 116, 11, 7);
    ring(138, 133, 11, 7);
    ring(106, 140, 9, 6);
    if (f >= 15 && f < 30) {
      const p = (f - 15) / 15;
      for (let i = 0; i < 8; i++) {
        const ang = i * TAU / 8 + 0.4, r = 11 + p * 10;
        if (p < 0.6) line(tip[0] + Math.cos(ang) * r, tip[1] + Math.sin(ang) * r, tip[0] + Math.cos(ang) * (r + 4), tip[1] + Math.sin(ang) * (r + 4), "#ffd84a", 2);
      }
    }
    twinkle(f, 16, tip[0] - 5, tip[1] - 6, "#ffe66d", 8);
    twinkle(f, 24, 112, 112, "#ffe66d", 5);
    twinkle(f, 40, 142, 129, "#ffe66d", 5);
    twinkle(f, 2, 135, 43, "#ffe66d", 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eyelet_punch_pliers_hi;
},
function(){
const moroccan_octagonal_table_hi = (() => {
  // 螺鈿象嵌が輝く八角形のモロッコ小机　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const WALNUT = M(["#2a0f0a", "#47190e", "#642812", "#86401c", "#a85c2a", "#cc8240"], TX.wood);
  const SIDE = M(["#220c0a", "#3a150c", "#552210", "#743418", "#954a22", "#b86a32"], TX.grain);
  const BRASS = M(["#6a3c0e", "#a26c18", "#d49c30", "#f4cc58", "#fff0a8"]);
  const PEARL = ["#fffdf6", "#ffd8ee", "#d2c8ff", "#c4eeff", "#cdfce0", "#fff4bc"];
  const PEARLD = ["#c8c0d8", "#d890bc", "#9486d4", "#78b8dc", "#84ccaa", "#d8bc72"];
  const CX = 82, CY = 52, RX = 71, RY = 33;
  const V = [];
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 8 + i * Math.PI / 4;
    V.push([CX + Math.cos(a) * RX, CY + Math.sin(a) * RY]);
  }
  function face(p, q, shade, H) {
    part(() => scan(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]) + H, (x, y) => {
      const u = (x - p[0]) / (q[0] - p[0]);
      if (u < 0 || u > 1) return 0;
      const v = y - (p[1] + (q[1] - p[1]) * u);
      if (v < 0 || v > H) return 0;
      const w = Math.abs(q[0] - p[0]), dx = Math.abs(u - 0.5) * w, hw = w / 2 - 6;
      let t = shade;
      if (dx < hw && hw > 3) {
        const k = dx / hw;
        const arch = 27 + k * k * 14 - Math.max(0, 1 - k * 3.2) * 7 + Math.sin(k * 9) * 1.1;
        const flare = v > arch + 20 ? (v - arch - 20) * 0.12 : 0;
        if (v > arch && dx < hw - flare) return 0;
        if (v > arch - 2) return tone(BRASS, shade + 0.15, x, y);
        if (v > arch - 4) t -= 0.25;
      }
      if (v < 3) t += 0.3;
      else if (v < 5) t -= 0.25;
      else if (v > H - 4) t -= 0.18;
      if (dx > w / 2 - 2) t += u < 0.5 ? 0.2 : -0.2;
      return tone(SIDE, t, x, y);
    }), "#1c0808");
  }
  function inlay(p, q, H) {
    const w = q[0] - p[0], n = Math.max(2, Math.floor(Math.abs(w) / 10));
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = Math.round(p[0] + w * u), y = Math.round(p[1] + (q[1] - p[1]) * u + 11);
      const c = (i + Math.round(x / 20)) % 6;
      for (let j = -3; j <= 3; j++) for (let k = -3; k <= 3; k++) {
        const d = Math.abs(k) + Math.abs(j);
        if (d <= 3) px(x + k, y + j, d === 3 ? "#2a0f0a" : k + j < 0 ? PEARL[c] : PEARLD[c]);
      }
    }
    for (const u of [2 / Math.abs(w) + 0.02, 1 - 2 / Math.abs(w) - 0.02]) {
      const x = p[0] + w * u, y = p[1] + (q[1] - p[1]) * u;
      for (let j = 22; j < H - 8; j += 7) { px(x, y + j, "#fffdf6"); px(x + 1, y + j, "#c4eeff"); px(x, y + j + 1, "#d2c8ff"); }
    }
  }
  function under() {
    part(() => { tube([[V[6][0], V[6][1] + 22], [V[6][0], 130]], 4, 3, SIDE); tube([[V[5][0], V[5][1] + 22], [V[5][0], 130]], 4, 3, SIDE); }, "#1c0808");
    face(V[4], V[3], 0.72, 84);
    face(V[3], V[2], 0.56, 84);
    face(V[2], V[1], 0.42, 84);
    face(V[1], V[0], 0.26, 84);
    inlay(V[4], V[3], 84); inlay(V[3], V[2], 84); inlay(V[2], V[1], 84); inlay(V[1], V[0], 84);
    part(() => poly(V.map(p => [p[0], p[1] + 5]), BRASS), "#1c0808");
  }
  function top(f) {
    scan(CX - RX, CY - RY, CX + RX, CY + RY, (x, y) => {
      if (!inside(V, x + 0.01, y + 0.02)) return 0;
      const u = (x - CX) / RX, v = (y - CY) / RY;
      const au = Math.abs(u), av = Math.abs(v);
      const o = Math.max(au, av, (au + av) * 0.7071) / 0.924;
      const r = Math.hypot(u, v), a = Math.atan2(v, u);
      const sweep = ((x + y * 1.4 - f * 6) % 144 + 144) % 144;
      const glow = sweep < 9;
      function pearl(k, edge) {
        const c = ((k + Math.floor(f / 4)) % 6 + 6) % 6;
        if (glow) return C(sweep < 4 ? "#ffffff" : PEARL[c]);
        return C(edge || hash(x >> 1, y >> 1) < 0.25 ? PEARLD[c] : PEARL[c]);
      }
      if (o > 0.955) return tone(BRASS, 0.62 - v * 0.3 - u * 0.15, x, y);
      if (o > 0.91) return C("#2a0f0a");
      if (o > 0.775) {
        const k = (a + Math.PI) / TAU * 24, fr = k - Math.floor(k);
        const d = Math.abs(fr - 0.5) * 2 + Math.abs(o - 0.842) / 0.062;
        if (d < 1) return pearl(Math.floor(k), d > 0.68);
        return tone(WALNUT, 0.45 - v * 0.15, x, y);
      }
      if (o > 0.745) return tone(BRASS, 0.55 - v * 0.3, x, y);
      const seg = a / (Math.PI / 4), frac = Math.abs(seg - Math.round(seg)) * 2;
      const outer = 0.70 - frac * 0.3;
      if (r < outer) {
        const idx = Math.round(seg) + 8;
        if (r < 0.14) return r < 0.07 ? tone(BRASS, 0.75 - v * 2, x, y) : C("#47190e");
        if (r < 0.19) return tone(BRASS, 0.5, x, y);
        if (r < 0.35) {
          const k2 = Math.floor((a + Math.PI) / (Math.PI / 8) + 0.5);
          return pearl(k2 * 2 + 1, frac > 0.9 || r > 0.32);
        }
        if (r < 0.39) return C("#1c6a78");
        const left = seg - Math.round(seg) < 0;
        return pearl(idx + (left ? 0 : 3), r > outer - 0.035 || frac < 0.05 || !left);
      }
      if (r < outer + 0.05) return tone(BRASS, 0.6 - v * 0.3, x, y);
      const k3 = seg + 0.5, frac2 = Math.abs(k3 - Math.round(k3)) * 2;
      if (frac2 * 0.16 + Math.abs(r - 0.62) * 1.7 < 0.13) return pearl(Math.round(k3) + 2, false);
      return tone(WALNUT, 0.52 - v * 0.2 - u * 0.12, x, y);
    });
  }
  function scene(f) {
    cached("under", under, null);
    cached("top" + (f % 24), () => part(() => top(f % 24), "#1c0808"), null);
    for (let i = 0; i < 8; i++) if (i < 5) line(V[i][0], V[i][1], V[(i + 1) % 8][0], V[(i + 1) % 8][1], "#fff0a8");
    twinkle(f, 3, 52, 40, "#c4eeff", 6);
    twinkle(f, 15, 118, 58, "#ffd8ee", 5);
    twinkle(f, 27, 82, 30, "#cdfce0", 6);
    twinkle(f, 39, 62, 66, "#fff4bc", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moroccan_octagonal_table_hi;
},
function(){
const tape_echo_unit_hi = (() => {
  // 磁気テープが輪になって回るエコー機器　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const BLACK = M(["#0c0a16", "#181624", "#262436", "#38364c", "#504e68", "#747290"], TX.speck);
  const SILVER = M(["#545a74", "#7c849e", "#a6aec4", "#cad2e0", "#e8eef6", "#ffffff"], TX.metal, 1);
  const CREAM = M(["#8a7a68", "#b8a88e", "#dccfb4", "#f4ead2", "#fffaea"], null, 1);
  const TAPE = "#8a4e24", TAPEL = "#c88648";
  const WHEELS = [[42, 56, 17], [82, 46, 8], [120, 56, 17], [102, 76, 7], [62, 76, 7]];
  const TP = [];
  (function () {
    const arc = (w, a0, a1) => { for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; TP.push([w[0] + Math.cos(a) * (w[2] + 1), w[1] + Math.sin(a) * (w[2] + 1)]); } };
    arc(WHEELS[0], Math.PI * 0.75, Math.PI * 1.6);
    arc(WHEELS[1], Math.PI * 1.25, Math.PI * 1.75);
    arc(WHEELS[2], Math.PI * 1.4, Math.PI * 2.25);
    arc(WHEELS[3], Math.PI * 0.2, Math.PI * 0.6);
    arc(WHEELS[4], Math.PI * 0.4, Math.PI * 0.8);
    TP.push(TP[0]);
  })();
  function knob(x, y, ang) {
    part(() => ell(x, y, 9, 9, SILVER), "#1a1830", true);
    part(() => ell(x, y, 6, 6, BLACK), "#1a1830");
    line(x, y, x + Math.cos(ang) * 5, y + Math.sin(ang) * 5, "#ffffff", 2);
    for (let i = 0; i < 7; i++) { const a = Math.PI * 0.75 + i * Math.PI * 0.25; px(x + Math.cos(a) * 11.5, y + Math.sin(a) * 11.5, "#545a74"); }
  }
  function box() {
    part(() => { rr(20, 137, 20, 9, 3, BLACK); rr(124, 137, 20, 9, 3, BLACK); }, "#05040c");
    part(() => poly([[18, 22], [146, 22], [153, 32], [11, 32]], BLACK), "#05040c");
    part(() => rr(11, 30, 143, 109, 7, BLACK), "#05040c");
    for (let x = 22; x < 144; x += 5) line(x, 25, x + 1, 29, "#0c0a16", 2);
    part(() => rr(17, 33, 131, 56, 6, SILVER), "#05040c");
    part(() => rr(20, 36, 125, 50, 4, M(["#0a0814", "#141222", "#201e32", "#2c2a42"]), (x, y) => 0.75 - (y - 36) / 60), "#05040c");
    part(() => rr(13, 93, 139, 42, 4, SILVER), "#3a3e58");
    for (const [x, y] of [[17, 97], [147, 97], [17, 130], [147, 130]]) { ell(x, y, 2, 2, "#545a74"); px(x - 1, y - 1, "#ffffff"); }
    knob(34, 112, 3.9);
    knob(59, 112, 4.9);
    knob(84, 112, 5.6);
    part(() => rr(100, 99, 32, 22, 3, CREAM), "#1a1830", true);
    for (let i = 0; i <= 8; i++) {
      const a = -2.45 + i * 0.22;
      line(116 + Math.cos(a) * 14, 119 + Math.sin(a) * 14, 116 + Math.cos(a) * 17, 119 + Math.sin(a) * 17, i > 5 ? "#d8342c" : "#4a3a30");
    }
    ell(116, 119, 3, 2, "#181624");
    for (let x = 24; x <= 94; x += 10) { rr(x, 126, 7, 5, 1, BLACK); px(x + 1, 127, "#cad2e0"); }
    for (let x = 102; x < 132; x += 4) { line(x, 126, x, 131, "#545a74", 2); line(x + 2, 126, x + 2, 131, "#ffffff"); }
  }
  function wheel(i, f) {
    const [x, y, r] = WHEELS[i];
    const big = r > 10;
    part(() => ell(x, y, r, r, big ? SILVER : CREAM), "#05040c", true);
    const a = f * TAU / 48 * (big ? 2 : 4);
    if (big) {
      ell(x, y, r - 4, r - 4, "#3a3e58");
      part(() => ell(x, y, r - 5, r - 5, CREAM), null);
      for (let k = 0; k < 3; k++) {
        const b = a + k * TAU / 3;
        ell(x + Math.cos(b) * 7, y + Math.sin(b) * 7, 3, 3, "#201e32");
        px(x + Math.cos(b) * 7 + 1, y + Math.sin(b) * 7 + 3, "#ffffff");
      }
    } else {
      for (let k = 0; k < 3; k++) { const b = a + k * TAU / 3; line(x, y, x + Math.cos(b) * (r - 2), y + Math.sin(b) * (r - 2), "#8a7a68", 2); }
    }
    part(() => ell(x, y, big ? 3.5 : 2, big ? 3.5 : 2, SILVER), "#181624");
  }
  function scene(f, t) {
    cached("box", box, null);
    for (let i = 0; i < 5; i++) wheel(i, f);
    path(TP, TAPE, 3);
    let d = 0;
    const off = f % 12;
    for (let i = 1; i < TP.length; i++) {
      const p = TP[i - 1], q = TP[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let s = 0; s < l; s++) {
        const m = ((d + s - off) % 12 + 12) % 12;
        if (m < 5) px(p[0] + (q[0] - p[0]) * s / l, p[1] + (q[1] - p[1]) * s / l - 1, m < 2 ? "#f4c080" : TAPEL);
      }
      d += l;
    }
    part(() => rr(73, 70, 18, 15, 2, SILVER), "#05040c", true);
    rr(78, 70, 8, 5, 1, "#38364c");
    px(81, 79, "#d8342c"); px(82, 79, "#d8342c"); px(81, 80, "#8a1c20"); px(82, 80, "#8a1c20");
    for (let i = 0; i < 16; i++) { px(25 + i, 62 - i * 1.5, "#504e68"); px(130 + i * 0.7, 84 - i * 1.5, "#504e68"); }
    const a = -1.95 + Math.sin(t * 4) * 0.34 + Math.sin(t * 7) * 0.2;
    line(116, 119, 116 + Math.cos(a) * 16, 119 + Math.sin(a) * 16, "#181624");
    const pulse = 0.5 + 0.5 * Math.sin(t * 3);
    part(() => ell(141, 110, 6, 6, SILVER), "#1a1830");
    ell(141, 110, 4, 4, pulse > 0.66 ? "#6cff8c" : pulse > 0.33 ? "#30d060" : "#1c8444");
    px(140, 108, "#ffffff"); px(139, 109, pulse > 0.33 ? "#d8ffe0" : "#6cd08c");
    if (pulse > 0.6) for (let i = 0; i < 8; i++) { const b = i * TAU / 8; line(141 + Math.cos(b) * 8, 110 + Math.sin(b) * 8, 141 + Math.cos(b) * (8 + (pulse - 0.6) * 8), 110 + Math.sin(b) * (8 + (pulse - 0.6) * 8), "#3cdc6c"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tape_echo_unit_hi;
},
function(){
const catalase_potato_foam_hi = (() => {
  // じゃがいも片から酸素の泡が昇る酵素実験　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const WOOD = M(["#4a2410", "#6e3a18", "#985624", "#c07834", "#e09c50", "#f4c078"], TX.wood);
  const POTATO = M(["#8a5a14", "#b8841c", "#dcac2c", "#f4d048", "#ffe878", "#fff6b4"], TX.speck);
  const FOAM = M(["#9aa6cc", "#bcc8e4", "#dce4f4", "#f4f8ff", "#ffffff"], null, 1);
  const L = 58, R = 106;
  function tubeShape(x, y) {
    if (x < L || x > R || y < 30) return false;
    if (y <= 116) return true;
    const dx = x - 82, dy = y - 116;
    return dx * dx + dy * dy <= 24.4 * 24.4;
  }
  function glass() {
    part(() => scan(L, 30, R, 141, (x, y) => {
      if (!tubeShape(x, y)) return 0;
      const u = (x - 82) / 24;
      const wall = !tubeShape(x - 3, y) || !tubeShape(x + 3, y) || (y > 110 && !tubeShape(x, y + 3));
      if (y < 62) return C(wall ? (u < 0 ? "#bcd8f0" : "#84acd4") : u < -0.5 ? "#e4f2fc" : u > 0.6 ? "#c4dcf0" : "#d6eaf8");
      const deep = (y - 62) / 80 + u * 0.18 + (hash(x, y) - 0.5) * 0.1;
      if (wall) return C(u < 0 ? "#8cc8ec" : "#4c8cc4");
      return C(deep < 0.2 ? "#c4eafc" : deep < 0.5 ? "#a8dcf6" : deep < 0.8 ? "#8ecaee" : "#74b4e0");
    }), "#2c4c7c");
  }
  function stand() {
    part(() => { rr(34, 62, 10, 86, 3, WOOD); rr(120, 62, 10, 86, 3, WOOD); }, "#2a1206");
    part(() => rr(20, 140, 124, 13, 4, WOOD), "#2a1206");
    part(() => ell(82, 141, 22, 4, M(["#4a2410", "#6e3a18", "#985624"])), "#2a1206");
  }
  function scene(f, t) {
    cached("stand", stand, null);
    cached("glass", glass, null);
    part(() => poly([[66, 132], [68, 122], [77, 117], [90, 119], [99, 126], [96, 134], [86, 139], [74, 138]], POTATO), "#6a400c");
    path([[68, 123], [77, 118], [89, 120]], "#fff6b4");
    path([[70, 136], [82, 138], [94, 132]], "#a86c28", 2);
    for (const [x, y] of [[74, 128], [84, 124], [90, 131], [80, 133]]) { px(x, y, "#a8741c"); px(x + 1, y, "#fff6b4"); }
    for (let i = 0; i < 34; i++) {
      const sp = 1 + (i % 3);
      const p = ((f * sp / 48) + hash(i, 4)) % 1;
      const y = 128 - p * 64;
      const x = 82 + (hash(i, 8) - 0.5) * (22 + p * 16) + Math.sin(p * 9 + i) * 2.5;
      const r = 1 + (i % 4) * 0.7 + p * 1.2;
      ell(x, y, r, r, "#ffffff");
      if (r > 1.6) { ell(x + 0.5, y + 0.5, r - 1.2, r - 1.2, "#b4def8"); px(x - r * 0.4, y - r * 0.4, "#ffffff"); }
    }
    const rise = Math.sin(t * 2) * 2;
    part(() => {
      rr(62, 48 - rise, 41, 18 + rise, 6, FOAM, (x, y) => 0.78 - (y - 46) / 50);
      const blobs = [[66, 58, 8], [77, 62, 8], [89, 61, 9], [99, 58, 7], [70, 47, 10], [93, 46, 11], [82, 50, 12], [62, 36, 9], [103, 37, 8], [76, 33, 12], [91, 30, 11], [83, 22, 9]];
      for (let i = 0; i < blobs.length; i++) {
        const [x, y, r] = blobs[i];
        const j = Math.sin(t * 4 + i * 1.7);
        ell(x, y - (y < 45 ? rise * (1 + (46 - y) / 20) : 0) + j * 0.8, r + j * 0.7, r + j * 0.7 - 0.5, FOAM);
      }
    }, "#6c7cac");
    for (let i = 0; i < 26; i++) {
      const x = 64 + hash(i, 21) * 36, y = 24 + hash(i, 33) * 38 - (i % 2) * rise;
      if ((i + Math.floor(f / 4)) % 5 === 0) continue;
      px(x, y, "#9aa6cc"); px(x + 1, y + 1, "#9aa6cc"); px(x + 2, y, "#bcc8e4"); px(x, y - 1, "#ffffff"); px(x + 1, y - 1, "#ffffff");
    }
    for (let i = 0; i < 9; i++) {
      const p = ((f / 24) + hash(i, 51)) % 1, side = i % 2 ? 1 : -1;
      const x = 82 + side * (20 + p * 20 + hash(i, 3) * 6), y = 34 - p * 20 + hash(i, 9) * 16;
      const r = 3.2 * (1 - p) + 0.6;
      part(() => ell(x, y, r, r, FOAM), "#6c7cac");
    }
    part(() => rr(52, 66 + 0, 8, 9, 2, WOOD), "#2a1206");
    part(() => rr(104, 66, 8, 9, 2, WOOD), "#2a1206");
    part(() => { rr(36, 67, 22, 7, 2, WOOD); rr(106, 67, 22, 7, 2, WOOD); }, "#2a1206");
    line(62, 68, 62, 112, "#ffffff", 3); line(62, 117, 62, 120, "#ffffff", 3);
    line(100, 68, 100, 104, "#d8f0ff", 2);
    for (let y = 82; y <= 112; y += 8) line(96, y, y % 16 === 2 ? 102 : 105, y, "#3c6ca4");
    part(() => rr(L - 4, 27, R - L + 9, 5, 2, M(["#6c94c4", "#a4c8ec", "#d4ecfc", "#ffffff"])), "#2c4c7c");
    part(() => { ell(66, 30, 7, 5, FOAM); ell(98, 29, 8, 6, FOAM); ell(82, 26, 11, 6, FOAM); }, "#6c7cac");
    twinkle(f, 6, 68, 100, "#c4eeff", 4);
    twinkle(f, 28, 112, 46, "#c4eeff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return catalase_potato_foam_hi;
},
function(){
const orchard_fruit_picker_hi = (() => {
  // 長い柄の先に爪と布袋が付いた高枝果物採り　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const POLE = M(["#3c1c0a", "#603010", "#8a4a1a", "#b46c2a", "#d89446", "#f4bc72"], null, 1);
  const RED = M(["#4c0814", "#7c1020", "#b01c28", "#dc3434", "#f86454", "#ffac90"], null, 1);
  const CLOTH = M(["#7c6244", "#a68a64", "#c8ae86", "#e2ccA4", "#f4e6c4", "#fff8e0"], TX.cloth);
  const APPLE = M(["#54061a", "#8c0c20", "#c01824", "#ec342c", "#ff6c48", "#ffb484"], null, 1.4);
  const LEAF = M(["#10401c", "#1c6828", "#309434", "#58bc40", "#98e060"]);
  function scene(f, t) {
    const sway = Math.round(Math.sin(t) * 4);
    const bounce = Math.round(Math.abs(Math.sin(t * 2)) * 10);
    const HX = 98 + sway, HY = 54;
    const foot = [34, 143], neck = [HX - 9, HY + 36];
    part(() => tube([foot, neck], 5.5, 4.5, POLE), "#241004");
    const dx = neck[0] - foot[0], dy = neck[1] - foot[1];
    for (let i = 0; i < 9; i++) {
      const s = 0.3 + i * 0.075, x = foot[0] + dx * s, y = foot[1] + dy * s;
      line(x - 2, y + 4, x + 4, y - 6, i % 2 ? "#603010" : "#8a4a1a");
    }
    line(foot[0] - 1, foot[1] - 5, neck[0] - 3, neck[1], "#f4bc72");
    for (let i = 0; i < 7; i++) {
      const s = 0.02 + i * 0.032, x = foot[0] + dx * s, y = foot[1] + dy * s;
      line(x - 5, y - 3, x + 4, y + 3, "#14141c", 3); line(x - 4, y - 4, x + 3, y + 1, "#4c4c60");
    }
    part(() => tube([[HX - 36, HY - 20], [HX - 28, HY - 46], [HX - 22, HY - 42]], 3, 2, RED), "#2c040c");
    part(() => tube([[HX, HY - 24], [HX + 2, HY - 46], [HX + 9, HY - 42]], 3, 2, RED), "#2c040c");
    part(() => tube([[HX + 36, HY - 20], [HX + 33, HY - 44], [HX + 26, HY - 41]], 3, 2, RED), "#2c040c");
    part(() => ell(HX, HY - 14, 36, 11, M(["#2c1408", "#4c2c18", "#6c4428"])), "#2c040c");
    const AX = HX - 2, AY = HY - 6 - bounce;
    part(() => {
      ell(AX - 8, AY, 17, 20, APPLE, -0.12);
      ell(AX + 9, AY, 17, 20, APPLE, 0.12);
      ell(AX, AY + 3, 19, 19, APPLE);
    }, "#34020c");
    ell(AX - 11, AY - 9, 5, 3, "#ffd0b0", -0.6);
    px(AX - 6, AY - 13, "#ffffff"); px(AX - 14, AY - 4, "#ffffff");
    for (let i = 0; i < 24; i++) px(AX - 18 + hash(i, 5) * 36, AY - 10 + hash(i, 9) * 26, "#ffb484");
    ell(AX, AY - 17, 5, 2, "#6c0818");
    part(() => tube([[AX, AY - 17], [AX + 2, AY - 25], [AX + 7, AY - 28]], 2, 1.5, POLE), "#241004");
    part(() => poly([[AX + 3, AY - 24], [AX + 11, AY - 33], [AX + 23, AY - 31], [AX + 17, AY - 23], [AX + 8, AY - 21]], LEAF), "#0c2c10");
    line(AX + 5, AY - 24, AX + 19, AY - 29, "#c4f088");
    const belly = Math.round(Math.sin(t * 4) * 2);
    part(() => poly([[HX - 37, HY - 12], [HX - 24, HY - 6], [HX - 6, HY - 3], [HX + 14, HY - 4], [HX + 37, HY - 12], [HX + 33, HY + 8], [HX + 24, HY + 26 + belly], [HX + 6, HY + 34 + belly], [HX - 12, HY + 33 + belly], [HX - 28, HY + 22 + belly], [HX - 35, HY + 6]], CLOTH, (x, y) => {
      const u = (x - HX) / 37, fold = Math.sin(u * 11 + Math.sin(y * 0.11) * 1.4) * 0.13;
      return 0.66 - u * 0.24 - (y - HY) * 0.006 + fold;
    }), "#3c2814", true);
    for (let i = -5; i <= 5; i++) px(HX + i * 6, HY + 2 + Math.round((1 - i * i / 36) * 6) + (i % 2), "#7c6244");
    path(bez([HX - 30, HY + 9], [HX - 14, HY + 20], [HX + 12, HY + 22], [HX + 30, HY + 9], 20), "#7c6244");
    for (let i = -28; i < 30; i += 5) line(HX + i, HY + 16 - i * i / 90, HX + i + 2, HY + 16 - i * i / 90, "#fff8e0");
    part(() => tube(bez([HX - 37, HY - 13], [HX - 30, HY + 2], [HX + 30, HY + 2], [HX + 37, HY - 13], 24), 4, 4, RED), "#2c040c", true);
    part(() => tube([[HX - 37, HY - 13], [HX - 40, HY - 30], [HX - 33, HY - 36]], 3.5, 2, RED), "#2c040c");
    part(() => tube([[HX + 37, HY - 13], [HX + 41, HY - 29], [HX + 34, HY - 35]], 3.5, 2, RED), "#2c040c");
    part(() => tube([[HX - 16, HY + 1], [HX - 20, HY - 17], [HX - 15, HY - 21]], 3, 2, RED), "#2c040c");
    part(() => tube([[HX + 18, HY], [HX + 22, HY - 17], [HX + 17, HY - 21]], 3, 2, RED), "#2c040c");
    part(() => tube([[neck[0] - 2, neck[1] + 8], [neck[0] + 4, neck[1] - 5]], 6, 6, RED), "#2c040c", true);
    for (const k of [0, 6]) ell(neck[0] - 2 + k * 0.6, neck[1] + 5 - k, 2, 2, "#dce4f0");
    twinkle(f, 5, AX - 11, AY - 10, "#ffc4a0", 6);
    twinkle(f, 29, HX + 38, HY - 30, "#ffe66d", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return orchard_fruit_picker_hi;
},
function(){
const mon_star_origami_drake_hi = (() => {
  // 紺色の星図和紙で折られた羽ばたく小さな紙竜　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const NAVY = ["#0a0c2a", "#121848", "#1c2664", "#283884", "#3a50a4", "#5872c4", "#84a0e4"].map(C);
  const GOLD = "#f8cc48", PALE = "#fff4b0", DARKG = "#a87818";
  function facet(p, lv, seed) {
    scan(Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1])), (x, y) => {
      if (!inside(p, x + 0.01, y + 0.02)) return 0;
      let k = lv;
      const paper = noise(x * 0.32, y * 0.32);
      if (paper > 0.72) k += 1; else if (paper < 0.2) k -= 1;
      if (!inside(p, x - 1.2, y - 1.4)) k = lv + 2;
      else if (!inside(p, x + 1.4, y + 1.6)) k = lv - 2;
      return NAVY[k < 0 ? 0 : k > 6 ? 6 : k];
    });
    const a = p[0], b = p[1], c = p[2];
    const pt = (u, v) => [a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v];
    const stars = [];
    for (let i = 0; i < 4; i++) {
      let u = 0.1 + hash(seed, i) * 0.65, v = 0.1 + hash(i + 7, seed) * 0.65;
      if (u + v > 0.85) { u = 0.85 - u * 0.7; v = 0.85 - v * 0.7; }
      stars.push(pt(u, v));
    }
    for (let i = 1; i < 4; i++) {
      const s = stars[i - 1], e = stars[i], n = Math.ceil(Math.hypot(e[0] - s[0], e[1] - s[1]));
      for (let j = 2; j < n - 1; j++) px(s[0] + (e[0] - s[0]) * j / n, s[1] + (e[1] - s[1]) * j / n, DARKG);
    }
    for (let i = 0; i < 4; i++) {
      const [x, y] = stars[i];
      px(x, y, PALE); px(x - 1, y, GOLD); px(x + 1, y, GOLD); px(x, y - 1, GOLD); px(x, y + 1, GOLD);
    }
  }
  function fold(list, seed, edge) {
    part(() => { for (let i = 0; i < list.length; i++) facet(list[i][0], list[i][1], seed + i * 13); }, edge || "#05061a", true);
    for (const [p] of list) { line(p[0][0], p[0][1], p[1][0], p[1][1], "#c89428"); }
  }
  function drake(f, t) {
    const flap = Math.sin(t * 2);
    const bob = Math.round(Math.cos(t * 2) * 3);
    const q = (x, y) => [x, y + bob];
    const tipB = [126 + flap * 4, 42 - flap * 30 + bob];
    fold([[[q(86, 82), tipB, q(112, 70)], 2], [[q(86, 82), q(112, 70), [146, 62 - flap * 18 + bob]], 1], [[q(86, 82), [146, 62 - flap * 18 + bob], q(114, 92)], 2]], 41);
    fold([[[q(98, 112), q(122, 126), q(112, 108)], 2], [[q(122, 126), q(146, 112), q(128, 110)], 3], [[q(146, 112), q(140, 86), q(132, 108)], 4], [[q(140, 86), q(150, 74), q(147, 92)], 5]], 3);
    fold([[[q(56, 108), q(82, 80), q(84, 116)], 4], [[q(82, 80), q(110, 108), q(84, 116)], 2], [[q(56, 108), q(84, 116), q(72, 128)], 3], [[q(84, 116), q(110, 108), q(96, 128)], 1]], 11);
    fold([[[q(74, 122), q(86, 134), q(66, 142)], 3], [[q(66, 142), q(86, 134), q(84, 143)], 1]], 61);
    fold([[[q(94, 122), q(108, 134), q(92, 144)], 3], [[q(92, 144), q(108, 134), q(112, 143)], 1]], 77);
    fold([[[q(56, 108), q(40, 66), q(68, 92)], 3], [[q(68, 92), q(40, 66), q(78, 84)], 4], [[q(56, 108), q(68, 92), q(72, 128)], 2]], 29);
    fold([[[q(40, 50), q(56, 40), q(64, 26)], 4], [[q(52, 52), q(66, 46), q(80, 34)], 3]], 53, "#05061a");
    part(() => { line(42, 49 + bob, 62, 29 + bob, GOLD, 2); line(55, 51 + bob, 77, 37 + bob, GOLD, 2); }, "#6a4408");
    fold([[[q(12, 74), q(34, 48), q(46, 68)], 5], [[q(34, 48), q(62, 52), q(46, 68)], 4], [[q(46, 68), q(62, 52), q(62, 78)], 2], [[q(12, 74), q(46, 68), q(34, 84)], 3], [[q(34, 84), q(46, 68), q(62, 78)], 3]], 19);
    line(14, 75 + bob, 38, 77 + bob, "#f8cc48", 2);
    px(18, 70 + bob, "#05061a"); px(19, 70 + bob, "#05061a");
    part(() => ell(40, 63 + bob, 7, 8, "#ffffff"), "#05061a");
    if (f >= 40 && f < 43) { rr(33, 55 + bob, 15, 17, 6, "#1c2664"); path([[34, 64 + bob], [40, 66 + bob], [47, 63 + bob]], PALE, 2); }
    else {
      ell(39, 64 + bob, 5, 6, "#a86c10"); ell(38, 64 + bob, 3.5, 5, "#180c20");
      rr(36, 59 + bob, 3, 3, 1, "#ffffff"); px(41, 68 + bob, "#ffe8a8");
      path([[32, 55 + bob], [40, 53 + bob], [49, 56 + bob]], "#05061a", 2);
    }
    ell(47, 74 + bob, 3, 2, "#e06c98");
    const tip = [34 - flap * 6, 40 - flap * 28 + bob];
    fold([[[q(76, 94), tip, q(72, 70)], 5], [[q(76, 94), q(72, 70), [86, 28 - flap * 18 + bob]], 3], [[q(76, 94), [86, 28 - flap * 18 + bob], q(98, 72)], 4], [[q(76, 94), q(98, 72), [120, 70 - flap * 14 + bob]], 2], [[q(76, 94), [120, 70 - flap * 14 + bob], q(96, 104)], 3]], 97);
    line(76, 94 + bob, tip[0], tip[1], "#f8cc48", 2);
    line(76, 94 + bob, 86, 28 - flap * 18 + bob, "#f8cc48");
  }
  function scene(f, t) {
    cached("drake" + (f % 24) + (f >= 40 && f < 43 ? "b" : ""), () => drake(f, (f % 24) * TAU / 48), null);
    for (let i = 0; i < 16; i++) {
      const p = ((f + i * 3) % 48) / 48;
      const x = 24 + hash(i, 31) * 118 + Math.sin(p * TAU + i) * 4, y = 30 + hash(i, 57) * 92 + p * 24;
      const r = Math.round(Math.sin(p * Math.PI) * (i % 3 === 0 ? 4 : 2));
      if (r > 0) spark(x, y, r, "#ffc830");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_star_origami_drake_hi;
},
function(){
const person_mosaic_tiler_hi = (() => {
  // 色タイルを星形に並べる笑顔のモザイク職人　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const SKIN = M(["#a85c48", "#d08464", "#eca882", "#fcc89e", "#ffe0bc"], null);
  const HAIR = M(["#2c1008", "#4c200e", "#743418", "#9c5024", "#c47836"], TX.soft, 1);
  const SHIRT = M(["#14485c", "#1c6c7c", "#2c9498", "#54bcb0", "#94e0cc"], TX.cloth);
  const APRON = M(["#8c3418", "#c04c1c", "#e87428", "#ffa03c", "#ffcc70"], TX.cloth);
  const WOOD = M(["#4a2410", "#70401a", "#9c6028", "#c4843c", "#e4ac60"], TX.wood);
  const BAND = M(["#6c0c2c", "#a41834", "#d83444", "#f8685c", "#ffa890"], TX.cloth);
  const RED = ["#7c0c1c", "#b81c28", "#e43c34", "#ff7c5c"];
  const GOLD = ["#8c5408", "#c88c14", "#f4bc2c", "#ffe874"];
  const BLUE = ["#0c2058", "#143484", "#2050b4", "#3c78d8"];
  const CREAM = ["#a89c90", "#ccc0ac", "#d8cbb0", "#ece2ca"];
  const BX = 82, BY = 126, SX = 100, SY = 127;
  function board(f, placed, glow) {
    part(() => poly([[34, 103], [130, 103], [151, 147], [13, 147]], WOOD), "#2a1206");
    part(() => poly([[13, 147], [151, 147], [151, 153], [13, 153]], WOOD, () => 0.2), "#2a1206");
    scan(16, 106, 148, 144, (x, y) => {
      const v = (y - 106) / 38;
      if (v < 0 || v > 1) return 0;
      const half = 46 + v * 18, u = (x - 82) / half;
      if (u < -1 || u > 1) return 0;
      const rim = Math.min((1 - Math.abs(u)) * half, v * 38, (1 - v) * 38);
      const sx = (x - 82) / 34, sy = (y - 125) / 17;
      const au = Math.abs(sx), av = Math.abs(sy), d = Math.min(Math.max(au, av) / 0.76, (au + av) / 1.08);
      const a = Math.atan2(sy, sx), r = Math.hypot(sx, sy);
      const lit = hash(x, y) > 0.9;
      if (rim < 5) {
        const i = Math.floor((x + (v < 0.5 ? 0 : 3)) / 7), j = Math.floor(y / 5);
        if (x % 7 === (v < 0.5 ? 0 : 4) || rim > 4) return C("#e8ddc4");
        return C(((i + j) & 1 ? RED : GOLD)[y % 5 < 2 ? 2 : 1]);
      }
      if (d < 1) {
        const sec = Math.floor((a + Math.PI) / (Math.PI / 8));
        const spoke = Math.abs(((a / (Math.PI / 8)) % 1 + 1) % 1 - 0.5) > 0.5 - 0.05 / Math.max(0.12, r);
        if (d > 0.91) return C("#fff6dc");
        if (glow > 0 && Math.abs(r - glow * 1.2) < 0.13) return C("#ffffff");
        if (r < 0.2) return C(GOLD[sy < 0 ? 3 : 2]);
        if (r < 0.27 || Math.abs(r - 0.56) < 0.04 || spoke) return C("#f4ecd8");
        const set = r < 0.54 ? (sec & 1 ? RED : GOLD) : BLUE;
        let k = (sec & 1) ? 1 : 2;
        if (lit) k += 1;
        if (glow > 0 && glow < 0.8) k += 1;
        return C(set[Math.min(3, k)]);
      }
      if (d < 1.12) return C("#143484");
      const gx = x % 8, gy = (y + Math.floor(x / 8) * 2) % 6;
      if (gx === 0 || gy === 0) return C("#a89c90");
      return C(CREAM[gy < 3 ? 3 : 2]);
    });
    if (!placed) {
      poly([[SX - 6, SY - 4], [SX + 8, SY - 3], [SX + 7, SY + 5], [SX - 8, SY + 3]], "#4c3428");
      line(SX - 6, SY - 4, SX + 8, SY - 3, "#1c100c", 2);
    }
    for (let i = 0; i < 2; i++) { ell(20 + i * 3, 150, 1.5, 1.5, "#e4ac60"); ell(141 + i * 3, 150, 1.5, 1.5, "#e4ac60"); }
  }
  function tile(x, y) {
    part(() => poly([[x - 7, y - 4], [x + 7, y - 4], [x + 8, y + 4], [x - 8, y + 4]], M(RED), (X, Y) => 0.75 - (Y - y) * 0.06), "#3c040c");
    line(x - 5, y - 3, x + 3, y - 3, "#ffb090");
  }
  function person(bob) {
    part(() => ell(BX - 8, 45 + bob, 36, 35, HAIR), "#1c0804");
    part(() => tube([[BX - 12, 80 + bob], [BX - 12, BY - 16]], 23, 28, SHIRT), "#0c2834");
    part(() => poly([[BX - 27, 80 + bob], [BX + 3, 80 + bob], [BX + 9, 108], [BX - 33, 108]], APRON), "#4c1808", true);
    for (let i = 0; i < 3; i++) rr(BX - 30 + i * 2, 91 + i * 6, 36 - i, 2, 0, i === 1 ? "#54bcb0" : "#ffe874");
    part(() => { line(BX - 25, 81 + bob, BX - 21, 70 + bob, "#c04c1c", 3); line(BX + 1, 81 + bob, BX - 3, 70 + bob, "#c04c1c", 3); }, "#4c1808");
    ell(BX - 25, 83 + bob, 2, 2, "#ffe874"); ell(BX + 1, 83 + bob, 2, 2, "#ffe874");
    part(() => ell(BX - 10, 48 + bob, 29, 28, SKIN), "#6c2c20", true);
    part(() => { ell(BX - 40, 52 + bob, 5, 7, SKIN); }, "#6c2c20");
    part(() => poly([[BX - 41, 46 + bob], [BX - 36, 25 + bob], [BX - 16, 17 + bob], [BX + 8, 21 + bob], [BX + 19, 36 + bob], [BX + 20, 49 + bob], [BX + 10, 36 + bob], [BX + 4, 42 + bob], [BX - 3, 31 + bob], [BX - 14, 40 + bob], [BX - 19, 33 + bob], [BX - 32, 42 + bob], [BX - 35, 58 + bob]], HAIR), "#1c0804", true);
    part(() => poly([[BX - 39, 33 + bob], [BX - 29, 18 + bob], [BX - 10, 12 + bob], [BX + 8, 16 + bob], [BX + 17, 29 + bob], [BX + 1, 24 + bob], [BX - 19, 24 + bob]], BAND), "#3c0418", true);
    for (let i = 0; i < 6; i++) { const x = BX - 29 + i * 8; px(x, 19 + bob + (i % 2) * 2, "#fff0d0"); px(x + 1, 19 + bob + (i % 2) * 2, "#fff0d0"); }
    part(() => { poly([[BX + 14, 24 + bob], [BX + 29, 14 + bob], [BX + 27, 28 + bob]], BAND); poly([[BX + 15, 27 + bob], [BX + 31, 33 + bob], [BX + 20, 37 + bob]], BAND); }, "#3c0418");
    const ey = 52 + bob;
    for (const ex of [BX - 21, BX + 1]) {
      path([[ex - 5, ey + 1], [ex - 3, ey - 2], [ex, ey - 3], [ex + 3, ey - 2], [ex + 5, ey + 1]], "#3c1410", 2);
      path([[ex - 5, ey - 8], [ex, ey - 10], [ex + 4, ey - 9]], "#743418");
    }
    ell(BX - 27, 61 + bob, 5, 3, "#f8908c"); ell(BX + 8, 61 + bob, 5, 3, "#f8908c");
    px(BX - 11, 58 + bob, "#d08464"); px(BX - 10, 59 + bob, "#d08464");
    poly([[BX - 16, 64 + bob], [BX - 2, 64 + bob], [BX - 4, 68 + bob], [BX - 7, 71 + bob], [BX - 11, 71 + bob], [BX - 14, 68 + bob]], "#7c1c24"); line(BX - 14, 65 + bob, BX - 4, 65 + bob, "#ffffff"); ell(BX - 9, 69 + bob, 3, 1, "#f8685c");
  }
  function scene(f, t) {
    const down = ease(f, 4, 16) - ease(f, 32, 46);
    const placed = f >= 16 && f < 38;
    const bob = Math.round(down * 2);
    cached("body" + bob, () => person(bob), null);
    const g = placed && f < 31 ? f - 15 : 0;
    cached("board" + (placed ? "1-" + g : "0"), () => board(f, placed, g / 14), null);
    part(() => tube([[BX - 30, 83 + bob], [BX - 52, 98], [BX - 42, 114]], 8, 7, SHIRT), "#0c2834", true);
    part(() => { ell(BX - 40, 117, 9, 7, SKIN, 0.4); tube([[BX - 36, 116], [BX - 30, 120]], 3, 2.5, SKIN); }, "#6c2c20", true);
    const hx = Math.round(SX + 24 - down * 22), hy = Math.round(78 + down * 42);
    if (!placed) tile(f >= 16 ? hx : Math.round(hx - 2 + 2 * down), Math.round(hy + 7 * down));
    part(() => tube([[BX + 6, 83 + bob], [BX + 36, 90], [hx + 9, hy - 7]], 9, 6.5, SHIRT), "#0c2834", true);
    part(() => ell(hx + 6, hy - 4, 8, 7, SKIN), "#6c2c20", true);
    part(() => { tube([[hx + 4, hy - 4], [hx - 3, hy + 2]], 3, 2.5, SKIN); tube([[hx + 10, hy - 2], [hx + 6, hy + 5]], 3, 2.5, SKIN); }, "#6c2c20");
    if (f >= 16 && f < 34) {
      const p = (f - 16) / 18;
      for (let i = 0; i < 10; i++) {
        const a = i * TAU / 10, x = SX + Math.cos(a) * (10 + p * 24), y = SY + Math.sin(a) * (6 + p * 14);
        if (p < 0.7) spark(x, y, i % 2 ? 3 : 2, "#ffd83c");
      }
      twinkle(f, 17, SX, SY, "#ffe874", 9);
      twinkle(f, 21, 48, 122, "#ffe874", 6);
      twinkle(f, 24, 120, 114, "#ffe874", 6);
    }
    twinkle(f, 42, 134, 70, "#ffe874", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return person_mosaic_tiler_hi;
},
function(){
const ui_web_webhook_pulse_ring_hi = (() => {
  // 節点から波紋が飛び出して繋がる自動通知UI　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const NODES = [
    { x: 82, y: 43, r: 23, ramp: ["#0c1c60", "#1638a4", "#2464e0", "#3c94ff", "#80c4ff", "#d0eeff"], edge: "#081040", ring: "#3c94ff" },
    { x: 43, y: 114, r: 21, ramp: ["#2c0c60", "#4c189c", "#742cd4", "#9c54f4", "#c490ff", "#ecd8ff"], edge: "#18043c", ring: "#a864ff" },
    { x: 121, y: 114, r: 21, ramp: ["#04382c", "#0a6444", "#14985c", "#30c870", "#7ceca0", "#d4ffe0"], edge: "#02201c", ring: "#30d878" }
  ];
  const MATS = NODES.map(n => M(n.ramp, null, 1));
  const EDGES = [[0, 1], [0, 2], [1, 2]];
  function node(i, s) {
    const n = NODES[i], r = n.r + s;
    part(() => ell(n.x, n.y, r, r, MATS[i]), n.edge, true);
    scan(n.x - r, n.y - r, n.x + r, n.y + r, (x, y) => {
      const d = Math.hypot(x - n.x, y - n.y) / r;
      if (d > 0.8 || d < 0.66) return 0;
      return C(n.ramp[(x - n.x) + (y - n.y) < 0 ? 1 : 4]);
    });
    ell(n.x, n.y, r * 0.66, r * 0.66, M(n.ramp.slice(1, 5), null, 1));
    for (let k = 0; k < 14; k++) { const a = Math.PI * (1.08 + k * 0.024); px(n.x + Math.cos(a) * (r - 3), n.y + Math.sin(a) * (r - 3), "#ffffff"); }
    ell(n.x - r * 0.42, n.y - r * 0.46, 3, 2, "#ffffff", -0.7);
  }
  function dotline(x0, y0, x1, y1, edge) {
    part(() => line(x0, y0, x1, y1, "#ffffff", 4), edge);
  }
  function ball(x, y, edge) { part(() => ell(x, y, 3.5, 3.5, "#ffffff"), edge); }
  function scene(f, t) {
    for (const [a, b] of EDGES) {
      const p = NODES[a], q = NODES[b], len = Math.hypot(q.x - p.x, q.y - p.y);
      part(() => line(p.x, p.y, q.x, q.y, "#32406c", 8), "#121838");
      line(p.x, p.y, q.x, q.y, "#5878c4", 4);
      for (let s = 0; s < len; s++) {
        const k = ((s - f * 1.5) % 12 + 12) % 12;
        if (k < 5) {
          const x = p.x + (q.x - p.x) * s / len, y = p.y + (q.y - p.y) * s / len;
          px(x, y, k < 2 ? "#ffffff" : "#a8e4ff"); px(x, y + 1, "#a8e4ff");
        }
      }
    }
    const src = f < 8 ? Math.sin(f / 8 * Math.PI) : 0;
    const p = ease(f, 6, 24);
    const hit = f >= 24 && f < 34 ? Math.sin((f - 24) / 10 * Math.PI) : 0;
    for (let i = 0; i < 3; i++) {
      const n = NODES[i];
      const local = i === 0 ? (f >= 2 && f < 22 ? (f - 2) / 20 : -1) : (f >= 24 && f < 48 ? (f - 24) / 24 : -1);
      if (local < 0) continue;
      for (let k = 0; k < 2; k++) {
        const u = local * 1.25 - k * 0.25;
        if (u <= 0 || u >= 1) continue;
        const r = n.r + 2 + u * 10, cnt = Math.ceil(r * 6);
        for (let j = 0; j < cnt; j++) {
          if (u > 0.6 && j % 8 > 3) continue;
          const a = j * TAU / cnt, x = n.x + Math.cos(a) * r, y = n.y + Math.sin(a) * r;
          px(x, y, n.ring);
          if (u < 0.55) px(n.x + Math.cos(a) * (r - 1), n.y + Math.sin(a) * (r - 1), n.ramp[4]);
        }
      }
    }
    node(0, Math.round(src * 3));
    node(1, Math.round(hit * 3));
    node(2, Math.round(hit * 3));
    const A = NODES[0];
    part(() => poly([[A.x + 3, A.y - 13], [A.x - 8, A.y + 2], [A.x - 1, A.y + 2], [A.x - 3, A.y + 13], [A.x + 9, A.y - 3], [A.x + 1, A.y - 3]], "#ffffff"), "#0c1c60");
    const B = NODES[1];
    part(() => { dotline(B.x - 6, B.y + 6, B.x + 6, B.y - 6, null); ell(B.x - 7, B.y + 7, 4, 4, "#ffffff"); ell(B.x + 7, B.y - 7, 4, 4, "#ffffff"); }, "#2c0c60");
    const G = NODES[2];
    part(() => { line(G.x - 10, G.y, G.x - 3, G.y + 7, "#ffffff", 4); line(G.x - 3, G.y + 7, G.x + 9, G.y - 7, "#ffffff", 4); }, "#04382c");
    if (f >= 6 && f < 25) {
      for (const i of [1, 2]) {
        const q = NODES[i];
        for (let k = 4; k >= 1; k--) {
          const u = Math.max(0, p - k * 0.045);
          ell(A.x + (q.x - A.x) * u, A.y + (q.y - A.y) * u, 5 - k * 0.8, 5 - k * 0.8, k > 2 ? "#5ca8ff" : "#b4e8ff");
        }
        const x = A.x + (q.x - A.x) * p, y = A.y + (q.y - A.y) * p;
        part(() => ell(x, y, 6.5, 6.5, "#a8e4ff"), "#2464e0");
        ball(x, y, null);
      }
    }
    for (const i of [1, 2]) twinkle(f, 24, NODES[i].x + (i === 1 ? -20 : 20), NODES[i].y - 20, NODES[i].ramp[3], 6);
    twinkle(f, 3, 104, 20, "#80c4ff", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_web_webhook_pulse_ring_hi;
},
function(){
const beach_lifeguard_chair_hi = (() => {
  // 白い木製の高脚で海を見渡す監視員チェア　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2, INK = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(NN), pool = [], cache = {}, hexes = {};
  let buf = base, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let c = hexes[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    metal: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.16,
    wood: (x, y) => { const w = (y * 0.24 + noise(x * 0.035, y * 0.11) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    grain: (x, y) => { const w = (x * 0.24 + noise(x * 0.11, y * 0.035) * 4) % 1; return (w < 0.16 ? -0.15 : w > 0.82 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    speck: (x, y) => { const h = hash(x, y); return (h > 0.95 ? 0.16 : h < 0.05 ? -0.15 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1; },
    velvet: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0),
    feather: (x, y) => { const w = (y * 0.2 + Math.abs(((x * 0.13 + Math.floor(y * 0.2) * 0.5) % 1) - 0.5) * 0.9) % 1; return w < 0.14 ? -0.11 : 0.015; }
  };
  function M(list, tex, spec) { return { c: list.map(C), tex: tex || null, spec: spec || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    if (typeof m === "string") return C(m);
    const c = m.c, n = c.length;
    if (m.tex) t += m.tex(x, y);
    const k = Math.floor(t * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.5);
    return c[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, color) { put(Math.round(x), Math.round(y), C(color)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, m, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (typeof m === "string") return C(m);
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.48 * nx - 0.6 * ny + 0.64 * nz + 0.36) / 1.33;
      if (ny > 0.45 && d > 0.76) t += 0.12;
      if (m.spec) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      return tone(m, t, x, y);
    });
  }
  const near = new Float32Array(NN), norx = new Float32Array(NN), nory = new Float32Array(NN), mask = new Uint8Array(NN);
  function tube(pts, r0, r1, m) {
    let a = N, b = N, c = 0, d = 0, total = 0, run = 0;
    for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    total = total || 1;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), l2 = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * run / total + 0.3, wb = r0 + (r1 - r0) * (run + l) / total + 0.3, R = Math.max(wa, wb);
      const xa = Math.max(3, Math.floor(Math.min(p[0], q[0]) - R)), xb = Math.min(N - 4, Math.ceil(Math.max(p[0], q[0]) + R));
      const ya = Math.max(3, Math.floor(Math.min(p[1], q[1]) - R)), yb = Math.min(N - 4, Math.ceil(Math.max(p[1], q[1]) + R));
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - p[0] - s * dx, ey = y - p[1] - s * dy, w = wa + (wb - wa) * s, v = (ex * ex + ey * ey) / (w * w);
        const k = y * N + x;
        if (v <= 1 && (!mask[k] || v < near[k])) { mask[k] = 1; near[k] = v; norx[k] = ex / w; nory[k] = ey / w; }
      }
      run += l;
      if (xa < a) a = xa; if (xb > c) c = xb; if (ya < b) b = ya; if (yb > d) d = yb;
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      mask[k] = 0;
      if (flat) { put(x, y, flat); continue; }
      const v = near[k], bx = norx[k], by = nory[k], nz = Math.sqrt(1 - v);
      let t = (-0.5 * bx - 0.62 * by + 0.6 * nz + 0.34) / 1.3;
      if (by > 0.4 && v > 0.72) t += 0.11;
      if (m.spec) { const h = -0.36 * bx - 0.46 * by + 0.81 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
      put(x, y, tone(m, t, x, y));
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m, fn) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(3, Math.floor(b)), yb = Math.min(N - 4, Math.ceil(d));
    const xa = Math.max(3, Math.floor(a)), xb = Math.min(N - 4, Math.ceil(c)), xs = [];
    for (let y = ya; y <= yb; y++) {
      const yy = y + 0.02;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const s = Math.max(xa, Math.ceil(xs[i] - 0.01)), e = Math.min(xb, Math.floor(xs[i + 1] - 0.01));
        if (e >= s) mask.fill(1, y * N + s, y * N + e + 1);
      }
    }
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const k = y * N + x;
      if (!mask[k]) continue;
      if (flat) { put(x, y, flat); continue; }
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.8 - ((x - a) / (c - a || 1) * 0.3 + (y - b) / (d - b || 1) * 0.36);
        if (!mask[k - 1 - N - N]) t += 0.22;
        else if (!mask[k + 2 + N + N]) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    }
    for (let y = ya; y <= yb; y++) mask.fill(0, y * N + xa, y * N + xb + 1);
  }
  function rr(x0, y0, w, h, r, m, fn) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1;
    scan(x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
      const dx = x < x0 + r ? x0 + r - x : x > x1 - r ? x - x1 + r : 0;
      const dy = y < y0 + r ? y0 + r - y : y > y1 - r ? y - y1 + r : 0;
      if (dx * dx + dy * dy > r * r + r * 0.6) return 0;
      if (typeof m === "string") return C(m);
      let t;
      if (fn) t = fn(x, y);
      else {
        t = 0.72 - ((x - x0) / w * 0.2 + (y - y0) / h * 0.34);
        if (y < y0 + 2 || x < x0 + 2) t += 0.24;
        else if (y > y1 - 3 || x > x1 - 2) t -= 0.22;
      }
      return tone(m, t, x, y);
    });
  }
  function line(x0, y0, x1, y1, color, w) {
    const c = C(color), k = w || 1, h = (k - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, color, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], color, w); }
  function bez(a, b, c, d, n) {
    const r = [], k = n || 16;
    for (let i = 0; i <= k; i++) {
      const s = i / k, q = 1 - s;
      r.push([0, 1].map(j => q * q * q * a[j] + 3 * q * q * s * b[j] + 3 * q * s * s * c[j] + s * s * s * d[j]));
    }
    return r;
  }
  function darken(c) { return (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
  function part(fn, edge, drop) {
    const prev = buf, t = pool.pop() || new Uint32Array(NN);
    const sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    buf = t; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const ax = bx0, ay = by0, zx = bx1, zy = by1, ec = edge === null ? 0 : C(edge || INK);
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    if (zx >= 0) {
      if (drop) for (let y = ay + 3; y <= Math.min(N - 3, zy + 3); y++) for (let x = ax + 2; x <= Math.min(N - 3, zx + 2); x++) {
        const i = y * N + x;
        if (t[i - N * 3 - 2] && !t[i] && prev[i]) prev[i] = darken(prev[i]);
      }
      for (let y = ay - 1; y <= zy + 1; y++) for (let x = ax - 1; x <= zx + 1; x++) {
        const i = y * N + x;
        if (t[i]) put(x, y, t[i]);
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { prev[i] = ec; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      }
      for (let y = ay; y <= zy; y++) t.fill(0, y * N + ax, y * N + zx + 1);
    }
    pool.push(t);
  }
  function cached(key, fn, edge, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = buf, t = new Uint32Array(NN), idx = [], val = [];
      buf = t; fn(); buf = prev;
      const ec = edge === null ? 0 : C(edge || INK);
      for (let i = N; i < NN - N; i++) {
        if (t[i]) { idx.push(i); val.push(t[i]); }
        else if (ec && (t[i - 1] || t[i + 1] || t[i - N] || t[i + N])) { idx.push(i); val.push(ec); }
      }
      L = cache[key] = { idx: Int32Array.from(idx), val: Uint32Array.from(val) };
    }
    const d = (dy || 0) * N + (dx || 0), idx = L.idx, val = L.val;
    for (let i = 0; i < idx.length; i++) buf[idx[i] + d] = val[i];
  }
  function spark(x, y, r, color) {
    if (r <= 0) return;
    const X = Math.round(x), Y = Math.round(y), c = C(color || "#ffe66d"), w = C("#ffffff");
    put(X, Y, w);
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? c : w;
      put(X - k, Y, col); put(X + k, Y, col); put(X, Y - k, col); put(X, Y + k, col);
    }
    if (r > 2) { put(X - 1, Y - 1, c); put(X + 1, Y - 1, c); put(X - 1, Y + 1, c); put(X + 1, Y + 1, c); }
  }
  function twinkle(f, at, x, y, color, size) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round(Math.sin((t + 0.5) / 10 * Math.PI) * (size || 5)), color);
  }
  function ease(f, a, b) {
    const s = f <= a ? 0 : f >= b ? 1 : (f - a) / (b - a);
    return s * s * (3 - 2 * s);
  }

  const WHITE = M(["#666c90", "#929cbc", "#bcc6dc", "#dee6f0", "#f6faff", "#ffffff"], TX.grain);
  const PLANK = M(["#7c7c9c", "#a8aec8", "#ccd4e4", "#e8eef6", "#ffffff"], TX.wood);
  const RED = M(["#6c0818", "#a41424", "#d82c30", "#f85c48", "#ff9c80"], TX.soft, 1);
  const BLUEW = M(["#8c98c0", "#b8c4e0", "#dce6f6", "#f8fcff", "#ffffff"], TX.cloth);
  const EDGE = "#2c2c50";
  function beam(a, b, r) { part(() => tube([a, b], r, r, WHITE), EDGE, true); }
  function chair() {
    beam([58, 94], [42, 146], 3); beam([108, 94], [124, 146], 3);
    beam([50, 124], [117, 104], 2); beam([50, 104], [117, 124], 2);
    beam([66, 24], [66, 92], 2.5);
    part(() => rr(56, 63, 56, 24, 2, PLANK), EDGE);
    for (let x = 62; x < 110; x += 8) line(x, 65, x, 85, "#929cbc");
    beam([54, 62], [113, 62], 3);
    part(() => poly([[46, 87], [120, 87], [126, 95], [40, 95]], PLANK), EDGE, true);
    part(() => rr(40, 95, 87, 7, 1, WHITE), EDGE);
    for (let x = 52; x < 122; x += 14) { line(x, 88, x - 2, 93, "#929cbc"); px(x + 4, 98, "#666c90"); }
    beam([46, 98], [23, 150], 4); beam([120, 98], [143, 150], 4);
    beam([30, 134], [136, 134], 2.5);
    beam([68, 101], [62, 151], 2.5); beam([98, 101], [104, 151], 2.5);
    for (let i = 0; i < 5; i++) {
      const y = 109 + i * 9.5, k = (y - 101) / 50 * 6;
      part(() => rr(Math.round(68 - k), Math.round(y), Math.round(31 + k * 2), 4, 1, PLANK), EDGE, true);
    }
    beam([47, 70], [47, 90], 2.5); beam([119, 70], [119, 90], 2.5);
    beam([43, 71], [60, 68], 3); beam([123, 71], [106, 68], 3);
    part(() => { ell(23, 151, 8, 2.5, M(["#8c6c48", "#c4a070", "#ecd4a0"])); ell(143, 151, 8, 2.5, M(["#8c6c48", "#c4a070", "#ecd4a0"])); }, "#5c4024");
  }
  function buoy() {
    part(() => scan(108, 74, 144, 110, (x, y) => {
      const dx = x - 126, dy = y - 92, d = Math.hypot(dx, dy);
      if (d > 17.3 || d < 7.5) return 0;
      const a = Math.atan2(dy, dx), k = (d - 12.4) / 5;
      const white = Math.abs(((a / (Math.PI / 2)) % 1 + 1) % 1 - 0.5) < 0.2;
      const light = 0.64 - (dx + dy * 1.3) / 60 - k * k * 0.28 + (k < 0 && dy > 2 ? 0.14 : 0);
      return tone(white ? BLUEW : RED, light, x, y);
    }), "#3c0410", true);
    path(bez([117, 81], [112, 74], [112, 70], [119, 68], 10), "#e8d4a8", 2);
  }
  function scene(f, t) {
    cached("chair", chair, null);
    buoy();
    const wav = Math.sin(t * 2), lift = Math.round(wav * 2);
    const top = [66 + Math.round(wav), 17 - lift];
    const rim = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      rim.push([14 + u * 104, 47 - Math.sin(u * Math.PI) * 4 + Math.round(Math.sin(t * 2 - u * 5) * 3) - lift + (u - 0.5) * 4]);
    }
    for (let i = 0; i < 8; i++) {
      const a = rim[i], b = rim[i + 1], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 6 + Math.sin(t * 4 + i) * 1];
      const c1 = [(top[0] + a[0] * 1.6) / 2.6, (top[1] * 1.6 + a[1]) / 2.6 - 5], c2 = [(top[0] + b[0] * 1.6) / 2.6, (top[1] * 1.6 + b[1]) / 2.6 - 5];
      const m = i % 2 ? BLUEW : RED;
      part(() => poly([top, c2, b, mid, a, c1], m, (x, y) => 0.86 - i * 0.06 - (y - top[1]) * 0.006), "#3c1028");
    }
    for (let i = 0; i <= 8; i++) ell(rim[i][0], rim[i][1] + 1, 1.5, 1.5, "#ffe874");
    part(() => ell(top[0], top[1] - 3, 3, 4, RED), "#3c0410");
    part(() => tube([[118, 62], [137, 26]], 1.5, 1.5, WHITE), EDGE);
    const fl = [];
    for (let i = 0; i <= 5; i++) fl.push([137 + i * 3.4, 26 + Math.sin(t * 4 - i) * i * 0.5]);
    part(() => poly(fl.concat(fl.slice().reverse().map((p, j) => [p[0] - j, p[1] + 4 + j * 1.8])), RED), "#3c0410");
    for (let i = 0; i < 3; i++) {
      const k = (f + i * 16) % 48, x = 8 + k * 0.5;
      line(x + i * 4, 62 + i * 12, x + 10 + i * 4, 62 + i * 12, "#8cd4ec");
      line(x + 10 + i * 4, 62 + i * 12, x + 13 + i * 4, 60 + i * 12, "#8cd4ec");
    }
    twinkle(f, 12, 137, 82, "#ffc4a0", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(0);
    scene(f, f * TAU / 48);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beach_lifeguard_chair_hi;
}
]);
