window.pixelBatch("8021-hi",[
function(){
const ui_camp_tent_rest_hi = (() => {
  // 焚き火と三角テントの野営回復UI　12fps・48コマ
  const K = 0.998, OX = 0, OY = -1;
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

  const GOLD = M("6c3c10 a86c1c d89c30 f8cc58 ffec9c fffbe0", TX.brush, 1.6);
  const NIGHT = M("0c1038 162058 243478 344c94 4c68ac", TX.none);
  const BLUE = M("102868 1c4498 2c68c4 4c94e4 84c4f8 c0e8ff", TX.weave, 0.8);
  const FLAP = M("081440 102460 1c3c84 2c58a8", TX.weave);
  const EARTH = M("2c2c38 3c4438 4c6038 6c8044", TX.speck);
  const WOOD = M("3c1c10 6c3418 98542c c47c40", TX.woodV, 0.5);
  const STONE = M("54546c 7c7c94 a8a8bc d4d4e0", TX.stone);
  const HEAL = M("0c6c3c 1ca454 48d474 8cf4a0 d0ffd4", TX.none, 1.6);
  const CX = 82, CY = 84;
  function back() {
    part(() => {
      ell(CX, CY, 70, 70, GOLD);
      ell(CX, CY, 62, 62, M("4c2c10 6c4418 8c6020"));
    }, "#2c1808", "ring");
    part(() => {
      area(CX - 60, CY - 60, CX + 60, CY + 60, NIGHT, (x, y) => Math.hypot(x - CX, y - CY) > 59.5 ? null : 0.05 + (y - CY + 60) / 150);
      for (let k = 0; k < 46; k++) { const x = CX - 52 + hash(k, 1) * 104, y = CY - 52 + hash(1, k) * 56; if (Math.hypot(x - CX, y - CY) < 55) put(Math.round(x), Math.round(y), hex(k % 5 ? "#8ca0d8" : "#fff4c8")); }
      // 遠くの森
      for (let x = CX - 52; x <= CX + 52; x += 7) { const h = 10 + hash(x, 3) * 12; poly([[x - 6, 110], [x, 110 - h], [x + 6, 110]], M("081830 0c2440 143450"), (px, py) => px < x ? 0.7 : 0.4); }
      area(CX - 60, 108, CX + 60, CY + 60, EARTH, (x, y) => Math.hypot(x - CX, y - CY) > 59.5 || y < 108 + Math.sin(x * 0.07) * 3 ? null : 0.62 - (y - 108) / 70);
    }, "", "sky");
    part(() => {
      ring(CX, CY, 66, 66, 0.8, "#fff4b8", 3.3, 5.3);
      ring(CX, CY, 62, 62, 1.2, "#3c2008");
      for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + TAU / 24; ell(CX + Math.cos(a) * 66, CY + Math.sin(a) * 66, 2.8, 2.8, M("8c5418 c8902c f0c850 fff0a0", TX.none, 1.5)); }
    }, "", "studs");
  }
  function tent() {
    part(() => {
      poly([[62, 68], [30, 124], [66, 128]], BLUE, (x, y) => 0.66 - (y - 68) / 220);
      poly([[62, 68], [66, 128], [100, 120]], BLUE, (x, y) => 0.38 - (y - 68) / 300 + (x < 70 ? 0.06 : 0));
      poly([[62, 68], [66, 128], [52, 127]], BLUE, () => 0.82);
      poly([[61, 84], [50, 126], [62, 127]], "#0c1030");
      poly([[63, 84], [63, 127], [73, 126]], FLAP);
      poly([[61, 84], [50, 126], [42, 122]], FLAP, (x, y) => 0.8 - (x - 42) / 50);
      curve([[62, 69], [46, 96], [30, 124]], "#d8f4ff", 1); curve([[62, 69], [82, 96], [100, 120]], "#84c4f8", 1);
      seg(62, 68, 62, 58, "#c47c40", 3);
      seg(46, 96, 22, 122, "#d8d0b8"); seg(80, 94, 106, 114, "#d8d0b8"); seg(22, 119, 22, 126, "#c47c40", 2); seg(106, 111, 106, 118, "#c47c40", 2);
      for (let k = 0; k < 4; k++) seg(34 + k * 4, 118 - k * 9, 40 + k * 4, 120 - k * 9, "#84c4f8");
    }, "#060a24", "tent");
  }
  function scene(f, t) {
    back(); tent();
    const flick = k => Math.sin(t * 4 + k) * 3 + Math.sin(t * 6 + k * 2) * 2;
    // 地面を照らす火あかり
    const glow = 16 + Math.sin(t * 4) * 2;
    for (let y = 118; y < 140; y++) for (let x = 84; x < 138; x++) {
      if (Math.hypot((x - 110) / (glow * 1.5), (y - 129) / (glow * 0.6)) < 1 && ((x + y) & 1) && Math.hypot(x - CX, y - CY) < 58) put(x, y, hex("#b4702c"));
    }
    part(() => {
      for (let k = 0; k < 7; k++) { const a = k * TAU / 7; ell(110 + Math.cos(a) * 17, 129 + Math.sin(a) * 6, 4.6, 3.4, STONE); }
      tube([[98, 132], [122, 122]], 3.2, 3.2, WOOD); tube([[98, 123], [122, 132]], 3.2, 3.2, WOOD);
      ell(98, 132, 2.2, 2.2, "#e8ac68"); ell(122, 132, 2.2, 2.2, "#e8ac68");
    }, "#140c10");
    const flame = (w, h, k, col) => {
      const s = flick(k), y = 127;
      poly(smooth([[110 - w, y - 6], [110 - w * 0.7, y - h * 0.5], [110 - w * 0.75 + s * 0.4, y - h * 0.76], [110 - w * 0.2, y - h * 0.62], [110 + s, y - h - s * 0.8], [110 + w * 0.34, y - h * 0.6], [110 + w * 0.8 + s * 0.3, y - h * 0.7], [110 + w * 0.82, y - h * 0.4], [110 + w, y - 8], [110 + w * 0.5, y + 1], [110 - w * 0.5, y + 1], [110 - w, y - 6]], 4), col);
    };
    part(() => {
      flame(12, 36, 0, "#e83c14");
      flame(9, 28, 2, "#ff7c1c");
      flame(6.4, 19, 4, "#ffc028");
      flame(3.4, 11, 1, "#fff4a0");
    }, "#5c1008");
    fx(() => {
      for (let k = 0; k < 6; k++) {
        const u = frac(f / 24 + k / 6), x = 110 + Math.sin(u * 7 + k * 2) * 8, y = 100 - u * 34;
        if (u < 0.85) rect(x, y, u < 0.4 ? 2 : 1, u < 0.4 ? 2 : 1, u < 0.5 ? "#ffe45c" : "#ff7c1c");
      }
    });
    // 回復の十字
    const up = Math.sin(t) * 5;
    const hx = 108, hy = 49 - up;
    part(() => {
      const p = [[-6, -17], [6, -17], [6, -6], [17, -6], [17, 6], [6, 6], [6, 17], [-6, 17], [-6, 6], [-17, 6], [-17, -6], [-6, -6]].map(q => [hx + q[0], hy + q[1]]);
      poly(p, HEAL, (x, y) => 0.72 - (x - hx) / 60 - (y - hy) / 44);
      seg(hx - 4, hy - 15, hx + 3, hy - 15, "#f0fff0", 2); seg(hx - 15, hy - 4, hx - 8, hy - 4, "#f0fff0", 2); seg(hx - 4, hy - 13, hx - 4, hy - 6, "#f0fff0", 1);
    }, "#043c24");
    fx(() => {
      for (let k = 0; k < 6; k++) {
        const u = frac(f / 48 + k / 6), x = hx + (k % 2 ? 1 : -1) * (21 + (k % 3) * 5), y = hy + 24 - u * 40, s = Math.round(Math.sin(u * Math.PI) * 3);
        if (s > 0) { rect(x - s, y, s * 2 + 1, 1, "#8cf4a0"); rect(x, y - s, 1, s * 2 + 1, "#8cf4a0"); put(Math.round(x), Math.round(y), hex("#ffffff")); }
      }
    });
    if (Math.sin(t * 3) > 0) star(50, 42, 4, "#c8dcff"); else star(36, 70, 3, "#c8dcff");
    twinkle(f, 12, 36, 40, "#fff4b0", 8);
    twinkle(f, 36, 133, 122, "#fff4b0", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return ui_camp_tent_rest_hi;
},
function(){
const aerial_freight_gondola_hi = (() => {
  // 山へ丸太を運ぶ黄色い貨物索道かご　12fps・48コマ
  const K = 0.913, OX = 7, OY = 8;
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

  const YEL = M("6c3c08 a86c04 d89c04 fcc814 ffe458 fff8b0", TX.enamel, 1);
  const STEEL = M("2c2c40 4c5068 787e98 aab2c8 e4eaf4", TX.brush, 1.4);
  const BARK = M("34180c 542c14 74441c 945c2c b47c40", TX.fibre);
  const RING = M("a86c34 cc9450 e8bc78 fcdca0", TX.speck);
  const CRATE = M("5c3010 8c5020 bc7c34 e0a854 f8d080", TX.wood, 0.4);
  const SLOPE = y => 34 - (y - 82) * 0.22;
  function scene(f, t) {
    // 鋼索
    part(() => {
      tube([[7, SLOPE(7)], [157, SLOPE(157)]], 2.4, 2.4, STEEL);
      for (let x = 8; x < 156; x += 4) { const y = SLOPE(x); seg(x + ((f % 4) - 2), y - 2, x + 3 + ((f % 4) - 2), y + 2, "#4c5068"); }
    }, "#14141f", "cable" + (f % 4));
    const px = 82, py = SLOPE(82), q = Math.round(Math.sin(t) * 6), a = q / 6 * 0.085;
    const r = rot(px, py, a), P = p => p.map(q => r(q[0], q[1]));
    // 吊り腕とかご奥
    part(() => {
      tube(P([[82, 40], [82, 60]]), 4.4, 4.4, YEL);
      for (const [x, y] of [[38, 86], [126, 86], [28, 100], [116, 100]]) tube(P([[82, 57], [x, y]]), 2.2, 2.2, x === 38 || x === 126 ? M("5c3404 8c5c04 bc8404 e0ac10") : YEL);
      ell(...r(82, 59), 7, 7, YEL); ell(...r(82, 59), 3, 3, STEEL);
      tube(P([[38, 86], [126, 86]]), 2.4, 2.4, YEL);
      tube(P([[38, 86], [38, 124]]), 2.2, 2.2, YEL); tube(P([[126, 86], [126, 124]]), 2.2, 2.2, YEL);
    }, "#2c1804", "back" + q);
    // 積み荷
    part(() => {
      poly(P([[92, 92], [124, 92], [124, 134], [92, 134]]), CRATE);
      poly(P([[92, 92], [100, 85], [130, 85], [124, 92]]), M("bc7c34 e0a854 f8d080", TX.wood));
      poly(P([[124, 92], [130, 85], [130, 126], [124, 134]]), M("3c1c08 5c3010 8c5020", TX.wood));
      for (const x of [96, 108, 120]) seg(...r(x, 92), ...r(x, 134), "#6c3810");
      tube(P([[94, 96], [122, 130]]), 2.6, 2.6, CRATE);
      for (const y of [95, 131]) tube(P([[92, y], [124, y]]), 2.6, 2.6, CRATE);
      for (const [x, y] of [[95, 95], [121, 95], [95, 131], [121, 131]]) ell(...r(x, y), 1.4, 1.4, STEEL);
    }, "#241004", "crate" + q);
    for (const [y, rad, x0] of [[126, 9, 30], [108, 8.6, 36], [92, 7.6, 34]]) {
      part(() => {
        tube(P([[x0 + 8, y], [96, y]]), rad, rad, BARK);
        for (let k = 0; k < 9; k++) { const x = x0 + 14 + k * 8 + hash(k, y) * 4; seg(...r(x, y - rad + 3), ...r(x + 4, y - rad + 3), "#34180c"); seg(...r(x - 2, y + 2), ...r(x + 5, y + 2), "#b47c40"); }
        const c = r(x0 + 8, y);
        ell(c[0], c[1], rad * 0.82, rad, BARK); ell(c[0], c[1], rad * 0.62, rad * 0.8, RING);
        ring(c[0], c[1], rad * 0.4, rad * 0.52, 0.6, "#a86c34"); ring(c[0], c[1], rad * 0.18, rad * 0.24, 0.6, "#a86c34");
        seg(c[0], c[1], c[0] + 3, c[1] - 4, "#74441c");
      }, "#1c0c04", "log" + y + "_" + q);
    }
    // かご前面
    part(() => {
      for (const x of [28, 59, 88, 116]) tube(P([[x, 114], [x, 139]]), 2.6, 2.6, YEL);
      tube(P([[28, 116], [116, 116]]), 3, 3, YEL);
      poly(P([[26, 134], [118, 134], [118, 146], [26, 146]]), YEL, (x, y) => 0.68 - (x - 26) / 500);
      poly(P([[118, 134], [130, 122], [130, 133], [118, 146]]), M("5c3404 8c5c04 bc8404 e0ac10"));
      tube(P([[116, 116], [128, 101]]), 2.2, 2.2, YEL);
      for (let x = 32; x < 114; x += 14) poly(P([[x, 136], [x + 6, 136], [x, 145], [x - 6, 145]]), "#2c2430");
      for (let x = 32; x < 118; x += 12) ell(...r(x, 135.5), 1.1, 1.1, "#fff8b0");
      seg(...r(27, 134), ...r(117, 134), "#fff8b0");
      // 荷締め帯
      curve(P([[56, 84], [60, 96], [60, 114]]), "#d82c24", 3); curve(P([[57, 84], [61, 96], [61, 114]]), "#ff7c60", 1);
    }, "#2c1804", "front" + q);
    // 滑車
    part(() => {
      tube(P([[64, py - 1], [82, 42], [100, py - 5]]), 3.6, 3.6, YEL);
      for (const x of [62, 102]) {
        const y = SLOPE(x) - 7;
        ell(x, y, 11, 11, STEEL); ring(x, y, 8, 8, 1.4, "#2c2c40");
        const spin = f * TAU / 24 * (x === 62 ? 1 : 1);
        for (let k = 0; k < 4; k++) { const q = spin + k * TAU / 4; seg(x, y, x + Math.cos(q) * 7, y + Math.sin(q) * 7, "#e4eaf4", 2); }
        ell(x, y, 3, 3, YEL);
      }
      ell(82, 42, 5, 5, YEL); ell(82, 42, 2, 2, "#3c2408");
    }, "#14101c", "wheel" + q + "_" + (f % 6));
    // 風の筋
    fx(() => {
      for (let k = 0; k < 4; k++) {
        const u = frac(f / 24 + k / 4), x = 156 - u * 30 - (k % 2) * 4, y = 54 + k * 26;
        if (x > 136) seg(x, y, Math.min(158, x + 9), y, "#a8b0d8");
        if (k % 2) seg(8 + (1 - u) * 8, y + 8, 16 + (1 - u) * 8, y + 8, "#a8b0d8");
      }
    });
    twinkle(f, 10, 40, 134, "#fff8b0", 6);
    twinkle(f, 30, 102, SLOPE(102) - 12, "#d0e8ff", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return aerial_freight_gondola_hi;
},
function(){
const wooden_rail_water_tower_hi = (() => {
  // 木の櫓に乗る樽型の鉄道給水タンク塔　12fps・48コマ
  const K = 0.923, OX = 0, OY = 9;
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

  const TANK = M("4c1c10 702c18 984424 bc6434 dc8c4c f4b470", TX.woodV, 0.4);
  const BEAM = M("341810 542818 784024 9c5c34 c08050", TX.woodV, 0.3);
  const IRON = M("14141f 2c2c3c 48485c 70748c a8b0c4", TX.brush, 1.4);
  const ROOF = M("20303c 30485c 446478 608898 90b4bc", TX.speck, 0.5);
  const STONE = M("5c5860 807c80 a8a4a4 d0ccc4", TX.stone);
  const CX = 76;
  function structure() {
    part(() => {
      for (const x of [46, 106]) tube([[x + (x < CX ? 4 : -4), 92], [x, 140]], 3.6, 4, M("241008 341810 542818 784024", TX.woodV));
      tube([[44, 128], [108, 128]], 2.6, 2.6, BEAM);
    }, "#1c0c08", "backlegs");
    part(() => {
      const brace = (a, b) => tube([a, b], 2.4, 2.4, BEAM);
      brace([37, 98], [112, 122]); brace([115, 98], [40, 122]); brace([34, 122], [118, 146]); brace([118, 122], [34, 146]);
      tube([[34, 122], [118, 122]], 3.4, 3.4, BEAM);
      for (const [x0, x1] of [[40, 30], [76, 76], [112, 122]]) {
        tube([[x0, 94], [x1, 150]], 5, 5.6, BEAM);
        for (const y of [99, 122, 144]) { const x = x0 + (x1 - x0) * (y - 94) / 56; ell(x, y, 2, 2, IRON); put(Math.round(x) - 1, Math.round(y) - 1, hex("#d0d8e8")); }
        ell(x1, 152, 9, 4, STONE);
      }
      // 梯子
      for (let y = 100; y < 150; y += 6) seg(53, y, 66, y, "#c08050", 2);
      seg(53, 96, 51, 151, "#784024", 2); seg(66, 96, 66, 151, "#784024", 2);
    }, "#1c0c08", "legs");
    part(() => {
      poly([[28, 89], [124, 89], [124, 98], [28, 98]], BEAM, (x, y) => 0.7 - (y - 89) / 22);
      for (let x = 32; x < 122; x += 9) { poly([[x, 95], [x + 5, 95], [x + 5, 101], [x, 101]], BEAM); }
      seg(29, 90, 123, 90, "#e0a870");
    }, "#1c0c08", "deck");
    part(() => {
      const p = smooth([[36, 40], [34, 64], [36, 86], [56, 91], [76, 92], [96, 91], [116, 86], [118, 64], [116, 40], [36, 40]], 4);
      poly(p, TANK, (x, y) => cylX(33, 119)(x) - (y > 86 ? 0.14 : 0) - (y < 45 ? 0.2 : 0));
      for (let k = -8; k <= 8; k++) { const x = CX + Math.sin(k / 9 * 1.45) * 41.5; seg(x, 41, x, 90, "#4c1c10"); seg(x + 1, 42, x + 1, 89, hash(k, 2) > 0.5 ? "#d8884c" : "#a85428"); }
      for (const y of [49, 68, 83]) {
        tube(smooth([[35, y], [56, y + 4], [76, y + 5], [96, y + 4], [117, y]], 5), 2.4, 2.4, IRON);
        for (const x of [46, 66, 88, 108]) { const yy = y + 5 - 5 * ((x - CX) / 41) ** 2; ell(x, yy, 1.4, 1.4, IRON); put(x - 1, Math.round(yy) - 1, hex("#e4ecf8")); }
      }
    }, "#1c0808", "tank");
    part(() => {
      poly(smooth([[CX, 13], [58, 24], [27, 41], [50, 46], [76, 48], [102, 46], [125, 41], [94, 24], [CX, 13]], 3), ROOF, (x, y) => cylX(24, 128)(x) + 0.05);
      for (let k = -5; k <= 5; k++) seg(CX + k, 16, CX + k * 9.2, 46 - k * k * 0.22, "#20303c");
      for (let k = -4; k <= 4; k += 2) seg(CX + k * 1.4 + 1, 19, CX + k * 9.2 + 2, 43 - k * k * 0.22, "#90b4bc");
      curve([[28, 41], [52, 46], [76, 48], [100, 46], [124, 41]], "#b4d4d8", 2);
      tube([[CX, 14], [CX, 9]], 2.4, 2.4, IRON); ell(CX, 9, 3.6, 3.6, M("8c5c10 c89420 f0c840 fff088", TX.none, 1.4));
    }, "#0c141c", "roof");
    part(() => {
      tube(smooth([[112, 76], [128, 74], [140, 80], [143, 90], [143, 100]], 6), 4.6, 4.6, IRON);
      for (const [x, y] of [[118, 75], [143, 92]]) ell(x, y, 6, 3, IRON, x > 130 ? 0 : 1.57);
      tube([[137, 102], [149, 102]], 3, 3, IRON);
      seg(130, 74, 130, 66, "#48485c", 2); ring(130, 64, 5, 2.4, 1.2, M("8c1428 c82c2c f05840"));
      // 吊り鎖
      for (let y = 80; y < 116; y += 4) ring(131, y, 1.2, 2.2, 0.6, "#70748c");
      ring(131, 119, 3.4, 3.4, 1.1, IRON);
    }, "#08080f", "pipe");
    part(() => {
      ell(143, 148, 13, 5, IRON); ell(143, 147, 10.5, 3.4, M("1c4c80 2c74ac 58a8d4 b0e0f8"));
    }, "#08080f", "puddle");
  }
  function drop(x, y, r) {
    ell(x, y, r, r * 1.15, M("1c64b4 3c9ce4 7cccfc e0f8ff", TX.none, 1.8));
    poly([[x - r * 0.8, y - r * 0.5], [x, y - r * 2.4], [x + r * 0.8, y - r * 0.5]], "#7cccfc");
    put(Math.round(x - 1), Math.round(y - 1), hex("#ffffff"));
  }
  function scene(f, t) {
    structure();
    // 一粒の水滴：膨らむ→落ちる→波紋
    if (f < 22) part(() => drop(143, 107 + f / 22 * 3, 1.4 + f / 22 * 2.6), "#0c2c54");
    else if (f < 34) { const u = (f - 22) / 11; part(() => drop(143, 110 + u * u * 33, 3.8), "#0c2c54"); }
    else {
      const u = (f - 34) / 14;
      fx(() => {
        for (let a = 0; a < 80; a++) { const q = a * TAU / 80; if (u > 0.6 && a % 4 < 2) continue; put(Math.round(143 + Math.cos(q) * (3 + u * 9)), Math.round(147 + Math.sin(q) * (1 + u * 3)), hex("#e8fcff")); }
        if (u < 0.6) for (const s of [-1, 1]) { rect(143 + s * (3 + u * 11), 145 - Math.sin(u / 0.6 * Math.PI) * 9, 2, 2, "#7cccfc"); }
      });
    }
    twinkle(f, 8, 143, 110, "#c0ecff", 6);
    twinkle(f, 24, CX - 1, 9, "#fff0a0", 6);
    twinkle(f, 40, 52, 30, "#d0f0ff", 5);
    // 屋根にとまる小鳥
    const hop = f % 24 < 4 ? 2 : 0;
    part(() => {
      ell(100, 25 - hop, 7, 5.4, M("10304c 1c5478 2c80a4 58b0c8", TX.fur)); ell(105, 20 - hop, 4.6, 4.6, M("1c5478 2c80a4 58b0c8 90d8e0", TX.fur));
      ell(101, 27 - hop, 4.4, 2.6, "#f8c490");
      poly([[93, 23 - hop], [86, 20 - hop + Math.round(Math.sin(t * 4))], [94, 27 - hop]], M("10304c 1c5478 2c80a4"));
      poly([[108, 19 - hop], [114, 21 - hop], [108, 23 - hop]], "#f0a820");
      ell(106, 19 - hop, 1.2, 1.2, "#100818"); seg(99, 30 - hop, 99, 33, "#c87820"); seg(103, 30 - hop, 103, 33, "#c87820");
    }, "#081420");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return wooden_rail_water_tower_hi;
},
function(){
const alchemist_censer_flail_hi = (() => {
  // 香炉の鎖玉が紫煙を纏う錬金鎖武器　12fps・48コマ
  const K = 1.021, OX = -8, OY = -8;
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

  const BRASS = M("482808 7c4c10 ac781c d8ac34 f8da68 fff4bc", TX.brush, 1.8);
  const LEATHER = M("24100c 401c14 602c1c 844428", TX.weave, 0.7);
  const GEM = M("2c0c60 5418a0 8434d4 b464fc dca8ff f8e8ff", TX.none, 1.8);
  const CHAIN = M("34344c 5c6078 8c92a8 c4ccdc f4f8ff", TX.brush, 1.5);
  const HEAD = [46, 46];
  function handle() {
    part(() => {
      tube([[142, 142], [96, 68]], 6.4, 6, LEATHER);
      for (let k = 0; k < 11; k++) { const u = k / 11, x = 137 - u * 36, y = 134 - u * 58; seg(x - 5.4, y + 3.4, x + 5.4, y - 3.4, "#c89c48", 2); seg(x - 5, y + 5, x + 5, y - 2, "#24100c"); }
      for (const [x, y, rr] of [[96, 68, 8.6], [138, 136, 8]]) { tube([[x - rr * 0.85, y + rr * 0.53], [x + rr * 0.85, y - rr * 0.53]], 3.6, 3.6, BRASS); ell(x, y, 2.4, 2.4, GEM); }
      tube([[96, 68], [92, 61]], 3.6, 3.6, BRASS); ring(91, 57, 4.4, 4.4, 1.6, BRASS);
    }, "#1c0808", "handle");
    part(() => {
      // 紫水晶の柄頭
      poly([[140, 138], [153, 141], [156, 152], [148, 157], [139, 150]], GEM, () => 0.5);
      poly([[140, 138], [153, 141], [147, 147]], GEM, () => 0.86);
      poly([[153, 141], [156, 152], [147, 147]], GEM, () => 0.62);
      poly([[156, 152], [148, 157], [147, 147]], GEM, () => 0.3);
      poly([[139, 150], [140, 138], [147, 147]], GEM, () => 0.72);
      seg(142, 140, 147, 147, "#ffffff"); put(144, 142, hex("#ffffff"));
      for (const [a, b] of [[[141, 137], [138, 151]], [[152, 140], [140, 137]]]) tube([a, b], 1.6, 1.6, BRASS);
    }, "#1c0438", "pommel");
  }
  function censer(x, y, a) {
    const r = rot(x, y, a), P = p => p.map(q => r(x + q[0], y + q[1]));
    part(() => {
      ring(...r(x, y - 24), 4.6, 4.6, 1.6, BRASS);
      tube(P([[0, -20], [0, -15]]), 3.4, 3.4, BRASS);
      for (const s of [-1, 1]) curve(P([[s * 20, -3], [s * 15, -14], [s * 3, -20]]), "#d8ac34", 2);
      const c = r(x, y);
      ell(c[0], c[1], 23, 21, BRASS);
      // 透かし彫り
      const hole = (dx, dy, rx, ry) => { const p = r(x + dx, y + dy); ell(p[0], p[1], rx + 1, ry + 1, "#6c440c", a); ell(p[0], p[1], rx, ry, "#24063c", a); ell(p[0], p[1] + 1, rx * 0.55, ry * 0.5, "#9438d8", a); };
      for (const dx of [-14, -5, 5, 14]) hole(dx, -8 + Math.abs(dx) * 0.12, 2.6, 4.4);
      for (const dx of [-16, -8, 0, 8, 16]) hole(dx, 9 - Math.abs(dx) * 0.14, 2.4, 3.6);
      tube(P([[-23, 0], [-12, 2], [0, 3], [12, 2], [23, 0]]), 3, 3, BRASS);
      for (const dx of [-15, -5, 5, 15]) { const p = r(x + dx, y + 2.6 - dx * dx * 0.004); ell(p[0], p[1], 1.7, 1.7, GEM); }
      tube(P([[-12, -18], [0, -17], [12, -18]]), 2.4, 2.4, BRASS);
      tube(P([[-8, 21], [8, 21]]), 3, 3, BRASS);
      tube(P([[0, 22], [0, 27]]), 3, 1.4, BRASS); ell(...r(x, y + 29), 3, 3, GEM);
      curve(P([[-18, -6], [-14, -13], [-7, -16]]), "#fff8d0", 2);
    }, "#1c0c04");
  }
  function scene(f, t) {
    handle();
    const a = Math.sin(t) * 0.34;
    const px = 91, py = 56;
    // 振り子のように揺れる香炉
    const ang = 0.5 + Math.sin(t) * 0.36, len = 50;
    const x = px - Math.sin(ang) * len, y = py + Math.cos(ang) * len * 1.02;
    const sag = Math.cos(t) * 4;
    const links = [], tx = x + Math.sin(-ang) * -24, ty = y - Math.cos(ang) * 24;
    for (let i = 0; i <= 7; i++) {
      const u = i / 7;
      links.push([px + (tx - px) * u + Math.sin(u * Math.PI) * sag, py + (ty - py) * u - Math.sin(u * Math.PI) * 5]);
    }
    for (let i = 0; i < 7; i++) {
      const p = links[i], q = links[i + 1], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, d = Math.atan2(q[1] - p[1], q[0] - p[0]);
      part(() => {
        if (i % 2) { tube([[p[0], p[1]], [q[0], q[1]]], 1.8, 1.8, CHAIN); }
        else {
          const r = rot(mx, my, d), pts = [];
          for (let k = 0; k <= 14; k++) { const w = k * TAU / 14; pts.push(r(mx + Math.cos(w) * 4.6, my + Math.sin(w) * 3)); }
          tube(pts, 1.4, 1.4, CHAIN);
        }
      }, "#100c20");
    }
    censer(x, y, ang * 0.9);
    // 紫の香煙
    const smoke = ["#5c2494", "#a864e0", "#e0b8ff"];
    // 透かし穴から途切れず昇る煙の筋
    fx(() => {
      for (const [dx, dy, L, ph, w] of [[-13, -14, 58, 0, 4.6], [6, -22, 44, 2.6, 3.4]]) {
        const pts = [], L2 = Math.min(L, y + dy - 10);
        for (let k = 0; k <= L2; k += 4) pts.push([x + dx + Math.sin(k * 0.13 - t * 2 + ph) * (1 + k * 0.14), y + dy - k]);
        tube(pts, w + 1, 1.6, "#5c2494");
        tube(pts, w, 0.6, "#a864e0");
        tube(pts.map(p => [p[0] - 0.8, p[1]]), w * 0.4, 0.4, "#e0b8ff");
      }
    });
    fx(() => {
      for (let k = 0; k < 9; k++) {
        const u = frac(f / 48 + k / 9), sx = x + Math.sin(k * 2.4) * 30 + Math.sin(t * 2 + k) * 3, sy = y + 6 - u * 44;
        if (sy > 6 && Math.sin(u * Math.PI) > 0.45) { rect(sx, sy, 2, 2, "#c884ff"); put(Math.round(sx), Math.round(sy), hex("#ffffff")); }
      }
    });
    twinkle(f, 8, 144, 141, "#d8a8ff", 7);
    twinkle(f, 26, 96, 66, "#fff0a0", 5);
    twinkle(f, 40, x - 10, y - 10, "#fff0a0", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return alchemist_censer_flail_hi;
},
function(){
const bluebell_woodland_arch_hi = (() => {
  // 青紫の釣鐘花が連なり垂れる森の青花　12fps・48コマ
  const K = 0.913, OX = 4, OY = 5;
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

  const LEAF = M("0c3420 165028 247034 429040 74b450 b0d870", TX.fibre, 0.4);
  const LEAF2 = M("08241c 0e3a28 1a5434 2c7440", TX.fibre);
  const STEM = M("1c4420 306428 508c30 84b844 c0dc68", TX.soft, 0.8);
  const BELL = M("1c1468 2c249c 443cc8 6464e8 8c98fc c4d0ff", TX.soft, 1);
  const MOSS = M("24401c 3c6024 5c8430 88a840", TX.speck);
  const DIRT = M("2c1810 4c2c18 6c4428 8c6038", TX.stone);
  function blade(p, w, m, vein, key) {
    const q = smooth(p, 10), left = [], right = [];
    for (let i = 0; i < q.length; i++) {
      const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const u = i / (q.length - 1), s = w * Math.sin(Math.min(1, u * 0.82 + 0.18) * Math.PI) + 0.4;
      left.push([q[i][0] - dy / l * s, q[i][1] + dx / l * s]); right.push([q[i][0] + dy / l * s, q[i][1] - dx / l * s]);
    }
    part(() => {
      poly(left.concat(q.slice().reverse()), m, (x, y) => 0.72 - (y - 60) / 260);
      poly(q.concat(right.slice().reverse()), m, (x, y) => 0.42 - (y - 60) / 300);
      for (let i = 1; i < q.length; i++) seg(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], vein);
    }, "#061c14", key);
  }
  // 釣鐘の花。(x,y)が付け根
  function bell(x, y, s, a, key) {
    const r = rot(x, y, a), P = p => p.map(q => r(x + q[0] * s, y + q[1] * s));
    part(() => {
      const p = P(smooth([[0, -1], [6, 1], [9, 7], [9.4, 15], [13, 21], [8, 19.6], [5.4, 24], [0, 20.4], [-5.4, 24], [-8, 19.6], [-13, 21], [-9.4, 15], [-9, 7], [-6, 1], [0, -1]], 4));
      const c = r(x, y + 11 * s);
      poly(p, BELL, (px, py) => { const lx = ((px - c[0]) * Math.cos(a) + (py - c[1]) * Math.sin(a)) / (11 * s); const ly = (-(px - c[0]) * Math.sin(a) + (py - c[1]) * Math.cos(a)) / (12 * s); return 0.64 - lx * 0.3 - ly * 0.14 + (Math.abs(lx) > 0.82 ? -0.1 : 0); });
      curve(P([[-2.6, 2], [-5.4, 10], [-5.6, 20]]), "#c4d0ff", 1);
      curve(P([[2.6, 3], [3.6, 11], [3, 19]]), "#2c249c", 1);
      curve(P([[-1, 6], [-1.4, 12], [-0.6, 17]]), "#8c98fc", 1);
      const tip = P([[-12, 20.4], [-5.4, 23], [5.4, 23], [12, 20.4]]);
      for (const q of tip) ell(q[0], q[1], 1.2, 1.2, "#d8e0ff");
      ell(...r(x, y + 1 * s), 3.6 * s, 2.6 * s, STEM, a);
    }, "#140c48", "bell" + key);
    const e = r(x + Math.sin(a) * 0, y + 24 * s);
    part(() => { seg(...r(x, y + 19 * s), e[0], e[1], "#ece8b0"); ell(e[0], e[1] + 1, 1.8, 1.8, "#ffe870"); }, "#4c3c08");
  }
  function ground() {
    part(() => {
      ell(56, 146, 44, 10, DIRT);
      ell(56, 143, 42, 7.6, MOSS);
      for (let k = 0; k < 70; k++) { const x = 18 + hash(k, 2) * 76, y = 140 + hash(2, k) * 6; seg(x, y, x + hash(k, k) * 2 - 1, y - 2 - hash(k, 7) * 3, k % 3 ? "#88a840" : "#3c6024"); }
      for (const [x, y] of [[20, 147], [88, 148], [70, 152]]) ell(x, y, 4.6, 3, M("5c586c 8c889c bcb8c4", TX.stone));
    }, "#14100c", "ground");
  }
  function scene(f, t) {
    ground();
    const step = v => Math.round(v * 3) / 3;
    const w = step(Math.sin(t)), w2 = step(Math.sin(t - 0.9));
    // 後ろの葉
    blade([[48, 142], [34, 108], [18 + w * 1.5, 90], [10 + w * 2, 96]], 6, LEAF2, "#2c7440", "b1" + w);
    blade([[62, 142], [70, 106], [90 + w2 * 1.5, 94], [106 + w2 * 2.4, 106]], 6, LEAF2, "#2c7440", "b2" + w2);
    blade([[52, 142], [44, 98], [34 + w2 * 2, 60], [22 + w2 * 3, 46]], 6.6, LEAF, "#b0d870", "b3" + w2);
    // 弧を描く花茎
    const stem = [[56, 142], [56, 100], [54 + w * 0.8, 64], [62 + w * 1.6, 36], [86 + w * 2.4, 20], [114 + w * 3, 24 + w2], [138 + w * 3.6, 44 + w2 * 2], [146 + w * 4, 66 + w2 * 3]];
    const q = smooth(stem, 10);
    part(() => { tube(q.slice(0, 26), 3.4, 2.8, STEM); tube(q.slice(25), 2.8, 1.2, STEM); }, "#0c2410", "stem" + w + "_" + w2);
    const at = u => q[Math.round(u * (q.length - 1))];
    const list = [[0.4, -6, 18, 1.02], [0.52, 6, 26, 1.08], [0.63, 0, 16, 1.04], [0.75, 1, 24, 1], [0.87, 0, 16, 0.92], [1, 0, 8, 0.82]];
    list.forEach(([u, ox, len, s], i) => {
      const p = at(u), sw = step(Math.sin(t - i * 0.8)) * 0.2;
      const bx = p[0] + ox + Math.sin(sw) * len, by = p[1] + Math.cos(sw) * len * (i === 1 ? 1.2 : 1);
      part(() => { curve([p, [(p[0] + bx) / 2 + 5, p[1] - 1], [bx + 1, by - 6], [bx, by]], "#508c30", 2); }, "#0c2410");
      bell(bx, by, s, sw * 1.2, i + "_" + w + "_" + w2 + "_" + sw);
    });
    // 手前の葉
    blade([[54, 144], [42, 120], [24 + w * 1.2, 112], [12 + w * 2, 124 + w]], 6.4, LEAF, "#b0d870", "f1" + w);
    blade([[62, 144], [76, 122], [96 + w2 * 1.2, 118], [120 + w2 * 2, 134]], 7, LEAF, "#b0d870", "f2" + w2);
    blade([[58, 144], [52, 124], [42 + w * 1.4, 90], [44 + w * 2.4, 76]], 4.6, LEAF, "#b0d870", "f3" + w);
    // 花びら風の光の粒
    fx(() => {
      for (let k = 0; k < 6; k++) {
        const u = frac(f / 48 + k / 6), x = 96 + (k % 3) * 20 - u * 16 + Math.sin(t + k) * 4, y = 96 + (k % 2) * 16 + u * 36;
        if (Math.sin(u * Math.PI) > 0.4) { rect(x, y, 2, 2, "#8c98fc"); put(Math.round(x), Math.round(y), hex("#e8ecff")); }
      }
    });
    twinkle(f, 6, 88, 18, "#e0ffa0", 6);
    twinkle(f, 24, 130, 108, "#c8d4ff", 5);
    twinkle(f, 38, 30, 66, "#e0ffa0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bluebell_woodland_arch_hi;
},
function(){
const mon_terracotta_pot_imp_hi = (() => {
  // 素焼き鉢を兜に被る双葉の土小鬼　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const CLAY = M("5e2416 8a3a1e b2562a d2773c e89a55 f6bd7a", "clay", 0.25);
  const SOIL = M("24140f 3d2318 563222 70432c 8c5a39", "stone");
  const PEB = M("5a4a44 82706a ab998c d2c3b0", "stone", 0.3);
  const LEAF = M("14522a 23793a 3ba046 6cc44c b4e46a", "soft", 0.5);
  const MOSS = M("2e4a1c 4c7028 74963a a0ba50", "stone");

  function imp(f, squash) {
    part("feet" + squash, () => {
      for (const sx of [-1, 1]) {
        ell(82 + sx * 22, 141, 14 + squash, 8 - squash * 0.5, SOIL);
        for (let k = -1; k <= 1; k++) ell(82 + sx * 22 + k * 8, 145, 3.4, 2.8, SOIL, 0, 0.14);
      }
    });
    part("body" + squash, () => {
      ell(82, 119 + squash, 33 + squash, 24 - squash, SOIL);
      for (let i = 0; i < 16; i++) {
        const x = 58 + hash(i, 5) * 48, y = 112 + hash(9, i) * 26;
        ell(x, y, 1.4 + hash(i, i) * 2.2, 1.2 + hash(i, 2) * 1.4, PEB, hash(3, i) * 3, -0.12);
      }
      curve([[64, 130], [70, 134], [68, 140]], "#24140f", 1);
      curve([[96, 126], [101, 132], [99, 138]], "#24140f", 1);
    });
    const arm = Math.round(Math.sin(f * PI / 12) * 4);
    for (const sx of [-1, 1]) {
      part(null, () => {
        const hx = 82 + sx * 43, hy = 124 - arm;
        cap(82 + sx * 28, 116, hx, hy, 7.5, 6, SOIL);
        ell(hx + sx * 2, hy, 8, 7.5, SOIL, 0, 0.06);
        ell(hx + sx * 4, hy - 7, 2.8, 3.6, SOIL, sx * 0.5, 0.12);
        ell(hx - sx, hy + 2, 2, 1.6, PEB);
      });
    }
    // 鉢の下の暗がり
    part("shade", () => ell(82, 102, 37, 12, M("150a0c 241214 34191a", "soft")));
    const blink = f >= 38 && f < 41;
    part(null, () => {
      for (const x of [68, 96]) {
        if (blink) { rect(x - 6, 107, 13, 2, "#ffb428"); continue; }
        ell(x, 107, 7.2, 6.4, "#c85a10");
        ell(x, 107, 5.8, 5.2, "#ffb428");
        ell(x, 106, 4, 3.6, "#ffe65a");
        ell(x - 1.5, 104.5, 1.8, 1.6, "#ffffff");
        rect(x + 1, 107, 2, 3, "#8a3410");
      }
    }, true);
    curve([[76, 116], [82, 118.5], [88, 116]], "#f08a2a", 2);
  }

  function pot() {
    part("pot", () => {
      lathe(82, [[40, 27], [44, 30], [66, 38], [88, 46]], CLAY, 0, 3);
      ell(82, 40, 27, 6.5, M("a04a26 c86e38 e08e4c f2b470", "clay"));
      ell(82, 40, 9, 2.6, "#4a1c12");
      ell(82, 41, 7, 1.6, "#2a0e0a");
      for (const [y, w] of [[54, 34], [57, 35]]) {
        for (let x = -w; x <= w; x++) {
          const yy = y + 4 * Math.sqrt(1 - (x / (w + 1)) ** 2);
          px(82 + x, yy, y === 54 ? (x < 6 ? "#8a3a1e" : "#5e2416") : (x < 6 ? "#f6bd7a" : "#c86a34"));
        }
      }
    });
    part("lip", () => {
      lathe(82, [[84, 50], [87, 52], [98, 52], [100, 50]], CLAY, 0.05, 5);
      for (let x = -51; x <= 51; x++) {
        const dy = 5 * Math.sqrt(1 - (x / 53) ** 2);
        px(82 + x, 87 + dy, x < 10 ? "#f9cc8e" : "#d2773c");
        px(82 + x, 99 + dy, "#6e2a18");
      }
      poly([[104, 104], [111, 97], [117, 101], [115, 107]], "#3a1610");
      path([[105, 103], [111, 98], [116, 102]], "#f2b470");
    });
    part(null, () => {
      // ひび
      const cr = [[108, 46], [101, 55], [105, 63], [97, 71], [99, 78], [94, 86], [96, 93]];
      path(cr, "#3a120c", 2);
      path(cr.map(p => [p[0] + 2, p[1] + 1]), "#f6bd7a", 1);
      path([[97, 71], [88, 74], [86, 80]], "#3a120c", 1);
      path([[105, 63], [113, 68]], "#3a120c", 1);
      path([[46, 90], [53, 95], [50, 103]], "#3a120c", 1);
      for (let i = 0; i < 46; i++) {
        const x = 48 + hash(i, 21) * 24, y = 62 + hash(22, i) * 22;
        if (i % 3 === 0) px(x, y, "#fbe0bc");
      }
      for (let i = 0; i < 20; i++) {
        const x = 38 + hash(i, 31) * 22, y = 97 + hash(32, i) * 7;
        ell(x, y, 1.6, 1.3, MOSS);
      }
    }, true);
  }

  function sprout(sway) {
    part(null, () => {
      const tip = [82 + sway, 26];
      tube(spline([[82, 41], [81 + sway * 0.3, 31], tip]), 3.2, 2.4, LEAF, -0.05);
      for (const s of [-1, 1]) {
        const cx = tip[0] + s * 14, cy = tip[1] - 5 + s * sway * 0.7;
        ell(cx, cy, 15, 8, LEAF, s * -0.34);
        curve([[tip[0], tip[1]], [cx, cy + 1], [cx + s * 11, cy - 3]], "#c8ee7a", 1);
        for (let k = -1; k <= 1; k += 2) line(cx, cy + 1, cx + s * 5, cy + k * 4, "#23793a");
      }
      ell(tip[0], tip[1], 4, 3.6, LEAF, 0, 0.1);
    });
  }

  function scene(f, a) {
    const s = Math.sin(a * 2);
    const hop = Math.round(Math.max(0, s) * 6);
    const squash = Math.round(Math.max(0, -s) * 3);
    off(0, -hop, () => {
      imp(f, squash);
      off(0, squash, () => { pot(); sprout(Math.sin(a * 2 - 1.1) * 5); });
    });
    if (s < -0.75) {
      for (const sx of [-1, 1]) cloud([[82 + sx * 46, 145, 3.6], [82 + sx * 53, 147, 2.4], [82 + sx * 58, 143, 1.6]], "#d8c4a4", "#b09678", "#6e5444");
    }
    twinkle(f, 6, 54, 62, 6);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return mon_terracotta_pot_imp_hi;
},
function(){
const char_lighthouse_painter_hi = (() => {
  // 赤ペンキ缶を抱えて灯台を塗る塗装職人　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const SKIN = M("9a5238 c67a52 e6a476 f8c79a ffe0bc", "soft", 0.2);
  const SUIT = M("8d8aa6 b6b4ca d8d8e6 eeeef4 fffdf8", "cloth");
  const RED = M("6e0f20 9c1a26 c92a2c e8483a ff7a58", "cloth", 0.4);
  const PAINT = M("7a0c1c b0161f de2c28 ff5a40", "gloss", 1);
  const HAIR = M("2c1410 4a231a 6e3a22 965530", "fur", 0.4);
  const TIN = M("4c5270 767e9c a6aec6 d4dae8 f6f9ff", "metal", 1);
  const BOOT = M("2e1a18 4c2c22 6e422e 935c3e", "leather", 0.4);
  const WOOD = M("6a3c1c 93582a bc7c3c dea45a", "woodV", 0.3);
  const BRIS = M("5a2a18 8a4c24 b87838 deac60", "woodV");

  function blot(x, y, r, c, seed) {
    ell(x, y, r, r * 0.8, c);
    for (let i = 0; i < 5; i++) {
      const an = hash(seed, i) * TAU, d = r + 1 + hash(i, seed) * 3;
      px(x + Math.cos(an) * d, y + Math.sin(an) * d, c);
    }
    px(x, y + r + 1, c); px(x, y + r + 2, c);
  }

  function lower() {
    part("boots", () => {
      for (const s of [-1, 1]) {
        const x = 81 + s * 15;
        cap(x, 134, x, 144, 9.5, 10, BOOT);
        ell(x + s * 4, 147, 13, 7, BOOT);
        for (let i = -9; i <= 13; i++) px(x + i * s, 152, "#1c0e10");
        line(x - 6, 139, x + 6, 139, "#2e1a18"); line(x - 5, 143, x + 5, 143, "#2e1a18");
        px(x + s * 4, 144, "#e8b060"); px(x + s * 4, 140, "#e8b060");
      }
    });
    part("legs", () => {
      poly([[59, 106], [103, 106], [106, 135], [86, 137], [82, 121], [79, 121], [76, 137], [56, 135]], SUIT, 0.6, 0.45);
      line(81, 108, 81, 120, "#8d8aa6");
      curve([[63, 118], [68, 121], [74, 119]], "#8d8aa6"); curve([[89, 124], [94, 122], [100, 125]], "#8d8aa6");
      poly([[56, 130], [76, 132], [76, 137], [56, 135]], SUIT, 0.82, 0.2);
      poly([[86, 132], [106, 130], [106, 135], [86, 137]], SUIT, 0.75, 0.2);
      blot(66, 126, 3.5, "#d8282a", 3); blot(97, 114, 2.4, "#2a7ad8", 7); blot(92, 130, 2, "#d8282a", 9);
    });
  }

  function torso() {
    part("torso", () => {
      poly([[63, 76], [99, 76], [106, 90], [104, 112], [58, 112], [56, 90]], SUIT, 0.6, 0.45);
      poly([[70, 75], [92, 75], [86, 85], [76, 85]], RED, 0.55, 0.3);
      poly([[69, 87], [93, 87], [94, 104], [68, 104]], SUIT, 0.74, 0.25);
      line(81, 88, 81, 103, "#9a96b0");
      line(70, 93, 92, 93, "#b6b4ca");
      for (const s of [-1, 1]) {
        line(81 + s * 17, 77, 81 + s * 11, 89, "#8d8aa6", 4);
        line(81 + s * 17, 77, 81 + s * 11, 89, "#d8d8e6", 2);
        ell(81 + s * 11, 89, 2.6, 2.6, M("8a6a20 d0a838 ffe070", "soft", 1));
      }
      rect(57, 108, 49, 5, "#6a5848"); rect(57, 108, 49, 1, "#a89070");
      rect(77, 107, 9, 7, "#d8b048"); rect(79, 109, 5, 3, "#6a5848");
      blot(72, 98, 3, "#d8282a", 1); blot(94, 82, 2, "#d8282a", 2); blot(63, 102, 2.2, "#f0b828", 5);
    });
  }

  function head(f) {
    part("head", () => {
      ell(56, 55, 6, 7, SKIN); ell(106, 55, 6, 7, SKIN);
      curve([[55, 52], [57, 55], [55, 58]], "#9a5238"); curve([[107, 52], [105, 55], [107, 58]], "#9a5238");
      ell(81, 52, 26, 25, SKIN, 0, 0.07);
      // 前髪ともみあげ
      for (const [x, y, rx, ry, an] of [[62, 40, 8, 12, 0.5], [71, 36, 9, 10, 0.7], [84, 35, 10, 8, -0.5], [96, 39, 9, 10, -0.6], [101, 47, 4.5, 12, -0.1], [59, 49, 4, 11, 0.15]]) ell(x, y, rx, ry, HAIR, an);
    });
    part("bandana", () => {
      area(52, 12, 110, 42, RED, (x, y) => {
        const u = (x - 81) / 29, v = (y - 37) / 24;
        const d = u * u + v * v;
        if (d > 1 || y > 33 + u * u * 7) return null;
        return lit(u, v, Math.sqrt(1 - d), 0.4) + 0.05;
      });
      for (let x = -27; x <= 27; x++) {
        const u = x / 29, y = 32 + u * u * 7;
        px(81 + x, y - 4, "#ff9a78"); px(81 + x, y, "#6e0f20"); px(81 + x, y - 1, "#9c1a26");
      }
      for (const [x, y] of [[64, 24], [76, 18], [90, 22], [101, 30], [70, 30], [86, 28], [97, 19]]) {
        ell(x, y, 1.8, 1.8, "#fff2e4"); px(x + 3, y + 2, "#ffc0a0");
      }
    });
    part("knot" + (Math.floor(f / 6) % 2), () => {
      const w = Math.floor(f / 6) % 2 * 3;
      tube(spline([[106, 34], [118, 34], [126, 42 - w]]), 4.5, 1.5, RED);
      tube(spline([[106, 36], [114, 46], [117, 56 - w]]), 4, 1.5, RED, -0.08);
      ell(108, 34, 5.5, 5, RED, 0, 0.08);
    });
    part(null, () => {
      const blink = f >= 30 && f < 33;
      for (const x of [70, 92]) {
        curve([[x - 6, 43], [x, 41], [x + 5, 43]], "#4a231a", 2);
        if (blink) { curve([[x - 5, 52], [x, 55], [x + 5, 52]], "#251728", 2); continue; }
        ell(x, 52, 4.2, 5.4, "#251728");
        ell(x, 54, 2.8, 2.6, "#7a4430");
        ell(x, 52.5, 2, 2.4, "#180c18");
        ell(x - 1.6, 49.6, 1.6, 1.7, "#ffffff");
        px(x + 2, 55, "#ffd8c0");
      }
      curve([[79, 58], [81, 60], [83, 58]], "#b0623e", 1);
      poly([[72, 63], [90, 63], [87, 69], [81, 72], [75, 69]], "#6a1822");
      poly([[74, 63], [88, 63], [87, 65], [75, 65]], "#fffaf0");
      ell(81, 69, 5, 2.4, "#ee6a6a");
      curve([[70, 62], [72, 63], [90, 63], [92, 61]], "#6a1822", 1);
      for (const x of [62, 100]) for (let i = 0; i < 4; i++) line(x - 4 + i * 3, 63 - i % 2, x - 2 + i * 3, 61 - i % 2, "#f07a68");
      blot(96, 66, 2, "#d8282a", 11);
    }, true);
  }

  function can() {
    part("canarm", () => {
      tube(spline([[62, 82], [46, 92], [38, 100]]), 9, 7, SUIT);
    });
    part("can", () => {
      const hand = [36, 101];
      tube(spline([[18, 116], [22, 104], hand, [50, 104], [54, 116]]), 1.6, 1.6, TIN, 0.1);
      lathe(36, [[116, 19], [141, 18]], TIN, 0, 4);
      ell(36, 116, 19, 6, TIN, 0, 0.1);
      ell(36, 116, 16, 4.4, PAINT);
      curve([[24, 115], [32, 113], [42, 114]], "#ff8a68");
      for (let x = -18; x <= 18; x++) {
        const d = 4 * Math.sqrt(1 - (x / 19) ** 2);
        px(36 + x, 122 + d, "#4c5270"); px(36 + x, 137 + d, "#4c5270"); px(36 + x, 123 + d, "#f6f9ff");
      }
      lathe(36, [[127, 18.5], [134, 18]], RED, 0.05, 4);
      for (const [x, len] of [[22, 9], [29, 17], [44, 12], [50, 6]]) {
        cap(x, 119, x, 119 + len, 2, 2.4, PAINT);
        px(x - 1, 118 + len, "#ffb0a0");
      }
      ell(36, 101, 6.5, 6, SKIN);
      line(32, 100, 40, 100, "#c67a52"); line(33, 103, 40, 103, "#c67a52");
    });
  }

  function brush(f) {
    const sw = Math.sin(f * PI / 12);
    const hx = 128 + sw * 8, hy = 84 - Math.abs(sw) * 2;
    part(null, () => {
      tube(spline([[100, 82], [117, 97], [hx - 3, hy + 6]]), 9, 7, SUIT);
      cap(hx - 6, hy + 5, hx - 2, hy + 2, 6.5, 6.5, SUIT, 0.15);
    });
    part(null, () => {
      const tx = sw * 0.5, ang = tx * 0.55;
      const ux = Math.sin(ang), uy = -Math.cos(ang), vx = -uy, vy = ux;
      const P = (u, v) => [hx + ux * u + vx * v, hy + uy * u + vy * v];
      cap(...P(-14, 0), ...P(20, 0), 3.2, 3.8, WOOD);
      poly([P(18, -8), P(18, 8), P(27, 9), P(27, -9)], TIN, 0.62, 0.4);
      path([P(21, -8), P(21, 8)], "#4c5270");
      poly([P(27, -9), P(27, 9), P(40, 11 - sw * 3), P(42, -10 - sw * 3)], BRIS, 0.55, 0.3);
      poly([P(35, -10 - sw * 2), P(35, 10 - sw * 2), P(43, 11 - sw * 4), P(45, -9 - sw * 4)], PAINT, 0.62, 0.3);
      for (let v = -8; v <= 8; v += 3) path([P(28, v), P(36, v)], "#5a2a18");
      ell(hx, hy, 7, 6.5, SKIN);
      line(hx - 4, hy - 1, hx + 4, hy - 1, "#c67a52"); line(hx - 3, hy + 2, hx + 4, hy + 2, "#c67a52");
    });
    for (let i = 0; i < 3; i++) {
      const t = wrap(f + i * 8, 24);
      if (t < 12) {
        const x = 128 + (i - 1) * 9 + Math.cos(f * PI / 12) * 9, y = 44 + t * t * 0.17 + i * 3;
        part(null, () => ell(x, y, 2.2, 2.6, PAINT));
      }
    }
  }

  function scene(f, a) {
    const s = Math.sin(a * 2);
    lower();
    off(s * 1.2, 0, () => {
      torso();
      off(s * 1.2, Math.abs(s) > 0.7 ? 1 : 0, () => head(f));
      can();
      brush(f);
    });
    twinkle(f, 10, 28, 126, 5);
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return char_lighthouse_painter_hi;
},
function(){
const glassblower_jacks_tongs_hi = (() => {
  // 吹きガラスの首を括る銀の成形挟み　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const STEEL = M("363c58 566080 7e8aa8 aab6cc d6deea f8fbff", "metal", 1);
  const HOT = M("7a1a14 b8301c ee5a20 ff9a30 ffd868", "soft", 0.6);
  const BRASS = M("6a4210 9c6c1c cf9c30 f0c84e ffee98", "metal", 1);
  const LEATHER = M("3a1a14 5c2c1c 80422a a86038", "leather", 0.4);
  // 柄の軸(u)と直角方向(v)を画面座標へ
  const C45 = Math.SQRT1_2;
  const P = (u, v) => [30 + u * C45 + v * C45, 134 - u * C45 + v * C45];

  function blade(side, open) {
    const at = (u, v) => P(u, side * (v + open * clamp((u - 30) / 118, 0, 1)));
    part(null, () => {
      // 柄の付け根
      tube([at(22, 13), at(44, 9)], 5.4, 5, STEEL);
      // 平たい鋼刃
      poly([at(42, 3.6), at(130, 2.4), at(146, 3.4), at(153, 6.4), at(150, 9.6), at(134, 11), at(48, 13), at(40, 11)], STEEL, 0.56, 0.3);
      path([at(48, 8), at(128, 6.6)], "#566080", 2);
      path([at(48, 10), at(128, 8.6)], "#f8fbff", 1);
      path([at(46, 4.6), at(128, 3.6)], side < 0 ? "#f8fbff" : "#aab6cc", 1);
      // 赤く焼けた先端
      const tip = [[118, 2.6], [130, 2.4], [146, 3.4], [153, 6.4], [150, 9.6], [134, 11], [122, 11.2]].map(q => at(q[0], q[1]));
      spans(tip, (x, y) => {
        const u = ((x - 30) - (y - 134)) * C45;
        const t = clamp((u - 118) / 34, 0, 1);
        if (t < 0.3 && B4[(y & 3) * 4 + (x & 3)] / 16 > t * 3.2) return;
        const v = Math.abs(((x - 30) + (y - 134)) * C45);
        px(x, y, tone(HOT, 0.18 + t * 0.78 + (v % 7 < 2 ? 0.12 : 0), x, y));
      });
    });
  }

  function bow(open) {
    part(null, () => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const an = PI / 2 + PI * i / 24;
        pts.push(P(12 + Math.cos(an) * 17, Math.sin(an) * 17));
      }
      const up = [P(24, -14.5 - open * 0.05), ...pts.slice().reverse(), P(24, 14.5 + open * 0.05)];
      tube(up, 6.2, 6.2, STEEL);
      path(pts.slice(3, 22).map(q => [q[0] - 1, q[1] - 1]), "#f8fbff");
    });
    part(null, () => {
      for (const side of [-1, 1]) {
        const q = v => P(26 + v, side * (13.4 - v * 0.2));
        tube([q(0), q(14)], 7, 6.6, LEATHER);
        for (let k = 2; k < 14; k += 3.4) line(...P(26 + k - 2, side * (13.4 - k * 0.2) - 5), ...P(26 + k + 2, side * (13.4 - k * 0.2) + 5), "#3a1a14", 1);
      }
    });
    part(null, () => {
      for (const side of [-1, 1]) {
        const c = side * (9.6 + open * 0.1);
        poly([P(43, c - 8), P(43, c + 8), P(52, c + 7.4), P(52, c - 7.4)], BRASS, 0.6, 0.4);
        path([P(45.5, c - 7), P(45.5, c + 7)], "#6a4210");
        path([P(49.5, c - 7), P(49.5, c + 7)], "#ffee98");
        ell(...P(47.5, c), 2.4, 2.4, BRASS, 0, 0.2);
      }
    });
  }

  function scene(f, a) {
    const open = 3 + (1 - Math.cos(a * 2)) * 7.5;
    blade(-1, open);
    blade(1, open);
    bow(open);
    // 刃を走る光
    const t = wrap(f, 24);
    if (t < 16) {
      const u = 54 + t * 5.4;
      for (const side of [-1, 1]) {
        const v = side * (6 + open * clamp((u - 30) / 118, 0, 1));
        star(...P(u, v), 7, Math.sin((t + 0.5) / 16 * PI), "#bfe0ff");
      }
    }
    // 熱の火の粉
    for (let i = 0; i < 6; i++) {
      const p = wrap(f + i * 8, 48) % 24;
      if (p >= 14) continue;
      const q = P(132 + i * 3.4, (i % 2 ? 1 : -1) * (13 + open));
      const x = q[0] + (i % 2 ? 1 : -1) * p * 0.25, y = q[1] - p * 0.9;
      rect(x, y, 2, 2, p < 6 ? "#ffd868" : "#ee5a20");
    }
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return glassblower_jacks_tongs_hi;
},
function(){
const web_split_diff_view_hi = (() => {
  // 左右の差分を赤緑帯で示す比較画面UI　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const FRAME = M("6a6e96 9498bc bfc4de e2e6f4 fbfcff", "soft", 0.3);
  const KNOB = M("22267a 3440a8 4c62d6 6c8cf4 a6c4ff", "soft", 1);
  const BANDS = [
    { base: "#ffd9de", hot: "#ffb2be", edge: "#f48a9c", num: "#e8667e", word: "#a8324e", sub: "#d4708a" },
    { base: "#d3f5de", hot: "#a2ebba", edge: "#6fd694", num: "#2fa866", word: "#186844", sub: "#4aa478" }
  ];

  function round(x, y, w, h, r, fn) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0), dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
        if (dx * dx + dy * dy <= r * r) fn(i, j);
      }
    }
  }
  function window_() {
    part("win", () => {
      round(14, 22, 136, 122, 11, (x, y) => px(x, y, tone(FRAME, x + y < 90 ? 0.9 : x > 143 || y > 137 ? 0.25 : 0.55, x, y)));
      round(19, 42, 126, 97, 5, (x, y) => px(x, y, y < 45 ? "#d6dbee" : "#fdfdff"));
      rect(19, 40, 126, 2, "#6a6e96");
      const lamps = [["#e8505c", "#ffa8a8"], ["#f0a824", "#ffe08a"], ["#38b860", "#a0eeb0"]];
      lamps.forEach((c, i) => {
        ell(27 + i * 11, 31, 4.2, 4.2, c[0]);
        ell(26 + i * 11, 30, 1.8, 1.6, c[1]);
      });
      round(64, 26, 76, 11, 5, (x, y) => px(x, y, y < 28 ? "#a8acca" : "#ffffff"));
      ell(70, 31.5, 2.6, 2.6, "#8a90b4"); ell(70, 31.5, 1.2, 1.2, "#ffffff");
      rect(77, 30, 26, 3, "#a8aed0"); rect(107, 30, 14, 3, "#c4c8e0");
    });
  }

  function rows(f) {
    const active = Math.floor(f / 8);
    part(null, () => {
      for (let side = 0; side < 2; side++) {
        const B = BANDS[side], x0 = side ? 85 : 21;
        for (let r = 0; r < 6; r++) {
          const y = 47 + r * 15;
          const changed = side ? r !== 2 && r !== 4 : r !== 1 && r !== 4;
          const hot = changed && (active === r || (active - 6 === 0 && r === 0));
          if (changed) {
            rect(x0, y, 58, 12, hot ? B.hot : B.base);
            rect(x0, y, 3, 12, hot ? B.num : B.edge);
            rect(x0 + 3, y + 11, 55, 1, B.edge);
          }
          rect(x0 + 5, y + 5, 4, 2, changed ? B.num : "#b4b8d0");
          if (changed) {
            rect(x0 + 12, y + 5, 7, 2, B.word);
            if (side) rect(x0 + 14, y + 3, 3, 6, B.word);
          }
          let x = x0 + 23 + (r % 3) * 3;
          for (let k = 0; k < 3; k++) {
            const w = 5 + Math.floor(hash(r * 7 + k, 3 + (changed ? side : 0)) * 10);
            if (x + w > x0 + 55) break;
            rect(x, y + 4, w, 4, changed ? (k === 1 ? B.sub : B.word) : (k === 1 ? "#8a90b4" : "#b4b8d0"));
            rect(x, y + 4, w, 1, changed ? B.num : "#d0d4e6");
            x += w + 3;
          }
          if (hot) {
            const s = x0 + 3 + wrap(f, 8) * 7;
            for (let j = 0; j < 12; j++) { px(s - j / 2 + 6, y + j, "#ffffff"); px(s - j / 2 + 7, y + j, "#ffffff"); }
          }
        }
      }
    }, true);
  }

  function divider(f, a) {
    const bounce = Math.sin(a * 4) * 2;
    part(null, () => {
      const x = 82 + Math.round(bounce);
      rect(x - 2, 43, 5, 95, "#8c94c4");
      rect(x - 1, 43, 2, 95, "#d8defa");
    });
    part(null, () => {
      const x = 82 + Math.round(bounce), y = 90 + Math.round(Math.sin(a * 2) * 9);
      ell(x, y, 14, 14, KNOB);
      ell(x, y, 10, 10, KNOB, 0, 0.08);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 6; i++) rect(x + s * (8 - i), y - i, 1, i * 2 + 1, "#ffffff");
      }
      ell(x - 6, y - 8, 2.4, 1.6, "#e4f0ff", -0.6);
    });
  }

  function scene(f, a) {
    window_();
    rows(f);
    divider(f, a);
    // 画面上部を横切る反射
    const sh = wrap(f, 48) * 6 - 40;
    for (let j = 0; j < 17; j++) {
      const x = sh - j;
      if (x >= 16 && x < 60) rect(x, 23 + j, 3, 1, "#ffffff");
    }
    twinkle(f, 34, 143, 25, 7, "#bcd0ff");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return web_split_diff_view_hi;
},
function(){
const animal_pink_fairy_armadillo_hi = (() => {
  // 淡紅の甲羅と白毛のヒメアルマジロ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N);
  const cache = new Map(), hexC = new Map(), pool = [];
  const PI = Math.PI, TAU = Math.PI * 2;
  let g = fb, ox = 0, oy = 0, bb = [S, S, 0, 0];

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexC.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexC.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い色から明るい色へ並べた色列を、中間色つきの階調にする
  function ramp(list) {
    const src = list.split(" ").map(h => hex("#" + h));
    const out = [mix(src[0], hex("#1d0c34"), 0.3)];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1], mix(src[src.length - 1], hex("#fffbea"), 0.45));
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
  const wrap = (v, m) => ((v % m) + m) % m;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.08,
    none: () => 0,
    clay: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.12) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.045) * 7; return (wrap(w, 3) < 0.7 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    metal: (x, y) => (noise((x + y) * 0.05, (x - y) * 0.6) - 0.5) * 0.11,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.22 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.96 ? 0.13 : 0),
    cloth: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.07,
    fur: (x, y) => (noise(x * 0.7 + y * 0.18, y * 0.22) - 0.5) * 0.26 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise((x - 1) * 0.42, (y - 1) * 0.42); return (a - b) * 0.5 + (noise(x * 0.08, y * 0.08) - 0.5) * 0.14; },
    crumb: (x, y) => { const a = noise(x * 0.38, y * 0.38), b = noise((x - 1.2) * 0.38, (y - 1.2) * 0.38); return (a - b) * 1.05 + (hash(x, y) > 0.9 ? 0.16 : hash(x, y) < 0.09 ? -0.15 : 0); },
    gloss: (x, y) => { const w = noise(x * 0.07 + y * 0.07, (x - y) * 0.015); return w > 0.64 ? (w - 0.64) * 0.55 : 0; }
  };
  // 材質 = 色の階調, 質感, 光沢
  function M(list, tx, sh) { return { r: ramp(list), tx: TX[tx || "soft"], sh: sh || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, X, Y) {
    if (typeof m === "string") return hex(m);
    const r = m.r, n = r.length;
    t += m.tx(X - ox, Y - oy) + (B4[((Y - oy) & 3) * 4 + ((X - ox) & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(X, Y, c) {
    if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) return;
    g[Y * S + X] = c;
    if (X < bb[0]) bb[0] = X;
    if (Y < bb[1]) bb[1] = Y;
    if (X > bb[2]) bb[2] = X;
    if (Y > bb[3]) bb[3] = Y;
  }
  function px(x, y, c) { put(Math.round(x) + ox, Math.round(y) + oy, typeof c === "string" ? hex(c) : c); }
  function lit(nx, ny, nz, sh) {
    let t = (-0.46 * nx - 0.56 * ny + 0.69 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0 && nz < 0.55) t += 0.09;
    if (sh) { const h = -0.34 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * sh; }
    return t;
  }
  // 球面状の楕円
  function ell(cx, cy, rx, ry, m, ang, bias) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const X = x + ox, Y = y + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  // 曲線に沿う丸い棒。pts=[[x,y],...]、太さはr0からr1へ
  function tube(pts, r0, r1, m, bias) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0, total = 0;
    const R = Math.max(r0, r1), len = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      x0 = Math.min(x0, p[0] - R); y0 = Math.min(y0, p[1] - R); x1 = Math.max(x1, p[0] + R); y1 = Math.max(y1, p[1] + R);
      if (i) { len.push(total); total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); }
    }
    x0 = Math.floor(x0); y0 = Math.floor(y0);
    const W = Math.ceil(x1) - x0 + 1, H = Math.ceil(y1) - y0 + 1;
    if (W <= 0 || H <= 0) return;
    const best = new Float32Array(W * H).fill(9), nxs = new Float32Array(W * H), nys = new Float32Array(W * H);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      const sl = Math.sqrt(L), wa = r0 + (r1 - r0) * (len[i] / (total || 1)), wb = r0 + (r1 - r0) * ((len[i] + sl) / (total || 1));
      const w = Math.max(wa, wb);
      for (let y = Math.floor(Math.min(a[1], b[1]) - w); y <= Math.max(a[1], b[1]) + w; y++) {
        for (let x = Math.floor(Math.min(a[0], b[0]) - w); x <= Math.max(a[0], b[0]) + w; x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const r = wa + (wb - wa) * s, ex = (x - a[0] - s * dx) / r, ey = (y - a[1] - s * dy) / r, d = ex * ex + ey * ey;
          const k = (y - y0) * W + (x - x0);
          if (k >= 0 && k < best.length && d < best[k]) { best[k] = d; nxs[k] = ex; nys[k] = ey; }
        }
      }
    }
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, d = best[k];
        if (d > 1) continue;
        const X = x0 + i + ox, Y = y0 + j + oy;
        put(X, Y, typeof m === "string" ? hex(m) : tone(m, lit(nxs[k], nys[k], Math.sqrt(1 - d), m.sh) + (bias || 0), X, Y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, bias) { tube([[x0, y0], [x1, y1]], r0, r1, m, bias); }
  // 走査線で内側の区間を列挙する
  function spans(p, fn) {
    let lo = S, hi = 0;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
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
  // 面取りつきの多角形。base=面の明るさ、fall=左上から右下への陰り
  function poly(p, m, base, fall) {
    if (typeof m === "string") { const c = hex(m); spans(p, (x, y) => put(x + ox, y + oy, c)); return; }
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, fl = fall === undefined ? 0.4 : fall;
    spans(p, (x, y) => {
      let t = bs + fl * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, x - 1.2, y - 1.5)) t += 0.2;
      else if (!inside(p, x + 1.5, y + 1.8)) t -= 0.2;
      else if (!inside(p, x - 2.4, y - 3)) t += 0.08;
      put(x + ox, y + oy, tone(m, t, x + ox, y + oy));
    });
  }
  // fnが明るさ(0〜1)か色を返す自由な面
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t === null) continue;
        put(x + ox, y + oy, typeof t === "string" ? hex(t) : tone(m, t, x + ox, y + oy));
      }
    }
  }
  // 回転体。prof=[[y,半幅],...] を上から下へ
  function lathe(cx, prof, m, bias, dip) {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1], slope = (b[1] - a[1]) / (b[0] - a[0] || 1);
      for (let y = Math.round(a[0]); y <= Math.round(b[0]); y++) {
        const w = a[1] + slope * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1) * (b[0] - a[0]);
        for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
          const u = (x - cx) / (w || 1), nz = Math.sqrt(Math.max(0, 1 - u * u));
          const yy = y + Math.round((dip || 0) * nz);
          put(x + ox, yy + oy, tone(m, lit(u, clamp(-slope * 0.45, -0.6, 0.6), nz, m.sh) + (bias || 0), x + ox, yy + oy));
        }
      }
    }
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i + ox, Math.round(y) + j + oy, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h + ox, Y = Math.round(y0 + (y1 - y0) * i / n) - h + oy;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(X + a, Y + b, col);
    }
  }
  // なめらかな点列にする
  function spline(p, n) {
    const out = [], st = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < st; s++) {
        const t = s / st, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 8 + (c >> 8 & 255) * 0.17 | 0, 26 + (c >> 16 & 255) * 0.22 | 0); }
  // 輪郭と落ち影つきで部品を重ねる。keyがあれば一度描いた形を使い回す
  function part(key, fn, noLine) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const pg = g, a = ox, b = oy, pb = bb, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; bb = [S, S, 0, 0];
      fn();
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(1, bb[1] - 1); y <= Math.min(S - 2, bb[3] + 2); y++) {
        for (let x = Math.max(1, bb[0] - 1); x <= Math.min(S - 2, bb[2] + 2); x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
          if (noLine) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) { ol.push(i); oc.push(ink(n)); }
          else if (y > 2 && (buf[i - S * 2 - 1] || buf[i - S - 1])) sh.push(i);
        }
      }
      for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
      pool.push(buf);
      g = pg; ox = a; oy = b; bb = pb;
      L = { idx, col, ol, oc, sh };
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (j >= 0 && j < N) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) g[j] = L.col[i]; }
  }
  // 十字のきらめき。kは0〜1の強さ
  function star(x, y, r, k, c) {
    if (k <= 0.05) return;
    const len = Math.round(r * k), C = c || "#ffe98a";
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? C : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) px(x + i, y + j, i && j ? C : "#ffffff");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = wrap(f - at, 48);
    if (t < 12) star(x, y, r, Math.sin((t + 0.5) / 12 * PI), c);
  }
  // 湯気や粉などの丸い粒の集まり
  function cloud(list, body, shade, edge) {
    part(null, () => {
      for (const q of list) {
        const R = q[2];
        for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
          for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
            const dx = x - q[0], dy = y - q[1];
            if (dx * dx + dy * dy <= R * R) px(x, y, dx + dy > R * 0.45 ? shade : body);
          }
        }
      }
    }, true);
    if (!edge) return;
    const e = hex(edge), marks = [];
    for (const q of list) {
      const R = q[2] + 1.6;
      for (let y = Math.floor(q[1] - R); y <= q[1] + R; y++) {
        for (let x = Math.floor(q[0] - R); x <= q[0] + R; x++) {
          const X = x + ox, Y = y + oy;
          if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
          const i = Y * S + X, c = g[i];
          if (c === hex(body) || c === hex(shade)) continue;
          if (g[i - 1] === hex(body) || g[i + 1] === hex(body) || g[i - S] === hex(body) || g[i + S] === hex(body) || g[i - S] === hex(shade) || g[i - 1] === hex(shade)) marks.push(i);
        }
      }
    }
    for (const i of marks) g[i] = e;
  }
  // 立ちのぼる湯気。hは高さ
  function steam(x, y, h, f, seed) {
    const list = [];
    for (let k = 0; k < h; k += 1.2) {
      const ph = wrap(k - f * 0.75 + seed * 11, 36);
      if (ph >= 22) continue;
      list.push([x + Math.sin(k * 0.19 - f * PI / 12 + seed * 2) * 3.6, y - k, (1.1 + 2 * Math.sin((ph + 0.5) / 23 * PI)) * (k > h - 9 ? 0.65 : 1)]);
    }
    cloud(list, "#f8f9ff", "#d5d9f4", "#938bb0");
  }
  function flush() {
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const FUR = M("9c8aa8 c4b4cc e2d8e6 f6f0f4 fffdfa", "fur");
  const SHELL = M("8a3058 b84a72 de6e8c f4969e ffbcb4 ffdcd0", "soft", 0.6);
  const SKINP = M("8a3a5a b85a74 e08492 f8aeac ffd2c8", "soft", 0.4);
  const CLAW = M("8a6a60 bca090 e8d4b8 fff4dc", "soft", 1);
  const SAND = M("8a5c34 b4854a d8ac64 eecb84 fbe6ac", "stone");

  function tufts(list, len, bias) {
    for (const [x, y, dx, dy] of list) {
      poly([[x - dy * 4, y + dx * 4], [x + dx * len, y + dy * len + 2], [x + dy * 4, y - dx * 4]], FUR, bias, 0.2);
    }
  }
  function leg(x, lift, reach, far) {
    part(null, () => {
      const fx = x + reach, fy = 130 - lift;
      cap(x, 112, fx, fy - 2, 9, 7, far ? M("7a6a8c a092ac c4b8cc", "fur") : FUR, far ? -0.05 : 0.05);
      ell(fx + 3, fy + 1, 10, 6, SKINP, 0, far ? -0.22 : 0);
      for (let k = 0; k < 3; k++) tube(spline([[fx + 6 + k * 3, fy + k], [fx + 13 + k * 3, fy + 2 + k], [fx + 14 + k * 3, fy + 7 + k * 0.5]]), 2.4, 1, CLAW, far ? -0.2 : 0);
    });
  }

  function body() {
    part("body", () => {
      const skirt = [];
      for (let i = 0; i < 15; i++) skirt.push([32 + i * 6, 112 + Math.sin(i * 0.22) * 8, (i - 7) * 0.05 - 0.25, 1]);
      tufts(skirt, 12, 0.62);
      ell(72, 96, 49, 27, FUR);
      for (let i = 0; i < 90; i++) {
        const x = 30 + hash(i, 2) * 84, y = 92 + hash(3, i) * 26;
        const u = (x - 72) / 48, v = (y - 96) / 27;
        if (u * u + v * v < 0.9) curve([[x, y], [x - 2, y + 3], [x - 2, y + 6]], v < 0.3 && u < 0.3 ? "#fffdfa" : "#c4b4cc");
      }
      tufts([[30, 92, -1, 0.3], [30, 101, -1, 0.6], [36, 108, -0.8, 1], [104, 112, 0.3, 1]], 10, 0.55);
    });
    // 尾と尻の平たい盾
    part("rear", () => {
      tube(spline([[31, 98], [20, 108], [15, 122]]), 6, 3.4, SKINP);
      for (let k = 0; k < 4; k++) line(23 - k * 2.4 - 3, 105 + k * 4, 23 - k * 2.4 + 4, 108 + k * 4, "#b85a74");
      ell(33, 93, 10, 17, SHELL, 0.22);
      ell(32, 93, 6.5, 13, SHELL, 0.22, 0.12);
      for (let i = 0; i < 12; i++) ell(29 + hash(i, 40) * 9, 82 + i * 2, 1.2, 1.2, "#ffd2c8");
    });
    part("shell", () => {
      const N_ = 13;
      const top = u => 86 - Math.sin(PI * (0.1 + u * 0.8)) * 22 + u * u * 4;
      const bot = u => 97 - Math.sin(PI * u) * 11 + u * u * 6;
      for (let i = 0; i < N_; i++) {
        const u0 = i / N_, u1 = (i + 1) / N_;
        const x0 = 36 + u0 * 74, x1 = 36 + u1 * 74 + 1.5;
        area(x0, 40, x1, 110, SHELL, (x, y) => {
          const s = (x - x0) / (x1 - x0), u = u0 + s / N_;
          const t0 = top(u) - Math.sin(PI * s) * 2.6, t1 = bot(u) + Math.sin(PI * s) * 2.6;
          if (y < t0 || y > t1) return null;
          const v = (y - t0) / (t1 - t0);
          let t = 0.88 - v * 0.5 - u * 0.18 + Math.sin(PI * s) * 0.12;
          if (x - x0 < 1.2) t -= 0.34;
          else if (x - x0 < 2.6) t += 0.14;
          if (v > 0.86) t -= 0.12;
          if (Math.abs(v - 0.5) < 0.035) t -= 0.16;
          return t;
        });
        for (const v of [0.24, 0.72]) {
          const u = (i + 0.55) / N_, y = top(u) + (bot(u) - top(u)) * v;
          ell(36 + u * 74, y, 1.5, 2, v < 0.5 ? "#ffdcd0" : "#f4969e");
        }
      }
    });
    part("fringe", () => {
      for (let i = 0; i < 24; i++) {
        const u = i / 23, x = 40 + u * 68, y = 97 - Math.sin(PI * u) * 11 + u * u * 6;
        poly([[x - 3, y - 1], [x + 3, y - 1], [x - 2, y + 7 + hash(i, 6) * 4]], FUR, 0.82, 0.1);
      }
    });
  }

  function head(f) {
    const tw = [0, 1, 2, 1, 0, -1][wrap(f >> 1, 6)];
    part("head", () => {
      ell(114, 103, 19, 18, FUR, 0, 0.05);
      tufts([[104, 114, -0.3, 1], [111, 118, 0, 1], [119, 117, 0.2, 1]], 8, 0.68);
      // 耳
      ell(105, 85, 5, 8, SKINP, -0.55);
      ell(105, 86, 2.4, 5, SKINP, -0.55, -0.3);
    });
    part(null, () => {
      // 頭の盾と鼻先
      poly([[105, 90], [114, 83], [126, 88], [137, 98], [146 + tw * 0.4, 104 + tw], [144, 110 + tw], [134, 108], [122, 101], [110, 98]], SHELL, 0.66, 0.42);
      for (const [x, y] of [[114, 89], [122, 92], [116, 95], [129, 98], [134, 102], [110, 93]]) { ell(x, y, 2.6, 2.2, SHELL, 0, 0.16); px(x + 2, y + 2, "#b84a72"); }
      ell(146 + tw * 0.4, 106 + tw, 5.6, 5.2, SKINP, 0, 0.05);
      ell(148 + tw * 0.4, 105 + tw, 1.4, 1.7, "#5a1c3a");
      curve([[141, 112 + tw], [134, 113], [128, 110]], "#8a3a5a");
    });
    part(null, () => {
      if (f >= 20 && f < 23) curve([[118, 103], [122, 105], [126, 103]], "#251728", 2);
      else {
        ell(122, 103, 4.4, 4.6, "#251728");
        ell(120.6, 101.4, 1.6, 1.5, "#ffffff");
        px(124, 105, "#e08492");
      }
      for (let i = 0; i < 3; i++) line(137, 109 + i * 2, 149 + tw, 111 + i * 5 + tw * (i - 1), "#9c8aa8");
      for (let i = 0; i < 4; i++) line(115 + i * 3, 111 - (i & 1), 117 + i * 3, 109 - (i & 1), "#f8aeac");
    }, true);
  }

  function scene(f, a) {
    const s = Math.sin(a * 4), c = Math.cos(a * 4);
    part("sand", () => {
      ell(83, 141, 68, 11, SAND);
      for (let i = 0; i < 80; i++) {
        const x = 24 + hash(i, 60) * 118, y = 134 + hash(61, i) * 14;
        if (((x - 83) / 64) ** 2 + ((y - 141) / 9) ** 2 < 1) ell(x, y, 0.8 + hash(i, 62) * 1.3, 0.9, SAND, 0, i % 2 ? 0.2 : -0.2);
      }
    });
    leg(52, Math.max(0, -s) * 4, -c * 3, true);
    leg(104, Math.max(0, s) * 7, c * 5, true);
    off(0, s > 0.5 ? -1 : 0, () => { body(); head(f); });
    leg(44, Math.max(0, s) * 4, c * 3, false);
    leg(96, Math.max(0, -s) * 8, -c * 6, false);
    // かき出される砂
    for (let i = 0; i < 9; i++) {
      const p = wrap(f + i * 5, 12);
      if (p > 8) continue;
      const x = 98 - p * (2 + i % 3) + (i % 4) * 3, y = 136 - p * (3 + i % 2) + p * p * 0.45;
      rect(x, y, 2 + (i % 3 === 0 ? 1 : 0), 2, i % 2 ? "#d8ac64" : "#8a5c34");
    }
    twinkle(f, 30, 66, 58, 6, "#ffd0e0");
  }

  return function(frame = 0) {
    const f = wrap(Math.floor(frame), 48);
    fb.fill(0); g = fb; ox = 0; oy = 0;
    scene(f, f * PI / 24);
    return flush();
  };
})();
return animal_pink_fairy_armadillo_hi;
}
]);
