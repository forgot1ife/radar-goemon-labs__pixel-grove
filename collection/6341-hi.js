window.pixelBatch("6341-hi",[
function(){
const lantern_river_canal_hi = (() => {
  // 提灯ともる石橋の運河　12fps・48コマ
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

  const sky = R("141846 202668 33368a 524696 7c559c b06898 e08884 f8b478");
  const water = R("070c28 0c1640 132458 1c3672 284c8c 3e6aa6");
  const stone = R("22203a 38344e 504a66 6c6480 8a8098 aaa0b0 c8beC4");
  const lamp = R("5a0c14 901418 c82420 f04428 ff7c34 ffb850 ffe690");
  const frame = [[12, 22], [20, 14], [144, 14], [152, 22], [152, 144], [144, 152], [20, 152], [12, 144]];
  const inFrame = (x, y) => x >= 12 && x <= 152 && y >= 14 && y <= 152 && x + y >= 34 && (164 - x) + y >= 34 && x + (164 - y) >= 32 && (164 - x) + (164 - y) >= 32;
  const lanterns = [[30, 45, 0], [58, 37, 1.6], [106, 37, 3.1], [134, 45, 4.4]];
  function scene(t, w) {
    part("land", () => {
      scan(12, 14, 152, 100, (x, y) => inFrame(x, y) ? tone(sky, (y - 14) / 84, x, y) : 0);
      for (let i = 0; i < 34; i++) {
        const x = Math.round(16 + hash(i, 21) * 132), y = Math.round(17 + hash(i, 22) * 32);
        px(x, y, C(i % 3 ? "#b8b4ec" : "#fff6d0"));
      }
      ell(84, 28, 9, 9, R("e8d8a0 f8ecb8 fffbe0"), { clip: (x, y) => (x - 88) ** 2 + (y - 25) ** 2 > 64 });
      // 対岸の町並み
      const houses = [[12, 62, 22], [32, 56, 20], [50, 66, 16], [100, 64, 18], [116, 54, 20], [134, 61, 18]];
      for (const [x, y, wd] of houses) {
        poly([[x, y + 8], [x + wd / 2, y], [x + wd, y + 8], [x + wd, 100], [x, 100]], R("14122c 201c3c 2e2850"), { t: 0.45, b: 2, clip: inFrame });
        line(x - 1, y + 9, x + wd / 2, y + 1, "#4a3c6c");
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
          const wx = x + 4 + i * (wd - 11), wy = y + 13 + j * 10;
          if (hash(wx, wy) > 0.3 && inFrame(wx, wy)) {
            scan(wx, wy, wx + 3, wy + 4, () => C("#ffc860"));
            line(wx + 1, wy, wx + 1, wy + 4, "#8a4a20");
          }
        }
      }
      // 水面
      scan(12, 101, 152, 152, (x, y) => inFrame(x, y) ? tone(water, 0.85 - (y - 101) / 62 + (noise(x * 0.07, y * 0.5) - 0.5) * 0.4, x, y) : 0);
    }, "#100c28");
    part("bridge", () => {
      const arch = (x, y) => ((x - 82) / 37) ** 2 + ((y - 105) / 27) ** 2 > 1 || y > 105;
      const deck = x => 68 + ((x - 82) / 70) ** 2 * 18;
      scan(13, 66, 151, 105, (x, y) => {
        const top = deck(x) + 5;
        if (y < top || !arch(x, y)) return 0;
        const row = Math.floor((y - top + 3) / 7), off = (row & 1) * 6, bx = (x + off) % 13, by = (y - Math.floor(top) + 3) % 7;
        let v = 0.58 - (x - 82) / 420 - (y - 68) / 130 + (hash(Math.floor((x + off) / 13), row) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14;
        if (bx === 0 || by === 0) v -= 0.3;
        else if (bx === 1 || by === 1) v += 0.14;
        return tone(stone, v, x, y);
      });
      for (let i = 0; i <= 14; i++) {
        const a = PI + i / 14 * PI, b = PI + (i + 0.86) / 14 * PI;
        if (i === 14) break;
        poly([[82 + Math.cos(a) * 37, 105 + Math.sin(a) * 27], [82 + Math.cos(a) * 45, 105 + Math.sin(a) * 33], [82 + Math.cos(b) * 45, 105 + Math.sin(b) * 33], [82 + Math.cos(b) * 37, 105 + Math.sin(b) * 27]], stone, { t: 0.72 - i / 45, b: 2, clip: (x, y) => y > deck(x) + 3 });
      }
      const rail = [];
      for (let x = 14; x <= 150; x += 4) rail.push([x, deck(x)]);
      path(rail.map(p => [p[0], p[1] + 4]), "#aaa0b0", 3);
      path(rail.map(p => [p[0], p[1] - 4]), "#8a8098", 3);
      path(rail.map(p => [p[0], p[1] - 5]), "#c8bec4", 1);
      for (let x = 20; x <= 146; x += 14) {
        const y = deck(x);
        poly([[x - 2, y - 6], [x + 2, y - 6], [x + 2, y + 3], [x - 2, y + 3]], stone, { t: 0.66, b: 1 });
        ell(x, y - 7, 2.4, 2, stone, { k: 0.15 });
      }
    }, "#100c28");
    // 灯りの反射
    const reflect = [[30, 1], [58, 0.8], [82, 0.45], [106, 0.8], [134, 1]];
    for (const [x, s] of reflect) {
      for (let y = 108; y < 148; y += 3) {
        const d = (y - 108) / 40;
        const off = Math.sin(y * 0.55 - w * 3 + x) * (1.5 + d * 3.5);
        const half = Math.max(1, Math.round((6.5 - d * 3.5 + Math.sin(y * 1.3 + w * 2 + x) * 2) * s));
        const col = C(d < 0.25 ? "#ffd060" : d < 0.55 ? "#ff8438" : d < 0.8 ? "#d84430" : "#8c3050");
        for (let i = -half; i <= half; i++) {
          const X = Math.round(x + off + i);
          if (!inFrame(X, y)) continue;
          px(X, y, Math.abs(i) < half * 0.35 && d < 0.55 ? C("#fff0a0") : col);
          if (i > -half + 1 && i < half - 1) px(X, y + 1, col);
        }
      }
    }
    // 波紋
    for (let k = 0; k < 7; k++) {
      const x = 20 + hash(k, 31) * 120, y = 112 + k * 5.5;
      const len = 4 + Math.sin(w * 2 + k * 2) * 3;
      const xx = x + Math.sin(w + k) * 5;
      for (let i = -len; i <= len; i++) {
        const X = Math.round(xx + i), Y = Math.round(y);
        if (inFrame(X, Y)) px(X, Y, C("#7cb4e0"));
      }
    }
    // 吊り綱と提灯
    curve([[13, 30], [44, 34], [82, 29], [120, 34], [151, 30]], "#2a1c30", 1);
    for (const [x, y, ph] of lanterns) {
      const sw = Math.sin(w * 2 + ph) * 2.6, lx = x + sw, ly = y + 6;
      line(x, y - 13, lx, ly - 11, "#2a1c30", 1);
      const glow = 17 + Math.sin(w * 3 + ph * 2) * 1.6;
      scan(lx - glow, ly - glow, lx + glow, ly + glow, (px1, py1) => {
        const d = Math.hypot(px1 - lx, py1 - ly) / glow;
        return d < 1 && inFrame(px1, py1) && (px1 + py1) % 2 === 0 && (d < 0.8 || (px1 % 2 === 0)) ? mix(get(px1, py1) || "#33368a", "#ff8840", 0.5 * (1.15 - d)) : 0;
      });
      part(null, () => {
        ell(lx, ly, 8.5, 10, lamp, { k: 0.2 });
        ell(lx - 1, ly - 1, 4, 6, lamp, { k: 0.42 });
        for (const dy of [-6, -2, 2, 6]) {
          const hw = 8.5 * Math.sqrt(1 - (dy / 10) ** 2);
          curve([[lx - hw, ly + dy - 1], [lx, ly + dy + 1], [lx + hw, ly + dy - 1]], "#c82420");
        }
        poly([[lx - 5, ly - 12], [lx + 5, ly - 12], [lx + 5, ly - 9], [lx - 5, ly - 9]], "#241420", { b: 0 });
        poly([[lx - 5, ly + 9], [lx + 5, ly + 9], [lx + 5, ly + 12], [lx - 5, ly + 12]], "#241420", { b: 0 });
        line(lx, ly + 12, lx + sw * 0.4, ly + 17, "#ffb850", 2);
      }, "#3a0810");
    }
    // 石の縁
    for (const [x, s] of [[12, 1], [152, -1]]) {
      part(x < 80 ? "bankL" : "bankR", () => {
        for (let i = 0; i < 3; i++) {
          const y = 104 + i * 16, wd = 20 - i * 4;
          poly([[x, y], [x + s * wd, y + 2], [x + s * (wd - 2), y + 15], [x, y + 16]], stone, { b: 3, t: 0.4 - i * 0.05, tex: (a, b) => (noise(a * 0.4, b * 0.4) - 0.5) * 0.3 });
        }
      }, "#100c28");
    }
    line(20, 14, 144, 14, "#4a4c90");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return lantern_river_canal_hi;
},
function(){
const mossy_rune_pillar_hi = (() => {
  // 苔むす光るルーン石柱　12fps・48コマ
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

  const stone = R("1c1e2e 2e3244 444a5c 5e6674 7c848c 9ca4a4 c0c6bc");
  const moss = R("0c2414 163c1a 23581e 377822 549a28 7cbc34 acda4c");
  const rock = (x, y) => {
    const a = noise(x * 0.22, y * 0.22), b = noise(x * 0.22 - 0.5, y * 0.22 - 0.5);
    return (a - b) * 0.5 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.05 ? -0.14 : 0) + (noise(x * 0.07, y * 0.07) - 0.5) * 0.2;
  };
  const leafy = (x, y) => (noise(x * 0.65, y * 0.65) - 0.5) * 0.5 + (hash(x, y) > 0.88 ? 0.2 : 0);
  function crack(p) { path(p, "#1c1e2e"); path(p.map(q => [q[0] + 1, q[1] + 1]), "#9ca4a4"); }
  function clump(x, y, rx, ry) {
    ell(x, y, rx, ry, moss, { tex: leafy });
    for (let i = 0; i < rx; i += 3) ell(x - rx + 2 + i * 2, y + ry * 0.4 + hash(i, x) * 3, 3, 3 + hash(x, i) * 3, moss, { tex: leafy, k: -0.06 });
  }
  const runes = [
    [[[-7, -6], [0, 6], [7, -6]], [[0, 6], [0, -8]], [[-4, 8], [4, 8]]],
    [[[-6, -7], [6, -7], [-6, 7], [6, 7]], [[-7, 0], [7, 0]]],
    [[[0, -8], [7, 0], [0, 8], [-7, 0], [0, -8]], [[0, -3], [0, 3]]],
    [[[-6, 8], [-6, -8], [6, -3], [-6, 2], [7, 8]]]
  ];
  function scene(t, w) {
    part("pillar", () => {
      poly([[50, 32], [98, 32], [100, 134], [48, 134]], stone, { tex: rock, b: 4, t: 0.62, gr: 0.3 });
      poly([[98, 32], [116, 24], [118, 126], [100, 134]], stone, { tex: rock, b: 3, t: 0.34, gr: 0.2 });
      poly([[50, 32], [68, 22], [116, 24], [98, 32]], stone, { tex: rock, t: 0.8, b: 2 });
      poly([[44, 22], [100, 22], [100, 35], [44, 35]], stone, { tex: rock, b: 3, t: 0.66 });
      poly([[100, 22], [120, 13], [120, 25], [100, 35]], stone, { tex: rock, b: 2, t: 0.34 });
      poly([[44, 22], [66, 13], [120, 13], [100, 22]], stone, { tex: rock, t: 0.84, b: 2 });
      for (const [y, x0, x1, x2] of [[132, 42, 104, 122], [142, 34, 112, 132]]) {
        poly([[x0, y], [x1, y], [x1, y + 11], [x0, y + 11]], stone, { tex: rock, b: 3, t: 0.55 });
        poly([[x1, y], [x2, y - 8], [x2, y + 3], [x1, y + 11]], stone, { tex: rock, b: 2, t: 0.3 });
        poly([[x0, y], [x0 + 16, y - 7], [x2, y - 8], [x1, y]], stone, { tex: rock, t: 0.76, b: 1 });
      }
      crack([[52, 56], [59, 60], [57, 68], [63, 73]]);
      crack([[97, 98], [90, 103], [92, 112], [87, 118]]);
      crack([[108, 40], [111, 52], [105, 60]]);
      crack([[78, 36], [81, 41], [77, 46]]);
      line(48, 134, 100, 134, "#1c1e2e", 2);
    }, "#0e0c1a");
    // ルーン（下から順に灯る）
    const centers = [116, 95, 74, 53];
    for (let i = 0; i < 4; i++) {
      const g1 = pulse(t, i * 8, i * 8 + 5, 34, 44);
      const lv = Math.round(g1 * 3);
      const cy = centers[i];
      const strokes = runes[i];
      for (const s of strokes) path(s.map(p => [74 + p[0] + 1, cy + p[1] + 1]), "#8c94a0", 2);
      if (lv >= 2) {
        scan(58, cy - 14, 90, cy + 14, (x, y) => {
          const d = Math.hypot((x - 74) / 15, (y - cy) / 13);
          return d < 1 && (x + y) % 2 === 0 ? mix(get(x, y), "#38b4ff", (1 - d) * 0.5 * lv / 3 + 0.12) : 0;
        });
      }
      const outer = ["#1c2c44", "#1c5c8c", "#1c8cd0", "#38b4ff"][lv];
      const inner = ["#1c2c44", "#2c78a8", "#8ce0ff", "#e8fcff"][lv];
      for (const s of strokes) path(s.map(p => [74 + p[0], cy + p[1]]), outer, 3);
      for (const s of strokes) path(s.map(p => [74 + p[0], cy + p[1]]), inner, 1);
      if (lv >= 2) for (const y of [cy - 4, cy + 5]) line(106, y - 4 + (lv === 3 ? 0 : 1), 111, y - 6, outer, 2);
    }
    part("moss", () => {
      clump(54, 24, 15, 6);
      clump(108, 17, 11, 5);
      clump(46, 130, 10, 8);
      clump(108, 136, 13, 7);
      clump(36, 147, 9, 5);
      clump(96, 33, 7, 5);
      clump(52, 98, 5, 8);
      clump(113, 74, 5, 9);
      tube([[56, 30], [50, 46], [57, 66], [49, 82], [53, 98]], 2.2, 1.6, moss);
      tube([[114, 24], [104, 46], [114, 72], [104, 92], [110, 116]], 2, 1.4, moss);
      tube([[50, 128], [62, 120], [60, 110]], 1.8, 1.2, moss);
      for (const [x, y, a] of [[47, 44, -0.6], [61, 62, 0.7], [46, 80, -0.5], [56, 90, 0.6], [99, 45, -0.7], [118, 70, 0.6], [100, 90, -0.4], [114, 112, 0.5], [64, 112, 0.8]]) {
        ell(x, y, 5, 2.8, moss, { a, k: 0.12 });
        line(x - 3 * Math.cos(a), y - 3 * Math.sin(a), x + 3 * Math.cos(a), y + 3 * Math.sin(a), "#23581e");
      }
      for (const [x, y] of [[48, 20], [106, 134], [58, 45], [103, 18]]) {
        for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ell(x + dx, y + dy, 1.5, 1.5, "#fff0f4");
        ell(x, y, 1.2, 1.2, "#ffc83c");
      }
    }, "#08180c");
    // 漂う魔力の粒
    for (let k = 0; k < 8; k++) {
      const ph = (t / 48 + k * 0.137 * 3) % 1;
      const x = Math.round((k % 2 ? 126 : 32) + Math.sin(ph * TAU + k) * 7 + (k % 3) * 4), y = Math.round(132 - ph * 100);
      const s = Math.sin(ph * PI);
      if (s < 0.3) continue;
      part(null, () => {
        px(x, y, C("#e8fcff"));
        if (s > 0.55) { px(x - 1, y, C("#6cd0ff")); px(x + 1, y, C("#6cd0ff")); px(x, y - 1, C("#6cd0ff")); px(x, y + 1, C("#6cd0ff")); }
      }, "#14508c");
    }
    spark(74, 19, 9 * pulse(t, 28, 32, 35, 41), "#8ce0ff", "#14508c");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return mossy_rune_pillar_hi;
},
function(){
const embroidered_denim_vest_hi = (() => {
  // 花刺繍のデニムベスト　12fps・48コマ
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

  const denim = R("0e1438 17245a 22387c 304e9c 446ab8 648cd0 90b2e4");
  const lining = R("141028 221c40 34305c 4a4878");
  const silver = R("454a62 7a8298 b0b8c8 dce2ec ffffff");
  const petal = R("a86408 d89410 f8c01c ffdc40 fff080 fffcd0");
  const twill = (x, y) => ((x + y) % 4 === 0 ? 0.1 : (x + y) % 4 === 2 ? -0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.24 + (noise(x * 0.9, y * 0.25) - 0.5) * 0.1;
  function stitch(p) {
    const q = spline(p, 14);
    let d = 0;
    for (let i = 1; i < q.length; i++) {
      d += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      if (d % 5 < 3) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], "#f0a830");
    }
  }
  function flower(x, y, r) {
    for (const [dx, dy, a] of [[-r * 1.4, r * 0.8, -0.6], [r * 1.3, r * 0.9, 0.6]]) {
      ell(x + dx, y + dy, r * 0.8, r * 0.42, R("17501c 2c7c28 54a834 90d050"), { a });
    }
    for (let k = 0; k < 5; k++) {
      const q = k / 5 * TAU - PI / 2;
      ell(x + Math.cos(q) * r * 0.78, y + Math.sin(q) * r * 0.78, r * 0.62, r * 0.44, petal, { a: q, k: 0.1 });
      line(x + Math.cos(q) * r * 0.45, y + Math.sin(q) * r * 0.45, x + Math.cos(q) * r, y + Math.sin(q) * r, "#d89410");
    }
    ell(x, y, r * 0.42, r * 0.42, R("5a2408 8c3c0c c46414 f09830"), { sp: 1 });
    px(Math.round(x - 1), Math.round(y - 1), C("#fffcd0"));
  }
  function scene(t, w) {
    // 下絵は1回だけ描き、裾だけを行ごとにずらして揺らす
    const art = layer("vest", () => {
    const sw = () => 0, lf = () => 0;
    part(null, () => {
      poly([[56, 20], [72, 14], [92, 14], [108, 20], [100, 60], [64, 60]], lining, { b: 3, t: 0.55 });
      poly([[40, 80], [124, 80], [122 + sw(134), 132 + lf(122)], [42 + sw(134), 132 + lf(42)]], lining, { b: 2, t: 0.3 });
      curve([[66, 21], [82, 25], [98, 21]], "#c8b0a0", 3);
    }, "#0a0820");
    part(null, () => {
      for (const s of [-1, 1]) {
        const X = x => 82 + s * x;
        const low = (x, y) => [X(x) + sw(y), y + lf(X(x))];
        const pts = [[X(17), 16], [X(35), 14], [X(48), 20], [X(41), 36], [X(40), 56], [X(46), 70], [X(54), 76], low(56, 106), low(60, 141), low(32, 147), low(2, 137), [X(2) + sw(92), 92], [X(8), 62], [X(14), 40]];
        poly(pts, denim, { tex: twill, b: 6, t: s < 0 ? 0.6 : 0.48, gr: 0.3 });
        // 切り替えの縫い目と襟ぐり
        stitch([[X(45), 21], [X(37), 38], [X(36), 56], [X(43), 72], [X(50), 79]]);
        stitch([[X(20), 20], [X(17), 40], [X(12), 62], [X(6) + sw(92), 92], low(6, 134)]);
        stitch([[X(30), 56], low(29, 96), low(31, 141)]);
        stitch([low(5, 132), low(32, 141), low(55, 136)]);
        stitch([[X(12), 46], [X(30), 56], [X(39), 52]]);
        // 胸ポケット
        poly([[X(12), 72], [X(38), 70], [X(38), 80], [X(25), 84], [X(12), 81]], denim, { tex: twill, b: 2, t: s < 0 ? 0.7 : 0.56 });
        stitch([[X(14), 74], [X(36), 73]]);
        stitch([[X(14), 79], [X(25), 82], [X(36), 78]]);
        ell(X(25), 78, 2.6, 2.6, silver, { sp: 1.4 });
        curve([low(36, 108), low(40, 122), low(38, 134)], "#17245a", 2);
        // 襟
        poly([[X(10), 16], [X(19), 14], [X(17), 38], [X(8), 62], [X(10), 44], [X(25), 36], [X(14), 30]], denim, { tex: twill, b: 3, t: s < 0 ? 0.76 : 0.62 });
        stitch([[X(16), 18], [X(17), 29], [X(22), 36]]);
      }
    }, "#0a0c28");
    // 花刺繍
    part(null, () => {
      flower(53, 56, 6);
      flower(112, 62, 4.6);
    }, "#3a2c10");
    part(null, () => {
      flower(52, 108, 9);
      flower(40, 126, 5.5);
      flower(68, 127, 4.5);
      flower(112, 116, 8);
      flower(100, 133, 4.5);
      flower(122, 130, 3.8);
    }, "#3a2c10");
    for (const y of [68, 86, 104, 122]) {
      part(null, () => {
        ell(76, y, 4.4, 4.4, silver, { sp: 1.6 });
        ell(76, y, 2, 2, silver, { k: -0.2 });
        px(74, y - 2, C("#ffffff"));
      }, "#14142c");
    }
    });
    const sw = y => Math.sin(w) * 5 * Math.max(0, (y - 70) / 75) ** 1.5;
    const lf = x => Math.sin(w * 2 + x * 0.05) * 2 * Math.max(0, Math.min(1, (x - 0) / 1));
    for (let y = 4; y < N - 4; y++) {
      const dx = Math.round(sw(y)), f = Math.max(0, Math.min(1, (y - 90) / 45));
      for (let x = 4; x < N - 4; x++) {
        const X = x - dx, Y = y - Math.round(lf(X) * f);
        const c = art[Y * N + X];
        if (c) g[y * N + x] = c;
      }
    }
    // 銀ボタン
    for (const [y, i] of [[68, 0], [86, 1], [104, 2], [122, 3]]) {
      const x = 76 + Math.round(sw(y));
      spark(x - 1, y - 1, 8 * pulse(t, i * 9 + 4, i * 9 + 8, i * 9 + 10, i * 9 + 15), "#d8f0ff", "#3a5890");
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return embroidered_denim_vest_hi;
},
function(){
const hot_apple_cider_mug_hi = (() => {
  // シナモン香る林檎サイダー　12fps・48コマ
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

  const glaze = R("2c0c14 501820 7c2a24 aa4228 d06430 ea8c44 fab468");
  const cream = R("8a6c68 b09488 d4bca8 ecdcc4 faf0dc ffffff");
  const cider = R("5c1c04 8a3404 b85208 dc7410 f49a1c ffc238 ffe478");
  const apple = R("a86828 d49c48 f0c870 fbe4a0 fff6d0");
  const cinn = R("2c0c08 4c1c0c 723010 9a481c c0682c de9048");
  const pottery = (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? -0.22 : 0);
  const rimY = x => 70 + 11 * Math.sqrt(Math.max(0, 1 - ((x - 74) / 46) ** 2));
  const drip = x => 98 + Math.sin(x * 0.19) * 4 + Math.sin(x * 0.47 + 1) * 3;
  function scene(t, w) {
    const bob = Math.sin(w) * 1.8;
    part("handle", () => {
      tube([[112, 86], [134, 84], [146, 100], [138, 120], [112, 130]], 8, 8, glaze, { sp: 1, tex: pottery });
      curve([[118, 82], [136, 84], [143, 96]], "#fab468", 2);
    }, "#1c060c");
    part("inner", () => {
      ell(74, 70, 46, 13, cream, { k: 0.08 });
      ell(74, 71, 41, 10, cream, { k: -0.3 });
      ell(74, 73.5, 40, 8, cider, { k: 0.02 });
      curve([[42, 76], [60, 80], [86, 80]], "#ffe478", 2);
      curve([[86, 68], [100, 70], [108, 73]], "#f49a1c");
    }, "#2a1018");
    part(null, () => {
      cap(84, 74, 118, 20, 6, 6, cinn, { tex: (x, y) => (noise(x * 0.9 + y * 0.56, (y * 0.9 - x * 0.56) * 0.09) - 0.5) * 0.45 });
      ell(118, 20, 6.4, 5, cinn, { a: 0.55, k: 0.18 });
      curve([[115, 20], [118, 17.5], [121, 20], [118, 23], [116, 21], [118, 19.5]], "#3c140a");
      line(88, 62, 112, 24, "#de9048", 1);
    }, "#1c0604", 0, bob * 0.6);
    part(null, () => {
      const cx = 58, cy = 69, ring = (x, y) => y < 78;
      ell(cx, cy, 24, 14, R("6c0c14 a41c1c d83828 f46848"), { a: -0.22, clip: ring });
      ell(cx, cy - 0.5, 21, 11.5, apple, { a: -0.22, k: 0.2, clip: ring });
      for (let k = 0; k < 5; k++) {
        const q = k / 5 * TAU - 1.8;
        ell(cx + Math.cos(q) * 6, cy + Math.sin(q) * 3.4 - 1, 3, 1.6, "#d49c48", { a: q * 0.8 });
        px(Math.round(cx + Math.cos(q) * 6), Math.round(cy + Math.sin(q) * 3.4 - 1), C("#3c140a"));
      }
      curve([[cx - 17, cy - 1], [cx - 10, cy - 8], [cx + 2, cy - 11]], "#fff6d0", 2);
    }, "#4c1008", 0, bob);
    part(null, () => {
      curve([[34, 75], [44, 80], [58, 81 + bob * 0.3], [72, 80]], "#ffc238", 2);
      curve([[88, 78], [98, 77], [104, 74]], "#ffe478");
    }, "");
    part("cup", () => {
      turn(74, 70, 74, 146, [[0, 46], [22, 45], [50, 42], [66, 38], [72, 34], [76, 30]], cream, { clip: (x, y) => y >= rimY(x), tex: pottery, sp: 0.8 });
      turn(74, 70, 74, 146, [[0, 46], [22, 45], [50, 42], [66, 38], [72, 34], [76, 30]], glaze, { clip: (x, y) => y >= drip(x), tex: pottery, sp: 1.2 });
      for (let x = 30; x <= 118; x++) if (get(x, Math.round(drip(x)))) px(x, Math.round(drip(x)), C("#fab468"));
      for (const [x, l] of [[40, 9], [61, 6], [92, 11], [108, 7]]) {
        cap(x, drip(x), x, drip(x) + l, 3.2, 2.8, glaze, { sp: 1.2 });
      }
      const front = [];
      for (let x = 29; x <= 119; x += 3) front.push([x, rimY(x)]);
      path(front, "#faf0dc", 3);
      path(front.map(p => [p[0], p[1] + 3]), "#b09488", 1);
      // 林檎の絵柄
      for (const s of [-1, 1]) ell(74 + s * 5, 121, 8, 9.5, R("a86828 d4bca8 ecdcc4 faf0dc ffffff"), { k: 0.1 });
      curve([[74, 113], [75, 108], [79, 105]], "#ecdcc4", 2);
      ell(68, 108, 6, 3, "#faf0dc", { a: 0.5 });
      curve([[35, 92], [36, 110], [41, 128]], "#ffffff", 3);
      line(42, 134, 45, 138, "#fab468", 3);
      line(46, 147, 102, 147, "#d4bca8", 3);
    }, "#1c060c");
    steam(46, 58, 40, t, 0.05, 6);
    steam(72, 50, 36, t, 0.42, 5.4);
    steam(96, 56, 30, t, 0.77, 4.4);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return hot_apple_cider_mug_hi;
},
function(){
const wooden_acrobat_toy_hi = (() => {
  // 糸押し木製サーカス人形　12fps・48コマ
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

  const wood = R("3a1c0c 60340f 8c5018 b47026 d49238 ecb656 fcd888");
  const red = R("4c0814 7c0e1c ae1a24 d8302c f45c3c ff9060");
  const blue = R("0c1c4c 16307c 2450ac 3c78d4 6ca8f0");
  const face = R("a86848 d09468 f0bc88 fcd8a8 ffedcc");
  const grain = (x, y) => {
    const v = y * 0.8 + noise(x * 0.06, y * 0.12) * 6;
    return (Math.abs(((v % 3.3) + 3.3) % 3.3 - 1.65) < 0.34 ? -0.15 : 0.02) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.1;
  };
  const ease = k => k * k * (3 - 2 * k);
  function doll(cx, cy, rot, spread, bend) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const P = (x, y) => [cx + x * c - y * s, cy + x * s + y * c];
    const seg = (a, b, r0, r1, m, o) => cap(a[0], a[1], b[0], b[1], r0, r1, m, o);
    for (const k of [-1, 1]) {
      const hip = P(k * 6, 11), knee = P(k * (9 + spread * 7), 23 - bend * 5), foot = P(k * (8 + spread * 15 - bend * 2), 36 - bend * 8);
      part(null, () => {
        seg(hip, knee, 5.4, 4.4, blue);
        seg(knee, foot, 4.4, 3.6, blue);
        ell(foot[0], foot[1], 5.6, 5, wood, { sp: 1 });
        ell(knee[0], knee[1], 2.4, 2.4, wood, { sp: 1 });
      }, "#10102c");
    }
    part(null, () => {
      seg(P(0, -9), P(0, 9), 11, 10, red, { sp: 0.8 });
      const b0 = P(-9, 7), b1 = P(9, 7);
      line(b0[0], b0[1], b1[0], b1[1], "#fcd888", 3);
      for (const y of [-6, 0]) { const q = P(0, y); ell(q[0], q[1], 2, 2, "#fff0a0"); }
    }, "#2c040c");
    for (const k of [-1, 1]) {
      const sh = P(k * 9, -8), el = P(k * (19 - bend * 2), -7 - spread * 8 + bend * 5), hand = P(k * (24 - spread * 3), -15 - spread * 13 + bend * 14);
      part(null, () => {
        seg(sh, el, 4.4, 3.8, red);
        seg(el, hand, 3.8, 3.2, red);
        ell(hand[0], hand[1], 4.6, 4.6, face, { sp: 0.8 });
        ell(sh[0], sh[1], 2.4, 2.4, wood, { sp: 1 });
      }, "#2c040c");
    }
    const h = P(0, -22);
    part(null, () => {
      ell(h[0], h[1], 11.5, 11.5, face, { sp: 0.6, k: 0.08 });
      for (const k of [-1, 1]) {
        const e = P(k * 4.4, -22), ch = P(k * 6.6, -18);
        ell(e[0], e[1], 1.7, 2.1, "#2c1008");
        px(Math.round(e[0] - 1), Math.round(e[1] - 1), C("#ffffff"));
        ell(ch[0], ch[1], 2.2, 1.6, "#f88070");
      }
      curve([P(-4, -17.5), P(0, -15), P(4, -17.5)], "#8c2018", 1);
    }, "#3a140c");
    part(null, () => {
      const pts = [P(-11.5, -26), P(-7, -33), P(0, -36), P(7, -33), P(11.5, -26), P(4, -29), P(-4, -29)];
      poly(pts, red, { b: 3 });
      const tip = P(0, -40);
      ell(tip[0], tip[1], 3.6, 3.6, R("a87410 e8b020 ffd840 fff4a0"), { sp: 1 });
      const a = P(-9, -28), b = P(9, -28);
      curve([a, P(0, -31), b], "#fcd888", 2);
    }, "#2c040c");
  }
  function scene(t, w) {
    // 台を押す指の代わりの押し棒。押すと跳ね上がる
    const press = pulse(t, 3, 7, 10, 14) + pulse(t, 30, 33, 35, 39);
    let rot = 0, up = 0, spread = 0, bend = 0;
    if (t < 8) bend = ease(pulse(t, 0, 6, 7, 8));
    else if (t < 17) { const k = (t - 8) / 9; rot = PI * ease(k); up = Math.sin(k * PI) * 16; spread = ease(k); bend = 0; }
    else if (t < 32) { rot = PI + Math.sin((t - 17) / 15 * TAU) * 0.1; spread = 1 - pulse(t, 19, 23, 26, 30) * 0.8; }
    else if (t < 41) { const k = (t - 32) / 9; rot = PI + PI * ease(k); up = Math.sin(k * PI) * 16; spread = 1 - ease(k); }
    else { rot = 0; spread = Math.sin((t - 41) / 7 * PI) * 0.6; bend = Math.sin((t - 41) / 7 * PI) * 0.4; }
    const press2 = Math.min(1, press);
    const flipped = Math.max(0, -Math.cos(rot));
    const cy = Math.round(77 - up + bend * 7 + flipped * 6);
    part("posts", () => {
      for (const x of [34, 130]) {
        turn(x, 24, x, 127, [[0, 4], [5, 6], [9, 3.6], [96, 4.4], [103, 6.5]], wood, { tex: grain, sp: 0.8 });
        ell(x, 21, 6, 6, red, { sp: 1.4 });
      }
    }, "#261004");
    for (const k of [-1, 1]) {
      const c = Math.cos(rot), s = Math.sin(rot), hx = 82 + k * 24 * c - (-15) * s, hy = cy + k * 24 * s + (-15) * c;
      curve([[82 + k * 48, 28], [(82 + k * 48 + hx) / 2, (28 + hy) / 2 + 3 - up * 0.2], [hx, hy]], "#8c7458", 1);
    }
    doll(82, cy, rot, spread, bend);
    const d = Math.round(press2 * 4);
    part(null, () => {
      cap(82, 141 + d, 82, 148 + d, 8, 8, red);
      turn(82, 146 + d, 82, 154 + d, [[0, 13], [3, 14], [6, 12]], red, { sp: 1 });
    }, "#2c040c");
    part("base", () => {
      turn(82, 125, 82, 143, [[0, 56], [12, 56], [17, 52]], wood, { tex: grain, sp: 0.6 });
      ell(82, 125, 56, 8, wood, { tex: (x, y) => { const r = Math.hypot((x - 82) / 56, (y - 125) / 8) * 9 + noise(x * 0.1, y * 0.3); return r % 2 < 0.45 ? -0.16 : 0.04; }, k: 0.18 });
      curve([[27, 126], [50, 132], [82, 134], [114, 132], [137, 126]], "#fcd888", 1);
      for (let i = -4; i <= 4; i++) {
        const x = 82 + Math.sin(i * 0.3) * 54, y = 134 + Math.cos(i * 0.3) * 4;
        poly([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], i % 2 ? blue : red, { b: 2 });
      }
    }, "#261004");
    if (press2 > 0.4) {
      part(null, () => {
        for (const s of [-1, 1]) {
          line(82 + s * 19, 150, 82 + s * 29, 152, "#ffd840", 2);
          line(82 + s * 17, 155, 82 + s * 24, 158, "#ffd840", 2);
        }
      }, "#8a4a10");
    }
    if (t > 19 && t < 31) {
      spark(52, 52, 7 * pulse(t, 19, 22, 24, 28));
      spark(114, 62, 6 * pulse(t, 23, 26, 28, 31));
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return wooden_acrobat_toy_hi;
},
function(){
const kayak_double_paddle_hi = (() => {
  // 二枚羽のカヤックパドル　12fps・48コマ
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

  const orange = R("5c1404 8c2804 bc4406 e4660c fc8a18 ffb03c ffd478");
  const yellow = R("7a4a04 ac7406 d8a00c f4c818 ffe438 fff278 fffcc8");
  const carbon = R("14141e 24262f 3a3e4c 565c6e 7a8298 a8b0c0");
  const water = R("1c5c9c 2c84c4 48ace0 80d0f4 c0ecff ffffff");
  function scene(t, w) {
    const lv = Math.round(Math.sin(w) * 8), ang = -0.52 + lv / 8 * 0.25;
    const c = Math.cos(ang), s = Math.sin(ang), cx = 82, cy = 80, bob = Math.round(Math.sin(w * 2) * 2);
    const P = (u, v) => [cx + u * c * 0.87 - v * s * 0.87, cy + u * s * 0.87 + v * c * 0.87];
    const weave = (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.09 : -0.06);
    part("shaft" + lv, () => {
      const a = P(-40, 0), b = P(40, 0);
      cap(a[0], a[1], b[0], b[1], 3.8, 3.8, carbon, { tex: weave, sp: 1.2 });
      const l0 = P(-38, -1.8), l1 = P(38, -1.8);
      line(l0[0], l0[1], l1[0], l1[1], "#a8b0c0");
      for (const u of [-20, 20]) {
        const g0 = P(u - 8, 0), g1 = P(u + 8, 0);
        cap(g0[0], g0[1], g1[0], g1[1], 5.2, 5.2, R("14141e 2c2c38 444456 646478"), { tex: (x, y) => ((x * c + y * s) % 4 < 1 ? -0.3 : 0) });
      }
      ell(cx, cy, 5.6, 5.6, R("6a7288 a8b0c0 dce2ec ffffff"), { sp: 1 });
    }, "#08080e", 0, bob);
    for (const [k, m, edge] of [[-1, orange, "#3c0c02"], [1, yellow, "#4a2c02"]]) {
      part("blade" + k + lv, () => {
        const shape = [[32, -4], [41, -12], [52, -22], [68, -24], [77, -15], [78, 1], [73, 17], [60, 22], [47, 15], [38, 5], [32, 4]];
        const pts = spline(shape.concat([shape[0]]).map(([u, v]) => P(k * u, k * v)), 4);
        pts.pop();
        poly(pts, m, { b: 5, t: 0.66, gr: 0.3 });
        curve([P(k * 34, 0), P(k * 54, 0), P(k * 74, -k)], edge === "#3c0c02" ? "#8c2804" : "#ac7406", 3);
        curve([P(k * 36, -k * 2), P(k * 54, -k * 3), P(k * 72, -k * 4)], k < 0 ? "#ffd478" : "#fffcc8", 1);
        curve([P(k * 53, -k * 17), P(k * 68, -k * 19), P(k * 74, -k * 8)], "#ffffff", 2);
        for (const u of [60, 67]) {
          const a = P(k * u, k * 5), b = P(k * (u - 8), k * 17);
          line(a[0], a[1], b[0], b[1], "#ffffff", 2);
        }
        const f0 = P(k * 32, 0), f1 = P(k * 42, 0);
        cap(f0[0], f0[1], f1[0], f1[1], 5.4, 4, carbon, { sp: 1 });
      }, edge, 0, bob);
    }
    // しぶき（下がっている側のブレード）
    for (const k of [-1, 1]) {
      const dip = k * Math.sin(w);
      if (dip < 0.2) continue;
      const a0 = -0.52 + k * 0.27;
      const tx = 82 + Math.cos(a0) * 56 * k, ty = 80 + Math.sin(a0) * 56 * k;
      const ph = k > 0 ? t / 24 : (t - 24) / 24;
      const power = Math.sin(Math.max(0, Math.min(1, ph)) * PI);
      part(null, () => {
        const yb = Math.min(142, ty + 25);
        tube([[tx - 24 * power, yb + 2], [tx - 8, yb + 5], [tx + 6, yb + 4], [tx + 20 * power, yb]], 1.5 + power * 2.5, 1.5, water, { k: 0.1 });
        for (let i = 0; i < 9; i++) {
          const dir = (i - 4) / 4, q = Math.min(1, ph * 1.1 + hash(i, 40) * 0.2);
          const x = tx + dir * (8 + q * 16), y = yb - Math.sin(q * PI) * (16 + hash(i, 41) * 18);
          const r = (1 - q * 0.6) * (1.6 + hash(i, 42) * 2.2) * power + 0.6;
          cap(x, y, x - dir * 2.5, y + 4 * power, r, 0.5, water, { k: 0.18 });
          if (r > 2) px(Math.round(x - 1), Math.round(y - 1), C("#ffffff"));
        }
      }, "#0c3c70");
    }
    spark(P(68, -10)[0], P(68, -10)[1], 8 * pulse(t, 33, 36, 39, 44));
    spark(P(-68, 10)[0], P(-68, 10)[1], 8 * pulse(t, 9, 12, 15, 20), "#ffd0a0", "#8a3408");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return kayak_double_paddle_hi;
},
function(){
const ceramic_owl_planter_hi = (() => {
  // フクロウ形の陶器鉢飾り　12fps・48コマ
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

  const china = R("5a5480 857ea4 b0aac4 d4d0de ebe8ec fbf9f4 ffffff");
  const cobalt = R("0c1650 14287c 2044a8 3468cc 5c94e4 98c0f4");
  const leaf = R("12342c 1e5438 30784a 4c9c58 78c068 aee07c e4f8a8");
  const gold = R("8c4c08 c07c10 eaac20 ffd444 fff090");
  const inBody = (x, y) => ((x - 82) / 46) ** 2 + ((y - 99) / 46) ** 2 < 0.93;
  function scallop(x, y, r) {
    if (!inBody(x, y)) return;
    curve([[x - r, y - 2], [x - r * 0.6, y + r * 0.55], [x, y + r * 0.8], [x + r * 0.6, y + r * 0.55], [x + r, y - 2]], "#2044a8", 2);
    curve([[x - r * 0.4, y], [x, y + r * 0.3], [x + r * 0.4, y]], "#5c94e4", 1);
  }
  function rosette(cx, cy) {
    const petals = [[-32, -5, 8], [32, -5, 8], [-25, -20, 8.5], [25, -20, 8.5], [-12, -29, 8], [12, -29, 8], [0, -34, 7]];
    for (const [dx, dy, r] of petals) {
      part(null, () => {
        tube([[cx + dx * 0.15, cy + 2], [cx + dx * 0.65, cy + dy * 0.5], [cx + dx, cy + dy]], r, 1.2, leaf, { sp: 0.6 });
        line(cx + dx * 0.4, cy + dy * 0.3, cx + dx * 0.88, cy + dy * 0.86, "#aee07c");
        px(Math.round(cx + dx), Math.round(cy + dy), C("#f46878"));
        px(Math.round(cx + dx * 0.96), Math.round(cy + dy * 0.96), C("#f46878"));
      }, "#0a2420");
    }
    for (const [dx, dy, r] of [[-14, -12, 8], [14, -12, 8], [-6, -20, 7], [7, -19, 7], [0, -9, 8]]) {
      part(null, () => {
        tube([[cx + dx * 0.2, cy + 3], [cx + dx, cy + dy], [cx + dx * 1.15, cy + dy - 8]], r, 1.2, leaf, { k: 0.14 });
        line(cx + dx - 2, cy + dy - 2, cx + dx * 1.12, cy + dy - 6, "#e4f8a8");
      }, "#0a2420");
    }
  }
  function scene(t, w) {
    const sway = Math.round(Math.sin(w) * 2);
    const plant = layer("rosette", () => rosette(82, 48));
    part("tufts", () => {
      for (const s of [-1, 1]) {
        poly([[82 + s * 14, 62], [82 + s * 48, 38], [82 + s * 45, 58], [82 + s * 42, 76]], cobalt, { b: 4 });
        curve([[82 + s * 24, 62], [82 + s * 38, 50], [82 + s * 45, 42]], "#98c0f4", 2);
      }
    }, "#10103c");
    const lean = Math.round(sway * 0.6);
    for (let i = 0; i < 70 * N; i++) if (plant[i]) g[i + lean] = plant[i];
    part("body", () => {
      ell(82, 99, 47, 47, china, { sp: 1, k: 0.04 });
      ell(82, 77, 42, 26, china, { sp: 0.8, k: 0.06, clip: (x, y) => y < 92 });
      // 胸の羽模様
      for (let row = 0; row < 4; row++) {
        const n = 5 - (row > 2 ? 2 : 0);
        for (let i = 0; i < n; i++) scallop(82 + (i - (n - 1) / 2) * 13, 108 + row * 8.5, 6);
      }
      // 翼
      for (const s of [-1, 1]) {
        tube([[82 + s * 38, 86], [82 + s * 43, 108], [82 + s * 33, 128]], 9, 3, cobalt, { sp: 1 });
        for (let k = 0; k < 4; k++) curve([[82 + s * 33, 94 + k * 8], [82 + s * 40, 99 + k * 8], [82 + s * 46, 95 + k * 8]], "#98c0f4", 1);
      }
      curve([[46, 80], [42, 94], [42, 108]], "#ffffff", 2);
      // 植え込みの口
      ell(82, 55, 31, 7, china, { k: 0.14 });
      ell(82, 55.5, 26, 4.5, R("1c0c08 341c10 50301c"));
      curve([[54, 58], [68, 63], [82, 64], [96, 63], [110, 58]], "#2044a8", 2);
    }, "#201848");
    for (const [dx, dy] of [[-18, 0], [-7, 2], [8, 1], [19, 0]]) {
      part("lf" + dx, () => tube([[82 + dx * 0.7, 56], [82 + dx, 50 + dy], [82 + dx * 1.3, 43 + dy]], 5.5, 1, leaf, { k: 0.1 }), "#0a2420", sway * 0.3, 0);
    }
    const shut = t === 29 || t === 30 || t === 31;
    part("eyes" + shut, () => {
      for (const s of [-1, 1]) {
        const x = 82 + s * 19, y = 82;
        ell(x, y, 18, 18, cobalt, { k: 0.06, sp: 0.6 });
        for (let k = 0; k < 14; k++) {
          const a = k / 14 * TAU;
          line(x + Math.cos(a) * 14, y + Math.sin(a) * 14, x + Math.cos(a) * 16.5, y + Math.sin(a) * 16.5, "#98c0f4");
        }
        ell(x, y, 13, 13, china, { k: 0.2 });
        if (shut) curve([[x - 8, y], [x, y + 5], [x + 8, y]], "#0c1650", 3);
        else {
          ell(x, y, 9, 9, gold, { sp: 0.8 });
          ell(x, y, 6, 6.5, "#10102c");
          ell(x - 2.5, y - 3, 2.6, 2.6, "#ffffff");
          ell(x + 3, y + 3, 1.2, 1.2, "#c8dcff");
        }
      }
    }, "#10103c");
    part("beak", () => {
      poly([[75, 92], [82, 89], [89, 92], [82, 106]], gold, { b: 4 });
      line(79, 94, 85, 94, "#c07c10");
    }, "#4a2404");
    part("feet", () => {
      for (const s of [-1, 1]) {
        for (const k of [-6, 0, 6]) cap(82 + s * 17, 142, 82 + s * 17 + k, 148, 3.6, 3, gold, { sp: 1 });
      }
    }, "#4a2404");
    for (const s of [-1, 1]) ell(82 + s * 32, 100, 5, 3, "#f4b0c0");
    const g1 = pulse(t, 10, 14, 17, 23);
    spark(59, 76, 9 * g1, "#c8dcff", "#2c4890");
    spark(97, 76, 9 * g1, "#c8dcff", "#2c4890");
    spark(132, 40, 7 * pulse(t, 34, 38, 40, 46));
    spark(30, 108, 6 * pulse(t, 40, 43, 44, 47), "#c8dcff", "#2c4890");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return ceramic_owl_planter_hi;
},
function(){
const wooden_clapper_blocks_hi = (() => {
  // 音程の違う二連ウッドブロック　12fps・48コマ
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

  const woodA = R("3c1408 66260c 923c12 bc581a dc7a28 f09e40 fcc46c");
  const woodB = R("50280c 7c4414 a8641c cc8828 e8aa3c f8ca60 ffe694");
  const steel = R("262a40 454e6a 6a7690 96a2b8 c0cad8 e6ecf4");
  const rings = (cx, cy) => (x, y) => {
    const v = (y - cy) * 0.8 + noise(x * 0.05, y * 0.1) * 7 + ((x - cx) / 14) ** 2;
    return (Math.abs(((v % 3.6) + 3.6) % 3.6 - 1.8) < 0.38 ? -0.16 : 0.02) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.1;
  };
  function block(cx, cy, hw, hh, m) {
    poly([[cx - hw, cy - hh + 5], [cx - hw + 7, cy - hh - 3], [cx + hw + 3, cy - hh - 3], [cx + hw - 4, cy - hh + 5]], m, { t: 0.82, b: 2, tex: rings(cx, cy) });
    turn(cx - hw, cy + 3, cx + hw - 4, cy + 3, [[0, hh - 2], [3, hh], [hw * 2 - 7, hh], [hw * 2 - 4, hh - 2]], m, { tex: rings(cx, cy), sp: 0.9 });
    ell(cx + hw - 3, cy + 2, 6.5, hh - 1, m, { k: -0.12, tex: (x, y) => (Math.hypot((x - cx - hw + 3) * 2.4, y - cy - 2) % 4 < 1.2 ? -0.18 : 0.04) });
    // 響き穴の切れ込み
    cap(cx - hw + 7, cy + 4, cx + hw - 13, cy + 4, 3.2, 3.2, "#200804");
    line(cx - hw + 7, cy + 8, cx + hw - 13, cy + 8, "#fcc46c");
    line(cx - hw + 3, cy - hh + 6, cx + hw - 9, cy - hh + 6, "#ffe694", 2);
  }
  function mallet(hx, hy, bx, by) {
    const id = hx + "_" + hy + "_" + by;
    part("stick" + id, () => {
      cap(bx, by, hx, hy, 2.6, 2.2, woodB, { sp: 0.8 });
      ell(bx, by, 4, 4, R("4c0814 ae1a24 f45c3c ff9060"));
    }, "#2c1404");
    part("head" + id, () => {
      ell(hx, hy, 9, 9, R("4c0814 7c0e1c ae1a24 d8302c f45c3c ff9060"), { sp: 1.4 });
      curve([[hx - 8, hy + 2], [hx, hy + 4], [hx + 8, hy + 2]], "#fcd888", 2);
    }, "#2c040c");
  }
  function ringFx(cx, cy, k) {
    if (k < 0 || k > 8) return;
    const r = 7 + k * 3;
    part("ring" + cx + "_" + k, () => {
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * TAU;
        if (Math.sin(a) > 0.3 || (k > 5 && i % 2)) continue;
        const b = a + TAU / 40;
        line(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, cx + Math.cos(b) * r, cy + Math.sin(b) * r * 0.8, k < 4 ? "#9cecff" : "#48b4f4", k < 5 ? 3 : 2);
      }
      if (k < 4) for (const a of [-2.5, -1.57, -0.65]) line(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5), cx + Math.cos(a) * (r + 11), cy + Math.sin(a) * (r + 11), "#9cecff", 2);
    }, "#14509c");
  }
  function scene(t, w) {
    // 左は0コマ目、右は24コマ目で打つ
    const hit = [t % 48, (t + 24) % 48];
    const jolt = hit.map(k => (k < 6 ? [3, -2, 2, -1, 1, 0][k] : 0));
    part("stand", () => {
      turn(82, 108, 82, 142, [[0, 5], [28, 5], [34, 9]], steel, { sp: 1.2 });
      turn(82, 138, 82, 150, [[0, 10], [5, 34], [10, 36]], steel, { sp: 1 });
      cap(30, 118, 134, 118, 4, 4, steel, { sp: 1.2 });
      for (const x of [46, 116]) cap(x, 106, x, 118, 3, 3, steel, { sp: 1 });
      ell(82, 118, 7, 7, steel, { sp: 1 });
      px(82, 118, C("#262a40"));
      line(56, 147, 80, 148, "#e6ecf4");
    }, "#181a30");
    part("blockL", () => block(46, 93, 32, 17, woodA), "#260a04", 0, jolt[0]);
    part("blockR", () => block(118, 97, 24, 13, woodB), "#2c1404", 0, jolt[1]);
    // 持ち手の根元を軸に、ばちの頭が弧を描いて振れる
    const grips = [[13, 62, 0.1, -1.05], [151, 68, PI - 0.18, PI + 1.0]];
    grips.forEach(([bx, by, down, up], i) => {
      const k = hit[i];
      // 打った直後は接地、その後振り上げて次の打撃へ戻る
      const lift = k < 2 ? 0 : k < 14 ? (k - 2) / 12 : k < 42 ? 1 : (48 - k) / 6;
      const e = Math.round(lift * lift * (3 - 2 * lift) * 10) / 10;
      const a = down + (up - down) * e;
      mallet(Math.round(bx + Math.cos(a) * 36), Math.round(by + Math.sin(a) * 36), bx, by);
    });
    ringFx(46, 72, hit[0]);
    ringFx(118, 80, hit[1]);
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return wooden_clapper_blocks_hi;
},
function(){
const polished_tiger_eye_hi = (() => {
  // 縞模様の虎目石原石　12fps・48コマ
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

  const gem = R("1c0a08 34140a 56240a 7e3c0a a85a0c d07e10 eca41c fccc38 ffe874 fffcc8");
  // 外周の角(O)と内側の角(I)で研磨面を作る
  const O = [[18, 88], [24, 54], [52, 40], [70, 22], [112, 28], [138, 48], [150, 84], [138, 122], [108, 136], [88, 146], [48, 138], [24, 116]];
  const I = [[50, 64], [96, 50], [120, 82], [96, 112], [52, 106]];
  const facets = [
    { p: [I[0], I[1], I[2], I[3], I[4]], l: 0.5, s: 0 },
    { p: [O[0], O[1], O[2], I[0]], l: 0.62, s: 3 },
    { p: [O[2], O[3], I[1], I[0]], l: 0.74, s: -4 },
    { p: [O[3], O[4], I[1]], l: 0.66, s: 5 },
    { p: [O[4], O[5], O[6], I[2], I[1]], l: 0.4, s: -6 },
    { p: [O[6], O[7], I[3], I[2]], l: 0.24, s: 4 },
    { p: [O[7], O[8], O[9], I[3]], l: 0.18, s: -3 },
    { p: [O[9], O[10], I[4], I[3]], l: 0.3, s: 6 },
    { p: [O[10], O[11], O[0], I[0], I[4]], l: 0.42, s: -5 }
  ];
  let base = null;
  function build() {
    const list = [];
    for (const f of facets) {
      const body = [];
      layer("mask" + list.length + f.s, () => poly(f.p, "#56240a", { clip: (x, y) => { body.push([x, y]); return true; } }));
      for (const [x, y] of body) {
        const warp = noise(x * 0.04, y * 0.05) * 20 + noise(x * 0.12, y * 0.1) * 6;
        const band = y + (x - 82) * 0.22 + warp + Math.sin(x * 0.05) * 6 + f.s;
        const v = Math.sin(band * 0.31) * 0.62 + Math.sin(band * 0.77 + 1.7) * 0.38;
        const silk = (noise(x * 0.9 - y * 0.18, y * 0.09) - 0.5) * 0.24;
        const val = f.l * 0.66 + (v > 0.25 ? 0.24 : v > -0.15 ? 0.04 : -0.22) + silk + 0.05 + (x + y < 150 ? 0.04 : -0.02);
        list.push([x, y, val, v > -0.15 ? 0.6 : 0.22, x + (y - 83) * 0.34 + (noise(x * 0.5, y * 0.1) - 0.5) * 9 + f.s]);
      }
    }
    return list;
  }
  function scene(t, w) {
    const sx = 82 + Math.sin(w) * 46;
    if (!base) base = build();
    part(null, () => {
      // 横に滑る光の帯
      for (let i = 0; i < base.length; i++) {
        const [x, y, v, wide, at] = base[i], dist = Math.abs(at - sx);
        px(x, y, tone(gem, dist < 24 ? v + (1 - dist / 24) ** 1.4 * wide : v, x, y));
      }
      // 研磨面の稜線
      for (const [a, b] of [[I[0], I[1]], [I[1], I[2]], [I[4], I[0]], [O[2], I[0]], [O[3], I[1]], [O[4], I[1]], [O[0], I[0]]]) line(a[0], a[1], b[0], b[1], "#fccc38");
      for (const [a, b] of [[I[2], I[3]], [I[3], I[4]], [O[6], I[2]], [O[7], I[3]], [O[9], I[3]], [O[10], I[4]]]) line(a[0], a[1], b[0], b[1], "#34140a");
      line(O[1][0] + 3, O[1][1], O[2][0], O[2][1] + 3, "#fffcc8", 3);
      line(O[2][0] + 2, O[2][1], O[3][0], O[3][1] + 3, "#fffcc8", 2);
      line(O[3][0] + 2, O[3][1] + 2, O[4][0] - 3, O[4][1] + 2, "#ffe874", 2);
      line(I[0][0] + 3, I[0][1] + 1, I[0][0] + 20, I[0][1] - 5, "#ffffff", 2);
    }, "#140606");
    spark(sx - 8, 50, 12 * pulse(t, 7, 12, 15, 21));
    spark(sx + 10, 108, 8 * pulse(t, 30, 35, 37, 43));
    spark(142, 38, 7 * pulse(t, 17, 21, 23, 29));
    spark(24, 134, 6 * pulse(t, 38, 41, 43, 47));
    // 足元の小さなかけら
    part("chips", () => {
      poly([[18, 138], [29, 130], [39, 140], [33, 148], [21, 146]], gem, { t: 0.6, b: 5, bk: 0.4 });
      poly([[126, 141], [136, 133], [145, 142], [135, 149]], gem, { t: 0.5, b: 4, bk: 0.4 });
      line(23, 137, 29, 133, "#fffcc8");
    }, "#140606");
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return polished_tiger_eye_hi;
},
function(){
const bamboo_soap_dish_hi = (() => {
  // すのこ型の竹製石けん置き　12fps・48コマ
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

  const bamboo = R("4a300c 705014 9c781e c4a02c e0c244 f4dc6c fff0a4");
  const soap = R("8c3460 b85480 dc7898 f49cb0 ffbcc8 ffd8dc fff0f0");
  const fiber = (x, y) => (noise(x * 0.07, y * 1.1) - 0.5) * 0.26 + (hash(x, y) > 0.95 ? -0.16 : 0);
  function bubble(px0, py0, radius) {
    if (radius < 1.5) return;
    const r = Math.round(radius), x = 82, y = 82;
    part("bb" + r, () => {
      ell(x, y, r, r, "#cfeaff");
      ell(x, y, r * 0.74, r * 0.74, "#eef8ff");
      ell(x + r * 0.16, y + r * 0.2, r * 0.56, r * 0.52, "#ffffff");
      if (r > 4) {
        curve([[x - r * 0.62, y], [x - r * 0.45, y - r * 0.45], [x, y - r * 0.62]], "#ffffff", 2);
        curve([[x + r * 0.2, y + r * 0.68], [x + r * 0.55, y + r * 0.5], [x + r * 0.72, y + r * 0.1]], "#f8c0e8", 1);
        px(Math.round(x + r * 0.3), Math.round(y - r * 0.3), C("#90c8f4"));
      }
    }, "#4c6cac", px0 - 82, py0 - 82);
  }
  function scene(t, w) {
    part("tray", () => {
      poly([[34, 101], [142, 101], [154, 130], [10, 130]], bamboo, { t: 0.22, gr: 0.1, b: 2 });
      for (let i = 0; i < 6; i++) {
        const tx = 34 + i * 18.6, bx = 11 + i * 24.4;
        poly([[tx, 100], [tx + 13, 100], [bx + 18, 130], [bx, 130]], bamboo, { tex: (x, y) => (noise((x - tx + (y - 100) * ((tx - bx) / 30)) * 0.9, y * 0.06) - 0.5) * 0.3, b: 3, t: 0.68 });
        poly([[bx, 130], [bx + 18, 130], [bx + 18, 137], [bx, 137]], bamboo, { t: 0.44, b: 2 });
        ell(bx + 9, 133.5, 5, 2.4, bamboo, { k: 0.1, tex: (x, y) => (hash(x, y) > 0.6 ? -0.3 : 0) });
        line(tx + 3 - i * 0.6, 108, tx + 10 - i * 0.6, 108, "#9c781e", 2);
        line(tx + 3 - i * 0.6, 106, tx + 10 - i * 0.6, 106, "#fff0a4");
      }
      for (const x of [14, 136]) poly([[x, 137], [x + 16, 137], [x + 15, 148], [x + 1, 148]], bamboo, { t: 0.36, b: 3, tex: fiber });
      cap(36, 141, 134, 141, 3, 3, bamboo, { tex: fiber, k: -0.2 });
    }, "#2c1c04");
    const bounce = Math.round(Math.sin(w * 2) * 0.8), sq = 0;
    part("soap", () => {
      const pts = spline([[38, 97], [42, 80], [58, 71 - sq], [84, 68 - sq], [110, 71 - sq], [124, 82], [127, 98], [120, 112], [102, 118], [62, 118], [46, 112], [38, 97]], 6);
      pts.pop();
      poly(pts, soap, { t: 0.5, gr: 0.4, b: 13, bk: 0.34 });
      ell(82, 87 - sq, 36, 14, soap, { k: 0.1 });
      curve([[52, 89], [62, 80], [82, 76], [102, 79], [112, 87]], "#ffd8dc", 1);
      // 刻印の花
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * TAU - PI / 2;
        ell(83 + Math.cos(a) * 7, 90 + Math.sin(a) * 3.8, 4.6, 2.8, "#dc7898", { a: a * 0.5 });
        ell(82 + Math.cos(a) * 7, 89 + Math.sin(a) * 3.8, 3.6, 2, "#ffbcc8", { a: a * 0.5 });
      }
      ell(82.5, 89.5, 2.4, 1.6, "#fff0f0");
      curve([[47, 90], [52, 80], [64, 75]], "#fff0f0", 4);
      line(70, 73, 76, 72, "#ffffff", 3);
      curve([[50, 109], [66, 114], [92, 115]], "#ffbcc8", 2);
    }, "#54143c", 0, bounce);
    // 石けんの根元の泡
    for (const [x, y, r, p] of [[43, 110, 7, 0], [53, 116, 5, 2], [34, 116, 4.5, 4], [117, 113, 6.5, 1], [126, 107, 4, 3]]) bubble(x, y, r + Math.sin(w * 3 + p) * 0.8);
    // 浮かぶシャボン
    const list = [[60, 0, 12], [104, 0.34, 10], [84, 0.62, 8], [46, 0.8, 7], [118, 0.14, 6]];
    for (const [x, off, size] of list) {
      const ph = (t / 48 + off) % 1;
      const y = 76 - ph * 58, xx = x + Math.sin(ph * TAU + off * 9) * 6;
      if (ph < 0.9) bubble(xx, y, size * Math.min(1, 0.25 + ph * 2));
      else spark(xx, y, 8 - (ph - 0.9) * 40, "#cfeaff", "#4c6cac");
    }
  }

  return function(frame = 0) {
    return render(frame);
  };
})();
return bamboo_soap_dish_hi;
}
]);
