window.pixelBatch("7771-hi",[
function(){
const hearing_aid_dryer_box_hi = (() => {
  // 補聴器を湿気から守る乾燥ケア箱　12fps・48コマ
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

  const SHELL = M(["#6c7098", "#989cc0", "#c0c6e0", "#e0e6f4", "#f6f8ff", "#ffffff"], TX.soft, 1.4);
  const INNER = M(["#2c2458", "#463c80", "#6458a8", "#8c7cd0", "#b8a8ec", "#e4dcff"], TX.soft, 1);
  const SKIN = M(["#6c4028", "#96603c", "#c08858", "#e0b07c", "#f4d4a4", "#fff0d4"], null, 1.6);
  const DOME = M(["#8c8ca8", "#b4b4cc", "#d8d8ea", "#f4f4ff"], null, 1);
  const EDGE = "#2c2850";
  function caseShape() {
    part(() => rr(27, 20, 110, 70, 24, SHELL), EDGE);
    part(() => rr(34, 27, 96, 59, 18, M(["#8c90b8", "#b4b8d8", "#d0d6ec", "#e8ecfa"])), "#4c4c78");
    part(() => rr(49, 37, 66, 34, 14, INNER, (x, y) => 0.25 + (y - 37) / 80), "#2c2458");
    for (let i = 0; i < 4; i++) { ell(61 + i * 14, 45, 4, 4, "#463c80"); ell(61 + i * 14, 45, 2.5, 2.5, "#b8a8ec"); px(60 + i * 14, 44, "#ffffff"); }
    path([[38, 62], [38, 44], [43, 34], [52, 31], [70, 31]], "#ffffff", 2);
    part(() => { rr(44, 82, 18, 10, 3, SHELL); rr(102, 82, 18, 10, 3, SHELL); }, EDGE);
    part(() => scan(13, 92, 151, 152, (x, y) => {
      const u = (x - 82) / 68, v = (y - 109) / 23;
      const top = Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.8) <= 1;
      if (top) return tone(SHELL, 0.82 - u * 0.12 - v * 0.14 + (Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.8) > 0.8 ? (v < 0 ? 0.2 : 0.05) : 0), x, y);
      const lim = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.8)), 1 / 2.8);
      if (Math.abs(u) > 1 || y < 109 || y > 109 + 23 * lim + 19) return 0;
      const d = y - 109 - 23 * lim;
      return tone(SHELL, 0.52 - u * 0.3 - d * 0.008 + (d > 7 && d < 9 ? -0.18 : d >= 9 && d < 11 ? 0.2 : 0) + (u > -0.7 && u < -0.56 ? 0.2 : 0), x, y);
    }), EDGE, true);
    part(() => rr(63, 137, 38, 9, 4, M(["#565a84", "#787ca4", "#a0a4c4", "#c8cce0"])), EDGE);
    part(() => ell(82, 107, 55, 15, M(["#9498bc", "#b8bcd8", "#d4d8ec"])), "#565a84");
  }
  function aid(x, y, d) {
    const q = (u, v) => [x + u * d, y + v];
    part(() => tube(bez(q(-4, -13), q(10, -27), q(24, -16), q(21, 1), 16), 1.8, 1.8, DOME), "#4c4c70", true);
    part(() => tube(bez(q(-2, -13), q(-18, -12), q(-19, 8), q(-4, 11), 16), 6.5, 8.5, SKIN), "#3c1c10", true);
    path(bez(q(-4, -15), q(-20, -13), q(-20, 4), q(-9, 10), 14), "#fff0d4");
    part(() => ell(q(-12, -4)[0], y - 4, 2, 4, DOME, d * 0.4), "#4c2c1c");
    ell(q(-8, 6)[0], y + 6, 1.5, 1.5, "#96603c");
    part(() => { ell(q(21, 4)[0], y + 4, 5.5, 5, DOME); ell(q(20, 8)[0], y + 8, 4, 3, DOME); }, "#4c4c70", true);
  }
  function scene(f, t) {
    cached("case", caseShape, null);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2);
    const glow = ["#8c78d8", "#a48cec", "#bca4fc", "#d4c0ff"];
    const gi = Math.round(pulse * 3);
    scan(30, 92, 134, 122, (x, y) => {
      const d = Math.hypot((x - 82) / 52, (y - 107) / 13);
      if (d > 1) return 0;
      let k = Math.floor((1 - d) * 3.4 + (((x & 1) + (y & 1) * 2) / 4) + pulse * 1.4);
      if (d > 0.93) return C("#565a84");
      return C(["#7c74ac", "#948cc8", "#aca0e0", "#c4b4f4", "#dcd0ff", "#f0eaff"][k < 0 ? 0 : k > 5 ? 5 : k]);
    });
    aid(58, 103, 1);
    aid(107, 103, -1);
    for (let i = 0; i < 7; i++) {
      const p = ((f / 48) * 2 + hash(i, 12)) % 1;
      const x = 46 + i * 12 + Math.sin(p * 7 + i) * 3, y = 96 - p * 52;
      if (p < 0.82) {
        const s = p < 0.55 ? 1 : 0;
        part(() => poly([[x, y - 5 - s], [x + 3 + s, y], [x + 2, y + 3], [x - 2, y + 3], [x - 3 - s, y]], M(["#6c9cec", "#94c4fc", "#c4e4ff", "#f0faff"])), "#34508c");
      } else spark(x, y, 2, "#c4b4f4");
    }
    for (let n = 0; n < 3; n++) {
      const x0 = 56 + n * 26;
      for (let h = 0; h < 30; h++) {
        if ((h + Math.floor(f * 0.75) + n * 5) % 12 > 6) continue;
        const x = x0 + Math.sin(h * 0.25 - t * 3 + n) * 3.5, y = 90 - h;
        px(x, y, gi > 1 ? "#f0e8ff" : "#d4c0ff"); px(x + 1, y, glow[gi]);
      }
    }
    part(() => ell(82, 141, 3, 2.5, pulse > 0.5 ? "#8cffb0" : "#38c870"), "#145c34");
    for (let i = 0; i < 4; i++) px(72 - i * 2.5, 141, i <= gi ? "#8c78d8" : "#787ca4");
    for (let i = 0; i < 4; i++) px(92 + i * 2.5, 141, i <= gi ? "#8c78d8" : "#787ca4");
    for (let i = 0; i < 4; i++) if (pulse > 0.4) {
      const x = [20, 143, 16, 148][i], y = [58, 58, 82, 82][i], s = x < 82 ? -1 : 1;
      line(x, y, x + s * Math.round(pulse * 5), y + (i < 2 ? -3 : 1), "#a48cec", 2);
    }
    twinkle(f, 6, 40, 112, "#c4b4f4", 6);
    twinkle(f, 26, 124, 100, "#c4b4f4", 6);
    twinkle(f, 38, 110, 32, "#c4b4f4", 5);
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
return hearing_aid_dryer_box_hi;
},
function(){
const cedar_moth_rings_hi = (() => {
  // ハンガーに掛ける香り豊かな赤い防虫木輪　12fps・48コマ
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

  const CEDAR = ["#3c0c10", "#64161a", "#8c2820", "#b0422c", "#cc6440", "#e48c5c", "#f8bc88"].map(C);
  const HANG = M(["#6c4018", "#98642c", "#c48c48", "#e4b470", "#fcdca4"], TX.wood, 1);
  const WIRE = M(["#5c6484", "#8c94b0", "#c0c8dc", "#f4f8ff"], null, 1);
  const SCENT = M(["#1c6c34", "#34a044", "#6cc854", "#b4ec7c"], null);
  function ring(cx, cy, seed) {
    const R = 30, r = 11;
    part(() => scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
      if (d > R + 0.3 || d < r - 0.3) return 0;
      const nx = dx / (d || 1), ny = dy / (d || 1);
      const across = (d - (r + R) / 2) / ((R - r) / 2);
      const bevel = across > 0.68 ? (across - 0.68) * 3.1 : across < -0.62 ? (across + 0.62) * 2.6 : 0;
      let t = 3.2 - (nx + ny * 1.3) * bevel * 1.35;
      const ox = dx - (seed - 1) * 9, oy = dy - 44;
      const grain = (Math.hypot(ox * 0.8, oy) + noise(x * 0.11 + seed * 7, y * 0.11) * 7) % 6;
      if (grain < 1.3) t -= 1.2; else if (grain > 4.6) t += 0.8;
      if (noise(x * 0.07 + seed, y * 0.07) > 0.7) t += 0.9;
      if (hash(x, y) > 0.965) t -= 1;
      if (-(nx * 0.6 + ny * 0.8) > 0.8 && across > 0.25 && across < 0.45) t += 1.6;
      const k = Math.round(t + (((x & 1) * 2 + (y & 1)) / 4 - 0.4) * 0.6);
      return CEDAR[k < 0 ? 0 : k > 6 ? 6 : k];
    }), "#24040a", true);
  }
  function twine(x, y0, y1) {
    part(() => { tube([[x - 2, y0], [x - 1, y1]], 1.5, 1.5, HANG); tube([[x + 3, y0], [x + 2, y1]], 1.5, 1.5, HANG); }, "#3c2008");
    for (let y = y0 + 4; y < y1; y += 5) px(x, y, "#fcdca4");
  }
  function hanger() {
    part(() => tube([[82, 40], [82, 28], [90, 24], [93, 18], [89, 12], [82, 11], [76, 15], [75, 21]], 2.6, 2.6, WIRE), "#1c2038");
    part(() => tube([[20, 55], [44, 49], [72, 39], [82, 37], [92, 39], [120, 49], [144, 55]], 5, 5, HANG), "#3c1c04", true);
    part(() => tube([[20, 57], [144, 57]], 3.5, 3.5, HANG), "#3c1c04", true);
    part(() => ell(82, 38, 6, 7, HANG), "#3c1c04", true);
    ell(82, 38, 2, 2, "#c0c8dc");
  }
  function scene(f, t) {
    cached("hanger", hanger, null);
    const sway = i => Math.round(Math.sin(t - i * 1.1) * 3);
    const RINGS = [[46, 100, 0], [118, 100, 2], [82, 116, 1]];
    for (const [x, y, i] of RINGS) {
      const dx = sway(i);
      cached("ring" + i + ":" + dx, () => {
        twine(x + Math.round(dx * 0.5), 58, y - 24);
        ring(x + dx, y, i);
        part(() => rr(x + dx - 4, y - 33, 9, 14, 3, HANG), "#3c1c04", true);
        line(x + dx - 3, y - 29, x + dx + 3, y - 29, "#6c4018"); line(x + dx - 3, y - 25, x + dx + 3, y - 25, "#6c4018");
      }, null);
      part(() => ell(x, 57, 4.5, 4.5, HANG), "#3c1c04");
    }
    for (let i = 0; i < 12; i++) {
      const p = ((f / 48) + i / 12) % 1;
      const bx = 20 + ((i * 5) % 12) * 11.3, y = 140 - p * 108 - (i % 3) * 5;
      const x = bx + Math.sin(p * 9 + i) * 6;
      const r = Math.sin(p * Math.PI);
      if (r < 0.25) continue;
      if (y < 66 && Math.abs(x - 82) < 14) continue;
      if (i % 3 === 0) {
        const a = p * 8 + i, ca = Math.cos(a), sa = Math.sin(a), L = 4 + r * 2;
        part(() => poly([[x - ca * L, y - sa * L], [x - sa * 2.6, y + ca * 2.6], [x + ca * L, y + sa * L], [x + sa * 2.6, y - ca * 2.6]], SCENT), "#0c3c1c");
        line(x - ca * L * 0.7, y - sa * L * 0.7, x + ca * L * 0.7, y + sa * L * 0.7, "#d8fca4");
      } else if (i % 3 === 1) part(() => ell(x, y, 1 + r * 1.6, 1 + r * 1.6, SCENT), "#1c6c34");
      else spark(x, y, Math.round(r * 3), "#8cd860");
    }
    for (let n = 0; n < 3; n++) for (let h = 0; h < 14; h++) {
      if ((h + Math.floor(f / 2) + n * 3) % 8 > 4) continue;
      const x = 40 + n * 42 + Math.sin(h * 0.45 - t * 2 + n) * 4, y = 34 - h + (n === 1 ? -100 + 100 : 0);
      if (n !== 1) { px(x, y + 6, "#7cc890"); px(x + 1, y + 6, "#a8dcb4"); }
    }
    twinkle(f, 8, 34, 86, "#ffd8a0", 5);
    twinkle(f, 24, 74, 100, "#ffd8a0", 5);
    twinkle(f, 40, 126, 86, "#ffd8a0", 5);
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
return cedar_moth_rings_hi;
},
function(){
const fx_origami_bird_burst_hi = (() => {
  // 無数の白い紙鳥が羽ばたいて舞い上がる光渦　12fps・48コマ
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

  const PAPER = M(["#8c9ccc", "#b4c4e8", "#d4e2f8", "#eef6ff", "#ffffff"], null);
  const SHADE = M(["#6c7cb4", "#8c9ed0", "#aabce4", "#c8d8f4", "#e4eeff"], null);
  const EDGE = "#2c3c78";
  function crane(x, y, s, flap, dir) {
    const q = (u, v) => [x + dir * u * s, y + v * s];
    const tip = -flap * 17;
    part(() => poly([q(-1, 1), q(5 + flap * 2, tip * 0.8 - 3), q(15, tip * 0.62 - 3), q(8, 2)], SHADE, () => 0.45), EDGE);
    part(() => {
      poly([q(3, 1), q(19, -13), q(11, 4)], SHADE, () => 0.66);
      poly([q(-4, 2), q(-13, -10), q(-9, -12), q(1, 1)], PAPER, () => 0.6);
      poly([q(-13, -10), q(-20, -7), q(-9, -7)], PAPER, () => 0.8);
    }, EDGE);
    part(() => {
      poly([q(-9, 1), q(0, -2), q(12, 1), q(1, 9)], PAPER, (X, Y) => (Y - y) * dir > (X - x) * 0.3 ? 0.45 : 0.82);
    }, EDGE);
    path([q(-9, 1), q(1, 3), q(12, 1)], "#8c9ccc");
    part(() => poly([q(-5, 1), q(-7 - flap, tip - 4), q(1, tip * 0.45 - 4), q(8, 2)], PAPER, (X, Y) => 0.95 - Math.abs(Y - y) / (40 * s) - (dir * (X - x) > 0 ? 0.18 : 0)), EDGE, true);
    const a = q(-7 - flap, tip - 4), b = q(1, 2), c = q(-2, tip * 0.5 - 3);
    path([a, b], "#aabce4"); path([c, q(5, 1)], "#c8d8f4");
    const e = q(-14, -9);
    px(e[0], e[1], EDGE);
  }
  function pos(p) {
    const a = p * TAU * 1.5 + 0.5;
    return [82 + Math.sin(a) * (33 + p * 16), 133 - p * 101 + Math.cos(a) * 6, Math.cos(a)];
  }
  function scene(f, t) {
    for (let k = 0; k < 3; k++) {
      const r = ((f + k * 16) % 48) / 48;
      const rx = 22 + r * 40;
      for (let i = 0; i < 150; i++) {
        const a = i / 150 * TAU + t;
        if (i % 25 < 17) { px(82 + Math.cos(a) * rx, 141 + Math.sin(a) * rx * 0.17, r < 0.4 ? "#3ca4e4" : "#8cd4f4"); if (r < 0.6) px(82 + Math.cos(a) * rx, 142 + Math.sin(a) * rx * 0.17, "#c4ecfc"); }
      }
    }
    const list = [];
    for (let i = 0; i < 7; i++) list.push([(i / 7 + f / 48) % 1, i]);
    for (const off of [0, 0.5]) for (let i = 0; i < 260; i++) {
      const p = i / 260;
      const a = p * TAU * 1.5 + 0.5 + off * TAU;
      const k = ((i - f * 260 / 48 * 3) % 44 + 44) % 44;
      if (k > 27) continue;
      const x = 82 + Math.sin(a) * (22 + p * 22), y = 138 - p * 112 + Math.cos(a) * 6;
      px(x, y, k < 8 ? "#4cb4ec" : k < 17 ? "#8cd4f4" : "#c4ecfc");
      if (k < 14) px(x, y + 1, k < 6 ? "#2c84cc" : "#8cd4f4");
    }
    list.sort((a, b) => pos(a[0])[2] - pos(b[0])[2]);
    for (const [p, i] of list) {
      const [x, y, z] = pos(p);
      const s = (0.55 + Math.min(1, Math.sin(Math.PI * p) * 1.6) * 0.42) * (1 + z * 0.14);
      for (let k = 1; k <= 16; k++) {
        const q = p - k * 0.008;
        if (q < 0) break;
        const [tx, ty] = pos(q);
        if (k < 6) { rr(Math.round(tx), Math.round(ty), 3, 3, 1, k < 3 ? "#d4f4ff" : "#8cd4f4"); }
        else if (k % 2) { px(tx, ty, "#5cbcec"); px(tx + 1, ty, "#8cd4f4"); }
      }
      crane(x, y, s, Math.sin(t * 6 + i * 2.1) * 0.8 + 0.2, Math.cos(p * TAU * 1.5 + 0.5) >= 0 ? -1 : 1);
    }
    for (let i = 0; i < 8; i++) {
      const p = ((f / 48) + hash(i, 4)) % 1;
      spark(30 + hash(i, 9) * 104, 140 - p * 112, Math.round(Math.sin(p * Math.PI) * 3), "#6cc8f4");
    }
    twinkle(f, 4, 82, 78, "#8cd4f4", 9);
    twinkle(f, 20, 34, 40, "#8cd4f4", 7);
    twinkle(f, 34, 128, 104, "#8cd4f4", 7);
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
return fx_origami_bird_burst_hi;
},
function(){
const tetherball_pole_spin_hi = (() => {
  // 柱の周りを紐付き球が回るテザー球　12fps・48コマ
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

  const STEEL = M(["#3c4668", "#5c688c", "#8894b4", "#b8c2da", "#e4eaf6", "#ffffff"], TX.grain, 1.4);
  const YEL = M(["#8c5004", "#c07c08", "#ecac10", "#ffd428", "#fff068", "#fffcc4"], TX.speck, 1.2);
  const ROPE = M(["#6c4c2c", "#a88454", "#dcc08c", "#fff0c8"], null);
  const BLUE = M(["#101c58", "#1c3490", "#2c58c4", "#5088ec"], null, 1);
  const RUBBER = M(["#100c1c", "#24203c", "#3c3860", "#605c88"], TX.speck);
  function base_() {
    part(() => { ell(82, 144, 37, 9, RUBBER); }, "#06040c");
    part(() => ell(82, 140, 30, 7, RUBBER), "#06040c", true);
    for (let i = 0; i < 9; i++) { const x = 58 + i * 6; line(x, 146, x + 3, 149, "#605c88"); }
    part(() => ell(82, 138, 13, 4.5, STEEL), "#1c2038");
  }
  function pole() {
    part(() => tube([[82, 20], [82, 137]], 4.5, 4.5, STEEL), "#1c2038", true);
    for (const y of [70, 110]) part(() => rr(76, y, 13, 5, 1, STEEL), "#1c2038");
    part(() => ell(82, 17, 7, 6, STEEL), "#1c2038", true);
    ell(80, 15, 2, 1.5, "#ffffff");
  }
  function ball(x, y, r, spin) {
    part(() => ell(x, y, r, r, YEL), "#4c2804", true);
    scan(x - r, y - r, x + r, y + r, (X, Y) => {
      const u = (X - x) / r, v = (Y - y) / r, d = u * u + v * v;
      if (d > 0.93) return 0;
      const a = Math.atan2(v, u) - spin, k = Math.sqrt(d);
      const sec = ((a / (TAU / 3) + k * 0.55) % 1 + 1) % 1;
      const light = 0.64 - u * 0.24 - v * 0.34 - d * 0.14;
      if (sec < 0.05 / Math.max(0.25, k) && k > 0.1) return C("#8c5004");
      if (sec > 0.36 && sec < 0.62 && k > 0.22) {
        if (sec < 0.39 || sec > 0.59) return C("#8c5004");
        return tone(BLUE, light + 0.12, X, Y);
      }
      return 0;
    });
    ell(x - r * 0.42, y - r * 0.46, r * 0.2, r * 0.13, "#ffffff", -0.7);
  }
  function scene(f, t) {
    cached("base", base_, null);
    const th = t * 2 + 0.6;
    const bx = 82 + Math.cos(th) * 52, by = 93 + Math.sin(th) * 19;
    const r = 16.5 + Math.sin(th) * 2.5;
    const front = Math.sin(th) >= 0;
    const trail = () => {
      for (let k = 26; k >= 1; k--) {
        const a = th - k * 0.07;
        const x = 82 + Math.cos(a) * 52, y = 93 + Math.sin(a) * 19;
        if (Math.sin(a) >= 0 !== front) continue;
        if (k > 17 && k % 2) continue;
        for (const off of [-9, 0, 9]) {
          if (off && k < 12) continue;
          if (!off && k < 14) continue;
          px(x, y + off, k > 19 ? "#c4cce8" : "#8c98c4"); px(x + 1, y + off, k > 19 ? "#c4cce8" : "#8c98c4");
        }
      }
    };
    const rope = () => {
      const ax = 84, ay = 25;
      const sag = 7 * Math.cos(th);
      const pts = bez([ax, ay], [ax + (bx - ax) * 0.25 - sag * 0.4, ay + (by - ay) * 0.45 + 8], [ax + (bx - ax) * 0.65 - sag, by - (by - ay) * 0.22 + 4], [bx, by - r + 2], 18);
      part(() => tube(pts, 1.8, 1.8, ROPE), "#3c2410");
      for (let i = 1; i < pts.length; i += 2) px(pts[i][0], pts[i][1], "#6c4c2c");
    };
    const whirl = () => {
      trail();
      rope();
      ball(bx, by, r, th * 2);
      part(() => ell(bx, by - r + 1, 3.5, 3, ROPE), "#3c2410");
    };
    if (!front) whirl();
    cached("pole", pole, null);
    for (let i = 0; i < 5; i++) {
      const y = 29 + i * 7 + Math.round(Math.sin(th - i) * 1);
      const s = Math.sin(th * 1 + i * 0.9) * 2;
      part(() => tube(bez([76, y + 1], [79, y + 5 + s], [86, y + 3], [89, y - 3], 8), 1.8, 1.8, ROPE), "#3c2410", true);
      px(79 + ((f + i * 3) % 8), y + 2, "#fff0c8");
    }
    if (front) whirl();
    ell(bx, 151, 9 + Math.sin(th) * 2, 2.5, "#b4bcd8");
    twinkle(f, 3, 80, 15, "#ffe874", 6);
    twinkle(f, 19, 70, 132, "#ffe874", 4);
    twinkle(f, 31, 98, 58, "#ffe874", 4);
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
return tetherball_pole_spin_hi;
},
function(){
const electric_fabric_press_hi = (() => {
  // 広い熱板で一気に挟む大型衣類プレス機　12fps・48コマ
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

  const CREAM = M(["#8c7458", "#b8a078", "#dcc89c", "#f0e2bc", "#fcf4d8", "#fffdf0"], TX.soft, 1.2);
  const PAD = M(["#6c6c8c", "#9494b0", "#bcbcd0", "#dcdce8", "#f4f4fc"], TX.cloth);
  const METAL = M(["#3c4060", "#646a90", "#9298b8", "#c4cadc", "#f0f4fc"], TX.metal, 1.4);
  const DARK = M(["#141020", "#2c2840", "#46405c", "#6c6488"], TX.soft, 1);
  const SHIRT = M(["#1c3c78", "#2c5cac", "#4484d4", "#74b0f0", "#b4dcff"], TX.cloth);
  const STEAM = M(["#a8b0d4", "#ccd4ec", "#e8eefc", "#ffffff"], null);
  const EDGE = "#3c2c24";
  function bed() {
    part(() => { rr(24, 144, 18, 8, 3, DARK); rr(122, 144, 18, 8, 3, DARK); }, "#06040c");
    part(() => rr(112, 66, 22, 52, 7, CREAM), EDGE);
    part(() => rr(15, 114, 134, 34, 10, CREAM), EDGE, true);
    part(() => rr(23, 136, 118, 6, 2, METAL), EDGE);
    for (let i = 0; i < 9; i++) line(60 + i * 5, 128, 60 + i * 5, 132, "#b8a078", 2);
    part(() => ell(31, 130, 5, 5, DARK), EDGE); ell(30, 129, 1.5, 1.5, "#c4cadc");
    part(() => ell(133, 130, 5, 5, METAL), EDGE);
    part(() => poly([[25, 101], [139, 101], [149, 116], [15, 116]], PAD), "#3c3c58", true);
    part(() => poly([[15, 116], [149, 116], [147, 123], [17, 123]], PAD, (x, y) => 0.34 - (y - 116) * 0.02), "#3c3c58");
    for (let x = 22; x < 146; x += 6) line(x, 120, x + 3, 120, "#dcdce8");
    part(() => poly([[38, 103], [112, 103], [122, 114], [30, 114]], SHIRT, (x, y) => 0.66 - (x - 30) / 280 + (((x + (y - 103) * 0.8) % 13) < 3 ? 0.28 : 0)), "#0c1c48", true);
    part(() => poly([[62, 103], [72, 109], [80, 103]], M(["#bcbcd0", "#f4f4fc", "#ffffff"])), "#0c1c48");
    part(() => poly([[81, 103], [88, 109], [98, 103]], M(["#bcbcd0", "#f4f4fc", "#ffffff"])), "#0c1c48");
  }
  function platen(lift) {
    const Y = 92 - lift;
    part(() => tube([[123, 74], [126, Y - 27], [104, Y - 21]], 7, 6, METAL), "#1c2038", true);
    part(() => ell(123, 74, 6, 6, DARK), "#06040c");
    ell(123, 74, 2, 2, "#c4cadc");
    part(() => poly([[18, Y], [146, Y], [146, Y + 9], [140, Y + 14], [24, Y + 14], [18, Y + 9]], METAL, (x, y) => 0.8 - (y - Y) * 0.045 - (x - 18) / 500), "#1c2038", true);
    part(() => poly([[34, Y - 20], [130, Y - 20], [147, Y - 4], [147, Y + 3], [17, Y + 3], [17, Y - 4]], CREAM, (x, y) => {
      if (y > Y - 4) return 0.5 - (x - 17) / 420 - (y > Y ? 0.2 : 0) + (y === Y - 3 ? 0.35 : 0);
      return 0.88 - (x - 17) / 500 - (Y - 4 - y) * 0.006 + (y < Y - 18 ? 0.12 : 0);
    }), EDGE, true);
    part(() => rr(49, Y - 17, 34, 11, 3, DARK), "#06040c");
    rr(52, Y - 15, 17, 7, 1, "#0c3c34");
    part(() => ell(100, Y - 11, 8, 5.5, METAL), "#1c2038", true);
    line(100, Y - 11, 103, Y - 14, "#3c4060", 2);
    part(() => { tube([[52, Y + 7], [52, Y + 17], [112, Y + 17], [112, Y + 7]], 3, 3, DARK); }, "#06040c", true);
    line(56, Y + 16, 106, Y + 16, "#6c6488");
  }
  function cloud(x, y, r) {
    part(() => { ell(x, y, r, r * 0.85, STEAM); ell(x + r * 0.75, y + r * 0.25, r * 0.65, r * 0.6, STEAM); ell(x - r * 0.65, y + r * 0.3, r * 0.6, r * 0.55, STEAM); ell(x + r * 0.1, y - r * 0.6, r * 0.6, r * 0.55, STEAM); }, "#6874a8");
  }
  function scene(f) {
    const open = 1 - ease(f, 8, 16) + ease(f, 34, 45);
    const lift = Math.round(open * 34);
    cached("bed", bed, null);
    cached("platen" + lift, () => platen(lift), null);
    const Y = 92 - lift;
    const hot = f >= 16 && f < 34;
    for (let i = 0; i < 4; i++) px(72 + i * 3, Y - 12, hot ? (i * 2 < (f - 16) / 2 ? "#ff6c4c" : "#46405c") : "#46405c");
    for (let x = 54; x < 67; x += 2) { const h = hot ? 1 + (x + f) % 4 : 1; line(x, Y - 10, x, Y - 10 - h, "#6cfcc4"); }
    const led = hot ? (f % 6 < 3 ? "#ff5838" : "#ffb484") : "#58e884";
    part(() => ell(117, Y - 11, 3, 3, led), "#1c2038");
    if (f >= 16 && f < 40) {
      const p = (f - 16) / 24;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const q = p * 1.5 - k * 0.22;
          if (q <= 0 || q >= 1) continue;
          const x = 82 + s * (50 + Math.sqrt(q) * 11 - k * 2), y = 104 - q * q * 42 - k * 3;
          const r = (q < 0.3 ? 4 + q * 20 : 10 * (1 - (q - 0.3) / 0.7) + 2);
          cloud(x, y, Math.min(8, r));
        }
        if (p < 0.4) for (let j = -1; j <= 1; j++) line(82 + s * 68, 106 + j * 5, 82 + s * 72, 106 + j * 8, "#8c98c4", 2);
      }
    }
    if (f >= 20 && f < 40) for (let i = 0; i < 3; i++) {
      const k = f - 20 - i * 3;
      if (k < 0) continue;
      const x = 46 + i * 34, y = Y - 27 - k * 1.2;
      for (let h = 0; h < 10; h++) { const X = x + Math.sin((h + k) * 0.6) * 3; if (y - h > 8) { px(X, y - h, "#a8b0d4"); px(X + 1, y - h, "#ccd4ec"); } }
    }
    twinkle(f, 2, 30, Y - 12, "#ffe874", 6);
    twinkle(f, 40, 136, 108, "#ffe874", 5);
    twinkle(f, 14, 86, 130, "#ffe874", 4);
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
return electric_fabric_press_hi;
},
function(){
const desk_calendar_flip_blocks_hi = (() => {
  // サイコロを回して日付を組む万年暦文具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.9, (x - y) * 0.07) - 0.5) * 0.11,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const oak = M(["#5e2f1c", "#8a4a25", "#b56d31", "#d99448", "#f0bd70"], TX.wood);
  const oakD = M(["#3a1c18", "#56291c", "#744022", "#8f5529"], TX.wood);
  const ivory = M(["#a99fc0", "#cbc3d8", "#e8e2ea", "#f8f5f2", "#ffffff"], TX.soft, 0.6);
  const brass = M(["#7a4e12", "#b9851f", "#e6b43c", "#ffe58a"], TX.brush, 1);
  const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function pip(x, y, rx, ry, col) {
    ell(x, y, rx, ry, col[0]);
    ell(x + 0.6, y + 0.8, rx - 1.2, ry - 1.2, col[1]);
    dot(x + rx * 0.35, y + ry * 0.45, col[2], 2);
  }
  const RED = ["#7d1430", "#c22b3c", "#ff8a80"], BLUE = ["#14305c", "#27599a", "#82b8ea"];
  // 3面が見えるサイコロ。(x,y)=前面の左上
  function die(x, y, s, face, col, sq) {
    const d = 13, h = s - sq, w = s + sq, top = y + sq;
    x -= sq >> 1;
    part(() => {
      poly([[x + 2, top], [x + d + 1, top - d + 1], [x + w + d - 3, top - d + 1], [x + w - 2, top]], ivory, { t: 0.86, g: 0.16, b: 1.5 });
      poly([[x + w, top + 2], [x + w + d - 1, top - d + 3], [x + w + d - 1, top + h - d - 3], [x + w, top + h - 2]], ivory, { t: 0.33, g: 0.2, b: 1.2 });
      box(x, top, w, h, 6, ivory, { t: 0.67, g: 0.22, b: 2.4 });
      line(x + 5, top, x + w - 6, top, "#ffffff", 1);
    });
    for (const [i, j] of PIPS[face]) pip(x + w / 2 + i * w * 0.27, top + h / 2 + j * h * 0.27, 4.4, 4.4 - sq * 0.25, col);
    const tf = face % 6 + 1;
    for (const [i, j] of PIPS[tf]) ell(x + w / 2 + d / 2 + i * 10 - j * 3, top - d / 2 + 1 + j * 3.4, 3, 1.7, col[1]);
    for (const [i, j] of PIPS[(face + 2) % 6 + 1]) ell(x + w + d / 2 - 1 + i * 3.4, top + h / 2 - d / 2 + j * 11 - i * 3.4, 1.8, 3, "#8d7fa8");
  }
  function monthBar(x, y, w, m, kind) {
    part(() => {
      poly([[x, y], [x + 5, y - 5], [x + w + 5, y - 5], [x + w, y]], m, { t: 0.76, g: 0.14, b: 1 });
      poly([[x + w, y], [x + w + 5, y - 5], [x + w + 5, y + 9], [x + w, y + 14]], m, { t: 0.32, g: 0.1, b: 1 });
      box(x, y, w + 1, 15, 2, m, { t: 0.56, g: 0.24, b: 1.6 });
    });
    const cx = x + w / 2, cy = y + 7;
    if (kind === 0) { for (let i = 0; i < 6; i++) ell(cx + Math.cos(i * TAU / 6) * 3.6, cy + Math.sin(i * TAU / 6) * 3.6, 2.4, 2.4, "#e8728a"); ell(cx, cy, 2, 2, "#ffe27a"); }
    else if (kind === 1) { part(() => { poly([[cx - 8, cy + 1], [cx - 2, cy - 5], [cx + 8, cy - 3], [cx + 3, cy + 4]], "#4f9a58"); }, "#3a2418"); line(cx - 7, cy + 1, cx + 6, cy - 3, "#b6e48a"); }
    else { ell(cx, cy, 5, 5, "#3f7fc4"); ell(cx + 2.5, cy - 2, 4, 4, "#e8b968"); dot(cx - 3, cy + 1, "#bfe2ff", 2); dot(cx + 7, cy + 2, "#ffe27a", 2); }
  }
  function tray() {
    // 奥板と内側
    poly([[15, 90], [23, 80], [149, 80], [141, 90]], oak, { t: 0.66, g: 0.1, b: 1.5 });
    poly([[21, 90], [26, 85], [144, 85], [139, 90]], oakD, { t: 0.42, g: 0.2, b: 0 });
    poly([[16, 90], [140, 90], [140, 126], [16, 126]], oakD, { t: 0.46, g: 0.3, b: 0 });
  }
  function front() {
    part(() => {
      poly([[12, 120], [144, 120], [150, 113], [18, 113]], oakD, { t: 0.55, g: 0.1, b: 0 });
    }, "");
    monthBar(22, 107, 34, oak, 0);
    monthBar(61, 107, 34, M(["#7a4a22", "#a86c30", "#cf9448", "#e8b968", "#fbdc98"], TX.wood), 1);
    monthBar(100, 107, 34, oak, 2);
    part(() => {
      poly([[10, 128], [144, 128], [141, 150], [13, 150]], oak, { t: 0.52, g: 0.32, b: 2.2 });
      poly([[10, 128], [16, 122], [150, 122], [144, 128]], oak, { t: 0.82, g: 0.1, b: 1 });
      poly([[144, 128], [150, 122], [147, 144], [141, 150]], oakD, { t: 0.55, g: 0.2, b: 1 });
    });
    part(() => {
      poly([[8, 92], [17, 88], [17, 128], [10, 130]], oak, { t: 0.62, g: 0.2, b: 1.8 });
      ell(12.5, 90, 5, 4, oak, { k: 0.1 });
      poly([[141, 90], [151, 82], [150, 124], [142, 129]], oak, { t: 0.45, g: 0.2, b: 1.8 });
      ell(146, 85, 5, 4, oak);
    });
    part(() => { box(62, 133, 30, 10, 3, brass, { t: 0.55, g: 0.4, b: 1.6 }); });
    line(68, 138, 85, 138, "#8a5a14", 2); line(68, 140, 85, 140, "#ffe58a", 1);
    for (const x of [20, 134]) { ell(x, 139, 3, 3, brass); line(x - 1, 138, x + 1, 140, "#7a4e12"); }
    line(14, 129, 140, 129, "#ffd995", 1);
  }
  function draw(t) {
    bake("tray", tray);
    const p = (t + 40) % 24, q = (t + 18) % 24;
    const hop = p < 18 ? Math.round(Math.sin(p / 18 * Math.PI) * 25) : 0;
    const hop2 = q < 14 ? Math.round(Math.sin(q / 14 * Math.PI) * 7) : 0;
    const sq = p >= 21 || (p >= 18 && p < 21) ? (p === 18 || p >= 21 ? 4 : 1) : 0;
    const face = t >= 17 && t < 41 ? 5 : 3;
    const back = t >= 13 && t < 37 ? 4 : 2;
    bake("d1" + back + "_" + hop2, () => die(24, 62 - hop2, 42, back, BLUE, 0));
    if (hop > 12 && hop) {
      // 回転中は少し傾いた多面体
      const cx = 108, cy = 87 - hop, r = Math.floor((p - 6) / 2) * 0.42;
      part(() => {
        const q = [0, 1, 2, 3].map(i => [cx + Math.cos(r + i * TAU / 4 - 2.3) * 30, cy + Math.sin(r + i * TAU / 4 - 2.3) * 30]);
        poly(q, ivory, { t: 0.7, g: 0.3, b: 3 });
      });
      for (const [i, j] of PIPS[t & 2 ? 4 : 6]) pip(cx + (i * Math.cos(r) - j * Math.sin(r)) * 11, cy + (i * Math.sin(r) + j * Math.cos(r)) * 11, 4, 4, RED);
    } else die(84, 69 - hop, 42, face, RED, sq);
    bake("front", front);
    if (hop > 4) { for (const x of [92, 122]) line(x, 112 - hop + 4, x, 108, "#e2a85e", 2); }
    if (p >= 18) { const s = p - 18; part(() => { ell(80 - s, 106 - s, 4 - s * 0.4, 3 - s * 0.3, "#fff1d6"); ell(138 + s, 104 - s, 4 - s * 0.4, 3 - s * 0.3, "#fff1d6"); }, "#96684a"); }
    twinkle(t, 27, 140, 40, 8);
    twinkle(t, 42, 17, 42, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desk_calendar_flip_blocks_hi;
},
function(){
const rattan_daybed_canopy_hi = (() => {
  // 籐編み背もたれの爽やかな昼寝用長台　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    cloth: (x, y) => (((x + y) % 3 === 0) ? -0.06 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, k) {
    const flat = typeof m === "string" ? C(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (k || 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const cane = M(["#7a3f16", "#a8611f", "#d08a2e", "#eeb04a", "#ffd884"], TX.soft, 0.7);
  const linen = M(["#a98f86", "#cfb8a2", "#e9d9bd", "#f9efd8", "#fffaec"], TX.cloth);
  const sky = M(["#2e5f94", "#4a8ec4", "#74b8e4", "#a8dcf4", "#d8f4fc"], TX.cloth);
  const shadowM = M(["#3c1c14", "#5a2c18", "#744020"]);
  // 籐の斜め編み目
  function lattice(x, y) {
    const a = (x + y + 400) % 10, b = (x - y + 400) % 10;
    if (a < 2 && b < 2) return 0.9;
    if (a < 3) return a < 1 ? 0.76 : 0.6;
    if (b < 3) return b < 1 ? 0.66 : 0.46;
    return null;
  }
  function rail(pts, r) {
    part(() => {
      tube(pts, r, r, cane, (len, side) => (len % 11 < 2 ? -0.16 : len % 11 < 3 ? 0.1 : 0));
    });
  }
  function post(x, y0, y1) {
    part(() => {
      cap(x, y0, x, y1, 6, 6, cane);
      for (let y = y0 + 8; y < y1 - 4; y += 13) { cap(x - 6, y, x + 6, y, 1.8, 1.8, cane, 0.14); line(x - 6, y + 3, x + 6, y + 3, "#8a4a18", 1); }
      ell(x, y0 - 4, 8, 7, cane);
      line(x - 5, y0 + 2, x + 5, y0 + 2, "#7a3f16", 2);
    });
  }
  function frame() {
    const arch = [];
    for (let i = 0; i <= 30; i++) { const u = i / 15 - 1; arch.push([82 + u * 62, 70 - Math.pow(Math.max(0, 1 - u * u), 0.6) * 50]); }
    part(() => {
      const p = arch.concat([[144, 108], [20, 108]]);
      poly(p, shadowM, { t: 0.4, g: 0.35, b: 0 });
      area(p, cane, lattice);
      // 中央の放射飾り
      ell(82, 46, 17, 15, shadowM, { k: -0.1 });
      for (let i = 0; i < 12; i++) { const a = i * TAU / 12; cap(82, 46, 82 + Math.cos(a) * 17, 46 + Math.sin(a) * 15, 1.6, 2.4, cane); }
      ell(82, 46, 6, 5.5, cane, { k: 0.1 });
    });
    const ring = [];
    for (let i = 0; i <= 18; i++) { const a = i / 18 * TAU; ring.push([82 + Math.cos(a) * 19, 46 + Math.sin(a) * 17]); }
    rail(ring, 3);
    rail(arch, 5.5);
    const inner = arch.map(([x, y]) => [82 + (x - 82) * 0.86, y + 9]);
    rail(inner.slice(2, 29), 2.4);
  }
  function base() {
    post(18, 74, 144); post(146, 74, 144);
    part(() => {
      poly([[22, 122], [142, 122], [142, 137], [22, 137]], shadowM, { t: 0.45, g: 0.2, b: 0 });
      area([[22, 123], [142, 123], [142, 137], [22, 137]], cane, (x, y) => (x % 6 < 3 ? 0.68 - (y - 123) * 0.02 + ((y + (x / 6 | 0) * 3) % 6 < 2 ? -0.2 : 0) : null));
    });
    rail([[20, 122], [82, 123], [144, 122]], 4.5);
    rail([[20, 137], [82, 139], [144, 137]], 4);
    part(() => { for (const x of [30, 134]) cap(x, 138, x + (x < 80 ? -3 : 3), 150, 4.5, 3, cane, -0.1); });
  }
  function bed(puff) {
    part(() => {
      const top = 98 - puff;
      box(23, top, 118, 22 + puff, 9, linen, { t: 0.58, g: 0.34, b: 3 });
      box(26, top + 1, 112, 10, 5, linen, { t: 0.82, g: 0.16, b: 1.5 });
    });
    curve([[27, 111 - puff / 2], [55, 113], [82, 112 - puff / 2], [110, 113], [137, 111 - puff / 2]], "#b89c8c", 1);
    curve([[27, 113 - puff / 2], [55, 115], [82, 114 - puff / 2], [110, 115], [137, 113 - puff / 2]], "#fffaec", 1);
    for (let x = 40; x < 135; x += 19) { ell(x, 117, 1.8, 1.8, "#b89c8c"); dot(x - 1, 116, "#fffaec"); }
  }
  function pillow(cx, cy, tilt, puff) {
    const rx = 27 + puff * 0.6, ry = 16 + puff, ca = Math.cos(tilt), sa = Math.sin(tilt);
    const p = [];
    for (let i = 0; i < 48; i++) {
      const q = i / 48 * TAU, c = Math.cos(q), s = Math.sin(q);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * rx * (1 - 0.1 * Math.abs(s * s * s));
      const y = Math.sign(s) * Math.pow(Math.abs(s), 0.6) * ry * (0.82 + 0.18 * Math.abs(c * c * c));
      p.push([cx + x * ca - y * sa, cy + x * sa + y * ca]);
    }
    part(() => {
      area(p, sky, (x, y) => {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        return lit(u * 0.75, v * 0.8, Math.sqrt(Math.max(0.05, 1 - u * u * 0.6 - v * v * 0.65)), 0) + 0.04;
      });
    });
    for (const s of [-1, 1]) curve([[cx + s * rx * 0.86 * ca, cy + s * rx * 0.86 * sa - 6], [cx + s * rx * 0.62 * ca, cy + s * rx * 0.62 * sa], [cx + s * rx * 0.8 * ca, cy + s * rx * 0.8 * sa + 7]], "#4a8ec4", 1);
    ell(cx, cy, 2.4, 2, "#3b74ac"); dot(cx - 1, cy - 1, "#d8f4fc");
    curve([[cx - 17, cy - ry * 0.45], [cx - 6, cy - ry * 0.68], [cx + 6, cy - ry * 0.66]], "#e6fbff", 2);
  }
  function draw(t, a) {
    bake("back", frame);
    bake("base", base);
    const p1 = Math.round(1.6 + 1.6 * Math.sin(a * 2));
    const p2 = Math.round(1.6 + 1.6 * Math.sin(a * 2 - 1.4));
    bake("bed" + p1, () => bed(p1));
    bake("pl" + p1, () => pillow(56, 85 - p1, -0.09, p1));
    bake("pr" + p2, () => pillow(108, 85 - p2, 0.09, p2));
    twinkle(t, 6, 20, 30, 7);
    twinkle(t, 30, 147, 36, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rattan_daybed_canopy_hi;
},
function(){
const handheld_gps_navigator_hi = (() => {
  // アンテナと緑の地形画面の登山用GPS機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (noise(x * 0.11, y * 0.11) - 0.5) * 0.1,
    brush: (x, y) => (noise((x + y) * 0.9, (x - y) * 0.07) - 0.5) * 0.11,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, k) {
    const flat = typeof m === "string" ? C(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (k || 0), x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }

  const rubber = M(["#7c2410", "#b33c10", "#e2631a", "#f98e28", "#ffbc55"], TX.leather, 0.5);
  const black = M(["#17101f", "#2a2136", "#433752", "#665874"], TX.soft, 0.8);
  const metal = M(["#4c4a66", "#787894", "#a9abc2", "#d6d9e6", "#f8faff"], TX.brush, 1);
  const land = M(["#2f6b3c", "#4a8c44", "#74ad50", "#a6cc68", "#d2e692"]);
  const water = M(["#2a6c98", "#3d90bc", "#62b8d8", "#9adcea"]);
  function body() {
    // アンテナ
    part(() => {
      cap(52, 16, 52, 40, 8, 9, black);
      for (let y = 18; y < 34; y += 4) line(45, y, 59, y, "#17101f", 1);
      ell(52, 14, 8, 5, black, { k: 0.12 });
      dot(48, 12, "#cfc4e0", 2);
    });
    part(() => { box(96, 27, 20, 12, 4, black, { t: 0.5, g: 0.4, b: 2 }); });
    part(() => {
      box(40, 34, 92, 118, 18, rubber, { t: 0.34, g: 0.2, b: 2 });
      box(34, 32, 90, 117, 18, rubber, { t: 0.62, g: 0.42, b: 3.5 });
    });
    // 側面の滑り止め
    for (let i = 0; i < 6; i++) {
      part(() => { box(29, 66 + i * 10, 9, 6, 2, black, { t: 0.56, g: 0.2, b: 1.5 }); });
      line(125, 74 + i * 9, 131, 72 + i * 9, "#7c2410", 2);
      line(125, 76 + i * 9, 131, 74 + i * 9, "#ffbc55", 1);
    }
    part(() => { box(43, 40, 72, 69, 7, black, { t: 0.42, g: -0.2, b: 2.5 }); });
    // 下部操作部
    part(() => { box(44, 113, 71, 31, 10, rubber, { t: 0.4, g: -0.25, b: 2 }); }, "#8a2c10");
    part(() => { ell(79, 128, 14, 14, black); });
    part(() => { ell(79, 128, 9, 9, metal); });
    for (const [dx, dy, ex, ey] of [[0, -11, 0, 1], [0, 11, 0, -1], [-11, 0, 1, 0], [11, 0, -1, 0]])
      for (let k = 0; k < 3; k++) line(79 + dx + ex * k - ey * k, 128 + dy + ey * k + ex * k, 79 + dx + ex * k + ey * k, 128 + dy + ey * k - ex * k, "#d6d9e6");
    ell(79, 128, 3, 3, "#787894"); dot(77, 126, "#ffffff", 2);
    for (const [x, y] of [[53, 121], [53, 137], [105, 121], [105, 137]]) {
      part(() => { ell(x, y, 6.5, 5.5, metal); });
      line(x - 2, y, x + 2, y, "#4c4a66", 2);
    }
    curve([[42, 46], [45, 38], [56, 35], [90, 35]], "#ffd98a", 2);
    for (const [x, y] of [[40, 141], [116, 141]]) { ell(x, y, 2.6, 2.6, "#5a4c66"); line(x - 1, y - 1, x + 1, y + 1, "#d6d9e6"); }
  }
  function map() {
    const rect = [[48, 45], [110, 45], [110, 104], [48, 104]];
    area(rect, land, (x, y) => {
      const h = noise(x * 0.055 + 3, y * 0.06 + 1) + noise(x * 0.14, y * 0.14) * 0.22;
      const v = h * 9, f = v - Math.floor(v);
      return f < 0.13 ? 0.18 : 0.28 + Math.floor(v) * 0.09;
    });
    tube([[46, 92], [62, 86], [70, 96], [88, 98], [98, 88], [112, 90]], 4, 4.5, water);
    for (let i = 0; i <= 42; i++) {
      const u = i / 42, x = 54 + u * 50 + Math.sin(u * 8) * 6, y = 101 - u * 52;
      if (i % 4 < 2) dot(x, y, "#fff4b0", 2);
    }
    for (const [x, y] of [[57, 56], [62, 61], [98, 72], [103, 68], [96, 79]]) {
      poly([[x, y - 5], [x + 4, y + 3], [x - 4, y + 3]], "#1e4a34"); dot(x - 1, y - 2, "#8cc466", 2); line(x, y + 3, x, y + 5, "#5a3a20");
    }
    poly([[99, 50], [106, 53], [99, 56]], "#e8383c"); line(99, 50, 99, 61, "#2a2136");
    // 目盛りと方位針
    box(50, 47, 14, 6, 1, "#17101f"); for (let i = 0; i < 4; i++) box(52 + i * 3, 49 + (i % 2), 2, 2, 0, "#a6f0c0");
    ell(57, 98, 5, 5, "#f8faff"); poly([[57, 93], [59, 98], [55, 98]], "#e8383c"); poly([[55, 99], [59, 99], [57, 103]], "#4c4a66");
  }
  function draw(t, a) {
    bake("body", body);
    bake("map", map);
    const cx = 80, cy = 75, bob = Math.round(Math.sin(a * 2) * 1.2);
    for (const off of [0, 12]) {
      const k = (t + off) % 24, r = 7 + k * 0.82;
      if (k < 21) for (let i = 0; i < 90; i++) {
        const q = i / 90 * TAU, x = cx + Math.cos(q) * r, y = cy + Math.sin(q) * r * 0.82;
        if (k > 14 && i % 3 === 0) continue;
        if (x > 48 && x < 109 && y > 46 && y < 103) dot(x, y, k < 9 ? "#e8fbff" : "#7fd4f4", k < 12 ? 2 : 1);
      }
    }
    part(() => {
      poly([[cx, cy - 14 + bob], [cx + 11, cy + 11 + bob], [cx, cy + 5 + bob]], "#1d5cc4");
      poly([[cx, cy - 14 + bob], [cx, cy + 5 + bob], [cx - 11, cy + 11 + bob]], "#48a4f8");
      line(cx - 1, cy - 10 + bob, cx - 8, cy + 6 + bob, "#c4ecff");
    }, "#ffffff");
    // 画面の反射
    const sweep = 30 + t * 4;
    for (let y = 46; y < 104; y++) { const x = sweep - (y - 46) * 0.6 + 24; if (x > 49 && x < 107 && y % 2 === 0) { dot(x, y, "#e4ffd8", 2); } }
    line(50, 62, 66, 46, "#e4ffd8", 1);
    // 電源ランプと衛星信号
    ell(106, 33, 2.4, 2.4, t % 24 < 12 ? "#7dff9a" : "#2c8a58");
    for (let i = 0; i < 3; i++) {
      if ((t / 6 | 0) % 4 > i) {
        const r = 10 + i * 5;
        part(() => { for (let q = -0.75; q <= 0.3; q += 0.04) dot(58 + Math.cos(q) * r, 25 + Math.sin(q) * r, "#62c8f0", 2); });
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return handheld_gps_navigator_hi;
},
function(){
const stomata_leaf_pores_hi = (() => {
  // 葉の裏で開閉する顕微鏡下の気孔細胞　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const leafA = M(["#3f7a2e", "#63a03a", "#8cc24a", "#b6dc68", "#dcf096"], TX.soft);
  const leafB = M(["#4a8834", "#74ae40", "#9ecc52", "#c6e676", "#e8f8a8"], TX.soft);
  const guard = M(["#1f5c30", "#2f8038", "#4ea440", "#7cc84e", "#b0e66c"], TX.soft, 0.8);
  const pore = M(["#0e2420", "#16382a", "#245438"]);
  const chl = M(["#17482a", "#2a6e30", "#4a9a38", "#8ad058"], TX.none, 1);
  const CX = 82, CY = 82, R = 70;
  // 表皮細胞（ジグソー状の細胞壁）
  function tissue() {
    const seeds = [];
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) seeds.push([6 + i * 22 + (j % 2) * 11 + hash(i, j) * 9 - 4, 6 + j * 22 + hash(j + 9, i) * 9 - 4]);
    for (let y = CY - R; y <= CY + R; y++) {
      for (let x = CX - R; x <= CX + R; x++) {
        const rr = Math.hypot(x - CX, y - CY);
        if (rr > R) continue;
        const wx = x + Math.sin(y * 0.24) * 3.2 + (noise(x * 0.09, y * 0.09) - 0.5) * 6;
        const wy = y + Math.sin(x * 0.22) * 3.2 + (noise(x * 0.09 + 7, y * 0.09) - 0.5) * 6;
        let a = 1e9, b = 1e9, id = 0, sx = 0, sy = 0;
        for (let k = 0; k < seeds.length; k++) {
          const d = Math.hypot(wx - seeds[k][0], wy - seeds[k][1]);
          if (d < a) { b = a; a = d; id = k; sx = seeds[k][0]; sy = seeds[k][1]; } else if (d < b) b = d;
        }
        const edge = b - a, m = id % 3 ? leafA : leafB;
        let v = 0.6 - (wx - sx) * 0.012 - (wy - sy) * 0.016;
        if (edge < 1.8) v = 0.14;
        else if (edge < 4) v = (wx - sx) + (wy - sy) < 0 ? 0.9 : 0.34;
        v -= Math.max(0, (rr - R + 16) / 16) * 0.3;
        v += ((CX - x) + (CY - y)) / 700;
        put(x, y, tone(m, v, x, y));
        if (edge > 6 && hash(x * 3, y * 5) > 0.986) dot(x, y, "#4e9234", 2);
      }
    }
    for (let k = 3; k < seeds.length; k += 5) {
      const [x, y] = seeds[k];
      if (Math.hypot(x - CX, y - CY) < R - 10) { ell(x, y, 4.5, 3.6, leafA, { k: -0.12 }); ell(x + 0.5, y + 0.5, 2, 1.6, "#3f7a2e"); dot(x - 2, y - 2, "#dcf096"); }
    }
    for (let i = 0; i < 300; i++) {
      const q = i / 300 * TAU, lt = Math.cos(q + 2.2);
      dot(CX + Math.cos(q) * (R - 1), CY + Math.sin(q) * (R - 1), lt > 0.3 ? "#eefcc0" : lt < -0.3 ? "#2c5c24" : "#6ca038", 2);
    }
  }
  function cells(open) {
    const w = 1.5 + open * 15;
    // 副細胞
    part(() => { ell(CX - 33, CY, 17, 45, leafB, { k: 0.06 }); }, "#2c5c24");
    part(() => { ell(CX + 33, CY, 17, 45, leafA); }, "#2c5c24");
    for (const s of [-1, 1]) {
      const outer = [], inner = [];
      for (let i = 0; i <= 28; i++) {
        const u = i / 28 * 2 - 1, y = CY + u * 52;
        const k = Math.pow(Math.max(0, 1 - u * u), 0.55);
        outer.push([CX + s * k * (27 + open * 6), y]);
        inner.push([CX + s * Math.max(0, k * w - 0.6), y]);
      }
      part(() => {
        area(outer.concat(inner.slice().reverse()), guard, (x, y) => {
          const u = (y - CY) / 52, k = Math.pow(Math.max(0, 1 - u * u), 0.55);
          const x0 = k * w, x1 = k * (27 + open * 6);
          let q = (Math.abs(x - CX) - x0) / Math.max(1, x1 - x0) * 2 - 1;
          q = Math.max(-1, Math.min(1, q));
          return lit(q * s * 0.9, u * 0.55, Math.sqrt(Math.max(0.1, 1 - q * q * 0.85)), 0.7);
        });
      }, "#123c22");
      for (let i = 0; i < 13; i++) {
        const u = -0.72 + i * 0.12, k = Math.pow(Math.max(0, 1 - u * u), 0.55);
        const mid = k * (w + 27 + open * 6) / 2 + (i % 2 ? 4.5 : -3);
        const x = CX + s * mid, y = CY + u * 52 + (hash(i, s + 3) - 0.5) * 3;
        part(() => { ell(x, y, 4, 3, chl, { a: s * u }); }, "#2f7034");
        dot(x - 2, y - 2, "#c8f47c");
      }
      // 内側の厚い壁
      const rim = [];
      for (let i = 2; i <= 26; i++) rim.push([inner[i][0] + s * 2.5, inner[i][1]]);
      curve(rim, "#c4ee78", 2);
    }
    const hole = [];
    for (let i = 0; i <= 28; i++) { const u = i / 28 * 2 - 1; hole.push([CX + Math.pow(Math.max(0, 1 - u * u), 0.55) * w, CY + u * 45]); }
    for (let i = 28; i >= 0; i--) hole.push([2 * CX - hole[i][0], hole[i][1]]);
    area(hole, pore, (x, y) => 0.15 + Math.max(0, (y - CY) / 45) * 0.55 + Math.max(0, x - CX) / 60);
    curve([[CX, CY - 50], [CX, CY - 46], [CX, CY - 43]], "#123c22", 2);
    curve([[CX, CY + 43], [CX, CY + 46], [CX, CY + 50]], "#123c22", 2);
  }
  function draw(t, a) {
    bake("tissue", tissue);
    const k = Math.round((0.5 - 0.5 * Math.cos(a)) * 12);
    bake("g" + k, () => cells(k / 12));
    // 出入りする気体の泡
    if (k > 3) for (let i = 0; i < 5; i++) {
      const p = ((t + i * 10) % 24) / 24, x = CX + Math.sin(i * 2.3 + p * 4) * (k * 0.6), y = CY + 30 - p * 62;
      if (p > 0.05 && p < 0.95) { part(() => { ell(x, y, 2.6, 2.6, "#bff4ff"); }, "#3c7c94"); dot(x - 1, y - 1, "#ffffff"); }
    }
    twinkle(t, 10, 42, 35, 7, "#f4ffc0", "#3f7a2e");
    twinkle(t, 34, 124, 128, 6, "#f4ffc0", "#3f7a2e");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stomata_leaf_pores_hi;
},
function(){
const animal_mandarinfish_glow_hi = (() => {
  // 橙と蒼の渦巻き模様が鮮やかなニシキテグリ魚　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感（明るさの増減）
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const orange = M(["#8c2a14", "#c4481a", "#f0701c", "#ff9a2c", "#ffc456"], TX.soft, 0.6);
  const blue = M(["#14307c", "#1c54b4", "#1e8ce0", "#3cc8f4", "#a4f4ff"], TX.none, 0.6);
  const teal = M(["#0e4c50", "#14806c", "#2cb482", "#72e49a"], TX.none);
  // 渦を巻く迷路模様
  function maze(x, y, base) {
    const s = (y + Math.sin(x * 0.13) * 6 + (noise(x * 0.055, y * 0.055) - 0.5) * 34 + (x > 112 ? (x - 112) * 0.7 : 0)) / 12.5;
    const f = s - Math.floor(s);
    base -= 0.07;
    if (f < 0.36) return tone(f > 0.09 && f < 0.27 ? blue : teal, base + 0.05, x, y);
    if (f < 0.45 || f > 0.93) return tone(blue, base - 0.36, x, y);
    return tone(orange, base, x, y);
  }
  function striped(p, fn) { scan(p, (x, y) => put(x, y, maze(x, y, fn(x, y)))); }
  function rays(cx, cy, pts, col, hi) {
    for (const [x, y] of pts) { line(cx, cy, cx + (x - cx) * 0.93, cy + (y - cy) * 0.93, col, 2); line(cx, cy - 1, cx + (x - cx) * 0.88, cy - 1 + (y - cy) * 0.88, hi, 1); }
  }
  function fin(root, tips, m, t0) {
    const p = [root[0]].concat(tips, [root[1]]);
    part(() => {
      area(p, m, (x, y) => {
        const a = Math.atan2(y - root[0][1], x - root[0][0]), r = Math.hypot(x - root[0][0], y - root[0][1]);
        return t0 + (Math.sin(a * 17) > 0.3 ? 0.12 : -0.04) - r * 0.002;
      });
      const c = spline(tips, 6);
      for (let i = 1; i < c.length; i++) line(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1], "#4ce0ff", 3);
      for (let i = 1; i < c.length; i++) line(c[i - 1][0] - 1, c[i - 1][1] + 1, c[i][0] - 1, c[i][1] + 1, "#1c54b4", 1);
    });
  }
  function tail(s) {
    const tips = [[31, 62 + s], [17, 59 + s * 1.5], [9, 71 + s * 2], [10, 89 + s * 2], [17, 103 + s * 1.5], [32, 102 + s]];
    fin([[47, 80], [48, 90]], tips, orange, 0.62);
    rays(48, 84, [[18, 64 + s], [12, 78 + s * 2], [13, 92 + s * 2], [22, 100 + s]], "#1c54b4", "#72e8ff");
  }
  function body() {
    // 背びれと腹びれ
    fin([[94, 62], [58, 68]], [[92, 40], [82, 22], [79, 40], [68, 30], [66, 44], [52, 40], [46, 57]], blue, 0.44);
    rays(84, 60, [[82, 24]], "#f0701c", "#ffc456");
    rays(72, 62, [[68, 32], [53, 42]], "#f0701c", "#ffc456");
    fin([[80, 106], [56, 100]], [[78, 130], [62, 128], [48, 122], [44, 108]], blue, 0.4);
    rays(68, 104, [[75, 126], [60, 125], [49, 118]], "#f0701c", "#ffc456");
    const p = spline([[46, 79], [58, 65], [78, 55], [100, 55], [120, 63], [136, 76], [145, 88], [143, 96], [132, 104], [114, 112], [90, 114], [68, 106], [54, 94], [46, 91], [46, 79]], 6);
    part(() => {
      striped(p, (x, y) => {
        const u = (x - 96) / 52, v = (y - 84) / 32;
        return lit(u * 0.72, v * 0.85, Math.sqrt(Math.max(0.04, 1 - u * u * 0.6 - v * v * 0.8)), 0.5) + 0.05;
      });
      // 腹の明るい部分と鱗のつや
      for (let i = 0; i < 90; i++) { const x = 66 + hash(i, 1) * 56, y = 92 + hash(2, i) * 17; if (inside(p, x, y + 4)) dot(x, y, hash(i, i) > 0.5 ? "#ffd470" : "#ffae3c", 1); }
    });
    curve([[64, 68], [80, 59], [99, 58]], "#ffe29a", 2);
    curve([[116, 68], [110, 82], [111, 96], [118, 108]], "#1c2c6c", 2);
    curve([[118, 70], [113, 83], [114, 96], [120, 106]], "#4ce0ff", 1);
    // 口
    part(() => { ell(142, 96, 6, 4.5, orange, { a: 0.35 }); });
    curve([[134, 97], [141, 96], [147, 96]], "#6c1c14", 1);
    curve([[122, 93], [129, 99], [136, 101]], "#4ce0ff", 2);
  }
  function eye() {
    part(() => { ell(128, 72, 13.5, 13.5, blue, { k: -0.02 }); });
    part(() => { ell(128, 72, 10, 10, M(["#7c1018", "#b81c20", "#e83c28", "#ff8448"], TX.none, 1)); }, "#14205c");
    ell(129, 73, 6, 6, "#1a0c20");
    ell(125.5, 68.5, 3, 3, "#ffffff");
    dot(131, 76, "#ffb890", 2);
  }
  function pec(s) {
    const c = Math.cos(s * 0.32), n = Math.sin(s * 0.32), bx = 96, by = 93;
    const q = (x, y) => [bx + x * c - y * n, by + x * n + y * c];
    const tips = [q(-9, -11), q(-24, -13), q(-35, -3), q(-37, 11), q(-31, 23), q(-18, 28), q(-6, 23), q(1, 13)];
    fin([q(2, -3), q(4, 5)], tips, orange, 0.68 + s * 0.03);
    rays(bx, by, [q(-24, -10), q(-33, 3), q(-31, 18), q(-18, 25), q(-5, 20)], "#1c54b4", "#a4f4ff");
    ell(q(-4, 2)[0], q(-4, 2)[1], 4, 4, blue);
  }
  function draw(t, a) {
    const bob = Math.round(Math.sin(a) * 3);
    const flap = Math.round(Math.sin(a * 3) * 3);
    const sw = Math.round(Math.sin(a * 2) * 3);
    bake("tl" + sw, () => tail(sw), 0, bob);
    bake("body", body, 0, bob);
    bake("eye", eye, 0, bob);
    bake("pec" + flap, () => pec(flap / 3), 0, bob);
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      const x = [146, 25, 130, 40][i] + Math.sin(k * 0.4) * 3, y = [58, 46, 34, 138][i] - k * [0.7, 0.55, 0.45, 0.5][i], r = 2.5 + (i % 3) + k * 0.03;
      if (k < 40) part(() => { for (let j = 0; j < 30; j++) dot(x + Math.cos(j / 30 * TAU) * r, y + Math.sin(j / 30 * TAU) * r, "#8adcf4"); dot(x - r * 0.4, y - r * 0.4, "#ffffff", 2); }, "#2c6090");
    }
    twinkle(t, 14, 112, 34, 7, "#a4f4ff", "#1c54b4");
    twinkle(t, 36, 26, 122, 6, "#a4f4ff", "#1c54b4");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_mandarinfish_glow_hi;
}
]);
