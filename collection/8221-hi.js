window.pixelBatch("8221-hi",[
function(){
const plush_narwhal_pillow_hi = (() => {
  // 金色の角が可愛い水色イッカクの縫いぐるみ　12fps・48コマ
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
  const blue = mat(["#2c4a7c", "#4474b0", "#62a0d6", "#84c4ee", "#a6dcf8", "#cceeff", "#f0fbff"], { tex: (x, y) => TX.fur(x, y) * 0.75, base: 0.58, g: 0.34, k: 0.68 });
  const belly = mat(["#7a7ca8", "#a8aed0", "#ccd2ea", "#e8ecf8", "#fbfcff", "#ffffff"], { tex: (x, y) => TX.fur(x, y) * 0.5, base: 0.66, g: 0.3 });
  const gold = mat(["#6a3404", "#a86408", "#dc9a14", "#fcc830", "#ffea74", "#fffbd0"], { spec: 0.45, shin: 12, k: 0.85 });
  const bodyShape = () => mpoly(bez([14, 100], [12, 44], [68, 38], [94, 54], 30)
    .concat(bez([94, 54], [112, 66], [118, 82], [136, 80], 20), bez([136, 80], [146, 96], [122, 130], [78, 136], 24), bez([78, 136], [36, 140], [16, 126], [14, 100], 20)));
  const body = bake(bodyShape, blue, { R: 34 });
  const under = bake(() => {
    mpoly(bez([17, 108], [40, 98], [74, 112], [118, 108], 30).concat(bez([118, 108], [106, 132], [76, 134], [62, 134], 16), bez([62, 134], [34, 136], [20, 126], [17, 108], 16)));
  }, belly, { R: 14, line: "#8aaacc" });
  const flukes = q => memo("f" + q, () => bake(() => {
    const a = q * 0.085;
    const p = turn([[130, 86], [134, 70], [126, 56], [128, 46], [140, 50], [145, 60], [152, 54], [154, 62], [150, 74], [142, 82], [140, 92]], 134, 88, a);
    mpoly(p.map(v => [Math.min(153, v[0]), v[1]]));
  }, blue, { R: 9 }));
  const fin = q => memo("p" + q, () => bake(() => {
    mpoly(turn([[66, 110], [82, 108], [98, 122], [102, 134], [90, 138], [74, 128]], 72, 112, q * 0.09));
  }, blue, { R: 8 }));
  const horn = bake(() => mpoly([[33, 62], [13, 10], [49, 52]]), gold, { R: 7 });
  const hornBase = bake(() => moval(41, 59, 11, 6, -0.45), belly, { R: 5 });
  function render(t) {
    const ph = t / 48 * TAU;
    const hop = Math.sin(ph * 2);
    const dy = Math.round(-hop * 4) - 1;
    const q = Math.round(Math.sin(ph * 4) * 3);
    const sh = 46 - Math.round(-hop * 6);
    for (let x = -sh; x <= sh; x++) {
      const h = Math.round(Math.sqrt(1 - (x / sh) ** 2) * 4);
      for (let y = -h; y <= h; y++) if (((x + y) & 1) === 0) dot(76 + x, 148 + y, rgb("#94a4c8"));
    }
    blit(flukes(q), 0, dy);
    blit(body, 0, dy);
    blit(under, 0, dy);
    const O = (x, y, w, h, c) => box(x, y + dy, w, h, rgb(c));
    // 縫い目
    path(bez([60, 52 + dy], [92, 48 + dy], [106, 82 + dy], [136, 86 + dy]), rgb("#70a4d0"));
    for (const [x, y] of [[66, 52], [76, 53], [86, 57], [94, 63], [101, 71], [109, 78], [119, 83], [128, 85]]) {
      seg(x - 1, y + dy - 2, x + 1, y + dy + 2, rgb("#4c78aa"));
    }
    for (let x = 28; x < 112; x += 7) O(x, 108 + Math.round(Math.sin((x - 17) / 101 * Math.PI) * -1), 3, 1, "#8aaacc");
    // 背の斑点
    for (const [x, y, r] of [[88, 70, 4], [102, 86, 3], [80, 60, 2], [112, 96, 2], [96, 98, 2]]) {
      disc(x, y + dy, r, r * 0.7, rgb("#70a4d0"));
      dot(x - 1, y - 1 + dy, rgb("#98caea"));
    }
    blit(hornBase, 0, dy);
    blit(horn, 0, dy);
    for (let k = 0; k < 6; k++) {
      const u = k / 6;
      const x = 35 - 20 * u, y = 57 - 45 * u, w = 8 * (1 - u) + 1;
      seg(x - w * 0.5, y + dy + 1, x + w, y + dy - 4, rgb("#a86408"), 2);
      seg(x - w * 0.5, y + dy - 1, x + w * 0.6, y + dy - 5, rgb("#fffbd0"));
    }
    // にっこり目と口
    for (const x of [34, 68]) {
      const eye = bez([x - 7, 90 + dy], [x - 4, 80 + dy], [x + 4, 80 + dy], [x + 7, 90 + dy]);
      path(eye, rgb("#1c2448"), 3);
    }
    for (const [x, y] of [[25, 99], [78, 99]]) {
      disc(x, y + dy, 8, 4.5, rgb("#ff9cb8"));
      for (let k = -4; k <= 4; k += 4) seg(x + k - 1, y + 2 + dy, x + k + 1, y - 2 + dy, rgb("#f06c94"));
      O(x - 4, y - 3, 3, 1, "#ffe0ea");
    }
    path(bez([44, 97 + dy], [46, 103 + dy], [50, 103 + dy], [51, 98 + dy]), rgb("#1c2448"), 2);
    path(bez([51, 98 + dy], [52, 103 + dy], [56, 103 + dy], [58, 97 + dy]), rgb("#1c2448"), 2);
    blit(fin(Math.round(Math.sin(ph * 4 + 1.5) * 3)), 0, dy);
    path(bez([22, 78 + dy], [26, 62 + dy], [42, 54 + dy], [58, 55 + dy]), rgb("#f6fdff"), 3);
    disc(21, 85 + dy, 1, 1, rgb("#ffffff"));
    // ふわふわの粒
    for (const [x, y, o] of [[118, 34, 0], [78, 26, 16], [142, 120, 32]]) {
      const v = pulse(t, o, 16, 48);
      glint(x, y - v * 4, Math.round(v * 5), rgb("#ffffff"), rgb("#4c78aa"));
    }
    glint(17, 14 + dy, Math.round(pulse(t, 6, 10, 24) * 4), rgb("#ffffff"), rgb("#a86408"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return plush_narwhal_pillow_hi;
},
function(){
const ceramic_koi_relief_tile_hi = (() => {
  // 紅白の鯉が浮き彫りで泳ぐ陶器タイル　12fps・48コマ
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
  const indigo = mat(["#04061c", "#0a1240", "#121f68", "#1c3290", "#2c4cb4", "#4a74d4", "#8cacf0"], { tex: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.16 + (hash(x, y) > 0.975 ? 0.12 : 0), spec: 0.3, base: 0.46, g: 0.28 });
  const bevel = mat(["#04061c", "#0c1648", "#182878", "#2844a8", "#4670d0", "#80a4ec", "#c8dcff"], { spec: 0.4, base: 0.52, k: 1.1, g: 0.2 });
  const white = mat(["#525478", "#8486a8", "#b4b6d0", "#dcdcea", "#f4f2f4", "#ffffff"], { spec: 0.45, shin: 20, base: 0.66, line: "#0a1240" });
  const red = mat(["#4c0408", "#8a0c0c", "#c42010", "#ee4418", "#ff7430", "#ffb070"], { spec: 0.45, shin: 20, line: "#0a1240" });
  const tile = layer(() => {
    part(() => mrect(12, 12, 140, 140, 7), bevel, { R: 9 });
    part(() => mrect(23, 23, 118, 118, 3), indigo, { R: 4, line: "#04061c" });
    for (const [x, y] of [[17, 17], [147, 17], [17, 147], [147, 147]]) {
      for (const [a, b] of [[0, -3], [3, 0], [0, 3], [-3, 0], [0, 0]]) box(x + a - 1, y + b - 1, 2, 2, rgb("#8cacf0"));
    }
  });
  function koi(spine, flip) {
    const pts = bez(...spine, 40);
    const width = u => u < 0.2 ? 6.5 + u * 34 : u < 0.45 ? 13.3 : Math.max(3, 13.3 - (u - 0.45) * 22);
    const L = [], R = [], nrm = [];
    for (let i = 0; i <= 40; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(40, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = width(i / 40);
      nrm.push([nx, ny, (b[0] - a[0]) / l, (b[1] - a[1]) / l]);
      L.push([p[0] + nx * w, p[1] + ny * w]);
      R.push([p[0] - nx * w, p[1] - ny * w]);
    }
    const P = (i, s, f = 0) => [pts[i][0] + nrm[i][0] * s + nrm[i][2] * f, pts[i][1] + nrm[i][1] * s + nrm[i][3] * f];
    const patch = (x, y) => noise(x * 0.075 + flip * 7, y * 0.075 + flip * 3) > (flip ? 0.53 : 0.46) ? red : white;
    // 尾びれと胸びれ
    part(() => mpoly([P(38, 3), P(40, 13, 8), P(40, 9, 17), P(40, 0, 11), P(40, -9, 17), P(40, -13, 8), P(38, -3)]), flip ? red : white, { R: 4 });
    for (const s of [-8, -3, 3, 8]) seg(...P(39, s / 4), ...P(40, s, 13), rgb(flip ? "#ffb070" : "#8486a8"));
    for (const s of [1, -1]) {
      part(() => mpoly([P(11, s * 10), P(16, s * 22, 1), P(20, s * 21, 6), P(19, s * 10)]), white, { R: 4 });
      seg(...P(13, s * 11), ...P(18, s * 19, 3), rgb("#8486a8"));
    }
    part(() => { mpoly(L.concat(R.slice().reverse())); moval(pts[2][0], pts[2][1], 8, 8); }, patch, { R: 11 });
    // うろこ
    for (let i = 13; i < 34; i += 3) {
      const w = width(i / 40) - 3;
      for (let s = -w + ((i / 3) % 2) * 2.5; s <= w; s += 5) {
        const c = P(i, s);
        const col = patch(Math.round(c[0]), Math.round(c[1])) === red ? rgb("#8a0c0c") : rgb("#9c9ebc");
        path([P(i, s - 2), P(i, s, 2), P(i, s + 2)], col);
      }
    }
    path([P(14, 0), P(20, 1), P(27, 0), P(31, 0)], rgb("#ff9048"), 2);
    path([P(5, 8), P(9, 5), P(10, 0), P(9, -5), P(5, -8)], rgb("#8486a8"));
    for (const s of [1, -1]) {
      const e = P(5, s * 5.5);
      disc(e[0], e[1], 2.4, 2.4, rgb("#0a0a1c"));
      dot(e[0] - 1, e[1] - 1, rgb("#ffffff"));
      path([P(0, s * 4, -1), P(0, s * 8, -5), P(3, s * 11, -5)], rgb("#ffd0a0"), 1);
    }
    path([P(14, 7), P(21, 8), P(29, 4)], rgb("#ffffff"), 2);
  }
  const fishes = layer(() => {
    const shadow = [[[46, 84], [40, 40], [96, 30], [116, 58]], [[118, 82], [124, 126], [68, 136], [48, 108]]];
    for (const s of shadow) part(() => mtube(bez(...s).map(p => [p[0] + 4, p[1] + 5]), 25, 8), mat(["#04061c", "#0a1240"]), { R: 3, line: 0 });
    koi([[46, 84], [40, 40], [96, 30], [116, 58]], 0);
    koi([[118, 80], [124, 124], [68, 136], [48, 108]], 1);
  });
  const all = [];
  {
    const buf = layer(() => { over(tile); over(fishes); });
    for (let y = 12; y < 154; y++) for (let x = 12; x < 154; x++) if (buf[y * N + x]) all.push([y * N + x, x, y, buf[y * N + x]]);
  }
  function ripple(cx, cy, r, a0, a1, strong) {
    const n = Math.ceil(r * (a1 - a0));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.8);
      if (x < 26 || x > 138 || y < 26 || y > 138 || fishes[y * N + x]) continue;
      const end = i < 4 || i > n - 4;
      dot(x, y, rgb(end ? "#4a74d4" : strong ? "#f4f8ff" : "#8cacf0"));
      if (!end && strong && !fishes[(y + 1) * N + x]) dot(x, y + 1, rgb("#8cacf0"));
    }
  }
  function render(t) {
    const ph = t / 48 * TAU;
    const sweep = -60 + t / 48 * 420;
    for (const [i, x, y, c] of all) {
      const d = x + y * 0.8 - sweep;
      let out = c;
      if (d > -14 && d < 14) {
        const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
        const k = Math.abs(d) < 4 ? 0.5 : (d > 7 && d < 11) ? 0.3 : Math.abs(d) < 14 && b > Math.abs(d) / 14 ? 0.2 : 0;
        if (k) out = mix(c, rgb("#f0f8ff"), k);
      }
      screen[i] = out;
    }
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      const r = 5 + u * 26;
      ripple(116, 40, r, 0.2, 2.2, u < 0.55);
      ripple(116, 40, r, 3.5, 5.6, u < 0.55);
      ripple(46, 124, r, -0.9, 1.0, u < 0.55);
      ripple(46, 124, r, 2.4, 4.3, u < 0.55);
      ripple(82, 82, 4 + u * 17, 0, TAU, u < 0.4);
    }
    for (const [x, y, o] of [[70, 44, 0], [114, 116, 12], [130, 70, 24], [34, 96, 36]]) {
      glint(x, y, Math.round(pulse(t, o, 12, 48) * 5));
    }
    glint(30, 16, Math.round(3 + Math.sin(ph * 2) * 1.5), rgb("#c8dcff"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_koi_relief_tile_hi;
},
function(){
const raw_cochineal_crimson_cake_hi = (() => {
  // 深い臙脂を染める乾燥天然染料餅　12fps・48コマ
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
  const rough = (x, y) => {
    const a = noise(x * 0.28, y * 0.28), b = noise(x * 0.28 - 0.5, y * 0.28 - 0.6);
    return (a - b) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.18 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0);
  };
  const top = mat(["#24020e", "#48041a", "#700826", "#981032", "#c01e40", "#e03a54", "#fa7078"], { tex: rough, spec: 0.28, shin: 9, base: 0.54, g: 0.34 });
  const wall = mat(["#18010a", "#320314", "#52061e", "#76092a", "#981534", "#b82c46"], { tex: rough, base: 0.5, g: 0.2 });
  const chunk = mat(["#1c0110", "#400420", "#680a2a", "#941434", "#be2844", "#e65060", "#ff8c88"], { tex: rough, spec: 0.2 });
  const cloth = mat(["#6a5c58", "#94847a", "#baa998", "#d8cab4", "#ede2cc", "#faf4e4"], { tex: TX.weave, base: 0.62, g: 0.2 });
  const scene = layer(() => {
    part(() => mpoly([[10, 116], [46, 96], [140, 98], [154, 128], [116, 152], [30, 150]]), cloth, { R: 5 });
    for (let x = 34; x < 116; x += 5) seg(x, 150 - (x % 10 ? 0 : 1), x - 1, 153, rgb("#94847a"));
    path([[16, 118], [48, 101], [138, 102], [148, 126], [114, 147], [33, 145], [16, 118]], rgb("#a43c3c"));
    // 丸い平餅
    part(() => { moval(70, 92, 56, 31); mrect(14, 68, 113, 25); moval(70, 68, 56, 31); }, wall, { R: 14 });
    part(() => moval(70, 68, 55, 30), top, { R: 16 });
    for (let a = 0; a <= 130; a++) {
      const an = 0.15 + a / 130 * (Math.PI - 0.3);
      dot(70 + Math.cos(an) * 53, 68 + Math.sin(an) * 29, rgb(an > 1.5 && an < 2.7 ? "#fa7078" : "#c01e40"));
    }
    // ひび割れ
    for (const c of [[[88, 40], [84, 50], [90, 58], [86, 66]], [[90, 58], [100, 62]], [[24, 62], [36, 68], [40, 76]], [[52, 100], [56, 108], [52, 118]], [[96, 96], [98, 106], [94, 112]]]) {
      path(c, rgb("#24020e"), 2);
      path(c.map(p => [p[0] + 2, p[1]]), rgb("#c01e40"));
    }
    // 型押しの輪
    for (let a = 0; a < 220; a++) {
      const an = a / 220 * TAU;
      const x = 68 + Math.cos(an) * 30, y = 68 + Math.sin(an) * 16;
      dot(x, y, rgb("#48041a"));
      dot(x, y + 1, rgb("#e03a54"));
    }
    for (let i = 0; i < 8; i++) {
      const an = i / 8 * TAU;
      part(() => moval(68 + Math.cos(an) * 13, 68 + Math.sin(an) * 7, 7, 3.6, Math.atan2(Math.sin(an) * 0.55, Math.cos(an))), top, { R: 3, line: "#48041a" });
    }
    part(() => moval(68, 68, 5, 3), top, { R: 3, line: "#48041a" });
    // 砕けた欠片
    const piece = (outline, face) => {
      part(() => mpoly(outline), chunk, { R: 6 });
      part(() => mpoly(face), top, { R: 4, line: "#48041a" });
    };
    piece([[112, 96], [130, 82], [149, 92], [150, 114], [134, 126], [114, 118]], [[114, 96], [130, 85], [146, 93], [131, 103]]);
    piece([[96, 118], [110, 110], [126, 120], [124, 138], [106, 143], [94, 134]], [[97, 119], [110, 113], [123, 121], [108, 127]]);
    piece([[130, 124], [142, 118], [152, 128], [144, 140], [132, 136]], [[132, 125], [142, 121], [149, 129], [139, 131]]);
    for (const [x, y, r] of [[34, 133, 5], [48, 141, 3], [78, 137, 4], [62, 145, 2], [22, 121, 3], [86, 146, 3], [118, 147, 2.5]]) {
      part(() => mpoly([[x - r, y], [x - r * 0.3, y - r], [x + r, y - r * 0.4], [x + r * 0.6, y + r * 0.7], [x - r * 0.4, y + r * 0.8]]), chunk, { R: r });
    }
    for (let k = 0; k < 160; k++) {
      const x = 24 + hash(k, 1) * 104, y = 126 + hash(k, 2) * 22;
      if (x > 92 && y < 142) continue;
      dot(x, y, rgb(["#700826", "#981032", "#c01e40"][k % 3]));
    }
  });
  const lit = [];
  for (let y = 36; y < 100; y++) for (let x = 14; x < 127; x++) {
    const d = ((x - 70) / 54) ** 2 + ((y - 68) / 29) ** 2;
    if (d < 0.96) lit.push([y * N + x, x, y]);
  }
  function render(t) {
    const ph = t / 48 * TAU;
    over(scene);
    // 表面をなでる赤い光沢
    const sweep = -20 + t / 48 * 210;
    for (const [i, x, y] of lit) {
      const d = x + (y - 68) * 0.9 - sweep;
      if (d < -13 || d > 13) continue;
      const k = 1 - Math.abs(d) / 13;
      const b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
      if (k * 0.9 > b) screen[i] = mix(screen[i], rgb("#ff5060"), 0.55);
      if (k > 0.75 && hash(x >> 1, y >> 1) > 0.82) screen[i] = rgb("#ffc0b8");
    }
    for (const [x, y, o] of [[38, 54, 0], [98, 52, 12], [132, 90, 24], [56, 86, 36]]) {
      glint(x, y, Math.round(pulse(t, o, 14, 48) * 5), rgb("#ffe4e0"), rgb("#981032"));
    }
    // 舞い上がる色粉
    for (let k = 0; k < 34; k++) {
      const u = (hash(k, 5) + t / 48) % 1;
      const x = 22 + hash(k, 6) * 118 + Math.sin(u * TAU + k) * 4;
      const y = (hash(k, 7) * 30 + 56) - u * 42;
      const s = u < 0.15 || u > 0.82 ? 1 : k % 4 === 0 ? 3 : 2;
      box(x, y, s, s, rgb(k % 3 === 0 ? "#e03a54" : k % 3 === 1 ? "#981032" : "#c01e40"));
      if (s > 2) dot(x, y, rgb("#fa9090"));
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
return raw_cochineal_crimson_cake_hi;
},
function(){
const ancient_greek_lyre_hi = (() => {
  // 亀甲胴から角腕が伸びる古代ギリシャ琴　12fps・48コマ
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
  const ivory = mat(["#5c3c24", "#90683e", "#c09a66", "#e2c794", "#f6e4bc", "#fff7de", "#ffffff"], { tex: (x, y) => TX.woodV(x, y) * 0.55, spec: 0.3, base: 0.62 });
  const gold = mat(["#4a2804", "#865408", "#c08a10", "#eabc28", "#ffe264", "#fff8b8"], { spec: 0.5, shin: 10, k: 0.95 });
  const shell = mat(["#1c0804", "#401606", "#6c2c08", "#9c4c0c", "#cc7a18", "#eeaa34", "#ffd874"], { tex: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.5 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.14, spec: 0.45, shin: 20, base: 0.5 });
  const wood = mat(["#24100a", "#481e10", "#72341a", "#9c5028", "#c4743c"], { tex: TX.wood });
  const red = mat(["#3a040c", "#740a18", "#b01824", "#de3434", "#fc6c58"], { tex: TX.weave });
  const CX = 82, CY = 114;
  const still = layer(() => {
    for (const s of [-1, 1]) {
      const pts = bez([CX + s * 27, 106], [CX + s * 66, 80], [CX + s * 20, 58], [CX + s * 47, 26], 40)
        .concat(bez([CX + s * 47, 26], [CX + s * 54, 14], [CX + s * 66, 14], [CX + s * 63, 26], 14).slice(1));
      part(() => mtube(pts.slice(0, 41), 13, 9), ivory, { R: 6 });
      part(() => mtube(pts.slice(40), 9, 5), ivory, { R: 4 });
      part(() => moval(CX + s * 62, 27, 4.5, 4.5), gold, { R: 4 });
      for (const i of [6, 33]) part(() => mtube([pts[i], pts[i + 3]], 13), gold, { R: 5 });
      path(pts.slice(10, 30).map(p => [p[0] - 2, p[1]]), rgb("#fff7de"));
    }
    // 腕をつなぐ横木と弦巻き
    part(() => mrect(27, 30, 111, 9, 4), wood, { R: 4 });
    for (const x of [28, 136]) part(() => moval(x, 34, 5, 6), gold, { R: 4 });
    // 亀甲の胴
    part(() => moval(CX, CY, 40, 38), ivory, { R: 7 });
    part(() => moval(CX, CY, 35, 33), shell, { R: 30 });
    const hex = (x, y, r) => {
      const p = [0, 1, 2, 3, 4, 5].map(i => [x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r * 0.92]);
      part(() => mpoly(p), shell, { R: 6, line: "#1c0804" });
      const q = p.map(v => [x + (v[0] - x) * 0.55, y + (v[1] - y) * 0.55]);
      path(q.concat([q[0]]), rgb("#401606"));
      disc(x, y, 2, 2, rgb("#eeaa34"));
      path([p[3], p[4], p[5]], rgb("#ffd874"));
    };
    hex(CX, CY - 19, 11); hex(CX, CY, 11); hex(CX, CY + 19, 11);
    for (const s of [-1, 1]) {
      hex(CX + s * 18, CY - 10, 11); hex(CX + s * 18, CY + 10, 11);
      for (const [a, b] of [[30, -17], [33, 3], [29, 20]]) path([[CX + s * (a - 5), CY + b], [CX + s * a, CY + b + 2]], rgb("#1c0804"), 2);
    }
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * TAU;
      disc(CX + Math.cos(a) * 37.5, CY + Math.sin(a) * 35.5, 1, 1, rgb("#865408"));
      dot(CX + Math.cos(a) * 37.5 - 1, CY + Math.sin(a) * 35.5 - 1, rgb("#fff8b8"));
    }
    // 緒留めと駒
    part(() => mpoly([[64, 128], [100, 128], [92, 142], [72, 142]]), wood, { R: 4 });
    part(() => mrect(62, 119, 41, 6, 2), ivory, { R: 3 });
    part(() => mrect(72, 149, 20, 5, 2), gold, { R: 3 });
  });
  const STR = [0, 1, 2, 3, 4, 5, 6].map(i => ({ x0: 58 + i * 8, x1: 67 + i * 5 }));
  const pegs = bake(() => { for (const s of STR) { mrect(s.x0 - 2, 25, 5, 16, 2); } }, gold, { R: 3 });
  function ribbon(t) {
    const w = Math.sin(t / 24 * TAU) * 3;
    const a = bez([29, 36], [18, 52], [30 + w, 66], [21 + w * 1.6, 84]);
    part(() => mtube(a, 6, 7), red, { R: 3 });
    part(() => mtube(bez([29, 36], [26, 50], [38 + w * 0.6, 58], [33 + w, 70]), 5), red, { R: 2.5 });
    const e = a[a.length - 1];
    part(() => moval(e[0], e[1] + 3, 5, 4), gold, { R: 4 });
    for (let k = -4; k <= 4; k += 2) seg(e[0] + k * 0.7, e[1] + 6, e[0] + k + w * 0.3, e[1] + 14, rgb(k % 4 ? "#de3434" : "#b01824"));
  }
  function render(t) {
    over(still);
    blit(pegs);
    STR.forEach((s, i) => {
      const u = ((t - i * 5) % 48 + 48) % 48;
      const amp = u < 22 ? 2.6 * (1 - u / 22) : 0;
      const swing = amp * Math.cos(u * 2.4);
      const bright = u < 12;
      const Y0 = 38, Y1 = 121;
      for (let y = Y0; y <= 142; y++) {
        const v = (y - Y0) / (Y1 - Y0);
        const bend = y <= Y1 ? Math.sin(Math.PI * v) : 0;
        const x = y <= Y1 ? s.x0 + (s.x1 - s.x0) * v + swing * bend : s.x1 + (82 - s.x1) * (y - Y1) / 60;
        const X = Math.round(x);
        dot(X - 1, y, rgb("#4a2804"));
        dot(X, y, rgb(bright ? "#fffbd8" : "#ffd83c"));
        dot(X + 1, y, rgb(bright ? "#ffd83c" : "#b47a0c"));
        if (amp > 0.8 && y <= Y1 && (y & 1) && bend > 0.4) {
          const off = Math.round(amp * bend) + 1;
          dot(X - off - 1, y, rgb("#e8a820"));
          dot(X + off + 2, y, rgb("#e8a820"));
        }
      }
      disc(s.x0, 39, 2, 2, rgb("#865408"));
      dot(s.x0 - 1, 38, rgb("#fff8b8"));
      if (u < 14) glint(s.x0 + (s.x1 - s.x0) * (0.2 + u / 24), Y0 + (Y1 - Y0) * (0.2 + u / 24), Math.round(Math.sin(Math.PI * (u + 1) / 16) * 4), rgb("#ffffff"), rgb("#c08a10"));
    });
    ribbon(t);
    // そよ風の音の粒
    for (let k = 0; k < 5; k++) {
      const u = (t / 48 + k / 5) % 1;
      const x = 46 + k * 18 + Math.sin(u * TAU + k) * 5, y = 27 - u * 13;
      glint(x, y, Math.round(Math.sin(Math.PI * u) * 3), rgb("#fff4a8"), rgb("#c08a10"));
    }
    glint(CX - 18, CY - 20, Math.round(pulse(t, 30, 12, 48) * 5));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ancient_greek_lyre_hi;
},
function(){
const medical_urine_refractometer_hi = (() => {
  // 光の屈折で比重を測る医療屈折計　12fps・48コマ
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
  const rubber = mat(["#08081a", "#14162c", "#242844", "#383e60", "#545c82", "#7e88ac"], { tex: TX.speck, spec: 0.2, base: 0.52 });
  const grip = mat(["#041650", "#083090", "#0e50c4", "#1e78e8", "#4ca8fa", "#a0dcff"], { tex: (x, y) => ((x + y) % 4 === 0 || (x - y + 164) % 4 === 0 ? -0.1 : 0.02), spec: 0.35, base: 0.54, k: 0.8 });
  const metal = mat(["#222842", "#465070", "#7884a0", "#acb8ce", "#dce4f0", "#ffffff"], { spec: 0.55, shin: 9, k: 1, base: 0.56 });
  const prism = mat(["#1a5a8c", "#3a94c0", "#6cc4de", "#a6e6f0", "#d8fafc", "#ffffff"], { spec: 0.4, base: 0.62, k: 0.6, line: "#143454" });
  const drop = mat(["#06207c", "#0c44c0", "#1a74ee", "#4cb0ff", "#b4e8ff", "#ffffff"], { spec: 0.45, shin: 20, line: "#041450" });
  const O = [22, 136], D = [0.78, -0.626], Nn = [0.626, 0.78];
  const P = (u, v) => [O[0] + D[0] * u + Nn[0] * v, O[1] + D[1] * u + Nn[1] * v];
  const tubePart = (u0, u1, w0, w1 = w0) => () => mpoly([P(u0, -w0), P(u1, -w1), P(u1, w1), P(u0, w0)]);
  const band = (u, w, c, hi) => {
    seg(...P(u, -w), ...P(u, w), rgb(c), 2);
    seg(...P(u + 2, -w), ...P(u + 2, -w * 0.2), rgb(hi));
  };
  const body = layer(() => {
    part(tubePart(0, 20, 16, 14), rubber, { R: 14 });
    for (const u of [5, 9, 13]) band(u, 14, "#08081a", "#7e88ac");
    part(tubePart(19, 34, 10), metal, { R: 10 });
    band(26, 9, "#465070", "#ffffff");
    part(tubePart(33, 93, 14.5), grip, { R: 14 });
    for (const u of [36, 87]) part(tubePart(u, u + 4, 15.5), metal, { R: 5 });
    part(tubePart(92, 122, 13, 13), metal, { R: 13 });
    band(98, 12, "#465070", "#ffffff");
    // 校正ねじ
    part(() => { const [x, y] = P(106, 11); moval(x, y, 7, 7); }, metal, { R: 5 });
    { const [x, y] = P(106, 11); seg(x - 3, y - 3, x + 3, y + 3, rgb("#222842"), 2); }
    // 斜めのプリズム窓
    part(() => mpoly([P(120, -13), P(162, -13), P(132, 13), P(120, 13)]), metal, { R: 6 });
    part(() => mpoly([P(121, -12), P(158, -12), P(135, 8), P(121, 8)]), prism, { R: 5 });
    path([P(125, -8), P(150, -8)], rgb("#ffffff"), 2);
    path([P(125, -3), P(137, -3)], rgb("#d8fafc"));
    // 握りの印（文字なし）
    const [mx, my] = P(62, 0);
    part(() => moval(mx, my, 8, 8), metal, { R: 4 });
    part(() => mpoly([[mx, my - 6], [mx + 4, my + 1], [mx + 2, my + 4], [mx - 2, my + 4], [mx - 4, my + 1]]), drop, { R: 3 });
    path([P(42, -9), P(82, -9)], rgb("#a0dcff"), 2);
  });
  // ふた（採光板）と蝶番
  const flap = q => memo(q, () => {
    const lift = q;
    const keep = screen.slice();
    const buf = layer(() => {
      const a = P(122, -14), b = P(158, -14);
      const c = [b[0] - 4 - lift, b[1] - 13 - lift], d = [a[0] - 4 - lift, a[1] - 13 - lift];
      part(() => mpoly([a, b, c, d]), prism, { R: 4, line: "#143454" });
      path([[d[0] + 3, d[1] + 2], [c[0] - 3, c[1] + 2]], rgb("#ffffff"), 2);
      path([[a[0] + 2, a[1] - 3], [a[0] + 12, a[1] - 13]], rgb("#d8fafc"));
      part(() => mtube([P(119, -14), P(126, -14)], 6), metal, { R: 3 });
    });
    screen.set(keep);
    return buf;
  });
  const RAY = ["#ff4a50", "#ff9a20", "#ffd820", "#38c850", "#2a9cf4", "#8c58e0"].map(rgb);
  function render(t) {
    const ph = t / 48 * TAU;
    over(body);
    const lift = Math.round(2 + Math.sin(ph) * 2);
    // 液滴
    const [dx, dy] = P(141, -5);
    const sq = Math.round(Math.sin(ph * 2) * 1.2);
    part(() => moval(dx, dy, 8 + sq, 7 - sq), drop, { R: 8 });
    box(dx - 4, dy - 4, 3, 2, rgb("#ffffff"));
    dot(dx + 3, dy + 3, rgb("#b4e8ff"));
    over(flap(lift));
    // 屈折して分かれる光
    const k = pulse(t, 8, 30, 48);
    const from = P(146, -4);
    seg(from[0] - 34 - 6 * k, 12 + (1 - k) * 8, from[0] - 8, from[1] - 11, rgb("#ffe86a"), 2);
    if (k > 0.2) {
      const len = 6 + k * 24;
      RAY.forEach((c, i) => {
        const a = 0.12 + i * 0.17;
        const x0 = from[0] + 6, y0 = from[1] + 4 + i * 2;
        seg(x0, y0, x0 + Math.cos(a) * len * 0.45, y0 + Math.sin(a) * len * 1.25, c, 2);
      });
    }
    glint(dx - 2, dy - 2, Math.round(2 + pulse(t, 14, 16, 48) * 7), rgb("#ffffff"), rgb("#1a74ee"));
    const s = (t * 2.6) % 130;
    if (s < 100) {
      const [x, y] = P(12 + s, -8);
      glint(x, y, Math.round(Math.sin(s / 100 * Math.PI) * 4), rgb("#ffffff"));
    }
    glint(40, 40 + Math.sin(ph) * 3, Math.round(pulse(t, 30, 14, 48) * 5), rgb("#ffffff"), rgb("#2a9cf4"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    screen.fill(0);
    render(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_urine_refractometer_hi;
},
function(){
const web_keyboard_macro_key_hi = (() => {
  // 光る歯車キーが連鎖を押すマクロ設定UI　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const white = M("6b6f9a 969cc2 bcc3e0 dbe1f4 eef2fd ffffff", TX.soft, 0.6);
  const side = M("4a4a78 66699a 868bb8 a6acd2 c2c8e6", TX.soft);
  const plate = M("23234a 33386a 454c86 5a64a2 7680ba", TX.brush);
  const blue = M("12308a 1c4fc0 2a74e6 46a0ff 8ed0ff d8f4ff", TX.soft, 0.8);

  function gear(cx, cy, a) {
    layer("gear" + Math.round(a * 40) + ":" + cy, () => {
      const p = [];
      for (let i = 0; i < 48; i++) {
        const k = i % 6, r = k < 3 ? 25 : 18.5, q = a + (i + (k === 2 ? -0.3 : k === 0 ? 0.3 : 0)) / 48 * TAU;
        p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r * 0.82]);
      }
      poly(p, blue, 2, 0.68);
    });
    ell(cx, cy, 11.5, 9.5, M("0c1f66 17388f 2253b8 3b7fe0", TX.soft));
    part(() => ell(cx, cy, 6.5, 5.5, white), { shadow: false });
    ell(cx + 1, cy + 1, 2.5, 2, "8a93bd");
  }

  function scene(t) {
    const press = t < 4 ? t * 2.2 : t < 9 ? 9 : t < 15 ? 9 - (t - 9) * 1.7 : 0;
    const d = Math.round(Math.max(0, press));
    layer("base", () => {
      box(15, 100, 99, 40, 13, plate, 2);
      box(16, 104, 92, 24, 9, M("101030 191a40 252858 333870", TX.plain), 2, 0.45);
      for (let x = 24; x < 104; x += 16) { rect(x, 133, 8, 2, "8e98d0"); rect(x, 135, 8, 1, "20224a"); }
      ell(17, 134, 2, 2, "c8d0f4"); ell(106, 134, 2, 2, "c8d0f4");
    });
    if (d > 6) { for (let i = 0; i < 2; i++) { line(17 - i * 2, 90 + i * 8, 13 - i, 87 + i * 11, "7fdcff", 2); } }
    layer("side" + d, () => {
      // キーの側面
      poly([[20, 66 + d], [104, 66 + d], [110, 118], [106, 124], [18, 124], [14, 118]], side, 2, 0.6);
      line(20, 70 + d, 17, 119, "d8def4");
      line(104, 70 + d, 107, 119, "5a5c8e");
    });
    layer("top" + d, () => {
      box(20, 42 + d, 84, 68, 17, white, 3, 0.86);
      box(27, 47 + d, 70, 55, 14, white, 0, 0.93);
      curve([[29, 96 + d], [40, 103 + d], [62, 104 + d], [84, 103 + d], [95, 96 + d]], "a9b0d6", 2);
      curve([[28, 55 + d], [33, 48 + d], [45, 46 + d]], "ffffff", 2);
    });
    const spin = t < 4 ? 0 : Math.min(1, (t - 4) / 22);
    gear(62, 74 + d, spin * spin * (3 - 2 * spin) * TAU / 4);
    // 右へ連鎖する三つの矢じり光点
    for (let i = 0; i < 3; i++) {
      const x = 117 + i * 13, y = 76, k = t - 8 - i * 6;
      const on = k >= 0 && k < 11;
      const s = on ? 1 + Math.sin(Math.min(1, k / 8) * Math.PI) * 0.22 : 0.82;
      part(() => {
        poly([[x - 6 * s, y - 11 * s], [x + 7 * s, y], [x - 6 * s, y + 11 * s], [x - 3 * s, y]],
          on ? M("1a86d8 34c0f4 74e8ff c8fbff ffffff", TX.plain) : M("2a3870 3c4e8e 5668a8 7486c0", TX.plain), 2, 0.75);
      });
      if (on) {
        for (let q = 0; q < 8; q++) {
          const a = q / 8 * TAU, r = 13 + k * 0.5;
          if (k < 7) rect(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r, 2, 2, "5fd4ff");
        }
        if (k > 1 && k < 9) star(x + 2, y - 15, 4 - Math.abs(k - 5) * 0.6, "a8f0ff");
      }
    }
    if (t >= 7 && t < 14) { star(92, 40, 7 - Math.abs(t - 10) * 1.6); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return web_keyboard_macro_key_hi;
},
function(){
const animal_spectacled_bear_hi = (() => {
  // 目の周りにクリーム色の眼鏡模様の熊　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const fur = M("0d0a16 171225 231c36 332b4c 4a4268 6c6690", TX.fur, 0.5);
  const furDeep = M("09070f 120e1d 1c172c 2a2340 3d3658", TX.fur);
  const cream = M("9a7150 c29a6c e2c28e f4dcae fdeecb fff9e6", TX.fur);
  const nose = M("0b0710 1d1622 362c3c 62566a 9c90a4", TX.pore, 1);

  function tuft(pts, c) { for (const [x, y, dx, dy] of pts) { line(x, y, x + dx, y + dy, c); } }

  function head(hx, hy, a) {
    const P = (x, y) => rot([[82 + x, 74 + y]], 82, 112, a)[0].map((v, i) => v + (i ? hy : hx));
    part(() => {
      for (const s of [-1, 1]) {
        const e = P(s * 36, -34);
        part(() => {
          ell(e[0], e[1], 15, 15, fur);
          ell(e[0] + s * 1, e[1] + 2, 8, 8, M("2b1828 4a2c3c 6e4450 92606a", TX.fur));
          for (let i = -4; i <= 4; i += 2) line(e[0] + i, e[1] + 6, e[0] + i * 1.3, e[1] + 1, "8d7a94");
        });
      }
    });
    part(() => {
      const c = P(0, -5), l = P(-25, 12), r = P(25, 12);
      ell(c[0], c[1], 45, 40, fur, a);
      ell(l[0], l[1], 22, 19, fur, a);
      ell(r[0], r[1], 22, 19, fur, a);
      for (let i = 0; i < 70; i++) {
        const q = i * 2.39996, rr = Math.sqrt((i + 0.5) / 70);
        const p = P(Math.cos(q) * rr * 42, -5 + Math.sin(q) * rr * 37);
        line(p[0], p[1], p[0] + Math.cos(q) * 2 * rr, p[1] + 2 + Math.sin(q), Math.sin(q) < -0.2 ? "625a86" : "120e1e");
      }
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
        const p = P(s * (43 - k * 2), 4 + k * 6), q = P(s * (50 - k * 3), 9 + k * 6);
        cap(p[0], p[1], q[0], q[1], 3, 0.4, fur);
      }
    });
    // 眼鏡もようの輪と眉間・口もと
    const bridge = [P(-9, -8), P(0, -12), P(9, -8)];
    curve(bridge, "e2c28e", 4);
    curve([P(-1, -12), P(0, -24), P(2, -34)], "c9a274", 3);
    curve([P(0, -12), P(0, 2), P(0, 10)], "d9b684", 4);
    for (const s of [-1, 1]) {
      const o = P(s * 20, -5);
      part(() => ell(o[0], o[1], 16, 15, cream, a + s * 0.12), { shadow: false });
      ell(o[0] + s * 0.5, o[1] + 0.5, 10.5, 10, furDeep, a);
      const blink = scene.tick >= 27 && scene.tick < 30;
      const e = P(s * 18.5, -4);
      if (blink) {
        curve([[e[0] - 6, e[1]], [e[0], e[1] + 3], [e[0] + 6, e[1]]], "f4dcae", 2);
      } else {
        ell(e[0], e[1], 6.5, 7, "05030a");
        ell(e[0], e[1] + 2.5, 4.5, 3.5, "5a3424");
        ell(e[0], e[1] + 1, 3, 3.5, "0c0610");
        rect(e[0] - 3, e[1] - 4, 3, 3, "ffffff");
        rect(e[0] + 2, e[1] + 2, 2, 1, "ffe0c0");
      }
    }
    part(() => {
      const m = P(0, 17);
      ell(m[0], m[1], 19, 15, cream, a);
      for (let i = 0; i < 9; i++) { const p = P(-12 + i * 3, 25 + (i % 2)); line(p[0], p[1], p[0], p[1] + 2, "d0ac7c"); }
    });
    const n = P(0, 11);
    part(() => ell(n[0], n[1], 9.5, 6.5, nose, a), { shadow: false });
    rect(n[0] - 5, n[1] - 4, 4, 2, "c9bfd2");
    curve([P(0, 17), P(0, 22)], "4a2a28", 2);
    curve([P(-9, 21), P(-4, 25), P(0, 22), P(4, 25), P(9, 21)], "4a2a28", 2);
    for (const s of [-1, 1]) {
      const b = P(s * 29, 12);
      ell(b[0], b[1], 6, 3, M("4e2a48 6e3a58 8c4c66", TX.felt), a);
    }
  }

  function paw(x, y, s, lift) {
    part(() => {
      cap(82 + s * 34, 134, x, y, 14, 14, fur);
      ell(x, y - 2, 16, 15, fur);
      for (let i = -1; i <= 1; i++) {
        part(() => ell(x + i * 8, y - 11 + Math.abs(i) * 2, 4.5, 5, M("241a30 3c2e44 5a4858 7c6670", TX.soft, 0.6)), { shadow: false });
        cap(x + i * 8.5, y - 16 + Math.abs(i) * 2, x + i * 9.5, y - 20 + Math.abs(i) * 2, 1.6, 0.3, M("8a7a68 c8b494 f2e4c4", TX.plain));
      }
      ell(x, y + 2, 8, 6, M("241a30 3c2e44 5a4858 7c6670 a08890", TX.leather, 0.6));
    });
  }

  function scene(t) {
    scene.tick = t;
    const s = Math.sin(t / LOOP * TAU);
    layer("body", () => {
      ell(82, 134, 45, 26, fur);
      ell(82, 138, 17, 19, M("7a5c48 a8845c cfac78 e8cc98", TX.fur));
      tuft([[46, 126, -4, 5], [52, 144, -3, 5], [116, 128, 4, 5], [110, 146, 3, 5], [70, 122, -2, 4], [94, 122, 2, 4]], "6c6690");
    }, 0, 0);
    // 同じ傾き・まばたきの顔は描き直さずに使い回す
    const q = Math.round(s * 100) / 100;
    layer("head" + q + (t >= 27 && t < 30 ? "b" : ""), () => head(Math.round(q * 1.5), 0, q * 0.13), 0, 0, { line: false, shadow: false });
    const w = Math.sin(t / LOOP * TAU * 2);
    paw(42 + Math.round(w * 2), 133 - Math.max(0, w) * 14, -1);
    paw(122 + Math.round(w * 2), 133 - Math.max(0, -w) * 14, 1);
    twinkle(t, LOOP, 6, 134, 42, 6);
    twinkle(t, LOOP, 22, 26, 52, 4);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return animal_spectacled_bear_hi;
},
function(){
const food_sticky_toffee_pudding_hi = (() => {
  // 黒糖ソースがとろりと掛かる英国プディング　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 48;
  const china = M("7a7fa6 a4abcb c9d0e8 e4e9f8 f6f8ff ffffff", TX.soft, 0.5);
  const cake = M("1e0a08 35140c 4e200f 6c3014 8a441a a85e24", TX.pore);
  const toffee = M("5a1c05 8a3306 b8540a dc7a12 f4a528 ffd060 fff0b0", TX.soft, 1.2);
  const cream = M("a89aa8 cfc2c4 ece2d6 fbf5e8 ffffff", TX.soft, 0.4);

  function scene(t, k) {
    layer("plate", () => {
      ell(82, 124, 69, 25, china);
      ell(82, 122, 60, 19, M("8f94ba b4badb d5daef eef1fc", TX.soft));
      ell(82, 124, 56, 16, M("b8bee0 d8ddf2 eef1fc fbfcff", TX.soft));
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * TAU;
        rect(82 + Math.cos(a) * 64.5, 123 + Math.sin(a) * 22, 2, 2, "3a5cc0");
      }
      // 皿に広がるソース
      ell(82, 123, 49, 13, toffee);
      ell(36, 126, 7, 4, toffee); ell(127, 120, 8, 4, toffee); ell(112, 134, 6, 3, toffee);
    });
    layer("cake", () => {
      box(44, 68, 76, 56, 14, cake, 0, 0.62);
      area(44, 62, 120, 128, cake, (x, y) => {
        const u = (x - 82) / 38;
        if (Math.abs(u) > 1) return null;
        const bottom = 116 + Math.sqrt(1 - u * u) * 12;
        if (y < 70 || y > bottom) return null;
        return 0.66 - 0.34 * u - 0.28 * u * u - (y > bottom - 5 ? 0.2 : 0);
      });
      for (let i = 0; i < 34; i++) {
        const x = 48 + hash(i, 5) * 68, y = 90 + hash(9, i) * 30;
        ell(x, y, 1.6 + hash(i, i) * 1.4, 1.2, M("140604 2a0e08 451a0c", TX.plain));
        rect(x - 1, y + 1.6, 3, 1, "b06a2c");
      }
      for (const [x, y] of [[56, 104], [101, 110], [78, 116], [108, 96]]) { ell(x, y, 4, 3, M("2a0810 4a1420 74283a a04a58", TX.soft, 1)); }
    });
    layer("sauce", () => {
      const edge = [[43, 74], [46, 86], [50, 100], [55, 101], [58, 88], [63, 85], [67, 93], [70, 111], [75, 113], [79, 96], [86, 88], [92, 94], [95, 104], [100, 103], [103, 88], [109, 86], [112, 96], [117, 95], [121, 74]];
      const top = [[118, 66], [104, 56], [82, 53], [60, 56], [46, 66]];
      poly(spline(edge.concat(top, [[43, 74]]), 5), toffee, 2, 0.6);
      ell(82, 68, 39, 15, toffee);
      ell(52.5, 100, 4, 5, toffee); ell(72.5, 112, 4.5, 6, toffee); ell(97.5, 103, 4, 5, toffee); ell(114.5, 95, 3.5, 4.5, toffee);
      for (const [x, y] of [[51, 97], [71, 109], [96, 100], [113, 92]]) rect(x, y, 2, 4, "fff0b0");
      curve([[52, 70], [60, 76], [74, 79], [90, 78]], "8a3306", 2);
    });
    // ソースの上を艶がゆっくり流れる
    const g = 40 + k * 96;
    for (let y = 58; y < 112; y++) {
      const x = Math.round(g - (y - 58) * 0.45);
      for (let i = 0; i < 5; i++) {
        const p = y * N + x + i, c = fb[p];
        if (c && (c & 255) > 120 && (c >>> 16 & 255) < 110) fb[p] = mix(c, "fff6c8", i === 2 ? 0.75 : 0.45);
      }
    }
    const drip = (t % 48) / 48;
    if (drip > 0.45 && drip < 0.8) {
      const y = 119 + (drip - 0.45) * 22;
      part(() => ell(73, y, 2.5, 3.5, toffee), { shadow: false });
    }
    const b = Math.round(Math.sin(k * TAU) * 0.8);
    part(() => {
      ell(80, 61 + b, 27, 12, cream);
      ell(83, 52 + b, 20, 10, cream);
      ell(79, 44 + b, 13, 8, cream);
      cap(79, 40 + b, 88, 32 + b, 6, 0.6, cream);
      curve([[55, 62 + b], [68, 66 + b], [88, 65 + b], [102, 57 + b]], "cfc2c4", 2);
      curve([[65, 52 + b], [78, 57 + b], [96, 52 + b]], "cfc2c4", 2);
      curve([[68, 45 + b], [80, 49 + b], [90, 43 + b]], "d8ccc8", 2);
    });
    part(() => {
      ell(101, 46 + b, 11, 5, M("14461e 1f6a2c 33913c 5cb84e 9adc70", TX.soft, 0.6), -0.6);
      line(93, 51 + b, 109, 41 + b, "b8ee8c");
    });
    part(() => ell(67, 50 + b, 7, 6.5, M("4a0618 820a26 bc1c36 e8404a ff8a7c", TX.soft, 1.4)));
    rect(64, 47 + b, 2, 2, "ffffff");
    steam(38, 62, 40, k, 4);
    steam(125, 68, 46, (k + 0.45) % 1, 5);
    twinkle(t, LOOP, 10, 66, 76, 6, "fff0b0");
    twinkle(t, LOOP, 32, 108, 70, 5, "fff0b0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return food_sticky_toffee_pudding_hi;
},
function(){
const ui_mount_saddle_stamina_hi = (() => {
  // 蹄鉄と青い拍車帯の騎乗走力UI　12fps・36コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 36;
  const gold = M("5c2c06 8e500a c07e12 e8ac22 ffd444 ffee88 fffbd4", TX.brush, 1.2);
  const frame = M("120e28 1f1c44 2e2c62 434284 5c5ca6", TX.brush);
  const cyan = M("046a9a 0a96c8 18c4e8 4ee6f8 a4fbff e8ffff", TX.plain);
  const empty = M("0a0c22 121634 1c2248 283060", TX.weave);
  const leather = M("2c1008 4c1e0e 703018 924624 b06434", TX.leather);

  function shoe() {
    const p = [];
    for (let i = 0; i <= 30; i++) { const a = Math.PI * (0.78 + i / 30 * 1.44); p.push([82 + Math.cos(a) * 36, 55 + Math.sin(a) * 40]); }
    for (let i = 30; i >= 0; i--) { const a = Math.PI * (0.76 + i / 30 * 1.48); p.push([82 + Math.cos(a) * 20, 57 + Math.sin(a) * 24]); }
    poly(p, gold, 3, 0.66);
    for (const s of [-1, 1]) {
      poly([[82 + s * 33, 77], [82 + s * 19, 72], [82 + s * 13, 84], [82 + s * 28, 91]], gold, 3, 0.62);
      line(82 + s * 29, 80, 82 + s * 17, 76, "8e500a", 2);
    }
    for (const a of [1.02, 1.2, 1.38, 1.62, 1.8, 1.98]) {
      const x = 82 + Math.cos(Math.PI * a) * 28.5, y = 55.5 + Math.sin(Math.PI * a) * 32;
      ell(x, y, 3, 3, M("2a1204 4c2406 6e3a0a", TX.plain));
      rect(x - 1, y - 1, 2, 1, "fff0a0");
    }
    const q = [];
    for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.82 + i / 24 * 1.36); q.push([82 + Math.cos(a) * 32.5, 55.5 + Math.sin(a) * 36.5]); }
    curve(q, "fff4a8", 1);
  }

  function scene(t, k) {
    layer("wing", () => {
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        part(() => cap(82 + s * 36, 72 - i * 2, 82 + s * (68 - i * 9), 44 + i * 16, 8 - i, 1,
          M("39488a 5670b4 7c9cd8 aac6f4 dceaff", TX.soft, 0.6)));
      }
    });
    layer("shoe", shoe);
    // 鞍を示す中央の小紋章
    layer("saddle", () => {
      part(() => {
        poly(spline([[66, 60], [74, 66], [90, 66], [99, 55], [101, 68], [92, 78], [72, 78], [64, 70], [66, 60]], 5), leather, 2, 0.66);
        curve([[68, 70], [78, 74], [92, 73], [99, 66]], "e8ac22", 1);
      });
      line(82, 77, 82, 86, "704018", 3);
      part(() => { ell(82, 91, 7, 6, gold); ell(82, 92, 3.5, 3, "241a38"); });
    });
    // 拍車帯つきの走力ゲージ
    layer("frame", () => {
      box(10, 103, 144, 34, 10, frame, 2);
      box(14, 107, 136, 26, 7, M("08081c 101030 1a1a44", TX.plain), 2, 0.4);
      for (const x of [13, 147]) { ell(x, 120, 6, 9, gold); ell(x, 120, 2, 3, "5c2c06"); }
      for (let x = 30; x < 136; x += 12) { ell(x, 138, 2, 2, gold); }
      box(56, 98, 52, 7, 3, gold, 1);
    });
    const s = (t + 28) % LOOP;
    for (let i = 0; i < 3; i++) {
      const x = 22 + i * 41;
      const sk = [[x + 4, 111], [x + 38, 111], [x + 34, 129], [x, 129]];
      poly(sk, empty, 2, 0.45);
      const u = Math.max(0, Math.min(1, (s - 3 - i * 8) / 7));
      const fill = 1 - (1 - u) * (1 - u);
      const fade = s > 32 ? (s - 32) / 4 : 0;
      if (fill > 0) {
        const lim = x + 40 * fill;
        shape(x, 111, x + 38, 129, (a, b) => inside(sk, a, b + 0.01) && a <= lim && (fade === 0 || hash(a, b) > fade), cyan, 2, 0.66);
        if (fade === 0) {
          line(x + 5, 113, Math.min(x + 36, lim - 2), 113, "f0ffff", 2);
          for (let j = 0; j < 3; j++) {
            const sx = x + 6 + ((j * 11 + t * 2) % 26);
            if (sx + 6 < lim) line(sx + 6, 116, sx + 2, 126, "a4fbff", 2);
          }
        }
        if (fill < 1) rect(lim - 2, 110, 3, 20, "ffffff");
      }
      const hit = s - 10 - i * 8;
      if (hit >= 0 && hit < 6) {
        star(x + 33, 110, 7 - hit, "a4fbff");
        for (let j = 0; j < 3; j++) rect(x + 10 + j * 9, 100 - hit * 2 - j % 2 * 3, 2, 3, "4ee6f8");
      }
    }
    // 蹄鉄を走るきらめき
    const g = -20 + k * 200;
    if (g < 130) {
      for (let y = 14; y < 96; y++) for (let i = 0; i < 6; i++) {
        const x = Math.round(g - y * 0.6) + i + 30, p = y * N + x, c = fb[p];
        if (x > 45 && x < 120 && c && (c & 255) > 150 && (c >>> 16 & 255) < 150) fb[p] = mix(c, "ffffff", i > 1 && i < 4 ? 0.8 : 0.45);
      }
    }
    twinkle(t, LOOP, 4, 58, 28, 9);
    twinkle(t, LOOP, 19, 112, 40, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return ui_mount_saddle_stamina_hi;
},
function(){
const arctic_aerosani_sled_hi = (() => {
  // 後部プロペラで雪原を駆ける雪上そり　12fps・24コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N), late = [], layers = new Map(), hexes = new Map(), pool = [];
  let cur = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.charAt(0) === "#" ? h.slice(1) : h, 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >>> 8 & 255) + ((b >>> 8 & 255) - (a >>> 8 & 255)) * t;
    const u = (a >>> 16 & 255) + ((b >>> 16 & 255) - (a >>> 16 & 255)) * t;
    return (0xff000000 | (Math.round(u) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  // 暗い順の色列（中間色を補って階調を増やす）
  function R(s) {
    const a = s.split(" ").map(C), out = [a[0]];
    for (let i = 1; i < a.length; i++) out.push(mix(a[i - 1], a[i], 0.5), a[i]);
    return out;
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
  // 質感：明るさの増減を返す
  const TX = {
    plain: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.09,
    speck: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.14 + (hash(x, y) > 0.93 ? 0.17 : hash(x, y) < 0.07 ? -0.17 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.11) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.13; },
    grainV: (x, y) => { const w = x * 0.55 + noise(x * 0.11, y * 0.05) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.13; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.14 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.62 + y * 0.2, y * 0.16) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    brush: (x, y) => (noise(x * 0.06, y * 0.7) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14,
    pore: (x, y) => (noise(x * 0.45, y * 0.45) > 0.72 ? -0.22 : 0) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.2,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.11 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09
  };
  function M(r, tex, sp) { return { r: typeof r === "string" ? R(r) : r, tex: tex || TX.soft, sp: sp || 0 }; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.8);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function rect(x, y, w, h, c) {
    const col = C(c), a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(a + i, b + j, col);
  }
  // 左上光源の楕円体
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : C(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), Q = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - Q); y <= cy + Q; y++) {
      for (let x = Math.floor(cx - Q); x <= cx + Q; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.66 && nx + ny > 0.55) t += 0.14;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒（手足・枝・管）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : C(m), Q = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - Q); y <= Math.max(y0, y1) + Q; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - Q); x <= Math.max(x0, x1) + Q; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L2;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.14 + 0.82 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
        if (d > 0.6 && nx + ny > 0.5) t += 0.12;
        if (m.sp) { const h = -0.3 * nx - 0.4 * ny + 0.866 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.sp; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 任意の形。縁に面取りの明暗を付ける
  function shape(x0, y0, x1, y1, has, m, bevel, base) {
    const flat = m.r ? 0 : C(m), b = bevel === undefined ? 2 : bevel;
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!has(x, y)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.74 : base) - 0.18 * (x - x0) / (x1 - x0 || 1) - 0.26 * (y - y0) / (y1 - y0 || 1);
        if (b) {
          if (!has(x - b, y - b) || !has(x, y - b)) t += 0.2;
          else if (!has(x + b, y + b) || !has(x, y + b)) t -= 0.22;
        }
        put(x, y, tone(m, t, x, y));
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
  // 多角形は走査線で型を作ってから塗る
  const mask = new Uint8Array(N * N);
  function poly(p, m, bevel, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const used = [];
    for (let y = Math.max(0, Math.floor(b)); y <= Math.min(N - 1, Math.ceil(d)); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const u = p[i], v = p[j];
        if ((u[1] > s) !== (v[1] > s)) xs.push((v[0] - u[0]) * (s - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m1, n1) => m1 - n1);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(0, Math.ceil(xs[i] - 0.01)); x <= Math.min(N - 1, Math.ceil(xs[i + 1] - 0.01) - 1); x++) { mask[y * N + x] = 1; used.push(y * N + x); }
      }
    }
    shape(a, b, c, d, (x, y) => x >= 0 && y >= 0 && x < N && y < N && mask[y * N + x] === 1, m, bevel, base);
    for (const i of used) mask[i] = 0;
  }
  function box(x, y, w, h, r, m, bevel, base) {
    shape(x, y, x + w - 1, y + h - 1, (i, j) => {
      if (i < x - 0.5 || j < y - 0.5 || i > x + w - 0.5 || j > y + h - 0.5) return false;
      const dx = Math.max(x + r - i, i - (x + w - 1 - r), 0), dy = Math.max(y + r - j, j - (y + h - 1 - r), 0);
      return dx * dx + dy * dy <= r * r + r * 0.6;
    }, m, bevel, base);
  }
  // fn が明るさ(0〜1)を返す自由な塗り。null は描かない
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (W <= 2) {
        const a = Math.round(x), b = Math.round(y);
        put(a, b, col);
        if (W === 2) { put(a + 1, b, col); put(a, b + 1, col); put(a + 1, b + 1, col); }
      } else {
        for (let j = Math.floor(y - h); j <= y + h + 0.5; j++)
          for (let k = Math.floor(x - h); k <= x + h + 0.5; k++) if ((k - x) * (k - x) + (j - y) * (j - y) <= h * h + 0.6) put(k, j, col);
      }
    }
  }
  function spline(p, steps) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (steps || 8); s++) {
        const t = s / (steps || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = spline(p);
    for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 曲線に沿う丸棒
  function tube(p, r0, r1, m) {
    const q = spline(p, 5), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  function compile(fn) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1, buf = pool.pop() || new Uint32Array(N * N);
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], sh = [];
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (n) { ol.push(i); ol.push(n); }
        else if (buf[i - N * 3 - 2] || buf[i - N * 2 - 1]) sh.push(i);
      }
    }
    for (let k = 0; k < idx.length; k++) buf[idx[k]] = 0;
    pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
    return { idx, col, ol, sh };
  }
  function ink(c, k) { return (0xff000000 | (((c >>> 16 & 255) * k + 26) << 16) | (((c >>> 8 & 255) * k + 9) << 8) | ((c & 255) * k + 18)) >>> 0; }
  // o: line=false で輪郭なし / shadow=false で落ち影なし
  function stamp(L, dx, dy, o) {
    const d = Math.round(dy || 0) * N + Math.round(dx || 0), size = N * N;
    if (!o || o.shadow !== false) {
      for (let k = 0; k < L.sh.length; k++) { const j = L.sh[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = mix(cur[j], 0xff2a1020, 0.26); }
    }
    if (!o || o.line !== false) {
      for (let k = 0; k < L.ol.length; k += 2) { const j = L.ol[k] + d; if (j >= 0 && j < size && cur[j]) cur[j] = ink(L.ol[k + 1], 0.3); }
    }
    for (let k = 0; k < L.idx.length; k++) {
      const j = L.idx[k] + d, x = j % N, y = (j - x) / N;
      put(x, y, L.col[k]);
    }
  }
  function part(fn, o) { stamp(compile(fn), 0, 0, o); }
  function layer(key, fn, dx, dy, o) {
    let L = layers.get(key);
    if (!L) layers.set(key, L = compile(fn));
    stamp(L, dx, dy, o);
  }
  // 以下は輪郭処理の後に重ねる光・湯気・粒
  function dotL(x, y, c) { late.push(Math.round(x), Math.round(y), C(c)); }
  function blob(x, y, r, c, edge) {
    if (r <= 0) return;
    if (edge) for (let j = -Math.ceil(r) - 1; j <= r + 1; j++) for (let i = -Math.ceil(r) - 1; i <= r + 1; i++) if (i * i + j * j <= (r + 1) * (r + 1) + 0.5) dotL(x + i, y + j, edge);
    for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r + 0.5) dotL(x + i, y + j, c);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    const col = c || "ffe36a", edge = "a8661c", k = Math.round(r);
    for (let i = -k; i <= k; i++) {
      for (const s of [-1, 1]) { if (Math.abs(i) < k) { dotL(x + i, y + s, edge); dotL(x + s, y + i, edge); } }
    }
    dotL(x - k - 1, y, edge); dotL(x + k + 1, y, edge); dotL(x, y - k - 1, edge); dotL(x, y + k + 1, edge);
    for (let i = -k; i <= k; i++) { const v = Math.abs(i) > k / 2 ? col : "fffef4"; dotL(x + i, y, v); dotL(x, y + i, v); }
    if (k > 3) { dotL(x - 1, y - 1, col); dotL(x + 1, y - 1, col); dotL(x - 1, y + 1, col); dotL(x + 1, y + 1, col); }
  }
  // 周期 L の中で at から len コマだけ光る
  function twinkle(t, L, at, x, y, r, c) {
    const k = (t - at + L) % L, len = 12;
    if (k < len) star(x, y, r * Math.sin((k + 0.5) / len * Math.PI), c);
  }
  // 立ちのぼる湯気（k は 0〜1 の周期位相）。ゆらぐ細い筋で描く
  function steam(x, y, h, k, sway) {
    for (let i = 0; i < 2; i++) {
      const p = (k + i / 2) % 1, grow = Math.sin(p * Math.PI);
      const pts = [];
      for (let j = 0; j <= 18; j++) {
        const yy = y - p * h * 0.75 - j;
        pts.push([x + i * 5 + Math.sin(j * 0.34 - p * TAU + i * 2.4) * (sway || 4) * (0.5 + j / 24), yy, 2.4 * grow * Math.sin((j + 1) / 20 * Math.PI)]);
      }
      for (const q of pts) if (q[2] > 0.5) blob(q[0], q[1], q[2], "a7a1c4");
      for (const q of pts) if (q[2] > 0.9) blob(q[0], q[1], q[2] - 1, "ffffff");
    }
  }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N];
          c = n ? ink(n, 0.2) : 0;
        }
        screen[i] = c;
      }
    }
    for (let k = 0; k < late.length; k += 3) {
      const x = late[k], y = late[k + 1];
      if (x > 1 && y > 1 && x < N - 2 && y < N - 2) screen[y * N + x] = late[k + 2];
    }
    ctx.putImageData(image, 0, 0);
  }

  const LOOP = 24;
  const red = M("3c0610 640a18 941422 c4242a e84434 ff7a52 ffc090", TX.soft, 1.2);
  const steel = M("2c3048 4a5070 6e769a 9aa4c4 ccd4ea f4f8ff", TX.brush, 1);
  const wood = M("3a1a0a 5c2c10 844418 ac6424 d08c3c ecb868", TX.wood, 0.6);
  const ski = M("5a6288 8a94b8 b8c2de dde5f6 f6f9ff ffffff", TX.brush, 0.8);
  const glass = M("14304e 1e4c74 2e729c 4ea4c4 8cd8e8 e0fcff", TX.plain, 1);
  const snow = M("8c98c4 b4c2e2 d8e2f4 f0f5ff ffffff", TX.speck);

  function blade(cx, cy, a, len, wide) {
    const y = Math.sin(a) * len, x = Math.cos(a) * len * 0.34;
    part(() => {
      cap(cx, cy, cx + x, cy + y, 3.4, wide + 1, wood);
      ell(cx + x, cy + y, wide, wide, wood);
      line(cx + x * 0.3, cy + y * 0.3, cx + x, cy + y, "ecb868");
      ell(cx + x * 0.94, cy + y * 0.94, wide * 0.7, wide * 0.7, M("8a1020 c4242a ff7a52", TX.plain));
    }, { shadow: false });
  }

  function skiRun(x0, x1, y, dim) {
    part(() => {
      const m = dim ? M("3c4468 5a648c 7c88ae a0acca", TX.brush) : ski;
      tube([[x1, y], [x1 - 20, y + 1], [x0 + 16, y + 1], [x0 + 4, y - 3], [x0, y - 11]], 3.2, 2.2, m);
      if (!dim) line(x0 + 18, y - 1, x1 - 6, y - 2, "ffffff");
    });
  }

  function scene(t, k) {
    const b = Math.round(Math.sin(k * TAU * 2) * 1.2);
    // 流れる雪面
    for (let i = 0; i < 14; i++) {
      const x = 18 + ((i * 23 + t * 6) % 120), y = 140 + (i % 3) * 4;
      line(x, y, x + 6 + (i % 4) * 2, y, i % 2 ? "b4c2e2" : "d8e2f4", 2);
    }
    skiRun(34, 116, 126, true);
    layer("farStrut", () => { cap(52, 100, 46, 124, 2.5, 2.5, steel); cap(96, 100, 100, 124, 2.5, 2.5, steel); });
    // プロペラ（機体の後ろ）
    const spin = t / LOOP * TAU * 2 + 1.25;
    layer("mount", () => {
      cap(106, 96, 128, 68, 4, 3, steel);
      cap(128, 102, 130, 70, 3, 3, steel);
    }, 0, b);
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU;
      if ((i + t * 3) % 5 < 2) rect(131 + Math.cos(a) * 12, 62 + b + Math.sin(a) * 48, 2, 2, "c8b0a0");
    }
    blade(131, 62 + b, spin, 48, 6);
    blade(131, 62 + b, spin + Math.PI, 48, 6);
    part(() => { ell(131, 62 + b, 7, 9, steel); ell(134, 62 + b, 4, 5, red); });
    layer("body", () => {
      const hull = spline([[15, 100], [18, 90], [34, 82], [56, 78], [70, 64], [92, 60], [112, 66], [124, 82], [126, 100], [118, 110], [60, 112], [28, 110], [15, 100]], 6);
      poly(hull, red, 3, 0.66);
      ell(48, 96, 34, 13, red);
      curve([[16, 99], [40, 102], [80, 101], [124, 96]], "f4f8ff", 3);
      curve([[20, 104], [50, 107], [90, 106], [120, 102]], "640a18", 2);
      curve([[24, 89], [40, 84], [58, 82]], "ffc090", 2);
      // 風防と客室の丸窓
      const g = [[58, 79], [71, 65], [82, 63], [82, 81]];
      part(() => { poly(g, glass, 2, 0.7); line(64, 76, 74, 66, "e0fcff", 2); line(70, 77, 78, 69, "8cd8e8"); });
      part(() => { poly(spline([[86, 63], [106, 66], [115, 78], [114, 83], [86, 83], [86, 63]], 4), glass, 2, 0.6); line(91, 77, 100, 67, "e0fcff", 2); });
      line(84, 62, 84, 108, "640a18", 2);
      rect(89, 90, 8, 3, "f4f8ff");
      // 通気スリットと鋲
      for (let i = 0; i < 5; i++) line(28 + i * 5, 92, 26 + i * 5, 98, "3c0610", 2);
      for (let x = 22; x < 122; x += 9) rect(x, 108, 2, 2, "ffc090");
      part(() => { ell(17, 96, 5, 6, steel); ell(16, 96, 3, 4, M("c08010 ffd444 fff6b0 ffffff", TX.plain)); });
      box(96, 92, 22, 12, 4, steel, 1);
      for (let i = 0; i < 4; i++) rect(100 + i * 4, 95, 2, 6, "2c3048");
    }, 0, b);
    layer("nearStrut", () => {
      cap(40, 108, 32, 134, 3, 3, steel); cap(48, 108, 44, 134, 2, 2, steel);
      cap(96, 108, 92, 138, 3, 3, steel); cap(110, 108, 108, 138, 2, 2, steel);
    });
    skiRun(16, 74, 136, false);
    skiRun(62, 130, 140, false);
    // 後方へ舞う雪煙
    for (let i = 0; i < 11; i++) {
      const p = ((t / LOOP * 2 + i / 11) % 1);
      const x = 110 + p * 30, y = 138 - Math.sin(p * 2.4) * (8 + (i % 4) * 5) - (i % 3) * 2;
      const r = (1.5 + (i % 3) * 1.4 + p * 5) * (p > 0.75 ? (1 - p) * 4 : 1);
      if (r > 0.8 && x + r < 149) part(() => ell(x, y, r, r * 0.85, snow), { shadow: false, line: i % 3 === 0 });
      if (p > 0.3) { rect(x - 6, y - 8 - (i % 5) * 3, 2, 2, "f0f5ff"); }
    }
    twinkle(t, LOOP, 4, 44, 84, 5, "ffffff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    fb.fill(0); late.length = 0; cur = fb;
    scene(t, t / LOOP);
    flush();
    return canvas;
  };
})();
return arctic_aerosani_sled_hi;
}
]);
