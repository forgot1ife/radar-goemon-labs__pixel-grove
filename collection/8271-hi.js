window.pixelBatch("8271-hi",[
function(){
const sea_buckthorn_twig_hi = (() => {
  // 鮮やかな橙の実がびっしり付く沙棘枝　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, K = 0xff241420;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const pool = [new Uint32Array(N * N), new Uint32Array(N * N), new Uint32Array(N * N)];
  let cur = screen, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の色指定から多段ランプを作る
  function R(str, n = 9) {
    const s = str.split(" ").map(C), out = [];
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, Math.floor(p)), f = p - k;
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) {
        const a = (s[k] >>> b) & 255, z = (s[k + 1] >>> b) & 255;
        c |= Math.round(a + (z - a) * f) << b;
      }
      out.push(c >>> 0);
    }
    return out;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pick(r, l, x, y, d = 0.8) {
    const i = Math.floor(l * r.length + BAY[((y & 3) << 2) | (x & 3)] * d);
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別層に描き、輪郭を付けて重ねる。edge が [暗, 明] なら光側だけ明るい輪郭
  function part(draw, edge = K) {
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const layer = pool[depth++];
    cur = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = prev; depth--;
    const dark = Array.isArray(edge) ? edge[0] : edge;
    const lit = Array.isArray(edge) ? edge[1] : edge;
    const ax0 = bx0 - 1, ay0 = by0 - 1, ax1 = bx1 + 1, ay1 = by1 + 1;
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (dark) {
          if (layer[i - 1] || layer[i - N]) prev[i] = dark;
          else if (layer[i + 1] || layer[i + N]) prev[i] = lit;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = Math.min(sx0, ax0); by0 = Math.min(sy0, ay0); bx1 = Math.max(sx1, ax1); by1 = Math.max(sy1, ay1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N), prev = cur;
    cur = buf;
    draw();
    cur = prev;
    const at = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
    return { at: Int32Array.from(at), col: Uint32Array.from(col) };
  }
  function blit(s, dx = 0, dy = 0, skew = null) {
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      let x = i % N, y = (i / N) | 0;
      if (skew) x += Math.round(skew(y));
      x += dx; y += dy;
      if (x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2) cur[y * N + x] = s.col[k];
    }
  }

  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, ix, iy, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = x - cx, v = y - cy;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1.02 && (u * u) / (ix * ix) + (v * v) / (iy * iy) > 1) px(x, y, c);
      }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = Math.max(r - i, i - (w - 1 - r), 0), v = Math.max(r - j, j - (h - 1 - r), 0);
        if (u * u + v * v <= r * r + 0.8) px(x + i, y + j, c);
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(r0, r1) * 0.5)));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.7) px(x, y, c); else ell(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([0, 1].map(k => v * v * v * a[k] + 3 * u * v * v * b[k] + 3 * u * u * v * c[k] + u * u * u * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, cx, cy, a, sx = 1) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + ((q[0] - cx) * k - (q[1] - cy) * s) * sx, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, r1, r2, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r2 : r1;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }

  // 陰影（左上光源）。tex は明度の加算
  function sph(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.9 * Math.max(0, -0.46 * u - 0.6 * v + 0.66 * z);
      if (u * 0.6 + v * 0.8 > 0.55 && z < 0.5) l += 0.14;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylV(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = clamp((x - x0) / (x1 - x0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.55 * u + 0.78 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylH(y0, y1, r, tex, d) {
    return (x, y) => {
      const u = clamp((y - y0) / (y1 - y0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.6 * u + 0.74 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, l0, l1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / q), l = l0 + (l1 - l0) * t;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function flat(l, r, tex, d) { return (x, y) => pick(r, tex ? l + tex(x, y) : l, x, y, d); }

  // 質感
  function grain(ang, freq, amp) {
    const s = Math.sin(ang), k = Math.cos(ang);
    return (x, y) => {
      const a = x * k + y * s, b = -x * s + y * k;
      const w = Math.sin(b * freq + noise(a * 0.05, b * 0.12) * 7);
      return (w > 0.72 ? -amp : w < -0.85 ? amp * 0.7 : 0) + (noise(a * 0.18, b * 0.9) - 0.5) * amp;
    };
  }
  function speck(sc, amp) { return (x, y) => (noise(x * sc, y * sc) - 0.5) * amp + (hash(x, y) > 0.93 ? amp * 0.5 : 0); }
  function hammer(sz, amp) {
    return (x, y) => {
      const gx = Math.floor(x / sz), gy = Math.floor(y / sz);
      let best = 1e9, du = 0, dv = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const cx = (gx + i + 0.2 + 0.6 * hash(gx + i, gy + j)) * sz;
          const cy = (gy + j + 0.2 + 0.6 * hash(gy + j + 91, gx + i)) * sz;
          const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (d < best) { best = d; du = (x - cx) / sz; dv = (y - cy) / sz; }
        }
      return clamp((du + dv) * 1.6, -1, 1) * amp;
    };
  }
  function weave(amp) { return (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? amp : -amp) + ((x + y * 2) % 7 === 0 ? -amp : 0); }

  // きらめき（十字の星）
  function spark(x, y, r, col = "#ffd84a", edge = "#8a4a10") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const c = C(col), w = 0xfffdfeff;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, k); px(x, y + i, k);
      }
      const m = Math.floor(r / 3);
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) px(x + i, y + j, w);
    }, C(edge));
  }
  function twinkle(t, at, x, y, r = 5, col, edge) {
    const k = mod(t - at, 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI), col, edge);
  }
  // 立ちのぼる湯気（t は0-47で循環）
  function steam(x, y, h, t, seed = 0, amp = 3.5) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const flow = mod(k - t + seed * 7, 24);
        if (flow > 16) continue;
        const w = Math.sin(flow / 16 * Math.PI) * (1.2 + k / h) * (k > h - 7 ? 0.6 : 1);
        const sx = x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * amp * (0.35 + k / h);
        for (let i = -Math.round(w); i <= Math.round(w); i++) px(sx + i, y - k, i <= 0 ? 0xffffffff : 0xfff4e6e4);
      }
    }, C("#9d8fb4"));
  }

  const BK = R("#1c0e0a #382016 #58341e #7c5030 #a4744a #c8a074", 9);
  const LF = R("#14302c #285048 #42746a #68988a #98beac #c8e0d0 #eef8ec", 11);
  const BR = R("#681804 #a83204 #e05c04 #fa8c0c #ffb428 #ffd850 #fff6b0", 11);
  const leafEdge = [C("#0c2420"), C("#2c544c")];
  function leaf(x, y, ang, len, silver) {
    len *= 0.87;
    const c = Math.cos(ang), s = Math.sin(ang), w = len * 0.15 + 1;
    const m = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    const pts = bez(m(0, 0), m(len * 0.25, -w * 1.5), m(len * 0.7, -w * 1.2), m(len, 0), 12)
      .concat(bez(m(len, 0), m(len * 0.7, w * 1.2), m(len * 0.25, w * 1.5), m(0, 0), 12));
    part(() => poly(pts, (a, b) => {
      const v = -(a - x) * s + (b - y) * c, u = (a - x) * c + (b - y) * s;
      let l = (silver ? 0.72 : 0.46) + (v * (c >= 0 ? -1 : 1) > 0 ? 0.14 : -0.12) + (u / len - 0.5) * 0.14;
      return pick(LF, l + (hash(a, b) > 0.87 ? 0.16 : 0), a, b);
    }), leafEdge);
    path([m(1, 0), m(len * 0.82, 0)], LF[silver ? 10 : 7]);
  }
  function berry(x, y, r) {
    part(() => ell(x, y, r, r * 1.08, sph(x, y, r + 0.3, r * 1.08 + 0.3, BR, (a, b) => (hash(a, b) > 0.9 ? 0.14 : 0))), [C("#541004"), C("#8c2c04")]);
    px(x - r * 0.45, y - r * 0.5, 0xffffffff);
    px(x - r * 0.45 + 1, y - r * 0.5, BR[10]);
    px(x - r * 0.45, y - r * 0.5 + 1, BR[10]);
    px(x + r * 0.1, y + r * 0.72, BR[1]);
  }
  const BRANCH = [[26, 148], [46, 128], [66, 110], [82, 88], [104, 66], [118, 44], [134, 22]];
  const SIDE = [[[66, 110], [44, 94], [32, 76], [26, 62]], [[82, 88], [106, 92], [124, 104], [138, 108]], [[104, 66], [86, 46], [74, 32], [66, 24]]];
  function cluster(pts, seed, count) {
    const list = [];
    for (let i = 0; i < count; i++) {
      const q = i / count * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(q)), f = q - k;
      const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f;
      const side = (i % 3) - 1;
      list.push([x + side * 7 + (hash(i, seed) - 0.5) * 10, y + (hash(seed, i) - 0.5) * 12 + side * 3, 4.6 + hash(i + 9, seed) * 2.4]);
    }
    return list.sort((a, b) => a[1] - b[1]);
  }
  // 部位ごとに焼き込み、根元を支点にしならせる
  function group(pts, seed, count, leaves, wood) {
    return bake(() => {
      for (const [x, y, a, len, sv] of leaves) leaf(x, y, a, len, sv);
      part(() => taper(pts, wood[0], wood[1], (x, y) => pick(BK, 0.5 + (noise(x * 0.3, y * 0.9) - 0.5) * 0.5 + (hash(x, y) > 0.94 ? 0.3 : 0) - (noise(x * 0.11, y * 0.11) - 0.5) * 0.3, x, y)), [C("#180a06"), C("#40281a")]);
      path(pts.map(p => [p[0] - 1, p[1] - 2]), BK[7]);
      for (const [x, y, r] of cluster(pts.slice(1), seed, count)) berry(x, y, r);
    });
  }
  const main = group(BRANCH, 3, 36, [
    [46, 128, 3.45, 28, false], [46, 128, 0.45, 30, true], [66, 110, 0.9, 28, false], [58, 118, -3.0, 26, true],
    [82, 88, 0.55, 30, false], [82, 88, -2.8, 30, false], [104, 66, 0.1, 34, true], [104, 66, -2.6, 28, true],
    [118, 44, 0.55, 28, false], [118, 44, -3.05, 28, false], [134, 22, -0.5, 18, true], [134, 22, -1.5, 16, false],
    [134, 22, -2.5, 24, true], [96, 76, 0.95, 24, true], [34, 140, -2.1, 24, false]
  ], [5.5, 2]);
  const sides = [
    group(SIDE[0], 11, 17, [[26, 62, -1.9, 26, true], [26, 62, -2.7, 22, false], [26, 62, -0.9, 24, false], [36, 82, 2.9, 24, true], [44, 94, 2.3, 26, false], [42, 90, -0.6, 24, true]], [3.4, 1.4]),
    group(SIDE[1], 23, 14, [[138, 108, -0.3, 16, true], [138, 108, 0.6, 16, false], [124, 104, 1.5, 24, true], [118, 100, -0.9, 24, false], [106, 92, 1.9, 24, false]], [3.2, 1.4]),
    group(SIDE[2], 37, 13, [[66, 24, -2.0, 18, true], [66, 24, -2.9, 24, false], [68, 26, -0.9, 18, false], [76, 34, 3.0, 26, true], [86, 46, -1.15, 24, false], [86, 46, 2.5, 24, false]], [3.2, 1.4])
  ];
  function anim(t) {
    const ph = t / 48 * TAU;
    const sway = Math.sin(ph) * 2.4;
    const base = y => sway * (148 - y) / 130;
    const s1 = Math.round(Math.sin(ph - 1.1) * 2), s2 = Math.round(Math.sin(ph + 1.8) * 2), s3 = Math.round(Math.sin(ph - 2.2) * 2);
    blit(sides[2], Math.round(base(46)), s3, y => Math.sin(ph - 2.2) * clamp((66 - y) / 40) * 2);
    blit(main, 0, 0, base);
    blit(sides[0], Math.round(base(94)), s1);
    blit(sides[1], Math.round(base(94)), s2);
    // 実の艶めき
    const GL = [[60, 108], [96, 70], [34, 76], [122, 100], [80, 38], [114, 46], [76, 90], [48, 132]];
    for (let i = 0; i < GL.length; i++) twinkle(t, i * 6, GL[i][0] + base(GL[i][1]), GL[i][1], 6, "#ffe048", "#8a3404");
    // ひとひら落ちる葉
    for (let i = 0; i < 2; i++) {
      const k = mod(t / 48 + i / 2, 1);
      const x = (i ? 112 : 130) + Math.sin(k * TAU * 2 + i) * 9, y = (i ? 118 : 124) + k * 24;
      leaf(x, y, Math.sin(k * TAU * 2) * 0.9 + i * 2.4, 11, true);
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sea_buckthorn_twig_hi;
},
function(){
const mon_pine_needle_fae_hi = (() => {
  // 松葉の針と赤い実を背負う森針精霊　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, K = 0xff241420;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const pool = [new Uint32Array(N * N), new Uint32Array(N * N), new Uint32Array(N * N)];
  let cur = screen, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の色指定から多段ランプを作る
  function R(str, n = 9) {
    const s = str.split(" ").map(C), out = [];
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, Math.floor(p)), f = p - k;
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) {
        const a = (s[k] >>> b) & 255, z = (s[k + 1] >>> b) & 255;
        c |= Math.round(a + (z - a) * f) << b;
      }
      out.push(c >>> 0);
    }
    return out;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pick(r, l, x, y, d = 0.8) {
    const i = Math.floor(l * r.length + BAY[((y & 3) << 2) | (x & 3)] * d);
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別層に描き、輪郭を付けて重ねる。edge が [暗, 明] なら光側だけ明るい輪郭
  function part(draw, edge = K) {
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const layer = pool[depth++];
    cur = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = prev; depth--;
    const dark = Array.isArray(edge) ? edge[0] : edge;
    const lit = Array.isArray(edge) ? edge[1] : edge;
    const ax0 = bx0 - 1, ay0 = by0 - 1, ax1 = bx1 + 1, ay1 = by1 + 1;
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (dark) {
          if (layer[i - 1] || layer[i - N]) prev[i] = dark;
          else if (layer[i + 1] || layer[i + N]) prev[i] = lit;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = Math.min(sx0, ax0); by0 = Math.min(sy0, ay0); bx1 = Math.max(sx1, ax1); by1 = Math.max(sy1, ay1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N), prev = cur;
    cur = buf;
    draw();
    cur = prev;
    const at = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
    return { at: Int32Array.from(at), col: Uint32Array.from(col) };
  }
  function blit(s, dx = 0, dy = 0, skew = null) {
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      let x = i % N, y = (i / N) | 0;
      if (skew) x += Math.round(skew(y));
      x += dx; y += dy;
      if (x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2) cur[y * N + x] = s.col[k];
    }
  }

  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, ix, iy, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = x - cx, v = y - cy;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1.02 && (u * u) / (ix * ix) + (v * v) / (iy * iy) > 1) px(x, y, c);
      }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = Math.max(r - i, i - (w - 1 - r), 0), v = Math.max(r - j, j - (h - 1 - r), 0);
        if (u * u + v * v <= r * r + 0.8) px(x + i, y + j, c);
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(r0, r1) * 0.5)));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.7) px(x, y, c); else ell(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([0, 1].map(k => v * v * v * a[k] + 3 * u * v * v * b[k] + 3 * u * u * v * c[k] + u * u * u * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, cx, cy, a, sx = 1) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + ((q[0] - cx) * k - (q[1] - cy) * s) * sx, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, r1, r2, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r2 : r1;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }

  // 陰影（左上光源）。tex は明度の加算
  function sph(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.9 * Math.max(0, -0.46 * u - 0.6 * v + 0.66 * z);
      if (u * 0.6 + v * 0.8 > 0.55 && z < 0.5) l += 0.14;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylV(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = clamp((x - x0) / (x1 - x0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.55 * u + 0.78 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylH(y0, y1, r, tex, d) {
    return (x, y) => {
      const u = clamp((y - y0) / (y1 - y0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.6 * u + 0.74 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, l0, l1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / q), l = l0 + (l1 - l0) * t;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function flat(l, r, tex, d) { return (x, y) => pick(r, tex ? l + tex(x, y) : l, x, y, d); }

  // 質感
  function grain(ang, freq, amp) {
    const s = Math.sin(ang), k = Math.cos(ang);
    return (x, y) => {
      const a = x * k + y * s, b = -x * s + y * k;
      const w = Math.sin(b * freq + noise(a * 0.05, b * 0.12) * 7);
      return (w > 0.72 ? -amp : w < -0.85 ? amp * 0.7 : 0) + (noise(a * 0.18, b * 0.9) - 0.5) * amp;
    };
  }
  function speck(sc, amp) { return (x, y) => (noise(x * sc, y * sc) - 0.5) * amp + (hash(x, y) > 0.93 ? amp * 0.5 : 0); }
  function hammer(sz, amp) {
    return (x, y) => {
      const gx = Math.floor(x / sz), gy = Math.floor(y / sz);
      let best = 1e9, du = 0, dv = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const cx = (gx + i + 0.2 + 0.6 * hash(gx + i, gy + j)) * sz;
          const cy = (gy + j + 0.2 + 0.6 * hash(gy + j + 91, gx + i)) * sz;
          const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (d < best) { best = d; du = (x - cx) / sz; dv = (y - cy) / sz; }
        }
      return clamp((du + dv) * 1.6, -1, 1) * amp;
    };
  }
  function weave(amp) { return (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? amp : -amp) + ((x + y * 2) % 7 === 0 ? -amp : 0); }

  // きらめき（十字の星）
  function spark(x, y, r, col = "#ffd84a", edge = "#8a4a10") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const c = C(col), w = 0xfffdfeff;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, k); px(x, y + i, k);
      }
      const m = Math.floor(r / 3);
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) px(x + i, y + j, w);
    }, C(edge));
  }
  function twinkle(t, at, x, y, r = 5, col, edge) {
    const k = mod(t - at, 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI), col, edge);
  }
  // 立ちのぼる湯気（t は0-47で循環）
  function steam(x, y, h, t, seed = 0, amp = 3.5) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const flow = mod(k - t + seed * 7, 24);
        if (flow > 16) continue;
        const w = Math.sin(flow / 16 * Math.PI) * (1.2 + k / h) * (k > h - 7 ? 0.6 : 1);
        const sx = x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * amp * (0.35 + k / h);
        for (let i = -Math.round(w); i <= Math.round(w); i++) px(sx + i, y - k, i <= 0 ? 0xffffffff : 0xfff4e6e4);
      }
    }, C("#9d8fb4"));
  }

  const FUR = R("#24100a #44220e #683814 #8e5422 #b47638 #d69e58 #f2c886", 13);
  const PN = R("#062418 #0c4426 #16682c #2c9030 #58b838 #90dc48 #d4fa84", 11);
  const RB = R("#4c0410 #8c0c18 #d01c20 #f4482c #ff8c60 #ffd8c0", 9);
  const CR = R("#8c6440 #c89c6c #ecc894 #fce6bc #fff6dc", 7);
  const K0 = C("#1c0a0c");
  // 松葉：二本一組の針を扇状に生やす
  function needles(spread, t, len, n, seed, dim) {
    for (let i = 0; i < n; i++) {
      const q = i / (n - 1) * 2 - 1;
      const a = -Math.PI / 2 + q * (1.62 + spread * 0.42) + (hash(i, seed) - 0.5) * 0.14;
      const L = len * (0.84 + hash(seed, i) * 0.28) * (0.93 + spread * 0.1);
      const x0 = 82 + Math.cos(a) * 22, y0 = 100 + Math.sin(a) * 18;
      const x1 = 82 + Math.cos(a) * L, y1 = 100 + Math.sin(a) * L * 0.93;
      const lit = clamp(0.62 - Math.cos(a) * 0.24 - Math.sin(a) * 0.12 - dim, 0.05, 0.9);
      const k = Math.floor(lit * 10);
      part(() => {
        line(x0, y0, x1, y1, PN[k], 2);
        const bx = 82 + Math.cos(a + 0.1) * L * 0.9, by = 100 + Math.sin(a + 0.1) * L * 0.84;
        line(x0, y0, bx, by, PN[Math.max(0, k - 2)], 2);
      }, PN[0]);
      line(x0 + (x1 - x0) * 0.45, y0 + (y1 - y0) * 0.45, x1, y1, PN[Math.min(10, k + 3)]);
    }
  }
  function berry(x, y, r) {
    part(() => ell(x, y, r, r, sph(x, y, r + 0.3, r + 0.3, RB)), [C("#340208"), C("#6c0c14")]);
    ell(x - r * 0.4, y - r * 0.42, r * 0.18, r * 0.16, 0xffffffff);
    px(x + r * 0.45, y + r * 0.45, RB[6]);
    part(() => poly(starPts(x + 1, y - r + 1, 3.4, 1.2, 5), PN[6]), 0);
  }
  function furTex(x, y) {
    const dx = x - 82, dy = y - 92, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
    return (noise(a * 17, d * 0.13) - 0.5) * 0.36 + (noise(a * 41, d * 0.3) - 0.5) * 0.18;
  }
  const body = bake(() => {
    const p = [];
    for (let i = 0; i < 90; i++) {
      const a = i / 90 * TAU, r = 1 + (i % 2 ? 0 : 0.055 + hash(i, 4) * 0.035);
      p.push([82 + Math.cos(a) * 45 * r, 104 + Math.sin(a) * 40 * r]);
    }
    part(() => poly(p, sph(82, 102, 50, 46, FUR, furTex)), [C("#1c0a06"), C("#4a2410")]);
    // 胸の明るい毛と顔
    part(() => ell(82, 123, 27, 17, sph(79, 116, 34, 26, FUR, (x, y) => furTex(x, y) + 0.24)), 0);
    for (const s of [-1, 1]) part(() => ell(82 + s * 15, 101, 18, 17, sph(82 + s * 12, 97, 24, 22, CR)), 0);
    part(() => ell(82, 110, 22, 13, sph(78, 104, 30, 20, CR)), 0);
    for (let i = 0; i < 46; i++) {
      const a = i / 46 * TAU, x = 82 + Math.cos(a) * 31, y = 104 + Math.sin(a) * 18;
      if (y < 100 && Math.abs(x - 82) < 24) continue;
      line(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, i % 2 ? CR[2] : CR[3]);
    }
    for (let i = 0; i < 7; i++) {
      const x = 64 + i * 6, y = 130 + (i % 2) * 4;
      path([[x, y], [x + 2, y + 3], [x + 4, y]], FUR[10]);
    }
  });
  function anim(t) {
    const ph = t / 48 * TAU;
    // ぶるんと震えて針が開く
    const k = t >= 12 && t < 34 ? Math.sin((t - 12) / 22 * Math.PI) : 0;
    const shake = t >= 10 && t < 26 ? Math.round(Math.sin((t - 10) * Math.PI / 2) * 3 * (1 - (t - 10) / 16)) : 0;
    const bob = Math.round(Math.sin(ph) * 1.4);
    const spread = k + Math.sin(ph) * 0.08;
    // 足
    for (const s of [-1, 1]) {
      part(() => ell(82 + s * 22, 146, 13, 7, sph(82 + s * 22, 143, 14, 11, FUR)), K0);
      for (const d of [-5, 0, 5]) line(82 + s * 22 + d, 149, 82 + s * 22 + d, 152, FUR[1]);
    }
    const prevSkew = shake;
    needles(spread, t, 63, 27, 5, 0.22);
    needles(spread * 0.8, t, 51, 21, 17, 0);
    berry(42 - k * 5 + prevSkew, 68 - k * 3 + bob, 11);
    berry(122 + k * 5 + prevSkew, 66 - k * 3 + bob, 10);
    berry(108 + k * 2 + prevSkew, 54 - k * 6 + bob, 7.5);
    blit(body, shake, bob);
    needles_cap(spread, shake, bob);
    berry(64 + shake, 62 + bob - k * 4, 9);
    berry(77 + shake, 57 + bob - k * 5, 6.5);
    // 手
    for (const s of [-1, 1]) {
      const x = 82 + s * 43 + shake + s * k * 4, y = 116 + bob - k * 5;
      part(() => ell(x, y, 8, 10, sph(x, y - 2, 10, 12, FUR, furTex)), K0);
    }
    // 顔
    const blink = (t >= 4 && t < 7) || (t >= 38 && t < 41);
    const shut = t >= 13 && t < 24;
    for (const s of [-1, 1]) {
      const x = 82 + s * 16 + shake, y = 98 + bob;
      if (shut) {
        path([[x + s * 6, y - 4], [x - s * 3, y], [x + s * 6, y + 4]], K0, 2);
      } else if (blink) {
        path(arcPts(x, y - 2, 7, 4, 0.3, 2.84, 12), K0, 2);
      } else {
        part(() => ell(x, y, 8, 9.5, lin(x, y - 9, x, y + 10, 0.05, 0.4, FUR)), K0);
        ell(x, y - 1, 5.5, 6.5, K0);
        ell(x - 2.5, y - 4, 2.8, 2.8, 0xffffffff);
        ell(x + 3, y + 3, 1.3, 1.3, 0xffffffff);
        path(arcPts(x, y + 1, 5, 6, 0.6, 2.2, 8), FUR[8]);
      }
      ell(82 + s * 28 + shake, 110 + bob, 6, 3.4, (a, b) => ((a + b) & 1) ? C("#ff8c78") : C("#ffb098"));
    }
    part(() => ell(82 + shake, 108 + bob, 3.2, 2.2, FUR[2]), K0);
    px(81 + shake, 107 + bob, CR[5]);
    path([[76 + shake, 113 + bob], [79 + shake, 116 + bob], [82 + shake, 113 + bob], [85 + shake, 116 + bob], [88 + shake, 113 + bob]], K0);
    if (k > 0.4) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const x = 82 + s * (58 + i * 2), y = 98 + i * 14;
      line(x, y, x + s * 5, y + (i - 1) * 2, C("#3c8c38"), 2);
    }
    twinkle(t, 26, 24, 34, 7, "#d0f860", "#2c6c20");
    twinkle(t, 34, 140, 40, 6, "#d0f860", "#2c6c20");
  }
  // 額にかかる短い針冠
  function needles_cap(spread, dx, dy) {
    for (let i = 0; i < 15; i++) {
      const q = i / 14 * 2 - 1;
      const x = 82 + q * 30 + dx, y = 72 + q * q * 12 + dy;
      const a = -Math.PI / 2 + q * (0.9 + spread * 0.35);
      const L = 13 + hash(i, 31) * 7 + spread * 3;
      const k = Math.floor(clamp(0.66 - q * 0.22) * 10);
      part(() => poly([[x - 2.6, y + 4], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + 2.6, y + 4]], PN[k]), PN[0]);
      line(x, y + 2, x + Math.cos(a) * (L - 2), y + Math.sin(a) * (L - 2), PN[Math.min(10, k + 3)]);
    }
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_pine_needle_fae_hi;
},
function(){
const web_regex_pattern_lens_hi = (() => {
  // 記号の並びを青帯で照らす検索式UI　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, K = 0xff241420;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const pool = [new Uint32Array(N * N), new Uint32Array(N * N), new Uint32Array(N * N)];
  let cur = screen, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の色指定から多段ランプを作る
  function R(str, n = 9) {
    const s = str.split(" ").map(C), out = [];
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, Math.floor(p)), f = p - k;
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) {
        const a = (s[k] >>> b) & 255, z = (s[k + 1] >>> b) & 255;
        c |= Math.round(a + (z - a) * f) << b;
      }
      out.push(c >>> 0);
    }
    return out;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pick(r, l, x, y, d = 0.8) {
    const i = Math.floor(l * r.length + BAY[((y & 3) << 2) | (x & 3)] * d);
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別層に描き、輪郭を付けて重ねる。edge が [暗, 明] なら光側だけ明るい輪郭
  function part(draw, edge = K) {
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const layer = pool[depth++];
    cur = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = prev; depth--;
    const dark = Array.isArray(edge) ? edge[0] : edge;
    const lit = Array.isArray(edge) ? edge[1] : edge;
    const ax0 = bx0 - 1, ay0 = by0 - 1, ax1 = bx1 + 1, ay1 = by1 + 1;
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (dark) {
          if (layer[i - 1] || layer[i - N]) prev[i] = dark;
          else if (layer[i + 1] || layer[i + N]) prev[i] = lit;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = Math.min(sx0, ax0); by0 = Math.min(sy0, ay0); bx1 = Math.max(sx1, ax1); by1 = Math.max(sy1, ay1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N), prev = cur;
    cur = buf;
    draw();
    cur = prev;
    const at = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
    return { at: Int32Array.from(at), col: Uint32Array.from(col) };
  }
  function blit(s, dx = 0, dy = 0, skew = null) {
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      let x = i % N, y = (i / N) | 0;
      if (skew) x += Math.round(skew(y));
      x += dx; y += dy;
      if (x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2) cur[y * N + x] = s.col[k];
    }
  }

  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, ix, iy, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = x - cx, v = y - cy;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1.02 && (u * u) / (ix * ix) + (v * v) / (iy * iy) > 1) px(x, y, c);
      }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = Math.max(r - i, i - (w - 1 - r), 0), v = Math.max(r - j, j - (h - 1 - r), 0);
        if (u * u + v * v <= r * r + 0.8) px(x + i, y + j, c);
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(r0, r1) * 0.5)));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.7) px(x, y, c); else ell(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([0, 1].map(k => v * v * v * a[k] + 3 * u * v * v * b[k] + 3 * u * u * v * c[k] + u * u * u * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, cx, cy, a, sx = 1) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + ((q[0] - cx) * k - (q[1] - cy) * s) * sx, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, r1, r2, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r2 : r1;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }

  // 陰影（左上光源）。tex は明度の加算
  function sph(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.9 * Math.max(0, -0.46 * u - 0.6 * v + 0.66 * z);
      if (u * 0.6 + v * 0.8 > 0.55 && z < 0.5) l += 0.14;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylV(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = clamp((x - x0) / (x1 - x0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.55 * u + 0.78 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylH(y0, y1, r, tex, d) {
    return (x, y) => {
      const u = clamp((y - y0) / (y1 - y0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.6 * u + 0.74 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, l0, l1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / q), l = l0 + (l1 - l0) * t;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function flat(l, r, tex, d) { return (x, y) => pick(r, tex ? l + tex(x, y) : l, x, y, d); }

  // 質感
  function grain(ang, freq, amp) {
    const s = Math.sin(ang), k = Math.cos(ang);
    return (x, y) => {
      const a = x * k + y * s, b = -x * s + y * k;
      const w = Math.sin(b * freq + noise(a * 0.05, b * 0.12) * 7);
      return (w > 0.72 ? -amp : w < -0.85 ? amp * 0.7 : 0) + (noise(a * 0.18, b * 0.9) - 0.5) * amp;
    };
  }
  function speck(sc, amp) { return (x, y) => (noise(x * sc, y * sc) - 0.5) * amp + (hash(x, y) > 0.93 ? amp * 0.5 : 0); }
  function hammer(sz, amp) {
    return (x, y) => {
      const gx = Math.floor(x / sz), gy = Math.floor(y / sz);
      let best = 1e9, du = 0, dv = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const cx = (gx + i + 0.2 + 0.6 * hash(gx + i, gy + j)) * sz;
          const cy = (gy + j + 0.2 + 0.6 * hash(gy + j + 91, gx + i)) * sz;
          const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (d < best) { best = d; du = (x - cx) / sz; dv = (y - cy) / sz; }
        }
      return clamp((du + dv) * 1.6, -1, 1) * amp;
    };
  }
  function weave(amp) { return (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? amp : -amp) + ((x + y * 2) % 7 === 0 ? -amp : 0); }

  // きらめき（十字の星）
  function spark(x, y, r, col = "#ffd84a", edge = "#8a4a10") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const c = C(col), w = 0xfffdfeff;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, k); px(x, y + i, k);
      }
      const m = Math.floor(r / 3);
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) px(x + i, y + j, w);
    }, C(edge));
  }
  function twinkle(t, at, x, y, r = 5, col, edge) {
    const k = mod(t - at, 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI), col, edge);
  }
  // 立ちのぼる湯気（t は0-47で循環）
  function steam(x, y, h, t, seed = 0, amp = 3.5) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const flow = mod(k - t + seed * 7, 24);
        if (flow > 16) continue;
        const w = Math.sin(flow / 16 * Math.PI) * (1.2 + k / h) * (k > h - 7 ? 0.6 : 1);
        const sx = x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * amp * (0.35 + k / h);
        for (let i = -Math.round(w); i <= Math.round(w); i++) px(sx + i, y - k, i <= 0 ? 0xffffffff : 0xfff4e6e4);
      }
    }, C("#9d8fb4"));
  }

  const SV = R("#262c48 #48527a #74809e #a4b0c8 #d4dcea #f4f8fc #ffffff", 11);
  const GS = R("#a8c0dc #c8dcee #e2eef8 #f2f8fe #ffffff", 9);
  const HD = R("#0a0e30 #16205c #28388c #3c58bc #6488e4 #a4c4ff", 9);
  const BL = R("#0c2c9c #1c54d8 #2c84f8 #60b4ff #b0e0ff", 9);
  const SY = R("#3c4460 #646e8c #8c98b4 #b4bed4", 7);
  const EDGE = [C("#10142c"), C("#343c60")];
  const CX = 71, CY = 73;
  const frameBack = bake(() => {
    // 持ち手
    const d = Math.SQRT1_2;
    const bar = (s0, s1, w, ramp, tex) => {
      const at = (s, o) => [CX + s * d - o * d, CY + s * d + o * d];
      part(() => poly([at(s0, -w), at(s1, -w), at(s1 + 3, 0), at(s1, w), at(s0, w)], (x, y) => {
        const u = clamp(((x - CX) * -d + (y - CY) * d) / w, -1, 1), s = ((x - CX) + (y - CY)) * d;
        return pick(ramp, 0.12 + 0.82 * Math.max(0, 0.6 * u * -0.9 + 0.75 * Math.sqrt(1 - u * u)) + (tex ? tex(s, u) : 0), x, y);
      }), EDGE);
    };
    bar(55, 76, 7, SV);
    bar(72, 102, 11, HD, (s) => (mod(s, 6) < 1.4 ? -0.24 : mod(s, 6) < 2.8 ? 0.14 : 0));
    bar(70, 77, 12.5, SV);
    bar(98, 103, 12.5, SV);
    // レンズ枠
    part(() => ell(CX, CY, 61, 61, lin(CX - 44, CY - 44, CX + 44, CY + 44, 1.0, 0.18, SV)), EDGE);
    part(() => ell(CX, CY, 56, 56, lin(CX - 40, CY - 40, CX + 40, CY + 40, 0.22, 0.95, SV)), C("#48527a"));
    part(() => ell(CX, CY, 52, 52, (x, y) => {
      const u = (x - CX) / 52, v = (y - CY) / 52, q = u * u + v * v;
      return pick(GS, 0.92 - q * q * 0.5 - (u + v) * 0.06, x, y);
    }), C("#26305c"));
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + TAU / 8;
      part(() => ell(CX + Math.cos(a) * 59, CY + Math.sin(a) * 59, 2, 2, SV[8]), SV[2]);
    }
  });
  // 記号: 0丸 1星 2三角 3四角 4ひし形
  function symbol(kind, x, y, r, c, edge) {
    part(() => {
      if (kind === 0) ell(x, y, r * 0.85, r * 0.85, c);
      else if (kind === 1) poly(starPts(x, y + 0.5, r * 1.18, r * 0.52), c);
      else if (kind === 2) poly([[x, y - r], [x + r, y + r * 0.75], [x - r, y + r * 0.75]], c);
      else if (kind === 3) rr(Math.round(x - r * 0.75), Math.round(y - r * 0.75), Math.round(r * 1.5) + 1, Math.round(r * 1.5) + 1, 1, c);
      else poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], c);
    }, edge);
  }
  const ROWS = [
    { y: 41, xs: [48, 63, 78, 93], k: [2, 0, 3, 4] },
    { y: 57, xs: [34, 49, 64, 79, 94, 107], k: [3, 4, 2, 0, 3, 2] },
    { y: 89, xs: [34, 49, 64, 79, 94, 107], k: [0, 3, 4, 2, 0, 4] },
    { y: 104, xs: [48, 63, 78, 93], k: [4, 2, 0, 3] }
  ];
  const MID = [[31, 0], [47, 1], [63, 2], [79, 3], [95, 1], [109, 4]];
  function anim(t) {
    blit(frameBack);
    for (const row of ROWS) for (let i = 0; i < row.xs.length; i++) {
      const x = row.xs[i];
      symbol(row.k[i], x, row.y, 5.4, lin(x - 4, row.y - 5, x + 4, row.y + 5, 0.85, 0.2, SY), SY[0]);
    }
    // 帯は左の一致記号から右の一致記号へ滑って戻る
    const ease = k => k * k * (3 - 2 * k);
    const m = t < 10 ? 0 : t < 24 ? ease((t - 10) / 14) : t < 34 ? 1 : ease(1 - (t - 34) / 14);
    const bx = Math.round(33 + m * 48);
    // 一致した二つは常に青く敷く
    for (const x of [47, 95]) part(() => rr(x - 8, 65, 17, 17, 6, lin(x, 65, x, 81, 0.75, 0.35, BL)), [C("#0c2c88"), C("#2c68d0")]);
    part(() => rr(bx - 1, 63, 29, 21, 9, lin(bx, 63, bx, 84, 0.95, 0.3, BL)), [C("#082070"), C("#1844b0")]);
    path([[bx + 6, 65], [bx + 22, 65]], BL[8]);
    for (let i = 0; i < 5; i++) {
      const sx = bx + mod(i * 7 + t * 2, 27) + 1;
      px(sx, 81 - (i % 2) * 2, 0xffffffff);
    }
    for (const [x, k] of MID) {
      const hit = k === 1;
      const inside = x > bx + 2 && x < bx + 27;
      const hop = inside ? Math.round(Math.abs(Math.sin(t * TAU / 12)) * 4) : 0;
      if (hit) {
        symbol(1, x, 73 - hop, inside ? 8.4 : 6.4,
          (a, b) => (b < 72 - hop ? 0xffffffff : C("#fff0a0")), C("#0c2c88"));
        if (inside) {
          px(x - 2, 70 - hop, C("#ffd830"));
          for (const s of [-1, 1]) line(x + s * 9, 63 - hop, x + s * 12, 60 - hop, C("#2c84f8"), 2);
        }
      } else {
        symbol(k, x, 73, 5.4, inside ? BL[8] : lin(x - 4, 68, x + 4, 78, 0.85, 0.2, SY), inside ? BL[1] : SY[0]);
      }
    }
    // レンズの映り込み
    path(arcPts(CX, CY, 47, 47, 3.45, 4.3, 28), 0xffffffff, 4);
    path(arcPts(CX, CY, 47, 47, 4.45, 4.62, 6), 0xffffffff, 3);
    path(arcPts(CX, CY, 48, 48, 0.45, 1.1, 20), C("#d0e4ff"), 2);
    const sweep = mod(t * 6, 288) - 70;
    for (let y = CY - 50; y <= CY + 50; y++) for (let k = 0; k < 8; k++) {
      const x = sweep + (CY + 50 - y) * 0.6 + k;
      if (Math.hypot(x - CX, y - CY) > 49) continue;
      const at = y * N + Math.round(x), i = GS.indexOf(cur[at]);
      if (i >= 0 && i < 8) cur[at] = 0xffffffff;
    }
    twinkle(t, 4, 34, 36, 8, "#88c0ff", "#1c3c90");
    twinkle(t, 22, 128, 28, 7, "#88c0ff", "#1c3c90");
    twinkle(t, 36, 30, 138, 6, "#88c0ff", "#1c3c90");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_regex_pattern_lens_hi;
},
function(){
const animal_golden_lion_tamarin_hi = (() => {
  // 黄金のたてがみが輝くライオンタマリン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, K = 0xff241420;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const pool = [new Uint32Array(N * N), new Uint32Array(N * N), new Uint32Array(N * N)];
  let cur = screen, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の色指定から多段ランプを作る
  function R(str, n = 9) {
    const s = str.split(" ").map(C), out = [];
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, Math.floor(p)), f = p - k;
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) {
        const a = (s[k] >>> b) & 255, z = (s[k + 1] >>> b) & 255;
        c |= Math.round(a + (z - a) * f) << b;
      }
      out.push(c >>> 0);
    }
    return out;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pick(r, l, x, y, d = 0.8) {
    const i = Math.floor(l * r.length + BAY[((y & 3) << 2) | (x & 3)] * d);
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別層に描き、輪郭を付けて重ねる。edge が [暗, 明] なら光側だけ明るい輪郭
  function part(draw, edge = K) {
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const layer = pool[depth++];
    cur = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = prev; depth--;
    const dark = Array.isArray(edge) ? edge[0] : edge;
    const lit = Array.isArray(edge) ? edge[1] : edge;
    const ax0 = bx0 - 1, ay0 = by0 - 1, ax1 = bx1 + 1, ay1 = by1 + 1;
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (dark) {
          if (layer[i - 1] || layer[i - N]) prev[i] = dark;
          else if (layer[i + 1] || layer[i + N]) prev[i] = lit;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = Math.min(sx0, ax0); by0 = Math.min(sy0, ay0); bx1 = Math.max(sx1, ax1); by1 = Math.max(sy1, ay1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N), prev = cur;
    cur = buf;
    draw();
    cur = prev;
    const at = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
    return { at: Int32Array.from(at), col: Uint32Array.from(col) };
  }
  function blit(s, dx = 0, dy = 0, skew = null) {
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      let x = i % N, y = (i / N) | 0;
      if (skew) x += Math.round(skew(y));
      x += dx; y += dy;
      if (x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2) cur[y * N + x] = s.col[k];
    }
  }

  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, ix, iy, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = x - cx, v = y - cy;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1.02 && (u * u) / (ix * ix) + (v * v) / (iy * iy) > 1) px(x, y, c);
      }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = Math.max(r - i, i - (w - 1 - r), 0), v = Math.max(r - j, j - (h - 1 - r), 0);
        if (u * u + v * v <= r * r + 0.8) px(x + i, y + j, c);
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(r0, r1) * 0.5)));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.7) px(x, y, c); else ell(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([0, 1].map(k => v * v * v * a[k] + 3 * u * v * v * b[k] + 3 * u * u * v * c[k] + u * u * u * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, cx, cy, a, sx = 1) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + ((q[0] - cx) * k - (q[1] - cy) * s) * sx, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, r1, r2, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r2 : r1;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }

  // 陰影（左上光源）。tex は明度の加算
  function sph(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.9 * Math.max(0, -0.46 * u - 0.6 * v + 0.66 * z);
      if (u * 0.6 + v * 0.8 > 0.55 && z < 0.5) l += 0.14;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylV(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = clamp((x - x0) / (x1 - x0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.55 * u + 0.78 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylH(y0, y1, r, tex, d) {
    return (x, y) => {
      const u = clamp((y - y0) / (y1 - y0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.6 * u + 0.74 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, l0, l1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / q), l = l0 + (l1 - l0) * t;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function flat(l, r, tex, d) { return (x, y) => pick(r, tex ? l + tex(x, y) : l, x, y, d); }

  // 質感
  function grain(ang, freq, amp) {
    const s = Math.sin(ang), k = Math.cos(ang);
    return (x, y) => {
      const a = x * k + y * s, b = -x * s + y * k;
      const w = Math.sin(b * freq + noise(a * 0.05, b * 0.12) * 7);
      return (w > 0.72 ? -amp : w < -0.85 ? amp * 0.7 : 0) + (noise(a * 0.18, b * 0.9) - 0.5) * amp;
    };
  }
  function speck(sc, amp) { return (x, y) => (noise(x * sc, y * sc) - 0.5) * amp + (hash(x, y) > 0.93 ? amp * 0.5 : 0); }
  function hammer(sz, amp) {
    return (x, y) => {
      const gx = Math.floor(x / sz), gy = Math.floor(y / sz);
      let best = 1e9, du = 0, dv = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const cx = (gx + i + 0.2 + 0.6 * hash(gx + i, gy + j)) * sz;
          const cy = (gy + j + 0.2 + 0.6 * hash(gy + j + 91, gx + i)) * sz;
          const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (d < best) { best = d; du = (x - cx) / sz; dv = (y - cy) / sz; }
        }
      return clamp((du + dv) * 1.6, -1, 1) * amp;
    };
  }
  function weave(amp) { return (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? amp : -amp) + ((x + y * 2) % 7 === 0 ? -amp : 0); }

  // きらめき（十字の星）
  function spark(x, y, r, col = "#ffd84a", edge = "#8a4a10") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const c = C(col), w = 0xfffdfeff;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, k); px(x, y + i, k);
      }
      const m = Math.floor(r / 3);
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) px(x + i, y + j, w);
    }, C(edge));
  }
  function twinkle(t, at, x, y, r = 5, col, edge) {
    const k = mod(t - at, 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI), col, edge);
  }
  // 立ちのぼる湯気（t は0-47で循環）
  function steam(x, y, h, t, seed = 0, amp = 3.5) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const flow = mod(k - t + seed * 7, 24);
        if (flow > 16) continue;
        const w = Math.sin(flow / 16 * Math.PI) * (1.2 + k / h) * (k > h - 7 ? 0.6 : 1);
        const sx = x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * amp * (0.35 + k / h);
        for (let i = -Math.round(w); i <= Math.round(w); i++) px(sx + i, y - k, i <= 0 ? 0xffffffff : 0xfff4e6e4);
      }
    }, C("#9d8fb4"));
  }

  const GO = R("#4a1402 #7e2c02 #b44e04 #e07808 #fa9e16 #ffc234 #ffe066 #fff6b4", 13);
  const SK = R("#2c1418 #4c2828 #744440 #9c6658 #c08c74", 7);
  const WD = R("#1c0e08 #382012 #583620 #7c5430 #a47c4c #c8a878", 9);
  const LF = R("#0c301c #1c5426 #348034 #5cac40 #9cd858", 7);
  const EDGE = [C("#2c0c02"), C("#6c2804")];
  const K0 = C("#1c0806");
  const xs = new Float64Array(32);
  function fur(p, x, y, tone, inv) {
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < p.length; i++) { const v = p[i][1]; if (v < lo) lo = v; if (v > hi) hi = v; }
    const y1 = Math.min(N - 3, Math.floor(hi + 0.5));
    for (let v = Math.max(2, Math.ceil(lo - 0.5)); v <= y1; v++) {
      const sc = v < lo + 0.01 ? lo + 0.01 : v > hi - 0.01 ? hi - 0.01 : v;
      let n = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= sc) !== (b[1] <= sc)) {
          const q = a[0] + (sc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
          let k = n++;
          while (k > 0 && xs[k - 1] > q) { xs[k] = xs[k - 1]; k--; }
          xs[k] = q;
        }
      }
      for (let i = 0; i + 1 < n; i += 2) {
        const a = Math.max(2, Math.round(xs[i])), b = Math.min(N - 3, Math.round(xs[i + 1]));
        if (a > b) continue;
        const row = v * N, dv = (v - y) * (v - y), bay = (v & 3) << 2;
        for (let u = a; u <= b; u++) {
          const k = Math.floor((tone + Math.sqrt((u - x) * (u - x) + dv) * inv - 0.07) * 13 + BAY[bay | (u & 3)] * 0.8);
          cur[row + u] = GO[k < 0 ? 0 : k > 12 ? 12 : k];
        }
        if (a < bx0) bx0 = a;
        if (b > bx1) bx1 = b;
        if (v < by0) by0 = v;
        if (v > by1) by1 = v;
      }
    }
  }
  // 波打つ毛束：先端は重みで垂れる
  function lock(x, y, ang, len, w, curve, tone, sway) {
    const c = Math.cos(ang), sn = Math.sin(ang);
    const ex = x + c * len * 0.94 + sway, ey = y + sn * len * 0.82 + len * 0.27;
    const mx = x + Math.cos(ang + curve) * len * 0.7, my = y + Math.sin(ang + curve) * len * 0.6 - len * 0.04;
    const nx = -sn * w, ny = c * w;
    const a = bez([x + nx, y + ny], [mx + nx * 1.1, my + ny * 1.1], [mx + nx * 0.7, my + ny * 0.7], [ex, ey], 7);
    const b = bez([ex, ey], [mx - nx * 0.7, my - ny * 0.7], [mx - nx * 1.1, my - ny * 1.1], [x - nx, y - ny], 7);
    const inv = 1 / len;
    fur(a.concat(b), x, y, tone, inv * 0.2);
    const k = Math.floor(tone * 12);
    path(a.slice(1), GO[Math.max(1, k - 3)]);
    path(bez([x, y], [mx, my], [mx, my], [ex, ey], 8).slice(2, 7), GO[Math.min(12, k + 3)]);
    if (len > 11) {
      path([[x + nx * 0.45, y + ny * 0.45], [mx + nx * 0.5, my + ny * 0.5], [ex, ey]], GO[Math.max(1, k - 1)]);
      path([[mx - nx * 0.45, my - ny * 0.45], [(mx + ex) / 2 - nx * 0.2, (my + ey) / 2 - ny * 0.2]], GO[Math.min(12, k + 2)]);
    }
  }
  function mane(cx, cy, rx, ry, n, len, seed, level, t) {
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + seed * 0.37;
      list.push([a, Math.sin(a)]);
    }
    list.sort((p, q) => p[1] - q[1]);
    part(() => {
      ell(cx, cy, rx + 3, ry + 3, GO[Math.floor(level * 9)]);
      for (const [a] of list) {
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        const h = hash(Math.round(a * 100), seed);
        const tone = clamp(level - Math.cos(a) * 0.14 - Math.sin(a) * 0.16 + (h - 0.5) * 0.18);
        const down = Math.sin(a) > -0.3 ? 1 : 0.45;
        const sway = Math.sin(t / 48 * TAU + a * 2 + seed) * 2.6 * down;
        const curve = Math.cos(a) * 0.5 + (h - 0.5) * 0.5;
        lock(x, y, a, len * (0.8 + h * 0.4), 6.5, curve, tone, sway);
      }
    }, [GO[1], GO[3]]);
  }
  const FUR = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) FUR[i] = (noise((i % N) * 0.7, ((i / N) | 0) * 0.16) - 0.5) * 0.4;
  const furTex = (x, y) => FUR[y * N + x];
  const stage = bake(() => {
    // 枝と苔
    part(() => taper([[18, 145], [52, 142], [96, 145], [126, 140], [144, 134]], 6, 4.5, (x, y) => pick(WD, 0.5 + grain(0.04, 1.0, 0.24)(x, y) - (y - 144) * 0.04, x, y)), [C("#100804"), C("#342010")]);
    part(() => taper([[116, 143], [128, 150]], 3, 1.5, WD[3]), C("#100804"));
    for (const [x, y] of [[24, 141], [30, 143], [18, 142], [134, 137], [141, 135]]) part(() => ell(x, y, 5, 3.4, sph(x, y, 6, 5, LF, speck(0.7, 0.4))), LF[0]);
    for (const [x, y, a] of [[22, 140, -2.3], [142, 131, -0.9], [138, 132, -1.9]]) {
      const c = Math.cos(a), s = Math.sin(a);
      part(() => poly([[x, y], [x + c * 8 - s * 4, y + s * 8 + c * 4], [x + c * 17, y + s * 17], [x + c * 8 + s * 4, y + s * 8 - c * 4]], lin(x - 8, y - 14, x + 8, y, 0.95, 0.35, LF)), LF[0]);
      line(x, y, x + c * 13, y + s * 13, LF[6]);
    }
  });
  function tail(t) {
    const tip = Math.sin(t / 48 * TAU) * 4;
    const p = bez([96, 134], [130, 156], [152, 116], [134, 92], 22).concat(bez([134, 92], [122, 74], [126 + tip, 58], [138 + tip * 0.4, 66], 18).slice(1));
    part(() => taper(p, 9, 5.5, (x, y) => pick(GO, 0.5 + furTex(y, x) - (x - 132) / 90, x, y)), EDGE);
    for (let i = 2; i < p.length - 2; i += 2) {
      const a = p[i - 1], b = p[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const tx = (b[0] - a[0]) / d, ty = (b[1] - a[1]) / d;
      line(p[i][0] - ty * 3, p[i][1] + tx * 3, p[i][0] - ty * 6 + tx * 6, p[i][1] + tx * 6 + ty * 6, GO[8]);
      line(p[i][0] + ty * 2, p[i][1] - tx * 2, p[i][0] + ty * 7 + tx * 4, p[i][1] - tx * 7 + ty * 4, GO[5]);
    }
    const e = p[p.length - 1];
    part(() => { for (let i = 0; i < 5; i++) lock(e[0], e[1], 0.1 + i * 0.5, 9, 2.6, 0.2, 0.55, 0); }, EDGE);
  }
  function face(t) {
    const hx = 68, hy = 62;
    // 耳の房
    for (const s of [-1, 1]) {
      const x = hx + s * 27, y = hy - 17;
      part(() => { for (let i = 0; i < 4; i++) lock(x, y, -Math.PI / 2 + s * (0.25 + i * 0.34), 13, 3.4, s * 0.3, 0.66, Math.sin(t / 48 * TAU + i) * 1.2); }, [GO[1], GO[3]]);
      part(() => ell(x - s, y + 2, 4.4, 5, sph(x - s * 2, y, 6, 7, SK)), K0);
      ell(x - s, y + 3, 2, 2.6, SK[1]);
      part(() => { for (let i = 0; i < 3; i++) lock(x - s * 5, y + 7, -Math.PI / 2 + s * (0.5 + i * 0.55), 9, 2.4, s * 0.4, 0.72 - i * 0.08, 0); }, [GO[1], GO[3]]);
    }
    const outline = bez([hx, hy - 15], [hx + 10, hy - 28], [hx + 28, hy - 14], [hx + 22, hy + 3]).concat(
      bez([hx + 22, hy + 3], [hx + 20, hy + 24], [hx + 8, hy + 27], [hx, hy + 27]),
      bez([hx, hy + 27], [hx - 8, hy + 27], [hx - 20, hy + 24], [hx - 22, hy + 3]),
      bez([hx - 22, hy + 3], [hx - 28, hy - 14], [hx - 10, hy - 28], [hx, hy - 15]));
    part(() => poly(outline, sph(hx - 2, hy - 2, 32, 34, SK, speck(0.6, 0.1))), [C("#3c1004"), C("#8c3c0c")]);
    part(() => ell(hx, hy + 16, 12, 9, sph(hx - 2, hy + 12, 15, 13, SK, () => 0.22)), 0);
    const blink = (t >= 20 && t < 23) || (t >= 27 && t < 30);
    for (const s of [-1, 1]) {
      const x = hx + s * 10.5, y = hy - 1;
      if (blink) {
        path(arcPts(x, y - 3, 7, 5, 0.35, 2.8, 12), K0, 2);
        path(arcPts(x, y - 6, 7, 4, 0.5, 2.6, 10), SK[5]);
      } else {
        part(() => ell(x, y, 7.6, 8.2, K0), SK[5]);
        ell(x, y + 1, 5.6, 6, (a, b) => b > y + 2 ? C("#a85410") : C("#3c1404"));
        ell(x, y + 1, 3.4, 4, K0);
        ell(x - 2.6, y - 3, 2.6, 2.6, 0xffffffff);
        ell(x + 3, y + 4, 1.2, 1.2, 0xffffffff);
      }
      path(arcPts(x, y - 9, 6, 4, 3.6, 5.8, 10), GO[9], 2);
      ell(hx + s * 16, hy + 10, 4.6, 2.4, (a, b) => ((a + b) & 1) ? C("#e8706c") : SK[5]);
    }
    part(() => poly([[hx - 4, hy + 10], [hx + 4, hy + 10], [hx + 1, hy + 15], [hx - 1, hy + 15]], SK[1]), K0);
    px(hx - 2, hy + 11, SK[5]);
    path([[hx - 7, hy + 19], [hx - 3, hy + 21], [hx, hy + 18], [hx + 3, hy + 21], [hx + 7, hy + 19]], K0);
    // 額から流れる前髪
    for (let i = 0; i < 9; i++) {
      const q = i / 8 * 2 - 1;
      part(() => lock(hx + q * 9, hy - 18 + Math.abs(q) * 3, -Math.PI / 2 + q * 1.5, 19 - Math.abs(q) * 3, 3.6, q * 0.7, 0.8 - q * 0.14, Math.sin(t / 48 * TAU + i * 0.7) * 1.4), [GO[2], GO[4]]);
    }
  }
  // 長い毛の流れ
  function strands(x0, y0, w, h, n, seed) {
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i, seed) * w, y = y0 + hash(seed, i) * h, out = (x - 70) * 0.12;
      const p = bez([x, y], [x + out * 0.3, y + 4], [x + out * 0.8, y + 7], [x + out, y + 10], 6);
      path(p, i % 3 === 0 ? GO[10] : i % 3 === 1 ? GO[8] : GO[4]);
    }
  }
  // 胴と腰と足先
  const torso = bake(() => {
    part(() => ell(70, 116, 32, 31, sph(66, 108, 40, 40, GO, furTex)), EDGE);
    strands(44, 96, 52, 38, 46, 3);
    part(() => {
      for (let i = 0; i < 9; i++) {
        const a = 0.25 + i / 8 * 2.64;
        lock(70 + Math.cos(a) * 27, 114 + Math.sin(a) * 25, a, 10, 3.6, Math.cos(a) * 0.4, 0.5 - Math.cos(a) * 0.14, 0);
      }
    }, [GO[1], GO[3]]);
    for (const s of [-1, 1]) {
      const x = 70 + s * 27;
      part(() => ell(x, 128, 14, 15, sph(x - 3, 123, 18, 19, GO, furTex)), EDGE);
      strands(x - 11, 117, 22, 14, 14, 7 + s);
      part(() => ell(x + s * 2, 142, 10, 5.5, sph(x, 139, 12, 9, SK)), K0);
      for (const d of [-6, -2, 2, 6]) line(x + s * 2 + d, 144, x + s * 2 + d, 148, SK[2], 2);
    }
  });
  // 前脚
  const arms = bake(() => {
    for (const s of [-1, 1]) {
      const p = [[70 + s * 17, 100], [70 + s * 13, 119], [70 + s * 9, 136]];
      part(() => {
        taper(p, 8, 5, (x, y) => pick(GO, 0.62 - (x - 70) / 90 + furTex(x, y), x, y));
        for (let i = 0; i < 7; i++) {
          const q = i / 7, x = 70 + s * (17 - q * 8), y = 102 + q * 30;
          poly([[x + s * 3, y - 3], [x + s * (11 - q * 4), y + 8], [x + s * 2, y + 4]], pick(GO, 0.5 - s * 0.12, x | 0, y | 0));
        }
      }, [GO[1], GO[3]]);
      for (let i = 0; i < 9; i++) {
        const q = i / 9, x = 70 + s * (17 - q * 8) + (i % 3 - 1) * 3, y = 100 + q * 30;
        line(x, y, x - s * 2, y + 6, i % 2 ? GO[10] : GO[4]);
      }
      part(() => ell(70 + s * 9, 140, 7, 4.6, sph(70 + s * 9, 137, 9, 8, SK)), K0);
      for (const d of [-4, 0, 4]) line(70 + s * 9 + d, 141, 70 + s * 9 + d, 146, SK[3], 2);
    }
  });
  function anim(t) {
    const breathe = Math.round(Math.sin(t / 48 * TAU) * 1.2);
    blit(stage);
    tail(t);
    blit(torso);
    mane(68, 66 + breathe, 23, 23, 24, 25, 3, 0.42, t);
    blit(arms);
    mane(68, 66 + breathe, 20, 20, 19, 17, 11, 0.58, t);
    mane(68, 66 + breathe, 17, 18, 15, 12, 19, 0.7, t);
    face(t);
    twinkle(t, 6, 24, 38, 7);
    twinkle(t, 22, 112, 24, 8);
    twinkle(t, 38, 20, 108, 6);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_golden_lion_tamarin_hi;
},
function(){
const food_patatas_bravas_hi = (() => {
  // 赤ソースが掛かる揚げ芋パタタスブラバス　12fps・48コマ
  const N = 164, TAU = Math.PI * 2, K = 0xff241420;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const pool = [new Uint32Array(N * N), new Uint32Array(N * N), new Uint32Array(N * N)];
  let cur = screen, depth = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の色指定から多段ランプを作る
  function R(str, n = 9) {
    const s = str.split(" ").map(C), out = [];
    for (let i = 0; i < n; i++) {
      const p = i / (n - 1) * (s.length - 1), k = Math.min(s.length - 2, Math.floor(p)), f = p - k;
      let c = 0xff000000;
      for (let b = 0; b < 24; b += 8) {
        const a = (s[k] >>> b) & 255, z = (s[k + 1] >>> b) & 255;
        c |= Math.round(a + (z - a) * f) << b;
      }
      out.push(c >>> 0);
    }
    return out;
  }
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  function pick(r, l, x, y, d = 0.8) {
    const i = Math.floor(l * r.length + BAY[((y & 3) << 2) | (x & 3)] * d);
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
  function mod(a, b) { return ((a % b) + b) % b; }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品を別層に描き、輪郭を付けて重ねる。edge が [暗, 明] なら光側だけ明るい輪郭
  function part(draw, edge = K) {
    const prev = cur, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const layer = pool[depth++];
    cur = layer; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    draw();
    cur = prev; depth--;
    const dark = Array.isArray(edge) ? edge[0] : edge;
    const lit = Array.isArray(edge) ? edge[1] : edge;
    const ax0 = bx0 - 1, ay0 = by0 - 1, ax1 = bx1 + 1, ay1 = by1 + 1;
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        const i = y * N + x;
        if (layer[i]) prev[i] = layer[i];
        else if (dark) {
          if (layer[i - 1] || layer[i - N]) prev[i] = dark;
          else if (layer[i + 1] || layer[i + N]) prev[i] = lit;
        }
      }
    }
    for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = Math.min(sx0, ax0); by0 = Math.min(sy0, ay0); bx1 = Math.max(sx1, ax1); by1 = Math.max(sy1, ay1);
  }
  function bake(draw) {
    const buf = new Uint32Array(N * N), prev = cur;
    cur = buf;
    draw();
    cur = prev;
    const at = [], col = [];
    for (let i = 0; i < N * N; i++) if (buf[i]) { at.push(i); col.push(buf[i]); }
    return { at: Int32Array.from(at), col: Uint32Array.from(col) };
  }
  function blit(s, dx = 0, dy = 0, skew = null) {
    for (let k = 0; k < s.at.length; k++) {
      const i = s.at[k];
      let x = i % N, y = (i / N) | 0;
      if (skew) x += Math.round(skew(y));
      x += dx; y += dy;
      if (x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2) cur[y * N + x] = s.col[k];
    }
  }

  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, ix, iy, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++)
      for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
        const u = x - cx, v = y - cy;
        if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1.02 && (u * u) / (ix * ix) + (v * v) / (iy * iy) > 1) px(x, y, c);
      }
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = Math.max(r - i, i - (w - 1 - r), 0), v = Math.max(r - j, j - (h - 1 - r), 0);
        if (u * u + v * v <= r * r + 0.8) px(x + i, y + j, c);
      }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function taper(p, r0, r1, c) {
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(0.8, Math.min(r0, r1) * 0.5)));
      for (let k = 0; k <= n; k++) {
        const u = (i - 1 + k / n) / (p.length - 1), r = r0 + (r1 - r0) * u;
        const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n;
        if (r < 0.7) px(x, y, c); else ell(x, y, r, r, c);
      }
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, v = 1 - u;
      out.push([0, 1].map(k => v * v * v * a[k] + 3 * u * v * v * b[k] + 3 * u * u * v * c[k] + u * u * u * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  function rot(p, cx, cy, a, sx = 1) {
    const s = Math.sin(a), k = Math.cos(a);
    return p.map(q => [cx + ((q[0] - cx) * k - (q[1] - cy) * s) * sx, cy + (q[0] - cx) * s + (q[1] - cy) * k]);
  }
  function starPts(cx, cy, r1, r2, n = 5, a0 = -Math.PI / 2) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = a0 + i * Math.PI / n, d = i % 2 ? r2 : r1;
      out.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return out;
  }

  // 陰影（左上光源）。tex は明度の加算
  function sph(cx, cy, rx, ry, r, tex, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.9 * Math.max(0, -0.46 * u - 0.6 * v + 0.66 * z);
      if (u * 0.6 + v * 0.8 > 0.55 && z < 0.5) l += 0.14;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylV(x0, x1, r, tex, d) {
    return (x, y) => {
      const u = clamp((x - x0) / (x1 - x0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.55 * u + 0.78 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function cylH(y0, y1, r, tex, d) {
    return (x, y) => {
      const u = clamp((y - y0) / (y1 - y0) * 2 - 1, -1, 1), z = Math.sqrt(1 - u * u);
      let l = 0.08 + 0.9 * Math.max(0, -0.6 * u + 0.74 * z);
      if (u > 0.78) l += 0.16;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function lin(x0, y0, x1, y1, l0, l1, r, tex, d) {
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1;
    return (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / q), l = l0 + (l1 - l0) * t;
      return pick(r, tex ? l + tex(x, y) : l, x, y, d);
    };
  }
  function flat(l, r, tex, d) { return (x, y) => pick(r, tex ? l + tex(x, y) : l, x, y, d); }

  // 質感
  function grain(ang, freq, amp) {
    const s = Math.sin(ang), k = Math.cos(ang);
    return (x, y) => {
      const a = x * k + y * s, b = -x * s + y * k;
      const w = Math.sin(b * freq + noise(a * 0.05, b * 0.12) * 7);
      return (w > 0.72 ? -amp : w < -0.85 ? amp * 0.7 : 0) + (noise(a * 0.18, b * 0.9) - 0.5) * amp;
    };
  }
  function speck(sc, amp) { return (x, y) => (noise(x * sc, y * sc) - 0.5) * amp + (hash(x, y) > 0.93 ? amp * 0.5 : 0); }
  function hammer(sz, amp) {
    return (x, y) => {
      const gx = Math.floor(x / sz), gy = Math.floor(y / sz);
      let best = 1e9, du = 0, dv = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const cx = (gx + i + 0.2 + 0.6 * hash(gx + i, gy + j)) * sz;
          const cy = (gy + j + 0.2 + 0.6 * hash(gy + j + 91, gx + i)) * sz;
          const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
          if (d < best) { best = d; du = (x - cx) / sz; dv = (y - cy) / sz; }
        }
      return clamp((du + dv) * 1.6, -1, 1) * amp;
    };
  }
  function weave(amp) { return (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? amp : -amp) + ((x + y * 2) % 7 === 0 ? -amp : 0); }

  // きらめき（十字の星）
  function spark(x, y, r, col = "#ffd84a", edge = "#8a4a10") {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const c = C(col), w = 0xfffdfeff;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.55 ? c : w;
        px(x + i, y, k); px(x, y + i, k);
      }
      const m = Math.floor(r / 3);
      for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) px(x + i, y + j, w);
    }, C(edge));
  }
  function twinkle(t, at, x, y, r = 5, col, edge) {
    const k = mod(t - at, 48);
    if (k < 12) spark(x, y, r * Math.sin((k + 0.5) / 12 * Math.PI), col, edge);
  }
  // 立ちのぼる湯気（t は0-47で循環）
  function steam(x, y, h, t, seed = 0, amp = 3.5) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const flow = mod(k - t + seed * 7, 24);
        if (flow > 16) continue;
        const w = Math.sin(flow / 16 * Math.PI) * (1.2 + k / h) * (k > h - 7 ? 0.6 : 1);
        const sx = x + Math.sin(k * 0.17 - t * TAU / 24 + seed) * amp * (0.35 + k / h);
        for (let i = -Math.round(w); i <= Math.round(w); i++) px(sx + i, y - k, i <= 0 ? 0xffffffff : 0xfff4e6e4);
      }
    }, C("#9d8fb4"));
  }

  const TC = R("#2e0c08 #54180c #7e2a12 #a8421c #cc6430 #e89254 #ffc48c", 13);
  const PO = R("#5c2004 #943e06 #c8660c #ea921a #fab832 #ffd860 #fff0a4", 13);
  const SA = R("#4c0404 #8c0c08 #c81c0c #ec3814 #ff6830 #ffa870", 11);
  const MY = R("#b0906c #dcc4a0 #f6ead0 #fffbee #ffffff", 7);
  const HB = R("#0c3810 #1e6418 #48982c #94cc48", 5);
  const EDGE = [C("#1c0806"), C("#48180c")];
  // 角切り芋：上面と二つの側面
  function potato(x, y, s, a, b) {
    const c = Math.cos(a), sn = Math.sin(a);
    const ax = [c * s, sn * s * 0.55], ay = [-sn * s * 0.95, c * s * 0.55], h = s * (0.95 + b * 0.2);
    const top = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((q, i) => [
      x + ax[0] * q[0] + ay[0] * q[1] + (hash(i, s * 7 | 0) - 0.5) * 3,
      y + ax[1] * q[0] + ay[1] * q[1] + (hash(x | 0, i) - 0.5) * 2.4]);
    let front = 0;
    for (let i = 1; i < 4; i++) if (top[i][1] > top[front][1]) front = i;
    const l = top[(front + 1) % 4], f = top[front], r = top[(front + 3) % 4];
    const lf = l[0] < r[0] ? [l, r] : [r, l];
    const crisp = (x_, y_) => (noise(x_ * 0.34, y_ * 0.34) - 0.5) * 0.42 + (hash(x_, y_) > 0.93 ? 0.2 : hash(y_, x_) > 0.95 ? -0.2 : 0);
    part(() => {
      for (let side = 0; side < 2; side++) {
        const e = lf[side];
        poly([e, f, [f[0], f[1] + h], [e[0], e[1] + h * 0.84]], (x_, y_) => pick(PO, (side ? 0.26 : 0.46) - (y_ - y) / (s * 9) + crisp(x_, y_), x_, y_));
      }
      poly(top, (x_, y_) => {
        const u = (x_ - x) / s, v = (y_ - y) / s;
        let k = 0.7 - u * 0.12 - v * 0.1 + crisp(x_, y_);
        if (Math.hypot(u, v * 1.7) > 0.95) k -= 0.14;
        return pick(PO, k, x_, y_);
      });
    }, [PO[0], PO[1]]);
    path([lf[0], f, lf[1]], PO[10]);
    line(f[0], f[1] + 1, f[0], f[1] + h - 2, PO[7]);
  }
  const plate = bake(() => {
    part(() => poly(bez([10, 112], [14, 140], [44, 153], [82, 153]).concat(bez([82, 153], [120, 153], [150, 140], [154, 112])),
      (x, y) => {
        const u = (x - 82) / 72;
        return pick(TC, 0.55 - u * 0.3 + (u > 0.82 ? 0.16 : 0) - (y - 130) / 120 + speck(0.5, 0.18)(x, y), x, y);
      }), EDGE);
    path(bez([20, 130], [46, 147], [118, 147], [144, 130]), MY[2], 2);
    for (let i = 0; i < 9; i++) {
      const q = (i + 0.5) / 9, x = 20 + q * 124, y = 130 + Math.sin(q * Math.PI) * 12.5;
      part(() => poly(starPts(x, y + 3, 3.6, 1.4, 4), MY[3]), TC[1]);
    }
    part(() => ell(82, 112, 72, 26, lin(20, 90, 144, 136, 1.0, 0.45, TC, speck(0.5, 0.14))), EDGE);
    part(() => ell(82, 112, 64, 21, (x, y) => {
      const u = (x - 82) / 64, v = (y - 112) / 21;
      return pick(TC, 0.4 + u * 0.14 + v * 0.3 + speck(0.45, 0.16)(x, y), x, y);
    }), C("#54180c"));
    path(arcPts(82, 112, 68, 23.5, 3.4, 4.5, 30), TC[12]);
    path(arcPts(82, 112, 68, 23.5, 0.4, 1.3, 20), TC[11]);
    // 芋の山（奥から手前へ）
    for (const [x, y, s, a, b] of [
      [54, 98, 14, 0.3, 0.2], [108, 96, 14, 1.1, 0.6], [82, 90, 15, 0.7, 0.1],
      [66, 76, 14, 1.3, 0.4], [97, 73, 13, 0.2, 0.7], [81, 57, 14, 0.9, 0.3],
      [36, 108, 13, 1.0, 0.5], [128, 107, 13, 0.4, 0.2], [84, 80, 12, 0.1, 0.8],
      [60, 111, 15, 0.55, 0.3], [104, 112, 15, 1.2, 0.1], [82, 103, 13, 0.25, 0.9], [44, 119, 9, 0.8, 0.2], [123, 119, 9, 1.3, 0.3]
    ]) potato(x, y, s, a, b);
    // トマトの辛いソース
    const pour = [bez([64, 67], [74, 52], [94, 54], [104, 72]), bez([81, 49], [66, 66], [56, 70], [53, 92]),
      bez([83, 50], [92, 68], [72, 86], [86, 100]), bez([99, 66], [118, 76], [106, 90], [120, 100])];
    part(() => {
      ell(82, 52, 11, 5, SA[6]);
      ell(73, 58, 6, 4, SA[6]);
      ell(92, 57, 7, 4, SA[6]);
      for (let i = 0; i < pour.length; i++) {
        taper(pour[i], 3.8, 2.2, SA[6]);
        const e = pour[i][pour[i].length - 1];
        ell(e[0], e[1] + 1, 3, 3.6, SA[6]);
      }
    }, [SA[0], SA[2]]);
    for (const p of pour) {
      path(p.map(q => [q[0] - 1.6, q[1] - 1.6]).slice(1, -1), SA[8], 2);
      path(p.map(q => [q[0] + 2, q[1] + 2]).slice(2), SA[3]);
    }
    ell(78, 50, 4, 1.8, SA[8]); ell(76, 49, 1.8, 1, 0xffffffff);
    // 白いマヨネーズの波線
    const zig = [[50, 88], [66, 62], [70, 84], [84, 52], [92, 82], [103, 62], [112, 92], [122, 92]];
    const wave = [];
    for (let i = 1; i < zig.length; i++) wave.push(...bez(zig[i - 1], [(zig[i - 1][0] * 2 + zig[i][0]) / 3, (zig[i - 1][1] * 2 + zig[i][1]) / 3], [(zig[i - 1][0] + zig[i][0] * 2) / 3, (zig[i - 1][1] + zig[i][1] * 2) / 3], zig[i], 10));
    part(() => taper(wave, 2.4, 2.4, MY[3]), [C("#8c3c10"), C("#b86828")]);
    path(wave.map(q => [q[0] - 1, q[1] - 1]), MY[6]);
    path(wave.map(q => [q[0] + 1, q[1] + 1]), MY[1]);
    // パセリ
    for (const [x, y] of [[72, 52], [93, 56], [58, 80], [88, 72], [108, 82], [74, 96], [46, 104], [116, 108], [96, 100], [66, 114]]) {
      part(() => { ell(x, y, 2.2, 1.6, HB[2]); ell(x + 2, y - 1, 1.4, 1.4, HB[3]); px(x - 2, y + 1, HB[1]); }, HB[0]);
    }
  });
  const GLINT = [[75, 48], [100, 64], [57, 84], [84, 72], [118, 97], [84, 96], [64, 66], [104, 74]];
  function anim(t) {
    blit(plate);
    // 爪楊枝の旗
    const sw = Math.sin(t / 48 * TAU * 2) * 1.6;
    part(() => line(114, 88, 134, 44, C("#e8c080"), 2), C("#6c4014"));
    part(() => poly([[133, 41], [150, 44 + sw], [146, 51 + sw], [150, 58 + sw], [129, 54]], lin(133, 41, 146, 60, 0.9, 0.45, SA)), SA[0]);
    part(() => ell(134, 42, 2.6, 2.6, MY[3]), C("#6c4014"));
    // ソースの艶
    for (let i = 0; i < GLINT.length; i++) {
      const [x, y] = GLINT[i], k = mod(t - i * 6, 48);
      if (k < 16) { px(x, y, 0xffffffff); px(x + 1, y, 0xffffffff); }
      if (k >= 3 && k < 13) spark(x, y, 6 * Math.sin((k - 2.5) / 10 * Math.PI), "#ffd070", "#8c1c04");
    }
    steam(50, 76, 46, t, 1, 4);
    steam(76, 40, 30, t, 3, 3.5);
    steam(100, 46, 34, t, 0, 4);
    steam(27, 100, 36, t, 5, 3);
    steam(142, 102, 26, t, 2, 2.5);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_patatas_bravas_hi;
},
function(){
const hospital_chart_rack_cart_hi = (() => {
  // カルテが縦に並ぶ回診カルテ台　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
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

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const steel = M("23253a 4a4f6b 6b7290 8f98b4 b4bdd3 d8deec f6f8ff");
  const tyre = M("0e0c16 1a1826 272536 37354a 4a485f 65637c");
  const paper = M("4a4468 9a96b8 c4c2da e4e3f0 f6f6fc ffffff");
  const kinds = [
    M("3a0f22 6e1428 98192c c4262f e8463c ff7a5c ffb08c"),
    M("14163c 1d2a6e 263f9c 2f5cc8 4a82e8 7ab0fa b8dcff"),
    M("4a2410 8a4a10 bd7412 e3a21c f8c832 ffe463 fff5b0")
  ];
  const order = [0, 1, 2, 0, 1, 2, 0, 2, 1, 0];
  const heights = [68, 74, 70, 77, 68, 73, 76, 69, 74, 71];
  const files = order.map((k, i) => {
    const x = 26 + i * 11, h = heights[i], y = 112 - h;
    return layer(() => {
      add(R(x, y, 10, h, 3), kinds[k], { bevel: 3, tex: TX.leather, gy: 0.3 });
      add(R(x + 2, y + 9, 6, 24, 1), paper, { bevel: 2, base: 0.7 });
      for (let n = 0; n < 5; n++) box(x + 3, y + 13 + n * 4, n % 2 ? 3 : 4, 1, "#5a567c");
      box(x + 2, y + 36, 6, 3, i % 2 ? "#2b9d74" : "#f08a2c");
      box(x + 2, y + 36, 6, 1, "#ffe7a0");
      disc(x + 4.5, y + h - 23, 3, "#23253a");
      disc(x + 4.5, y + h - 23, 1.5, "#d8deec");
      box(x + 2, y + 2, 1, h - 6, "#ffffff55".slice(0, 7));
    });
  });
  const frameBack = layer(() => {
    add(T([[20, 42], [20, 128]], 3), steel, { bevel: 3 });
    add(T([[139, 56], [139, 128]], 3), steel, { bevel: 3 });
    add(T([[139, 66], [146, 62], [149, 54], [149, 44], [145, 40]], 2.6), steel, { bevel: 3 });
    add(C(145, 40, 134, 40, 3.5), tyre, { bevel: 3 });
    add(E(20, 40, 4, 4), steel, { bevel: 4 });
  });
  const front = layer(() => {
    add(R(17, 104, 126, 14, 4), steel, { bevel: 4, tex: TX.brush, base: 0.58 });
    box(21, 107, 118, 1, "#ffffff");
    for (let x = 27; x < 137; x += 11) { box(x, 111, 6, 3, "#4a4f6b"); box(x, 114, 6, 1, "#f6f8ff"); }
    add(T([[24, 118], [24, 134]], 3), steel, { bevel: 3 });
    add(T([[135, 118], [135, 134]], 3), steel, { bevel: 3 });
    add(R(25, 123, 110, 7, 2), steel, { bevel: 3, tex: TX.brush, base: 0.48 });
    add(R(58, 119, 26, 5, 1), paper, { bevel: 2 });
    add(R(90, 120, 24, 4, 1), kinds[1], { bevel: 2 });
  });
  const wheels = [];
  for (let n = 0; n < 12; n++) wheels.push(layer(() => {
    add(E(0 + 30, 30, 13, 13), tyre, { bevel: 6, tex: TX.grain });
    add(E(30, 30, 8, 8), steel, { bevel: 4 });
    for (let s = 0; s < 4; s++) {
      const a = n * TAU / 48 + s * TAU / 4;
      seg(30, 30, 30 + Math.cos(a) * 7, 30 + Math.sin(a) * 7, "#4a4f6b", 2);
    }
    add(E(30, 30, 2.6, 2.6), kinds[0], { bevel: 2 });
  }));
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    show(frameBack, 0, 0);
    for (let i = 0; i < 10; i++) {
      const w = f * TAU / 24 - i * 0.65;
      const lift = Math.round(2.6 * Math.max(0, Math.sin(w)));
      show(files[i], Math.round(Math.sin(w - 1)), -lift);
    }
    show(front, 0, 0);
    for (const x of [27, 136]) {
      show(wheels[f % 12], x - 30, 137 - 30);
      box(x - 4, 122, 8, 3, "#6b7290");
    }
    twinkle(f, 6, 40, 108, 5);
    twinkle(f, 30, 139, 70, 5);
    return flush();
  };
})();
return hospital_chart_rack_cart_hi;
},
function(){
const fencing_lame_vest_hi = (() => {
  // 銀糸が輝くフェンシングの通電胴衣　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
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

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const white = M("3d3860 8a86b0 b0aed0 cccce4 e4e4f2 f6f6fc ffffff");
  const lame = M("2a2a42 4e5270 686e8c 848ca8 a2aac2 c0c8da e2e8f4 ffffff");
  const trim = M("1e1e32 34364e 4c506a 666a86 868ca6");
  const lining = M("201830 33284a 473860 5c4a76");
  // 銀糸の綾織り
  const weave = (x, y) => {
    const a = (x + y) % 4, b = (x - y + 400) % 6;
    return (a === 0 ? 0.13 : a === 2 ? -0.11 : 0) + (b === 0 ? -0.07 : 0) + (hash(x, y) > 0.93 ? 0.2 : hash(x, y) < 0.08 ? -0.12 : 0) + (noise(x * 0.07 + y * 0.05, y * 0.04) - 0.5) * 0.24;
  };
  const crease = list => (x, y) => {
    let t = (noise(x * 0.2, y * 0.2) - 0.5) * 0.05;
    for (const c of list) {
      const d = Math.abs((y - c[1]) - (x - c[0]) * c[2]);
      if (d < 3 && Math.abs(x - c[0]) < c[3]) t += d < 1 ? -0.22 : (y - c[1]) - (x - c[0]) * c[2] < 0 ? 0.1 : -0.08;
    }
    return t;
  };
  const jacket = layer(() => {
    add(Q([[57, 30], [36, 38], [27, 56], [16, 112], [15, 125], [32, 130], [36, 118], [46, 76], [54, 60]]), white, { bevel: 8, tex: crease([[30, 76, 0.5, 14], [28, 86, -0.4, 12], [24, 106, 0.2, 12]]) });
    add(Q([[107, 30], [128, 38], [137, 56], [148, 112], [149, 125], [132, 130], [128, 118], [118, 76], [110, 60]]), white, { bevel: 8, base: 0.5, tex: crease([[134, 76, -0.5, 14], [136, 87, 0.4, 12], [140, 106, -0.2, 12]]) });
    add(Q([[14, 121], [34, 126], [31, 139], [18, 140], [13, 134]]), white, { bevel: 5, base: 0.44 });
    add(Q([[150, 121], [130, 126], [133, 139], [146, 140], [151, 134]]), white, { bevel: 5, base: 0.4 });
    box(19, 128, 14, 2, "#8a86b0"); box(132, 128, 14, 2, "#8a86b0");
    add(Q([[50, 34], [114, 34], [112, 90], [116, 130], [96, 144], [82, 152], [68, 144], [48, 130], [52, 90]]), white, { bevel: 8 });
    add(Q([[62, 14], [102, 14], [107, 36], [82, 46], [57, 36]]), white, { bevel: 6, base: 0.62 });
    add(Q([[66, 14], [98, 14], [94, 27], [82, 33], [70, 27]]), lining, { bevel: 4 });
    path([[60, 33], [82, 43], [104, 33]], "#8a86b0");
  });
  const vest = part(Q([[59, 33], [68, 36], [82, 56], [96, 36], [105, 33], [113, 38], [109, 54], [108, 68], [115, 80], [111, 104], [116, 128], [99, 137], [82, 149], [65, 137], [48, 128], [53, 104], [49, 80], [56, 68], [55, 54], [51, 38]]), lame,
    { bevel: 11, tex: weave, base: 0.55, gx: 0.24, gy: 0.16 });
  const detail = layer(() => {
    for (const p of [[[59, 34], [68, 37], [82, 57], [96, 37], [105, 34]], [[52, 39], [56, 54], [57, 68], [50, 81]], [[112, 39], [108, 54], [107, 68], [114, 81]], [[49, 127], [65, 135], [82, 147], [99, 135], [115, 127]]]) {
      add(T(p, 2), trim, { bevel: 2 });
    }
    path([[82, 59], [82, 144]], "#34364e");
    path([[83, 59], [83, 143]], "#e2e8f4");
    for (let y = 62; y < 140; y += 4) box(81, y, 3, 1, "#c0c8da");
    add(R(80, 56, 5, 9, 1), trim, { bevel: 2, base: 0.7 });
    path(spline([[60, 88], [63, 104], [59, 122]]), "#4e5270");
    path(spline([[104, 88], [101, 104], [105, 122]]), "#4e5270");
  });
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    show(jacket, 0, 0);
    const pos = f * 4.4 + 36;
    put(vest, 0, 0, (x, y) => {
      const s = x + y * 0.55 - pos;
      return (s >= 0 && s < 13) || (s >= 19 && s < 23);
    });
    show(detail, 0, 0);
    for (let k = 0; k < 14; k++) {
      const x = 60 + Math.floor(hash(k, 5) * 46), y = 62 + Math.floor(hash(5, k) * 66);
      if (Math.abs(x - 82) > 4) twinkle(f, k * 7 % 48, x, y, 3, "#ffffff", "#e2f4ff");
    }
    twinkle(f, 4, 68, 46, 7, "#ffffff", "#bfe0ff");
    twinkle(f, 28, 103, 118, 6, "#ffffff", "#bfe0ff");
    return flush();
  };
})();
return fencing_lame_vest_hi;
},
function(){
const arctic_mukluk_boots_hi = (() => {
  // 毛皮縁とビーズ飾りの極地ソフト靴　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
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

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const hide = M("3a1a18 6a3c28 8a5636 aa7446 c4905a d8ae74 ecca94 f8e2b4");
  const hideB = M("301418 522c22 6c4030 88563a a06e46 b88a58 d0a870");
  const sole = M("1e0e10 3a2018 523020 6c422a 865838");
  const fur = M("4c466c 9a96c0 bcbada d6d6ec ebebf8 f8f8ff ffffff");
  const cord = M("3a1018 7a1e28 b02c32 da4a40 f67c5c");
  const beads = ["#e0343c", "#2b62d0", "#f8c22c", "#1fb4a0", "#fdfdff"];

  function beadBand(x0, y0, w, slope) {
    for (let i = 0; i < w; i++) {
      const top = y0 + Math.round(i * slope + Math.sin(i / w * Math.PI) * 4);
      for (let j = 0; j < 17; j++) {
        const u = (i % 14) - 6.5, v = j - 8;
        const d = Math.abs(u) + Math.abs(v);
        let c;
        if (j < 2 || j > 14) c = j % 2 ? "#f8c22c" : "#e0343c";
        else if (d < 2.5) c = "#f8c22c";
        else if (d < 4.6) c = "#e0343c";
        else if (d < 6.6) c = "#fdfdff";
        else if (Math.abs(u) > 4.5 && Math.abs(v) < 3) c = "#1fb4a0";
        else c = "#263a8c";
        if ((i % 2 === 1 && j % 2 === 1)) c = c === "#263a8c" ? "#3656b4" : c === "#fdfdff" ? "#cfd4ee" : c;
        px(x0 + i, top + j, c);
      }
      px(x0 + i, top - 1, "#3a1a18"); px(x0 + i, top + 17, "#3a1a18");
    }
  }
  // つま先は左向き。ox,oy は靴の左下基準
  function boot(ox, oy, mat, shade) {
    const q = p => Q(p.map(a => [a[0] + ox, a[1] + oy]));
    add(q([[34, -74], [73, -74], [74, -48], [78, -26], [76, -8], [62, -4], [14, -4], [3, -10], [2, -20], [8, -28], [22, -33], [34, -37]]), mat, { bevel: 13, tex: TX.leather, gy: 0.16 });
    add(q([[3, -9], [14, -5], [62, -5], [77, -10], [76, 0], [66, 5], [14, 5], [4, 0]]), sole, { bevel: 4, tex: TX.grain });
    for (let x = 8; x < 74; x += 5) box(ox + x, oy - 5, 2, 1, "#ecca94");
    path(spline([[ox + 6, oy - 20], [ox + 20, oy - 26], [ox + 34, oy - 22], [ox + 40, oy - 12]]), shade ? "#522c22" : "#6a3c28", 1);
    path(spline([[ox + 8, oy - 18], [ox + 20, oy - 23], [ox + 33, oy - 19], [ox + 38, oy - 12]]), shade ? "#c4905a" : "#f8e2b4", 1);
    for (let k = 0; k < 8; k++) {
      const u = k / 7, x = ox + 8 + u * 30, y = oy - 21 - Math.sin(u * 2.6) * 5 + u * 9;
      seg(x, y - 2, x + 1, y + 1, "#6a3c28");
    }
    path([[ox + 58, oy - 36], [ox + 56, oy - 8]], "#6a3c28");
    for (let y = -34; y < -8; y += 5) box(ox + 59, oy + y, 3, 1, "#f8e2b4");
    beadBand(ox + 34, oy - 56, 41, 0.05);
    add(T([[ox + 34, oy - 35], [ox + 55, oy - 30], [ox + 76, oy - 33]], 2), cord, { bevel: 2 });
  }
  function cuff(ox, oy, n, far) {
    const ph = n * TAU / 12;
    const blobs = [];
    for (let i = 0; i < 9; i++) {
      const x = ox + 33 + i * 5.3 + Math.sin(ph + i * 1.3) * 1.3;
      blobs.push(E(x, oy - 82 + Math.cos(ph + i * 2.1) * 1.5 + (i === 0 || i === 8 ? 3 : 0), 7, 8 + (i % 3)));
      blobs.push(E(x + 2 + Math.sin(ph + i) * 1.2, oy - 69 + Math.sin(ph + i * 1.7) * 1.7, 6, 6 + (i % 2) * 2));
    }
    blobs.push(R(ox + 31, oy - 82, 46, 14, 4));
    add(U(...blobs), fur, { bevel: 9, tex: TX.fur, base: far ? 0.5 : 0.62, gy: 0.34 });
    for (let k = 0; k < 46; k++) {
      const x = ox + 32 + Math.floor(hash(k, 9) * 45), y = oy - 84 + Math.floor(hash(9, k) * 18);
      const lean = Math.round(Math.sin(ph + k) * 1.6);
      seg(x, y, x + lean + 1, y + 4, k % 3 ? "#b4b2d8" : "#ffffff");
    }
  }
  const back = layer(() => boot(68, 118, hideB, true));
  const frontL = layer(() => boot(12, 146, hide, false));
  const cuffsB = [], cuffsF = [];
  for (let n = 0; n < 12; n++) {
    cuffsB.push(layer(() => cuff(68, 118, n, true)));
    cuffsF.push(layer(() => cuff(12, 146, n, false)));
  }
  const pom = part(E(20, 20, 6, 6), fur, { bevel: 6, tex: TX.fur });
  function tassel(x, y, s) {
    const ex = x + s, ey = y + 15;
    path(spline([[x, y], [x + s * 0.3, y + 8], [ex, ey]]), "#7a1e28", 2);
    box(Math.round(ex) - 2, ey - 3, 5, 3, "#2b62d0");
    put(pom, Math.round(ex) - 20, ey + 4 - 20);
  }
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(back, 0, 0);
    show(cuffsB[f % 12], 0, 0);
    show(frontL, 0, 0);
    show(cuffsF[(f + 4) % 12], 0, 0);
    tassel(84, 111, Math.sin(w * 2) * 5);
    for (let k = 0; k < 6; k++) {
      twinkle(f, k * 8, 53 + (k % 3) * 14, 96 + (k % 2) * 6, 4);
      twinkle(f, k * 8 + 4, 109 + (k % 3) * 14, 68 + (k % 2) * 6, 3);
    }
    return flush();
  };
})();
return arctic_mukluk_boots_hi;
},
function(){
const brazilian_cafezinho_cup_hi = (() => {
  // 小さな白カップに濃い泡のブラジル珈琲　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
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

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const china = M("3c3664 7c78a8 a2a0c8 c4c4e0 e0e0f0 f4f4fc ffffff");
  const coffee = M("1c0808 2e0e08 45180a 5e240c 7a3410 985016 b87024 d89440");
  const green = M("0c2a20 12503a 1a7a48 2aa452 62cc64");
  const gold = M("4a2410 8a5210 c08418 e8b42c ffdc60 fff4b0");
  const silver = M("23253a 4a4f6b 6b7290 8f98b4 b4bdd3 d8deec f6f8ff");
  const gloss = (x0, w) => (x, y) => (x > x0 && x < x0 + w ? 0.2 : 0) + (x > x0 + w + 3 && x < x0 + w + 6 ? 0.12 : 0);

  const base = layer(() => {
    add(E(82, 127, 68, 21), china, { bevel: 7, base: 0.56, gx: 0.3 });
    arc(82, 126, 58, 16, 0, TAU, "#e8b42c");
    arc(82, 127, 58, 16, 0, TAU, "#8a5210");
    add(E(82, 128, 40, 11), china, { bevel: 5, base: 0.38, ol: "#7c78a8", gy: -0.3 });
    add(D(E(117, 93, 24, 23), E(116, 92, 13, 13)), china, { bevel: 6, base: 0.56 });
    add(Q([[41, 68], [123, 68], [121, 88], [113, 112], [103, 126], [93, 131], [71, 131], [61, 126], [51, 112], [43, 88]]), china, { bevel: 18, base: 0.56, gx: 0.34, gy: 0.05, add: gloss(52, 6) });
    for (let x = 45; x <= 119; x++) {
      const u = (x - 82) / 38, y = 98 + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 9);
      for (let j = 0; j < 5; j++) px(x, y + j, x > 104 ? "#12503a" : x < 66 && x > 52 ? "#62cc64" : "#2aa452");
      px(x, y - 3, x > 104 ? "#8a5210" : "#e8b42c");
      px(x, y + 7, x > 104 ? "#8a5210" : "#e8b42c");
      if (x % 7 === 0) { disc(x, y + 2, 1.3, "#ffdc60"); }
    }
    add(E(82, 69, 41, 13), china, { bevel: 4, base: 0.68 });
    add(E(82, 69, 36, 10), coffee, { bevel: 6, base: 0.3 });
    add(T([[24, 140], [52, 144], [66, 145]], 1.8, 2.4), silver, { bevel: 2 });
    add(E(74, 145, 11, 5, 0.12), silver, { bevel: 4 });
  });
  // クレマの盛り上がり
  const crema = part(U(E(82, 67, 34, 9), E(82, 63, 27, 10), E(77, 60, 17, 9), E(92, 62, 15, 8)), coffee, {
    bevel: 13, base: 0.62, gy: 0.18, gx: 0.2,
    tex: (x, y) => (noise(x * 0.33, y * 0.45) - 0.5) * 0.42 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.18
  });
  const bubbles = [[62, 66, 3], [71, 58, 2], [99, 65, 3], [90, 69, 2], [108, 68, 2], [84, 56, 1.5], [56, 70, 1.5], [76, 71, 2.5], [96, 57, 1.5]];
  return function(frame = 0) {
    const f = wrap(frame), w = f * TAU / 48;
    clear();
    show(base, 0, 0);
    put(crema, 0, 0);
    for (let x = 50; x < 115; x++) {
      const y = Math.round(65 + Math.sin(x * 0.12 + w) * 3 + (x - 82) * (x - 82) * 0.004);
      if (hash(x, 3) > 0.25 && crema.i.length) { px(x, y, "#d89440"); if (hash(x, 4) > 0.6) px(x, y + 1, "#b87024"); }
    }
    for (let k = 0; k < bubbles.length; k++) {
      const b = bubbles[k], r = b[2] * (0.75 + 0.3 * Math.sin(w * 2 + k * 2));
      disc(b[0], b[1], r, "#e8ac58");
      disc(b[0], b[1], r - 1, "#985016");
      px(b[0] - 1, b[1] - 1, "#ffe0a8");
    }
    steam(70, 49, 33, f, 0, 7);
    steam(86, 48, 37, f, 2.1, 8);
    steam(101, 50, 28, f, 4.2, 6);
    twinkle(f, 2, 52, 84, 6);
    twinkle(f, 26, 48, 70, 5);
    twinkle(f, 14, 132, 126, 5);
    return flush();
  };
})();
return brazilian_cafezinho_cup_hi;
},
function(){
const tin_carousel_airplanes_hi = (() => {
  // 塔の周りを三機の飛行機が回る玩具　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  let G = screen;
  const TAU = Math.PI * 2;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const hexMemo = {};
  function rgb(h) {
    let c = hexMemo[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexMemo[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  // 素材：暗い順の色の並び。先頭は輪郭色
  function M(list) {
    const a = list.split(" ").map(h => rgb("#" + h));
    return { ol: a[0], r: a.slice(1) };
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

  // 形：[x0, y0, x1, y1, 内外判定]
  function E(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    return [cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    }];
  }
  function Q(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d, (x, y) => {
      let inn = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
      }
      return inn;
    }];
  }
  function R(x0, y0, w, h, r) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, k = r || 0;
    return [x0, y0, x1, y1, (x, y) => {
      if (x < x0 || x > x1 || y < y0 || y > y1) return false;
      const dx = Math.max(x0 + k - x, x - x1 + k, 0), dy = Math.max(y0 + k - y, y - y1 + k, 0);
      return dx * dx + dy * dy <= k * k + 0.8;
    }];
  }
  function C(x0, y0, x1, y1, r0, r1) {
    const q = r1 === undefined ? r0 : r1, m = Math.max(r0, q) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (q - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    }];
  }
  function U(...s) {
    return [Math.min(...s.map(a => a[0])), Math.min(...s.map(a => a[1])), Math.max(...s.map(a => a[2])), Math.max(...s.map(a => a[3])),
      (x, y) => { for (let i = 0; i < s.length; i++) if (s[i][4](x, y)) return true; return false; }];
  }
  function D(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && !b[4](x, y)]; }
  function I(a, b) { return [a[0], a[1], a[2], a[3], (x, y) => a[4](x, y) && b[4](x, y)]; }
  // 折れ線の太い管
  function T(p, r0, r1) {
    const q = r1 === undefined ? r0 : r1, n = p.length - 1, parts = [];
    for (let i = 0; i < n; i++) parts.push(C(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (q - r0) * i / n, r0 + (q - r0) * (i + 1) / n));
    return U(...parts);
  }

  // 質感
  const TX = {
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.1 : hash(x, y) < 0.06 ? -0.1 : 0),
    woodH: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.12) * 5; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => TX.woodH(y, x),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.15,
    leather: (x, y) => (noise(x * 0.65, y * 0.65) - noise(x * 0.65 - 0.5, y * 0.65 - 0.5)) * 0.22,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.9 + y * 0.25, y * 0.34) - 0.5) * 0.34 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    rock: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? -0.12 : 0),
    soft: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.06
  };

  // 部品を作る：縁からの距離で丸みを付けて陰影を計算する
  const dist = new Float32Array(N), mask = new Uint8Array(N);
  function part(shape, mat, o) {
    o = o || {};
    const x0 = Math.max(2, Math.floor(shape[0])), y0 = Math.max(2, Math.floor(shape[1]));
    const x1 = Math.min(S - 3, Math.ceil(shape[2])), y1 = Math.min(S - 3, Math.ceil(shape[3]));
    const test = shape[4];
    for (let y = y0 - 2; y <= y1 + 2; y++) mask.fill(0, y * S + x0 - 2, y * S + x1 + 3);
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x, inn = x >= x0 && x <= x1 && y >= y0 && y <= y1 && test(x, y);
      mask[i] = inn ? 1 : 0;
      dist[i] = inn ? 99 : 0;
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.4, dist[i - S + 1] + 1.4);
    }
    for (let y = y1; y >= y0; y--) for (let x = x1; x >= x0; x--) {
      const i = y * S + x;
      if (mask[i]) dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.4, dist[i + S - 1] + 1.4);
    }
    const bev = o.bevel === undefined ? 6 : o.bevel, base = o.base === undefined ? 0.56 : o.base;
    const amp = o.amp === undefined ? 0.55 : o.amp, tex = o.tex, add = o.add;
    const gx = o.gx === undefined ? 0.14 : o.gx, gy = o.gy === undefined ? 0.2 : o.gy;
    const w = x1 - x0 || 1, h = y1 - y0 || 1, ramp = mat.r, n = ramp.length;
    const height = d => { if (!bev) return 0; const k = 1 - Math.min(d, bev) / bev; return Math.sqrt(1 - k * k) * bev; };
    const ix = [], col = [], lit = [], ol = [];
    const line = o.ol === false ? 0 : o.ol ? rgb(o.ol) : mat.ol;
    for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
      const i = y * S + x;
      if (!mask[i]) {
        if (line && (mask[i - 1] || mask[i + 1] || mask[i - S] || mask[i + S])) ol.push(i);
        continue;
      }
      const sx = (height(dist[i + 1]) - height(dist[i - 1])) * 0.5, sy = (height(dist[i + S]) - height(dist[i - S])) * 0.5;
      const len = Math.sqrt(sx * sx + sy * sy + 1);
      let t = base + amp * ((0.5 * sx + 0.62 * sy + 0.6) / len - 0.6);
      t += gx * (0.5 - (x - x0) / w) + gy * (0.5 - (y - y0) / h);
      if (tex) t += tex(x, y);
      if (add) t += add(x, y, dist[i]);
      const d = (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6;
      let k = Math.round(t * (n - 1) + d);
      k = k < 0 ? 0 : k >= n ? n - 1 : k;
      ix.push(i); col.push(ramp[k]); lit.push(ramp[Math.min(n - 1, k + 2)]);
    }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col), h: Uint32Array.from(lit), o: Int32Array.from(ol), line };
  }
  // 部品を貼る。band(x,y)が真の画素は明るくする
  function put(p, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < p.o.length; k++) G[p.o[k] + d] = p.line;
    if (band) {
      for (let k = 0; k < p.i.length; k++) { const j = p.i[k] + d; G[j] = band(j % S, (j / S) | 0) ? p.h[k] : p.c[k]; }
    } else {
      for (let k = 0; k < p.i.length; k++) G[p.i[k] + d] = p.c[k];
    }
  }
  function add(shape, mat, o) { put(part(shape, mat, o), 0, 0); }
  const memo = new Map();
  function once(key, make) { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; }
  function layer(fn) {
    const prev = G, buf = new Uint32Array(N);
    G = buf; fn(); G = prev;
    const ix = [], col = [];
    for (let i = 0; i < N; i++) if (buf[i]) { ix.push(i); col.push(buf[i]); }
    return { i: Int32Array.from(ix), c: Uint32Array.from(col) };
  }
  function show(l, dx, dy, band) {
    const d = (dy | 0) * S + (dx | 0);
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k] + d;
      let c = l.c[k];
      if (band && band(j % S, (j / S) | 0)) c = tint(c, 70);
      G[j] = c;
    }
  }
  // 行ごとに横へずらして貼る（揺れ）
  function sway(l, off) {
    for (let k = 0; k < l.i.length; k++) {
      const j = l.i[k], y = (j / S) | 0, x = j % S + Math.round(off(y, j % S));
      if (x > 1 && x < S - 2) G[y * S + x] = l.c[k];
    }
  }
  function tint(c, v) {
    const r = Math.max(0, Math.min(255, (c & 255) + v)), g = Math.max(0, Math.min(255, (c >> 8 & 255) + v));
    const b = Math.max(0, Math.min(255, (c >> 16 & 255) + v * 0.8));
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) G[y * S + x] = typeof c === "string" ? rgb(c) : c;
  }
  function box(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (k === 1) px(x, y, c); else box(x - (k >> 1), y - (k >> 1), k, k, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (!w || w === 1) px(x, y, c); else box(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w, c);
    }
  }
  // 十字のきらめき（size 1〜7）
  function glint(x, y, size, c, edge) {
    const s = Math.round(size);
    if (s < 1) return;
    x = Math.round(x); y = Math.round(y);
    const e = edge || "#ffe58a";
    for (let k = 1; k <= s; k++) {
      const col = k > s * 0.6 ? e : (c || "#ffffff");
      px(x + k, y, col); px(x - k, y, col); px(x, y + k, col); px(x, y - k, col);
    }
    px(x, y, "#ffffff");
    if (s > 2) { px(x + 1, y + 1, e); px(x - 1, y + 1, e); px(x + 1, y - 1, e); px(x - 1, y - 1, e); }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) glint(x, y, size * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // くねって昇る湯気
  function steam(x, y, h, f, seed, amp) {
    for (let k = 0; k <= h; k++) {
      const u = k / h, phase = ((k - f + seed * 17) % 24 + 24) % 24;
      if (phase >= 17) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (amp || 6) * (0.3 + u * 0.7);
      const w = Math.max(1, Math.round(Math.sin((phase + 0.5) / 17 * Math.PI) * (1 - u * 0.45) * 4));
      const X = Math.round(sx - w / 2), Y = y - k;
      px(X - 1, Y, "#8f89ac"); px(X + w, Y, "#8f89ac");
      for (let i = 0; i < w; i++) px(X + i, Y, i === w - 1 && w > 1 ? "#cfd2ea" : "#ffffff");
    }
  }
  function flush() { ctx.putImageData(image, 0, 0); return canvas; }
  function clear() { G = screen; screen.fill(0); }
  const wrap = frame => ((Math.floor(frame) % 48) + 48) % 48;

  const red = M("3a0f22 6e1428 98192c c4262f e8463c ff7a5c ffb08c");
  const white = M("3c3664 8c88b0 b4b2d2 d4d4ea eaeaf6 f8f8fe ffffff");
  const blue = M("14163c 1d2a6e 263f9c 2f5cc8 4a82e8 7ab0fa b8dcff");
  const yellow = M("4a2410 8a4a10 bd7412 e3a21c f8c832 ffe463 fff5b0");
  const steel = M("23253a 4a4f6b 6b7290 8f98b4 b4bdd3 d8deec f6f8ff");
  const colors = [red, blue, yellow];
  const stripe = [yellow, white, red];

  const cyl = (x, y) => { const u = (x - 82) / 13; return 0.24 - (u + 0.35) * (u + 0.35) * 0.42; };
  const tower = layer(() => {
    add(E(82, 140, 37, 11), steel, { bevel: 6, tex: TX.brush });
    add(E(82, 134, 27, 8), blue, { bevel: 5 });
    for (let k = 0; k < 9; k++) {
      const a = 0.15 + k * (Math.PI - 0.3) / 8;
      disc(82 + Math.cos(a) * 32, 140 + Math.sin(a) * 8, 1.3, "#ffe463");
    }
    const body = Q([[72, 32], [92, 32], [96, 134], [68, 134]]);
    add(body, white, { bevel: 4, add: cyl });
    add(I(body, [60, 30, 100, 136, (x, y) => ((y + (x - 82) * 0.6 + 400) % 24) < 12]), red, { bevel: 2, add: cyl, ol: "#98192c" });
    add(R(67, 126, 31, 8, 2), steel, { bevel: 3, add: cyl });
    add(R(69, 30, 27, 8, 2), steel, { bevel: 3, add: cyl });
    add(Q([[82, 17], [99, 31], [65, 31]]), red, { bevel: 7 });
    add(E(82, 16, 4.5, 4.5), yellow, { bevel: 4 });
  });
  // 右向きの小さなプロペラ機（中心 40,40）
  function planeArt(c, trimM) {
    add(Q([[24, 38], [20, 27], [25, 26], [33, 37]]), c, { bevel: 3 });
    add(U(E(42, 41, 15, 7.5), Q([[22, 37], [40, 35], [40, 47], [24, 42]])), c, { bevel: 7, gy: 0.3 });
    add(E(23, 39, 6, 2.4), trimM, { bevel: 2 });
    add(E(37, 33, 14, 3), trimM, { bevel: 2 });
    path([[31, 35], [34, 40]], "#23253a"); path([[45, 35], [43, 39]], "#23253a");
    add(E(39, 37, 4.5, 4), steel, { bevel: 3, base: 0.3 });
    disc(38, 35, 2.4, "#ffd2a8"); box(36, 32, 5, 2, "#5a2c1c"); px(40, 35, "#23253a");
    add(E(42, 45, 13, 3.6, 0.06), trimM, { bevel: 3 });
    add(R(52, 36, 7, 11, 3), steel, { bevel: 3 });
    seg(40, 48, 38, 53, "#23253a", 2); seg(47, 48, 48, 53, "#23253a", 2);
    disc(38, 54, 3, "#23253a"); disc(48, 54, 3, "#23253a"); px(37, 53, "#8f98b4"); px(47, 53, "#8f98b4");
    add(E(60, 41, 2, 3), yellow, { bevel: 2 });
  }
  const planes = colors.map((c, i) => [0, 1].map(prop => layer(() => {
    planeArt(c, stripe[i]);
    if (prop === 0) { box(60, 29, 2, 10, "#4a4f6b"); box(60, 44, 2, 10, "#4a4f6b"); box(60, 30, 1, 7, "#d8deec"); }
    else { box(60, 35, 2, 4, "#4a4f6b"); box(60, 44, 2, 4, "#4a4f6b"); for (let y = 30; y < 54; y += 3) px(63, y, "#8f98b4"); }
  })));
  function place(l, x, y, flip, tilt) {
    for (let k = 0; k < l.i.length; k++) {
      const sx = l.i[k] % S - 40, sy = ((l.i[k] / S) | 0) - 41;
      px(x + (flip ? -sx : sx), y + sy - Math.round(sx * tilt), l.c[k]);
    }
  }
  return function(frame = 0) {
    const f = wrap(frame);
    clear();
    const list = [0, 1, 2].map(i => {
      const a = f * TAU / 48 + i * TAU / 3;
      return { i, a, x: Math.round(82 + Math.cos(a) * 50), y: Math.round(83 + Math.sin(a) * 21 + [0, 5, -5][0]), z: Math.sin(a) };
    }).sort((p, q) => p.z - q.z);
    const draw = p => {
      const hx = p.x, hy = p.y - 9;
      seg(82, 30, hx, 39 + Math.round(p.z * 7), "#4a4f6b", 3);
      seg(82, 29, hx, 38 + Math.round(p.z * 7), "#d8deec");
      seg(hx, 39 + Math.round(p.z * 7), hx, hy, "#6b7290");
      disc(hx, 39 + Math.round(p.z * 7), 2.4, "#e3a21c");
      place(planes[p.i][f % 2], p.x, p.y, -Math.sin(p.a) < 0, Math.cos(p.a) * 0.18 + 0.05);
    };
    for (const p of list) if (p.z < 0) draw(p);
    show(tower, 0, 0);
    for (const p of list) if (p.z >= 0) draw(p);
    twinkle(f, 0, 77, 46, 5);
    twinkle(f, 24, 82, 16, 6);
    twinkle(f, 36, 60, 141, 4);
    return flush();
  };
})();
return tin_carousel_airplanes_hi;
}
]);
