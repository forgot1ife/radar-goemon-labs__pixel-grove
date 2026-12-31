window.pixelBatch("8721-hi",[
function(){
const ani_picasso_bug_hi = (() => {
  // 虹色の幾何学模様を背負うピカソ甲虫　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const GREEN = M("043c24 076838 0c9c50 1ccc68 60ec88 b0ffbc", TX.speck, 2);
  const GOLD = M("6c3c04 a06808 d49c0c f8cc20 ffec58 fff8b0", TX.speck, 2);
  const RED = M("50040c 84081c bc1424 e83424 ff6c40 ffac80", TX.speck, 2);
  const BLACK = M("04040c 0c0c1a 18182c 2c2c48 50506c 8c8cac", TX.speck, 2.4);
  const LEG = M("08101c 101c34 1c3450 2c5470 4c8498 8cc4cc", TX.none, 1.8);
  const CX = 82, CY = 91, RX = 47, RY = 57;

  const body = (u, v) => {
    const hw = v < 0 ? Math.sqrt(Math.max(0, 1 - Math.pow(-v, 2.6))) : Math.sqrt(Math.max(0, 1 - Math.pow(v, 2.1)));
    return Math.abs(u) <= hw;
  };
  // 左右対称の幾何学紋様
  function pattern(u, v) {
    const x = Math.abs(u);
    const ringAt = (cx, cy, rx, ry) => Math.hypot((x - cx) / rx, (v - cy) / ry);
    let d = ringAt(0.47, -0.46, 0.27, 0.19);
    if (d < 1) return d < 0.34 ? RED : d < 0.66 ? GOLD : d < 0.84 ? BLACK : GREEN;
    if (d < 1.22) return BLACK;
    d = ringAt(0.53, 0.07, 0.31, 0.23);
    if (d < 1) return d < 0.32 ? GOLD : d < 0.6 ? BLACK : d < 0.83 ? RED : GOLD;
    if (d < 1.2) return BLACK;
    d = ringAt(0.35, 0.57, 0.24, 0.18);
    if (d < 1) return d < 0.4 ? BLACK : d < 0.7 ? GREEN : GOLD;
    if (d < 1.25) return BLACK;
    // 中央の菱形の列
    for (const [cy, h, m] of [[-0.68, 0.17, GOLD], [-0.22, 0.22, RED], [0.3, 0.2, GOLD], [0.8, 0.16, RED]]) {
      const q = x / 0.19 + Math.abs(v - cy) / h;
      if (q < 0.55) return m === RED ? GOLD : RED;
      if (q < 1) return m;
      if (q < 1.32) return BLACK;
    }
    if (x < 0.025) return BLACK;
    // 縁の帯
    const edge = Math.hypot(u, v);
    if (edge > 0.9) return (Math.floor((Math.atan2(v, x) + 2) * 7) & 1) ? GOLD : BLACK;
    if (edge > 0.83) return BLACK;
    if (Math.abs(v + 0.19 - x * 0.22) < 0.035 || Math.abs(v - 0.36 + x * 0.25) < 0.035) return BLACK;
    return GREEN;
  }
  function shell() {
    scan(CX - RX, CY - RY, CX + RX, CY + RY, (x, y) => {
      const u = (x - CX) / RX, v = (y - CY) / RY;
      if (!body(u, v)) return 0;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.86 - v * v * 0.86));
      const m = pattern(u, v);
      let t = lit(m, u * 0.88, v * 0.88, nz) + 0.04;
      if (!body(u * 1.05, v * 1.04)) t -= 0.16;
      // 紋様の境目は彫ったような影
      if (m !== BLACK && pattern((x - 1 - CX) / RX, (y - 2 - CY) / RY) === BLACK) t += 0.16;
      if (m !== BLACK && pattern((x + 1 - CX) / RX, (y + 2 - CY) / RY) === BLACK) t -= 0.16;
      return shade(m, t, x, y);
    });
    // 艶
    curve([[47, 80], [50, 62], [60, 48], [70, 41]], "#ffffff", 3);
    curve([[46, 90], [46, 94], [47, 98]], "#ffffff", 2);
    curve([[120, 110], [113, 128], [101, 139]], "#a8c8ff", 2);
  }
  function head() {
    ell(CX, 33, 17, 13, BLACK);
    ell(CX, 29, 7, 4, GREEN);
    for (const m of [-1, 1]) {
      ell(CX + 16 * m, 31, 7, 8, M("2c0408 5c0c14 981c20 d44428 ff8c50", TX.none, 2));
      rect(CX + 16 * m - 3, 27, 3, 2, "#ffffff"); rect(CX + 16 * m + 1, 33, 1, 1, "#ffd8c8");
      ell(CX + 5 * m, 21, 2.6, 4, LEG, m * 0.4);
    }
    // 前胸
    scan(CX - 30, 37, CX + 30, 52, (x, y) => {
      const u = (x - CX) / 30, v = (y - 49) / 13;
      if (u * u + v * v > 1) return 0;
      const m = Math.abs(u) < 0.12 ? RED : Math.hypot((Math.abs(u) - 0.45) / 0.22, (v + 0.45) / 0.3) < 1 ? GOLD : Math.abs(u) < 0.2 ? BLACK : GREEN;
      return shade(m, lit(m, u * 0.85, v * 0.6, Math.sqrt(1 - (u * u + v * v) * 0.8)) + 0.04, x, y);
    });
  }
  function leg(m, pts, w) {
    const P = pts.map(([x, y]) => [CX + x * m * 0.87 + w * m, Math.min(148, y) + w]);
    cap(P[0][0] - w * m, P[0][1] - w, P[1][0], P[1][1], 4.6, 3.8, LEG);
    cap(P[1][0], P[1][1], P[2][0], P[2][1], 3.6, 2.8, LEG);
    ell(P[1][0], P[1][1], 4, 4, LEG);
    for (let k = 0; k < 3; k++) {
      const x = P[2][0] + (P[3][0] - P[2][0]) * k / 3, y = P[2][1] + (P[3][1] - P[2][1]) * k / 3;
      cap(x, y, x + (P[3][0] - P[2][0]) / 4, y + (P[3][1] - P[2][1]) / 4, 2.6, 2.2, LEG);
    }
    line(P[3][0], P[3][1], P[3][0] + 4 * m, P[3][1] + 2, "#101c34", 2);
    line(P[3][0], P[3][1], P[3][0] + m, P[3][1] + 4, "#101c34", 2);
  }

  function scene(f, a) {
    const s = Math.round(Math.sin(a * 2) * 2);
    part("legs" + s, () => {
      for (const m of [-1, 1]) {
        const w = m * s * 0.8;
        leg(m, [[28, 56], [54, 46], [60, 30], [68, 22]], w);
        leg(m, [[40, 90], [62, 84], [70, 100], [72, 111]], -w);
        leg(m, [[34, 120], [56, 130], [61, 145], [68, 151]], w);
      }
    }, "#02040c");
    // 触角
    const sw = Math.round(Math.sin(a * 4) * 2);
    part("feel" + sw, () => {
      for (const m of [-1, 1]) {
        const d = sw * m;
        curve([[CX + 8 * m, 24], [CX + 16 * m, 13], [CX + 27 * m + d, 11], [CX + 38 * m + d, 14]], "#1c3450", 2);
        for (let k = 0; k < 4; k++) ell(CX + (27 + k * 4) * m + d, 11 + k * k * 0.35, 2.4, 2.4, LEG);
      }
    }, "#02040c", false);
    part("head", head, "#02040c");
    part("shell", shell, "#02040c");
    // 七色の光が斜めに走る
    const sweep = (f % 48) / 48 * 240 - 40;
    const hues = ["#ff5a8c", "#ffa83c", "#fff25a", "#6cff8c", "#48e0ff", "#7c8cff", "#d878ff"].map(hex);
    for (let y = 36; y < 150; y++) for (let x = CX - RX; x <= CX + RX; x++) {
      const i = y * N + x, c = fb[i];
      if (!c || !body((x - CX) / RX, (y - CY) / RY)) continue;
      const d = (x - 35) + (y - 34) * 0.62 - sweep;
      if (d < 0 || d >= 28) continue;
      const k = Math.floor(d / 4);
      const strength = Math.sin(d / 28 * Math.PI) * 0.56;
      fb[i] = mix(c, hues[k], strength);
      if (d >= 13 && d < 15) fb[i] = mix(c, 0xffffffff, 0.6);
    }
    twinkle(f, 6, 57, 66, 9, "#fff8b0", "#6c3c04");
    twinkle(f, 22, 107, 95, 8, "#b0ffbc", "#043c24");
    twinkle(f, 36, 98, 62, 7, "#ffd8ff", "#50040c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ani_picasso_bug_hi;
},
function(){
const food_mexican_elote_corn_hi = (() => {
  // チーズと赤い香辛料を塗った串刺し焼き玉蜀黍　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  // 曲線に沿った立体の紐・管
  function tube(p, r, m) { const q = spline(p, 6); for (let i = 1; i < q.length; i++) cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r, r, m); }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // 立ちのぼる湯気（細くたなびく筋）。f は 0〜47
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 2; k++) {
      const u = ((f / 48 * 2 + k / 2 + seed * 0.13) % 1 + 1) % 1;
      const len = 8 + Math.sin(u * Math.PI) * 18, top = y - u * h - len * 0.5;
      for (let j = 0; j <= len; j++) {
        const Y = Math.round(top + j);
        if (Y > y) break;
        const cx = x + Math.sin(Y * 0.2 + seed * 2 - f * Math.PI / 12) * (1.5 + u * 3);
        const w = Math.round(Math.sin((j + 0.5) / (len + 1) * Math.PI) * (r || 4) * 0.55);
        for (let i = -w - 1; i <= w + 1; i++) {
          const X = Math.round(cx) + i;
          if (u > 0.62 && ((X + Y) & 1)) continue;
          glow(X, Y, Math.abs(i) > w ? "#9c9cc4" : i <= 0 ? "#ffffff" : "#dce2f4");
        }
      }
    }
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const CORN = M("6c2c04 9c4c06 cc7c08 f0ac14 ffd430 ffee6c fffac0", TX.soft, 2);
  const CHAR = M("1c0a04 3c1806 64280a 8c4410 b4681c", TX.speck, 1.2);
  const STICK = M("5c3414 865424 ac7a3c d0a460 ecca88 fce8b4", TX.woodV);
  const CREAM = M("a89474 d4c4a0 efe4c4 fdf8e4 ffffff", TX.soft, 1.6);
  const LIME = M("14441c 246c24 3c9c30 6cc43c a8e460 d8fc9c", TX.speck, 1);
  const HUSK = M("7c6c24 a89838 ccc058 e8e084 f8f4b4", TX.brushH);

  // 軸は左下(根元)から右上(穂先)
  const BX = 50, BY = 113, LEN = 106, UX = 0.707, UY = -0.707;
  const pt = (s, t) => [BX + UX * s - UY * t, BY + UY * s + UX * t];
  const half = s => {
    const k = s / LEN;
    return 25 * (k < 0.14 ? 0.72 + k * 2 : k > 0.55 ? Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.55) / 0.46, 2))) : 1);
  };
  function corn() {
    scan(BX - 26, 14, 152, 140, (x, y) => {
      const dx = x - BX, dy = y - BY, s = dx * UX + dy * UY, t = -dx * UY + dy * UX;
      if (s < 0 || s > LEN) return 0;
      const w = half(s);
      if (w < 1 || Math.abs(t) > w) return 0;
      const q = t / w, ang = Math.asin(q);
      // 粒の格子（丸みに沿って詰まる）
      const col = ang / 0.29 + 10;
      const ci = Math.floor(col), row = s / 7.4 + (ci & 1) * 0.5 + q * q * 0.5, ri = Math.floor(row);
      const gu = (col - ci) * 2 - 1, gv = (row - ri) * 2 - 1;
      const gap = Math.pow(Math.abs(gu), 3) + Math.pow(Math.abs(gv), 3);
      const nz = Math.sqrt(1 - q * q * 0.94);
      const base = lit(CORN, q * 0.66, q * 0.66, nz);
      const roast = noise(s * 0.085 + 3, t * 0.095) + (hash(ci, ri) - 0.5) * 0.36;
      const m = roast > 0.66 ? CHAR : CORN;
      let tone = base * 0.82 + 0.1 + (hash(ri, ci) - 0.5) * 0.12;
      if (gap > 1.1) return shade(CHAR, base * 0.5 + 0.12, x, y);
      tone += (-(gu * 0.71 - gv * 0.0) * 0.14) - (gap > 0.62 ? 0.14 : 0);
      if (Math.hypot(gu + 0.35, gv + 0.1) < 0.36 && q < 0.5) tone += 0.26;
      if (m === CHAR) tone += 0.06;
      else if (roast > 0.57) tone -= 0.17;
      return shade(m, tone, x, y);
    });
  }
  function sauce() {
    const zig = [];
    for (let i = 0; i <= 12; i++) {
      const s = 14 + i * 7.2, side = i % 2 ? 0.66 : -0.6;
      zig.push(pt(s, half(s) * side));
    }
    tube(zig, 2.6, CREAM);
    const second = [pt(20, 8), pt(38, 14), pt(52, 2), pt(70, 12), pt(84, -2), pt(96, 4)];
    tube(second, 1.6, CREAM);
  }
  function lime() {
    // くし切りのライム
    scan(94, 102, 150, 152, (x, y) => {
      const dx = x - 121, dy = y - 116, u = dx * 0.94 - dy * 0.34, v = dx * 0.34 + dy * 0.94;
      const d = Math.hypot(u / 27, v / 30);
      if (d > 1 || v < 0) return 0;
      const q = Math.hypot(u / 27, v / 30);
      if (v < 6 || q < 0.86) {
        const ang = Math.atan2(v, u);
        if (v < 2.6 && q < 0.9) return shade(CREAM, 0.9, x, y);
        if (q > 0.76) return shade(CREAM, 0.74, x, y);
        const seg = ((ang / 0.52) % 1 + 1) % 1;
        if (seg < 0.1 || q < 0.12) return shade(CREAM, 0.82, x, y);
        return shade(LIME, 0.82 - q * 0.22 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.5 - u / 160, x, y);
      }
      return shade(LIME, 0.6 - u / 70 - v / 120 + (d > 0.94 ? -0.18 : 0), x, y);
    });
    line(102, 122, 142, 108, "#d8fc9c", 1);
  }

  function scene(f, a) {
    part("stick", () => {
      const s0 = pt(-49, 0), s1 = pt(12, 0);
      cap(s0[0], s0[1], s1[0], s1[1], 5, 5.4, STICK);
      for (let k = -42; k < -6; k += 12) { const p = pt(k, -2), q = pt(k + 6, -2); line(p[0], p[1], q[0], q[1], "#865424", 1); }
    }, "#2c1404");
    part("husk", () => {
      for (const [t, len, bend] of [[-17, -21, -14], [17, -20, 14], [0, -24, 3]]) {
        const p = [pt(14, t * 0.6), pt(2, t), pt(len * 0.55, t * 1.3), pt(len, t + bend)];
        const q = spline(p, 8);
        for (let i = 1; i < q.length; i++) {
          const k = i / q.length, r = Math.max(1, Math.sin(Math.min(1, k + 0.22) * Math.PI) * 7.5);
          cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r, r, HUSK);
        }
        path(q, "#a89838", 1);
      }
    }, "#3c2c08");
    part("corn", corn, "#3c1604");
    part("sauce", sauce, "#8c6c44");
    // 粉チーズと赤いチリ粉
    part("topping", () => {
      for (let i = 0; i < 150; i++) {
        const s = 8 + hash(i, 51) * 92, t = (hash(52, i) - 0.5) * 2 * half(s) * 0.86;
        const p = pt(s, t);
        if (i % 5 === 0) ell(p[0], p[1], 2.4, 2, CREAM);
        else { rect(p[0], p[1], 2, 2, i % 3 ? "#fffdf0" : "#f0e4bc"); put(Math.round(p[0] + 1), Math.round(p[1] + 2), hex("#c4a870")); }
      }
      for (let i = 0; i < 190; i++) {
        const s = 8 + hash(i, 61) * 90, t = (hash(62, i) - 0.35) * half(s) * 1.1;
        const p = pt(s, Math.max(-half(s) * 0.85, Math.min(half(s) * 0.85, t)));
        const c = i % 4 === 0 ? "#ff7438" : i % 4 === 1 ? "#8c0c0c" : "#dc2414";
        put(Math.round(p[0]), Math.round(p[1]), hex(c));
        if (i % 3 === 0) { put(Math.round(p[0] + 1), Math.round(p[1]), hex(c)); put(Math.round(p[0]), Math.round(p[1] + 1), hex("#8c0c0c")); }
      }
    }, "", false);
    part("lime", lime, "#0c2c10");
    // 香ばしい湯気
    steam(38, 68, 48, f, 1, 5);
    steam(66, 42, 30, (f + 16) % 48, 4, 4.4);
    steam(126, 80, 34, (f + 30) % 48, 2, 4);
    twinkle(f, 6, 97, 44, 8);
    twinkle(f, 24, 64, 82, 6, "#ffffff", "#8c6c44");
    twinkle(f, 38, 128, 127, 7, "#e8ffc0", "#246c24");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_mexican_elote_corn_hi;
},
function(){
const tool_hat_block_wooden_hi = (() => {
  // 優雅な丸頭を形作る帽子職人の木製ハット型　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const BEECH = M("5a3016 825026 aa723a cc9854 e6ba74 f6d698 ffeec2 fffbea", TX.none, 2);
  const BASE = M("3c1c0c 5e3216 844c24 aa6c34 cc9050 e8b474", TX.wood, 1);
  const RIBBON = M("50060e 820c1a b41a26 e03434 ff6c58 ffac94", TX.weave, 1);
  const BRASS = M("5c3a0a 8c6014 bc8c24 e4bc3c fce46c fff8bc", TX.brush, 1.8);
  const CX = 82, TOP = 14, GROOVE = 101, RX = 59;
  const WAVE = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) WAVE[i] = Math.sin(i / 1024 * Math.PI * 2);
  const sn = v => WAVE[(v * 162.97 | 0) & 1023];

  // ドームの形と光は一度だけ計算し、木目だけを回転させる
  const cells = [];
  for (let y = TOP; y <= 122; y++) {
    const v = (y - TOP) / (GROOVE - TOP);
    const w = y < 94 ? RX * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, 1 - (y - TOP) / 69), 2.2)), 0.54)
      : y <= 108 ? RX - 3.5 : y <= 116 ? RX - 1 : RX - 1 - (y - 116) * 0.8;
    for (let x = Math.floor(CX - w); x <= Math.ceil(CX + w); x++) {
      const u = (x - CX) / w;
      if (w < 1 || Math.abs(u) > 1) continue;
      const ny = y < 83 ? -Math.pow(1 - (y - TOP) / 69, 1.2) : y > 115 ? 0.3 : 0.02;
      const nz = Math.sqrt(Math.max(0, 1 - u * u * (1 - ny * ny) - ny * ny));
      let t = lit(BEECH, u * Math.sqrt(1 - ny * ny) * 0.95, ny * 0.95, nz) + 0.05;
      if (y >= 93 && y < 96) t += 0.14;
      if (y >= 109 && y < 111) t += 0.2;
      if (u < -0.93 || u > 0.93) t += u > 0 ? 0.06 : -0.08;
      const lon = Math.asin(u), lat = v;
      cells.push([x, y, t, lon, lat, noise(x * 0.11, y * 0.045), hash(x, y)]);
    }
  }

  function scene(f, a) {
    const turn = Math.sin(a) * 0.55;
    // 台座と支柱
    part("stand", () => {
      cap(CX, 120, CX, 143, 11, 9, BASE);
      ell(CX, 146, 44, 9, BASE);
      ell(CX, 142, 36, 6, BASE);
      ring(CX, 142, 26, 3.6, "#5e3216", 1);
      cap(CX - 11, 131, CX + 11, 131, 2.4, 2.4, BRASS);
    }, "#1e0c04");
    part("dome" + ((Math.round(turn * 28) + 28)), () => {
      for (const [x, y, t, lon, lat, n, h] of cells) {
        const l = lon + Math.round(turn * 28) / 28;
        // 年輪と導管の筋
        const g = sn(lat * 24 + sn(l * 2.3 + 12.566) * 3.2 + n * 3.4 + sn(l * 5 + lat * 4 + 12.566) * 0.8 + 6.283);
        let k = t + (g > 0.86 ? -0.11 : g > 0.62 ? -0.05 : g < -0.8 ? 0.04 : 0);
        const knot = Math.hypot((l + 0.45) * 2.6, (lat - 0.56) * 9);
        if (knot < 1) k -= knot < 0.45 ? 0.24 : 0.1;
        const pore = sn(l * 37 + ((y / 3) | 0) * 7.3 + 75.398);
        if (pore > 0.985 && h > 0.35) k -= 0.14;
        put(x, y, shade(BEECH, k, x, y));
      }
    }, "#2c1408");
    // 艶（光源は固定）
    curve([[36, 78], [39, 59], [49, 42], [63, 30], [75, 26]], "#fffbea", 4);
    curve([[38, 72], [42, 58], [50, 46]], "#ffffff", 2);
    curve([[33, 92], [33, 96]], "#fffbea", 3);
    curve([[123, 62], [130, 76], [132, 92]], "#f6d698", 2);
    // 赤い採寸リボン帯
    part("ribbon", () => {
      scan(CX - RX + 1, 95, CX + RX - 1, 115, (x, y) => {
        const u = (x - CX) / (RX - 2), dip = Math.sqrt(Math.max(0, 1 - u * u)) * 5;
        if (Math.abs(u) > 1 || y < 95 + dip || y > 107 + dip) return 0;
        let t = 0.62 - u * 0.3 - u * u * 0.2;
        if (y < 97 + dip) t += 0.2;
        if (y > 105 + dip) t -= 0.18;
        return shade(RIBBON, t, x, y);
      });
    }, "#2c0408");
    // 目盛り（回転に合わせて流れる）
    for (let i = -18; i <= 18; i++) {
      const lon = i * 0.17 + turn;
      if (Math.abs(lon) > 1.36) continue;
      const u = Math.sin(lon), x = CX + u * (RX - 3), dip = Math.cos(lon) * 5;
      const major = ((i % 3) + 3) % 3 === 0;
      line(x, 97 + dip, x, (major ? 103 : 100) + dip, Math.abs(lon) > 1 ? "#e4bc3c" : "#fff8bc", 1);
      if (major) { rect(x + 1, 102 + dip, 1, 2, "#fff8bc"); }
    }
    // 留め金とリボンの垂れ端
    const lon = 0.62 + turn * 0.8;
    const bx = Math.round(CX + Math.sin(lon) * (RX - 3)), by = Math.round(102 + Math.cos(lon) * 5);
    part(null, () => {
      const sway = Math.round(Math.sin(a * 3) * 2);
      poly([[bx - 6, by + 3], [bx + 1, by + 3], [bx - 3 + sway, by + 25], [bx - 8 + sway, by + 21], [bx - 12 + sway, by + 24]], RIBBON, 0.55, 0.4);
      poly([[bx - 1, by + 3], [bx + 5, by + 3], [bx + 10 + sway, by + 21], [bx + 5 + sway, by + 19], [bx + 1 + sway, by + 23]], RIBBON, 0.45, 0.4);
      rrect(bx - 6, by - 7, 13, 14, 3, BRASS, 0.64, 0.5);
      rect(bx - 2, by - 3, 5, 6, "#8c6014"); line(bx, by - 3, bx, by + 2, "#fff8bc", 1);
    }, "#3c2404");
    // 艶が滑る
    const s = (f % 48) / 48 * 200 - 40;
    for (const [x, y] of cells) {
      if (y > 92) break;
      const d = x - 24 + (y - 20) * 0.45 - s;
      if (d > 0 && d < 10) { const i = y * N + x; fb[i] = mix(fb[i], 0xffffffff, Math.sin(d / 10 * Math.PI) * 0.38); }
    }
    twinkle(f, 8, 52, 39, 9, "#fff4c0", "#aa723a");
    twinkle(f, 30, 112, 50, 7, "#fff4c0", "#aa723a");
    twinkle(f, 42, 62, 145, 5, "#fff4c0", "#844c24");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tool_hat_block_wooden_hi;
},
function(){
const bld_japanese_tea_roasting_shop_hi = (() => {
  // 軒先で焙じ茶を煎る香り豊かな木造のお茶屋　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  // 立ちのぼる湯気（細くたなびく筋）。f は 0〜47
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 2; k++) {
      const u = ((f / 48 * 2 + k / 2 + seed * 0.13) % 1 + 1) % 1;
      const len = 8 + Math.sin(u * Math.PI) * 18, top = y - u * h - len * 0.5;
      for (let j = 0; j <= len; j++) {
        const Y = Math.round(top + j);
        if (Y > y) break;
        const cx = x + Math.sin(Y * 0.2 + seed * 2 - f * Math.PI / 12) * (1.5 + u * 3);
        const w = Math.round(Math.sin((j + 0.5) / (len + 1) * Math.PI) * (r || 4) * 0.55);
        for (let i = -w - 1; i <= w + 1; i++) {
          const X = Math.round(cx) + i;
          if (u > 0.62 && ((X + Y) & 1)) continue;
          glow(X, Y, Math.abs(i) > w ? "#9c9cc4" : i <= 0 ? "#ffffff" : "#dce2f4");
        }
      }
    }
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const DARK = M("140806 24100a 381a10 502818 6c3a22 8c5432", TX.woodV);
  const BEAM = M("1c0c08 30160c 4a2414 68361e 8c502c b47444", TX.wood);
  const TILE = M("181c2c 262c40 384056 50586e 6c768c 929caf c4ccd8", TX.stone, 0.8);
  const PLASTER = M("8c7c68 b4a48c d4c6ac eadfc8 faf2e0", TX.speck);
  const NOREN = M("0c2c18 144424 1e6032 2e7e42 4ca058 7cc478", TX.weave);
  const STONE = M("34323e 504e5a 6e6c78 8e8c94 aeaca8 ccc8c0", TX.stone);
  const GLOW = M("c47418 ec9c28 ffc448 ffe47c fff4b8", TX.paper);
  const CLAY = M("3c140c 642414 8c3a1c b45828 d87c3c f4a460", TX.speck, 1);
  const BAMBOO = M("5c3c10 8c641c bc9030 e0bc50 f8dc80", TX.weave);
  const LEAF = M("142c0c 285014 447420 6c9830 9cbc48", TX.speck);

  function roof(y0, y1, x0, x1, slant) {
    const pts = [[x0 + slant, y0], [x1 - slant, y0], [x1, y1], [x0, y1]];
    scan(x0, y0, x1, y1, (x, y) => {
      if (!inside(pts, x + 0.01, y + 0.02)) return 0;
      const k = (y - y0) / (y1 - y0);
      // 丸瓦の列
      const col = (x - 82) / (1 + k * 0.14);
      const u = ((col / 9) % 1 + 1) % 1, row = ((y - y0 + (u < 0.45 ? 2 : 0)) % 7);
      let t = 0.42 + (u < 0.45 ? Math.sin(u / 0.45 * Math.PI) * 0.34 - (u > 0.3 ? 0.1 : 0) : -0.08) - (x - 82) / 420;
      if (row === 0) t += 0.16;
      if (row === 6) t -= 0.22;
      return shade(TILE, t, x, y);
    });
    for (let x = x0 + 4; x < x1 - 2; x += 9) { ell(x, y1 + 1, 3.2, 3.2, TILE); ring(x, y1 + 1, 1.4, 1.4, "#262c40", 1); }
  }
  function house() {
    // 二階の壁
    rrect(36, 32, 92, 30, 1, PLASTER, 0.66, 0.3);
    for (const x of [36, 58, 104, 124]) rrect(x, 32, 5, 30, 1, BEAM, 0.45);
    for (const x0 of [66, 84]) {
      rect(x0 - 1, 38, 16, 18, "#30160c");
      rrect(x0 + 1, 40, 12, 14, 1, GLOW, 0.6, 0.5);
      for (const x of [x0 + 4, x0 + 8, x0 + 11]) line(x, 40, x, 53, "#68361e", 1);
      line(x0 + 1, 47, x0 + 12, 47, "#68361e", 1);
    }
    // 屋根
    roof(17, 33, 24, 140, 14);
    rrect(38, 13, 88, 7, 3, TILE, 0.62, 0.3);
    for (const x of [38, 125]) { ell(x, 15, 5, 6, TILE); ring(x, 15, 2, 2.6, "#181c2c", 1); }
    line(46, 14, 118, 14, "#c4ccd8", 1);
    // 一階の壁と格子戸
    rrect(18, 72, 128, 66, 1, DARK, 0.5, 0.3);
    for (const x0 of [23, 110]) {
      rect(x0, 82, 31, 50, "#ec9c28");
      rect(x0, 82, 31, 14, "#ffe47c");
      rect(x0, 120, 31, 12, "#c47418");
      for (let x = x0; x <= x0 + 30; x += 5) rrect(x, 82, 3, 50, 1, BEAM, 0.5, 0.2);
      for (const y of [82, 99, 116, 130]) rrect(x0 - 1, y, 33, 3, 1, BEAM, 0.66, 0.1);
    }
    // 入口の奥
    rect(58, 80, 48, 56, "#1c0c10");
    rect(62, 96, 40, 2, "#502818"); rect(62, 112, 40, 2, "#502818");
    for (const [x, y] of [[68, 108], [80, 108], [93, 108], [74, 125], [90, 125]]) {
      ell(x, y, 5, 5, M("0c2c24 16503c 24785c 48a880 98dcb4", TX.none, 2));
      rect(x - 2, y - 7, 5, 3, "#bc9030");
    }
    for (const x of [16, 55, 106, 143]) rrect(x, 70, 5, 68, 1, BEAM, 0.56, 0.2);
    // 庇
    roof(59, 73, 10, 154, 12);
    // 看板
    rrect(62, 47, 40, 15, 2, BEAM, 0.72, 0.3);
    path([[64, 49], [99, 49], [99, 59], [64, 59], [64, 49]], "#e0bc50", 1);
    // 「茶」の字
    const ink = "#fff4d0";
    line(75, 51, 89, 51, ink, 1); line(78, 49, 78, 53, ink, 1); line(86, 49, 86, 53, ink, 1);
    line(82, 52, 75, 56, ink, 1); line(82, 52, 89, 56, ink, 1);
    line(78, 56, 86, 56, ink, 1); line(82, 55, 82, 59, ink, 1); line(78, 57, 76, 59, ink, 1); line(86, 57, 88, 59, ink, 1);
    // 石の土台
    for (let x = 12; x < 150; x += 20) rrect(x, 137, 20, 11, 3, STONE, 0.56 + hash(x, 3) * 0.14, 0.4);
    rrect(56, 135, 52, 6, 2, STONE, 0.72, 0.2);
  }
  function lantern(x, y) {
    line(x, y - 12, x, y - 7, "#140806", 1);
    ell(x, y + 2, 8, 10, M("7c1408 b4280c e44c14 ff8830 ffc460", TX.none, 1));
    for (const d of [-5, 0, 5]) ring(x, y + 2 + d, 7.5 - Math.abs(d) * 0.3, 1.5, "#b4280c", 1, 0, Math.PI);
    rrect(x - 4, y - 9, 9, 4, 1, DARK, 0.5);
    rrect(x - 4, y + 11, 9, 4, 1, DARK, 0.4);
  }
  function roaster() {
    // 七輪と焙じ籠
    ell(128, 148, 17, 5, CLAY);
    scan(111, 132, 146, 149, (x, y) => {
      const w = 16 - (y - 132) * 0.2, u = (x - 128) / w;
      if (Math.abs(u) > 1) return 0;
      return shade(CLAY, lit(CLAY, u * 0.9, 0, Math.sqrt(1 - u * u * 0.85)), x, y);
    });
    rrect(121, 139, 14, 8, 3, DARK, 0.2);
    ell(128, 144, 4, 3, "#ff8820"); ell(128, 145, 2, 1.6, "#ffe060");
    ell(128, 130, 19, 8, BAMBOO);
    ell(128, 128, 15, 5.4, DARK);
    for (let i = 0; i < 44; i++) {
      const x = 128 + (hash(i, 71) - 0.5) * 26, y = 128 + (hash(72, i) - 0.5) * 6;
      ell(x, y, 2.2, 1.1, i % 3 ? CLAY : LEAF, hash(i, i) * 3);
    }
    ring(128, 129, 17.5, 7, "#f8dc80", 2, 0, Math.PI);
    cap(108, 130, 98, 124, 2.4, 2.4, BAMBOO);
  }

  function scene(f, a) {
    part("house", house, "#0c0406");
    part("lantern1", () => lantern(30, 82), "#140604");
    // そよ風に揺れる暖簾
    part(null, () => {
      for (let k = 0; k < 3; k++) {
        const x0 = 58 + k * 16;
        for (let y = 79; y < 112; y++) {
          const d = (y - 79) / 33;
          const sway = Math.sin(a * 2 - k * 0.9 + d * 2.2) * 3.4 * d * d;
          for (let i = 0; i < 15; i++) {
            const x = Math.round(x0 + i + sway);
            const fold = Math.sin(i * 0.72 + Math.sin(a * 2 - k) * 1.2 * d);
            let t = 0.52 + fold * 0.22 - (y < 83 ? -0.14 : 0) - d * 0.06;
            if (i === 0 || y === 111) t -= 0.2;
            put(x, y, shade(NOREN, t, x, y));
          }
        }
        // 白抜きの茶葉紋（中央の一枚）
        if (k === 1) {
          const sw = Math.round(Math.sin(a * 2 - 0.9 + 1.2) * 1.2);
          for (const [dx, dy, q] of [[-3, 0, -0.9], [3, 0, 0.9], [0, -4, 1.57]]) ell(x0 + 7 + dx + sw, 96 + dy, 4.2, 2, "#f0f8d8", q);
          line(x0 + 7 + sw, 96, x0 + 7 + sw, 101, "#f0f8d8", 1);
        }
      }
    }, "#04140c");
    part("rod", () => { cap(55, 78, 108, 78, 2, 2, BAMBOO); }, "#1c0c04");
    part("pot", () => {
      ell(30, 137, 13, 12, M("14241c 24403a 38645c 588c80 8cbcac", TX.speck, 1.6));
      rrect(22, 121, 17, 6, 2, BAMBOO, 0.6);
      rrect(24, 133, 13, 10, 1, PLASTER, 0.8);
      line(30, 135, 30, 141, "#285014", 2); ell(27, 136, 2.6, 1.4, LEAF, 0.6); ell(33, 136, 2.6, 1.4, LEAF, -0.6);
    }, "#08100c");
    part("roaster", roaster, "#1c0804");
    // 炭火のちらつき
    if ((f >> 2) & 1) { glow(127, 141, "#ffe060"); glow(130, 142, "#ffa020"); glow(125, 143, "#ffa020"); }
    // 焙煎の煙
    steam(128, 122, 58, f, 0, 7);
    steam(135, 120, 46, (f + 14) % 48, 3, 5.4);
    steam(122, 121, 38, (f + 31) % 48, 5, 4.4);
    twinkle(f, 8, 27, 79, 5);
    twinkle(f, 28, 68, 49, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bld_japanese_tea_roasting_shop_hi;
},
function(){
const eq_brass_compass_greaves_hi = (() => {
  // 膝に羅針盤が輝く冒険航海士の革すね当て　12fps・48コマ
  const N = 164, AREA = N * N;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(AREA);
  const layers = new Map(), pool = [], post = [], hexMemo = {};
  let g = fb, ox = 0, oy = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexMemo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexMemo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ink(c) { return pack(14 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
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
    none: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.15 : hash(x, y) < 0.06 ? -0.15 : 0),
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.15 : 0),
    wood: (x, y) => { const w = y * 0.34 + noise(x * 0.035, y * 0.09) * 6; const s = ((w % 2) + 2) % 2; return (s < 0.3 ? -0.15 : s < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.12; },
    woodV: (x, y) => TX.wood(y, x),
    weave: (x, y) => { const c = (((x >> 1) + (y >> 1)) & 1) ? 0.07 : -0.08; return c + (x % 4 === 0 || y % 4 === 0 ? -0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08; },
    leather: (x, y) => { const a = noise(x * 0.42, y * 0.42), b = noise(x * 0.42 - 0.45, y * 0.42 - 0.45); return (a - b) * 0.34 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14; },
    brush: (x, y) => (noise(x * 0.9, y * 0.05) - 0.5) * 0.14,
    brushH: (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.14,
    paper: (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.06,
    pearl: (x, y) => Math.sin(x * 0.11 + y * 0.07 + noise(x * 0.06, y * 0.06) * 7) * 0.07
  };
  function ramp(list) {
    const src = list.map(hex);
    const n = (src.length - 1) * 2 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 2, k = Math.min(src.length - 2, p | 0); r[i] = mix(src[k], src[k + 1], p - k); }
    return r;
  }
  // M("暗 … 明" の色並び, 質感, 光沢)
  function M(colors, tex, spec) { return { r: ramp(colors.split(" ").map(c => "#" + c)), tex: tex || TX.soft, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) / n * 0.9;
    const k = Math.floor(t * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) { x += ox; y += oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) g[y * N + x] = c; }
  // fn(x,y) は色（0なら塗らない）
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function lit(m, nx, ny, nz) {
    let t = 0.16 + 0.78 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (ny > 0.35 && nz < 0.55) t += 0.08 * (ny - 0.35);
    if (m.spec) { const h = -0.33 * nx - 0.43 * ny + 0.84 * nz; if (h > 0.92) t += (h - 0.92) * 6 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? hex(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || shade(m, lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d)), x, y);
    });
  }
  // 両端の丸い円柱
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? hex(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || shade(m, lit(m, ex / w, ey / w, Math.sqrt(1 - d)), x, y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面取りのある多角形。base は面の明るさ、slope は左上→右下の明暗差
  function poly(p, m, base, slope) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? hex(m) : 0;
    const B = base === undefined ? 0.56 : base, S = slope === undefined ? 0.42 : slope;
    scan(a, b, c, d, (x, y) => {
      const px = x + 0.01, py = y + 0.02;
      if (!inside(p, px, py)) return 0;
      if (flat) return flat;
      let t = B + S * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (!inside(p, px - 1, py - 2)) t += 0.2;
      else if (!inside(p, px + 1, py + 2)) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function rrect(x, y, w, h, r, m, base, slope) {
    const p = [];
    for (const [cx, cy, s] of [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]])
      for (let i = 0; i <= 4; i++) { const a = (s + i / 4) * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    poly(p, m, base, slope);
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = k >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
        if (k > 2 && (a === 0 || a === k - 1) && (b === 0 || b === k - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // Catmull-Rom の点列
  function spline(p, steps) {
    const pts = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function build(fn, line, shadow) {
    const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(AREA);
    g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
    const idx = [], col = [], ol = [], oc = [], sh = [];
    const fixed = line ? hex(line) : 0, far = N * 3 + 2, mid = N * 2 + 1;
    let lo = N, hi = AREA - N - 1;
    while (lo < hi && !buf[lo]) lo++;
    while (hi > lo && !buf[hi]) hi--;
    for (let i = Math.max(N, lo - N * 2), end = Math.min(AREA - N, hi + N * 4); i < end; i++) {
      if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
      const n = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
      if (n) { if (line !== "") { ol.push(i); oc.push(fixed || ink(n)); } }
      else if (shadow !== false && (buf[i - far] || buf[i - mid])) sh.push(i);
    }
    buf.fill(0); pool.push(buf);
    return { idx: new Int32Array(idx), col: new Uint32Array(col), ol: new Int32Array(ol), oc: new Uint32Array(oc), sh: new Int32Array(sh) };
  }
  function stamp(L) {
    const d = oy * N + ox, { idx, col, ol, oc, sh } = L;
    for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 部品。key があれば一度だけ描いて再利用。line="" で輪郭なし
  function part(key, fn, line, shadow) {
    let L = key ? layers.get(key) : null;
    if (!L) { L = build(fn, line, shadow); if (key) layers.set(key, L); }
    stamp(L);
  }
  // 輪郭の後から載せる光と粒
  function glow(x, y, c) { x = Math.round(x) + ox; y = Math.round(y) + oy; if (x > 1 && y > 1 && x < N - 2 && y < N - 2) post.push(y * N + x, hex(c)); }
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    const C = c || "#ffe878", E = edge || "#8a5418";
    for (let k = -r - 1; k <= r + 1; k++) {
      const w = Math.abs(k) > r ? -1 : Math.max(0, Math.floor((r - Math.abs(k)) / 4));
      for (let j = -w - 1; j <= w + 1; j++) {
        const col = Math.abs(j) > w ? E : Math.abs(k) < r * 0.55 ? "#ffffff" : C;
        if (Math.abs(j) > w) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
      }
    }
    for (let k = -r; k <= r; k++) {
      const w = Math.max(0, Math.floor((r - Math.abs(k)) / 4)), col = Math.abs(k) < r * 0.55 ? "#ffffff" : C;
      for (let j = -w; j <= w; j++) { glow(x + k, y + j, col); glow(x + j, y + k, col); }
    }
  }
  function twinkle(f, at, x, y, size, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, (size || 6) * Math.sin((t + 0.5) / 12 * Math.PI), c, edge);
  }
  function begin() { fb.fill(0); post.length = 0; g = fb; ox = 0; oy = 0; }
  function flush() {
    out.fill(0);
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          if (n) c = ink(n);
        }
        out[i] = c;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const LEATHER = M("140806 2a120a 441e10 603018 7e4422 a05e30 c48248", TX.leather, 0.8);
  const BRASS = M("46280a 74480e a47418 cca028 eccc48 fcea84 fffcd0", TX.brush, 2);
  const IVORY = M("a8946c ccbc94 e6dab8 f8f0d8 fffcf0", TX.paper);
  const DARK = M("0c0408 1c0c10 2e181a 482a26", TX.leather);

  function rivet(x, y) { ell(x, y, 2.4, 2.4, BRASS); rect(x - 1, y - 1, 1, 1, "#fffcd0"); }
  // cx はすね当ての中心。m=1 は左足、-1 は右足
  function greave(cx, m) {
    const P = list => list.map(([x, y]) => [cx + x * m, y]);
    // ふくらはぎを巻く帯（背面）
    for (const y of [89, 122]) rrect(cx - 33, y, 66, 10, 4, LEATHER, 0.34, 0.3);
    // すねの革
    const shin = spline(P([[-25, 58], [0, 52], [25, 58], [28, 80], [23, 105], [17, 130], [21, 146], [0, 151], [-21, 146], [-17, 130], [-23, 105], [-28, 80], [-25, 58]]), 8);
    scan(cx - 30, 50, cx + 30, 153, (x, y) => {
      if (!inside(shin, x + 0.01, y + 0.02)) return 0;
      const u = (x - cx) / 28;
      let t = 0.66 - u * 0.34 - u * u * 0.22 - (y - 100) / 600;
      if (!inside(shin, x - 2, y - 3)) t += 0.24;
      else if (!inside(shin, x + 3, y + 3)) t -= 0.2;
      return shade(LEATHER, t, x, y);
    });
    // 縫い目
    for (const d of [-1, 1]) {
      const q = spline([[cx + d * 21, 64], [cx + d * 23, 82], [cx + d * 18, 106], [cx + d * 13, 130], [cx + d * 16, 142]], 8);
      for (let i = 0; i < q.length - 2; i += 4) line(q[i][0], q[i][1], q[i + 2][0], q[i + 2][1], "#e0a864", 1);
    }
    // 中央の真鍮板
    const plate = [[cx - 9, 76], [cx + 9, 76], [cx + 11, 96], [cx + 7, 126], [cx, 142], [cx - 7, 126], [cx - 11, 96]];
    scan(cx - 12, 76, cx + 12, 143, (x, y) => {
      if (!inside(plate, x + 0.01, y + 0.02)) return 0;
      const u = (x - cx) / 11;
      let t = 0.6 - u * 0.22 - Math.abs(u) * 0.1 + (u < 0 ? 0.1 : -0.06);
      if (!inside(plate, x - 2, y - 2)) t += 0.26;
      else if (!inside(plate, x + 2, y + 2)) t -= 0.24;
      return shade(BRASS, t, x, y);
    });
    line(cx, 80, cx, 134, "#fcea84", 1); line(cx + 1, 80, cx + 1, 134, "#74480e", 1);
    for (const [x, y] of [[-6, 81], [6, 81], [-6, 100], [6, 100], [-3, 122], [3, 122]]) rivet(cx + x, y);
    // 締め帯と尾錠
    for (const [y, w] of [[93, 27], [120, 21]]) {
      rrect(cx - w, y, w - 9, 8, 2, DARK, 0.7, 0.3);
      rrect(cx + 9, y, w - 9, 8, 2, DARK, 0.6, 0.3);
      const bx = cx - m * (w - 7);
      rrect(bx - 6, y - 2, 12, 12, 2, BRASS, 0.64, 0.5);
      rect(bx - 3, y + 1, 6, 6, "#2a120a");
      line(bx - 3, y + 4, bx + 3, y + 4, "#fcea84", 2);
      for (let k = 0; k < 2; k++) dot(cx + m * (13 + k * 4), y + 4, "#0c0408", 1);
    }
    // 足首の真鍮帯
    scan(cx - 24, 138, cx + 24, 153, (x, y) => {
      if (!inside(shin, x + 0.01, y + 0.02)) return 0;
      const u = (x - cx) / 21, edge = 140 + u * u * 3;
      if (y < edge || y > edge + 8) return 0;
      return shade(BRASS, 0.66 - u * 0.34 + (y < edge + 2 ? 0.22 : y > edge + 6 ? -0.22 : 0), x, y);
    });
    for (const x of [-12, 0, 12]) rivet(cx + x, 144 + (x ? 1 : 0));
  }
  // 膝当てと羅針盤
  function knee(cx) {
    scan(cx - 33, 14, cx + 33, 80, (x, y) => {
      const u = (x - cx) / 32, v = (y - 47) / 33;
      const d = Math.pow(Math.abs(u), 2.4) + Math.pow(Math.abs(v), v > 0 ? 1.7 : 2.4);
      if (d > 1) return 0;
      let t = lit(LEATHER, u * 0.8, v * 0.8, Math.sqrt(1 - d * 0.7)) + 0.06;
      if (d > 0.72 && d < 0.8) t -= 0.24;
      return shade(LEATHER, t, x, y);
    });
    // 上下の真鍮の覆い
    for (const [y0, dir] of [[18, 1], [75, -1]]) {
      const p = [[cx - 16, y0 + 3 * dir], [cx, y0 - 2 * dir], [cx + 16, y0 + 3 * dir], [cx + 8, y0 + 9 * dir], [cx - 8, y0 + 9 * dir]];
      poly(p, BRASS, 0.62, 0.45);
      rivet(cx - 8, y0 + 4 * dir); rivet(cx + 8, y0 + 4 * dir);
    }
    ell(cx, 47, 24, 24, BRASS);
    ring(cx, 47, 20.5, 20.5, "#74480e", 2);
    ring(cx, 46, 22, 22, "#fffcd0", 1, Math.PI * 0.9, Math.PI * 1.6);
    ell(cx, 47, 18.5, 18.5, IVORY);
    for (let i = 0; i < 32; i++) {
      const q = i * Math.PI / 16, r = i % 8 === 0 ? 12.5 : i % 4 === 0 ? 14 : 16;
      line(cx + Math.cos(q) * r, 47 + Math.sin(q) * r, cx + Math.cos(q) * 17.4, 47 + Math.sin(q) * 17.4, "#5c4830", 1);
    }
    for (let i = 0; i < 4; i++) {
      const q = i * Math.PI / 2 + Math.PI / 4;
      poly([[cx + Math.cos(q) * 12, 47 + Math.sin(q) * 12], [cx + Math.cos(q + 1.3) * 3, 47 + Math.sin(q + 1.3) * 3], [cx + Math.cos(q - 1.3) * 3, 47 + Math.sin(q - 1.3) * 3]], "#b4a074");
    }
    // 北の印
    line(cx - 2, 36, cx - 2, 31, "#8c0c14", 1); line(cx - 2, 31, cx + 2, 36, "#8c0c14", 1); line(cx + 2, 36, cx + 2, 31, "#8c0c14", 1);
    for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + Math.PI / 8; rivet(cx + Math.cos(q) * 27.5, 47 + Math.sin(q) * 27); }
  }
  function needle(cx, q) {
    const c = Math.sin(q), s = -Math.cos(q);
    const tip = [cx + c * 15, 47 + s * 15], tail = [cx - c * 13, 47 - s * 13];
    const l = [cx - s * 4, 47 + c * 4], r = [cx + s * 4, 47 - c * 4];
    part(null, () => {
      poly([tip, l, [cx, 47]], "#ff4438"); poly([tip, [cx, 47], r], "#a8101c");
      poly([tail, l, [cx, 47]], "#e8ecf8"); poly([tail, [cx, 47], r], "#687090");
      line(cx, 47, tip[0], tip[1], "#ff8c70", 1);
    }, "#2c0c14", false);
    ell(cx, 47, 3, 3, BRASS);
    rect(cx - 1, 46, 1, 1, "#fffcd0");
  }

  function scene(f, a) {
    part("pair", () => { greave(45, 1); greave(119, -1); }, "#0a0204");
    part("knees", () => { knee(45); knee(119); }, "#0a0204");
    // 一回転してから北で小さく揺れて止まる
    let q = 0;
    if (f < 30) { const k = f / 30; q = (1 - Math.pow(1 - k, 2.4)) * Math.PI * 2; }
    else q = Math.sin((f - 30) * 0.9) * 0.34 * Math.max(0, 1 - (f - 30) / 14);
    needle(45, q);
    needle(119, q);
    // 硝子の映り込みと艶
    for (const cx of [45, 119]) {
      curve([[cx - 14, 45], [cx - 10, 36], [cx - 2, 32]], "#ffffff", 2);
      curve([[cx + 9, 60], [cx + 13, 56]], "#ffffff", 1);
    }
    const sweep = (f % 48) / 48 * 260 - 60;
    for (let i = 0; i < AREA; i++) {
      const c = fb[i];
      if (!c) continue;
      const r = c & 255, gg = c >> 8 & 255, bb = c >> 16 & 255;
      if (r < 150 || gg < 100 || bb > 120) continue;
      const d = (i % N) + ((i / N) | 0) * 0.45 - sweep;
      if (d > 0 && d < 12) fb[i] = mix(c, 0xffffffff, Math.sin(d / 12 * Math.PI) * 0.7);
    }
    twinkle(f, 30, 45, 30, 9);
    twinkle(f, 33, 119, 30, 9);
    twinkle(f, 8, 26, 30, 6);
    twinkle(f, 18, 137, 146, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eq_brass_compass_greaves_hi;
},
function(){
const nat_sea_palm_kelp_hi = (() => {
  // 波しぶきに耐えて立つヤシ形の海藻ウミヤシ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const ROCK = M("14202c 24323f 3a4a55 556874 7c929a a9c0c2", "stone", 0.5);
  const STIPE = M("2b2410 463a14 68571b 8e7a26 b7a23c ddcb6a", "woodv", 1);
  const BLADE = [M("22270c 3a4012 5a6118 7f8520 a9ab34", "flat", 0.6), M("2f2a0c 514514 77651c a08a2a c9b243 ecd873", "flat", 0.8), M("18220f 29391a 415524 5f7430 85953f", "flat")];
  const SEA = M("0f3a66 17598c 2483b0 45afcc 86d8e0", "soft");

  function crown(x, y, len, sway, f, seed, width) {
    const dirs = [-1.52, 1.48, -1.02, 1.06, -0.52, 0.58, -1.28, 1.26, -0.78, 0.84, 0.04];
    for (let i = 0; i < dirs.length; i++) {
      const a = dirs[i], l = len * (0.81 + hash(i, seed) * 0.31);
      const s = sway * (0.7 + hash(seed, i) * 0.6) + wave(f, 24, i * 0.9 + seed) * 1.8;
      const mx = x + Math.sin(a) * l * 0.55 + s * 0.45, my = y - Math.cos(a) * l * 0.42 - 6;
      const tx = x + Math.sin(a) * l * 0.98 + s * 1.5, ty = y + l * (0.62 - Math.cos(a) * 0.3) - Math.abs(s) * 0.4;
      const ex = (mx + tx) / 2 + Math.sin(a) * l * 0.17 + s * 0.6, ey = (my + ty) / 2 - l * 0.14;
      const m = BLADE[i % 3];
      part(() => {
        const p = [[x, y], [mx, my], [ex, ey], [tx, ty]];
        tube(p, width, 0.9, m);
        const sp = spline(p, 8);
        path(sp.slice(3, sp.length - 5), i % 3 === 1 ? "#f0dc78" : "#a7a834");
      });
    }
  }

  function plants(f, sway) {
    const s2 = wave(f, 48, -0.9) * 4;
    part(() => tube([[52, 122], [47, 106], [44 + s2 * 0.4, 90], [42 + s2, 76]], 5, 3.4, STIPE));
    crown(42 + s2, 75, 25, s2, f, 5, 2.4);
    // 主茎
    part(() => {
      tube([[82, 118], [84, 96], [83 + sway * 0.3, 74], [87 + sway, 50]], 8.6, 5.8, STIPE);
      for (let k = 0; k < 9; k++) {
        const y = 112 - k * 7, dx = sway * Math.pow(k / 9, 2);
        curve([[77 + dx + k * 0.2, y - 1], [83 + dx, y + 1.5], [90 + dx - k * 0.2, y - 2]], "#4b3f16", 1);
      }
    });
    // 根（付着器）
    for (const [x, ex] of [[78, 66], [82, 74], [86, 92], [88, 101], [80, 88]]) part(() => tube([[x, 112], [(x + ex) / 2, 115], [ex, 122]], 3, 1.6, STIPE));
    for (const [x, ex] of [[52, 44], [52, 60]]) part(() => tube([[x, 118], [ex, 125]], 2.4, 1.2, STIPE));
    crown(87 + sway, 49, 43, sway, f, 1, 3.6);
    part(() => { ell(87 + sway, 49, 8, 7, STIPE); ell(85 + sway, 46, 2, 1.4, "#f3e58c"); });
  }

  function scene(f) {
    const fq = f - f % 2, sway = wave(fq, 48) * 5;
    // 奥の波
    part(() => {
      area(12, 122, 152, 148, SEA, (x, y) => {
        const top = 128 + Math.sin(x * 0.12 + f * TAU / 24) * 3;
        if (y < top || y > 146 - Math.pow(Math.abs(x - 82) / 70, 4) * 18) return null;
        return 0.72 - (y - top) / 26 + (Math.sin(x * 0.3 - y * 0.7 + f * TAU / 12) > 0.82 ? 0.28 : 0);
      });
    }, "sea" + f % 24);
    // 磯岩
    part(() => {
      poly([[22, 141], [28, 128], [40, 122], [47, 113], [62, 116], [72, 110], [90, 113], [101, 108], [112, 119], [128, 122], [136, 132], [144, 142], [112, 147], [60, 148]], ROCK, 0.46, 0.55);
      poly([[34, 134], [46, 122], [58, 126], [54, 138], [40, 141]], ROCK, 0.6, 0.4);
      poly([[92, 121], [104, 113], [116, 126], [124, 138], [100, 139]], ROCK, 0.42, 0.4);
      poly([[62, 124], [76, 116], [94, 122], [88, 134], [68, 135]], ROCK, 0.56, 0.35);
      path([[47, 116], [58, 118], [66, 115]], "#c4dcd8", 1);
      path([[94, 116], [101, 112], [106, 116]], "#c4dcd8", 1);
      for (let i = 0; i < 36; i++) {
        const x = 32 + hash(i, 5) * 100, y = 122 + hash(6, i) * 18;
        ell(x, y, 1 + hash(i, 7) * 1.4, 1, i % 4 ? "#2b3a47" : "#d9eae4");
      }
    }, "rock");
    part(() => plants(fq, sway), "plant" + fq, 0, 0, "");
    // 砕ける白波
    part(() => {
      for (let i = 0; i < 26; i++) {
        const x = 18 + i * 5, y = 140 + Math.sin(i * 1.3 + f * TAU / 24) * 2.6 - (Math.abs(x - 80) > 48 ? 3 : 0);
        ell(x, y, 3.6 + hash(i, 2) * 2, 2 + hash(2, i), i % 3 ? "#e9fbff" : "#b5e6f2");
      }
    }, "foam" + f % 24, 0, 0, "#1d6b98");
    // 飛沫
    for (let i = 0; i < 14; i++) {
      const t = ((f + i * 7) % 24) / 24, side = i % 2 ? 1 : -1;
      const x = 80 + side * (44 + hash(i, 9) * 14 + t * 12), y = 136 - Math.sin(t * Math.PI) * (14 + hash(9, i) * 18);
      part(() => ell(x, y, t < 0.6 ? 1.6 : 0.8, t < 0.6 ? 1.6 : 0.8, "#eafcff"), null, 0, 0, "#2a7fae");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_sea_palm_kelp_hi;
},
function(){
const mon_teru_teru_cloud_imp_hi = (() => {
  // 雨粒の尾を引いて宙を泳ぐ白い照る照る精　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const CLOTH = M("7d86ad a4aecd c9d2e8 e5ebf7 f8faff ffffff", "soft");
  const CLOUD = M("24488a 346bb4 4f95d6 7fc0ee bfe6fc", "soft", 0.6);
  const SUN = M("c2620e ef8f12 ffba22 ffdd4a fff29a", "soft", 0.8);

  function body(flap) {
    const hem = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = 43 + u * 78;
      hem.push([x, 124 + Math.abs(Math.sin(u * Math.PI * 5)) * 8 + Math.sin(u * 6 + flap) * 2.4 - Math.abs(u - 0.5) * 6]);
    }
    const p = [[68, 86], [96, 86], [108, 101], [116, 116]].concat(hem.slice().reverse(), [[48, 116], [56, 101]]);
    part(() => {
      poly(p, CLOTH, 0.62, 0.55, 0.9, 0.35);
      for (const [x0, x1, s] of [[72, 56, 0], [80, 74, 1], [88, 92, 2], [95, 108, 3]]) {
        const bend = Math.sin(flap + s) * 1.8;
        curve([[x0, 93], [(x0 + x1) / 2 + bend, 110], [x1 + bend, 126]], "#a9b4d4", 2);
        curve([[x0 + 2, 94], [(x0 + x1) / 2 + bend + 2.4, 110], [x1 + bend + 3, 125]], "#ffffff", 1);
      }
      curve([[62, 104], [66, 112], [63, 122]], "#b9c3df", 1);
      curve([[100, 103], [98, 113], [102, 123]], "#96a0c4", 1);
    });
  }

  function scene(f) {
    const dy = Math.round(wave(f, 48) * 4), flap = f * TAU / 24;
    // 雨粒の尾
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 48) / 48;
      const x = 80 - Math.sin(t * Math.PI * 1.6) * 17 - t * 10, y = 133 + t * 13 + dy * (1 - t);
      const s = 1 - t * 0.55;
      part(() => {
        poly([[x, y - 9 * s], [x + 3.6 * s, y - 1], [x - 3.6 * s, y - 1]], CLOUD, 0.75, 0.4, 0.6, 0.8, 0);
        ell(x, y, 3.8 * s, 3.8 * s, CLOUD);
        px(x - s, y - 1, "#ffffff");
      });
    }
    // 吊り紐
    part(() => {
      curve([[82, 33], [75, 23], [78, 15], [85, 16], [86, 24], [82, 33]], "#d8485c", 3);
      curve([[79, 20], [80, 17], [83, 17]], "#ff9a9e", 1);
    }, null, 0, dy);
    part(() => body((f % 24) * TAU / 24), "body" + f % 24, 0, dy);
    // 頭
    part(() => {
      ell(82, 62, 34, 32, CLOTH);
      curve([[56, 46], [62, 38], [72, 34]], "#ffffff", 2);
      curve([[73, 91], [82, 94], [92, 91]], "#a9b4d4", 1);
    }, "head", 0, dy);
    part(() => {
      const blink = f >= 22 && f <= 25;
      for (const x of [69, 95]) {
        if (blink) curve([[x - 5, 64], [x, 61], [x + 5, 64]], "#2a2140", 2);
        else {
          ell(x, 63, 4.4, 5.6, "#2a2140");
          ell(x, 65.4, 3, 2.6, "#4c5ea8");
          rect(x - 2, 59, 3, 3, "#ffffff");
          px(x + 2, 66, "#cfe4ff");
        }
        ell(x + (x < 82 ? -7 : 7), 73, 6.4, 3.4, "#ffb3bd");
        for (let k = -1; k <= 1; k++) line(x + (x < 82 ? -7 : 7) + k * 3 + 1, 71, x + (x < 82 ? -7 : 7) + k * 3 - 1, 74, "#f57f95");
      }
      poly([[76, 72], [89, 72], [86, 79], [82.5, 80.5], [79, 79]], "#8c2742");
      ell(82.5, 77.5, 3.4, 1.8, "#f36f86");
      line(76, 72, 89, 72, "#2a2140");
    }, null, 0, dy, "");
    // 雨雲の襟
    part(() => {
      const q = f % 16;
      const puffs = [[55, 90, 9], [66, 95, 10], [109, 90, 9], [98, 95, 10], [77, 97, 10], [88, 97, 10]];
      for (const [x, y, r] of puffs) {
        part(() => {
          ell(x, y + Math.round(wave(q, 16, x)), r, r * 0.78, CLOUD);
          curve([[x - r * 0.55, y - 1], [x - 2, y - r * 0.55], [x + 2, y - r * 0.55]], "#e9f9ff", 1);
        }, null, 0, 0, "#1d3870");
      }
    }, "collar" + f % 16, 0, dy);
    part(() => { ell(82.5, 99, 5, 5, SUN); px(81, 97, "#ffffff"); }, null, 0, dy);
    // 弾かれる太陽星
    const t = (f + 30) % 48, k = Math.min(1, t / 14);
    const sx = 112 + k * 24, sy = 58 - Math.sin(k * Math.PI * 0.62) * 26;
    const sc = t < 34 ? Math.min(1, 0.4 + k) : Math.max(0.15, 1 - (t - 34) / 13);
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + f * TAU / 96;
        line(sx + Math.cos(a) * 9 * sc, sy + Math.sin(a) * 9 * sc, sx + Math.cos(a) * 13.5 * sc, sy + Math.sin(a) * 13.5 * sc, i % 2 ? "#ffba22" : "#ffdd4a", 2);
      }
      ell(sx, sy, 7 * sc, 7 * sc, SUN);
      if (sc > 0.6) { px(sx - 2, sy - 3, "#ffffff"); px(sx - 3, sy - 2, "#ffffff"); }
    }, null, 0, 0, "#9a4a10");
    twinkle(f, 2, 33, 45, 7, "#ffd94a");
    twinkle(f, 20, 134, 92, 6, "#9fd8ff");
    twinkle(f, 34, 38, 108, 5, "#9fd8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_teru_teru_cloud_imp_hi;
},
function(){
const char_copper_kettle_smith_hi = (() => {
  // 丸槌で赤銅の板を打ち出す鎚起銅器の職人　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const INDIGO = M("0e1433 17224f 233470 344b92 4d6ab0", "twill");
  const SHIRT = M("5d6480 8c94ac bcc3d4 dfe3ec f7f8fc", "weave");
  const SKIN = M("7c3a2c a75a3d cd8155 e8a877 fbcb9c", "soft", 0.3);
  const COPPER = M("4a140c 7a2812 ac451a d26a26 ef9a3c ffcb6e fff0b8", "soft", 1.2);
  const IRON = M("15151f 262836 3f4356 656b80 9aa0b4 d5dae6", "brush", 1);
  const STUMP = M("33180c 5a2f15 844a22 ad6b33 d29652", "woodv");
  const HAIR = M("17121c 2b2230 453848 66566a", "fur");

  function pot() {
    part(() => {
      poly([[112, 112], [124, 112], [126, 134], [110, 134]], IRON, 0.5, 0.8, 1, 0.1);
      ell(118, 108, 9, 6, IRON);
    });
    // 赤銅の湯沸
    part(() => {
      ell(120, 90, 27, 23, COPPER);
      for (let i = 0; i < 70; i++) {
        const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 70) * 0.86;
        const x = 120 + Math.cos(a) * r * 27, y = 90 + Math.sin(a) * r * 23;
        const lit = (x - 120) * 0.6 + (y - 90) < -2;
        curve([[x - 2, y], [x, y - 1.4], [x + 2, y - 0.4]], lit ? "#ffd27c" : "#8c3214", 1);
      }
      curve([[99, 98], [110, 107], [126, 108], [140, 99]], "#f7a44a", 1);
      ell(108, 79, 5, 3, "#fff4c4", -0.6);
    }, "pot");
    part(() => {
      tube([[141, 87], [148, 81], [150, 71]], 5, 3, COPPER);
    }, "spout");
    part(() => {
      ell(120, 68, 13, 4.5, COPPER);
      line(109, 70, 131, 70, "#7a2812");
    }, "lid");
  }

  function scene(f) {
    // 鎚の上下（12コマで1打）
    const beat = f % 12;
    const lift = [0, 0.05, 0.25, 0.5, 0.75, 0.92, 1, 1, 0.82, 0.4, 0, 0][beat];
    const breath = Math.round(wave(f, 24) * 0.9);
    // 切り株の台
    part(() => {
      poly([[98, 132], [138, 132], [142, 151], [128, 148], [118, 153], [106, 148], [94, 151]], STUMP, 0.55, 0.6, 1, 0.3);
      ell(118, 133, 21, 5.5, M("844a22 ad6b33 d29652 efc27e", "grain"));
      curve([[104, 133], [110, 130], [126, 130], [132, 134], [122, 136], [112, 135]], "#8a5226", 1);
      ell(118, 133, 5, 1.6, "#6a3a18");
    }, "stump");
    // 座布団
    part(() => ell(48, 143, 37, 9, M("3a1420 6a2230 98343c c4544c", "weave")), "cushion");
    // あぐらの脚
    part(() => {
      tube([[46, 122], [72, 128], [86, 136]], 11, 8, INDIGO);
      tube([[42, 126], [22, 138], [50, 141]], 10, 8, INDIGO);
      curve([[52, 130], [68, 134], [80, 140]], "#6a88c8", 1);
    }, "legs");
    part(() => { ell(84, 141, 8, 5, SHIRT); line(80, 139, 88, 143, "#8c94ac"); }, "tabi");
    // 胴と前掛け
    part(() => {
      poly([[34, 70], [46, 63], [62, 63], [74, 72], [72, 100], [70, 126], [30, 128], [27, 98]], SHIRT, 0.56, 0.6, 1, 0.3);
      curve([[36, 84], [32, 100], [34, 112]], "#8c94ac", 1);
    }, "shirt", 0, breath);
    part(() => {
      poly([[42, 82], [68, 82], [72, 104], [78, 130], [38, 134], [34, 108]], INDIGO, 0.54, 0.55, 1, 0.4);
      line(43, 82, 47, 66, "#233470", 3);
      line(67, 82, 62, 66, "#233470", 3);
      line(43, 85, 67, 85, "#8aa6e0");
      curve([[50, 96], [52, 112], [50, 128]], "#111a40", 2);
      curve([[62, 100], [66, 114], [66, 126]], "#111a40", 2);
      rect(45, 100, 18, 2, "#8aa6e0");
      for (let x = 46; x < 63; x += 4) px(x, 104, "#c8d8ff");
      line(34, 108, 72, 104, "#e8d8a8", 2);
    }, "apron", 0, breath);
    // 左手は器を支える
    part(() => {
      tube([[68, 76], [82, 96], [94, 96]], 7, 5, SHIRT);
    }, "larm", 0, breath);
    pot();
    part(() => {
      ell(95, 95, 5.4, 6, SKIN);
      for (let k = 0; k < 4; k++) tube([[96, 90 + k * 3], [101, 91 + k * 3]], 1.6, 1.4, SKIN);
    }, "lhand");
    // 頭
    part(() => {
      tube([[55, 58], [56, 66]], 7, 7, SKIN);
      ell(57, 42, 17, 18, SKIN);
      ell(41, 43, 3.6, 5, SKIN);
      curve([[40, 41], [42, 43], [41, 46]], "#a75a3d");
      area(38, 24, 76, 50, HAIR, (x, y) => {
        const u = (x - 57) / 18, v = (y - 42) / 19;
        if (u * u + v * v > 1.04) return null;
        if (y > 33 && !(x < 48 && y < 49 && x > 43)) return null;
        return 0.5 - u * 0.3 - v * 0.2;
      });
      // 白い鉢巻
      poly([[39, 31], [50, 28], [68, 28], [75, 32], [74, 37], [66, 34], [50, 34], [40, 38]], SHIRT, 0.82, 0.3);
      poly([[40, 32], [28, 27], [32, 35]], SHIRT, 0.8, 0.3);
      poly([[40, 35], [27, 40], [35, 43]], SHIRT, 0.6, 0.3);
      ell(40, 35, 3, 3, SHIRT);
      // 顔
      curve([[58, 39], [62, 38], [66, 40]], "#3a2230", 2);
      curve([[70, 40], [72, 39], [74, 40]], "#3a2230", 2);
      rect(61, 43, 3, 3, "#1c1020"); rect(71, 43, 2, 3, "#1c1020");
      px(61, 43, "#ffffff"); px(71, 43, "#ffffff");
      curve([[68, 44], [70, 50], [67, 51]], "#a75a3d", 1);
      curve([[60, 56], [64, 58], [70, 55]], "#7c3a2c", 1);
      ell(58, 50, 3, 2, "#e8896a");
      for (let i = 0; i < 16; i++) px(52 + hash(i, 3) * 20, 57 + hash(4, i) * 3, "#8c5a48");
    }, "head", 0, breath);
    // 打つ腕と小鎚
    const elbow = [64, 93 - lift * 8], hand = [80, 72 - lift * 26];
    const a = 0.42 - lift * 1.25, hx = hand[0] + Math.cos(a) * 20, hy = hand[1] + Math.sin(a) * 20;
    part(() => {
    part(() => {
      tube([[hand[0] - 5 * Math.cos(a), hand[1] - 5 * Math.sin(a)], [hx, hy]], 2.6, 2.4, STUMP);
    });
    part(() => {
      const ux = -Math.sin(a), uy = Math.cos(a);
      tube([[hx - ux * 6, hy - uy * 6], [hx + ux * 9, hy + uy * 9]], 5, 5, IRON);
      ell(hx + ux * 9, hy + uy * 9, 4, 4, IRON);
    });
    part(() => {
      tube([[45, 73 + breath], elbow], 8.5, 7, SHIRT);
      tube([elbow, hand], 5.4, 4.4, SKIN);
      ell(elbow[0], elbow[1], 7.6, 7, SHIRT);
    });
    part(() => {
      ell(hand[0], hand[1], 6, 5.6, SKIN, a);
      for (let k = -1; k <= 1; k++) line(hand[0] + k * 3, hand[1] - 2, hand[0] + k * 3 + 1, hand[1] + 3, "#a75a3d");
    });
    }, "arm" + beat + "_" + breath, 0, 0, "");
    // 打撃の火花と音
    if (beat >= 10 || beat <= 2) {
      const t = (beat + 2) % 12, cx = 105, cy = 70;
      star(cx, cy, 11 - t * 2, "#ffc83a");
      for (let i = 0; i < 7; i++) {
        const an = -2.8 + i * 0.42, r = 9 + t * 4.2;
        line(cx + Math.cos(an) * r, cy + Math.sin(an) * r, cx + Math.cos(an) * (r + 5 - t), cy + Math.sin(an) * (r + 5 - t), i % 2 ? "#ffd94a" : "#ff8a2a", 2);
      }
    }
    twinkle(f, 16, 132, 82, 5, "#ffd27c");
    twinkle(f, 38, 140, 100, 4, "#ffd27c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_copper_kettle_smith_hi;
},
function(){
const daily_metal_egg_topper_hi = (() => {
  // ゆで卵の殻を丸く切り抜く銀の卵カッター　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const STEEL = M("232b45 45507a 7480a3 a8b3cc d3dbea f2f6fc ffffff", "brush", 1.4);
  const SHELL = M("8a4a2c b97848 dca46c efc794 fbe2bb fff3da", "soft", 0.5);
  const PORCE = M("31477c 5470a8 90a8d4 c6d6f0 eef4ff ffffff", "soft", 1);

  function scene(f) {
    // 重り玉：持ち上げる→落とす→跳ねて戻る
    let lift;
    if (f < 6) lift = 0;
    else if (f < 24) lift = 1 - Math.pow(1 - (f - 6) / 18, 2);
    else if (f < 30) lift = 1;
    else if (f < 34) lift = 1 - Math.pow((f - 30) / 4, 2);
    else if (f < 40) lift = Math.sin((f - 34) / 6 * Math.PI) * 0.12;
    else lift = 0;
    const hit = f >= 34 && f < 40 ? 1 : 0, jolt = f === 34 || f === 35 ? 2 : 0;
    // 受け皿
    part(() => {
      ell(82, 147, 34, 7, PORCE);
      curve([[52, 146], [64, 142], [100, 142], [112, 146]], "#3b62b4", 2);
    }, "dish");
    // エッグカップ
    part(() => {
      poly([[60, 118], [104, 118], [99, 130], [89, 137], [88, 141], [97, 146], [67, 146], [76, 141], [75, 137], [65, 130]], PORCE, 0.62, 0.8, 1, 0.15);
      curve([[63, 125], [72, 130], [82, 132], [92, 130], [101, 125]], "#2f52a0", 3);
      curve([[65, 129], [74, 134], [82, 135], [90, 134], [99, 129]], "#5d86d4", 1);
      for (let x = 68; x <= 96; x += 7) ell(x, 123 + Math.sin((x - 68) / 28 * Math.PI) * 3, 1.6, 1.6, "#e0a830");
      curve([[66, 120], [68, 127], [74, 133]], "#ffffff", 2);
    }, "cup");
    // ゆで卵
    part(() => {
      area(56, 66, 108, 124, SHELL, (x, y) => {
        const v = (y - 100) / (y < 100 ? 34 : 24), u = (x - 82) / (23 * (y < 100 ? 1 - Math.pow(Math.max(0, -v), 2.2) * 0.12 : 1));
        const d = u * u + v * v;
        if (d > 1 || y > 120) return null;
        const nz = Math.sqrt(1 - d);
        return 0.34 - 0.34 * u - 0.3 * v + 0.42 * nz + (u > 0.55 && v > 0.1 ? 0.1 : 0) + (hash(x, y) > 0.95 ? -0.16 : 0);
      });
      ell(70, 94, 4, 7, "#fff8e6", 0.5);
    }, "egg", 0, jolt);
    part(() => {
      line(60, 118, 104, 118, "#f4f9ff", 3);
      line(62, 121, 102, 121, "#90a8d4");
    }, "lipfront");
    // 軸（玉より上と下）
    part(() => {
      tube([[82, 20], [82, 70]], 3.4, 3.4, STEEL);
      ell(82, 16, 7, 6, STEEL);
      px(79, 13, "#ffffff"); px(80, 13, "#ffffff");
      ell(82, 23, 5, 2, STEEL);
    }, "rod", 0, jolt);
    // 鐘型カップ
    part(() => {
      area(56, 64, 108, 92, STEEL, (x, y) => {
        const v = (y - 66) / 24;
        if (v < 0 || v > 1) return null;
        const w = 9 + 17 * Math.sqrt(Math.min(1, v * 1.35));
        const u = (x - 82) / w;
        if (Math.abs(u) > 1) return null;
        const band = u < -0.72 ? 0.42 : u < -0.34 ? 0.92 : u < 0.06 ? 0.66 : u < 0.44 ? 0.34 : u < 0.76 ? 0.55 : 0.3;
        return band + (v < 0.16 ? 0.14 : 0) - (v > 0.82 ? 0.12 : 0);
      });
      ell(82, 90, 27, 5, STEEL);
      curve([[57, 89], [70, 93], [94, 93], [107, 89]], "#f2f6fc", 1);
      curve([[61, 83], [72, 86], [92, 86], [103, 83]], "#45507a", 1);
      ell(82, 66, 10, 3, STEEL);
    }, "bell", 0, jolt);
    // 落ちる重り玉
    const by = Math.round(56 - lift * 20);
    part(() => {
      ell(82, by, 12.5, 11, STEEL);
      curve([[72, by + 3], [78, by + 6], [88, by + 5], [93, by + 1]], "#45507a", 2);
      rect(76, by - 6, 4, 3, "#ffffff"); px(75, by - 3, "#ffffff");
      line(76, by + 8, 88, by + 8, "#d3dbea");
    }, null, 0, jolt);
    if (hit) {
      const t = f - 34;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const a = -0.55 + k * 0.45, r = 32 + t * 3;
          line(82 + s * Math.cos(a) * r, 82 + Math.sin(a) * r, 82 + s * Math.cos(a) * (r + 9 - t), 82 + Math.sin(a) * (r + 9 - t), "#ffc93c", 2);
        }
      }
      part(() => curve([[59, 93], [65, 97], [69, 94], [76, 99], [82, 95], [89, 100], [94, 95], [100, 97], [105, 93]], "#5a2c1c", 1), null, 0, jolt, "");
    }
    twinkle(f, 0, 64, 76, 8, "#bcd4ff", 14);
    twinkle(f, 14, 95, 48, 6, "#bcd4ff");
    twinkle(f, 22, 77, 14, 6, "#bcd4ff");
    twinkle(f, 42, 100, 82, 7, "#bcd4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_metal_egg_topper_hi;
},
function(){
const fx_retro_pixel_explosion_hi = (() => {
  // 橙と黄の四角粒が弾け飛ぶ古典ドット爆風　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N * N);
  const near = new Float32Array(N * N);
  const cache = new Map(), hexes = new Map(), ramps = new Map();
  let g = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes.get(h);
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = pack(n >> 16 & 255, n >> 8 & 255, n & 255); hexes.set(h, c); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.1 + (hash(x, y) > 0.92 ? 0.12 : hash(x, y) < 0.08 ? -0.12 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.045, y * 0.13) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.11, y * 0.8) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.55 + noise(x * 0.13, y * 0.045) * 6; return (w - Math.floor(w) < 0.22 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.11) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.04, (x - y) * 0.7) - 0.5) * 0.13,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.3 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.22 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.06 ? -0.18 : 0),
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.07 : 0.025) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.09,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 2 ? 0.05 : 0) + (noise(x * 0.08, y * 0.08) - 0.5) * 0.08,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.09 + (hash(x, y) > 0.96 ? -0.09 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - noise(x * 0.5 - 0.45, y * 0.5 - 0.45)) * 0.34,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.25) - 0.5) * 0.24
  };
  // M(色を暗い順に並べた文字列, 質感, 光沢)
  function M(colors, tex, spec) {
    let r = ramps.get(colors);
    if (!r) {
      const src = colors.split(" ").map(c => hex("#" + c));
      r = new Uint32Array((src.length - 1) * 2 + 1);
      for (let i = 0; i < r.length; i++) r[i] = mix(src[i >> 1], src[(i + 1) >> 1], 0.5);
      ramps.set(colors, r);
    }
    return { r, tx: TX[tex || "soft"], sp: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tx(x, y)) * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const col = c => typeof c === "string" ? hex(c) : c;
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, v);
  }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, a) {
    const flat = m.r ? 0 : col(m);
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.42 * nz;
        if (ny > 0.4 && nx > 0.1 && d > 0.72) t += 0.13;
        if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.92) t += (h - 0.92) * 8 * m.sp; }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // 多角形。dir方向へ暗くなる面と、左上の照り・右下の影の縁
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(p) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  function poly(p, m, base, amp, dx, dy, bev) {
    const flat = m.r ? 0 : col(m);
    const [a, b, c, d] = bounds(p);
    const gx = dx === undefined ? 0.6 : dx, gy = dy === undefined ? 0.8 : dy, e = bev === undefined ? 0.22 : bev;
    const norm = Math.abs(gx) * (c - a || 1) + Math.abs(gy) * (d - b || 1);
    const mx = (a + c) / 2, my = (b + d) / 2;
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!inside(p, x + 0.01, y + 0.01)) continue;
        if (flat) { put(x, y, flat); continue; }
        let t = (base === undefined ? 0.56 : base) - (amp === undefined ? 0.7 : amp) * ((x - mx) * gx + (y - my) * gy) / norm;
        if (e) {
          if (!inside(p, x - 1.2, y - 1.4)) t += e;
          else if (!inside(p, x + 1.3, y + 1.5)) t -= e;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  // fnが明るさを返す自由な面（nullは描かない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) {
      for (let x = Math.floor(x0); x <= x1; x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, h = (W - 1) >> 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const X = Math.round(x0 + (x1 - x0) * i / n) - h, Y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let j = 0; j < W; j++) for (let k = 0; k < W; k++) put(X + k, Y + j, v);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], S = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 円柱の陰影を持つ曲がった棒。r0→r1で太さが変わる
  function tube(p, r0, r1, m) {
    const pts = p.length > 2 ? spline(p, 6) : p;
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = lens[lens.length - 1] || 1, R = Math.max(r0, r1) + 1;
    const [a, b, c, d] = bounds(pts);
    for (let y = Math.max(0, Math.floor(b - R)); y <= Math.min(N - 1, d + R); y++) near.fill(9, y * N + Math.max(0, Math.floor(a - R)), y * N + Math.min(N - 1, Math.ceil(c + R)) + 1);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], vx = pts[i][0] - x0, vy = pts[i][1] - y0, L = vx * vx + vy * vy || 1;
      const rr = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.floor(Math.min(y0, y0 + vy) - rr); y <= Math.max(y0, y0 + vy) + rr; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + vx) - rr); x <= Math.max(x0, x0 + vx) + rr; x++) {
          if (x < 0 || y < 0 || x >= N || y >= N) continue;
          let s = ((x - x0) * vx + (y - y0) * vy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - x0 - s * vx, ey = y - y0 - s * vy, r = rr + 0.3;
          const q = (ex * ex + ey * ey) / (r * r);
          if (q > 1 || q >= near[y * N + x]) continue;
          near[y * N + x] = q;
          const nx = ex / r, ny = ey / r, nz = Math.sqrt(1 - q);
          let t = 0.3 - 0.34 * nx - 0.42 * ny + 0.4 * nz;
          if (m.sp) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sp; }
          put(x, y, m.r ? shade(m, t, x, y) : col(m));
        }
      }
    }
  }
  function ink(c) { return pack(18 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.19 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  // 部品を別の層に描いて輪郭を付け、重ねる。keyがあれば一度だけ描いて使い回す
  const layers = [];
  let depth = 0;
  function part(draw, key, dx, dy, edge) {
    const off = Math.round(dy || 0) * N + Math.round(dx || 0);
    let s = key ? cache.get(key) : null;
    if (!s) {
      const prev = g, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      const buf = layers[depth] || (layers[depth] = new Uint32Array(N * N));
      depth++;
      g = buf; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      depth--;
      const ax = bx0, ay = by0, zx = bx1, zy = by1;
      g = prev; bx0 = x0; by0 = y0; bx1 = x1; by1 = y1;
      if (key) { s = { idx: [], val: [] }; cache.set(key, s); }
      if (zx < ax) return;
      const line = edge ? hex(edge) : 0;
      for (let y = ay - 1; y <= zy + 1; y++) {
        for (let x = ax - 1, i = y * N + x; x <= zx + 1; x++, i++) {
          let c = buf[i];
          if (!c) {
            if (edge === "") continue;
            const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
            if (!n) continue;
            c = line || ink(n);
          }
          if (s) { s.idx.push(i); s.val.push(c); }
          else {
            const j = i + off, X = x + Math.round(dx || 0), Y = y + Math.round(dy || 0);
            prev[j] = c;
            if (depth) { if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
          }
        }
      }
      for (let y = ay; y <= zy; y++) buf.fill(0, y * N + ax, y * N + zx + 1);
      if (!s) return;
    }
    for (let i = 0; i < s.idx.length; i++) {
      const j = s.idx[i] + off;
      g[j] = s.val[i];
      if (depth) { const X = j % N, Y = j / N | 0; if (X < bx0) bx0 = X; if (X > bx1) bx1 = X; if (Y < by0) by0 = Y; if (Y > by1) by1 = Y; }
    }
  }
  // 十字のきらめき
  function star(x, y, r, c, edge) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); px(x, y + i, Math.abs(i) > r / 2 ? c || "#ffd94a" : "#fffef4"); }
      const k = r > 6 ? 2 : r > 2 ? 1 : 0;
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + (k > 1 ? 1 : 0)) px(x + i, y + j, "#fffef4");
    }, null, 0, 0, edge || "#8a4a20");
  }
  // 周期pのうち、位相atから長さlenだけ現れるきらめき
  function twinkle(f, at, x, y, r, c, len) {
    const L = len || 12, t = (f - at + 48) % 48;
    if (t < L) star(x, y, r * Math.sin((t + 0.6) / (L + 0.2) * Math.PI), c);
  }
  // 使い回し部品の明るい画素の上を、斜めの光沢帯が通り抜ける
  function sheen(key, pos, w, s, slope) {
    const sp = cache.get(key), white = hex("#fffcec");
    for (let k = 0; k < sp.idx.length; k++) {
      const i = sp.idx[k], d = i % N + (i / N | 0) * (slope === undefined ? 0.6 : slope) - pos;
      if (d < 0 || d >= w) continue;
      const c = g[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) > 230) g[i] = mix(c, white, d > w * 0.25 && d < w * 0.7 ? s : s * 0.45);
    }
  }
  const wave = (f, p, ph) => Math.sin(f / p * TAU + (ph || 0));
  const pulse = (f, a, b, c, d) => Math.max(0, Math.min(1, (f - a) / (b - a), (d - f) / (d - c)));

  const HOT = M("7a0f18 b81d14 e8440e ff7a0c ffae14 ffd92e fff27a fffbd0 ffffff", "flat");
  const SMOKE = M("2a2434 453d50 665d70 8d8596 b9b2bf", "flat");

  // 陰影付きの四角い火の粒
  function block(x, y, s, m, t) {
    const X = Math.round(x - s / 2), Y = Math.round(y - s / 2), S = Math.round(s);
    if (S < 1) return;
    const n = m.r.length - 1, at = v => m.r[Math.max(0, Math.min(n, Math.round(v * n)))];
    rect(X, Y, S, S, at(t));
    if (S >= 4) {
      rect(X, Y, S, 1, at(t + 0.16)); rect(X, Y, 1, S, at(t + 0.16));
      rect(X, Y + S - 1, S, 1, at(t - 0.16)); rect(X + S - 1, Y + 1, 1, S - 1, at(t - 0.16));
    }
    if (S >= 6 && t > 0.3) rect(X + 1, Y + 1, 2, 2, at(t + 0.34));
  }

  function scene(f) {
    const p = (f + 15) % 48;
    const grow = p < 18 ? 1 - Math.pow(1 - (p + 1) / 19, 2.4) : 1;
    const cool = Math.max(0, (p - 14) / 28);
    const R = 9 + grow * 40 + cool * 5;
    // 灰色の小煙
    if (p >= 8) {
      const k = Math.min(1, (p - 8) / 22);
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9 + 0.35, r = 16 + k * 30 + hash(i, 4) * 8;
        const x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r - cool * 12;
        const s = (12 + hash(4, i) * 8) * (p > 36 ? Math.max(0, 1 - (p - 36) / 11) : Math.min(1, k * 1.6));
        if (s < 2) continue;
        const q = Math.round(s / 2);
        part(() => {
          block(x, y, s, SMOKE, 0.5);
          block(x - q, y + 2, q + 1, SMOKE, 0.42);
          block(x + q - 1, y - q + 1, q + 2, SMOKE, 0.68);
        });
      }
    }
    // 火球：四角セルの集まり
    if (p < 34) {
      part(() => {
        const C = 6, void0 = Math.max(0, (p - 17) / 16) * (R + 6);
        for (let gy = -11; gy <= 11; gy++) {
          for (let gx = -11; gx <= 11; gx++) {
            const x = gx * C, y = gy * C;
            const d = Math.hypot(x, y) + (hash(gx + 40, gy + 40) - 0.5) * 15 + Math.sin(Math.atan2(y, x) * 7 + p * 0.5) * 3.4;
            if (d > R || d < void0) continue;
            const q = d / R;
            let t = 1.08 - q * 0.9 - cool * 0.55 + (hash(gx + p / 3 | 0, gy + 9) - 0.5) * 0.18;
            t += (-x - y) / R * 0.07;
            block(82 + x, 82 + y, C, HOT, t);
          }
        }
      }, null, 0, 0, "#4a0a18");
    }
    // 飛び散る四角粒
    for (let i = 0; i < 40; i++) {
      const a = i * 2.39996, sp = 0.45 + hash(i, 8) * 0.55;
      const k = 1 - Math.pow(1 - Math.min(1, p / 40), 2.2);
      const r = 8 + k * 54 * sp;
      const x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r + k * k * 10 * sp;
      const s = (3 + hash(8, i) * 6) * (p > 30 ? Math.max(0, 1 - (p - 30) / 17) : 1);
      if (p < 2 || s < 1.5 || x < 8 || x > 155 || y < 8 || y > 155) continue;
      part(() => block(x, y, s, HOT, 0.86 - p / 60 - (i % 3) * 0.12), null, 0, 0, "#5a0c14");
    }
    // 中心の閃光
    if (p < 9 || p >= 44) {
      const s = p >= 44 ? (p - 43) * 6 : 34 - p * 2.6;
      part(() => {
        block(82, 82, s, HOT, 0.98);
        for (let k = 1; k <= 3; k++) {
          const d = s / 2 + k * 6 - 3, q = Math.max(3, 8 - k * 2);
          block(82 - d, 82, q, HOT, 1 - k * 0.12); block(82 + d, 82, q, HOT, 1 - k * 0.12);
          block(82, 82 - d, q, HOT, 1 - k * 0.12); block(82, 82 + d, q, HOT, 1 - k * 0.12);
        }
      }, null, 0, 0, "#b8460c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0);
    scene(f);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_retro_pixel_explosion_hi;
}
]);
