window.pixelBatch("8211-hi",[
function(){
const karst_underground_siphon_hi = (() => {
  // 岩底へ水が吸い込まれるカルスト呑み口　12fps・48コマ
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
  const strata = (x, y) => {
    const w = y * 0.14 + noise(x * 0.06, y * 0.06) * 3 + x * 0.015;
    return (w - Math.floor(w) < 0.13 ? -0.18 : 0) + TX.stone(x, y);
  };
  const lime = mat(["#2a2a3c", "#48485c", "#6a6a7c", "#90909c", "#b6b4b8", "#d8d4cc", "#f2efe4"], { tex: strata, k: 0.8 });
  const cliff = mat(["#1a1828", "#2e2c40", "#47455a", "#626074", "#827f90"], { tex: strata, k: 0.7 });
  const moss = mat(["#16321a", "#26541e", "#408024", "#66a82c", "#9ccc48"], { tex: (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.5 });
  const WATER = ["#041430", "#08285a", "#0c4488", "#1266b0", "#1e8cd0", "#3cb2e4", "#72d4f0", "#b8f0fa", "#ffffff"].map(rgb);
  const CX = 84, CY = 74;
  const ground = layer(() => {
    part(() => mpoly([[12, 80], [22, 110], [46, 128], [80, 140], [118, 132], [144, 110], [153, 80], [120, 100], [60, 104]]), cliff, { R: 10 });
    part(() => mpoly([[10, 76], [16, 52], [30, 44], [36, 26], [58, 30], [74, 17], [96, 24], [112, 18], [126, 36], [144, 44], [146, 62], [154, 80], [142, 104], [118, 122], [86, 128], [56, 122], [28, 108]]), lime, { R: 12 });
    part(() => mpoly([[34, 30], [44, 14], [58, 32], [46, 40]]), lime, { R: 7 });
    part(() => mpoly([[106, 22], [122, 12], [134, 38], [116, 40]]), lime, { R: 7 });
    part(() => mpoly([[134, 46], [150, 40], [154, 66], [140, 68]]), lime, { R: 6 });
  });
  // 水面：呑み口と左下へ伸びる流れ
  const water = [];
  const wmask = bake(() => {
    moval(CX, CY, 50, 34);
    mpoly([[38, 82], [58, 104], [42, 126], [44, 150], [14, 150], [14, 128], [26, 106]]);
  }, mat(["#08285a", "#1266b0"]), { R: 4, line: "#20243c" });
  for (let y = 0; y < wmask.h; y++) for (let x = 0; x < wmask.w; x++) {
    const X = x + wmask.x, Y = y + wmask.y;
    if (!mask[Y * N + X]) continue;
    const u = X - CX, v = (Y - CY) * 1.45;
    const edge = !mask[Y * N + X - 3] || !mask[Y * N + X + 3] || !mask[(Y - 3) * N + X] || (Y < 147 && !mask[(Y + 3) * N + X]);
    water.push([Y * N + X, X, Y, Math.atan2(v, u), Math.hypot(u, v), edge, noise(X * 0.14, Y * 0.14)]);
  }
  const rocks = [
    [[14, 66], [26, 58], [36, 70], [30, 82], [16, 80]], [[118, 96], [134, 88], [144, 100], [132, 114], [120, 110]],
    [[58, 110], [72, 106], [80, 118], [68, 126], [56, 120]], [[124, 42], [138, 50], [134, 62], [122, 56]],
    [[44, 134], [56, 128], [64, 142], [52, 152], [44, 148]]
  ];
  const front = layer(() => {
    for (const r of rocks) part(() => mpoly(r), lime, { R: 6 });
    for (const [x, y, rx] of [[24, 62, 9], [134, 94, 10], [68, 111, 8], [52, 34, 9], [118, 28, 7], [144, 56, 6], [22, 100, 7]]) {
      part(() => { moval(x, y, rx, 4); moval(x - 4, y + 2, 5, 3); moval(x + 5, y + 2, 4, 3); }, moss, { R: 4 });
    }
    for (const [x, y] of [[28, 46], [98, 26], [142, 80], [96, 132]]) {
      for (const d of [-3, 0, 3]) seg(x + d, y, x + d * 1.7, y - 7 + Math.abs(d), rgb(d ? "#408024" : "#9ccc48"), 1);
    }
    path([[40, 48], [46, 40], [52, 42]], rgb("#2a2a3c"));
    path([[112, 30], [106, 38], [110, 44]], rgb("#2a2a3c"));
    path([[100, 134], [106, 126], [104, 120]], rgb("#100e1c"));
  });
  function render(t) {
    over(ground);
    blit(wmask);
    const ph = t / 48 * TAU;
    for (const [i, x, y, a, r, edge, nz] of water) {
      const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
      let c;
      if (r < 40 || (y < 96 && x > 40)) {
        const sw = Math.sin(a * 3 + Math.log(r + 4) * 9 + ph * 2);
        const sw2 = Math.sin(a * 5 + r * 0.22 + ph * 3 + nz * 4);
        let l = clamp((r - 12) / 34, 0, 1) * 4.2 + sw * 1.15 + b - 0.4;
        if (sw > 0.9 && sw2 > 0.2 && r > 17) l = 6.6 + b;
        if (sw2 > 0.96 && r > 22) l = 7.5;
        c = WATER[clamp(Math.floor(l), 0, 7)];
        if (r < 17 + Math.sin(a * 6 + ph * 4) * 1.6) {
          c = WATER[r < 13 ? 0 : 1];
          if (r < 13) c = rgb("#030818");
        }
      } else {
        // 流れ込む帯
        const flow = (x * 0.55 - y * 0.83) * 0.3 + ph * 4 + nz * 5;
        const s = Math.sin(flow) + Math.sin(flow * 0.5 + x * 0.3) * 0.5;
        c = WATER[s > 1.15 ? 7 : s > 0.75 ? 5 : clamp(Math.floor(3 + s + b - 0.5), 2, 5)];
      }
      if (edge && r > 30 && Math.sin(x * 0.7 + y * 0.9 + ph * 4) > 0.55) c = WATER[b > 0.4 ? 8 : 7];
      screen[i] = c;
    }
    // 呑み口の岩縁と白い泡
    for (let a = 0; a < 140; a++) {
      const an = a / 140 * TAU;
      if (Math.sin(an) < 0.1) {
        box(CX + Math.cos(an) * 14, CY + Math.sin(an) * 14 / 1.45, 2, 2, rgb("#0a1c3c"));
      }
    }
    for (let k = 0; k < 30; k++) {
      const u = ((k * 0.137 + t / 48 * 2) % 1);
      const an = k * 2.39996 - t / 48 * TAU * 2 - u * 2.5;
      const r = 36 - u * 20 + (k % 3) * 2;
      const x = Math.round(CX + Math.cos(an) * r), y = Math.round(CY + Math.sin(an) * r / 1.45);
      const s = u < 0.15 ? 1 : u < 0.75 ? 3 : 2;
      box(x, y, s, Math.max(1, s - 1), WATER[8]);
      if (s > 2) { dot(x + 3, y + 1, WATER[7]); dot(x - 1, y + 1, WATER[7]); }
    }
    over(front);
    // 岩に当たる飛沫と滴
    for (const [x, y, o] of [[58, 108, 0], [118, 96, 16], [40, 82, 32]]) {
      const u = ((t + o) % 24) / 24;
      if (u < 0.6) {
        for (const s of [-1, 0, 1]) {
          const px = x + s * u * 12, py = y - Math.sin(u / 0.6 * Math.PI) * (9 - Math.abs(s) * 3);
          box(px, py, 2, 2, WATER[u < 0.35 ? 8 : 7]);
          dot(px + 1, py + 2, WATER[5]);
        }
      }
    }
    glint(64, 58, Math.round(pulse(t, 4, 10, 48) * 4));
    glint(110, 84, Math.round(pulse(t, 28, 10, 48) * 4));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return karst_underground_siphon_hi;
},
function(){
const bg_namib_dead_trees_dune_hi = (() => {
  // 橙の大砂丘と白い塩盤の枯れ木景　12fps・48コマ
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
  const bark = mat(["#0a040c", "#1c0c12", "#34181a", "#532a22", "#7c4630"], { tex: TX.woodV, line: "#06020a", k: 0.9 });
  const SKY = ["#0c3c9c", "#1454b8", "#1e70d0", "#3090e0", "#50aeea", "#7cc8f0", "#acdef4", "#d8eef4"].map(rgb);
  const SAND = ["#5c140c", "#8c240c", "#b83c0c", "#dc5810", "#f27818", "#ff9828", "#ffb848", "#ffd880"].map(rgb);
  const PAN = ["#8c7480", "#b49c9c", "#d4bcb0", "#ebdccc", "#f8efe0", "#fffcf4"].map(rgb);
  const crest = [[10, 84], [26, 78], [46, 66], [66, 50], [82, 37], [94, 31], [101, 36], [112, 48], [128, 62], [142, 68], [154, 74]];
  const ridgeY = x => {
    for (let i = 1; i < crest.length; i++) {
      if (x <= crest[i][0]) {
        const a = crest[i - 1], b = crest[i];
        return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
      }
    }
    return 74;
  };
  const scene = layer(() => {
    for (let y = 10; y < 154; y++) for (let x = 10; x < 154; x++) {
      const dx = Math.max(17 - x, x - 146, 0), dy = Math.max(17 - y, y - 146, 0);
      if (dx * dx + dy * dy > 50) continue;
      const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
      let c;
      const ry = ridgeY(x);
      const far = 92 + Math.sin(x * 0.05 + 2) * 9 - (x < 40 ? (40 - x) * 0.55 : 0);
      if (y < ry && y < far - 4) {
        c = SKY[clamp(Math.floor((y - 10) / 80 * 7.2 + b - 0.3), 0, 7)];
      } else {
        // 稜線からうねって下りる明暗の境
        const spine = 94 + Math.sin((y - 31) * 0.085) * 13 + (y - 31) * 0.16;
        const lit = x < spine;
        const rip = Math.sin((y - ry) * 0.75 + Math.sin(x * 0.09) * 2.4 + (lit ? x * 0.12 : -x * 0.2));
        let l = lit ? 4.7 - (y - ry) / 45 + rip * 0.45 : 2.0 - (x - spine) / 80 + rip * 0.3 + (y - ry) / 70;
        if (lit && x > spine - 3) l += 1.6;
        if (y - ry < 2) l = lit ? 7 : 3;
        c = SAND[clamp(Math.floor(l + b - 0.5), 0, 7)];
      }
      if (y > far) {
        const l = 2.6 + (y - far) / 14 - (x > 100 ? 0.7 : 0) + Math.sin(x * 0.11 + y * 0.6) * 0.45;
        c = SAND[clamp(Math.floor(5.6 - l * 0.6 + b - 0.5), 1, 6)];
      }
      const floor = 106 + Math.sin(x * 0.07) * 2.5;
      if (y > floor) {
        const l = (y - floor) / 11 + 2 + (noise(x * 0.09, y * 0.18) - 0.5) * 2.2;
        c = PAN[clamp(Math.floor(l + b * 0.8 - 0.4), 1, 5)];
        if (y - floor < 2) c = PAN[1];
      }
      screen[y * N + x] = c;
    }
    // 塩盤のひび割れ（遠近で大きくなる六角の網目）
    const pts = [];
    for (let j = 0; j < 8; j++) {
      const y = 108 + j * j * 0.62 + j * 2.4;
      const w = 10 + j * 3.4;
      pts.push({ y, w, off: j % 2 ? w / 2 : 0, j });
    }
    const crack = (x0, y0, x1, y1) => {
      const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n + (hash(x, 3) > 0.7 ? 1 : 0));
        if (y < 110 || y > 151 || x < 12 || x > 151 || !screen[y * N + x]) continue;
        screen[y * N + x] = PAN[0];
        if (screen[(y + 1) * N + x] && y > 120) screen[(y + 1) * N + x] = PAN[5];
      }
    };
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1];
      const node = (r, i) => [i * r.w + r.off + (hash(i, r.j) - 0.5) * r.w * 0.5, r.y + (hash(r.j, i) - 0.5) * 4];
      for (let i = 0; i * a.w < 160; i++) {
        const p = node(a, i), q = node(a, i + 1);
        crack(p[0], p[1], q[0], q[1]);
        if ((i + j) % 2 === 0) { const s = node(b, Math.round((p[0] - b.off) / b.w)); crack(p[0], p[1], s[0], s[1]); }
      }
    }
    // 枠
    const frame = bake(() => { mrect(10, 10, 144, 144, 8); cut(() => mrect(13, 13, 138, 138, 6)); },
      mat(["#2a0c14", "#4c1a18", "#742c1c", "#a04824"], { base: 0.4 }), { R: 2 });
    blit(frame);
  });
  function shadow(x, y, dx, len) {
    for (let i = 0; i < len; i++) {
      const X = x + Math.round(dx * i / len), Y = y + Math.round(i * 0.12);
      for (let w = 0; w < (i < len * 0.6 ? 2 : 1); w++) dot(X, Y + w, rgb("#8c6470"));
    }
  }
  function tree(limbs) {
    part(() => { for (const [p, w0, w1] of limbs) mtube(p, w0, w1); }, bark, { R: 3 });
  }
  const trees = layer(() => {
    shadow(48, 141, 38, 38);
    shadow(110, 124, 24, 24);
    shadow(132, 115, 13, 13);
    tree([
      [[[48, 142], [46, 126], [50, 112], [45, 96], [47, 84]], 9, 4],
      [[[49, 114], [62, 103], [66, 90], [76, 84]], 5, 1.5],
      [[[65, 92], [63, 80], [68, 72]], 2.5, 1],
      [[[46, 98], [32, 90], [28, 76], [19, 70]], 4.5, 1.2],
      [[[30, 82], [20, 84], [16, 80]], 2, 1],
      [[[47, 86], [52, 72], [48, 62]], 3.5, 1],
      [[[51, 76], [60, 68], [61, 61]], 2, 1],
      [[[30, 78], [33, 66]], 2, 1],
      [[[42, 141], [36, 146]], 4, 1.5], [[[53, 141], [61, 145]], 4, 1.5]
    ]);
    tree([
      [[[110, 125], [112, 112], [108, 100], [111, 90]], 5.5, 3],
      [[[109, 103], [99, 95], [97, 84]], 3, 1], [[[100, 95], [92, 92]], 2, 1],
      [[[111, 92], [120, 84], [122, 74]], 3, 1], [[[119, 85], [129, 82]], 2, 1],
      [[[111, 92], [108, 80]], 2.5, 1]
    ]);
    tree([[[[132, 115], [133, 103], [131, 95]], 3, 2], [[[132, 102], [139, 96], [141, 90]], 2, 1], [[[131, 97], [126, 90]], 2, 1]]);
  });
  function render(t) {
    over(scene);
    // 太陽
    const r = 11 + Math.sin(t / 24 * TAU) * 0.8;
    for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) {
      const d = Math.hypot(x, y), b = BAYER[((y + 40) & 3) * 4 + ((x + 40) & 3)] / 16;
      if (d < r) dot(33 + x, 31 + y, rgb(d < r - 3 ? "#fffdf0" : "#ffec8c"));
      else if (d < r + 7 && b < (r + 7 - d) / 13) dot(33 + x, 31 + y, rgb("#d8eef4"));
    }
    // 流れる薄雲
    for (const [x0, y, w] of [[50, 24, 24], [112, 19, 18]]) {
      const x = x0 + Math.round(Math.sin(t / 48 * TAU) * 5);
      box(x, y, w, 2, rgb("#d8eef4"));
      box(x + 5, y - 2, w - 9, 2, rgb("#ffffff"));
      box(x - 7, y + 2, w - 4, 1, rgb("#7cc8f0"));
    }
    // 稜線から舞う砂煙
    for (let k = 0; k < 150; k++) {
      const u = (hash(k, 7) + t / 48 * (k % 3 === 0 ? 2 : 1)) % 1;
      const sx = 82 + hash(k, 8) * 18;
      const x = sx + u * (30 + hash(k, 9) * 16);
      const y = ridgeY(sx) - 1 - Math.sin(u * 2.2) * (3 + hash(k, 10) * 12) + u * 3 + Math.sin(u * 9 + k) * 1.5;
      if (x > 148) continue;
      const s = u < 0.45 && k % 2 ? 2 : 1;
      box(x, y, s + (k % 5 === 0 ? 2 : 0), s, rgb(u < 0.3 ? "#ffd880" : u < 0.65 ? "#ffb848" : "#f4c89c"));
    }
    over(trees);
    // 風で転がる砂粒
    for (let k = 0; k < 9; k++) {
      const x = 14 + ((hash(k, 2) * 136 + t / 48 * 136) % 136);
      const y = 118 + hash(k, 3) * 28;
      box(x, y, 3, 1, PAN[2]);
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
return bg_namib_dead_trees_dune_hi;
},
function(){
const char_neon_tube_bender_hi = (() => {
  // 赤く光るガラス管を曲げるネオン職人　12fps・48コマ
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
  const skin = mat(["#7c3430", "#b05a44", "#da8662", "#f4ae84", "#ffcea4", "#ffe8c8"], { base: 0.66, g: 0.2 });
  const hair = mat(["#1a0a10", "#341418", "#582420", "#84422a", "#b26a38"], { tex: TX.fur, spec: 0.2 });
  const shirt = mat(["#0e1838", "#1a2a58", "#284078", "#3c5c9c", "#5c82bc"], { tex: TX.weave });
  const apron = mat(["#2a1810", "#4a2c1a", "#6e4626", "#946436", "#b8864c", "#d8ac70"], { tex: TX.speck });
  const glove = mat(["#4a2408", "#7c400c", "#b06414", "#de8c20", "#f8b440", "#ffd880"], { tex: TX.speck });
  const goggle = mat(["#1a1c30", "#3a405c", "#666e8c", "#9ca6bc", "#dce4ee"], { spec: 0.5, shin: 10, k: 0.9 });
  const lens = mat(["#041c58", "#0a3ea0", "#146cd8", "#2ea4f4", "#8adcff", "#e4faff"], { spec: 0.3, g: 0.5 });
  const bench = mat(["#1e0e10", "#3a1c16", "#5c301e", "#82482a", "#a8663a"], { tex: TX.wood });
  const person = layer(() => {
    part(() => mpoly([[52, 78], [70, 72], [94, 72], [112, 78], [122, 96], [118, 140], [46, 140], [42, 96]]), shirt, { R: 14 });
    part(() => mpoly([[64, 90], [100, 90], [112, 140], [52, 140]]), apron, { R: 8 });
    part(() => { mtube([[68, 92], [62, 74]], 5); mtube([[96, 92], [102, 74]], 5); }, apron, { R: 2.5 });
    for (const x of [68, 96]) { disc(x, 92, 2, 2, rgb("#dce4ee")); dot(x, 93, rgb("#3a405c")); }
    for (let x = 58; x < 108; x += 4) dot(x, 126, rgb("#e8c890"));
    seg(72, 74, 82, 84, rgb("#5c82bc"), 2);
    seg(92, 74, 82, 84, rgb("#5c82bc"), 2);
    part(() => mrect(74, 64, 17, 14, 4), skin, { R: 7 });
    part(() => { moval(82, 30, 31, 23); moval(56, 44, 8, 13); moval(108, 44, 8, 13); }, hair, { R: 14 });
    part(() => { moval(54, 49, 6, 8); moval(110, 49, 6, 8); }, skin, { R: 5 });
    part(() => mpoly(bez([56, 34], [54, 66], [70, 75], [82, 75], 14).concat(bez([82, 75], [94, 75], [110, 66], [108, 34], 14))), skin, { R: 17 });
    part(() => mpoly([[54, 38], [55, 22], [68, 12], [90, 10], [106, 18], [111, 38], [100, 28], [96, 38], [88, 27], [74, 36], [74, 28], [62, 34]]), hair, { R: 8 });
    path(bez([66, 20], [74, 14], [88, 14], [96, 19]), rgb("#c88448"));
    part(() => mtube([[54, 44], [110, 44]], 6), mat(["#120c16", "#2a2232", "#463c50"]), { R: 3 });
    for (const x of [68, 96]) {
      part(() => moval(x, 47, 13, 12), goggle, { R: 5 });
      part(() => moval(x, 47, 9, 8.5), lens, { R: 8 });
    }
    part(() => mrect(79, 44, 7, 4, 1), goggle, { R: 2 });
    seg(64, 63, 70, 63, rgb("#ec8878"), 2);
    seg(95, 63, 101, 63, rgb("#ec8878"), 2);
    box(81, 59, 3, 2, rgb("#b05a44"));
  });
  const table = layer(() => {
    part(() => mrect(10, 136, 144, 10, 3), bench, { R: 4 });
    part(() => mrect(16, 145, 132, 9, 2), bench, { R: 3 });
    for (const x of [40, 90, 124]) seg(x, 146, x, 152, rgb("#1e0e10"));
    part(() => mrect(16, 129, 26, 8, 3), goggle, { R: 4 });
    part(() => mrect(23, 116, 12, 15, 2), goggle, { R: 5 });
    for (let y = 119; y < 129; y += 3) seg(24, y, 33, y, rgb("#3a405c"));
    part(() => mtube([[124, 133], [148, 133]], 5), mat(["#4a5a78", "#8aa0c0", "#c8d8ec", "#ffffff"]), { R: 2.5 });
    part(() => mtube([[128, 127], [150, 130]], 4), mat(["#1a6a70", "#30a8ac", "#80e8e0", "#e0fffa"]), { R: 2 });
  });
  // ハート形に曲げた管と両端の電極
  const heart = bez([82, 104], [60, 78], [34, 100], [56, 118], 30)
    .concat(bez([56, 118], [66, 126], [76, 130], [82, 136], 14))
    .concat(bez([82, 136], [88, 130], [98, 126], [108, 118], 14))
    .concat(bez([108, 118], [130, 100], [104, 78], [82, 104], 30));
  const hands = [-1, 1].map(s => bake(() => {
    const x = 82 + s * 34;
    moval(x, 112, 10, 11);
    mtube([[x - s * 4, 106], [x - s * 12, 104]], 8, 6);
    mtube([[x - s * 3, 114], [x - s * 12, 115]], 8, 6);
    mtube([[x - s * 3, 120], [x - s * 10, 123]], 7, 6);
  }, glove, { R: 6 }));
  const arms = [-1, 1].map(s => bake(() => mtube([[82 + s * 32, 84], [82 + s * 52, 108], [82 + s * 40, 116]], 17, 12), shirt, { R: 8 }));
  const cuffs = [-1, 1].map(s => bake(() => mtube([[82 + s * 45, 107], [82 + s * 38, 120]], 9), apron, { R: 4 }));
  function render(t) {
    const flick = [9, 10, 23].includes(t % 48) ? 1 : 0;
    const glow = 0.5 + 0.5 * Math.sin(t / 16 * TAU);
    over(person);
    over(table);
    // まばたき代わりのレンズの反射
    for (const x of [68, 96]) {
      const off = ((t * 1.5) % 48) - 20;
      for (let y = -7; y <= 7; y++) {
        const xx = Math.round(off - y * 0.6);
        if (xx * xx + y * y < 56) box(x + xx, 47 + y, 2, 1, rgb("#c8f0ff"));
      }
      box(x - 6, 42, 3, 2, rgb("#ffffff"));
      disc(x + 1, 48, 2, 3, rgb("#06245c"));
      dot(x, 46, rgb("#ffffff"));
    }
    if (!flick) {
      box(69, 66, 27, 1, rgb("#ffa4b4"));
    }
    path(bez([74, 66], [78, 71 + Math.round(glow)], [86, 71 + Math.round(glow)], [90, 66]), rgb("#7c2430"), 2);
    arms.forEach(a => blit(a));
    cuffs.forEach(a => blit(a));
    // 管の発光（外周の光→管→芯）
    const c0 = rgb(flick ? "#6c1c50" : "#b80c70"), c1 = rgb(flick ? "#a03a78" : glow > 0.5 ? "#ff48b0" : "#f02c9c"), c2 = rgb(flick ? "#d890b8" : "#ffd8f4");
    if (!flick) {
      const reach = 6 + Math.round(glow * 2);
      for (let i = 0; i < heart.length; i++) {
        const [x, y] = heart[i];
        for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
          const d = Math.hypot(dx, dy);
          const X = Math.round(x) + dx, Y = Math.round(y) + dy;
          if (d > 3.5 && d <= reach && ((X + Y) & 1) === 0 && (d < 5.5 || (X & 1) === 0)) dot(X, Y, rgb("#ff8ad0"));
        }
      }
    }
    for (const [x, y] of heart) disc(x, y, 3.6, 3.6, c0);
    for (const [x, y] of heart) disc(x, y, 2.3, 2.3, c1);
    path(heart, c2, 1);
    const k = (t * 2) % heart.length;
    for (let i = 0; i < 6; i++) {
      const p = heart[(k + i) % heart.length];
      box(p[0] - 1, p[1] - 1, 2, 2, rgb("#ffffff"));
    }
    hands.forEach((h, i) => {
      blit(h);
      const x = 82 + (i ? 34 : -34), s = i ? 1 : -1;
      for (const y of [108, 117]) seg(x - s * 10, y + 1, x - s * 3, y, rgb("#7c400c"));
      box(x + s * 3 - 1, 107, 3, 2, rgb("#ffd880"));
    });
    // 作業台のバーナー炎
    const fh = 9 + [0, 2, 4, 2, 1, 3][t % 6];
    part(() => mpoly([[24, 115], [25, 115 - fh * 0.6], [29 + (t % 4 < 2 ? 0 : 1), 115 - fh * 1.3], [33, 115 - fh * 0.6], [34, 115]]), mat(["#0a2a90", "#1864e0", "#34b4ff", "#a0ecff"]), { R: 4, line: "#0a1a60" });
    part(() => moval(29, 112, 2, 4), mat(["#a0e8ff", "#ffffff"]), { line: 0 });
    // 管の光が手元を照らす粒
    for (let i = 0; i < 5; i++) {
      const u = (t / 24 + i / 5) % 1;
      const a = i * 2.2 + 0.4;
      if (!flick) glint(82 + Math.cos(a) * (34 + u * 14), 106 + Math.sin(a) * (28 + u * 8), Math.round(Math.sin(u * Math.PI) * 3), rgb("#ffe0f6"), rgb("#d01880"));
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
return char_neon_tube_bender_hi;
},
function(){
const luthier_soundpost_setter_hi = (() => {
  // バイオリンの魂柱を立てるS字細棒　12fps・48コマ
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
  const brass = mat(["#3a1c06", "#6c3c08", "#a46c10", "#d49c20", "#f4c844", "#ffea8c", "#fffbe0"], { spec: 0.5, shin: 9, k: 1, tex: TX.brush });
  const spruce = mat(["#6a3812", "#9c6024", "#c8883a", "#e6ae58", "#f8d080", "#ffecb4"], { tex: TX.woodV, spec: 0.12 });
  const maple = mat(["#2a0c08", "#521a0c", "#802e10", "#aa4a18", "#d06c24", "#ee9a40"], { tex: (x, y) => TX.wood(x, y) + Math.sin(x * 0.55 + noise(x * 0.1, y * 0.1) * 4) * 0.09, spec: 0.4, shin: 20 });
  const grain = mat(["#5c3010", "#8c541e", "#bc7c30", "#dea250", "#f4c878"], { tex: TX.wood });
  const plate = layer(() => {
    part(() => mpoly([[62, 138], [142, 128], [153, 140], [72, 152]]), maple, { R: 4 });
    part(() => mpoly([[62, 138], [142, 128], [141, 122], [61, 132]]), grain, { R: 3 });
    part(() => mpoly([[61, 131], [140, 121], [128, 112], [50, 122]]), spruce, { R: 3 });
    for (let k = 0; k < 6; k++) seg(56 + k * 14, 123 - k * 1.7, 66 + k * 14, 130 - k * 1.8, rgb("#c8883a"));
    path(bez([66, 122], [78, 112], [80, 128], [94, 116]), rgb("#3a1408"), 2);
    disc(66, 122, 2, 2, rgb("#3a1408"));
    disc(94, 116, 2, 2, rgb("#3a1408"));
  });
  const post = bake(() => { mrect(115, 68, 17, 51, 3); moval(123, 119, 8, 4); }, spruce, { R: 8 });
  const postTop = bake(() => moval(123, 68, 8, 4), grain, { R: 3 });
  const curve = bez([108, 36], [88, -2], [28, 14], [42, 56], 30)
    .concat(bez([42, 56], [56, 96], [102, 80], [92, 122], 30).slice(1))
    .concat(bez([92, 122], [86, 146], [46, 154], [32, 134], 24).slice(1))
    .concat(bez([32, 134], [22, 116], [44, 104], [52, 118], 16).slice(1));
  const PIV = [66, 90];
  function tool(q) {
    return memo(q, () => {
      const a = q * 0.012;
      const pts = turn(curve, PIV[0], PIV[1], a);
      const tip = turn([[108, 36], [116, 52], [128, 62], [120, 44], [113, 33]], PIV[0], PIV[1], a);
      const wrap = turn(curve.slice(40, 58), PIV[0], PIV[1], a);
      const keep = screen.slice();
      const buf = layer(() => {
        part(() => mtube(pts, 9, 9), brass, { R: 4.5 });
        part(() => mpoly([tip[0], tip[4], tip[3], tip[2], tip[1]]), brass, { R: 4 });
        seg(tip[0][0] + 4, tip[0][1] + 3, tip[2][0] - 2, tip[2][1] - 3, rgb("#fffbe0"));
        const e = pts[pts.length - 1];
        part(() => moval(e[0], e[1], 6, 6), brass, { R: 5 });
        part(() => mtube(wrap, 13), mat(["#1c0a14", "#3a1420", "#5c2430", "#843a3c", "#aa5a48"], { tex: (x, y) => ((x + y * 2) % 5 < 1 ? -0.24 : 0) }), { R: 6 });
        for (const i of [0, wrap.length - 1]) part(() => moval(wrap[i][0], wrap[i][1], 7, 7), brass, { R: 4 });
        path(turn(curve.slice(4, 30), PIV[0], PIV[1], a).map(p => [p[0] - 1, p[1] - 2]), rgb("#fffbe0"));
        path(turn(curve.slice(68, 88), PIV[0], PIV[1], a).map(p => [p[0] - 2, p[1] - 1]), rgb("#fffbe0"));
      });
      screen.set(keep);
      return { buf, pts, tip: tip[2] };
    });
  }
  function render(t) {
    const s = Math.sin(t / 48 * TAU);
    const q = Math.round(s * 5);
    const lean = 0.5 - 0.5 * Math.cos(t / 48 * TAU);
    const tilt = (1 - lean) * 0.2;
    over(plate);
    // 魂柱は少し傾いた状態から立ち上がる
    for (let y = 0; y < post.h; y++) {
      const Y = post.y + y, dx = Math.round((119 - Y) * tilt * 0.9);
      for (let x = 0; x < post.w; x++) {
        const c = post.p[y * post.w + x];
        if (c) dot(post.x + x + dx, Y, c);
      }
    }
    const off = Math.round(51 * tilt * 0.9);
    blit(postTop, off, 0);
    for (const r of [5, 3]) for (let a = 0; a < 40; a++) dot(123 + off + Math.cos(a / 40 * TAU) * r, 68 + Math.sin(a / 40 * TAU) * r / 2, rgb("#9c6024"));
    const pose = tool(q);
    over(pose.buf);
    if (lean > 0.9) {
      const r = Math.round((lean - 0.9) * 55);
      glint(123, 61, r, rgb("#ffffff"), rgb("#a46c10"));
      for (const k of [-1, 1]) seg(123 + k * 12, 122, 123 + k * (16 + r), 120 - r, rgb("#f4c844"), 2);
    }
    const i = (t * 3) % 100;
    const p = pose.pts[Math.min(pose.pts.length - 1, i)];
    glint(p[0] - 1, p[1] - 2, Math.round(Math.sin((i / 100) * Math.PI) * 4), rgb("#ffffff"), rgb("#a46c10"));
    glint(128, 34, Math.round(pulse(t, 20, 12, 48) * 5), rgb("#fff4b0"), rgb("#a46c10"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return luthier_soundpost_setter_hi;
},
function(){
const octopus_chromatophore_skin_hi = (() => {
  // 色が波打つタコの変色皮膚断面　12fps・48コマ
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
  const top = mat(["#6a2438", "#9c3e4c", "#c86264", "#e68c80", "#f8b4a0", "#ffd8c4"], { tex: TX.speck, spec: 0.3, base: 0.6, g: 0.3 });
  const wall = mat(["#38102c", "#5c1c3c", "#86304c", "#b04c60", "#d07478"], { tex: (x, y) => { const w = y * 0.28 + noise(x * 0.07, y * 0.07) * 3; return (w - Math.floor(w) < 0.2 ? -0.17 : 0) + TX.speck(x, y); } });
  const sucker = mat(["#8a4858", "#bc7880", "#e2aaa4", "#f8d4c4", "#fff0e4"], { spec: 0.3 });
  const outline = [[12, 66], [20, 42], [44, 28], [74, 22], [108, 26], [136, 38], [153, 62], [148, 86], [126, 102], [94, 110], [58, 108], [28, 96]];
  const smooth = pts => {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
      out.push(...bez(b, [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6], c, 8));
    }
    return out;
  };
  const rim = smooth(outline);
  const base = layer(() => {
    part(() => { mpoly(rim.map(p => [p[0], p[1] + 30])); mpoly([[12, 66], [153, 62], [153, 90], [12, 96]]); }, wall, { R: 9 });
    for (const [x, y, r] of [[30, 122, 9], [52, 134, 11], [80, 140, 12], [109, 134, 11], [132, 119, 9]]) {
      part(() => moval(x, y, r, r * 0.85), sucker, { R: 7 });
      part(() => moval(x, y + 1, r * 0.55, r * 0.45), wall, { R: 3, line: "#8a4858" });
      disc(x, y + 1, 2, 1, rgb("#38102c"));
      box(x - r * 0.6, y - r * 0.55, 3, 2, rgb("#ffffff"));
    }
    part(() => mpoly(rim), top, { R: 16 });
    path(rim.concat([rim[0]]).filter(p => p[1] > 66).slice(0, 60), rgb("#ffd8c4"));
  });
  // 色素胞を千鳥に配置
  const inside = bake(() => mpoly(rim), top, { R: 3 });
  const cells = [];
  {
    const m = mask.slice();
    for (let j = 0; j < 14; j++) {
      for (let i = 0; i < 18; i++) {
        const x = Math.round(16 + i * 9 + (j % 2) * 4.5 + (hash(i, j) - 0.5) * 3.5);
        const y = Math.round(28 + j * 6.4 + (hash(j, i) - 0.5) * 2.5);
        if (x > 156 || y > 110) continue;
        let ok = true;
        for (const [dx, dy] of [[-7, 0], [7, 0], [0, -5], [0, 6]]) if (!m[(y + dy) * N + x + dx]) ok = false;
        if (ok) cells.push({ x, y, s: 2.5 + hash(i + 40, j) * 1.8, n: hash(i, j + 40) });
      }
    }
  }
  const PAL = [
    ["#3c0a10", "#8c1c10", "#d8420c", "#ff7a18", "#ffc060"],
    ["#4a1004", "#9c3404", "#e06c08", "#ffa41c", "#ffdc80"],
    ["#2c2008", "#6c5c0c", "#a8a018", "#dcd83c", "#fcf8a0"],
    ["#042c2c", "#085c54", "#10947c", "#28d0a4", "#a0fcd8"],
    ["#041c48", "#083c80", "#0c6cb4", "#20a8e0", "#90e8ff"]
  ].map(c => c.map(rgb));
  function render(t) {
    over(base);
    const ph = t / 48 * TAU;
    for (const c of cells) {
      const d = Math.hypot(c.x - 56, (c.y - 62) * 1.5);
      const w = Math.sin(d * 0.085 - ph + (c.n - 0.5) * 0.7);
      const k = w > 0.55 ? 4 : w > 0.2 ? 3 : w > -0.05 ? 2 : w > -0.45 ? 1 : 0;
      const col = PAL[k];
      const r = c.s * (0.88 + 0.34 * Math.abs(w)) * (c.n > 0.86 ? 0.65 : 1);
      disc(c.x, c.y + 1, r, r * 0.76, col[0]);
      disc(c.x, c.y, r - 0.6, r * 0.72 - 0.6, col[2]);
      disc(c.x - 0.6, c.y - 0.6, r * 0.55, r * 0.4, col[3]);
      dot(c.x - 1.4, c.y - 1.2, col[4]);
      if (k === 0 && c.n < 0.25) dot(c.x + 1, c.y, col[1]);
      // 小さな黄色素胞
      const g = Math.sin(d * 0.085 - ph + 1.6);
      if (g > 0) disc(c.x + 5, c.y + 3, g * 1.3, g, PAL[w > 0 ? 3 : 1][3]);
      else dot(c.x + 5, c.y + 3, rgb("#a04450"));
    }
    // ぬめりの光沢
    const sweep = 8 + (t / 48) * 190;
    for (let y = 26; y < 106; y++) {
      const x = Math.round(sweep - (y - 26) * 0.55);
      for (let w = -3; w <= 3; w++) {
        const X = x + w, i = y * N + X;
        if (X > 12 && X < 152 && screen[i] && ((X + y) & 1) === 0 && Math.abs(w) < 3) screen[i] = mix(screen[i], rgb("#ffffff"), Math.abs(w) < 2 ? 0.55 : 0.3);
      }
    }
    for (const [x, y, n] of [[40, 40, 0], [118, 42, 16], [132, 76, 32]]) {
      const r = Math.round(pulse(t, n, 12, 48) * 4);
      glint(x, y, r);
    }
    path(bez([30, 46], [42, 34], [58, 30], [72, 29]), rgb("#ffe8dc"), 2);
    disc(25, 53, 1, 1, rgb("#ffe8dc"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return octopus_chromatophore_skin_hi;
},
function(){
const cast_iron_chrysanthemum_trivet_hi = (() => {
  // 透かし菊模様の黒い南部鉄製ポット敷き　12fps・48コマ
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
  const iron = mat(["#08080f", "#14141e", "#232432", "#363849", "#505466", "#747a8e", "#a4aabc", "#d8dce8"], { tex: (x, y) => (hash(x, y) - 0.5) * 0.19 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.15, spec: 0.45, shin: 10, base: 0.46, g: 0.36, k: 0.9, line: "#05050a" });
  const side = mat(["#05050a", "#101018", "#1c1d2a", "#2c2e3e", "#414455"], { tex: TX.speck, line: "#05050a" });
  const CX = 82, CY = 75, SY = 0.83;
  const P = (a, r) => [CX + Math.cos(a) * r, CY + Math.sin(a) * r * SY];
  const petal = (a, r0, r1, half) => {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, r = r0 + (r1 - r0) * u;
      const w = half * Math.pow(Math.sin(Math.PI * (0.08 + u * 0.82)), 0.75) * (u > 0.85 ? (1 - u) * 6.6 : 1);
      pts.push([r, w]);
    }
    return pts.map(([r, w]) => P(a - w / r, r)).concat(pts.reverse().map(([r, w]) => P(a + w / r, r)));
  };
  function design() {
    moval(CX, CY, 69, 69 * SY);
    cut(() => moval(CX, CY, 58, 58 * SY));
    for (let i = 0; i < 16; i++) mpoly(petal(i / 16 * TAU, 32, 60, 10));
    cut(() => { for (let i = 0; i < 16; i++) mpoly(petal(i / 16 * TAU, 38, 55, 6.4)); });
    for (let i = 0; i < 16; i++) mtube([P(i / 16 * TAU, 34), P(i / 16 * TAU, 56)], 2);
    moval(CX, CY, 37, 37 * SY);
    cut(() => moval(CX, CY, 33, 33 * SY));
    for (let i = 0; i < 12; i++) mpoly(petal((i + 0.5) / 12 * TAU, 14, 36, 7.5));
    cut(() => { for (let i = 0; i < 12; i++) mpoly(petal((i + 0.5) / 12 * TAU, 20, 31, 3)); });
    moval(CX, CY, 18, 18 * SY);
  }
  const top = bake(design, iron, { R: 4 });
  const wallL = bake(design, side, { R: 3 });
  const feet = [-Math.PI / 2 + TAU / 2, TAU / 4, 0].map(a => {
    const p = P(a, 58);
    return bake(() => mpoly([[p[0] - 9, p[1]], [p[0] + 9, p[1]], [p[0] + 6, p[1] + 22], [p[0] - 6, p[1] + 22]]), side, { R: 5 });
  });
  const still = layer(() => {
    feet.forEach(f => blit(f));
    for (let d = 5; d > 0; d -= 1) blit(wallL, 0, d);
        blit(top);
    for (let i = 0; i < 40; i++) {
      const [x, y] = P(i / 40 * TAU, 63.5);
      part(() => moval(x, y, 2.2, 2), iron, { R: 2 });
      dot(x - 1, y - 1, rgb("#d8dce8"));
    }
    for (let a = 0; a < 420; a++) {
      const an = a / 420 * TAU;
      const [x, y] = P(an, 67.5);
      dot(x, y, rgb(Math.sin(an + 0.75) < -0.2 ? "#a4aabc" : "#232432"));
    }
    part(() => moval(CX, CY, 13, 13 * SY), iron, { R: 9 });
    for (let k = 1; k < 26; k++) {
      const r = Math.sqrt(k) * 2.2, a = k * 2.39996;
      const [x, y] = P(a, r);
      box(x, y, 2, 1, rgb("#747a8e"));
      dot(x, y + 1, rgb("#0b0b14"));
    }
  });
  const lit = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!still[y * N + x]) continue;
    const dx = x - CX, dy = (y - CY) / SY, r = Math.hypot(dx, dy);
    if (r <= 69.5) lit.push([y * N + x, x, y, Math.atan2(dy, dx), r, still[y * N + x]]);
  }
  const HI = rgb("#f4f6ff"), MID = rgb("#a8b0cc");
  function render(t) {
    over(still);
    const a0 = t / 48 * TAU;
    for (const [i, x, y, a, r, c] of lit) {
      if ((c & 255) < 24) continue;
      // 中心を挟んで向き合う二本の銀灰色の光が巡る
      let d = Math.abs((((a - a0) % Math.PI) + Math.PI * 1.5) % Math.PI - Math.PI / 2);
      d += (hash(x, y) - 0.5) * 0.12;
      const w = 0.3;
      if (d < w) {
        const k = (1 - d / w) * (0.3 + 0.55 * Math.min(1, r / 50));
        screen[i] = mix(c, k > 0.55 ? HI : MID, Math.round(k * 6) / 6);
      }
    }
    const g = P(a0, 63.5), h = P(a0 + Math.PI, 46);
    glint(g[0], g[1], 5, rgb("#ffffff"), rgb("#363849"));
    glint(h[0], h[1], 2 + Math.round(Math.sin(t / 12 * TAU)), rgb("#ffffff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cast_iron_chrysanthemum_trivet_hi;
},
function(){
const fx_jade_bamboo_mist_hi = (() => {
  // 翡翠の朝霧と露玉が渦巻く清涼結界　12fps・48コマ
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
  const JADE = ["#052c2a", "#0a4a3e", "#106c54", "#1c9270", "#34b88c", "#62d8aa", "#9cf0c8", "#d0fce4", "#f6fff8"].map(rgb);
  const leafM = mat(["#0a3418", "#155c22", "#248430", "#42ac3a", "#76d04c", "#b8ee74"], { spec: 0.2 });
  const dew = mat(["#0a5478", "#128ab0", "#26bcdc", "#6ae4f4", "#b4f8fc", "#ffffff"], { spec: 0.4, shin: 20, line: "#06344c" });
  const CX = 82, CY = 86;
  const field = [];
  for (let y = 12; y < 156; y++) for (let x = 8; x < 156; x++) {
    const dx = x - CX, dy = (y - CY) / 0.88, r = Math.hypot(dx, dy);
    if (r > 74) continue;
    field.push([y * N + x, x, y, Math.atan2(dy, dx), r, noise(x * 0.085, y * 0.085), noise(x * 0.21 + 30, y * 0.21)]);
  }
  const drops = [[52, 0, 6], [108, 10, 7], [76, 19, 5], [124, 29, 5], [40, 36, 5], [94, 41, 6]];
  const leafSprite = q => memo("l" + q, () => bake(() => {
    const a = q / 24 * TAU, c = Math.cos(a), s = Math.sin(a);
    const p = (u, v) => [40 + u * c - v * s, 40 + u * s + v * c];
    mpoly([p(-13, 0), p(-7, -4), p(1, -4.5), p(14, 0), p(1, 3.5), p(-7, 3)]);
    mtube([p(-17, 1), p(-12, 0)], 2);
  }, leafM, { R: 3 }));
  function leafAt(i, t) {
    const a = i * TAU / 4 + t / 48 * TAU / 1 + 0.5;
    const x = CX + Math.cos(a) * 58, y = CY + Math.sin(a) * 50;
    const q = ((Math.round((a + Math.PI / 2) / TAU * 24) % 24) + 24) % 24;
    blit(leafSprite(q), Math.round(x) - 40, Math.round(y) - 40);
    seg(x - Math.cos(q / 24 * TAU) * 8, y - Math.sin(q / 24 * TAU) * 8, x + Math.cos(q / 24 * TAU) * 9, y + Math.sin(q / 24 * TAU) * 9, rgb("#c8f488"));
  }
  function render(t) {
    const ph = t / 48 * TAU;
    for (const [i, x, y, a, r, n1, n2] of field) {
      const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
      const arm = Math.cos(a * 3 - r * 0.115 + ph * 3 + (n1 - 0.5) * 2.6);
      const fine = Math.sin(a * 6 - r * 0.21 + ph * 6 + n2 * 3);
      const fall = r < 54 ? 1 : 1 - (r - 54) / 20;
      const den = (arm * 0.62 + fine * 0.14 + (n2 - 0.5) * 0.45 + 0.34) * fall + (r < 26 ? (26 - r) / 30 : 0);
      if (den < 0.14 + (r > 54 ? b * 0.25 : 0)) continue;
      let l = den * 5.6 + (r < 30 ? (30 - r) / 11 : 0) - (y - CY) / 75 + b - 0.2;
      if (den < 0.22) l = 0;
      screen[i] = JADE[clamp(Math.floor(l), 0, 8)];
    }
    for (let i = 0; i < 4; i++) leafAt(i, t);
    part(() => moval(CX, CY, 12, 12), mat(["#1c9270", "#62d8aa", "#b4f8d4", "#e8fff0", "#ffffff"], { spec: 0.3 }), { R: 12, line: "#106c54" });
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU - ph * 2;
      box(CX + Math.cos(a) * 17, CY + Math.sin(a) * 15, 2, 2, JADE[8]);
    }
    for (const [x, off, r] of drops) {
      const u = ((t + off) % 48) / 48;
      const yy = Math.round(132 - u * 118 + Math.sin(u * Math.PI * 3) * 4);
      const xx = Math.round(x + Math.sin(u * TAU + off) * 6);
      if (u < 0.84) {
        const s = u < 0.12 ? r * (0.45 + u * 4.6) : r;
        const top = Math.max(12, yy - s * 2.1);
        part(() => { moval(xx, yy, s, s); mpoly([[xx, top], [xx + s * 0.92, yy - s * 0.3], [xx - s * 0.92, yy - s * 0.3]]); }, dew, { R: s });
        box(xx - s * 0.55, yy - s * 0.3, 2, 3, rgb("#ffffff"));
        dot(xx + s * 0.4, yy + s * 0.5, rgb("#d8ffff"));
        for (let k = 1; k < 4; k++) box(xx - 1, yy + s + k * 4, 2, 2, rgb(k < 2 ? "#6ae4f4" : "#26bcdc"));
      } else {
        const v = (u - 0.84) / 0.16;
        glint(xx, Math.max(20, yy), Math.round(r * (1 - v) + 1), rgb("#ffffff"), rgb("#128ab0"));
        for (let k = 0; k < 4; k++) {
          const a = k * TAU / 4 + TAU / 8;
          box(xx + Math.cos(a) * (4 + v * 10), Math.max(20, yy) + Math.sin(a) * (4 + v * 10), 2, 2, rgb("#26bcdc"));
        }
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
return fx_jade_bamboo_mist_hi;
},
function(){
const velodrome_last_lap_bell_hi = (() => {
  // 最終周回を告げる自転車競技場の鐘　12fps・48コマ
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
  const gold = mat(["#4a2404", "#804806", "#b8780a", "#e4aa14", "#ffd63a", "#ffee84", "#fffcd8"], { spec: 0.5, shin: 14, k: 0.95, tex: TX.brush, base: 0.55 });
  const silver = mat(["#1c2036", "#414864", "#727c98", "#a8b2c8", "#dce2ee", "#ffffff"], { spec: 0.45, shin: 10, k: 0.9, tex: TX.brush });
  const red = mat(["#3c0410", "#720a1a", "#ac1424", "#dc2a2c", "#fc5c48", "#ffa088"], { spec: 0.3 });
  const BX = 72;
  const stand = layer(() => {
    part(() => mrect(22, 140, 110, 12, 4), silver, { R: 5 });
    part(() => mrect(32, 130, 88, 12, 3), silver, { R: 5 });
    for (const x of [28, 126]) { part(() => moval(x, 146, 3, 3), gold, { R: 3 }); }
    part(() => mpoly([[BX - 16, 131], [BX - 9, 116], [BX + 9, 116], [BX + 16, 131]]), silver, { R: 7 });
    part(() => mrect(BX - 7, 106, 15, 13, 3), silver, { R: 6 });
    // 打撃レバーの支柱
    part(() => mrect(122, 80, 10, 52, 3), silver, { R: 5 });
    part(() => moval(127, 80, 9, 9), silver, { R: 8 });
    // 周回札の代わりのチェッカー帯
    for (let j = 0; j < 2; j++) for (let i = 0; i < 14; i++) box(48 + i * 4, 133 + j * 3, 4, 3, rgb((i + j) % 2 ? "#14182c" : "#f4f6fc"));
  });
  const bell = bake(() => {
    mpoly(bez([BX - 44, 104], [BX - 30, 92], [BX - 40, 36], [BX, 34], 30).concat(bez([BX, 34], [BX + 40, 36], [BX + 30, 92], [BX + 44, 104], 30)));
  }, gold, { R: 30 });
  const lip = bake(() => mrect(BX - 48, 100, 97, 12, 6), gold, { R: 6 });
  const cap = [
    bake(() => mrect(BX - 11, 29, 23, 9, 4), gold, { R: 4 }),
    bake(() => { moval(BX, 23, 9, 9); cut(() => moval(BX, 23, 3.5, 3.5)); }, gold, { R: 3 })
  ];
  function bellDraw(dx) {
    blit(cap[1], dx, 0);
    blit(cap[0], dx, 0);
    blit(bell, dx, 0);
    blit(lip, dx, 0);
    const O = (x, y, w, h, c) => box(x + dx, y, w, h, rgb(c));
    for (const [y, w] of [[90, 30], [50, 21]]) {
      for (let x = -w; x <= w; x++) {
        const yy = y + Math.round(4 * (1 - (x * x) / (w * w)));
        O(BX + x, yy, 1, 1, "#804806");
        O(BX + x, yy + 1, 1, 1, x < 8 ? "#fff4a0" : "#e4aa14");
      }
    }
    path(bez([BX - 16 + dx, 44], [BX - 28 + dx, 52], [BX - 24 + dx, 72], [BX - 29 + dx, 86]), rgb("#fffcd8"), 3);
    path(bez([BX - 10 + dx, 56], [BX - 14 + dx, 66], [BX - 14 + dx, 76], [BX - 16 + dx, 84]), rgb("#ffee84"), 2);
    O(BX - 40, 103, 26, 2, "#fffcd8");
    // 車輪の刻印
    for (let k = 0; k < 8; k++) {
      const an = k / 8 * TAU + 0.2;
      seg(BX + dx, 71, BX + dx + Math.cos(an) * 10, 71 + Math.sin(an) * 10, rgb("#b8780a"));
    }
    for (let k = 0; k < 80; k++) {
      const an = k / 80 * TAU, x = BX + Math.cos(an) * 11, y = 71 + Math.sin(an) * 11;
      O(x, y, 2, 2, "#804806");
      if (Math.sin(an + 0.8) > 0.3) O(x, y + 2, 1, 1, "#fff4a0");
    }
    O(BX - 2, 69, 4, 4, "#804806");
    O(BX - 2, 69, 2, 1, "#fff4a0");
  }
  const hammer = q => memo(q, () => {
    const a = q / 16;
    const piv = [127, 80];
    const keep = screen.slice();
    const buf = layer(() => {
      const head = turn([[111, 60]], piv[0], piv[1], a)[0];
      const grip = turn([[137, 101], [143, 117]], piv[0], piv[1], a * 0.3);
      part(() => mtube([head, piv, grip[0]], 6), silver, { R: 3 });
      part(() => mtube(grip, 11, 11), red, { R: 5.5 });
      for (let i = 1; i < 5; i++) {
        const x = grip[0][0] + (grip[1][0] - grip[0][0]) * i / 5, y = grip[0][1] + (grip[1][1] - grip[0][1]) * i / 5;
        seg(x - 4, y + 2, x + 4, y - 2, rgb("#720a1a"));
      }
      part(() => moval(head[0], head[1], 9, 9), silver, { R: 8 });
      disc(head[0] - 3, head[1] - 3, 1, 1, rgb("#ffffff"));
      part(() => moval(piv[0], piv[1], 5, 5), gold, { R: 4 });
    });
    screen.set(keep);
    return buf;
  });
  // 2回打つ
  const SWING = [2, 4, 6, 7, 6, 1, -4, -3, -1, 0, 1, 1];
  function render(t) {
    const u = t % 24;
    const q = u < 12 ? SWING[u] : 2;
    const since = (u - 6 + 24) % 24;
    const shake = since < 10 ? [3, -3, 2, -2, 2, -1, 1, -1, 0, 0][since] : 0;
    // 黄金の音波紋
    for (const off of [0, 5]) {
      const k = since - off;
      if (k < 0 || k > 12) continue;
      const r = 46 + k * 1.5;
      const col = rgb(k < 4 ? "#f4a410" : k < 8 ? "#fcc43c" : "#ffdc84");
      const th = k < 5 ? 3 : 2;
      for (let a = -60; a <= 60; a++) {
        const an = a / 60 * (0.72 - k * 0.022);
        for (const s of [-1, 1]) {
          for (let j = 0; j < th; j++) {
            const x = BX + s * Math.cos(an) * (r + j), y = 74 + Math.sin(an) * (r + j) * 0.95;
            if (x > 13 && x < 152) dot(x, y, col);
          }
        }
      }
    }
    over(stand);
    bellDraw(shake);
    over(hammer(q));
    if (since < 5) {
      const x = BX + 36, y = 60;
      glint(x, y, 11 - since * 2, rgb("#ffffff"), rgb("#b8780a"));
      for (let k = 0; k < 6; k++) {
        const a = -2.6 + k * 0.55;
        seg(x + Math.cos(a) * (10 + since), y + Math.sin(a) * (10 + since), x + Math.cos(a) * (15 + since * 2), y + Math.sin(a) * (15 + since * 2), rgb("#ff8a10"), 2);
      }
    }
    glint(BX - 22 + shake, 58, Math.round(pulse(t, 14, 8, 24) * 6), rgb("#ffffff"), rgb("#b8780a"));
    glint(48, 142, Math.round(pulse(t, 30, 10, 48) * 4), rgb("#ffffff"), rgb("#414864"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return velodrome_last_lap_bell_hi;
},
function(){
const korean_gat_horsehair_hat_hi = (() => {
  // 馬毛で透ける黒い広つばの伝統帽ガッ　12fps・48コマ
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
  const felt = mat(["#05050c", "#0e0e1a", "#1a1b2c", "#2a2c42", "#41445e", "#626682", "#8c90aa"], { tex: (x, y) => ((x % 3 === 0) ? 0.1 : (y % 3 === 0) ? -0.07 : -0.02) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1, spec: 0.3, shin: 14, base: 0.46, g: 0.34, line: "#030308" });
  const silk = mat(["#05050c", "#12121f", "#222338", "#3a3d58", "#5a5e7c"], { spec: 0.3, line: "#030308" });
  const bead = mat(["#3a0208", "#74060e", "#b41018", "#e42c28", "#ff6a50", "#ffc0a8"], { spec: 0.45, shin: 18, line: "#2a0208" });
  const amber = mat(["#5a2404", "#9c4c08", "#d88414", "#ffbc34", "#ffe890"], { spec: 0.4 });
  const CX = 82, BY = 90, RX = 70, RY = 27;
  // 透けるつば：馬毛の格子の隙間は透明
  const brim = [];
  for (let y = BY - RY - 1; y <= BY + RY + 1; y++) for (let x = CX - RX - 1; x <= CX + RX + 1; x++) {
    const dx = (x - CX) / RX, dy = (y - BY) / RY, d = dx * dx + dy * dy;
    if (d > 1) continue;
    brim.push([y * N + x, x, y, Math.sqrt(d), Math.atan2(dy, dx)]);
  }
  const crown = bake(() => {
    mpoly([[CX - 31, 34], [CX + 31, 34], [CX + 36, 88], [CX - 36, 88]]);
    moval(CX, 34, 31, 11);
    moval(CX, 88, 36, 12);
  }, felt, { R: 24 });
  const lid = bake(() => moval(CX, 34, 29, 9), felt, { R: 8, line: "#626682" });
  const band = bake(() => {
    mpoly(bez([CX - 35, 76], [CX - 20, 90], [CX + 20, 90], [CX + 35, 76], 20).concat(bez([CX + 36, 86], [CX + 20, 101], [CX - 20, 101], [CX - 36, 86], 20)));
  }, silk, { R: 5 });
  const B = (x, y, r, m) => memo("b" + r + (m === bead ? "r" : "a"), () => bake(() => moval(30, 30, r, r), m, { R: r }));
  function beadAt(x, y, r, m) {
    blit(B(x, y, r, m), Math.round(x) - 30, Math.round(y) - 30);
    box(x - r * 0.5, y - r * 0.5, 2, 1, rgb("#ffffff"));
  }
  const K = ["#06060e", "#121322", "#22243a", "#383b56", "#565a78", "#8286a4", "#b4b8d0"].map(rgb);
  function render(t) {
    const ph = t / 48 * TAU;
    const bob = Math.round(Math.sin(ph) * 1.6);
    const sway = Math.sin(ph) * 7;
    // 後ろ側の顎紐
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      beadAt(CX - 38 + u * 76 + Math.sin(ph - 1) * 4 * Math.sin(Math.PI * u), BY + 4 + bob + Math.sin(Math.PI * u) * 24, 2.6, bead);
    }
    for (const [i, x, y, r, a] of brim) {
      const Y = x > 0 ? y + bob : y;
      const u = x - CX, v = Y - bob - BY;
      const sheen = Math.max(0, Math.cos(a - ph * 1 - 0.0)) ** 10 * 1.8 + Math.max(0, -Math.cos(a - 0.9)) * 0.9;
      let c = 0;
      if (r > 0.955) c = K[clamp(Math.floor(1.2 + sheen * 1.6 + (a < 0 ? 0.6 : 0)), 0, 6)];
      else if (r > 0.91) c = K[1];
      else {
        const spoke = Math.abs(((a / TAU * 72) % 1 + 1) % 1 - 0.5) > (r > 0.7 ? 0.32 : 0.28);
        const ring = (r * 17) % 1 < 0.3;
        if (ring && spoke) c = K[clamp(Math.floor(3.5 + sheen * 1.4), 0, 6)];
        else if (spoke) c = K[clamp(Math.floor(2 + sheen * 1.7), 0, 6)];
        else if (ring) c = K[clamp(Math.floor(1 + sheen * 1.4), 0, 6)];
        else if (((u + v) & 1) === 0 && r < 0.62) c = K[clamp(Math.floor(1 + sheen), 0, 6)];
      }
      if (c) dot(x, Y, c);
    }
    for (let k = 0; k < 420; k++) {
      const a = k / 420 * TAU;
      dot(CX + Math.cos(a) * (RX + 1), BY + bob + Math.sin(a) * (RY + 1), rgb("#030308"));
    }
    blit(crown, 0, bob);
    blit(lid, 0, bob);
    for (let k = -5; k <= 5; k++) {
      seg(CX + k * 5.6, 44 + bob - Math.abs(k) * 0.6, CX + k * 6.4, 78 + bob - k * k * 0.3, rgb(k < -1 ? "#41445e" : "#1a1b2c"));
    }
    const hx = CX - 20 + Math.round(Math.sin(ph) * 8);
    for (let y = 45; y < 76; y += 1) if (y % 4) box(hx, y + bob, 2, 1, rgb("#b4b8d0"));
    for (let a = 10; a < 60; a++) {
      const an = Math.PI + a / 70 * Math.PI;
      dot(CX + Math.cos(an) * 26, 34 + bob + Math.sin(an) * 7, rgb("#8c90aa"));
    }
    blit(band, 0, bob);
    path(bez([CX - 33, 80 + bob], [CX - 18, 92 + bob], [CX + 10, 93 + bob], [CX + 24, 87 + bob]), rgb("#5a5e7c"));
    // つばの付け根の飾り玉と赤い玉紐
    for (const s of [-1, 1]) beadAt(CX + s * 38, BY + 6 + bob, 6, amber);
    const n = 19;
    const loop = bez([CX - 38, BY + 10 + bob], [CX - 40 + sway, 174], [CX + 40 + sway, 174], [CX + 38, BY + 10 + bob], 120);
    let acc = 0, next = 0, len = 0;
    for (let i = 1; i < loop.length; i++) len += Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]);
    path(loop, rgb("#3a0208"), 2);
    let idx = 0;
    for (let i = 1; i < loop.length; i++) {
      acc += Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]);
      if (acc >= next) {
        const big = idx % 4 === 2;
        beadAt(loop[i][0], loop[i][1], big ? 5 : 3.6, big ? amber : bead);
        next += len / n;
        idx++;
      }
    }
    glint(CX - 38, BY + 4 + bob, Math.round(pulse(t, 4, 10, 48) * 4));
    glint(CX + 18, 36 + bob, Math.round(pulse(t, 28, 10, 48) * 4));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return korean_gat_horsehair_hat_hi;
},
function(){
const spanish_tinto_verano_hi = (() => {
  // 赤ワインとレモン炭酸の爽やか夏色杯　12fps・48コマ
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
  const wine = mat(["#2c0214", "#58041e", "#8c0a28", "#bc1430", "#e4283a", "#fc5650", "#ff9480"], { base: 0.56, k: 0.5, g: 0.34, line: "#2a0418" });
  const glass = mat(["#4a7a98", "#78a8c0", "#a4cede", "#ccE8f0", "#eefaff", "#ffffff"], { base: 0.68, spec: 0.3, line: "#1c3854" });
  const rind = mat(["#8a5a04", "#c89004", "#f4bc10", "#ffdc34", "#fff27c"], { spec: 0.2 });
  const flesh = mat(["#c89414", "#eebc24", "#ffd84a", "#ffea84", "#fff6c4"], { line: "#a87008" });
  const mint = mat(["#06301a", "#0c5424", "#16802c", "#34ac30", "#70d040", "#baee6c"], { spec: 0.15 });
  const ice = mat(["#a0203c", "#cc4458", "#ea7c84", "#fab4b4", "#ffe0dc", "#ffffff"], { spec: 0.4, shin: 12, base: 0.6, k: 0.8, line: "#8c0c2c" });
  const CX = 80;
  const bowlShape = () => mpoly(bez([44, 30], [20, 68], [24, 122], [CX, 124], 30).concat(bez([CX, 124], [136, 122], [140, 68], [116, 30], 30)));
  const base = layer(() => {
    part(() => moval(CX, 147, 34, 7), glass, { R: 6 });
    part(() => { mtube([[CX, 120], [CX, 146]], 9); moval(CX, 126, 9, 4); moval(CX, 143, 10, 4); }, glass, { R: 4 });
    seg(CX - 2, 128, CX - 2, 141, rgb("#ffffff"), 2);
    part(bowlShape, glass, { R: 5 });
  });
  const liquidMask = bake(() => {
    mpoly(bez([37, 60], [28, 90], [36, 118], [CX, 118], 30).concat(bez([CX, 118], [124, 118], [132, 90], [123, 60], 30)));
  }, wine, { R: 26 });
  const surf = bake(() => moval(CX, 60, 43, 9), wine, { R: 5, line: "#8c0a28" });
  const cube = (i, tilt) => memo("i" + i + "," + tilt, () => bake(() => {
    const a = tilt * 0.06;
    mpoly(turn([[38, 26], [56, 24], [62, 34], [60, 52], [42, 54], [36, 44]], 50, 40, a));
  }, ice, { R: 6 }));
  const rimBack = bake(() => { moval(CX, 30, 37, 9); cut(() => moval(CX, 30, 34, 6.5)); }, glass, { R: 2 });
  function lemon(x, y, a) {
    part(() => moval(x, y, 23, 23), rind, { R: 4 });
    part(() => moval(x, y, 19, 19), mat(["#e8d8a0", "#fff4cc", "#fffdf0"], { line: "#c89004" }), { R: 2 });
    for (let i = 0; i < 8; i++) {
      const c = a + i * TAU / 8;
      const p = (an, r) => [x + Math.cos(an) * r, y + Math.sin(an) * r];
      part(() => mpoly([p(c, 4), p(c - 0.3, 15), p(c - 0.1, 17.5), p(c + 0.1, 17.5), p(c + 0.3, 15)]), flesh, { R: 3 });
      seg(...p(c, 6), ...p(c, 14), rgb("#fff6c4"));
    }
    disc(x, y, 2, 2, rgb("#fffdf0"));
  }
  function mintLeaf(x, y, a, s) {
    const c = Math.cos(a), sn = Math.sin(a);
    const p = (u, v) => [x + (u * c - v * sn) * s, y + (u * sn + v * c) * s];
    const pts = [p(0, 0), p(4, -6), p(8, -7), p(11, -9), p(14, -6), p(18, -6), p(24, 0), p(18, 6), p(14, 6), p(11, 9), p(8, 7), p(4, 6)];
    part(() => mpoly(pts), mint, { R: 5 });
    seg(...p(1, 0), ...p(21, 0), rgb("#baee6c"));
    for (const u of [6, 11, 16]) {
      seg(...p(u, 0), ...p(u + 4, -4), rgb("#0c5424"));
      seg(...p(u, 0), ...p(u + 4, 4), rgb("#0c5424"));
    }
  }
  const straw = layer(() => {
    part(() => mtube([[62, 58], [46, 12]], 7), mat(["#0a5a6c", "#108c9c", "#2cc0c4", "#80e8e0", "#e0fffa"]), { R: 3 });
    for (let k = 0; k < 5; k++) seg(44 + k * 3.4, 17 + k * 9.6, 49 + k * 3.4, 14 + k * 9.6, rgb("#ffffff"), 2);
  });
  function render(t) {
    const ph = t / 48 * TAU;
    over(base);
    blit(rimBack);
    blit(liquidMask);
    blit(surf);
    for (let x = -38; x <= 38; x++) {
      const y = 60 - Math.sqrt(1 - (x / 41) ** 2) * 6 + Math.round(Math.sin(x * 0.2 + ph * 2) * 0.8);
      box(CX + x, y, 1, 2, rgb("#ff7868"));
    }
    over(straw);
    const b = i => Math.round(Math.sin(ph + i * 2.1) * 2);
    for (const [i, x, y, tl] of [[0, 46, 62, -4], [1, 72, 72, 5], [2, 58, 88, 9]]) {
      blit(cube(i, tl + Math.round(Math.sin(ph + i) * 2)), x - 50, y - 40 + b(i));
      box(x - 8, y - 9 + b(i), 8, 2, rgb("#ffffff"));
      box(x - 8, y - 7 + b(i), 2, 6, rgb("#ffe0dc"));
    }
    const ly = 58 + Math.round(Math.sin(ph) * 3);
    lemon(104, ly, Math.sin(ph) * 0.16 + 0.2);
    mintLeaf(76, 56 + b(1), -2.55, 1.1);
    mintLeaf(78, 55 + b(1), -1.65, 1.15);
    mintLeaf(74, 58 + b(1), -0.75, 0.9);
    // 炭酸の泡
    for (let k = 0; k < 24; k++) {
      const u = (hash(k, 1) + t / 48 * (1 + k % 2)) % 1;
      const y = 115 - u * 50;
      const x = CX + (hash(k, 2) - 0.5) * (44 + u * 34) + Math.sin(u * 12 + k) * 2;
      if (Math.hypot(x - 104, y - ly) < 25) continue;
      const r = k % 5 === 0 ? 2.4 : k % 3 === 0 ? 1.6 : 0;
      if (r) {
        disc(x, y, r, r, rgb("#ffb0a8"));
        disc(x + 0.5, y + 0.5, r - 1, r - 1, rgb("#d42438"));
        dot(x - 1, y - 1, rgb("#ffffff"));
      } else box(x, y, 2, 2, rgb(k % 2 ? "#ffc4bc" : "#ff8478"));
    }
    // グラス手前の反射と口縁
    path(bez([43, 36], [30, 60], [29, 84], [39, 102]), rgb("#ffffff"), 3);
    path(bez([43, 106], [48, 112], [54, 115], [60, 117]), rgb("#ffffff"), 2);
    path(bez([117, 72], [119, 88], [114, 100], [106, 108]), rgb("#ff9c94"), 2);
    for (let a = 0; a <= 130; a++) {
      const an = a / 130 * Math.PI;
      box(CX + Math.cos(an) * 36, 30 + Math.sin(an) * 8, 1, 2, rgb(a > 70 && a < 115 ? "#ffffff" : "#a4cede"));
      dot(CX + Math.cos(an) * 36, 32 + Math.sin(an) * 8, rgb("#1c3854"));
    }
    glint(46, 44, Math.round(pulse(t, 8, 12, 48) * 5), rgb("#ffffff"), rgb("#4a7a98"));
    glint(122, 100, Math.round(pulse(t, 30, 12, 48) * 4), rgb("#ffffff"), rgb("#4a7a98"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spanish_tinto_verano_hi;
}
]);
