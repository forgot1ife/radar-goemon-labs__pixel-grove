window.pixelBatch("7541-hi",[
function(){
const animal_viscacha_nap_hi = (() => {
  // まどろむビスカッチャ　12fps・48コマ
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

  const FUR = M("2e2424 4a3c38 6c5a50 8e7a6a ae9a86 d0bca4", TX.fur);
  const BELLY = M("8a745e b09c82 d2c0a2 ece0c4 fcf4de", TX.fur);
  const DARK = M("140e10 2a1e20 463234 66484a", TX.fur);
  const EARIN = M("6a3a40 965458 bc7a78 daa29a", TX.soft);
  const ROCK = M("2a2638 443e52 625a6e 847a8a a89ea6 cec4c2", TX.stone);
  const MOSS = M("283c1c 3e5c28 5c8032 86a844 b0cc64", TX.grain);

  // 毛先を流れに沿って重ねる
  function tufts(cx, cy, rx, ry, n, len, light, dark, seed) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + seed, r = Math.sqrt((i + 0.5) / n) * 0.96;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.8 + 0.35, dy = Math.sin(a) * r * 0.7 + 0.45, d = Math.hypot(dx, dy) || 1;
      const lit = Math.cos(a) * r * 0.55 + Math.sin(a) * r * 0.85 < -0.05;
      line(x, y, x + dx / d * len, y + dy / d * len, lit ? light : dark, 1);
    }
  }
  const rock = layer(() => {
    part(() => { poly([[126, 62], [146, 70], [152, 104], [149, 140], [118, 142]], ROCK, "h", -0.1); });
    part(() => { poly([[12, 134], [26, 121], [54, 118], [96, 121], [134, 116], [151, 128], [149, 144], [122, 151], [62, 150], [24, 148]], ROCK, "v", 0.1); });
    path([[40, 122], [46, 132], [43, 140], [50, 148]], "2a2638", 2);
    path([[104, 122], [110, 134], [122, 138], [124, 148]], "2a2638", 1);
    path([[136, 78], [142, 92], [136, 104]], "2a2638", 1);
    for (const [x, y, n] of [[24, 126, 9], [142, 126, 7], [147, 76, 5]]) part(() => { for (let k = 0; k < n; k++) ell(x + (k % 4) * 4 - 6, y + (k % 3) * 2, 3.6, 2.6, MOSS); });
  });
  const tail = layer(() => {
    const pts = [[108, 112], [130, 116], [145, 100], [143, 80], [128, 72], [117, 80], [119, 92], [129, 92]];
    tube(pts, 9, 4, DARK, 10);
    const p = spline(pts, 10);
    for (let i = 2; i < p.length - 2; i += 2) {
      const [x, y] = p[i], [a, b] = p[i + 1], d = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / d, ny = (a - x) / d;
      for (const s of [-1, 1]) line(x + nx * s * 4, y + ny * s * 4, x + nx * s * 9 + (a - x) / d * 4, y + ny * s * 9 + (b - y) / d * 4, s < 0 ? "8e7a6a" : "463234", 1);
    }
  });
  function ear(x, y, sx, sy, flip) {
    const reach = flip < 0 ? 0.68 : 1, mx = x + flip * 14 * reach, my = y - 14;
    blit(keep(["ear", flip, y, sx, sy].join(), () => {
    part(() => {
      tube([[x, y], [mx, my], [x + flip * 29 * reach, y - 8 + sy], [x + flip * 35 * reach + sx, y + 12 + sy]], 9, 3.4, FUR, 10);
    });
    part(() => { tube([[x + flip * 4, y - 3], [mx + flip, my + 1], [x + flip * 27 * reach, y - 8 + sy], [x + flip * 32 * reach + sx, y + 5 + sy]], 4.6, 1.2, EARIN, 10); }, { line: "4a3c38", shadow: false });
    }, { line: "", shadow: false }));
  }

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    const br = Math.sin(th), sw = Math.round(Math.sin(th - 1) * 3);
    begin();
    blit(rock);
    blit(tail);
    // 息でふくらむ体
    const q = Math.round(br * 2) / 2;
    blit(keep("body" + q, () => {
      ell(88, 98 - q, 37 + q * 1.4, 30 + q * 1.8, FUR);
      tufts(88, 98 - q, 36 + q, 29 + q, 230, 5, "d0bca4", "4a3c38", 0);
    }));
    blit(keep("haunch", () => { ell(105, 112, 20, 16, FUR); tufts(105, 112, 19, 15, 70, 4, "ae9a86", "4a3c38", 2); }));
    blit(keep("hind", () => { ell(116, 125, 14, 5.5, DARK); for (const x of [123, 127]) line(x, 123, x + 1, 127, "140e10", 1); }));
    const hy = Math.round(-br * 1.2 + Math.max(0, Math.sin(th)) * 0.5);
    ear(72, 58 + hy, sw, Math.round(br * 2), 1);
    blit(keep("head", () => {
      ell(56, 84, 27, 24, FUR);
      ell(46, 94, 17, 13, FUR);
      tufts(56, 84, 26, 23, 120, 4, "d0bca4", "6c5a50", 4);
      line(50, 64, 64, 70, "463234", 2);
    }), 0, hy);
    ear(42, 63 + hy, -sw, Math.round(br * 2), -1);
    blit(keep("muzzle", () => { ell(41, 97, 13, 9, BELLY); tufts(41, 97, 12, 8, 30, 3, "fcf4de", "b09c82", 1); }, { line: "", shadow: false }), 0, hy);
    // 眠る目・鼻・口・ひげ
    for (const [x, w] of [[38, 5], [63, 7]]) {
      curve([[x - w, 83 + hy], [x, 87 + hy], [x + w, 82 + hy]], "140e10", 2);
      line(x - w + 1, 86 + hy, x - w - 1, 88 + hy, "140e10", 1);
      curve([[x - w, 79 + hy], [x, 77 + hy], [x + w, 78 + hy]], "d0bca4", 1);
    }
    part(() => { ell(36, 93 + hy, 4.6, 3.2, EARIN); }, { line: "2a1e20", shadow: false });
    dot(34, 92 + hy, "ffd8d0");
    path([[36, 96 + hy], [36, 100 + hy], [32, 102 + hy]], "2a1e20", 1);
    line(36, 100 + hy, 41, 102 + hy, "2a1e20", 1);
    const tw = f > 36 && f < 42 ? -2 : 0;
    for (const [x, y, k] of [[31, 95, 0], [31, 98, 5], [32, 101, 10]]) curve([[x, y + hy], [x - 9, y - 2 + k * 0.5 + hy], [x - 19, y + 1 + k * 0.9 + tw + hy]], "5a4a44", 1);
    for (const [x, y, k] of [[47, 96, 0], [46, 100, 5]]) curve([[x, y + hy], [x + 10, y - 1 + k * 0.4 + hy], [x + 20, y + 3 + k * 0.7 + tw + hy]], "fcf4de", 1);
    blit(keep("paws", () => { for (const x of [56, 72]) { ell(x, 122, 9, 5.5, FUR); line(x - 4, 123, x - 4, 126, "2e2424", 1); line(x, 124, x, 127, "2e2424", 1); } }));
    // ねむりの泡
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const r = 2 + u * 4.5, x = 22 - Math.sin(u * TAU) * 4 + k, y = 74 - u * 52;
      if (u < 0.9) part(() => { area(x - r, y - r, x + r, y + r, (X, Y) => { const d = Math.hypot(X - x, Y - y); return d <= r && d > r - 1.7 ? C("bcd4ff") : 0; }); dot(x - r * 0.35, y - r * 0.35, "ffffff"); }, { line: "5a74b0", shadow: false });
    }
    return end();
  };
})();
return animal_viscacha_nap_hi;
},
function(){
const food_cherry_clafoutis_hi = (() => {
  // さくらんぼのクラフティ　12fps・48コマ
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
  // 立ちのぼる湯気：細くほどける帯
  function steam(x, y, h, f, seed, w) {
    for (let k = 0; k < h; k++) {
      const u = k / h, flow = ((k - f * h / 48 * 2 + seed * 17) % (h / 2) + h / 2) % (h / 2) / (h / 2);
      if (flow > 0.86) continue;
      const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * (2 + u * 4);
      const r = (w || 3) * Math.sin(Math.PI * flow / 0.86) * (1 - u * 0.45);
      if (r < 0.6) continue;
      const yy = Math.round(y - k), a = Math.round(sx - r), b = Math.round(sx + r);
      for (let X = a; X <= b; X++) {
        if (u > 0.7 && ((X + yy) & 1)) continue;
        put(X, yy, C(X === a || X === b ? "a9a6c8" : X < sx ? "ffffff" : "dfe3f6"));
      }
    }
  }
  function begin() { G = scene; scene.fill(0); }
  function end() { screen.set(scene); ctx.putImageData(img, 0, 0); return canvas; }

  const DISH = M("6c6c94 9c9cbc c8cade eaecf4 ffffff", TX.soft, 1);
  const BAKE = M("7a3408 a8560e cc7c18 eaa62a fac84a ffe488 fff6bc", TX.speck);
  const CHERRY = M("240210 48061c 7a0c28 b01834 da3444 ff7a74", TX.soft, 1);
  const STEM = M("38240c 5c4414 82682a a89448", TX.flat);
  const cx = 82, cy = 92;
  const wave = a => 1 + Math.cos(a * 22) * 0.028;

  const tart = layer(() => {
    part(() => {
      // 波打つ側面
      area(12, 92, 152, 140, (x, y) => {
        const u = (x - cx) / 68;
        if (Math.abs(u) > 1) return 0;
        const a = Math.acos(u), top = cy + Math.sin(a) * 30, bot = top + 20 - Math.abs(u) * 5 + Math.abs(Math.sin(a * 11)) * 3;
        if (y < top - 2 || y > bot) return 0;
        const flute = Math.sin(a * 22);
        let t = 0.6 - u * 0.3 + flute * 0.2 - (y - top) * 0.008;
        if (y > bot - 3) t -= 0.12;
        return tone(DISH, t, x, y);
      });
      curve([[18, 108], [40, 130], [82, 141], [124, 130], [146, 108]], "3a5cb0", 2);
    });
    const rim = (rx, ry, m, mode, bias) => {
      const p = [];
      for (let i = 0; i < 132; i++) { const a = i / 132 * TAU; p.push([cx + Math.cos(a) * rx * wave(a), cy + Math.sin(a) * ry * wave(a)]); }
      poly(p, m, mode, bias);
    };
    part(() => { rim(70, 34, DISH, "d", 0.12); }, { line: "3c3c66" });
    part(() => {
      ell(cx, cy, 61, 27, BAKE);
      area(20, 64, 144, 120, (x, y) => {
        const u = (x - cx) / 60, v = (y - cy) / 26, d = u * u + v * v;
        if (d > 1) return 0;
        const n = noise(x * 0.085, y * 0.13) + noise(x * 0.23, y * 0.3) * 0.4;
        let t = 0.7 - u * 0.1 - v * 0.08 - (n - 0.7) * 0.5;
        if (d > 0.8) t -= (d - 0.8) * 1.5 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.3;
        if (n > 0.96) t -= 0.18;
        return tone(BAKE, t, x, y);
      });
    }, { line: "5a2408" });
    // 埋もれたさくらんぼ
    const fruit = [[60, 76, 10], [88, 72, 10.5], [113, 80, 10], [42, 91, 10], [72, 93, 11.5], [101, 95, 11], [125, 97, 8.5], [57, 107, 9.5], [87, 110, 10]];
    for (const [x, y, r] of fruit) {
      part(() => { ell(x, y + 2.5, r + 1.4, r * 0.62 + 1, M("8a4008 b8660e d88a1c eaa62a", TX.speck)); }, { line: "", shadow: false });
      part(() => {
        area(x - r, y - r, x + r, y + r * 0.6, (X, Y) => {
          const u = (X - x) / r, v = (Y - y) / (r * 0.9), d = u * u + v * v;
          if (d > 1 || Y > y + r * 0.42 - u * u * 2.5) return 0;
          let t = 0.44 - u * 0.24 - v * 0.34 + Math.sqrt(1 - d) * 0.2;
          if (v > 0.1 && u > 0.2 && d > 0.6) t += 0.2;
          return tone(CHERRY, t, X, Y);
        });
        ell(x - r * 0.38, y - r * 0.45, r * 0.2, r * 0.14, "ffc0b8", -0.6);
        dot(x - r * 0.45, y - r * 0.5, "ffffff");
        ell(x + r * 0.15, y - r * 0.62, 1.6, 1, "48061c");
      }, { line: "2c0210" });
    }
    for (const [x, y, ex, ey] of [[88, 63, 102, 48], [60, 68, 50, 56], [101, 86, 112, 70]]) part(() => {
      tube([[x, y], [(x + ex) / 2 - 2, (y + ey) / 2 - 3], [ex, ey]], 1.4, 1.2, STEM);
      ell(ex, ey, 2, 1.6, STEM);
    }, { line: "24160a" });
    // 粉砂糖
    for (let i = 0; i < 150; i++) {
      const a = i * 2.39996, r = Math.sqrt(hash(i, 8)) * 0.9, x = cx + Math.cos(a) * r * 58, y = cy + Math.sin(a) * r * 25;
      dot(x, y, i % 3 ? "fff6dc" : "ffffff");
      if (i % 7 === 0) dot(x + 1, y, "fff6dc");
    }
  });

  return function(frame = 0) {
    const f = frame % 48;
    begin();
    blit(tart);
    steam(48, 66, 46, f, 1, 4);
    steam(80, 56, 44, f, 3, 4.4);
    steam(122, 68, 40, f, 5, 3.6);
    twinkle(f, 0, 76, 100, 5);
    twinkle(f, 14, 118, 90, 4);
    twinkle(f, 28, 38, 96, 5);
    twinkle(f, 37, 94, 76, 4);
    return end();
  };
})();
return food_cherry_clafoutis_hi;
},
function(){
const wooden_train_bridge_arch_hi = (() => {
  // 木の線路とアーチ橋　12fps・48コマ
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

  const PINE = M("6a4020 946030 bc8444 dcaa66 f4cc8c ffe8b8", TX.wood);
  const RED = M("520c14 86141c bc2428 e44034 fa6c4c ffa47c", TX.wood, 1);
  const BLUE = M("0c1a50 163080 2450b4 3c7ada 6aaaf4 b0dcff", TX.soft, 1);
  const WHEEL = M("1a1220 342a3c 554a5e 7c7084", TX.soft, 1);
  const YEL = M("8a5a08 c49014 f0c42c ffe870 fff8c0", TX.flat, 1);

  // 手前にふくらむ線路
  const trackY = x => 128 + 12 * (1 - Math.pow((x - 82) / 74, 2));
  const bed = layer(() => {
    part(() => {
      area(10, 120, 154, 152, (x, y) => {
        if (x < 10 || x > 154) return 0;
        const top = trackY(x) - 6, v = y - top;
        if (v < 0 || v > 14) return 0;
        let t = v < 9 ? 0.72 - (x - 82) * 0.0016 : 0.34;
        if (v === 2 || v === 6) t -= 0.42;
        if (v === 3 || v === 7) t += 0.2;
        if (((x + 6) % 36) === 0) t -= 0.36;
        return tone(PINE, t, x, y);
      });
      for (const x of [30, 66, 102, 138]) { const y = Math.round(trackY(x)) - 2; ell(x, y, 2.6, 1.6, "6a4020"); }
    });
  });
  const L = 34, R = 130;
  const hole = x => Math.abs(x - 82) < 36 ? 132 - 52 * Math.pow(1 - Math.pow((x - 82) / 36, 2), 0.55) : 999;
  const deck = x => 66 - 18 * Math.cos(Math.min(1, Math.abs(x - 82) / 68) * Math.PI / 2) + 16;
  const bridge = layer(() => {
    part(() => {
      area(16, 40, 148, 138, (x, y) => {
        const top = deck(x), foot = trackY(x) - 5;
        if (y < top || y > foot || y >= hole(x)) return 0;
        let t = 0.64 - (x - 82) * 0.0028 - (y - top) * 0.0026;
        if (y >= hole(x) - 5) t += x < 82 ? -0.2 : 0.18;
        else if (y >= hole(x) - 6) t -= 0.3;
        if (y < top + 2) t += 0.2;
        return tone(RED, t, x, y);
      });
    });
    // 橋の上の線路
    part(() => {
      area(16, 36, 148, 90, (x, y) => {
        const v = y - (deck(x) - 7);
        if (v < 0 || v >= 8) return 0;
        let t = 0.74 - (x - 82) * 0.0018;
        if (v === 2 || v === 5) t -= 0.44;
        if ((x % 18) === 0) t -= 0.3;
        return tone(PINE, t, x, y);
      });
    });
    for (const x of [24, 140, 40, 124]) part(() => { ell(x, deck(x) + 14, 4.4, 4.4, PINE); ell(x, deck(x) + 14, 1.4, 1.4, "6a4020"); });
    for (let x = 22; x <= 142; x += 20) part(() => {
      const y = deck(x) - 7;
      cap(x, y - 7, x, y, 1.6, 1.6, RED);
      ell(x, y - 8, 2.6, 2.6, YEL);
    }, { shadow: false });
  });

  function wheel(x, y, a) {
    part(() => {
      ell(x, y, 6.4, 6.4, WHEEL);
      ell(x, y, 3.2, 3.2, PINE);
      line(x - Math.cos(a) * 2.6, y - Math.sin(a) * 2.6, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, "6a4020", 1);
    });
  }

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    const tx = Math.round(Math.sin(th) * 30), dir = Math.cos(th);
    begin();
    blit(bed);
    blit(bridge);
    const x = 82 + tx, y = Math.round(trackY(x)) - 8;
    const a = tx / 6;
    // 客車
    part(() => {
      poly([[x - 36, y - 17], [x - 14, y - 17], [x - 14, y - 2], [x - 36, y - 2]], BLUE, "v", 0.1);
      poly([[x - 38, y - 22], [x - 12, y - 22], [x - 12, y - 16], [x - 38, y - 16]], RED, "v", 0.14);
      for (const wx of [x - 32, x - 23]) { rect(wx, y - 14, 6, 7, "cdeeff"); rect(wx, y - 14, 6, 2, "ffffff"); }
    });
    rect(x - 14, y - 7, 5, 3, "554a5e");
    // 機関車
    part(() => {
      poly([[x - 10, y - 25], [x + 5, y - 25], [x + 5, y - 2], [x - 10, y - 2]], BLUE, "h", 0.02);
      rect(x - 7, y - 21, 8, 9, "cdeeff"); rect(x - 7, y - 21, 8, 2, "ffffff");
      poly([[x - 13, y - 30], [x + 8, y - 30], [x + 8, y - 24], [x - 13, y - 24]], RED, "v", 0.12);
    });
    part(() => { cap(x + 9, y - 9, x + 23, y - 9, 8, 8, BLUE); rect(x + 14, y - 17, 2, 16, "f0c42c"); });
    part(() => { cap(x + 19, y - 24, x + 19, y - 18, 3, 2.6, WHEEL); cap(x + 16, y - 26, x + 22, y - 26, 2.4, 2.4, YEL); ell(x + 28, y - 9, 3, 6, YEL); });
    part(() => { poly([[x - 38, y - 3], [x + 28, y - 3], [x + 31, y + 2], [x - 38, y + 2]], RED, "v"); });
    for (const d of [-30, -18, 0, 16]) wheel(x + d, y + 3, a);
    // 煙のまる
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const sx = x + 19 - u * 18 * (dir >= 0 ? 1 : -1) * Math.abs(dir), sy = y - 32 - u * 30;
      if (u < 0.6 && (sy > deck(sx) + 2 ? false : true)) part(() => ell(sx, sy, 2.4 + u * 6, 2.2 + u * 5, M("b0acc8 d8d6e8 f4f4fc ffffff", TX.flat)), { line: "8884a8", shadow: false });
    }
    twinkle(f, 8, 50, 86, 4);
    twinkle(f, 30, 116, 72, 4);
    return end();
  };
})();
return wooden_train_bridge_arch_hi;
},
function(){
const padel_perforated_racket_hi = (() => {
  // パデルのラケット　12fps・48コマ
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

  const FRAME = M("080e3c 101e6c 1a36a0 2a5ad0 4c8cf4 9cccff", TX.soft, 1);
  const FACE = M("0e1a54 182c80 2444ac 3666cc 5a8ee8", TX.weave);
  const GRIP = M("14121c 2a2834 46444f 6a6874 929098", TX.grain);
  const WHITE = M("8c8cac bcbcd4 e4e4f0 ffffff", TX.soft, 1);
  const BALL = M("6a6a08 a4aa10 d4dc1c f0f844 ffffa0", TX.speck, 1);
  const HX = 66, HY = 60;
  // 涙型の輪郭（中心からの半径）
  const shape = (x, y) => {
    const dx = x - HX, dy = y - HY;
    const ry = dy < 0 ? 46 : 52, rx = 41 * (dy > 0 ? 1 - Math.pow(Math.min(1, dy / 52), 2.4) * 0.34 : 1);
    return Math.hypot(dx / rx, dy / ry);
  };
  const racket = layer(() => {
    part(() => {
      // 喉の二本の支え
      tube([[46, 94], [58, 112], [62, 124]], 5.5, 5, FRAME);
      tube([[86, 94], [74, 112], [70, 124]], 5.5, 5, FRAME);
      cap(66, 116, 66, 126, 7, 7, FRAME);
    });
    part(() => {
      cap(66, 124, 66, 145, 6.6, 6.6, GRIP);
      for (let y = 124; y < 144; y += 5) { line(60, y + 3, 72, y, "14121c", 1); line(60, y + 4, 72, y + 1, "929098", 1); }
      cap(61, 148, 71, 148, 4, 4, FRAME);
      line(61, 123, 71, 123, "f0f844", 2);
    });
    part(() => {
      area(20, 10, 112, 116, (x, y) => {
        const d = shape(x, y);
        if (d > 1) return 0;
        if (d > 0.84) {
          const dx = x - HX, dy = y - HY, a = Math.atan2(dy, dx);
          let t = 0.52 - Math.cos(a - 0.9) * 0.3 + (d < 0.875 ? -0.34 : d > 0.95 ? -0.04 : 0.16);
          if (d > 0.9 && d < 0.94 && dx < 0 && dy < 0) t += 0.26;
          return tone(dy < -30 && Math.abs(dx) < 17 && d > 0.89 && d < 0.95 ? WHITE : FRAME, t, x, y);
        }
        const row = Math.round((y - HY) / 13), col = Math.round((x - HX - (row & 1) * 6.5) / 13);
        const hx = HX + col * 13 + (row & 1) * 6.5, hy = HY + row * 13;
        const r = Math.hypot(x - hx, y - hy);
        if (shape(hx, hy) < 0.72 && row < 3) {
          if (r < 4.2) return 0;
          if (r < 5.2) return tone(FACE, x - hx + y - hy < 0 ? 0.05 : 0.95, x, y);
        }
        let t = 0.62 - (x - HX) * 0.0045 - (y - HY) * 0.0032;
        const stripe = (x - HX) * 0.7 + (y - HY);
        if (stripe > 30 && stripe < 36) return tone(WHITE, 0.8 - (x - HX) * 0.006, x, y);
        if (stripe > 39 && stripe < 42) return tone(BALL, 0.66, x, y);
        return tone(FACE, t, x, y);
      });
      curve([[31, 48], [36, 32], [50, 21]], "d8ecff", 2);
    });
    // 手首ひも
    curve([[62, 149], [52, 152], [44, 146], [40, 134], [46, 130], [52, 138], [58, 146]], "2a5ad0", 2);
  }, { shadow: false });
  const whole = stamp(racket);

  return function(frame = 0) {
    const f = frame % 48;
    // 当たる瞬間は24コマごと
    const k = f % 24;
    const swing = k < 5 ? 0.17 - k * 0.012 : k < 16 ? 0.11 - (k - 5) / 11 * 0.27 : -0.16 + (k - 16) / 8 * 0.33;
    begin();
    turn(whole, swing, 66, 142, -3, 0);
    const u = k / 24, bx = 118 + Math.sin(u * Math.PI) * 16, by = 62 - Math.sin(u * Math.PI) * 26 + u * (1 - u) * 6;
    const squash = k === 0 ? 2.5 : k === 1 || k === 23 ? 1.2 : 0;
    part(() => {
      ell(bx, by, 12 - squash, 12 + squash * 0.6, BALL);
      const a = f / 48 * TAU * 2;
      for (const s of [-1, 1]) {
        const p = [];
        for (let i = -5; i <= 5; i++) {
          const q = i / 5 * 1.25, lx = s * (10.5 - Math.cos(q) * 6), ly = Math.sin(q) * 10;
          p.push([bx + lx * Math.cos(a) - ly * Math.sin(a), by + lx * Math.sin(a) + ly * Math.cos(a)]);
        }
        path(p, "fffff0", 1);
      }
    }, { line: "4c5008" });
    if (k < 5) {
      for (const [a, l] of [[-0.9, 9], [-0.2, 11], [0.5, 9], [1.2, 7]]) {
        const r = 15 + k * 1.8;
        line(bx + Math.cos(a) * r, by + Math.sin(a) * r, bx + Math.cos(a) * (r + l - k), by + Math.sin(a) * (r + l - k), "f09a18", 2);
      }
    } else if (k > 5 && k < 20) {
      const dir = k < 12 ? -1 : 1;
      for (const o of [-6, 0, 6]) line(bx + dir * 15, by + o - dir * 2, bx + dir * 20, by + o - dir * 4, "a8aed0", 1);
    }
    twinkle(f, 14, 44, 30, 5, "d8ecff");
    return end();
  };
})();
return padel_perforated_racket_hi;
},
function(){
const mary_jane_strap_shoes_hi = (() => {
  // 赤いストラップ靴　12fps・48コマ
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

  const RED = M("300410 5e0a1c 94101e cc2028 f04438 ff8a70", TX.soft, 1);
  const LINING = M("7a4a3a a87058 d09c78 f0c8a0", TX.speck);
  const SOLE = M("1c0c10 38181c 5c2c2a 844a3c", TX.grain);
  const SILVER = M("4a4e68 7c849e b8c0d4 ecf0fa ffffff", TX.flat, 1);

  // つま先を左に向けた片方の靴（y=底の位置）
  function shoe(x, y) {
    part(() => {
      poly([[x + 4, y - 7], [x + 30, y - 2], [x + 62, y - 5], [x + 66, y + 1], [x + 62, y + 4], [x + 92, y + 4], [x + 93, y - 6], [x + 62, y - 9], [x + 10, y - 13]], SOLE, "v", 0.06);
      poly([[x + 72, y - 4], [x + 93, y - 4], [x + 91, y + 7], [x + 74, y + 7]], SOLE, "h");
    });
    // 履き口の内側
    part(() => { ell(x + 66, y - 29, 27, 9, LINING, 0.05); ell(x + 68, y - 28, 22, 5.5, "6a3428", 0.05); });
    part(() => {
      const top = spline([[x + 1, y - 13], [x + 7, y - 27], [x + 22, y - 33], [x + 38, y - 31], [x + 48, y - 24], [x + 62, y - 21], [x + 76, y - 24], [x + 85, y - 32], [x + 94, y - 29]], 8);
      const low = spline([[x + 96, y - 16], [x + 93, y - 6], [x + 70, y - 5], [x + 44, y - 4], [x + 22, y - 2], [x + 6, y - 5]], 8);
      const outline = top.concat(low);
      area(x, y - 36, x + 98, y, (X, Y) => {
        if (!inPoly(outline, X + 0.01, Y + 0.02)) return 0;
        const u = (X - x) / 96, v = (Y - (y - 33)) / 31;
        let t = 0.56 - v * 0.3 - u * 0.12;
        const toe = Math.hypot((X - x - 19) / 17, (Y - y + 17) / 13);
        if (toe < 1) t += (1 - toe) * 0.26;
        if (!inPoly(outline, X, Y - 2.4)) t += 0.24;
        if (!inPoly(outline, X, Y + 4)) t -= 0.14;
        else if (!inPoly(outline, X, Y + 7) && u < 0.8) t += 0.22;
        return tone(RED, t, X, Y);
      });
      ell(x + 15, y - 24, 6.5, 2.6, "ffb4a0", -0.5);
      ell(x + 13, y - 25, 3, 1.3, "ffffff", -0.5);
      dot(x + 24, y - 29, "ffffff"); dot(x + 25, y - 29, "ffb4a0");
      curve([[x + 9, y - 8], [x + 24, y - 6], [x + 46, y - 8], [x + 70, y - 9], [x + 90, y - 10]], "ffcfb4", 1);
      curve([[x + 76, y - 22], [x + 79, y - 14], [x + 78, y - 8]], "5e0a1c", 1);
    }, { line: "24020c" });
    // 甲の留め帯と銀のバックル
    part(() => {
      tube([[x + 44, y - 25], [x + 52, y - 40], [x + 66, y - 45], [x + 76, y - 37], [x + 78, y - 27]], 4.6, 4.2, RED, 8);
      curve([[x + 47, y - 33], [x + 55, y - 42], [x + 66, y - 47]], "ff8a70", 1);
    }, { line: "24020c" });
    part(() => {
      const bx = x + 73, by = y - 33;
      area(bx - 6, by - 6, bx + 6, by + 6, (X, Y) => {
        const d = Math.max(Math.abs(X - bx), Math.abs(Y - by));
        if (d > 5 || d < 2.4) return 0;
        return tone(SILVER, 0.66 - (X - bx + Y - by) * 0.06, X, Y);
      });
      line(bx - 4, by, bx + 2, by, "ecf0fa", 2);
    }, { line: "24243c", shadow: false });
  }
  const back = stamp(layer(() => shoe(46, 101)));
  const front = stamp(layer(() => shoe(18, 139)));

  return function(frame = 0) {
    const f = frame % 48;
    const lift = (s, e) => f >= s && f < e ? Math.sin((f - s) / (e - s) * Math.PI) : 0;
    const a = lift(4, 22) + lift(30, 42) * 0.5, b = lift(10, 28) + lift(33, 45) * 0.5;
    begin();
    turn(back, a * 0.17, 134, 107, 2, -2);
    turn(front, b * 0.17, 106, 145, 3, -2);
    twinkle(f, 0, 36, 114, 6);
    twinkle(f, 16, 92, 68, 4);
    twinkle(f, 30, 64, 76, 5);
    return end();
  };
})();
return mary_jane_strap_shoes_hi;
},
function(){
const salted_sakura_soda_hi = (() => {
  // 塩漬け桜の炭酸　12fps・48コマ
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

  const SODA = M("b83c6c d85a88 ee80a4 fca4be ffc6d6 ffe4ea", TX.soft);
  const GLASS = M("6a84b4 98b4d8 c4daf0 e8f4ff ffffff", TX.flat, 1);
  const BLOOM = M("b02c6c d84e8c f07aae ffa6ca ffcce0 fff0f6", TX.soft);
  const LEAF = M("26502a 3e7434 64a046 98c864", TX.grain);
  const CX = 82;
  // 杯の内側の半幅
  const bowlW = y => y < 24 ? 0 : y <= 62 ? 44 + Math.sin((y - 24) / 38 * Math.PI) * 3 : 44 * Math.sqrt(Math.max(0, 1 - ((y - 62) / 42) ** 2));

  const foot = layer(() => {
    part(() => {
      cap(CX, 104, CX, 140, 3.6, 3.6, GLASS);
      ell(CX, 112, 6, 4, GLASS);
    }, { line: "4a5c90" });
    part(() => { ell(CX, 144, 32, 7, GLASS); ell(CX, 142, 12, 3.4, GLASS); curve([[55, 145], [70, 149], [94, 149], [109, 145]], "6a84b4", 1); }, { line: "4a5c90" });
  });
  const glass = layer(() => {
    area(CX - 50, 22, CX + 50, 106, (x, y) => {
      const w = bowlW(y), dx = x - CX;
      if (Math.abs(dx) > w + 0.5 || y > 104) return 0;
      const u = dx / (w || 1);
      if (y < 40) {
        // 液面より上は縁と反射だけ
        if (Math.abs(dx) > w - 2) return tone(GLASS, 0.6 - u * 0.3, x, y);
        if (u > -0.82 && u < -0.66) return C("ffffff");
        if (u > 0.74 && u < 0.79) return C("c4daf0");
        return 0;
      }
      if (Math.abs(dx) > w - 2.4 || y > 101) return tone(GLASS, 0.62 - u * 0.34, x, y);
      let t = 0.66 - u * 0.12 - (y - 40) * 0.0046 + Math.pow(Math.abs(u), 3) * -0.24;
      if (y > 92) t += (y - 92) * 0.026;
      return tone(SODA, t, x, y);
    });
  }, { line: "4a5c90", shadow: false });
  const flower = stamp(layer(() => {
    const petals = (r, n, off, bias) => {
      for (let k = 0; k < n; k++) part(() => {
        const a = k / n * TAU + off;
        const p = [[0, -0.12], [0.45, -0.46], [0.82, -0.44], [1.06, -0.18], [0.86, 0], [1.06, 0.18], [0.82, 0.44], [0.45, 0.46], [0, 0.12]]
          .map(([u, v]) => [CX + (u * Math.cos(a) - v * Math.sin(a)) * r, 68 + (u * Math.sin(a) + v * Math.cos(a)) * r]);
        poly(p, BLOOM, "d", bias);
        line(CX + Math.cos(a) * r * 0.3, 68 + Math.sin(a) * r * 0.3, CX + Math.cos(a) * r * 0.66, 68 + Math.sin(a) * r * 0.66, "d84e8c", 1);
      }, { line: "8e2458" });
    };
    for (const [x, y, a] of [[60, 86, 2.5], [105, 84, 0.6]]) part(() => { ell(x, y, 11, 5, LEAF, a); line(x - Math.cos(a) * 9, y - Math.sin(a) * 9, x + Math.cos(a) * 9, y + Math.sin(a) * 9, "98c864", 1); });
    petals(29, 5, -1.57, -0.06);
    petals(21, 5, -0.94, 0.08);
    petals(13, 5, -1.57, 0.18);
    part(() => {
      ell(CX, 68, 5, 4.4, M("a83464 d8628c f496b2", TX.speck));
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; line(CX, 68, CX + Math.cos(a) * 7, 68 + Math.sin(a) * 6, "fff4c0", 1); dot(CX + Math.cos(a) * 7.6, 68 + Math.sin(a) * 6.6, "f0b820"); }
    }, { line: "" });
  }));

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    blit(foot);
    blit(glass);
    // 液面
    part(() => {
      ell(CX, 40, bowlW(40) - 2, 7, M("f07ca0 fc9cba ffbcd0 ffdce6", TX.flat));
      curve([[46, 40], [60, 45], [CX, 46], [104, 45], [118, 40]], "fff0f4", 1);
    }, { line: "c45080", shadow: false });
    turn(flower, Math.sin(th) * 0.09, CX, 68, 0, Math.round(Math.sin(th + 1) * 3));
    // 炭酸の泡
    for (let i = 0; i < 30; i++) {
      const u = ((hash(i, 4) * 48 + f * (i % 3 === 0 ? 2 : 1)) % 48) / 48;
      const y = 97 - u * 52;
      const w = bowlW(y) - 8, x = CX + (hash(i, 9) * 2 - 1) * w + Math.sin(th * 2 + i) * 1.6;
      if (i % 4 === 0) {
        ell(x, y, 3, 3, "ffe4ea");
        ell(x + 0.4, y + 0.4, 1.8, 1.8, "f48cb0");
        dot(x - 1, y - 1, "ffffff");
      } else { rect(Math.round(x), Math.round(y), 2, 2, "fff4f8"); dot(x + 1, y + 1, "ffbcd0"); }
    }
    // ガラスの縁と照り
    for (let i = 0; i < 192; i++) {
      const a = i / 192 * TAU, x = CX + Math.cos(a) * 44, y = 24 + Math.sin(a) * 5.4;
      rect(Math.round(x), Math.round(y), 2, 2, Math.sin(a) > 0 ? "6a84b4" : "98b4d8");
      if (i > 54 && i < 90) dot(x, y, "ffffff");
    }
    curve([[43, 34], [42, 58], [49, 76], [60, 89]], "ffffff", 3);
    curve([[49, 30], [48, 44]], "ffffff", 1);
    curve([[120, 48], [119, 66], [112, 80]], "ffe4ea", 2);
    // 縁の塩
    for (let i = 0; i < 14; i++) rect(108 + (i * 7 % 17), 22 + (i * 5 % 8), 2, 2, i % 3 ? "ffffff" : "e8f4ff");
    twinkle(f, 6, 46, 46, 5);
    twinkle(f, 28, 118, 26, 5);
    return end();
  };
})();
return salted_sakura_soda_hi;
},
function(){
const glass_bell_jar_rose_hi = (() => {
  // 鐘形ドームの紅薔薇　12fps・48コマ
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

  const WOOD = M("0a060a 180e14 2c1c22 46303a 6c505a", TX.wood, 1);
  const ROSE = M("280210 4c0618 7c0a22 ae102c da2c3c f8686a", TX.soft, 1);
  const LEAF = M("0c2a1a 18462a 2c6a34 4c9244 80bc5c", TX.grain);
  const GLASS = M("7a94c0 a8c4e4 d4e8fa ffffff", TX.flat);
  const BRASS = M("5c3c0c 966a18 c89a2c f0ca52 fff2a8", TX.flat, 1);
  const CX = 82;
  const domeW = y => y < 20 ? 0 : y < 64 ? 46 * Math.sqrt(Math.max(0, 1 - ((64 - y) / 44) ** 2)) : 46;

  const base = layer(() => {
    part(() => { ell(CX, 143, 56, 9, WOOD); });
    part(() => { poly([[26, 128], [138, 128], [138, 142], [26, 142]], WOOD, "h", 0.04); ell(CX, 142, 56, 7, WOOD); line(28, 136, 136, 136, "c89a2c", 2); });
    part(() => { ell(CX, 128, 56, 10, WOOD); }, { line: "000000" });
    part(() => { ell(CX, 126, 50, 8, WOOD); curve([[34, 127], [56, 133], [CX, 135], [108, 133], [130, 127]], "6c505a", 1); });
    for (const x of [44, 120]) ell(x, 140, 2.4, 2.4, BRASS);
  });
  const rose = layer(() => {
    part(() => {
      tube([[CX + 1, 126], [CX - 3, 108], [CX + 3, 92], [CX, 76]], 2.6, 2.4, LEAF);
      for (const [x, y, s] of [[80, 112, -1], [83, 100, 1]]) line(x, y, x + s * 5, y - 3, "4c9244", 2);
    });
    const leaf = (x, y, rx, a) => part(() => {
      const ca = Math.cos(a), sa = Math.sin(a);
      const p = [[-1, 0], [-0.5, -0.5], [0.2, -0.52], [1, 0], [0.2, 0.52], [-0.5, 0.5]].map(([u, v]) => [x + (u * ca - v * sa) * rx, y + (u * sa + v * ca) * rx]);
      poly(p, LEAF, "d");
      line(x - ca * rx * 0.8, y - sa * rx * 0.8, x + ca * rx * 0.75, y + sa * rx * 0.75, "80bc5c", 1);
      for (const s of [-0.3, 0.25]) for (const t of [-1, 1]) line(x + ca * rx * s, y + sa * rx * s, x + ca * rx * (s + 0.3) - sa * rx * 0.3 * t, y + sa * rx * (s + 0.3) + ca * rx * 0.3 * t, "18462a", 1);
    }, { line: "06160e" });
    leaf(64, 104, 17, 3.5);
    leaf(101, 96, 17, -0.45);
    leaf(70, 80, 11, 4.0);
    // 外側の花びら
    const petal = (x, y, rx, ry, a, bias) => part(() => {
      const ca = Math.cos(a), sa = Math.sin(a);
      area(x - rx - 2, y - rx - 2, x + rx + 2, y + rx + 2, (X, Y) => {
        const u = ((X - x) * ca + (Y - y) * sa) / rx, v = ((Y - y) * ca - (X - x) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) return 0;
        let t = 0.46 - ((X - x) * 0.45 + (Y - y) * 0.55) / rx * 0.3 + bias;
        if (v < -0.55 && d > 0.62) t += 0.3;
        if (v > 0.35) t -= 0.18;
        return tone(ROSE, t, X, Y);
      });
    }, { line: "1c0008" });
    petal(64, 58, 17, 14, -0.9, -0.04);
    petal(101, 58, 17, 14, 0.9, -0.14);
    petal(CX, 48, 20, 14, 0, 0.04);
    petal(68, 70, 18, 13, 3.9, -0.02);
    petal(97, 70, 18, 13, 2.4, -0.12);
    petal(CX, 75, 20, 12, 3.14, -0.04);
    part(() => { ell(CX, 60, 17, 16, ROSE); }, { line: "1c0008" });
    petal(75, 62, 13, 10, 4.3, 0.1);
    petal(91, 63, 13, 10, 1.9, -0.02);
    petal(CX, 68, 15, 9, 3.14, 0.14);
    // 芯の渦
    const swirl = [];
    for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.4, r = 1 + i * 0.19; swirl.push([CX + Math.cos(a) * r, 56 + Math.sin(a) * r * 0.72]); }
    path(swirl, "28020e", 2);
    path(swirl.map(([x, y]) => [x - 1, y - 1.6]), "f8686a", 1);
    curve([[68, 66], [CX, 74], [96, 65]], "f8686a", 1);
    part(() => { ell(108, 124, 8, 3.4, ROSE, -0.3); }, { line: "1c0008" });
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    begin();
    blit(base);
    blit(rose);
    // 金の光の粉
    for (let i = 0; i < 22; i++) {
      const u = (hash(i, 6) + f / 48) % 1, y = 116 - u * 84;
      const x = CX + Math.sin(u * TAU * 1.5 + i * 2.1) * (14 + hash(i, 2) * 24);
      if (Math.abs(x - CX) > domeW(y) - 6) continue;
      const tw = (f + i * 11) % 24;
      if (i % 4 === 0 && tw < 10) glint(x, y, 1 + (tw > 2 && tw < 8 ? 2 : 0), "ffd040");
      else { rect(Math.round(x), Math.round(y), 2, 2, "f0b020"); dot(x, y, "fff2a8"); }
    }
    // ガラスの輪郭と映り込み
    const side = [];
    for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI; side.push([CX + Math.cos(a) * 46, 64 + Math.sin(a) * 44]); }
    const shape = [[CX - 46, 124]].concat(side, [[CX + 46, 124]]);
    path(shape, "6e86b4", 2);
    path(shape.map(([x, y]) => [CX + (x - CX) * 0.95, y + (y < 70 ? 2 : 0)]), "d4e8fa", 1);
    curve([[CX - 46, 124], [60, 130], [CX, 132], [104, 130], [CX + 46, 124]], "a8c4e4", 2);
    const sheen = Math.sin(th) * 3;
    curve([[46 + sheen, 104], [43 + sheen, 70], [50 + sheen * 0.6, 42], [66, 27]], "ffffff", 3);
    curve([[52 + sheen, 100], [50 + sheen, 74]], "e8f4ff", 1);
    curve([[118 - sheen, 52], [121 - sheen, 70], [120 - sheen, 92]], "d4e8fa", 2);
    part(() => { ell(CX, 17, 7, 6, GLASS); ell(CX, 22, 9, 2.4, GLASS); dot(CX - 3, 14, "ffffff"); rect(CX - 4, 14, 2, 3, "ffffff"); }, { line: "5a74a4", shadow: false });
    twinkle(f, 3, 52, 40, 6);
    twinkle(f, 27, 116, 108, 5);
    return end();
  };
})();
return glass_bell_jar_rose_hi;
},
function(){
const selenite_satin_wand_hi = (() => {
  // 透石膏の柱石　12fps・48コマ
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

  const ROCK = M("3a3450 565070 7a7494 a29cb6 c8c2d4", TX.stone);
  const CHIP = M("8c88b0 b4b4d4 dadcf0 f6f8ff ffffff", TX.flat, 1);
  const RAMP = M("6e6c9c 8a8cb8 a8acd0 c4cae4 dce2f2 eef2fc ffffff", TX.flat);
  // わずかに傾いた柱（下→上）
  const BX = 76, BY = 140, TX0 = 92, TY0 = 26, LEN = Math.hypot(TX0 - BX, TY0 - BY);
  const UX = (TX0 - BX) / LEN, UY = (TY0 - BY) / LEN, W = 22;
  const place = (u, v) => [BX + UX * u - UY * v, BY + UY * u + UX * v];
  const outline = [place(0, -W + 3), place(6, -W), place(LEN - 8, -W), place(LEN + 3, -W + 9), place(LEN + 14, -2), place(LEN + 6, 8), place(LEN - 2, W - 4), place(LEN - 12, W), place(4, W), place(-3, 8)];

  const stand = layer(() => {
    part(() => { poly([[30, 134], [50, 128], [110, 128], [134, 135], [128, 148], [96, 153], [54, 151], [36, 146]], ROCK, "v", 0.08); path([[48, 136], [62, 142], [66, 150]], "3a3450", 1); path([[112, 134], [104, 143], [110, 150]], "3a3450", 1); });
  });
  const chips = layer(() => {
    const shard = (p, bias) => part(() => { poly(p, CHIP, "d", bias); line(p[0][0], p[0][1], (p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2, "ffffff", 1); }, { line: "4c4878" });
    shard([[50, 108], [63, 120], [66, 140], [52, 138]], -0.08);
    shard([[37, 126], [50, 128], [54, 142], [42, 143]], -0.18);
    shard([[111, 112], [114, 130], [104, 143], [100, 126]], -0.14);
    shard([[124, 130], [126, 140], [114, 145], [113, 136]], -0.06);
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    const eye = Math.sin(th) * 0.62;
    begin();
    blit(stand);
    part(() => {
      area(44, 8, 126, 148, (x, y) => {
        if (!inPoly(outline, x + 0.01, y + 0.02)) return 0;
        const u = (x - BX) * UX + (y - BY) * UY, v = ((x - BX) * -UY + (y - BY) * UX) / W;
        const fib = Math.round((x - BX) * -UY + (y - BY) * UX + 30);
        const grain = hash(fib >> 1, 3) - 0.5 + (noise(fib * 0.9, u * 0.05) - 0.5) * 0.7;
        let t = 0.56 - v * 0.22 + grain * 0.34;
        if (v < -0.72) t += 0.14;
        if (v > 0.64) t -= 0.2;
        if (((fib % 7) + 7) % 7 === 0) t -= 0.16;
        // 絹の光の帯が左右へ移る
        const d = Math.abs(v - eye + (noise(fib * 0.7, u * 0.09) - 0.5) * 0.14 + (u / LEN - 0.5) * 0.2);
        if (d < 0.34) t += Math.pow(1 - d / 0.34, 1.4) * 0.5 * (0.75 + 0.25 * noise(fib * 1.3, u * 0.2));
        // 先端の面
        const cut = u - LEN + 6 - v * 4;
        if (cut > 0) t += v < -0.1 ? 0.18 : v < 0.4 ? -0.02 : -0.2;
        else if (cut > -1.6) t += 0.3;
        // 内側の割れ目
        const c1 = u - 38 - v * 9, c2 = u - 82 + v * 14;
        if ((Math.abs(c1) < 0.9 && v > -0.2) || (Math.abs(c2) < 0.9 && v < 0.35)) t += 0.26;
        return tone(RAMP, t, x, y);
      });
      const a = place(LEN - 8, -W + 2), b = place(LEN - 2, -4), c = place(LEN + 12, -2), d = place(LEN - 6, W - 3);
      line(a[0], a[1], b[0], b[1], "ffffff", 1);
      line(b[0], b[1], c[0], c[1], "ffffff", 1);
      line(b[0], b[1], d[0], d[1], "a8acd0", 1);
    }, { line: "3e3a6c" });
    blit(chips);
    twinkle(f, 2, 80, 32, 7, "cfe0ff");
    twinkle(f, 18, 66, 90, 5, "cfe0ff");
    twinkle(f, 32, 108, 58, 6, "cfe0ff");
    twinkle(f, 40, 58, 118, 4, "cfe0ff");
    return end();
  };
})();
return selenite_satin_wand_hi;
},
function(){
const dan_bau_monochord_hi = (() => {
  // 一弦琴ダンバウ　12fps・48コマ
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

  const LAC = M("140608 2c0c0e 4c1612 72241a 9c3a24 c86038", TX.wood, 1);
  const TOP = M("4a1a0c 74300e a04a14 c46c20 e29438 f8bc60", TX.wood, 1);
  const BAMBOO = M("5c3c0c 8c6418 bc902c e2bc50 fae488", TX.brush, 1);
  const GOURD = M("3a1406 66260a 983e10 c8621c ee8c34 ffc070", TX.soft, 1);
  const PEARL = M("8ca4b0 b8d4d8 e0f4ee fff8fc", TX.speck);
  const GOLD = M("7a4a12 b07c20 e0ae3c ffe27a fff6c4", TX.flat, 1);

  const box = layer(() => {
    part(() => { for (const [x, y] of [[20, 139], [136, 123]]) { poly([[x, y], [x + 10, y - 1], [x + 8, y + 12], [x + 2, y + 12]], LAC, "h"); } });
    // 胴の側面と表板
    part(() => { poly([[14, 122], [151, 99], [151, 116], [14, 142]], LAC, "v", 0.06); });
    part(() => { poly([[14, 122], [29, 108], [149, 89], [151, 99]], TOP, "d", 0.04); }, { line: "2c0c0e" });
    line(14, 124, 152, 101, "e0ae3c", 1);
    line(14, 139, 152, 114, "e0ae3c", 1);
    line(30, 110, 150, 91, "4a1a0c", 1);
    // 螺鈿の花模様
    for (let i = 0; i < 5; i++) {
      const x = 34 + i * 26, y = 129.5 - i * 4.55;
      for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; ell(x + Math.cos(a) * 4, y + Math.sin(a) * 3.2, 2.6, 2.2, PEARL); }
      ell(x, y, 1.6, 1.6, GOLD);
      if (i < 4) curve([[x + 7, y - 1], [x + 12, y + 1], [x + 17, y - 5], [x + 20, y - 4]], "b8d4d8", 1);
    }
    part(() => { poly([[12, 122], [18, 121], [18, 144], [12, 143]], LAC, "h", 0.1); poly([[149, 88], [154, 89], [153, 117], [149, 118]], LAC, "h", -0.05); });
    part(() => { cap(142, 92, 142, 86, 2.6, 2.6, GOLD); ell(142, 85, 3.4, 2.4, GOLD); cap(146, 103, 152, 103, 2, 2, GOLD); });
  });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    const bend = Math.sin(th);
    begin();
    blit(box);
    const tip = [30 + bend * 11, 18 + Math.abs(bend) * 2];
    const knot = [32 + bend * 4, 70];
    // しなる竹竿
    part(() => {
      tube([[34, 115], [32 + bend * 0.8, 92], [knot[0], knot[1]], [31 + bend * 8, 42], tip, [tip[0] + 9 + bend * 2, 14 + Math.abs(bend) * 3]], 3.6, 1.8, BAMBOO, 10);
      for (const [x, y] of [[33 + bend, 97], [31 + bend * 7, 46]]) { line(x - 3, y, x + 3, y, "5c3c0c", 2); line(x - 3, y - 1, x + 3, y - 1, "fae488", 1); }
    });
    // 弦の震え（ひょうたん側から右の駒へ）
    const x0 = knot[0], y0 = knot[1], x1 = 142, y1 = 85;
    const amp = 3 + 7 * Math.abs(Math.cos(th * 1.5));
    const wave = s => {
      const p = [];
      for (let i = 0; i <= 56; i++) {
        const u = i / 56, o = Math.sin(u * Math.PI) * amp * s;
        p.push([x0 + (x1 - x0) * u - o * 0.12, y0 + (y1 - y0) * u + o]);
      }
      return p;
    };
    const phase = Math.cos(f / 48 * TAU * 8);
    path(wave(-1), "b4b0cc", 1);
    path(wave(1), "b4b0cc", 1);
    path(wave(phase), "3a3454", 2);
    part(() => {
      ell(knot[0], 68, 9, 8, GOURD);
      ell(knot[0], 79, 6, 5, GOURD);
      cap(knot[0] - 8, 61, knot[0] + 8, 61, 2.4, 2.4, LAC);
      line(knot[0] - 8, 68, knot[0] + 8, 68, "66260a", 1);
      line(knot[0] - 6, 66, knot[0] - 3, 63, "ffc070", 2);
    });
    part(() => { ell(34, 115, 7, 4.4, LAC); ell(34, 113, 4, 2.4, GOLD); });
    // 房飾り
    const sw = Math.round(bend * 3);
    part(() => {
      ell(tip[0] + 9 + bend * 2, 19 + Math.abs(bend) * 3, 3, 3, GOLD);
      for (let k = -3; k <= 3; k++) line(tip[0] + 9 + bend * 2, 21 + Math.abs(bend) * 3, tip[0] + 9 + bend * 2 + k * 1.6 - sw, 38 - Math.abs(k), k % 2 ? "c0182c" : "f04448", 2);
    }, { shadow: false });
    // ただよう音符
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const x = 68 + k * 24 + Math.sin(u * TAU) * 5, y = 62 - u * 36 - k * 3;
      if (u > 0.06 && u < 0.86) part(() => {
        const col = ["c0386c", "2c6cc0", "2c8c64"][k];
        ell(x, y, 4, 3, col, -0.4);
        line(x + 3, y - 1, x + 3, y - 13, col, 2);
        curve([[x + 4, y - 13], [x + 9, y - 10], [x + 8, y - 5]], col, 2);
        dot(x - 1, y - 1, "ffffff");
      }, { shadow: false });
    }
    twinkle(f, 12, 96, 122, 4);
    twinkle(f, 36, 144, 84, 5);
    return end();
  };
})();
return dan_bau_monochord_hi;
},
function(){
const shark_tooth_rows_hi = (() => {
  // 何列も並ぶサメの歯　12fps・48コマ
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

  const GUM = M("4a0c24 7c1c38 b0344e da5a68 f48a8a ffb8ac", TX.speck, 1);
  const TOOTH = M("7c7494 aaa4bc d6d0dc f4f0ec fffefa", TX.soft, 1);
  const DEEP = M("0c0208 1c0612 340c1c 52142a", TX.soft);
  const SKIN = M("1c2c44 30486a 4c6a8e 7492b0 a8c0d4 dce8ee", TX.speck);
  const CX = 82;

  // 根元(x,y)から(dx,dy)へ伸びる鋸歯つきの三角歯
  function tooth(x, y, w, dx, dy, dim) {
    part(() => {
      const d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      const at = (u, v) => [x + dx * u + nx * v, y + dy * u + ny * v];
      const p = [at(-0.18, w * 0.62), at(0.18, w * 0.5), at(0.62, w * 0.22), at(1, 0), at(0.62, -w * 0.22), at(0.18, -w * 0.5), at(-0.18, -w * 0.62)];
      poly(p, TOOTH, "h", dim);
      line(at(0.02, 0)[0], at(0.02, 0)[1], at(0.66, 0)[0], at(0.66, 0)[1], dim < -0.1 ? "aaa4bc" : "ffffff", 1);
      for (let k = 1; k < 5; k++) { const q = at(k * 0.17, (w * 0.5 - k * w * 0.08) - 1); dot(q[0], q[1], "7c7494"); }
    }, { line: "3c1830" });
  }
  // 上下の顎。up=-1が上顎、1が下顎。同じ弧の上に歯を三列並べる
  function jaw(up) {
    const arc = (x, rx, base, ry) => base + up * ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - CX) / rx, 2)));
    part(() => {
      area(12, 8, 152, 156, (x, y) => {
        const u = (x - CX) / 66;
        if (Math.abs(u) > 1) return 0;
        const outer = arc(x, 66, 82, 60), inner = arc(x, 53, 82, 31);
        if (up < 0 ? (y < outer || y > Math.min(82, inner)) : (y > outer || y < Math.max(82, inner))) return 0;
        const depth = Math.abs(y - outer), gap = Math.abs(y - (Math.abs(x - CX) < 53 ? inner : 82));
        if (depth < 8) return tone(SKIN, (up < 0 ? 0.62 : 0.8) - u * 0.34 + (depth < 2 ? 0.14 : depth > 6 ? -0.18 : 0), x, y);
        let t = 0.58 - u * 0.26 + Math.sin(Math.min(1, (depth - 8) / 22) * Math.PI) * 0.22 - (up > 0 ? 0 : 0.04);
        if (gap < 3) t += 0.18;
        if (Math.abs(depth - 9) < 1) t -= 0.3;
        return tone(GUM, t, x, y);
      });
    }, { line: "0e1626", shadow: false });
  }
  function rows(up) {
    // 奥の列ほど小さく暗い
    [[2, 43, 18, 8, 10, -0.34], [1, 48, 25, 10, 12, -0.18], [0, 53, 33, 12, 13, 0.05]].forEach(([row, rx, ry, w, len, dim]) => {
      const n = row === 0 ? 9 : row === 1 ? 10 : 9;
      for (let i = 0; i < n; i++) {
        const a = -1.2 + i / (n - 1) * 2.4;
        const x = CX + Math.sin(a) * rx, y = 82 + up * Math.cos(a) * ry;
        const k = 1 - Math.abs(a) * 0.22;
        tooth(x, y + up * 1.5, w * k, -Math.sin(a) * len * 0.36 * k, -up * len * k, dim);
      }
    });
  }
  const upper = layer(() => { jaw(-1); rows(-1); }, { shadow: false });
  const lower = layer(() => { jaw(1); rows(1); }, { shadow: false });

  return function(frame = 0) {
    const f = frame % 48, th = f / 48 * TAU;
    const bite = Math.round((1 - Math.cos(th)) * 3.4);
    begin();
    // 喉の奥
    area(18, 40, 146, 124, (x, y) => {
      const d = Math.hypot((x - CX) / 60, (y - 82) / 40);
      if (d > 1) return 0;
      return tone(DEEP, d * 1.05 - 0.12 + (y > 96 ? 0.12 : 0), x, y);
    });
    part(() => { ell(CX, 101 - bite * 0.4, 24, 9, M("52142a 7c1c38 a0324c c0525c", TX.speck)); curve([[CX, 95 - bite * 0.4], [CX + 1, 102 - bite * 0.4], [CX, 108 - bite * 0.4]], "52142a", 1); }, { line: "1c0612" });
    // 噛み合わせで顎が寄る
    blit(upper, 0, bite - 3);
    blit(lower, 0, 3 - bite);
    // 口角の折れじわ
    for (const s of [-1, 1]) {
      curve([[CX + s * 55, 82], [CX + s * 60, 81], [CX + s * 64, 77 + bite]], "4a0c24", 2);
      curve([[CX + s * 55, 83], [CX + s * 60, 85], [CX + s * 63, 89 - bite]], "7c1c38", 1);
    }
    twinkle(f, 4, 60, 58 + bite, 6, "cfe8ff");
    twinkle(f, 20, 108, 101 - bite, 5, "cfe8ff");
    twinkle(f, 34, 88, 62 + bite, 5, "cfe8ff");
    return end();
  };
})();
return shark_tooth_rows_hi;
}
]);
