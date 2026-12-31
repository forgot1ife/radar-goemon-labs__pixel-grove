window.pixelBatch("8261-hi",[
function(){
const electric_twin_pie_maker_hi = (() => {
  // 二つの丸パイを焼く電気パイ焼き器　12fps・48コマ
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

  const CR = R("#6e4a3c #a07c60 #cbae86 #e8d2a8 #f8eac8 #fffbec", 11);
  const MT = R("#262838 #484e62 #727c90 #a2aebe #d0dae4 #ffffff", 9);
  const CRUST = R("#581c06 #8a360a #bc5c12 #e08a22 #f6b440 #ffd874 #fff0b0", 11);
  const RD = R("#4c0610 #90121c #d8281e #ff6238 #ffb080", 7);
  const EDGE = [C("#3a1c18"), C("#70483c")];
  function well(cx, cy) {
    part(() => ell(cx, cy, 29, 13, lin(cx - 24, cy - 10, cx + 24, cy + 10, 0.15, 0.95, MT)), EDGE);
    ell(cx, cy + 1, 25, 10, MT[2]);
  }
  function pie(cx, cy) {
    // 側面のひだと焼き目の付いた天面
    part(() => {
      ell(cx, cy, 23, 10, cylV(cx - 23, cx + 23, CRUST, (x) => Math.sin(x * 1.25) > 0.3 ? 0.12 : -0.18));
      ell(cx, cy - 4, 23, 10, cylV(cx - 23, cx + 23, CRUST, (x) => Math.sin(x * 1.25) > 0.3 ? 0.08 : -0.14));
    }, [C("#3a1004"), C("#6c2c08")]);
    const top = [];
    for (let i = 0; i < 56; i++) {
      const a = i / 56 * TAU, k = 1 + Math.sin(a * 16) * 0.055;
      top.push([cx + Math.cos(a) * 23 * k, cy - 7 + Math.sin(a) * 11 * k]);
    }
    part(() => poly(top, (x, y) => {
      const u = (x - cx) / 23, v = (y - cy + 7) / 11, d = Math.hypot(u, v);
      let l = 0.66 - u * 0.14 - v * 0.14 + (noise(x * 0.17, y * 0.26) - 0.5) * 0.5;
      if (d > 0.74) l += v < 0 ? 0.14 : -0.04;
      else l += (1 - d) * 0.12;
      if (Math.abs(d - 0.72) < 0.07) l -= 0.3;
      return pick(CRUST, l + (hash(x, y) > 0.95 ? -0.2 : 0), x, y);
    }), [C("#4a1a04"), C("#7c3408")]);
    for (const [a, b] of [[[-9, -5], [1, -12]], [[-2, -3], [8, -10]], [[5, -1], [14, -7]]]) {
      line(cx + a[0], cy + a[1], cx + b[0], cy + b[1], CRUST[1], 2);
      line(cx + a[0], cy + a[1] - 1, cx + b[0], cy + b[1] - 1, CRUST[9]);
    }
    ell(cx - 11, cy - 11, 3, 1.4, CRUST[10]);
  }
  const body = bake(() => {
    // 開いた蓋
    part(() => rr(20, 17, 124, 74, 28, (x, y) => {
      const u = (x - 82) / 62, v = (y - 54) / 37;
      return pick(CR, 0.74 - u * 0.17 - v * 0.16 - Math.max(0, Math.hypot(u * u, v * v) - 0.72) * 0.7, x, y);
    }), EDGE);
    part(() => rr(27, 24, 110, 62, 23, lin(30, 24, 134, 86, 0.3, 0.62, CR)), C("#8a6450"));
    for (const cx of [54, 110]) {
      part(() => ell(cx, 55, 25, 26, lin(cx - 18, 36, cx + 18, 76, 0.2, 0.92, MT)), EDGE);
      part(() => ell(cx, 55, 20, 21, (x, y) => {
        const u = (x - cx) / 20, v = (y - 55) / 21, d = Math.hypot(u, v);
        return pick(MT, 0.52 + u * 0.24 + v * 0.3 + Math.sin(d * 19) * 0.07, x, y);
      }), C("#484e62"));
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6;
        line(cx + Math.cos(a) * 5, 55 + Math.sin(a) * 5, cx + Math.cos(a) * 16, 55 + Math.sin(a) * 17, MT[2], 2);
      }
      ell(cx, 55, 3.5, 3.5, sph(cx, 55, 4, 4, MT));
      path(arcPts(cx, 55, 17, 18, 3.4, 4.5, 14), 0xffffffff, 2);
    }
    // ヒンジと台座
    for (const x of [44, 108]) part(() => rr(x, 84, 14, 12, 3, cylH(84, 96, MT)), EDGE);
    part(() => rr(13, 108, 138, 37, 15, (x, y) => {
      const u = (x - 82) / 69;
      let l = 0.72 - u * u * u * 0.34 - (y - 124) / 40 - (u < -0.82 ? 0.05 : 0);
      if (y > 137) l -= 0.1;
      return pick(CR, l, x, y);
    }), EDGE);
    part(() => rr(13, 90, 138, 32, 16, lin(20, 90, 140, 124, 0.98, 0.56, CR)), EDGE);
    path(bez([18, 116], [30, 122], [134, 122], [146, 116]), CR[10]);
    path([[20, 138], [144, 138]], CR[2], 2);
    path([[20, 140], [144, 140]], CR[9]);
    well(49, 104);
    well(115, 104);
    // 操作部
    part(() => rr(52, 124, 60, 14, 6, lin(52, 124, 52, 138, 0.5, 0.9, MT)), EDGE);
    part(() => ell(100, 131, 5.5, 5.5, sph(100, 131, 5.5, 5.5, MT)), EDGE);
    line(100, 131, 103, 128, MT[1], 2);
    for (let x = 60; x <= 72; x += 4) line(x, 128, x, 134, MT[2], 2);
    for (const x of [22, 128]) part(() => rr(x, 145, 15, 8, 3, cylV(x, x + 15, MT, () => -0.3)), EDGE);
    ell(30, 98, 9, 3, CR[10]);
    pie(49, 102);
    pie(115, 102);
  });
  function anim(t) {
    blit(body);
    // 加熱ランプ
    const beat = 0.5 + 0.5 * Math.sin(t / 12 * TAU);
    part(() => ell(82, 130, 6, 6, (x, y) => pick(RD, 0.95 - Math.hypot(x - 80, y - 128) / 9 - (1 - beat) * 0.34, x, y)), C("#3a0408"));
    px(80, 128, 0xffffffff); px(81, 128, 0xffffffff); px(80, 129, 0xffffffff);
    if (beat > 0.55) for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(82 + Math.cos(a) * 9, 130 + Math.sin(a) * 9, 82 + Math.cos(a) * (10 + beat * 3), 130 + Math.sin(a) * (10 + beat * 3), C("#ff7a28"));
    }
    steam(40, 84, 40, t, 0);
    steam(58, 82, 32, t, 2);
    steam(106, 84, 36, t, 4);
    steam(125, 82, 42, t, 1);
    twinkle(t, 12, 32, 34, 6);
    twinkle(t, 34, 132, 74, 5);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_twin_pie_maker_hi;
},
function(){
const pocket_brass_watercolor_tin_hi = (() => {
  // 手帳に挟む極小の真鍮絵の具箱　12fps・48コマ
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

  const BR = R("#3c2206 #6c4208 #a06c12 #d0a024 #f0cc48 #ffea88 #fffbd0", 11);
  const EDGE = [C("#2e1804"), C("#70460c")];
  const PAINT = [
    "#4a040c #a0101c #e42c24 #ff7850 #ffc0a0", "#5c2404 #b45004 #f48a10 #ffb83c #ffe49c",
    "#6a4a04 #b89004 #f8cc10 #ffec58 #fffac0", "#04321c #0a6830 #22a444 #6cd868 #c4f8a8",
    "#04243c #065070 #0c90a8 #3cd0d0 #b8fcf0", "#08104c #142c98 #2858dc #6498fc #bcdcff",
    "#24084c #4a1488 #7c30c0 #b464ec #e8bcff", "#3c1408 #6c2c10 #a44c1c #d48038 #f4c488"
  ].map(s => R(s, 7));
  const brushed = (x, y) => (noise(x * 0.08 + y * 0.08, (y - x) * 0.7) - 0.5) * 0.16;
  function pan(x, y, ramp) {
    part(() => rr(x - 1, y - 1, 26, 23, 4, lin(x, y, x + 24, y + 21, 0.3, 0.9, BR)), EDGE);
    rr(x + 2, y + 2, 20, 17, 3, (a, b) => {
      const u = (a - x - 12) / 11, v = (b - y - 10.5) / 9.5, d = Math.hypot(u, v);
      let l = 0.54 - u * 0.18 - v * 0.2 + (noise(a * 0.4, b * 0.4) - 0.5) * 0.16;
      if (d < 0.66) l += u + v < -0.1 ? -0.14 : 0.1;
      return pick(ramp, l, a, b);
    });
    line(x + 2, y + 2, x + 21, y + 2, ramp[0]);
    line(x + 2, y + 2, x + 2, y + 18, ramp[1]);
    path(arcPts(x + 11, y + 10, 6, 5, 3.3, 4.5, 8), ramp[6], 2);
    ell(x + 17, y + 15, 2, 1.3, ramp[5]);
  }
  const tin = bake(() => {
    // 立てた蓋
    part(() => rr(21, 13, 122, 70, 12, lin(24, 13, 140, 83, 0.98, 0.34, BR, brushed)), EDGE);
    part(() => rr(28, 20, 108, 58, 8, lin(32, 74, 132, 24, 0.5, 0.84, BR, brushed)), C("#6c4208"));
    path([[36, 25], [128, 25], [131, 29], [131, 69], [127, 73], [37, 73], [33, 69], [33, 29], [36, 25]], BR[4]);
    path([[36, 26], [128, 26]], BR[9]);
    // 蓋の唐草彫り
    for (const s of [-1, 1]) {
      const v = bez([82 + s * 16, 49], [82 + s * 30, 30], [82 + s * 44, 66], [82 + s * 42, 46], 26)
        .concat(bez([82 + s * 42, 46], [82 + s * 41, 38], [82 + s * 32, 42], [82 + s * 36, 47], 10));
      path(v.map(p => [p[0] + 1, p[1] + 1]), BR[9]);
      path(v, BR[2]);
      for (const [dx, dy] of [[24, 39], [31, 57], [44, 58]]) part(() => ell(82 + s * dx, dy, 3, 1.8, BR[8]), BR[2]);
    }
    part(() => poly(starPts(82, 49, 15, 7, 8), sph(80, 46, 17, 17, BR)), C("#6c4208"));
    part(() => ell(82, 49, 5, 5, sph(82, 49, 5, 5, BR)), C("#6c4208"));
    for (const [x, y] of [[32, 24], [132, 24], [32, 74], [132, 74]]) {
      part(() => ell(x, y, 2.4, 2.4, sph(x, y, 3, 3, BR)), BR[1]);
    }
    // 本体
    part(() => rr(11, 126, 142, 26, 10, cylV(2, 162, BR, brushed)), EDGE);
    part(() => rr(11, 84, 142, 58, 10, lin(14, 84, 150, 142, 0.92, 0.5, BR, brushed)), EDGE);
    path([[20, 85], [143, 85]], BR[10]);
    path([[18, 143], [146, 143]], BR[9]);
    path([[18, 147], [146, 147]], BR[2]);
    part(() => rr(20, 89, 124, 48, 6, lin(20, 89, 20, 137, 0.14, 0.34, BR)), C("#6c4208"));
    for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) pan(27 + i * 28, 91 + j * 23, PAINT[j * 4 + i]);
    // 留め金と蝶番
    for (const x of [34, 112]) {
      part(() => rr(x, 78, 19, 9, 3, cylH(78, 87, BR)), EDGE);
      line(x + 6, 79, x + 6, 85, BR[1]);
      line(x + 12, 79, x + 12, 85, BR[1]);
    }
    part(() => rr(70, 140, 25, 13, 4, sph(80, 144, 18, 12, BR)), EDGE);
    rr(76, 144, 13, 4, 1, BR[1]);
  });
  const glare = [];
  for (let k = 0; k < tin.at.length; k++) {
    const c = tin.col[k], i = BR.indexOf(c);
    if (i >= 3) glare.push(tin.at[k], Math.min(10, i + 3));
  }
  function anim(t) {
    blit(tin);
    // 真鍮を横切る反射
    const s = mod(t * 7, 336) - 20;
    for (let k = 0; k < glare.length; k += 2) {
      const at = glare[k], d = (at % N) + ((at / N) | 0) * 0.7 - s;
      if (d > 0 && d < 17 && !(d > 9 && d < 12)) cur[at] = BR[glare[k + 1]];
    }
    // 絵の具の艶
    for (let i = 0; i < 8; i++) {
      const k = mod(t - i * 6, 48);
      if (k < 10) spark(27 + (i % 4) * 28 + 7, 91 + ((i / 4) | 0) * 23 + 6, 5.5 * Math.sin((k + 0.5) / 10 * Math.PI), "#ffffff", PAINT[i] === PAINT[2] ? "#8a6a04" : "#402030");
    }
    twinkle(t, 8, 122, 32, 9);
    twinkle(t, 30, 46, 62, 7);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pocket_brass_watercolor_tin_hi;
},
function(){
const antique_map_flat_file_hi = (() => {
  // 大地図を平らに収める幅広浅引出し棚　12fps・48コマ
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

  const WN = R("#1c0a06 #34140a #522210 #743418 #985026 #be763c #e0a462", 13);
  const BR = R("#4a2a04 #8a5a0c #c89420 #f0c844 #fff0a0 #fffbe0", 9);
  const PP = R("#8a6434 #b89056 #dab87c #eed4a0 #fae8c0 #fff6dc", 9);
  const EDGE = [C("#150604"), C("#3c1a0c")];
  const wood = (ang, ramp, l0, l1, x0, y0, x1, y1) => lin(x0, y0, x1, y1, l0, l1, ramp, grain(ang, 0.62, 0.17));
  const DW = 104, DX = 30, TOP = 46, DH = 14;
  function drawer(x, y, id) {
    part(() => rr(x, y, DW, DH - 1, 1, wood(0.012 * (id - 2), WN, 0.66, 0.46, x, y, x + DW, y + 12)), EDGE);
    line(x + 1, y + 1, x + DW - 2, y + 1, WN[10]);
    line(x + 1, y + 11, x + DW - 2, y + 11, WN[2]);
    for (const hx of [x + 12, x + DW - 27]) {
      part(() => {
        rr(hx, y + 4, 15, 4, 2, cylH(y + 4, y + 8, BR));
        ell(hx + 1, y + 6, 2.4, 2.4, BR[5]);
        ell(hx + 13, y + 6, 2.4, 2.4, BR[4]);
      }, C("#1c0a06"));
      px(hx + 1, y + 5, BR[8]);
      px(hx + 13, y + 5, BR[8]);
    }
    part(() => rr(x + DW / 2 - 9, y + 3, 18, 7, 1, BR[4]), C("#2a1004"));
    rr(x + DW / 2 - 7, y + 4, 14, 5, 0, PP[7]);
    for (let i = 0; i < 10; i += 2) px(x + DW / 2 - 5 + i + (id % 2), y + 6 + (i % 4 ? 1 : 0), WN[2]);
  }
  const cabinet = bake(() => {
    // 脚
    for (const x of [24, 126]) {
      part(() => poly([[x, 134], [x + 14, 134], [x + 11, 143], [x + 12, 151], [x + 3, 151], [x + 4, 143]], cylV(x, x + 14, WN)), EDGE);
      line(x + 4, 147, x + 11, 147, BR[4], 2);
    }
    // 本体と天板
    part(() => rr(22, 40, 120, 98, 2, wood(1.57, WN, 0.52, 0.24, 22, 40, 142, 138)), EDGE);
    for (let i = 0; i < 6; i++) rr(DX - 2, TOP + i * DH - 1, DW + 4, DH + 1, 0, WN[0]);
    part(() => poly([[30, 27], [134, 27], [149, 38], [15, 38]], wood(0, WN, 0.88, 0.62, 30, 27, 140, 38)), EDGE);
    part(() => rr(15, 38, 135, 8, 2, wood(0, WN, 0.62, 0.36, 15, 38, 150, 46)), EDGE);
    line(17, 39, 147, 39, WN[11]);
    line(17, 44, 147, 44, WN[2]);
    part(() => rr(20, 132, 124, 7, 2, cylH(132, 139, WN)), EDGE);
    path([[62, 138], [72, 141], [92, 141], [102, 138]], WN[7], 2);
    for (const x of [23, 136]) for (const y of [48, 127]) {
      part(() => rr(x, y, 5, 8, 1, BR[3]), C("#2a1004"));
      px(x + 2, y + 2, BR[8]); px(x + 2, y + 5, BR[1]);
    }
    // 天板の小物：丸めた地図・羅針盤
    part(() => poly([[34, 21], [78, 15], [80, 28], [36, 34]], lin(56, 15, 58, 34, 1.0, 0.25, PP, speck(0.3, 0.12))), C("#4a2c10"));
    part(() => ell(35, 27.5, 4.5, 7, sph(34, 26, 6, 8, PP)), C("#4a2c10"));
    path(arcPts(35, 27.5, 2, 3.6, 0, 5.4, 10), PP[1]);
    line(52, 19, 55, 31, C("#a82828"), 3);
    part(() => ell(115, 26, 15, 9, cylV(100, 130, BR)), C("#3a1e04"));
    part(() => ell(115, 23, 15, 9, lin(100, 14, 130, 32, 0.95, 0.35, BR)), C("#3a1e04"));
    ell(115, 23, 11, 6.4, PP[8]);
    for (let k = 0; k < 8; k++) line(115 + Math.cos(k * TAU / 8) * 8, 23 + Math.sin(k * TAU / 8) * 4.6, 115 + Math.cos(k * TAU / 8) * 10, 23 + Math.sin(k * TAU / 8) * 5.8, WN[4]);
    for (let i = 0; i < 6; i++) if (i !== 1) drawer(DX, TOP + i * DH, i);
    rr(DX, TOP + DH, DW, DH - 1, 0, WN[0]);
  });
  function anim(t) {
    blit(cabinet);
    // 二段目がすっと開いて、戻る
    const k = t < 6 ? 0 : t < 18 ? (t - 6) / 12 : t < 32 ? 1 : t < 44 ? 1 - (t - 32) / 12 : 0;
    const o = k * k * (3 - 2 * k);
    const out = Math.round(o * 19), slide = Math.round(o * 3);
    const y = TOP + DH + out, x = DX - slide;
    if (out > 1) {
      const w = DW + slide * 2;
      part(() => poly([[DX, TOP + DH], [DX + DW, TOP + DH], [x + w - slide, y + 1], [x + slide, y + 1]], WN[2]), EDGE);
      // 引き出し内の古地図
      const x0 = DX + 3, x1 = DX + DW - 4, y0 = TOP + DH + 1, y1 = y;
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
        const v = yy - y + 22;
        let c = pick(PP, 0.74 + (noise(xx * 0.09, v * 0.14) - 0.5) * 0.4 - (xx - 82) * 0.002 - (yy < y0 + 2 ? 0.3 : 0), xx, yy);
        const land = noise(xx * 0.085 + 4, v * 0.11) + noise(xx * 0.27, v * 0.3) * 0.25;
        if (land > 0.78) c = pick(PP, 0.34 + noise(xx * 0.4, v * 0.4) * 0.2, xx, yy);
        if (land > 0.75 && land <= 0.78) c = WN[5];
        if ((xx % 22 === 9 || v % 9 === 4) && land < 0.75) c = PP[3];
        cur[yy * N + xx] = c;
      }
      for (let i = 0; i < 26; i++) {
        const v = y - 22 + 12 + Math.sin(i * 0.4) * 4;
        if (i % 3 && v > y0 && v < y1) px(50 + i * 2.4, v, C("#b42820"));
      }
      if (out > 8) {
        line(108, y - 7, 112, y - 3, C("#b42820"), 2);
        line(112, y - 7, 108, y - 3, C("#b42820"), 2);
        part(() => poly(starPts(46, y - 8, 7, 2.2, 4), WN[4]), C("#f0d8a4"));
      }
      // 側板
      for (const s of [0, 1]) {
        const bx = s ? DX + DW : DX;
        part(() => poly([[bx - (s ? 3 : 0), TOP + DH], [bx + (s ? 0 : 3), TOP + DH], [bx + (s ? slide : -slide + 3), y], [bx + (s ? slide - 3 : -slide), y]], WN[s ? 4 : 8]), EDGE);
      }
    }
    drawer(x, y, 1);
    if (slide) {
      part(() => { rr(x + DW, y, slide, 13, 0, WN[4]); rr(x - slide + 3, y, slide, 13, 0, WN[7]); }, 0);
    }
    twinkle(t, 2, 121, 19, 7);
    twinkle(t, 16, DX + 13, TOP + DH + 19, 6);
    twinkle(t, 26, DX + 91, TOP + DH + 22, 5);
    twinkle(t, 38, 137, 50, 5);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return antique_map_flat_file_hi;
},
function(){
const vintage_wire_recorder_hi = (() => {
  // 極細鋼線を巻き取る古典ワイヤー録音機　12fps・48コマ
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

  const GR = R("#08190f #123020 #1e4a30 #2e6a44 #46905c #70b880 #a8dcaa", 11);
  const SV = R("#20263a #454e66 #707c94 #a0aec0 #d0dae6 #ffffff", 11);
  const BK = R("#08080e #16161f #2a2a36 #464656 #6c6c80", 7);
  const IV = R("#6a5030 #a88c60 #d8c494 #f4e8c4 #fffbe8", 7);
  const RD = R("#4c060c #8c101a #d8242a #ff6a4a #ffc0a0", 7);
  const EDGE = [C("#0a0c14"), C("#243040")];
  const crinkle = speck(0.7, 0.13);
  const box = bake(() => {
    // 天面
    part(() => poly([[22, 70], [142, 70], [153, 84], [11, 84]], lin(30, 68, 140, 86, 0.86, 0.6, GR, crinkle)), EDGE);
    // 前面
    part(() => rr(11, 84, 143, 61, 6, lin(16, 84, 150, 145, 0.7, 0.3, GR, crinkle)), EDGE);
    line(13, 85, 151, 85, GR[9]);
    path([[16, 140], [148, 140]], GR[2], 2);
    for (const x of [18, 130]) part(() => rr(x, 144, 18, 8, 3, cylV(x, x + 18, BK)), EDGE);
    for (const [x, y] of [[17, 91], [147, 91], [17, 136], [147, 136]]) {
      part(() => ell(x, y, 2.4, 2.4, sph(x, y, 3, 3, SV)), C("#10201a"));
      line(x - 1, y + 1, x + 1, y - 1, SV[2]);
    }
    // スピーカー格子
    part(() => rr(23, 93, 68, 42, 7, lin(23, 93, 91, 135, 0.3, 0.9, SV)), EDGE);
    part(() => rr(27, 97, 60, 34, 4, (x, y) => pick(IV, 0.46 - (x - 57) / 130 + (((x + y) & 1) ? 0.1 : -0.1), x, y)), C("#404860"));
    for (let y = 101; y <= 127; y += 5) {
      line(29, y, 84, y, BK[1], 2);
      line(29, y + 2, 84, y + 2, IV[5]);
    }
    // 銘板
    part(() => rr(43, 110, 28, 9, 2, lin(43, 110, 71, 119, 0.9, 0.5, SV)), C("#202638"));
    path([[47, 116], [49, 112], [51, 116], [53, 112], [55, 116], [58, 112], [58, 116], [61, 112], [64, 116], [67, 113]], BK[2]);
    // メーター
    part(() => rr(97, 92, 48, 20, 4, SV[5]), EDGE);
    part(() => rr(100, 95, 42, 14, 2, lin(100, 95, 142, 109, 1.0, 0.55, IV)), C("#404860"));
    for (let i = 0; i <= 8; i++) {
      const a = 3.6 + i * 0.28;
      line(121 + Math.cos(a) * 19, 115 + Math.sin(a) * 18, 121 + Math.cos(a) * 16, 115 + Math.sin(a) * 15, i > 5 ? RD[2] : BK[2]);
    }
    for (const x of [107, 133]) {
      part(() => ell(x, 126, 10, 10, sph(x, 126, 11, 11, SV)), EDGE);
      part(() => ell(x, 126, 7, 7, sph(x, 126, 8, 8, BK)), C("#10101a"));
    }
    // ヘッドと案内ローラー
    for (const x of [62, 102]) {
      part(() => rr(x - 3, 66, 6, 12, 2, cylV(x - 3, x + 3, SV)), EDGE);
      part(() => ell(x, 66, 4.5, 3, sph(x, 66, 5, 4, SV)), EDGE);
    }
    part(() => rr(70, 62, 24, 17, 4, lin(70, 62, 94, 79, 0.95, 0.3, SV)), EDGE);
    part(() => rr(75, 64, 14, 6, 2, BK[2]), C("#101018"));
    for (const x of [75, 82, 88]) part(() => ell(x, 75, 1.8, 1.8, SV[7]), BK[1]);
    for (const x of [45, 119]) part(() => ell(x, 77, 9, 4, sph(x, 76, 10, 5, BK)), EDGE);
  });
  function reel(cx, cy, a, wound) {
    part(() => ell(cx, cy, 29, 29, (x, y) => {
      const d = Math.hypot(x - cx, y - cy), sheen = Math.cos(Math.atan2(y - cy, x - cx) * 2 + 1.6);
      let l = 0.62 - (x - cx + y - cy) / 130;
      if (d > 25) l += 0.18;
      else if (d < wound) return pick(SV, 0.34 + sheen * 0.34 + (mod(d, 2) < 1 ? 0.08 : -0.06), x, y);
      else l -= 0.2;
      return pick(SV, l, x, y);
    }), EDGE);
    ring(cx, cy, 25.6, 25.6, 24.2, 24.2, SV[2]);
    // 3本の肉抜き穴と回転する腕
    for (let k = 0; k < 3; k++) {
      const b = a + k * TAU / 3;
      const p = arcPts(cx, cy, 21, 21, b + 0.24, b + 1.86, 14).concat(arcPts(cx, cy, 9, 9, b + 1.64, b + 0.46, 8));
      part(() => poly(p, (x, y) => pick(BK, 0.3 + (x - cx + y - cy) / 90, x, y)), C("#586480"));
      const c = b + 1.05;
      ell(cx + Math.cos(c) * 15, cy + Math.sin(c) * 15, 2.4, 2.4, SV[5]);
      line(cx + Math.cos(b) * 9, cy + Math.sin(b) * 9, cx + Math.cos(b) * 22, cy + Math.sin(b) * 22, SV[9], 2);
    }
    part(() => ell(cx, cy, 8, 8, sph(cx, cy, 9, 9, SV)), EDGE);
    part(() => ell(cx, cy, 3, 3, BK[2]), SV[9]);
    for (let k = 0; k < 3; k++) px(cx + Math.cos(a + k * TAU / 3) * 5.5, cy + Math.sin(a + k * TAU / 3) * 5.5, BK[1]);
    path(arcPts(cx, cy, 27, 27, 3.5, 4.4, 14), 0xffffffff, 2);
  }
  function anim(t) {
    blit(box);
    const a = t / 48 * TAU;
    reel(45, 45, a, 21);
    reel(119, 45, a, 17);
    // 鋼線
    const wire = (p) => {
      for (let i = 1; i < p.length; i++) {
        line(p[i - 1][0], p[i - 1][1] + 1, p[i][0], p[i][1] + 1, SV[1]);
        line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], SV[8]);
      }
    };
    wire([[34, 72], [62, 62]]);
    wire([[62, 62], [70, 66], [94, 66], [102, 62]]);
    wire([[102, 62], [130, 72]]);
    for (let i = 0; i < 4; i++) {
      const k = mod(t / 12 + i / 4, 1);
      const x = 36 + k * 92, y = x < 62 ? 72 - (x - 34) * 0.36 : x > 102 ? 62 + (x - 102) * 0.36 : x < 70 || x > 94 ? 64 : 66;
      px(x, y, 0xffffffff); px(x + 1, y, 0xffffffff);
    }
    // メーターの針
    const na = 4.45 + Math.sin(a * 3) * 0.34 + Math.sin(a * 7) * 0.13;
    line(121, 109, 121 + Math.cos(na) * 13, 109 + Math.sin(na) * 13, RD[2]);
    ell(121, 108, 2, 1.4, BK[1]);
    // つまみ
    for (const [x, q] of [[107, -2.2], [133, -0.9]]) {
      const b = q + Math.sin(a + x) * 0.25;
      line(x + Math.cos(b) * 2, 126 + Math.sin(b) * 2, x + Math.cos(b) * 6, 126 + Math.sin(b) * 6, IV[6], 2);
    }
    // 録音灯
    const on = t % 24 < 14;
    part(() => ell(82, 93, 5, 5, (x, y) => pick(RD, (on ? 0.95 : 0.38) - Math.hypot(x - 80, y - 91) / 11, x, y)), C("#1c0408"));
    px(80, 91, 0xffffffff);
    if (on) for (let k = 0; k < 8; k++) {
      const b = k * TAU / 8;
      line(82 + Math.cos(b) * 8, 93 + Math.sin(b) * 8, 82 + Math.cos(b) * 10, 93 + Math.sin(b) * 10, C("#ff6040"));
    }
    twinkle(t, 10, 30, 26, 7, "#bcd8ff", "#384870");
    twinkle(t, 30, 136, 34, 6, "#bcd8ff", "#384870");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_wire_recorder_hi;
},
function(){
const bus_overhead_pantograph_hi = (() => {
  // バスを上から充電する青い急速充電門　12fps・48コマ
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

  const BL = R("#081448 #102878 #1844ac #2468d8 #4894f4 #8cc4ff #d4ecff", 11);
  const WT = R("#56648a #8694b4 #b8c6da #e0e8f2 #f6faff #ffffff", 9);
  const GN = R("#063c30 #0a6a4a #16a060 #4cd07c #b0f4a8", 7);
  const SV = R("#232a40 #4a546c #7a869c #b0bccc #e0e8f0 #ffffff", 9);
  const GS = R("#0c1830 #1c3458 #30588a #5890c0 #a8d8f0", 9);
  const TR = R("#0a0a12 #1c1c28 #343444 #56566a", 6);
  const EDGE = [C("#0c1030"), C("#24386c")];
  const gantry = bake(() => {
    // 路面
    part(() => rr(9, 146, 146, 8, 3, lin(9, 146, 9, 154, 0.75, 0.2, SV, speck(0.9, 0.25))), EDGE);
    for (let x = 34; x < 146; x += 26) rr(x, 149, 12, 2, 0, C("#ffd848"));
    // 支柱
    part(() => rr(13, 18, 16, 128, 3, cylV(13, 29, BL)), EDGE);
    part(() => rr(9, 139, 24, 9, 2, cylV(9, 33, SV)), EDGE);
    for (const x of [13, 27]) ell(x, 143, 1.6, 1.6, SV[1]);
    // 梁
    part(() => poly([[13, 22], [23, 11], [128, 11], [134, 17], [134, 27], [44, 29], [29, 44], [29, 22]], cylH(8, 34, BL)), EDGE);
    path([[24, 13], [127, 13]], BL[9], 2);
    path([[44, 28], [132, 26]], BL[2]);
    for (let x = 44; x <= 124; x += 20) { ell(x, 20, 1.8, 1.8, BL[8]); px(x, 21, BL[2]); }
    part(() => rr(83, 26, 46, 7, 2, cylH(26, 33, SV)), EDGE);
    // 充電ステーションの表示盤
    part(() => rr(15, 72, 12, 40, 2, WT[6]), EDGE);
    rr(17, 75, 8, 14, 1, GS[1]);
    path([[22, 76], [19, 82], [22, 82], [19, 88]], C("#ffe040"), 2);
    for (let y = 94; y < 110; y += 4) line(17, y, 24, y, WT[2], 2);
  });
  const bus = bake(() => {
    // タイヤの奥の車体
    part(() => rr(36, 88, 118, 53, 11, (x, y) => {
      let l = 0.92 - (y - 88) / 130 - (x > 144 ? (x - 144) * 0.04 : 0);
      if (x < 42) l -= (42 - x) * 0.04;
      return pick(WT, l, x, y);
    }), EDGE);
    part(() => rr(48, 84, 92, 8, 4, cylH(84, 94, WT)), EDGE);
    for (let x = 56; x < 76; x += 4) line(x, 86, x, 89, WT[1]);
    // 窓
    part(() => rr(40, 96, 110, 23, 5, GS[1]), C("#22304c"));
    for (const [x, w] of [[43, 20], [66, 17], [86, 17], [106, 17], [126, 21]]) {
      rr(x, 98, w, 19, 3, (a, b) => {
        const d = (a - x) + (b - 98) * 0.9;
        return pick(GS, 0.66 - (b - 98) / 36 + (mod(d, 26) < 5 ? 0.3 : 0), a, b);
      });
    }
    // 乗客と運転手
    for (const [x, c] of [[52, "#e86848"], [94, "#f4c040"], [135, "#7860c8"]]) {
      ell(x, 112, 6, 5, C(c));
      ell(x, 106, 3.6, 3.8, C("#f4c49c"));
      ell(x, 103.5, 4, 2.4, C("#4c2c1c"));
    }
    // 緑の帯とロゴ
    part(() => rr(37, 122, 116, 9, 1, lin(37, 122, 153, 131, 0.75, 0.3, GN)), 0);
    path(bez([37, 134], [70, 134], [96, 133], [112, 122]), GN[4], 2);
    part(() => ell(94, 126.5, 6, 6, WT[7]), GN[1]);
    path([[96, 122], [91, 127], [96, 127], [92, 132]], GN[1], 2);
    // 扉
    for (const x of [112, 122]) {
      part(() => rr(x, 100, 9, 38, 1, WT[5]), C("#22304c"));
      rr(x + 2, 102, 5, 22, 1, GS[5]);
      line(x + 2, 108, x + 6, 102, GS[8]);
    }
    part(() => rr(34, 134, 122, 8, 3, cylH(134, 142, SV)), EDGE);
    rr(37, 123, 4, 7, 1, C("#ff4838"));
    part(() => rr(148, 124, 6, 8, 2, C("#fff0a0")), C("#8a6410"));
    for (const x of [58, 134]) {
      part(() => ell(x, 140, 11.5, 11.5, sph(x, 137, 14, 15, TR)), C("#06060c"));
      part(() => ell(x, 140, 6, 6, sph(x, 140, 7, 7, SV)), C("#1c1c28"));
      for (let k = 0; k < 6; k++) px(x + Math.cos(k * TAU / 6) * 3.5, 140 + Math.sin(k * TAU / 6) * 3.5, SV[1]);
    }
    part(() => rr(77, 79, 38, 5, 2, cylH(79, 84, SV)), EDGE);
  });
  function anim(t) {
    const ph = t / 48 * TAU;
    const down = 0.5 - 0.5 * Math.cos(ph);
    blit(gantry);
    blit(bus);
    // パンタグラフの腕
    const hy = Math.round(57 + down * 16);
    const mid = (33 + hy) / 2, spread = Math.sqrt(Math.max(0, 27 * 27 - (mid - 33) * (mid - 33)));
    for (const s of [-1, 1]) {
      const joint = [106 + s * spread, mid];
      part(() => { line(106 - s * 12, 33, joint[0], joint[1], SV[5], 4); line(joint[0], joint[1], 106 - s * 8, hy, SV[4], 4); }, EDGE);
      line(106 - s * 12, 32, joint[0], joint[1] - 1, SV[7]);
      line(joint[0], joint[1] - 1, 106 - s * 8, hy - 1, SV[7]);
      part(() => ell(joint[0], joint[1], 3, 3, sph(joint[0], joint[1], 3, 3, BL)), EDGE);
    }
    part(() => rr(86, hy - 1, 40, 8, 3, cylH(hy - 1, hy + 7, SV)), EDGE);
    for (const x of [91, 112]) part(() => rr(x, hy + 7, 10, 4, 1, C("#e89830")), C("#4c2804"));
    for (let x = 90; x <= 120; x += 6) line(x, hy + 1, x + 2, hy + 5, C("#ffd848"), 2);
    // 充電の電力光
    const tip = hy + 11, live = tip >= 74;
    for (let i = 0; i < 2; i++) {
      const x = i ? 117 : 96;
      if (live) {
        for (let k = 0; k < 2; k++) {
          const seed = t * 7 + i * 13 + k * 31;
          let p = [x, tip - 1];
          for (let j = 1; j <= 4; j++) {
            const q = [x + (hash(seed, j) - 0.5) * 20 * (j < 4 ? 1 : 0.3), tip - 1 + (80 - tip) * j / 4 + (hash(j, seed) - 0.5) * 6];
            line(p[0], p[1], q[0], q[1], C("#38a8ff"), 2);
            line(p[0], p[1], q[0], q[1], C("#e4fbff"));
            p = q;
          }
        }
        spark(x, 80, 6 + (t % 4 < 2 ? 2 : 0), "#48d0ff", "#1850a8");
      }
    }
    // 充電残量ランプ
    for (let k = 0; k < 6; k++) {
      part(() => rr(56 + k * 9 - 1, 17, 6, 6, 1, k <= (t / 8 | 0) ? C("#68f4a0") : C("#14306c")), C("#081448"));
    }
    part(() => ell(137, 21, 4, 4, t % 24 < 12 ? C("#ffd040") : C("#c87810")), C("#4c2804"));
    twinkle(t, 4, 144, 98, 7, "#a8e0ff", "#205088");
    twinkle(t, 30, 52, 90, 5, "#a8e0ff", "#205088");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bus_overhead_pantograph_hi;
},
function(){
const pythagorean_water_wheel_hi = (() => {
  // 水量で三平方を示す回転水槽盤　12fps・48コマ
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

  const WD = R("#2e150a #4e2710 #744018 #9e6226 #c48a42 #e4b466 #fbdc98", 13);
  const BR = R("#4a2a06 #8a580e #c48e22 #eec044 #ffe888 #fffbd8", 9);
  const WA = R("#062a6c #0a50a8 #1484d8 #36b4f0 #84dcfc #dcf8ff", 9);
  const GL = R("#7898b8 #a8c4dc #d0e4f0 #eef8fc #ffffff", 7);
  const CX = 82, CY = 80, RAD = 68;
  // 盤の木目は回転前の座標で持ち、毎フレーム回して照らす
  const grainMap = new Float32Array(N * N);
  {
    const g = grain(0.25, 0.34, 0.2);
    for (let y = CY - RAD; y <= CY + RAD; y++) for (let x = CX - RAD; x <= CX + RAD; x++) {
      const d = Math.hypot(x - CX, y - CY);
      grainMap[y * N + x] = g(x, y) + (Math.abs(mod(y - CY + Math.sin(x * 0.04) * 3, 23) - 1) < 1 ? -0.16 : 0) + (Math.abs(d - 61) < 0.8 ? -0.2 : 0);
    }
  }
  const stand = bake(() => {
    part(() => poly([[64, 136], [100, 136], [116, 153], [48, 153]], lin(52, 140, 112, 153, 0.7, 0.25, WD, grain(0, 1.1, 0.16))), [C("#1c0a04"), C("#3c1c0a")]);
    rr(52, 149, 61, 2, 0, WD[10]);
  });
  const disk = [], lit = [];
  for (let y = CY - RAD; y <= CY + RAD; y++) for (let x = CX - RAD; x <= CX + RAD; x++) {
    const u = x - CX, v = y - CY, d = Math.hypot(u, v);
    if (d > RAD) continue;
    const side = -(u + v) / (d * 1.4 || 1);
    let l = 0.62 - (u + v) / 330;
    if (d > 63) l = 0.55 + side * 0.34;
    else if (d > 61) l = 0.32 - side * 0.25;
    disk.push(y * N + x);
    lit.push(l);
  }
  const O = [0, -3], S = 1.08;
  const A = [-25, 0], B = [25, 0], T = [-7, -24];
  const SQ = [
    [A, [-25, 50], [25, 50], B],
    [A, [-49, -18], [-31, -42], T],
    [T, [17, -56], [49, -32], B]
  ];
  const CAP = [2500, 900, 1600];
  const place = (p, a) => rot([[CX + (p[0] - O[0]) * S, CY + (p[1] - O[1] - 3) * S]], CX, CY, a)[0];
  function tank(pts, fill, t) {
    part(() => poly(pts, BR[6]), [C("#2e1804"), C("#5c3808")]);
    const mx = (pts[0][0] + pts[2][0]) / 2, my = (pts[0][1] + pts[2][1]) / 2;
    const inner = pts.map(p => {
      const d = Math.hypot(p[0] - mx, p[1] - my);
      return [p[0] - (p[0] - mx) / d * 3.6, p[1] - (p[1] - my) / d * 3.6];
    });
    // 画素の高さ分布から水面の位置を決める
    const rows = new Int32Array(N);
    let total = 0;
    poly(inner, (x, y) => { rows[y]++; total++; return GL[5]; });
    let level = N, sum = 0;
    for (let y = N - 1; y >= 0 && sum < total * fill - 0.5; y--) { sum += rows[y]; level = y; }
    poly(inner, (x, y) => {
      const wave = fill > 0.03 && fill < 0.97 ? Math.round(Math.sin(x * 0.3 + t * TAU / 12) * 1.2) : 0;
      if (y >= level + wave) {
        if (y < level + wave + 2) return WA[8];
        const caust = Math.sin((x + y) * 0.21 + Math.sin(y * 0.16 - t * TAU / 24) * 2.4);
        return pick(WA, 0.62 - (y - my) / 120 - (x - mx) / 160 + (caust > 0.86 ? 0.22 : 0), x, y);
      }
      return pick(GL, 0.78 - (x - mx + y - my) / 130 + (mod(x - y - (mx - my), 40) < 5 ? 0.24 : 0), x, y);
    });
    line(inner[0][0], inner[0][1], inner[1][0], inner[1][1], 0xffffffff);
  }
  function anim(t) {
    let ang, hyp;
    const ease = k => k * k * (3 - 2 * k);
    if (t < 16) { ang = 0; hyp = ease(clamp((t - 1) / 13)); }
    else if (t < 24) { ang = ease((t - 15) / 9) * Math.PI; hyp = 1; }
    else if (t < 40) { ang = Math.PI; hyp = 1 - ease(clamp((t - 25) / 13)); }
    else { ang = Math.PI + ease((t - 39) / 9) * Math.PI; hyp = 0; }
    blit(stand);
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => {
      for (let k = 0; k < disk.length; k++) {
        const at = disk[k], x = at % N - CX, y = ((at / N) | 0) - CY;
        const gx = Math.round(x * c + y * s) + CX, gy = Math.round(-x * s + y * c) + CY;
        cur[at] = pick(WD, lit[k] + grainMap[gy * N + gx], at % N, (at / N) | 0);
      }
      bx0 = CX - RAD; bx1 = CX + RAD; by0 = CY - RAD; by1 = CY + RAD;
    }, [C("#1c0a04"), C("#4c240c")]);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU + ang + 0.13;
      const x = CX + Math.cos(a) * 65, y = CY + Math.sin(a) * 65;
      part(() => ell(x, y, 2.4, 2.4, sph(x, y, 2.6, 2.6, BR)), C("#3c2004"));
    }
    const fills = [hyp, 1 - hyp, 1 - hyp];
    for (let i = 0; i < 3; i++) tank(SQ[i].map(p => place(p, ang)), fills[i], t);
    const tri = [A, T, B].map(p => place(p, ang));
    part(() => poly(tri, lin(tri[1][0], tri[1][1], (tri[0][0] + tri[2][0]) / 2, (tri[0][1] + tri[2][1]) / 2, 0.9, 0.45, BR)), [C("#2e1804"), C("#5c3808")]);
    path(tri.concat([tri[0]]), BR[4]);
    // 直角の印
    const unit = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d * 7, (q[1] - p[1]) / d * 7]; };
    const u = unit(tri[1], tri[0]), v = unit(tri[1], tri[2]), q = tri[1];
    path([[q[0] + u[0], q[1] + u[1]], [q[0] + u[0] + v[0], q[1] + u[1] + v[1]], [q[0] + v[0], q[1] + v[1]]], C("#5c3808"));
    // 流れ落ちる水
    const flowing = (t > 1 && t < 14) || (t > 25 && t < 38);
    if (flowing) {
      const from = t < 16 ? [tri[1], tri[1]] : [tri[0], tri[2]];
      const pairs = t < 16 ? [tri[0], tri[2]].map((e, i) => [[(tri[1][0] + e[0]) / 2, (tri[1][1] + e[1]) / 2], [CX - 14 + i * 28, CY + 24]])
        : [-1, 1].map(k => [[CX + k * 10, CY - 6], [CX + k * 30, CY + 26]]);
      for (const [p, e] of pairs) {
        for (let i = 0; i <= 14; i++) {
          const k = i / 14, x = p[0] + (e[0] - p[0]) * k, y = p[1] + (e[1] - p[1]) * k * k;
          if (mod(i - t * 2, 5) < 3) { ell(x, y, 1.5, 1.5, WA[6]); px(x - 1, y - 1, WA[8]); }
        }
      }
    }
    part(() => ell(CX, CY, 4, 4, sph(CX, CY, 4.5, 4.5, BR)), C("#3c2004"));
    twinkle(t, 15, 38, 34, 7);
    twinkle(t, 39, 122, 40, 7);
    twinkle(t, 6, 128, 112, 5);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pythagorean_water_wheel_hi;
},
function(){
const ui_crafting_quality_star_hi = (() => {
  // 出来栄えを示す虹色の品質星枠UI　12fps・48コマ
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

  const GD = R("#3c1c04 #704008 #a86c10 #d89c20 #f8cc3c #ffea80 #fffbd4", 11);
  const NV = R("#0a0a2c #141a50 #222c7c #3444a4 #5068cc", 9);
  const RB = R("#e82c48 #fc7428 #fcd428 #4cd450 #24c4e0 #3870f0 #9450e8 #e82c48", 33).slice(0, 32);
  const shade = (c, k) => {
    let o = 0xff000000;
    for (let b = 0; b < 24; b += 8) {
      const v = (c >>> b) & 255;
      o |= Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k) << b;
    }
    return o >>> 0;
  };
  const RBS = [-0.34, -0.16, 0, 0.32, 0.6].map(k => RB.map(c => shade(c, k)));
  const EDGE = [C("#2a1204"), C("#6a3c08")];
  const CX = 82, CY = 77;
  const dia = r => [[CX, CY - r], [CX + r, CY], [CX, CY + r], [CX - r, CY]];
  // 菱形枠は面ごとに明るさを変えて厚みを出す
  function bevel(r0, r1, ls) {
    const o = dia(r0), i = dia(r1);
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      poly([o[k], o[n], i[n], i[k]], lin(o[k][0], o[k][1], o[n][0], o[n][1], ls[k], ls[k] - 0.16, GD, speck(0.25, 0.08)));
    }
  }
  const frame = bake(() => {
    part(() => {
      bevel(58, 52, [0.72, 0.36, 0.56, 1.0]);
      bevel(52, 48, [0.96, 0.6, 0.34, 0.7]);
      bevel(48, 43, [0.46, 0.8, 1.0, 0.52]);
    }, EDGE);
    path(dia(48).concat([dia(48)[0]]), GD[2]);
    path(dia(48).concat([dia(48)[0]]), GD[2]);
    path([[CX - 56, CY], [CX, CY - 56]], GD[10]);
    // 枠の打ち出し鋲
    for (let k = 0; k < 4; k++) for (const q of [0.3, 0.5, 0.7]) {
      const a = dia(50)[k], b = dia(50)[(k + 1) % 4];
      const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
      part(() => ell(x, y, 1.6, 1.6, GD[8]), GD[1]);
    }
    part(() => poly(dia(43), (x, y) => {
      const d = Math.hypot(x - CX, y - CY) / 43;
      return pick(NV, 0.82 - d * 0.7 + ((x - CX + y - CY) % 12 === 0 || (x - CX - y + CY) % 12 === 0 ? 0.12 : 0), x, y);
    }), C("#06061c"));
  });
  const GEMS = [[CX, CY - 58], [CX + 58, CY], [CX - 58, CY]];
  const RAMPS = [R("#4a0418 #a0102c #e83048 #ff8088 #ffd8d8", 7), R("#042c4c #0868a0 #18a8dc #74e0f8 #dcfcff", 7), R("#24084c #5818a0 #9444e0 #cc90ff #f4dcff", 7)];
  function gem(x, y, ramp) {
    part(() => poly(starPts(x, y, 11, 9, 4), sph(x - 1, y - 1, 12, 12, GD)), EDGE);
    part(() => ell(x, y, 6, 6, sph(x, y, 6.5, 6.5, ramp)), GD[1]);
    path([[x - 3, y - 1], [x - 1, y - 3]], 0xffffffff, 2);
    px(x + 2, y + 3, ramp[5]);
  }
  function bigStar(x, y, r, t, turn) {
    const pts = starPts(x, y, r, r * 0.48, 5, -Math.PI / 2 + turn);
    part(() => poly(starPts(x, y + 1, r + 5, r * 0.48 + 4, 5, -Math.PI / 2 + turn), sph(x, y, r + 8, r + 8, GD)), EDGE);
    part(() => {
      for (let k = 0; k < 10; k++) {
        const facet = k % 2 ? 0 : 2;
        poly([[x, y], pts[k], pts[(k + 1) % 10]], (a, b) => {
          const hue = mod(Math.floor((a - x) * 0.5 + (b - y) * 0.75 + t * 32 / 48), 32);
          const d = Math.hypot(a - x, b - y) / r;
          return RBS[clamp(facet + (d < 0.3 ? 2 : d < 0.55 ? 1 : 0), 0, 4)][hue];
        });
      }
    }, C("#2a0c38"));
    for (let k = 0; k < 10; k += 2) line(x, y, pts[k][0], pts[k][1], (a, b) => RBS[4][mod(Math.floor((a - x) * 0.5 + (b - y) * 0.75 + t * 32 / 48), 32)]);
    path([[pts[8][0] + 3, pts[8][1]], [pts[9][0] - 1, pts[9][1] - 1], [pts[0][0], pts[0][1] + 4]], 0xffffffff, 2);
    ell(x - 3, y - 4, 2.6, 2, 0xffffffff);
  }
  function smallStar(x, y, r, beat) {
    const s = r * (1 + beat * 0.16);
    const pts = starPts(x, y, s, s * 0.5, 5);
    part(() => {
      for (let k = 0; k < 10; k++) poly([[x, y], pts[k], pts[(k + 1) % 10]], flat((k % 2 ? 0.55 : 0.82) - (k > 1 && k < 6 ? 0.14 : -0.06) + beat * 0.16, GD));
    }, EDGE);
    ell(x - 2, y - 2, 1.6, 1.3, 0xffffffff);
  }
  function anim(t) {
    const ph = t / 48 * TAU;
    blit(frame);
    // 回る光条
    for (let y = CY - 41; y <= CY + 41; y++) for (let x = CX - 41; x <= CX + 41; x++) {
      const dx = x - CX, dy = y - CY;
      if (Math.abs(dx) + Math.abs(dy) > 41) continue;
      const d = Math.hypot(dx, dy);
      const k = Math.cos((Math.atan2(dy, dx) - ph / 8) * 8);
      if (k > 0.55 + d * 0.006) cur[y * N + x] = pick(NV, 1.15 - d / 60, x, y);
      if (k > 0.95 - d * 0.001 && d > 24 && ((x + y) & 1)) cur[y * N + x] = C("#a8c8ff");
    }
    for (let i = 0; i < 3; i++) gem(GEMS[i][0], GEMS[i][1], RAMPS[i]);
    bigStar(CX, CY + Math.round(Math.sin(ph) * 1.5), 30 + Math.sin(ph * 2) * 1.5, t, Math.sin(ph) * 0.2);
    smallStar(52, 126, 14, Math.max(0, Math.sin(ph * 2)));
    smallStar(112, 126, 14, Math.max(0, Math.sin(ph * 2 - 4.2)));
    smallStar(82, 135, 16, Math.max(0, Math.sin(ph * 2 - 2.1)));
    twinkle(t, 0, CX + 24, CY - 20, 9);
    twinkle(t, 12, CX - 26, CY + 12, 7);
    twinkle(t, 24, 126, 30, 8, "#ffc030");
    twinkle(t, 36, 36, 34, 8, "#ffc030");
    twinkle(t, 8, 134, 112, 6, "#ffc030");
    twinkle(t, 30, 28, 112, 6, "#ffc030");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_crafting_quality_star_hi;
},
function(){
const harbor_trash_skimmer_hi = (() => {
  // 網かごで海面を掃除する港の清掃船　12fps・48コマ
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

  const CY_ = R("#043450 #066084 #0c94b8 #1cc4dc #5ce4ec #b4f8f8 #eaffff", 11);
  const WT = R("#506488 #8094b8 #b0c4dc #dcebf6 #f4fbff #ffffff", 9);
  const SV = R("#20283c #444e68 #6c7a94 #9cacc0 #ccd8e4 #f4f8fc", 9);
  const GS = R("#0c2040 #18406c #2c6ca0 #58a8d8 #c0f0ff", 9);
  const SEA = R("#06286c #0a4c9c #1276c4 #24a4e0 #64d0f0 #c4f2fc #ffffff", 13);
  const OR = R("#701c04 #b83c08 #f06c14 #ff9c34 #ffd078", 7);
  const EDGE = [C("#0a1c38"), C("#1c4868")];
  const boat = bake(() => {
    // 奥の船体
    part(() => poly([[58, 108], [150, 104], [148, 118], [140, 126], [66, 126]], flat(0.24, CY_)), EDGE);
    // 甲板
    part(() => poly([[52, 100], [152, 98], [148, 108], [56, 110]], lin(60, 98, 150, 110, 0.95, 0.66, WT, speck(0.6, 0.12))), EDGE);
    // 手前の船体
    const hull = [[46, 108], [153, 106], [151, 122], [142, 137], [66, 139], [50, 128]];
    part(() => poly(hull, (x, y) => {
      let l = 0.82 - (y - 106) / 56 - (x - 100) / 330;
      if (x < 66) l += (66 - x) * 0.006;
      return pick(CY_, l, x, y);
    }), EDGE);
    part(() => poly([[49, 116], [152, 114], [151, 121], [52, 123]], lin(50, 116, 152, 122, 1.0, 0.7, WT)), 0);
    path([[47, 109], [152, 107]], CY_[10], 2);
    path([[62, 132], [144, 130]], CY_[2]);
    for (let x = 62; x <= 140; x += 19) {
      part(() => ell(x, 119, 5, 5, sph(x, 119, 5, 5, SV)), C("#101828"));
      ell(x, 119, 2.6, 2.6, GS[3]);
      px(x - 1, 118, 0xffffffff);
    }
    // 救命浮環
    part(() => ring(134, 96, 10, 10, 4.5, 4.5, (x, y) => {
      const a = Math.atan2(y - 96, x - 134);
      const l = 0.7 - (x - 134 + y - 96) / 40;
      return Math.cos(a * 4) > 0.45 ? pick(WT, l + 0.2, x, y) : pick(OR, l, x, y);
    }), [C("#4a1404"), C("#8a3408")]);
    // 操舵室
    part(() => poly([[78, 56], [124, 56], [128, 100], [76, 101]], lin(80, 60, 128, 100, 0.95, 0.46, WT)), EDGE);
    part(() => poly([[82, 63], [103, 63], [103, 82], [81, 82]], (x, y) => pick(GS, 0.7 - (y - 63) / 40 + (mod(x + y, 22) < 4 ? 0.28 : 0), x, y)), C("#1c3458"));
    part(() => poly([[108, 63], [121, 63], [123, 82], [108, 82]], (x, y) => pick(GS, 0.6 - (y - 63) / 40 + (mod(x + y, 22) < 4 ? 0.28 : 0), x, y)), C("#1c3458"));
    // 船長
    ell(92, 82, 7, 5, C("#f06c14"));
    ell(92, 74, 4.6, 5, C("#f8c8a0"));
    part(() => rr(86, 66, 13, 5, 2, WT[7]), C("#1c3458"));
    rr(87, 70, 11, 2, 0, C("#14285c"));
    px(91, 75, C("#241420")); px(95, 75, C("#241420"));
    line(92, 78, 94, 78, C("#a84830"));
    line(78, 88, 126, 87, CY_[4], 3);
    // 屋根と灯
    part(() => poly([[72, 47], [128, 47], [132, 57], [70, 58]], lin(70, 46, 132, 60, 0.82, 0.3, CY_)), EDGE);
    path([[73, 48], [127, 48]], CY_[9]);
    part(() => rr(88, 39, 24, 8, 3, cylH(39, 47, WT)), EDGE);
    part(() => rr(117, 22, 4, 26, 1, cylV(117, 121, SV)), EDGE);
    for (const y of [30, 38]) line(112, y, 126, y, SV[3]);
    // 旗竿
    part(() => rr(143, 62, 3, 36, 1, SV[5]), EDGE);
  });
  // 斜めのベルト網かご
  const T = [68, 72], B = [26, 134];
  function belt(t) {
    const lerp = (k, o) => [T[0] + (B[0] - T[0]) * k + o * 0.83, T[1] + (B[1] - T[1]) * k + o * 0.56];
    part(() => poly([lerp(-0.05, -16), lerp(-0.05, 16), lerp(1.06, 16), lerp(1.06, -16)], SV[2]), EDGE);
    // 網目
    part(() => poly([lerp(0, -12), lerp(0, 12), lerp(1, 12), lerp(1, -12)], (x, y) => {
      const s = (x - T[0]) * -0.56 + (y - T[1]) * 0.83 + t * 2, q = (x - T[0]) * 0.83 + (y - T[1]) * 0.56;
      if (mod(Math.floor(q + 30), 6) === 0) return SV[6];
      if (mod(Math.floor(s), 6) === 0) return SV[5];
      return pick(SV, 0.14 + (mod(Math.floor(s), 6) === 1 ? 0.14 : 0), x, y);
    }), 0);
    // 運ばれる拾い物と横桟
    for (let i = 0; i < 4; i++) {
      const k = 1 - mod(i / 4 + t / 48, 1);
      const a = lerp(k, -13), b = lerp(k, 13);
      line(a[0], a[1], b[0], b[1], SV[8], 3);
      line(a[0], a[1] + 3, b[0], b[1] + 3, SV[1]);
      const p = lerp(k + 0.1 > 1 ? 1 : k + 0.1, (i % 2 ? 5 : -5));
      if (k < 0.92) {
        if (i === 0) {
          part(() => poly(rot([[p[0] - 4, p[1] - 8], [p[0] + 4, p[1] - 8], [p[0] + 4, p[1] + 6], [p[0] - 4, p[1] + 6]], p[0], p[1], 0.9), cylV(p[0] - 7, p[0] + 7, R("#14584c #2cb088 #a8f4d0", 7))), C("#08302c"));
          ell(p[0] + 6, p[1] - 4, 2.4, 2.4, WT[6]);
        } else if (i === 1) {
          part(() => rr(p[0] - 5, p[1] - 5, 10, 11, 2, cylV(p[0] - 5, p[0] + 5, R("#6c0c14 #d82c2c #ffa090", 7))), C("#380408"));
          rr(p[0] - 5, p[1] - 2, 10, 3, 0, SV[7]);
        } else if (i === 2) {
          part(() => poly([[p[0] - 9, p[1] + 1], [p[0], p[1] - 6], [p[0] + 9, p[1] - 1], [p[0] + 1, p[1] + 5]], lin(p[0] - 8, p[1] - 5, p[0] + 8, p[1] + 5, 0.95, 0.25, R("#1c5c24 #48b840 #c8f480", 7))), C("#0c2c10"));
          line(p[0] - 9, p[1] + 1, p[0] + 9, p[1] - 1, C("#14441c"));
        } else {
          part(() => ell(p[0], p[1], 6, 5, sph(p[0], p[1], 6, 5, OR)), C("#4a1404"));
        }
      }
    }
    for (const o of [-15, 15]) {
      const a = lerp(-0.05, o), b = lerp(1.06, o);
      line(a[0], a[1], b[0], b[1], CY_[3], 4);
      line(a[0] - 1, a[1] - 1, b[0] - 1, b[1] - 1, CY_[8]);
    }
    for (const k of [-0.04, 1.04]) {
      const a = lerp(k, -14), b = lerp(k, 14);
      part(() => line(a[0], a[1], b[0], b[1], SV[6], 7), EDGE);
      line(a[0] - 1, a[1] - 2, b[0] - 1, b[1] - 2, SV[8], 2);
    }
    part(() => line(60, 86, 70, 108, SV[4], 5), EDGE);
  }
  function sea(t) {
    const top = x => 134 + Math.sin(x * 0.11 + t * TAU / 24) * 3 + Math.sin(x * 0.23 - t * TAU / 16) * 1.4;
    part(() => {
      for (let x = 10; x <= 154; x++) {
        const y0 = Math.round(top(x)), u = (x - 82) / 73;
        const y1 = Math.round(143 + Math.sqrt(Math.max(0, 1 - u * u)) * 10);
        for (let y = y0; y <= y1; y++) {
          const d = y - y0;
          const st = Math.sin(x * 0.16 + y * 0.6 - t * TAU / 16 + Math.sin(y * 0.3) * 3);
          px(x, y, pick(SEA, d < 2 ? 0.98 : d < 4 ? 0.7 : 0.55 - d * 0.018 + (st > 0.83 ? 0.26 : 0), x, y));
        }
      }
    }, [C("#06184c"), C("#2870b0")]);
  }
  function anim(t) {
    const ph = t / 48 * TAU;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    blit(boat, 0, bob);
    // 旗
    const flag = [];
    for (let i = 0; i <= 8; i++) flag.push([143 - i * -1.3, 63 + bob + Math.sin(i * 0.8 - ph * 3) * i * 0.3]);
    for (let i = 8; i >= 0; i--) flag.push([143 + i * 1.3, 75 + bob + Math.sin(i * 0.8 - ph * 3) * i * 0.3 - i * 0.4]);
    part(() => poly(flag, OR[4]), OR[1]);
    const on = t % 16 < 8;
    part(() => ell(119, 19 + bob, 5.5, 5.5, sph(119, 19 + bob, 6, 6, on ? OR : R("#3c0c04 #8c2408 #d05018", 7))), C("#380c04"));
    if (on) for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(119 + Math.cos(a) * 8, 19 + bob + Math.sin(a) * 8, 119 + Math.cos(a) * 11, 19 + bob + Math.sin(a) * 11, C("#ff7820"));
    }
    belt(t);
    sea(t);
    // しぶき
    for (let i = 0; i < 14; i++) {
      const k = mod(t / 16 + i * 0.29, 1);
      const x0 = i < 9 ? 22 + i * 3 : 131 + (i - 9) * 3;
      const x = x0 + (i < 9 ? -1 : 1) * k * (5 + i % 4 * 2), y = 134 - Math.sin(k * Math.PI) * (8 + i % 5 * 3);
      part(() => {
        px(x, y, 0xffffffff); px(x + 1, y, SEA[11]);
        if (i % 2) { px(x, y + 1, SEA[10]); px(x + 1, y + 1, SEA[9]); }
      }, C("#1868b0"));
    }
    twinkle(t, 5, 110, 68 + bob, 6, "#a8ecff", "#1868a0");
    twinkle(t, 22, 130, 144, 5, "#a8ecff", "#1868a0");
    twinkle(t, 37, 40, 146, 5, "#a8ecff", "#1868a0");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return harbor_trash_skimmer_hi;
},
function(){
const japanese_miso_kura_hi = (() => {
  // 白漆喰と黒腰壁の老舗の味噌蔵　12fps・48コマ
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

  const PL = R("#8890ac #b4bace #dcdfe8 #f4f2ee #ffffff", 9);
  const BK = R("#08080e #15141e #262430 #3c3a48 #5a586a #827e92", 11);
  const TL = R("#0c0e18 #1c2030 #30364c #4a526c #6c7690 #98a4bc", 11);
  const WD = R("#2a140a #502a12 #7c4a20 #aa7436 #d4a256 #f0cc80", 9);
  const SG = R("#2c2408 #544810 #827018 #b09a28 #d8c244 #f4e478", 9);
  const ST = R("#343444 #565664 #7c7c88 #a4a4ac #ccccd0", 7);
  const EDGE = [C("#08060e"), C("#24202e")];
  const house = bake(() => {
    // 石の土台
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * 14;
      part(() => rr(x, 140 + (i % 2), 13, 12 - (i % 2), 4, sph(x + 5, 143, 11, 11, ST, speck(0.5, 0.35))), EDGE);
    }
    // 妻壁（白漆喰）
    part(() => poly([[26, 66], [82, 28], [138, 66], [138, 140], [26, 140]], (x, y) => {
      let l = 0.82 - (x - 82) / 330 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.16;
      if (y < 68 - Math.abs(x - 82) * 0.05 && y < 40 + Math.abs(x - 82) * 0.68 + 8) l -= 0.3;
      if (x > 130) l -= 0.2;
      return pick(PL, l, x, y);
    }), EDGE);
    // 腰の黒板張り
    part(() => rr(26, 102, 113, 38, 0, (x, y) => {
      const k = mod(x - 26, 11);
      return pick(BK, (k === 0 ? 0.06 : k < 3 ? 0.52 : 0.3) + (noise(x * 0.8, y * 0.08) - 0.5) * 0.24 - (x - 82) / 600, x, y);
    }), EDGE);
    for (const y of [106, 134]) {
      path([[27, y], [137, y]], BK[7], 2);
      for (let x = 31; x < 138; x += 11) px(x, y, BK[10]);
    }
    part(() => rr(23, 98, 119, 5, 1, cylH(98, 103, BK)), EDGE);
    path([[24, 99], [140, 99]], BK[8]);
    // 妻の小窓
    part(() => rr(69, 52, 27, 24, 2, cylH(48, 80, PL)), C("#585c78"));
    part(() => rr(73, 56, 19, 16, 1, BK[2]), C("#15141e"));
    for (let x = 76; x < 92; x += 5) rr(x, 56, 2, 16, 0, BK[6]);
    for (const x of [60, 96]) {
      part(() => rr(x, 54, 9, 21, 1, lin(x, 54, x + 9, 75, 0.95, 0.45, PL)), C("#585c78"));
      for (const y of [58, 70]) line(x + 1, y, x + 7, y, BK[4]);
    }
    part(() => rr(65, 47, 35, 4, 1, cylH(47, 51, TL)), EDGE);
    // 屋号の印
    part(() => ring(82, 88, 9, 9, 6.8, 6.8, BK[3]), 0);
    path([[78, 86], [86, 86], [82, 83], [82, 93]], BK[3]);
    path([[78, 90], [86, 90]], BK[3]);
    // 入口と紺の暖簾
    part(() => rr(38, 108, 34, 32, 1, WD[2]), EDGE);
    rr(41, 111, 28, 29, 0, BK[0]);
    // 瓦屋根（左右の流れ）
    for (const s of [-1, 1]) {
      const roof = [[82, 12], [82 + s * 68, 59], [82 + s * 64, 71], [82, 29]];
      part(() => poly(roof, (x, y) => {
        const dx = Math.abs(x - 82), down = y - (12 + dx * 0.68);
        const row = mod(dx + down * 0.2, 7);
        let l = (s < 0 ? 0.56 : 0.38) + (row < 1 ? -0.3 : row < 3 ? 0.2 : row > 5 ? -0.1 : 0);
        if (down < 2) l += 0.2;
        return pick(TL, l, x, y);
      }), EDGE);
      for (let i = 1; i < 11; i++) {
        const x = 82 + s * i * 6.2, y = 29 + i * 6.2 * 0.64;
        part(() => ell(x, y - 1, 3.2, 3.2, sph(x, y - 1, 3.4, 3.4, TL)), EDGE);
        px(x, y - 1, TL[2]);
      }
      path([[82, 13], [82 + s * 67, 59]], TL[9]);
      part(() => ell(82 + s * 66, 62, 5, 7, sph(82 + s * 66, 61, 6, 8, TL)), EDGE);
    }
    // 棟と鬼瓦
    part(() => poly([[74, 17], [78, 7], [86, 7], [90, 17], [82, 21]], sph(80, 11, 10, 11, TL)), EDGE);
    part(() => ell(82, 14, 3.4, 3.4, sph(81, 13, 4, 4, ST)), EDGE);
    // 軒下の庇（右の杉玉を吊る腕木）
    part(() => rr(94, 76, 46, 5, 1, cylH(76, 81, WD)), EDGE);
  });
  const barrel = bake(() => {
    part(() => {
      const p = bez([116, 115], [111, 128], [113, 142], [117, 150]).concat(bez([143, 150], [147, 142], [149, 128], [144, 115]));
      poly(p, cylV(112, 148, WD, (x, y) => (mod(x, 7) === 0 ? -0.2 : 0) + (noise(x * 0.9, y * 0.1) - 0.5) * 0.14));
    }, EDGE);
    for (const y of [121, 142]) {
      part(() => poly([[113, y], [147, y], [147, y + 4], [113, y + 4]], cylV(112, 148, SG)), C("#2c2408"));
      for (let x = 115; x < 146; x += 3) line(x, y, x + 2, y + 3, SG[2]);
    }
    part(() => ell(130, 115, 15, 5, lin(116, 110, 144, 120, 0.95, 0.5, WD, grain(0.1, 1.1, 0.16))), EDGE);
    path(arcPts(130, 115, 11, 3, 0, TAU, 20), WD[3]);
    // 重石
    part(() => ell(130, 110, 8, 5, sph(128, 108, 9, 7, ST, speck(0.6, 0.3))), EDGE);
  });
  function anim(t) {
    const ph = t / 48 * TAU;
    blit(house);
    // 暖簾
    for (let i = 0; i < 3; i++) {
      const x = 39 + i * 11, sw = Math.sin(ph + i * 1.2) * 1.6;
      part(() => poly([[x, 110], [x + 10, 110], [x + 10 + sw, 126], [x + sw, 126]], (a, b) => pick(R_NAVY, 0.6 - (a - x) / 30 + Math.sin((a - x - sw * (b - 110) / 16) * 0.7) * 0.14, a, b)), C("#060a20"));
    }
    ring(55 + Math.sin(ph + 1.2), 118, 5.5, 5.5, 3.8, 3.8, PL[8]);
    line(36, 109, 74, 109, WD[6], 2);
    // 杉玉
    const sw = Math.sin(ph) * 3.2;
    const cx = 116 + sw, cy = 93;
    line(116, 80, cx, cy - 12, SG[2], 2);
    part(() => {
      const p = [];
      for (let i = 0; i < 56; i++) {
        const a = i / 56 * TAU, r = i % 2 ? 13.6 : 15.4;
        p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      poly(p, (x, y) => {
        const u = x - cx, v = y - cy;
        const n = noise(u * 0.8 + 30, v * 0.5 + 30) - 0.5;
        return pick(SG, 0.56 - (u + v) / 38 + n * 0.6 + (hash(u | 0, v | 0) > 0.88 ? 0.2 : 0), x, y);
      });
    }, [C("#1c1804"), C("#4c4010")]);
    rr(cx - 3, cy - 15, 7, 4, 1, C("#f4f0e4"));
    blit(barrel);
    // 白壁を渡る光
    const s = mod(t * 6, 288);
    for (let y = 40; y < 98; y++) for (let k = 0; k < 7; k++) {
      const x = s - y * 0.6 + k + 20;
      if (x < 28 || x > 136) continue;
      const at = y * N + (x | 0), i = PL.indexOf(cur[at]);
      if (i >= 4) cur[at] = PL[8];
    }
    // 舞う小さな木の葉
    for (let i = 0; i < 4; i++) {
      const k = mod(t / 48 + i / 4, 1);
      const x = 12 + k * 30 + Math.sin(k * TAU * 2) * 4 + i * 2, y = 74 + k * 66;
      part(() => { px(x, y, SG[5]); px(x + 1, y, SG[7]); px(x + 1, y + 1, SG[5]); px(x + 2, y + 1, SG[4]); }, SG[1]);
    }
    twinkle(t, 6, 84, 12, 5, "#b8d0ff", "#283860");
    twinkle(t, 28, 36, 82, 6, "#b8d0ff", "#585c88");
  }
  const R_NAVY = R("#0a1238 #16286c #2c48a0 #5478c8", 7);

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return japanese_miso_kura_hi;
},
function(){
const ceramic_kintsugi_mask_hi = (() => {
  // 金継ぎの稲妻線が輝く白磁の戦仮面　12fps・48コマ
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

  const PC = R("#565678 #8488a8 #b4b8d0 #dce0ec #f4f4f4 #fffefa #ffffff", 13);
  const GD = R("#4a2404 #8c5206 #cc8a10 #f4be2c #ffe468 #fffac4", 9);
  const RD = R("#40040c #7c0c18 #bc1c24 #e84430 #ff8460", 7);
  const HL = R("#06040c #16101c #2c2030", 4);
  const EDGE = [C("#24182c"), C("#54486c")];
  const faceOutline = bez([82, 10], [128, 10], [142, 40], [138, 76]).concat(
    bez([138, 76], [134, 112], [110, 152], [82, 153]),
    bez([82, 153], [54, 152], [30, 112], [26, 76]),
    bez([26, 76], [22, 40], [36, 10], [82, 10]));
  const CRACKS = [
    [[36, 116], [50, 106], [47, 100], [62, 92], [58, 84], [72, 66], [68, 60], [82, 46], [80, 38], [94, 28], [91, 21], [101, 13]],
    [[62, 92], [52, 82], [40, 84], [30, 74]],
    [[82, 46], [96, 50], [102, 44], [118, 46], [134, 38]],
    [[94, 28], [108, 30], [116, 22]],
    [[50, 106], [58, 118], [54, 124], [64, 136]]
  ];
  const mask = bake(() => {
    // 房飾りの紐の付け根
    for (const s of [-1, 1]) part(() => ell(82 + s * 56, 66, 7, 8, sph(82 + s * 56, 66, 7, 9, GD)), EDGE);
    part(() => poly(faceOutline, (x, y) => {
      const u = (x - 82) / 58, v = (y - 78) / 74;
      let l = 0.83 - u * 0.2 - v * 0.14 - Math.pow(u * u + v * v, 3) * 0.3;
      // 頬と鼻と眼窩の起伏
      l -= 0.2 * Math.max(0, 1 - Math.hypot((x - 57) / 22, (y - 70) / 15));
      l -= 0.26 * Math.max(0, 1 - Math.hypot((x - 107) / 22, (y - 70) / 15));
      l += 0.14 * Math.max(0, 1 - Math.hypot((x - 50) / 17, (y - 94) / 12));
      if (x > 82 && x < 93 && y > 68 && y < 101) l -= 0.2 * (1 - Math.abs(x - 86) / 8) * ((y - 60) / 40);
      if (x > 74 && x <= 82 && y > 62 && y < 99) l += 0.1;
      if (u > 0.62 && u * u + v * v > 0.72) l += 0.12;
      return pick(PC, l, x, y, 0.9);
    }), EDGE);
    path(arcPts(68, 58, 34, 38, 3.5, 4.3, 24), 0xffffffff, 3);
    ell(108, 110, 4, 7, PC[11]);
    // 額の紅文様
    part(() => poly([[82, 16], [88, 30], [82, 46], [76, 30]], lin(76, 20, 88, 44, 0.85, 0.2, RD)), RD[0]);
    for (const s of [-1, 1]) {
      part(() => poly(bez([82 + s * 7, 36], [82 + s * 14, 20], [82 + s * 24, 24], [82 + s * 26, 16]).concat(bez([82 + s * 26, 16], [82 + s * 30, 30], [82 + s * 14, 34], [82 + s * 7, 36])), lin(82, 18, 82 + s * 26, 36, 0.3, 0.85, RD)), RD[0]);
      // 眉
      part(() => poly(bez([82 + s * 9, 57], [82 + s * 20, 44], [82 + s * 34, 45], [82 + s * 48, 50]).concat(bez([82 + s * 48, 50], [82 + s * 32, 51], [82 + s * 22, 52], [82 + s * 11, 62])), flat(0.5, HL)), C("#3c2c48"));
      // 目
      const eye = bez([82 + s * 12, 72], [82 + s * 20, 60], [82 + s * 36, 58], [82 + s * 45, 64]).concat(bez([82 + s * 45, 64], [82 + s * 38, 76], [82 + s * 22, 80], [82 + s * 12, 72]));
      part(() => poly(eye, flat(0.3, HL)), RD[2]);
      path(bez([82 + s * 11, 70], [82 + s * 20, 58], [82 + s * 36, 56], [82 + s * 50, 59]), RD[2], 2);
      path(bez([82 + s * 44, 66], [82 + s * 50, 70], [82 + s * 50, 78], [82 + s * 46, 86]), RD[3], 2);
      path(bez([82 + s * 14, 81], [82 + s * 24, 85], [82 + s * 34, 82], [82 + s * 40, 77]), PC[4]);
      // 頬の紅
      for (let k = 0; k < 3; k++) path(bez([82 + s * (28 + k * 6), 92 + k * 3], [82 + s * (32 + k * 6), 100 + k * 2], [82 + s * (32 + k * 5), 106 + k], [82 + s * (27 + k * 5), 114 - k]), RD[4 - k], 2);
    }
    // 鼻と唇
    path(bez([74, 100], [76, 106], [80, 103], [82, 105]), PC[2], 2);
    path(bez([82, 105], [84, 103], [88, 106], [90, 100]), PC[1], 2);
    ell(77, 101, 1.6, 1, PC[0]); ell(87, 101, 1.6, 1, PC[0]);
    part(() => poly(bez([62, 122], [70, 118], [76, 112], [82, 118]).concat(bez([82, 118], [88, 112], [94, 118], [102, 122]), bez([102, 122], [92, 124], [72, 124], [62, 122])), lin(70, 114, 94, 124, 0.85, 0.4, RD)), RD[0]);
    part(() => poly(bez([64, 124], [76, 126], [88, 126], [100, 124]).concat(bez([100, 124], [92, 138], [72, 138], [64, 124])), sph(78, 128, 22, 12, RD)), RD[0]);
    path([[72, 129], [79, 130]], 0xffffffff, 2);
    // 金継ぎ
    for (const p of CRACKS) {
      path(p.map(q => [q[0] + 1, q[1] + 1]), PC[2], 3);
      path(p, GD[2], 3);
      path(p.map(q => [q[0] - 1, q[1] - 1]), GD[6]);
      path(p.map(q => [q[0] + 1, q[1] + 1]), GD[0]);
    }
    for (const [x, y] of [[62, 92], [82, 46], [50, 106], [94, 28]]) part(() => poly(starPts(x, y, 5, 2.6, 4, 0.4), GD[6]), GD[1]);
  });
  const PATHS = CRACKS.map(p => {
    const out = [];
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])));
      for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    return out;
  });
  const DELAY = [0, 9, 17, 25, 5];
  function tassel(s, t) {
    const sw = Math.sin(t / 48 * TAU + s) * 3;
    const x = 82 + s * 58, y = 70;
    const knot = [x + sw * 0.5, 100];
    path(bez([x - s * 3, y], [x + s * 6, y + 10], [knot[0], knot[1] - 14], knot), RD[2], 3);
    path(bez([x - s * 3 - 1, y], [x + s * 6 - 1, y + 10], [knot[0] - 1, knot[1] - 14], [knot[0] - 1, knot[1]]), RD[5]);
    part(() => ell(knot[0], knot[1] + 3, 5.5, 5.5, sph(knot[0], knot[1] + 3, 6, 6, GD)), EDGE);
    part(() => {
      const bx = knot[0], by = knot[1] + 8;
      poly([[bx - 4, by], [bx + 4, by], [bx + 8 + sw, by + 36], [bx + sw, by + 33], [bx - 8 + sw, by + 36]], (a, b) => {
        const q = (a - bx - sw * (b - by) / 36) / (4 + (b - by) / 7);
        return pick(RD, 0.6 - q * 0.3 + Math.sin(q * 11) * 0.16, a, b);
      });
    }, [C("#2c0408"), C("#64101c")]);
    rr(knot[0] - 5, knot[1] + 8, 11, 3, 1, GD[5]);
  }
  function anim(t) {
    tassel(-1, t);
    tassel(1, t);
    blit(mask);
    // 継ぎ目を駆ける光
    for (let j = 0; j < PATHS.length; j++) {
      const p = PATHS[j], k = mod(t - DELAY[j], 48);
      if (k >= 26) continue;
      const head = Math.floor(k / 24 * p.length);
      for (let i = Math.max(0, head - 16); i <= Math.min(p.length - 1, head); i++) {
        const [x, y] = p[i], d = head - i;
        const c = d < 6 ? 0xffffffff : d < 11 ? GD[8] : GD[6];
        px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x - 1, y, GD[7]); px(x, y - 1, GD[7]);
      }
      if (head < p.length) spark(p[head][0], p[head][1], 6, "#ffd040");
    }
    // 目の奥の灯
    const glow = 0.5 + 0.5 * Math.sin(t / 48 * TAU * 2);
    for (const s of [-1, 1]) {
      const x = 82 + s * 27, y = 69;
      ell(x, y, 2.5 + glow, 2, GD[4]);
      px(x - 1, y - 1, 0xffffffff); px(x, y - 1, GD[8]);
    }
    twinkle(t, 12, 44, 36, 7, "#b8c8ff", "#505890");
    twinkle(t, 36, 114, 90, 6, "#ffd040");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_kintsugi_mask_hi;
}
]);
