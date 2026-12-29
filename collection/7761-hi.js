window.pixelBatch("7761-hi",[
function(){
const fragile_glass_walkway_hi = (() => {
  // ひびが走って光る透明な空中ガラス足場　12fps・48コマ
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

  const SILVER = M(["#3c4668", "#626e94", "#909cbc", "#c0cade", "#e8eef8", "#ffffff"], TX.metal, 1);
  const GL = ["#3c84b4", "#58a4cc", "#78c0e0", "#98d6ee", "#b8e8f6", "#d8f6fc", "#f4feff"].map(C);
  const A = [48, 37], B = [147, 60], D = [17, 92], E = [116, 115], H = 17;
  const down = p => [p[0], p[1] + H];
  function uv(x, y) {
    const ax = B[0] - A[0], ay = B[1] - A[1], bx = D[0] - A[0], by = D[1] - A[1], det = ax * by - bx * ay;
    return [((x - A[0]) * by - bx * (y - A[1])) / det, (ax * (y - A[1]) - (x - A[0]) * ay) / det];
  }
  function glassPick(k) { return GL[k < 0 ? 0 : k > 6 ? 6 : k]; }
  function slab() {
    part(() => scan(D[0], D[1], E[0], E[1] + H, (x, y) => {
      const u = (x - D[0]) / (E[0] - D[0]);
      if (u < 0 || u > 1) return 0;
      const v = y - (D[1] + (E[1] - D[1]) * u);
      if (v < 0 || v > H) return 0;
      let k = v < 2 ? 6 : v < 4 ? 4 : v > H - 3 ? 4 : v > H - 6 ? 1 : 2;
      const s = ((x + v * 1.2) % 34 + 34) % 34;
      if (s < 4 && v > 3 && v < H - 3) k += 2;
      if (hash(x, y) > 0.97) k += 1;
      return glassPick(k);
    }), "#1c4c7c");
    part(() => poly([E, B, down(B), down(E)], M(["#24648c", "#3c84ac", "#58a4c8", "#84c8e0", "#b8e8f4"]), (x, y) => {
      const v = y - (E[1] + (B[1] - E[1]) * (x - E[0]) / (B[0] - E[0]));
      return v < 2 ? 0.95 : v > H - 3 ? 0.6 : 0.3 + (((x - v) % 19 + 19) % 19 < 3 ? 0.35 : 0);
    }), "#1c4c7c");
    part(() => scan(D[0], A[1], B[0], E[1], (x, y) => {
      const [u, v] = uv(x, y);
      if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
      let t = 4.6 - u * 1.3 - v * 1.1 + (noise(x * 0.07, y * 0.07) - 0.5) * 0.9 + (hash(x, y) - 0.5) * 0.5;
      const s = u * 1.6 + v * 0.9;
      if (s > 0.42 && s < 0.56) t += 1.7; else if (s > 0.62 && s < 0.66) t += 1.4;
      if (s > 1.5 && s < 1.58) t += 1.2;
      if (u < 0.025 || v < 0.04) t = 6;
      else if (u > 0.975 || v > 0.96) t = 5;
      else if (u < 0.055 || v < 0.085 || u > 0.945 || v > 0.915) t -= 1.3;
      return glassPick(Math.round(t));
    }), "#1c4c7c");
    path([[A[0] + 8, A[1] + 9], [A[0] + 8, A[1] + H + 4]], "#b8e8f6");
    path([[D[0] + 10, D[1] + 1], [A[0] + 8, A[1] + H + 4], [B[0] - 14, B[1] + 2]], "#b8e8f6");
    path([[D[0] + 12, D[1] + 2], [A[0] + 10, A[1] + H + 5], [B[0] - 16, B[1] + 3]], "#78c0e0");
  }
  function corner(p, q, r) {
    const l = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const a = l(p, q, 0.2), b = l(p, r, 0.27);
    part(() => { tube([a, p, b], 2.7, 2.7, SILVER); ell(p[0], p[1], 4, 3.5, SILVER); }, "#1c2444", true);
    ell(p[0], p[1], 2, 1.5, "#626e94"); px(p[0] - 1, p[1] - 1, "#ffffff");
  }
  function frames() {
    for (const p of [D, E, B]) part(() => { rr(p[0] - 2, p[1] + 1, 5, H + 1, 1, SILVER); ell(p[0], p[1] + H + 1, 3, 2.5, SILVER); }, "#1c2444");
    corner(A, B, D); corner(B, A, E); corner(D, A, E); corner(E, B, D);
  }
  const CR = [
    [[84, 76], [74, 72], [69, 65], [56, 63], [50, 55], [47, 45]],
    [[84, 76], [94, 72], [105, 75], [113, 68], [127, 68], [142, 62]],
    [[84, 76], [80, 85], [67, 87], [58, 96], [40, 93], [24, 91]],
    [[84, 76], [92, 83], [90, 92], [103, 97], [107, 105], [117, 112]],
    [[69, 65], [73, 56], [68, 49]],
    [[105, 75], [108, 85], [121, 87]],
    [[67, 87], [69, 97], [62, 101]]
  ];
  function scene(f, t) {
    const bob = Math.round(Math.sin(t) * 3);
    const lay = 8;
    cached("slab", () => { slab(); frames(); }, null, 0, lay + bob);
    const grow = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 30 ? 1 : f < 40 ? 1 - (f - 30) / 10 : 0;
    const Y = bob + lay;
    if (grow > 0) {
      for (let c = 0; c < CR.length; c++) {
        const p = CR[c], reach = c < 4 ? grow * (p.length - 1) : Math.max(0, grow * 1.8 - 0.8) * (p.length - 1);
        for (let i = 0; i < p.length - 1; i++) {
          const k = Math.min(1, reach - i);
          if (k <= 0) break;
          const x = p[i][0] + (p[i + 1][0] - p[i][0]) * k, y = p[i][1] + (p[i + 1][1] - p[i][1]) * k;
          line(p[i][0], p[i][1] + Y + 1, x, y + Y + 1, "#2c6c9c", c < 4 && i < 2 ? 3 : 2);
          line(p[i][0], p[i][1] + Y, x, y + Y, "#ffffff", c < 4 && i < 2 ? 2 : 1);
        }
      }
      if (grow > 0.5) spark(84, 76 + Y, f >= 18 && f < 30 ? 6 + Math.round(Math.sin(f * 1.3) * 2) : 4, "#a8ecff");
    }
    for (let i = 0; i < 7; i++) {
      const x = 22 + hash(i, 3) * 116, y = 136 + hash(i, 8) * 12 + Math.sin(t * 2 + i * 1.9) * 3;
      if (y > 150) continue;
      part(() => poly([[x - 3, y], [x, y - 4 - (i % 3)], [x + 4, y + 1], [x + 1, y + 3]], M(["#78c0e0", "#b8e8f6", "#f4feff"])), "#2c6c9c");
    }
    twinkle(f, 2, 48, 37 + Y, "#a8ecff", 6);
    twinkle(f, 20, 147, 60 + Y, "#a8ecff", 5);
    twinkle(f, 34, 62, 70 + Y, "#a8ecff", 6);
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
return fragile_glass_walkway_hi;
},
function(){
const bg_desert_star_caravan_hi = (() => {
  // 三日月と砂丘の稜線を進む夜の隊商遠景　12fps・48コマ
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

  const SKY = ["#070824", "#0c1038", "#141c50", "#1e2c6a", "#2c4084", "#485898", "#7468a0"].map(C);
  const MOON = M(["#c89c50", "#ecc868", "#fce894", "#fff8c8", "#ffffee"]);
  const X0 = 11, Y0 = 16, X1 = 152, Y1 = 148;
  function inFrame(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const r = 26;
    const dx = x < X0 + r ? X0 + r - x : x > X1 - r ? x - X1 + r : 0;
    const dy = y < Y0 + r ? Y0 + r - y : y > Y1 - r ? y - Y1 + r : 0;
    return dx * dx + dy * dy <= r * r;
  }
  const ridge1 = x => 92 + Math.sin(x * 0.045 + 1.2) * 9 + Math.sin(x * 0.11) * 3;
  const ridge2 = x => 108 + Math.sin(x * 0.036 - 0.5) * 7;
  const ridge3 = x => 131 + Math.sin(x * 0.05 + 2.6) * 8;
  function sky() {
    part(() => scan(X0, Y0, X1, Y1, (x, y) => {
      if (!inFrame(x, y)) return 0;
      let k = (y - Y0) / 82 * 6 + (((x & 1) * 2 + (y & 1) * 3) % 4) / 4 - 0.4;
      if (noise(x * 0.04 + y * 0.022, y * 0.09 - x * 0.035) > 0.66) k += 0.8;
      k = Math.floor(k);
      return SKY[k < 0 ? 0 : k > 6 ? 6 : k];
    }), "#05061a");
    for (let i = 0; i < 90; i++) {
      const x = X0 + 4 + hash(i, 1) * 132, y = Y0 + 3 + hash(i, 2) * 66;
      if (inFrame(x, y)) px(x, y, i % 5 === 0 ? "#fff4c0" : i % 3 ? "#8498d8" : "#d8e4ff");
    }
    for (let i = 0; i < 3; i++) ell(118, 42, 21 - i * 3, 21 - i * 3, ["#1a2660", "#223070", "#2c3c80"][i]);
    scan(100, 24, 136, 60, (x, y) => {
      const a = Math.hypot(x - 118, y - 42), b = Math.hypot(x - 126, y - 37);
      if (a > 15.4 || b < 14) return 0;
      return tone(MOON, 1 - (b - 14) * 0.035 - (a > 13.6 ? 0.2 : 0) + (x < 108 ? 0.1 : -0.1), x, y);
    });
  }
  function dune(ridge, cols, seed, edge) {
    part(() => scan(X0, 74, X1, Y1, (x, y) => {
      const r = ridge(x);
      if (y < r || !inFrame(x, y)) return 0;
      const d = y - r, slope = ridge(x + 4) - ridge(x - 4);
      let k = slope < -0.6 + d * 0.06 ? 3 : slope > 0.4 - d * 0.04 ? 1 : 2;
      if (d < 1.5) k = 4;
      const rip = (y * 0.5 + Math.sin(x * 0.09 + seed) * 4 + x * 0.12) % 6;
      if (d > 5 && rip < 1) k -= 1;
      if (hash(x, y + seed) > 0.95) k += 1;
      return C(cols[k < 0 ? 0 : k > 4 ? 4 : k]);
    }), edge);
  }
  function camel(x, y, step, seed, f) {
    const c = "#140c24", rim = "#8c70b0";
    const sw = [Math.sin(step), Math.sin(step + Math.PI), Math.sin(step + Math.PI / 2), Math.sin(step + Math.PI * 1.5)];
    const b = Math.round(Math.abs(Math.sin(step)) * 1.2);
    const clip = (px0, py0) => inFrame(px0, py0);
    if (x < X0 - 14 || x > X1 + 14) return;
    const seg = (a, b2, w) => {
      const n = Math.ceil(Math.max(Math.abs(b2[0] - a[0]), Math.abs(b2[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const X = Math.round(a[0] + (b2[0] - a[0]) * i / n), Y = Math.round(a[1] + (b2[1] - a[1]) * i / n);
        for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < w; dy++) if (clip(X + dx, Y + dy)) px(X + dx, Y + dy, c);
      }
    };
    const blob = (cx, cy, rx, ry) => scan(cx - rx, cy - ry, cx + rx, cy + ry, (X, Y) => {
      const u = (X - cx) / (rx + 0.3), v = (Y - cy) / (ry + 0.3);
      if (u * u + v * v > 1 || !inFrame(X, Y)) return 0;
      return C(u * u + v * v > 0.55 && v < -0.3 && u > -0.4 ? rim : c);
    });
    const yy = y - b;
    [-7, -4, 6, 9].forEach((ox, i) => {
      const knee = [x + ox + sw[i] * 1.5, yy + 6], foot = [x + ox + sw[i] * 4, y + 14 - Math.max(0, Math.cos(step + i * 1.6)) * 2];
      seg([x + ox, yy], knee, 2); seg(knee, foot, 2); seg(foot, [foot[0] + 1, foot[1]], 2);
    });
    blob(x, yy - 1, 11, 6);
    blob(x - 1, yy - 7, 6, 5);
    seg([x + 8, yy - 2], [x + 13, yy - 4], 4);
    seg([x + 13, yy - 5], [x + 14, yy - 13], 3);
    blob(x + 17, yy - 13, 4, 3);
    seg([x + 15, yy - 17], [x + 15, yy - 16], 2);
    seg([x - 11, yy - 2], [x - 13, yy + 5], 1);
    blob(x - 1, yy - 13, 3, 4);
    blob(x - 1, yy - 18, 2, 2);
    seg([x - 1, yy - 12], [x + 7, yy - 10], 2);
    if (inFrame(x - 3, yy - 11)) { px(x - 3, yy - 11, "#c43c58"); px(x - 2, yy - 11, "#c43c58"); px(x - 2, yy - 10, "#c43c58"); px(x - 1, yy - 10, "#e45868"); }
    const swing = Math.round(Math.sin(step + seed) * 1.6);
    const lx = x + 8 + swing, ly = yy + 2;
    seg([x + 9, yy - 8], [lx + 1, ly - 3], 1);
    const glow = 6 + Math.sin(f * TAU / 16 + seed * 2) * 1.6;
    scan(lx - 9, ly - 9, lx + 9, ly + 9, (X, Y) => {
      const d = Math.hypot(X - lx, Y - ly);
      if (d > glow + 1 || !inFrame(X, Y) || ((X + Y) & 1)) return 0;
      return C(d < glow * 0.62 ? "#e08c38" : "#84486c");
    });
    if (inFrame(lx, ly)) {
      rr(lx - 2, ly - 2, 5, 6, 1, "#ffc040"); rr(lx - 1, ly - 1, 3, 4, 0, "#fff4a8");
      line(lx - 2, ly - 3, lx + 2, ly - 3, "#4c2c14"); line(lx - 2, ly + 4, lx + 2, ly + 4, "#4c2c14");
    }
  }
  function front() {
    dune(ridge2, ["#201438", "#342050", "#4c2c60", "#6c3c70", "#a86488"], 3, "#1c0c30");
  }
  function scene(f, t) {
    cached("sky", sky, null);
    for (let i = 0; i < 14; i++) {
      const x = X0 + 10 + hash(i, 61) * 120, y = Y0 + 7 + hash(i, 67) * 54;
      if (Math.hypot(x - 118, y - 42) < 20 || !inFrame(x, y)) continue;
      const v = Math.sin(t * 2 + i * 2.3);
      spark(x, y, v > 0.75 ? 4 : v > 0.2 ? 2 : 1, "#a8c0ff");
    }
    const k = (f - 20);
    if (k >= 0 && k < 12) { const x = 62 - k * 3, y = 26 + k * 1.5; line(x, y, x + 10, y - 5, "#8498d8"); line(x, y, x + 4, y - 2, "#ffffff"); }
    cached("far", () => dune(ridge1, ["#1c1844", "#282258", "#3c2e6a", "#58427c", "#8c6c98"], 1, "#141038"), null);
    for (let i = -1; i < 4; i++) {
      const x = Math.round(24 + i * 48 + f);
      camel(x, Math.round(ridge1(x)) - 11, t * 4, ((i - Math.floor(f / 48)) & 1) * 2, f);
    }
    cached("mid", front, null);
    cached("near", () => {
      dune(ridge3, ["#140c28", "#1e1234", "#2c1a44", "#422656", "#7c4c78"], 7, "#10081c");
      for (const [x, y] of [[30, 138], [40, 143], [126, 136]]) for (let i = -3; i <= 3; i++) path([[x, y], [x + i * 2, y - 6 + Math.abs(i)]], "#0c0618");
    }, null);
    twinkle(f, 0, 40, 34, "#a8c0ff", 7);
    twinkle(f, 24, 84, 48, "#fff0a0", 6);
    twinkle(f, 36, 134, 66, "#a8c0ff", 5);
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
return bg_desert_star_caravan_hi;
},
function(){
const toy_wooden_bowling_animals_hi = (() => {
  // 動物顔の木製ピンが並ぶ室内ボウリング　12fps・48コマ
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

  const WOOD = M(["#8c5424", "#b87c3c", "#dca45c", "#f4c884", "#ffe4b0", "#fff6da"], TX.grain, 0.8);
  const PANDA = M(["#9c8c80", "#c8bcac", "#e8e0d0", "#fbf6ea", "#ffffff"], TX.soft, 1);
  const DARK = M(["#14101c", "#28202c", "#3e3440", "#5c505c"], TX.soft, 1);
  const BROWN = M(["#4c2410", "#74401c", "#a0602c", "#c88444", "#ecac68"], TX.grain, 0.8);
  const PINK = M(["#c85c70", "#ec8c94", "#ffb8b8", "#ffdcd4"]);
  const RED = M(["#4c0410", "#8c0c1c", "#c41c24", "#ec3c30", "#ff7c60", "#ffc0a0"], TX.grain, 1.6);
  const STRIPE = [["#2c8cc4", "#5cc0ec"], ["#e4447c", "#ff84a8"], ["#2c9c54", "#64d080"]];
  const FOOT = 138;
  function profile(y) {
    const P = [[68, 13], [74, 14], [82, 11], [88, 10.5], [96, 14], [108, 19], [120, 20], [130, 17], [138, 13]];
    for (let i = 1; i < P.length; i++) if (y <= P[i][0]) {
      const s = (y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]);
      return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * s * s * (3 - 2 * s);
    }
    return 13;
  }
  function pin(kind, X, lean) {
    const wood = kind === 2 ? PANDA : kind === 1 ? PANDA : WOOD;
    const at = y => Math.round((FOOT - y) * lean);
    const mat = kind === 0 ? WOOD : wood;
    const ear = (dx, dy) => [X + dx + at(dy), dy];
    if (kind === 0) for (const s of [-1, 1]) { const e = ear(s * 17, 36); part(() => ell(e[0], e[1], 9, 9, BROWN), "#2c1004"); ell(e[0], e[1] + 1, 4.5, 4.5, PINK); }
    if (kind === 1) for (const s of [-1, 1]) { const a = ear(s * 8, 42), b = ear(s * 12, 23); part(() => tube([a, b], 7.5, 6.5, PANDA), "#4c3c34"); tube([ear(s * 8, 39), ear(s * 11.5, 25)], 3.5, 3, PINK); }
    if (kind === 2) for (const s of [-1, 1]) { const e = ear(s * 17, 36); part(() => ell(e[0], e[1], 9, 9, DARK), "#08040c"); }
    part(() => scan(X - 34, 68, X + 34, FOOT + 3, (x, y) => {
      const c = X + at(y), w = profile(Math.min(y, FOOT)), u = (x - c) / w;
      if (Math.abs(u) > 1) return 0;
      if (y > FOOT + Math.sqrt(1 - u * u) * 3) return 0;
      const light = 0.62 - u * 0.34 + Math.sqrt(1 - u * u) * 0.18 - 0.1 + (u > -0.62 && u < -0.4 ? 0.2 : 0);
      const band = y - Math.round(u * u * -3);
      if (band >= 87 && band <= 93) return C(STRIPE[kind][u < 0.2 && band < 91 ? 1 : 0]);
      if (band >= 95 && band <= 97) return C(STRIPE[kind][u < 0 ? 1 : 0]);
      if (kind === 2 && band > 100 && band < 116) return tone(DARK, light, x, y);
      return tone(mat, light, x - at(y), y);
    }), "#3c2010", true);
    const hx = X + at(54), hy = 54;
    const head = kind === 0 ? WOOD : PANDA;
    part(() => ell(hx, hy, 23, 21, head), "#3c2010", true);
    if (kind === 2) { part(() => { ell(hx - 10, hy - 1, 6.5, 8, DARK, 0.6); ell(hx + 10, hy - 1, 6.5, 8, DARK, -0.6); }, null); }
    if (kind === 0) { part(() => ell(hx, hy + 8, 10, 8, PANDA), "#8c5424"); }
    ell(hx - 15, hy + 7, 3.5, 2.5, "#ff9c98"); ell(hx + 15, hy + 7, 3.5, 2.5, "#ff9c98");
    ell(hx, hy + 5, 3.5, 2.5, kind === 1 ? "#e4607c" : "#2c141c"); px(hx - 1, hy + 4, "#ffffff");
    path([[hx - 5, hy + 10], [hx - 2, hy + 12], [hx, hy + 9], [hx + 2, hy + 12], [hx + 5, hy + 10]], "#4c2018");
    if (kind === 1) { rr(hx - 2, hy + 12, 5, 4, 1, "#ffffff"); line(hx, hy + 12, hx, hy + 15, "#b8a898"); for (const s of [-1, 1]) { line(hx + s * 9, hy + 6, hx + s * 20, hy + 3, "#a89888"); line(hx + s * 9, hy + 9, hx + s * 20, hy + 11, "#a89888"); } }
  }
  function eyes(kind, X, lean, blink) {
    const hx = X + Math.round((FOOT - 54) * lean), hy = 54;
    for (const x of [hx - 9, hx + 9]) {
      if (blink) path([[x - 3, hy - 1], [x, hy + 1], [x + 3, hy - 1]], kind === 2 ? "#ffffff" : "#241018", 2);
      else {
        if (kind === 2) ell(x, hy - 1, 3.5, 4, "#ffffff");
        ell(x, hy - 1, 2.5, 3.5, "#180c18"); rr(x - 2, hy - 4, 2, 2, 0, "#ffffff");
      }
    }
  }
  function ball(x, y, ang) {
    part(() => ell(x, y, 14, 14, RED), "#2c0008", true);
    for (let k = 0; k < 3; k++) {
      const a = ang + k * 0.9;
      path(bez([x + Math.cos(a) * 13, y + Math.sin(a) * 13], [x + Math.cos(a + 0.9) * 6, y + Math.sin(a + 0.9) * 6], [x + Math.cos(a + 2) * 6, y + Math.sin(a + 2) * 6], [x + Math.cos(a + 2.8) * 13, y + Math.sin(a + 2.8) * 13], 12), k ? "#8c0c1c" : "#ffd870");
    }
    ell(x - 5, y - 6, 3.5, 2.5, "#ffd8c4", -0.6); px(x - 6, y - 7, "#ffffff");
  }
  function scene(f) {
    const roll = ease(f, 4, 20), back = ease(f, 24, 46);
    const bx = Math.round(136 - 8 * roll + 8 * back);
    const hitT = f >= 18 ? (f - 18) / 26 : -1;
    const wob = i => hitT >= 0 && hitT < 1 ? Math.sin(hitT * TAU * 3 - i * 0.9) * (1 - hitT) * 0.05 * (3 - i * 0.3) / 2 : 0;
    for (const [x, w] of [[40, 19], [78, 19], [114, 17]]) ell(x, 142, w, 4, "#b4bcd4");
    ell(bx, 145, 12, 3, "#b4bcd4");
    for (const [kind, x, lean] of [[0, 40, -wob(2) - 0.014], [2, 111, -wob(0)], [1, 75, -wob(1) * 1.1]]) {
      const q = Math.round(lean / 0.02), shut = kind === 0 ? f >= 30 && f < 33 : kind === 1 ? f >= 12 && f < 15 : f >= 40 && f < 43;
      cached("pin" + kind + ":" + q, () => pin(kind, x, q * 0.02), null);
      eyes(kind, x, q * 0.02, shut);
    }
    ball(bx, 132, (bx - 136) / 14 - 1.2);
    if (f >= 18 && f < 26) for (let i = 0; i < 5; i++) {
      const a = -2.6 + i * 0.5, r = 6 + (f - 18) * 1.8;
      line(128 + Math.cos(a) * r, 112 + Math.sin(a) * r, 128 + Math.cos(a) * (r + 6), 112 + Math.sin(a) * (r + 6), "#f4a818", 2);
    }
    if (f >= 8 && f < 20) for (let i = 0; i < 3; i++) line(146 - i, 112 + i * 7, 151, 112 + i * 7, "#8c98c0");
    twinkle(f, 22, 56, 26, "#ffd83c", 6);
    twinkle(f, 32, 134, 44, "#ffd83c", 5);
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
return toy_wooden_bowling_animals_hi;
},
function(){
const resistance_band_loop_hi = (() => {
  // 伸縮して筋力を鍛える鮮やかなゴム運動帯　12fps・48コマ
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

  const PINK = M(["#7c1034", "#b81c48", "#ec3c5c", "#ff6c6c", "#ff9c8c", "#ffd0c0"], TX.soft);
  const AQUA = M(["#0c4470", "#14709c", "#1ca0c4", "#44c8dc", "#8ce8ec", "#d4fcfc"], TX.soft);
  const BLACK = M(["#100c1c", "#242034", "#3c3854", "#5c5878"], TX.cloth);
  function loop(cx, cy, rx, ry, m, tilt, from, to) {
    const pts = [];
    const a0 = from === undefined ? 0 : from, a1 = to === undefined ? TAU : to, n = Math.ceil((a1 - a0) / TAU * 40);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      pts.push([cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
    }
    return pts;
  }
  function band(pts, th, m, edge) {
    part(() => tube(pts, th, th, m), edge, !!edge);
    if (!edge) for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const nx = -(q[1] - p[1]) / l * (th + 0.8), ny = (q[0] - p[0]) / l * (th + 0.8);
      for (const k of [1, -1]) line(p[0] + nx * k, p[1] + ny * k, q[0] + nx * k, q[1] + ny * k, "#3c0418");
    }
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      let nx = -dy / l, ny = dx / l;
      if (ny > 0) { nx = -nx; ny = -ny; }
      const o = th * 0.45;
      if (i % 9 < 6) line(p[0] + nx * o, p[1] + ny * o, q[0] + nx * o, q[1] + ny * o, m === PINK ? "#ffd0c0" : "#d4fcfc", i % 9 > 1 && i % 9 < 4 ? 2 : 1);
      line(p[0] - nx * (o + 1), p[1] - ny * (o + 1), q[0] - nx * (o + 1), q[1] - ny * (o + 1), m === PINK ? "#b81c48" : "#14709c");
    }
  }
  function label(x, y, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang), q = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    part(() => poly([q(-10, -6), q(10, -6), q(10, 6), q(-10, 6)], BLACK), "#08040c", true);
    for (const u of [-5, 1]) { const a = q(u, -4), b = q(u + 4, 4); line(a[0], a[1], b[0], b[1], "#ffe874", 2); }
  }
  function scene(f) {
    let s;
    if (f < 6) s = -0.06 * Math.sin(f / 6 * Math.PI);
    else if (f < 18) s = ease(f, 6, 18);
    else if (f < 28) s = 1 + Math.sin((f - 18) * 2.4) * 0.025;
    else { const k = (f - 28) / 20; s = Math.cos(k * TAU * 1.75) * Math.pow(1 - k, 2); }
    const rx = 31 + s * 10, ry = 42 - s * 13, th = 8.5 - s * 2.2, gap = 20 + s * 4;
    const LX = 82 - gap, RX = 82 + gap, CY = 82;
    band(loop(LX, CY, rx, ry, PINK, -0.12), th, PINK, "#3c0418");
    band(loop(RX, CY, rx, ry, AQUA, 0.12), th, AQUA, "#041c38");
    let best = null;
    const P = loop(LX, CY, rx, ry, PINK, -0.12, -1.6, 0);
    const Q = loop(RX, CY, rx, ry, AQUA, 0.12);
    let near = 1e9;
    for (const p of P) for (const q of Q) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < near && p[1] < CY) { near = d; best = p; } }
    const ang = Math.atan2((best[1] - CY) / ry, (best[0] - LX) / rx);
    band(loop(LX, CY, rx, ry, PINK, -0.12, ang - 0.35, ang + 0.35), th, PINK, null);
    label(LX - rx * Math.cos(0.12), CY + rx * Math.sin(0.12), 1.45);
    label(RX + rx * Math.cos(0.12), CY + rx * Math.sin(0.12), -1.45);
    if (s > 0.5) {
      for (const y of [28, 136]) { line(64 - (y > 80 ? 0 : 4), y, 100 + (y > 80 ? 0 : 4), y, "#9ca8cc"); line(64, y, 70, y - 4, "#9ca8cc"); line(64, y, 70, y + 4, "#9ca8cc"); line(100, y, 94, y - 4, "#9ca8cc"); line(100, y, 94, y + 4, "#9ca8cc"); }
    }
    twinkle(f, 20, LX - 20, CY - ry + 2, "#ffc4d0", 6);
    twinkle(f, 34, RX + 20, CY - ry + 6, "#a8f4ff", 5);
    twinkle(f, 4, 82, 136, "#ffe874", 4);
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
return resistance_band_loop_hi;
},
function(){
const beefeater_tudor_bonnet_hi = (() => {
  // 金の帯飾りが巻かれた平たい丸帽チュードル　12fps・48コマ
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

  const VELVET = M(["#06040c", "#110c1c", "#1e172e", "#2e2444", "#43365e", "#63547c"], TX.velvet);
  const GOLD = M(["#5c3404", "#96600c", "#cc921c", "#f4c438", "#ffe87c", "#fffbd8"], TX.soft, 1.4);
  const RED = M(["#54040c", "#8c0c18", "#c41c24", "#ec4438", "#ff8c74"]);
  const WHITE = M(["#8c88a4", "#b8b4cc", "#e0dcec", "#fbf8ff", "#ffffff"]);
  function brim() {
    part(() => scan(12, 90, 152, 146, (x, y) => {
      const u = (x - 82) / 68, v = (y - 111) / 25, v2 = (y - 117) / 25;
      const top = u * u + v * v <= 1;
      if (!top && u * u + v2 * v2 > 1 && !(Math.abs(u) <= 1 && y >= 111 && y <= 117)) return 0;
      if (!top) return tone(VELVET, 0.14 - u * 0.1 + (y > 134 ? -0.05 : 0), x, y);
      const r = Math.hypot(u, v), a = Math.atan2(v, u);
      let t = 0.5 - u * 0.24 - v * 0.14 + Math.sin(a * 22) * 0.04;
      if (r > 0.93) t += v < 0 ? 0.3 : 0.18;
      else if (r > 0.84 && r < 0.87) t -= 0.25;
      return tone(VELVET, t, x, y);
    }), "#000000");
  }
  function crown(sway) {
    part(() => scan(24, 28, 140, 110, (x, y) => {
      const k = Math.max(0, (100 - y) / 58), cx = 82 + sway * k;
      const u = (x - cx) / 53, v = (y - 70) / 31;
      const a = Math.atan2(y - 57, x - cx);
      const wav = 1 + Math.cos(a * 14 + sway * 0.22) * 0.04;
      const d = Math.hypot(u, v) / wav;
      const lower = y > 70 && y < 104 && Math.abs(x - cx) < 46 - Math.max(0, y - 82) * 0.25;
      if (d > 1 && !lower) return 0;
      const dx = (x - cx) / 52, dy = (y - 57) / 27;
      const ang = Math.atan2(dy, dx), r = Math.hypot(dx, dy);
      let t = 0.54 - u * 0.3 - v * 0.24;
      const pl = Math.sin(ang * 14 + sway * 0.25 + r * 1.4);
      if (r > 0.18) t += pl * (0.1 + Math.min(1, r) * 0.15);
      if (r > 0.18 && pl > 0.93) t += 0.1;
      if (r < 0.2) t = 0.35 - (r < 0.11 ? -0.3 + v * 0.3 : 0.15);
      if (d > 0.93 && y < 66) t += 0.2;
      return tone(VELVET, t, x, y);
    }), "#000000", true);
  }
  function hatband(f) {
    const yTop = x => 82 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 82) / 50, 2))) * 12;
    part(() => scan(33, 80, 131, 110, (x, y) => {
      const d = y - yTop(x);
      if (d < 0 || d > 13 || Math.abs(x - 82) > 48) return 0;
      const u = (x - 82) / 48, light = 0.7 - u * 0.32 - Math.abs(u) * 0.12;
      if (d < 2 || d > 11) return tone(GOLD, light + (d < 1 ? 0.15 : -0.05), x, y);
      const th = Math.asin(u) * 48;
      const seg = ((th + d * 1.1 + 200) % 18) / 18;
      return tone(seg < 0.4 ? RED : seg < 0.55 ? GOLD : seg < 0.95 ? WHITE : GOLD, light, x, y);
    }), "#140408", true);
    for (const u of [-0.56, 0, 0.56]) {
      const x = Math.round(82 + u * 48), y = Math.round(yTop(x) + 6);
      part(() => ell(x, y, u ? 6 : 8, 8, GOLD), "#3c1c00", true);
      ell(x, y, u ? 3 : 4, 4, "#8c0c18"); ell(x - 1, y - 1, 2, 2, "#ec4438"); px(x - 2, y - 2, "#ffffff");
      for (let i = 0; i < 8; i++) px(x + Math.cos(i * TAU / 8) * (u ? 4.5 : 6), y + Math.sin(i * TAU / 8) * 6, "#fffbd8");
    }
  }
  function rosette(x, y, r, f) {
    const turn = Math.sin(f * TAU / 48) * 0.12;
    const layer = (rad, m, n, off) => part(() => {
      for (let i = 0; i < n; i++) { const a = i * TAU / n + off + turn; ell(x + Math.cos(a) * rad * 0.62, y + Math.sin(a) * rad * 0.62, rad * 0.44, rad * 0.44, m); }
      ell(x, y, rad * 0.7, rad * 0.7, m);
    }, "#1c0408", true);
    part(() => { poly([[x - 6, y + 6], [x - 13, y + 27], [x - 7, y + 23], [x - 3, y + 29], [x + 3, y + 8]], RED); poly([[x, y + 8], [x + 6, y + 28], [x + 9, y + 22], [x + 14, y + 24], [x + 8, y + 5]], WHITE); }, "#1c0408", true);
    layer(r, RED, 12, 0);
    layer(r * 0.68, WHITE, 9, 0.3);
    layer(r * 0.4, GOLD, 7, 0.1);
    ell(x, y, 2, 2, "#8c0c18");
  }
  function scene(f, t) {
    const sway = Math.round(Math.sin(t) * 3);
    cached("brim", brim, null);
    cached("crown" + sway, () => crown(sway), null);
    cached("band", () => hatband(0), null);
    rosette(40, 92, 15, Math.floor(f / 4) * 4);
    const sweep = 30 + (f % 24) * 5.5;
    if (sweep < 130) for (let j = 2; j < 11; j++) {
      const x = sweep - j * 0.6, y = 82 + Math.sqrt(Math.max(0, 1 - Math.pow((x - 82) / 50, 2))) * 12 + j;
      px(x, y, "#ffffff"); px(x + 1, y, "#fff4b0");
    }
    twinkle(f, 4, 82, 97, "#ffe66d", 8);
    twinkle(f, 18, 109, 97, "#ffe66d", 6);
    twinkle(f, 30, 56, 95, "#ffe66d", 6);
    twinkle(f, 40, 122, 52, "#ffe66d", 5);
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
return beefeater_tudor_bonnet_hi;
},
function(){
const oat_milk_maple_latte_hi = (() => {
  // 楓蜜の泡がとろけるオーツミルクラテ杯　12fps・48コマ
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

  const CERAMIC = M(["#8c6c5c", "#b89c80", "#dcc4a0", "#f0ddb8", "#fcefd0", "#fffaea"], TX.speck, 1.2);
  const FOAM = M(["#b8906c", "#d8b48c", "#efd4ac", "#fbe8c8", "#fff6e2", "#ffffff"], null);
  const SYRUP = M(["#5c1c04", "#8c3404", "#c05808", "#e88414", "#ffb034", "#ffdc80"], TX.soft, 1.6);
  const WOOD = M(["#3c1c0c", "#5c2c12", "#844418", "#ac6424", "#d08c3c"], TX.wood);
  const half = y => y < 118 ? 43 - Math.max(0, y - 90) * 0.04 : 42 - Math.pow((y - 118) / 24, 2) * 12;
  function base_() {
    part(() => tube(bez([111, 82], [152, 76], [152, 130], [104, 126], 24), 8, 8, CERAMIC), "#4c2c1c", true);
    part(() => { ell(74, 147, 62, 7, WOOD); }, "#1c0804");
    part(() => ell(74, 144, 52, 6, WOOD), "#1c0804", true);
    part(() => scan(30, 72, 118, 145, (x, y) => {
      const w = half(Math.min(y, 140)), u = (x - 74) / w;
      if (Math.abs(u) > 1) return 0;
      if (y > 137 + Math.sqrt(1 - u * u) * 7) return 0;
      let t = 0.66 - u * 0.34 + Math.sqrt(1 - u * u) * 0.14 - 0.08 - (y - 100) * 0.0022;
      if (u > -0.74 && u < -0.56 && y > 84 && y < 128) t += 0.22;
      if (u > 0.84) t += 0.12;
      if (y > 132 + Math.sqrt(1 - u * u) * 5) return tone(WOOD, t + 0.05, x, y);
      return tone(CERAMIC, t, x, y);
    }), "#4c2c1c", true);
    const LEAF = [[76, 97], [80, 106], [87, 102], [85, 111], [94, 111], [89, 117], [92, 121], [80, 120], [79, 124], [77, 120], [65, 121], [68, 117], [62, 111], [72, 111], [69, 102], [73, 106]];
    part(() => poly(LEAF, SYRUP), "#7c3c0c");
    path([[78, 101], [78, 130]], "#8c3404"); path([[78, 116], [68, 110]], "#8c3404"); path([[78, 116], [88, 110]], "#8c3404");
    part(() => ell(74, 74, 43, 9, CERAMIC), "#4c2c1c");
    ell(74, 74, 39, 6, "#8c5c3c");
  }
  function foam() {
    part(() => {
      ell(74, 72, 39, 9, FOAM);
      for (const [x, y, rx, ry] of [[47, 66, 13, 10], [101, 66, 13, 10], [62, 63, 17, 13], [87, 62, 17, 13], [74, 55, 21, 17], [58, 54, 11, 10], [93, 53, 11, 9], [76, 42, 14, 11], [71, 34, 8, 6]]) part(() => ell(x, y, rx, ry, FOAM), "#c89c74");
    }, "#6c4424");
    for (let i = 0; i < 70; i++) {
      const x = 42 + hash(i, 5) * 64, y = 40 + hash(i, 6) * 34;
      if (Math.hypot((x - 74) / 34, (y - 60) / 22) > 1) continue;
      px(x, y, "#c89c74"); px(x + 1, y, "#ffffff"); if (i % 3 === 0) { px(x, y - 1, "#ffffff"); px(x + 1, y + 1, "#d8b48c"); }
    }
  }
  const drizzle = [[[46, 62], [60, 48], [66, 60], [78, 40], [84, 56], [96, 48], [98, 62], [108, 66]], [[52, 70], [68, 68], [76, 72], [92, 66], [100, 72]]];
  function syrup() {
    part(() => {
      tube(drizzle[0], 2.6, 2.6, SYRUP);
      tube(drizzle[1], 2.4, 2.4, SYRUP);
      tube([[72, 36], [78, 40]], 3, 2.6, SYRUP);
      tube([[52, 70], [42, 72], [40, 80]], 3.4, 3, SYRUP);
      tube([[100, 72], [105, 76], [106, 86]], 3.4, 2.6, SYRUP);
    }, "#4c1804", true);
  }
  function scene(f, t) {
    cached("base", base_, null);
    cached("foam", foam, null);
    cached("syrup", syrup, null);
    const d1 = 90 + Math.round(ease(f, 4, 28) * 14 - ease(f, 34, 46) * 14);
    const d2 = 90 + Math.round(ease(f, 20, 40) * 8);
    part(() => { tube([[40, 79], [40, d1 - 4]], 3, 1.8, SYRUP); ell(40, d1 - 2, 3.2, 4, SYRUP); }, "#4c1804", true);
    part(() => { tube([[106, 84], [106, d2 - 3]], 2.6, 1.6, SYRUP); ell(106, d2 - 1, 2.8, 3.4, SYRUP); }, "#4c1804");
    const pts = drizzle[0];
    const k = (f / 48) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), s = k - i;
    const gx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s, gy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s;
    ell(gx, gy - 1, 2, 1.5, "#fff4c0");
    spark(gx, gy - 1, 3 + (Math.floor(f / 3) % 2), "#ffdc80");
    for (let n = 0; n < 3; n++) {
      const x0 = [52, 96, 114][n], y0 = [40, 36, 50][n];
      for (let h = 0; h < 30; h++) {
        const ph = (h + f * 0.75 + n * 11) % 36;
        if (ph > 26) continue;
        const x = x0 + Math.sin(h * 0.22 - t * 2 + n * 2) * 4.5, y = y0 - h;
        const w = h > 22 ? 1 : h > 6 && ph > 6 && ph < 20 ? 3 : 2;
        rr(Math.round(x), Math.round(y), w + 1, 2, 0, "#a8a0c4");
        rr(Math.round(x), Math.round(y), w, 1, 0, "#ffffff");
      }
    }
    twinkle(f, 10, 46, 92, "#ffe8a8", 5);
    twinkle(f, 30, 134, 92, "#ffe8a8", 4);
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
return oat_milk_maple_latte_hi;
},
function(){
const enamel_cloisonne_jar_hi = (() => {
  // 深い青地に金線と牡丹が咲く七宝焼の蓋壺　12fps・48コマ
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

  const LAPIS = M(["#04062c", "#0a1050", "#10207c", "#1834a8", "#2854d0", "#4c84ec", "#a4ccff"], TX.speck, 1.6);
  const GOLD = M(["#5c3404", "#946010", "#c89420", "#f0c440", "#ffe880", "#fffbd8"], TX.soft, 1.4);
  const PINK = M(["#8c0c4c", "#c4206c", "#ec4490", "#ff74ac", "#ffacc8", "#ffe0ea"], null);
  const LEAF = M(["#043c34", "#0c6450", "#18906c", "#38bc88", "#8ce4b0"], null);
  const PROF = [[52, 22], [56, 30], [62, 44], [72, 54], [86, 58], [100, 55], [116, 45], [128, 34], [136, 30], [140, 32]];
  function half(y) {
    if (y <= PROF[0][0]) return PROF[0][1];
    for (let i = 1; i < PROF.length; i++) if (y <= PROF[i][0]) return PROF[i - 1][1] + (PROF[i][1] - PROF[i - 1][1]) * (y - PROF[i - 1][0]) / (PROF[i][0] - PROF[i - 1][0]);
    return 32;
  }
  const light = (u, y) => 0.5 - u * 0.32 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.2 - 0.1 - (y - 92) * 0.0024 + (u > -0.68 && u < -0.5 ? 0.24 : 0) + (u > 0.86 ? 0.14 : 0);
  const gold = (x, y, t) => tone(GOLD, (t || 0) + 0.66 - (x - 82) / 160 - (y - 90) / 300, x, y);
  function shape(y0, y1, hw, m, edge) {
    part(() => scan(82 - 64, y0, 82 + 64, y1, (x, y) => {
      const w = hw(y), u = (x - 82) / w;
      if (Math.abs(u) > 1) return 0;
      return tone(m, light(u, y) + (m === GOLD ? 0.12 : 0), x, y);
    }), edge, true);
  }
  function flower(cx, cy, r) {
    const petal = (a, d, rx, ry) => {
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.88;
      part(() => scan(x - rx - 2, y - rx - 2, x + rx + 2, y + rx + 2, (X, Y) => {
        const ca = Math.cos(a), sa = Math.sin(a), u = (X - x) * ca + (Y - y) * sa, v = -(X - x) * sa + (Y - y) * ca;
        const k = (u / ry) * (u / ry) + (v / rx) * (v / rx);
        const scallop = u > 0 ? 1 - Math.abs(Math.sin(v * 0.75)) * 0.14 : 1;
        if (k > scallop) return 0;
        const t = 0.34 + (u / ry) * 0.32 - (X - cx) / (r * 7) - (Y - cy) / (r * 6) + (Math.abs(v) < 0.8 && u < ry * 0.3 ? -0.18 : 0);
        return tone(PINK, t, X, Y);
      }), "#ffd860");
    };
    for (let i = 0; i < 7; i++) petal(i * TAU / 7 - 1.57, r * 0.58, r * 0.42, r * 0.45);
    for (let i = 0; i < 5; i++) petal(i * TAU / 5 - 1.2, r * 0.3, r * 0.3, r * 0.3);
    part(() => ell(cx, cy, r * 0.22, r * 0.2, GOLD), "#8c0c4c");
    for (let i = 0; i < 7; i++) { const a = i * TAU / 7; px(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.26, "#fffbd8"); }
  }
  function leaf(x, y, a, len) {
    const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    part(() => poly([q(0, 0), q(len * 0.3, -len * 0.34), q(len * 0.55, -len * 0.18), q(len * 0.75, -len * 0.28), q(len, 0), q(len * 0.7, len * 0.3), q(len * 0.45, len * 0.2), q(len * 0.25, len * 0.3)], LEAF), "#ffd860");
    path([q(2, 0), q(len * 0.55, -1), q(len - 3, 0)], "#f0c440");
    for (const k of [0.3, 0.55]) { path([q(len * k, 0), q(len * (k + 0.18), -len * 0.18)], "#f0c440"); path([q(len * k, 0), q(len * (k + 0.18), len * 0.17)], "#f0c440"); }
  }
  function swirl(x, y, r, dir) {
    let prev = null;
    for (let i = 0; i <= 34; i++) {
      const a = i / 34 * TAU * 1.5 * dir + 1, k = r * (1 - i / 44);
      const p = [x + Math.cos(a) * k, y + Math.sin(a) * k];
      if (prev) line(prev[0], prev[1], p[0], p[1], x < 82 ? "#ffe880" : "#c89420");
      prev = p;
    }
  }
  function jar() {
    shape(137, 151, y => y < 141 ? 33 : y < 147 ? 36 + (y - 141) * 0.6 : 38, GOLD, "#3c1c00");
    shape(56, 139, half, LAPIS, "#020318");
    for (const [x, y, r, d] of [[38, 80, 7, 1], [44, 112, 6, -1], [124, 78, 7, -1], [121, 110, 7, 1], [82, 128, 5, 1], [58, 66, 5, -1], [108, 65, 5, 1], [62, 127, 5, -1], [103, 126, 5, 1]]) swirl(x, y, r, d);
    leaf(70, 98, Math.PI - 0.55, 32);
    leaf(94, 102, 0.1, 32);
    leaf(74, 108, Math.PI * 0.66, 23);
    leaf(98, 84, -0.75, 23);
    flower(82, 94, 25);
    flower(57, 117, 9);
    flower(113, 89, 8);
    for (const [y0, y1] of [[57, 62], [130, 136]]) {
      part(() => scan(20, y0, 144, y1 + 5, (x, y) => {
        const w = half((y0 + y1) / 2), u = (x - 82) / w;
        if (Math.abs(u) > 1) return 0;
        const d = y - y0 - Math.sqrt(1 - u * u) * 4;
        if (d < 0 || d > y1 - y0) return 0;
        const bead = ((Math.asin(u) * w + 100) % 8);
        return d > 1 && d < y1 - y0 - 1 && bead < 3 ? C("#10207c") : gold(x, y, d < 1 ? 0.14 : -0.08);
      }), "#3c1c00");
    }
    shape(46, 55, y => y < 49 ? 27 : 24, GOLD, "#3c1c00");
    shape(26, 46, y => 6 + Math.sqrt(Math.max(0, 1 - Math.pow((46 - y) / 21, 2))) * 27, LAPIS, "#020318");
    for (let i = -3; i <= 3; i++) path(bez([82 + i * 2, 27], [82 + i * 7, 30], [82 + i * 9, 36], [82 + i * 9.6, 45], 12), "#f0c440");
    for (let i = -2; i <= 2; i++) { ell(82 + i * 14 - (i ? 0 : 0), 40 + Math.abs(i), 2.5, 2.5, PINK); px(82 + i * 14, 40 + Math.abs(i), "#ffe880"); }
    shape(43, 47, () => 35, GOLD, "#3c1c00");
    part(() => ell(82, 25, 9, 4, GOLD), "#3c1c00", true);
    part(() => ell(82, 17, 7.5, 7.5, GOLD), "#3c1c00", true);
    ell(79, 14, 2, 2, "#ffffff");
  }
  function scene(f) {
    cached("jar", jar, null);
    const sweep = f * 7 - 90;
    for (let y = 58; y < 138; y++) {
      const w = half(y), x0 = Math.round(sweep + (140 - y) * 0.55);
      for (let x = x0; x < x0 + 7; x++) {
        if (x < 82 - w + 2 || x > 82 + w - 2) continue;
        if ((x + y) & 1) continue;
        px(x, y, x - x0 > 1 && x - x0 < 5 ? "#ffffff" : "#c4e0ff");
      }
    }
    twinkle(f, 0, 79, 14, "#ffe66d", 7);
    twinkle(f, 12, 48, 59, "#ffe66d", 6);
    twinkle(f, 22, 100, 75, "#ffe66d", 6);
    twinkle(f, 32, 116, 134, "#ffe66d", 6);
    twinkle(f, 40, 66, 108, "#ffe66d", 5);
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
return enamel_cloisonne_jar_hi;
},
function(){
const raw_rubber_crepe_sheet_hi = (() => {
  // 波模様にプレスされた天然ゴムのクレープシート　12fps・48コマ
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

  const RUB = M(["#8c6434", "#b4884c", "#d4ac68", "#e8c888", "#f6dea8", "#fff0c8", "#fffae4"], TX.speck);
  const EDGE = M(["#6c4420", "#94662c", "#b88844", "#d8aa64", "#ecc884"], TX.speck);
  function sheet(t, lower, lift) {
    const X0 = lower ? 15 : 13, W = lower ? 112 : 114, SK = 27, H = 66, Y0 = (lower ? 66 : 52) + lift;
    const wob = Math.sin(t * 2), bend = u => -Math.sin(u * Math.PI) * wob * (lower ? 2 : 5) - Math.pow(Math.max(0, (u - 0.66) / 0.34), 2) * (lower ? 7 : 19 + wob * 5) - Math.pow(Math.max(0, (0.18 - u) / 0.18), 2) * (3 - wob * 3);
    const TH = lower ? 9 : 11;
    const curve = new Float32Array(N);
    for (let x = 0; x < N; x++) curve[x] = bend(Math.max(0, Math.min(1, (x - X0 - SK / 2) / W)));
    function uvAt(x, y) {
      const v = (y - Y0 - curve[Math.max(0, Math.min(N - 1, Math.round(x)))] - 6 * (x - X0) / W) / (H - 6 * SK / W);
      return [(x - X0 - v * SK) / W, v];
    }
    part(() => {
      scan(X0 - 2, Y0 - 30, X0 + W + SK + 2, Y0 + H + TH + 14, (x, y) => {
        const [u, v] = uvAt(x, y);
        if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
          const ph = v * 9 + Math.sin(u * 27) * 0.34 + noise(u * 7, v * 9) * 0.3;
          const wave = Math.sin(ph * TAU);
          const fine = Math.sin(u * 96 + v * 21) > 0.75 ? -0.07 : 0;
          let s = 0.64 + wave * 0.19 + fine - u * 0.1 - (v - 0.5) * 0.08;
          if (wave > 0.86) s += 0.13;
          if (u > 0.76) s += Math.sin((u - 0.76) * 9) * 0.16;
          if (u > 0.95) s += 0.14;
          if (v < 0.025 || u < 0.015) s += 0.2;
          return tone(RUB, s, x, y);
        }
        if (v < 0.4 && u < 1) return 0;
        const [u2, v2] = uvAt(x, y - TH);
        const [u3, v3] = uvAt(x - 7, y - 5);
        const front = u2 >= 0 && u2 <= 1 && v2 <= 1.0 && v2 > 0.5;
        if (front || (v > 1 && uvAt(x, y - TH / 2)[1] <= 1 && u >= 0 && u <= 1)) {
          const rib = Math.sin(u2 * 62) * 0.1;
          return tone(EDGE, 0.55 - u2 * 0.2 + rib + (v < 1.04 ? 0.3 : 0) - (v > 1.13 ? 0.18 : 0), x, y);
        }
        if (u > 1 && u3 <= 1 && v3 >= 0 && v3 <= 1) return tone(EDGE, 0.5 + Math.sin(v3 * 56) * 0.14 - v3 * 0.2, x, y);
        return 0;
      });
    }, "#4c2c10", true);
  }
  function scene(f, t) {
    const hop = Math.round(Math.sin(t * 2) * 2);
    ell(82, 148, 58 - hop * 2, 5, "#b8c0d8");
    cached("low", () => sheet(0, true, 4), null);
    cached("top" + Math.round(Math.sin(t * 2) * 1000), () => sheet(f * TAU / 48, false, hop), null);
    for (const s of [-1, 1]) {
      const a = Math.max(0, Math.sin(t * 2));
      if (a > 0.5) path(bez([82 + s * 68, 58], [82 + s * 74, 66], [82 + s * 74, 74], [82 + s * 68, 82], 10), "#d89c48");
    }
    twinkle(f, 6, 56, 64, "#ffe8a8", 6);
    twinkle(f, 24, 140, 48, "#ffe8a8", 5);
    twinkle(f, 36, 84, 98, "#ffe8a8", 4);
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
return raw_rubber_crepe_sheet_hi;
},
function(){
const cuatro_venezuela_guitar_hi = (() => {
  // 軽快な四弦が響く南米の小型弦楽器クアトロ　12fps・48コマ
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

  const WOOD = M(["#4c1c08", "#74300c", "#a04c14", "#c87024", "#e49840", "#f8c070"], null, 1);
  const SIDE = M(["#24080a", "#44140c", "#682410", "#8c3814"], null);
  const NECK = M(["#3c1808", "#64300e", "#8c4c1c", "#b47030", "#d8984c"], null);
  const DARK = M(["#0c0608", "#1c1010", "#30201c", "#4c342c"], null);
  const PICK = M(["#060408", "#141018", "#262230", "#3c3850", "#68648c"], null, 1);
  const PEG = M(["#5c5c78", "#9494b0", "#c8c8dc", "#ffffff"], null, 1);
  const UX = 0.707, UY = -0.707, OX = 45, OY = 119;
  const P = (s, n) => [OX + UX * s - UY * n, OY + UY * s + UX * n];
  const WIDTH = [[-31, 0], [-29, 14], [-24, 24], [-15, 31], [-4, 33], [6, 30], [15, 23], [21, 21], [28, 24], [36, 25], [43, 21], [48, 13], [50, 0]];
  function halfW(s) {
    if (s < -31 || s > 50) return -1;
    for (let i = 1; i < WIDTH.length; i++) if (s <= WIDTH[i][0]) {
      const a = WIDTH[i - 1], b = WIDTH[i], k = (s - a[0]) / (b[0] - a[0]);
      const e = i === 1 ? Math.sqrt(k) : i === WIDTH.length - 1 ? 1 - Math.sqrt(1 - k) : k;
      return a[1] + (b[1] - a[1]) * e;
    }
    return -1;
  }
  const local = (x, y) => [(x - OX) * UX + (y - OY) * UY, -(x - OX) * UY + (y - OY) * UX];
  function body() {
    part(() => scan(5, 60, 110, 162, (x, y) => {
      const [s, n] = local(x - 5, y - 4);
      const w = halfW(s);
      if (w < 0 || Math.abs(n) > w) return 0;
      return tone(SIDE, 0.55 - n / 90 + Math.sin(s * 0.5) * 0.06, x, y);
    }), "#140404");
    part(() => scan(2, 55, 110, 158, (x, y) => {
      const [s, n] = local(x, y);
      const w = halfW(s);
      if (w < 0 || Math.abs(n) > w) return 0;
      const edge = w - Math.abs(n);
      if (edge < 2 || s < -29 || s > 48) return C(n < 0 ? "#fff0cc" : "#e4c488");
      if (edge < 3.2 || s < -27.6 || s > 46.6) return C("#2c0c04");
      const grain = Math.sin(n * 1.15 + noise(n * 0.12, s * 0.03) * 5);
      let t = 0.62 - n / 110 + s / 420 - Math.hypot(s / 40, n / 30) * 0.16 + (grain > 0.72 ? -0.13 : grain < -0.85 ? 0.08 : 0) + (noise(s * 0.05, n * 0.9) - 0.5) * 0.08;
      if (n < -w + 9 && n > -w + 5 && s < 6) t += 0.2;
      return tone(WOOD, t, x, y);
    }), "#140404", true);
    part(() => poly([P(3, 8), P(16, 7), P(27, 10), P(24, 18), P(14, 19), P(6, 24), P(-5, 26), P(-11, 19), P(-7, 11)], PICK), "#06040a", true);
    const hole = P(15, 0);
    ell(hole[0], hole[1], 15, 15, "#2c0c04");
    ell(hole[0], hole[1], 14, 14, "#f8d890");
    ell(hole[0], hole[1], 12.5, 12.5, "#1c6c68");
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24; px(hole[0] + Math.cos(a) * 13, hole[1] + Math.sin(a) * 13, i % 2 ? "#fff8e0" : "#c43c24"); }
    ell(hole[0], hole[1], 10.5, 10.5, "#f8d890");
    ell(hole[0], hole[1], 9.5, 9.5, "#120608");
    ell(hole[0] + 2, hole[1] + 2, 6, 6, "#2c140c");
    part(() => poly([P(-20, -13), P(-14, -13), P(-14, 13), P(-20, 13)], DARK), "#06040a", true);
    for (const n of [-10, -3.3, 3.3, 10]) { const q = P(-17, n * 0.9); ell(q[0], q[1], 1.2, 1.2, "#fff0d0"); }
    part(() => poly([P(29, -7), P(96, -5.6), P(96, 5.6), P(29, 7)], NECK), "#140404", true);
    part(() => poly([P(29, -5), P(95, -4.2), P(95, 4.2), P(29, 5)], DARK, (x, y) => 0.45 - local(x, y)[1] * 0.04 + (hash(x >> 1, y) > 0.8 ? 0.12 : 0)), null);
    let s = 33;
    for (let i = 0; s < 94; i++) {
      const a = P(s, -4.6), b = P(s, 4.6);
      line(a[0], a[1], b[0], b[1], "#e8e4d0");
      if (i === 2 || i === 4 || i === 6) { const m = P(s + 3.4, 0); ell(m[0], m[1], 1.2, 1.2, "#fff8e0"); }
      s += 8.6 - i * 0.55;
    }
    const nut = [P(95, -5), P(95, 5)];
    line(nut[0][0], nut[0][1], nut[1][0], nut[1][1], "#fff8e0", 3);
    for (const side of [-1, 1]) for (const k of [101, 111]) {
      const a = P(k, side * 7), b = P(k, side * 14);
      part(() => { line(a[0], a[1], b[0], b[1], "#9494b0", 2); ell(b[0], b[1], 4.5, 3.6, PEG, 0.785); }, "#1c1c30", true);
    }
    part(() => poly([P(96, -6), P(102, -9), P(116, -10), P(119, -4), P(116, 0), P(119, 4), P(116, 10), P(102, 9), P(96, 6)], WOOD), "#140404", true);
    for (const side of [-1, 1]) for (const k of [101, 111]) { const q = P(k, side * 5.5); ell(q[0], q[1], 2.2, 2.2, PEG); px(q[0], q[1], "#3c3c58"); }
    const e = P(108, 0); ell(e[0], e[1], 2.5, 2.5, "#f8d890"); px(e[0], e[1], "#c43c24");
  }
  function scene(f) {
    cached("body", body, null);
    const beat = f % 8, amp = [3.2, 2.8, 2.1, 1.6, 1.1, 0.7, 0.4, 0.2][beat] * (Math.floor(f / 8) % 2 ? 0.75 : 1);
    [-4.5, -1.5, 1.5, 4.5].forEach((n, i) => {
      const spread = n < 0 ? n * 2 : n * 2;
      const pts = w => {
        const r = [];
        for (let k = 0; k <= 14; k++) {
          const u = k / 14, s = -17 + u * 113;
          r.push(P(s, spread * (1 - u) + n * 0.8 * u + w * Math.sin(u * Math.PI)));
        }
        return r;
      };
      const dir = (beat + i) % 2 ? 1 : -1;
      if (amp > 1) path(pts(-amp * dir), "#e0c890");
      path(pts(amp * dir), i < 2 ? "#fffbe8" : "#d8dcf0");
    });
    for (let i = -18; i <= -16; i++) { const a = P(i, -10), b = P(i, 10); line(a[0], a[1], b[0], b[1], i === -17 ? "#4c342c" : "#1c1010"); }
    for (const n of [-10, -3.3, 3.3, 10]) { const q = P(-17, n * 0.9); px(q[0], q[1], "#fff0d0"); px(q[0] + 1, q[1], "#fff0d0"); }
    const note = (at, x, y, col) => {
      const k = (f - at + 48) % 48;
      if (k > 20) return;
      const nx = x + Math.round(Math.sin(k * 0.28) * 4), ny = y - k;
      part(() => { ell(nx, ny, 4.5, 3.5, col, -0.4); line(nx + 3, ny, nx + 3, ny - 13, col, 2); line(nx + 4, ny - 13, nx + 9, ny - 8, col, 2); }, "#1c1430");
    };
    note(0, 27, 60, "#f86c4c");
    note(16, 48, 54, "#3cb4d8");
    note(32, 126, 134, "#f4b020");
    if (beat < 3) for (let i = 0; i < 3; i++) {
      const c = P(14, 0), a = 1.9 + i * 0.35, r = 36 + beat * 2;
      line(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[0] + Math.cos(a) * (r + 5), c[1] + Math.sin(a) * (r + 5), "#f4a818", 2);
    }
    twinkle(f, 9, 112, 40, "#ffe874", 5);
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
return cuatro_venezuela_guitar_hi;
},
function(){
const swan_curved_neck_hi = (() => {
  // S字に優雅に曲がる白鳥の長い首　12fps・48コマ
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

  // 羽毛の質感は座標だけで決まるので最初に一度だけ計算する
  const bake = fn => { const v = new Float32Array(NN); for (let i = 0; i < NN; i++) v[i] = fn(i % N, (i / N) | 0); return (x, y) => v[y * N + x]; };
  const FEATHER = M(["#6c74a4", "#98a4cc", "#c0cce8", "#e0e8f8", "#f6f9ff", "#ffffff"], bake(TX.feather));
  const WHITE = M(["#7880ac", "#a4b0d4", "#c8d4ec", "#e6eefa", "#fbfdff", "#ffffff"], bake(TX.soft));
  const BILL = M(["#8c2c04", "#c44c08", "#f07414", "#ff9c2c", "#ffc85c", "#ffe8a0"], null, 1.4);
  const BLACK = M(["#08060c", "#1c1824", "#342e40", "#564e68"], null, 1);
  const EDGE = "#3c3c6c";
  function feather(x, y, a, len, wid, m) {
    const q = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    part(() => poly([q(0, -wid), q(len * 0.55, -wid * 0.9), q(len * 0.86, -wid * 0.5), q(len, wid * 0.1), q(len * 0.82, wid * 0.65), q(len * 0.45, wid), q(0, wid * 0.8)], m || WHITE), "#8088b8", true);
    path([q(2, 0), q(len * 0.5, 0), q(len * 0.85, wid * 0.1)], "#a4b0d4");
    path([q(2, -1), q(len * 0.55, -1)], "#ffffff");
  }
  function chest() {
    part(() => ell(82, 130, 50, 23, FEATHER), EDGE);
    for (let i = 0; i < 7; i++) feather(90 + i * 3, 112 + i * 4.5, -0.22 + i * 0.09, 54 - i * 4, 7);
    for (let i = 0; i < 5; i++) feather(70 + i * 7, 122 + i * 4, 0.05 + i * 0.03, 42 - i * 3, 6, FEATHER);
    for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - row % 2; i++) {
      const x = 40 + i * 11 + (row % 2) * 5 + row * 2, y = 120 + row * 8;
      if (Math.pow((x - 82) / 46, 2) + Math.pow((y - 130) / 19, 2) > 1) continue;
      path(bez([x - 4, y - 2], [x - 3, y + 4], [x + 3, y + 4], [x + 4, y - 2], 8), "#a4b0d4");
    }
  }
  function scene(f, t) {
    const a = Math.sin(t), b = Math.sin(t - 0.9);
    const HX = Math.round(78 - a * 6), HY = Math.round(34 + b * 3);
    const tilt = -0.02 - a * 0.14;
    ell(82, 151, 60, 4, "#a8d4ec");
    for (let k = 0; k < 3; k++) {
      const r = ((f + k * 16) % 48) / 48;
      for (let i = 0; i < 90; i++) {
        const q = i / 90 * TAU, x = 82 + Math.cos(q) * (46 + r * 22), y = 147 + Math.sin(q) * (5 + r * 3);
        if (y > 147 && i % 9 < 6) px(x, y, r < 0.5 ? "#6cb4e0" : "#a8d4ec");
      }
    }
    cached("chest", chest, null);
    const neck = bez([58, 128], [30 - a * 4, 92], [126 + b * 9, 82], [103 + b * 5, 50], 14)
      .concat(bez([103 + b * 5, 50], [97 + b * 3, 37], [HX + 22, HY - 3], [HX + 4, HY + 1], 10).slice(1));
    part(() => tube(neck.filter((p, i) => i % 2 === 0), 19, 8.5, WHITE), EDGE, true);
    for (let i = 3; i < neck.length - 4; i += 2) {
      const p = neck[i], q = neck[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      const w = 19 - 10.5 * i / neck.length, nx = -dy / l, ny = dx / l;
      for (const k of [-0.45, 0.05, 0.5]) {
        const x = p[0] + nx * w * k, y = p[1] + ny * w * k;
        line(x, y, x - dx / l * 3, y - dy / l * 3, k > 0.3 ? "#98a4cc" : "#c0cce8");
      }
    }
    part(() => ell(58, 131, 24, 17, FEATHER, -0.2), null);
    for (let i = 0; i < 4; i++) path(bez([40 + i * 9, 128 + (i % 2) * 5], [42 + i * 9, 136 + (i % 2) * 5], [50 + i * 9, 136 + (i % 2) * 5], [52 + i * 9, 128 + (i % 2) * 5], 8), "#a4b0d4");
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const q = (u, v) => [HX + u * ca - v * sa, HY + u * sa + v * ca];
    part(() => poly([q(-12, -6), q(-22, -2), q(-34, 7), q(-42, 12), q(-41, 16), q(-33, 15), q(-20, 11), q(-10, 8)], BILL), "#5c1c04");
    part(() => { const c = q(0, 0); ell(c[0], c[1], 17, 13, WHITE, tilt - 0.1); }, EDGE, true);
    part(() => poly([q(-9, -9), q(-17, -9), q(-21, -3), q(-17, 0), q(-23, 5), q(-13, 4), q(-4, -2), q(-4, -7)], BLACK), "#08060c");
    path([q(-19, 3), q(-28, 8), q(-40, 13)], "#5c1c04", 2);
    path([q(-20, -1), q(-31, 6), q(-38, 10)], "#ffe8a0");
    const n = q(-25, 3); ell(n[0], n[1], 2, 1, "#8c2c04", 0.6);
    const tip = q(-40, 13); ell(tip[0], tip[1], 2.5, 2, "#342e40");
    const e = q(-5, -3);
    if (f >= 32 && f < 35) path([q(-8, -3), q(-5, -1), q(-2, -3)], "#1c1824", 2);
    else { ell(e[0], e[1], 2.6, 2.8, "#140c1c"); px(e[0] - 1, e[1] - 1, "#ffffff"); px(e[0], e[1] - 1, "#ffffff"); }
    ell(q(3, 4)[0], q(3, 4)[1], 4, 2, "#ffd0d4");
    for (let i = 0; i < 2; i++) {
      const k = (f + i * 24) % 48, x = 26 + i * 106 + Math.sin(k * 0.26 + i) * 6, y = 24 + i * 16 + k * 1.3;
      const r = Math.sin(k * 0.26 + i) * 0.7 + (i ? 2.5 : 0.6);
      part(() => ell(x, y, 6, 2.2, WHITE, r), "#8088b8");
      line(x - Math.cos(r) * 7, y - Math.sin(r) * 7, x + Math.cos(r) * 4, y + Math.sin(r) * 4, "#8088b8");
    }
    twinkle(f, 14, 122, 36, "#a8d4ff", 5);
    twinkle(f, 38, 40, 80, "#a8d4ff", 4);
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
return swan_curved_neck_hi;
}
]);
