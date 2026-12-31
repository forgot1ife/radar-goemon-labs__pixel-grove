window.pixelBatch("8011-hi",[
function(){
const bg_moroccan_blue_alley_hi = (() => {
  // 壁も階段も澄んだ青に染まる路地景　12fps・48コマ
  const K = 0.817, OX = 17, OY = 20;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const WALL = M("123c8c 1c58b4 2c7cd4 54a4ec 8cc8f8 c4e4fc", TX.stone);
  const DEEP = M("0a1c5c 102c7c 1c449c 2c5cb8", TX.stone);
  const LIME = M("7c98d0 a8c0e8 d0e0f8 f0f6ff", TX.speck);
  const STEP = M("1c3c94 2c60bc 4c88d8 80b4f0", TX.stone);
  const POT = M("5c141c 8c2420 bc3c28 e06038 f89460", TX.speck, 0.7);
  const LEAF = M("0c3c2c 186038 2c8840 5cb448 a4d858", TX.soft, 0.6);
  const WOOD = M("123048 1c4c68 2c6c88 4c90a8", TX.woodV);
  const archPts = (x0, x1, spring, base) => {
    const cx = (x0 + x1) / 2, r = (x1 - x0) / 2, p = [[x0, base]];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + i * Math.PI / 16; p.push([cx + Math.cos(a) * r, spring + Math.sin(a) * r * 1.18]); }
    p.push([x1, base]);
    return p;
  };
  function backdrop() {
    part(() => {
      // 全体の壁（上は丸いアーチの切り抜き）
      poly(archPts(10, 154, 74, 154), WALL, (x, y) => 0.6 - (y - 10) / 700 + (noise(x * 0.05, y * 0.05) - 0.5) * 0.3);
      // 奥の白い空と家
      poly(archPts(60, 104, 58, 98), M("58a4e8 88c4f4 bce0fc ecf8ff", TX.none), (x, y) => (y - 30) / 70);
      poly([[64, 62], [82, 62], [82, 98], [64, 98]], LIME);
      poly([[82, 54], [100, 54], [100, 98], [82, 98]], WALL, () => 0.74);
      for (const [x, y] of [[69, 68], [87, 62], [93, 74]]) { poly(archPts(x, x + 7, y + 4, y + 12), DEEP); seg(x, y + 13, x + 7, y + 13, "#f0f6ff"); }
      seg(64, 61, 82, 61, "#ffffff", 2); seg(82, 53, 100, 53, "#e4f4ff", 2);
      // 中ほどのアーチ門
      const out = archPts(46, 118, 64, 112), inn = archPts(58, 106, 62, 112);
      poly(out.concat(inn.slice().reverse()), LIME, (x, y) => (x < 82 ? 0.76 : 0.42) - (y - 30) / 500);
      for (let i = 2; i <= 16; i += 2) { const a = Math.PI + i * Math.PI / 18; seg(82 + Math.cos(a) * 25, 63 + Math.sin(a) * 29, 82 + Math.cos(a) * 35, 64 + Math.sin(a) * 42, "#7c98d0"); }
      // 左の扉
      poly(archPts(17, 40, 66, 118), LIME);
      poly(archPts(20, 37, 67, 116), WOOD);
      seg(28, 50, 28, 116, "#0c2438", 2);
      for (let y = 66; y < 114; y += 9) for (const x of [23, 33]) { ell(x, y, 1.3, 1.3, "#d8c070"); put(x, y - 1, hex("#fff4b0")); }
      ring(31, 90, 2.6, 2.8, 0.8, "#e8c868");
      // 右の窓
      poly(archPts(125, 145, 54, 76), LIME);
      poly(archPts(128, 142, 55, 74), DEEP);
      for (let x = 131; x < 141; x += 4) seg(x, 50, x, 74, "#080c2c"); seg(128, 63, 142, 63, "#080c2c");
      seg(123, 77, 147, 77, "#f0f6ff", 2); seg(124, 79, 146, 79, "#1c449c", 2);
      // 壁の塗り剥げ
      for (const [x, y] of [[30, 36], [134, 30], [142, 96], [48, 100], [120, 92]]) { seg(x, y, x + 6, y, "#8cc8f8"); seg(x + 2, y + 2, x + 8, y + 2, "#1c58b4"); }
    }, "#081440", "wall");
    part(() => {
      // 石段
      for (let i = 0; i < 6; i++) {
        const y = 98 + i * 9 + i * i * 0.3, h = 4 + i * 0.7, w = 24 + i * 9.6, n = 98 + (i + 1) * 9 + (i + 1) * (i + 1) * 0.3;
        poly([[82 - w, y], [82 + w, y], [82 + w + 2, y + h], [82 - w - 2, y + h]], STEP, (x, yy) => 0.86 - Math.abs(x - 90) / 320);
        poly([[82 - w - 2, y + h], [82 + w + 2, y + h], [82 + w + 3, n], [82 - w - 3, n]], DEEP, (x, yy) => 0.7 - (yy - y - h) / 18);
        seg(82 - w, y, 82 + w, y, "#e4f4ff");
        // 踏面の白い縁取り
        seg(82 - w + 4, y + 1, 82 - w + 8, y + h, "#f0f6ff", 2); seg(82 + w - 4, y + 1, 82 + w - 8, y + h, "#f0f6ff", 2);
      }
    }, "#0c1c58", "stairs");
  }
  function pot(x, y, w, h, key) {
    part(() => {
      poly(smooth([[x - w, y], [x - w * 1.08, y + h * 0.35], [x - w * 0.7, y + h], [x + w * 0.7, y + h], [x + w * 1.08, y + h * 0.35], [x + w, y], [x - w, y]], 3), POT, cylX(x - w * 1.1, x + w * 1.1));
      tube([[x - w, y], [x + w, y]], 2.4, 2.4, POT);
      seg(x - w + 2, y + h * 0.45, x + w - 2, y + h * 0.45, "#f8e0b0");
      for (let k = -w + 3; k < w - 2; k += 4) seg(x + k, y + h * 0.55, x + k + 2, y + h * 0.66, "#f8e0b0");
    }, "#2c0818", key);
  }
  function plant(x, y, n, len, sway, flower) {
    part(() => {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * 2.5, l = len * (0.7 + hash(i, x) * 0.4);
        const tx = x + Math.cos(a) * l + sway * (0.5 + hash(x, i)), ty = y + Math.sin(a) * l + Math.abs(Math.cos(a)) * 4;
        curve([[x, y], [(x + tx) / 2, (y + ty) / 2 - 3], [tx, ty]], "#2c7838", 1);
        const la = Math.atan2(ty - y, tx - x);
        ell(tx, ty, 5.4, 2.6, LEAF, la); seg(tx - Math.cos(la) * 3, ty - Math.sin(la) * 3, tx + Math.cos(la) * 3, ty + Math.sin(la) * 3, "#a4d858");
        ell((x + tx) / 2 + 2, (y + ty) / 2 - 1, 3.6, 2, LEAF, la + 0.9);
      }
      if (flower) for (let i = 0; i < 5; i++) { const fx2 = x + (hash(i, 3) - 0.5) * len + sway, fy2 = y - len * 0.5 - hash(3, i) * len * 0.4; ell(fx2, fy2, 2.4, 2.4, M("a0144c e0306c ff709c ffb4cc")); put(Math.round(fx2), Math.round(fy2), hex("#ffe870")); }
    }, "#08281c");
  }
  function scene(f, t) {
    backdrop();
    const s = Math.sin(t) * 2.4, s2 = Math.sin(t + 1.6) * 2;
    plant(27, 119, 7, 18, s, true); pot(27, 119, 12, 18, "p1");
    plant(137, 128, 7, 18, s2, true); pot(136, 128, 12, 21, "p2");
    plant(116, 104, 5, 11, s2, false); pot(116, 105, 6, 9, "p3");
    plant(52, 101, 5, 10, s, false); pot(52, 102, 5, 8, "p4");
    // 石段に落ちる白い陽光
    const sh = Math.round(Math.sin(t) * 3);
    for (let i = 0; i < 6; i++) {
      const y = Math.round(98 + i * 9 + i * i * 0.3), h = Math.round(4 + i * 0.7);
      for (let j = 1; j < h; j++) {
        const x0 = 72 + i * 3 + sh - j, w = 14 + i * 4;
        for (let x = x0; x < x0 + w; x++) if (((x + j) & 1) || (x > x0 + 4 && x < x0 + w - 4)) put(x, y + j, hex("#dcf0ff"));
      }
    }
    for (let k = 0; k < 9; k++) {
      const u = frac(f / 48 + k * 0.13), x = 62 + k * 7 + Math.sin(t + k) * 3, y = 34 + u * 70 + (k % 3) * 8;
      if (Math.sin(u * Math.PI) > 0.5) put(Math.round(x), Math.round(y), hex("#ffffff"));
    }
    twinkle(f, 10, 96, 40, "#fff0a0", 7);
    twinkle(f, 32, 64, 61, "#fff0a0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bg_moroccan_blue_alley_hi;
},
function(){
const discus_throwing_cage_hi = (() => {
  // 緑の防護網が囲む陸上円盤投げ場　12fps・48コマ
  const K = 0.923, OX = 7, OY = 7;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const TURF = M("1c4c28 2c6c30 448c34 68ac40", TX.fibre);
  const CONC = M("5c5c70 7c7c8c a0a0ac c4c4cc e4e4e8", TX.stone);
  const POLE = M("0c3c30 146044 208858 3cb470 88e0a0", TX.brush, 1.2);
  const WOOD = M("7c5430 a87c48 d0a868 ecd090", TX.wood, 0.5);
  const STEEL = M("4a4a60 74748c a4a4b8 d8d8e8 ffffff", TX.brush, 1.2);
  // 支柱の足元（奥→左右手前）
  const feet = [[22, 134], [28, 104], [56, 90], [108, 90], [136, 104], [142, 134]];
  const tops = [[14, 56], [24, 34], [54, 22], [110, 22], [140, 34], [150, 56]];
  function ground() {
    part(() => {
      ell(82, 122, 73, 30, TURF);
      for (let k = 0; k < 260; k++) { const a = hash(k, 1) * TAU, q = Math.sqrt(hash(1, k)) * 0.94, x = 82 + Math.cos(a) * 71 * q, y = 122 + Math.sin(a) * 28 * q; seg(x, y, x, y - 2, k % 2 ? "#78bc44" : "#24582c"); }
      for (let x = 10; x < 155; x++) { const y = 122 + 30 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 73) ** 2)); seg(x, y, x, y + 4, x % 5 ? "#6c4830" : "#8c6440"); }
    }, "#142418", "turf");
    part(() => {
      ell(82, 124, 43, 18, STEEL);
      ell(82, 123, 40, 16, CONC);
      ell(82, 122.6, 37, 14, "#8c8c9c");
      area(45, 108, 119, 137, CONC, (x, y) => ((x - 82) / 36.4) ** 2 + ((y - 123) / 13.6) ** 2 <= 1 ? 0.56 - (x - 82) / 300 + (y - 123) / 90 : null);
      seg(30, 122, 45, 123, "#ffffff", 2); seg(119, 123, 134, 122, "#ffffff", 2);
      ring(82, 123, 40.6, 16.6, 0.8, "#f4f4fc", 0.2, 2.9);
    }, "#2c2c40", "circle");
  }
  function net(f, t) {
    const wave = (u, v, i) => Math.sin(t * 2 - i * 1.2 - u * 3) * 3 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI);
    // 面ごとの網目（奥から描く）
    for (const i of [2, 1, 3, 0, 4]) {
      const a = tops[i], b = tops[i + 1], c = feet[i + 1], d = feet[i];
      const at = (u, v) => {
        const x0 = a[0] + (b[0] - a[0]) * u, y0 = a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 4;
        const x1 = d[0] + (c[0] - d[0]) * u, y1 = d[1] + (c[1] - d[1]) * u;
        const w = wave(u, v, i);
        return [x0 + (x1 - x0) * v + w * 0.5, y0 + (y1 - y0) * v + w];
      };
      const thread = (p, col, shadow) => { for (let k = 1; k < p.length; k++) { seg(p[k - 1][0], p[k - 1][1], p[k][0], p[k][1], col); if (shadow) seg(p[k - 1][0], p[k - 1][1] + 1, p[k][0], p[k][1] + 1, shadow); } };
      const nx = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8)), ny = 10;
      const main2 = i === 2 ? "#e8f4ec" : "#ffffff";
      for (let j = 1; j < ny; j++) { const p = []; for (let k = 0; k <= 12; k++) p.push(at(k / 12, j / ny)); thread(p, j % 2 ? "#5cbc80" : main2, "#1c6444"); }
      for (let k = 1; k < nx; k++) { const p = []; for (let j = 0; j <= 12; j++) p.push(at(k / nx, j / 12)); thread(p, main2, "#2c7c54"); }
      const rope = []; for (let k = 0; k <= 12; k++) rope.push(at(k / 12, 0.02)); tube(rope, 1.8, 1.8, POLE);
      const low = []; for (let k = 0; k <= 12; k++) low.push(at(k / 12, 0.97)); tube(low, 1.4, 1.4, POLE);
    }
  }
  function posts(list) {
    for (const i of list) {
      part(() => {
        tube([tops[i], feet[i]], 2.8, 3.2, POLE);
        ell(tops[i][0], tops[i][1] - 1, 3.6, 3.6, STEEL);
        ell(feet[i][0], feet[i][1], 6, 3, CONC);
      }, "#08201c", "post" + i);
    }
  }
  function flag(x, y, t, ph, cols) {
    part(() => {
      tube([[x, y - 2], [x, y - 15]], 1, 1, STEEL);
      const top = [], bot = [], dir = x > 130 ? -1 : 1;
      for (let k = 0; k <= 8; k++) {
        const u = k / 8, w = Math.sin(t * 3 - u * 5 + ph) * 2.6 * u;
        top.push([x + dir * u * 17, y - 15 + w + u * 1.5]); bot.push([x + dir * u * 17, y - 6 + w - u * 2]);
      }
      poly(top.concat(bot.reverse()), M(cols, TX.weave), (px, py) => 0.64 + Math.cos(t * 3 - Math.abs(px - x) / 17 * 5 + ph) * 0.28);
      ell(x, y - 16, 1.8, 1.8, "#ffd84c");
    }, "#2c0c20");
  }
  function scene(f, t) {
    ground();
    net(f, t);
    posts([2, 3, 1, 4, 0, 5]);
    flag(54, 22, t, 0, "8c1428 c42c30 f05840 ff9868");
    flag(110, 22, t, 2, "a87010 e0a820 ffd840 fff098");
    flag(24, 34, t, 4, "143c8c 2464c4 40a0ec 90d4ff");
    flag(140, 34, t, 1, "143c8c 2464c4 40a0ec 90d4ff");
    part(() => {
      ell(82, 126, 10, 4.6, STEEL); ell(82, 124.6, 9, 3.6, WOOD); ell(82, 124.4, 4, 1.8, STEEL);
      ring(82, 125, 10, 4.4, 0.9, STEEL);
    }, "#2c1c20", "discus");
    twinkle(f, 16, 85, 123, "#fff0a0", 6);
    twinkle(f, 38, 24, 33, "#d0f0ff", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return discus_throwing_cage_hi;
},
function(){
const japanese_hanten_padded_hi = (() => {
  // 藍染め格子が温かな冬の中綿半纏　12fps・48コマ
  const K = 0.894, OX = 9, OY = 9;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const AI = M("101850 1a2870 263c94 3854b4 5878d0", TX.weave);
  const VELVET = M("08080f 14121e 24202c 383444 5c5870", TX.soft, 1.2);
  const LIN = M("8c1c28 b43430 d8584c f08870", TX.weave);
  const HIMO = M("181420 2c2838 48445c 70688c", TX.weave, 0.8);
  // 格子（絣）模様
  const lattice = (ox, oy, sk) => (x, y) => {
    const u = (((x + ox + Math.round((y) * sk)) % 14) + 14) % 14, v = (((y + oy) % 14) + 14) % 14;
    const q = Math.abs(((x + ox) / 14 - Math.floor((x + ox) / 14)) - 0.5);
    let tone = 0.42 - (x - 20) / 800 - (y - 20) / 700 + (noise(x * 0.05, y * 0.05) - 0.5) * 0.3 + (q > 0.4 ? -0.05 : 0.03);
    if (u < 2 || v < 2) tone += 0.34;
    else if (u === 7 || v === 7) tone += 0.16;
    if (u < 2 && v < 2) tone += 0.3;
    return tone;
  };
  function sleeve(side, a) {
    const s = side, sx = 82 + s * 30, r = rot(sx, 34, a * s), P = p => p.map(q => r(82 + s * q[0], q[1]));
    part(() => {
      const sh = P(smooth([[24, 24], [42, 28], [70, 48], [72, 62], [72, 88], [68, 98], [56, 100], [44, 96], [38, 76], [30, 66], [24, 24]], 4));
      poly(sh, AI, lattice(s * 3, 5, s * 0.35));
      // 袖口の裏地と中綿のふくらみ
      tube(P(smooth([[71, 62], [73, 76], [72, 89], [68, 97]], 5)), 3.6, 3.6, VELVET);
      curve(P([[68, 65], [69, 78], [66, 94]]), "#c4ccf0", 1);
      curve(P([[34, 34], [50, 52], [60, 68]]), "#0e1448", 2);
      curve(P([[36, 33], [53, 51], [63, 67]]), "#7c98e0", 1);
      curve(P([[30, 52], [42, 68], [46, 84]]), "#0e1448", 2);
      curve(P([[40, 93], [56, 96], [68, 93]]), "#c4ccf0", 1);
    }, "#080824");
  }
  function body() {
    part(() => {
      poly(smooth([[54, 22], [66, 16], [98, 16], [110, 22], [116, 40], [118, 80], [124, 132], [120, 146], [102, 150], [82, 148], [62, 150], [44, 146], [40, 132], [46, 80], [48, 40], [54, 22]], 3), AI, lattice(2, 0, 0));
      // ふくらみの陰影と縫い目
      for (const x of [56, 108]) { for (let y = 40; y < 144; y += 5) { seg(x, y, x, y + 2, "#c4ccf0"); seg(x + 1, y, x + 1, y + 2, "#0e1448"); } }
      curve([[47, 118], [66, 124], [80, 122]], "#0e1448", 2); curve([[84, 122], [100, 125], [120, 117]], "#0e1448", 2);
      // ポケット
      for (const x of [52, 92]) { seg(x, 108, x + 20, 108, "#d8dcf8", 2); seg(x, 111, x + 20, 111, "#0e1448"); seg(x, 108, x + 1, 128, "#0e1448"); seg(x + 20, 108, x + 19, 128, "#0e1448"); }
      // 裾の帯布
      poly(smooth([[41, 136], [82, 140], [123, 136], [121, 146], [102, 150], [82, 148], [62, 150], [43, 146], [41, 136]], 3), M("101850 1a2870 263c94", TX.weave));
      seg(44, 139, 80, 142, "#8c9cd8"); seg(84, 142, 121, 139, "#8c9cd8");
    }, "#080824", "body");
    part(() => {
      // 内側の裏地
      poly([[68, 16], [96, 16], [90, 34], [82, 52], [74, 34]], LIN, (x, y) => 0.3 + (y - 16) / 70);
      // 黒別珍の衿
      poly(smooth([[64, 17], [72, 15], [78, 36], [86, 56], [88, 90], [89, 147], [77, 148], [76, 92], [74, 60], [66, 36], [64, 17]], 3), VELVET,
        (x, y) => 0.5 + Math.cos((x - 68 - y * 0.12) * 0.5) * 0.2);
      poly(smooth([[100, 17], [92, 15], [86, 34], [80, 46], [84, 56], [94, 38], [100, 17]], 3), VELVET, () => 0.44);
      curve([[68, 18], [70, 34], [77, 56], [79, 90], [80, 145]], "#8c84ac", 1);
      curve([[96, 17], [92, 30], [85, 45]], "#8c84ac", 1);
      tube([[66, 17], [82, 13], [98, 17]], 3, 3, VELVET);
    }, "#04040c", "collar");
  }
  function scene(f, t) {
    const a = Math.sin(t) * 0.055;
    sleeve(-1, a); sleeve(1, a * 0.8);
    body();
    const s = Math.sin(t) * 3, s2 = Math.sin(t - 0.8) * 4;
    part(() => {
      // 前の結び紐
      tube(smooth([[74, 70], [66 + s * 0.4, 80], [60 + s, 94], [62 + s2, 108]], 5), 2.8, 2.8, HIMO);
      tube(smooth([[90, 70], [98 + s * 0.4, 78], [104 + s, 90], [100 + s2, 104]], 5), 2.8, 2.8, HIMO);
      ell(73 + s * 0.2, 66, 9, 4.4, HIMO, 0.45); ell(91 + s * 0.2, 66, 9, 4.4, HIMO, -0.45);
      ell(73 + s * 0.2, 66, 4.4, 1.8, "#14101c", 0.45); ell(91 + s * 0.2, 66, 4.4, 1.8, "#14101c", -0.45);
      ell(82, 69, 5.4, 5, HIMO);
      for (const [x, y] of [[62 + s2, 110], [100 + s2, 106]]) { ell(x, y, 3.4, 3, HIMO); for (let k = -2; k <= 2; k++) seg(x + k, y + 2, x + k * 2 + s * 0.3, y + 9, k & 1 ? "#c8c0e0" : "#70688c"); }
    }, "#04040c");
    // 温もりの光の粒がふわりと昇る
    fx(() => {
      for (let k = 0; k < 8; k++) {
        const u = frac(f / 48 + k * 0.37), side = k & 1 ? 1 : -1;
        const x = 82 + side * (52 + (k % 3) * 7) + Math.sin(t * 2 + k) * 3, y = 146 - u * 38;
        const r = Math.sin(u * Math.PI) * 3;
        if (r > 0.7) { ell(x, y, r, r, "#e8884c"); ell(x, y, r - 1, r - 1, "#ffd48c"); put(Math.round(x), Math.round(y), hex("#fffbe0")); }
      }
    });
    twinkle(f, 12, 58, 34, "#ffe0a0", 5);
    twinkle(f, 34, 110, 54, "#ffe0a0", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return japanese_hanten_padded_hi;
},
function(){
const mexican_champurrado_mug_hi = (() => {
  // とうもろこしとチョコの濃厚温飲料　12fps・48コマ
  const K = 0.953, OX = 2, OY = 3;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const CLAY = M("541c14 7c2c1c a84424 cc6430 e88c48 f8b470", TX.speck, 0.8);
  const CLAY2 = M("3c140c 5c2014 7c2c1c 9c4024", TX.speck);
  const CREAMY = M("d0a878 ecd4a4 faeccc", TX.speck);
  const CHOC = M("2c100c 481c10 6c2c18 8c4424 ac6434", TX.none, 1.2);
  const FOAM = M("7c4424 a86838 cc9058 e8bc84 f8dcb0", TX.speck);
  const CINN = M("4c1c0c 74300f a04c1c c46c30 e09450", TX.woodV, 0.4);
  const CLOTH = M("12607c 1c88a0 34acbc 6cd0d4", TX.weave);
  function mug() {
    part(() => {
      // 敷布
      poly([[16, 134], [78, 118], [150, 132], [90, 154]], CLOTH, (x, y) => 0.6 - (x - 80) / 500);
      for (let k = 0; k < 4; k++) { const c = ["#f4587c", "#ffd048", "#f8f0e0", "#e0486c"][k]; seg(28 + k * 8, 134 - k * 2, 90 + k * 8, 152 - k * 3.6, c, 2); }
      for (let k = 0; k < 13; k++) { seg(18 + k * 5.6, 135 + k * 1.5, 15 + k * 5.6, 139 + k * 1.5, "#f8f0e0"); }
    }, "#08303c", "cloth");
    part(() => {
      tube(smooth([[114, 72], [134, 68], [146, 82], [142, 104], [128, 116], [112, 118]], 6), 7.4, 7.4, CLAY);
      curve([[118, 69], [134, 67], [143, 77]], "#fccc94", 1);
    }, "#2c0c0c", "handle");
    part(() => {
      const body = smooth([[36, 60], [32, 86], [35, 114], [46, 134], [58, 140], [76, 142], [96, 140], [108, 134], [119, 114], [122, 86], [118, 60], [36, 60]], 5);
      poly(body, CLAY, (x, y) => cylX(32, 122)(x) - Math.max(0, y - 122) / 70);
      // 白い釉の帯と模様
      poly([[34, 82], [60, 87], [96, 87], [121, 82], [121, 104], [96, 110], [60, 110], [34, 104]], CREAMY, (x, y) => cylX(32, 122)(x) + 0.1);
      const by = x => 5 * Math.max(0, 1 - ((x - 77) / 44) ** 2);
      for (let x = 37; x <= 117; x += 10) {
        const y = 93 + by(x);
        poly([[x, y - 6], [x + 4.6, y], [x, y + 6], [x - 4.6, y]], CLAY2);
        ell(x, y, 1.4, 1.4, "#40b0b4");
        ell(x + 5, y - 4, 1.2, 1.2, "#2c7c8c"); ell(x + 5, y + 4, 1.2, 1.2, "#2c7c8c");
      }
      curve([[34, 80], [58, 86], [77, 87], [98, 86], [121, 80]], "#40b0b4", 2);
      curve([[34, 106], [58, 112], [77, 113], [98, 112], [121, 106]], "#40b0b4", 2);
      for (let x = 40; x < 116; x += 7) seg(x, 122 + by(x), x + 3, 126 + by(x), "#f0c090", 1);
      curve([[41, 70], [39, 80]], "#ffe4c4", 3); curve([[40, 112], [45, 126]], "#f8b470", 2);
    }, "#2c0c0c", "cup");
    part(() => {
      ell(77, 60, 43, 15, CLAY);
      ell(77, 60.5, 38, 11.6, CLAY2);
      area(40, 50, 115, 73, CHOC, (x, y) => {
        const d = ((x - 77) / 36) ** 2 + ((y - 61.5) / 10.4) ** 2;
        return d > 1 ? null : 0.5 - (y - 61) / 40 + (d > 0.8 ? -0.2 : 0) + Math.sin(Math.hypot(x - 70, (y - 62) * 3) * 0.5) * 0.08;
      });
      ring(77, 60, 41, 13.6, 0.7, "#ffd0a0", 3.3, 4.9);
    }, "#2c0c0c", "rim");
  }
  function scene(f, t) {
    mug();
    // とろりとした液面の泡
    part(() => {
      for (let k = 0; k < 34; k++) {
        const a = hash(k, 5) * TAU, q = Math.sqrt(hash(5, k)), x = 61 + Math.cos(a) * q * 17, y = 62 + Math.sin(a) * q * 6;
        const r = 1.6 + hash(k, k) * 2.4 + Math.sin(t * 2 + k) * 0.5;
        ell(x, y, r, r * 0.75, FOAM); put(Math.round(x - r * 0.4), Math.round(y - r * 0.4), hex("#fff4dc"));
      }
      for (const [x, y, s] of [[92, 66, 0], [101, 61, 2], [84, 69, 4], [46, 58, 1]]) { const r = 2.2 + Math.sin(t + s) * 0.9; ell(x, y, r, r * 0.7, FOAM); }
    }, "#54240c");
    part(() => {
      tube([[88, 64], [119, 20]], 5.4, 5.4, CINN);
      curve([[85, 60], [115, 17]], "#f0b070", 1); curve([[91, 65], [121, 23]], "#4c1c0c", 1);
      ell(119, 20, 5.4, 4, M("74300f a04c1c c46c30 e09450"), 0.6);
      ring(119, 20, 3, 2.2, 0.7, "#4c1c0c", 0, TAU); ring(119.6, 20.4, 1.2, 0.9, 0.5, "#4c1c0c");
    }, "#2c0c0c");
    ell(88, 64.5, 8, 2.6, "#8c4424"); ring(88, 64.5, 8, 2.6, 0.8, "#e8bc84", 0.2, 2.9);
    steam(50, 49, 38, f, 0, null, 3.2);
    steam(72, 47, 36, f, 1.4, null, 3.4);
    steam(100, 49, 28, f, 2.2, null, 2.6);
    twinkle(f, 20, 44, 72, "#ffd8a8", 5);
    twinkle(f, 40, 112, 94, "#ffd8a8", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mexican_champurrado_mug_hi;
},
function(){
const tin_sparkling_wheel_gyro_hi = (() => {
  // 紐を引くと鉄輪で火花が散る円盤ゴマ　12fps・48コマ
  const K = 0.975, OX = 3, OY = 2;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BLUE = M("0c1c60 1834a0 285cd0 4c90f0 90c8ff e0f4ff", TX.enamel, 1.6);
  const RED = M("5c0818 9c1420 d82c28 fc5c3c ff9c6c", TX.enamel, 1.5);
  const GOLD = M("8c5008 c8840c f0bc20 ffe45c fff8c0", TX.brush, 1.4);
  const STEEL = M("444660 6c708c 9ca2bc d0d8ea ffffff", TX.brush, 1.4);
  const CORD = M("a8884c d0b474 f0dca0 fff4cc", TX.weave);
  const CX = 80, CY = 76;
  function frame() {
    part(() => {
      ring(CX, CY, 60, 60, 6.2, BLUE);
      ring(CX, CY, 63, 63, 0.7, "#b4dcff", 3.4, 4.6);
      ring(CX, CY, 57, 57, 0.6, "#7cb4fc", 0.5, 1.4);
      for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + 0.26; ell(CX + Math.cos(a) * 60, CY + Math.sin(a) * 60, 2.2, 2.2, STEEL); }
      // 軸受け
      for (const s of [-1, 1]) {
        poly([[CX - 8, CY + s * 56], [CX + 8, CY + s * 56], [CX + 5, CY + s * 46], [CX - 5, CY + s * 46]], BLUE);
        ell(CX, CY + s * 57, 6, 6, GOLD);
      }
      // 台座の足
      tube([[CX, CY + 66], [CX, CY + 72]], 4, 4, STEEL);
      poly([[CX - 14, CY + 72], [CX + 14, CY + 72], [CX + 19, CY + 77], [CX - 19, CY + 77]], BLUE);
    }, "#080828", "frame");
  }
  function scene(f, t) {
    frame();
    // 軸
    part(() => { tube([[CX, CY - 50], [CX, CY + 50]], 2.6, 2.6, STEEL); }, "#181830", "axle");
    // 回る円盤
    const spin = f * TAU / 16;
    part(() => {
      ell(CX, CY, 41, 41, STEEL);
      ell(CX, CY, 37, 37, RED);
      for (let k = 0; k < 6; k++) {
        const a = spin + k * TAU / 6;
        const p = [[CX, CY]];
        for (let i = 0; i <= 5; i++) { const q = a + i * 0.085; p.push([CX + Math.cos(q) * 33, CY + Math.sin(q) * 33]); }
        poly(p, GOLD, (x, y) => 0.72 - (x - CX) / 130 - (y - CY) / 110);
        const h = a + 0.74;
        ell(CX + Math.cos(h) * 24, CY + Math.sin(h) * 24, 5.6, 5.6, STEEL);
        ell(CX + Math.cos(h) * 24, CY + Math.sin(h) * 24, 3.6, 3.6, "#2c1024");
      }
      ring(CX, CY, 34, 34, 0.8, "#ffe8a0");
      ring(CX, CY, 14, 14, 2, GOLD);
      ell(CX, CY, 11, 11, BLUE);
      for (let k = 0; k < 3; k++) { const a = spin + k * TAU / 3; ell(CX + Math.cos(a) * 6.5, CY + Math.sin(a) * 6.5, 1.6, 1.6, "#ffffff"); }
      ell(CX, CY, 4, 4, GOLD);
      // 回転の残像
      for (let k = 0; k < 3; k++) { const a = spin * 2 + k * TAU / 3; ring(CX, CY, 29 - k * 3, 29 - k * 3, 0.7, "#ffb48c", a, a + 0.9); }
      ring(CX, CY, 38.8, 38.8, 0.8, "#ffffff", 3.5, 4.5);
    }, "#28040c", "disc" + (f % 16));
    // 引き紐と持ち手
    const s = Math.sin(t) * 3;
    part(() => {
      tube(smooth([[CX + 2, CY + 49], [108, CY + 54 + s * 0.4], [128, CY + 60 + s], [137, CY + 61 + s]], 6), 1.6, 1.6, CORD);
      tube([[137, CY + 52 + s], [142, CY + 70 + s]], 5, 5, GOLD);
      for (let k = 0; k < 3; k++) seg(135 + k, CY + 57 + k * 5 + s, 143 + k, CY + 55 + k * 5 + s, "#8c5008");
    }, "#3c2408");
    // 枠の縁から跳ねる火花
    fx(() => {
      for (let k = 0; k < 26; k++) {
        const u = frac(f / 12 + hash(k, 3)), side = k % 2 ? -0.5 : 2.55;
        const a = side + (hash(k, 7) - 0.5) * 1.1;
        const d = 43 + u * (18 + hash(7, k) * 12);
        const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d + u * u * 10;
        const px = x - Math.cos(a) * (6 - u * 4), py = y - Math.sin(a) * (6 - u * 4);
        if (u < 0.85) { seg(px, py, x, y, u < 0.4 ? "#ffd83c" : "#ff8c1c", u < 0.4 ? 2 : 1); put(Math.round(x), Math.round(y), hex("#fffbe0")); }
      }
    });
    const k = f % 8;
    star(CX + 37, CY - 24, [7, 5, 3, 0, 0, 0, 0, 0][k], "#ffcc20");
    star(CX - 37, CY + 24, [0, 0, 0, 0, 7, 5, 3, 0][k], "#ffcc20");
    twinkle(f, 14, CX - 44, CY - 40, "#bfe4ff", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return tin_sparkling_wheel_gyro_hi;
},
function(){
const murano_glass_candy_ornament_hi = (() => {
  // 縞がねじれるヴェネツィア硝子飴飾り　12fps・48コマ
  const K = 0.998, OX = 0, OY = 0;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const GLASS = M("6c9cc4 98c4dc c0e0ec e4f4f8 fcffff", TX.none, 1.8);
  const BANDS = ["ac1038 e42c48 ff6c6c ffb0a0", "c88400 f4bc10 ffe048 fff8a8", "102c9c 2450dc 4c8cfc a0ccff", "0c7c58 18ac74 40dc98 b0f8cc"].map(c => M(c, TX.none, 1.4));
  const GOLD = M("8c5c10 c89420 f0c840 fff088", TX.speck, 1);
  const RAIN = ["#ff5c7c", "#ffac40", "#ffe860", "#6ce884", "#50c8ff", "#8c84ff", "#e07cf0"];
  // 斜めに置く。u:軸方向 v:直交
  const AX = 82, AY = 82, CA = Math.cos(-0.55), SA = Math.sin(-0.55);
  const W = (u, v) => [AX + u * CA - v * SA, AY + u * SA + v * CA];
  const half = u => 30 * Math.sqrt(Math.max(0, 1 - (u / 44) ** 2));
  function bodyShape() {
    const p = [];
    for (let i = 0; i <= 20; i++) { const u = -41 + i * 4.1; p.push(W(u, -Math.max(8, half(u)))); }
    for (let i = 20; i >= 0; i--) { const u = -41 + i * 4.1; p.push(W(u, Math.max(8, half(u)))); }
    return p;
  }
  function wing(s, key) {
    part(() => {
      const fanP = [W(s * 40, -7), W(s * 52, -14), W(s * 70, -24), W(s * 66, -12), W(s * 74, -5), W(s * 67, 3), W(s * 73, 13), W(s * 66, 14), W(s * 68, 24), W(s * 52, 15), W(s * 40, 7)];
      poly(fanP, GLASS, (x, y) => 0.6 - (x - AX) / 400 - (y - AY) / 400);
      for (let k = 0; k < 7; k++) {
        const v = -20 + k * 6.6, m = BANDS[k % 4];
        tube(smooth([W(s * 41, v * 0.22), W(s * 54, v * 0.66 + 3 * s), W(s * 67, v)], 5), 0.8, 2.2, m);
      }
      curve([W(s * 45, -9), W(s * 56, -15), W(s * 66, -21)], "#ffffff", 1);
    }, "#2c3c6c", key);
    part(() => {
      tube([W(s * 40, -8), W(s * 40, 8)], 4.4, 4.4, GOLD);
      tube([W(s * 45, -6), W(s * 45, 6)], 2.4, 2.4, GLASS);
    }, "#4c2c08", key + "n");
  }
  function scene(f, t) {
    wing(-1, "wl"); wing(1, "wr");
    const shape = bodyShape();
    part(() => { poly(shape, GLASS, (x, y) => 0.56 - (x - AX + y - AY) / 220); }, "#2c3c6c", "body");
    // ねじれる縞（ゆっくり流れる）
    const ph = f / 48 * TAU / 4;
    part(() => {
      const list = [];
      for (let k = 0; k < 8; k++) {
        const a = ph + k * TAU / 8 * 1, pts = [];
        for (let i = 0; i <= 20; i++) {
          const u = -37 + i * 3.7, q = a + u * 0.047;
          pts.push({ p: W(u, Math.sin(q) * half(u) * 0.82), z: Math.cos(q) });
        }
        list.push({ pts, k });
      }
      for (const front of [false, true]) for (const { pts, k } of list) {
        for (let i = 0; i < pts.length - 1; i++) {
          const z = (pts[i].z + pts[i + 1].z) / 2;
          if ((z > 0) !== front) continue;
          if (front) tube([pts[i].p, pts[i + 1].p], 2 + z * 1.4, 2 + z * 1.4, BANDS[k % 4]);
          else seg(pts[i].p[0], pts[i].p[1], pts[i + 1].p[0], pts[i + 1].p[1], ["#f090a4", "#f4dc8c", "#8ca8e4", "#8cd4b4"][k % 4], 2);
        }
      }
    }, "");
    // ガラスの厚みと艶
    ring(...W(0, 0), 2, 2, 0.5, "#ffffff");
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i], q = shape[(i + 1) % shape.length];
      const mx = AX + (p[0] - AX) * 0.93, my = AY + (p[1] - AY) * 0.93, nx = AX + (q[0] - AX) * 0.93, ny = AY + (q[1] - AY) * 0.93;
      seg(mx, my, nx, ny, my > AY + 6 ? "#7cc4e8" : "#e8fbff");
    }
    part(() => {
      tube([W(-28, -13), W(-14, -21), W(4, -23)], 1.4, 3, "#ffffff");
      ell(...W(13, -22), 2, 2, "#ffffff"); tube([W(8, 22), W(24, 17)], 1.2, 1.2, "#e4f8ff");
    }, "");
    // 虹色の光が走る
    const s = frac(f / 48 * 1.5) * 130 - 65;
    RAIN.forEach((c, k) => {
      const u = s + k * 2.4;
      if (Math.abs(u) < 40) for (let v = -half(u) + 3; v < half(u) - 3; v += 0.8) {
        const p = W(u - v * 0.3, v);
        if (((Math.round(p[0]) + Math.round(p[1])) & 1) === 0 || k === 3) put(Math.round(p[0]), Math.round(p[1]), hex(c));
      }
    });
    twinkle(f, 4, ...W(-24, -18), "#fff0a0", 9);
    twinkle(f, 20, ...W(58, -14), "#a0e8ff", 7);
    twinkle(f, 34, ...W(20, 18), "#ffb0e0", 6);
    twinkle(f, 42, ...W(-62, 6), "#c0ffb0", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return murano_glass_candy_ornament_hi;
},
function(){
const raw_indigo_vat_foam_hi = (() => {
  // 紫青の泡の花が咲く藍甕の染液素材　12fps・48コマ
  const K = 0.998, OX = 0, OY = -8;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const CLAY = M("38160e 5c2816 843c20 a8562c c8743c e49c60", TX.speck, 0.4);
  const GLAZE = M("120c28 1c1844 2c2c6c 444c94", TX.speck, 1.2);
  const DYE = M("04082c 0a1450 142478 2038a0 3858c0 6c8cdc", TX.none, 1);
  const FOAM = M("2c146c 442498 6440bc 8c68dc b898f0 e4d4ff", TX.speck, 1);
  const FOAM2 = M("182070 2c3c9c 4864c4 789ce4 b4d0fc", TX.speck, 1);
  const LEAF = M("14443c 20644c 389060 6cbc70", TX.soft, 0.5);
  const CX = 82, CY = 70;
  function vat() {
    part(() => {
      const p = smooth([[24, CY], [14, 92], [20, 120], [38, 142], [58, 150], [106, 150], [126, 142], [144, 120], [150, 92], [140, CY], [24, CY]], 6);
      poly(p, CLAY, (x, y) => cylX(12, 152)(x) - Math.max(0, y - 120) / 90 + (noise(x * 0.06, y * 0.06) - 0.5) * 0.25);
      for (const [y, x0, x1] of [[96, 15, 149], [101, 16, 148], [132, 29, 135]]) { curve([[x0, y], [50, y + 9], [82, y + 11], [114, y + 9], [x1, y]], "#3c180c", 2); curve([[x0, y + 2], [50, y + 11], [82, y + 13], [114, y + 11], [x1, y + 2]], "#e09458", 1); }
      for (let x = 26; x < 140; x += 12) { const y = 116 + 8 * Math.max(0, 1 - ((x - 82) / 60) ** 2); curve([[x, y], [x + 3, y + 4], [x + 6, y - 1], [x + 9, y + 3]], "#f0b074", 1); }
      // 垂れた藍の染み
      for (const [x, l, w] of [[38, 20, 3.4], [52, 34, 2.6], [112, 26, 3], [128, 14, 2.4]]) { tube([[x, 80], [x + 1, 80 + l]], w, w * 0.6, GLAZE); ell(x + 1, 81 + l, w * 0.8, w, GLAZE); }
      curve([[26, 88], [24, 106], [32, 126]], "#f4c088", 3);
    }, "#1c0808", "body");
    part(() => {
      ell(CX, CY, 64, 25, CLAY);
      ring(CX, CY, 61, 23, 2, CLAY);
      ell(CX, CY + 0.5, 55, 19.5, GLAZE);
      ring(CX, CY, 63, 24, 0.6, "#f4bc84", 3.2, 5.2);
    }, "#1c0808", "rim");
    part(() => {
      area(30, 52, 134, 92, DYE, (x, y) => {
        const d = ((x - CX) / 51) ** 2 + ((y - CY - 2) / 16.5) ** 2;
        return d > 1 ? null : 0.3 + (y - CY) / 60 + Math.sin(Math.hypot(x - CX, (y - CY - 2) * 2.6) * 0.34) * 0.09 - (d > 0.82 ? 0.14 : 0);
      });
    }, "#08082c", "dye");
  }
  function bubble(x, y, r, m) {
    ell(x, y, r + 0.7, r + 0.7, "#2c1868");
    ell(x, y, r, r, m);
    if (r > 2) { put(Math.round(x - r * 0.4), Math.round(y - r * 0.45), hex("#ffffff")); put(Math.round(x - r * 0.4) + 1, Math.round(y - r * 0.45), hex("#f0e8ff")); }
  }
  // こんもりした泡の花
  const mound = [];
  for (const [n, rx, ry, lift, r] of [[16, 30, 10, 0, 6], [13, 23, 8, 8, 6.4], [9, 16, 6, 16, 6.6], [6, 9, 4, 23, 6.2], [1, 0, 0, 29, 7]]) {
    for (let i = 0; i < n; i++) { const a = i * TAU / n + lift; mound.push([CX + Math.cos(a) * rx, CY - lift + Math.sin(a) * ry, r - 0.6 + hash(i, lift) * 1.6, lift + i]); }
  }
  mound.sort((a, b) => a[1] - b[1]);
  function scene(f, t) {
    vat();
    part(() => {
      mound.forEach(([x, y, r, s], i) => {
        const b = Math.sin(t * 2 + s * 1.3);
        bubble(x, y + b * 0.8, r + b * 0.45, i % 3 === 1 ? FOAM2 : FOAM);
        if (i % 2) bubble(x + 4, y - 2 + b, 2.4, i % 4 === 1 ? FOAM : FOAM2);
      });
      // 花びら状の泡
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + 0.2, x = CX + Math.cos(a) * 11, y = CY - 30 + Math.sin(a) * 6;
        ell(x, y, 7.4, 3.6, k & 1 ? FOAM2 : FOAM, Math.atan2(Math.sin(a) * 0.6, Math.cos(a)));
      }
      bubble(CX, CY - 32, 6 + Math.sin(t * 2) * 0.6, FOAM);
      for (let k = 0; k < 6; k++) bubble(CX + Math.cos(k * 1.05) * 4, CY - 34 + Math.sin(k * 1.05) * 2.4, 1.8, FOAM2);
    }, "#180c50", "mound" + (f % 24));
    // 縁でふつふつ盛り上がる泡
    part(() => {
      for (let k = 0; k < 22; k++) {
        const a = k * TAU / 22 + hash(k, 2) * 0.2, u = frac(f / 24 + hash(k, 9));
        const r = u < 0.85 ? 1.2 + u * 3.2 : 0;
        if (r) bubble(CX + Math.cos(a) * 47, CY + 2 + Math.sin(a) * 14.6 - u * 1.5, r, k % 3 ? FOAM2 : FOAM);
        else { const x = CX + Math.cos(a) * 47, y = CY + Math.sin(a) * 14.6; for (let q = 0; q < 5; q++) put(Math.round(x + Math.cos(q * 1.26) * 5), Math.round(y + Math.sin(q * 1.26) * 4), hex("#d8c8ff")); }
      }
    }, "");
    // 藍の葉
    part(() => {
      for (const [x, y, a, l] of [[24, 142, -0.5, 13], [36, 149, 0.15, 12], [140, 143, 0.55, 13], [126, 150, -0.1, 11]]) {
        const s = a + Math.round(Math.sin(t) * 3) / 3 * (x < CX ? 0.05 : -0.05);
        ell(x, y, l, l * 0.46, LEAF, s);
        seg(x - Math.cos(s) * l, y - Math.sin(s) * l, x + Math.cos(s) * l * 0.8, y + Math.sin(s) * l * 0.8, "#a4dc88");
        for (let k = -1; k <= 1; k++) { const px = x + Math.cos(s) * k * 5, py = y + Math.sin(s) * k * 5; seg(px, py, px + 3, py - 3.4, "#6cbc70"); }
      }
    }, "#08241c", "leaf" + Math.round(Math.sin(t) * 3));
    twinkle(f, 8, CX - 6, CY - 38, "#d8c0ff", 7);
    twinkle(f, 26, CX + 22, CY - 10, "#c0d8ff", 5);
    twinkle(f, 40, 36, 66, "#c0d8ff", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return raw_indigo_vat_foam_hi;
},
function(){
const indian_bansuri_flute_hi = (() => {
  // 赤金糸を巻いたインドの竹横笛バンスリ　12fps・48コマ
  const K = 0.903, OX = 8, OY = 0;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const BAMBOO = M("4c1c08 7c3408 ac5810 d88420 f4ac38 ffd468", TX.none, 1.6);
  const RED = M("5c0818 941020 cc2428 f04c3c ff8c6c", TX.weave, 0.8);
  const GOLD = M("8c5808 c08c10 ecbc28 ffe45c fff8b8", TX.weave, 1.2);
  const A = [18, 132], B = [148, 54];
  const DX = (B[0] - A[0]), DY = (B[1] - A[1]), L = Math.hypot(DX, DY), UX = DX / L, UY = DY / L;
  const W = (u, v) => [A[0] + UX * u - UY * v, A[1] + UY * u + UX * v];
  const R = 10;
  function flute() {
    part(() => {
      tube([W(0, 0), W(L, 0)], R, R, BAMBOO);
      // 竹の繊維と節
      for (let k = 0; k < 90; k++) { const u = 4 + hash(k, 1) * (L - 14), v = -7 + hash(1, k) * 14; seg(...W(u, v), ...W(u + 3 + hash(k, k) * 8, v), hash(k, 5) > 0.5 ? "#a85410" : "#e8a030"); }
      for (const u of [33, 124]) { tube([W(u, -R), W(u, R)], 1.6, 1.6, M("5c2808 8c440c b46414 d88c28")); seg(...W(u + 3, -R + 2), ...W(u + 3, R - 3), "#ffd468"); }
      seg(...W(3, -5.6), ...W(L - 4, -5.6), "#ffe490", 2);
      seg(...W(4, 7), ...W(L - 4, 7), "#6c2c08");
    }, "#2c0c04", "tube");
    part(() => {
      const holes = [28, 44, 57, 70, 83, 96, 109];
      // 吹き口と七つの指穴
      for (const u of holes.slice(1).concat([134])) {
        const big = u === 134 ? 1.25 : 1;
        ell(...W(u, -0.5), 4.4 * big, 3.8 * big, "#6c300c", Math.atan2(UY, UX));
        ell(...W(u + 0.4, -0.2), 3.3 * big, 2.8 * big, "#1c0804", Math.atan2(UY, UX));
        ring(...W(u, -0.5), 4 * big, 3.6 * big, 0.6, "#ffd880", 0.2, 2.2);
      }
      // 端の切り口
      const e = W(L, 0); ell(e[0], e[1], 4.4, R, M("8c440c b46414 d88c28 f4ac38"), Math.atan2(UY, UX));
      ell(e[0], e[1], 2.4, R - 3.6, "#1c0804", Math.atan2(UY, UX));
    }, "#2c0c04", "holes");
    part(() => {
      for (const [u, w] of [[5, 9], [19, 7], [117, 6], [145, 6]]) {
        const cu = Math.min(u, L - 7);
        for (let k = 0; k < w; k += 3) tube([W(cu + k, -R - 0.4), W(cu + k, R + 0.4)], 1.9, 1.9, (k / 3) % 2 ? GOLD : RED);
      }
    }, "#2c0408", "threads");
  }
  function note(x, y, s, col, core) {
    ell(x, y, s + 1, s * 0.8 + 1, "#8c5808", -0.4); ell(x, y, s, s * 0.8, col, -0.4);
    seg(x + s - 1, y, x + s - 1, y - s * 3, col, 2); curve([[x + s, y - s * 3], [x + s * 2.2, y - s * 2], [x + s * 1.8, y - s]], col, 2);
    put(Math.round(x - 1), Math.round(y - 1), hex(core));
  }
  function scene(f, t) {
    flute();
    // 房飾り
    const s = Math.sin(t) * 4;
    part(() => {
      const p = W(21, R);
      tube(smooth([p, [p[0] + 4 + s * 0.3, p[1] + 9], [p[0] + 6 + s * 0.7, p[1] + 17]], 5), 1.3, 1.3, RED);
      const q = [p[0] + 6 + s * 0.7, p[1] + 19];
      ell(q[0], q[1], 4, 4, GOLD);
      for (let k = -4; k <= 4; k++) curve([[q[0] + k * 0.5, q[1] + 3], [q[0] + k * 1.2 + s * 0.2, q[1] + 11], [q[0] + k * 1.7 + s * 0.5, q[1] + 19 - Math.abs(k) * 0.6]], k % 2 ? "#f04c3c" : "#b4141c", 1);
      seg(q[0] - 4, q[1] + 5, q[0] + 4, q[1] + 5, "#ffe45c", 2);
    }, "#2c0408");
    // 黄金の音粒
    fx(() => {
      const src = W(134, -R - 2);
      for (let k = 0; k < 7; k++) {
        const u = frac(f / 48 + k / 7);
        const x = src[0] - u * 92 + Math.sin(u * 9 + k) * 6, y = src[1] - 4 - Math.sin(u * Math.PI * 0.7) * 20 - (k % 3) * 4 + u * 4;
        const size = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 4;
        if (size < 1) continue;
        if (k % 2 === 0 && size > 2) note(x, y, size, "#ffbc20", "#fffbd0");
        else { ell(x, y, size * 0.8 + 1, size * 0.8 + 1, "#d89418"); ell(x, y, size * 0.8, size * 0.8, "#ffd83c"); ell(x - 0.6, y - 0.6, size * 0.3, size * 0.3, "#fffbe0"); }
      }
    });
    twinkle(f, 2, ...W(74, -7), "#fff0a0", 7);
    twinkle(f, 24, ...W(143, -8), "#fff0a0", 6);
    twinkle(f, 36, ...W(10, -6), "#ffd0a0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return indian_bansuri_flute_hi;
},
function(){
const copper_egg_whisk_bowl_hi = (() => {
  // 銅の丸ボウルと泡立つメレンゲ鉢　12fps・48コマ
  const K = 0.964, OX = 2, OY = 7;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const COPPER = M("42100c 6c2010 9c3818 cc5a28 ec8844 ffbc7c ffe4bc", TX.brush, 1.8);
  const INNER = M("5c1c10 8c3418 b45424 d87c3c f4ac6c", TX.speck, 0.6);
  const MERI = M("a8a4cc ccc8e4 e8e4f4 faf8ff ffffff", TX.soft, 1);
  const STEEL = M("3c405c 686c88 98a0b8 ccd4e4 ffffff", TX.brush, 1.6);
  const CX = 80, CY = 84;
  function bowlBack() {
    part(() => {
      ell(CX, CY, 70, 22, COPPER);
      ell(CX, CY + 0.6, 64, 18.6, INNER);
    }, "#24080c", "back");
  }
  function bowlFront() {
    part(() => {
      const p = [];
      for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 24; p.push([CX + Math.cos(a) * 68, CY + 2 + Math.sin(a) * 20]); }
      const low = smooth([[12, CY + 2], [18, 112], [36, 136], [58, 146], [102, 146], [124, 136], [142, 112], [148, CY + 2]], 6);
      poly(low.concat(p), COPPER, (x, y) => {
        const u = (x - CX) / 68, v = (y - CY - 20) / 46;
        let v2 = 0.66 - u * 0.24 - v * 0.24 + Math.cos(u * 4.4 + 1.4) * 0.1;
        if (u > 0.82) v2 += 0.16;
        return v2;
      });
      // 打ち出しの槌目
      for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) {
        const x = 24 + i * 9.4 + (j % 2) * 4.7, y = 110 + j * 7;
        const q = ((x - CX) / 62) ** 2 + ((y - 96) / 46) ** 2;
        if (q < 1) { curve([[x - 2.6, y + 1], [x, y + 2.6], [x + 2.6, y + 1]], "#ffc084", 1); curve([[x - 2.2, y - 1], [x, y - 2], [x + 2.2, y - 1]], "#8c2c14", 1); }
      }
      curve([[20, 100], [27, 118], [40, 132]], "#ffe8c8", 3); curve([[30, 102], [34, 110]], "#fff4e0", 2);
      ring(CX, CY + 2, 68, 20, 2.6, COPPER, 0, Math.PI);
      seg(58, 147, 102, 147, "#cc5a28", 2);
    }, "#24080c", "front");
    part(() => {
      ring(146, 98, 7, 9, 2.2, COPPER);
      ell(145, 90, 3.4, 3.4, STEEL);
    }, "#24080c", "loop");
  }
  function peak(x, y, w, h, lean, m) {
    const tip = [x + lean, y - h];
    const p = smooth([[x - w, y], [x - w * 0.62, y - h * 0.32], [x - w * 0.14 + lean * 0.3, y - h * 0.68], [tip[0] - 1, tip[1] + 1], [tip[0] + 2.6, tip[1] + 2], [x + w * 0.24 + lean * 0.4, y - h * 0.6], [x + w * 0.7, y - h * 0.26], [x + w, y]], 4);
    part(() => {
      poly(p.concat([[x + w * 0.5, y + 6], [x - w * 0.5, y + 6]]), m, (px, py) => 0.72 - (px - x - lean * (y - py) / h) / (w * 2.6) - (py - y + h) / (h * 4));
      curve([[x - w * 0.55, y - h * 0.18], [x - w * 0.14 + lean * 0.3, y - h * 0.55], [tip[0], tip[1] + 3]], "#ffffff", 1);
      curve([[x + w * 0.5, y - h * 0.1], [x + w * 0.1 + lean * 0.3, y - h * 0.4], [x + lean * 0.7, y - h * 0.7]], "#b8b4dc", 1);
    }, "#6c648c");
  }
  function scene(f, t) {
    bowlBack();
    part(() => {
      ell(CX, CY + 1, 61, 15.6, MERI);
      for (const [x, y, rx, ry] of [[38, 84, 20, 11], [66, 78, 24, 14], [102, 80, 24, 13], [124, 86, 17, 9], [56, 90, 22, 10], [92, 91, 26, 10]]) ell(x, y, rx, ry, MERI);
    }, "#6c648c", "mer");
    const j = Math.sin(t * 2) * 2.6, j2 = Math.sin(t * 2 + 2) * 2.2;
    peak(40, 84, 14, 26, -5 + j2, MERI);
    peak(64, 77, 17, 40, 4 + j, MERI);
    peak(122, 86, 13, 22, 5 + j, MERI);
    // 泡立て器がくるりと回る
    const hx = 101 + Math.cos(t) * 7, hy = 90 + Math.sin(t) * 3;
    const tx = 136 + Math.cos(t) * 5, ty = 22 + Math.sin(t) * 3;
    part(() => {
      const dx = tx - hx, dy = ty - hy, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
      const at = (u, v) => [hx + ux * u - uy * v, hy + uy * u + ux * v];
      for (let k = 0; k < 4; k++) {
        const w = Math.cos(t * 2 + k * Math.PI / 4) * 17;
        const loop = [at(38, -2), at(26, w * 0.72), at(9, w), at(0, w * 0.45), at(-2, 0), at(0, -w * 0.45), at(9, -w), at(26, -w * 0.72), at(38, 2)];
        tube(smooth(loop, 5), 1.3, 1.3, STEEL);
      }
      tube([at(36, 0), at(44, 0)], 4.4, 4.4, STEEL);
      tube([at(45, 0), [tx, ty]], 5.6, 6.2, M("4c2010 7c3c18 ac6428 d89848", TX.wood, 1));
      for (const u of [48, 52]) tube([at(u, -6), at(u, 6)], 1.2, 1.2, STEEL);
      ring(tx + ux * 8, ty + uy * 8, 4, 4, 1.2, STEEL);
    }, "#1c1428");
    peak(88, 94, 15, 22, -4 + j2, MERI);
    peak(52, 96, 12, 15, 3 - j, MERI);
    bowlFront();
    twinkle(f, 6, 68 + j, 41, "#c8d8ff", 6);
    twinkle(f, 22, 26, 112, "#ffe0b0", 8);
    twinkle(f, 38, 132, 108, "#ffe0b0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return copper_egg_whisk_bowl_hi;
},
function(){
const fx_prism_shard_shatter_hi = (() => {
  // 虹色の菱形結晶片が弾け散る破砕光　12fps・48コマ
  const K = 1.021, OX = -3, OY = -1;
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(NN), over = new Uint32Array(NN);
  const pool = [], cache = new Map(), hexes = {}, ramps = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から、影は青紫寄り・光は暖白寄りの多段階色を作る
  function ramp(list) {
    let out = ramps.get(list);
    if (out) return out;
    const src = list.split(" ").map(s => hex("#" + s));
    src.unshift(mix(src[0], hex("#1a0b30"), 0.32));
    src.push(mix(src[src.length - 1], hex("#fffcea"), 0.45));
    const n = (src.length - 1) * 2 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 1); out[i] = mix(src[k], src[k + 1], i / 2 - k); }
    ramps.set(list, out);
    return out;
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
  const frac = v => v - Math.floor(v);
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    none: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = frac(y * 0.17 + noise(x * 0.035, y * 0.09) * 2.6); return (w < 0.14 ? -0.17 : w < 0.26 ? 0.09 : 0) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.11; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.045 : -0.055) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.965 ? 0.14 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.75) - 0.5) * 0.12,
    paper: (x, y) => (hash(x, y) - 0.5) * 0.055 + (noise(x * 0.22, y * 0.07) - 0.5) * 0.06,
    enamel: (x, y) => { const w = noise(x * 0.05 + 7, y * 0.16); return (w > 0.66 ? (w - 0.66) * 0.55 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.03; },
    crust: (x, y) => (noise(x * 0.34, y * 0.34) - noise(x * 0.34 - 0.5, y * 0.34 - 0.5)) * 0.55 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.24,
    bone: (x, y) => (noise(x * 0.07, y * 0.07) - 0.5) * 0.09 + (hash(x >> 1, y >> 1) > 0.95 ? -0.09 : 0),
    fibre: (x, y) => (noise(x * 0.7 + y * 0.2, y * 0.12) - 0.5) * 0.2
  };
  function M(colors, tex, shine) { return { r: ramp(colors), tex: tex || TX.soft, sh: shine || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(SY & 3) * 4 + (SX & 3)] / 16 - 0.47) * 0.065;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const fX = x => OX + x * K, fY = y => OY + y * K;
  let SX = 0, SY = 0;
  function pset(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function put(x, y, c) { pset(Math.round(fX(x)), Math.round(fY(y)), c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(2, Math.floor(fX(x0))), xb = Math.min(N - 3, Math.ceil(fX(x1)));
    const ya = Math.max(2, Math.floor(fY(y0))), yb = Math.min(N - 3, Math.ceil(fY(y1)));
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K;
      for (let X = xa; X <= xb; X++) { SX = X; SY = Y; const c = fn((X - OX) / K, y); if (c) pset(X, Y, c); }
    }
  }
  function lit(m, nx, ny, nz, x, y) {
    let t = (-0.46 * nx - 0.58 * ny + 0.66 * nz + 0.42) / 1.42;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.1;
    if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.sh; }
    return shade(m, t, x, y);
  }
  // 球面の陰影を持つ楕円。mが文字列なら単色
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R - 1, cy - R - 1, cx + R + 1, cy + R + 1, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  // 太さが変わる丸棒（曲線も可）
  const DB = new Float32Array(NN).fill(9), NX = new Float32Array(NN), NY = new Float32Array(NN);
  function tube(pts, r0, r1, m) {
    const flat = typeof m === "string" ? hex(m) : 0;
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = len[len.length - 1] || 1;
    let a = N, b = N, c = 0, d = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l2 = dx * dx + dy * dy || 1;
      const w0 = r0 + (r1 - r0) * len[i] / L, dw = (r1 - r0) * (len[i + 1] - len[i]) / L, R = Math.max(w0, w0 + dw) * 1.04;
      const xa = Math.max(2, Math.floor(fX(Math.min(p[0], q[0]) - R))), xb = Math.min(N - 3, Math.ceil(fX(Math.max(p[0], q[0]) + R)));
      const ya = Math.max(2, Math.floor(fY(Math.min(p[1], q[1]) - R))), yb = Math.min(N - 3, Math.ceil(fY(Math.max(p[1], q[1]) + R)));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let Y = ya; Y <= yb; Y++) {
        const y = (Y - OY) / K;
        for (let X = xa; X <= xb; X++) {
          const x = (X - OX) / K;
          let u = ((x - p[0]) * dx + (y - p[1]) * dy) / l2;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - p[0] - u * dx, ey = y - p[1] - u * dy, w = w0 + dw * u, v = (ex * ex + ey * ey) / (w * w), j = Y * N + X;
          if (v < DB[j]) { DB[j] = v; NX[j] = ex / w; NY[j] = ey / w; }
        }
      }
    }
    for (let Y = b; Y <= d; Y++) {
      for (let X = a; X <= c; X++) {
        const j = Y * N + X, v = DB[j];
        if (v === 9) continue;
        DB[j] = 9;
        if (v > 1.05) continue;
        SX = X; SY = Y;
        pset(X, Y, flat || lit(m, NX[j], NY[j], Math.sqrt(Math.max(0, 1 - v)), (X - OX) / K, (Y - OY) / K));
      }
    }
  }
  // 楕円の輪（断面が丸い）。a0〜a1で一部だけ描ける
  function ring(cx, cy, rx, ry, th, m, a0, a1) {
    const pts = [], s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.max(8, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 5));
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    tube(pts, th, th, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 多角形。fnで明るさを指定、なければ左上光＋面取り
  const PM = new Uint8Array(NN);
  function poly(p, m, fn) {
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = N, b = N, c = -N, d = -N;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const ya = Math.max(2, Math.floor(fY(b))), yb = Math.min(N - 3, Math.ceil(fY(d))), spans = [];
    for (let Y = ya; Y <= yb; Y++) {
      const y = (Y - OY) / K + 0.01, xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y)) xs.push((xj - xi) * (y - yi) / (yj - yi) + xi);
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.ceil(fX(xs[i] - 0.01))), x1 = Math.min(N - 3, Math.floor(fX(xs[i + 1] - 0.01)));
        if (x1 < x0) continue;
        PM.fill(1, Y * N + x0, Y * N + x1 + 1);
        spans.push(Y, x0, x1);
      }
    }
    for (let k = 0; k < spans.length; k += 3) {
      const Y = spans[k], y = (Y - OY) / K;
      for (let X = spans[k + 1]; X <= spans[k + 2]; X++) {
        if (flat) { pset(X, Y, flat); continue; }
        const x = (X - OX) / K, i = Y * N + X;
        let t = fn ? fn(x, y) : 0.82 - ((x - a) / (c - a || 1) * 0.28 + (y - b) / (d - b || 1) * 0.36);
        if (!PM[i - 2 * N - 1]) t += 0.2;
        else if (!PM[i + 2 * N + 2]) t -= 0.18;
        SX = X; SY = Y;
        pset(X, Y, shade(m, t, x, y));
      }
    }
    for (let k = 0; k < spans.length; k += 3) PM.fill(0, spans[k] * N + spans[k + 1], spans[k] * N + spans[k + 2] + 1);
  }
  // 円柱の陰影（横方向）
  const cylX = (x0, x1) => x => { const u = (x - x0) / (x1 - x0) * 2 - 1; return 0.16 + 0.68 * Math.max(0, Math.cos(u * 1.25 + 0.5)) + (u > 0.86 ? 0.14 : 0); };
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    const x0 = Math.round(fX(Math.round(x))), y0 = Math.round(fY(Math.round(y)));
    const x1 = Math.max(x0 + 1, Math.round(fX(Math.round(x) + w))), y1 = Math.max(y0 + 1, Math.round(fY(Math.round(y) + h)));
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) pset(X, Y, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1, ax = fX(x0), ay = fY(y0), dx = fX(x1) - ax, dy = fY(y1) - ay;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(ax + dx * i / n) - h, y = Math.round(ay + dy * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) pset(x + a, y + b, col);
    }
  }
  function smooth(p, steps) {
    const out = [], n = steps || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) {
    const q = smooth(p, 6);
    for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w);
  }
  // 点pを中心(cx,cy)でa回転
  function rot(cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return (x, y) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  // 部品を輪郭と落ち影つきで重ねる。keyがあれば1回だけ描いて再利用（dx,dyでずらせる）
  function part(fn, line, key, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(NN);
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      cur = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
      fn();
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
          const i = y * N + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) ol.push(i);
          else if (buf[i - 2 * N - 2] || buf[i - 3 * N - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf); cur = prev; bx0 = a; by0 = b; bx1 = c; by1 = d;
      L = { idx, col, ol, sh };
      if (key) cache.set(key, L);
    }
    const off = Math.round((dy || 0) * K) * N + Math.round((dx || 0) * K);
    const edge = line === "" ? 0 : hex(line || "#2b1a2e");
    if (edge) {
      for (const i of L.sh) { const j = i + off, c = cur[j]; if (c) cur[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) { const j = i + off; if (cur[j]) cur[j] = edge; }
    }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + off, x = j % N, y = (j / N) | 0;
      pset(x, y, L.col[i]);
    }
  }
  // 外周線の上に重ねる光や湯気
  function fx(fn) { const p = cur; cur = over; fn(); cur = p; }
  function star(x, y, r, c) {
    if (r < 1) return;
    fx(() => {
      x = Math.round(x); y = Math.round(y); r = Math.round(r);
      const col = c || "#ffd94a";
      for (let k = 2; k <= r + 1; k++) {
        const s = k > r * 0.6 ? col : "#ffffff";
        rect(x - k, y, 1, 1, s); rect(x + k, y, 1, 1, s); rect(x, y - k, 1, 1, s); rect(x, y + k, 1, 1, s);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 3) { rect(x - 2, y - 2, 1, 1, col); rect(x + 2, y - 2, 1, 1, col); rect(x - 2, y + 2, 1, 1, col); rect(x + 2, y + 2, 1, 1, col); }
    });
  }
  // 48コマ周期で at から一瞬きらめく
  function twinkle(f, at, x, y, c, big) {
    const k = (f - at + 48) % 48;
    if (k < 10) star(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * (big || 6), c);
  }
  // 立ちのぼる湯気・煙。縁色/中色/芯色
  function steam(x, y, h, f, seed, cols, wide) {
    const [e, b, w] = cols || ["#b4a8c8", "#eceaf6", "#ffffff"];
    fx(() => {
      const dots = [];
      for (let k = 0; k <= h; k++) {
        const ph = frac(k / 44 - f / 24 + seed * 0.37);
        if (ph > 0.7) continue;
        const u = k / h, sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed * 2) * (1.5 + u * 5);
        const r = (wide || 2.6) * Math.sin((ph + 0.08) / 0.8 * Math.PI) * (1 - u * 0.45);
        if (r > 0.6) dots.push([sx, y - k, r]);
      }
      for (const d of dots) ell(d[0], d[1], d[2] + 1, d[2] + 1, e);
      for (const d of dots) ell(d[0], d[1], d[2], d[2], b);
      for (const d of dots) if (d[2] > 1.7) ell(d[0] - 0.6, d[1] - 0.4, d[2] - 1.4, d[2] - 1.4, w);
    });
  }
  // 暗い外周線を付けて出力
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = over[i] || main[i];
        if (!c) {
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 26 + (n >> 16 & 255) * 0.22 | 0);
        }
        data[i] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const CX = 82, CY = 82;
  const HUE = [
    ["9c0c38 e02050 ff5c70 ffa0a8", "#ff4870"], ["a85004 e88408 ffb428 ffe078", "#ffa418"], ["a89404 e8cc10 fff048 fffcb0", "#f4d818"],
    ["087838 18b448 58e464 c0fca8", "#28c850"], ["087088 10a8c8 40dcec b4fcfc", "#18bcd8"], ["102ca8 2c5cec 5c98ff b4d4ff", "#3c6cf4"], ["481c9c 7838d8 a868fc d8b8ff", "#8c48e8"]];
  const MATS = HUE.map(h => M(h[0], TX.none, 1.5));
  // 多面体の結晶片
  function shard(x, y, len, wid, ang, spin, c) {
    if (len < 2.5) return;
    const r = rot(x, y, ang), w = wid * (0.45 + 0.55 * Math.abs(Math.cos(spin))), off = Math.sin(spin) * wid * 0.4;
    const tip = r(x + len, y), tail = r(x - len * 0.62, y), up = r(x - len * 0.08, y - w), dn = r(x + len * 0.12, y + w), mid = r(x + len * 0.04, y + off);
    const m = MATS[c % 7], face = k => () => k + Math.sin(spin + k * 6) * 0.14;
    part(() => {
      poly([tip, up, mid], m, face(0.86)); poly([up, tail, mid], m, face(0.6));
      poly([tail, dn, mid], m, face(0.24)); poly([dn, tip, mid], m, face(0.44));
      seg(tip[0], tip[1], mid[0], mid[1], "#ffffff"); seg(mid[0], mid[1], tail[0], tail[1], HUE[c % 7][1]);
      if (len > 8) { seg(up[0], up[1] + 1, tip[0] - (tip[0] - up[0]) * 0.3, tip[1] - (tip[1] - up[1]) * 0.3 + 1, "#ffffff"); }
    }, "#2c1044");
  }
  function scene(f, t) {
    const beat = f / 24;
    // 衝撃の輪
    fx(() => {
      for (let w = 0; w < 2; w++) {
        const u = frac(beat + w * 0.5), rad = 18 + u * 52;
        for (let a = 0; a < 240; a++) {
          const q = a * TAU / 240;
          if (a % 20 < 3 + u * 12) continue;
          const x = CX + Math.cos(q) * rad, y = CY + Math.sin(q) * rad;
          rect(x, y, u < 0.45 ? 2 : 1, u < 0.45 ? 2 : 1, HUE[Math.floor(a / 240 * 7)][1]);
        }
      }
    });
    // 放射状に飛び散る結晶
    const list = [];
    for (let i = 0; i < 14; i++) list.push({ u: frac(f / 48 + i * 5 / 14), a: i * TAU / 14 + 0.12, i });
    list.sort((p, q) => q.u - p.u);
    for (const { u, a, i } of list) {
      const d = 17 + Math.sqrt(u) * 45, grow = Math.min(1, u * 5 + 0.25) * (u > 0.75 ? (1 - u) * 4 : 1);
      const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d;
      shard(x, y, (i % 2 ? 11 : 14) * grow, (i % 2 ? 5.4 : 7) * grow, a + Math.sin(u * TAU) * 0.35, u * TAU * 2 + i, i);
      if (u > 0.75) star(x, y, (u - 0.75) * 24, HUE[i % 7][1]);
    }
    // 小さな破片
    for (let i = 0; i < 18; i++) {
      const u = frac(f / 24 + hash(i, 4)), a = i * TAU / 18 + 0.33, d = 20 + u * 48;
      const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d;
      if (u < 0.88) part(() => { const s = 3.6 * (1 - u) + 1.2, r = rot(x, y, t * 3 + i); poly([r(x + s * 1.4, y), r(x, y - s), r(x - s, y), r(x, y + s)], MATS[(i * 3) % 7], () => 0.75); }, "#2c1044");
    }
    // 中央の白い閃光
    const p = 1 + Math.sin(t * 4) * 0.12;
    part(() => {
      const burst = [];
      for (let k = 0; k < 24; k++) {
        const a = k * TAU / 24 + t / 12, r = (k % 2 ? 10 : k % 6 === 0 ? 34 : k % 4 === 0 ? 25 : 19) * p;
        burst.push([CX + Math.cos(a) * r, CY + Math.sin(a) * r]);
      }
      poly(burst, "#8cd8ff");
      poly(burst.map(q => [CX + (q[0] - CX) * 0.78, CY + (q[1] - CY) * 0.78]), "#e8fcff");
      ell(CX, CY, 13 * p, 13 * p, "#ffe8a8");
      ell(CX, CY, 11 * p, 11 * p, "#fffbe0");
      ell(CX, CY, 8 * p, 8 * p, "#ffffff");
    }, "#4c4ca8");
    fx(() => { for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + TAU / 8 - t / 12; seg(CX, CY, CX + Math.cos(a) * 20 * p, CY + Math.sin(a) * 20 * p, "#ffffff", 2); } });
    star(CX, CY, 20 * p, "#a8e8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return fx_prism_shard_shatter_hi;
}
]);
