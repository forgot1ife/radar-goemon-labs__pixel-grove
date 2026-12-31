window.pixelBatch("8201-hi",[
function(){
const flame_lily_gloriosa_hi = (() => {
  // 赤黄の波打つ花弁が反り返る炎の百合　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const cx = 80, cy = 100;
  const red = mat(["#3f0520", "#740a28", "#ad1228", "#db2424", "#f4462a", "#ff7445"], { spec: 0.16, k: 0.5 });
  const orange = mat(["#7c1420", "#b4321c", "#e2591a", "#fb8419", "#ffa728", "#ffc648"], { line: "#4a0c22", k: 0.5 });
  const gold = mat(["#9a4a12", "#d07d12", "#f5ad1b", "#ffd12e", "#ffe862", "#fff6ad"], { line: "#5a2214", k: 0.45 });
  const green = mat(["#0d3522", "#17542a", "#26782f", "#439c35", "#71bf3e", "#a9dc58"], { spec: 0.2 });
  const stemM = mat(["#14351c", "#235a26", "#3d812e", "#62a636", "#92c94a"], { base: 0.55 });
  // [根元, 制御1, 制御2, 先端, 幅, 位相]
  const petals = [
    [[78, 98], [40, 100], [48, 48], [66, 18], 23, 0.4],
    [[84, 98], [116, 96], [120, 46], [96, 12], 23, 2.1],
    [[76, 102], [20, 114], [6, 68], [28, 30], 25, 3.6],
    [[86, 102], [144, 112], [158, 66], [132, 28], 25, 5.0],
    [[76, 106], [38, 134], [4, 112], [13, 74], 21, 1.3],
    [[88, 106], [126, 136], [160, 110], [149, 70], 21, 4.3]
  ];
  function petal(pt, pose) {
    const W = pt[4], ph = pt[5];
    const [a, b, c, d] = pt.slice(0, 4).map(q => [82 + (q[0] - 82) * 0.87, 86 + (q[1] - 86) * 0.92]);
    const s = Math.sin(pose / 16 * TAU + ph), c2 = Math.cos(pose / 16 * TAU + ph);
    const pts = bez(a, b, [c[0] + s * 1.6, c[1] + c2], [d[0] + s * 3.5, d[1] + c2 * 2], 40);
    const L = [], Rr = [], mid = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, p = pts[i], q = pts[Math.min(40, i + 1)], o = pts[Math.max(0, i - 1)];
      let nx = -(q[1] - o[1]), ny = q[0] - o[0];
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const wd = W * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.84 + 0.07)), 1.1) * (u > 0.9 ? (1 - u) * 10 : 1);
      const w1 = wd + Math.sin(u * 21 + ph + pose / 16 * TAU) * 2.4 * Math.sin(Math.PI * u);
      const w2 = wd + Math.sin(u * 19 + ph * 2 - pose / 16 * TAU) * 2.4 * Math.sin(Math.PI * u);
      L.push([p[0] + nx * w1, p[1] + ny * w1]);
      Rr.push([p[0] - nx * w2, p[1] - ny * w2]);
      mid.push(p);
    }
    const zone = (x, y) => {
      const q = Math.hypot(x - cx, (y - cy) * 0.95) + (noise(x * 0.16, y * 0.16) - 0.5) * 22;
      const b2 = q + (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.5;
      return b2 < 30 ? gold : b2 < 52 ? orange : red;
    };
    blit(bake(() => mpoly(L.concat(Rr.reverse())), zone, { R: 6 }));
    // 中脈と筋
    for (let i = 3; i < 33; i++) {
      const p = mid[i], q = mid[i + 1];
      const col = i < 14 ? rgb("#ffee80") : i < 24 ? rgb("#ffb238") : rgb("#ff6a3c");
      seg(p[0], p[1], q[0], q[1], col, 1);
      seg(p[0] + 1, p[1] + 1, q[0] + 1, q[1] + 1, i < 18 ? rgb("#d8661a") : rgb("#8a0c26"));
    }
    for (let i = 8; i < 30; i += 5) {
      const p = mid[i], e = i % 10 === 8 ? L[i + 5] : Rr[40 - i - 5];
      seg(p[0], p[1], p[0] + (e[0] - p[0]) * 0.6, p[1] + (e[1] - p[1]) * 0.6, i < 18 ? rgb("#e8701c") : rgb("#94102a"));
    }
  }
  function leaf(p0, p1, p2, p3, w) {
    const pts = bez(p0, p1, p2, p3, 30), A = [], B = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30, p = pts[i], q = pts[Math.min(30, i + 1)], o = pts[Math.max(0, i - 1)];
      let nx = -(q[1] - o[1]), ny = q[0] - o[0];
      const l = Math.hypot(nx, ny) || 1;
      const wd = w * Math.pow(Math.sin(Math.PI * (u * 0.93 + 0.04)), 0.9) / l;
      A.push([p[0] + nx * wd, p[1] + ny * wd]); B.push([p[0] - nx * wd, p[1] - ny * wd]);
    }
    part(() => mpoly(A.concat(B.reverse())), green, { R: 5 });
    path(pts.slice(2, 28), rgb("#b6e264"));
    for (let i = 6; i < 24; i += 4) {
      seg(pts[i][0], pts[i][1], (A[i + 3][0] + pts[i][0]) / 2, (A[i + 3][1] + pts[i][1]) / 2, rgb("#2f7a30"));
    }
  }
  const back = layer(() => {
    part(() => mtube(bez([82, 104], [86, 124], [72, 134], [76, 152]), 7, 6), stemM, { R: 3 });
    leaf([76, 140], [62, 126], [44, 130], [24, 146], 8);
    leaf([78, 134], [96, 118], [118, 130], [140, 144], 9);
    part(() => mtube(bez([140, 144], [153, 153], [152, 132], [143, 135]), 2.6, 1.4), stemM, { R: 2 });
  });
  function stamen(i, t) {
    const a = [-72, -46, -16, 16, 46, 72][i];
    const sh = Math.sin(t / 12 * TAU + i * 2.2) * 1.3, sv = Math.cos(t / 8 * TAU + i * 1.4) * 0.9;
    const end = [cx + a * 0.78 + sh, 130 - Math.abs(a) * 0.2 + sv + (i % 2) * 4];
    const pts = bez([cx + 2, cy + 2], [cx + a * 0.2, 126], [cx + a * 0.62, 143], end, 24);
    part(() => mtube(pts, 3, 2), gold, { R: 2 });
    part(() => moval(end[0], end[1] - 1, 5.2, 2.4, a * 0.012), mat(["#4a1608", "#86330c", "#bd5c12", "#e48a1c", "#ffc242"]), { R: 2.5 });
    dot(end[0] - 2, end[1] - 2, rgb("#ffe9a0"));
  }
  function render(t) {
    const pose = Math.floor(t / 3) % 16;
    over(back);
    over(memo(pose, () => {
      const keep = screen.slice();
      const b = layer(() => { for (const p of petals) petal(p, pose); });
      screen.set(keep);
      return b;
    }));
    for (const i of [0, 5, 1, 4, 2, 3]) stamen(i, t);
    part(() => moval(82, 101, 10, 12), green, { R: 7 });
    for (const dx of [-5, 0, 5]) seg(82 + dx * 0.4, 91, 82 + dx, 108, rgb("#2b6a2c"));
    disc(78, 95, 2, 2, rgb("#dcf59a"));
    const st = bez([82, 90], [80, 80], [88, 76], [85 + Math.sin(t / 24 * TAU) * 2, 68]);
    part(() => mtube(st, 3, 2), gold, { R: 2 });
    const e = st[st.length - 1];
    for (const d of [[-4, -3], [0, -5], [4, -3]]) {
      seg(e[0], e[1], e[0] + d[0], e[1] + d[1], rgb("#ffd84a"), 2);
      dot(e[0] + d[0], e[1] + d[1], rgb("#fff4b0"));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return flame_lily_gloriosa_hi;
},
function(){
const mon_chess_rook_golem_hi = (() => {
  // 石の城塔駒が立ち上がったミニ塔魔物　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const veins = (x, y) => {
    const v = Math.abs(noise(x * 0.055 + 9, y * 0.035) - 0.5 + (noise(x * 0.17, y * 0.17) - 0.5) * 0.22);
    return (v < 0.025 ? -0.19 : v < 0.05 ? -0.07 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.07;
  };
  const marble = mat(["#454062", "#6c6890", "#9795b6", "#bfbfd6", "#dddfec", "#f4f4f8", "#ffffff"], { tex: veins, spec: 0.22, base: 0.64, g: 0.34 });
  const shade = mat(["#2f2a48", "#4b466a", "#6f6b92", "#9593b4", "#bbbbd2"], { tex: veins });
  const socket = mat(["#0d0c20", "#1d1b38", "#302d52", "#47446c"], {});
  const eyeM = mat(["#062a66", "#0b4fae", "#1284e0", "#30bdf5", "#86e8ff", "#e6fdff"], { spec: 0.4, k: 0.5 });
  function column(x, y, w, h, m, r = 3) {
    const cxm = x + w / 2;
    part(() => mrect(x, y, w, h, r), (px, py) => m, { R: Math.min(w / 2, 14) });
  }
  const body = bake(() => mpoly([[57, 58], [107, 58], [105, 72], [101, 86], [104, 104], [110, 116], [54, 116], [60, 104], [63, 86], [59, 72]]), marble, { R: 20 });
  const base = [
    bake(() => mrect(48, 113, 68, 11, 4), marble, { R: 6 }),
    bake(() => mrect(53, 108, 58, 8, 3), marble, { R: 4 })
  ];
  const collar = [
    bake(() => mrect(50, 52, 64, 11, 4), marble, { R: 6 }),
    bake(() => mrect(55, 45, 54, 9, 3), shade, { R: 4 })
  ];
  const crownBack = bake(() => {
    mrect(58, 17, 12, 16, 2); mrect(94, 17, 12, 16, 2); mrect(75, 15, 14, 14, 2);
  }, shade, { R: 4 });
  const crown = bake(() => {
    mpoly([[47, 34], [117, 34], [113, 47], [51, 47]]);
    mrect(46, 21, 16, 18, 2); mrect(73, 24, 18, 15, 2); mrect(102, 21, 16, 18, 2);
  }, marble, { R: 7 });
  const eyeRing = bake(() => moval(82, 82, 19, 19), shade, { R: 6 });
  const eyeHole = bake(() => moval(82, 82, 15, 15), socket, { R: 6 });
  const arm = [-1, 1].map(s => ({
    shoulder: bake(() => moval(82 + s * 30, 74, 8, 9), shade, { R: 7 }),
    upper: bake(() => mtube([[82 + s * 33, 77], [82 + s * 46, 86], [82 + s * 49, 96]], 11, 9), marble, { R: 5 }),
    elbow: bake(() => moval(82 + s * 46, 86, 6, 6), shade, { R: 5 }),
    fist: bake(() => { mrect(82 + s * 51 - 11, 94, 22, 19, 7); moval(82 + s * 42, 101, 5, 5); }, marble, { R: 9 })
  }));
  const leg = [-1, 1].map(s => ({
    thigh: bake(() => mrect(82 + s * 18 - 8, 120, 16, 20, 5), shade, { R: 7 }),
    foot: bake(() => mpoly([[82 + s * 18 - 11, 137], [82 + s * 18 + 11, 137], [82 + s * 19 + 15, 151], [82 + s * 19 - 15, 151]]), marble, { R: 7 })
  }));
  function render(t) {
    const step = Math.sin(t / 24 * TAU);
    const liftL = Math.round(Math.max(0, step) * 7), liftR = Math.round(Math.max(0, -step) * 7);
    const bob = Math.round(-Math.abs(step) * 2.6) + 1;
    const rattle = t % 12 < 2 ? 2 : t % 12 < 4 ? -1 : 0;
    const shadow = rgb("#8f8fb0");
    for (let x = 40; x < 126; x += 2) if (x % 4 === 0 || (x > 52 && x < 112)) dot(x, 152, shadow);
    [liftL, liftR].forEach((l, i) => {
      blit(leg[i].thigh, 0, bob - 1);
      blit(leg[i].foot, 0, -l);
      const fx = 82 + (i ? 19 : -19);
      seg(fx - 9, 147 - l, fx + 9, 147 - l, rgb("#8583a8"));
    });
    base.forEach(s => blit(s, 0, bob));
    blit(body, 0, bob);
    for (let x = 63; x < 104; x += 13) seg(x, 106 + bob, x + 6, 106 + bob, rgb("#8d8bae"));
    seg(66, 63 + bob, 63, 76 + bob, rgb("#ffffff"), 2);
    collar.forEach(s => blit(s, 0, bob));
    blit(crownBack, rattle ? 1 : 0, bob + rattle);
    blit(crown, 0, bob + rattle);
    // 城壁の石組み
    const mortar = rgb("#8a88ac"), hi = rgb("#ffffff");
    for (const y of [40, 30]) seg(y === 40 ? 52 : 48, y + bob + rattle, y === 40 ? 112 : 60, y + bob + rattle, mortar);
    seg(104, 30 + bob + rattle, 115, 30 + bob + rattle, mortar);
    for (const x of [66, 82, 98]) seg(x, 40 + bob + rattle, x, 45 + bob + rattle, mortar);
    for (const x of [48, 75, 104]) seg(x, (x === 75 ? 26 : 23) + bob + rattle, x + 9, (x === 75 ? 26 : 23) + bob + rattle, hi);
    blit(eyeRing, 0, bob);
    blit(eyeHole, 0, bob);
    const blink = t >= 40 && t < 45 ? [0.55, 0.12, 0.08, 0.3, 0.7][t - 40] : 1;
    const look = Math.round(Math.sin(t / 48 * TAU) * 3);
    const glow = 0.5 + 0.5 * Math.sin(t / 16 * TAU);
    if (blink > 0.15) {
      part(() => moval(82 + look, 82 + bob, 11, Math.max(1, 11 * blink)), eyeM, { R: 9, line: glow > 0.5 ? "#35c8ff" : "#1a70d0" });
      disc(83 + look, 83 + bob, 4, 4 * blink, rgb("#06245c"));
      glint(78 + look, 78 + bob - (blink < 1 ? -3 : 0), 3);
      dot(86 + look, 87 + bob, rgb("#d8fbff"));
    } else {
      box(70, 82 + bob, 25, 2, rgb("#6ee0ff"));
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + t / 48 * TAU / 2;
      if (i % 2 === 0 || glow > 0.6) box(82 + Math.cos(a) * 17, 82 + bob + Math.sin(a) * 17, 2, 2, rgb(glow > 0.5 ? "#7fe4ff" : "#3a9fe0"));
    }
    [-1, 1].forEach((s, i) => {
      const sw = Math.round(step * s * 3.5);
      const a = arm[i];
      blit(a.upper, 0, bob + (sw >> 1));
      blit(a.elbow, 0, bob + (sw >> 1));
      blit(a.shoulder, 0, bob);
      blit(a.fist, 0, bob + sw);
      for (let k = 0; k < 3; k++) seg(82 + s * 51 - 6 + k * 6, 105 + bob + sw, 82 + s * 51 - 6 + k * 6, 110 + bob + sw, rgb("#7b78a0"));
    });
    for (const [l, fx] of [[liftL, 62], [liftR, 102]]) {
      if (l === 0 && t % 12 < 4) {
        for (const s of [-1, 1]) disc(fx + s * (17 + t % 12 * 2), 150 - (t % 12), 3 - (t % 12 >> 1), 2, rgb("#c4c4da"));
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_chess_rook_golem_hi;
},
function(){
const hospital_call_domelight_hi = (() => {
  // 廊下で赤白に灯る病室の呼出灯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const plate = mat(["#585a72", "#8a8ea4", "#b6bccb", "#d6dbe5", "#eceff4", "#fbfcfd"], { tex: TX.soft, base: 0.66, g: 0.34, spec: 0.1 });
  const chrome = mat(["#272a3e", "#4c5268", "#7a8298", "#aab3c4", "#d8dee8", "#ffffff"], { tex: TX.brush, spec: 0.4, shin: 10, k: 0.9 });
  const gasket = mat(["#14141f", "#26283a", "#3a3d52", "#575c74"], {});
  const WARM = ["#8a5a30", "#c18840", "#e8b458", "#ffd880", "#ffeeb8", "#fffbe6", "#ffffff"];
  const RED = ["#4a0414", "#86081c", "#c01020", "#ee2a2a", "#ff5a48", "#ff9a80", "#ffe0d0"];
  const domes = [];
  function domeAt(q) {
    return domes[q] || (domes[q] = bake(() => moval(82, 80, 39, 39),
      mat(WARM.map((c, i) => "#" + [16, 8, 0].map(sh => {
        const a = parseInt(c.slice(1), 16) >> sh & 255, b = parseInt(RED[i].slice(1), 16) >> sh & 255;
        return Math.round(a + (b - a) * q / 12).toString(16).padStart(2, "0");
      }).join("")), { base: 0.56, k: 0.6, spec: 0.3, shin: 20, g: 0.12 }), { R: 34 }));
  }
  const still = layer(() => {
    part(() => mrect(34, 16, 96, 132, 13), plate, { R: 7 });
    part(() => mrect(39, 21, 86, 122, 9), plate, { R: 3, line: "#a4aabb" });
    part(() => moval(82, 80, 50, 50), chrome, { R: 9 });
    part(() => moval(82, 80, 43, 43), gasket, { R: 4 });
    for (const [x, y] of [[47, 29], [117, 29], [47, 135], [117, 135]]) {
      part(() => moval(x, y, 5, 5), chrome, { R: 4 });
      seg(x - 2, y + 2, x + 2, y - 2, rgb("#3a3e55"), 2);
      dot(x - 2, y - 2, rgb("#ffffff"));
    }
    part(() => mrect(64, 133, 36, 9, 4), gasket, { R: 3 });
    for (let x = 69; x < 96; x += 5) box(x, 136, 2, 3, rgb("#8c93ab"));
    for (let y = 142; y < 146; y += 2) for (let x = 56; x < 108; x += 3) dot(x, y, rgb("#c0c6d4"));
  });
  function render(t) {
    const p = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
    const q = Math.round(p * 12);
    over(still);
    blit(domeAt(q));
    // ドーム内の光源と同心のリブ
    const core = mix(rgb("#fff3c4"), rgb("#ff6a50"), p), coreHi = mix(rgb("#ffffff"), rgb("#ffd0b8"), p);
    const rib = mix(rgb("#e2a94c"), rgb("#a80c1e"), p), ribHi = mix(rgb("#fff0bc"), rgb("#ff7a62"), p);
    for (const r of [29, 22]) {
      for (let a = 0; a < 260; a++) {
        const an = a / 260 * TAU, x = 82 + Math.cos(an) * r, y = 80 + Math.sin(an) * r;
        dot(x, y, rib);
        if (Math.sin(an + 0.8) > 0) dot(x, y + 1, ribHi);
      }
    }
    const br = 11 + Math.round(2 * Math.sin(t / 12 * TAU));
    for (let y = -br - 4; y <= br + 4; y++) for (let x = -br - 4; x <= br + 4; x++) {
      const d = Math.hypot(x, y), b = BAYER[((y + 80) & 3) * 4 + ((x + 82) & 3)] / 16;
      if (d < br * 0.55) dot(82 + x, 80 + y, coreHi);
      else if (d < br && b < 0.92) dot(82 + x, 80 + y, core);
      else if (d < br + 4 && b < (br + 4 - d) / 5) dot(82 + x, 80 + y, core);
    }
    // 表面の映り込み
    const white = rgb("#ffffff"), pale = mix(rgb("#fff8da"), rgb("#ffb4a0"), p);
    for (let a = 0; a <= 60; a++) {
      const an = 3.45 + a / 60 * 1.15;
      const x = 82 + Math.cos(an) * 33, y = 80 + Math.sin(an) * 33;
      box(x, y, a > 12 && a < 48 ? 3 : 2, a > 12 && a < 48 ? 3 : 2, white);
    }
    disc(60, 90, 2, 3, white);
    for (let a = 0; a <= 50; a++) {
      const an = 0.35 + a / 50 * 0.9;
      box(82 + Math.cos(an) * 34, 80 + Math.sin(an) * 34, 2, 2, pale);
    }
    glint(68, 66, 3 + Math.round(2 * pulse(t, 18, 14, 48)));
    // 合図の光線
    if (p > 0.45) {
      const len = Math.round((p - 0.45) * 26);
      const c = rgb("#ff3a42"), c2 = rgb("#ff8f86");
      for (const a of [-0.42, 0, 0.42, Math.PI - 0.42, Math.PI, Math.PI + 0.42]) {
        const x = Math.cos(a), y = Math.sin(a);
        seg(82 + x * 55, 80 + y * 55, 82 + x * (55 + len), 80 + y * (55 + len), c, 3);
        dot(82 + x * 56, 80 + y * 56 - 1, c2);
      }
      for (let a = 0; a < 200; a++) {
        const an = a / 200 * TAU;
        if (a % 3 === 0) dot(82 + Math.cos(an) * 47, 80 + Math.sin(an) * 47, c);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hospital_call_domelight_hi;
},
function(){
const funhouse_spinning_barrel_hi = (() => {
  // 中を歩く遊園地の回転樽遊具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const wood = mat(["#3a170f", "#63301a", "#8d4c24", "#b86f31", "#da9546", "#f2bd69"], { tex: TX.wood });
  const woodV = mat(["#3a170f", "#63301a", "#8d4c24", "#b86f31", "#da9546", "#f2bd69"], { tex: TX.woodV });
  const steel = mat(["#1c1b2c", "#383950", "#5d6078", "#8a8fa6", "#bcc2d2", "#f0f3f8"], { spec: 0.35, k: 0.85 });
  const paints = [
    ["#4a0618", "#801024", "#b31a2c", "#dc2e34", "#f4503f", "#ff7c5a", "#ffb08a"],
    ["#77708c", "#a29cb4", "#c8c2d2", "#e4dfe6", "#f5f1ee", "#fffdf8", "#ffffff"],
    ["#86420c", "#b86a10", "#dd9414", "#f8bc1e", "#ffd83a", "#ffec74", "#fff8c0"]
  ].map(c => mat(c).r);
  const X0 = 48, X1 = 137, CY = 74;
  const radius = x => 52 + 7 * Math.sin(Math.PI * clamp((x - X0) / (X1 - X0), 0, 1));
  // 胴の各画素の角度と明るさは初期化時に求めておく
  const body = [];
  const bodyShape = bake(() => {
    const top = [], bot = [];
    for (let x = X0; x <= X1; x += 3) { top.push([x, CY - radius(x)]); bot.unshift([x, CY + radius(x)]); }
    top.push([X1, CY - radius(X1)]);
    bot.unshift([X1, CY + radius(X1)]);
    mpoly(top.concat(bot));
    moval(X1, CY, 13, radius(X1));
  }, mat(["#2a0c16", "#6a2420"]), { R: 4 });
  for (let y = 0; y < bodyShape.h; y++) for (let x = 0; x < bodyShape.w; x++) {
    const X = x + bodyShape.x, Y = y + bodyShape.y;
    if (!mask[Y * N + X]) continue;
    const v = clamp((Y - CY) / radius(X), -1, 1), th = Math.asin(v);
    let l = 0.3 + 0.62 * Math.max(0, Math.cos(th + 0.55)) + Math.max(0, Math.cos((th + 0.55) * 4)) * (Math.abs(th + 0.55) < 0.3 ? 0.16 : 0);
    l += (noise(X * 0.08, Y * 0.7) - 0.5) * 0.09 - (X - X0) * 0.0009;
    body.push([Y * N + X, X, Y, th + (X - X0) * 0.0085, l]);
  }
  const step = TAU / 12;
  const mouth = [], inner = [];
  for (let y = CY - 46; y <= CY + 46; y++) for (let x = X0 - 19; x <= X0 + 19; x++) {
    const u = (x - X0) / 18.5, v = (y - CY) / 46.5;
    if (u * u + v * v > 1) continue;
    const bu = (x - X0 - 9) / 17, bv = v * 46.5 / 33;
    const depth = bu * bu + bv * bv;
    inner.push([y * N + x, x, y, Math.atan2(v, u), depth, Math.sqrt(u * u + v * v)]);
  }
  const back = layer(() => {
    part(() => mpoly([[30, 126], [146, 126], [154, 150], [22, 150]]), wood, { R: 5 });
    part(() => mrect(22, 146, 133, 8, 2), wood, { R: 3 });
    for (let x = 36; x < 146; x += 22) seg(x, 130, x - 3, 144, rgb("#63301a"));
  });
  const rim = bake(() => { moval(X0, CY, 25, 53.5); cut(() => moval(X0, CY, 18, 46)); }, woodV, { R: 4 });
  const hoops = [X0 + 14, X1 - 13].map(x => bake(() => {
    const L = [], Rr = [];
    for (let i = -16; i <= 16; i++) {
      const th = i / 16 * Math.PI / 2, r = radius(x) + 1.5;
      const bend = Math.cos(th) * 8;
      L.push([x + bend - 2, CY + Math.sin(th) * r]);
      Rr.unshift([x + bend + 3, CY + Math.sin(th) * r]);
    }
    mpoly(L.concat(Rr));
  }, steel, { R: 3 }));
  const wheels = [56, 128].map(x => bake(() => moval(x, 137, 13, 13), steel, { R: 5 }));
  const hubs = [56, 128].map(x => bake(() => moval(x, 137, 4, 4), wood, { R: 3 }));
  function kid(t) {
    const bob = Math.round(Math.abs(Math.sin(t / 12 * TAU)) * 2);
    const leg = Math.sin(t / 12 * TAU) * 5;
    const y = 94 - bob, x = 50;
    const pants = mat(["#141a44", "#243070", "#3a4ea0", "#5a76c8"]);
    const shirt = mat(["#0c3a66", "#12629c", "#1e90cc", "#4cc0ec", "#a4e8fc"]);
    const skin = mat(["#8a3c34", "#c06a50", "#e89a74", "#fcc49a", "#ffe2c0"]);
    part(() => mtube([[x, y + 9], [x - leg, 115]], 6, 5), pants, { R: 3 });
    part(() => mtube([[x + 2, y + 9], [x + 2 + leg, 115]], 6, 5), pants, { R: 3 });
    part(() => { moval(x - leg + 2, 116, 4, 2); }, woodV, { R: 2 });
    part(() => { moval(x + leg + 4, 116, 4, 2); }, woodV, { R: 2 });
    part(() => mrect(x - 6, y - 8, 13, 19, 5), shirt, { R: 6 });
    part(() => mtube([[x - 4, y - 5], [x - 11, y - 9 - leg * 0.7]], 5, 4), skin, { R: 2.5 });
    part(() => mtube([[x + 5, y - 5], [x + 13, y - 8 + leg * 0.7]], 5, 4), skin, { R: 2.5 });
    part(() => moval(x + 1, y - 17, 9, 9), skin, { R: 7 });
    part(() => { moval(x, y - 22, 10, 6); moval(x - 6, y - 17, 4, 6); }, mat(["#2a0e0a", "#521e10", "#843618", "#b45a26"], { tex: TX.fur }), { R: 4 });
    box(x + 3, y - 17, 2, 3, rgb("#22101c"));
    box(x + 8, y - 17, 2, 3, rgb("#22101c"));
    seg(x + 4, y - 12, x + 7, y - 12, rgb("#8a2030"));
  }
  function render(t) {
    const rot = t / 48 * TAU / 2;
    over(back);
    for (const w of wheels) blit(w);
    for (let i = 0; i < 2; i++) {
      const x = i ? 128 : 56;
      for (let k = 0; k < 4; k++) {
        const a = -t / 48 * TAU * 2 + k * TAU / 4;
        seg(x, 137, x + Math.cos(a) * 10, 137 + Math.sin(a) * 10, rgb("#2a2a40"), 2);
      }
      blit(hubs[i]);
    }
    over(bodyOnly(t, rot));
    hoops.forEach(h => blit(h));
    for (const x of [X0 + 14, X1 - 13]) {
      for (let k = 0; k < 6; k++) {
        const th = ((k * TAU / 12 + rot) % (TAU / 2)) - Math.PI / 2;
        const px = x + Math.cos(th) * 8, py = CY + Math.sin(th) * radius(x);
        box(px - 1, py - 1, 2, 2, rgb("#ffffff"));
        dot(px + 1, py + 1, rgb("#22202f"));
      }
    }
    for (const [i, x, y, a, depth, e] of inner) {
      let c;
      if (depth < 1) {
        c = depth < 0.55 ? rgb("#1a0a1c") : rgb("#2c1026");
      } else {
        const k = ((Math.floor((a + rot + (1 - e) * 0.9) / step) % 3) + 3) % 3;
        const l = 0.12 + e * 0.34 + (depth > 2.4 ? 0.06 : 0) + BAYER[(y & 3) * 4 + (x & 3)] / 90;
        c = paints[k][clamp(Math.floor(l * 12), 0, 12)];
      }
      screen[i] = c;
    }
    for (let x = X0 - 14; x < X0 + 16; x++) {
      const y = 117 - Math.round((x - X0) * (x - X0) / 110);
      box(x, y, 1, 4, rgb((x + (t >> 1)) % 7 === 0 ? "#4a1e12" : "#9a5a2a"));
      dot(x, y, rgb("#d89650"));
      dot(x, y + 4, rgb("#2a0e14"));
    }
    blit(rim);
    for (let k = 0; k < 12; k++) {
      const a = k * step + rot;
      box(X0 + Math.cos(a) * 21.5 - 1, CY + Math.sin(a) * 49.5 - 1, 3, 3, rgb("#5a2c18"));
      dot(X0 + Math.cos(a) * 21.5 - 1, CY + Math.sin(a) * 49.5 - 1, rgb("#ffd890"));
    }
    kid(t);
    // 回転を示す風切り線
    for (let k = 0; k < 3; k++) {
      const off = (t * 2 + k * 16) % 48;
      for (let i = 0; i < 10; i++) {
        const a = -1.1 + (off + i) / 38;
        if (a < 1.2) box(X1 + 11 + Math.cos(a) * 6, CY + Math.sin(a) * 52, 2, 2, rgb(i > 6 ? "#ff9a5a" : "#c8b4c8"));
      }
    }
  }
  function bodyOnly(t, rot) {
    return memo("b" + t % 24, () => {
      const keep = screen.slice();
      const buf = layer(() => {
        blit(bodyShape);
        for (const [i, x, y, a, l] of body) {
          const q = (a - rot) / step, k = ((Math.floor(q) % 3) + 3) % 3, f = q - Math.floor(q);
          let v = l + BAYER[(y & 3) * 4 + (x & 3)] / 200 - 0.04;
          if (f < 0.07) v -= 0.22; else if (f < 0.14) v += 0.08;
          screen[i] = paints[k][clamp(Math.floor(v * 12), 0, 12)];
        }
        seg(X1, CY - radius(X1), X1, CY - radius(X1), rgb("#2a0c16"));
      });
      screen.set(keep);
      return buf;
    });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return funhouse_spinning_barrel_hi;
},
function(){
const electric_herb_chopper_mini_hi = (() => {
  // 片手で押して刻む小型みじん切り機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const white = mat(["#565a78", "#868ca8", "#b4bbce", "#d6dce8", "#edf1f7", "#ffffff"], { spec: 0.3, shin: 14, base: 0.66, g: 0.3 });
  const mint = mat(["#0c4048", "#146660", "#229078", "#3cbc90", "#76ddb0", "#c4f6dc"], { spec: 0.35 });
  const steel = mat(["#2a2e44", "#50586e", "#808a9e", "#b2bccc", "#e0e6ee", "#ffffff"], { spec: 0.5, shin: 8, k: 0.9 });
  const glass = mat(["#3a6a8a", "#6a9cb8", "#94c2d6", "#b9dde8", "#d8eff4", "#f2fdff"], { base: 0.7, k: 0.4, line: "#1f3a5c" });
  const leafA = mat(["#0e3a18", "#1c6420", "#31902a", "#56b834", "#92da48"], {});
  const leafB = mat(["#1a4a14", "#3a7a1a", "#62a824", "#9ad036", "#d0ee70"], {});
  const cup = layer(() => {
    part(() => { mrect(40, 66, 84, 70, 15); }, glass, { R: 12 });
    part(() => moval(82, 130, 37, 7), mat(["#4a7a96", "#74a4bc", "#9ac6d8"]), { R: 4, line: "#4a7a96" });
  });
  const front = layer(() => {
    part(() => mrect(43, 134, 78, 14, 5), mint, { R: 7 });
    part(() => mrect(50, 145, 64, 8, 3), white, { R: 3 });
    seg(50, 138, 114, 138, rgb("#c4f6dc"));
    part(() => mrect(36, 60, 92, 11, 4), mint, { R: 5 });
    part(() => mrect(45, 44, 74, 19, 7), white, { R: 9 });
    for (let x = 56; x < 112; x += 5) seg(x, 66, x, 69, rgb("#146660"));
  });
  const head = bake(() => { mrect(54, 21, 56, 27, 13); }, white, { R: 14 });
  const button = bake(() => mrect(65, 11, 34, 15, 6), mint, { R: 7 });
  const leaves = [];
  for (let i = 0; i < 19; i++) {
    leaves.push({
      r: 8 + hash(i, 1) * 26, y: 82 + hash(i, 2) * 45, a: hash(i, 3) * TAU, sp: (hash(i, 4) > 0.5 ? 2 : 3),
      s: 2.8 + hash(i, 5) * 3, m: i % 2 ? leafA : leafB, spin: hash(i, 6) * TAU
    });
  }
  const chip = (lf, i, rot) => memo(i * 16 + rot, () => bake(() => {
    const a = rot / 8 * TAU, p = [];
    for (let k = 0; k < 8; k++) {
      const an = a + k * TAU / 8, r = lf.s * (k % 2 ? 0.55 : 1.15);
      p.push([50 + Math.cos(an) * r, 50 + Math.sin(an) * r * 0.75]);
    }
    mpoly(p);
  }, lf.m, { R: 3 }));
  function blade(a, y, len) {
    const c = Math.cos(a), s = Math.sin(a) * 0.3;
    const x = 82 + c * len, yy = y + s * len;
    part(() => mpoly([[82, y - 3], [82 + c * len * 0.55 + 2, y + s * len * 0.55 - 6], [x, yy - 1], [82 + c * len * 0.5 - 2, y + s * len * 0.5 + 3], [82, y + 4]]), steel, { R: 3 });
    seg(82 + c * 6, y + s * 6 + 1, x, yy - 1, rgb("#ffffff"));
  }
  function render(t) {
    over(cup);
    const press = t % 24 < 18 ? 3 : t % 24 < 20 ? 1 : t % 24 < 22 ? 0 : 2;
    const spin = t / 48 * TAU * 9;
    const items = leaves.map((lf, i) => {
      const a = lf.a + t / 48 * TAU * lf.sp;
      return { lf, i, x: 82 + Math.cos(a) * lf.r, y: lf.y + Math.sin(a) * lf.r * 0.26 + Math.sin(a * 2 + lf.spin) * 4, z: Math.sin(a) };
    });
    const drawLeaf = o => {
      const rot = (Math.floor(t / 3) + o.i) % 8;
      blit(chip(o.lf, o.i, rot), Math.round(o.x) - 50, Math.round(o.y) - 50);
      dot(o.x - 1, o.y - 1, rgb("#d4f48c"));
    };
    for (const o of items) if (o.z < 0) drawLeaf(o);
    // 回転の残像
    const trail = [rgb("#e8f8fc"), rgb("#ffffff")];
    [[100, 30], [112, 35], [123, 27]].forEach(([y, len], k) => {
      for (let i = 0; i < 40; i++) {
        const a = spin + k * TAU / 3 - i / 26;
        if (i % 3 !== 2) dot(82 + Math.cos(a) * len, y + Math.sin(a) * len * 0.3, trail[i < 14 ? 1 : 0]);
      }
    });
    part(() => mrect(78, 69, 9, 58, 2), steel, { R: 4 });
    [[100, 30], [112, 35], [123, 27]].forEach(([y, len], k) => {
      blade(spin + k * TAU / 3, y, len);
      part(() => mrect(76, y - 4, 13, 8, 3), steel, { R: 4 });
    });
    for (const o of items) if (o.z >= 0) drawLeaf(o);
    // ガラスの映り込み
    const w = rgb("#ffffff"), pale = rgb("#d4f4fc");
    box(46, 76, 3, 44, w);
    box(46, 124, 3, 4, w);
    box(51, 78, 1, 30, pale);
    box(115, 80, 2, 48, pale);
    seg(50, 129, 58, 133, w, 2);
    for (let x = 55; x < 110; x++) if (x % 9 < 6) dot(x, 74, pale);
    for (let k = 0; k < 3; k++) {
      box(108, 92 + k * 11, 6, 1, rgb("#2a5a80"));
      box(108, 93 + k * 11, 6, 1, w);
    }
    blit(head, 0, press);
    blit(button, 0, press * 2);
    over(front);
    box(62, 16 + press * 2, 20, 2, rgb("#c4f6dc"));
    box(62, 28 + press, 4, 8, w);
    part(() => moval(82, 37 + press, 6, 6), steel, { R: 5 });
    seg(82, 33 + press, 82, 36 + press, rgb("#229078"), 2);
    disc(82, 53, 4, 4, press > 1 ? rgb("#3cffb0") : rgb("#8aa0b0"));
    dot(80, 51, w);
    if (press > 1) {
      const k = t % 4 < 2 ? 0 : 2;
      for (const s of [-1, 1]) {
        seg(82 + s * (48 + k), 82, 82 + s * (51 + k), 94, rgb("#7a8cb0"), 2);
        seg(82 + s * (53 + k), 78, 82 + s * (57 + k), 98, rgb("#b0bcd4"), 2);
      }
    }
    glint(103, 33 + press, 2 + Math.round(pulse(t, 2, 12, 24) * 3));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_herb_chopper_mini_hi;
},
function(){
const porcelain_ink_mixing_tray_hi = (() => {
  // 滴を混ぜて調色する磁器の丸皿　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const china = mat(["#4c5484", "#7880ae", "#a8b0d2", "#ced5ea", "#e9edf7", "#fbfcff", "#ffffff"], { spec: 0.35, shin: 14, base: 0.68, g: 0.3 });
  const side = mat(["#343a68", "#565e92", "#828bb8", "#adb5d8", "#d4daee"], { spec: 0.3 });
  const INKS = [
    ["#08195c", "#0e31a0", "#1a58d8", "#3c8cf4", "#96ccff"],
    ["#8a5006", "#c48408", "#f0b814", "#ffdc34", "#fff6a0"],
    ["#4c0420", "#8c0a32", "#c81844", "#ee4464", "#ff9ca8"],
    ["#22084c", "#461688", "#7030bc", "#9c5ce0", "#d0a8fa"],
    ["#04384a", "#086478", "#1096a0", "#34c8c0", "#a0f0e0"]
  ].map(c => mat(c, { spec: 0.45, shin: 30, base: 0.55, k: 0.55, g: -0.3 }));
  const CX = 82, CY = 82, SY = 0.86;
  const centers = [0, 1, 2, 3, 4].map(i => {
    const a = -Math.PI / 2 + i * TAU / 5;
    return [CX + Math.cos(a) * 41, CY + Math.sin(a) * 41 * SY];
  });
  const flower = (dy, r) => () => {
    for (const [x, y] of centers) moval(x, y + dy, r, r * SY);
    moval(CX, CY + dy, 40, 40 * SY);
  };
  const tray = layer(() => {
    part(flower(11, 27), side, { R: 8 });
    part(flower(8, 27), side, { R: 8, line: "#8a92bc" });
    part(flower(0, 27), china, { R: 9 });
    // 花びら形の縁取り
    centers.forEach(([x, y]) => {
      for (let a = 0; a < 120; a++) {
        const an = a / 120 * TAU, px = x + Math.cos(an) * 22.5, py = y + Math.sin(an) * 22.5 * SY;
        if (Math.hypot(px - CX, (py - CY) / SY) > 47) dot(px, py, rgb("#3c64b8"));
      }
    });
    centers.forEach(([x, y], i) => {
      part(() => moval(x, y, 18, 18 * SY), side, { R: 5, line: "#6a72a0" });
      part(() => moval(x, y + 2, 15, 15 * SY - 1), INKS[i], { R: 12, line: INKS[i].line === 0 ? 0 : "#2a2450" });
    });
    part(() => moval(CX, CY, 21, 21 * SY), side, { R: 6, line: "#6a72a0" });
    part(() => moval(CX, CY + 2, 18, 18 * SY - 1), china, { R: 14, line: "#8a92bc" });
  });
  function drop(x, y, m, r) {
    part(() => mpoly([[x, y - r * 2.4], [x + r * 0.8, y - r * 0.6], [x - r * 0.8, y - r * 0.6]]), m, { R: 3 });
    part(() => { moval(x, y, r, r); mpoly([[x, y - r * 2], [x + r, y], [x - r, y]]); }, m, { R: r });
    dot(x - 2, y - 1, rgb("#ffffff"));
    dot(x - 2, y, rgb("#ffffff"));
  }
  const BLUE = ["#1446b8", "#2a78ea", "#6ab0ff"].map(rgb);
  const YEL = ["#e0a010", "#ffd428", "#fff08a"].map(rgb);
  const GRN = ["#08603c", "#149050", "#38c45c", "#8aec6c", "#e2ffb0"].map(rgb);
  function render(t) {
    over(tray);
    // 各色の光の揺れ
    centers.forEach(([x, y], i) => {
      const a = t / 48 * TAU + i * 1.25;
      const hx = x - 6 + Math.cos(a) * 2, hy = y - 4 + Math.sin(a) * 1.5;
      box(hx, hy, 4, 2, rgb("#ffffff"));
      dot(hx - 1, hy + 2, rgb("#ffffff"));
      for (let k = 0; k < 26; k++) {
        const an = 0.3 + k / 26 * 1.3;
        dot(x + Math.cos(an + Math.sin(a) * 0.3) * 11, y + 2 + Math.sin(an + Math.sin(a) * 0.3) * 8, INKS[i].r[7]);
      }
    });
    // 中央の混色：雫が落ちた後、渦を巻いて緑に光り、また澄む
    const grow = t < 12 ? 0 : t < 24 ? (t - 12) / 12 : t < 40 ? 1 : 1 - (t - 39) / 9;
    const green = clamp((t - 17) / 12, 0, 1);
    if (grow > 0.05) {
      const rx = 17 * grow, ry = 14 * grow;
      for (let y = -15; y <= 15; y++) for (let x = -18; x <= 18; x++) {
        const d = Math.hypot(x / rx, y / ry);
        if (d > 1) continue;
        const a = Math.atan2(y / ry, x / rx) + d * 4.2 - t * 0.26;
        const b = BAYER[((y + 40) & 3) * 4 + ((x + 40) & 3)] / 16;
        const s = Math.sin(a * 2);
        let c;
        if (b < green * 1.15 - Math.abs(s) * 0.25) {
          const l = 2.1 + Math.sin(a * 2 + 1.2) * 0.9 - (x / 18 + y / 14) * 0.7 + (d < 0.4 ? 1.2 : 0);
          c = GRN[clamp(Math.floor(l + b), 0, 4)];
        } else {
          c = (s > 0 ? BLUE : YEL)[clamp(Math.floor(1 - x / 20 - y / 20 + b), 0, 2)];
        }
        dot(CX + x, CY + 2 + y, c);
      }
      box(CX - 8 * grow, CY - 4, 4, 2, rgb("#ffffff"));
    }
    if (t < 14) {
      const u = t / 13;
      drop(Math.round(CX - 30 + 24 * u), Math.round(32 + 46 * u * u), INKS[0], 6);
      drop(Math.round(CX + 30 - 24 * u), Math.round(32 + 46 * u * u), INKS[1], 6);
    } else if (t > 41) {
      const u = (t - 41) / 7;
      drop(CX - 30, Math.round(26 + 6 * u), INKS[0], 2 + Math.round(u * 4));
      drop(CX + 30, Math.round(26 + 6 * u), INKS[1], 2 + Math.round(u * 4));
    }
    if (t >= 13 && t < 22) {
      const k = t - 13;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + 0.3;
        const x = CX + Math.cos(a) * (8 + k * 2.4), y = CY + Math.sin(a) * (4 + k) - Math.sin(k / 9 * Math.PI) * 10;
        disc(x, y, k < 5 ? 2 : 1, k < 5 ? 2 : 1, (i % 2 ? BLUE : YEL)[1]);
        dot(x - 1, y - 1, rgb("#ffffff"));
      }
    }
    if (t >= 24 && t < 42) {
      const s = Math.sin((t - 24) / 18 * Math.PI);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + t / 20;
        glint(CX + Math.cos(a) * 25, CY + Math.sin(a) * 20 - 3, Math.round(s * (i % 2 ? 3 : 5)), rgb("#f4ffd8"), rgb("#1c8a48"));
      }
    }
    glint(46, 66, Math.round(pulse(t, 6, 10, 48) * 5), rgb("#ffffff"), rgb("#7880ae"));
    glint(122, 112, Math.round(pulse(t, 30, 10, 48) * 5), rgb("#ffffff"), rgb("#7880ae"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return porcelain_ink_mixing_tray_hi;
},
function(){
const wooden_wall_plate_rack_hi = (() => {
  // 大皿を縦に飾る壁掛け皿飾り棚　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const cream = mat(["#5c3420", "#8e5a32", "#bd8a50", "#e0b676", "#f4d8a0", "#fdeec6", "#fffae8"], { tex: TX.wood, base: 0.66, g: 0.24 });
  const creamV = mat(["#5c3420", "#8e5a32", "#bd8a50", "#e0b676", "#f4d8a0", "#fdeec6", "#fffae8"], { tex: TX.woodV, base: 0.66 });
  const panel = mat(["#3e2014", "#643820", "#8c5430", "#b07444", "#cc945c"], { tex: TX.woodV, base: 0.52, g: 0.3 });
  const china = mat(["#525c8c", "#8690b8", "#bcc5df", "#e0e6f4", "#f6f8fe", "#ffffff"], { spec: 0.35, base: 0.7, g: 0.3 });
  const cobalt = mat(["#081450", "#102a86", "#1c48b8", "#3470dc", "#6aa2f4", "#b4d4ff"], { spec: 0.3, line: "#0a1448" });
  const brass = mat(["#4a2808", "#865410", "#be8a1c", "#eac038", "#ffe67c"], { spec: 0.4 });
  const PX = [46, 82, 118], PY = [52, 102];
  function plate(x, y, kind) {
    part(() => moval(x, y, 17, 18.5), china, { R: 7, line: "#1c2050" });
    part(() => { moval(x, y, 15.5, 17); cut(() => moval(x, y, 12, 13.5)); }, cobalt, { R: 2, line: 0 });
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      dot(x + Math.cos(a) * 13.8, y + Math.sin(a) * 15.3, rgb("#ffffff"));
    }
    const n = [5, 8, 6][kind % 3], r = [5.6, 6.6, 6][kind % 3], turnA = kind * 0.5;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU - Math.PI / 2 + turnA;
      part(() => moval(x + Math.cos(a) * r, y + Math.sin(a) * r * 1.05, kind % 3 === 1 ? 3.8 : 4.4, kind % 3 === 1 ? 1.8 : 3.4, a), cobalt, { R: 3, line: "#0a1448" });
      dot(x + Math.cos(a) * r, y + Math.sin(a) * r, rgb("#b4d4ff"));
    }
    part(() => moval(x, y, 3, 3), china, { R: 3, line: "#102a86" });
    disc(x, y, 1, 1, rgb(kind % 2 ? "#ffd84c" : "#1c48b8"));
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU - Math.PI / 2 + turnA;
      box(x + Math.cos(a) * 9.4, y + Math.sin(a) * 10.2, 2, 2, rgb("#3470dc"));
    }
    box(x - 11, y - 10, 2, 4, rgb("#ffffff"));
  }
  const rack = layer(() => {
    part(() => mrect(24, 28, 116, 108, 2), panel, { R: 3 });
    for (let x = 38; x < 140; x += 16) seg(x, 30, x, 134, rgb("#4a2a18"));
    // 冠飾り
    part(() => {
      mpoly(bez([20, 28], [40, 24], [52, 9], [82, 9]).concat(bez([82, 9], [112, 9], [124, 24], [144, 28])));
      mrect(18, 24, 129, 8, 2);
    }, cream, { R: 5 });
    path(bez([34, 24], [50, 21], [60, 13], [82, 13]).concat(bez([82, 13], [104, 13], [114, 21], [130, 24])), rgb("#b88248"));
    part(() => moval(82, 20, 5, 5), cobalt, { R: 4 });
    for (const s of [-1, 1]) {
      part(() => mtube(bez([82 + s * 9, 22], [82 + s * 16, 14], [82 + s * 24, 24], [82 + s * 30, 21]), 3, 1.5), panel, { R: 2 });
    }
    PY.forEach((y, j) => {
      PX.forEach((x, i) => plate(x, y, j * 3 + i + j));
      part(() => mrect(24, y + 9, 116, 6, 3), cream, { R: 3 });
      part(() => mrect(22, y + 18, 120, 8, 2), cream, { R: 3 });
      for (const x of PX) for (const d of [-13, 13]) box(x + d - 1, y + 16, 3, 2, rgb("#8e5a32"));
    });
    for (const x of [18, 136]) {
      part(() => mrect(x, 30, 11, 112, 4), creamV, { R: 5 });
      part(() => moval(x + 5, 144, 6, 6), cream, { R: 5 });
      for (const y of [36, 70, 120]) part(() => moval(x + 5, y, 3, 3), brass, { R: 3 });
    }
    part(() => mrect(27, 132, 110, 10, 2), cream, { R: 4 });
    for (const x of [46, 70, 94, 118]) {
      part(() => moval(x, 141, 3, 3), brass, { R: 3 });
      part(() => mtube([[x, 143], [x, 150], [x + 3, 152], [x + 6, 150], [x + 6, 148]], 2.6), brass, { R: 2 });
    }
  });
  function render(t) {
    over(rack);
    PY.forEach((y, j) => PX.forEach((x, i) => {
      const k = j * 3 + i;
      const u = ((t - k * 8) % 48 + 48) % 48;
      if (u < 12) {
        const off = -20 + u * 3.6;
        for (let yy = -17; yy <= 17; yy++) for (let xx = -16; xx <= 16; xx++) {
          if ((xx / 16) ** 2 + (yy / 17.5) ** 2 > 1) continue;
          const d = xx + yy * 0.6 - off;
          const c = screen[(y + yy) * N + x + xx];
          if (d >= -2 && d < 3) screen[(y + yy) * N + x + xx] = mix(c, rgb("#ffffff"), 0.75);
          else if (d >= -7 && d < -4) screen[(y + yy) * N + x + xx] = mix(c, rgb("#d8f0ff"), 0.6);
        }
        // 横棒は皿の手前
        box(x - 17, y + 10, 35, 1, rgb("#fffae8"));
        glint(x - 9, y - 11, Math.round(Math.sin(Math.PI * u / 12) * 6), rgb("#ffffff"), rgb("#1c48b8"));
      }
    }));
    glint(125, 17, Math.round(pulse(t, 20, 10, 48) * 4), rgb("#ffffff"), rgb("#8e5a32"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_wall_plate_rack_hi;
},
function(){
const digital_luggage_scale_hi = (() => {
  // 吊りフックで重さを測る携帯電子秤　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const silver = mat(["#2c3046", "#555b74", "#868ea6", "#b4bccc", "#dce1ea", "#f8fafc"], { tex: TX.brush, spec: 0.35, k: 0.85 });
  const black = mat(["#0a0a14", "#181826", "#2a2b40", "#41445e", "#626884", "#8c94b0"], { tex: TX.speck, spec: 0.25, k: 0.9, base: 0.5 });
  const chrome = mat(["#1e2238", "#474e6a", "#7c86a0", "#b8c2d4", "#e8eef6", "#ffffff"], { spec: 0.55, shin: 9, k: 1 });
  const strapM = mat(["#08080f", "#151522", "#252638", "#3a3d56", "#585d7c"], { tex: TX.weave, base: 0.52 });
  const head = layer(() => {
    part(() => mrect(10, 17, 144, 40, 19), black, { R: 16 });
    for (const x of [12, 122]) {
      part(() => mrect(x, 17, 30, 40, 15), black, { R: 14 });
      for (let k = 0; k < 5; k++) {
        seg(x + 7 + k * 4, 22, x + 4 + k * 4, 52, rgb("#0a0a14"), 2);
        seg(x + 9 + k * 4, 22, x + 6 + k * 4, 52, rgb("#585d7c"));
      }
    }
    part(() => mpoly([[40, 13], [124, 13], [130, 24], [124, 54], [106, 66], [58, 66], [40, 54], [34, 24]]), silver, { R: 9 });
    part(() => mrect(47, 20, 70, 32, 6), black, { R: 4 });
    for (const x of [42, 122]) {
      part(() => moval(x, 28, 2.5, 2.5), chrome, { R: 2 });
    }
    part(() => mrect(69, 55, 26, 8, 4), black, { R: 4 });
    disc(75, 59, 2, 2, rgb("#ff5a50"));
    for (let x = 82; x < 91; x += 3) box(x, 57, 1, 4, rgb("#8c94b0"));
    part(() => mrect(65, 64, 34, 12, 4), chrome, { R: 5 });
  });
  const hook = bake(() => {
    mtube(bez([82, 118], [82, 128], [100, 126], [99, 139]), 9, 9);
    mtube(bez([99, 139], [98, 155], [68, 156], [66, 140]), 9, 6);
    mtube([[66, 140], [68, 134]], 6, 4);
  }, chrome, { R: 5 });
  const swivel = bake(() => { moval(82, 117, 8, 7); mrect(74, 108, 17, 9, 3); }, chrome, { R: 6 });
  const buckle = bake(() => mrect(66, 96, 33, 14, 4), black, { R: 5 });
  function render(t) {
    const pull = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 36 ? 1 : t < 44 ? 1 - (t - 36) / 8 : 0;
    const e = pull * pull * (3 - 2 * pull);
    const wob = t >= 16 && t < 26 ? Math.sin((t - 16) * 1.9) * (26 - t) / 6 : 0;
    const d = Math.round(e * 6 + wob) - 3;
    over(head);
    part(() => { mrect(73, 72, 8, 28 + d); mrect(84, 72, 8, 28 + d); }, strapM, { R: 3 });
    for (let y = 77; y < 97 + d; y += 4) { box(75, y, 1, 2, rgb("#7a80a0")); box(89, y, 1, 2, rgb("#7a80a0")); }
    blit(buckle, 0, d);
    box(72, 101 + d, 21, 4, rgb("#08080f"));
    box(72, 105 + d, 21, 1, rgb("#8c94b0"));
    blit(swivel, 0, d - 1);
    blit(hook, 0, d - 4);
    seg(72, 111 + d, 92, 111 + d, rgb("#474e6a"));
    // 画面
    const on = e > 0.55;
    const bg = on ? rgb("#35c8ff") : rgb("#0d2c58"), dim = on ? rgb("#1a96e0") : rgb("#14406e"), lit = on ? rgb("#ffffff") : rgb("#3a78b0");
    box(51, 24, 62, 24, bg);
    if (on) { box(51, 24, 62, 3, rgb("#9ae8ff")); box(51, 45, 62, 3, rgb("#1a96e0")); }
    // おもり型のマークと目盛り
    box(56, 33, 12, 10, lit);
    box(58, 31, 8, 2, lit);
    box(60, 28, 4, 2, lit);
    dot(59, 29, lit); dot(64, 29, lit);
    box(60, 36, 4, 3, bg);
    const level = Math.round(e * 9);
    for (let i = 0; i < 9; i++) {
      const h = 5 + i * 2;
      box(72 + i * 4, 45 - h, 3, h, i < level ? lit : dim);
      if (on && i < level) box(72 + i * 4, 45 - h, 3, 1, rgb("#d0f6ff"));
    }
    seg(53, 26, 62, 26, rgb("#d0f6ff"));
    dot(53, 27, rgb("#d0f6ff"));
    if (on) {
      const c = rgb("#4cd0ff");
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) seg(82 + s * (50 + k * 3), 62 + k * 5, 82 + s * (60 + k * 4), 62 + k * 9, c, 2);
    }
    // 引く方向の矢印
    if (t >= 6 && t < 36) {
      const y = 112 + ((t * 2) % 14);
      for (const x of [42, 122]) {
        box(x - 1, y - 8, 3, 9, rgb("#4a90e8"));
        for (let k = 0; k < 5; k++) box(x - 4 + k, y + 1 + k, 9 - 2 * k, 1, rgb(k < 1 ? "#9ad0ff" : "#2a68c8"));
      }
    }
    glint(120, 19, Math.round(pulse(t, 2, 12, 48) * 5), rgb("#ffffff"), rgb("#555b74"));
    glint(97, 134 + d, Math.round(pulse(t, 22, 12, 48) * 5), rgb("#ffffff"), rgb("#474e6a"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return digital_luggage_scale_hi;
},
function(){
const city_noise_display_pole_hi = (() => {
  // 街角の騒音を色棒で示す環境表示柱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const white = mat(["#484e70", "#747c9c", "#a4adc4", "#ccd3e0", "#e8ecf3", "#fdfeff"], { spec: 0.35, base: 0.64, g: 0.22, k: 0.85 });
  const gray = mat(["#202438", "#3a4058", "#5c647e", "#848ca4", "#aeb6c8"], { tex: TX.speck });
  const black = mat(["#05060e", "#0d1020", "#171c30", "#242a42", "#3a425e"], { spec: 0.2 });
  const foam = mat(["#0c0c16", "#1c1e2c", "#2e3144", "#474b60", "#666c84"], { tex: (x, y) => (hash(x, y) - 0.5) * 0.45 });
  const pole = layer(() => {
    part(() => moval(82, 146, 40, 7), gray, { R: 6 });
    part(() => moval(82, 141, 30, 6), white, { R: 5 });
    for (const x of [58, 106]) { disc(x, 144, 3, 2, rgb("#3a4058")); dot(x - 1, 143, rgb("#e8ecf3")); }
    part(() => mrect(72, 118, 21, 24, 3), white, { R: 9 });
    part(() => mrect(68, 116, 29, 6, 3), gray, { R: 3 });
    part(() => mrect(59, 30, 47, 89, 10), white, { R: 11 });
    part(() => mrect(65, 39, 35, 67, 4), black, { R: 3 });
    part(() => mrect(63, 26, 39, 8, 4), gray, { R: 4 });
    part(() => mrect(77, 20, 11, 8, 2), white, { R: 4 });
    part(() => moval(82, 16, 11, 9), foam, { R: 9 });
    for (let y = 109; y < 117; y += 3) for (let x = 72; x < 94; x += 3) dot(x, y, rgb("#3a4058"));
    disc(82, 34, 0, 0, rgb("#ffffff"));
  });
  const COL = [["#22e06a", "#a8ffc0", "#0e3a28"], ["#ffd21e", "#fff4a0", "#3e3410"], ["#ff3c3c", "#ffb0a0", "#40121c"]].map(c => c.map(rgb));
  function render(t) {
    over(pole);
    const w = t / 48 * TAU;
    const loud = [];
    for (let i = 0; i < 3; i++) {
      const v = 0.54 + 0.22 * Math.sin(w * 2 + i * 1.3) + 0.14 * Math.sin(w * 5 + i * 2.6) + 0.08 * Math.sin(w * 3 + i);
      const n = clamp(Math.round(v * 15), 2, 15);
      loud.push(n);
      const x = 68 + i * 10;
      for (let k = 0; k < 15; k++) {
        const y = 100 - k * 4;
        const c = COL[k < 7 ? 0 : k < 11 ? 1 : 2];
        if (k < n) {
          box(x, y, 8, 3, c[0]);
          box(x, y, 8, 1, c[1]);
          dot(x + 7, y + 2, c[2]);
        } else box(x, y, 8, 3, c[2]);
      }
      const peak = clamp(n + 1 + (t % 6 < 3 ? 1 : 0), 0, 14);
      box(x, 100 - peak * 4 + 1, 8, 1, rgb("#e8f4ff"));
    }
    const top = Math.max(...loud);
    disc(82, 112, 2, 2, COL[top < 8 ? 0 : top < 12 ? 1 : 2][0]);
    dot(81, 111, rgb("#ffffff"));
    // 映り込み
    for (let y = 42; y < 70; y++) dot(97 - ((y - 42) >> 3), y, rgb("#5a6488"));
    box(61, 40, 2, 50, rgb("#ffffff"));
    // 音の波
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      const r = 32 + u * 34;
      const col = rgb(u < 0.35 ? "#2a9a7a" : u < 0.7 ? "#4ab8a8" : "#8ad0cc");
      const th = u < 0.6 ? 3 : 2;
      const span = 0.62 - u * 0.2;
      for (let a = -40; a <= 40; a++) {
        const an = a / 40 * span;
        for (let j = 0; j < th; j++) {
          dot(82 + Math.cos(an) * (r + j), 66 + Math.sin(an) * (r + j), col);
          dot(82 - Math.cos(an) * (r + j), 66 + Math.sin(an) * (r + j), col);
        }
      }
      const r2 = 15 + u * 14;
      for (let a = 0; a <= 16; a++) {
        const an = a / 16 * 0.9;
        for (const s of [-1, 1]) {
          const x = 82 + s * Math.cos(an) * r2, y = 16 - Math.sin(an) * r2 * 0.4 + an * 4;
          if (u < 0.8) box(x, y, 2, 1, col);
        }
      }
    }
    glint(65, 117, Math.round(pulse(t, 10, 10, 48) * 4), rgb("#ffffff"), rgb("#747c9c"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return city_noise_display_pole_hi;
},
function(){
const galileo_inclined_bells_hi = (() => {
  // 落下距離の比を鐘で聞くガリレオ斜面　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const mask = new Uint8Array(N * N);
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1, ink = 1;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // 材質：暗い順の色帯に中間色を足し、質感と光沢を持たせる
  function mat(list, o = {}) {
    const c = list.map(rgb), r = [];
    for (let i = 0; i < c.length; i++) {
      r.push(c[i]);
      if (i < c.length - 1) r.push(mix(c[i], c[i + 1], 0.5));
    }
    return {
      r, line: o.line ? rgb(o.line) : mix(c[0], rgb("#150a22"), 0.55),
      base: o.base === undefined ? 0.58 : o.base, k: o.k === undefined ? 0.66 : o.k,
      g: o.g === undefined ? 0.2 : o.g, spec: o.spec || 0, shin: o.shin || 16, tex: o.tex || null
    };
  }
  function tone(m, l, x, y) {
    const n = m.r.length - 1;
    const i = Math.floor(l * n + 0.2 + BAYER[(y & 3) * 4 + (x & 3)] / 26);
    return m.r[i < 0 ? 0 : i > n ? n : i];
  }
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.12,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.07 ? -0.12 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    wood: (x, y) => {
      const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12;
    },
    woodV: (x, y) => {
      const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7;
      return (w - Math.floor(w) < 0.22 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.09) - 0.5) * 0.12;
    },
    brush: (x, y) => (noise(x * 0.08, y * 1.3) - 0.5) * 0.14,
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.09 : 0.035),
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.34) - 0.5) * 0.22 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.09
  };

  // ---- 形（マスク）を作る ----
  function mset(x, y) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    mask[y * N + x] = ink;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cut(fn) { const k = ink; ink = 0; fn(); ink = k; }
  function mrect(x, y, w, h, r = 0) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r + 0.3) mset(x + i, y + j);
      }
    }
  }
  function moval(cx, cy, rx, ry, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x - cx) * c + (y - cy) * s, v = (y - cy) * c - (x - cx) * s;
        if ((u * u) / ((rx + 0.3) * (rx + 0.3)) + (v * v) / ((ry + 0.3) * (ry + 0.3)) <= 1) mset(x, y);
      }
    }
  }
  function mpoly(p) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) mset(x, y);
      }
    }
  }
  // 太さが変化する折れ線
  function mtube(p, w0, w1 = w0) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[i + 1];
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
      for (let s = 0; s <= steps; s++) {
        const q = (i + s / steps) / n, r = (w0 + (w1 - w0) * q) / 2;
        const x = a[0] + (b[0] - a[0]) * s / steps, y = a[1] + (b[1] - a[1]) * s / steps;
        if (r <= 0.6) { mset(Math.round(x), Math.round(y)); continue; }
        for (let j = Math.floor(y - r); j <= y + r; j++) {
          for (let k = Math.floor(x - r); k <= x + r; k++) {
            if ((k - x) * (k - x) + (j - y) * (j - y) <= r * r + 0.2) mset(k, j);
          }
        }
      }
    }
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
      ]);
    }
    return out;
  }
  function turn(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }

  // ---- マスクの縁からの距離で丸みを作り、陰影と輪郭を焼き込む ----
  function bake(draw, m, o = {}) {
    if (bx1 >= bx0) for (let y = by0; y <= by1; y++) mask.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = -1; ink = 1;
    draw();
    if (bx1 < bx0) return { x: 0, y: 0, w: 0, h: 0, p: new Uint32Array(0) };
    const x0 = bx0 - 2, y0 = by0 - 2, w = bx1 - bx0 + 5, h = by1 - by0 + 5, size = w * h;
    const d = new Float32Array(size), z = new Float32Array(size), hh = new Float32Array(size);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d[y * w + x] = mask[(y + y0) * N + x + x0] ? 99 : 0;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - w] + 1, d[i - w - 1] + 1.41, d[i - w + 1] + 1.41);
    }
    for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + w] + 1, d[i + w + 1] + 1.41, d[i + w - 1] + 1.41);
    }
    const R = o.R || 7;
    for (let i = 0; i < size; i++) {
      if (!d[i]) continue;
      const t = Math.min(1, (d[i] - 0.4) / R);
      z[i] = Math.sqrt(t * (2 - t)) * R * 0.85;
    }
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      hh[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) * 2 + z[i - w - 1] + z[i - w + 1] + z[i + w - 1] + z[i + w + 1]) / 16;
    }
    const p = new Uint32Array(size), fn = typeof m === "function";
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, X = x + x0, Y = y + y0;
      if (d[i]) {
        const mt = fn ? m(X, Y) : m;
        const gx = (hh[i + 1] - hh[i - 1]) / 2, gy = (hh[i + w] - hh[i - w]) / 2;
        const len = Math.sqrt(gx * gx + gy * gy + 1);
        const dot = (gx * 0.5 + gy * 0.64 + 0.58) / len;
        let l = mt.base + mt.k * (dot - 0.58) - mt.g * ((x - w / 2) / w + (y - h / 2) / h);
        if (mt.tex) l += mt.tex(X, Y);
        if (mt.spec) {
          const s = (gx * 0.28 + gy * 0.36 + 0.89) / len;
          if (s > 0) l += mt.spec * Math.pow(s, mt.shin) * (d[i] > 1 && d[i] < R ? 1 : 0.25);
        }
        if (d[i] <= 1.5 && gx + gy < -0.35) l += 0.13;
        p[i] = tone(mt, l, X, Y);
      } else if (o.line !== 0) {
        const near = d[i - 1] ? i - 1 : d[i + 1] ? i + 1 : d[i - w] ? i - w : d[i + w] ? i + w : -1;
        if (near >= 0) p[i] = o.line ? rgb(o.line) : (fn ? m(near % w + x0, (near / w | 0) + y0) : m).line;
      }
    }
    return { x: x0, y: y0, w, h, p };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let y = 0; y < s.h; y++) {
      const Y = y + s.y + dy;
      if (Y < 1 || Y > N - 2) continue;
      for (let x = 0; x < s.w; x++) {
        const c = s.p[y * s.w + x], X = x + s.x + dx;
        if (c && X >= 1 && X <= N - 2) screen[Y * N + X] = c;
      }
    }
  }
  function part(draw, m, o) { blit(bake(draw, m, o)); }
  function layer(fn) {
    screen.fill(0);
    fn();
    return screen.slice();
  }
  function over(buf, dx = 0, dy = 0) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = buf[y * N + x];
      if (c && x + dx > 0 && y + dy > 0 && x + dx < N - 1 && y + dy < N - 1) screen[(y + dy) * N + x + dx] = c;
    }
  }
  const memoStore = new Map();
  function memo(key, fn) {
    let v = memoStore.get(key);
    if (v === undefined) memoStore.set(key, v = fn());
    return v;
  }

  // ---- 直接描き（細部・動く小物） ----
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = c;
  }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) dot(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n - (w - 1) / 2, y0 + (y1 - y0) * i / n - (w - 1) / 2, w, w, c);
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function glint(x, y, r, c = rgb("#ffffff"), edge = 0) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const k = Math.floor(r / 3);
    if (edge) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const t = Math.abs(i) > r ? 0 : 1;
        for (let j = -t; j <= t; j++) { dot(x + i, y + j, edge); dot(x + j, y + i, edge); }
      }
    }
    for (let i = -r; i <= r; i++) { dot(x + i, y, c); dot(x, y + i, c); }
    if (k) box(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
  }
  const pulse = (t, at, len, period) => {
    const u = ((t - at) % period + period) % period;
    return u < len ? Math.sin(Math.PI * (u + 0.5) / len) : 0;
  };

  const FRAMES = 48;
  const wood = mat(["#32140c", "#58281a", "#834224", "#ad6230", "#d08a46", "#eeb668"], { tex: TX.wood, spec: 0.1 });
  const woodV = mat(["#32140c", "#58281a", "#834224", "#ad6230", "#d08a46", "#eeb668"], { tex: TX.woodV });
  const brass = mat(["#3e2006", "#74440a", "#ac7614", "#dca824", "#ffd84c", "#fff4a8", "#ffffff"], { spec: 0.45, shin: 12, k: 0.85, tex: TX.brush });
  const silver = mat(["#1a1e34", "#414866", "#747e9c", "#aeb8cc", "#e2e8f2", "#ffffff"], { spec: 0.6, shin: 12, k: 1, base: 0.55 });
  const RA = [24, 66], RB = [131, 119];
  const ux = RB[0] - RA[0], uy = RB[1] - RA[1], len = Math.hypot(ux, uy);
  const dir = [ux / len, uy / len], nor = [dir[1], -dir[0]];
  const at = (s, h = 0) => [RA[0] + ux * s + nor[0] * h, RA[1] + uy * s + nor[1] * h];
  const BELLS = [1 / 16, 4 / 16, 9 / 16, 1];
  const stand = layer(() => {
    part(() => mrect(16, 141, 132, 10, 3), wood, { R: 4 });
    part(() => mrect(27, 74, 10, 70, 2), woodV, { R: 4 });
    part(() => mrect(115, 116, 10, 28, 2), woodV, { R: 4 });
    part(() => mtube([[34, 140], [62, 92]], 5), wood, { R: 2.5 });
    for (const x of [32, 120]) { disc(x, 145, 2, 2, rgb("#ffd84c")); dot(x - 1, 144, rgb("#fff8d0")); }
    part(() => mpoly([at(-0.04, -1), at(1.06, -1), at(1.06, -12), at(-0.04, -12)]), wood, { R: 4 });
    part(() => mpoly([at(-0.04, 2), at(1.06, 2), at(1.06, -2), at(-0.04, -2)]), mat(["#8a5220", "#c08038", "#e8b060", "#ffdc98"], { tex: TX.wood }), { R: 2 });
    seg(...at(0, -7), ...at(1.02, -7), rgb("#58281a"));
    for (let i = 0; i <= 16; i++) {
      const s = i / 16;
      seg(...at(s, -8), ...at(s, i % 4 ? -10 : -12), rgb("#f6d694"));
    }
    part(() => mpoly([at(1.05, 14), at(1.12, 14), at(1.12, -13), at(1.05, -13)]), woodV, { R: 3 });
  });
  const bellAt = BELLS.map(s => {
    const p = at(s, 0);
    return [Math.round(p[0]), Math.round(p[1] - 36)];
  });
  const arches = layer(() => {
    bellAt.forEach(([x, y], i) => {
      const foot = at(BELLS[i], -3);
      const px = x + 12;
      part(() => mtube([[px, foot[1] + (i === 3 ? -2 : 7)], [px, y - 9], [x + 8, y - 13], [x, y - 12]], 4), silver, { R: 2 });
      part(() => moval(px, foot[1] + (i === 3 ? -2 : 7), 3, 3), brass, { R: 2 });
    });
  });
  const bellPose = q => memo(q, () => {
    const a = q * 0.11, piv = [0, -10];
    const rot = pts => turn(pts, piv[0], piv[1], a).map(p => [p[0] + 40, p[1] + 40]);
    const bodyPts = bez([-4, -8], [-10, -6], [-7, 6], [-12, 10], 12).concat(bez([12, 10], [7, 6], [10, -6], [4, -8], 12));
    const lip = turn([[-13, 10], [13, 10]], 0, -10, a).map(p => [p[0] + 40, p[1] + 40]);
    const keep = screen.slice();
    const buf = layer(() => {
      const c = rot([[0, 12]])[0];
      part(() => moval(c[0], c[1], 3, 3), silver, { R: 3 });
      part(() => mpoly(rot(bodyPts)), brass, { R: 9 });
      part(() => mtube(lip, 4), brass, { R: 2 });
      const loop = rot([[0, -10]])[0];
      part(() => { moval(loop[0], loop[1], 3, 3); }, brass, { R: 2 });
      const band = rot([[-7, 3], [0, 4.5], [7, 3]]);
      path(band, rgb("#74440a"));
      path(rot([[-4, -5], [-6, 3]]), rgb("#ffffff"));
    });
    screen.set(keep);
    return buf;
  });
  function render(t) {
    over(stand);
    over(arches);
    const hit = BELLS.map((s, i) => (i + 1) * 9);
    bellAt.forEach(([x, y], i) => {
      const u = t - hit[i];
      const q = u >= 0 && u < 12 ? Math.round(Math.sin(u * 1.15) * (12 - u) / 3) : 0;
      over(bellPose(q), x - 40, y - 40);
      if (u >= 0 && u < 8) {
        const c = rgb(u < 4 ? "#f08a10" : "#f4bc50");
        for (const s of [-1, 1]) {
          for (let k = 0; k < 2; k++) {
            const r = 13 + u * 0.6 + k * 4;
            for (let j = -6; j <= 6; j++) {
              const an = j / 12;
              box(x + s * Math.cos(an) * r, y + Math.sin(an) * r, 2, 2, c);
            }
          }
        }
        glint(x - 5, y - 2, 6 - (u >> 1), rgb("#ffffff"), rgb("#ac7614"));
      }
    });
    // 球：距離は時間の二乗（1:3:5:7 の間隔の鐘を等しい時間で打つ）
    let s, drop = 0;
    if (t <= 36) s = (t / 36) ** 2;
    else if (t < 41) s = 1 - Math.sin((t - 36) / 5 * Math.PI) * 0.035;
    else if (t < 44) s = 1;
    else { s = 0; drop = (48 - t) * 7; }
    const p = at(s, 9);
    const x = Math.round(p[0]), y = Math.round(p[1] - drop);
    if (t >= 6 && t <= 36) {
      for (let k = 1; k <= 3; k++) {
        const g = at((Math.max(0, t - k * 1.4) / 36) ** 2, 9);
        disc(g[0] - dir[0] * k * 3, g[1] - dir[1] * k * 3, 4 - k, 4 - k, rgb(k < 2 ? "#aeb8cc" : "#d0d8e8"));
      }
    }
    if (!(t >= 41 && t < 44 && t % 2)) {
      part(() => moval(x, y, 8, 8), silver, { R: 8 });
      const roll = s * len / 8;
      dot(x + Math.cos(roll) * 5, y + Math.sin(roll) * 5, rgb("#414866"));
      dot(x + Math.cos(roll) * 5 + 1, y + Math.sin(roll) * 5, rgb("#414866"));
      disc(x - 3, y - 3, 1, 1, rgb("#ffffff"));
    }
    if (t >= 44) glint(x, y - 11, 48 - t, rgb("#fff4a8"), rgb("#ac7614"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return galileo_inclined_bells_hi;
}
]);
