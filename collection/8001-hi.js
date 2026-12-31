window.pixelBatch("8001-hi",[
function(){
const hip_ball_socket_joint_hi = (() => {
  // 滑らかに回る股関節の球関節　12fps・48コマ
  const K = 0.975, OX = -3, OY = 1;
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

  const BONE = M("7d6470 a98f88 cdb7a2 e8d9c2 f8efdc", TX.bone, 0.5);
  const PORE = M("6d5262 8f7478 b09890", TX.speck);
  const CART = M("9a90a4 c4bcc0 e6e0d8 faf7ec", TX.soft, 1.4);
  const HX = 88, HY = 66;
  function pelvis() {
    part(() => {
      // 腸骨の翼
      poly(smooth([[20, 40], [24, 22], [42, 12], [66, 13], [88, 24], [100, 40], [104, 56], [94, 58], [86, 47], [70, 45], [56, 54], [50, 70], [56, 84], [66, 92], [66, 106], [52, 116], [36, 114], [28, 100], [32, 86], [38, 74], [30, 60], [20, 52], [20, 40]], 5), BONE,
        (x, y) => 0.86 - Math.hypot(x - 42, y - 30) / 120 - (Math.hypot((x - 50) * 0.8, y - 40) < 20 ? 0.14 : 0));
      // 腸骨稜
      tube(smooth([[21, 40], [26, 24], [43, 15], [65, 16], [86, 26], [98, 41], [102, 54]]), 4, 3.4, BONE);
      for (let k = 0; k < 7; k++) { const x = 37 + k * 4.6; curve([[x, 22 + Math.abs(k - 3)], [46 + k * 2.2, 40], [55 + k, 52]], k & 1 ? "#c4ab9a" : "#efe2ca", 1); }
      // 閉鎖孔
      ell(46, 101, 10.5, 9, "#8a7078", -0.5); ell(46.8, 102, 9, 7.6, "#4a3450", -0.5); ell(48, 103.5, 7, 5.6, "#2a1c36", -0.5);
      ring(46, 101, 11.6, 10, 1.6, BONE, 0.2, 3.4);
      for (const [x, y] of [[30, 30], [34, 46], [58, 24], [80, 32], [38, 110], [92, 48]]) { ell(x, y, 1.6, 1.3, PORE); put(x, y + 1, hex("#f8efdc")); }
    }, "#3c2638", "pelvis", 14);
    // 臼蓋のくぼみ
    part(() => {
      ell(HX, HY, 27, 27, BONE);
      area(HX - 23, HY - 23, HX + 23, HY + 23, BONE, (x, y) => {
        const d = Math.hypot(x - HX, y - HY) / 22.5;
        return d > 1 ? null : 0.06 + ((x - HX) + (y - HY) * 1.2 + 24) / 110 * d;
      });
      ring(HX, HY, 22.5, 22.5, 1.2, "#7d6470", 2.6, 5.9);
    }, "#3c2638", "socket");
  }
  function scene(f, t) {
    pelvis();
    const a = 0.2 * Math.sin(t), r = rot(HX, HY, a);
    const P = (p) => p.map(q => r(q[0], q[1]));
    part(() => {
      // 大腿骨の軸と頸
      tube(P([[HX + 4, HY + 2], [HX + 28, HY + 17]]), 9, 9.5, BONE);
      tube(P([[HX + 34, HY + 17], [HX + 34, HY + 34], [HX + 28, HY + 55], [HX + 24, HY + 70]]), 10.5, 8, BONE);
      const g = r(HX + 36, HY + 13), l = r(HX + 25, HY + 31);
      ell(g[0], g[1], 11.5, 13, BONE, a + 0.5);
      ell(l[0], l[1], 6, 5, BONE, a);
      const c0 = r(HX + 18, HY + 75), c1 = r(HX + 32, HY + 76);
      tube(P([[HX + 25, HY + 62], [HX + 25, HY + 74]]), 8, 12, BONE);
      ell(c0[0], c0[1], 9, 8, BONE); ell(c1[0], c1[1], 9, 8, BONE);
      curve(P([[HX + 25, HY + 72], [HX + 25.5, HY + 78], [HX + 25, HY + 83]]), "#8f7478", 2);
      curve(P([[HX + 31, HY + 9], [HX + 29, HY + 19], [HX + 27, HY + 29]]), "#b09890", 1);
      curve(P([[HX + 30, HY + 37], [HX + 27, HY + 52], [HX + 23, HY + 64]]), "#fdf6e6", 2);
      curve(P([[HX + 39, HY + 36], [HX + 35, HY + 52], [HX + 30, HY + 65]]), "#b09890", 1);
      for (const [x, y] of [[40, 8], [34, 16], [38, 20], [20, 72], [33, 71], [13, 9]]) { const p = r(HX + x, HY + y); ell(p[0], p[1], 1.3, 1.3, PORE); }
    }, "#3c2638");
    // 骨頭
    part(() => {
      ell(HX, HY, 17.5, 17.5, CART);
      const p = r(HX + 3, HY + 3);
      ell(p[0], p[1], 2.6, 2, "#8aa4bb", a);
      ring(HX, HY, 14, 14, 0.6, "#a8c4d2", a + 0.1, a + 1.6);
    }, "#4a4668");
    ell(HX - 7, HY - 8, 4.2, 3, "#ffffff", -0.7); ell(HX - 11, HY - 1, 1.3, 1.3, "#ffffff");
    // 臼蓋の縁が骨頭にかぶさる
    part(() => {
      ring(HX, HY, 22, 22, 4.6, BONE, 2.9, 5.75);
      ring(HX, HY, 19.4, 19.4, 0.7, "#cfe4e4", 3.0, 5.65);
      for (let k = 0; k < 6; k++) { const q = 3.2 + k * 0.45; ell(HX + Math.cos(q) * 23, HY + Math.sin(q) * 23, 0.9, 0.9, "#a98f88"); }
    }, "#3c2638", "rim");
    twinkle(f, 6, HX + 6, HY - 10, "#9fdcff", 6);
    twinkle(f, 30, 56, 24, "#fff0b0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return hip_ball_socket_joint_hi;
},
function(){
const hospital_iv_warmer_hi = (() => {
  // 点滴液を温める青い輸液加温器　12fps・48コマ
  const K = 0.913, OX = 1, OY = 7;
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

  const WHITE = M("8c93b0 b4bdd2 d6deea eef3f8 ffffff", TX.soft, 0.8);
  const SIDE = M("646a8e 848cae a4adc8 c2cadc", TX.soft);
  const BLUE = M("123a78 1c5cae 2f87d6 58b6ee a0e4fb", TX.enamel, 1);
  const LCD = M("0d4a62 14788c 25a9ad 6fdcd0", TX.none);
  const STEEL = M("4a5068 6c748c 98a2b6 c8d2de f4f8fc", TX.brush, 1);
  const route = smooth([[64, 8], [64, 20], [56, 32], [58, 56], [48, 66], [46, 76], [52, 86], [74, 86], [96, 86], [106, 94], [106, 104], [98, 112], [76, 112], [56, 112], [48, 120], [50, 130], [62, 134], [66, 142], [66, 156]], 7);
  function body() {
    part(() => {
      poly([[126, 56], [140, 52], [144, 60], [144, 96], [126, 102]], STEEL);
      tube([[141, 22], [141, 150]], 4.5, 4.5, STEEL);
      ell(131, 76, 6, 6, STEEL); ring(131, 76, 4, 4, 1.3, "#4a5068");
    }, "#2a2440", "pole");
    part(() => {
      poly([[118, 30], [130, 36], [130, 134], [118, 142]], SIDE);
      for (let k = 0; k < 7; k++) { seg(121, 100 + k * 5, 127, 102 + k * 5, "#4a5078", 2); }
      poly([[34, 32], [42, 25], [112, 25], [120, 32], [122, 138], [112, 146], [40, 146], [32, 138]], WHITE,
        (x, y) => 0.86 - (x - 32) / 400 - (y - 25) / 420 - (x > 110 ? (x - 110) / 34 : 0) - (y > 134 ? (y - 134) / 34 : 0));
      tube([[38, 32], [44, 28], [108, 28]], 1.3, 1.3, "#ffffff");
      for (const [x, y] of [[40, 34], [114, 34], [40, 138], [114, 138]]) { ell(x, y, 2.6, 2.6, STEEL); seg(x - 1, y - 1, x + 1, y + 1, "#4a5068"); }
    }, "#2a2440", "case");
    // 青いチューブ溝
    part(() => {
      const g = route.filter(p => p[1] > 30 && p[1] < 143);
      tube(g, 7, 7, BLUE);
      tube(g, 4.4, 4.4, "#163c6c");
      tube(g.map(p => [p[0] + 0.8, p[1] + 1]), 2.6, 2.6, "#245a94");
    }, "#1c2c58", "groove");
    // 液晶窓
    part(() => {
      poly([[72, 34], [112, 34], [115, 37], [115, 74], [112, 77], [72, 77], [69, 74], [69, 37]], SIDE);
      poly([[73, 38], [111, 38], [111, 73], [73, 73]], LCD, (x, y) => 0.5 + (111 - x) / 260 + (73 - y) / 150);
      for (let x = 76; x < 110; x += 6) seg(x, 40, x, 71, "#2b9aa2");
      for (let y = 45; y < 72; y += 9) seg(74, y, 110, y, "#2b9aa2");
      poly([[74, 39], [90, 39], [76, 55], [74, 55]], "#7ce4da");
    }, "#232c4c", "lcd");
    part(() => {
      for (const [x, c] of [[78, "3a5a9c 4f82c8 8ac0f0"], [96, "7c808c b4bac6 e8ecf2"]]) {
        ell(x + 4, 130, 7, 5.6, M(c, TX.soft, 1)); seg(x + 2, 133, x + 7, 133, "#3c3c60");
      }
    }, "#3c3c60", "keys");
  }
  function scene(f, t) {
    body();
    // 画面の波形と温度バー
    const wave = [];
    for (let x = 76; x <= 108; x++) wave.push([x, 50 + Math.sin((x + f * 2) * TAU / 24) * 3.4]);
    for (let i = 1; i < wave.length; i++) seg(wave[i - 1][0], wave[i - 1][1], wave[i][0], wave[i][1], "#eafffa", 2);
    const lv = 3 + Math.round(1.5 + 1.5 * Math.sin(t));
    for (let k = 0; k < 7; k++) rect(77 + k * 5, 67 - k, 3, 3 + k, k < lv ? (k > 3 ? "#ffd070" : "#b8fff0") : "#1a6a78");
    // 透明チューブ：冷たい青から温かい桃色へ
    part(() => {
      tube(route, 3.2, 3.2, M("7ea4c8 a8cce4 d4ecf8", TX.none, 1));
      for (let i = 0; i < route.length; i++) {
        const u = i / (route.length - 1), [x, y] = route[i];
        const c = u < 0.3 ? "#6cc8f4" : u < 0.5 ? "#9ad8f0" : u < 0.68 ? "#ffd9b0" : "#ffb090";
        ell(x, y, 1.7, 1.7, c);
      }
      for (let i = (f % 12); i < route.length - 2; i += 12) {
        const [x, y] = route[i]; ell(x, y, 2, 2, i / route.length > 0.6 ? "#fff0d4" : "#e8fbff");
      }
      for (let i = 4; i < route.length - 4; i += 1) if (i % 3) put(Math.round(route[i][0] - 2), Math.round(route[i][1] - 1), hex("#ffffff"));
    }, "#3c5c88");
    part(() => {
      for (const [x, y] of [[57, 45], [74, 86], [76, 112], [56, 128]]) {
        const v = y === 45 || y === 128;
        poly(v ? [[x - 8, y - 3], [x + 8, y - 3], [x + 8, y + 3], [x - 8, y + 3]] : [[x - 3, y - 8], [x + 3, y - 8], [x + 3, y + 8], [x - 3, y + 8]], WHITE);
      }
    }, "#2a2440", "clips");
    // 脈打つ表示灯
    const p = (1 - Math.cos(t * 2)) / 2;
    part(() => {
      ell(107, 120, 6.4, 6.4, STEEL);
      ell(107, 120, 4.4, 4.4, p > 0.66 ? M("e0621c ff9a30 ffd268 fff3b0") : p > 0.33 ? M("b04414 e06c20 ff9c3c ffcc70") : M("70281c a0401c c86428 e89048"), 0);
      put(105, 118, hex("#ffffff")); put(106, 118, hex("#ffffff"));
    }, "#2a2440");
    if (p > 0.6) fx(() => { for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.4; seg(107 + Math.cos(a) * 9, 120 + Math.sin(a) * 9, 107 + Math.cos(a) * (10 + p * 2), 120 + Math.sin(a) * (10 + p * 2), "#ffb040"); } });
    twinkle(f, 14, 44, 38, "#bfe8ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return hospital_iv_warmer_hi;
},
function(){
const tosenkyo_fan_target_hi = (() => {
  // 扇を投げて的を落とす投扇興　12fps・48コマ
  const K = 0.998, OX = 5, OY = -1;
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

  const KIRI = M("8a5c38 b4875a d6b080 ecd2a4 f8e8c4", TX.woodV, 0.4);
  const KIRI2 = M("6c4430 90603e b4845a d0a878", TX.wood);
  const RED = M("5c0c24 961428 c92a2c ea5438 f88c58", TX.paper, 0.5);
  const GOLD = M("7c4c14 b47c1c e0ac30 fcd860 fff4b0", TX.brush, 1);
  const PUR = M("2c1c58 46308c 6c50bc a084e0", TX.weave, 0.6);
  const BAMBOO = M("5c3418 8c5828 bc8844 e4bc74", TX.wood, 0.7);
  function box() {
    part(() => {
      poly([[82, 104], [134, 104], [132, 150], [86, 150]], KIRI);
      poly([[134, 104], [148, 98], [146, 140], [132, 150]], KIRI2);
      poly([[82, 104], [96, 97], [148, 98], [134, 104]], M("b4875a d6b080 f0d8ac fcecc8", TX.wood));
      seg(83, 104, 134, 104, "#fff0d0"); seg(134, 105, 132, 149, "#7a5034", 2);
      seg(86, 144, 132, 144, "#9c6c44"); seg(84, 110, 133, 110, "#9c6c44");
      for (const [x, y] of [[88, 107], [128, 107], [89, 147], [128, 147]]) ell(x, y, 1.4, 1.4, GOLD);
    }, "#3c2028", "box");
    part(() => {
      poly([[101, 104], [112, 104], [112, 150], [101, 150]], PUR);
      poly([[101, 104], [112, 104], [126, 98], [116, 97]], PUR);
      seg(102, 105, 102, 149, "#e0ac30"); seg(110, 105, 110, 149, "#e0ac30");
      ell(106.5, 122, 4, 4, GOLD); ell(101, 130, 6.5, 3.6, PUR, 0.6); ell(113, 130, 6.5, 3.6, PUR, -0.6);
      tube([[105, 124], [101, 138], [99, 143]], 2.4, 2, PUR); tube([[108, 124], [112, 137], [116, 142]], 2.4, 2, PUR);
    }, "#1c1038", "cord");
  }
  // 蝶（的）
  function target(a) {
    const r = rot(115, 99, a), P = p => p.map(q => r(q[0], q[1]));
    part(() => {
      const fanShape = [[115, 99], [112, 90], [98, 78], [96, 68], [106, 65], [112, 70], [115, 66], [118, 70], [124, 65], [134, 68], [132, 78], [118, 90]];
      poly(P(smooth(fanShape.concat([fanShape[0]]), 4)), GOLD);
      for (const [x, y] of [[100, 70], [106, 67], [115, 68], [124, 67], [130, 70]]) curve(P([[115, 96], [(115 + x) / 2, (96 + y) / 2 + 2], [x, y + 1]]), "#a86c18", 1);
      for (const [x, y] of [[105, 76], [125, 76]]) { const p = r(x, y); ell(p[0], p[1], 4.2, 4.2, RED); ell(p[0] - 1, p[1] - 1, 1.3, 1.3, "#ffd0b0"); }
      poly(P([[109, 92], [121, 92], [119, 99], [111, 99]]), RED);
      seg(...r(109.5, 94), ...r(120.5, 94), "#fcd860");
    }, "#4c2410");
    part(() => {
      for (const s of [-1, 1]) {
        curve(P([[115 + s * 2, 67], [115 + s * 7, 57], [115 + s * 17, 55]]), "#c92a2c", 2);
        const p = r(115 + s * 19, 57);
        ell(p[0], p[1], 3.4, 3.4, GOLD); seg(p[0] - 2, p[1] + 2, p[0] + 2, p[1] + 2, "#7c4c14");
      }
    }, "#4c2410");
  }
  function fan(px, py, a) {
    const r = rot(px, py, a), R = 46, r0 = 17, A0 = -Math.PI / 2 - 1.22, A1 = -Math.PI / 2 + 1.22;
    const pt = (q, rad) => r(px + Math.cos(q) * rad, py + Math.sin(q) * rad);
    part(() => {
      for (const q of [A0, A0 + 0.35, -Math.PI / 2, A1 - 0.35, A1]) tube([r(px, py + 2), pt(q, r0 + 4)], 2, 1.2, BAMBOO);
      for (let k = 0; k < 14; k++) {
        const q0 = A0 + (A1 - A0) * k / 14, q1 = A0 + (A1 - A0) * (k + 1) / 14, mid = (q0 + q1) / 2;
        const lift = k & 1 ? 0.14 : -0.06;
        poly([pt(q0, R), pt(mid, R + 1.2), pt(q1, R), pt(q1, r0), pt(q0, r0)], RED, (x, y) => 0.55 + lift + (Math.hypot(x - px, y - py) - 30) / 160);
        seg(...pt(q0, r0), ...pt(q0, R), "#a81c2c");
      }
      // 金の雲と月
      for (let k = 0; k <= 26; k++) {
        const q = A0 + 0.12 + (A1 - A0 - 0.24) * k / 26, p = pt(q, 31 + Math.sin(k * 0.55) * 4);
        ell(p[0], p[1], 3, 2.4 + (k % 5) * 0.3, GOLD);
      }
      const m = pt(-Math.PI / 2 + 0.5, 39); ell(m[0], m[1], 4.6, 4.6, M("c8c0a0 ece6cc fffdf0"));
      tube(Array.from({ length: 24 }, (_, i) => pt(A0 + (A1 - A0) * i / 23, R)), 1.4, 1.4, GOLD);
      tube(Array.from({ length: 16 }, (_, i) => pt(A0 + (A1 - A0) * i / 15, r0)), 1.1, 1.1, GOLD);
      const piv = r(px, py + 2); ell(piv[0], piv[1], 3.2, 3.2, GOLD);
    }, "#38101c");
  }
  function scene(f, t) {
    box();
    const s = (1 - Math.cos(t)) / 2;
    const px = 54 + s * 18 + Math.sin(t) * 2, py = 101 - Math.sin(s * Math.PI) * 22 - s * 14 - Math.sin(t) * 6;
    const hit = Math.max(0, s - 0.72) / 0.28;
    target(Math.sin(t * 6) * 0.1 * hit);
    fan(px, py, -0.3 + s * 0.75 + Math.sin(t) * 0.12);
    fx(() => {
      for (let k = 0; k < 3; k++) {
        const u = frac(f / 16 + k / 3), x = 14 + u * 24, y = 122 - u * 14 + k * 8;
        seg(x, y, x + 9 - k, y - 4, u < 0.5 ? "#ffffff" : "#b4bce0", 1);
      }
    });
    twinkle(f, 24, 134, 58, "#ffd94a", 6);
    twinkle(f, 44, 92, 62, "#ffd94a", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return tosenkyo_fan_target_hi;
},
function(){
const electric_empanada_press_hi = (() => {
  // 半月パイを三つ焼く電気餃子パイ器　12fps・48コマ
  const K = 0.953, OX = 4, OY = 7;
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

  const CREAM = M("906c54 c4a07c e4c8a0 f6e4c0 fff6dc", TX.enamel, 1);
  const PLATE = M("26222e 3c3848 565264 767286 9c98a8", TX.speck, 0.8);
  const PIE = M("6c2c10 a4501a d07c22 eca430 fcc84c ffe488", TX.crust, 0.3);
  const STEEL = M("4a4a60 74748c a4a4b8 d0d0e0 fafaff", TX.brush, 1);
  const RED = M("68101c a81c24 e03830 ff7c58", TX.soft, 1);
  function lid() {
    part(() => {
      poly(smooth([[26, 74], [22, 40], [30, 24], [48, 18], [116, 18], [134, 24], [142, 40], [138, 74], [26, 74]], 4), CREAM);
      poly(smooth([[33, 70], [30, 42], [37, 30], [50, 26], [114, 26], [127, 30], [134, 42], [131, 70], [33, 70]], 4), PLATE);
      for (const x of [52, 82, 112]) {
        const p = [];
        for (let i = 0; i <= 14; i++) { const a = Math.PI + i * Math.PI / 14; p.push([x + Math.cos(a) * 14, 62 + Math.sin(a) * 26]); }
        p.push([x - 14, 62]);
        poly(p, PLATE, (px, py) => 0.14 + (py - 36) / 90);
        tube(p, 1.3, 1.3, STEEL);
        for (let k = -2; k <= 2; k++) seg(x + k * 4.4, 58, x + k * 2.2, 45, "#64607a");
      }
    }, "#3a2028", "lid");
    part(() => {
      tube([[64, 17], [66, 10], [98, 10], [100, 17]], 4, 4, M("2c1c24 4c3438 74545a a88484", TX.soft, 1));
      for (const x of [44, 120]) { tube([[x - 8, 74], [x + 8, 74]], 4.4, 4.4, STEEL); seg(x - 2, 71, x - 2, 77, "#4a4a60"); seg(x + 3, 71, x + 3, 77, "#4a4a60"); }
    }, "#2a1820", "hinge");
  }
  function base() {
    part(() => {
      poly([[20, 78], [144, 78], [156, 118], [152, 138], [142, 146], [22, 146], [12, 138], [8, 118]], CREAM,
        (x, y) => y < 118 ? 0.86 - (y - 78) / 300 - (x - 8) / 600 : 0.66 - (x - 8) / 420 - (y - 118) / 90);
      seg(10, 118, 154, 118, "#fff8e4", 2); seg(11, 121, 153, 121, "#b48c68");
      poly([[27, 82], [137, 82], [146, 113], [18, 113]], PLATE, (x, y) => 0.42 - (y - 82) / 160 + (x < 40 ? 0.08 : 0));
      for (const x of [34, 130]) { poly([[x - 8, 145], [x + 8, 145], [x + 6, 151], [x - 6, 151]], M("2c1c24 4c3438 74545a")); }
      for (let k = 0; k < 6; k++) seg(104 + k * 6, 128, 101 + k * 6, 139, "#a07c5c", 2);
      poly([[30, 127], [76, 127], [76, 140], [30, 140]], M("a47c5c c8a480 e8cca4", TX.brush));
    }, "#3a2028", "base");
  }
  function pie(x, y, key) {
    part(() => {
      const edge = [];
      for (let i = 0; i <= 18; i++) { const a = Math.PI + i * Math.PI / 18; edge.push([x + Math.cos(a) * 18.5, y + Math.sin(a) * 24]); }
      const bottom = smooth([[x + 18.5, y], [x + 9, y + 3], [x - 9, y + 3], [x - 18.5, y]], 5);
      poly(edge.concat(bottom), PIE, (px, py) => 0.66 - Math.hypot((px - x + 5) / 30, (py - y + 14) / 26) * 0.55);
      // 波形の縁
      for (let i = 1; i < 18; i += 2) { const a = Math.PI + i * Math.PI / 18; ell(x + Math.cos(a) * 17, y + Math.sin(a) * 22.4, 2.6, 2.6, PIE); }
      for (let i = 2; i < 17; i += 2) {
        const a = Math.PI + i * Math.PI / 18, c = Math.cos(a), s = Math.sin(a);
        seg(x + c * 14, y + s * 19, x + c * 17.6, y + s * 23, "#8c3c14", 2);
      }
      curve([[x - 14, y - 1], [x - 10, y - 14], [x, y - 18], [x + 10, y - 14], [x + 14, y - 1]], "#a4501a", 2);
      curve([[x - 15, y - 1], [x - 11, y - 16], [x, y - 20], [x + 11, y - 16], [x + 15, y - 1]], "#ffd460", 1);
      curve([[x - 17, y + 1], [x - 8, y + 2], [x + 8, y + 2], [x + 17, y + 1]], "#ffd460", 1);
      for (let k = -1; k <= 1; k++) { curve([[x + k * 6 - 2, y - 6], [x + k * 6, y - 9], [x + k * 6 + 2, y - 10]], "#7c3410", 2); seg(x + k * 6 - 2, y - 8, x + k * 6, y - 10, "#ffe488"); }
      curve([[x - 11, y - 8], [x - 8, y - 13], [x - 3, y - 15]], "#fff0a8", 2);
    }, "#4c1c10", key);
  }
  function scene(f, t) {
    lid();
    base();
    pie(46, 105, "p0"); pie(82, 105, "p1"); pie(118, 105, "p2");
    const p = (1 - Math.cos(t * 2)) / 2;
    part(() => {
      ell(44, 133.5, 5.4, 5.4, STEEL);
      ell(44, 133.5, 3.6, 3.6, p > 0.5 ? M("d82820 ff5438 ff9060 ffd0a0") : RED);
      put(43, 132, hex("#ffffff"));
      ell(62, 133.5, 4, 4, M("2a5434 3c7c48 68a86c"));
    }, "#3a2028");
    steam(46, 72, 44, f, 0); steam(82, 70, 56, f, 1); steam(118, 72, 46, f, 2);
    twinkle(f, 12, 56, 90, "#ffe488", 5); twinkle(f, 28, 92, 88, "#ffe488", 5); twinkle(f, 42, 128, 92, "#ffe488", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return electric_empanada_press_hi;
},
function(){
const photo_corner_album_sheet_hi = (() => {
  // 四隅ポケットで写真を留める台紙　12fps・48コマ
  const K = 0.986, OX = 1, OY = 2;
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

  const PAGE = M("a88c6c cbb290 e4d0ac f2e4c4 fcf4dc", TX.paper);
  const BLK = M("14101c 241e30 383048 54486a", TX.paper, 0.6);
  const SKY = M("3c6cc0 5c94dc 84bcee b4dcf8 e4f4fc", TX.none);
  const MT = M("34406c 4c5c8c 6c80ac 94a8c8", TX.stone);
  const SNOW = M("a8b8dc d4e0f4 f4f8ff", TX.soft);
  const PINE = M("10342c 1c5038 2c7044 4c9450", TX.speck);
  const LAKE = M("1c4c80 2c6ca0 4c90bc 84bcd4", TX.brush);
  const GRASS = M("3c6424 5c8c2c 84b038 b4d050", TX.fibre);
  function page() {
    part(() => {
      poly([[20, 16], [146, 12], [150, 148], [22, 152]], M("8c7050 b09470 d0b894 e4d0ac", TX.paper));
      poly([[14, 12], [142, 10], [145, 146], [16, 149]], PAGE, (x, y) => 0.82 - (x - 14) / 700 - (y - 10) / 650 - (x < 27 ? (27 - x) / 60 : 0));
      seg(27, 13, 29, 146, "#b89c78"); seg(28, 13, 30, 146, "#fcf4dc");
      for (const y of [28, 56, 104, 132]) { ell(21, y, 3.6, 3.6, "#6c5444"); ell(21.6, y + 0.8, 2.6, 2.6, "#2c1c24"); ring(21, y, 4.6, 4.6, 0.8, "#c8ac84"); }
      // 手描き風の飾り罫
      for (let x = 44; x < 128; x += 7) ell(x, 136 - (x % 14 ? 1 : 0), 1.2, 1.2, "#b08860");
      for (const [x, y] of [[36, 137], [136, 135]]) { ell(x, y, 2, 4, "#c87868", 0.8); ell(x, y, 2, 4, "#d89080", -0.8); ell(x, y, 1.2, 1.2, "#f8d068"); }
    }, "#4a342c", "page");
    part(() => {
      // 写真
      poly([[34, 30], [132, 29], [133, 122], [35, 123]], M("b4b0c4 dcdae8 f8f8fc ffffff", TX.none));
      area(40, 35, 126, 116, SKY, (x, y) => 0.18 + (y - 35) / 70);
      ell(108, 47, 7, 7, M("f0b848 ffd868 fff0a8 fffce0", TX.none));
      for (const [x, y, r] of [[56, 46, 6], [63, 43, 7], [71, 47, 5], [92, 58, 4], [98, 57, 5]]) ell(x, y, r, r * 0.66, SNOW);
      poly([[40, 88], [66, 54], [78, 68], [90, 58], [126, 90], [126, 92], [40, 92]], MT, (x, y) => (x < 66 || (x > 78 && x < 90) ? 0.72 : 0.34) - (y - 54) / 200);
      poly([[55, 68], [66, 54], [76, 66], [70, 65], [68, 71], [64, 65], [60, 69]], SNOW);
      poly([[82, 64], [90, 58], [101, 68], [95, 67], [92, 72], [89, 66]], SNOW);
      area(40, 88, 126, 116, LAKE, (x, y) => 0.7 - (y - 88) / 50);
      for (let x = 42; x < 126; x += 4) {
        const h = 7 + hash(x, 5) * 9 - (x > 70 && x < 100 ? 5 : 0);
        poly([[x - 4, 90], [x, 90 - h], [x + 4, 90]], PINE);
      }
      for (let k = 0; k < 26; k++) { const x = 44 + hash(k, 2) * 72, y = 93 + hash(3, k) * 11; seg(x, y, x + 3 + hash(k, k) * 5, y, k & 1 ? "#a8d8e8" : "#1c4c80"); }
      poly(smooth([[40, 100], [58, 104], [76, 112], [92, 114], [112, 104], [126, 100], [126, 116], [40, 116], [40, 100]], 3), GRASS);
      for (let k = 0; k < 40; k++) { const x = 42 + hash(k, 9) * 82, y = 110 + hash(9, k) * 5; put(Math.round(x), Math.round(y), hex(["#ffffff", "#ffd84c", "#f47c98"][k % 3])); put(Math.round(x), Math.round(y) + 1, hex("#3c6424")); }
      for (const [x, h] of [[46, 22], [54, 15], [118, 24]]) {
        seg(x, 110, x, 110 - h, "#3c2418", 2);
        for (let k = 0; k < 5; k++) { const w = 2 + k * 1.5, y = 110 - h + k * h / 6; poly([[x - w, y + 4], [x, y - 4], [x + w, y + 4]], PINE); }
      }
    }, "#5c4840", "photo");
  }
  const corners = [[31, 27, 1, 1], [135, 26, -1, 1], [136, 125, -1, -1], [32, 126, 1, -1]];
  function corner(c, i) {
    const [x, y, sx, sy] = c;
    part(() => {
      poly([[x, y], [x + sx * 23, y], [x, y + sy * 23]], BLK, (px, py) => 0.62 - (px - x) * sx / 90 - (py - y) * sy / 90 + (sx + sy > 0 ? 0.14 : 0));
      seg(x + sx * 21, y + sy * 1, x + sx * 1, y + sy * 21, "#7c6c94", 1);
      seg(x + sx * 15, y + sy * 3, x + sx * 3, y + sy * 15, "#4c4064", 1);
      ell(x + sx * 5, y + sy * 5, 1.4, 1.4, "#d8b868");
    }, "#0c0814", "c" + i);
  }
  function scene(f, t) {
    page();
    corners.forEach(corner);
    // 湖面の光
    for (let k = 0; k < 6; k++) {
      const x = 62 + k * 9 + Math.round(Math.sin(t + k * 1.7) * 3), y = 95 + (k * 5) % 11;
      if (Math.sin(t * 2 + k * 2.1) > -0.2) seg(x, y, x + 4, y, "#f0fcff");
    }
    // ページの端がわずかにめくれる
    const s = (1 - Math.cos(t)) / 2, c = 15 + s * 9;
    part(() => {
      poly([[145, 146 - c - 3], [146, 148], [145 - c - 3, 147]], M("6c5444 8c7050 b09470", TX.paper));
      poly(smooth([[145, 146 - c], [145 - c * 0.45, 146 - c * 0.72], [145 - c * 0.82, 146 - c * 0.86], [145 - c * 0.74, 146 - c * 0.4], [145 - c, 147], [145 - c * 0.5, 146 - c * 0.5], [145, 146 - c]], 4), PAGE,
        (x, y) => 0.5 + (146 - y) / 60);
    }, "#4a342c");
    corners.forEach((c, i) => {
      const k = (f - i * 12 + 48) % 48;
      if (k < 10) star(c[0] + c[2] * 7, c[1] + c[3] * 7, Math.sin((k + 0.5) / 10 * Math.PI) * 10, "#fff0a0");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return photo_corner_album_sheet_hi;
},
function(){
const butcher_block_island_hi = (() => {
  // 厚い木口寄木天板のキッチン作業台　12fps・48コマ
  const K = 0.903, OX = 1, OY = -3;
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

  const END = [M("8c4c20 b06c30 d08c44 e8ac60", TX.speck, 0.3), M("5c2c14 7c4020 9c5830 bc7440", TX.speck, 0.3), M("b0783c d09c54 eabc74 fcdc9c", TX.speck, 0.3)];
  const WOOD = M("5c2c18 844420 ac6430 cc8844 e8ac64", TX.wood, 0.5);
  const WOODV = M("5c2c18 844420 ac6430 cc8844 e8ac64", TX.woodV, 0.5);
  const DARK = M("3c1c14 582c1c 784024 98582c", TX.wood);
  const BRASS = M("6c4410 a87820 d8ac38 fce070 fff8c0", TX.brush, 1.2);
  const tl = [30, 36], tr = [134, 36], bl = [12, 66], br = [152, 66];
  const P = (u, v) => {
    const a = tl[0] + (tr[0] - tl[0]) * u, b = bl[0] + (br[0] - bl[0]) * u;
    return [a + (b - a) * v, tl[1] + (bl[1] - tl[1]) * v];
  };
  function legs() {
    part(() => {
      for (const x of [30, 124]) poly([[x, 80], [x + 10, 80], [x + 10, 132], [x, 132]], DARK, cylX(x, x + 10));
      poly([[36, 114], [128, 114], [138, 124], [26, 124]], M("3c1c14 582c1c 784024", TX.wood));
    }, "#2c1418", "backlegs");
    part(() => {
      // 下段の格子棚
      for (let k = 0; k <= 8; k++) tube([[36 + k * 11.5, 115], [22 + k * 15, 133]], 2.2, 2.6, WOODV);
      tube([[30, 122], [134, 122]], 2, 2, WOOD);
      poly([[18, 133], [146, 133], [146, 141], [18, 141]], WOOD);
      seg(19, 134, 145, 134, "#fcd498");
    }, "#2c1418", "shelf");
    part(() => {
      for (const x of [17, 135]) {
        poly([[x, 84], [x + 12, 84], [x + 12, 150], [x + 10, 153], [x + 2, 153], [x, 150]], WOODV, cylX(x, x + 12));
        seg(x + 1, 130, x + 11, 130, "#5c2c18"); seg(x + 1, 144, x + 11, 144, "#5c2c18"); seg(x + 1, 145, x + 11, 145, "#e8ac64");
      }
    }, "#2c1418", "legs");
    part(() => {
      poly([[16, 82], [148, 82], [148, 100], [16, 100]], WOOD);
      for (const x of [44, 92]) {
        poly([[x - 16, 86], [x + 28, 86], [x + 28, 97], [x - 16, 97]], M("844420 ac6430 cc8844 e8ac64", TX.wood, 0.5));
        seg(x - 16, 86, x + 28, 86, "#4c2414"); seg(x - 16, 97, x + 28, 97, "#fcd090");
        ell(x + 6, 91.5, 3.4, 3.4, BRASS);
      }
    }, "#2c1418", "apron");
  }
  function top() {
    part(() => {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) {
        const q = [P(i / 10, j / 3), P((i + 1) / 10, j / 3), P((i + 1) / 10, (j + 1) / 3), P(i / 10, (j + 1) / 3)];
        const m = END[[0, 1, 2, 1][(i + j * 2 + (j & i & 1)) % 4]], cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
        poly(q, m, (x, y) => {
          const d = Math.hypot((x - cx - ((i & 1) ? 7 : -7)) * 0.75, (y - cy - ((j & 1) ? 6 : -6)) * 1.4);
          return 0.66 - (x - 20) / 700 + (frac(d / 3.3) < 0.3 ? -0.17 : 0.03);
        });
        seg(q[0][0], q[0][1], q[1][0], q[1][1], "#6c3818"); seg(q[0][0], q[0][1], q[3][0], q[3][1], "#6c3818");
      }
      seg(31, 37, 133, 37, "#ffe8b8");
      // 前面の厚み（木口）
      for (let i = 0; i < 10; i++) {
        const x0 = 12 + i * 14, x1 = x0 + 14;
        poly([[x0, 66], [x1, 66], [x1, 83], [x0, 83]], END[(i + 1) % 3], (x, y) => 0.48 - (y - 66) / 70 + (frac(Math.hypot(x - x0 - 7, y - 90) / 3.4) < 0.3 ? -0.15 : 0.04));
        seg(x0, 67, x0, 82, "#4c2010");
      }
      seg(13, 66, 151, 66, "#ffdc9c", 2); seg(13, 82, 151, 82, "#5c2c14");
    }, "#2c1418", "top");
  }
  function scene(f, t) {
    legs(); top();
    // 脇の真鍮フックと道具
    const a = Math.sin(t) * 0.16;
    part(() => {
      tube([[149, 72], [157, 72], [157, 77]], 1.6, 1.6, BRASS);
      const r = rot(156, 76, a), P2 = (x, y) => r(x, y);
      ring(...P2(156, 80), 3, 3.6, 1.2, BRASS);
      tube([P2(156, 84), P2(156, 108)], 2, 2, BRASS);
      const c = P2(155, 117); ell(c[0], c[1], 5.6, 9, BRASS, a); ell(c[0] + 0.5, c[1] + 1, 3, 6, M("5c3808 8c601c b48c30"), a);
    }, "#3c2408");
    // 天板の艶が流れる
    const sh = (f * 4) % 192 - 20;
    for (let y = 39; y < 64; y++) {
      const x = sh + (64 - y) * 0.9;
      const u = (y - 36) / 30, lo = 30 - 18 * u + 2, hi = 134 + 18 * u - 2;
      if (x > lo && x < hi) rect(x, y, 3, 1, "#ffeab4");
      if (x - 9 > lo && x - 9 < hi) rect(x - 9, y, 1, 1, "#ffe0a0");
    }
    part(() => {
      tube([[108, 50], [128, 57]], 3, 2.6, DARK);
      poly([[68, 42], [108, 46], [109, 55], [80, 56], [70, 51]], M("5c647c 8c98ac bcc8d8 e8f0f8", TX.brush, 1.4));
      seg(71, 50, 80, 54, "#ffffff"); seg(80, 54, 108, 53, "#ffffff");
      for (const x of [112, 119]) ell(x, 51.5 + (x - 112) * 0.35, 1.2, 1.2, BRASS);
    }, "#2c1418", "knife");
    twinkle(f, 18, 84, 47, "#cfe8ff", 6);
    twinkle(f, 36, 44, 91, "#fff0a0", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return butcher_block_island_hi;
},
function(){
const drum_machine_step_grid_hi = (() => {
  // 十六個の光る鍵が拍を刻むリズム盤　12fps・48コマ
  const K = 0.933, OX = 6, OY = 3;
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

  const BODY = M("1c1c28 2c2e3c 404454 585e70 7c8498", TX.speck, 0.8);
  const SIDE = M("12121c 1c1c2a 2c2c3c", TX.brush);
  const WOOD = M("3c1c14 6c341c 94542c bc783c", TX.wood, 0.5);
  const STEEL = M("4a4a60 74748c a4a4b8 d8d8e8", TX.brush, 1.2);
  const HUES = [
    ["7c1c48 b42c60 e04c78 f87c98", "ff5c8c ff94b0 ffd0d8 fff4f6", "#ff6c98"],
    ["8c4410 bc641c e08c2c f8b458", "ffa428 ffc85c ffe8a8 fffbe8", "#ffb43c"],
    ["14686c 1c908c 34b8a8 68dcc4", "3ce8d0 8cf8e4 d0fff4 f4fffc", "#48f0d8"],
    ["382c8c 4c44b8 6c6cdc 9c9cf4", "8c8cff b4b4ff dcdcff f8f8ff", "#9494ff"]];
  const OFF = HUES.map(h => M(h[0], TX.soft, 1.3)), ON = HUES.map(h => M(h[1], TX.none, 1));
  const cell = (i, j) => {
    const v = j / 4, w = 108 + v * 18, x0 = 82 - w / 2;
    return [x0 + w * (i + 0.5) / 4, 52 + j * 21 + j * j * 0.4, w / 4 - 6, 14 + j * 0.8];
  };
  function padShape(cx, cy, w, h) {
    const a = w / 2, b = h / 2;
    return [[cx - a + 3, cy - b], [cx + a - 3, cy - b], [cx + a, cy - b + 3], [cx + a + 1, cy + b - 3], [cx + a - 2, cy + b], [cx - a + 2, cy + b], [cx - a - 1, cy + b - 3], [cx - a, cy - b + 3]];
  }
  function body() {
    part(() => {
      poly([[8, 132], [156, 132], [154, 150], [146, 154], [18, 154], [10, 150]], SIDE);
      poly([[22, 14], [142, 14], [156, 134], [152, 138], [12, 138], [8, 134]], BODY, (x, y) => 0.62 - (y - 14) / 420 - (x - 20) / 600);
      seg(23, 15, 141, 15, "#9ca4bc"); seg(9, 136, 155, 136, "#8c94ac");
      // 木の側板
      poly([[18, 14], [23, 14], [13, 136], [6, 136]], WOOD); poly([[141, 14], [146, 14], [158, 136], [151, 136]], WOOD);
      for (let k = 0; k < 8; k++) seg(30 + k * 5, 145, 30 + k * 5, 150, "#08080f", 2);
      for (const x of [122, 136]) { ell(x, 147, 3.4, 3.4, STEEL); ell(x, 147, 1.4, 1.4, "#08080f"); }
      // パッドの受け溝
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const [x, y, w, h] = cell(i, j);
        poly(padShape(x, y + 1, w + 5, h + 5), "#14141f");
        seg(x - w / 2, y + h / 2 + 4, x + w / 2, y + h / 2 + 4, "#70788c");
      }
      // 画面まわり
      poly([[62, 19], [104, 19], [105, 39], [61, 39]], "#0c0c14");
      for (const [x, y] of [[26, 20], [138, 20], [18, 130], [146, 130]]) { ell(x, y, 2.2, 2.2, STEEL); put(x, y, hex("#2c2c3c")); }
    }, "#0c0814", "body");
  }
  function scene(f, t) {
    body();
    const step = Math.floor(f / 3), col = step % 4, row = Math.floor(step / 4);
    // 拍に合わせて動く表示
    area(63, 21, 103, 37, M("0c3438 125458 1c7470", TX.none), (x, y) => 0.3 + (y & 1) * 0.2);
    for (let k = 0; k < 9; k++) {
      const h = 3 + Math.round(10 * Math.abs(Math.sin(t * 4 + k * 0.9)) * (0.5 + 0.5 * Math.sin(k * 0.7 + 0.6)));
      rect(65 + k * 4, 36 - h, 3, h, "#48f0c8"); rect(65 + k * 4, 36 - h, 3, 1, "#e0fff4");
    }
    // つまみ
    [[37, 29, 0], [52, 29, 2], [114, 29, 4], [129, 29, 1]].forEach(([x, y, k]) => {
      part(() => {
        ell(x, y + 1, 6.6, 6.6, SIDE); ell(x, y - 1, 5.6, 5.6, STEEL);
        const a = -Math.PI / 2 + Math.sin(t + k) * 1.1;
        seg(x + Math.cos(a) * 1.5, y - 1 + Math.sin(a) * 1.5, x + Math.cos(a) * 5, y - 1 + Math.sin(a) * 5, "#ff6c48", 2);
      }, "#08080f");
    });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const [x, y, w, h] = cell(i, j), on = i === col && j === row, trail = (step + 15) % 16 === j * 4 + i;
      const press = on ? 1 : 0;
      part(() => {
        poly(padShape(x, y + press, w, h), on ? ON[j] : OFF[j], (px, py) => {
          const d = Math.hypot((px - x) / (w * 0.7), (py - y) / (h * 0.7));
          return on ? 0.95 - d * 0.5 : trail ? 0.86 - d * 0.2 : 0.56 - (px - x) / 120 - (py - y) / 40;
        });
        seg(x - w / 2 + 3, y - h / 2 + 2 + press, x + w / 2 - 6, y - h / 2 + 2 + press, on ? "#ffffff" : "#e8d8f0");
        put(Math.round(x - w / 2 + 2), Math.round(y - h / 2 + 4 + press), hex("#ffffff"));
      }, "#08080f");
      if (on) fx(() => {
        const c = HUES[j][2];
        for (const s of [-1, 1]) { seg(x + s * (w / 2 + 3), y - 3, x + s * (w / 2 + 3), y + 3, c, 2); }
        seg(x - 5, y - h / 2 - 3, x + 5, y - h / 2 - 3, c, 2); seg(x - 5, y + h / 2 + 4, x + 5, y + h / 2 + 4, c, 2);
      });
      if (on && f % 3 < 2) star(x + w / 2 - 3, y - h / 2 + 2, 4, HUES[j][2]);
    }
    for (let k = 0; k < 4; k++) ell(72 + k * 7, 43.5, 1.8, 1.8, k === col ? "#ff5448" : "#5c2830");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return drum_machine_step_grid_hi;
},
function(){
const cast_iron_horse_hitch_hi = (() => {
  // 馬頭飾りのクラシックな鋳鉄馬繋ぎ柱　12fps・48コマ
  const K = 0.975, OX = -7, OY = 2;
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

  const IRON = M("14121e 24222e 383844 545666 7c8494 b4c0cc", TX.speck, 1.6);
  const IRON2 = M("100e18 1c1a26 2c2c38 444654", TX.stone, 0.6);
  const STONE = M("5c586c 7c7888 a09ca8 c4c0c4 e0dcd8", TX.stone);
  const MOSS = M("3c5c24 5c842c 84ac3c", TX.speck);
  function post() {
    part(() => {
      poly([[34, 144], [50, 134], [106, 134], [122, 144], [104, 152], [52, 152]], STONE, (x, y) => y < 144 ? 0.82 - (x - 34) / 400 : 0.42 - (x - 34) / 300);
      seg(35, 144, 52, 151, "#e8e4e0"); seg(52, 151, 104, 151, "#8c889c");
      for (const [x, y] of [[46, 143], [52, 146], [104, 141], [110, 145]]) ell(x, y, 3.6, 2, MOSS);
    }, "#2c2438", "plinth");
    part(() => {
      tube([[78, 133], [78, 139]], 12, 14, IRON);
      ell(78, 132, 12, 4.4, IRON);
      tube([[78, 122], [78, 130]], 10, 12, IRON);
      poly([[72, 66], [84, 66], [87, 124], [69, 124]], IRON, cylX(69, 87));
      for (let y = 74; y < 112; y += 2) { seg(74 + Math.round(Math.sin(y * 0.22) * 3), y, 75 + Math.round(Math.sin(y * 0.22) * 3), y + 1, "#8c94a8"); seg(81 - Math.round(Math.sin(y * 0.22) * 3), y, 82 - Math.round(Math.sin(y * 0.22) * 3), y + 1, "#0c0a14"); }
      for (const [y, r] of [[66, 11], [116, 12], [124, 13]]) { ell(78, y, r, 4, IRON); seg(78 - r + 3, y - 2, 78 - 2, y - 3, "#c8d4e4"); }
      ell(78, 60, 8, 6, IRON);
    }, "#080610", "post");
  }
  function head() {
    part(() => {
      // 首
      poly(smooth([[66, 60], [62, 46], [66, 32], [76, 22], [88, 22], [96, 30], [98, 44], [90, 48], [88, 60], [66, 60]], 5), IRON,
        (x, y) => 0.6 - (x - 66) / 110 - (y - 22) / 300);
      // たてがみ
      for (let k = 0; k < 7; k++) {
        const y = 24 + k * 5.4, x = 74 - Math.sin((k + 1) / 8 * Math.PI) * 13;
        tube(smooth([[x + 8, y - 3], [x, y], [x - 4, y + 8]], 4), 3.6, 1, IRON2);
        curve([[x + 6, y - 3], [x, y], [x - 3, y + 6]], "#8c94a8", 1);
      }
      // 顔
      poly(smooth([[76, 22], [88, 20], [100, 26], [112, 40], [126, 54], [128, 62], [122, 68], [114, 66], [104, 54], [94, 48], [84, 46], [78, 34], [76, 22]], 5), IRON,
        (x, y) => 0.68 - Math.abs((y - 26) - (x - 80) * 0.95) / 46 + (y < 26 + (x - 80) * 0.95 ? 0.14 : -0.1));
      ell(89, 41, 9, 8, IRON);
      // 耳
      poly([[77, 24], [76, 9], [85, 20]], IRON2); poly([[83, 21], [89, 8], [93, 24]], IRON);
      seg(88, 12, 86, 20, "#b4c0cc");
      for (let k = 0; k < 3; k++) tube([[85 + k * 3, 21 + k], [92 + k * 4, 26 + k * 4]], 2, 0.7, IRON2);
      // 目と鼻
      ell(96, 33, 4.2, 3, "#08060c", 0.6); ell(96.3, 33.3, 2.6, 2, "#3c4054", 0.6); put(95, 32, hex("#ffffff")); put(94, 32, hex("#dce8ff"));
      curve([[90, 31], [96, 28], [101, 32]], "#b4c0cc", 1);
      ell(121, 59, 2.6, 3.2, "#08060c", -0.6); ring(121, 59, 4, 4.6, 0.6, "#98a4b8", 3.4, 5.6);
      curve([[113, 63], [119, 66], [126, 62]], "#08060c", 1); curve([[113, 62], [119, 65], [125, 61]], "#8c94a8", 1);
      curve([[100, 29], [110, 41], [123, 53]], "#dce8fc", 1);
      curve([[93, 45], [103, 49], [111, 60]], "#6c7488", 1);
    }, "#080610", "head");
  }
  function scene(f, t) {
    post(); head();
    const a = Math.sin(t) * 0.28;
    const r = rot(120, 66, a), c = r(120, 82);
    part(() => {
      ring(c[0], c[1], 14, 16, 3.4, IRON);
      ring(c[0], c[1], 15, 17, 0.7, "#c4d0e0", 3.5, 4.6);
      ring(c[0], c[1], 13, 15, 0.6, "#7c88a0", 0.4, 1.4);
    }, "#080610");
    part(() => { ring(120, 66, 3.6, 4.4, 1.6, IRON); put(118, 63, hex("#e8f0ff")); }, "#080610");
    // 口元の打音
    if (Math.abs(Math.sin(t)) > 0.92) fx(() => {
      const s = Math.sign(Math.sin(t)), x = c[0] - s * 20;
      seg(x, c[1] - 2, x - s * 5, c[1] - 6, "#8c84a8"); seg(x, c[1] + 4, x - s * 6, c[1] + 4, "#8c84a8"); seg(x, c[1] + 10, x - s * 5, c[1] + 14, "#8c84a8");
    });
    // 金属の光沢が走る
    const y = (f * 3) % 144;
    if (y > 68 && y < 112) { seg(74, y, 80, y - 3, "#f4fbff", 2); }
    twinkle(f, 4, 104, 31, "#bcd8ff", 7);
    twinkle(f, 22, 74, 70, "#bcd8ff", 5);
    twinkle(f, 34, 110, 78, "#fff0c0", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return cast_iron_horse_hitch_hi;
},
function(){
const calcite_double_refraction_hi = (() => {
  // 線を二重に映す透明方解石の複屈折　12fps・48コマ
  const K = 0.943, OX = 4, OY = -2;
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

  const CRY = M("6c94b4 94bcd4 bcdcea dcf0f4 f4fcfc", TX.none, 1.5);
  const CARD = M("b4a488 d4c4a4 ece0c0 f8f0d8 fffaec", TX.paper);
  const INK = "#181024";
  function card() {
    part(() => {
      poly([[8, 122], [112, 80], [158, 106], [54, 152]], CARD, (x, y) => 0.72 - (x - 8) / 900 + (y - 80) / 800);
      poly([[8, 122], [54, 152], [54, 156], [8, 126]], M("8c7c64 a8987c c4b494"));
      poly([[54, 152], [158, 106], [158, 110], [54, 156]], M("6c5c4c 8c7c64 a8987c"));
      for (let k = 1; k < 6; k++) seg(8 + k * 20, 122 - k * 8.2, 54 + k * 20, 152 - k * 9, "#d8ccb0");
    }, "#4c3c34", "card");
    // 紙の上の一本線
    seg(19, 129, 145, 100, INK, 3);
  }
  function scene(f, t) {
    card();
    const s = (1 - Math.cos(t)) / 2;
    const tilt = Math.sin(t) * 3;
    // 菱面体の頂点
    const A = [52 + tilt, 36], B = [112 + tilt, 26], C = [136 + tilt * 0.6, 48], D = [76 + tilt * 0.6, 60];
    const E = [32, 100], F = [56, 126], G = [116, 112], H = [92, 88];
    const top = [A, B, C, D], left = [A, D, F, E], front = [D, C, G, F];
    fx(() => {});
    part(() => {
      poly(left, CRY, (x, y) => 0.4 + (x - 32) / 190 - (y - 36) / 500);
      poly(front, CRY, (x, y) => 0.64 - (x - 56) / 340 - (y - 48) / 420);
      poly(top, CRY, (x, y) => 0.88 - (x - 52) / 420);
    }, "#3c5478");
    // 奥の稜線が透けて見える
    curve([E, H, G], "#8cb4d0", 1); curve([H, B], "#8cb4d0", 1);
    curve([[E[0] + 1, E[1] - 1], [H[0] + 1, H[1] - 1], [G[0] - 1, G[1] - 1]], "#e8f8ff", 1);
    // 内部の虹色のひび
    const bows = ["#ffb4c8", "#ffe0a0", "#c8f4b4", "#a8e0ff", "#d0c0ff"];
    bows.forEach((c, i) => curve([[96 + i * 2, 70 + i], [104 + i * 2, 80 + i], [106 + i * 2, 90 + i]], c, 1));
    bows.forEach((c, i) => seg(44 + i, 82 + i * 2, 52 + i, 74 + i * 2, c));
    // 結晶越しに線が二重になる
    const gap = 6 + s * 9;
    const lineY = x => 129 + (x - 19) * (-29 / 126);
    const inCry = (x, y) => inside([A, B, C, G, F, E], x, y);
    for (const [off, col, edge] of [[-gap * 1.55, "#2c2448", "#7c88b8"], [-gap * 0.35, "#181430", "#6478a8"]]) {
      for (let x = 30; x < 138; x++) {
        const y = Math.round(lineY(x) + off);
        if (!inCry(x, y)) continue;
        rect(x, y - 1, 1, 3, col); rect(x, y + 2, 1, 1, edge); rect(x, y - 2, 1, 1, "#e8f8ff");
      }
    }
    // 稜線と艶
    for (const [p, q] of [[A, B], [B, C], [C, D], [D, A], [A, E], [E, F], [F, G], [G, C], [D, F]]) seg(p[0], p[1], q[0], q[1], "#5c84ac", 1);
    for (const [p, q] of [[A, B], [D, A], [C, D], [D, F], [A, E]]) seg(p[0] + 1, p[1] + 1.4, q[0] + 1, q[1] + 1.4, "#ffffff", 1);
    poly([[62 + tilt, 38], [78 + tilt, 35], [66 + tilt, 50], [56 + tilt, 46]], "#ffffff");
    seg(42, 92, 50, 108, "#ffffff", 2); seg(47, 90, 52, 100, "#ffffff");
    const g = (f * 5) % 240;
    for (let y = 62; y < 108; y++) { const x = 40 + g - (y - 62) * 0.5; if (inside(front, x, y)) rect(x, y, 3, 1, "#ffffff"); }
    twinkle(f, 8, D[0], D[1], "#a8e0ff", 8);
    twinkle(f, 28, B[0] - 3, B[1] + 4, "#ffd0e0", 7);
    twinkle(f, 40, F[0] + 3, F[1] - 6, "#ffe8a0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return calcite_double_refraction_hi;
},
function(){
const glacial_kettle_pond_hi = (() => {
  // 氷河が残した丸い窪地の氷河湖床　12fps・48コマ
  const K = 0.964, OX = 2, OY = -5;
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

  const MOSS = M("24481c 3c6c24 5c902c 86b438 b4d450", TX.speck);
  const SOIL = M("2c1a18 48281c 6c4028 8c5c38", TX.stone);
  const TILL = M("4c4448 6c6464 8c847c aca498", TX.stone);
  const ROCK = M("484860 6c6c84 9494a8 bcbcc8 e0dee4", TX.stone, 0.4);
  const GRAVEL = M("584838 7c6850 a08c6c c4b090", TX.stone);
  const WATER = M("0a3c5c 106078 1c8c94 38b4ac 7cd8c8 c8f4e4", TX.none);
  const CX = 82, CY = 74;
  function oval(rx, ry, cx, cy, wob, seed) {
    const p = [];
    for (let i = 0; i < 40; i++) { const a = i * TAU / 40, k = 1 + (noise(i * 0.45, seed) - 0.5) * wob; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    return p;
  }
  const rim = oval(72, 45, CX, CY, 0.1, 3);
  function stone(x, y, r, key) {
    part(() => {
      poly([[x - r, y + r * 0.1], [x - r * 0.55, y - r * 0.6], [x + r * 0.25, y - r * 0.72], [x + r, y - r * 0.1], [x + r * 0.7, y + r * 0.55], [x - r * 0.6, y + r * 0.55]], ROCK,
        (px, py) => 0.7 - (px - x) / (r * 4) - (py - y) / (r * 1.8));
      seg(x - r * 0.45, y - r * 0.45, x + r * 0.2, y - r * 0.55, "#eceaf0");
    }, "#2c2438", key);
  }
  function land() {
    part(() => {
      // 断面の地層
      const front = rim.filter((p, i) => i <= 20);
      const low = front.slice().reverse().map((p, i) => [p[0] * 0.95 + CX * 0.05, p[1] + 30 + noise(i * 0.7, 2) * 7]);
      poly(front.concat(low), SOIL, (x, y) => 0.62 - (x - 20) / 300 - Math.max(0, y - 112) / 90);
      for (let x = 14; x < 152; x++) {
        const y = CY + 45 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 72) ** 2));
        const w = Math.sin(x * 0.11) * 2.4;
        seg(x, y + 9 + w, x, y + 13 + w, "#8c6844");
        seg(x, y + 19 - w, x, y + 20 - w, "#a8987c");
      }
      for (let k = 0; k < 44; k++) {
        const x = 18 + hash(k, 4) * 128, y = CY + 45 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 72) ** 2)) + 6 + hash(4, k) * 20;
        ell(x, y, 1.5 + hash(k, k) * 2.6, 1.2 + hash(k, 8) * 1.8, k % 3 ? TILL : GRAVEL);
      }
    }, "#241018", "sides");
    part(() => {
      poly(rim, MOSS, (x, y) => 0.56 - (x - CX) / 400 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.5);
      for (let k = 0; k < 420; k++) {
        const a = hash(k, 1) * TAU, q = 0.76 + hash(1, k) * 0.22, x = CX + Math.cos(a) * 70 * q, y = CY + Math.sin(a) * 43 * q;
        seg(x, y, x + (hash(k, 3) - 0.5) * 2, y - 2 - hash(3, k) * 1.6, k % 3 ? "#9cc43c" : "#35621e");
      }
      // 垂れる苔
      for (let x = 12; x < 154; x += 5) {
        const y = CY + 45 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 72) ** 2));
        tube([[x, y - 3], [x + 1, y + 2 + hash(x, 2) * 6]], 3, 1.2, MOSS);
      }
      // すり鉢の斜面
      const bowl = oval(54, 32, CX, CY - 1, 0.1, 9);
      poly(bowl, GRAVEL, (x, y) => 0.34 + (y - CY + 30) / 100 - Math.max(0, (y - CY + 12) / 300));
      for (let k = 0; k < 150; k++) {
        const a = hash(k, 6) * TAU, q = 0.82 + hash(6, k) * 0.17, x = CX + Math.cos(a) * 54 * q, y = CY - 1 + Math.sin(a) * 32 * q;
        ell(x, y, 1 + hash(k, 7) * 1.6, 0.8 + hash(7, k), k % 4 ? GRAVEL : TILL);
      }
    }, "#24201c", "top");
    part(() => {
      const water = oval(45, 25, CX, CY + 3, 0.06, 5);
      poly(water, WATER, (x, y) => {
        const d = Math.hypot((x - CX) / 45, (y - CY - 3) / 25);
        return 0.78 - d * 0.1 - (1 - d) * 0.34 + (y - CY) / 130 - (y < CY - 12 ? 0.25 : 0);
      });
      for (const [x, y, r] of [[62, 84, 4], [72, 90, 2.6], [104, 66, 3], [112, 80, 3.6]]) ell(x, y, r, r * 0.55, "#2c7c80");
    }, "#0c3448", "water");
    for (const [x, y, r] of [[30, 58, 11], [124, 48, 13], [139, 62, 7], [39, 101, 9], [122, 102, 6], [58, 36, 6], [134, 92, 8]]) stone(x, y, r, "s" + x);
    part(() => {
      for (const [x, y] of [[22, 82], [46, 40], [100, 34], [142, 80], [70, 112], [108, 108]]) {
        for (let k = -3; k <= 3; k++) curve([[x, y], [x + k * 1.6, y - 5], [x + k * 3, y - 8 + Math.abs(k)]], k & 1 ? "#b4d450" : "#5c902c", 1);
        ell(x + 2, y - 9, 1.6, 1.6, k3(x));
      }
    }, "#24381c", "grass");
  }
  function k3(x) { return x % 4 === 0 ? "#ffd84c" : "#fff4f8"; }
  function scene(f, t) {
    land();
    // 湧き水の同心円
    for (let k = 0; k < 3; k++) {
      const u = frac(f / 48 * 2 + k / 3), rx = 4 + u * 37, ry = rx * 0.55;
      const col = u < 0.4 ? "#e4fff4" : u < 0.7 ? "#9ce8d4" : "#54c0b4";
      for (let a = 0; a < 180; a++) {
        const q = a * TAU / 180;
        if (u > 0.55 && a % 6 < (u > 0.78 ? 3 : 1)) continue;
        const x = Math.round(CX - 3 + Math.cos(q) * rx), y = Math.round(CY + 4 + Math.sin(q) * ry);
        put(x, y, hex(col));
        if (u < 0.35 && Math.sin(q) > 0.2) put(x, y + 1, hex("#1c7c90"));
      }
    }
    ell(CX - 3, CY + 4, 2 + Math.sin(t * 4), 1.2, "#ffffff");
    for (let k = 0; k < 7; k++) {
      const x = 56 + k * 9, y = 66 + (k * 11) % 20;
      if (Math.sin(t * 2 + k * 2.3) > 0.2) { seg(x, y, x + 4, y, "#d8fcf0"); }
    }
    twinkle(f, 6, 100, 70, "#b8fff0", 6);
    twinkle(f, 30, 60, 80, "#b8fff0", 5);
    twinkle(f, 20, 120, 42, "#fff4b0", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); over.fill(0); cur = main;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return glacial_kettle_pond_hi;
}
]);
