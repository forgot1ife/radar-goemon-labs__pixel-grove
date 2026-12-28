window.pixelBatch("6331-hi",[
function(){
const matcha_warabi_cup_hi = (() => {
  // 黒蜜がけ抹茶わらび餅　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const pot = R("24182c 3c2a40 584058 785870 987484 b8968e d8bca4");
  const jelly = R("0e2c14 17461c 246426 3a862c 5ca838 8ccc4c c4ec78 f0ffc0");
  const syrup = R("1c0804 341006 521c08 74300c 9c5014 d08430");
  const kinako = R("8a5c24 b07c30 d09c44 e8bc62 f8d88a fff0b8");
  const bamboo = R("4a3010 7a521c a87a2c d0a444 ecc868 ffeaa0");
  const clay = (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.1 + (hash(x, y) > 0.95 ? 0.2 : 0);
  const rimY = x => 98 + 13 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 58) ** 2));
  function cube(cx, cy, s, sx, sy, seed, state) {
    const hw = s * sx, hh = s * 0.82 * sy, top = cy - hh;
    part("cube" + seed + "_" + state, () => {
      const pts = spline([[cx - hw, top + 6], [cx - hw * 0.66, top - 1], [cx + hw * 0.6, top - 3], [cx + hw, top + 5], [cx + hw * 0.96, cy + hh * 0.7], [cx + hw * 0.62, cy + hh], [cx - hw * 0.64, cy + hh], [cx - hw * 0.98, cy + hh * 0.62], [cx - hw, top + 6]], 4);
      pts.pop();
      poly(pts, jelly, { t: 0.5, gr: 0.45, b: 6, bk: 0.3, tex: (x, y) => (noise((x - cx) * 0.18 + seed, (y - cy) * 0.18) - 0.5) * 0.16 });
      ell(cx + hw * 0.18, cy + hh * 0.35, hw * 0.52, hh * 0.36, jelly, { k: 0.12, clip: (x, y) => (x + y) % 2 === 0 });
      curve([[cx - hw * 0.86, top + 9], [cx - hw * 0.1, top + 7], [cx + hw * 0.8, top + 5]], "#c4ec78", 2);
      line(cx - hw * 0.72, top + 12, cx - hw * 0.74, cy + hh * 0.3, "#f0ffc0", 2);
      line(cx - hw * 0.45, top + 2, cx - hw * 0.2, top + 1, "#ffffff", 2);
      curve([[cx - hw * 0.5, cy + hh - 3], [cx + hw * 0.2, cy + hh - 2], [cx + hw * 0.75, cy + hh * 0.55]], "#8ccc4c", 1);
    }, "#0c2410");
  }
  function scene(t, w) {
    const q = v => Math.round(v * 2.4) / 2.4;
    const a = q(Math.sin(w * 2)), b = q(Math.sin(w * 2 - 1.3)), c = q(Math.sin(w * 2 - 2.6));
    part("back", () => {
      ell(82, 98, 58, 14, pot, { tex: clay, k: 0.1 });
      ell(82, 99, 52, 11, pot, { k: -0.24 });
    }, "#180c1c");
    part("pick", () => {
      cap(103, 82, 137, 22, 3.6, 4.4, bamboo, { sp: 0.8 });
      cap(137, 22, 141, 16, 4.6, 3, bamboo);
      line(127, 42, 133, 45, "#7a521c", 2);
      line(106, 76, 134, 26, "#ffeaa0");
    }, "#2c1808");
    cube(59 + b * 1.6, 87, 20, 1 + b * 0.04, 1 - b * 0.06, 3, b);
    cube(105 + c * 1.6, 88, 19, 1 + c * 0.04, 1 - c * 0.06, 9, c);
    cube(82 + a * 2.6, 70 - a * 2, 23, 1 + a * 0.05, 1 - a * 0.07, 5, a);
    cube(67 + c * 1.2, 101, 17, 1 + c * 0.05, 1 - c * 0.07, 7, c);
    cube(99 + b * 1.2, 102, 17, 1 + b * 0.05, 1 - b * 0.07, 1, b);
    const dx = Math.round(a * 2.6), dy = Math.round(-a * 3.4);
    part("syrup", () => {
      const pts = spline([[61, 57], [70, 47], [86, 43], [101, 50], [104, 60], [100, 62], [99, 72], [95, 74], [93, 62], [86, 59], [80, 64], [78, 80], [74, 83], [72, 79], [72, 65], [66, 61], [61, 57]], 4);
      pts.pop();
      poly(pts, syrup, { t: 0.5, gr: 0.4, b: 4, bk: 0.34 });
      curve([[68, 53], [78, 47], [90, 48]], "#ffcc70", 2);
      line(75, 68, 75, 76, "#d08430", 2);
      line(96, 65, 96, 69, "#d08430");
    }, "#180402", dx, dy);
    part("kinako", () => {
      ell(86, 47, 15, 7, kinako, { tex: (x, y) => (hash(x, y) - 0.5) * 0.6 });
      ell(79, 51, 8, 4, kinako, { tex: (x, y) => (hash(x, y) - 0.5) * 0.6 });
    }, "#6a4014", dx, dy);
    for (let i = 0; i < 40; i++) {
      const x = Math.round(56 + hash(i, 4) * 56), y = Math.round(52 + hash(i, 5) * 42);
      if (get(x, y)) { px(x, y, C(i % 3 ? "#f8d88a" : "#d09c44")); if (i % 4 === 0) px(x + 1, y, C("#e8bc62")); }
    }
    part("bowl", () => {
      turn(82, 98, 82, 145, [[0, 58], [10, 56], [24, 48], [34, 37], [38, 28], [40, 25], [46, 24]], pot, { clip: (x, y) => y >= rimY(x), tex: clay, sp: 0.9 });
      const front = [];
      for (let x = 25; x <= 139; x += 3) front.push([x, rimY(x)]);
      path(front, "#e8d0b4", 3);
      path(front.map(p => [p[0], p[1] + 3]), "#584058", 1);
      for (let i = 0; i < 9; i++) {
        const x = 36 + i * 11.5, y = rimY(x) + 4, h = 5 + hash(i, 8) * 9;
        cap(x, y, x, y + h, 4.6, 2.4, R("584058 785870 987484 b8968e d8bca4 f0dcc0"));
      }
      curve([[33, 118], [42, 130], [55, 137]], "#d8bca4", 2);
      line(58, 143, 106, 143, "#b07c50", 3);
    }, "#180c1c");
    spark(68 + a * 2, 58 - a * 3, 9 * pulse(t, 3, 8, 11, 17), "#e8ffb0", "#2c5c18");
    spark(108 + c * 2, 80, 7 * pulse(t, 25, 29, 32, 38), "#e8ffb0", "#2c5c18");
    spark(98 + dx, 52 + dy, 5 * pulse(t, 36, 40, 42, 47), "#ffd890", "#5a2c08");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return matcha_warabi_cup_hi;
},
function(){
const arched_cat_stretch_hi = (() => {
  // 背中を伸ばす猫のシルエット体　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const coat = R("120c22 1e1634 2c2248 3e3260 56487c 74659a 9a8cbc");
  const far = R("0e0a1c 171128 221a38 2e244a 3c305e");
  const pink = R("7a2c50 b04a70 d87090 f4a0b0");
  const fur = (x, y) => (noise(x * 0.7 - y * 0.25, y * 0.2 + x * 0.1) - 0.5) * 0.2;
  function scene(t, w) {
    const e = (1 - Math.cos(w)) / 2, lv = Math.round(e * e * (3 - 2 * e) * 15), s = lv / 15;
    const top = 78 - s * 32;
    // 奥の脚
    part("farLegs", () => {
      tube([[63, 100], [59, 120], [61, 138]], 8, 4.5, far);
      cap(61, 139, 54, 140, 4.5, 4.5, far);
      tube([[113, 98], [106, 118], [112, 138]], 11, 4.5, far);
      cap(112, 139, 105, 140, 4.5, 4.5, far);
    }, "#08040e");
    part("tail" + lv, () => {
      tube([[122, 92], [138, 80 - s * 4], [141, 58 - s * 10], [132 + s * 3, 42 - s * 12], [123 + s * 6, 40 - s * 8]], 8.5, 4, coat, { tex: fur });
    }, "#0a0614");
    part("body" + lv, () => {
      const spine = [[55, 104], [66, top + 20], [87, top + 9], [108, top + 17], [121, 100]];
      tube(spine, 14, 17, coat, { tex: fur });
      ell(57, 105, 16, 17, coat, { tex: fur });
      ell(119, 101, 20, 21, coat, { tex: fur });
      // 前脚
      tube([[50, 104], [43, 122], [42, 137]], 9, 5.5, coat, { tex: fur });
      cap(42, 139, 33, 140, 5.5, 5, coat);
      // 後脚
      tube([[120, 100], [133, 116], [122, 128], [127, 138]], 13, 5.5, coat, { tex: fur });
      cap(127, 139, 117, 140, 5.5, 5, coat);
      // 背筋と関節
      const q = spline([[52, 91], [64, top + 10], [87, top - 2], [110, top + 5], [128, 87]], 6);
      for (let i = 2; i < q.length - 2; i += 3) {
        ell(q[i][0], q[i][1] + 2, 2.4, 1.8, "#9a8cbc");
        px(Math.round(q[i][0] - 1), Math.round(q[i][1] + 1), C("#cfc4ea"));
      }
      curve([[68, top + 38], [87, top + 24], [106, top + 34]], "#1e1634", 2);
      curve([[115, 92], [128, 98], [130, 111], [121, 120]], "#74659a", 2);
      curve([[58, 100], [52, 112], [46, 122]], "#74659a", 1);
      for (const [x, y] of [[42, 123], [127, 118], [118, 104]]) {
        ell(x, y, 3.4, 3.4, "#56487c");
        px(x - 1, y - 1, C("#cfc4ea"));
      }
      for (const x of [33, 37, 117, 121]) line(x, 141, x, 144, "#0a0614");
    }, "#0a0614");
    const hy = Math.round(s * 4);
    part("head" + (s > 0.75), () => {
      for (const [bx, tx] of [[19, 14], [46, 56]]) {
        poly([[bx, 100], [tx, 80], [bx + 17, 93]], coat, { b: 3, t: 0.5 });
        poly([[bx + 4, 97], [(tx * 2 + bx + 8) / 3, 86], [bx + 12, 94]], pink, { b: 2 });
      }
      ell(38, 110, 23, 20, coat, { tex: fur, k: 0.05 });
      for (const [a, c] of [[[19, 114], [11, 120]], [[58, 114], [65, 120]]]) poly([[a[0], a[1] - 7], c, [a[0] + (c[0] < 30 ? 9 : -9), a[1] + 7]], coat, { b: 2, t: 0.45 });
      const shut = s > 0.75;
      for (const x of [28, 48]) {
        if (shut) curve([[x - 6, 108], [x, 105], [x + 6, 108]], "#ffd84a", 2);
        else {
          ell(x, 108, 6, 4.8, "#ffd84a");
          ell(x, 106.5, 4.5, 2.4, "#fff09a");
          line(x, 105, x, 111, "#140a10", 2);
          px(x - 2, 106, C("#ffffff"));
        }
      }
      poly([[35, 116], [41, 116], [38, 120]], pink, { b: 1 });
      curve([[38, 120], [35, 124], [31, 122]], "#9a8cbc");
      curve([[38, 120], [41, 124], [45, 122]], "#9a8cbc");
      for (const [x, y, dx, dy] of [[26, 118, -17, -2], [27, 122, -15, 4], [50, 118, 17, -2], [49, 122, 15, 4]]) line(x, y, x + dx, y + dy, "#cfc4ea");
    }, "#0a0614", 0, hy);
    // 伸縮線
    if (s > 0.2) {
      const k = Math.round((s - 0.2) * 9);
      for (const [x, y, dx, dy] of [[66, top - 9, -5, -9], [86, top - 17, 0, -11], [107, top - 11, 6, -9]]) {
        part(null, () => cap(x + dx * k / 12, y + dy * k / 12, x + dx * (0.4 + k / 9), y + dy * (0.4 + k / 9), 1.6, 2.6, R("a81830 e02c3c ff5a54 ff9a80")), "#4a0818");
      }
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return arched_cat_stretch_hi;
},
function(){
const sterile_forceps_jar_hi = (() => {
  // ピンセット立ての滅菌瓶　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const steel = R("262a40 454e6a 6a7690 96a2b8 c0cad8 e6ecf4 ffffff");
  const glass = R("8aa8c0 a8c4d8 c4dcea dceef4 eef8fa ffffff");
  const lidm = R("30344c 545c78 7e889e aab4c4 d4dce6 f4f8fc");
  function forceps(bx, tx, ty, lean, gap) {
    for (const s of [-1, 1]) {
      const rx = tx + s * gap, ry = ty;
      tube([[rx, ry + 8], [rx - s * gap * 0.35 + lean, ry + 34], [bx + s * 3, 132]], 2.8, 1.6, steel, { sp: 1.2, k: s > 0 ? -0.08 : 0.06 });
      const ring = (x, y) => {
        const r = Math.hypot(x - rx, (y - ry) * 0.9);
        return r >= 4.6;
      };
      ell(rx, ry, 8.5, 9, steel, { clip: ring, sp: 1.2 });
      line(rx - 6, ry - 3, rx - 3, ry - 6, "#ffffff");
    }
    const mx = tx + lean * 0.7, my = ty + 38;
    ell(mx, my, 3, 3, steel, { sp: 1.4 });
    px(Math.round(mx), Math.round(my), C("#262a40"));
    for (let k = 0; k < 3; k++) line(tx - 2, ty + 15 + k * 3, tx + 2, ty + 14 + k * 3, "#6a7690");
  }
  function scene(t, w) {
    part("jarback", () => {
      poly([[40, 46], [124, 46], [124, 140], [118, 147], [46, 147], [40, 140]], glass, { t: 0.66, gr: 0.2, b: 3, bk: -0.2 });
      ell(82, 46, 42, 8, glass, { k: -0.3 });
      ell(82, 47, 37, 5.5, "#8aa8c0");
    }, "#2c4060");
    part("toolA", () => forceps(70, 54, 24, 3, 9), "#181a30");
    part("toolB", () => forceps(96, 112, 19, -4, 9), "#181a30");
    const surf = x => 77 + Math.sin(x * 0.13 + w * 2) * 1.8 + Math.sin(x * 0.07 - w) * 1;
    scan(43, 72, 121, 143, (x, y) => {
      const s = surf(x);
      if (y < s - 0.5 || (y > 139 && (x < 43 + (y - 139) || x > 121 - (y - 139)))) return 0;
      const u = (x - 82) / 39;
      const liquid = tone([C("#1f6ea8"), C("#2f8cc4"), C("#4aacd8"), C("#72c8e8"), C("#a4e0f2")], 0.74 - (y - s) / 130 - Math.abs(u + 0.25) * 0.3, x, y);
      const cur = get(x, y), tool = cur !== C("#8aa8c0") && ((cur & 255) < 140 || (cur >> 16 & 255) - (cur & 255) < 36);
      if (y < s + 1.5) return C("#e8fbff");
      return tool ? mix(cur, "#3c9cd0", 0.4) : liquid;
    });
    // 気泡
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 + k * 0.27) % 1, x = Math.round(54 + k * 17 + Math.sin(ph * TAU * 2) * 2), y = Math.round(134 - ph * 52);
      ell(x, y, 2.2, 2.2, "#e8fbff");
      px(x, y, C("#4aacd8")); px(x + 1, y + 1, C("#4aacd8"));
    }
    part("label", () => {
      poly([[63, 101], [101, 101], [101, 127], [63, 127]], R("a8a4bc cac8d8 e6e6ee f8f8fa ffffff"), { t: 0.8, gr: 0.3, b: 2 });
      poly([[78, 105], [86, 105], [86, 110], [91, 110], [91, 117], [86, 117], [86, 122], [78, 122], [78, 117], [73, 117], [73, 110], [78, 110]], R("7a1024 b01c30 dc3440 f46460"), { b: 2 });
      line(67, 104, 67, 124, "#6a94c0");
      line(97, 104, 97, 124, "#6a94c0");
    }, "#2c4060");
    // ガラスの反射と目盛り
    line(47, 54, 47, 136, "#ffffff", 3);
    line(52, 58, 52, 96, "#eef8fa", 1);
    line(117, 56, 117, 132, "#dceef4", 2);
    for (let k = 0; k < 6; k++) line(108, 90 + k * 8, 114 - (k % 2) * 3, 90 + k * 8, "#eef8fa");
    part("lip", () => {
      const ring = (x, y) => ((x - 82) / 40) ** 2 + ((y - 46) / 6) ** 2 > 1 && y > 46;
      ell(82, 47, 45, 10, lidm, { clip: ring, sp: 1 });
      curve([[41, 49], [56, 54], [82, 56]], "#f4f8fc", 2);
    }, "#242a44");
    part("foot", () => {
      turn(82, 144, 82, 153, [[0, 41], [3, 44], [8, 42]], lidm, { sp: 1 });
      line(46, 147, 74, 148, "#f4f8fc", 1);
    }, "#242a44");
    spark(55, 24, 9 * pulse(t, 5, 10, 13, 19), "#c8f0ff", "#2c6090");
    spark(112, 19, 8 * pulse(t, 27, 32, 35, 41), "#c8f0ff", "#2c6090");
    spark(48, 66, 5 * pulse(t, 38, 41, 43, 47), "#c8f0ff", "#2c6090");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return sterile_forceps_jar_hi;
},
function(){
const electric_milk_frother_hi = (() => {
  // 卓上の電動ミルク泡立て器　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const steel = R("262a40 454e6a 6a7690 96a2b8 c0cad8 e6ecf4 ffffff");
  const grip = R("14142a 24263e 383c56 525874 747c98");
  const brushed = (x, y) => (noise(x * 1.4, y * 0.05) - 0.5) * 0.22;
  const milk = R("a89cb8 cfc4d4 e8e0e4 fbf6f0 ffffff");
  function bubble(x, y, r) {
    part(null, () => {
      ell(x, y, r, r, milk, { k: 0.18 });
      if (r > 3) ell(x + r * 0.2, y + r * 0.2, r * 0.45, r * 0.45, "#cfdcf4");
      px(Math.round(x - r * 0.4), Math.round(y - r * 0.4), C("#ffffff"));
    }, "#5a5480");
  }
  function scene(t, w) {
    const jx = t % 2, sp = t / 48 * TAU * 8;
    // 後ろ側の泡
    for (let k = 0; k < 6; k++) {
      const ph = (t / 24 + k / 6) % 1, s = k % 2 ? 1 : -1;
      bubble(82 + s * (16 + ph * 34 + (k % 3) * 3), 130 - Math.sin(ph * PI * 0.8) * (22 + k * 4) + ph * 6, (1 - ph) * 5 + 1.4);
    }
    part("body", () => {
      turn(82, 8, 82, 92, [[0, 9], [3, 15], [10, 18], [54, 17], [68, 13], [76, 9], [82, 6]], steel, { tex: brushed, sp: 1.2 });
      turn(82, 8, 82, 92, [[26, 18.6], [30, 18.6], [52, 17.8], [55, 17.6]], grip, { sp: 0.6 });
      for (let y = 46; y <= 56; y += 3) curve([[68, y], [82, y + 2], [96, y]], "#14142a");
      ell(82, 24, 7.5, 7.5, steel, { sp: 1 });
      ell(82, 24, 5, 5, R("0e4a78 1c74b0 30a0dc 6cccf4 c0f0ff"), { sp: 1 });
      line(73, 12, 73, 30, "#ffffff", 2);
      line(72, 63, 74, 72, "#ffffff", 2);
      curve([[65, 34], [82, 37], [99, 34]], "#c0cad8");
    }, "#1a1830");
    part(null, () => {
      ell(82, 32.5, 2.4, 1.6, t % 12 < 8 ? "#7cffb0" : "#2cc070");
    }, "#0e3c2c");
    part(null, () => {
      cap(82 + jx, 89, 82 + jx, 126, 3, 3, steel, { sp: 1.4 });
      line(81 + jx, 92, 81 + jx, 122, "#ffffff");
    }, "#1a1830");
    // 渦巻きの先端（平たい渦を斜め上から見た形で高速回転）
    const cx = 82 + jx, cy = 130, spin = t % 6 / 6 * TAU;
    part("whisk" + t % 6 + jx, () => {
      const pts = [];
      for (let i = 0; i <= 150; i++) {
        const k = i / 150, a = k * TAU * 2.4 + spin, r = 3 + k * 25;
        pts.push([cx + Math.cos(a) * r, cy - 3 + Math.sin(a) * r * 0.46 + k * 4]);
      }
      path(pts.map(p => [p[0], p[1] + 2]), "#454e6a", 4);
      path(pts, "#c0cad8", 3);
      path(pts.map(p => [p[0] - 1, p[1] - 1]), "#ffffff", 1);
      ell(cx, cy - 4, 5, 3.6, steel, { sp: 1.4 });
    }, "#1a1830");
    // 回転の勢い線
    for (let k = 0; k < 2; k++) {
      const a0 = sp / 6 + k * PI;
      const arc = [];
      for (let i = 0; i <= 8; i++) { const a = a0 + i * 0.13; arc.push([cx + Math.cos(a) * 36, cy + Math.sin(a) * 15]); }
      part(null, () => path(arc, "#bce8ff", 2), "#3a70b0");
    }
    for (let k = 0; k < 6; k++) {
      const ph = (t / 24 + k / 6 + 0.08) % 1, s = k % 2 ? -1 : 1;
      bubble(cx + s * (22 + ph * 26 - (k % 3) * 4), 142 - Math.sin(ph * PI) * (10 + k * 3), Math.sin(ph * PI) * 4.5 + 1.4);
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return electric_milk_frother_hi;
},
function(){
const wooden_jacobs_ladder_hi = (() => {
  // ぱたぱた返る板からくり　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const faceA = R("43200e 6a3414 944c1c b96a28 d88c3a eeb058 fbd488");
  const faceB = R("6a4418 946428 bc8838 daaa50 eec66e fadd94 fff0c0");
  const ribbon = R("5c0818 8e1022 c01c2c e83838 ff6c54 ffa084");
  const grain = seed => (x, y) => {
    const v = y * 0.7 + noise(x * 0.045 + seed, y * 0.09) * 6;
    return (Math.abs(((v % 3.4) + 3.4) % 3.4 - 1.7) < 0.36 ? -0.16 : 0.02) + (noise(x * 0.14, y * 0.8 + seed) - 0.5) * 0.12;
  };
  function board(i, p) {
    const c = Math.cos(p * TAU), back = c < 0;
    const hh = Math.max(3.5, Math.abs(c) * 10), cy = 32 + i * 31, lean = Math.sin(p * TAU) * 6;
    const lift = Math.round(Math.sin(p * PI) * 2);
    const x0 = 45 - (i % 2) * 2 + Math.sin(p * PI) * 4, x1 = 119 - (i % 2) * 2 - Math.sin(p * PI) * 4;
    part("bd" + i + "_" + Math.round(p * 20), () => {
      // 厚みの面
      poly([[x0, cy + hh - 2], [x1, cy + hh - 2], [x1 - 2, cy + hh + 4], [x0 + 2, cy + hh + 4]], faceA, { t: 0.2, gr: 0.2, b: 1 });
      poly([[x0 + lean * 0.5, cy - hh], [x1 - lean * 0.5, cy - hh], [x1 + lean * 0.5, cy + hh], [x0 - lean * 0.5, cy + hh]], back ? faceB : faceA, { tex: grain(i * 7 + (back ? 3 : 0)), b: 3, t: 0.62 - Math.abs(lean) * 0.02 });
      if (hh > 7) {
        if (back) {
          ell((x0 + x1) / 2, cy, 9, hh * 0.64, ribbon, { sp: 0.6 });
          ell((x0 + x1) / 2, cy, 4, hh * 0.28, faceB, { k: 0.2 });
        } else {
          ell(x0 + 14, cy - 1, 4, 2.4, faceA, { k: -0.25 });
          ell(x0 + 14, cy - 1, 2, 1.2, "#43200e");
        }
        for (const x of [x0 + 6, x1 - 6]) { ell(x, cy, 2, 2, "#8a5a20"); px(Math.round(x) - 1, Math.round(cy) - 1, C("#ffe8a0")); }
      }
      // 帯
      const xs = back ? [x0 + 17, x1 - 17] : [(x0 + x1) / 2];
      for (const x of xs) {
        poly([[x - 5 + lean * 0.5, cy - hh], [x + 5 + lean * 0.5, cy - hh], [x + 5 - lean * 0.5, cy + hh + 2], [x - 5 - lean * 0.5, cy + hh + 2]], ribbon, { b: 3, tex: (xx, yy) => (yy % 3 === 0 ? -0.08 : 0) });
        line(x - 2 + lean * 0.5, cy - hh + 2, x - 2 - lean * 0.5, cy + hh - 1, "#ffa084");
      }
    }, "#2a1008", 0, -lift);
  }
  function scene(t, w) {
    const phase = [0, 1, 2, 3].map(i => {
      const k = ((t - i * 8 + 48) % 48) / 20;
      return k < 1 ? Math.round(k * k * (3 - 2 * k) * 20) / 20 : 0;
    });
    // 上の持ち手ひも
    const hs = Math.round(Math.sin(w) * 1.5);
    part("hang" + hs, () => {
      tube([[64, 21], [70, 13], [82, 11 + hs], [94, 13], [100, 21]], 2.6, 2.6, ribbon);
    }, "#3a040c");
    for (let i = 0; i < 3; i++) {
      const y = 32 + i * 31, sw = Math.round(Math.sin(w * 2 - i) * 1.5);
      part("rb" + i + "_" + sw, () => {
        for (const s of [-1, 1]) {
          tube([[82 + s * 20, y + 8], [82 + s * (i % 2 ? 7 : -7) + sw, y + 16], [82 - s * 14, y + 26]], 3.2, 3.2, ribbon, { k: s > 0 ? -0.15 : 0.05 });
        }
      }, "#3a040c");
    }
    // 下の房
    const fr = Math.round(Math.sin(w * 2) * 3);
    part("fringe" + fr, () => {
      for (const [x, s] of [[62, -1], [102, 1]]) {
        const sw = fr * s;
        tube([[x, 136], [x + s * 3 + sw * 0.4, 143], [x + s * 5 + sw, 148]], 3.4, 4.4, ribbon);
        line(x + s * 5 + sw - 1, 146, x + s * 5 + sw - 1, 151, "#5c0818");
      }
    }, "#3a040c");
    for (let i = 3; i >= 0; i--) board(i, phase[i]);
    for (let i = 0; i < 4; i++) {
      const p = phase[i];
      if (p > 0.55 && p < 0.99) {
        const y = 32 + i * 31, d = (p - 0.55) * 24;
        part(null, () => {
          for (const s of [-1, 1]) {
            line(82 + s * (43 + d * 0.5), y - 5, 82 + s * (50 + d * 0.6), y - 9, "#ffd860", 2);
            line(82 + s * (43 + d * 0.5), y + 4, 82 + s * (50 + d * 0.6), y + 6, "#ffd860", 2);
          }
        }, "#8a4a10");
      }
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return wooden_jacobs_ladder_hi;
},
function(){
const brass_wax_seal_stamp_hi = (() => {
  // 月紋章の真鍮シーリング印　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const wood = R("1c0a0e 341416 52201a 72321f 964a28 bc6c36 e09850");
  const brass = R("3e220c 6e440e a06c14 cc9822 ecc23a fce272 fff8c4 ffffff");
  const grain = (x, y) => {
    const v = x * 0.55 + noise(x * 0.1, y * 0.045) * 7;
    return (Math.abs(((v % 3.6) + 3.6) % 3.6 - 1.8) < 0.38 ? -0.16 : 0.01) + (noise(x * 0.8, y * 0.14) - 0.5) * 0.12;
  };
  function scene(t, w) {
    const step = Math.round(Math.sin(w) * 6), tilt = step / 6;
    // 回転軸：下の印面を中心に傾く
    const ang = -0.34 + tilt * 0.16, ux = Math.sin(ang), uy = -Math.cos(ang);
    const bx = 86, by = 116 + Math.round(tilt * 1.5);
    const at = (s, d) => [bx + ux * s - uy * d, by + uy * s + ux * d];
    const axis = [bx, by, bx + ux * 100, by + uy * 100];
    part("knob" + step, () => {
      turn(...axis, [[24, 11], [30, 8.5], [42, 9.5], [56, 14], [70, 19], [80, 19], [90, 15], [96, 9], [99, 3]], wood, { tex: grain, sp: 1 });
      curve([at(62, -12), at(76, -13.5), at(86, -10), at(93, -4)], "#f8c078", 2);
      curve([at(34, -5), at(46, -6.5), at(54, -9)], "#bc6c36", 2);
    }, "#140408");
    part("collar" + step, () => {
      turn(...axis, [[12, 15], [16, 16], [19, 12], [24, 12.5], [27, 13.5], [30, 10]], brass, { sp: 1.2 });
      curve([at(17, -13), at(19, 0), at(17, 13)], "#6e440e");
      curve([at(27.5, -10), at(29, 0), at(27.5, 10)], "#fff8c4");
    }, "#2c1606");
    const fx = at(-4, 0), ry = 27 - tilt * 4;
    part("skirt" + step, () => {
      turn(...axis, [[-4, 34], [4, 33], [9, 26], [13, 15]], brass, { sp: 1 });
    }, "#2c1606");
    const rot = ang;
    part(null, () => {
      ell(fx[0], fx[1] + 1, 36, ry, brass, { a: rot, k: -0.2 });
      ell(fx[0], fx[1], 33, ry - 2.5, brass, { a: rot, k: 0.12, sp: 0.8 });
      ell(fx[0], fx[1], 27.5, ry - 6, "#a06c14", { a: rot });
      const k = (ry - 7) / 27.5, ca = Math.cos(rot), sa = Math.sin(rot);
      const place = (u, v) => [fx[0] + u * ca - v * k * sa, fx[1] + u * sa + v * k * ca];
      ell(fx[0], fx[1], 25, ry - 7.5, brass, { a: rot, k: 0.02 });
      // 彫り込みの三日月
      const moon = (x, y, ox, oy) => {
        const dx = x - fx[0] - ox, dy = y - fx[1] - oy;
        const u = dx * ca + dy * sa, v = (-dx * sa + dy * ca) / k;
        return (u + 3) ** 2 + v * v <= 17 * 17 && (u - 6) ** 2 + (v + 5) ** 2 > 14.5 * 14.5;
      };
      const sweep = ((t % 48) - 16) * 4.5;
      scan(fx[0] - 30, fx[1] - 28, fx[0] + 30, fx[1] + 28, (x, y) => {
        if (moon(x, y, 0, 0)) {
          const d = Math.abs((x - fx[0]) + (y - fx[1]) * 0.8 - sweep);
          if (d < 3) return C("#ffffff");
          if (d < 6) return C("#fce272");
          return moon(x, y, -2, -2) ? C("#8a540e") : C("#5c360a");
        }
        if (moon(x, y, -2, -2)) return C("#fff8c4");
        return moon(x, y, 2, 2) ? C("#6e440e") : 0;
      });
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * TAU, p = place(Math.cos(a) * 30, Math.sin(a) * 30);
        ell(p[0], p[1], 1.6, 1.4, "#fce272");
        px(Math.round(p[0] + 1), Math.round(p[1] + 1), C("#6e440e"));
      }
      for (const [u, v] of [[13, 7], [16, -7], [7, 15]]) {
        const p = place(u, v);
        line(p[0] - 2, p[1], p[0] + 2, p[1], "#fff8c4");
        line(p[0], p[1] - 2, p[0], p[1] + 2, "#fff8c4");
      }
    }, "#2c1606");
    spark(fx[0] - 12, fx[1] - 6, 11 * pulse(t, 11, 16, 19, 26));
    spark(fx[0] + 30, fx[1] + 4, 7 * pulse(t, 19, 23, 26, 33));
    spark(at(78, -15)[0], at(78, -15)[1], 6 * pulse(t, 34, 38, 40, 45), "#ffd0a0", "#7a3418");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return brass_wax_seal_stamp_hi;
},
function(){
const rattan_magazine_basket_hi = (() => {
  // 籐編みの持ち手付き籠棚　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const rattan = R("43220c 6e3c10 9a5a18 c27c26 dea03a f0c058 fcdc84 fff0b4");
  function mag(cx, w, h, lean, pal, deco) {
    lean = Math.round(lean);
    const base = 100, tx = cx + lean, top = base - h;
    part("mag" + cx + "_" + lean, () => {
      const m = R(pal);
      poly([[cx - w / 2, base], [tx - w / 2, top], [tx + w / 2, top], [cx + w / 2, base]], m, { b: 3, t: 0.55, gr: 0.3 });
      poly([[tx - w / 2 + 2, top - 4], [tx + w / 2 - 3, top - 4], [tx + w / 2, top], [tx - w / 2, top]], R("b0a8b8 d8d2d8 f6f2ea ffffff"), { b: 1, t: 0.8 });
      const at = (k, d) => [cx + lean * k + d, base - h * k];
      if (deco === 0) {
        for (const k of [0.86, 0.8]) line(...at(k, -w / 2 + 2), ...at(k, w / 2 - 2), "#fff2c0", 2);
        line(...at(0.72, -2), ...at(0.42, -2), "#fff2c0", 3);
      } else if (deco === 1) {
        ell(...at(0.82, 0), 4.5, 4.5, "#ffffff");
        ell(...at(0.82, 0), 2, 2, pal.split(" ")[1] ? "#" + pal.split(" ")[1] : "#333333");
        line(...at(0.68, 1), ...at(0.4, 1), "#ffffff", 2);
      } else {
        for (let k = 0.9; k > 0.6; k -= 0.075) line(...at(k, -w / 2 + 3), ...at(k, w / 2 - 3), "#4a3010");
        line(...at(0.56, 0), ...at(0.46, 0), "#ffffff", 4);
      }
      line(...at(0.95, -w / 2 + 2), ...at(0.35, -w / 2 + 2), "#ffffff");
    }, "#201028");
  }
  const body = [[20, 80], [144, 80], [132, 140], [122, 147], [42, 147], [32, 140]];
  function scene(t, w) {
    part("handleBack", () => {
      tube([[34, 84], [36, 38], [60, 14], [82, 11], [104, 14], [128, 38], [130, 84]], 5.5, 5.5, rattan, { tex: (x, y) => ((x + y) % 7 < 2 ? -0.2 : 0), sp: 0.6 });
    }, "#2c1406");
    part("back", () => {
      poly([[24, 74], [140, 74], [144, 86], [20, 86]], rattan, { t: 0.2, gr: 0.1, b: 2 });
    }, "#2c1406");
    const sw = k => Math.sin(w - k) * 3;
    mag(46, 18, 54, -7 + sw(0), "0e3a5c 17608c 2488bc 4cb0dc 8cd4f0", 0);
    mag(66, 19, 66, -2 + sw(0.9), "6c1020 a41c2c d8343c f4645c ff9c88", 1);
    mag(86, 18, 57, 1 + sw(1.8), "14482c 1f7040 30985a 5cc47c 9ce4a8", 2);
    mag(104, 17, 70, 4 + sw(2.7), "7a5006 b47c0c e4ac1c fcd040 ffec90", 0);
    mag(121, 16, 52, 7 + sw(3.6), "40185c 62288c 8c44b8 b470dc dca8f4", 1);
    part("basket", () => {
      poly(body, rattan, { t: 0.55, gr: 0.3, b: 6 });
      const inside = (x, y) => get(x, y) !== 0;
      // 編み目：横の籐が縦の芯を交互にくぐる
      scan(20, 86, 144, 142, (x, y) => {
        if (!inside(x, y)) return 0;
        const u = (x - 82) / (62 - (y - 80) * 0.17);
        if (u < -1 || u > 1) return 0;
        const a = Math.asin(u) * 8.2 + 20, row = Math.floor((y - 86) / 7), col = Math.floor(a);
        const fx = a - col, fy = ((y - 86) % 7) / 7;
        const over = (row + col) & 1;
        let t = 0.66 - u * 0.22 - (y - 80) / 260 - u * u * 0.18;
        if (over) t += 0.12 * Math.sin(fx * PI) - (fy < 0.15 ? -0.16 : 0) - (fy > 0.7 ? 0.24 : 0);
        else t += -0.16 - (fy > 0.7 ? 0.14 : 0) - (Math.abs(fx - 0.5) < 0.22 ? -0.12 : 0.1);
        if (over && (fx < 0.1 || fx > 0.9)) t -= 0.2;
        return tone(rattan, t + (noise(x * 0.3, y * 0.6) - 0.5) * 0.12, x, y);
      });
      for (const [y, x0, x1] of [[142, 36, 128]]) tube([[x0, y], [82, y + 3], [x1, y]], 4, 4, rattan, { tex: (x, yy) => ((x - yy) % 6 < 2 ? -0.22 : 0.04) });
    }, "#2c1406");
    part("rim", () => {
      tube([[20, 81], [50, 86], [82, 87], [114, 86], [144, 81]], 6, 6, rattan, { tex: (x, y) => ((x + y * 2) % 8 < 3 ? -0.24 : 0.06), sp: 0.5 });
      for (const x of [34, 130]) {
        ell(x, 84, 8, 9, rattan, { tex: (xx, y) => ((xx - y) % 4 === 0 ? -0.25 : 0), k: 0.04 });
        line(x - 5, 81, x + 4, 88, "#6e3c10");
      }
    }, "#2c1406");
    const p = pulse(t, 8, 14, 17, 24), q = pulse(t, 28, 33, 36, 43);
    spark(63 + sw(0.9) - 4, 46, 9 * p, "#ffd0c0", "#8a2430");
    spark(110 + sw(2.7), 38, 9 * q);
    spark(42, 112, 5 * pulse(t, 38, 41, 43, 47), "#ffe8a0", "#8a5410");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return rattan_magazine_basket_hi;
},
function(){
const tuning_fork_resonance_hi = (() => {
  // 共鳴箱付き音叉の実験　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const wood = R("3a180c 5e2a10 874218 ae5e22 cc7e30 e6a246 f8c66c");
  const steel = R("262a40 454e6a 6a7690 96a2b8 c0cad8 e6ecf4 ffffff");
  const grainH = (x, y) => {
    const v = y * 0.75 + noise(x * 0.05, y * 0.12) * 6;
    return (Math.abs(((v % 3.2) + 3.2) % 3.2 - 1.6) < 0.36 ? -0.15 : 0.02) + (noise(x * 0.16, y * 0.9) - 0.5) * 0.1;
  };
  function scene(t, w) {
    // 音波（開口部から右へ）
    for (let k = 0; k < 3; k++) {
      const ph = ((t + k * 8) % 24) / 24;
      const r = 8 + ph * 27, cx = 112, cy = 115;
      const pts = [];
      for (let i = -10; i <= 10; i++) {
        const a = i / 10 * (1.15 - ph * 0.3);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.25]);
      }
      if (ph < 0.9) part(null, () => path(pts, ph < 0.5 ? "#8cecff" : "#48c0f0", ph < 0.6 ? 3 : 2), "#14609c");
    }
    part("box", () => {
      poly([[20, 101], [36, 86], [128, 86], [112, 101]], wood, { tex: grainH, t: 0.78, gr: 0.2, b: 2 });
      poly([[20, 101], [112, 101], [112, 140], [20, 140]], wood, { tex: grainH, t: 0.52, gr: 0.34, b: 3 });
      poly([[112, 101], [128, 86], [128, 125], [112, 140]], wood, { t: 0.3, gr: 0.15, b: 2 });
      poly([[115, 103], [125, 94], [125, 122], [115, 132]], R("120608 220c0a 36140c"), { t: 0.3, b: 3, bk: -0.4 });
      line(20, 101, 112, 101, "#f8c66c", 2);
      line(112, 102, 112, 139, "#e6a246", 1);
      line(36, 87, 128, 87, "#f8c66c");
      // 指し込みの角組み
      for (const x of [21, 103]) for (let y = 104; y < 136; y += 10) {
        poly([[x, y], [x + 8, y], [x + 8, y + 5], [x, y + 5]], wood, { t: 0.36, gr: 0.1, b: 1 });
      }
      poly([[46, 112], [86, 112], [86, 127], [46, 127]], R("6e4a10 a87820 d4a834 f0d060 fff0a0"), { t: 0.6, b: 2 });
      for (const [x, y] of [[50, 116], [82, 116], [50, 123], [82, 123]]) { px(x, y, C("#4a3008")); px(x - 1, y - 1, C("#fff0a0")); }
      curve([[55, 120], [59, 115], [63, 123], [67, 115], [71, 123], [75, 117], [78, 120]], "#6e4a10");
      for (const x of [27, 99]) poly([[x, 140], [x + 12, 140], [x + 11, 147], [x + 1, 147]], wood, { t: 0.3, b: 2 });
    }, "#220c06");
    part("foot", () => {
      ell(70, 93, 13, 5, steel, { sp: 1 });
      turn(70, 67, 70, 93, [[0, 6], [4, 4.5], [18, 4], [22, 7], [26, 7]], steel, { sp: 1.2 });
    }, "#181a30");
    const v = [2.4, 0, -2.4, 0][t % 4];
    for (const s of [-1, 1]) {
      const bend = s * v;
      // 残像
      if (v) part(null, () => tube([[70 + s * 14, 46], [70 + s * 14 - bend * 0.8, 28], [70 + s * 14 - bend * 1.9, 12]], 2.2, 2.2, "#b4e4ff"), "");
      part(null, () => {
        tube([[70 + s * 2, 69], [70 + s * 13, 62], [70 + s * 14, 48], [70 + s * 14 + bend * 0.35, 30], [70 + s * 14 + bend, 11]], 5.4, 4.6, steel, { sp: 1.4 });
        line(70 + s * 14 - 2, 54, 70 + s * 14 - 2 + bend, 14, "#ffffff");
      }, "#181a30");
    }
    part("neck", () => {
      ell(70, 68, 10, 6.5, steel, { sp: 1.2 });
    }, "#181a30");
    // 先端の振動線
    for (const s of [-1, 1]) {
      const k = (t % 8) / 8;
      part(null, () => {
        const x = 70 + s * (25 + k * 9);
        curve([[x, 10], [x + s * 4, 18], [x, 27]], "#8cecff", 2);
        if (k > 0.25) curve([[x + s * 7, 7], [x + s * 12, 18], [x + s * 7, 30]], "#48c0f0", 2);
      }, "#14609c");
    }
    spark(58, 14, 7 * pulse(t, 6, 10, 13, 18), "#c8f4ff", "#2c70a8");
    spark(84, 30, 6 * pulse(t, 28, 32, 35, 40), "#c8f4ff", "#2c70a8");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return tuning_fork_resonance_hi;
},
function(){
const field_cassette_deck_hi = (() => {
  // 肩掛けの小型録音機　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const silver = R("454a62 676e86 8c94aa b2bac8 d2d8e0 ecf0f4 ffffff");
  const black = R("0c0c18 181a2a 26293e 383c54 50566e 707890");
  const leather = R("2c120c 4c2010 6e3418 944c24 b86c34 d8924c");
  const brushed = (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.18;
  function reel(cx, cy, a) {
    ell(cx, cy, 11, 11, black, { k: -0.1 });
    ell(cx, cy, 8.5, 8.5, silver, { k: 0.1 });
    for (let k = 0; k < 3; k++) {
      const q = a + k / 3 * TAU;
      ell(cx + Math.cos(q) * 5, cy + Math.sin(q) * 5, 2.4, 2.4, "#181a2a");
    }
    ell(cx, cy, 2.4, 2.4, "#c0c8d8");
    px(Math.round(cx), Math.round(cy), C("#181a2a"));
  }
  function scene(t, w) {
    part("strap", () => {
      const tex = (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.14;
      tube([[26, 62], [22, 36], [46, 18], [82, 14], [118, 18], [142, 36], [138, 62]], 5.5, 5.5, leather, { tex });
      for (const [x0, x1] of [[30, 56], [134, 108]]) curve([[x0 - (x0 < 82 ? 4 : -4), 40], [x0 + (x1 - x0) * 0.25, 23], [x1, 17]], "#f0c070", 1);
      poly([[60, 9], [104, 9], [104, 21], [60, 21]], leather, { b: 4, tex });
      for (let x = 63; x < 102; x += 5) line(x, 12, x + 2, 12, "#f0c070");
    }, "#1c0806");
    part("body", () => {
      poly([[16, 58], [20, 54], [144, 54], [148, 58], [148, 136], [142, 143], [22, 143], [16, 136]], black, { b: 6, t: 0.45, tex: (x, y) => (hash(x, y) - 0.5) * 0.14 });
      poly([[20, 58], [144, 58], [144, 82], [20, 82]], silver, { tex: brushed, b: 4, t: 0.62 });
      for (const x of [18, 140]) {
        poly([[x, 54], [x + 6, 54], [x + 6, 64], [x, 64]], silver, { b: 2, t: 0.6 });
        ell(x + 3, 59, 2, 2, "#454a62");
      }
      // レベル計の枠
      poly([[94, 61], [138, 61], [138, 80], [94, 80]], black, { b: 2, bk: -0.4, t: 0.3 });
      poly([[96, 63], [136, 63], [136, 78], [96, 78]], R("b89c60 d8c480 f0e0a0 fcf0c0 fffbe0"), { b: 2, t: 0.7 });
      for (let i = 0; i <= 8; i++) {
        const a = -PI / 2 + (i - 4) * 0.25;
        line(116 + Math.cos(a) * 18, 85 + Math.sin(a) * 18, 116 + Math.cos(a) * 20.5, 85 + Math.sin(a) * 20.5, i > 5 ? "#d02830" : "#4a3820");
      }
      // ボタン列
      [["d83848", "ff8880"], ["383c54", "8890a8"], ["383c54", "8890a8"], ["383c54", "8890a8"]].forEach(([c, h], i) => {
        const x = 27 + i * 15;
        poly([[x, 63], [x + 12, 63], [x + 12, 76], [x, 76]], R("14101c " + c + " " + c + " " + h), { b: 3, t: 0.62 });
      });
      ell(33, 69, 2.5, 2.5, "#ffffff");
      poly([[45, 66], [50, 69], [45, 73]], "#ffffff", { b: 0 });
      line(59, 66, 59, 73, "#ffffff", 2); line(64, 66, 64, 73, "#ffffff", 2);
      poly([[72, 66], [79, 66], [79, 73], [72, 73]], "#ffffff", { b: 0 });
      // テープ蓋
      poly([[26, 88], [112, 88], [112, 134], [26, 134]], silver, { tex: brushed, b: 4, t: 0.5 });
      poly([[31, 93], [107, 93], [107, 129], [31, 129]], black, { b: 3, bk: -0.45, t: 0.25 });
      poly([[34, 96], [104, 96], [104, 126], [34, 126]], R("8a5a2c b88040 dca858 f0c878 fce4a8"), { b: 2, t: 0.6 });
      poly([[38, 100], [100, 100], [100, 121], [38, 121]], black, { b: 2, t: 0.3 });
      line(40, 98, 80, 98, "#8a3020", 2);
      line(48, 124, 90, 124, "#4a3820");
      // スピーカー穴
      for (let y = 92; y < 132; y += 5) for (let x = 119; x < 142; x += 5) {
        ell(x, y, 1.6, 1.6, "#06060e");
        px(x + 1, y + 2, C("#707890"));
      }
      line(22, 140, 142, 140, "#707890");
      for (const x of [30, 122]) poly([[x, 144], [x + 12, 144], [x + 11, 149], [x + 1, 149]], black, { b: 2 });
    }, "#06040c");
    part(null, () => {
      reel(53, 110.5, w * 3);
      reel(85, 110.5, w * 3 + 0.7);
      line(64, 111, 74, 111, "#6e3418", 3);
    }, "#06040c");
    line(35, 97, 47, 97, "#ffffff");
    line(35, 98, 35, 105, "#fff8e0");
    const lv = Math.sin(w * 4) * 0.55 + Math.sin(w * 7 + 1) * 0.35;
    const a = -PI / 2 + lv * 0.95;
    line(116, 78, 116 + Math.cos(a) * 14.5, 78 + Math.sin(a) * 14, "#e01830", 2);
    ell(116, 78, 3, 2, "#181a2a");
    ell(33, 85.5, 2, 1.6, t % 12 < 7 ? "#ff4058" : "#7a1830");
    for (let i = 0; i < 9; i++) ell(44 + i * 7.5, 85.5, 2, 1.4, i < 4 + lv * 4.5 ? (i > 6 ? "#ff5860" : "#60f098") : "#2c4040");
    for (let k = 0; k < 2; k++) {
      const ph = (t / 48 * 2 + k * 0.5) % 1, x = Math.round(k ? 138 + ph * 8 : 26 - ph * 8), y = Math.round(44 - ph * 20);
      if (ph < 0.85) part(null, () => {
        ell(x - 3, y + 6, 3.4, 2.6, "#7ce0ff");
        line(x, y + 5, x, y - 6, "#7ce0ff", 2);
        line(x, y - 6, x + 5, y - 2, "#7ce0ff", 2);
      }, "#14508c");
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return field_cassette_deck_hi;
},
function(){
const retro_milk_box_hi = (() => {
  // 軒先の木製牛乳受け箱　12fps・48コマ
  const N = 164, NN = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), tmp = new Uint32Array(NN);
  const cache = new Map(), hexes = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const PI = Math.PI, TAU = Math.PI * 2;

  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16 & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, c);
    }
    return c;
  }
  function R(s) { return s.split(" ").map(v => C("#" + v)); }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const gg = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const bb = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (Math.round(bb) << 16) | (Math.round(gg) << 8) | Math.round(r)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, t, x, y) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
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
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function get(x, y) { return g[y * N + x]; }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), yb = Math.ceil(y1);
    for (let y = Math.floor(y0); y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // m: 色（単色）または暗→明の色配列。o: {tex, k(明るさ補正), sp(光沢), clip, a(回転)}
  function paint(m, t, x, y, o) {
    if (!Array.isArray(m)) return C(m);
    if (o.tex) t += o.tex(x, y);
    return tone(m, t + (o.k || 0), x, y);
  }
  // 左上手前からの光
  function lit(nx, ny, nz, o) {
    let t = 0.14 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.4 && nz < 0.55) t += 0.09;
    if (o.sp) { const h = -0.3 * nx - 0.38 * ny + 0.875 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sp; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o = {}) {
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), r = Math.max(rx, ry) + 1;
    const ax = rx + 0.35, ay = ry + 0.35;
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / ax, v = (dy * ca - dx * sa) / ay, d = u * u + v * v;
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m, o = {}) {
    const r = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.35, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1 || (o.clip && !o.clip(x, y))) return 0;
      return paint(m, lit(ex / w, ey / w, Math.sqrt(1 - d), o), x, y, o);
    });
  }
  // 回転体。軸(x0,y0)→(x1,y1)に沿い、prof=[[距離,半径],...]
  function turn(x0, y0, x1, y1, prof, m, o = {}) {
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len;
    let max = 0;
    for (const p of prof) max = Math.max(max, p[1]);
    const first = prof[0][0], last = prof[prof.length - 1][0];
    const ex = [x0 + ux * first, x0 + ux * last], ey = [y0 + uy * first, y0 + uy * last];
    scan(Math.min(ex[0], ex[1]) - max - 1, Math.min(ey[0], ey[1]) - max - 1, Math.max(ex[0], ex[1]) + max + 1, Math.max(ey[0], ey[1]) + max + 1, (x, y) => {
      const s = (x - x0) * ux + (y - y0) * uy;
      if (o.clip) { if (s > last + 0.5 || !o.clip(x, y)) return 0; }
      else if (s < first - 0.5 || s > last + 0.5) return 0;
      let i = 1;
      while (i < prof.length - 1 && s > prof[i][0]) i++;
      const a = prof[i - 1], b = prof[i], k = Math.max(0, Math.min(1, (s - a[0]) / (b[0] - a[0] || 1)));
      const r = a[1] + (b[1] - a[1]) * k + 0.35;
      const d = (y - y0) * ux - (x - x0) * uy, u = d / r;
      if (u > 1 || u < -1) return 0;
      const sl = Math.max(-1.6, Math.min(1.6, (b[1] - a[1]) / (b[0] - a[0] || 1))) * 0.6;
      const nz = Math.sqrt(1 - u * u);
      const nx = -uy * u - ux * sl, ny = ux * u - uy * sl, q = Math.hypot(nx, ny, nz) || 1;
      return paint(m, lit(nx / q, ny / q, nz / q, o), x, y, o);
    });
  }
  // 面取りつき多角形。o: {t(基準の明るさ), gr(勾配), b(面取り幅), bk(面取りの強さ)}
  const mark = new Int32Array(NN), dist = new Float32Array(NN), vx = new Float32Array(NN), vy = new Float32Array(NN);
  let stamp = 0;
  function poly(p, m, o = {}) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area > 0 ? 1 : -1, bw = !Array.isArray(m) ? 0 : o.b === undefined ? 3 : o.b;
    stamp++;
    if (bw) {
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length], dx = n[0] - q[0], dy = n[1] - q[1], l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
        const nx = sg * dy / l, ny = -sg * dx / l;
        const x1 = Math.min(N - 1, Math.ceil(Math.max(q[0], n[0]) + bw)), y1 = Math.min(N - 1, Math.ceil(Math.max(q[1], n[1]) + bw));
        for (let y = Math.max(0, Math.floor(Math.min(q[1], n[1]) - bw)); y <= y1; y++) {
          for (let x = Math.max(0, Math.floor(Math.min(q[0], n[0]) - bw)); x <= x1; x++) {
            let s = ((x - q[0]) * dx + (y - q[1]) * dy) / l2;
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const ex = x - q[0] - s * dx, ey = y - q[1] - s * dy, dd = Math.sqrt(ex * ex + ey * ey), j = y * N + x;
            if (dd < bw && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = nx; vy[j] = ny; }
          }
        }
      }
    }
    const base = o.t === undefined ? 0.58 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bk = o.bk || 0.3;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const yy = Math.min(d - 0.02, Math.max(b + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const q = p[i], n = p[(i + 1) % p.length];
        if ((q[1] <= yy) !== (n[1] <= yy)) xs.push(q[0] + (yy - q[1]) * (n[0] - q[0]) / (n[1] - q[1]));
      }
      xs.sort((i, j) => i - j);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (o.clip && !o.clip(x, y)) continue;
          if (!Array.isArray(m)) { px(x, y, C(m)); continue; }
          let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
          const j = y * N + x;
          if (bw && mark[j] === stamp) t += (-0.6 * vx[j] - 0.8 * vy[j]) * bk * (1 - dist[j] / bw * 0.4);
          px(x, y, paint(m, t, x, y, o));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const col = C(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 2) {
        const X = Math.round(x - (w - 1) / 2), Y = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(X + a, Y + b, col);
      } else {
        const r = w / 2;
        for (let Y = Math.ceil(y - r); Y <= y + r; Y++) for (let X = Math.ceil(x - r); X <= x + r; X++) if ((X - x) ** 2 + (Y - y) ** 2 <= r * r) px(X, Y, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n = 8) {
    const q = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さが変わる滑らかな管
  function tube(p, r0, r1, m, o = {}) {
    const q = spline(p, 5);
    stamp++;
    let xa = N, ya = N, xb = 0, yb = 0;
    for (let i = 0; i + 1 < q.length; i++) {
      const w0 = r0 + (r1 - r0) * i / (q.length - 1) + 0.35, w1 = r0 + (r1 - r0) * (i + 1) / (q.length - 1) + 0.35;
      const x0 = q[i][0], y0 = q[i][1], dx = q[i + 1][0] - x0, dy = q[i + 1][1] - y0, l2 = dx * dx + dy * dy || 1, r = Math.max(w0, w1);
      const lx = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - r)), hx = Math.min(N - 1, Math.ceil(Math.max(x0, x0 + dx) + r));
      const ly = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - r)), hy = Math.min(N - 1, Math.ceil(Math.max(y0, y0 + dy) + r));
      xa = Math.min(xa, lx); xb = Math.max(xb, hx); ya = Math.min(ya, ly); yb = Math.max(yb, hy);
      for (let y = ly; y <= hy; y++) {
        for (let x = lx; x <= hx; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / l2;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = w0 + (w1 - w0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, dd = ex * ex + ey * ey, j = y * N + x;
          if (dd <= 1 && (mark[j] !== stamp || dd < dist[j])) { mark[j] = stamp; dist[j] = dd; vx[j] = ex; vy[j] = ey; }
        }
      }
    }
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const j = y * N + x;
        if (mark[j] !== stamp || (o.clip && !o.clip(x, y))) continue;
        px(x, y, paint(m, lit(vx[j], vy[j], Math.sqrt(1 - dist[j]), o), x, y, o));
      }
    }
  }
  // 部品を別の層に描き、輪郭を付けて重ねる。keyがあれば使い回す
  function part(key, fn, edge = "#2b1830", dx = 0, dy = 0) {
    let L = key && cache.get(key);
    if (!L) {
      const prev = g, keep = [bx0, by0, bx1, by1];
      g = tmp; bx0 = by0 = N; bx1 = by1 = 0;
      fn();
      const idx = [], col = [], ol = [];
      for (let y = by0 - 1; y <= by1 + 1; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * N + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) ol.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      g = prev; [bx0, by0, bx1, by1] = keep;
      L = { idx, col, ol, edge: edge ? C(edge) : 0 };
      if (key) cache.set(key, L);
    }
    const d = Math.round(dy) * N + Math.round(dx);
    for (const i of L.ol) g[i + d] = L.edge;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function spark(x, y, r, c = "#ffe36a", edge = "#b8721e") {
    r = Math.round(r);
    if (r < 2) return;
    part("sp" + r + c + edge, () => {
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? C(c) : C("#fffef4");
        px(82 + i, 82, col); px(82, 82 + i, col);
      }
      const k = Math.max(1, Math.floor(r / 3));
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) px(82 + i, 82 + j, C("#fffef4"));
    }, edge, x - 82, y - 82);
  }
  function puff(x, y, r, edge = "#8d86ac", body = "#f6f4ff", low = "#d3d0ea") {
    if (r < 1.2) return;
    const q = Math.round(r * 2) / 2;
    part("pf" + q + body, () => {
      ell(82, 82, q, q, low);
      ell(82 - q * 0.18, 82 - q * 0.22, q * 0.78, q * 0.72, body);
    }, edge, x - 82, y - 82);
  }
  // 立ちのぼる湯気（48コマで一巡）
  function steam(x, y, h, t, seed, size = 4.6) {
    for (let k = 0; k < 4; k++) {
      const ph = (t / 48 * 2 + k / 4 + seed) % 1;
      const s = Math.sin(ph * PI);
      puff(x + Math.sin(ph * TAU * 1.2 + seed * 9) * 5, y - ph * h, s * size);
    }
  }
  // 静止した下絵を1回だけ作る
  function layer(key, fn) {
    let b = cache.get(key);
    if (!b) {
      const prev = g;
      b = new Uint32Array(NN);
      g = b; fn(); g = prev;
      cache.set(key, b);
    }
    return b;
  }
  function render(frame) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    g = fb;
    scene(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const wood = R("321808 542c10 7a441a a26026 c48034 dea250 f2c478");
  const paintw = R("8c8098 b4acbc d6d0d4 ece8e4 faf8f0 ffffff");
  const blue = R("0e2860 17428c 2462b8 3c88dc 6cb4f4 b0dcff");
  const roof = R("2c0c10 501418 7a2020 a43028 c84c34 e47448");
  const grainV = (x, y) => {
    const v = x * 0.62 + noise(x * 0.13, y * 0.04) * 6;
    return (Math.abs(((v % 3.4) + 3.4) % 3.4 - 1.7) < 0.34 ? -0.15 : 0.02) + (noise(x * 0.9, y * 0.15) - 0.5) * 0.1;
  };
  function bottle(cx, m) {
    turn(cx, 70, cx, 130, [[0, 7], [5, 7], [6, 5.5], [14, 6], [24, 15], [30, 16], [56, 16], [60, 13]], m, { sp: 1.2 });
  }
  function emblem(x, y, s) {
    const pt = (dx, dy) => [x + dx * s, y + dy];
    poly([pt(-5, -22), pt(5, -22), pt(5, -13), pt(11, -3), pt(11, 21), pt(8, 24), pt(-8, 24), pt(-11, 21), pt(-11, -3), pt(-5, -13)], blue, { b: 3 });
    poly([pt(-7, -26), pt(7, -26), pt(7, -21), pt(-7, -21)], blue, { b: 2, t: 0.4 });
    poly([pt(-11, 3), pt(11, 3), pt(11, 14), pt(-11, 14)], paintw, { t: 0.8, b: 1 });
    line(...pt(-5, 9), ...pt(5, 9), "#2462b8", 2);
    line(...pt(-7, -1), ...pt(-7, 1), "#b0dcff", 2);
  }
  function scene(t, w) {
    const k = pulse(t, 6, 18, 32, 44), open = Math.round(k * k * (3 - 2 * k) * 12) / 12;
    part("case", () => {
      poly([[34, 40], [130, 40], [130, 146], [34, 146]], wood, { tex: grainV, b: 4, t: 0.54 });
      poly([[46, 54], [118, 54], [118, 134], [46, 134]], R("10080c 1c0e0e 2c1810 442414"), { b: 7, bk: -0.45, t: 0.4 });
      poly([[48, 126], [116, 126], [118, 134], [46, 134]], wood, { t: 0.45, b: 1, tex: grainV });
      for (const [x, y] of [[40, 46], [124, 46], [40, 140], [124, 140]]) { ell(x, y, 2.4, 2.4, "#54505c"); px(x - 1, y - 1, C("#d8d8e0")); }
    }, "#200c04");
    part("milk", () => {
      bottle(68, R("9c94b0 c0bcd0 dedce6 f2f0f2 ffffff"));
      bottle(96, R("9c94b0 c0bcd0 dedce6 f2f0f2 ffffff"));
      for (const x of [68, 96]) {
        turn(x, 68, x, 78, [[0, 7], [2, 8.5], [8, 8]], blue, { sp: 1 });
        poly([[x - 14, 104], [x + 14, 104], [x + 14, 116], [x - 14, 116]], blue, { b: 2, t: 0.55 });
        line(x - 8, 110, x + 8, 110, "#ffffff", 2);
        line(x - 11, 96, x - 11, 126, "#ffffff", 2);
      }
    }, "#2c2848");
    const x0 = 46, x1 = Math.round(118 - open * 48), sk = open * 9;
    part("door" + open, () => {
      poly([[x0, 54], [x1, 54 - sk], [x1, 134 + sk], [x0, 134]], paintw, { b: 4, t: 0.66 - open * 0.2, tex: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (hash(x, y) > 0.975 ? -0.3 : 0) });
      const s = (x1 - x0) / 72;
      const skew = x => sk * (x - x0) / (x1 - x0);
      path([[x0 + 5, 59], [x1 - 4, 59 - skew(x1 - 4)], [x1 - 4, 129 + skew(x1 - 4)], [x0 + 5, 129], [x0 + 5, 59]], "#8c8098");
      emblem((x0 + x1) / 2, 96, Math.max(0.3, s));
      if (open > 0.05) poly([[x1, 54 - sk], [x1 + 4, 56 - sk], [x1 + 4, 132 + sk], [x1, 134 + sk]], wood, { b: 1, t: 0.4 });
      ell(x1 - 8, 100, 3.2, 3.6, R("6e4a10 a87820 d4a834 f0d060 fff0a0"), { sp: 1.4 });
      for (const y of [64, 122]) poly([[x0, y], [x0 + 7, y], [x0 + 7, y + 6], [x0, y + 6]], R("282838 484c60 787c90 b0b4c4"), { b: 2 });
    }, "#2c2038");
    part("roof", () => {
      poly([[22, 40], [34, 18], [130, 18], [142, 40]], roof, { b: 3, t: 0.62, tex: (x, y) => ((y - 18) % 8 === 7 ? -0.3 : (x + Math.floor((y - 18) / 8) * 6) % 13 === 0 ? -0.22 : (y - 18) % 8 === 0 ? 0.14 : 0) });
      poly([[30, 13], [134, 13], [132, 20], [32, 20]], wood, { b: 2, t: 0.66 });
      poly([[20, 40], [144, 40], [142, 47], [22, 47]], wood, { b: 2, t: 0.56, tex: grainV });
    }, "#1c0608");
    part("base", () => {
      poly([[30, 146], [134, 146], [132, 153], [32, 153]], wood, { b: 2, t: 0.45, tex: grainV });
    }, "#200c04");
    spark(76, 76, 8 * pulse(t, 20, 24, 27, 32), "#c8e8ff", "#2c60a8");
    spark(106, 92, 6 * pulse(t, 25, 28, 30, 35), "#c8e8ff", "#2c60a8");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return retro_milk_box_hi;
}
]);
