window.pixelBatch("7841-hi",[
function(){
const cider_apple_corer_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const RED = M("#4a060e #7c0e18 #b41a22 #e0342c #fa6a48 #ffb090", TX.gloss, 1.4);
  const STEEL = M("#2c3246 #505a74 #7c88a4 #aab6cc #d8e0ee #ffffff", TX.metalV, 1.4);
  const BRASS = M("#4a3008 #86600c #c09418 #eccb42 #fff096", TX.metalH, 1);
  const APPLE = M("#5a0a14 #9c1420 #d02c28 #f0603c #ffa06c", TX.clay, 0.8);
  const FLESH = M("#b09450 #dcc478 #f4e4a4 #fff6cc #fffce8", TX.clay);
  const STEM = M("#35200c #5c3a14 #8a5c24", TX.plain);
  const LEAF = M("#0c3818 #1c6424 #38942c #70c43c #b4e868", TX.plain);
  // 軸方向の座標系で描く（右下へ傾いた工具）
  const O = [46, 30], ang = 0.93, AX = [Math.cos(ang), Math.sin(ang)], NX = [AX[1], -AX[0]];
  const P = (u, v) => [O[0] + AX[0] * u + NX[0] * v, O[1] + AX[1] * u + NX[1] * v];
  function shape(u0, u1, hw, m, fn) {
    const c = [P(u0, -24), P(u0, 24), P(u1, -24), P(u1, 24)];
    const xs = c.map(p => p[0]), ys = c.map(p => p[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), m, (x, y) => {
      const u = (x - O[0]) * AX[0] + (y - O[1]) * AX[1], v = (x - O[0]) * NX[0] + (y - O[1]) * NX[1];
      if (u < u0 || u > u1) return null;
      const w = typeof hw === "function" ? hw(u) : hw;
      if (Math.abs(v) > w) return null;
      return fn(u, v / w);
    });
  }
  const round = v => 0.86 - 0.62 * (v - 0.42) ** 2;
  const handle = layer(() => {
    shape(-12, 46, u => 15 - ((u - 17) / 29) ** 2 * 3 - (u < -4 ? (-4 - u) ** 2 * 0.12 : 0), RED, (u, v) => round(v) * 0.92 + (v > 0.38 && v < 0.6 ? 0.18 : 0) - (v < -0.85 ? 0.05 : 0));
    for (const u of [6, 14, 22, 30]) { const a = P(u, -12), b = P(u, 12); curve([a, P(u + 2.6, 0), b], "#7c0e18", 2); }
    const h = P(-5, 0);
    disc(h[0], h[1], 4.2, "#4a060e"); disc(h[0], h[1], 2.6, "#1c0408");
  });
  const collar = layer(() => {
    shape(46, 57, 12, BRASS, (u, v) => round(v) + (u < 48 || u > 55 ? -0.2 : 0));
    shape(57, 64, u => 12 - (u - 57) * 0.4, STEEL, (u, v) => round(v) * 0.8);
  });
  function tube3(f) {
    // f は 0〜1 の回転量
    dyn(() => {
      shape(63, 126, 14, STEEL, (u, v) => {
        const th = Math.asin(Math.max(-1, Math.min(1, v)));
        let t = round(v) - 0.04;
        const band = ((th / Math.PI + f) % 0.5 + 0.5) % 0.5;
        if (band < 0.07) t += 0.3; else if (band > 0.27 && band < 0.33) t -= 0.2;
        if (u < 66) t -= 0.2;
        return t;
      });
      // 抜き窓
      shape(78, 108, u => 5.5 - Math.max(0, Math.abs(u - 93) - 11) * 0.8, M("#10121e #242a3e #3c4660"), (u, v) => 0.3 + v * 0.3);
      // 鋸歯
      const phase = f * 2 % 1;
      for (let k = -1; k < 8; k++) {
        const th0 = -Math.PI / 2 + (k + phase) * Math.PI / 7, th1 = th0 + Math.PI / 7;
        const c0 = Math.max(-Math.PI / 2, th0), c1 = Math.min(Math.PI / 2, th1);
        if (c1 - c0 < 0.08) continue;
        const v0 = Math.sin(c0) * 14, v1 = Math.sin(c1) * 14, mid = (v0 + v1) / 2;
        poly([P(125, v0), P(137, mid), P(125, v1)], STEEL, { t: 0.62 + mid / 30, gr: 0.3, bv: 1 });
        const a = P(126, v0), b = P(136, mid);
        seg(a[0], a[1], b[0], b[1], "#ffffff", 1);
      }
      const a = P(125, -14), b = P(125, 14);
      seg(a[0], a[1], b[0], b[1], "#505a74", 2);
    });
  }
  const apple = layer(() => {
    dyn(() => {
      ell(38, 123, 24, 23, APPLE);
      ell(50, 125, 20, 22, APPLE, { add: -0.04 });
      for (let i = 0; i < 60; i++) {
        const x = 22 + (hash(i, 101) * 44 | 0), y = 108 + (hash(i, 102) * 32 | 0);
        if (g[y * N + x]) put(x, y, C(i % 4 ? "#f4784c" : "#ffd060"));
      }
      ell(44, 104, 13, 5, APPLE, { add: -0.24 });
      curve([[24, 116], [27, 108], [34, 104]], "#ffd8c0", 2);
    });
    dyn(() => tube([[44, 105], [46, 95], [52, 91]], 2.2, 1.6, STEM));
    dyn(() => { poly([[47, 97], [56, 88], [68, 90], [62, 98], [53, 101]], LEAF, { t: 0.8, gr: 0.4, bv: 1 }); curve([[49, 97], [58, 94], [66, 91]], "#b4e868", 1); });
  });
  const core = layer(() => {
    ell(86, 143, 11, 9, FLESH);
    ell(86, 141, 8, 6, FLESH, { add: 0.2 });
    for (const s of [[83, 141, 0.6], [89, 141, -0.6], [86, 137, 0]]) ell(s[0], s[1], 1.6, 3, STEM, { a: s[2] });
    curve([[76, 147], [86, 152], [96, 147]], "#b41a22", 2);
  });
  function scene(f, a) {
    const turn = 0.25 - 0.25 * Math.cos(a);
    blit(apple);
    blit(core);
    tube3(turn * 1.6);
    blit(collar);
    blit(handle);
    // 金属の光
    const p = P(70 + (f % 24) * 2.2, 7);
    if (f % 24 < 22) spark(p[0], p[1], 2 + Math.sin((f % 24) / 22 * Math.PI) * 4, "#cfe8ff");
    const tip = P(134, 6);
    twinkle(f, 20, tip[0], tip[1], "#ffffff", 7);
    twinkle(f, 40, 34, 22, "#ffd8c0", 6);
    // 回転の軌跡
    const dir = Math.sin(a) >= 0 ? 1 : -1;
    if (Math.abs(Math.sin(a)) > 0.45) {
      for (const u of [100, 114]) {
        const pts = [];
        for (let i = 0; i <= 10; i++) pts.push(P(u + dir * i * 0.6, -19 - Math.sin(i / 10 * Math.PI) * 4 + i * 0.3));
        path(pts, "#8cb4e8", 2);
        const q = [];
        for (let i = 0; i <= 10; i++) q.push(P(u - dir * i * 0.6, 19 + Math.sin(i / 10 * Math.PI) * 4 - i * 0.3));
        path(q, "#8cb4e8", 2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cider_apple_corer_hi;
},
function(){
const mon_snowflake_ermine_spirit_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const FUR = M("#6c78a8 #9ca8cc #c4d0e8 #e4ecf8 #f8fcff #ffffff", TX.fur);
  const FURB = M("#525e90 #7c88b4 #a4b0d4 #c4d0ea #e0e8f8", TX.fur);
  const BLACK = M("#08060e #15121e #26222f #3c3748 #5c566c", TX.fur);
  const ICE = M("#0c3c80 #1668b8 #2c9ce4 #64ccfc #b4ecff #ffffff", TX.none, 1.4);
  const PINK = M("#a04868 #d87090 #f8a0b4 #ffd0d8", TX.plain);
  const LINE = "#27305c";
  function flake(x, y, r, col, core) {
    for (let k = 0; k < 6; k++) {
      const t = k / 6 * TAU - Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
      seg(x, y, x + c * r, y + s * r, col, 2);
      for (const d of [0.55]) {
        const bx = x + c * r * d, by = y + s * r * d;
        seg(bx, by, bx + Math.cos(t - 0.8) * r * 0.34, by + Math.sin(t - 0.8) * r * 0.34, col, 1);
        seg(bx, by, bx + Math.cos(t + 0.8) * r * 0.34, by + Math.sin(t + 0.8) * r * 0.34, col, 1);
      }
    }
    if (core) { disc(x, y, r * 0.3, "#b4ecff"); disc(x - 1, y - 1, r * 0.14, "#ffffff"); }
  }
  function body(f, a) {
    const w = Math.sin(a * 2), hop = Math.round(-Math.abs(Math.sin(a)) * 6);
    // しっぽ
    const tail = spline([[112, 114 + hop * 0.4], [132, 118 + hop * 0.5], [143, 104 + hop * 0.6], [136 + w * 3, 88 + hop * 0.7], [138 + w * 7, 72 + hop * 0.8]], 8);
    dyn(() => {
      tube(tail.slice(0, 23), 9, 10.5, FUR);
      tube(tail.slice(21), 10.5, 2, BLACK, 0.06);
    }, LINE);
    // 奥の脚
    dyn(() => {
      tube([[108, 118 + hop * 0.5], [120, 132 + hop * 0.6], [128, 134 + hop * 0.6]], 7, 4, FURB);
      tube([[60, 102 + hop], [49, 116 + hop], [40, 118 + hop + w * 2]], 6, 3.6, FURB);
    }, LINE);
    dyn(() => {
      const spine = spline([[64, 74 + hop], [66, 98 + hop], [84, 116 + hop * 0.7 + w * 2], [106, 112 + hop * 0.4], [116, 114 + hop * 0.4]], 8);
      tube(spine.slice(0, 18), 15, 17, FUR, 0.04);
      tube(spine.slice(16), 17, 11, FUR);
      for (let i = 0; i < 7; i++) {
        const x = 52 + i * 2.4, y = 84 + i * 3 + hop;
        seg(x + 3, y, x - 1, y + 5, "#9ca8cc", 1);
      }
      curve([[72, 100 + hop], [78, 110 + hop], [90, 114 + hop]], "#9ca8cc", 1);
    }, LINE);
    // 手前の脚
    dyn(() => {
      tube([[100, 120 + hop * 0.5], [102, 135 + hop * 0.8], [90, 141 + hop]], 8.6, 4.6, FUR, 0.06);
      tube([[72, 102 + hop], [65, 119 + hop], [54, 124 + hop - w * 2]], 6.4, 4, FUR, 0.08);
      for (const p of [[54, 124 + hop - w * 2], [90, 141 + hop]]) for (let k = -1; k <= 1; k++) seg(p[0] - 3, p[1] + k * 2.4, p[0] - 1, p[1] + k * 2.4, "#525e90", 1);
    }, LINE);
    // 頭
    const hx = 58, hy = 63 + hop;
    dyn(() => {
      for (const e of [[hx - 17, hy - 17, -0.5], [hx + 17, hy - 18, 0.5]]) {
        ell(e[0], e[1], 8, 10, FUR, { a: e[2] });
        ell(e[0], e[1] + 1, 4.4, 6, PINK, { a: e[2] });
      }
    }, LINE);
    dyn(() => {
      ell(hx, hy, 24, 21, FUR, { add: 0.06 });
      ell(hx - 8, hy + 9, 14, 10, FUR, { add: 0.1 });
      for (const t of [[78, 6], [80, 12], [76, 17]]) poly([[hx + 16, hy + t[1] - 6], [hx + 29, hy + t[1] + 2], [hx + 14, hy + t[1] + 3]], FUR, { t: 0.72, gr: 0.2, bv: 0 });
    }, LINE);
    const blink = f >= 30 && f < 33;
    for (const ex of [hx - 15, hx + 5]) {
      if (blink) curve([[ex - 4, hy - 1], [ex, hy + 2], [ex + 4, hy - 1]], "#27305c", 2);
      else {
        oval(ex, hy - 1, 4.4, 5.4, "#141c4c");
        oval(ex, hy + 1, 3, 3, "#2c6cd4");
        oval(ex, hy + 2.6, 2, 1.4, "#7cd4ff");
        rect(ex - 3, hy - 5, 3, 3, "#ffffff");
        put(ex + 2, hy + 1, C("#ffffff"));
      }
    }
    oval(hx - 11, hy + 8, 3.6, 2.6, "#2a1c38"); put(hx - 12, hy + 7, C("#a090b8"));
    curve([[hx - 15, hy + 13], [hx - 12, hy + 15], [hx - 10, hy + 12], [hx - 8, hy + 15], [hx - 4, hy + 13]], "#27305c", 1);
    oval(hx - 21, hy + 7, 4, 2.4, "#f8b4c8"); oval(hx + 11, hy + 7, 4.4, 2.4, "#f8b4c8");
    for (const s of [[-1, -20, 5], [-1, -22, 11], [1, 3, 5], [1, 2, 11]]) curve([[hx + s[1], hy + s[2] + 3], [hx + s[1] + s[0] * 8, hy + s[2] + 1], [hx + s[1] + s[0] * 15, hy + s[2] + 4]], "#8c98c4", 1);
    // 雪結晶の王冠
    const cy = hy - 34 + Math.round(Math.sin(a * 2) * 1.6);
    dyn(() => {
      poly([[hx - 14, hy - 17], [hx - 17, hy - 30], [hx - 8, hy - 24], [hx - 2, hy - 32], [hx + 4, hy - 24], [hx + 14, hy - 30], [hx + 12, hy - 18], [hx, hy - 20]], ICE, { t: 0.82, gr: 0.4, bv: 1 });
      disc(hx - 1, hy - 23, 2.4, "#ffffff");
    }, "#0c2c64");
    dyn(() => flake(hx - 1, cy - 4, 10, "#64ccfc", true), "#0c2c64");
    return hop;
  }
  // 体の動きは24コマ周期なので、描いた姿勢を使い回す
  const poses = new Map();
  function scene(f, a) {
    const step = f % 24, blink = f >= 30 && f < 33, key = blink ? 100 + f : step;
    let pose = poses.get(key);
    if (!pose) {
      let hop = 0;
      const sprite = layer(() => { hop = body(blink ? f : step, (blink ? f : step) * TAU / 48); }, false);
      poses.set(key, pose = { sprite, hop });
    }
    blit(pose.sprite, 0, 0, false);
    const hop = pose.hop;
    // 足元の雪の輝き
    const sr = 38 + hop;
    for (let i = 0; i < 44; i++) {
      const t = i / 44 * TAU;
      if (i % 4 !== 3) rect(Math.round(86 + Math.cos(t) * sr), Math.round(149 + Math.sin(t) * 5), 2, 1, "#7c9cd0");
    }
    for (let i = 0; i < 22; i++) {
      const p = (f / 48 + hash(i, 111)) % 1;
      const x = Math.round(14 + hash(i, 112) * 136 + Math.sin(p * TAU + i) * 5), y = Math.round(16 + p * 126);
      if (x > 34 && x < 120 && y > 44 && y < 130) continue;
      if (i % 4 === 0) flake(x, y, 5, "#64b4ec", false);
      else { disc(x, y, i % 3 ? 1.2 : 2, "#64b4ec"); put(x, y, C("#ffffff")); }
    }
    twinkle(f, 6, 30, 60, "#b4ecff", 6);
    twinkle(f, 22, 112, 56, "#b4ecff", 7);
    twinkle(f, 38, 128, 138, "#b4ecff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_snowflake_ermine_spirit_hi;
},
function(){
const ocho_domino_train_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const WOOD = M("#3a180a #622c0e #8e4616 #b86622 #dc8e38 #f6bc64", TX.grainH, 0.5);
  const IVORY = M("#8c8474 #bcb4a0 #dcd6c4 #f2eee0 #fffcf2 #ffffff", TX.plain, 0.5);
  const RED = M("#54080e #941016 #cc201e #f04430 #ff8464", TX.plain, 1.2);
  const BLACK = M("#0c0a12 #1e1a28 #343044 #56506c", TX.plain, 0.8);
  const GOLD = M("#4a3008 #86600c #c09418 #eccb42 #fff096", TX.metalH, 1);
  const PIP = ["#24447c", "#1c7c38", "#c42424", "#7c2c94", "#b86400", "#0c7c84"];
  const HUB = [62, 68];
  const SPOTS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  // ang 方向に長辺を向けたドミノ牌
  function domino(cx, cy, ang, n1, n2) {
    const c = Math.cos(ang), s = Math.sin(ang), L = 10.5, W = 6;
    const P = (u, v) => [cx + c * u - s * v, cy + s * u + c * v];
    dyn(() => {
      poly([P(-L, -W), P(L, -W), P(L, W), P(-L, W)].map(p => [p[0] + 1, p[1] + 4]), IVORY, { t: 0.34, gr: 0.1, bv: 0 });
      poly([P(-L, -W), P(L, -W), P(L, W), P(-L, W)], IVORY, { t: 0.9, gr: 0.18, bv: 1 });
      const a = P(0, -W + 1.6), b = P(0, W - 1.6);
      seg(a[0], a[1], b[0], b[1], "#5c5448", 1);
      for (const half of [[-L / 2, n1], [L / 2, n2]]) {
        for (const q of SPOTS[half[1]]) {
          const p = P(half[0] + q[0] * 2.8, q[1] * (half[1] === 1 ? 0 : 3));
          rect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, PIP[half[1] - 1]);
        }
      }
    }, "#3c2c24");
  }
  const hub = layer(() => {
    const oct = r => Array.from({ length: 8 }, (_, i) => [HUB[0] + Math.cos(i / 8 * TAU + 0.39) * r, HUB[1] + Math.sin(i / 8 * TAU + 0.39) * r]);
    dyn(() => poly(oct(30).map(p => [p[0], p[1] + 5]), WOOD, { t: 0.36, gr: 0.2, bv: 0 }));
    dyn(() => poly(oct(30), WOOD, { t: 0.82, gr: 0.36, bv: 2 }));
    ell(HUB[0], HUB[1], 20, 20, WOOD, { add: -0.16 });
    ell(HUB[0], HUB[1], 17, 17, WOOD, { add: 0.16 });
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * TAU, c = Math.cos(t), s = Math.sin(t);
      seg(HUB[0] + c * 20, HUB[1] + s * 20, HUB[0] + c * 27, HUB[1] + s * 27, "#3a180a", 3);
      seg(HUB[0] + c * 21 + 1, HUB[1] + s * 21 + 1, HUB[0] + c * 26 + 1, HUB[1] + s * 26 + 1, "#f6bc64", 1);
    }
    ell(HUB[0], HUB[1], 9, 9, GOLD);
    for (let i = 0; i < 6; i++) disc(HUB[0] + Math.cos(i / 6 * TAU) * 5, HUB[1] + Math.sin(i / 6 * TAU) * 5, 1.2, "#86600c");
    disc(HUB[0], HUB[1], 2.4, "#c4201c");
  }, "#1c0a04");
  const tiles = layer(() => {
    for (const arm of [[-Math.PI / 2, [[6, 6], [6, 2]]], [Math.PI, [[6, 4], [4, 1]]], [-Math.PI / 4, [[6, 1], [1, 5]]], [Math.PI * 0.68, [[6, 3], [3, 3]]], [Math.PI / 2, [[6, 5], [5, 2], [2, 2]]]]) {
      const t = arm[0];
      arm[1].forEach((v, i) => {
        const r = 40 + i * 22.5;
        const x = HUB[0] + Math.cos(t) * r, y = HUB[1] + Math.sin(t) * r;
        if (x > 14 && y > 14 && x < 150 && y < 150) domino(x, y, t, v[0], v[1]);
      });
    }
  }, false);
  // 右へ伸びる本線
  const MAIN = [[102, 74, 0.2, 6, 5], [123, 82, 0.5, 5, 3], [134, 98, 1.25, 3, 4], [132, 120, 1.95, 4, 6], [118, 134, 2.75, 6, 2]];
  const main = layer(() => { for (const m of MAIN) domino(m[0], m[1], m[2], m[3], m[4]); }, false);
  const wheelDark = M("#0c0a12 #24202e #464058");
  function train(x, y, spin) {
    dyn(() => {
      for (const w of [[-8, 5], [6, 6]]) {
        ell(x + w[0], y + w[1], w[1], w[1], wheelDark);
        ell(x + w[0], y + w[1], 2.2, 2.2, GOLD);
        seg(x + w[0], y + w[1], x + w[0] + Math.cos(spin) * (w[1] - 1), y + w[1] + Math.sin(spin) * (w[1] - 1), "#eccb42", 1);
      }
    }, "#08060c");
    dyn(() => {
      poly([[x - 14, y - 1], [x + 13, y - 1], [x + 14, y + 4], [x - 14, y + 4]], BLACK, { t: 0.6, gr: 0.2, bv: 1 });
      tube([[x - 2, y - 7], [x + 10, y - 7]], 7, 7, RED);
      poly([[x - 14, y - 17], [x - 2, y - 17], [x - 2, y], [x - 14, y]], RED, { t: 0.74, gr: 0.3, bv: 1 });
      poly([[x - 17, y - 20], [x + 1, y - 20], [x, y - 16], [x - 16, y - 16]], BLACK, { t: 0.7, gr: 0.2, bv: 1 });
      poly([[x - 11, y - 14], [x - 5, y - 14], [x - 5, y - 8], [x - 11, y - 8]], GOLD, { t: 0.9, gr: 0.3, bv: 1 });
      tube([[x + 7, y - 13], [x + 7, y - 18]], 2.8, 2.8, BLACK, 0.1);
      tube([[x + 4, y - 20], [x + 10, y - 20]], 2.2, 2.2, GOLD);
      disc(x + 14, y - 7, 2.6, "#fff096");
      seg(x + 2, y - 13, x + 2, y - 2, "#eccb42", 2);
      poly([[x + 13, y + 1], [x + 19, y + 6], [x + 13, y + 6]], GOLD, { t: 0.7, gr: 0.3, bv: 0 });
    }, "#1c0408");
  }
  // 本線の経路に沿った位置
  const ROUTE = spline([[86, 68], [102, 71], [121, 79], [133, 95], [132, 116], [118, 130]], 16);
  function scene(f, a) {
    blit(tiles, 0, 0, true);
    blit(main);
    blit(hub);
    const k = f < 6 ? 0 : f < 30 ? (f - 6) / 24 : f < 42 ? 1 : 1 - (f - 42) / 6;
    const e = k * k * (3 - 2 * k);
    const idx = Math.round(e * (ROUTE.length - 1));
    const p = ROUTE[idx];
    const hopping = f >= 6 && f < 30;
    const jump = hopping ? -Math.round(Math.abs(Math.sin((f - 6) / 24 * Math.PI * 5)) * 4) : 0;
    const x = Math.round(p[0]), y = Math.round(p[1]) - 6 + jump;
    if (f < 42) train(x, y, f * 0.9 * (hopping ? 1 : 0));
    else {
      // 出発点へふわっと戻る
      if (f % 2 === 0 || f > 45) train(x, y, 0);
    }
    if (hopping) {
      for (let i = 0; i < 4; i++) {
        const q = ((f + i * 3) % 12) / 12;
        disc(x + 7 - q * 12 - i, y - 24 - q * 16, 1.6 + q * 3, "#c4c4dc");
        disc(x + 6 - q * 12 - i, y - 25 - q * 16, 1 + q * 2, "#ffffff");
      }
    }
    if (f >= 30 && f < 42) {
      const r = 14 + (f - 30) * 1.2;
      for (let i = 0; i < 8; i++) {
        const t = i / 8 * TAU + 0.2;
        spark(x + Math.cos(t) * r, y - 6 + Math.sin(t) * r * 0.75, 5 - (f - 30) * 0.4, "#ffd024");
      }
    }
    twinkle(f, 2, HUB[0] - 3, HUB[1] - 4, "#fff096", 6);
    twinkle(f, 24, 62, 20, "#ffd8c0", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ocho_domino_train_hi;
},
function(){
const countertop_dish_dryer_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const BASE = M("#5c6078 #8a8ea4 #b8bccc #dcdfe8 #f4f5f8 #ffffff", TX.plain, 0.8);
  const INSIDE = M("#6c88a8 #8ca8c4 #acc6da #c8dce8 #e0eef4", TX.none);
  const PLATE = M("#7880a4 #a8b0cc #d0d6e8 #eef1f8 #ffffff", TX.plain, 1);
  const BLUE = M("#10306c #1c54a8 #2c80d8 #60b0f4 #b0e0ff", TX.plain, 1);
  const MUG = M("#6a1810 #a82c18 #e04c24 #ff7c40 #ffb884", TX.plain, 1.3);
  const WIRE = M("#3c425a #6a728c #a0a8c0 #dce2f0", TX.metalH, 1);
  const DARK = M("#14162a #262a42 #3c425e", TX.none);
  const CX = 82, DY = 108, RX = 62, H = 84;
  const inDome = (x, y) => y <= DY && ((x - CX) / RX) ** 2 + ((y - DY) / H) ** 2 <= 1;
  const back = layer(() => {
    area(CX - RX, DY - H, CX + RX, DY + 6, INSIDE, (x, y) => {
      if (!inDome(x, y) && !(y > DY && ((x - CX) / RX) ** 2 + ((y - DY) / 9) ** 2 <= 1)) return null;
      const d = Math.hypot((x - CX + 12) / RX, (y - DY + 44) / H);
      return 0.92 - d * 0.55;
    });
    ell(CX, DY + 2, RX - 6, 9, DARK, { add: 0.2 });
  }, "#3c5078");
  function plate(x, y, rx, ry, rim) {
    dyn(() => {
      ell(x, y, rx, ry, PLATE, { add: 0.08 });
      ell(x, y, rx - 2.4, ry - 3, rim);
      ell(x, y, rx - 4.6, ry - 5.6, PLATE, { add: 0.1 });
      ell(x + 1, y + 1, rx - 8, ry - 10, PLATE, { add: -0.08 });
      curve([[x - rx + 7, y - 6], [x - rx + 9, y - ry * 0.55], [x - 2, y - ry + 8]], "#ffffff", 2);
    });
  }
  const dishes = layer(() => {
    plate(52, 79, 17, 27, BLUE);
    plate(70, 76, 18, 30, PLATE);
    plate(89, 80, 16, 26, BLUE);
    // マグを伏せて置く
    dyn(() => {
      tube(spline([[128, 80], [137, 83], [138, 94], [129, 98]], 6), 3.6, 3.6, MUG);
      area(99, 68, 131, 108, MUG, (x, y) => {
        const u = (x - 115) / (13 + (y - 72) / 14);
        if (Math.abs(u) > 1 || y > 104 + 3 * Math.sqrt(1 - u * u) || y < 73 - 4 * Math.sqrt(1 - u * u)) return null;
        return 0.82 - 0.5 * (u + 0.34) ** 2 + (u > -0.55 && u < -0.36 ? 0.2 : 0);
      });
      ell(115, 72, 12, 3.6, MUG, { add: 0.16 });
      for (let x = 103; x <= 127; x++) { const y = 88 + Math.round(3 * Math.sqrt(1 - ((x - 115) / 14) ** 2)); rect(x, y, 1, 4, "#fff4e0"); put(x, y + 1, C("#e04c24")); }
    });
    // かご
    for (let x = 32; x <= 132; x += 10) dyn(() => tube([[x, 98], [x + 2, 110]], 1.3, 1.3, WIRE));
    dyn(() => tube(spline([[28, 99], [50, 104], [82, 106], [114, 104], [136, 99]], 8), 2, 2, WIRE));
  }, false);
  const base = layer(() => {
    for (const x of [34, 130]) ell(x, 146, 10, 6, DARK);
    area(12, 104, 152, 150, BASE, (x, y) => {
      const u = (x - CX) / 68;
      if (Math.abs(u) > 1) return null;
      const s = Math.sqrt(1 - u * u), top = DY + 9 * s, bot = 135 + 13 * s;
      if (y < top || y > bot) return null;
      return 0.84 - 0.44 * (u + 0.34) ** 2 - (y - top) / 100 + (y > bot - 3 ? -0.14 : y < top + 2 ? 0.18 : 0);
    });
    for (let i = 0; i < 9; i++) {
      const x = 38 + i * 6, y = 130 + Math.round(9 * Math.sqrt(1 - ((x - CX) / 68) ** 2));
      seg(x, y, x + 2, y + 7, "#6a7088", 2);
    }
    dyn(() => poly([[100, 128], [134, 122], [134, 137], [100, 144]], DARK, { t: 0.7, gr: 0.4, bv: 1 }));
    dyn(() => { ell(126, 130, 4.6, 4.6, BASE, { add: 0.1 }); seg(126, 130, 128, 127, "#3c425a", 2); });
    curve([[18, 118], [30, 126], [56, 131], [96, 131]], "#8a8ea4", 1);
    curve([[18, 119], [30, 127], [56, 132], [96, 132]], "#ffffff", 1);
  });
  const rimFront = layer(() => {
    for (let i = 0; i <= 90; i++) {
      const t = i / 90 * Math.PI;
      disc(CX - Math.cos(t) * (RX + 1), DY + Math.sin(t) * 10, 2.2, i < 40 ? "#ffffff" : i < 66 ? "#c4d4ec" : "#8ca4c8");
    }
  }, "#3c5078");
  const glass = layer(() => {
    for (let i = 0; i <= 240; i++) {
      const t = Math.PI + i / 240 * Math.PI;
      disc(CX + Math.cos(t) * RX, DY + Math.sin(t) * H, 1.7, i < 100 ? "#f4fcff" : i < 170 ? "#c4e0f8" : "#8cb4dc");
    }
    const arc = (r, from, to, col, w) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const t = from + (to - from) * i / 24; pts.push([CX + Math.cos(t) * RX * r, DY + Math.sin(t) * H * r]); }
      path(pts, col, w);
    };
    arc(0.9, Math.PI * 1.08, Math.PI * 1.32, "#ffffff", 3);
    arc(0.9, Math.PI * 1.35, Math.PI * 1.38, "#ffffff", 3);
    arc(0.93, Math.PI * 1.78, Math.PI * 1.92, "#e4f4ff", 2);
    ell(CX, DY - H - 3, 12, 6, BASE);
    ell(CX, DY - H - 7, 6, 3.6, MUG, { add: 0.06 });
  }, "#3c5078");
  function scene(f, a) {
    blit(back, 0, 0, false);
    blit(dishes);
    // 温風の筋
    for (let k = 0; k < 5; k++) {
      const p = (f / 24 + k / 5) % 1;
      const bx = 44 + k * 19;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const q = p - 0.34 + i / 14 * 0.34;
        if (q < 0) continue;
        const x = bx + Math.sin(q * TAU * 1.4 + k) * 9, y = 102 - q * 66;
        if (inDome(x - 3, y - 3) && inDome(x + 3, y - 3)) pts.push([x, y]);
      }
      if (pts.length > 1) {
        path(pts, "#ffb45c", 2);
        const e = pts[pts.length - 1];
        rect(Math.round(e[0]) - 1, Math.round(e[1]) - 1, 2, 2, "#fff0b0");
      }
    }
    blit(glass, 0, 0, false);
    blit(base);
    blit(rimFront, 0, 0, false);
    // 運転ランプ
    const on = f % 24 < 16;
    disc(109, 134, 3.4, on ? "#38f07c" : "#1c8c48");
    disc(108, 133, 1.2, on ? "#e0ffe8" : "#4cc47c");
    twinkle(f, 10, 62, 58, "#cfe8ff", 7);
    twinkle(f, 26, 110, 77, "#ffe9a0", 6);
    twinkle(f, 40, 90, 66, "#cfe8ff", 6);
    for (let k = 0; k < 2; k++) {
      const p = (f / 48 + k / 2) % 1;
      const x = k ? 142 : 22, y = 56 - p * 30;
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push([x + Math.sin(i * 0.8 + p * TAU * 2) * 3, y - i * 1.8]);
      if (p > 0.1 && p < 0.9) path(pts, "#ffa444", 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return countertop_dish_dryer_hi;
},
function(){
const chalk_compass_wood_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const WOOD = M("#6a3c14 #9c6424 #c89040 #e8b866 #f8d894 #fff0c4", (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.34 + (noise(x * 0.3 + y * 0.05, y * 0.02) > 0.64 ? -0.1 : 0), 0.6);
  const BRASS = M("#4a3008 #86600c #c09418 #eccb42 #fff096", TX.metalH, 1.4);
  const RUBBER = M("#3c080c #6c1418 #a02624 #cc4434 #ec7c60", TX.plain, 0.8);
  const CHALK = M("#8c90a4 #c4c8d8 #eceef4 #ffffff", TX.clay);
  const IRON = M("#2c3044 #4c546c #7c86a0 #b8c0d4 #eef2fa", TX.metalV, 1);
  const HINGE = [82, 34];
  function leg(open, side) {
    const t = Math.PI / 2 - side * open;
    const c = Math.cos(t), s = Math.sin(t);
    return { c, s, at: (u, v) => [HINGE[0] + c * u - s * (v || 0), HINGE[1] + s * u + c * (v || 0)] };
  }
  function plank(L, side) {
    dyn(() => {
      poly([L.at(4, -7), L.at(90, -4.6), L.at(90, 4.6), L.at(4, 7)], WOOD, { t: side < 0 ? 0.82 : 0.66, gr: 0.14, bv: 2 });
      const a = L.at(12, -1), b = L.at(84, -0.6);
      seg(a[0], a[1], b[0], b[1], "#9c6424", 1);
      for (let u = 22; u < 80; u += 7) { const p = L.at(u, 2), q = L.at(u, u % 14 === 8 ? 5 : 4); seg(p[0], p[1], q[0], q[1], "#6a3c14", 1); }
    }, "#2c1404");
  }
  const hinge = layer(() => {
    dyn(() => tube([[HINGE[0], 12], [HINGE[0], 26]], 6, 6, WOOD, 0.08));
    dyn(() => tube([[HINGE[0], 23], [HINGE[0], 27]], 7.6, 7.6, BRASS));
    dyn(() => {
      ell(HINGE[0], HINGE[1], 13, 13, BRASS);
      ell(HINGE[0], HINGE[1], 7, 7, BRASS, { add: -0.18 });
      ell(HINGE[0], HINGE[1], 4.6, 4.6, IRON, { add: 0.1 });
      seg(HINGE[0] - 3, HINGE[1] + 2, HINGE[0] + 3, HINGE[1] - 2, "#2c3044", 1);
    });
  }, false);
  function scene(f, a) {
    const k = 0.5 - 0.5 * Math.cos(a);
    const open = 0.19 + k * 0.27;
    const L = leg(open, -1), R = leg(open, 1);
    const tipL = L.at(114), tipR = R.at(114);
    // 黒板に残るチョークの弧（左の吸盤を中心）
    const radius = Math.hypot(tipR[0] - tipL[0], tipR[1] - tipL[1]);
    for (const trail of [leg(0.19, 1).at(114), tipR]) { void trail; }
    const lo = leg(0.19, 1).at(114), hi = tipR;
    const n = Math.round(Math.hypot(hi[0] - lo[0], hi[1] - lo[1]));
    if (f <= 24 ? n > 2 : true) {
      const span = f <= 24 ? open : 0.46;
      for (let i = 0; i <= 70; i++) {
        const o = 0.19 + (span - 0.19) * i / 70;
        const p = leg(o, 1).at(116);
        const fade = f > 24 ? (f - 24) / 24 : 0;
        if (hash(i, 7) < fade * 1.1) continue;
        disc(p[0], p[1] + 2, 2, "#8c94b0");
        disc(p[0] - 0.4, p[1] + 1.4, 1.2, hash(i, 8) > 0.25 ? "#ffffff" : "#c4c8d8");
      }
    }
    void radius;
    plank(R, 1);
    plank(L, -1);
    // 支えの弓形金具
    dyn(() => {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const th = Math.PI / 2 + open + 0.07 - (open * 2 + 0.14) * i / 20;
        pts.push([HINGE[0] + Math.cos(th) * 46, HINGE[1] + Math.sin(th) * 46]);
      }
      tube(pts, 2.4, 2.4, BRASS);
      for (const l of [L, R]) { const p = l.at(46); ell(p[0], p[1], 4, 4, IRON); put(Math.round(p[0]), Math.round(p[1]), C("#2c3044")); }
    }, "#2c1c04");
    // 吸盤
    dyn(() => {
      tube([L.at(88), L.at(97)], 6, 6, IRON);
      tube([L.at(96), L.at(103)], 3.4, 3.4, RUBBER, -0.06);
      poly([L.at(102, -4), L.at(108, -7), L.at(114, -13), L.at(116, -12), L.at(116, 12), L.at(114, 13), L.at(108, 7), L.at(102, 4)], RUBBER, { t: 0.76, gr: 0.36, bv: 2 });
      const a0 = L.at(114.6, -11), a1 = L.at(114.6, 11);
      seg(a0[0], a0[1], a1[0], a1[1], "#ec7c60", 1);
    }, "#20040a");
    // チョークホルダー
    dyn(() => {
      tube([R.at(100), R.at(114)], 4.6, 3.4, CHALK, 0.06);
      tube([R.at(86), R.at(101)], 6.6, 6.6, BRASS);
      const b = R.at(94, -6.6), e = R.at(94, -11);
      tube([b, e], 2.8, 2.8, IRON);
      for (const u of [89, 99]) { const p = R.at(u, -6), q = R.at(u, 6); seg(p[0], p[1], q[0], q[1], "#86600c", 1); }
    }, "#241c14");
    blit(hinge);
    // 粉
    if (f < 24 && f > 2) {
      for (let i = 0; i < 7; i++) {
        const p = ((f + i * 4) % 14) / 14;
        const x = tipR[0] - p * (6 + hash(i, 12) * 14), y = tipR[1] + 2 + p * (hash(i, 13) * 10 - 3);
        rect(Math.round(x), Math.round(y), p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, "#c4cce4");
      }
    }
    twinkle(f, 12, HINGE[0] - 5, HINGE[1] - 5, "#fff096", 6);
    twinkle(f, 30, tipR[0] + 4, tipR[1] - 2, "#e4ecff", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chalk_compass_wood_hi;
},
function(){
const sheet_music_cabinet_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const WOOD = M("#2a0c0a #4a1810 #702a18 #983e20 #bc5c2c #e08c48", TX.grainH, 0.6);
  const SIDE = M("#1c0808 #34100c #4e1a10 #6c2816 #883a20", TX.grainV);
  const BRASS = M("#4a3008 #86600c #c09418 #eccb42 #fff096", TX.metalH, 1.2);
  const PAPER = M("#a09880 #ccc4a8 #ece6d0 #fcf8ea #ffffff", TX.clay);
  const DARK = M("#0c0406 #1c0a0c #2c1210", TX.none);
  const X0 = 46, X1 = 108, TOP = 34, ROW = 9.6;
  const body = layer(() => {
    // 猫脚
    function leg(x, y, dir, m, add) {
      dyn(() => {
        tube(spline([[x, y], [x + dir * 7, y + 5], [x + dir * 5, y + 12], [x + dir * 2, y + 17], [x + dir * 8, y + 19]], 8), 6, 3.2, m, add);
        disc(x + dir * 8.6, y + 19.6, 3, "#c09418"); disc(x + dir * 8, y + 19, 1.2, "#fff096");
      });
    }
    leg(122, 122, 1, SIDE, 0);
    leg(X0 + 4, 130, -1, WOOD, 0.06);
    leg(X1 - 2, 130, 1, WOOD, -0.02);
    dyn(() => poly([[X1, TOP], [126, TOP - 10], [126, 122], [X1, 134]], SIDE, { t: 0.66, gr: 0.24, bv: 2 }));
    poly([[X1 + 4, TOP + 4], [122, TOP - 4], [122, 116], [X1 + 4, 126]], SIDE, { t: 0.42, gr: 0.1, bv: 1 });
    dyn(() => poly([[X0, TOP], [X1, TOP], [X1, 134], [X0, 134]], WOOD, { t: 0.64, gr: 0.24, bv: 2 }));
    dyn(() => poly([[X0 - 5, TOP - 1], [X0 + 15, TOP - 13], [130, TOP - 13], [X1 + 4, TOP - 1]], WOOD, { t: 0.92, gr: 0.2, bv: 1 }));
    dyn(() => poly([[X0 - 5, TOP - 1], [X1 + 4, TOP - 1], [X1 + 4, TOP + 4], [X0 - 5, TOP + 4]], WOOD, { t: 0.74, gr: 0.2, bv: 1 }));
    dyn(() => poly([[X1 + 4, TOP - 1], [130, TOP - 13], [130, TOP - 8], [X1 + 4, TOP + 4]], SIDE, { t: 0.7, gr: 0.2, bv: 1 }));
    // 前掛け
    curve([[X0 + 4, 133], [62, 139], [77, 135], [92, 139], [X1 - 3, 133]], "#4a1810", 4);
    curve([[X0 + 4, 132], [62, 138], [77, 134], [92, 138], [X1 - 3, 132]], "#bc5c2c", 1);
  }, false);
  function drawerFace(x, y, lit) {
    dyn(() => poly([[x + 3, y], [x + 59, y], [x + 59, y + 8], [x + 3, y + 8]], WOOD, { t: 0.8 + lit, gr: 0.22, bv: 1 }), "#1c0606", false);
    for (const hx of [x + 17, x + 45]) {
      rect(hx - 4, y + 2, 9, 2, "#86600c");
      rect(hx - 3, y + 4, 7, 2, "#c09418");
      rect(hx - 2, y + 5, 5, 1, "#fff096");
      put(hx - 4, y + 2, C("#fff096")); put(hx + 4, y + 2, C("#eccb42"));
    }
    rect(x + 29, y + 2, 5, 4, "#f4ead0"); rect(x + 30, y + 3, 3, 1, "#6a5c48");
  }
  const drawers = layer(() => {
    for (let i = 0; i < 10; i++) drawerFace(X0, TOP + 6 + Math.round(i * ROW), (i % 2) * -0.04);
  }, false);
  const scores = layer(() => {
    for (let k = 0; k < 3; k++) {
      const dx = k * 2, dy = -k * 2;
      dyn(() => poly([[62 + dx, 28 + dy], [78 + dx, 19 + dy], [112 + dx, 19 + dy], [98 + dx, 28 + dy]], PAPER, { t: 0.66 + k * 0.13, gr: 0.16, bv: 1 }), "#3c3428");
    }
    for (let k = 0; k < 4; k++) seg(72 + k * 3, 22 - k * 1.8 + 1, 102 + k * 3, 22 - k * 1.8 + 1, "#6a6478", 1);
    for (const n of [[80, 22], [89, 19], [96, 21], [103, 18]]) { oval(n[0], n[1], 2, 1.4, "#181420"); seg(n[0] + 1, n[1], n[0] + 1, n[1] - 6, "#181420", 1); }
  }, false);
  const vase = layer(() => {
    ell(53, 24, 7, 8, M("#0c3450 #14607c #2c94a4 #6cc8c4 #c4f4e4", TX.none, 1.4));
    tube([[53, 17], [53, 14]], 3.4, 4, M("#0c3450 #14607c #2c94a4 #6cc8c4"));
    for (const s of [[47, 11], [55, 9], [60, 14]]) curve([[53, 14], [(53 + s[0]) / 2, s[1] + 3], s], "#3c8028", 1);
    for (const s of [[47, 12], [55, 10], [60, 14]]) { for (let k = 0; k < 5; k++) disc(s[0] + Math.cos(k * 1.26) * 2.4, s[1] + Math.sin(k * 1.26) * 2.4, 1.6, "#ff8ca4"); disc(s[0], s[1], 1.3, "#ffe048"); }
  });
  function scene(f, a) {
    blit(body);
    blit(drawers, 0, 0, false);
    blit(scores);
    blit(vase);
    const k = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 32 ? 1 : f < 42 ? 1 - (f - 32) / 10 : 0;
    const e = k * k * (3 - 2 * k);
    if (e > 0) {
      const out = Math.round(e * 17), dx = -out, dy = Math.round(out * 0.6);
      const y = TOP + 6 + Math.round(4 * ROW);
      // 抜けた後の空洞
      dyn(() => poly([[X0 + 3, y], [X0 + 59, y], [X0 + 59, y + 8], [X0 + 3, y + 8]], DARK, { t: 0.3, gr: 0.2, bv: 0 }), false);
      dyn(() => {
        poly([[X0 + 59 + dx, y + dy], [X0 + 59, y], [X0 + 59, y + 8], [X0 + 59 + dx, y + 8 + dy]], SIDE, { t: 0.72, gr: 0.2, bv: 1 });
        poly([[X0 + 3, y], [X0 + 59, y], [X0 + 59 + dx, y + dy], [X0 + 3 + dx, y + dy]], DARK, { t: 0.6, gr: 0.3, bv: 0 });
        if (out > 3) {
          const q = (out - 2) / 17;
          poly([[X0 + 9, y + 1], [X0 + 52, y + 1], [X0 + 52 + dx * q, y + 1 + dy * q], [X0 + 9 + dx * q, y + 1 + dy * q]], PAPER, { t: 0.92, gr: 0.2, bv: 1 });
          for (let i = 3; i < out - 2; i += 3) seg(X0 + 14 - i, y + 1 + i * 0.6, X0 + 46 - i, y + 1 + i * 0.6, "#6a6478", 1);
          for (let i = 0; i < 4; i++) { const nx = X0 + 22 + i * 7 - out / 2, ny = y + 2 + out * 0.3 + (i % 2) * 2; rect(nx, ny, 2, 2, "#181420"); }
        }
        seg(X0 + 3 + dx, y + dy, X0 + 3, y, "#e08c48", 2);
      }, "#1c0606");
      drawerFace(X0 + dx, y + dy, 0.08);
    }
    for (let i = 0; i < 3; i++) {
      const p = (f / 48 + i / 3) % 1;
      const x = Math.round(24 + Math.sin(p * TAU + i * 2) * 5), y = Math.round(96 - p * 66);
      if (p > 0.08 && p < 0.92) dyn(() => {
        oval(x, y, 3.6, 2.8, "#ffd45a"); seg(x + 3, y, x + 3, y - 12, "#ffd45a", 2); seg(x + 4, y - 12, x + 8, y - 8, "#ffd45a", 2);
      }, "#4a2410", false);
    }
    twinkle(f, 4, 60, 40, "#ffe9a0", 5);
    twinkle(f, 26, 120, 30, "#ffe9a0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sheet_music_cabinet_hi;
},
function(){
const parking_ticket_validator_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const YEL = M("#6a3c04 #a66806 #dc9804 #fcc20c #ffdc34 #fff084 #fffcd0", TX.metalV, 1);
  const SIDE = M("#3c2004 #683c06 #985c04 #c48004 #e0a010", TX.metalV);
  const STEEL = M("#2c3246 #505a74 #7c88a4 #aab6cc #e0e8f4 #ffffff", TX.metalH, 1.2);
  const DARK = M("#08060e #14121e #24222f #3a3848", TX.plain);
  const PAPER = M("#a4a8bc #d0d4e0 #f0f2f8 #ffffff", TX.clay);
  const pole = layer(() => {
    dyn(() => ell(84, 146, 34, 8, STEEL, { add: -0.16 }));
    dyn(() => ell(84, 143, 30, 7, STEEL, { add: 0.06 }));
    dyn(() => tube([[84, 120], [84, 141]], 11, 11, STEEL));
    for (const x of [62, 106]) { disc(x, 144, 2.4, "#2c3246"); disc(x - 0.5, 143.5, 1, "#e0e8f4"); }
  }, false);
  const box = layer(() => {
    dyn(() => poly([[108, 26], [126, 20], [132, 26], [132, 116], [108, 130]], SIDE, { t: 0.66, gr: 0.3, bv: 2 }));
    dyn(() => poly([[42, 26], [60, 16], [126, 16], [132, 26], [110, 32]], YEL, { t: 0.92, gr: 0.2, bv: 2 }));
    dyn(() => {
      area(36, 26, 110, 131, YEL, (x, y) => {
        const cx = x < 46 ? 46 : x > 100 ? 100 : x, cy = y < 36 ? 36 : y > 120 ? 120 : y;
        if ((x - cx) ** 2 + (y - cy) ** 2 > 101 || x < 36 || x > 110) return null;
        let t = 0.76 - (x - 36) / 74 * 0.2 - (y - 26) / 104 * 0.2;
        if ((x - cx) + (y - cy) < -9) t += 0.24;
        if ((x - cx) + (y - cy) > 9) t -= 0.24;
        if (x > 42 && x < 47) t += 0.16;
        return t;
      });
    });
    // 屋根ひさし
    dyn(() => poly([[35, 30], [111, 30], [111, 37], [35, 37]], STEEL, { t: 0.82, gr: 0.3, bv: 1 }));
    for (const p of [[42, 43], [104, 43], [42, 120], [104, 120]]) { disc(p[0], p[1], 2.4, "#683c06"); disc(p[0] - 0.5, p[1] - 0.5, 1.2, "#fff084"); }
    // 表示板（切符の絵）
    dyn(() => poly([[49, 43], [85, 43], [85, 61], [49, 61]], DARK, { t: 0.5, gr: 0.3, bv: 2 }));
    poly([[55, 47], [79, 47], [79, 57], [55, 57]], PAPER, { t: 0.86, gr: 0.2, bv: 0 });
    seg(58, 50, 72, 50, "#2c80d8", 2); seg(58, 54, 68, 54, "#505a74", 1); disc(76, 52, 1.6, "#14121e");
    // 挿入口まわり
    dyn(() => poly([[46, 70], [100, 70], [100, 90], [46, 90]], STEEL, { t: 0.76, gr: 0.4, bv: 2 }));
    poly([[52, 76], [94, 76], [94, 83], [52, 83]], DARK, { t: 0.3, gr: 0.2, bv: 1 });
    seg(52, 84, 94, 84, "#ffffff", 1);
    // 下向き矢印
    dyn(() => poly([[66, 96], [80, 96], [80, 102], [86, 102], [73, 114], [60, 102], [66, 102]], DARK, { t: 0.7, gr: 0.4, bv: 1 }), "#fff084");
    for (let x = 40; x <= 106; x += 8) poly([[x, 123], [x + 4, 123], [x + 1, 129], [x - 3, 129]], DARK, { t: 0.5, gr: 0.1, bv: 0 });
  }, false);
  const lampBase = layer(() => {
    ell(95, 52, 8.6, 8.6, STEEL);
    ell(95, 52, 6, 6, DARK);
  });
  function ticket(off, punched) {
    dyn(() => {
      area(56, 79, 90, 118, PAPER, (x, y) => {
        const bottom = 79 + off;
        if (y > bottom || x > 90) return null;
        if (y > bottom - 2 && (x % 6 < 2)) return null;
        return 0.92 - (x - 56) / 130 - (y < 82 ? 0.3 : 0);
      });
      if (off > 10) { rect(60, 79 + off - 9, 22, 3, "#2c80d8"); }
      if (off > 16) { seg(60, 79 + off - 14, 78, 79 + off - 14, "#6a728c", 1); seg(60, 79 + off - 17, 72, 79 + off - 17, "#6a728c", 1); }
      if (punched && off > 6) { disc(85, 79 + off - 6, 2.6, "#14121e"); }
    }, "#2c3246");
  }
  function scene(f, a) {
    blit(pole);
    blit(box);
    blit(lampBase);
    // 0-8 待機, 8-18 吸い込み, 18-22 打刻, 22-30 押し戻し
    let off, punched = false;
    if (f < 8) off = 34;
    else if (f < 18) off = Math.round(34 - (f - 8) / 10 * 26);
    else if (f < 22) off = 8;
    else if (f < 28) { off = Math.round(8 + (f - 22) / 6 * 30); punched = true; }
    else if (f < 32) { off = 34 + (f < 30 ? 2 : 0); punched = true; }
    else if (f < 44) { off = 34; punched = true; }
    else off = 34;
    ticket(off, punched);
    const jolt = f === 19 || f === 21;
    if (f >= 18 && f < 23) {
      const r = 3 + (f - 18) * 2;
      spark(100, 79, 8 - (f - 18), "#fff084");
      spark(46, 79, 8 - (f - 18), "#fff084");
      for (const s of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) seg(73 + s[0] * (26 + r), 80 + s[1] * r, 73 + s[0] * (30 + r), 80 + s[1] * (r + 3), "#ffffff", 2);
    }
    if (jolt) seg(52, 76, 94, 76, "#ffffff", 1);
    const green = f >= 22 && f < 44;
    disc(95, 52, 5, green ? "#24e46c" : "#145c34");
    disc(95, 52, 3, green ? "#8cffb4" : "#1c7c44");
    disc(93, 50, 1.4, green ? "#ffffff" : "#54b47c");
    if (green) {
      const p = (f - 22) % 8;
      for (let i = 0; i < 8; i++) {
        const t = i / 8 * TAU + 0.4;
        seg(95 + Math.cos(t) * (11 + p * 0.5), 52 + Math.sin(t) * (11 + p * 0.5), 95 + Math.cos(t) * (14 + p * 0.5), 52 + Math.sin(t) * (14 + p * 0.5), "#3cf48c", 2);
      }
    } else disc(95, 66, 1.6, f % 12 < 6 ? "#ff5040" : "#7c1c14");
    twinkle(f, 4, 48, 24, "#fff084", 6);
    twinkle(f, 34, 122, 36, "#fff084", 5);
    twinkle(f, 40, 60, 140, "#cfe8ff", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parking_ticket_validator_hi;
},
function(){
const hydra_budding_polyp_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const BODY = M("#16442c #28703c #44a04c #70c85c #a8e878 #e0ffac", (x, y) => (hash(x >> 1, y >> 1) > 0.82 ? 0.14 : hash(x >> 1, y >> 1) < 0.12 ? -0.14 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.14, 0.9);
  const TENT = M("#1c5434 #328440 #54ac4c #88d464 #c4f488", (x, y) => (hash(x >> 1, y >> 1) > 0.8 ? 0.2 : 0), 0.7);
  const INNER = M("#6c7c20 #98a830 #c4d04c #e8f07c", TX.clay);
  const PLANT = M("#062c2c #0c4c3c #14704c #2c9858 #60c468", TX.plain);
  const ROCK = M("#1c1c2c #343448 #525268 #76748a #a4a0ac", TX.stone);
  const LINE = "#0c2c24";
  const floor = layer(() => {
    dyn(() => { ell(78, 144, 40, 11, ROCK); ell(56, 147, 18, 8, ROCK, { add: -0.08 }); ell(104, 148, 16, 7, ROCK, { add: 0.04 }); });
    for (const s of [[28, 152, -1], [36, 153, 1], [128, 152, -1], [136, 153, 1]]) {
      dyn(() => {
        const pts = spline([[s[0], s[1]], [s[0] + s[2] * 6, s[1] - 16], [s[0] - s[2] * 2, s[1] - 32], [s[0] + s[2] * 5, s[1] - 46]], 8);
        tube(pts, 2, 1.2, PLANT);
        for (let i = 3; i < pts.length - 2; i += 4) ell(pts[i][0] + (i % 8 < 4 ? 5 : -5), pts[i][1] - 2, 6, 2.6, PLANT, { a: i % 8 < 4 ? -0.6 : 0.6, add: 0.06 });
      });
    }
    for (let i = 0; i < 30; i++) {
      const x = 44 + (hash(i, 121) * 70 | 0), y = 139 + (hash(i, 122) * 12 | 0);
      if (g[y * N + x]) put(x, y, C(i % 2 ? "#a4a0ac" : "#14142a"));
    }
  }, false);
  function tentacle(x, y, ang, len, phase, a, curl) {
    const pts = [[x, y]];
    let px = x, py = y;
    for (let i = 1; i <= 16; i++) {
      const k = i / 16;
      const th = ang + curl * k * k + Math.sin(a - k * 4.6 + phase) * 0.6 * k;
      px += Math.cos(th) * len / 16; py += Math.sin(th) * len / 16;
      px = Math.max(12, Math.min(151, px)); py = Math.max(12, py);
      pts.push([px, py]);
    }
    dyn(() => {
      tube(pts, 5, 1.8, TENT);
      for (let i = 3; i <= 15; i += 3) {
        const p = pts[i];
        disc(p[0], p[1] - 1, 1.3, "#e0ffac");
        put(Math.round(p[0]) + 1, Math.round(p[1]), C("#1c5434"));
      }
      disc(pts[16][0], pts[16][1], 2.4, "#c4f488");
    }, LINE);
  }
  function scene(f, a) {
    blit(floor, 0, 0, false);
    const sway = Math.sin(a) * 4;
    const top = [76 + sway, 64];
    // 奥の触手
    tentacle(top[0] - 6, top[1] - 4, -2.15, 58, 0.6, a, -0.9);
    tentacle(top[0] + 4, top[1] - 6, -1.3, 52, 2.4, a, 0.8);
    tentacle(top[0] + 9, top[1] - 2, -0.55, 60, 4.1, a, 1.0);
    const spine = spline([[76, 132], [72, 112], [73 + sway * 0.4, 92], [top[0], top[1]]], 8);
    dyn(() => {
      tube(spine, 9.6, 13, BODY);
      ell(76, 134, 17, 7, BODY, { add: -0.04 });
      for (let i = 2; i < spine.length - 3; i++) disc(spine[i][0] + 1, spine[i][1], 2.6, i % 2 ? "#c4d04c" : "#98a830");
      for (let i = 3; i < spine.length; i += 4) { curve([[spine[i][0] - 8, spine[i][1] - 1], [spine[i][0], spine[i][1] + 2], [spine[i][0] + 8, spine[i][1] - 1]], "#44a04c", 1); }
      curve([[spine[2][0] - 6, spine[2][1]], [spine[12][0] - 7, spine[12][1]], [spine[22][0] - 8, spine[22][1]]], "#e0ffac", 2);
    }, LINE);
    // 出芽
    const grow = 0.62 + 0.38 * (0.5 - 0.5 * Math.cos(a));
    const bx = 82 + 24 * grow + Math.sin(a) * 1.4, by = 104 - 10 * grow;
    dyn(() => {
      tube([[78, 108], [bx, by]], 5.6, 4.6 + grow * 3, BODY);
      ell(bx + 2, by - 2, 5 + grow * 6, 5 + grow * 6, BODY, { add: 0.08 });
      ell(bx + 2, by - 1, 2 + grow * 2, 2 + grow * 2, INNER);
    }, LINE);
    const buds = (grow - 0.6) / 0.4;
    for (let k = 0; k < 4; k++) {
      const t = -2.0 + k * 0.62;
      const sx = bx + 2 + Math.cos(t) * (4 + grow * 6), sy = by - 2 + Math.sin(t) * (4 + grow * 6);
      const L = 3 + buds * 14, w = Math.sin(a * 2 + k) * 2.4;
      dyn(() => tube([[sx, sy], [sx + Math.cos(t) * L * 0.6, sy + Math.sin(t) * L * 0.6], [sx + Math.cos(t) * L + w, sy + Math.sin(t) * L]], 2.4, 1.2, TENT), LINE);
    }
    // 手前の触手
    tentacle(top[0] - 9, top[1], -2.85, 56, 1.5, a, -1.1);
    tentacle(top[0] - 2, top[1] - 6, -1.75, 54, 3.3, a, -0.8);
    tentacle(top[0] + 9, top[1] + 4, 0.05, 48, 5.2, a, 1.3);
    dyn(() => {
      ell(top[0], top[1], 15, 11, BODY, { add: 0.08 });
      ell(top[0], top[1] - 7, 7, 6, BODY, { add: 0.14 });
      disc(top[0], top[1] - 10, 2.2, "#16442c");
    }, LINE);
    for (let i = 0; i < 12; i++) {
      const p = (f / 48 + hash(i, 123)) % 1;
      const x = Math.round(16 + hash(i, 124) * 132 + Math.sin(p * TAU * 2 + i) * 3), y = Math.round(136 - p * 118);
      const r = 1.4 + (i % 3);
      if (i % 3) {
        for (let t = 0; t < 14; t++) put(Math.round(x + Math.cos(t / 14 * TAU) * r), Math.round(y + Math.sin(t / 14 * TAU) * r), C("#4cacd8"));
        put(x - 1, y - 1, C("#e4f8ff"));
      } else { rect(x, y, 2, 2, "#7ccce8"); }
    }
    twinkle(f, 12, top[0] - 7, top[1] - 5, "#e0ffac", 5);
    twinkle(f, 34, bx, by - 7, "#e0ffac", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hydra_budding_polyp_hi;
},
function(){
const animal_ribbon_seal_ring_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const SKIN = M("#07060f #100e1d #1c1a2e #2d2b45 #454664 #6c7294 #a8b4d4", (x, y) => (noise(x * 0.4 + y * 0.2, y * 0.25) - 0.5) * 0.09, 1.3);
  const RIB = M("#7884ac #a8b4d4 #d0daee #eef4fc #ffffff #ffffff", TX.fur);
  const MUZ = M("#2c2c48 #46486c #6a6e94 #969cbc #c4c8dc", TX.fur);
  const ICE = M("#1c4c84 #3478b4 #60a8dc #98d0f0 #ccecfc #f4fcff", TX.plain);
  const LINE = "#06040c";
  const segDist = (x, y, p) => {
    let d = 999;
    for (let i = 0; i < p.length - 1; i++) {
      const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay;
      const s = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      d = Math.min(d, Math.hypot(x - ax - dx * s, y - ay - dy * s));
    }
    return d;
  };
  const floe = layer(() => {
    dyn(() => poly([[10, 134], [20, 126], [146, 124], [152, 133], [149, 145], [132, 151], [108, 147], [84, 154], [56, 148], [30, 152], [14, 144]], ICE, { t: 0.5, gr: 0.3, bv: 2 }), "#0c2850");
    dyn(() => poly([[10, 134], [20, 126], [60, 123], [100, 126], [146, 124], [152, 133], [132, 139], [96, 137], [64, 140], [28, 139]], ICE, { t: 0.96, gr: 0.2, bv: 1 }), "#3478b4");
    for (const c of [[[30, 140], [36, 146], [34, 151]], [[108, 139], [112, 145], [108, 147]], [[140, 138], [144, 143]]]) curve(c, "#3478b4", 1);
    for (let i = 0; i < 26; i++) rect(18 + (hash(i, 131) * 128 | 0), 128 + (hash(i, 132) * 9 | 0), 2, 1, i % 3 ? "#ffffff" : "#98d0f0");
  }, false);
  const tail = layer(() => {
    dyn(() => {
      poly([[130, 106], [137, 92], [146, 82], [153, 80], [151, 92], [146, 102], [140, 114], [133, 114]], SKIN, { t: 0.76, gr: 0.36, bv: 2 });
      for (const k of [0, 1]) curve([[135, 108 - k * 2], [141 + k * 3, 96], [147 + k * 3, 86 + k * 2]], "#454664", 1);
    }, LINE);
  }, false);
  const fluke = layer(() => {
    dyn(() => {
      poly([[132, 109], [142, 108], [153, 113], [154, 122], [146, 119], [142, 123], [134, 117]], SKIN, { t: 0.66, gr: 0.24, bv: 2 });
      curve([[136, 112], [144, 113], [151, 117]], "#454664", 1);
    }, LINE);
  }, false);
  function body(f, lift, puff) {
    // 奥の前びれ
    dyn(() => tube([[60, 106], [44, 118], [30, 122]], 9, 4, SKIN, -0.1), LINE);
    const spine = spline([[50, 70 - lift], [58, 92 - lift * 0.5], [76, 106], [100, 108], [122, 108], [138, 112]], 10);
    const neck = [[28, 98 - lift * 0.8], [50, 92 - lift * 0.6], [66, 80 - lift * 0.8], [82, 66 - lift]];
    const hip = [[104, 76], [112, 92], [114, 110], [110, 134]];
    const skinRibbon = (x, y) => {
      if (segDist(x, y, neck) < 5.4) return RIB;
      if (segDist(x, y, hip) < 5.6) return RIB;
      return SKIN;
    };
    dyn(() => {
      tube(spine.slice(0, 22), 20, 27 + puff * 2, skinRibbon);
      tube(spine.slice(20, 42), 27 + puff * 2, 12, skinRibbon);
      tube(spine.slice(40), 12, 5, skinRibbon);
    }, LINE);
    // 手前の前びれ（付け根を白い輪が囲む）
    const ring = (x, y) => {
      const d = Math.hypot((x - 80) / 1.0, (y - 108) / 1.15);
      return d > 14.5 && d < 23 ? RIB : SKIN;
    };
    dyn(() => {
      for (let y = 82; y <= 134; y++) for (let x = 54; x <= 106; x++) {
        const d = Math.hypot(x - 80, (y - 108) / 1.15);
        if (d > 14.5 && d < 21.5) put(x, y, shade(RIB, 0.8 - (x - 62) / 90 - (y - 92) / 90, x, y));
      }
    }, false, false);
    dyn(() => {
      tube([[80, 105], [70, 122], [58, 130 + Math.round(puff)]], 11, 6.4, ring);
      tube([[58, 130 + Math.round(puff)], [44, 132 + Math.round(puff * 2)]], 6.4, 4, SKIN);
      for (let k = 0; k < 3; k++) seg(45, 129 + k * 2.6 + puff * 2, 51, 128 + k * 2.6, "#6c7294", 1);
    }, LINE);
    // 頭
    const hx = 45, hy = 58 - lift;
    dyn(() => {
      ell(hx, hy, 27, 25, SKIN);
      ell(hx + 9, hy + 12, 18, 16, SKIN, { add: -0.02 });
    }, LINE);
    dyn(() => {
      ell(hx - 17, hy + 11, 10, 8, MUZ, { add: 0.04 });
      ell(hx - 3, hy + 13, 10, 8, MUZ, { add: -0.02 });
    }, "#1c1a2e", false);
    oval(hx - 14, hy + 5, 6, 4, "#06040c"); oval(hx - 16, hy + 4, 2, 1, "#a8b4d4");
    curve([[hx - 13, hy + 9], [hx - 11, hy + 14], [hx - 16, hy + 18], [hx - 21, hy + 16]], "#100e1d", 1);
    curve([[hx - 11, hy + 14], [hx - 6, hy + 18], [hx - 1, hy + 16]], "#100e1d", 1);
    for (const p of [[-22, 10], [-19, 13], [-24, 13], [-4, 11], [0, 14], [-5, 15]]) put(hx + p[0], hy + p[1], C("#14122a"));
    for (const s of [[-1, -23, 10, 2], [-1, -22, 14, 8], [1, 1, 12, 3], [1, 0, 16, 9]]) {
      curve([[hx + s[1], hy + s[2]], [hx + s[1] + s[0] * 7, hy + s[2] - 1], [hx + s[1] + s[0] * 12, hy + s[2] + s[3] * 0.6]], "#c4cce4", 1);
    }
    const shut = f >= 34 && f < 39;
    for (const ex of [hx - 18, hx + 7]) {
      const rx = ex < hx ? 5.4 : 7;
      if (shut) { curve([[ex - rx, hy - 6], [ex, hy - 2], [ex + rx, hy - 6]], "#d0daee", 2); }
      else {
        oval(ex, hy - 5, rx + 1.2, 8.2, "#6c7294");
        oval(ex, hy - 5, rx, 7, "#05030a");
        oval(ex + 1, hy - 1.6, rx - 2.4, 2.4, "#2c4c84");
        disc(ex - 1.8, hy - 8, 2.4, "#ffffff");
        rect(ex + 2, hy - 3, 2, 2, "#8cd0ff");
      }
    }
    curve([[hx - 22, hy - 16], [hx - 17, hy - 18], [hx - 13, hy - 16]], "#454664", 2);
    curve([[hx + 2, hy - 17], [hx + 8, hy - 19], [hx + 13, hy - 16]], "#454664", 2);
    oval(hx + 17, hy + 5, 5, 3, "#c4607c");
    oval(hx - 25, hy + 4, 2.6, 2, "#a85070");
  }
  // 体は左右対称の動きなので、姿勢を使い回す
  const poses = new Map();
  function scene(f, a) {
    blit(floe, 0, 0, false);
    const wag = Math.round(Math.sin(a * 2) * 4);
    const m = Math.min(f, 48 - f) >> 1, blink = f >= 34 && f < 39, key = blink ? 100 + f : m;
    let pose = poses.get(key);
    if (!pose) {
      const b = (blink ? f : m * 2) * TAU / 48;
      pose = layer(() => body(f, Math.round((0.5 - 0.5 * Math.cos(b)) * 8), Math.round(1 - Math.cos(b * 2)) / 2), false);
      poses.set(key, pose);
    }
    blit(pose, 0, 0, false);
    blit(tail, 0, -wag, false);
    blit(fluke, 0, Math.round(wag * 0.5), false);
    for (let i = 0; i < 12; i++) {
      const p = (f / 48 + hash(i, 133)) % 1;
      const x = Math.round(84 + hash(i, 134) * 66 + Math.sin(p * TAU + i) * 4), y = Math.round(14 + p * 62);
      if (p < 0.08 || p > 0.92) continue;
      disc(x, y, i % 3 ? 1.2 : 2, "#60a8dc"); put(x, y, C("#ffffff"));
    }
    twinkle(f, 6, 126, 42, "#98d0f0", 7);
    twinkle(f, 24, 24, 133, "#ccecfc", 5);
    twinkle(f, 40, 142, 66, "#98d0f0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_ribbon_seal_ring_hi;
},
function(){
const toy_accordion_mini_kids_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const RED = M("#4a060e #7c0e18 #b41a22 #e4302a #ff6448 #ffac8c", TX.grainV, 1.2);
  const PAPER = M("#787490 #a8a4bc #d0ccdc #eeebf2 #fffdfa #ffffff", TX.clay);
  const WHITE = M("#9c98b0 #d0ccdc #f4f2f8 #ffffff", TX.none, 1.4);
  const GOLD = M("#4a3008 #86600c #c09418 #eccb42 #fff096", TX.metalH, 1.4);
  const STRAP = M("#0c2c64 #1c4ca0 #3474d4 #6ca8f4", TX.cloth);
  const BLACK = M("#0c0a12 #1e1a28 #343044 #56506c", TX.plain);
  function endBlock(w, side) {
    // side -1: 左（鍵ボタン側）, 1: 右（ベースボタン側）
    return layer(() => {
      const x = 0;
      dyn(() => poly([[34, 62], [58, 62], [61, 66], [61, 138], [58, 142], [34, 142], [31, 138], [31, 66]].map(p => [p[0] + x, p[1]]), RED, { t: 0.74, gr: 0.36, bv: 3 }));
      poly([[36, 68], [56, 68], [56, 136], [36, 136]], RED, { t: 0.4, gr: 0.14, bv: 0 });
      poly([[37, 69], [55, 69], [55, 135], [37, 135]], RED, { t: 0.66, gr: 0.3, bv: 1 });
      for (const p of [[34, 65], [58, 65], [34, 139], [58, 139]]) { disc(p[0], p[1], 2.4, "#86600c"); disc(p[0] - 0.5, p[1] - 0.5, 1.2, "#fff096"); }
      if (side < 0) {
        for (let c = 0; c < 2; c++) for (let r = 0; r < 4; r++) {
          const bx = 41 + c * 11, by = 80 + r * 15 + c * 4;
          dyn(() => { ell(bx, by, 5, 5, WHITE, { add: 0.06 }); disc(bx - 1.6, by - 1.6, 1.2, "#ffffff"); }, "#4a060e");
        }
      } else {
        for (let r = 0; r < 3; r++) {
          const by = 83 + r * 20;
          dyn(() => { ell(46, by, 6, 6, GOLD); ell(46, by, 3.6, 3.6, WHITE); }, "#4a060e");
        }
      }
    }, "#2a0208");
  }
  const left = endBlock(30, -1), right = endBlock(30, 1);
  const PRESSED = [[41, 80], [52, 99], [41, 110], [52, 129]];
  function bellows(x0, x1, tilt) {
    const folds = 7, w = (x1 - x0) / folds;
    const crest = x => { const p = ((x - x0) / w) % 1; return p < 0.5 ? p * 2 : (1 - p) * 2; };
    const amp = Math.max(2, Math.min(7, 13 - w));
    dyn(() => {
      area(x0, 60, x1, 146, PAPER, (x, y) => {
        const c = crest(x), skew = tilt * ((x - x0) / (x1 - x0) - 0.5);
        const top = 68 - c * amp + skew, bot = 136 + c * amp + skew;
        if (y < top || y > bot) return null;
        const p = ((x - x0) / w) % 1;
        let t = p < 0.5 ? 0.98 - p * 0.3 : 0.62 - (p - 0.5) * 0.5;
        if (y < top + 3) t += 0.06;
        if (y > bot - 6) t -= 0.18;
        return t;
      });
      for (let i = 0; i <= folds; i++) {
        const x = Math.round(x0 + i * w), skew = tilt * (i / folds - 0.5);
        const c = crest(x);
        seg(x, 70 - c * amp + skew, x, 134 + c * amp + skew, "#8884a0", 1);
      }
      for (let i = 0; i < folds; i++) {
        const x = Math.round(x0 + (i + 0.5) * w), skew = tilt * ((i + 0.5) / folds - 0.5);
        seg(x, 70 - amp + skew, x, 134 + amp + skew, "#ffffff", 1);
        // 角の金具
        for (const y of [68 - amp + skew, 136 + amp + skew - 4]) { rect(x - 2, Math.round(y), 5, 4, "#c09418"); rect(x - 1, Math.round(y), 2, 2, "#fff096"); }
        rect(x - 1, Math.round(100 + skew), 3, 6, "#e4302a");
      }
    }, "#2c2840");
  }
  function note(x, y, col, twin) {
    dyn(() => {
      oval(x, y, 5, 3.8, col);
      seg(x + 4, y, x + 4, y - 16, col, 2);
      if (twin) { oval(x + 14, y - 3, 5, 3.8, col); seg(x + 18, y - 3, x + 18, y - 19, col, 2); seg(x + 4, y - 16, x + 18, y - 19, col, 3); }
      else { seg(x + 5, y - 16, x + 10, y - 11, col, 2); seg(x + 10, y - 11, x + 9, y - 7, col, 2); }
      disc(x - 2, y - 1, 1, "#ffffff");
    }, "#2a1024", false);
  }
  function scene(f, a) {
    const k = 0.5 - 0.5 * Math.cos(a * 2);
    const gap = Math.round(24 + k * 28);
    const lx = Math.round(82 - gap / 2 - 61), rx = Math.round(82 + gap / 2 - 31);
    const dy = Math.round(Math.sin(a * 2) * 1.6);
    bellows(lx + 58, rx + 34, -dy * 2);
    // 持ち手の帯
    dyn(() => tube(spline([[lx + 33, 74], [lx + 22, 84], [lx + 21, 114], [lx + 33, 128]], 8), 4.6, 4.6, STRAP), "#06122c");
    blit(left, lx, dy);
    blit(right, rx, -dy);
    dyn(() => tube(spline([[rx + 58, 74 - dy], [rx + 69, 84 - dy], [rx + 70, 114 - dy], [rx + 58, 128 - dy]], 8), 4.6, 4.6, STRAP), "#06122c");
    // 押されたボタン
    const which = PRESSED[(f / 12 | 0) % 4];
    if (f % 12 < 6) {
      disc(which[0] + lx, which[1] + dy, 4.4, "#ffd45a");
      disc(which[0] + lx - 1, which[1] + dy - 1, 2, "#fff6c0");
    }
    const notes = [[22, "#ffb41c", false], [72, "#34a4f4", true], [128, "#f4588c", false]];
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const n = notes[i];
      if (p > 0.82) { spark(n[0] + 4, 24, (1 - p) * 34, n[1]); continue; }
      const y = Math.round(60 - Math.sin(Math.min(1, p / 0.82) * Math.PI / 2) * 26);
      note(n[0] + Math.round(Math.sin(p * 10 + i) * 4), y + (i === 1 ? -2 : 4), n[1], n[2]);
    }
    twinkle(f, 14, lx + 36, 64 + dy, "#ffd8c0", 6);
    twinkle(f, 38, rx + 56, 64 - dy, "#ffd8c0", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_accordion_mini_kids_hi;
}
]);
