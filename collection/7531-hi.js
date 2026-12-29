window.pixelBatch("7531-hi",[
function(){
const person_lacquer_kintsugi_hi = (() => {
  // 金継ぎ職人　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function tube(pts, r0, r1, m, n) {
    const p = spline(pts, n || 5), last = p.length - 1, seen = [], flat = typeof m === "string" ? C(m) : 0;
    for (let i = 0; i < last; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * i / last + 0.3, rb = r0 + (r1 - r0) * (i + 1) / last + 0.3, R = Math.max(ra, rb);
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 1, Math.max(x0, x0 + dx) + R);
      const ya = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 1, Math.max(y0, y0 + dy) + R);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = ra + (rb - ra) * s, nx = (x - x0 - s * dx) / w, ny = (y - y0 - s * dy) / w, d = nx * nx + ny * ny, k = y * S + x;
          if (d > 1 || d >= near[k]) continue;
          if (near[k] > 1) seen.push(k);
          near[k] = d; nxs[k] = nx; nys[k] = ny;
        }
      }
    }
    for (const k of seen) {
      const x = k % S, y = k / S | 0;
      put(x, y, flat || tone(m, (-0.5 * nxs[k] - 0.6 * nys[k] + 0.62 * Math.sqrt(Math.max(0, 1 - near[k])) + 0.4) / 1.4, x, y));
      near[k] = 2;
    }
  }
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const SKIN = M("8a4636 b86a50 dc9270 f2b48e ffd2ae ffe8d0", TX.soft);
  const HAIR = M("140c14 2a1a20 432a2a 63403a 8a604c", TX.brush, 1);
  const SAMUE = M("10142e 1c2446 2a3864 3c5082 566ea4", TX.weave);
  const INNER = M("8a7e6c b8ac96 ded4bc f6f0de", TX.weave);
  const AI = M("0c1a48 16307a 2450aa 3c78cc 6aa8e6 b4dcfa", TX.soft, 1);
  const WOOD = M("3a1c14 5c2e1a 804624 a86434 c8884a e4ae6c", TX.wood);
  const BAMBOO = M("6a4a1c a07c30 d0aa50 f0d480", TX.brush, 1);
  const CRACKS = [
    [[92, 92], [96, 99], [92, 104], [98, 110], [96, 118]],
    [[96, 99], [105, 102], [110, 97], [121, 99]],
    [[98, 110], [108, 113], [113, 120]]
  ];
  // ひび全体を通しの長さでたどる点列
  const trail = [];
  for (const c of CRACKS) for (let i = 1; i < c.length; i++) {
    const [a, b] = [c[i - 1], c[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let k = 0; k < n; k++) trail.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }

  const back = layer(() => {
    part(() => {
      // 胴
      poly([[42, 70], [56, 60], [80, 60], [94, 72], [99, 126], [36, 126]], SAMUE, "h");
      curve([[52, 70], [48, 92], [46, 122]], "10142e", 2);
      curve([[86, 74], [88, 96], [92, 122]], "10142e", 1);
    });
    part(() => {
      poly([[58, 59], [68, 84], [78, 59]], INNER, "h");
      poly([[63, 59], [68, 72], [73, 59]], SKIN, "v", -0.1);
      line(56, 60, 70, 88, "566ea4", 3);
      line(80, 60, 66, 82, "3c5082", 3);
    }, { line: "" });
    part(() => {
      cap(68, 50, 68, 60, 7, 8, SKIN);
    });
    part(() => {
      ell(68, 36, 19, 21, SKIN);
      ell(49, 40, 3, 5, SKIN);
      ell(87, 40, 3, 5, SKIN);
    });
    part(() => {
      // 後ろで結んだ髪と手ぬぐい
      ell(68, 14, 8, 7, HAIR);
      poly([[48, 40], [47, 26], [54, 16], [68, 13], [82, 16], [89, 26], [88, 40], [84, 30], [76, 25], [70, 29], [62, 25], [53, 31]], HAIR, "d");
      for (let i = 0; i < 9; i++) curve([[52 + i * 4, 30 - (i % 3)], [56 + i * 3.4, 20], [66 + i * 1.2, 15]], i % 2 ? "63403a" : "2a1a20", 1);
    });
    part(() => {
      poly([[48, 25], [68, 20], [88, 25], [88, 30], [68, 26], [48, 30]], M("4a5a9c 7c8ed0 c4d0f6", TX.weave), "h");
      for (let x = 52; x < 86; x += 6) dot(x, 26 + Math.abs(x - 68) / 10, "f4f6ff");
    });
    // 伏し目の穏やかな顔
    for (const x of [60, 76]) {
      curve([[x - 4, 40], [x, 42.5], [x + 4, 40]], "2a1418", 2);
      line(x - 4, 42, x - 5, 43, "2a1418", 1);
      curve([[x - 4, 35], [x, 33.5], [x + 4, 35]], "5a3430", 1);
      ell(x + (x < 68 ? -2 : 2), 46, 3.5, 1.8, "f49a86");
    }
    line(69, 43, 70, 46, "b86a50", 1);
    curve([[64, 50], [68, 52.5], [72, 50]], "8a3a34", 1);
  }, { shadow: false });
  const table = layer(() => {
    part(() => {
      poly([[20, 122], [144, 122], [152, 134], [12, 134]], WOOD, "v", 0.14);
      for (let y = 125; y < 133; y += 3) curve([[22, y], [60, y - 1], [100, y + 1], [142, y]], "a86434", 1);
    });
    part(() => { poly([[12, 134], [152, 134], [152, 141], [12, 141]], WOOD, "v", -0.12); line(14, 135, 150, 135, "e4ae6c", 1); });
    part(() => { poly([[22, 141], [34, 141], [32, 149], [24, 149]], WOOD, "h", -0.2); poly([[130, 141], [142, 141], [140, 149], [132, 149]], WOOD, "h", -0.2); });
    // 金粉の小皿と漆壺
    part(() => { ell(36, 126, 11, 4, M("7a1420 b02c30 e0564a", TX.gloss, 1)); ell(36, 125, 7, 2, "e8b84a"); dot(33, 124, "fff6c4"); dot(38, 125, "fff6c4"); });
    part(() => { cap(137, 118, 137, 126, 6, 7, M("100a12 2a1a2a 4c3448 7a5a70", TX.gloss, 1)); ell(137, 116, 5, 2.4, "8a1c28"); });
  }, { shadow: false });
  const bowl = layer(() => {
    part(() => {
      area(78, 86, 134, 122, (x, y) => {
        const dx = (x - 106) / 27, dy = (y - 90) / 31;
        if (dy < 0 || dx * dx + dy * dy > 1) return 0;
        let t = 0.6 - dx * 0.34 - dy * 0.3 + Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)) * 0.2;
        if (dx < -0.5 && dx > -0.66 && dy < 0.55) t += 0.26;
        if (Math.abs(y - 99 - dx * dx * -3) < 1) t += 0.22;
        const wave = Math.abs(y - (107 - dx * dx * 4 + Math.sin(x * 0.55) * 2.4));
        if (wave < 1) t += 0.3;
        return tone(AI, t, x, y);
      });
      poly([[95, 119], [117, 119], [115, 124], [97, 124]], AI, "h", -0.12);
    });
    part(() => { ell(106, 90, 28, 7.5, AI); ell(106, 90.5, 24, 5, "0c1a48"); ell(108, 92, 19, 3, "24408c"); }, { line: "0a1234" });
    curve([[80, 89], [92, 84], [106, 82.5], [120, 84], [132, 89]], "d6eefc", 1);
  });

  return function(frame = 0) {
    const f = (frame + 33) % 48, th = f / 48 * TAU;
    begin();
    const breath = Math.round(Math.sin(th) * 0.8);
    blit(back, 0, breath);
    blit(table);
    blit(bowl);
    // 筆が通ったところから金の継ぎ目になる
    const go = Math.min(1, f / 36), head = Math.floor(go * (trail.length - 1));
    for (let i = 0; i < trail.length; i++) {
      const [x, y] = trail[i];
      const done = i <= head;
      if (done) {
        rect(Math.round(x), Math.round(y), 2, 2, "e0a830");
        dot(x, y, "ffe27a");
        if ((i - f * 3 + 480) % 30 < 4) { rect(Math.round(x), Math.round(y), 2, 2, "fff6c4"); }
      } else dot(x, y, "0c1a48");
    }
    const tip = trail[head];
    // 左手は器を支える
    part(() => {
      tube([[46, 72 + breath], [34, 96], [52, 112], [74, 111]], 10, 7, SAMUE);
    });
    part(() => {
      ell(79, 110, 7, 6, SKIN);
      for (let k = 0; k < 3; k++) cap(81, 106 + k * 4, 87, 107 + k * 4, 2.4, 2, SKIN);
    });
    // 右手と細い筆
    const hx = Math.round(tip[0] * 0.55 + 62), hy = Math.round(tip[1] * 0.4 + 29);
    part(() => { tube([[88, 72 + breath], [112 + (hx - 112) * 0.2, 80], [hx + 8, hy + 1]], 10, 6.5, SAMUE); });
    part(() => { cap(hx + 9, hy - 9, tip[0] + 4, tip[1] - 4, 2, 1.4, BAMBOO); line(tip[0] + 4, tip[1] - 4, tip[0] + 1, tip[1] - 1, "2a1a20", 2); dot(tip[0], tip[1], "ffe27a"); });
    part(() => { ell(hx + 3, hy, 6.5, 6, SKIN); cap(hx - 1, hy - 3, hx - 5, hy + 1, 2.6, 2, SKIN); cap(hx + 1, hy + 3, hx - 3, hy + 6, 2.4, 1.8, SKIN); });
    glint(tip[0], tip[1], f < 38 ? 3 + (f % 6 < 3 ? 1 : 0) : Math.max(0, 7 - (f - 38)), "ffe27a");
    twinkle(f, 37, 98, 104, 7);
    twinkle(f, 40, 118, 98, 5);
    return end();
  };
})();
return person_lacquer_kintsugi_hi;
},
function(){
const nonogram_pixel_grid_hi = (() => {
  // お絵かきロジックの盤　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const FRAME = M("5a2c22 8a4a2c b8733c dca058 f4c880", TX.wood);
  const PAPER = M("b8b4cc dcd8e8 f2f0f8 ffffff", TX.soft);
  const INKC = M("171228 2a2444 46406a 6a6496", TX.soft, 1);
  const HEARTC = M("8a1440 c42458 ee4a70 ff8a9c ffc4cc", TX.soft, 1);
  const HEART = ["..##...##..", ".####.####.", "###########", "###########", "###########", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."];
  const cells = [];
  HEART.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "#") cells.push([i, j]); });
  const OX = 47, OY = 53, CS = 8, COLS = 11, ROWS = 10;

  const board = layer(() => {
    part(() => { poly([[17, 27], [23, 21], [141, 21], [147, 27], [147, 141], [141, 148], [23, 148], [17, 141]], FRAME, "d"); });
    part(() => { rect(24, 28, 117, 113, "f2f0f8"); area(24, 28, 140, 140, (x, y) => tone(PAPER, 0.78 - (x + y - 52) * 0.0012, x, y)); }, { line: "5a2c22" });
    for (const [x, y] of [[21, 25], [143, 25], [21, 144], [143, 144]]) { ell(x, y, 2.6, 2.6, M("7a5a1c c89a34 ffe27a", TX.flat, 1)); line(x - 1, y + 1, x + 1, y - 1, "7a5a1c", 1); }
    // ヒント欄（数の代わりの色ブロック）
    for (let j = 0; j < ROWS; j++) {
      let runs = 0, len = 0;
      const list = [];
      for (let i = 0; i <= COLS; i++) {
        if (HEART[j][i] === "#") len++;
        else if (len) { list.push(len); len = 0; runs++; }
      }
      rect(27, OY + j * CS + 1, 19, 6, j % 2 ? "dcd8e8" : "e6e2f0");
      let x = 45;
      for (const n of list.reverse()) { const w = Math.max(3, n + 1); x -= w + 2; rect(x, OY + j * CS + 2, w, 4, "46406a"); rect(x, OY + j * CS + 2, w, 1, "8a84b4"); }
    }
    for (let i = 0; i < COLS; i++) {
      const list = [];
      let len = 0;
      for (let j = 0; j <= ROWS; j++) {
        if (j < ROWS && HEART[j][i] === "#") len++;
        else if (len) { list.push(len); len = 0; }
      }
      rect(OX + i * CS + 1, 31, 6, 21, i % 2 ? "dcd8e8" : "e6e2f0");
      let y = 51;
      for (const n of list.reverse()) { const h = Math.max(3, n + 2); y -= h + 2; rect(OX + i * CS + 2, y, 4, h, "46406a"); rect(OX + i * CS + 2, y, 1, h, "8a84b4"); }
    }
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      rect(OX + i * CS + 1, OY + j * CS + 1, CS - 1, CS - 1, "fbfaff");
      rect(OX + i * CS + 1, OY + j * CS + CS - 1, CS - 1, 1, "e4e0ee");
    }
    for (let i = 0; i <= COLS; i++) rect(OX + i * CS, OY, 1, ROWS * CS + 1, i % 5 === 0 || i === COLS ? "46406a" : "a8a4c4");
    for (let j = 0; j <= ROWS; j++) rect(OX, OY + j * CS, COLS * CS + 1, 1, j % 5 === 0 ? "46406a" : "a8a4c4");
  });

  return function(frame = 0) {
    const f = (frame + 36) % 48;
    begin();
    blit(board);
    const count = f < 28 ? Math.floor(f / 28 * cells.length) : cells.length;
    const lit = f >= 29 && f < 43, fade = f >= 43 ? (f - 43) / 5 : 0;
    cells.forEach(([i, j], n) => {
      if (n >= count || hash(i, j) < fade) return;
      const x = OX + i * CS + 1, y = OY + j * CS + 1;
      const wave = lit && (f - 29) * 2.2 >= i + j - 1;
      const m = wave ? HEARTC : INKC;
      area(x, y, x + 6, y + 6, (X, Y) => {
        let t = 0.46;
        if (X === x || Y === y) t = 0.72;
        else if (X === x + 6 || Y === y + 6) t = 0.14;
        if (wave && ((i <= 3 && j >= 1 && j <= 2) || (i === 1 && j === 3))) t += 0.3;
        return tone(m, t, X, Y);
      });
    });
    if (f < 28 && count < cells.length) {
      const [i, j] = cells[count];
      const x = OX + i * CS, y = OY + j * CS;
      for (const [a, b, c, d] of [[-2, -2, 13, 2], [-2, 9, 13, 2], [-2, -2, 2, 13], [9, -2, 2, 13]]) rect(x + a, y + b, c, d, "ff9a1c");
    }
    if (lit) {
      // 完成の光
      const r = Math.sin((f - 29) / 14 * Math.PI);
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU, d0 = 50 + (f - 29) * 0.6;
        const x = 91 + Math.cos(a) * d0 * 0.98, y = 92 + Math.sin(a) * d0 * 0.9;
        if (r > 0.25) line(x, y, x + Math.cos(a) * r * 6, y + Math.sin(a) * r * 6, k % 2 ? "ffb83c" : "ff7a9a", 2);
      }
      glint(62, 63, Math.round(r * 7));
      glint(124, 112, Math.round(r * 5));
    }
    return end();
  };
})();
return nonogram_pixel_grid_hi;
},
function(){
const electric_pizza_oven_dome_hi = (() => {
  // 赤いドーム型ピザ窯　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const RED = M("4a0a16 7e1220 b41c28 de3430 f6604a ffa488", TX.soft, 1);
  const METAL = M("34344a 5c6078 8a90a8 bcc4d4 eef2fa", TX.brush, 1);
  const BLACK = M("0c0a12 1c1a26 302e3e 4c4a5e 72708a", TX.soft, 1);
  const CHEESE = M("b86a14 e8a028 ffc844 ffe27a fff4bc", TX.speck, 1);
  const CRUST = M("7a3a14 b06422 d8903a f0ba62 ffdc98", TX.speck);
  const PEPP = M("5a0c10 901a1a c4302a e85a40", TX.speck);
  const BASIL = M("14401c 2a6a28 46983a 7cc454", TX.soft, 1);
  const STONE = M("4a2a28 7a4a3c a87258 c89878", TX.stone);

  const OVEN = (x, y) => y < 76 ? 62 * Math.sqrt(Math.max(0, 1 - ((76 - y) / 48) ** 2)) : 62;
  const oven = layer(() => {
    part(() => {
      for (const x of [34, 130]) cap(x, 136, x, 143, 8, 6, BLACK);
    });
    part(() => {
      area(20, 28, 144, 128, (x, y) => {
        const w = OVEN(x, y), dx = x - 82;
        if (w <= 0 || Math.abs(dx) > w) return 0;
        const u = dx / 62, v = Math.max(0, (76 - y) / 48);
        let t = 0.56 - u * 0.3 + v * 0.18 - Math.max(0, y - 76) * 0.002 + Math.sqrt(Math.max(0, 1 - (dx / w) ** 2)) * 0.16 - 0.08;
        const gl = Math.hypot((x - 50) / 9, (y - 49) / 17);
        if (gl < 1 && (x - 50) + (y - 49) * 0.62 < 2) t += (1 - gl) * 0.6;
        if (Math.abs(dx) > w - 3 && dx > 0) t += 0.14;
        return tone(RED, t, x, y);
      });
    });
    part(() => { poly([[18, 124], [146, 124], [148, 130], [144, 137], [20, 137], [16, 130]], METAL, "v", 0.06); line(20, 126, 144, 126, "eef2fa", 1); });
    part(() => { cap(70, 30, 70, 22, 3, 3, METAL); cap(94, 30, 94, 22, 3, 3, METAL); cap(66, 20, 98, 20, 4.5, 4.5, BLACK); });
    // 窓枠
    part(() => {
      area(36, 44, 128, 101, (x, y) => {
        const d = Math.hypot((x - 82) / 45, Math.min(0, y - 78) / 33);
        return d <= 1 && y <= 100 ? tone(METAL, 0.8 - (x - 37) * 0.004 - (y - 45) * 0.006, x, y) : 0;
      });
    });
    part(() => { rect(30, 107, 104, 14, "7e1220"); area(31, 108, 133, 120, (x, y) => tone(RED, 0.34 - (y - 108) * 0.008, x, y)); }, { line: "4a0a16" });
  });
  const knobs = [52, 112];
  function inside(x, y) { return Math.hypot((x - 82) / 40, Math.min(0, y - 78) / 28) <= 1 && y <= 96; }

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    const glow = 0.5 + 0.5 * Math.sin(th);
    begin();
    blit(oven);
    // 窯の中
    area(42, 49, 122, 96, (x, y) => {
      if (!inside(x, y)) return 0;
      const d = Math.hypot((x - 82) / 46, (y - 82) / 36);
      let t = 0.98 - d * 0.82 + glow * 0.12 + (noise(x * 0.12, y * 0.12 - f * TAU / 48) - 0.5) * 0.08;
      if (!inside(x - 3, y - 3)) t -= 0.2;
      const k = Math.max(0, Math.min(4.99, t * 5));
      const i = Math.floor(k + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
      return C(["3a0c14", "7a1c14", "c04414", "f07c20", "ffb43c", "ffe27a"][Math.max(0, Math.min(5, i))]);
    });
    // 電熱線
    curve([[50, 62], [60, 57], [70, 62], [82, 55], [94, 62], [104, 57], [114, 62]], glow > 0.5 ? "fff4bc" : "ffb43c", 2);
    // 石板とピザ
    part(() => { ell(82, 91, 38, 6.5, STONE); }, { line: "3a0c14" });
    part(() => {
      ell(82, 84, 34, 10, CRUST);
      ell(82, 82.5, 28, 7, CHEESE);
      for (const [x, y, r] of [[66, 81, 5.5], [84, 79, 5], [98, 83, 5.5], [77, 86, 5]]) { ell(x, y, r, r * 0.5, PEPP); dot(x - 2, y - 1, "ff9a70"); }
      for (const [x, y, a] of [[74, 79, 0.5], [91, 85, -0.6], [99, 78, 0.2]]) { ell(x, y, 4.2, 1.9, BASIL, a); line(x - 2, y, x + 2, y - 1, "7cc454", 1); }
      for (let i = 0; i < 26; i++) {
        const a = i * 0.83, x = 82 + Math.cos(a) * 31, y = 84 + Math.sin(a) * 8.6;
        if (i % 3 === 0) ell(x, y, 2, 1.2, "8a3c14");
      }
    }, { line: "5a240c" });
    // ぶくっと膨らむチーズ
    for (const [x, y, o] of [[72, 83, 0], [90, 81, 19], [83, 86, 33]]) {
      const u = ((f + o) % 24) / 24;
      if (u < 0.6) { const r = 1 + u * 3; ell(x, y - r * 0.4, r, r * 0.75, CHEESE); dot(x - r * 0.4, y - r * 0.8, "ffffff"); }
    }
    // ガラスの反射
    for (let k = 0; k < 17; k++) { dot(50 + k, 76 - k, "fff4e4"); if (k < 11) dot(56 + k, 78 - k, "ffd2a0"); }
    knobs.forEach((x, i) => {
      part(() => { ell(x, 114, 8.5, 8.5, BLACK); ell(x, 114, 5.5, 5.5, BLACK); });
      const a = -1.9 + (i ? 1 : -0.3) + Math.sin(th + i) * 0.25;
      line(x, 114, x + Math.cos(a) * 6, 114 + Math.sin(a) * 6, "eef2fa", 2);
    });
    part(() => { ell(82, 114, 3.4, 3.4, glow > 0.4 ? "ffe27a" : "ff8a2c"); dot(81, 113, "ffffff"); }, { line: "4a0a16" });
    for (let k = 0; k < 3; k++) {
      // 熱気のゆらぎ
      const x0 = [42, 116, 132][k], y0 = [30, 30, 48][k], u = ((f + k * 16) % 48) / 48;
      const h = Math.sin(Math.PI * u) * 16;
      for (let j = 0; j < h; j++) {
        const y = y0 - u * 8 - j, x = x0 + Math.sin(j * 0.45 + th * 2 + k) * 2.6;
        rect(Math.round(x), Math.round(y), 2, 1, j > h * 0.6 ? "ffb078" : "f0784a");
      }
    }
    return end();
  };
})();
return electric_pizza_oven_dome_hi;
},
function(){
const drafting_lead_holder_hi = (() => {
  // 二ミリ芯の製図用ホルダー　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const BLUE = M("0a1038 14226a 1e389c 2e58cc 5a8cec a8ccff", TX.brush, 1);
  const SILVER = M("2e3048 565a74 868ca4 b8c0d0 e4eaf4 ffffff", TX.brush, 1);
  const LEAD = M("0a0a10 1c1c26 34343e 5a5a68 8c8c9c", TX.brush, 1);
  const PAPER = M("b4b0c8 dad8e8 f4f4fa ffffff", TX.soft);
  // 軸に沿った座標（u=ペン先から後端、v=幅方向）
  const AX = 21, AY = 143, DX = 0.7071, DY = -0.7071;
  function along(u0, u1, half, m, fn) {
    const ex = AX + DX * u0, ey = AY + DY * u0, fx = AX + DX * u1, fy = AY + DY * u1;
    area(Math.min(ex, fx) - 16, Math.min(ey, fy) - 16, Math.max(ex, fx) + 16, Math.max(ey, fy) + 16, (x, y) => {
      const u = (x - AX) * DX + (y - AY) * DY, v = (x - AX) * -DY + (y - AY) * DX;
      if (u < u0 || u > u1) return 0;
      const w = half(u);
      if (Math.abs(v) > w) return 0;
      const t = fn(u, v / w);
      return tone(m, t, x, y);
    });
  }
  const round = s => 0.5 - s * 0.36 + Math.sqrt(1 - s * s) * 0.22 - 0.12 + (Math.abs(s + 0.45) < 0.11 ? 0.3 : 0);
  // 六角軸は面ごとに明るさを切り替える
  const hex = s => s < -0.62 ? 0.72 : s < -0.54 ? 0.98 : s < 0.1 ? 0.55 : s < 0.18 ? 0.76 : s < 0.68 ? 0.32 : s < 0.75 ? 0.44 : 0.16;

  return function(frame = 0) {
    const f = (frame + 22) % 48, th = f / 48 * TAU;
    // ノックを押している度合い
    const press = f < 8 ? f / 8 : f < 26 ? 1 : f < 34 ? 1 - (f - 26) / 8 : 0;
    const out = f < 6 ? 0 : f < 16 ? (f - 6) / 10 : f < 36 ? 1 : f < 46 ? 1 - (f - 36) / 10 : 0;
    const open = press * 2.6;
    begin();
    // 試し書きの線
    curve([[50, 149], [64, 141], [72, 150], [86, 143], [96, 150], [112, 144], [128, 149]], "565a74", 2);
    const tipEnd = 20 - out * 17;
    part(() => along(tipEnd, 36, u => u < tipEnd + 7 ? 0.8 + (u - tipEnd) * 0.55 : 4.6, LEAD, (u, s) => round(s) - 0.08), { line: "05050a" });
    // 四つ爪
    for (const side of [-1, 1, 0]) {
      part(() => {
        const vx = -DY * side, vy = DX * side;
        const p = (u, v) => [AX + DX * u + vx * v, AY + DY * u + vy * v];
        if (side) poly([p(15, 3 + open), p(20, 1.8 + open), p(34, 6), p(36, 9.5), p(30, 9), p(17, 5.5 + open)], SILVER, "d", side < 0 ? 0.08 : -0.14);
        else along(23, 36, u => 1.2 + (u - 23) * 0.1, SILVER, (u, s) => round(s) + 0.1);
      }, { line: "1a1c30" });
    }
    part(() => along(35, 50, u => 7 + (u - 35) * 0.28, SILVER, (u, s) => round(s) + (u > 47 ? -0.18 : 0)), { line: "1a1c30" });
    // 滑り止めの網目
    part(() => along(50, 82, () => 11.4, SILVER, (u, s) => {
      let t = round(s) - 0.04;
      const a = Math.asin(s) * 11;
      const k1 = ((Math.round(u + a) % 5) + 5) % 5, k2 = ((Math.round(u - a) % 5) + 5) % 5;
      if (u > 53 && u < 79) { if (!k1 || !k2) t -= 0.26; else if (k1 === 1 && k2 === 1) t += 0.22; }
      else if (Math.abs(u - 52.5) < 1 || Math.abs(u - 79.5) < 1) t -= 0.2;
      return t;
    }), { line: "1a1c30" });
    part(() => along(82, 143, () => 10.4, BLUE, (u, s) => {
      let t = hex(s) - (u < 84 ? 0.2 : 0);
      if (u > 100 && u < 128 && Math.abs(s - 0.4) < 0.1 && (Math.round(u) % 9 < 6)) t += 0.42;
      return t;
    }), { line: "0a0a24" });
    part(() => along(94, 98, () => 10.8, SILVER, (u, s) => round(s)), { line: "1a1c30" });
    part(() => along(143, 151, () => 11.2, SILVER, (u, s) => round(s) - (u < 144.5 ? 0.2 : 0)), { line: "1a1c30" });
    // クリップ
    part(() => {
      const p = (u, v) => [AX + DX * u + -DY * v, AY + DY * u + DX * v];
      poly([p(143, -11), p(147, -15), p(146, -17), p(114, -16), p(108, -13), p(110, -10.5), p(116, -13), p(140, -13), p(141, -10)], SILVER, "d", 0.04);
    }, { line: "1a1c30" });
    const k = 151 - press * 6;
    part(() => along(k, k + 16, u => u > k + 13 ? 6.6 - (u - k - 13) * 0.9 : 7, BLUE, (u, s) => round(s) + (Math.abs(u - k - 9) < 1 ? -0.22 : 0)), { line: "0a0a24" });
    // ノックを示す矢じるし
    if (f > 0 && f < 10) {
      const d = 13 - f * 0.4;
      for (const [a, b] of [[-d, -3], [3, d]]) line(AX + DX * 170 + a, AY + DY * 170 + b, AX + DX * 165 + a * 0.6, AY + DY * 165 + b * 0.6, "7c86b4", 2);
    }
    twinkle(f, 14, 56, 100, 5, "d8e8ff");
    twinkle(f, 34, 110, 48, 5, "d8e8ff");
    return end();
  };
})();
return drafting_lead_holder_hi;
},
function(){
const mudroom_cubby_locker_hi = (() => {
  // 玄関の収納棚　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function tube(pts, r0, r1, m, n) {
    const p = spline(pts, n || 5), last = p.length - 1, seen = [], flat = typeof m === "string" ? C(m) : 0;
    for (let i = 0; i < last; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * i / last + 0.3, rb = r0 + (r1 - r0) * (i + 1) / last + 0.3, R = Math.max(ra, rb);
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 1, Math.max(x0, x0 + dx) + R);
      const ya = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 1, Math.max(y0, y0 + dy) + R);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = ra + (rb - ra) * s, nx = (x - x0 - s * dx) / w, ny = (y - y0 - s * dy) / w, d = nx * nx + ny * ny, k = y * S + x;
          if (d > 1 || d >= near[k]) continue;
          if (near[k] > 1) seen.push(k);
          near[k] = d; nxs[k] = nx; nys[k] = ny;
        }
      }
    }
    for (const k of seen) {
      const x = k % S, y = k / S | 0;
      put(x, y, flat || tone(m, (-0.5 * nxs[k] - 0.6 * nys[k] + 0.62 * Math.sqrt(Math.max(0, 1 - near[k])) + 0.4) / 1.4, x, y));
      near[k] = 2;
    }
  }
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 部品を(px,py)中心に回転して貼る（画素は最近傍）
  function stamp(L) {
    const b = new Uint32Array(N);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    const add = (i, c) => { b[i] = c; const x = i % S, y = i / S | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
    L.oi.forEach((i, k) => add(i, L.oc[k]));
    L.idx.forEach((i, k) => add(i, L.col[k]));
    return { b, x0, y0, x1, y1 };
  }
  function turn(s, a, px, py, dx, dy) {
    const ca = Math.cos(a), sa = Math.sin(a), mx = dx || 0, my = dy || 0;
    let lx = S, ly = S, hx = 0, hy = 0;
    for (const [x, y] of [[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]]) {
      const X = px + (x - px) * ca - (y - py) * sa + mx, Y = py + (x - px) * sa + (y - py) * ca + my;
      lx = Math.min(lx, X); ly = Math.min(ly, Y); hx = Math.max(hx, X); hy = Math.max(hy, Y);
    }
    for (let y = Math.max(1, Math.floor(ly)); y <= Math.min(S - 2, Math.ceil(hy)); y++) {
      for (let x = Math.max(1, Math.floor(lx)); x <= Math.min(S - 2, Math.ceil(hx)); x++) {
        const ux = x - mx - px, uy = y - my - py;
        const sx = Math.round(px + ux * ca + uy * sa), sy = Math.round(py - ux * sa + uy * ca);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S && s.b[sy * S + sx]) G[y * S + x] = s.b[sy * S + sx];
      }
    }
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const WHITE = M("746c8c a49cb4 ccc6d4 ece8ec fdfbf6 ffffff", TX.wood);
  const OAK = M("5a3018 844a22 ae6c32 d09248 ecb86c", TX.wood);
  const BRASS = M("5c3c0c 966a18 c89a2c f0ca52 fff2a8", TX.flat, 1);
  const NAVY = M("0c1030 161e4c 243070 364894 566cbc", TX.weave);
  const WICKER = M("5c3414 8c5824 b88038 d8a458 f0c880", TX.grain);
  const TEAL = M("123c48 1e6068 2e8a88 52b4a6 92dcc8", TX.weave);
  const LEATH = M("3a140c 682a14 98441e c46830 e89454", TX.soft, 1);

  const locker = layer(() => {
    part(() => { rect(32, 26, 100, 116, "ccc6d4"); area(32, 26, 131, 141, (x, y) => {
      let t = 0.5 - (x - 32) * 0.0016;
      const k = (x - 32) % 10;
      if (k === 0) t -= 0.24; else if (k === 1) t += 0.16;
      return tone(WHITE, t, x, y);
    }); });
    part(() => { poly([[20, 16], [144, 16], [141, 25], [23, 25]], WHITE, "v", 0.12); line(24, 22, 140, 22, "a49cb4", 1); });
    part(() => { for (const x of [23, 131]) poly([[x, 24], [x + 10, 24], [x + 10, 151], [x, 151]], WHITE, "h", 0.08); });
    // 上段の小箱棚
    part(() => {
      rect(33, 26, 98, 28, "746c8c");
      for (let i = 0; i < 3; i++) area(34 + i * 33, 26, 63 + i * 33, 53, (x, y) => tone(WHITE, 0.16 + (y - 26) * 0.006, x, y));
    });
    part(() => { for (const x of [64, 97]) poly([[x, 25], [x + 4, 25], [x + 4, 54], [x, 54]], WHITE, "h", 0.1); });
    part(() => { poly([[32, 54], [132, 54], [132, 61], [32, 61]], WHITE, "v", 0.14); });
    // かご・本・帽子箱
    part(() => {
      poly([[36, 36], [61, 36], [58, 53], [39, 53]], WICKER, "h");
      for (let y = 40; y < 53; y += 4) for (let x = 39; x < 58; x += 6) { rect(x + ((y >> 2) & 1) * 3, y, 3, 2, "8c5824"); rect(x + ((y >> 2) & 1) * 3, y - 1, 3, 1, "f0c880"); }
      cap(36, 36, 61, 36, 2.4, 2.4, WICKER);
    });
    part(() => {
      [[69, 34, 6, TEAL], [76, 31, 7, LEATH], [84, 36, 6, NAVY]].forEach(([x, y, w, m]) => {
        part(() => { poly([[x, y], [x + w, y], [x + w, 53], [x, 53]], m, "h"); rect(x + 1, y + 4, w - 1, 2, "f0ca52"); rect(x + 1, 48, w - 1, 1, "f0ca52"); });
      });
    });
    part(() => {
      cap(108, 45, 120, 45, 8, 8, TEAL);
      poly([[101, 44], [127, 44], [126, 53], [102, 53]], TEAL, "h");
      poly([[100, 39], [128, 39], [128, 45], [100, 45]], M("8a7e6c c4b89c f4ecd4", TX.weave), "v");
      ell(114, 49, 3, 2, BRASS);
    });
    // フックの板
    part(() => { poly([[33, 68], [131, 68], [131, 77], [33, 77]], OAK, "v", 0.06); });
    for (const x of [48, 82, 116]) part(() => {
      ell(x, 72, 3.6, 3.6, BRASS);
      tube([[x, 73], [x, 81], [x + 3, 84], [x + 6, 81]], 1.8, 1.6, BRASS);
      ell(x + 6, 80, 2.4, 2.4, BRASS);
    });
    // ベンチと靴箱
    part(() => { poly([[26, 110], [138, 110], [142, 116], [22, 116]], OAK, "v", 0.2); });
    part(() => { poly([[22, 116], [142, 116], [142, 122], [22, 122]], OAK, "v", -0.06); line(24, 117, 140, 117, "ecb86c", 1); });
    part(() => {
      rect(33, 123, 98, 23, "746c8c");
      area(33, 123, 130, 145, (x, y) => tone(WHITE, 0.1 + (y - 123) * 0.008, x, y));
    });
    part(() => { poly([[79, 122], [85, 122], [85, 146], [79, 146]], WHITE, "h", 0.06); poly([[23, 145], [141, 145], [141, 151], [23, 151]], WHITE, "v", 0.02); });
    const shoe = (x, m, sole) => part(() => {
      part(() => { poly([[x, 133], [x + 8, 130], [x + 12, 135], [x + 20, 137], [x + 22, 141], [x, 141]], m, "d"); });
      rect(x, 142, 23, 3, sole);
      line(x + 8, 134, x + 13, 137, "f4f0ea", 1); line(x + 7, 136, x + 11, 139, "f4f0ea", 1);
    });
    shoe(36, LEATH, "3a140c"); shoe(55, LEATH, "3a140c");
    shoe(87, TEAL, "eae6ee"); shoe(106, TEAL, "eae6ee");
  });
  // 掛けたマフラーと帽子
  const extra = layer(() => {
    part(() => {
      ell(114, 92, 13, 6, M("7a4a1c b07c34 dcaa54 f4d488", TX.weave));
      ell(115, 86, 8, 7, M("7a4a1c b07c34 dcaa54 f4d488", TX.weave));
      curve([[107, 88], [115, 90], [123, 88]], "b41c34", 3);
    });
  });
  const bag = stamp(layer(() => {
    curve([[47, 84], [42, 89], [40, 98]], "243070", 3);
    curve([[52, 84], [58, 89], [60, 98]], "364894", 3);
    part(() => {
      poly([[37, 95], [62, 95], [66, 106], [63, 109], [36, 109], [33, 106]], NAVY, "h", 0.04);
      poly([[37, 95], [62, 95], [60, 102], [50, 104], [39, 102]], NAVY, "v", 0.14);
      curve([[39, 101], [50, 103], [60, 101]], "8ca0e0", 1);
      ell(50, 103, 2.6, 2.6, BRASS);
    });
  }));

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    blit(locker);
    blit(extra, 0, 0);
    turn(bag, Math.sin(th) * 0.12, 50, 83);
    part(() => { ell(50, 82, 2.6, 2, BRASS); }, { shadow: false });
    twinkle(f, 6, 80, 71, 4);
    twinkle(f, 28, 114, 71, 4);
    return end();
  };
})();
return mudroom_cubby_locker_hi;
},
function(){
const overhead_projector_ohp_hi = (() => {
  // OHP投影機　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const BODY = M("3c3a4e 5e5a70 8a849a b6afc0 dcd6e0 f6f2f4", TX.speck);
  const DARK = M("0e0e18 1e1e2c 34344a 50526c 787c98", TX.soft, 1);
  const METAL = M("2e3248 596080 8c95b0 c2cadc f4f8ff", TX.brush, 1);
  const PLATE = M("9ccbe0 c8eaf4 e8fbff ffffff fffff0", TX.flat);
  const LENS = M("10183a 1e3a78 3a74c0 7cc4ee e0fbff", TX.flat, 1);

  const base = layer(() => {
    part(() => { for (const x of [30, 120]) cap(x, 143, x + 8, 143, 5, 5, DARK); });
    part(() => { poly([[20, 108], [126, 108], [130, 141], [18, 141]], BODY, "v", 0.02); });
    part(() => { poly([[126, 108], [146, 92], [148, 122], [130, 141]], BODY, "h", -0.24); });
    part(() => { poly([[20, 108], [42, 90], [146, 90], [146, 92], [126, 108]], BODY, "v", 0.16); });
    for (let x = 30; x < 70; x += 5) { line(x, 117, x, 131, "3c3a4e", 2); line(x + 2, 118, x + 2, 131, "dcd6e0", 1); }
    for (let k = 0; k < 5; k++) line(133, 110 + k * 5, 144, 100 + k * 5, "3c3a4e", 2);
    part(() => { ell(92, 124, 8, 8, DARK); line(92, 124, 96, 119, "f4f8ff", 2); });
    part(() => { rect(108, 119, 12, 8, "b41c28"); rect(109, 120, 5, 3, "ff8a7a"); });
    rect(78, 134, 34, 2, "5e5a70");
    part(() => { poly([[30, 107], [48, 93], [128, 93], [112, 107]], DARK, "v", 0.14); }, { line: "0e0e18" });
  });
  const post = layer(() => {
    part(() => { cap(137, 98, 137, 28, 4, 4, METAL); ell(137, 98, 8, 4, DARK); });
    part(() => { cap(137, 70, 146, 70, 2.4, 2.4, METAL); ell(147, 70, 5, 6, DARK); });
  });
  const head = layer(() => {
    part(() => { cap(136, 46, 96, 48, 5, 4.5, DARK); });
    // 斜めの鏡
    part(() => { poly([[62, 24], [96, 16], [102, 20], [70, 40]], DARK, "d", 0.1); poly([[67, 25], [94, 19], [96, 21], [71, 36]], LENS, "d", 0.14); line(72, 31, 88, 22, "e0fbff", 2); });
    part(() => { cap(96, 20, 101, 42, 2.6, 3, METAL); cap(70, 39, 76, 46, 2.2, 2.6, METAL); });
    part(() => { poly([[68, 43], [104, 43], [102, 56], [72, 56]], BODY, "h", 0.02); line(70, 46, 102, 46, "f6f2f4", 1); });
    part(() => { ell(87, 57, 14, 5, METAL); ell(87, 58, 10, 3.2, LENS); dot(82, 57, "ffffff"); dot(83, 57, "ffffff"); });
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU, lamp = 0.5 + 0.5 * Math.sin(th);
    begin();
    // 投影光：鏡から左上へ抜ける帯
    const beam = [[62, 26], [70, 38], [14, 66], [12, 12]];
    area(12, 10, 72, 68, (x, y) => {
      if (!inPoly(beam, x, y)) return 0;
      const d = 68 - x, a = Math.atan2(y - 32, d || 1);
      const ray = Math.sin(a * 17 + 1.4) + Math.sin(a * 7 - th) * 0.5;
      const run = ((d - f * 2) % 24 + 24) % 24;
      const density = 16 - d * 0.19 + ray * 4 + lamp * 2;
      if (B4[(y & 3) * 4 + (x & 3)] >= density) return 0;
      return C(run < 4 ? "f5b82e" : d < 24 ? "ffd95a" : "f2cd6a");
    });
    curve([[62, 25], [36, 19], [12, 12]], "e0a83c", 1);
    curve([[70, 39], [42, 52], [14, 66]], "e0a83c", 1);
    blit(base);
    // 光るガラス台と透明シート
    part(() => {
      poly([[37, 105], [52, 95], [120, 95], [107, 105]], PLATE, "d", lamp * 0.2 - 0.06);
    }, { line: "2e3248", shadow: false });
    part(() => {
      poly([[47, 103], [58, 96], [104, 96], [94, 103]], M("d8f2ee f4fffc ffffff", TX.flat), "d");
      line(60, 98, 74, 98, "e0405a", 1); line(58, 100, 66, 100, "3a74c0", 1); line(70, 101, 86, 101, "3a74c0", 1);
      line(80, 99, 80, 97, "2a9c6a", 2); line(85, 99, 85, 96, "2a9c6a", 2); line(90, 99, 90, 98, "2a9c6a", 2);
    }, { line: "7ca8bc", shadow: false });
    // 台の上に立つ光の柱
    for (let x = 56; x <= 104; x += 8) {
      const u = ((f * 2 + x * 3) % 48) / 48, y = 93 - u * 28, xx = x + (87 - x) * u * 0.55;
      if (u < 0.85) { line(xx, y, xx + (87 - x) * 0.05, y - 5, "f5b82e", 1); dot(xx, y + 1, "fff1a8"); }
    }
    for (let y = 93; y > 61; y -= 4) {
      const u = (93 - y) / 34;
      dot(46 + 30 * u, y, "f2c04a"); dot(116 - 18 * u, y, "f2c04a");
    }
    blit(post);
    blit(head);
    twinkle(f, 5, 79, 27, 6);
    twinkle(f, 29, 50, 97, 5);
    return end();
  };
})();
return overhead_projector_ohp_hi;
},
function(){
const lorenz_butterfly_attractor_hi = (() => {
  // ローレンツ蝶の軌道模型　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const WOOD = M("24100c 45201a 6c3424 965032 c07844", TX.wood, 1);
  const BRASS = M("4a2e0a 82580e bc8a20 eabc46 fff0a4", TX.soft, 1);
  const RAMP = ["101a6a", "1c2e96", "2650c0", "2e78d8", "3ea4e8", "66ccf4", "a8ecff"].map(C);
  const O = [82, 101];
  // 中心点を必ず通る、左右の渦を順にたどる閉じた軌道
  function orbit(u) {
    u = ((u % 1) + 1) % 1;
    const left = u < 0.5, s = (left ? u : u - 0.5) * 6, side = left ? -1 : 1;
    const R = 0.72 + 0.28 * Math.cos(TAU * s / 3);
    const a = s * TAU;
    const len = 42 * R, wide = 30 * R * R + 6;
    const ax = side * 0.83, ay = -0.56;
    const along = len * (1 - Math.cos(a)), across = wide * Math.sin(a) * side;
    return [O[0] + ax * along - ay * across, O[1] + ay * along + ax * across, Math.sin(a) * side, s];
  }
  const track = [];
  for (let i = 0; i < 1440; i++) track.push(orbit(i / 1440));

  const stand = layer(() => {
    part(() => { ell(82, 139, 34, 10, WOOD); });
    part(() => { poly([[48, 139], [116, 139], [113, 145], [100, 149], [64, 149], [51, 145]], WOOD, "v", -0.06); line(52, 143, 112, 143, "bc8a20", 1); });
    part(() => { ell(82, 137, 24, 6, WOOD); }, { line: "24100c" });
    part(() => { cap(82, 104, 82, 135, 2.2, 3, BRASS); ell(82, 135, 7, 3, BRASS); ell(82, 119, 4.4, 2.6, BRASS); });
    part(() => { rect(72, 143, 20, 5, "bc8a20"); rect(73, 144, 18, 1, "fff0a4"); for (let x = 75; x < 90; x += 4) rect(x, 146, 2, 1, "4a2e0a"); });
  });
  const trail = layer(() => {
    // 奥の線から先に描いて前後関係を出す
    const order = track.map((p, i) => i).sort((a, b) => track[a][2] - track[b][2]);
    for (const i of order) {
      const [x, y, z] = track[i];
      const k = Math.max(0, Math.min(6, Math.floor((z + 1) * 2.6 + 0.6 * Math.sin(i / 1440 * TAU * 6))));
      const r = z > 0.3 ? 3 : 2;
      rect(Math.round(x - r / 2), Math.round(y - r / 2), r, r, RAMP[k]);
    }
  }, { line: "0c1040", shadow: false });

  return function(frame = 0) {
    const f = frame % 48;
    begin();
    blit(stand);
    blit(trail);
    for (const [off, col, hot] of [[0.04, "ffb020", "fff8c0"], [0.54, "ff8a18", "ffe880"]]) {
      const u = off + f / 48;
      for (let k = 70; k > 0; k -= 2) {
        const [x, y] = orbit(u - k / 1440);
        const s = k > 46 ? 1 : k > 22 ? 2 : 3;
        rect(Math.round(x - s / 2), Math.round(y - s / 2), s, s, k > 40 ? "e07a14" : col);
      }
      const [x, y] = orbit(u);
      part(() => { ell(x, y, 4.6, 4.6, BRASS); ell(x - 0.6, y - 0.6, 2.4, 2.4, hot); }, { line: "7a3c06", shadow: false });
      glint(x - 1, y - 1, 4 + (f % 8 < 4 ? 2 : 1), "ffe27a");
    }
    part(() => { ell(O[0], O[1] + 3, 4, 3, BRASS); }, { shadow: false });
    twinkle(f, 10, 26, 46, 4, "a8ecff");
    twinkle(f, 34, 138, 38, 4, "a8ecff");
    return end();
  };
})();
return lorenz_butterfly_attractor_hi;
},
function(){
const railroad_water_crane_hi = (() => {
  // 蒸気機関車の給水柱　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function tube(pts, r0, r1, m, n) {
    const p = spline(pts, n || 5), last = p.length - 1, seen = [], flat = typeof m === "string" ? C(m) : 0;
    for (let i = 0; i < last; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * i / last + 0.3, rb = r0 + (r1 - r0) * (i + 1) / last + 0.3, R = Math.max(ra, rb);
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 1, Math.max(x0, x0 + dx) + R);
      const ya = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 1, Math.max(y0, y0 + dy) + R);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = ra + (rb - ra) * s, nx = (x - x0 - s * dx) / w, ny = (y - y0 - s * dy) / w, d = nx * nx + ny * ny, k = y * S + x;
          if (d > 1 || d >= near[k]) continue;
          if (near[k] > 1) seen.push(k);
          near[k] = d; nxs[k] = nx; nys[k] = ny;
        }
      }
    }
    for (const k of seen) {
      const x = k % S, y = k / S | 0;
      put(x, y, flat || tone(m, (-0.5 * nxs[k] - 0.6 * nys[k] + 0.62 * Math.sqrt(Math.max(0, 1 - near[k])) + 0.4) / 1.4, x, y));
      near[k] = 2;
    }
  }
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) glint(x, y, Math.round(Math.sin(Math.PI * (t + 0.5) / 10) * (r || 5)), c);
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const GREEN = M("0a221c 123a2c 1c5840 2c7a56 46a072 7ccc9c", TX.speck, 1);
  const IRON = M("101018 24242e 40404c 66666e 96949a", TX.stone, 1);
  const HOSE = M("08080c 17161e 2a2833 45424f 6a6674", TX.grain, 1);
  const BRASS = M("4a2e0a 82580e bc8a20 eabc46 fff0a4", TX.soft, 1);
  const WATER = M("1f62b0 3a90d8 6cc4f0 b8ecff ffffff", TX.flat, 1);
  const STONE = M("4a4452 6c6674 948e98 bcb6bc ded8d8", TX.stone);
  const WOOD = M("24140e 42281a 63402a 8a6040", TX.wood);
  const RUST = M("3a2420 6a4034 9a6850 c8987a f0d0b4", TX.speck, 1);

  const rivet = (x, y) => { rect(x, y, 2, 2, "0a221c"); dot(x, y, "a4e0bc"); };
  const fixed = layer(() => {
    // 線路と砂利
    part(() => { for (let i = 0; i < 110; i++) ell(16 + (i * 37 % 132), 144 + (i * 13 % 7), 3 + i % 2, 2.2, STONE); });
    part(() => { for (const x of [20, 40, 60]) poly([[x, 141], [x + 11, 141], [x + 13, 149], [x - 2, 149]], WOOD, "v", 0.1); });
    part(() => { poly([[14, 136], [78, 136], [78, 139], [14, 139]], RUST, "v", 0.2); poly([[14, 139], [78, 139], [78, 142], [14, 142]], RUST, "v", -0.3); });
    part(() => { poly([[92, 138], [132, 138], [136, 148], [88, 148]], STONE, "v", 0.08); });
    part(() => { ell(112, 136, 19, 6, GREEN); for (const x of [97, 106, 118, 127]) { ell(x, 136 + (x > 100 && x < 124 ? 3 : 1), 2.4, 2, BRASS); } });
    part(() => { cap(112, 132, 112, 52, 10, 8.5, GREEN); });
    for (const [y, r] of [[126, 12.5], [96, 11], [58, 11]]) part(() => {
      cap(112 - r + 3, y, 112 + r - 3, y, 3.4, 3.4, GREEN);
      for (let x = -r + 4; x < r - 3; x += 5) rivet(112 + x, y - 1);
    });
    // 中段の開閉ハンドル
    part(() => { cap(116, 108, 134, 108, 3, 3, IRON); });
    part(() => {
      area(122, 95, 148, 121, (x, y) => {
        const d = Math.hypot(x - 135, y - 108);
        if (d > 12.4 || d < 8.4) return 0;
        return tone(BRASS, 0.7 - (x - 135 + y - 108) * 0.022 + (d < 9.6 ? -0.2 : 0), x, y);
      });
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; line(135, 108, 135 + Math.cos(a) * 9, 108 + Math.sin(a) * 9, "bc8a20", 2); }
      ell(135, 108, 3.4, 3.4, BRASS);
    });
    part(() => { ell(112, 50, 11, 7, GREEN); cap(112, 45, 112, 35, 4, 2, GREEN); ell(112, 29, 5, 6, BRASS); cap(112, 24, 112, 19, 1.6, 0.6, BRASS); });
  });
  const arm = layer(() => {
    part(() => { line(112, 32, 42, 52, "24242e", 3); line(112, 31, 42, 51, "96949a", 1); });
    part(() => { tube([[112, 60], [80, 60], [52, 60], [40, 63], [35, 72], [35, 80]], 7, 6.4, GREEN, 8); });
    part(() => { tube([[108, 82], [92, 76], [80, 64]], 2.4, 2.4, GREEN); });
    for (const x of [98, 68, 46]) part(() => { cap(x, 54, x, 67, 2.6, 2.6, GREEN); rivet(x - 1, 56); rivet(x - 1, 63); });
    part(() => { ell(42, 52, 3.4, 3.4, BRASS); ell(105, 60, 6, 8, GREEN); rivet(103, 56); rivet(103, 63); });
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU, sway = Math.round(Math.sin(th) * 3);
    begin();
    blit(fixed);
    blit(arm);
    part(() => {
      tube([[35, 80], [35 + sway * 0.3, 92], [34 + sway * 0.7, 104], [34 + sway, 112]], 6.4, 7, HOSE, 8);
      for (let y = 86; y < 108; y += 5) {
        const x = 35 + sway * (y - 80) / 32;
        line(x - 6, y, x, y + 2, "08080c", 1); line(x, y + 2, x + 6, y, "08080c", 1); line(x - 5, y + 1, x - 2, y + 2, "96949a", 1);
      }
    });
    part(() => { cap(29, 82, 41, 82, 3, 3, BRASS); cap(28 + sway, 112, 40 + sway, 112, 3.4, 3.4, BRASS); ell(34 + sway, 115, 5, 2, "08080c"); });
    // 水たまりと滴
    const hitAt = 134;
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 16;
      if (u < 1) {
        const y = 118 + u * u * (hitAt - 118);
        part(() => { ell(34 + sway, y, 2.6, 3, WATER); poly([[32 + sway, y - 1], [34 + sway, y - 7], [36 + sway, y - 1]], WATER, "h"); dot(33 + sway, y - 1, "ffffff"); }, { line: "14467c", shadow: false });
      } else if (u < 2) {
        const v = u - 1;
        for (const s of [-1, 1]) {
          rect(Math.round(34 + s * (4 + v * 11)), Math.round(hitAt - Math.sin(v * Math.PI) * 9), 2, 2, "3a90d8");
          rect(Math.round(34 + s * (2 + v * 6)), Math.round(hitAt - 1 - Math.sin(v * Math.PI) * 13), 1, 2, "6cc4f0");
        }
      }
    }
    part(() => {
      ell(35, 136, 15, 2.6, WATER);
      const r = ((f % 16) / 16) * 12;
      for (let k = -1; k <= 1; k += 2) rect(Math.round(35 + k * r), 136, 3, 1, "ffffff");
    }, { line: "1f62b0", shadow: false });
    twinkle(f, 12, 108, 27, 4);
    twinkle(f, 36, 129, 100, 5);
    return end();
  };
})();
return railroad_water_crane_hi;
},
function(){
const cinder_cone_rim_hi = (() => {
  // 黒い火山礫のスコリア丘　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const ASH = M("121018 221e28 34303a 4c4650 6a6268 928a8c", TX.stone);
  const RUSTY = M("1e1214 3a1e1c 5a3026 7c4634 a06446 c08a66", TX.stone);
  const PIT = M("0a070c 1c1216 3a201e 5c3428", TX.stone);
  const LEAF = M("1c3a1c 30582a 4c7c36 7ca44c", TX.grain);
  const L = [58, 58], R = [106, 56];
  // 斜面の左右の端
  const edgeX = (y, side) => {
    const v = Math.max(0, Math.min(1, (y - 58) / 80)), k = Math.pow(v, 1.14);
    return side < 0 ? L[0] - 46 * k : R[0] + 46 * k;
  };
  const cone = layer(() => {
    part(() => {
      area(8, 46, 156, 146, (x, y) => {
        const topY = 57 + Math.sin(x * 0.21) * 1.4 + (noise(x * 0.3, 1) - 0.5) * 4;
        const baseY = 136 + 9 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 72) ** 2));
        if (y < topY || y > baseY) return 0;
        const a = edgeX(y, -1) - noise(y * 0.4, 3) * 3, b = edgeX(y, 1) + noise(y * 0.4, 9) * 3;
        if (x < a || x > b) return 0;
        const u = (x - a) / (b - a) * 2 - 1;
        const gully = noise(u * 9 + noise(y * 0.08, u) * 1.5, y * 0.025);
        let t = 0.56 - u * 0.36 + (gully - 0.5) * 0.55 - (y - 58) * 0.0012;
        if (y - topY < 2) t += 0.28;
        const red = noise(x * 0.055 + 7, y * 0.085) + Math.max(0, 0.34 - (y - 58) * 0.008);
        return tone(red > 0.62 ? RUSTY : ASH, t, x, y);
      });
    });
    // 浅くくぼんだ火口
    part(() => {
      area(56, 46, 108, 68, (x, y) => {
        const d = Math.hypot((x - 82) / 25, (y - 57) / 8.5);
        if (d > 1) return 0;
        const inner = Math.hypot((x - 82) / 19, (y - 59) / 5.6);
        if (inner < 1) return tone(PIT, 0.25 + (y - 55) * 0.05 + (x - 82) * 0.012, x, y);
        return tone(RUSTY, 0.68 - (x - 82) * 0.012 + (y > 60 ? 0.1 : -0.08), x, y);
      });
    }, { line: "121018" });
    // 大小の礫
    for (let i = 0; i < 190; i++) {
      const v = Math.sqrt(hash(i, 3)), y = 68 + v * 72, a = edgeX(y, -1) + 4, b = edgeX(y, 1) - 4;
      const x = a + hash(i, 7) * (b - a), r = 1 + hash(i, 11) * (1 + v * 2);
      const m = hash(i, 5) > 0.76 ? RUSTY : ASH, lit = 1 - (x - a) / (b - a);
      ell(x + 1, y + 1, r, r * 0.75, "121018");
      ell(x, y, r, r * 0.75, M(m === ASH ? (lit > 0.45 ? "34303a 6a6268 a8a0a0" : "16121c 34303a 5a5460") : (lit > 0.45 ? "5a3026 a06446 d4a078" : "2a1618 5a3026 7c4634"), TX.flat));
    }
    for (let i = 0; i < 34; i++) {
      const x = 14 + hash(i, 21) * 136, y = 140 + hash(i, 23) * 8 - Math.abs(x - 82) * 0.04;
      part(() => ell(x, y, 2.4 + hash(i, 25) * 3, 1.8 + hash(i, 27) * 2, ASH), { shadow: false });
    }
    // 麓の草むら
    for (const [x, y] of [[27, 141], [134, 143], [46, 148]]) part(() => {
      for (let k = -4; k <= 4; k++) {
        const h = 10 - Math.abs(k) * 1.4 + (k & 1) * 2;
        cap(x + k * 1.6, y, x + k * 3, y - h, 1.6, 0.4, LEAF);
      }
    });
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    blit(cone);
    // 火口から立つ淡い陽炎
    [[70, 34, 0], [84, 42, 2.1], [97, 30, 4.2]].forEach(([x0, h, o], n) => {
      for (let k = 0; k < h; k++) {
        const u = k / h, flow = ((k - f + n * 9) % 24 + 24) % 24;
        if (flow > 18) continue;
        const x = x0 + Math.sin(k * 0.22 - th * 2 + o) * (1 + u * 4), y = 55 - k;
        const w = Math.max(1, Math.round(Math.sin(Math.PI * flow / 18) * 3.4 * (1 - u * 0.5)));
        const a = Math.round(x - w / 2);
        for (let i = 0; i < w; i++) {
          if (u > 0.55 && ((a + i + Math.round(y)) & 1)) continue;
          dot(a + i, y, i === 0 ? "a4a0c4" : i === w - 1 ? "bcb8d8" : "ffffff");
        }
      }
    });
    // 熱で赤く息づく火口底
    const hot = Math.sin(th);
    for (const [x, y] of [[76, 60], [85, 62], [91, 59]]) {
      rect(x, y, 3, 1, hot > 0 ? "f06a24" : "a83818");
      if (hot > 0.6) dot(x + 1, y, "ffb050");
    }
    return end();
  };
})();
return cinder_cone_rim_hi;
},
function(){
const bg_lighthouse_spiral_stairs_hi = (() => {
  // 灯台内の螺旋階段　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N), pool = [];
  const hexes = {};
  let G = scene, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h, 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, l = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, g + ((b >> 8 & 255) - g) * t | 0, l + ((b >> 16 & 255) - l) * t | 0);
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
  // 質感：明るさ(0〜1)への増減
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    grain: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + (hash(x, y) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.18 : hash(x, y) < 0.06 ? -0.18 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; return (w % 2.3 < 0.45 ? -0.14 : 0.02) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.12; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? -0.06 : 0.05) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.75 + y * 0.28, y * 0.22) - 0.5) * 0.36 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 1.3, y * 0.06) - 0.5) * 0.14,
    gloss: (x, y) => { const w = noise(x * 0.05 + 3, y * 0.16); return w > 0.64 ? (w - 0.64) * 0.6 : 0; },
    flat: () => 0
  };
  // 多段階の色階調
  function M(list, tex, shine) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 4 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); r[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r, tex: tex || TX.soft, sh: shine || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 1));
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    G[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  // 球面陰影の楕円（左上から光）
  function ell(cx, cy, rx, ry, m, a) {
    const flat = typeof m === "string" ? C(m) : 0, ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.5 && d > 0.74) t += 0.12;
      if (m.sh) { const h = -0.38 * nx - 0.46 * ny + 0.8 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.sh; }
      return tone(m, t, x, y);
    });
  }
  // 円柱陰影の太線
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? C(m) : 0, R = Math.max(r0, r1) + 0.5, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      return tone(m, (-0.5 * nx - 0.6 * ny + 0.62 * nz + 0.4) / 1.4, x, y);
    });
  }
  function spline(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (n || 8); s++) {
        const t = s / (n || 8), t2 = t * t, t3 = t2 * t, q = [];
        for (let k = 0; k < 2; k++) q.push(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3));
        out.push(q);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管（太さr0→r1）。画素ごとに最も近い芯を選んで円柱陰影
  const near = new Float32Array(N).fill(2), nxs = new Float32Array(N), nys = new Float32Array(N);
  function tube(pts, r0, r1, m, n) {
    const p = spline(pts, n || 5), last = p.length - 1, seen = [], flat = typeof m === "string" ? C(m) : 0;
    for (let i = 0; i < last; i++) {
      const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const ra = r0 + (r1 - r0) * i / last + 0.3, rb = r0 + (r1 - r0) * (i + 1) / last + 0.3, R = Math.max(ra, rb);
      const xa = Math.max(0, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 1, Math.max(x0, x0 + dx) + R);
      const ya = Math.max(0, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 1, Math.max(y0, y0 + dy) + R);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const w = ra + (rb - ra) * s, nx = (x - x0 - s * dx) / w, ny = (y - y0 - s * dy) / w, d = nx * nx + ny * ny, k = y * S + x;
          if (d > 1 || d >= near[k]) continue;
          if (near[k] > 1) seen.push(k);
          near[k] = d; nxs[k] = nx; nys[k] = ny;
        }
      }
    }
    for (const k of seen) {
      const x = k % S, y = k / S | 0;
      put(x, y, flat || tone(m, (-0.5 * nxs[k] - 0.6 * nys[k] + 0.62 * Math.sqrt(Math.max(0, 1 - near[k])) + 0.4) / 1.4, x, y));
      near[k] = 2;
    }
  }
  function inPoly(p, x, y) {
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
    return [a, b, c, d];
  }
  // 面取り付き多角形。mode: "h"=横に丸み "v"=上から下 既定=斜め
  function poly(p, m, mode, bias) {
    const flat = typeof m === "string" ? C(m) : 0, [a, b, c, d] = bounds(p);
    area(a, b, c, d, (x, y) => {
      if (!inPoly(p, x + 0.01, y + 0.02)) return 0;
      if (flat) return flat;
      const u = (x - a) / (c - a || 1), v = (y - b) / (d - b || 1);
      let t = mode === "h" ? 0.92 - Math.abs(u - 0.32) * 1.05 : mode === "v" ? 0.82 - v * 0.62 : 0.86 - u * 0.34 - v * 0.42;
      if (!inPoly(p, x - 1.2, y - 1.4)) t += 0.22;
      else if (!inPoly(p, x + 1.4, y + 1.7)) t -= 0.2;
      return tone(m, t + (bias || 0), x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, col = C(c), h = (k - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function rect(x, y, w, h, c) { const col = C(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, col); }

  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 8 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.25 | 0); }
  // 部品を描いて輪郭線と落ち影を付けた形にまとめる
  function layer(fn, opt) {
    const o = opt || {}, prev = G, keep = [bx0, by0, bx1, by1];
    const spare = pool.pop() || new Uint32Array(N);
    G = spare; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [], sh = [];
    const line0 = o.line === undefined ? null : o.line ? C(o.line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x, c = spare[i];
        if (c) { idx.push(i); col.push(c); continue; }
        const n = spare[i - S] || spare[i - 1] || spare[i + 1] || spare[i + S];
        if (n && line0 !== 0) { oi.push(i); oc.push(line0 === null ? ink(n) : line0); }
        else if (o.shadow !== false && (spare[i - S * 3 - 1] || spare[i - S * 2 - 1])) sh.push(i);
      }
    }
    spare.fill(0); pool.push(spare);
    const bx = bx0 - 1, by = by0 - 1, ex = bx1 + 1, ey = by1 + 1;
    G = prev; [bx0, by0, bx1, by1] = keep;
    return { idx, col, oi, oc, sh, box: [bx, by, ex, ey] };
  }
  function blit(L, dx, dy) {
    const mx = Math.round(dx || 0), my = Math.round(dy || 0), d = my * S + mx;
    if (L.idx.length) { bx0 = Math.min(bx0, L.box[0] + mx); by0 = Math.min(by0, L.box[1] + my); bx1 = Math.max(bx1, L.box[2] + mx); by1 = Math.max(by1, L.box[3] + my); }
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = G[j]; if (c) G[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.oi.length; i++) { const j = L.oi[i] + d; if (j >= 0 && j < N) G[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j >= 0 && j < N) G[j] = L.col[i]; }
  }
  function part(fn, opt) { blit(layer(fn, opt), 0, 0); }
  const memo = new Map();
  function keep(key, fn, opt) {
    let L = memo.get(key);
    if (!L) memo.set(key, L = layer(fn, opt));
    return L;
  }
  // 十字のきらめき
  function glint(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const col = C(c || "ffe58a"), white = C("ffffff"), rim = C("b0762c");
    for (let k = 1; k <= r; k++) {
      const q = k > r * 0.6 ? col : white;
      put(x + k, y, q); put(x - k, y, q); put(x, y + k, q); put(x, y - k, q);
    }
    put(x + r + 1, y, rim); put(x - r - 1, y, rim); put(x, y + r + 1, rim); put(x, y - r - 1, rim);
    put(x, y, white);
    if (r > 2) { put(x + 1, y + 1, col); put(x - 1, y - 1, col); put(x + 1, y - 1, col); put(x - 1, y + 1, col); }
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const WALL = M("5e566e 847a8c aea2a8 d4cac2 ece6da fdf9ee", TX.grain);
  const SUN = M("d8a860 f0cc80 ffe6a4 fff6cc ffffee", TX.grain);
  const RED = M("3a0a14 6a1018 a01e20 d0382c ee6a48 ffa47c", TX.soft, 1);
  const SEA = M("0c3a78 14589c 2080bc 3eaad0 7ed4e0", TX.flat);
  const SKY = M("4a9ce0 78bcee aad8f6 daf2fc", TX.flat);
  const STONE = M("40384c 605668 867c86 ada2a0 d0c6b8", TX.stone);
  const OAK = M("3a2014 603620 8a5430 b47c48", TX.wood);
  const WX = 49, WY = 57, WR = 19;
  const X0 = 16, X1 = 148;
  const inScene = (x, y) => x >= X0 && x <= X1 && y <= 150 && y >= 14 && (y >= 52 || Math.hypot((x - 82) / 66, (y - 52) / 38) <= 1);
  const BEAM = [[35, 46], [62, 40], [142, 124], [96, 146]];

  function step(a) {
    // 中心柱を回る一段
    const cx = 108, y = 133 - a * 9.4, th = a * 0.62 + 2.5;
    const at = d => [cx + Math.cos(th + d) * 36, y + Math.sin(th + d) * 14];
    const [ex, ey] = at(0);
    return { cx, y, ex, ey, at, z: Math.sin(th) };
  }
  const room = layer(() => {
    area(X0, 14, X1, 150, (x, y) => {
      if (!inScene(x, y)) return 0;
      const u = (x - 82) / 66;
      let t = 0.86 - u * u * 0.42 - u * 0.12 - Math.max(0, y - 100) * 0.0022;
      const row = Math.floor(y / 11), bx = x + (row & 1) * 12 + u * u * u * 14;
      const joint = y % 11 === 0 || ((Math.round(bx) % 25) + 25) % 25 === 0;
      if (joint) t -= 0.11;
      else if (y % 11 === 1) t += 0.06;
      if (inPoly(BEAM, x, y)) return tone(SUN, t - 0.06 + (joint ? -0.06 : 0), x, y);
      return tone(WALL, t, x, y);
    });
    // 床
    area(X0, 135, X1, 150, (x, y) => {
      const top = 137 + Math.pow((x - 82) / 66, 2) * -5;
      if (y < top) return 0;
      let t = 0.55 - (x - 82) * 0.002 - (y - top) * 0.008;
      const k = Math.round((x - 82) / (1 + (y - 120) * 0.035));
      if (((k % 14) + 14) % 14 === 0 || y === Math.round(top)) t -= 0.3;
      return tone(STONE, t + (inPoly(BEAM, x, y) ? 0.3 : 0), x, y);
    });
    // 丸窓のくぼみ
    part(() => {
      ell(WX, WY, WR + 8, WR + 8, STONE);
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; line(WX + Math.cos(a) * (WR + 3), WY + Math.sin(a) * (WR + 3), WX + Math.cos(a) * (WR + 8), WY + Math.sin(a) * (WR + 8), "605668", 1); }
    }, { line: "40384c" });
    part(() => { ell(WX, WY, WR + 3, WR + 3, OAK); }, { line: "3a2014", shadow: false });
  });
  const column = layer(() => {
    part(() => { cap(108, 22, 108, 142, 5, 5, RED); ell(108, 22, 7, 4, RED); ell(108, 143, 9, 4, RED); });
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    // 壁と階段は動かないので一度だけ組み立てる
    blit(keep("tower", stairs, { line: "", shadow: false }));
    // 窓の外の海と空
    area(WX - WR, WY - WR, WX + WR, WY + WR, (x, y) => {
      if (Math.hypot(x - WX, y - WY) > WR) return 0;
      const hz = WY + 3;
      if (y < hz) {
        const cl = (x - f * 38 / 48 + 76) % 38;
        if (Math.hypot((cl - 14) / 8, (y - WY + 8) / 3) < 1 || Math.hypot((cl - 19) / 6, (y - WY + 10) / 3.4) < 1) return C(y > WY - 8 ? "d8ecfa" : "ffffff");
        return tone(SKY, 0.1 + (y - WY + WR) / 22 * 0.9, x, y);
      }
      if (y === hz) return C("e4fbff");
      const w = Math.sin(x * 0.5 + th * 2 + (y - hz) * 1.7) + Math.sin(x * 0.23 - th + y);
      return tone(SEA, 0.08 + (y - hz) / 18 * 0.55 + (w > 1.1 ? 0.45 : w < -1.2 ? -0.1 : 0), x, y);
    });
    rect(WX - 1, WY - WR, 2, WR * 2 + 1, "8a5430");
    rect(WX - WR, WY + 1, WR * 2 + 1, 2, "8a5430");
    rect(WX - 1, WY - WR, 1, WR * 2, "b47c48");
    // 光の中を舞う塵
    dust(f, th);
    return end();
  };
  function stairs() {
    blit(room);
    // 奥の段→中心柱→手前の段の順に重ねる
    const steps = [];
    for (let a = 0; a < 11; a++) steps.push(step(a));
    const drawStep = s => part(() => {
      const a = s.at(-0.27), b = s.at(0), c = s.at(0.27), o = [s.cx, s.y];
      const low = p => [p[0], p[1] + 4];
      poly([a, b, c, low(c), low(b), low(a)], RED, "v", -0.22);
      poly([o, a, low(a), low(o)], RED, "v", -0.1);
      poly([o, c, low(c), low(o)], RED, "v", -0.3);
      poly([o, a, b, c], RED, "d", 0.18);
      path([a, b, c], "ffa47c", 1);
      line((o[0] + b[0]) / 2, (o[1] + b[1]) / 2, b[0] - (b[0] - o[0]) * 0.14, b[1] - (b[1] - o[1]) * 0.14, "ee6a48", 1);
    }, { line: "3a0a14" });
    const post = s => part(() => {
      cap(s.ex, s.ey - 2, s.ex, s.ey - 19, 1.1, 1.1, RED);
      ell(s.ex, s.ey - 19, 2, 2, RED);
    }, { line: "3a0a14", shadow: false });
    const rail = front => {
      const pts = [];
      for (let a = 0; a <= 10.01; a += 0.25) {
        const s = step(a);
        if ((s.z >= 0) === front) pts.push([s.ex, s.ey - 19]);
        else if (pts.length > 1) { part(() => tube(pts.slice(), 1.8, 1.8, RED, 2), { line: "3a0a14", shadow: false }); pts.length = 0; }
        else pts.length = 0;
      }
      if (pts.length > 1) part(() => tube(pts, 1.8, 1.8, RED, 2), { line: "3a0a14", shadow: false });
    };
    for (const s of steps.filter(s => s.z < 0).reverse()) { drawStep(s); post(s); }
    rail(false);
    blit(column);
    for (const s of steps.filter(s => s.z >= 0).reverse()) { drawStep(s); post(s); }
    rail(true);
  }
  function dust(f, th) {
    for (let i = 0; i < 24; i++) {
      const u = (hash(i, 1) + f / 48 * (i % 3 === 0 ? -1 : 1) + 1) % 1, v = hash(i, 2);
      const x = 48 + u * 66 + v * 20 - 6 + Math.sin(th + i) * 2, y = 44 + u * 90 + Math.cos(th * 2 + i) * 2 - v * 6;
      if (!inScene(x + 3, y + 3) || !inScene(x - 3, y - 3)) continue;
      const tw = (f + i * 7) % 24;
      if (tw < 8 && i % 3 === 0) glint(x, y, tw < 4 ? 2 : 1, "ffd860");
      else { rect(Math.round(x), Math.round(y), 2, 2, "fffbe0"); dot(x + 1, y + 1, "e8a840"); }
    }
  }
})();
return bg_lighthouse_spiral_stairs_hi;
}
]);
