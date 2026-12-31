window.pixelBatch("8251-hi",[
function(){
const moroccan_pierced_lantern_hi = (() => {
  // 透かし星穴から光が漏れる真鍮灯籠　12fps・48コマ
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

  const BR = R("#3b1508 #6c2e0c #a35712 #d48c1c #f2bc34 #ffdf6e #fff6c4", 11);
  const EDGE = [C("#2e1008"), C("#7a3a10")];
  const tex = hammer(4, 0.07);
  // 打ち出しの点列
  function beads(x0, y0, x1, y1, step) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      px(x, y, BR[9]); px(x + 1, y, BR[5]); px(x, y + 1, BR[5]); px(x + 1, y + 1, BR[1]);
    }
  }
  const lamp = bake(() => {
    // 吊り輪と鎖
    part(() => ring(82, 14, 7, 7, 4, 4, sph(82, 14, 8, 8, BR)), EDGE);
    part(() => ring(82, 24, 3.6, 7, 1.4, 4.4, cylV(78, 86, BR)), EDGE);
    part(() => rr(81, 28, 3, 9, 1, cylV(81, 84, BR)), EDGE);
    // 玉ねぎ形の天蓋
    const dome = bez([82, 34], [84, 48], [112, 44], [112, 62]).concat([[52, 62]], bez([52, 62], [52, 44], [80, 48], [82, 34]));
    part(() => poly(dome, sph(82, 58, 34, 28, BR, tex)), EDGE);
    for (const k of [-1, -0.5, 0, 0.5, 1]) {
      const p = bez([82, 36], [82 + k * 8, 46], [82 + k * 30, 46], [82 + k * 28, 61]);
      path(p, k < 0.2 ? BR[9] : BR[2]);
      path(p.map(q => [q[0] + 1, q[1]]), k < 0.2 ? BR[3] : BR[6]);
    }
    part(() => ell(82, 35, 4, 3, sph(82, 35, 4, 3, BR)), EDGE);
    // 胴（六角柱の3面）
    part(() => poly([[42, 66], [62, 70], [62, 116], [42, 110]], lin(42, 66, 62, 116, 0.66, 0.42, BR, tex)), EDGE);
    part(() => poly([[63, 70], [101, 70], [101, 116], [63, 116]], cylV(46, 128, BR, tex)), EDGE);
    part(() => poly([[102, 70], [122, 66], [122, 110], [102, 116]], lin(102, 70, 122, 112, 0.36, 0.2, BR, tex)), EDGE);
    beads(46, 71, 46, 107, 6); beads(59, 74, 59, 111, 6);
    beads(66, 73, 98, 73, 5); beads(66, 112, 98, 112, 5);
    beads(105, 74, 105, 111, 6); beads(118, 71, 118, 106, 6);
    // 上下の帯
    part(() => poly([[39, 61], [62, 65], [102, 65], [125, 61], [125, 66], [102, 71], [62, 71], [39, 66]], cylV(36, 130, BR)), EDGE);
    part(() => poly([[39, 110], [62, 115], [102, 115], [125, 110], [125, 117], [102, 122], [62, 122], [39, 117]], cylV(36, 130, BR)), EDGE);
    beads(64, 68, 100, 68, 4); beads(64, 118, 100, 118, 4);
    // 底の透かし裾と飾り玉
    part(() => poly([[48, 121], [116, 121], [108, 128], [96, 134], [68, 134], [56, 128]], cylV(44, 122, BR, tex)), EDGE);
    for (let x = 62; x <= 100; x += 9) part(() => poly(starPts(x, 127, 3.5, 1.6, 4), C("#ffb02a")), C("#4a1c08"));
    part(() => rr(72, 135, 21, 5, 2, cylV(70, 94, BR)), EDGE);
    part(() => ell(82, 144, 6, 5, sph(82, 144, 6, 5, BR)), EDGE);
    part(() => poly([[79, 147], [85, 147], [82, 152]], cylV(78, 86, BR)), EDGE);
  });
  const HOLES = [
    [82, 93, 14, 8, 0], [70, 80, 4.5, 4, 1], [94, 80, 4.5, 4, 2], [70, 106, 4.5, 4, 3], [94, 106, 4.5, 4, 4],
    [52, 89, 6, 6, 5], [52, 76, 2.8, 4, 6], [52, 103, 2.8, 4, 7], [112, 89, 6, 6, 8], [112, 76, 2.8, 4, 9], [112, 103, 2.8, 4, 10],
    [70, 93, 2.5, 4, 11], [94, 93, 2.5, 4, 12], [82, 77, 3, 4, 13], [82, 109, 3, 4, 14]
  ];
  const GL = R("#e0600c #ff9a1c #ffc836 #ffe978 #fffbe0", 8);
  function anim(t) {
    const sway = Math.sin(t / 48 * TAU) * 5;
    const sk = y => sway * (y - 12) / 140;
    const cx = 82 + Math.round(sk(93));
    // 放射する光
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.2;
      if (Math.sin(a) < -0.8) continue;
      const k = mod(t / 24 + i * 0.37, 1), long = i % 2 === 0;
      const r0 = 45 + k * 10, r1 = Math.min(65, r0 + (long ? 16 : 8) * (1 - k * 0.6));
      for (let r = r0; r <= r1; r++) {
        const x = cx + Math.cos(a) * r, y = 93 + Math.sin(a) * r * 0.86;
        const c = r < r0 + 3 ? C("#ffc62e") : r > r1 - 4 ? C("#f28a1a") : C("#ffb020");
        if (r > r1 - 4 && ((r | 0) & 1)) continue;
        px(x, y, c);
        if (long && r < r1 - 5) px(x, y + 1, C("#ffd85c"));
      }
    }
    blit(lamp, 0, 0, sk);
    for (const [x, y, r, n, id] of HOLES) {
      const x2 = x + Math.round(sk(y));
      const beat = 0.5 + 0.5 * Math.sin(t / 24 * TAU + id * 2.3);
      const glow = (a, b) => pick(GL, 1.05 - Math.hypot(a - x2, b - y) / (r * (1 + beat * 0.5)) * 0.8, a, b);
      part(() => poly(starPts(x2, y, r, r * (n > 4 ? 0.55 : 0.42), n), glow), [C("#3a1206"), C("#5c2208")]);
      px(x2, y, 0xffffffff);
      if (r > 5) ell(x2, y, 2 + beat * 1.5, 2 + beat * 1.5, C("#fffdf0"));
    }
    twinkle(t, 2, cx - 24, 84, 6, "#ffc020");
    twinkle(t, 18, cx + 22, 102, 7, "#ffc020");
    twinkle(t, 33, cx + 2, 93, 9, "#ffc020");
    twinkle(t, 10, cx + 46, 66, 5, "#ffa818");
    twinkle(t, 40, cx - 48, 116, 5, "#ffa818");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moroccan_pierced_lantern_hi;
},
function(){
const raw_pearl_button_blanks_hi = (() => {
  // 丸くくり抜かれた真珠貝のボタン原板　12fps・48コマ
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

  // 真珠層は画素ごとの位相と明度を先に作り、毎フレームは色を回すだけ
  const HUES = ["#f7d9ec", "#e6dcfa", "#d3e6fb", "#cdf1ee", "#d9f6dc", "#f6f3d2", "#fbe4cf", "#f9d7da"];
  const NAC = [0.7, 0.8, 0.9, 1.0, 1.1].map(k => {
    const base = R(HUES.concat(HUES[0]).join(" "), 49).slice(0, 48);
    return base.map(c => {
      let o = 0xff000000;
      for (let b = 0; b < 24; b += 8) {
        let v = (c >>> b) & 255;
        v = k <= 1 ? v * k + (b === 16 ? 26 : 8) * (1 - k) : v + (255 - v) * (k - 1) * 8;
        o |= Math.min(255, Math.round(v)) << b;
      }
      return o >>> 0;
    });
  });
  const nacre = [];
  function pearl(phase, light) {
    return (x, y) => {
      const l = clamp(Math.floor(light(x, y) * 5 + BAY[((y & 3) << 2) | (x & 3)]), 0, 4);
      nacre.push(y * N + x, mod(Math.floor(phase(x, y)), 48), l);
      return NAC[l][0];
    };
  }
  const CRUST = R("#3a2a30 #5e4a48 #8a7466 #b39c86 #d8c6ac #efe4d0", 9);
  const EDGE = [C("#3a2638"), C("#7c6478")];
  const HOLES = [[58, 50, 13], [90, 40, 11], [52, 82, 11], [88, 68, 12]];
  const still = bake(() => {
    // 貝殻本体（外皮の縁）
    const shell = [];
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * TAU;
      const r = 1 + 0.045 * Math.sin(a * 7 + 1) + 0.03 * noise(i * 0.7, 3) + (Math.cos(a - 2.4) > 0.93 ? 0.09 : 0);
      shell.push([70 + Math.cos(a) * 58 * r, 70 + Math.sin(a) * 55 * r]);
    }
    part(() => poly(shell, (x, y) => {
      const d = Math.hypot(x - 42, y - 108);
      const ridge = Math.sin(d * 0.75 + noise(x * 0.09, y * 0.09) * 3);
      return pick(CRUST, 0.62 - (x - 70 + (y - 70)) / 260 + (ridge > 0.6 ? -0.2 : ridge < -0.7 ? 0.12 : 0) + speck(0.4, 0.2)(x, y), x, y);
    }), EDGE);
    // 内側の真珠層
    const inner = pearl(
      (x, y) => (x * 0.55 + y * 0.35 + noise(x * 0.045, y * 0.045) * 30),
      (x, y) => {
        const d = Math.hypot(x - 40, y - 110);
        const band = Math.sin(d * 0.33 + noise(x * 0.06, y * 0.06) * 4);
        const u = (x - 72) / 52, v = (y - 68) / 49;
        return 0.66 - (u * u + v * v) * 0.22 - (u + v) * 0.16 + band * 0.1 + (Math.hypot(x - 46, y - 44) < 20 ? 0.16 : 0);
      });
    part(() => ell(72, 68, 51, 48, inner), C("#8d7690"));
    // 抜き穴：内壁の厚みと透けた中心
    for (const [x, y, r] of HOLES) {
      ell(x, y, r + 2.5, r + 2.5, C("#8a7690"));
      ell(x + 1, y + 1, r + 1, r + 1, C("#fdf8ff"));
      ell(x, y, r, r, C("#6a5670"));
      ell(x + 1, y + 2, r - 2, r - 2.4, sph(x + 4, y + 5, r + 2, r + 2, CRUST));
      const hole = [];
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.hypot(i - 2, j - 3) <= r - 3.4 && Math.hypot(i, j) <= r - 1) cur[(y + j) * N + x + i] = 0;
      }
    }
    // ボタン原板（厚み付きの円盤）
    const DISCS = [[112, 88, 22, 19], [134, 122, 17, 15], [96, 126, 23, 20], [58, 134, 18, 15], [30, 122, 13, 11]];
    DISCS.forEach(([x, y, rx, ry], i) => {
      part(() => {
        ell(x, y + 6, rx, ry, cylV(x - rx, x + rx, CRUST, speck(0.5, 0.14)));
        for (let k = 1; k < 6; k++) ell(x, y + k, rx, ry, cylV(x - rx, x + rx, CRUST, speck(0.5, 0.14)));
      }, EDGE);
      part(() => ell(x, y, rx, ry, pearl(
        (a, b) => (a - x) * 1.1 + (b - y) * 0.9 + i * 11 + noise(a * 0.11, b * 0.11) * 16,
        (a, b) => {
          const u = (a - x) / rx, v = (b - y) / ry, d = Math.hypot(u, v);
          return 0.7 - (u + v) * 0.2 - (d > 0.78 ? (u + v > 0 ? 0.22 : -0.14) : 0) + (Math.abs(d - 0.55) < 0.06 ? -0.13 : 0);
        })), C("#8d7690"));
      path(arcPts(x, y, rx * 0.68, ry * 0.68, 3.5, 4.6, 10), 0xffffffff);
      ell(x - rx * 0.36, y - ry * 0.4, 2.4, 1.6, 0xffffffff);
    });
  });
  // 穴や上の部品で隠れた真珠画素は対象から外す
  const live = [];
  {
    const seen = new Int32Array(N * N);
    for (let k = 0; k < still.at.length; k++) seen[still.at[k]] = still.col[k] | 1;
    const last = new Map();
    for (let k = 0; k < nacre.length; k += 3) last.set(nacre[k], k);
    for (const [at, k] of last) if ((seen[at] >>> 0) === ((NAC[nacre[k + 2]][0] | 1) >>> 0)) live.push(at, nacre[k + 1], nacre[k + 2]);
  }
  function anim(t) {
    blit(still);
    for (let k = 0; k < live.length; k += 3) {
      const at = live[k], x = at % N, y = (at / N) | 0;
      // 斜めに流れる光の帯
      const sweep = mod(x + y - t * 7, 336);
      const l = live[k + 2] + (sweep < 16 ? 1 : 0);
      cur[at] = NAC[l > 4 ? 4 : l][(live[k + 1] + t) % 48];
    }
    twinkle(t, 0, 44, 30, 8, "#c9a8f0", "#6a4a90");
    twinkle(t, 14, 120, 80, 7, "#9ad8f0", "#40608c");
    twinkle(t, 27, 88, 118, 6, "#f0b8d0", "#8c4a70");
    twinkle(t, 38, 118, 42, 6, "#b0e8d0", "#3c7a70");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_pearl_button_blanks_hi;
},
function(){
const tibetan_singing_bowl_hi = (() => {
  // 木棒で縁を撫でて響かせる黄金チベット鉢　12fps・48コマ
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

  const GD = R("#32120a #62300a #93560c #c28416 #e6b02c #fbd85c #fff2b4", 11);
  const RED = R("#3c0a14 #6e1220 #a31e28 #d0392e #ef6a46 #ffa478", 9);
  const WD = R("#2e140c #562614 #83431e #b0682c #d69448 #f0c078", 9);
  const EDGE = [C("#2a0e08"), C("#6a3208")];
  const CX = 80, CY = 80, RX = 56, RY = 19;
  const bowl = bake(() => {
    // 座布団の輪
    part(() => ell(CX, 137, 50, 14, sph(CX, 132, 54, 19, RED, weave(0.05))), [C("#2e0810"), C("#5c101c")]);
    for (let a = 0.25; a < 2.95; a += 0.19) {
      const x = CX + Math.cos(a) * 44, y = 138 + Math.sin(a) * 10;
      path([[x - 2, y - 2], [x, y], [x + 2, y - 2]], GD[7]);
    }
    for (const s of [-1, 1]) {
      part(() => taper([[CX + s * 46, 140], [CX + s * 56, 146], [CX + s * 58, 152]], 2.5, 1, RED[5]), C("#3c0a14"));
      part(() => ell(CX + s * 46, 140, 4, 4, sph(CX + s * 46, 140, 4, 4, GD)), EDGE);
    }
    // 胴
    const body = bez([CX - RX, CY], [CX - RX, CY + 44], [CX - 30, CY + 57], [CX, CY + 57])
      .concat(bez([CX, CY + 57], [CX + 30, CY + 57], [CX + RX, CY + 44], [CX + RX, CY]), arcPts(CX, CY, RX, RY, 0, Math.PI, 30));
    const dimple = hammer(7, 0.11);
    part(() => poly(body, (x, y) => {
      const u = clamp((x - CX) / RX, -1, 1), v = (y - CY) / 57;
      let l = 0.12 + 0.75 * Math.max(0, -0.55 * u - 0.25 * v + 0.7 * Math.sqrt(1 - u * u));
      if (u > 0.82) l += 0.18;
      if (Math.abs(u + 0.5) < 0.07) l += 0.22;
      if (v > 0.8) l -= (v - 0.8) * 1.2;
      return pick(GD, l + dimple(x, y), x, y);
    }), EDGE);
    // 胴の刻線と文様帯
    for (const [off, c] of [[14, 1], [16, 8], [27, 1], [29, 8]]) {
      path(arcPts(CX, CY + off, RX * (off < 20 ? 0.975 : 0.91), RY, 0.12, Math.PI - 0.12, 40), GD[c]);
    }
    for (let i = 1; i < 12; i++) {
      const a = i / 12 * Math.PI, x = CX - Math.cos(a) * RX * 0.93, y = CY + 22 + Math.sin(a) * RY;
      part(() => poly(starPts(x, y, 3.4, 1.4, 4), GD[i < 6 ? 9 : 6]), GD[1]);
    }
    // 縁と内側
    part(() => ell(CX, CY, RX + 1, RY + 1, lin(CX - RX, CY - RY, CX + RX, CY + RY, 0.95, 0.45, GD)), EDGE);
    ell(CX, CY + 1, RX - 5, RY - 4, C("#5c2c0a"));
    ell(CX, CY + 2, RX - 7, RY - 5, (x, y) => {
      const u = (x - CX) / (RX - 7), v = (y - CY - 2) / (RY - 5);
      return pick(GD, 0.34 + u * 0.3 + v * 0.34 + hammer(5, 0.1)(x, y) - (v < -0.55 ? 0.12 : 0), x, y);
    });
    path(arcPts(CX, CY + 4, RX - 18, RY - 9, 0.3, 1.5, 16), GD[9]);
    path(arcPts(CX, CY, RX - 2, RY - 2, 3.3, 4.6, 24), 0xffffffff);
    path(arcPts(CX, CY, RX - 1, RY - 1, 0.25, 1.2, 20), GD[9]);
  });
  function mallet(x, y, lean) {
    const tip = [x, y + 9], top = [x + lean, y - 42];
    const at = k => [tip[0] + (top[0] - tip[0]) * k, tip[1] + (top[1] - tip[1]) * k];
    part(() => taper([at(0.36), at(1)], 4.6, 3.6, (a, b) => {
      const s = (a - tip[0]) - (top[0] - tip[0]) * (tip[1] - b) / (tip[1] - top[1]);
      return pick(WD, 0.55 - s * 0.11 + grain(1.57, 0.9, 0.1)(a, b), a, b);
    }), EDGE);
    part(() => ell(top[0], top[1], 4.6, 3.8, sph(top[0], top[1], 4.6, 3.8, WD)), EDGE);
    part(() => taper([at(0), at(0.38)], 7, 6.4, (a, b) => {
      const s = (a - tip[0]) - (top[0] - tip[0]) * (tip[1] - b) / (tip[1] - top[1]);
      return pick(RED, 0.56 - s * 0.075 + weave(0.07)(a, b), a, b);
    }), [C("#2e0810"), C("#5c101c")]);
    for (const k of [0.3, 0.37]) {
      const q = at(k);
      path([[q[0] - 6, q[1]], [q[0], q[1] + 2], [q[0] + 6, q[1]]], GD[8], 2);
    }
  }
  function halo(t) {
    for (let i = 0; i < 4; i++) {
      const k = mod(t / 24 + i / 4, 1);
      const y = CY - 8 - k * 48, rx = 24 + k * 36, ry = 6 + k * 5;
      for (let a = 0; a < TAU; a += 1 / rx) {
        const seg = mod(a * 7 + i * 2 + k * 6, TAU);
        if (seg > 5.5 - k * 2.6) continue;
        const x = CX + Math.cos(a) * rx, yy = y + Math.sin(a) * ry + Math.sin(a * 6 + t / 48 * TAU * 2) * 1.2;
        px(x, yy, C(k < 0.35 ? "#d9901c" : k < 0.7 ? "#eeb030" : "#f6c850"));
        if (k < 0.6) px(x, yy + 1, C("#ffe27a"));
      }
    }
  }
  function anim(t) {
    const a = t / 48 * TAU + 0.5, c = Math.cos(a), s = Math.sin(a);
    const x = CX + c * (RX + 3), y = CY + s * (RY + 2);
    halo(t);
    if (s < 0) mallet(x, y, c * 4 + 2);
    blit(bowl);
    if (s >= 0) mallet(x, y, c * 4 + 2);
    // 木棒が触れる点の響き
    spark(x, y + (s < 0 ? -1 : 1), 4 + (t % 6 < 3 ? 1 : 0), "#ffcc30");
    for (let i = 1; i < 6; i++) {
      const b = a - i * 0.17;
      px(CX + Math.cos(b) * (RX - 1), CY + Math.sin(b) * (RY - 1), 0xffffffff);
      px(CX + Math.cos(b) * (RX - 1) + 1, CY + Math.sin(b) * (RY - 1), C("#fff2b4"));
    }
    twinkle(t, 6, 34, 104, 7);
    twinkle(t, 30, 118, 112, 6);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tibetan_singing_bowl_hi;
},
function(){
const double_oil_vinegar_cruet_hi = (() => {
  // 酢と油を一つに収める二重ガラス瓶　12fps・48コマ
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

  const GLS = R("#6d88a8 #96b4cc #bcd6e6 #daecf4 #f0f9fc #ffffff", 9);
  const OIL = R("#6e4a04 #a27608 #cda412 #eaca22 #f8e24a #fff292", 10);
  const VIN = R("#120408 #2a0a12 #48121a #6e2024 #9a3a30 #c8684a", 9);
  const CORK = R("#4a2a18 #7a4a28 #a86e3a #cf9a58 #e8c084 #f8ddaa", 9);
  const EDGE = [C("#2c3450"), C("#56708e")];
  const CX = 82, CY = 100, R0 = 51;
  const glass = bake(() => {
    // 二本の首
    for (const s of [-1, 1]) {
      const pts = [[CX + s * 10, 62], [CX + s * 22, 40], [CX + s * 25, 33]];
      part(() => taper(pts, 11, 8, (x, y) => pick(GLS, 0.62 - (x - CX - s * 17) * s * 0.01 - (x - CX - s * 17) * 0.028, x, y)), EDGE);
      path(pts.map(q => [q[0] - 4, q[1]]), 0xffffffff, 2);
    }
    part(() => ell(CX, CY, R0, R0 - 3, (x, y) => {
      const u = (x - CX) / R0, v = (y - CY) / (R0 - 3), d = Math.hypot(u, v);
      return pick(GLS, 0.84 - u * 0.14 - v * 0.12 - (d > 0.88 ? 0.34 : 0) + (d > 0.93 && u + v > 0.4 ? 0.3 : 0), x, y);
    }), EDGE);
    for (const s of [-1, 1]) {
      part(() => ell(CX + s * 25, 33, 11, 4, cylV(CX + s * 25 - 11, CX + s * 25 + 11, GLS)), EDGE);
      ell(CX + s * 25, 32, 7, 2, C("#7c97b4"));
    }
    // 台座
    part(() => ell(CX, 146, 30, 5, lin(52, 142, 112, 151, 0.85, 0.25, GLS)), EDGE);
  });
  const coil = [];
  for (let i = 0; i <= 90; i++) {
    const a = i / 90 * TAU * 1.75 + 2.4, r = 5 + 20 * i / 90;
    coil.push([CX + 4 + Math.cos(a) * r, CY + 9 + Math.sin(a) * r * 0.86]);
  }
  function cork(s, dy, tilt) {
    const x = CX + s * 26, y = 25 + dy;
    part(() => poly(rot([[x - 7, y - 10], [x + 7, y - 10], [x + 5.5, y + 8], [x - 5.5, y + 8]], x, y, s * 0.38 + tilt),
      cylV(x - 8, x + 8, CORK, speck(0.55, 0.3))), [C("#2e1a10"), C("#6a4020")]);
    part(() => poly(rot([[x - 7, y - 11], [x + 7, y - 11], [x + 6.5, y - 7], [x - 6.5, y - 7]], x, y, s * 0.38 + tilt), CORK[7]), C("#6a4020"));
  }
  function anim(t) {
    const ph = t / 48 * TAU;
    cork(-1, Math.round(Math.sin(ph) * 2), Math.sin(ph) * 0.07);
    cork(1, Math.round(Math.sin(ph + 2.2) * 2), Math.sin(ph + 2.2) * 0.07);
    blit(glass);
    // 外側の油
    const surf = x => CY - 9 + Math.sin(x * 0.085 + ph) * 2.6 + Math.sin(x * 0.17 - ph * 2) * 1.1;
    for (let y = CY - 15; y <= CY + R0 - 8; y++) {
      for (let x = CX - R0 + 6; x <= CX + R0 - 6; x++) {
        const u = (x - CX) / (R0 - 5), v = (y - CY) / (R0 - 8), d = u * u + v * v, top = surf(x);
        if (d > 1 || y < top) continue;
        let l = 0.62 - u * 0.2 - v * 0.14 - (d > 0.8 ? 0.2 : 0) + (d > 0.86 && u > 0.2 && v > 0 ? 0.36 : 0);
        l += Math.sin(x * 0.13 + y * 0.07 + Math.sin(y * 0.09 - ph) * 2) * 0.07;
        if (y < top + 2) l = 0.97; else if (y < top + 4) l -= 0.22;
        cur[y * N + x] = pick(OIL, l, x, y);
      }
    }
    // 内側の螺旋瓶
    part(() => {
      taper([[CX - 6, 40], [CX - 4, 62], [coil[90][0], coil[90][1]]], 4.5, 7.5, GLS[4]);
      taper(coil.slice().reverse(), 8, 6, GLS[4]);
    }, C("#41587a"));
    const lv = 66 + Math.sin(ph + 1) * 2;
    const vin = (x, y) => y < lv ? GLS[6] : y < lv + 2 ? VIN[7] : pick(VIN, 0.42 + Math.sin((x - y) * 0.11 + ph) * 0.18 - (x - CX) * 0.006, x, y);
    taper([[CX - 4, 60], [coil[90][0], coil[90][1]]], 2.4, 4.8, vin);
    taper(coil.slice().reverse(), 5.2, 4, vin);
    for (let i = 4; i < 88; i++) if (mod(i - t, 24) < 7) px(coil[i][0] - 2, coil[i][1] - 3, VIN[8]);
    path([[CX - 9, 42], [CX - 7, 60]], 0xffffffff);
    // 油の中の気泡
    for (let i = 0; i < 9; i++) {
      const k = mod(t / 48 + i * 0.113, 1);
      const x = CX + [-36, -28, 34, 40, -40, 26, -18, 38, -32][i] + Math.sin(k * TAU * 2 + i) * 2;
      const y = 141 - k * 46;
      if (Math.hypot((x - CX) / (R0 - 9), (y - CY) / (R0 - 11)) < 0.96 && y > surf(x) + 4) {
        const r = i % 3 ? 1.6 : 2.6;
        ell(x, y, r, r, OIL[8]); px(x - 1, y - 1, 0xffffffff);
      }
    }
    // ガラスの映り込み
    path(arcPts(CX, CY, R0 - 7, R0 - 10, 3.25, 4.15, 24), 0xffffffff, 3);
    path(arcPts(CX, CY, R0 - 7, R0 - 10, 2.75, 3.05, 8), 0xffffffff, 2);
    path(arcPts(CX, CY, R0 - 5, R0 - 8, 0.45, 1.05, 16), C("#fff6c0"), 2);
    ell(CX - 26, CY - 30, 4, 3, 0xffffffff);
    twinkle(t, 4, CX - 30, CY + 14, 7);
    twinkle(t, 28, CX + 34, CY - 22, 7, "#9ad0f8", "#305880");
    twinkle(t, 40, CX + 20, CY + 34, 5);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return double_oil_vinegar_cruet_hi;
},
function(){
const fx_autumn_leaf_spiral_hi = (() => {
  // 紅葉と銀杏が螺旋に舞う秋風エフェクト　12fps・48コマ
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

  const MAPLE = R("#4c0a14 #8a1418 #c02a1a #e44a1c #fa7a28 #ffae48", 9);
  const RUST = R("#541004 #92290a #cc4a0c #ee7214 #ffa02c #ffcc5c", 9);
  const GINKGO = R("#6c4204 #a87008 #dca412 #f8cc24 #ffe658 #fff6a4", 9);
  // カエデの輪郭（軸は下向き、半径1）
  const M = [[0, -1], [0.13, -0.66], [0.32, -0.76], [0.28, -0.38], [0.66, -0.66], [0.64, -0.48], [0.96, -0.4], [0.72, -0.14], [0.86, 0.04],
    [0.4, 0.14], [0.54, 0.42], [0.14, 0.32], [0.04, 0.48], [-0.04, 0.48], [-0.14, 0.32], [-0.54, 0.42], [-0.4, 0.14], [-0.86, 0.04],
    [-0.72, -0.14], [-0.96, -0.4], [-0.64, -0.48], [-0.66, -0.66], [-0.28, -0.38], [-0.32, -0.76], [-0.13, -0.66]];
  const G = [[0.05, 0.5], [-0.3, 0.2], [-0.92, -0.2], [-0.8, -0.56], [-0.56, -0.76], [-0.34, -0.66], [-0.22, -0.84], [-0.08, -0.8],
    [0, -0.42], [0.08, -0.8], [0.3, -0.88], [0.56, -0.74], [0.82, -0.54], [0.92, -0.2], [0.3, 0.2]];
  function leaf(x, y, r, ang, flip, kind) {
    const ramp = kind === 2 ? GINKGO : kind ? RUST : MAPLE;
    const sx = Math.abs(flip) < 0.22 ? (flip < 0 ? -0.22 : 0.22) : flip;
    const c = Math.cos(ang), s = Math.sin(ang);
    const map = (u, v) => [x + (u * sx * c - v * s) * r, y + (u * sx * s + v * c) * r];
    const back = flip < 0;
    const fill = (a, b) => {
      const dx = (a - x) / r, dy = (b - y) / r, u = dx * c + dy * s, v = -dx * s + dy * c;
      let l = 0.6 - dx * 0.22 - dy * 0.24 + (noise(u * 5 + kind * 9, v * 5) - 0.5) * 0.24;
      if (kind === 2) l += Math.sin(Math.atan2(u, 0.62 - v) * 30) > 0.5 ? -0.1 : 0.04;
      else if (u * sx < 0) l += 0.07;
      return pick(ramp, back ? l - 0.16 : l, a, b);
    };
    part(() => poly((kind === 2 ? G : M).map(p => map(p[0], p[1])), fill), [ramp[0], ramp[1]]);
    const vein = ramp[back ? 5 : 7];
    if (kind === 2) {
      for (const [u, v] of [[-0.6, -0.42], [-0.28, -0.62], [0.28, -0.62], [0.6, -0.42]]) path([map(0, 0.36), map(u * 0.5, v * 0.45), map(u, v)], vein);
    } else {
      for (const [u, v] of [[0, -0.82], [0.72, -0.38], [-0.72, -0.38], [0.38, 0.28], [-0.38, 0.28]]) {
        path([map(0, 0.14), map(u, v)], vein);
        if (r > 15 && v < 0) path([map(u * 0.5, 0.14 + (v - 0.14) * 0.5), map(u * 0.5, 0.14 + (v - 0.14) * 0.82)], vein);
      }
    }
    path([map(0, 0.3), map(0.04, 0.72), map(0.16, 0.94)], ramp[1], r > 14 ? 2 : 1);
  }
  const AX = 82;
  function wind(t, front) {
    for (let j = 0; j < 3; j++) {
      let prev = null;
      for (let i = 0; i <= 150; i++) {
        const q = i / 150, a = q * TAU * 1.9 + j * TAU / 3 + t / 48 * TAU;
        const rad = 58 - q * 24 + Math.sin(j * 4 + q * 6) * 3;
        const p = [AX + Math.cos(a) * rad, 134 - q * 104 + Math.sin(a) * rad * 0.26];
        const head = mod(q * 2 - t / 24 + j * 0.31, 1);
        if (prev && (Math.sin(a) > 0) === front && head > 0.38 && q > 0.02 && q < 0.98) {
          const c = C(head > 0.84 ? "#ffffff" : head > 0.62 ? "#bfe2f4" : "#8fc0e0");
          line(prev[0], prev[1], p[0], p[1], c);
          if (head > 0.66) line(prev[0], prev[1] + 1, p[0], p[1] + 1, C("#6fa4cc"));
        }
        prev = p;
      }
    }
  }
  const LEAVES = [];
  for (let i = 0; i < 9; i++) LEAVES.push({ q: i / 9, turn: [0, 2.3, 4.4, 0.9, 3.3, 5.5, 1.7, 3.9, 0.3][i], kind: [0, 2, 1, 0, 2, 0, 1, 2, 0][i] });
  function anim(t) {
    wind(t, false);
    const list = LEAVES.map((L, i) => {
      const q = mod(L.q + t / 48 / 3, 1);
      const a = L.turn + q * TAU * 1.5 + t / 48 * TAU;
      return { i, q, a, z: Math.sin(a), kind: L.kind };
    }).sort((p, q) => p.z - q.z);
    for (const p of list) {
      const rad = 46 - p.q * 14;
      const x = AX + Math.cos(p.a) * rad, y = 128 - p.q * 98 + p.z * 9;
      const grow = Math.min(1, Math.sin(p.q * Math.PI) * 2.4);
      const r = (21 + p.z * 5) * grow;
      if (r < 3) continue;
      const ang = Math.sin(t / 48 * TAU * 2 + p.i * 1.9) * 0.6 + Math.cos(p.a) * 0.5 + p.i * 0.35 - 0.9;
      const flip = Math.cos(t / 48 * TAU * (p.i % 2 ? 1 : 2) + p.i * 2.1) * 1.25;
      leaf(x, y, r, ang, clamp(flip, -1, 1), p.kind);
    }
    wind(t, true);
    // 中央に残る大きな二枚と舞い散る粒
    const bob = Math.sin(t / 48 * TAU) * 3;
    leaf(AX - 4, 90 + bob, 27, Math.sin(t / 48 * TAU) * 0.28 - 0.3, 0.82 + Math.sin(t / 48 * TAU * 2) * 0.18, 0);
    leaf(AX + 12, 58 - bob, 19, Math.cos(t / 48 * TAU) * 0.3 + 0.7, Math.cos(t / 48 * TAU + 1), 2);
    for (let i = 0; i < 12; i++) {
      const k = mod(t / 48 + i * 0.083, 1), a = i * 2.4 + k * TAU;
      if (k < 0.06 || k > 0.94) continue;
      const x = AX + Math.cos(a) * (62 - k * 20), y = 142 - k * 120;
      const col = i % 2 ? GINKGO : MAPLE;
      part(() => { px(x, y, col[5]); px(x + 1, y, col[7]); px(x + 1, y + 1, col[5]); if (i % 3 === 0) px(x + 2, y + 1, col[4]); }, col[1]);
    }
    twinkle(t, 6, 36, 38, 5);
    twinkle(t, 30, 130, 100, 5);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_autumn_leaf_spiral_hi;
},
function(){
const pottery_trimming_loop_hi = (() => {
  // ろくろの器底を削る輪刃のカンナ具　12fps・48コマ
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

  const WD = R("#2c1208 #55240e #833c16 #b05c22 #d68a3a #f2b866 #ffdc9a", 11);
  const ST = R("#252b40 #48546e #74849c #a4b4c6 #d2deea #ffffff", 9);
  const BRS = R("#4a2606 #8a5210 #c48a1c #ecbc3c #ffe47c #fff8cc", 9);
  const CLAY = R("#3a170c #62290f #8e421a #b8622c #d98a48 #f0b472", 9);
  const EDGE = [C("#241018"), C("#54301c")];
  // 斜めの道具軸（左下から右上）
  const A = [49, 105], B = [111, 45];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
  const at = (s, o = 0) => [A[0] + ux * s - uy * o, A[1] + uy * s + ux * o];
  const along = (x, y) => (x - A[0]) * ux + (y - A[1]) * uy;
  const across = (x, y) => -(x - A[0]) * uy + (y - A[1]) * ux;
  function body(s0, s1, w0, w1, ramp, tex) {
    const hw = s => w0 + (w1 - w0) * clamp((s - s0) / (s1 - s0)) + (ramp === WD ? Math.sin(clamp((s - s0) / (s1 - s0)) * Math.PI) * 3.5 : 0);
    const p = [];
    for (let i = 0; i <= 14; i++) { const s = s0 + (s1 - s0) * i / 14; p.push(at(s, hw(s))); }
    for (let i = 14; i >= 0; i--) { const s = s0 + (s1 - s0) * i / 14; p.push(at(s, -hw(s))); }
    part(() => poly(p, (x, y) => {
      const s = along(x, y), u = clamp(across(x, y) / hw(s), -1, 1);
      let l = 0.1 + 0.82 * Math.max(0, -0.6 * u + 0.72 * Math.sqrt(1 - u * u));
      if (u > 0.8) l += 0.16;
      return pick(ramp, l + tex(s, u, x, y), x, y);
    }), EDGE);
  }
  function loop(pts, clayTint) {
    part(() => {
      for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], ST[5], 5);
    }, EDGE);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      line(a[0] - 1, a[1] - 1, b[0] - 1, b[1] - 1, ST[8], 2);
      line(a[0] + 1, a[1] + 1, b[0] + 1, b[1] + 1, ST[2]);
    }
    if (clayTint) for (let i = 2; i < pts.length - 2; i += 2) px(pts[i][0], pts[i][1] + 2, CLAY[4]);
  }
  const tool = bake(() => {
    // 鋼の輪刃（上は丸、下は三角）
    loop(arcPts(B[0] + ux * 23, B[1] + uy * 23, 16, 13, 2.45, 2.45 + TAU * 0.98, 30).concat([at(L + 4, 2)]), false);
    loop([at(-2, 3), at(-17, 6), at(-28, 22), at(-38, -16), at(-17, -6), at(-2, -3)], true);
    body(12, L - 14, 8.5, 8.5, WD, (s, u) => {
      const g = Math.sin(u * 9 + noise(s * 0.05, u * 2) * 6);
      return (g > 0.75 ? -0.14 : g < -0.85 ? 0.08 : 0) + (noise(s * 0.08, u * 14) - 0.5) * 0.14 + (Math.abs(u + 0.45) < 0.1 && s > 24 && s < L - 26 ? 0.2 : 0);
    });
    for (const [s0, s1] of [[-2, 15], [L - 17, L + 3]]) {
      body(s0, s1, 8, 8, BRS, (s) => {
        const k = s - s0;
        return (Math.abs(k - 4) < 1 || Math.abs(k - 12) < 1 ? -0.28 : Math.abs(k - 6) < 1 ? 0.18 : 0) + (noise(s * 0.9, 1) - 0.5) * 0.08;
      });
    }
    // 柄の中央の滑り止め溝と焼き印
    for (const s of [34, 39, 44]) {
      line(...at(s, -11), ...at(s, 10), WD[2]);
      line(...at(s + 1, -11), ...at(s + 1, 10), WD[8]);
    }
    part(() => ell(...at(L * 0.66, -1), 3.6, 3.6, WD[2]), WD[1]);
    path([at(L * 0.66 - 2, -1), at(L * 0.66, -3), at(L * 0.66 + 2, -1), at(L * 0.66, 1), at(L * 0.66 - 2, -1)], WD[8]);
  });
  const crumbs = bake(() => {
    const rnd = i => hash(i, 7);
    for (let i = 0; i < 17; i++) {
      const x = 62 + i * 4.4 + rnd(i) * 5, y = 141 + rnd(i + 30) * 8 - Math.sin(i / 16 * Math.PI) * 4;
      const r = 2 + rnd(i + 60) * 3.4;
      part(() => ell(x, y, r * 1.3, r * 0.8, sph(x, y, r * 1.3, r, CLAY, speck(0.6, 0.3))), [CLAY[0], CLAY[2]]);
    }
  });
  // 削りリボン：帯の表裏を交互に見せながら巻く
  function ribbon(t) {
    const ph = t / 48 * TAU;
    const root = at(-30, 8);
    const pts = bez(root, [root[0] + 14, root[1] + 26], [70, 138], [96, 124], 24);
    const c = [110, 112];
    for (let i = 1; i <= 46; i++) {
      const q = i / 46, a = 2.33 - q * (TAU * 1.55 + Math.sin(ph) * 0.9);
      const r = 18.5 * (1 - q * 0.7);
      pts.push([c[0] + Math.cos(a) * r * 1.25 + q * 2, c[1] + Math.sin(a) * r + Math.sin(ph) * 1.5]);
    }
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const tw = Math.sin(i * 0.19 - ph * 2);
      const w = 2.6 + Math.abs(tw) * 3.6 * (1 - (i / pts.length) * 0.4);
      const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d * w, ny = dx / d * w;
      const tone = tw > 0 ? 5 : 3;
      if (i % 2 === 0 || d > 2) {
        part(() => {
          poly([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]],
            (x, y) => pick(CLAY, tone / 8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.25, x, y));
          ell(b[0], b[1], 2, 2, CLAY[tone]);
        }, 0);
      }
      line(a[0] + nx, a[1] + ny, b[0] + nx, b[1] + ny, CLAY[tw > 0 ? 8 : 6]);
      line(a[0] - nx, a[1] - ny, b[0] - nx, b[1] - ny, CLAY[0]);
      if (i % 6 === 0) line(a[0] + nx * 0.6, a[1] + ny * 0.6, a[0] - nx * 0.6, a[1] - ny * 0.6, CLAY[tone - 1]);
    }
  }
  function anim(t) {
    const nudge = Math.round(Math.sin(t / 48 * TAU) * 1.6);
    blit(crumbs);
    ribbon(t);
    blit(tool, nudge, -nudge);
    // 削りたての粉
    for (let i = 0; i < 7; i++) {
      const k = mod(t / 24 + i / 7, 1);
      const x = 30 + i * 2 + k * (10 + i * 3), y = 120 + k * k * 24 - k * 8;
      part(() => { px(x, y, CLAY[5]); px(x + 1, y, CLAY[6]); px(x, y + 1, CLAY[3]); if (i % 2) px(x + 1, y + 1, CLAY[4]); }, CLAY[0]);
    }
    const glint = mod(t, 48);
    if (glint < 20) spark(...at(glint * 4.6, -5), 4, "#ffe070");
    twinkle(t, 24, 138, 26, 7, "#a8d8ff", "#304878");
    twinkle(t, 36, 22, 136, 5, "#a8d8ff", "#304878");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pottery_trimming_loop_hi;
},
function(){
const manta_cephalic_fins_hi = (() => {
  // 渦巻くマンタの頭びれ一対　12fps・48コマ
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

  const NV = R("#070a20 #101838 #1c2c5c #2e4884 #4a6cac #74a0d4 #b0d6f4", 11);
  const WH = R("#5c6c98 #8c9cc0 #b8c8e0 #dce8f4 #f2f8fc #ffffff", 9);
  const MOUTH = R("#14040e #340c1e #5c1c34 #8c3448 #b85464", 7);
  const EDGE = [C("#0a0a1c"), C("#1c2850")];
  const head = bake(() => {
    const dome = bez([28, 126], [26, 82], [62, 90], [82, 90]).concat(
      bez([82, 90], [102, 90], [138, 82], [136, 126]),
      bez([136, 126], [134, 146], [110, 153], [82, 153]), bez([82, 153], [54, 153], [30, 146], [28, 126]));
    part(() => poly(dome, sph(82, 128, 60, 44, NV, speck(0.35, 0.12))), EDGE);
    // 白い腹側
    const belly = bez([36, 133], [50, 123], [68, 131], [82, 131]).concat(bez([82, 131], [96, 131], [114, 123], [128, 133]),
      bez([128, 133], [122, 147], [104, 151], [82, 151]), bez([82, 151], [60, 151], [42, 147], [36, 133]));
    part(() => poly(belly, sph(78, 126, 56, 34, WH)), C("#394878"));
    // 口
    part(() => poly(bez([52, 118], [66, 111], [98, 111], [112, 118]).concat(bez([112, 118], [104, 133], [60, 133], [52, 118])),
      lin(82, 114, 82, 130, 0.1, 0.62, MOUTH)), C("#0a0a1c"));
    path(bez([54, 117], [68, 113], [96, 113], [110, 117]), WH[3], 2);
    for (let x = 60; x <= 104; x += 4) px(x, 117, WH[5]);
    // 目
    for (const s of [-1, 1]) {
      const x = 82 + s * 43, y = 115;
      part(() => ell(x, y, 9, 10, sph(x, y, 10, 11, WH)), EDGE);
      part(() => ell(x + s, y + 1, 5.5, 6.5, sph(x, y, 9, 9, NV)), C("#05050e"));
      ell(x + s, y + 2, 3, 3.6, C("#05050e"));
      ell(x + s - 2, y - 2, 1.8, 1.8, 0xffffffff);
      px(x + s + 2, y + 4, WH[4]);
    }
    // えら筋と背の斑点
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++)
      path(bez([82 + s * (26 + k * 6), 136 + k * -1], [82 + s * (27 + k * 6), 140], [82 + s * (26 + k * 6), 144], [82 + s * (23 + k * 6), 147 - k]), WH[1]);
    for (const [x, y, r] of [[70, 98, 3], [94, 99, 3.6], [82, 104, 2], [58, 104, 2], [107, 103, 2.4], [86, 95, 1.6]])
      ell(x, y, r * 1.4, r, NV[8]);
  });
  // 曲率が先端へ向かって増える帯。curl が巻きの強さ
  function fin(s, curl) {
    const pts = [], M = 56;
    let x = 82 + s * 37, y = 98, a = -Math.PI / 2 + s * 0.3;
    for (let i = 0; i <= M; i++) {
      const q = i / M;
      pts.push([x, y, a, q]);
      const k = -s * (0.008 + Math.pow(q, 2.4) * 0.195 * curl) + s * 0.012 * (1 - q);
      a += k * 1.9;
      x += Math.cos(a) * 1.61;
      y += Math.sin(a) * 1.61;
    }
    const width = q => 12.5 * (1 - q * q * 0.74) + 0.5;
    const side = k => pts.map(p => [p[0] + Math.cos(p[2] + Math.PI / 2) * width(p[3]) * k, p[1] + Math.sin(p[2] + Math.PI / 2) * width(p[3]) * k]);
    const l = side(-1), r = side(1), inner = s > 0 ? l : r;
    part(() => {
      for (let i = 1; i <= M; i++) poly([l[i - 1], l[i], r[i], r[i - 1]], NV[5]);
      ell(pts[M][0], pts[M][1], 3.6, 3.6, NV[5]);
    }, EDGE);
    // 帯の断面に沿った陰影（内側は白い裏地）
    for (let i = 1; i <= M; i++) {
      for (let j = 0; j < 14; j++) {
        const u = j / 13 * 2 - 1, q = i / M;
        const off = (p, k) => [p[0] + Math.cos(p[2] + Math.PI / 2) * width(p[3]) * k, p[1] + Math.sin(p[2] + Math.PI / 2) * width(p[3]) * k];
        const white = u * s < -0.12;
        const z = Math.sqrt(Math.max(0, 1 - u * u * 0.8));
        const lit = 0.3 + z * 0.42 - u * 0.22 + (noise(i * 0.3, j * 1.7) - 0.5) * 0.12;
        const a0 = off(pts[i - 1], u), a1 = off(pts[i], u);
        const c = (xx, yy) => white ? pick(WH, lit + 0.12, xx, yy) : pick(NV, lit, xx, yy);
        line(a0[0], a0[1], a1[0], a1[1], c, 2);
      }
    }
    path(inner.slice(2, 40).map((p, i) => [p[0] * 0.8 + pts[i + 2][0] * 0.2, p[1] * 0.8 + pts[i + 2][1] * 0.2]), 0xffffffff);
    path(pts.slice(0, 46), NV[1]);
    for (let i = 6; i < 40; i += 6) {
      const p = pts[i], w = width(p[3]);
      const n = [Math.cos(p[2] + Math.PI / 2) * s, Math.sin(p[2] + Math.PI / 2) * s];
      line(p[0] - n[0] * w * 0.3, p[1] - n[1] * w * 0.3, p[0] - n[0] * w * 0.82, p[1] - n[1] * w * 0.82, WH[2]);
    }
  }
  function anim(t) {
    const ph = t / 48 * TAU;
    const curl = 0.64 + Math.cos(ph) * 0.36;
    fin(-1, curl);
    fin(1, curl);
    blit(head);
    // 付け根のひだ
    for (const s of [-1, 1]) {
      part(() => ell(82 + s * 37, 97, 13, 6, sph(82 + s * 37, 97, 13, 7, NV)), EDGE);
      path(arcPts(82 + s * 37, 97, 8, 3, 3.4, 6, 10), NV[9]);
    }
    for (let i = 0; i < 7; i++) {
      const k = mod(t / 48 + i * 0.143, 1);
      const x = [22, 138, 50, 112, 82, 18, 143][i] + Math.sin(k * TAU * 2 + i) * 3;
      const y = 132 - k * 112;
      if (i === 4 && y > 70) continue;
      const r = i % 3 === 0 ? 3 : 2;
      part(() => ring(x, y, r + 0.5, r + 0.5, r - 1, r - 1, C("#8fd0ee")), C("#3a6ca8"));
      px(x - 1, y - 1, 0xffffffff);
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
return manta_cephalic_fins_hi;
},
function(){
const volcanic_obsidian_cliff_hi = (() => {
  // 貝殻状に割れた漆黒の黒曜石断崖　12fps・48コマ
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

  const OB = R("#05040c #0c0a1a #15132c #201f46 #2e3466 #465890 #6c8cbc #aed0ec", 13);
  const RK = R("#140e16 #2a2028 #443640 #62525a #847078 #a89498", 9);
  const EDGE = [C("#030208"), C("#10102a")];
  // 貝殻状断口：打点を中心にした段々の波紋を持つ面
  function facet(pts, base, hx, hy, freq, lx, ly) {
    part(() => poly(pts, (x, y) => {
      const d = Math.hypot(x - hx, (y - hy) * 1.15) + noise(x * 0.06, y * 0.06) * 7;
      const ph = mod(d * freq, 1);
      let l = base + ((x - hx) * lx + (y - hy) * ly) * 0.0035;
      const fade = clamp(1.25 - d / 85);
      l += (ph < 0.1 ? 0.22 : ph < 0.24 ? 0.07 : ph > 0.78 ? -0.08 : (ph - 0.5) * 0.1) * fade;
      const gloss = Math.abs((x - hx) * ly - (y - hy) * lx + 14);
      if (gloss < 9) l += 0.2 - gloss * 0.012;
      l += (noise(x * 0.025 + y * 0.02, y * 0.05) - 0.5) * 0.16;
      if (hash(x, y) > 0.992) l += 0.34;
      return pick(OB, l, x, y, 0.7);
    }), EDGE);
  }
  const P = {
    a: [40, 46], b: [66, 14], c: [88, 30], d: [106, 18], e: [132, 52], f: [146, 98], g: [150, 136],
    h: [118, 144], i: [72, 148], j: [22, 140], k: [14, 108], l: [30, 76],
    m: [62, 56], n: [96, 62], o: [58, 104], p: [108, 102], q: [86, 36]
  };
  const RIDGES = [
    [P.b, P.m, P.o, P.i], [P.d, P.n, P.p, P.h], [P.a, P.m, P.n, P.e], [P.l, P.o, P.p, P.f], [P.c, P.q, P.n]
  ];
  const cliff = bake(() => {
    facet([P.a, P.b, P.c, P.q, P.m], 0.62, 66, 14, 0.11, -1, -0.6);
    facet([P.c, P.d, P.e, P.n, P.q], 0.42, 132, 52, 0.09, -0.4, -1);
    facet([P.a, P.m, P.o, P.l], 0.52, 24, 72, 0.1, -1, -0.3);
    facet([P.m, P.q, P.n, P.p, P.o], 0.3, 100, 54, 0.072, -0.8, -0.8);
    facet([P.n, P.e, P.f, P.p], 0.16, 146, 80, 0.1, 0.6, -0.8);
    facet([P.l, P.o, P.i, P.j, P.k], 0.36, 14, 140, 0.08, -0.9, -0.5);
    facet([P.o, P.p, P.h, P.i], 0.14, 72, 148, 0.09, -0.3, -1.1);
    facet([P.p, P.f, P.g, P.h], 0.09, 154, 108, 0.14, 0.2, -0.8);
    for (const r of RIDGES) {
      path(r, OB[7]);
      path(r.map(q => [q[0] + 1, q[1]]), OB[1]);
    }
    path([P.a, P.b, P.c, P.d, P.e].map(q => [q[0], q[1] + 2]), OB[10]);
    path([P.l, P.a].map(q => [q[0] + 2, q[1] + 1]), OB[9]);
    // 欠けた鋭い刃状の稜
    for (const [x, y, w, h] of [[92, 80, 7, 24], [46, 88, 5, 16], [122, 74, 4, 18]]) {
      part(() => poly([[x, y], [x + w, y + h * 0.7], [x + w * 0.3, y + h]], lin(x, y, x + w, y + h, 0.85, 0.15, OB)), EDGE);
      line(x, y + 1, x + w * 0.3, y + h - 1, OB[11]);
    }
    // 足元の剥片
    for (const [x, y, w, h, s] of [[24, 144, 16, 14, -0.3], [46, 150, 11, 9, 0.25], [134, 146, 14, 18, 0.35], [112, 150, 9, 8, -0.2], [70, 151, 8, 6, 0.4]]) {
      const pts = rot([[x - w * 0.7, y + 2], [x - w * 0.2, y - h], [x + w * 0.5, y - h * 0.55], [x + w * 0.6, y + 2]], x, y, s * 0.3);
      part(() => poly(pts, lin(x - w, y - h, x + w, y, 0.72, 0.08, OB)), EDGE);
      line(pts[1][0], pts[1][1], x, y - 1, OB[9]);
    }
    for (let i = 0; i < 26; i++) {
      const x = 16 + i * 5.2 + hash(i, 3) * 4, y = 148 + hash(i, 9) * 4;
      part(() => ell(x, y, 2 + hash(i, 5) * 2.6, 1.6 + hash(i, 6), sph(x, y, 4, 3, RK)), EDGE);
    }
  });
  const SEG = [];
  for (const [r, at] of [[[P.a, P.b, P.c, P.d, P.e, P.f, P.g], 0], [RIDGES[0], 14], [RIDGES[1], 30], [RIDGES[3], 22], [[P.k, P.l, P.a, P.m, P.n], 38]]) {
    const pts = [];
    for (let i = 1; i < r.length; i++) {
      const a = r[i - 1], b = r[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
      for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    SEG.push([pts, at]);
  }
  function anim(t) {
    blit(cliff);
    for (const [pts, at] of SEG) {
      const k = mod(t - at, 48) / 24;
      if (k >= 1) continue;
      const head = Math.floor(k * (pts.length + 26));
      for (let i = Math.max(0, head - 26); i < Math.min(pts.length, head); i++) {
        const [x, y] = pts[i], d = head - i;
        const c = d < 9 ? 0xffffffff : d < 17 ? C("#cfe8ff") : C("#7fb0e8");
        px(x, y, c);
        if (d < 17) px(x, y + 1, c);
        if (d > 3 && d < 9) { px(x - 1, y, c); px(x + 1, y, C("#cfe8ff")); }
      }
      if (head < pts.length && head > 0) spark(pts[head - 1][0], pts[head - 1][1], 5, "#a8d0ff", "#28386c");
    }
    twinkle(t, 2, 52, 40, 7, "#b8dcff", "#28386c");
    twinkle(t, 20, 114, 66, 6, "#c8c0ff", "#30206c");
    twinkle(t, 34, 34, 118, 6, "#b8dcff", "#28386c");
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return volcanic_obsidian_cliff_hi;
},
function(){
const bg_nordic_frozen_fjord_hi = (() => {
  // 凍った鏡面入り江と赤い木造小屋景　12fps・48コマ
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

  const SKY = R("#3c5c9c #5c84bc #84acd4 #b0cce4 #e4e0ec #ffe4d0", 14);
  const ROCK = R("#2a3458 #445078 #64749c #8c9cbc", 8);
  const SNOW = R("#7c94c0 #a4bcdc #cadcf0 #e8f2fc #ffffff", 9);
  const ICE = R("#27466e #396690 #528cae #7ab4cc #aad6e2 #e0f6f8", 14);
  const RED = R("#480c10 #7e161a #b4241e #dc3c26 #f66838", 9);
  const PINE = R("#0a1e24 #143436 #1f4e46 #306c58 #4a8a68", 8);
  const WD = R("#2a160e #4e2c1a #7a4a2a #a87444", 6);
  const WARM = R("#c46a10 #f8a824 #ffd85c #fff4b0", 6);
  const X0 = 10, X1 = 153, HOR = 90;
  const inside = (x, y) => {
    const u = Math.max(20 - x, x - 143, 0), v = Math.max(22 - y, y - 141, 0);
    return x >= X0 && x <= X1 && y >= 12 && y <= 151 && u * u + v * v <= 101;
  };
  const ridge = (x, pts) => {
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
      const a = pts[i - 1], b = pts[i];
      return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) + (noise(x * 0.28, a[0]) - 0.5) * 3;
    }
    return pts[pts.length - 1][1];
  };
  const FAR = [[10, 66], [28, 46], [42, 62], [58, 36], [76, 64], [90, 52], [106, 34], [124, 58], [140, 44], [154, 60]];
  function mountain(x, y, top) {
    const d = y - top, cap = 11 + noise(x * 0.16, 5) * 11 + Math.sin(x * 0.42) * 3;
    const slope = ridge(x + 2, FAR) - ridge(x - 2, FAR);
    if (d < cap) return pick(SNOW, 0.72 - slope * 0.07 - d * 0.008 + (noise((x + y) * 0.2, y * 0.08) - 0.5) * 0.3, x, y);
    return pick(ROCK, 0.5 - slope * 0.06 + (d > 24 ? 0.18 : 0) + (noise((x - y) * 0.22, y * 0.07) - 0.5) * 0.55, x, y);
  }
  function tree(x, y, h) {
    part(() => {
      rr(x - 1, y - 4, 3, 6, 0, WD[2]);
      for (let k = 0; k < 4; k++) {
        const ty = y - h + k * h * 0.2, w = h * 0.12 + k * h * 0.075, by = ty + h * 0.34;
        poly([[x, ty], [x + w, by], [x + w * 0.45, by - 2], [x, by + 1], [x - w * 0.45, by - 2], [x - w, by]],
          (a, b) => pick(PINE, 0.6 - (a - x) / (w * 2.4) + (noise(a * 0.7, b * 0.7) - 0.5) * 0.4, a, b));
        path([[x, ty + 1], [x - w * 0.55, ty + (by - ty) * 0.62]], SNOW[7], 2);
        line(x - w, by - 1, x - w * 0.6, by - 2, SNOW[8]);
        line(x + w * 0.35, ty + h * 0.16, x + w * 0.7, by - 3, SNOW[4]);
      }
    }, C("#08161e"));
  }
  const back = [];
  const scene = bake(() => {
    for (let y = 12; y <= 151; y++) for (let x = X0; x <= X1; x++) {
      if (!inside(x, y)) continue;
      let c;
      const top = ridge(x, FAR);
      if (y < HOR) {
        const cloud = noise(x * 0.035, y * 0.13) - 0.56 + (noise(x * 0.12, y * 0.2) - 0.5) * 0.25;
        c = y >= top ? mountain(x, y, top) : cloud > 0 && y < 56 ? pick(SNOW, 0.55 + cloud * 2, x, y) : pick(SKY, (y - 12) / 72, x, y);
        if (y > HOR - 6 && noise(x * 0.3, 2) * 6 > HOR - y - 1) c = pick(PINE, 0.3 + noise(x * 0.5, y * 0.5) * 0.4, x, y);
      } else {
        // 氷面：山の映り込みと横筋
        const my = HOR - (y - HOR) * 1.25, wob = Math.round(Math.sin(y * 0.9) * 1.4);
        const rt = ridge(x + wob, FAR);
        let l = 0.72 - (y - HOR) * 0.0055;
        if (my >= rt) l -= my - rt < 14 ? 0.05 : 0.3;
        const st = noise(x * 0.045, y * 0.55);
        if (st > 0.68) l += 0.26; else if (st < 0.27) l -= 0.11;
        if (y < HOR + 3) l = 0.2;
        c = pick(ICE, l, x, y);
      }
      cur[y * N + x] = c;
    }
    // 夕陽
    part(() => ell(36, 30, 7, 7, sph(34, 28, 10, 10, WARM)), C("#e8a060"));
    // 氷のひび
    for (const pts of [[[20, 108], [36, 113], [44, 110], [60, 118]], [[44, 110], [50, 102], [66, 99]], [[30, 134], [46, 127], [70, 131], [78, 140]], [[70, 131], [86, 124]]]) {
      path(pts, ICE[12]);
      path(pts.map(q => [q[0], q[1] + 1]), ICE[3]);
    }
    // 雪の岸
    const bank = bez([66, 151], [70, 122], [96, 114], [118, 116]).concat(bez([118, 116], [132, 108], [146, 110], [153, 106]), [[153, 141], [148, 148], [141, 151]]);
    part(() => poly(bank, (x, y) => {
      if (!inside(x, y)) return 0;
      return pick(SNOW, 0.86 - (y - 112) * 0.009 + (noise(x * 0.07, y * 0.16) - 0.5) * 0.45 + (hash(x, y) > 0.985 ? 0.2 : 0), x, y);
    }), C("#4c689c"));
    tree(134, 116, 50);
    tree(142, 122, 28);
    tree(78, 122, 28);
    // 赤い小屋
    part(() => rr(115, 56, 8, 20, 0, cylV(114, 123, ROCK, speck(0.8, 0.4))), C("#1c1c30"));
    part(() => rr(114, 54, 10, 4, 1, SNOW[7]), C("#1c1c30"));
    const boards = (x, y) => (x % 4 === 0 ? -0.22 : x % 4 === 1 ? 0.1 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.14;
    part(() => poly([[84, 94], [101, 74], [118, 94], [118, 122], [84, 122]], lin(84, 80, 120, 122, 0.82, 0.45, RED, boards)), C("#2a0810"));
    part(() => poly([[118, 94], [133, 90], [133, 116], [118, 122]], lin(118, 90, 134, 118, 0.34, 0.2, RED, boards)), C("#2a0810"));
    part(() => poly([[101, 71], [117, 67], [137, 90], [119, 96]], (x, y) => pick(SNOW, 0.6 - (x - 119) * 0.014 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.24, x, y)), C("#3c5486"));
    part(() => { line(80, 96, 101, 73, SNOW[8], 6); line(101, 73, 121, 96, SNOW[6], 6); }, C("#3c5486"));
    path([[84, 96], [101, 78], [117, 96]], C("#f4eee0"), 2);
    for (let x = 122; x < 136; x += 4) line(x, 95 - (x - 118) * 0.3, x, 99 - (x - 118) * 0.3 + (x % 8 ? 2 : 0), C("#d8f0fc"));
    // 窓と扉
    const win = (x, y, w, h) => {
      part(() => rr(x - 2, y - 2, w + 4, h + 4, 1, C("#f6f0e4")), C("#3a0c12"));
      rr(x, y, w, h, 0, (a, b) => pick(WARM, 0.95 - Math.hypot(a - x - w / 2, b - y - h / 2) / w * 0.8, a, b));
      line(x + (w >> 1), y, x + (w >> 1), y + h - 1, WD[1]);
      line(x, y + (h >> 1), x + w - 1, y + (h >> 1), WD[1]);
    };
    win(88, 101, 10, 9);
    win(97, 84, 8, 6);
    win(123, 99, 6, 8);
    part(() => rr(104, 101, 11, 21, 3, lin(104, 101, 115, 120, 0.75, 0.3, WD, (x) => x % 3 ? 0 : -0.2)), C("#f0e8dc"));
    px(112, 112, WARM[4]); px(112, 113, WARM[2]);
    part(() => rr(83, 121, 52, 4, 2, SNOW[6]), C("#4c689c"));
    // 桟橋と雪道
    part(() => poly([[66, 134], [96, 126], [101, 130], [70, 140]], lin(66, 126, 100, 140, 0.8, 0.35, WD, grain(-0.3, 1.2, 0.2))), C("#1c0e08"));
    for (const [x, y] of [[68, 140], [80, 137], [92, 133]]) { rr(x, y, 3, 8, 0, WD[1]); rr(x - 1, y - 1, 5, 2, 0, SNOW[8]); }
    for (const [x, y] of [[110, 128], [117, 134], [122, 141], [131, 146]]) { ell(x, y, 3, 1.6, SNOW[2]); line(x - 2, y + 2, x + 2, y + 2, SNOW[8]); }
    // 額の縁
    for (let y = 11; y <= 152; y++) for (let x = X0 - 1; x <= X1 + 1; x++) {
      if (!inside(x, y)) cur[y * N + x] = 0;
      else if ((!inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y - 2) || !inside(x, y + 2))) px(x, y, C("#1c2444"));
    }
  });
  function anim(t) {
    blit(scene);
    // 煙突の煙
    for (let i = 0; i < 6; i++) {
      const k = mod(t / 48 + i / 6, 1);
      const x = 119 - k * k * 40 + Math.sin(k * 7 + i) * 2, y = 52 - k * 30, r = 3 + Math.sin(k * Math.PI) * 6 * (0.4 + k);
      if (r < 2.5) continue;
      part(() => {
        ell(x, y, r, r * 0.8, sph(x - 1, y - 1, r + 1, r, SNOW));
        ell(x - r * 0.7, y + 1, r * 0.55, r * 0.5, SNOW[8]);
      }, k > 0.6 ? C("#8ca4cc") : C("#5c74a4"));
    }
    // 氷のきらめき
    for (const [x, y, at] of [[30, 100, 0], [56, 124, 9], [24, 142, 18], [44, 96, 27], [62, 144, 36], [72, 104, 42]]) twinkle(t, at, x, y, 6, "#bff4ff", "#2c6890");
    const sweep = mod(t * 5, 240);
    for (let y = HOR + 4; y < 148; y++) {
      const x = sweep - 30 + (148 - y) * 0.9;
      for (let i = 0; i < 4; i++) if (x + i > 12 && x + i < 66 && noise((x + i) * 0.1, y * 0.5) > 0.5) px(x + i, y, ICE[13]);
    }
    // 雪
    for (let i = 0; i < 34; i++) {
      const k = mod(t / 48 + hash(i, 1), 1);
      const x = 14 + hash(i, 2) * 134 + Math.sin(k * TAU + i) * 3, y = 15 + k * 132;
      if (!inside(x | 0, y | 0) || !inside((x | 0) + 3, (y | 0) + 3) || !inside((x | 0) - 3, (y | 0) - 3)) continue;
      px(x, y, 0xffffffff);
      if (i % 4 === 0) { px(x + 1, y, 0xffffffff); px(x, y + 1, SNOW[6]); px(x + 1, y + 1, SNOW[6]); }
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
return bg_nordic_frozen_fjord_hi;
},
function(){
const tilt_a_whirl_gondola_hi = (() => {
  // 貝殻車が波打つ軌道で回る遊具　12fps・48コマ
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

  const RD = R("#480814 #7c1020 #b41c26 #e0362a #f8663a #ffa064 #ffd2a0", 11);
  const WD = R("#2c140c #522814 #7e441e #ac6a30 #d29850 #f2c880", 9);
  const GD = R("#6a3c08 #b4781a #ecb830 #ffe470 #fff8c8", 7);
  const ST = R("#2a3048 #505c78 #8492ac #bac8da #eef4fc", 7);
  const EDGE = [C("#2a0c10"), C("#5c1c18")];
  const CX = 82, CY = 108, RX = 68, RY = 25;
  const rimY = (a, ph) => CY + Math.sin(a) * RY - Math.sin(a * 3 - ph) * 5;
  function deck(ph) {
    const top = [], bot = [];
    for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; top.push([CX + Math.cos(a) * RX, rimY(a, ph)]); }
    for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI; bot.push([CX + Math.cos(a) * RX, rimY(a, ph)]); }
    const side = bot.concat(bot.slice().reverse().map(p => [p[0], p[1] + 13]));
    part(() => {
      poly(side, (x, y) => {
        const u = clamp((x - CX) / RX, -1, 1);
        return pick(WD, 0.52 - u * 0.28 + ((x % 9 === 0) ? -0.28 : x % 9 === 1 ? 0.14 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.18, x, y);
      });
    }, EDGE);
    path(bot.map(p => [p[0], p[1] + 4]), GD[3], 2);
    path(bot.map(p => [p[0], p[1] + 10]), GD[1]);
    for (let i = 2; i < 32; i += 3) {
      const p = bot[i];
      part(() => ell(p[0], p[1] + 7, 2, 2, mod(i + Math.floor(ph / TAU * 16), 6) < 3 ? 0xffffffff : GD[3]), GD[0]);
    }
    part(() => poly(top, (x, y) => {
      const a = Math.atan2((y - CY) / RY, (x - CX) / RX), d = Math.hypot((x - CX) / RX, (y - CY) / RY);
      const slope = Math.cos(a * 3 - ph) * clamp(d);
      let l = 0.62 - slope * 0.2 - (x - CX) / RX * 0.1;
      if (Math.abs(mod(d * 5, 1) - 0.5) > 0.43) l -= 0.22;
      return pick(WD, l + (noise(x * 0.12, y * 0.7) - 0.5) * 0.2, x, y);
    }), EDGE);
    path(top.concat([top[0]]), WD[8], 2);
  }
  // 帆立貝のゴンドラ。face は開口の向き
  function car(x, y, face) {
    const fx = Math.cos(face), fy = Math.sin(face);
    const hx = x - fx * 7, hy = y - 13 - fy * 3;
    const hood = () => {
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI + i / 40 * Math.PI;
        const s = 1 + Math.abs(Math.sin(i / 40 * Math.PI * 7)) * 0.1;
        pts.push([hx + Math.cos(a) * 20 * s, hy + Math.sin(a) * 22 * s + 4]);
      }
      pts.push([hx + 17, hy + 14], [hx - 17, hy + 14]);
      part(() => poly(pts, (a, b) => {
        const ang = Math.atan2(b - hy - 12, a - hx), rib = Math.sin(ang * 14 + fx * 3);
        const u = (a - hx) / 22, v = (b - hy) / 24;
        return pick(RD, 0.58 - u * 0.24 - v * 0.2 + (rib > 0.55 ? 0.17 : rib < -0.6 ? -0.19 : 0), a, b);
      }), EDGE);
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + (k + 0.5) / 7 * Math.PI;
        line(hx + Math.cos(a) * 7, hy + 10 + Math.sin(a) * 7, hx + Math.cos(a) * 19, hy + 5 + Math.sin(a) * 19, k < 3 ? RD[9] : RD[2]);
        ell(hx + Math.cos(a) * 21, hy + 4 + Math.sin(a) * 22, 1.2, 1.2, GD[4]);
      }
      if (fy > -0.15) {
        const ix = hx + fx * 5;
        part(() => poly(arcPts(ix, hy + 8, 13, 14, Math.PI, TAU, 16), lin(ix, hy - 6, ix, hy + 8, 0.02, 0.4, RD)), GD[1]);
        rr(ix - 8, hy + 2, 17, 7, 3, lin(ix, hy + 2, ix, hy + 9, 0.8, 0.4, ST));
        rr(ix - 7, hy + 6, 15, 2, 0, ST[1]);
      }
    };
    const tub = () => {
      const bowl = arcPts(x, y - 1, 21, 6, 0, -Math.PI, 16).reverse().concat(bez([x + 21, y - 1], [x + 19, y + 14], [x - 19, y + 14], [x - 21, y - 1], 16));
      part(() => poly(bowl, sph(x, y - 2, 24, 18, RD)), EDGE);
      path(bez([x - 19, y + 1], [x - 10, y + 6], [x + 10, y + 6], [x + 19, y + 1], 16), GD[3], 2);
      for (let k = -1; k <= 1; k++) ell(x + k * 9 + fx * 5, y + 8 - Math.abs(k), 1.6, 1.6, GD[4]);
      if (fy > 0) path([[x - 8 + fx * 10, y - 5], [x + 8 + fx * 10, y - 5]], ST[5], 2);
    };
    part(() => ell(x, y + 11, 17, 4, C("#5c3014")), 0);
    if (fy > -0.15) { hood(); tub(); } else { tub(); hood(); }
  }
  function anim(t) {
    const ph = t / 48 * TAU;
    part(() => ell(CX, 138, 44, 9, cylV(CX - 44, CX + 44, ST)), EDGE);
    deck(ph);
    const cars = [];
    for (let i = 0; i < 3; i++) {
      const a = i * TAU / 3 + t / 48 * TAU / 3 + 0.55;
      const x = CX + Math.cos(a) * 40, y = CY + Math.sin(a) * 18 - Math.sin(a * 3 - ph) * 5 - 9;
      cars.push({ x, y, face: Math.PI / 2 + Math.sin(ph + i * TAU / 3) * 1.9 + Math.cos(a) * 0.4, z: Math.sin(a) });
    }
    cars.sort((p, q) => p.z - q.z);
    let poled = false;
    const pole = () => {
      part(() => rr(CX - 3, 24, 6, 82, 2, (x, y) => mod(y - t / 3 + (x - CX) * 1.4, 16) < 8 ? pick(RD, 0.6 - (x - CX) * 0.09, x, y) : pick(ST, 0.85 - (x - CX) * 0.08, x, y)), EDGE);
      part(() => ell(CX, 106, 10, 5, sph(CX, 106, 10, 6, GD)), EDGE);
      part(() => ell(CX, 21, 4.5, 4.5, sph(CX, 21, 4.5, 4.5, GD)), EDGE);
      const flag = [];
      for (let i = 0; i <= 12; i++) flag.push([CX + 3 + i * 2.6, 27 + Math.sin(i * 0.55 - ph * 2) * i * 0.24 + i * 0.6]);
      for (let i = 12; i >= 0; i--) flag.push([CX + 3 + i * 2.6, 45 + Math.sin(i * 0.55 - ph * 2) * i * 0.24 - i * 0.6]);
      part(() => poly(flag, (x, y) => pick(GD, 0.62 + Math.cos((x - CX - 3) / 2.6 * 0.55 - ph * 2) * 0.26, x, y)), [C("#4c2404"), C("#8a5410")]);
      poly(starPts(CX + 12, 36 + Math.sin(2 - ph * 2), 5, 2.2), RD[6]);
    };
    for (const c of cars) {
      if (!poled && c.z > 0) { pole(); poled = true; }
      car(c.x, c.y, c.face);
    }
    if (!poled) pole();
    twinkle(t, 3, 28, 58, 6);
    twinkle(t, 19, 136, 50, 7);
    twinkle(t, 33, 48, 32, 5);
  }

  return function(frame = 0) {
    screen.fill(0);
    cur = screen;
    anim(mod(Math.floor(frame), 48));
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tilt_a_whirl_gondola_hi;
}
]);
