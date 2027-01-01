window.pixelBatch("9551-hi",[
function(){
const nat_morning_glory_hi = (() => {
  // 青い朝顔　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("101044");
  const LEAFINK = rgb("0a2420");
  const BLUE = R("0e1a70 14309a 1a48c0 2264dc 2e86f0 4aa8fc 7cc8ff b8e6ff e8f8ff");
  const VIO = R("2a1c80 4630a8 6a4ad0 8a6ae8 b090fa d4bcff");
  const WHT = R("b8c8f4 d8e6ff eef6ff ffffff fffde0 fff2a0");
  const GRN = R("08281e 0f3e28 185632 24723a 369040 58b044 88cc50 bce478");

  // 三裂のハート形の葉
  function heartLeaf(cx, cy, size, ang, shade) {
    const lobes = (a) => {
      const g = (d, w) => Math.exp(-d * d / (w * w));
      const wrap = v => Math.atan2(Math.sin(v), Math.cos(v));
      return 0.5 + 0.52 * g(wrap(a), 0.5) + 0.34 * g(wrap(a - 1.7), 0.55) + 0.34 * g(wrap(a + 1.7), 0.55) - 0.3 * g(wrap(a - Math.PI), 0.3);
    };
    return bake(() => {
      area(cx - size * 1.1, cy - size * 1.1, cx + size * 1.1, cy + size * 1.1, (x, y) => {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) / size;
        const a = Math.atan2(dy, dx) - ang;
        const rel = Math.atan2(Math.sin(a), Math.cos(a)), rm = lobes(rel);
        if (r > rm) return 0;
        let t = 0.52 + shade - (dx * 0.5 + dy * 0.7) / size * 0.2 + (rel < 0 ? 0.07 : -0.07);
        // 葉脈
        const nx = x - (cx - Math.cos(ang) * size * 0.18), ny = y - (cy - Math.sin(ang) * size * 0.18);
        const na = Math.atan2(ny, nx) - ang, nr = Math.hypot(nx, ny);
        let vein = false;
        for (const v of [0, 1.35, -1.35, 2.45, -2.45]) {
          const d = Math.atan2(Math.sin(na - v), Math.cos(na - v));
          if (Math.abs(d) < 1.2 && Math.abs(Math.sin(d) * nr) < 0.8 && nr < size * (v === 0 ? 0.95 : 0.7)) vein = true;
        }
        if (vein) t += 0.24;
        else if (((nr * 0.16 + Math.abs(na) * 1.3) % 1) < 0.14) t -= 0.09;
        if (r > rm - 0.09) t += dy < 0 ? 0.18 : -0.12;
        return tone(GRN, t + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08, x, y);
      });
    }, LEAFINK);
  }

  const leafA = heartLeaf(40, 112, 33, 2.75, 0);
  const leafB = heartLeaf(122, 116, 32, 0.5, -0.07);
  const leafC = heartLeaf(37, 45, 23, -2.45, 0.06);

  // らっぱの花
  const bloom = bake(() => {
    const cx = 82, cy = 68, rx = 49, ry = 45;
    area(cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry + 4, (x, y) => {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      const rm = 1 + 0.052 * Math.cos(5 * (a + Math.PI / 2)) + 0.012 * Math.cos(20 * a);
      if (r > rm) return 0;
      const q = r / rm;
      const step = TAU / 5, b = a + Math.PI / 2;
      const d = b - Math.floor(b / step + 0.5) * step;
      const arc = Math.abs(d) * r * 46;
      // 漏斗の奥は白く、右下の内壁に光が当たる
      const inner = (dx * 0.6 + dy * 0.75) / Math.max(0.2, r);
      let t = 0.34 + q * 0.14 + inner * 0.13 * Math.min(1, q * 1.4);
      if (q > 0.9) t += 0.24 - inner * 0.06;
      else if (q > 0.84) t += 0.08;
      const fold = Math.abs(Math.abs(d) - step / 2) * r * 46;
      if (fold < 1.1 && q > 0.45) t -= 0.14;
      t += Math.sin(a * 30 + noise(q * 5, a * 4) * 3) * 0.035 + (noise(x * 0.25, y * 0.25) - 0.5) * 0.06;
      const rib = 4.6 * (1 - q) + 0.9;
      if (q > 0.24 && q < 0.95 && arc < rib) {
        if (arc < rib * 0.32) return tone(VIO, 0.86 - q * 0.15, x, y);
        return tone(VIO, 0.74 - q * 0.42 + inner * 0.1, x, y);
      }
      if (q < 0.42) {
        const w = (0.42 - q) / 0.16 + Math.max(0, Math.cos(5 * b)) * 0.45 - 0.35 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.5;
        if (q < 0.09) return tone(WHT, 0.8 + q * 2, x, y);
        if (w > 0.85) return tone(WHT, 0.56 + inner * 0.06, x, y);
        if (w > 0.45) return tone(WHT, 0.24, x, y);
        if (w > 0.05) return BLUE[7];
        t += 0.2;
      }
      return tone(BLUE, t, x, y);
    });
  }, INK, rgb("1c2c80"));

  const tube0 = bake(() => {
    poly([[62, 98], [104, 98], [93, 118], [88, 136], [78, 136], [74, 118]], (x, y) => {
      const u = (x - 83) / (21 - (y - 98) * 0.38);
      let t = 0.62 - u * 0.3;
      if (y > 118) return tone(WHT, 0.5 - u * 0.4, x, y);
      if (y > 112) t += 0.18;
      if (Math.abs(((u * 2.5) % 1 + 1) % 1 - 0.5) < 0.1) t -= 0.14;
      return tone(BLUE, t, x, y);
    });
    for (const [a, l] of [[-2.0, 20], [-1.57, 22], [-1.14, 20]]) blade(83, 148, a, l, 5.6, 0, pointed, (s, q, x, y) => tone(GRN, (q < 0 ? 0.64 : 0.4) + s * 0.1, x, y));
    ell(83, 147, 7, 4.6, ball(GRN, 0.06));
  }, INK);

  const bud = bake(() => {
    blade(126, 56, -1.18, 40, 9, 3, s => pointed(s) * (s < 0.5 ? 1.1 : 0.9), (s, q, x, y) => {
      const spiral = ((s * 3.2 + q * 0.75) % 1 + 1) % 1;
      let t = 0.62 - q * 0.22;
      if (s < 0.26) return tone(WHT, 0.5 - q * 0.3, x, y);
      if (spiral < 0.2) return tone(VIO, t + 0.14, x, y);
      if (spiral < 0.3) t -= 0.26;
      return tone(BLUE, t, x, y);
    });
    for (const [a, l] of [[-1.75, 15], [-1.18, 17], [-0.6, 14]]) blade(126, 60, a, l, 3.4, 0, pointed, (s, q, x, y) => tone(GRN, q < 0 ? 0.68 : 0.44, x, y));
  }, INK);

  function tendril(cx, cy, r0, turns, dir, start, ph) {
    let prev = null;
    for (let i = 0; i <= 44; i++) {
      const t = i / 44, a = start + dir * t * TAU * turns + ph * t, r = r0 * (1 - t * 0.78);
      const q = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      if (prev) line(prev[0], prev[1], q[0], q[1], GRN[5], 2);
      prev = q;
    }
  }

  function render(f, p) {
    const dx = Math.round(wave(p) * 2.4), dy = Math.round(wave(p, 2, 0.6) * 0.9);
    const lx = Math.round(wave(p, 1, 1.6) * 2);
    // つる
    part(() => {
      tube([[46, 151], [66, 140], [96, 146], [112, 126], [96, 108], [83, 144]], 2.6, 2.2, GRN);
      tube([[66, 140], [46, 122], [48, 84], [36 + lx, 52]], 2.4, 1.6, GRN);
      tube([[100, 108], [124, 92], [137, 74], [126 + lx, 57]], 2.4, 1.8, GRN);
    }, LEAFINK);
    part(() => {
      tendril(136 - lx, 90, 10, 1.7, 1, 2.8, wave(p) * 0.7);
      tendril(27 + lx, 78, 9, 1.6, -1, 0.4, wave(p, 1, 2) * 0.7);
      tendril(132, 142, 9, 1.5, 1, 3.4, wave(p, 1, 4) * 0.7);
      curve([[112, 126], [124, 138], [132, 133]], GRN[5], 2);
    }, LEAFINK);
    shear(leafC, y => wave(p, 1, 0.3) * Math.max(0, 70 - y) / 18);
    stamp(leafA, lx, Math.round(wave(p, 1, 2.6) * 1.2));
    stamp(leafB, -lx, Math.round(wave(p, 1, 4.2) * 1.2));
    stamp(bud, lx, 0);
    stamp(tube0, Math.round(dx * 0.4), 0);
    stamp(bloom, dx, dy);
    // 雄しべ
    part(() => {
      for (const [a, l] of [[-1.9, 11], [-1.2, 13], [-0.4, 9], [-2.7, 9]]) {
        const ex = 82 + Math.cos(a) * l + Math.round(wave(p, 2, a) * 0.8), ey = 69 + Math.sin(a) * l;
        line(82, 70, ex, ey, WHT[3], 2);
        ell(ex, ey, 2.4, 2.2, ball(R("9a6a10 d4a420 ffd84a fff4a8"), 0.2));
      }
      ell(82, 70, 3.4, 3, ball(WHT, 0.2));
    }, rgb("5878c0"));
    // 朝露
    for (const [x, y, ph] of [[104, 46, 0], [30, 112, 1], [134, 118, 2]]) {
      const ox = ph ? (ph === 1 ? lx : -lx) : dx;
      part(() => ell(x + ox, y + (ph ? 0 : dy), 3.2, 3.2, (i, j, u, v) => u + v > 0.4 ? rgb("f0fcff") : rgb("8ad0f0")), INK);
      px(x + ox - 1, y - 1, WHITE);
    }
    spark(104 + dx, 45 + dy, 6 * pulse(f, 4, 14), rgb("bff4ff"), BLUE[2]);
    spark(30 + lx, 111, 5 * pulse(f, 20, 12), rgb("bff4ff"), GRN[2]);
    spark(134 - lx, 117, 5 * pulse(f, 34, 12), rgb("bff4ff"), GRN[2]);
    spark(88, 18, 4 * pulse(f, 26, 12), BLUE[6], BLUE[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_morning_glory_hi;
},
function(){
const nat_green_fern_hi = (() => {
  // 緑のシダ葉　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("08221c");
  const BACK = R("06241e 0b3626 124a2c 1c6032 2a7836 40923a 62aa44");
  const FRONT = R("0e321c 175022 247028 36902e 52ac34 7cc83e aee052 dcf48a");
  const SOIL = R("22100e 3a1e14 58301c 76462a 966238");
  const MOSS = R("102c14 1e4a1a 347024 54942c 7cb838 a8d850");

  // 羽状の葉を1本焼き込む
  function frond(p0, p1, p2, maxLen, ramp, shade, rib) {
    const at = t => [0, 1].map(k => (1 - t) * (1 - t) * p0[k] + 2 * t * (1 - t) * p1[k] + t * t * p2[k]);
    return bake(() => {
      for (let i = 11; i >= 0; i--) {
        const t = 0.1 + i * 0.074;
        const c = at(t), n = at(t + 0.02);
        const ang = Math.atan2(n[1] - c[1], n[0] - c[0]);
        const len = maxLen * Math.pow(Math.sin(Math.PI * (t * 0.8 + 0.16)), 0.9) * (1 - t * 0.2);
        for (const side of [-1, 1]) {
          const a = ang + side * (1.2 - t * 0.46);
          const lit = -0.55 * Math.cos(a) - 0.7 * Math.sin(a);
          blade(c[0], c[1], a, len, len * 0.215 + 0.9, -side * len * 0.16,
            s => pointed(s) * (1 + 0.2 * (((s * 5.4) % 1) - 0.5)),
            (s, q, x, y) => {
              let v = 0.5 + shade + lit * 0.14 + (q * side < 0 ? 0.11 : -0.09) + s * 0.14;
              if (Math.abs(q) < 0.15 && s < 0.8) v += 0.24;
              else if (Math.abs((s * 6 - Math.abs(q) * 1.2) % 1) < 0.18) v -= 0.14;
              if (Math.abs(q) > 0.8) v -= 0.12;
              return tone(ramp, v, x, y);
            });
        }
      }
      const tip = at(0.94), end = at(1);
      blade(tip[0], tip[1], Math.atan2(end[1] - tip[1], end[0] - tip[0]), 11, 3, 0, pointed, (s, q, x, y) => tone(ramp, 0.66 + shade + s * 0.2, x, y));
      let prev = p0;
      for (let i = 1; i <= 24; i++) {
        const c = at(i / 25);
        cap(prev[0], prev[1], c[0], c[1], 2.3 * (1 - i / 34), 2.3 * (1 - (i + 1) / 34), rib);
        prev = c;
      }
    }, INK);
  }

  const RIB1 = R("2a4a14 4a7420 76a42e a8d048 d8f07a");
  const RIB0 = R("12301a 1e4a22 30682a 468432 64a03c");
  const fronds = [
    [frond([78, 138], [50, 70], [24, 63], 21, BACK, 0.02, RIB0), 0.4, 3.2],
    [frond([86, 138], [116, 68], [140, 62], 21, BACK, -0.04, RIB0), 2.6, 3.2],
    [frond([82, 138], [78, 60], [88, 20], 25, BACK, 0.12, RIB0), 1.5, 3.6],
    [frond([76, 141], [46, 98], [19, 117], 19, FRONT, -0.04, RIB1), 3.6, 2.8],
    [frond([88, 141], [120, 96], [145, 113], 19, FRONT, -0.1, RIB1), 5, 2.8],
    [frond([80, 142], [58, 82], [44, 34], 23, FRONT, 0.04, RIB1), 0, 3.4],
    [frond([84, 142], [108, 80], [122, 36], 23, FRONT, -0.04, RIB1), 4.2, 3.4]
  ];

  const soil = bake(() => {
    ell(82, 146, 40, 9, (x, y, u, v) => tone(SOIL, 0.56 - u * 0.2 - v * 0.34 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.5, x, y));
    for (const [x, y, rx, ry] of [[58, 144, 12, 6], [72, 141, 13, 7], [92, 141, 14, 7], [108, 145, 11, 5.4], [82, 144, 10, 6]]) {
      ell(x, y, rx, ry, ball(MOSS, 0, 0.55));
    }
    for (let i = 0; i < 70; i++) {
      const x = 48 + hash(i, 1) * 70, y = 138 + hash(1, i) * 10;
      if (T[Math.round(y) * N + Math.round(x)]) px(x, y, i % 3 ? MOSS[4] : MOSS[5]);
    }
  }, INK);

  // くるりと巻いた若芽
  function fiddle(bx, by, hx, hy, r, dir, p, ph) {
    const sw = wave(p, 1, ph) * 1.4;
    part(() => {
      const pts = [[bx, by], [(bx + hx) / 2 - dir * 3, (by + hy) / 2], [hx - dir * r + sw, hy]];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, a = (dir > 0 ? Math.PI : 0) + dir * t * TAU * 1.25, rr = r * (1 - t * 0.68);
        pts.push([hx + Math.cos(a) * rr + sw, hy + Math.sin(a) * rr]);
      }
      tube(pts, 3, 1.5, RIB1);
      ell(hx + sw, hy, 2.6, 2.6, ball(FRONT, 0.2));
    }, INK);
  }

  function render(f, p) {
    for (let i = 0; i < fronds.length; i++) {
      const [L, ph, amp] = fronds[i];
      // 根元は固定し、先端へ行くほど遅れて大きく波打つ
      shear(L, y => {
        const h = clamp((140 - y) / 100, 0, 1);
        return Math.sin(p * TAU + ph - h * 2.6) * amp * Math.pow(h, 0.9);
      });
    }
    stamp(soil);
    fiddle(70, 142, 60, 120, 9, -1, p, 1);
    fiddle(94, 142, 108, 122, 8, 1, p, 3.2);
    for (let k = 0; k < 6; k++) {
      const q = (p + k / 6) % 1;
      const x = 24 + ((k * 47) % 120) + Math.sin(q * TAU + k) * 5, y = 76 - q * 54 + (k % 3) * 8;
      if (q > 0.08 && q < 0.9) part(() => ell(x, y, 1.3, 1.3, FRONT[7]), FRONT[2]);
    }
    spark(88 + wave(p, 1, -1) * 3, 26, 5 * pulse(f, 4, 14), FRONT[7], FRONT[2]);
    spark(34, 64, 4.4 * pulse(f, 18, 12), FRONT[7], FRONT[2]);
    spark(136, 62, 4.4 * pulse(f, 32, 12), FRONT[7], FRONT[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_green_fern_hi;
},
function(){
const nat_acorn_leaf_hi = (() => {
  // どんぐりと樫葉　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("2a0e10");
  const LEAFINK = rgb("0e2618");
  const LEAF = R("10301c 1a4a22 286628 3a842c 54a232 78bc3a a8d448 d4e870");
  const DRY = R("4a2a10 6e4414 946418 bc8a20 dcae2c");
  const NUT = R("2a0c0a 4a180c 70280e 963e12 bc5a18 dc7e22 f4a638 ffd070 fff0b8");
  const CUP = R("22100c 3c1e12 5a341a 7a4e24 9c6c32 be8e46 dcb468 f4da98");

  // 波形に裂けた樫の葉
  function oak(bx, by, ang, len, wid, bend, shade) {
    return bake(() => {
      const lobe = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s * 0.93 + 0.02, 0.9))), 0.55) * (0.68 + 0.32 * Math.pow(Math.abs(Math.sin(s * Math.PI * 4.3 + 0.35)), 0.6));
      blade(bx, by, ang, len, wid, bend, lobe, (s, q, x, y) => {
        const upper = q < 0 ? 1 : -1;
        let t = 0.54 + shade + upper * 0.09 + s * 0.08;
        const v = ((s - Math.abs(q) * 0.2) * 4.3 + 0.1) % 1;
        if (Math.abs(q) < 0.06) t += 0.3;
        else if (v >= 0 && v < 0.1 && Math.abs(q) < 0.8) t += 0.2;
        else if (v >= 0.1 && v < 0.24 && Math.abs(q) < 0.76) t -= 0.12;
        if (Math.abs(q) > 0.85) t += upper * 0.14;
        t += (noise(x * 0.28, y * 0.28) - 0.5) * 0.14;
        if (noise(x * 0.11 + 7, y * 0.11) > 0.72 && Math.abs(q) > 0.55) return tone(DRY, t + 0.1, x, y);
        return tone(LEAF, t, x, y);
      });
      cap(bx, by, bx - Math.cos(ang) * 9, by - Math.sin(ang) * 9, 2, 1.6, CUP);
    }, LEAFINK);
  }

  const leafL = oak(84, 84, -2.66, 72, 34, 9, 0.02);
  const leafR = oak(84, 82, -0.55, 70, 33, -9, -0.05);
  const leafB = oak(82, 88, -1.62, 66, 25, 4, -0.12);

  function acorn(cx, cy, rx, ry, ang, ph) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R2 = ry * 1.25;
    // 実
    part(() => {
      area(cx - R2, cy - R2, cx + R2, cy + R2, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const taper = v > 0 ? 1 - 0.24 * v * v * v : 1;
        const d = (u / taper) * (u / taper) + v * v;
        if (d > 1) return 0;
        const nx = u / taper, z = Math.sqrt(1 - d);
        let t = 0.18 + 0.68 * Math.max(0, -0.5 * nx - 0.4 * v + 0.74 * z);
        const lon = Math.asin(clamp(nx / Math.sqrt(Math.max(0.04, 1 - v * v)), -1, 1));
        if ((((lon * 4.2 + noise(u * 3, v * 2) * 0.6) % 1) + 1) % 1 < 0.16) t -= 0.09;
        t += (noise(u * 9, v * 4) - 0.5) * 0.1;
        const g = Math.hypot((u + 0.48) / 0.14, (v - 0.04 - u * 0.2) / 0.36);
        if (g < 1) t = g < 0.55 ? 0.99 : 0.84;
        if (Math.hypot((u + 0.3) / 0.08, (v - 0.55) / 0.09) < 1) t = 0.86;
        if (u > 0.55 && v > 0.1 && d > 0.68) t += 0.16;
        return tone(NUT, t, x, y);
      });
      const tx = cx - sa * ry, ty = cy + ca * ry;
      ell(tx, ty, 2.6, 2.6, ball(CUP, 0.1));
    }, INK);
    // ぼうし
    part(() => {
      area(cx - R2, cy - R2, cx + R2, cy + R2, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        const rim = -0.22 + 0.13 * u * u * -1 + 0.14;
        if (v > rim - u * u * 0.16 || v < -1.14) return 0;
        const dome = v > -0.42 ? (u / 1.14) * (u / 1.14) : (u / 1.14) * (u / 1.14) + Math.pow((-v - 0.42) / 0.72, 2);
        if (dome > 1) return 0;
        const nx = u / 1.14, ny = (v + 0.3) / 0.9;
        let t = 0.58 - nx * 0.34 - ny * 0.2 + Math.sqrt(Math.max(0, 1 - dome)) * 0.1;
        // うろこの網目
        const lon = Math.asin(clamp(nx / Math.sqrt(Math.max(0.1, 1 - ny * ny * 0.7)), -1, 1));
        const a = lon * 3.4 + v * 4.4, b = lon * 3.4 - v * 4.4;
        const fa = ((a % 1) + 1) % 1, fb = ((b % 1) + 1) % 1;
        if (fa < 0.2 || fb < 0.2) t -= 0.27;
        else if (fa > 0.62 && fb > 0.62) t += 0.18;
        if (v > rim - u * u * 0.16 - 0.09) t = 0.2 - nx * 0.1;
        return tone(CUP, t, x, y);
      });
    }, INK);
    // 軸
    part(() => {
      const top = [cx + sa * ry * 1.08, cy - ca * ry * 1.08];
      tube([top, [top[0] + sa * 7 + ca * 1, top[1] - ca * 7 + sa], [top[0] + sa * 11 + ca * 6, top[1] - ca * 11 + sa * 6]], 3, 2.4, CUP);
    }, INK);
  }

  function render(f, p) {
    const sw = wave(p);
    shear(leafB, y => wave(p, 1, 2) * Math.max(0, 88 - y) / 40);
    shear(leafL, y => wave(p, 1, 0.4) * Math.max(0, 100 - y) / 40);
    shear(leafR, y => wave(p, 1, 3.6) * Math.max(0, 100 - y) / 40);
    gleam(-30 + p * 240, 16, 0.55);
    // 根元の影の草
    const a = Math.sin(p * TAU) * 0.13, b = Math.sin(p * TAU + 1.9) * 0.11;
    acorn(Math.round(105 + Math.sin(p * TAU + 1.9) * 2.4), 111, 22, 29, 0.34 + b, 1);
    acorn(Math.round(60 + sw * 2.6), 114, 23, 31, -0.22 + a, 0);
    spark(47 + Math.round(sw * 3), 108, 5 * pulse(f, 4, 14), NUT[7], NUT[3]);
    spark(93, 104, 4.4 * pulse(f, 22, 12), NUT[7], NUT[3]);
    spark(36, 44, 4.4 * pulse(f, 12, 12), LEAF[7], LEAF[2]);
    spark(126, 40, 4.4 * pulse(f, 34, 12), LEAF[7], LEAF[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_acorn_leaf_hi;
},
function(){
const nat_pine_cone_brown_hi = (() => {
  // 茶色の松ぼっくり　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("220e0c");
  const PINEINK = rgb("08221a");
  const CONE = R("22100c 3a1a0e 562812 763a18 965020 b86c2a d68e3c eeb45a fcd888 fff0c0");
  const TWIG = R("2a140c 4a2814 6e401e 92602e b48444");
  const PINE = R("08261c 0e3a24 16522c 227034 38903a 5ab044 8cce54 c2e878");

  const tips = [];
  // かさ1枚：下向きの盾形。side=左右の向き(-1〜1)
  function scale(cx, cy, w, h, side, seed) {
    const tilt = -side * 0.5;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    part(() => {
      area(cx - w - h, cy - h, cx + w + h, cy + h * 1.4, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (w / 2), v = (dy * ca - dx * sa) / h + 0.5;
        if (v < 0 || v > 1.06) return 0;
        const wide = v < 0.56 ? 0.82 + 0.18 * Math.sin(v / 0.56 * Math.PI / 2) : Math.pow(Math.max(0, (1.06 - v) / 0.5), 0.72);
        if (Math.abs(u) > wide) return 0;
        const e = Math.abs(u) / Math.max(0.01, wide);
        let t = 0.2 + v * 0.42 - side * 0.17 - u * 0.09;
        if (((u * 3.2 + seed) % 1 + 1) % 1 < 0.18 && v < 0.66) t -= 0.1;
        // 先端の盛り上がり
        const boss = Math.abs(u) / 0.58 + Math.abs(v - 0.74) / 0.22;
        if (boss < 1) t += v < 0.74 ? 0.3 : -0.04;
        if (e > 0.78 && v > 0.45) t += u < 0 ? 0.18 : -0.08;
        if (v > 0.9) t += 0.16;
        t += (noise(x * 0.55, y * 0.55) - 0.5) * 0.13;
        return tone(CONE, t, x, y);
      });
    }, INK);
  }

  const cone = bake(() => {
    const half = y => {
      const v = clamp((y - 46) / 102, 0, 1);
      return 46 * Math.pow(Math.sin(Math.PI * (0.16 + v * 0.8)), 0.8) * (1 - 0.2 * v);
    };
    area(30, 48, 134, 146, (x, y) => Math.abs(x - 82) <= half(y) - 3 ? tone(CONE, 0.14 + noise(x * 0.4, y * 0.4) * 0.12, x, y) : 0);
    const rows = 9;
    // 下の段から重ね、上の段が下を覆う
    for (let i = rows - 1; i >= 0; i--) {
      const y = 55 + i * 10.2, w = half(y);
      const list = [];
      for (let k = -3; k <= 3; k++) {
        const a = (k + (i % 2) * 0.5) * 0.47;
        if (Math.abs(a) < 1.45) list.push(a);
      }
      list.sort((m, n) => Math.abs(n) - Math.abs(m));
      for (const a of list) {
        const x = 82 + Math.sin(a) * w * 0.94;
        const sw = Math.max(8, 22 * Math.cos(a * 0.8) * (0.62 + w / 112));
        const yy = y + Math.cos(a) * 3;
        scale(x, yy, sw, i === rows - 1 ? 12 : 15, Math.sin(a), hash(i, Math.round(a * 9)));
        tips.push([Math.round(x), Math.round(yy + 4)]);
      }
    }
  }, INK);

  function needles(p) {
    const list = [];
    for (let i = 0; i < 40; i++) {
      const side = i % 2 ? 1 : -1;
      const k = (i >> 1) / 19;
      const a = -Math.PI / 2 + side * (0.22 + k * 1.72) + (hash(i, 3) - 0.5) * 0.14;
      const len = 33 + hash(3, i) * 16 - Math.abs(k - 0.62) * 9;
      const sway = wave(p, 1, side * 0.8 + k * 2) * 0.05;
      const bx = 82 + side * (3 + (i % 5)), by = 44 + (i % 3);
      const mx = bx + Math.cos(a) * len * 0.55, my = by + Math.sin(a) * len * 0.5;
      const ex = bx + Math.cos(a + sway + side * 0.12) * len, ey = by + Math.sin(a + sway) * len * 0.82 + k * k * 9;
      list.push([bx, by, mx, my, ex, ey, i]);
    }
    for (let layer = 0; layer < 2; layer++) {
      part(() => {
        for (const [bx, by, mx, my, ex, ey, i] of list) {
          if ((i >> 1) % 2 !== layer) continue;
          const lit = ex < 82 ? 1 : 0;
          line(bx, by, mx, my, PINE[layer + 1 + lit], 3);
          line(mx, my, ex, ey, PINE[layer + 2 + lit], 2);
          line(bx, by - 1, mx, my - 1, PINE[layer + 4], 1);
          line(mx, my - 1, ex, ey, PINE[layer + 5], 1);
        }
      }, PINEINK);
    }
  }

  function render(f, p) {
    needles(p);
    stamp(cone);
    part(() => {
      tube([[82, 49], [81, 41], [84, 33], [92, 27]], 5.6, 3.8, TWIG, (x, y) => noise(x * 0.8, y * 0.3) > 0.62 ? -0.18 : 0);
      ell(92, 27, 3.8, 3.4, ball(TWIG, 0.2));
      for (const [x, y] of [[74, 47], [82, 50], [90, 47]]) ell(x, y, 6.4, 5, ball(CONE, -0.12, 0.3));
    }, INK);
    // 温かな光が斜めに通る
    const pos = -20 + p * 290;
    gleam(pos, 24, 0.3, (x, y) => y > 52);
    for (const [x, y] of tips) {
      const d = x + y * 0.6 - pos;
      if (d > 4 && d < 20) {
        px(x, y, CONE[9]); px(x + 1, y, CONE[9]); px(x, y + 1, CONE[8]);
      }
    }
    spark(64, 80, 5 * pulse(f, 8, 12), rgb("ffe27a"), CONE[2]);
    spark(103, 104, 4.6 * pulse(f, 24, 12), rgb("ffe27a"), CONE[2]);
    spark(74, 126, 4 * pulse(f, 36, 12), rgb("ffe27a"), CONE[2]);
    spark(132, 70, 4 * pulse(f, 16, 12), rgb("ffe27a"), rgb("8a5a14"));
    spark(30, 92, 4 * pulse(f, 40, 12), rgb("ffe27a"), rgb("8a5a14"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_pine_cone_brown_hi;
},
function(){
const nat_seashell_pink_hi = (() => {
  // 桃色のホタテ貝　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("4a1438");
  const PINK = R("6a2050 96305e c2487a e0668e f4869e fea6b4 ffc4cc ffdde2 fff0ee fffbf6");
  const PEARL = R("8a86b4 b4b2d8 dcdaf2 f4f2fc ffffff");
  const WATER = rgb("2a78b4");
  const HX = 82, HY = 134, AMAX = 1.16, RIBS = 11;

  const rimAt = a => {
    const k = a / AMAX;
    const ph = ((k + 1) / 2) * RIBS;
    const fr = ph - Math.floor(ph);
    return 107 - 31 * Math.pow(Math.abs(k), 2.2) + 5.6 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * fr - 1, 2))) - 3;
  };

  const shell = bake(() => {
    area(10, 22, 154, 138, (x, y) => {
      const dx = x - HX, dy = y - HY, r = Math.hypot(dx, dy);
      const a = Math.atan2(dx, -dy);
      if (Math.abs(a) > AMAX) return 0;
      const rm = rimAt(a);
      if (r > rm) return 0;
      const q = r / rm;
      // 放射状の溝：根元へ集まり、外ほど太くなる
      const ph = ((a / AMAX + 1) / 2) * RIBS + Math.sin(q * 2.6) * 0.03;
      const fr = ph - Math.floor(ph);
      let t = 0.34 + q * 0.3 - a * 0.1;
      const ridgeAmt = Math.min(1, q * 2.2);
      if (fr < 0.1) t -= 0.3 * ridgeAmt;
      else if (fr < 0.2) t -= 0.12 * ridgeAmt;
      else if (fr < 0.48) t += 0.2 * ridgeAmt;
      else if (fr < 0.58) t += 0.1;
      else if (fr > 0.84) t -= 0.14 * ridgeAmt;
      // 成長線
      const ring = r + noise(a * 9, r * 0.08) * 4;
      const g = ((ring / 13) % 1 + 1) % 1;
      if (g < 0.09 && q > 0.25) t -= 0.13;
      else if (g < 0.17 && q > 0.25) t += 0.09;
      if (q > 0.93) t += 0.2;
      else if (q > 0.86) t += 0.08;
      if (q < 0.2) t -= (0.2 - q) * 1.2;
      t += (noise(x * 0.4, y * 0.4) - 0.5) * 0.08;
      return tone(PINK, t, x, y);
    });
    // 側面の細い縁
    for (const s of [-1, 1]) {
      const rm = rimAt(AMAX * s) - 2;
      line(HX, HY, HX + Math.sin(AMAX * s) * rm, HY - Math.cos(AMAX) * rm, s < 0 ? PINK[7] : PINK[2], 2);
    }
  }, INK);

  const hinge = bake(() => {
    const ear = pts => poly(pts, (x, y) => {
      let t = 0.6 - (y - 124) * 0.016 - (x - HX) * 0.004;
      if ((y + Math.round(Math.abs(x - HX) * 0.3)) % 5 === 0) t -= 0.2;
      else if ((y + Math.round(Math.abs(x - HX) * 0.3)) % 5 === 1) t += 0.14;
      return tone(PINK, t, x, y);
    });
    ear([[48, 128], [62, 121], [82, 126], [82, 143], [54, 143]]);
    ear([[116, 128], [102, 121], [82, 126], [82, 143], [110, 143]]);
    ell(82, 137, 18, 10, ball(PINK, 0.08));
    curve([[68, 138], [82, 143], [96, 138]], PINK[2]);
    curve([[70, 133], [82, 130], [94, 133]], PINK[8]);
  }, INK);

  const pearl = bake(() => {
    ell(82, 140, 9, 9, ball(PEARL, 0.12));
    px(78, 136, WHITE); px(79, 136, WHITE); px(78, 137, WHITE); px(79, 137, WHITE);
    ell(85, 143, 3, 2, PEARL[3]);
  }, INK);

  function bubble(x, y, r) {
    ell(x, y, r + 0.5, r + 0.5, (i, j) => {
      const d = Math.hypot(i - x, j - y);
      return d > r - 0.7 ? WATER : d > r - 2 ? rgb("9ee0f6") : rgb("dcf6ff");
    });
    px(x - r * 0.35, y - r * 0.4, WHITE); px(x - r * 0.35 + 1, y - r * 0.4, WHITE);
  }

  function render(f, p) {
    stamp(shell);
    stamp(hinge);
    stamp(pearl);
    // 縁に沿って斜めに走る潮のきらめき
    const pos = -30 + p * 270;
    gleam(pos, 16, 0.75, (x, y) => Math.hypot(x - HX, y - HY) > 52 && y < 124);
    gleam(pos - 24, 6, 0.5, (x, y) => Math.hypot(x - HX, y - HY) > 66 && y < 124);
    for (let k = 0; k < 6; k++) {
      const a = -0.95 + k * 0.38, rm = rimAt(a) - 3;
      spark(HX + Math.sin(a) * rm, HY - Math.cos(a) * rm, 5 * pulse(f, 4 + k * 7, 12), rgb("ffc4e4"), PINK[2]);
    }
    const b = wave(p);
    bubble(Math.round(24 + wave(p, 1, 2) * 2), Math.round(132 + b * 4), 8);
    bubble(Math.round(38 - b * 2), Math.round(148 + wave(p, 2) * 1.4), 4);
    bubble(Math.round(142 + b * 2), Math.round(126 - wave(p, 1, 1) * 5), 6);
    bubble(Math.round(133 + wave(p, 1, 3) * 3), Math.round(146 - b * 3), 3);
    for (let k = 0; k < 3; k++) {
      const q = (p + k / 3) % 1;
      if (q < 0.85) bubble(Math.round(148 - k * 2 + Math.sin(q * TAU * 2) * 3), Math.round(104 - q * 56), 3.2);
    }
    spark(22, 46, 4.4 * pulse(f, 14, 14), rgb("bfe8ff"), WATER);
    spark(142, 34, 4.4 * pulse(f, 36, 14), rgb("bfe8ff"), WATER);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_seashell_pink_hi;
},
function(){
const nat_snow_crystal_blue_hi = (() => {
  // 青い雪の結晶　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const NAVY = rgb("17306c");
  const ICE = R("2456a8 3474c6 4a96dc 68b4ea 8cccf4 b0e2fa d2f2ff ecfcff ffffff");
  const CX = 82, CY = 82, SIZE = 71;

  // 60度の扇形1つ分だけ形を定義し、6方向へ折り返して描く
  const segD = (a, b, x0, y0, x1, y1) => {
    const dx = x1 - x0, dy = y1 - y0, t = clamp(((a - x0) * dx + (b - y0) * dy) / (dx * dx + dy * dy), 0, 1);
    return [Math.hypot(a - x0 - dx * t, b - y0 - dy * t), t];
  };
  const C6 = Math.cos(TAU / 6), S6 = Math.sin(TAU / 6), C30 = Math.cos(Math.PI / 6);
  function shape(a, b) {
    let best = -9;
    const add = v => { if (v > best) best = v; };
    const branch = (x0, y0, x1, y1, w0, w1) => { const [d, t] = segD(a, b, x0, y0, x1, y1); add(w0 + (w1 - w0) * t - d); };
    branch(0, 0, 64, 0, 5.2, 3);
    branch(23, 0, 23 + 18 * C6, 18 * S6, 3.4, 2);
    branch(39, 0, 39 + 21 * C6, 21 * S6, 3.4, 1.9);
    branch(53, 0, 53 + 12 * C6, 12 * S6, 2.8, 1.6);
    branch(46, 12.1, 56, 12.1, 2, 1.3);
    // 先端の菱形
    add((1 - (Math.abs(a - 63) / 8.4 + b / 5.8)) * 4);
    // 中心の六角板
    add(17 - (a * C30 + b * 0.5));
    // 腕の間の小さな菱
    const ma = a * C30 + b * 0.5, mb = -a * 0.5 + b * C30;
    add((1 - (Math.abs(ma - 27) / 6 + Math.abs(mb) / 3.6)) * 3);
    return best;
  }
  const AW = 150, BW = 92;
  const field = new Float32Array(AW * BW);
  for (let j = 0; j < BW; j++) for (let i = 0; i < AW; i++) field[j * AW + i] = shape(i / 2, j / 2);

  const cells = [];
  for (let y = CY - SIZE; y <= CY + SIZE; y++) {
    for (let x = CX - SIZE; x <= CX + SIZE; x++) {
      const r = Math.hypot(x - CX, y - CY);
      if (r <= SIZE) cells.push(y * N + x, r, Math.atan2(y - CY, x - CX));
    }
  }

  function crystal(rot) {
    const sixth = TAU / 6;
    for (let k = 0; k < cells.length; k += 3) {
      const i = cells[k], r = cells[k + 1];
      let th = (cells[k + 2] - rot) % sixth;
      if (th < 0) th += sixth;
      if (th > sixth / 2) th = sixth - th;
      const a = r * Math.cos(th), b = r * Math.sin(th);
      const ai = (a * 2 + 0.5) | 0, bi = (b * 2 + 0.5) | 0;
      if (ai >= AW || bi >= BW) continue;
      const d = field[bi * AW + ai];
      if (d < 0) continue;
      const x = i % N, y = (i / N) | 0;
      const light = -((x - CX) + (y - CY)) * 0.0022;
      const hexR = a * C30 + b * 0.5;
      let t;
      if (d < 1.1) t = 0.24 + light * 1.4;
      else if (d < 2.2) t = 0.56 + light;
      else t = 0.66 + light;
      if (b < 0.75 && a > 17 && a < 66 && d > 1.4) t = 0.98;
      else if (b >= 0.75 && b < 1.9 && a > 17 && a < 60 && d > 1.4) t = 0.4 + light;
      if (hexR < 17) {
        if (hexR > 15.4) t = 0.28 + light;
        else if (hexR > 13.6) t = 0.9;
        else if (hexR > 9) t = 0.52 + light * 3 + (b < 1 ? 0.3 : 0);
        else if (hexR > 7.6) t = 0.98;
        else t = 0.34 + (hexR / 7.6) * 0.35 + light * 3;
      }
      T[i] = tone(ICE, t, x, y);
    }
  }

  function gem(x, y, r) {
    part(() => poly([[x, y - r], [x + r * 0.65, y], [x, y + r], [x - r * 0.65, y]], (i, j) => i < x ? (j < y ? ICE[7] : ICE[4]) : (j < y ? ICE[5] : ICE[2])), NAVY);
  }

  function render(f, p) {
    const rot = -Math.PI / 2 + p * TAU / 6;
    part(() => crystal(rot), NAVY);
    part(() => { ell(CX, CY, 4.4, 4.4, ball(ICE, 0.24)); }, ICE[1]);
    gleam(-30 + p * 270, 14, 0.65, (x, y, c) => c !== NAVY);
    for (let k = 0; k < 6; k++) {
      const a = rot + k * TAU / 6;
      spark(CX + Math.cos(a) * 67, CY + Math.sin(a) * 67, 4.6 * pulse(f, k * 8, 14) + 0.4, ICE[5], ICE[1]);
    }
    const bob = Math.round(wave(p, 2) * 2);
    gem(24, 30 + bob, 8);
    gem(140, 134 - bob, 8);
    gem(139, 32 - bob, 5);
    gem(25, 134 + bob, 5);
    spark(20, 76, 4.4 * pulse(f, 10, 14), ICE[5], ICE[1]);
    spark(145, 90, 4.4 * pulse(f, 34, 14), ICE[5], ICE[1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_snow_crystal_blue_hi;
},
function(){
const terr_green_hill_path_hi = (() => {
  // 緑の丘の小道　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("10281e");
  const GRASS = R("0e3426 16502c 217030 348e32 52ac34 7cc83a a8de46 d2ee68 f0fa9a");
  const DIRT = R("5a3420 7e5230 a67440 c89a58 e4bc76 f4d898 fdeec0");
  const SOIL = R("261012 442018 643420 864a28 a86632 c48844");
  const ROCK = R("3a2e3c 5c505a 827678 aca29c d4ccc0");
  const LEAF = R("08262a 0e3c32 17583a 247640 379444 5ab248 8acc54 bce46c");
  const BARK = R("2e1614 4e2a18 744222 9a6030 c08444");

  const TOP = [[13, 112], [24, 90], [40, 70], [58, 57], [82, 50], [104, 56], [124, 68], [140, 90], [151, 112]];
  const GBOT = [[13, 112], [26, 124], [52, 131], [82, 133], [112, 131], [138, 124], [151, 112]];
  const BBOT = [[13, 112], [22, 130], [44, 142], [82, 147], [120, 142], [142, 130], [151, 112]];
  const PATH = [[78, 134], [70, 122], [88, 108], [100, 96], [80, 86], [66, 76], [78, 66], [92, 59], [86, 51]];

  const flowers = [];
  const hill = bake(() => {
    // 土の断面
    area(13, 100, 151, 148, (x, y) => {
      if (y <= ridge(GBOT, x) || y > ridge(BBOT, x)) return 0;
      const d = y - ridge(GBOT, x);
      let t = 0.66 - d * 0.03 - Math.max(0, x - 90) * 0.003 + (noise(x * 0.22, y * 0.3) - 0.5) * 0.34;
      if (d < 3) t -= 0.24;
      return tone(SOIL, t, x, y);
    });
    for (let i = 0; i < 24; i++) {
      const x = 26 + hash(i, 21) * 112, y = ridge(GBOT, x) + 4 + hash(21, i) * Math.max(1, ridge(BBOT, x) - ridge(GBOT, x) - 7);
      ell(x, y, 2 + hash(i, 8) * 2.4, 1.6 + hash(8, i) * 1.4, ball(ROCK, -0.08));
    }
    // 草の斜面（手前と奥の起伏）
    area(13, 48, 151, 134, (x, y) => {
      const top = ridge(TOP, x), bot = ridge(GBOT, x);
      if (y < top || y > bot + Math.sin(x * 0.7) * 1.2) return 0;
      const d = y - top;
      const fold = ridge([[13, 120], [36, 100], [62, 94], [90, 104], [118, 92], [151, 108]], x);
      const fold2 = ridge([[13, 100], [44, 82], [76, 74], [104, 80], [130, 76], [151, 100]], x);
      let t = 0.64 - (x - 70) * 0.0026 - d * 0.0016;
      if (y > fold) t += 0.1 - (y - fold) * 0.0075;
      else if (y > fold - 3) t -= 0.17;
      if (y > fold2 && y <= fold) t += 0.07 - (y - fold2) * 0.006;
      else if (y > fold2 - 2.4 && y <= fold2) t -= 0.12;
      if (d < 2.5) t += 0.24; else if (d < 5) t += 0.1;
      t += (noise(x * 0.1, y * 0.14) - 0.5) * 0.18;
      const bl = hash(x, (y + (hash(x, 5) * 4 | 0)) >> 2);
      if (bl > 0.86) t += 0.11; else if (bl < 0.09) t -= 0.11;
      if (y > bot - 3) t -= 0.2;
      return tone(GRASS, t, x, y);
    });
    // 曲がって奥へ伸びる土の道
    const s = spline(PATH, 14);
    const width = i => 2 + 11.5 * Math.pow(1 - i / (s.length - 1), 1.3);
    for (let i = 0; i < s.length; i++) {
      const w = width(i);
      ell(s[i][0], s[i][1], w + 2, w * 0.55 + 1.6, GRASS[1]);
    }
    for (let i = 0; i < s.length; i++) {
      const w = width(i), cx = s[i][0], cy = s[i][1];
      ell(cx, cy, w, w * 0.55 + 0.6, (x, y) => {
        const u = (x - cx) / w;
        let t = 0.72 - u * 0.2 + (noise(x * 0.35, y * 0.5) - 0.5) * 0.22;
        if (u < -0.72) t -= 0.18;
        return tone(DIRT, t, x, y);
      });
    }
    for (let i = 3; i < s.length - 14; i += 6) {
      const w = width(i), x = s[i][0] + (hash(i, 2) - 0.5) * w * 1.3, y = s[i][1];
      ell(x, y, 1.6, 1.1, DIRT[1]); px(x - 1, y - 1, DIRT[6]);
    }
  }, INK);

  function tree(cx, cy, r) {
    return bake(() => {
      tube([[cx, cy + r * 1.7], [cx - 1, cy + r]], r * 0.24, r * 0.2, BARK);
      const blobs = [[-0.55, 0.3, 0.62], [0.55, 0.32, 0.6], [0, -0.42, 0.72], [-0.28, -0.02, 0.66], [0.32, 0.02, 0.68]];
      for (const [bx, by, br] of blobs) {
        const x0 = cx + bx * r, y0 = cy + by * r, rr = br * r;
        ell(x0, y0, rr + 0.9, rr + 0.9, LEAF[1]);
        ell(x0, y0, rr, rr, (x, y, u, v) => {
          let t = 0.5 - 0.3 * u - 0.36 * v + 0.14 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const n = noise(x * 0.55, y * 0.55);
          t += n > 0.64 ? 0.18 : n < 0.34 ? -0.16 : 0;
          return tone(LEAF, t, x, y);
        });
      }
    }, INK);
  }
  const trees = [tree(116, 46, 15), tree(136, 66, 12), tree(42, 52, 11)];

  const sign = bake(() => {
    tube([[46, 108], [46, 88]], 2.4, 2.4, BARK);
    poly([[34, 80], [55, 80], [61, 86], [55, 92], [34, 92]], (x, y) => tone(DIRT, (y < 82 ? 0.86 : y > 90 ? 0.3 : 0.6) + (noise(x * 0.15, y * 1.3) - 0.5) * 0.26, x, y));
    line(38, 85, 51, 85, BARK[1]); line(38, 88, 47, 88, BARK[1]);
    px(36, 83, ROCK[1]); px(36, 89, ROCK[1]);
  }, rgb("2a1410"));

  const rocks = bake(() => {
    ell(126, 116, 9, 6, ball(ROCK, 0.02, 0.3));
    ell(135, 119, 5, 3.6, ball(ROCK, -0.04, 0.3));
    ell(28, 112, 5.4, 4, ball(ROCK, 0.02, 0.3));
  }, INK);

  for (const [x, y] of [[30, 104], [40, 118], [56, 112], [52, 126], [62, 96], [34, 92], [104, 122], [118, 108], [128, 98], [110, 84], [134, 108], [96, 128], [52, 80], [108, 70], [68, 62], [120, 80], [56, 66], [104, 112]]) flowers.push([x, y]);

  function flower(x, y, big) {
    part(() => {
      if (big) {
        for (const [a, b] of [[0, -2.4], [-2.3, -0.7], [2.3, -0.7], [-1.4, 1.9], [1.4, 1.9]]) ell(x + a, y + b, 1.6, 1.6, WHITE);
        ell(x, y, 1.3, 1.3, rgb("ffc820"));
      } else {
        px(x, y - 1, WHITE); px(x - 1, y, WHITE); px(x + 1, y, WHITE); px(x, y + 1, rgb("dce4f4")); px(x, y, rgb("ffc820"));
      }
    }, GRASS[1]);
  }

  function render(f, p) {
    trees.forEach((L, i) => shear(L, y => wave(p, 1, i * 2) * Math.max(0, 76 - y) / 24));
    stamp(hill);
    // 丘を明るい光が通り抜ける
    gleam(-50 + p * 300, 26, 0.3, (x, y, c) => ((c >>> 8) & 255) > (c & 255));
    stamp(sign);
    stamp(rocks);
    flowers.forEach(([x, y], i) => {
      const sway = Math.round(wave(p, 2, x * 0.09) * 1.2);
      line(x, y + 4, x + sway, y + 1, GRASS[1]);
      flower(x + sway, y, y > 88 && i % 3 !== 2);
    });
    for (let i = 0; i < 16; i++) {
      const x = 24 + hash(i, 31) * 114, y = 94 + hash(31, i) * 30;
      if (Math.abs(x - 84) < 22) continue;
      const s = Math.round(wave(p, 2, x * 0.11 + 1) * 1.3);
      line(x, y, x - 2 + s, y - 4, GRASS[7]); line(x + 1, y, x + 1 + s, y - 5, GRASS[6]); line(x + 2, y, x + 4 + s, y - 3, GRASS[1]);
    }
    // ちょうちょ
    const bx = 72 + Math.sin(p * TAU) * 30, by = 34 + Math.sin(p * TAU * 2) * 8;
    const flap = Math.abs(Math.sin(p * TAU * 6));
    part(() => {
      const w = 4 + flap * 3.6;
      ell(bx - w * 0.65, by - 2, w * 0.7, 4.2, ball(R("c4780c eca818 ffd23c fff088"), 0.14));
      ell(bx + w * 0.65, by - 2, w * 0.7, 4.2, ball(R("c4780c eca818 ffd23c fff088")));
      ell(bx - w * 0.45, by + 2.4, w * 0.48, 2.6, rgb("f08c1c"));
      ell(bx + w * 0.45, by + 2.4, w * 0.48, 2.6, rgb("d8700c"));
      line(bx, by - 4, bx, by + 4, rgb("3a1c14"), 2);
    }, rgb("5a2c10"));
    spark(26, 56, 4.4 * pulse(f, 8, 14), rgb("fff6a0"), rgb("8a8a1a"));
    spark(146, 40, 4.4 * pulse(f, 28, 14), rgb("fff6a0"), rgb("8a8a1a"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_green_hill_path_hi;
},
function(){
const terr_river_bend_hi = (() => {
  // 曲がりくねる小川　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("102a24");
  const GRASS = R("0f3626 18522c 23702e 368c30 54aa32 7ac638 a6dc46 ceee66");
  const WATER = R("0c2c74 12439a 185cbc 2078d6 2e96e8 4cb4f2 7cd2f8 b4ecfc e6fcff");
  const SAND = R("5e3c24 87592e ae7e40 d0a45a e8c67c f8e2a4");
  const SOIL = R("241014 40201a 603422 844a2a a66834 c28a46");
  const ROCK = R("322838 4e4452 726a74 9c9498 c4beba ece8e0");
  const LEAF = R("0a2a2a 10422e 1c6034 2c803a 46a03e 6ebc46 a2d854");

  const topShape = [[34, 22], [130, 22], [142, 25], [148, 33], [150, 44], [150, 110], [147, 120], [138, 127], [128, 129], [36, 129], [26, 127], [17, 120], [14, 110], [14, 44], [16, 33], [22, 25]];
  const course = spline([[104, 18], [108, 32], [112, 46], [96, 60], [68, 68], [50, 80], [52, 94], [70, 103], [80, 116], [74, 132]], 24);

  // 川の中心線からの距離・流れに沿った位置・左右を事前に計算
  const dist = new Float32Array(N * N).fill(99);
  const along = new Float32Array(N * N);
  const side = new Float32Array(N * N);
  const halfW = [];
  let len = 0;
  for (let i = 0; i < course.length; i++) {
    const a = course[Math.max(0, i - 1)], b = course[Math.min(course.length - 1, i + 1)];
    if (i) len += Math.hypot(course[i][0] - course[i - 1][0], course[i][1] - course[i - 1][1]);
    const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
    const w = 9.5 + 5.5 * i / course.length + Math.sin(len * 0.09) * 1.2;
    const [cx, cy] = course[i];
    for (let y = Math.max(2, Math.floor(cy - 24)); y <= Math.min(N - 3, cy + 24); y++) {
      for (let x = Math.max(2, Math.floor(cx - 24)); x <= Math.min(N - 3, cx + 24); x++) {
        const d = Math.hypot(x - cx, y - cy) - w, j = y * N + x;
        if (d < dist[j]) {
          dist[j] = d; along[j] = len;
          side[j] = ((x - cx) * -ty + (y - cy) * tx) / tl / w;
        }
      }
    }
  }

  const water = [];
  const land = bake(() => {
    poly(topShape, (x, y) => {
      const j = y * N + x, d = dist[j] + (noise(x * 0.2, y * 0.2) - 0.5) * 2.2;
      if (d <= 0) return WATER[3];
      if (d < 1.6) return SAND[0];
      if (d < 4.4) return tone(SAND, 0.66 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.4 - (side[j] > 0 ? 0.14 : 0), x, y);
      if (d < 6) return GRASS[1];
      let t = 0.64 - (x - 60) * 0.0017 - (y - 40) * 0.0012 + (noise(x * 0.07, y * 0.09) - 0.5) * 0.34;
      const bl = hash(x, (y + (hash(x, 9) * 4 | 0)) >> 2);
      if (bl > 0.87) t += 0.12; else if (bl < 0.09) t -= 0.11;
      if (y < 25 || x < 17) t += 0.2;
      if (y > 126) t -= 0.18;
      return tone(GRASS, t, x, y);
    });
    // 手前の断面
    const BOT = [[14, 112], [20, 134], [38, 146], [82, 148], [126, 146], [144, 134], [150, 112]];
    const EDGE = [[14, 112], [20, 122], [32, 129], [82, 130], [132, 129], [144, 122], [150, 112]];
    area(14, 110, 150, 148, (x, y) => {
      const e = ridge(EDGE, x), b = ridge(BOT, x);
      if (y <= e || y > b || T[y * N + x]) return 0;
      const d = y - e;
      let t = 0.66 - d * 0.028 + (noise(x * 0.2, y * 0.34) - 0.5) * 0.36 - Math.max(0, x - 100) * 0.003;
      if (d < 3.4) return tone(GRASS, 0.3 - d * 0.05 + (hash(x, 3) > 0.6 ? 0.14 : 0), x, y);
      return tone(SOIL, t, x, y);
    });
    for (let i = 0; i < 20; i++) {
      const x = 24 + hash(i, 41) * 118, y = 135 + hash(41, i) * 9;
      if (Math.abs(x - 76) > 22) ell(x, y, 2 + hash(i, 4) * 2, 1.4 + hash(4, i), ball(ROCK, -0.12));
    }
  }, INK);

  // 画面上の水の画素
  for (const i of land.p) {
    const y = (i / N) | 0;
    if (dist[i] + (noise((i % N) * 0.2, y * 0.2) - 0.5) * 2.2 <= 0 && y <= 130) water.push(i);
  }

  const stones = bake(() => {
    let acc = 0;
    for (let i = 8; i < course.length - 6; i += 11) {
      const a = course[i - 1], b = course[i + 1];
      const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      const s = acc++ % 2 ? 1 : -1, off = 14.5 + 4.5 * i / course.length + hash(i, 1) * 2;
      const x = course[i][0] - ty / tl * off * s, y = course[i][1] + tx / tl * off * s;
      if (y < 26 || y > 124) continue;
      ell(x, y, 3 + hash(i, 2) * 2.6, 2.4 + hash(2, i) * 1.8, ball(ROCK, 0.06, 0.24));
      if (hash(i, 6) > 0.4) ell(x + 5, y + 2, 2.2, 1.8, ball(SAND, 0.02));
    }
  }, INK);

  function bush(x, y, r) {
    part(() => {
      for (const [a, b, s] of [[-0.7, 0.25, 0.66], [0.7, 0.28, 0.62], [0, -0.2, 0.9]]) {
        const cx = x + a * r, cy = y + b * r;
        ell(cx, cy, s * r + 0.8, s * r * 0.86 + 0.8, LEAF[1]);
        ell(cx, cy, s * r, s * r * 0.86, (i, j, u, v) => {
          const n = noise(i * 0.55, j * 0.55);
          return tone(LEAF, 0.52 - 0.28 * u - 0.38 * v + (n > 0.64 ? 0.18 : n < 0.34 ? -0.16 : 0), i, j);
        });
      }
    }, INK);
  }

  const decor = bake(() => {
    bush(38, 40, 12); bush(56, 32, 8); bush(134, 104, 12); bush(122, 116, 8); bush(30, 112, 8); bush(136, 36, 8);
    for (const [x, y, c] of [[52, 52, "ffffff"], [34, 62, "ff8ab0"], [66, 42, "ffe24a"], [128, 74, "ffffff"], [136, 88, "ffe24a"], [116, 96, "ff8ab0"], [30, 96, "ffffff"], [44, 118, "ffe24a"], [100, 118, "ffffff"], [138, 56, "ff8ab0"]]) {
      part(() => {
        px(x, y - 2, rgb(c)); px(x, y - 1, rgb(c)); px(x - 2, y, rgb(c)); px(x - 1, y, rgb(c)); px(x + 1, y, rgb(c)); px(x + 2, y, rgb(c)); px(x, y + 1, rgb(c)); px(x, y + 2, rgb(c));
        px(x - 1, y - 1, rgb(c)); px(x + 1, y + 1, rgb(c)); px(x, y, rgb("f09a10"));
      }, GRASS[1]);
    }
  }, 0);

  function render(f, p) {
    stamp(land);
    for (let k = 0; k < water.length; k++) {
      const i = water[k], x = i % N, y = (i / N) | 0;
      const q = side[i], d = dist[i], s = along[i];
      let t = 0.34 + Math.min(1, -d / 9) * -0.12 + 0.12 + q * 0.1;
      if (d > -2.4) t = 0.68;
      if (q < -0.55 && d < -1) t -= 0.16;
      // 川下へ流れる光の筋（1周48コマで継ぎ目なし）
      const lane = Math.floor((q + 1) * 3.4 + Math.sin(s * 0.11) * 0.5);
      const ph = (((s - f + lane * 11) % 24) + 24) % 24;
      const mid = Math.abs((((q + 1) * 3.4 + Math.sin(s * 0.11) * 0.5) % 1) - 0.5);
      if (ph < 9 && mid < 0.2 && d < -1.4) t += ph > 5 ? 0.46 : 0.24;
      else if (ph > 15 && ph < 19 && mid < 0.16) t -= 0.1;
      main[i] = tone(WATER, t, x, y);
    }
    // 手前から落ちる滝
    part(() => {
      area(60, 126, 92, 145, (x, y) => {
        const w = 13.5 + (y - 126) * 0.12, cx = 76 - (y - 126) * 0.16;
        if (Math.abs(x - cx) > w) return 0;
        const col = Math.floor((x - cx + 30) / 3);
        const ph = (((y - f * 1 + col * 7) % 12) + 12) % 12;
        let t = 0.5 + (ph < 4 ? 0.34 : ph < 6 ? 0.18 : 0) - Math.abs(x - cx) / w * 0.12;
        if (y < 129) t = 0.9;
        return tone(WATER, t, x, y);
      });
    }, WATER[1]);
    part(() => {
      for (let k = 0; k < 7; k++) {
        const q = (p * 4 + k * 0.37) % 1;
        ell(60 + k * 5, 146 - Math.sin(q * Math.PI) * 3, 3.6 + wave(p, 4, k * 2), 2.6, ball(WATER, 0.5));
      }
    }, WATER[2]);
    stamp(stones);
    // 川の中の岩
    for (const [x, y, r, ph] of [[99, 58, 4.4, 0], [56, 90, 4, 2]]) {
      part(() => ell(x, y + 2, r + 2 + wave(p, 3, ph), r * 0.6 + 1, WATER[7]), WATER[5]);
      part(() => ell(x, y, r, r * 0.8, ball(ROCK, 0.08, 0.3)), INK);
    }
    stamp(decor);
    // 岸辺の草むら
    for (const [x, y] of [[88, 38], [128, 52], [72, 52], [40, 74], [94, 80], [38, 100], [96, 106], [56, 120], [106, 34]]) {
      const s = Math.round(wave(p, 2, x * 0.13 + y * 0.07) * 1.7);
      part(() => {
        line(x, y, x - 3 + s, y - 7, GRASS[5], 2);
        line(x + 1, y, x + 1 + s, y - 10, GRASS[7], 2);
        line(x + 2, y, x + 5 + s, y - 6, GRASS[4], 2);
        ell(x + 1 + s, y - 10, 1.2, 2.4, SAND[2]);
      }, INK);
    }
    spark(100, 40, 4.4 * pulse(f, 4, 12), WATER[7], WATER[2]);
    spark(62, 72, 4.4 * pulse(f, 18, 12), WATER[7], WATER[2]);
    spark(68, 102, 4.4 * pulse(f, 32, 12), WATER[7], WATER[2]);
    spark(82, 56, 3.6 * pulse(f, 40, 12), WATER[7], WATER[2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_river_bend_hi;
},
function(){
const terr_rocky_mountain_hi = (() => {
  // ゴツゴツ岩山　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("22121c");
  const BROWN = R("22101a 3a1c20 562c22 763e26 98562c b87438 d2944e e8b86e f8daa0");
  const GRAY = R("1e1a2a 322c40 4a4456 66606e 88828a aca6a8 ccc6c2 eae4da");
  const GRASS = R("4a2a12 6e461a 9a6c22 c0942e deb83e f4d860 fcee98");

  const OUT = [[16, 134], [22, 120], [28, 112], [34, 100], [39, 94], [47, 66], [52, 70], [56, 68], [62, 60], [67, 48], [72, 36], [78, 20], [84, 30], [88, 34], [93, 31], [98, 44], [102, 52], [109, 57], [114, 50], [118, 44], [125, 58], [128, 72], [132, 88], [139, 92], [142, 108], [148, 134], [140, 142], [110, 146], [54, 146], [24, 142]];
  // 稜線より右側は影の面
  const SHADOWS = [
    [[78, 20], [84, 30], [88, 34], [93, 31], [98, 44], [102, 52], [109, 57], [100, 70], [102, 88], [95, 104], [106, 124], [99, 146], [75, 146], [86, 122], [75, 100], [83, 78], [75, 62], [82, 46]],
    [[47, 66], [52, 70], [56, 68], [62, 78], [58, 92], [69, 108], [60, 126], [67, 146], [47, 146], [50, 124], [43, 108], [52, 90], [46, 78]],
    [[118, 44], [125, 58], [128, 72], [132, 88], [139, 92], [142, 108], [148, 134], [140, 142], [119, 146], [127, 120], [114, 104], [123, 86], [115, 72], [121, 60]]
  ];
  const inside = (pts, x, y) => {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };

  const rock = bake(() => {
    poly(OUT, (x, y) => {
      const shadow = SHADOWS.some(s => inside(s, x + (noise(x * 0.18, y * 0.18) - 0.5) * 5, y));
      const warp = (noise(x * 0.055, y * 0.05) - 0.5) * 11 + (shadow ? (x - 80) * -0.2 : (x - 80) * 0.16);
      const v = (y + warp) / 10.5;
      const k = Math.floor(v), fr = v - k;
      const gray = hash(k, 17) > 0.58;
      let t = shadow ? 0.32 : 0.66;
      // 層の段差：上面は明るく、下端は影
      if (fr < 0.14) t += shadow ? 0.14 : 0.22;
      else if (fr > 0.86) t -= 0.2;
      t += (hash(k, 5) - 0.5) * 0.14;
      const f1 = noise(x * 0.22, y * 0.16), f2 = noise(x * 0.22 - 0.5, y * 0.16 - 0.5);
      t += (f1 - f2) * 0.55;
      t += (noise(x * 0.75, y * 0.75) - 0.5) * 0.14;
      if (y > 128) t -= (y - 128) * 0.012;
      return tone(gray ? GRAY : BROWN, t, x, y);
    });
    // 稜線の明るい縁
    const ridges = [
      [[78, 20], [82, 46], [75, 62], [83, 78], [75, 100], [86, 122], [76, 142]],
      [[47, 66], [46, 78], [52, 90], [43, 108], [50, 124], [48, 140]],
      [[118, 44], [121, 60], [115, 72], [123, 86], [114, 104], [127, 120], [121, 142]]
    ];
    for (const r of ridges) {
      for (let i = 1; i < r.length; i++) {
        line(r[i - 1][0] - 1, r[i - 1][1], r[i][0] - 1, r[i][1], i < 4 ? BROWN[8] : BROWN[6], 2);
        line(r[i - 1][0] + 1, r[i - 1][1] + 1, r[i][0] + 1, r[i][1] + 1, BROWN[1]);
      }
    }
    for (let i = 0; i < 12; i++) line(OUT[i][0] + 1, OUT[i][1] + 2, OUT[i + 1][0] + 1, OUT[i + 1][1] + 2, BROWN[7]);
    // ひび割れ
    for (const c of [[[67, 66], [71, 74], [68, 82], [73, 88]], [[97, 74], [94, 82], [99, 90]], [[36, 112], [41, 118], [38, 128]], [[62, 100], [58, 108], [63, 116], [62, 124]], [[132, 100], [129, 110], [133, 118]], [[104, 112], [110, 118], [106, 128]]]) {
      for (let i = 1; i < c.length; i++) {
        line(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1], BROWN[0]);
        line(c[i - 1][0] + 1, c[i - 1][1] + 1, c[i][0] + 1, c[i][1] + 1, BROWN[6]);
      }
    }
  }, INK);

  function boulder(x, y, rx, ry, ramp) {
    part(() => {
      poly([[x - rx, y + ry * 0.4], [x - rx * 0.7, y - ry * 0.6], [x - rx * 0.1, y - ry], [x + rx * 0.65, y - ry * 0.6], [x + rx, y + ry * 0.3], [x + rx * 0.6, y + ry], [x - rx * 0.6, y + ry]], (i, j) => {
        const u = (i - x) / rx, v = (j - y) / ry;
        let t = v < -0.3 + u * 0.3 ? 0.82 : u > 0.25 ? 0.3 : 0.58;
        t += (noise(i * 0.4, j * 0.4) - 0.5) * 0.3 - v * 0.08;
        return tone(ramp, t, i, j);
      });
    }, INK);
  }
  const boulders = bake(() => {
    boulder(35, 135, 13, 10, BROWN);
    boulder(22, 142, 7, 5, GRAY);
    boulder(56, 141, 9, 7, GRAY);
    boulder(93, 140, 12, 9, BROWN);
    boulder(106, 144, 7, 5, GRAY);
    boulder(128, 138, 13, 10, GRAY);
    boulder(142, 143, 6, 5, BROWN);
    for (let i = 0; i < 24; i++) {
      const x = 18 + hash(i, 51) * 128, y = 143 + hash(51, i) * 6;
      part(() => ell(x, y, 1.4 + hash(i, 3), 1.1, ball(i % 2 ? BROWN : GRAY, 0.1)), INK);
    }
  }, 0);

  // 上の輪郭に沿った画素（光の帯がなぞる）
  const crest = [];
  for (const i of rock.p) {
    const x = i % N, y = (i / N) | 0;
    if (y < 110 && y - 7 >= 0 && !inside(OUT, x, y - 6)) crest.push(i);
  }

  function tuft(x, y, s, p, ph) {
    const sw = wave(p, 2, ph) * 1.8;
    part(() => {
      for (let k = -3; k <= 3; k++) {
        const h = s * (1 - Math.abs(k) * 0.14 + hash(k + 5, x) * 0.2);
        const ex = x + k * s * 0.3 + sw, ey = y - h + Math.abs(k) * 1.4;
        curve([[x + k, y], [x + k * s * 0.17 + sw * 0.3, y - h * 0.65], [ex, ey]], GRASS[4 + ((k + 3) % 2)], 1);
        line(x + k + 1, y, x + k * s * 0.17 + 1 + sw * 0.3, y - h * 0.6, GRASS[2]);
      }
      ell(x, y, 5, 2, GRASS[2]);
    }, rgb("3a2010"));
  }

  function render(f, p) {
    stamp(rock);
    const pos = -20 + p * 260;
    for (const i of crest) {
      const x = i % N, y = (i / N) | 0, d = x + y * 0.6 - pos;
      if (d > 0 && d < 26 && main[i] !== INK) main[i] = lighten(main[i], d > 8 && d < 18 ? 0.8 : 0.4);
    }
    gleam(pos, 16, 0.3, (x, y) => y < 134);
    stamp(boulders);
    tuft(25, 134, 13, p, 0);
    tuft(49, 147, 12, p, 1.4);
    tuft(75, 145, 15, p, 2.8);
    tuft(114, 147, 13, p, 4);
    tuft(141, 134, 12, p, 5.2);
    // 砂ぼこり
    for (let k = 0; k < 7; k++) {
      const q = (p + k / 7) % 1;
      const x = 16 + q * 30 + (k * 43) % 100, y = 136 - q * 16 + (k % 3) * 5;
      const r = Math.sin(q * Math.PI) * (2.6 + (k % 3));
      if (r > 1) part(() => { ell(x, y, r, r * 0.78, ball(GRASS, 0.3)); ell(x + r, y + 1, r * 0.6, r * 0.5, ball(GRASS, 0.34)); }, BROWN[5]);
    }
    spark(78, 21, 5.4 * pulse(f, 4, 14), rgb("ffe9a0"), BROWN[3]);
    spark(118, 45, 4.6 * pulse(f, 22, 12), rgb("ffe9a0"), BROWN[3]);
    spark(47, 66, 4.6 * pulse(f, 36, 12), rgb("ffe9a0"), BROWN[3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_rocky_mountain_hi;
},
function(){
const terr_autumn_hill_hi = (() => {
  // 紅葉の丘　12fps・48コマ
  const N = 164;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  let T = main;

  function rgb(h) {
    const n = parseInt(h, 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  const R = s => s.split(" ").map(rgb);
  const WHITE = rgb("ffffff");
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 明るさ t(0〜1) を色階調へ。境目だけ軽い網点でなじませる
  function tone(ramp, t, x, y, d = 0.7) {
    const k = Math.floor(t * ramp.length + ((BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 1 && y > 1 && x < N - 2 && y < N - 2) T[y * N + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(N - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(N - 3, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (c) T[y * N + x] = c;
      }
    }
  }
  const val = (p, x, y, u, v) => typeof p === "function" ? p(x, y, u, v) : p;
  function rect(x, y, w, h, paint) { area(x, y, x + w - 1, y + h - 1, (i, j) => val(paint, i, j)); }
  function ell(cx, cy, rx, ry, paint, ang = 0) {
    const r = Math.max(rx, ry), ca = Math.cos(ang), sa = Math.sin(ang);
    area(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
      return u * u + v * v <= 1 ? val(paint, x, y, u * ca - v * sa, u * sa + v * ca) : 0;
    });
  }
  // 左上光源の球面陰影
  function ball(ramp, bias = 0, grain = 0) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + bias;
      if (v > 0.45 && u > 0 && d > 0.68) t += 0.13;
      if (grain) t += (noise(x * 0.45, y * 0.45) - 0.5) * grain;
      return tone(ramp, t, x, y);
    };
  }
  function poly(pts, paint) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.max(2, Math.ceil(lo)); y <= Math.min(N - 3, Math.floor(hi)); y++) {
      const xs = [], sy = y + 0.001;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(N - 3, Math.round(xs[i + 1])); x++) {
          const c = val(paint, x, y);
          if (c) T[y * N + x] = c;
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const sx = Math.round(x - (w - 1) / 2), sy = Math.round(y - (w - 1) / 2);
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(sx + a, sy + b, c);
      }
    }
  }
  function spline(p, steps = 12) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) {
    const s = spline(p);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w);
  }
  // x に対するなめらかな高さ（輪郭線の定義用）
  function ridge(p, x) {
    let i = 0;
    while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    const h = c[0] - b[0], t = clamp((x - b[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    const m1 = (c[1] - a[1]) / (c[0] - a[0]) * h, m2 = (d[1] - b[1]) / (d[0] - b[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m2;
  }
  // 丸い筒（枝・茎・柄）
  function cap(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1);
    area(Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const r = r0 + (r1 - r0) * s;
      const ex = (x - x0 - s * dx) / r, ey = (y - y0 - s * dy) / r, d = ex * ex + ey * ey;
      if (d > 1) return 0;
      let t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
      if (tex) t += tex(x, y);
      return tone(ramp, t, x, y);
    });
  }
  const near = new Float32Array(N * N);
  // なめらかな曲がった筒（茎・幹・枝）。r0=始点の太さ、r1=終点の太さ
  function tube(pts, r0, r1, ramp, tex) {
    const s = spline(pts, 6);
    near.fill(2);
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], r = r0 + (r1 - r0) * i / (s.length - 1);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      area(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (x, y) => {
        const u = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L, 0, 1);
        const ex = (x - a[0] - u * dx) / r, ey = (y - a[1] - u * dy) / r, d = ex * ex + ey * ey, j = y * N + x;
        if (d > 1 || d >= near[j]) return 0;
        near[j] = d;
        const t = 0.14 + 0.84 * Math.max(0, -0.46 * ex - 0.56 * ey + 0.69 * Math.sqrt(1 - d));
        return tone(ramp, tex ? t + tex(x, y) : t, x, y);
      });
    }
  }
  // 葉・花びら。s=根元0→先端1、q=幅方向-1〜1
  function blade(bx, by, ang, len, wid, bend, prof, paint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = bx + ca * len, ty = by + sa * len, ex = tx - sa * bend, ey = ty + ca * bend;
    area(Math.min(bx, tx, ex) - wid, Math.min(by, ty, ey) - wid, Math.max(bx, tx, ex) + wid, Math.max(by, ty, ey) + wid, (x, y) => {
      const dx = x - bx, dy = y - by, s = (dx * ca + dy * sa) / len;
      if (s < 0 || s > 1) return 0;
      const t = dy * ca - dx * sa - bend * s * s, w = wid * prof(s);
      return w > 0 && Math.abs(t) <= w ? paint(s, t / w, x, y) : 0;
    });
  }
  const pointed = s => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s, 0.75))), 0.8);

  // 部品を輪郭付きで焼き込み、画素の一覧にする
  function bake(fn, edge = 0, lit = 0) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; fn(); T = prev;
    const p = [], c = [];
    for (let i = N; i < N * N - N; i++) {
      if (buf[i]) { p.push(i); c.push(buf[i]); continue; }
      if (!edge) continue;
      if (buf[i - N] || buf[i - 1]) { p.push(i); c.push(edge); }
      else if (buf[i + N] || buf[i + 1]) { p.push(i); c.push(lit || edge); }
    }
    return { p: Int32Array.from(p), c: Uint32Array.from(c) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const p = L.p, c = L.c;
    for (let k = 0; k < p.length; k++) {
      const x = p[k] % N + dx, y = ((p[k] / N) | 0) + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  // 行ごとに横へずらす（風になびく）
  function shear(L, fx, dy = 0) {
    const p = L.p, c = L.c;
    let row = -1, dx = 0;
    for (let k = 0; k < p.length; k++) {
      const py = (p[k] / N) | 0;
      if (py !== row) { row = py; dx = Math.round(fx(py)); }
      const x = p[k] % N + dx, y = py + dy;
      if (x > 0 && y > 0 && x < N - 1 && y < N - 1) T[y * N + x] = c[k];
    }
  }
  const scratch = new Uint32Array(N * N);
  // 毎コマ描く部品：作業面に描いて輪郭を付け、そのまま重ねる
  function part(fn, edge = 0, lit = 0, ox = 0, oy = 0) {
    const prev = T;
    scratch.fill(0);
    T = scratch; fn(); T = prev;
    const shift = oy * N + ox;
    for (let i = N, end = N * N - N; i < end; i++) {
      let c = scratch[i];
      if (!c) {
        if (!edge) continue;
        if (scratch[i - N] || scratch[i - 1]) c = edge;
        else if (scratch[i + N] || scratch[i + 1]) c = lit || edge;
        else continue;
      }
      const j = i + shift;
      if (j >= 0 && j < N * N) T[j] = c;
    }
  }
  function lighten(c, k) {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに走る光沢帯（暗い輪郭線は残す）
  function gleam(pos, w, k, test) {
    for (let y = 2; y < N - 2; y++) {
      const a = Math.max(2, Math.ceil(pos - y * 0.6)), b = Math.min(N - 3, Math.floor(pos + w - y * 0.6));
      for (let x = a; x <= b; x++) {
        const i = y * N + x, c = main[i];
        if (!c || (c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) < 170) continue;
        if (test && !test(x, y, c)) continue;
        const d = (x + y * 0.6 - pos) / w;
        main[i] = lighten(c, d > 0.3 && d < 0.7 ? k : k * 0.5);
      }
    }
  }
  // 十字のきらめき
  function spark(x, y, r, tint, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    for (const [a, b] of pts) {
      for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(x + a + c, y + b + d, edge);
    }
    for (const [a, b] of pts) px(x + a, y + b, r > 1 && Math.abs(a) + Math.abs(b) >= r - 1 && (a || b) ? tint : WHITE);
  }
  // f が at から len コマの間だけ 0→1→0
  const pulse = (f, at, len) => {
    const d = (f - at + 48) % 48;
    return d < len ? Math.sin((d + 0.5) / len * Math.PI) : 0;
  };
  const wave = (p, k = 1, ph = 0) => Math.sin(p * TAU * k + ph);

  const INK = rgb("32101a");
  const RED = R("3e0a18 681020 961620 c22420 e4401c f8681e ff962e ffc456");
  const YEL = R("62300a 8e500a ba760c e49e10 fcc21c ffdc3a fff06a fffab8");
  const GRASS = R("3c2414 5e3a16 865818 aa7a1e c89c28 e0bc3a f2da60");
  const SOIL = R("241014 3e1e18 5c3020 7e4628 9e6232 bc8244");
  const ROCK = R("3a2a36 5a4a52 80706e a8988c cec0ac");
  const BARK = R("221012 381a14 542a18 744020 965a2c b87a3c");

  const TOP = [[13, 122], [28, 108], [54, 98], [82, 94], [110, 98], [136, 108], [151, 122]];
  const GBOT = [[13, 122], [26, 131], [56, 137], [82, 138], [108, 137], [138, 131], [151, 122]];
  const BBOT = [[13, 122], [22, 138], [48, 147], [82, 149], [116, 147], [142, 138], [151, 122]];

  function fallen(x, y, ramp, k) {
    const a = hash(k, 61) * TAU, ca = Math.cos(a), sa = Math.sin(a) * 0.6;
    part(() => {
      poly([[x + ca * 5, y + sa * 5], [x - sa * 3.4, y + ca * 1.8], [x - ca * 5, y - sa * 5], [x + sa * 3.4, y - ca * 1.8]], (i, j) => tone(ramp, 0.62 + (j < y ? 0.18 : -0.1), i, j));
      line(x - ca * 3.6, y - sa * 3.6, x + ca * 3.6, y + sa * 3.6, ramp[2]);
    }, rgb("5a2410"));
  }

  const hill = bake(() => {
    area(13, 110, 151, 149, (x, y) => {
      if (y <= ridge(GBOT, x) || y > ridge(BBOT, x)) return 0;
      const d = y - ridge(GBOT, x);
      return tone(SOIL, 0.64 - d * 0.036 - Math.max(0, x - 90) * 0.003 + (noise(x * 0.22, y * 0.3) - 0.5) * 0.34 - (d < 2.5 ? 0.2 : 0), x, y);
    });
    for (let i = 0; i < 18; i++) {
      const x = 28 + hash(i, 71) * 108, y = ridge(GBOT, x) + 4 + hash(71, i) * 4;
      ell(x, y, 2 + hash(i, 8) * 2, 1.4 + hash(8, i), ball(ROCK, -0.1));
    }
    area(13, 92, 151, 140, (x, y) => {
      const top = ridge(TOP, x), bot = ridge(GBOT, x);
      if (y < top || y > bot + Math.sin(x * 0.8) * 1.2) return 0;
      let t = 0.6 - (x - 70) * 0.0028 - (y - top) * 0.004 + (noise(x * 0.09, y * 0.13) - 0.5) * 0.3;
      const bl = hash(x, (y + (hash(x, 5) * 4 | 0)) >> 2);
      if (bl > 0.85) t += 0.14; else if (bl < 0.1) t -= 0.13;
      if (y - top < 2.5) t += 0.22;
      if (y > bot - 3) t -= 0.2;
      return tone(GRASS, t, x, y);
    });
    // 木の根元の影
    ell(52, 108, 24, 5, (x, y) => (T[y * N + x] && (x + y) % 2 === 0 ? GRASS[1] : 0));
    ell(116, 112, 21, 5, (x, y) => (T[y * N + x] && (x + y) % 2 === 0 ? GRASS[1] : 0));
    for (let i = 0; i < 52; i++) {
      const x = 22 + hash(i, 81) * 120, top = ridge(TOP, x) + 4, bot = ridge(GBOT, x) - 3;
      fallen(x, top + hash(81, i) * Math.max(1, bot - top), i % 3 === 0 ? YEL : RED, i);
    }
    ell(84, 126, 8, 5.4, ball(ROCK, 0.02, 0.3));
    ell(92, 129, 4.4, 3.2, ball(ROCK, -0.04, 0.3));
  }, INK);

  const trunk = (pts, r0, r1) => tube(pts, r0, r1, BARK, (x, y) => {
    const n = noise(x * 0.9, y * 0.18);
    return n > 0.62 ? -0.2 : n < 0.34 ? 0.14 : 0;
  });
  const trunks = bake(() => {
    trunk([[52, 110], [54, 92], [50, 74], [52, 52]], 7, 3.4);
    trunk([[52, 84], [40, 70], [32, 58]], 3.4, 1.8);
    trunk([[52, 78], [64, 66], [74, 56]], 3, 1.6);
    trunk([[46, 110], [52, 104], [60, 111]], 3, 2);
    trunk([[116, 114], [114, 96], [117, 80], [116, 60]], 6, 3);
    trunk([[115, 90], [104, 76], [98, 66]], 2.8, 1.6);
    trunk([[116, 84], [128, 72], [134, 62]], 2.8, 1.6);
    trunk([[111, 114], [116, 107], [123, 115]], 2.6, 1.8);
  }, INK);

  // 葉のかたまりを重ねた樹冠
  function canopy(clumps, ramp, edge, seed) {
    return bake(() => {
      clumps.forEach(([cx, cy, r], n) => {
        part(() => {
          ell(cx, cy, r - 2, r - 2, (x, y, u, v) => tone(ramp, 0.32 - 0.14 * u - 0.2 * v, x, y));
          const count = Math.round(r * r * 0.3);
          for (let i = 0; i < count; i++) {
            const q = Math.sqrt((i + 0.5) / count), a = i * 2.39996 + n + seed;
            const x = cx + Math.cos(a) * q * r, y = cy + Math.sin(a) * q * r;
            const lit = 0.5 - (Math.cos(a) * 0.55 + Math.sin(a) * 0.72) * q * 0.36 + (hash(i, n + seed) - 0.5) * 0.3;
            const ang = hash(n, i) * TAU;
            ell(x + 0.8, y + 1, 3.4, 2.1, tone(ramp, lit - 0.24, i, n), ang);
            ell(x, y, 3.2, 1.9, ramp[clamp(Math.floor(lit * ramp.length), 1, ramp.length - 1)], ang);
            if (i % 4 === 0 && lit > 0.58) px(x - 1, y - 1, ramp[ramp.length - 1]);
          }
        }, edge);
      });
    }, INK);
  }
  const redCrown = canopy([[52, 32, 19], [33, 45, 16], [72, 44, 17], [38, 62, 13], [66, 63, 13], [52, 50, 20]], RED, rgb("5a0c1c"), 2);
  const yelCrown = canopy([[118, 46, 17], [101, 60, 14], [135, 60, 14], [105, 76, 10], [131, 76, 10], [118, 63, 18]], YEL, rgb("7a3c0a"), 9);

  function leafShape(x, y, rot, ramp) {
    part(() => {
      const c = Math.cos(rot), s = Math.sin(rot);
      const at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      poly([at(5.4, 0), at(1.4, 1.6), at(1, 4.4), at(-1.4, 2), at(-4.6, 1.4), at(-2.6, 0), at(-4.6, -1.4), at(-1.4, -2), at(1, -4.4), at(1.4, -1.6)], (i, j) => tone(ramp, 0.7 - (j - y) * 0.06, i, j));
      line(x - c * 5, y - s * 5, x + c * 2, y + s * 2, ramp[2]);
    }, INK);
  }

  function render(f, p) {
    stamp(hill);
    stamp(trunks);
    shear(redCrown, y => wave(p, 1, (y - 30) * 0.03) * 2.2 * Math.max(0, 82 - y) / 60);
    shear(yelCrown, y => wave(p, 1, 2 + (y - 40) * 0.03) * 2 * Math.max(0, 92 - y) / 58);
    // 舞い落ちる葉
    const starts = [[30, 56, RED], [72, 58, RED], [56, 72, RED], [100, 68, YEL], [138, 72, YEL], [44, 66, RED], [122, 80, YEL], [84, 46, RED]];
    starts.forEach(([x0, y0, ramp], k) => {
      const q = (p + k * 0.375) % 1;
      const y = y0 + q * (126 - y0 + (k % 3) * 4);
      const x = x0 + Math.sin(q * TAU * 1.5 + k) * 9 + (k % 2 ? 5 : -5) * q;
      leafShape(x, y, Math.sin(q * TAU * 2 + k) * 1.3 + k, ramp);
    });
    for (const [x, y] of [[24, 114], [40, 130], [100, 132], [142, 116], [70, 108], [128, 128]]) {
      const s = Math.round(wave(p, 2, x * 0.1) * 1.6);
      part(() => {
        line(x - 1, y, x - 5 + s, y - 5, GRASS[5]); line(x + 1, y, x + s, y - 7, GRASS[6]); line(x + 3, y, x + 7 + s, y - 5, GRASS[5]);
      }, BARK[1]);
    }
    spark(18, 30, 4.4 * pulse(f, 6, 14), rgb("ffd24a"), rgb("8a4a10"));
    spark(146, 30, 4.4 * pulse(f, 26, 14), rgb("ffd24a"), rgb("8a4a10"));
    spark(84, 78, 3.8 * pulse(f, 40, 14), rgb("ffd24a"), rgb("8a4a10"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    T = main;
    render(f, f / 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_autumn_hill_hi;
}
]);
