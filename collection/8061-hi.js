window.pixelBatch("8061-hi",[
function(){
const ophthalmic_trial_lens_case_hi = (() => {
  // 検眼レンズが並ぶ木製検眼箱　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const WOOD = M(["#240a0c", "#42120e", "#641e12", "#8a2e18", "#b04824", "#d46c38"], TX.wood, 1);
  const VELVET = M(["#1a0c2c", "#2c1648", "#422266", "#5c3484", "#7a4ca0"], TX.fur);
  const BRASS = M(["#5a3a0e", "#96701e", "#cca434", "#f4d664", "#fff6bc"], TX.brush, 1);
  const RINGS = [M(["#3c4260", "#6a7490", "#a0aac0", "#d4dcea", "#ffffff"], TX.brush), M(["#5a0c18", "#96162a", "#d02c38", "#f26458", "#ffb0a0"], TX.soft), M(["#0c1c5a", "#14348e", "#2458c4", "#4c8cee", "#a0c8ff"], TX.soft)];
  const GLASS = M(["#1c3a58", "#2c5c7c", "#4a8aa4", "#74b4c4", "#aad8de"], TX.soft, 1);
  const lenses = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) lenses.push([31 + col * 20.6 + (row - 1) * 1, 88 + row * 20, row]);
  function lens(x, y, kind, r) {
    part(() => {
      ell(x + r - 1, y - r + 1, 2.6, 3.6, RINGS[kind], 0.8);
      ell(x, y, r, r, RINGS[kind]);
      ell(x, y, r - 2.4, r - 2.4, "#160c24");
      ell(x, y, r - 3.2, r - 3.2, GLASS);
      curve([[x - r + 5, y], [x - r + 6.5, y - 3.5], [x - 1, y - r + 5]], "#e8fcff");
      px(x + 2, y + 2, "#aad8de"); px(x + 3, y + 1, "#aad8de");
    }, "#14081c");
  }
  function box_() {
    // 開いた蓋
    poly([[22, 12], [142, 12], [147, 68], [17, 68]], WOOD, { t: 0.5, k: 0.4, b: 3 });
    poly([[29, 19], [135, 19], [138, 62], [26, 62]], VELVET, { t: 0.4, k: -0.3, b: 2 });
    line(29, 20, 135, 20, "#140820", 2);
    for (const x of [46, 118]) box(x - 7, 63, 14, 8, 2, BRASS);
    // 蓋に収めた予備レンズとレンズ棒
    for (let i = 0; i < 4; i++) { ell(46 + i * 24, 38, 10, 10, "#1a0c2c"); }
    cap(40, 55, 124, 55, 2, 2, BRASS); ell(40, 55, 4, 4, BRASS); ell(124, 55, 4, 4, BRASS);
    // 本体
    poly([[17, 70], [147, 70], [155, 140], [9, 140]], WOOD, { t: 0.56, k: 0.34, b: 3 });
    poly([[9, 140], [155, 140], [153, 154], [11, 154]], WOOD, { t: 0.36, k: 0.3 });
    poly([[22, 75], [142, 75], [148, 136], [16, 136]], VELVET, { t: 0.38, k: -0.25, b: 2 });
    line(22, 76, 142, 76, "#140820", 2);
    for (const l of lenses) ell(l[0] + 1, l[1] + 2, 10, 9.6, "#1a0c2c");
    box(72, 140, 20, 12, 2, BRASS); ell(82, 147, 3, 3, "#5a3a0e"); line(82, 147, 82, 150, "#2a1804", 2);
    for (const c of [[13, 141], [151, 141]]) { const d = c[0] < 80 ? 1 : -1; poly([[c[0], c[1]], [c[0] + d * 10, c[1]], [c[0] + d * 10, c[1] + 4], [c[0] + d * 4, c[1] + 4], [c[0] + d * 4, c[1] + 11], [c[0], c[1] + 11]], BRASS, { t: 0.6 }); }
  }
  function scene(t) {
    cached("box", box_, "#160608");
    for (let i = 0; i < 4; i++) cached("top" + i, () => lens(46 + i * 24, 37, i % 3, 9.5), "#14081c");
    for (let i = 0; i < lenses.length; i++) { const l = lenses[i]; cached("l" + i, () => lens(l[0], l[1], l[2], 9.6), "#14081c"); }
    // 左から右へ走る光
    const sweep = 8 + (t % 48) * 4.2;
    for (const l of lenses) {
      const d = sweep - l[0] + (l[1] - 108) * 0.35;
      if (d < -9 || d > 15) continue;
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
        if (x * x + y * y > 40) continue;
        const k = x + y * 0.55 - d * 0.7;
        if (Math.abs(k) < 1.6) px(l[0] + x, l[1] + y, "#ffffff");
        else if (Math.abs(k - 3.6) < 0.7) px(l[0] + x, l[1] + y, "#d0f4ff");
      }
      if (d > -2 && d < 6) { const y = l[1] - 8, x = l[0] - 5; for (let i = 1; i < 5; i++) { px(x - i, y, "#ffffff"); px(x + i, y, "#ffffff"); px(x, y - i, "#ffffff"); px(x, y + i, "#ffffff"); } rect(x - 1, y - 1, 3, 3, "#ffffff"); }
    }
    spark(t, 40, 128, 24, 6);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ophthalmic_trial_lens_case_hi;
},
function(){
const food_mille_crepe_slice_hi = (() => {
  // 薄皮とクリームが幾重に重なるミルクレープ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const CREPE = M(["#7a3c10", "#a85e18", "#d08626", "#eeac3e", "#fccc62", "#ffe490"], TX.speck);
  const CREAM = M(["#c4a890", "#e4d4b8", "#f8eed8", "#fffaec", "#ffffff"], TX.soft);
  const TOP = M(["#5c2408", "#8c3e0c", "#bc6014", "#e08a22", "#f6b23c", "#ffd668", "#fff0a8"], TX.speck, 1);
  const PLATE = M(["#7880a8", "#a4acc8", "#ccd2e4", "#e8ecf6", "#ffffff"], TX.soft);
  const BERRY = M(["#4a0818", "#80102a", "#b81c36", "#e83c48", "#ff8478"], TX.speck, 1);
  const MINT = M(["#12401c", "#22682a", "#409838", "#74c44c", "#b0e478"], TX.soft);
  function plate() {
    ell(82, 126, 70, 27, PLATE);
    ell(82, 124, 62, 20, "#8c94b8"); ell(82, 125, 61, 20, PLATE);
    for (let i = 0; i < 260; i++) {
      const th = i / 260 * TAU;
      px(82 + Math.cos(th) * 64, 125 + Math.sin(th) * 23.5, "#3c5cb4");
      if (i % 10 < 5) px(82 + Math.cos(th) * 62, 125 + Math.sin(th) * 22, "#6c8cd8");
    }
    curve([[20, 123], [33, 111], [58, 103]], "#ffffff", 2);
    ell(88, 137, 56, 8, "#98a0c4", 0.12);
  }
  // 層の高さと揺れ
  function cake(t) {
    const hop = t % 24;
    const amp = hop < 12 ? Math.sin(hop / 12 * Math.PI * 3) * (1 - hop / 12) * 3.4 : 0;
    const sx = k => amp * k, sq = Math.round(amp * 0.7);
    const A = [16, 76], B = [112, 94], C = [149, 62];
    const H = 46;
    const edgeFront = (x, off) => A[1] + (B[1] - A[1]) * (x - A[0]) / (B[0] - A[0]) + off;
    const edgeSide = (x, off) => B[1] + (C[1] - B[1]) * (x - B[0]) / (C[0] - B[0]) + off;
    part(() => {
      for (let i = 0; i < 24; i++) {
        const cream = i % 2 === 1;
        const o0 = i * H / 24, o1 = (i + 1) * H / 24, k = 1 - i / 24;
        const dx = Math.round(sx(k));
        const lift = -sq * k;
        for (let x = A[0]; x <= C[0]; x++) {
          const front = x <= B[0];
          const wob = Math.sin(x * 0.21 + i * 1.9) * 0.6 + (noise(x * 0.12, i * 3.1) - 0.5) * 0.9;
          const e = front ? edgeFront(x, 0) : edgeSide(x, 0);
          const y0 = Math.round(e + o0 + wob + lift), y1 = Math.round(e + o1 + wob + lift * (1 - 1 / 24));
          for (let y = y0; y <= y1; y++) {
            const shadeX = front ? 0.12 - (x - A[0]) / 800 : -0.2;
            const rim = (y === y0 ? 0.14 : 0) - (y === y1 && !cream ? 0.16 : 0);
            const t0 = (cream ? 0.72 : 0.6) + shadeX + rim;
            px(x + dx, y, tone(cream && front ? CREAM : cream ? CREPE : CREPE, cream && !front ? t0 + 0.1 : t0, x + dx, y));
          }
        }
      }
      // 焼き色の天面
      const d = Math.round(sx(1)), u = -sq;
      poly([[A[0] + d, A[1] + u], [B[0] + d, B[1] + u], [C[0] + d, C[1] + u], [132 + d, 46 + u], [104 + d, 46 + u], [62 + d, 58 + u]], TOP, { t: 0.66, k: 0.34, b: 2 });
      for (const s of [[60, 72, 14, 4], [96, 68, 11, 5], [124, 62, 9, 4], [88, 82, 8, 3]]) {
        for (let y = -s[3]; y <= s[3]; y++) for (let x = -s[2]; x <= s[2]; x++) {
          const q = (x / s[2]) ** 2 + (y / s[3]) ** 2 + (noise((x + s[0]) * 0.3, (y + s[1]) * 0.3) - 0.5) * 0.9;
          if (q < 0.8) px(s[0] + x + d, s[1] + y + u, tone(TOP, 0.34 + q * 0.2, s[0] + x, s[1] + y));
        }
      }
      curve([[A[0] + 4 + d, A[1] + u], [B[0] - 2 + d, B[1] - 2 + u]], "#ffe490");
      curve([[B[0] + 1 + d, B[1] - 1 + u], [C[0] - 2 + d, C[1] + u]], "#c87418");
      curve([[34 + d, 74 + u], [58 + d, 63 + u], [88 + d, 54 + u]], "#fff6c8", 2);
    }, "#3c1606");
    // いちごとミント
    const d = Math.round(sx(1)), u = -sq - (amp > 1 ? 1 : 0);
    part(() => {
      ell(103 + d, 52 + u, 16, 7, CREAM); ell(103 + d, 46 + u, 10, 6, CREAM); ell(103 + d, 42 + u, 5, 4, CREAM);
    }, "#7a5438");
    part(() => {
      poly([[90, 34], [96, 24], [105, 22], [115, 28], [116, 35], [108, 46], [101, 48], [94, 43]].map(p => [p[0] + d, p[1] + u]), BERRY, { t: 0.56, k: 0.6, b: 3 });
      for (let i = 0; i < 14; i++) { const x = 95 + (i % 5) * 4.4 + (i % 2) * 2 + d, y = 28 + Math.floor(i / 5) * 6 + u; px(x, y, "#ffd870"); px(x + 1, y + 1, "#80102a"); }
      ell(97 + d, 29 + u, 3, 2, "#ffc4bc", -0.5);
    }, "#300410");
    part(() => {
      ell(114 + d, 22 + u, 10, 4.6, MINT, -0.5); ell(98 + d, 19 + u, 8, 4, MINT, 0.6);
      line(107 + d, 26 + u, 121 + d, 18 + u, "#b0e478"); line(93 + d, 16 + u, 104 + d, 22 + u, "#b0e478");
    }, "#0a2410");
  }
  function scene(t) {
    cached("plate", plate, "#2a3054");
    const h = Math.min(t % 24, 12);
    cached("cake" + h, () => cake(h), "");
    spark(t, 12, 52, 68, 7); spark(t, 26, 132, 58, 5); spark(t, 40, 98, 30, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mille_crepe_slice_hi;
},
function(){
const web_kanban_card_drag_hi = (() => {
  // 列を跨いで移動する付箋カード操作UI　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const FRAME = M(["#8c96b0", "#b4bcd0", "#d4dae8", "#eef1f8", "#ffffff"], TX.flat);
  const COL = M(["#aab2c8", "#c4cbdc", "#dce1ec", "#eaeef5"], TX.paper);
  const CARD = M(["#c4cade", "#e0e4f0", "#f4f6fc", "#ffffff"], TX.paper);
  const BLUE = M(["#1c6cc0", "#2a90dc", "#48b4f0", "#78d0fc", "#b4e8ff", "#e4f8ff"], TX.paper);
  const TAGS = [["#e8606c", "#a82c40"], ["#f4b43c", "#b0741c"], ["#4cc484", "#228454"], ["#9c7ce8", "#6448ac"]];
  function card(x, y, w, h, tag, lines) {
    part(() => {
      box(x, y, w, h, 4, CARD, { t: 0.86, k: 0.2, b: 1 });
      box(x + 4, y + 4, 12, 5, 2, TAGS[tag][0]); line(x + 5, y + 8, x + 14, y + 8, TAGS[tag][1]);
      for (let i = 0; i < lines; i++) rect(x + 4, y + 12 + i * 5, w - 9 - (i % 2) * 10, 2, "#8891ab");
      ell(x + w - 7, y + h - 6, 3.6, 3.6, TAGS[(tag + 2) % 4][0]); px(x + w - 8, y + h - 8, "#ffffff");
    }, "#5c6684");
  }
  function board() {
    box(11, 19, 142, 126, 7, FRAME, { t: 0.66, k: 0.3, b: 3 });
    rect(13, 31, 138, 2, "#98a2bc");
    ["#e8606c", "#f4b43c", "#4cc484"].forEach((c, i) => { ell(18 + i * 9, 25, 2.8, 2.8, c); px(17 + i * 9, 24, "#ffffff"); });
    box(58, 22, 60, 6, 3, "#c4cbdc");
    box(136, 21, 12, 8, 3, "#7c88a8");
    for (let i = 0; i < 3; i++) {
      const x = 12 + i * 48;
      box(x, 37, 44, 104, 4, COL, { t: 0.5, k: 0.3, b: 1 });
      box(x + 5, 41, 22, 5, 2, "#6c7694");
      ell(x + 36, 44, 4, 4, ["#f4b43c", "#48b4f0", "#4cc484"][i]); px(x + 35, 42, "#ffffff");
    }
    card(15, 51, 38, 31, 0, 3); card(15, 87, 38, 22, 1, 1); card(15, 114, 38, 22, 3, 1);
    card(63, 51, 38, 26, 2, 2);
    card(111, 51, 38, 26, 3, 2);
  }
  function moving(cx, cy, ang, lifted) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const quad = (u, v, w, h) => [P(u, v), P(u + w, v), P(u + w, v + h), P(u, v + h)];
    if (lifted > 2) for (let y = -16; y <= 16; y++) for (let x = -20; x <= 20; x++) {
      const u = x * c + y * s, v = y * c - x * s;
      const sx = cx + x + lifted * 0.7, sy = cy + y + lifted;
      if (Math.abs(u) < 19.5 && Math.abs(v) < 14.5 && sx >= 0) { const i = Math.round(sy) * S + Math.round(sx); if (fb[i]) fb[i] = dim(fb[i]); }
    }
    part(() => {
      poly([P(-18, -15), P(18, -15), P(20, -13), P(20, 13), P(18, 15), P(-18, 15), P(-20, 13), P(-20, -13)], BLUE, { t: 0.64, k: 0.36, b: 2 });
      poly(quad(-16, -11, 14, 5), "#ffffff"); poly(quad(-15, -10, 12, 2), "#1c6cc0");
      for (let i = 0; i < 2; i++) poly(quad(-16, -2 + i * 5, 31 - i * 11, 2.6), "#14508c");
      const a = P(13, 9); ell(a[0], a[1], 3.6, 3.6, "#ffd05c"); px(a[0] - 1, a[1] - 1, "#ffffff");
      const h = P(-14, 9); for (let i = 0; i < 3; i++) { rect(h[0] + i * 4, h[1] + i * 4 * s / c, 2, 2, "#1c6cc0"); }
    }, "#0c3466");
  }
  function cursor(x, y, down) {
    part(() => {
      const d = down ? 1 : 0;
      poly([[x, y], [x, y + 22 - d], [x + 5, y + 17], [x + 9, y + 26 - d], [x + 14, y + 24 - d], [x + 10, y + 15], [x + 17, y + 15]], CARD, { t: 0.9, b: 1 });
    }, "#141428");
  }
  function scene(t) {
    cached("board", board, "#2c3452");
    // 移動量 0=中央列 1=右列
    const p = t < 4 ? 0 : t < 22 ? ease((t - 4) / 18) : t < 28 ? 1 : t < 46 ? 1 - ease((t - 28) / 18) : 0;
    const air = (t >= 2 && t < 25) || (t >= 27 && t < 47);
    const lift = air ? Math.min(1, t < 25 ? Math.min((t - 2) / 4, (25 - t) / 4) : Math.min((t - 27) / 4, (47 - t) / 4)) * 9 : 0;
    // 空いた場所の点線枠
    for (const x of [63, 111]) {
      const active = (x === 111) === (p > 0.5);
      for (let i = 0; i < 38; i++) if (((i + (active ? t : 0)) % 6) < 3) { const c = active ? "#2a90dc" : "#8891ab"; px(x + i, 83, c); px(x + i, 84, c); px(x + i, 114, c); px(x + i, 113, c); }
      for (let i = 0; i < 32; i++) if (((i + (active ? t : 0)) % 6) < 3) { const c = active ? "#2a90dc" : "#8891ab"; px(x, 83 + i, c); px(x + 1, 83 + i, c); px(x + 37, 83 + i, c); px(x + 36, 83 + i, c); }
    }
    const x = 82 + p * 48, y = 99 - lift - Math.sin(p * Math.PI) * 14;
    const ang = lift / 9 * (t < 27 ? 0.16 : -0.14);
    moving(x, y, ang, lift);
    cursor(x + 4, y + 1, air);
    if ((t >= 23 && t < 28) || t >= 47 || t < 2) {
      const k = t >= 23 && t < 28 ? t - 23 : (t + 1) % 48, cx = t >= 23 && t < 28 ? 130 : 82;
      for (const d of [-1, 1]) { line(cx + d * (21 + k * 0.5), 92, cx + d * (23 + k * 0.5), 89, "#2a90dc", 2); line(cx + d * (21 + k * 0.5), 99, cx + d * (23 + k * 0.5), 99, "#2a90dc", 2); line(cx + d * (21 + k * 0.5), 106, cx + d * (23 + k * 0.5), 109, "#2a90dc", 2); }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return web_kanban_card_drag_hi;
},
function(){
const animal_ringtail_cacomistle_hi = (() => {
  // 長い白黒縞尾と大瞳の可愛いカコミスル　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const FUR = M(["#2a1a1c", "#4a302a", "#6c4a38", "#90684a", "#b48c62", "#d2ae82"], TX.fur);
  const BELLY = M(["#9c7c64", "#c4a684", "#e4cca6", "#f8e8c8", "#fffaea"], TX.fur);
  const DARK = M(["#0c0812", "#1a121c", "#2c202a", "#46343a", "#68504c"], TX.fur);
  const WHITE = M(["#9c94a0", "#c4bcc0", "#e6e0dc", "#fbf7ee", "#ffffff"], TX.fur);
  const PINK = M(["#94485c", "#c46c78", "#e89494", "#ffc0b4"], TX.soft);
  const ROCK = M(["#2a2838", "#444254", "#646272", "#8a8892", "#b4b0b0"], TX.stone);
  function tufts(cx, cy, rx, ry, n, colors, len, a0, a1) {
    for (let i = 0; i < n; i++) {
      const th = a0 + (a1 - a0) * i / n, x = cx + Math.cos(th) * rx, y = cy + Math.sin(th) * ry;
      const k = len * (0.6 + hash(i, n) * 0.7);
      line(x - Math.cos(th) * 2, y - Math.sin(th) * 2, x + Math.cos(th + 0.5) * k, y + Math.sin(th + 0.5) * k, colors[i % colors.length]);
    }
  }
  function rock() {
    poly([[14, 144], [28, 132], [60, 128], [100, 130], [132, 136], [142, 146], [128, 154], [32, 154]], ROCK, { t: 0.48, k: 0.6, b: 3 });
    line(40, 140, 52, 146, "#2a2838"); line(52, 146, 50, 152, "#2a2838"); line(108, 138, 116, 148, "#2a2838");
    for (let i = 0; i < 30; i++) rect(22 + hash(i, 2) * 40, 131 + hash(i, 4) * 7, 2, 1, i % 2 ? "#5a8c48" : "#8cb45c");
  }
  function body() {
    tufts(66, 108, 30, 31, 46, ["#4a302a", "#90684a"], 5, 0, TAU);
    ell(66, 108, 30, 31, FUR);
    ell(62, 116, 17, 22, BELLY);
    tufts(62, 110, 12, 13, 18, ["#f8e8c8", "#c4a684"], 6, 0.3, 2.8);
    // 後ろ足と前足
    for (const s of [[43, 126, -1], [90, 126, 1]]) {
      ell(s[0], s[1], 14, 13, FUR, s[2] * 0.3);
      ell(s[0] + s[2] * 3, 139, 11, 5.4, BELLY);
      for (let i = -1; i <= 1; i++) line(s[0] + s[2] * 3 + i * 4, 140, s[0] + s[2] * 3 + i * 4, 144, "#4a302a");
    }
    for (const x of [57, 73]) {
      cap(x, 108, x - 1, 136, 6.4, 5, FUR);
      ell(x - 1, 138, 6.4, 4.6, BELLY);
      for (let i = -1; i <= 1; i++) line(x - 1 + i * 3, 139, x - 1 + i * 3, 142, "#4a302a");
    }
  }
  function ears() {
    for (const d of [-1, 1]) {
      const x = 64 + d * 29;
      poly([[x - d * 14, 40], [x - d * 4, 22], [x + d * 7, 14], [x + d * 13, 22], [x + d * 13, 40], [x + d * 6, 52]], FUR, { t: 0.5, k: 0.4, b: 2 });
      poly([[x - d * 8, 40], [x, 27], [x + d * 7, 21], [x + d * 9, 34], [x + d * 5, 46]], PINK, { t: 0.56, k: 0.3, b: 2 });
      for (let i = 0; i < 6; i++) line(x - d * 4 + d * i, 44 - i, x + d * (i - 1), 32 - i * 1.4, "#f8e8c8");
    }
  }
  function face(blink) {
    tufts(64, 61, 34, 27, 40, ["#6c4a38", "#b48c62", "#4a302a"], 6, -0.3, Math.PI + 0.3);
    ell(64, 60, 35, 29, FUR);
    ell(64, 40, 9, 12, DARK);
    for (const d of [-1, 1]) {
      const x = 64 + d * 17;
      // 目の周りの白い輪と黒い縁
      ell(x, 59, 15, 14, WHITE, d * 0.25);
      ell(x, 60, 10.6, 10.6, DARK);
      if (blink) { curve([[x - 7, 60], [x, 64], [x + 7, 60]], "#f8e8c8", 2); }
      else {
        ell(x, 60, 8.6, 9, "#0a0610");
        ell(x, 63, 6, 4.6, "#3a1c14"); ell(x, 64.5, 4, 2.4, "#7a3c1c");
        ell(x - 3, 56, 2.8, 2.8, "#ffffff"); rect(x + 3, 62, 2, 2, "#ffffff"); px(x + 2, 65, "#d8b4a0");
      }
    }
    ell(64, 76, 15, 11, WHITE);
    ell(64, 70, 5.4, 3.8, "#1c0c14"); ell(62, 69, 2, 1.2, "#9c6c74");
    line(64, 73, 64, 78, "#4a2830"); curve([[57, 77], [60, 80], [64, 78], [68, 80], [71, 77]], "#4a2830");
    px(64, 81, "#e8707c"); rect(62, 80, 4, 1, "#e8707c");
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) {
      curve([[64 + d * 11, 74 + i * 3], [64 + d * 26, 72 + i * 4], [64 + d * 40, 73 + i * 6]], "#fffaea");
      px(64 + d * 9, 75 + i * 2, "#8c6c64");
    }
  }
  function tail(w) {
    tube([[86, 130], [112, 135], [134, 122], [137, 98], [126 + w * 0.3, 76], [124 + w * 0.7, 54], [134 + w, 36], [146 + w * 0.6 - 3, 24]], s => (9 + 5 * Math.sin(s * Math.PI)) * (s > 0.93 ? 1 - (s - 0.93) * 6 : 1), (s, v, len) => {
      const q = (len + Math.abs(v) * 4 + noise(v * 6, len * 0.4) * 3) % 29;
      return s > 0.93 || (q > 15 && s > 0.08) ? DARK : WHITE;
    });
  }
  function scene(t) {
    cached("rock", rock, "#141020");
    const w = Math.round(Math.sin(t / 24 * TAU) * 6);
    cached("tail" + w, () => tail(w), "#180c14");
    cached("body", body, "#1c0e10");
    const tilt = Math.round(wave(t, 48) * 3.4), bob = Math.round(Math.abs(wave(t, 48)) * 1.4);
    cached("ears", ears, "#1c0e10", tilt * 1.2, bob, wave(t, 48) * 0.07);
    cached(t >= 34 && t < 37 ? "faceShut" : "face", () => face(t >= 34 && t < 37), "#1c0e10", tilt, bob, wave(t, 48) * 0.07);
    spark(t, 18, 20, 42, 5); spark(t, 42, 112, 112, 4);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return animal_ringtail_cacomistle_hi;
},
function(){
const dutch_sjoelen_board_hi = (() => {
  // 四つの門へ木盤を滑らせるスヨレン　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const BED = M(["#8a4c18", "#b06c24", "#d08c34", "#e8aa4a", "#f8c66a", "#ffde94"], TX.wood, 1);
  const RAIL = M(["#341408", "#56240c", "#7c3a14", "#a45620", "#c87a34", "#e8a458"], TX.wood);
  const DISC = M(["#5a2c14", "#86481c", "#b26c2a", "#da9842", "#f4c46c", "#ffe4a4"], TX.speck, 1);
  const BRASS = M(["#6a4410", "#a87c20", "#e0b83c", "#fff0a0"], TX.brush, 1);
  const GATE = [40, 68, 96, 124];
  function bed() {
    poly([[24, 14], [140, 14], [154, 142], [10, 142]], RAIL, { t: 0.56, k: 0.3, b: 3, a: 1.571 });
    poly([[31, 20], [133, 20], [143, 140], [21, 140]], BED, { t: 0.6, k: 0.34, b: 0, a: 1.55 });
    // 板の継ぎ目と照り
    for (const x of [[55, 52], [82, 82], [109, 112]]) { line(x[0], 58, x[1], 140, "#a0601c"); line(x[0] + 1, 58, x[1] + 1, 140, "#ffd488"); }
    for (let i = 0; i < 26; i++) { const y = 66 + i * 2.8; rect(40 - i * 0.4 + (i % 3), y, 2, 1, "#ffe8b0"); }
    line(31, 20, 21, 140, "#341408", 2); line(133, 20, 143, 140, "#341408", 2);
    line(24, 15, 11, 141, "#e8a458"); line(139, 15, 152, 141, "#56240c");
    // 手前の板
    poly([[10, 142], [154, 142], [153, 154], [11, 154]], RAIL, { t: 0.4, k: 0.4 });
    line(12, 143, 152, 143, "#e8a458");
    for (const x of [18, 146]) { dot(x, 148, 2.4, BRASS); px(x - 1, 147, "#ffffff"); }
    // 奥の得点室
    poly([[31, 20], [133, 20], [136, 48], [28, 48]], M(["#1c0c06", "#34180a", "#4c2410"], TX.wood), { t: 0.4, b: 0 });
    for (const x of [54, 82, 110]) { line(x, 20, x, 46, "#a45620", 2); line(x + 2, 22, x + 2, 46, "#1c0c06"); }
  }
  function disc(x, y, r) {
    part(() => {
      ell(x, y + 3, r, r * 0.58, "#6e3814");
      for (let i = -r; i <= r; i += 3) line(x + i, y + 2, x + i, y + 2 + r * 0.5 * Math.sqrt(1 - (i / r) ** 2), "#4a2008");
      ell(x, y, r, r * 0.58, DISC);
      ell(x, y, r * 0.66, r * 0.36, "#8a4c1c"); ell(x, y + 0.6, r * 0.62, r * 0.32, DISC);
      curve([[x - r * 0.75, y - r * 0.12], [x - r * 0.45, y - r * 0.4], [x, y - r * 0.48]], "#fff0c0");
    }, "#2c1004");
  }
  function gateBar() {
    part(() => {
      poly([[26, 30], [138, 30], [140, 56], [24, 56]], RAIL, { t: 0.66, k: 0.3, b: 3 });
      for (let i = 0; i < 4; i++) {
        const x = GATE[i];
        ell(x, 46, 11, 11, "#1c0a04"); rect(x - 11, 46, 23, 11, "#1c0a04");
        for (let k = 0; k <= 20; k++) { const th = Math.PI + k / 20 * Math.PI; px(x + Math.cos(th) * 12, 46 + Math.sin(th) * 12, "#f4bc70"); }
        line(x - 12, 46, x - 12, 56, "#f4bc70"); line(x + 12, 46, x + 12, 56, "#4a1c08");
        // 得点の点印
        const n = [2, 3, 4, 1][i];
        for (let k = 0; k < n; k++) { rect(x - n * 3 + k * 6 + 1, 25 + 7, 3, 3, "#fff0a0"); }
      }
    }, "#200a04");
    for (const x of [27, 54, 82, 110, 137]) { dot(x, 51, 2, BRASS); px(x - 1, 50, "#ffffff"); }
  }
  function scene(t) {
    cached("bed", bed, "#200c04");
    disc(42, 63, 10); disc(127, 76, 10.5); disc(52, 130, 14); disc(34, 134, 13);
    const x0 = 96, y0 = 122;
    let x = x0, y = y0, r = 14, moving = false;
    if (t >= 6 && t < 32) {
      const q = (t - 6) / 26, p = 1 - (1 - q) * (1 - q);
      x = x0 + (GATE[2] - x0) * p; y = y0 - (y0 - 36) * p; r = 14 - 4.6 * p; moving = true;
    }
    if (moving) {
      const speed = 1 - (t - 6) / 26;
      for (let k = -1; k <= 1; k++) for (let i = 0; i < speed * 30; i++) if (i % 3) px(x + k * 6 + i * 0.02, y + r * 0.6 + 5 + i + Math.abs(k) * -3, i < speed * 12 ? "#fff4d0" : "#ffdc94");
    }
    if (t < 32) disc(x, y, r);
    cached("gate", gateBar, "");
    if (t >= 30 && t < 40) {
      const k = t - 30;
      for (let i = 0; i < 7; i++) { const th = Math.PI + (i + 0.5) / 7 * Math.PI, d = 16 + k * 1.4; if (k < 7) line(GATE[2] + Math.cos(th) * d, 44 + Math.sin(th) * d, GATE[2] + Math.cos(th) * (d + 4), 44 + Math.sin(th) * (d + 4), "#fff6b8", 2); }
      spark(t, 31, GATE[2], 47, 9);
    }
    // 次の盤を置く
    if (t >= 34) disc(x0, y0 - Math.round((1 - ease((t - 34) / 10)) * 16), 14);
    spark(t, 2, 44, 70, 5); spark(t, 20, 138, 24, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dutch_sjoelen_board_hi;
},
function(){
const electric_sausage_roller_hi = (() => {
  // 銀ローラーが回るソーセージ焼き機　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const RED = M(["#3c060e", "#700c18", "#a41420", "#d42a2c", "#f4544a", "#ff9484"], TX.soft, 1);
  const CHROME = M(["#262a42", "#4a506c", "#7a829c", "#b0b8cc", "#e2e8f4", "#ffffff"], TX.brush, 1);
  const SAUSAGE = M(["#4a0e08", "#7c1e0c", "#ac3812", "#d45a1c", "#f08430", "#ffb458", "#ffdc9c"], TX.speck, 1);
  const BLACK = M(["#0c0a12", "#1c1824", "#322c3c", "#544c60"], TX.soft, 1);
  function body() {
    for (const x of [26, 128]) box(x, 134, 14, 12, 3, BLACK);
    // 天面の受け皿
    poly([[24, 38], [140, 38], [152, 104], [12, 104]], RED, { t: 0.62, k: 0.3, b: 3 });
    poly([[31, 44], [133, 44], [142, 98], [22, 98]], BLACK, { t: 0.4, k: -0.3, b: 2 });
    // 正面パネル
    box(12, 104, 140, 34, 8, RED, { t: 0.46, k: 0.45, b: 3 });
    line(18, 108, 146, 108, "#ff9484");
    box(22, 112, 46, 18, 4, CHROME, { t: 0.55 });
    for (let i = 0; i < 6; i++) rect(27 + i * 7, 116, 3, 10, "#262a42");
    for (const x of [96, 122]) {
      ell(x, 121, 10, 10, CHROME); ell(x, 121, 6.6, 6.6, BLACK);
      for (let i = 0; i < 9; i++) { const th = Math.PI * 0.75 + i / 8 * Math.PI * 1.5; px(x + Math.cos(th) * 12.6, 121 + Math.sin(th) * 12.6, "#ffd8c8"); }
    }
    line(96, 121, 93, 116, "#ffffff", 2); line(122, 121, 126, 117, "#ffffff", 2);
    box(72, 114, 12, 12, 4, BLACK);
  }
  function roller(y, x0, x1, r, t) {
    part(() => {
      for (let dy = -r; dy <= r; dy++) {
        const v = dy / (r + 0.3), base = light(0, v, Math.sqrt(1 - v * v));
        for (let x = x0; x <= x1; x++) {
          const band = Math.abs(v - 0.55) < 0.12 ? 0.25 : Math.abs(v + 0.05) < 0.1 ? -0.24 : 0;
          px(x, y + dy, tone(CHROME, base * 0.88 + band + 0.04, x, y + dy));
        }
      }
      // 回転する刻み目
      for (let k = 0; k < 4; k++) {
        const th = ((t / 24 + k / 4) % 1) * Math.PI - Math.PI / 2, yy = y + Math.sin(th) * r;
        for (let x = x0 + 4; x <= x1 - 4; x += 1) if ((x >> 3) & 1) px(x, yy, Math.abs(th) < 0.8 ? "#4a506c" : "#262a42");
      }
      for (const x of [x0 - 1, x1 + 1]) { ell(x, y, 3.5, r + 1.6, CHROME); ell(x, y, 1.4, r * 0.45, "#262a42"); }
    }, "#14142a");
  }
  function sausage(y, x0, x1, t, seed) {
    const bob = Math.round(wave(t, 12, seed) * 0.8), phase = ((t / 24 + seed * 0.17) % 1);
    part(() => {
      const mid = (x0 + x1) / 2;
      tube([[x0, y + bob - 1], [x0 + 20, y + bob + 1], [mid, y + bob + 2], [x1 - 20, y + bob + 1], [x1, y + bob - 1]], s => 5 + Math.sin(s * Math.PI) * 0.9, () => SAUSAGE);
      // 焼き目が回り込む
      for (let k = 0; k < 4; k++) {
        const th = ((phase + k / 4) % 1) * Math.PI * 1.3 - Math.PI * 0.65, yy = Math.sin(th) * 4.6;
        if (Math.abs(th) > 1.45) continue;
        for (let i = 0; i < 5; i++) {
          const x = x0 + 12 + i * (x1 - x0 - 24) / 4 + Math.round(th * 2);
          line(x - 4, y + bob + yy + 1, x + 2, y + bob + yy - 1, "#5a1408", 2); px(x + 4, y + bob + yy - 2, "#ffb458");
        }
      }
      for (let i = 0; i < 3; i++) line(x0 + 10 + i * 30 + (i % 2) * 4, y + bob - 3, x0 + 20 + i * 30, y + bob - 3, "#ffe8b8", 1);
      for (const e of [[x0 - 4, -1], [x1 + 4, 1]]) { dot(e[0], y + bob - 1, 2.4, SAUSAGE); line(e[0] + e[1] * 2, y + bob - 1, e[0] + e[1] * 5, y + bob - 3, "#e8a060", 2); }
    }, "#2c0804");
    // 脂の泡
    for (let i = 0; i < 6; i++) if ((t + i * 5 + seed * 7) % 12 < 4) px(x0 + 8 + ((i * 17 + seed * 9) % (x1 - x0 - 16)), y + bob + 5 - (i % 2), "#ffe8a0");
  }
  function rack(t) {
    const rows = [[50, 33, 131], [65, 30, 134], [81, 27, 137], [97, 24, 140]];
    roller(rows[0][0], rows[0][1], rows[0][2], 6, t);
    for (let i = 0; i < 3; i++) {
      const a = rows[i + 1];
      roller(a[0], a[1], a[2], 6 + (i > 0 ? 1 : 0), t);
      sausage((rows[i][0] + a[0]) / 2 - 3, 40 - i * 3, 124 + i * 3, t, i);
    }
  }
  function scene(t) {
    cached("body", body, "#24040a");
    const h = t % 12;
    cached("rack" + h, () => rack(h), "", 0, 0, 0, false);
    const on = wave(t, 16) > -0.2;
    ell(78, 120, 4, 4, on ? "#ffb030" : "#8a3c10"); ell(77, 119, 1.6, 1.6, on ? "#fff4b0" : "#d06820");
    // 湯気
    part(() => {
      for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) {
        const p = ((t + k * 24 + i * 9) % 48) / 48;
        const x = 52 + i * 30 + Math.sin(p * 9 + i) * 4, y = 40 - p * 24;
        const r = p < 0.15 ? p * 18 : (1 - p) * 3.4;
        if (r > 0.8) { ell(x, y, r, r, "#f8f4ff"); ell(x + r * 0.7, y + r * 1.1, r * 0.55, r * 0.55, "#e4def4"); }
      }
    }, "#a49cc0", false);
    spark(t, 6, 40, 52, 6); spark(t, 22, 138, 110, 5); spark(t, 38, 98, 80, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_sausage_roller_hi;
},
function(){
const brass_wing_page_anchor_hi = (() => {
  // 翼型で本の見開きを留める真鍮具　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const GOLD = M(["#4a2c08", "#7c500e", "#ac7c18", "#d8a82a", "#f6d04c", "#ffee94", "#fffce0"], TX.brush, 1);
  const PAGE = M(["#a8926c", "#ccb890", "#e8d8b4", "#f8eed4", "#fffcee"], TX.paper);
  const COVER = M(["#0c1c2c", "#143044", "#1e4a62", "#2e6a80", "#4a92a0"], TX.leather);
  const GEM = M(["#0c2c5c", "#14549c", "#2090d4", "#6cd4f4", "#e0fcff"], TX.flat, 1);
  function book() {
    poly([[10, 84], [78, 92], [86, 92], [154, 84], [156, 140], [88, 154], [76, 154], [8, 140]], COVER, { t: 0.5, k: 0.5, b: 3 });
    for (const d of [-1, 1]) {
      const X = x => 82 + d * x;
      const top = [[X(2), 92], [X(14), 81], [X(34), 77], [X(52), 79], [X(68), 82]];
      const bot = [[X(68), 134], [X(48), 135], [X(30), 137], [X(14), 141], [X(2), 147]];
      // 重なった紙の厚み
      for (let k = 6; k >= 2; k -= 2) poly([[X(2), 147 + k * 0.7], [X(14), 141 + k], [X(30), 137 + k], [X(48), 135 + k], [X(68), 134 + k], [X(68), 130], [X(2), 140]], PAGE, { t: 0.34 + (k % 4) * 0.08, k: 0.1, b: 1 });
      poly(spline(top, 4).concat(spline(bot, 4)), PAGE, { t: d < 0 ? 0.76 : 0.66, k: 0.2, b: 1 });
      for (let i = 0; i < 26; i++) {
        const t2 = 0.62 - Math.abs(i - 8) * 0.012;
        if (i < 13) area(X(2) - (d > 0 ? 0 : i), 90, X(2) + (d > 0 ? i : 0), 143, PAGE, (x, y) => Math.abs(x - X(i)) < 0.6 && y > 93 - i * 0.7 && y < 144 - i * 0.5 ? 0.2 + i * 0.045 + (t2 - 0.6) : null);
      }
      // 本文の行
      for (let r = 0; r < 8; r++) {
        const y = 92 + r * 5.6;
        const len = 40 - ((r * 7 + (d > 0 ? 3 : 0)) % 17);
        for (let x = 16; x < 16 + len; x++) if ((x * 7 + r * 3) % 11 > 1) px(X(x), y - Math.sin((x - 2) / 66 * Math.PI) * 6 + 2, "#8c7a68");
      }
      line(X(68), 82, X(68), 134, "#a8926c");
    }
    line(82, 92, 82, 148, "#5c4a38", 2);
    curve([[84, 146], [90, 150], [92, 156]], "#c4283c", 3);
  }
  function wings() {
    // 背に差すU字脚
    for (const d of [-1, 1]) tube([[82 + d * 3, 72], [82 + d * 8, 92], [82 + d * 6, 122], [82, 132]], s => 3.4 - s, () => GOLD);
    for (const d of [-1, 1]) {
      const X = x => 82 + d * x;
      const feather = (x0, y0, x1, y1, r) => {
        part(() => {
          tube([[X(x0), y0], [X((x0 + x1) / 2 + 2), (y0 + y1) / 2 - 1], [X(x1), y1]], s => r * (s > 0.7 ? 1 - (s - 0.7) * 2.4 : 0.7 + s * 0.43), () => GOLD);
          curve([[X(x0), y0], [X((x0 + x1) / 2 + 2), (y0 + y1) / 2 - 1], [X(x1 - 4), y1 + 2]], "#7c500e");
        }, "#3a2004");
      };
      // 風切羽・中雨覆・小雨覆
      feather(36, 50, 71, 14, 5.4); feather(34, 56, 71, 28, 5.4); feather(30, 61, 68, 42, 5.4);
      feather(26, 66, 60, 56, 5); feather(21, 70, 48, 68, 4.6); feather(16, 72, 34, 77, 4);
      feather(18, 48, 50, 30, 5); feather(14, 56, 46, 44, 5); feather(10, 62, 38, 58, 4.6); feather(8, 68, 28, 68, 4.4);
      part(() => {
        tube([[X(4), 68], [X(14), 52], [X(32), 42], [X(46), 34], [X(58), 22]], s => 7 - s * 4.4, () => GOLD);
        for (let i = 0; i < 6; i++) { const x = 9 + i * 6.4, y = 60 - i * 4.6; curve([[X(x - 3), y - 2], [X(x + 1), y + 4], [X(x + 6), y - 4]], "#7c500e"); curve([[X(x - 2), y - 3], [X(x + 1), y + 2], [X(x + 5), y - 5]], "#ffee94"); }
      }, "#3a2004");
    }
    part(() => {
      ell(82, 70, 11, 13, GOLD);
      ell(82, 70, 7.6, 9.4, "#5c3a0a"); ell(82, 70, 6.4, 8, GEM);
      rect(79, 65, 3, 3, "#ffffff"); px(83, 74, "#c0f4ff");
      ell(82, 54, 4.4, 4.4, GOLD); px(80, 52, "#ffffff");
    }, "#2c1804");
  }
  function scene(t) {
    cached("book", book, "#06121c");
    const hover = Math.round(wave(t, 48) * 1.2);
    cached("wings", wings, "#2c1804", 0, hover);
    // 左右へ移ろう光の帯
    const off = Math.sin(t / 48 * TAU) * 68;
    for (let y = 8; y < 84; y++) for (let x = 8; x < 156; x++) {
      const d = x - (82 + off) + (y - 48) * 0.45;
      if (Math.abs(d) > 8 && Math.abs(d - 14) > 2) continue;
      const i = y * S + x, c = fb[i];
      if (!c || (c & 255) < 110 || (c >> 16 & 255) > (c & 255) * 0.75) continue;
      const k = Math.abs(d) < 3 ? 0.82 : Math.abs(d) < 8 ? ((x + y) & 1 ? 0.55 : 0.34) : 0.4;
      fb[i] = mix(c, rgb("#fffef0"), k);
    }
    spark(t, 0, 82 + 62, 30, 7); spark(t, 12, 112, 34, 5); spark(t, 24, 20, 30, 7); spark(t, 36, 52, 34, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_wing_page_anchor_hi;
},
function(){
const wicker_tilt_laundry_cabinet_hi = (() => {
  // 扉が手前に傾く籐編みの洗濯収納棚　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const PAINT = M(["#8c86a0", "#b8b2c0", "#dcd6d8", "#f2eee8", "#fffdf6"], TX.wood);
  const WICKER = M(["#5c3814", "#8a5a22", "#b88434", "#dcaa50", "#f4ce7c", "#ffeab0"], TX.soft);
  const SACK = M(["#9890a8", "#c4bec8", "#e8e2dc", "#fbf7ee", "#ffffff"], TX.weave);
  const DARK = M(["#100a10", "#201620", "#342832"], TX.wood);
  const TOWEL = M(["#1c5c6c", "#2c8c94", "#48b4b0", "#7cd8cc"], TX.fur);
  const POT = M(["#7a2c14", "#b04c24", "#d87440", "#f4a468"], TX.speck, 1);
  const LEAF = M(["#14401c", "#22682a", "#409838", "#70c048", "#b0e470"], TX.soft);
  function carcass() {
    // 脚
    for (const x of [34, 120]) cap(x + 5, 140, x + 3 + (x > 80 ? 4 : 0), 153, 4.6, 2.6, PAINT);
    // 天板と側枠
    poly([[36, 40], [128, 40], [134, 50], [30, 50]], PAINT, { t: 0.82, k: 0.2 });
    box(30, 49, 104, 8, 2, PAINT, { t: 0.58 });
    box(33, 56, 98, 87, 2, PAINT, { t: 0.56, k: 0.3 });
    rect(40, 61, 84, 75, "#8c86a0");
    area(42, 63, 121, 134, DARK, (x, y) => 0.5 - (y < 72 ? 0.3 : 0) - (x < 50 ? 0.2 : 0));
    // 中の白い布袋
    cap(46, 68, 118, 68, 2, 2, PAINT);
    tube([[82, 72], [82, 96], [82, 118]], s => 24 + Math.sin(s * 2.6) * 12 - s * 4, () => SACK);
    for (const x of [62, 72, 92, 102]) curve([[x + (82 - x) * 0.3, 74], [x, 96], [x - 2 + (x > 82 ? 4 : 0), 124]], "#b0a8bc");
    curve([[60, 74], [82, 82], [104, 74]], "#3c6cb0", 2); curve([[60, 72], [82, 79], [104, 72]], "#88b0e0");
    for (const x of [58, 106]) line(x, 68, x + (x < 82 ? 4 : -4), 77, "#e8e2dc", 3);
    // 下の幕板
    box(33, 135, 98, 8, 1, PAINT, { t: 0.6 });
  }
  function top() {
    for (let i = 0; i < 3; i++) box(44 + i, 33 - i * 6, 34 - i * 2, 7, 3, i === 1 ? SACK : TOWEL, { t: 0.56, k: 0.4 });
    for (let x = 48; x < 76; x += 3) px(x, 36, "#e8fffc");
    poly([[100, 33], [118, 33], [115, 45], [103, 45]], POT, { t: 0.56, k: 0.5 });
    box(98, 30, 22, 5, 2, POT, { t: 0.7 });
    for (const q of [[101, 23, -0.8], [110, 19, 0], [118, 24, 0.8], [105, 26, -0.3], [115, 27, 0.4]]) {
      ell(q[0], q[1], 4.4, 8, LEAF, q[2]); line(109, 30, q[0], q[1], "#b0e470");
    }
  }
  // o=扉の開き(0〜1)
  function door(o) {
    const yTop = 61 + o * 26, spread = o * 9, yBot = 136;
    const xl = v => 40 - spread * (1 - v), xr = v => 124 + spread * (1 - v);
    // 側板の扇形(開いたとき)
    part(() => {
      for (let y = Math.round(yTop); y <= yBot; y++) {
        const v = (y - yTop) / (yBot - yTop);
        const a = xl(v), b = xr(v), w = b - a;
        for (let x = Math.round(a); x <= b; x++) {
          const u = (x - a) / w * 84, q = v * 75;
          let t, m = PAINT;
          if (u < 7 || u > 77 || q < 7 || q > 68) {
            t = 0.74 - v * 0.14 - (u > 77 ? 0.12 : 0) + (u < 1.4 || q < 1.4 ? 0.2 : 0) - (u > 82.6 || q > 73.6 ? 0.24 : 0);
          } else if (u < 9 || q < 9) { t = 0.2; m = WICKER; }
          else {
            const cu = Math.floor((u - 9) / 6), cv = Math.floor((q - 9) / 6), fu = ((u - 9) % 6) / 6, fv = ((q - 9) % 6) / 6;
            const horiz = (cu + cv) & 1;
            const across = horiz ? fv : fu, along = horiz ? fu : fv;
            m = WICKER;
            t = 0.34 + Math.sin(across * Math.PI) * 0.46 + Math.sin(along * Math.PI) * 0.14 - 0.08;
            if (across < 0.17) t = 0.06;
          }
          px(x, y, tone(m, t, x, y));
        }
      }
    }, "#4a3820");
    const ky = Math.round(yTop + (yBot - yTop) * 0.05);
    box(74, ky, 16, 5, 2, M(["#6a4a14", "#b08c2c", "#ecd060", "#fff8c0"], TX.brush));
  }
  function scene(t) {
    cached("carcass", carcass, "#2c2438");
    cached("top", top, "#181828");
    const o = t < 6 ? 0 : t < 18 ? ease((t - 6) / 12) : t < 30 ? 1 : t < 42 ? 1 - ease((t - 30) / 12) : 0;
    const k = Math.round(o * 12);
    cached("door" + k, () => door(k / 12), "#4a3820");
    if (t >= 42 && t < 46) for (const d of [-1, 1]) { line(82 + d * 54, 62, 82 + d * 62, 58, "#c8a860", 2); line(82 + d * 55, 70, 82 + d * 63, 70, "#c8a860", 2); }
    spark(t, 20, 70, 80, 5); spark(t, 34, 116, 45, 5); spark(t, 0, 104, 96, 4);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wicker_tilt_laundry_cabinet_hi;
},
function(){
const portable_satellite_phone_hi = (() => {
  // 太いアンテナが伸びる頑丈衛星電話　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const GREY = M(["#14141e", "#262834", "#3c404e", "#585e6e", "#7c8494", "#a8b0be"], TX.speck, 1);
  const YELLOW = M(["#6a3c04", "#a86804", "#d89408", "#f8bc18", "#ffdc4c", "#fff4a8"], TX.soft, 1);
  const RUBBER = M(["#08080e", "#14141e", "#24242e", "#3a3a48", "#585868"], TX.leather, 1);
  const LCD = M(["#0c3424", "#146038", "#249454", "#4cc870", "#9cf4a0"], TX.flat);
  const KEY = M(["#4c5464", "#788094", "#aab2c2", "#d8dee8", "#ffffff"], TX.soft, 1);
  function phone() {
    // 太い衛星アンテナ
    cap(64, 68, 58, 38, 8.5, 7.5, RUBBER);
    cap(58, 38, 55, 20, 6.5, 6.5, RUBBER);
    cap(55, 20, 54, 14, 5.4, 5, GREY);
    for (let i = 0; i < 6; i++) { const y = 42 + i * 4.4, x = 58.6 + (y - 38) * 0.2; line(x - 8, y + 1.6, x + 7, y - 1.4, "#08080e"); line(x - 7, y + 2.8, x + 7, y - 0.2, "#585868"); }
    line(51, 22, 57, 36, "#7c8494", 2);
    cap(63, 64, 65, 72, 10, 10, YELLOW);
    // 側面ボタン
    box(43, 88, 8, 24, 3, YELLOW); box(43, 116, 8, 12, 3, RUBBER);
    // 本体
    box(49, 64, 74, 90, 13, YELLOW, { t: 0.56, k: 0.5, b: 3 });
    box(55, 70, 62, 79, 9, GREY, { t: 0.46, k: 0.4, b: 3 });
    for (const c of [[52, 66], [106, 66], [52, 138], [106, 138]]) box(c[0], c[1], 14, 14, 6, RUBBER, { t: 0.5 });
    for (let i = 0; i < 6; i++) rect(73 + i * 5, 73, 3, 2, "#08080e");
    // 画面
    box(61, 78, 50, 31, 3, RUBBER, { t: 0.3 });
    box(64, 81, 44, 25, 1, LCD, { t: 0.56, k: 0.3, b: 0 });
    // キー
    box(62, 113, 14, 7, 3, M(["#0c5424", "#1c8c3c", "#44c05c", "#a0f0a8"], TX.soft));
    box(96, 113, 14, 7, 3, M(["#640c14", "#a41c24", "#e04040", "#ffa090"], TX.soft));
    ell(86, 117, 7, 5, KEY); ell(86, 117, 2.6, 2, "#4c5464");
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = 63 + c * 16, y = 123 + r * 8;
      box(x, y, 14, 6, 2, KEY, { t: 0.66, b: 1 });
      for (let k = 0; k <= (r + c) % 3; k++) rect(x + 6 - ((r + c) % 3) * 1.5 + k * 3, y + 2, 2, 2, "#262834");
    }
  }
  function scene(t) {
    cached("phone", phone, "#08060e");
    // 画面：信号・衛星・受信波形
    const lvl = 1 + Math.floor((t % 24) / 6);
    for (let i = 0; i < 4; i++) rect(68 + i * 4, 91 - i * 2, 3, 3 + i * 2, i < lvl ? "#d8ffd0" : "#146038");
    rect(95, 84, 9, 5, "#0c3424"); rect(96, 85, 7, 3, "#9cf4a0"); rect(104, 85, 1, 3, "#0c3424");
    for (let i = 0; i < 2; i++) rect(96 + i * 3, 85, 2, 3, i * 24 < t ? "#146038" : "#9cf4a0");
    for (let x = 67; x < 106; x++) px(x, 100 + Math.sin(x * 0.55 - t / 48 * TAU * 4) * 2.6 * Math.sin((x - 67) / 39 * Math.PI), "#d8ffd0");
    const sx = 87 + wave(t, 48) * 3;
    rect(sx - 1, 87, 3, 3, "#d8ffd0"); rect(sx - 6, 87, 4, 2, "#9cf4a0"); rect(sx + 3, 87, 4, 2, "#9cf4a0");
    if (t % 16 < 8) { ell(114, 74, 2.4, 2.4, "#48d8ff"); px(113, 73, "#ffffff"); } else ell(114, 74, 2.4, 2.4, "#145070");
    // アンテナ先の三連電波
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 8) % 24) / 24, r = 12 + p * 30;
      part(() => {
        for (const mid of [Math.PI * 1.04, -0.14]) {
          const span = 0.66 * (p > 0.75 ? 1 - (p - 0.75) * 2.6 : 1);
          for (let i = 0; i <= 60; i++) {
            const th = mid - span + i / 60 * span * 2, w = p < 0.6 ? 3 : 2;
            const x = 54 + Math.cos(th) * r, y = 30 + Math.sin(th) * r * 0.82;
            if (y < 8) continue;
            rect(x, y, w, w, p < 0.33 ? "#c8f4ff" : p < 0.66 ? "#48c4ff" : "#1c78e0");
          }
        }
      }, "#0c3478", false);
    }
    spark(t, 8, 56, 13, 5, "#a8e8ff"); spark(t, 30, 118, 70, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_satellite_phone_hi;
},
function(){
const stone_labyrinth_plaza_hi = (() => {
  // 同心円の石敷きが巡る広場の迷路床　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), lay = new Uint32Array(N), lay2 = new Uint32Array(N);
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const colorCache = {}, store = {};
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function rgb(h) {
    let c = colorCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colorCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  // 質感：明るさの増減を返す
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.14 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5.5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.09, y * 0.9) - 0.5) * 0.12; },
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.17,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.06 : -0.07) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.34 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.24 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? 0.13 : 0),
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.34,
    paper: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.05 + (hash(x, y) > 0.965 ? -0.06 : 0),
    gloss: (x, y) => { const w = noise(x * 0.06 + 3, y * 0.28); return w > 0.66 ? (w - 0.66) * 0.6 : 0; }
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, sh) {
    const src = list.map(rgb), r = [];
    for (let i = 0; i < src.length; i++) { r.push(src[i]); if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5)); }
    return { r: r, tex: tex || TX.soft, sh: sh || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    t += m.tex(u === undefined ? x : u, v === undefined ? y : v) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07;
    let k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function light(nx, ny, nz) { const d = -0.46 * nx - 0.58 * ny + 0.67 * nz; return 0.1 + (d > 0 ? d * 0.88 : d * 0.1); }
  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = typeof c === "string" ? rgb(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // fnが明るさを返す自由な形(nullは塗らない)
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) px(x, y, tone(m, t, x, y));
    }
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string", ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R + 1; y++) for (let x = Math.floor(cx - R); x <= cx + R + 1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
      if (d > 1) continue;
      if (flat) { px(x, y, m); continue; }
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = light(nx, ny, nz);
      if (ny > 0.45 && d > 0.74) t += 0.1;
      if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
      px(x, y, tone(m, t, x, y));
    }
  }
  // 先細りの丸棒。質感は軸方向に沿う
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string", R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R + 1; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R + 1; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (ny > 0.4 && d > 0.7) t += 0.1;
        if (m.sh) { const h = -0.32 * nx - 0.42 * ny + 0.85 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.sh; }
        px(x, y, tone(m, t, x, y, s * len, ((x - x0) * -dy + (y - y0) * dx) / len + 40));
      }
    }
  }
  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // o: t=基準の明るさ k=傾斜 b=面取り幅 a=質感の向き
  function poly(p, m, o) {
    o = o || {};
    const flat = typeof m === "string";
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.55 : o.t, k = o.k === undefined ? 0.42 : o.k, bv = o.b === undefined ? 2 : o.b;
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0);
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inPoly(p, x + 0.03, y + 0.03)) continue;
      if (flat) { px(x, y, m); continue; }
      let t = base + k * (0.5 - ((x - a) / (c - a || 1) * 0.42 + (y - b) / (d - b || 1) * 0.58));
      if (bv) {
        if (!inPoly(p, x - bv * 0.6, y - bv)) t += 0.2;
        else if (!inPoly(p, x + bv * 0.6, y + bv)) t -= 0.2;
      }
      px(x, y, tone(m, t, x, y, x * ca + y * sa, y * ca - x * sa + 200));
    }
  }
  function box(x, y, w, h, r, m, o) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const c of cs) for (let i = 0; i <= 3; i++) { const a = (c[2] + i / 3) * Math.PI / 2; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    poly(p, m, o);
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1, h = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (k === 1) px(x, y, c); else rect(x, y, k, k, c);
    }
  }
  function spline(p, n) {
    const out = [], k = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < k; s++) {
        const t = s / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p), c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  const tubeD = new Float32Array(N), tubeS = new Float32Array(N), tubeV = new Float32Array(N), tubeNx = new Float32Array(N), tubeNy = new Float32Array(N);
  // 曲線に沿う太い管。rf(s)=半径、mf(s,横位置,長さ方向の画素)=素材
  function tube(p, rf, mf) {
    const q = spline(p, 6), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1] || 1;
    tubeD.fill(9);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 1; i < q.length; i++) {
      const x0 = q[i - 1][0], y0 = q[i - 1][1], dx = q[i][0] - x0, dy = q[i][1] - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
      const R = rf(acc[i] / total) + 1;
      const xa = Math.max(1, Math.floor(Math.min(x0, x0 + dx) - R)), xb = Math.min(S - 2, Math.ceil(Math.max(x0, x0 + dx) + R));
      const ya = Math.max(1, Math.floor(Math.min(y0, y0 + dy) - R)), yb = Math.min(S - 2, Math.ceil(Math.max(y0, y0 + dy) + R));
      a = Math.min(a, xa); b = Math.min(b, ya); c = Math.max(c, xb); d = Math.max(d, yb);
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, pos = (acc[i - 1] + s * len) / total, w = rf(pos) + 0.3;
        const dd = (ex * ex + ey * ey) / (w * w), j = y * S + x;
        if (dd < tubeD[j]) {
          tubeD[j] = dd; tubeS[j] = pos; tubeNx[j] = ex / w; tubeNy[j] = ey / w;
          tubeV[j] = ((x - x0) * -dy + (y - y0) * dx) / len / w;
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      const j = y * S + x, dd = tubeD[j];
      if (dd > 1) continue;
      const m = mf(tubeS[j], tubeV[j], tubeS[j] * total);
      if (typeof m === "string") { px(x, y, m); continue; }
      let t = light(tubeNx[j], tubeNy[j], Math.sqrt(1 - dd));
      if (tubeNy[j] > 0.4 && dd > 0.7) t += 0.09;
      px(x, y, tone(m, t, x, y, tubeS[j] * total, tubeV[j] * 9 + 40));
    }
  }
  function ink(c) { return pack(16 + (c & 255) * 0.24 | 0, 7 + (c >> 8 & 255) * 0.18 | 0, 24 + (c >> 16 & 255) * 0.24 | 0); }
  function dim(c) { return pack((c & 255) * 0.7 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.76 | 0); }
  // 別の層に描いてから輪郭と落ち影を付けて重ねる。line=""で輪郭なし
  function compose(lay, fb, outline, shadow) {
    if (bx1 < bx0) return;
    const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 4); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 3); x++) {
        const i = y * S + x;
        if (lay[i]) { fb[i] = lay[i]; continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) fb[i] = fixed || ink(n);
        else if (shadow !== false && fb[i] && y > 3 && x > 2 && lay[i - S * 3 - 2]) fb[i] = dim(fb[i]);
      }
    }
  }
  // cachedの中で呼ばれた場合は2枚目の層を使う
  function part(fn, outline, shadow) {
    const nested = g !== fb, src = nested ? lay2 : lay, dst = g, keep = [bx0, by0, bx1, by1];
    src.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
    g = src; fn(); g = dst;
    compose(src, dst, outline, shadow);
    if (nested) { bx0 = Math.min(bx0, keep[0]); by0 = Math.min(by0, keep[1]); bx1 = Math.max(bx1, keep[2]); by1 = Math.max(by1, keep[3]); }
  }
  // 静止部品は1回だけ描いて使い回す。shearは横位置に比例した上下の傾き
  function cached(key, fn, outline, dx, dy, shear, shadow) {
    let c = store[key];
    if (!c) {
      const sx = ox, sy = oy; ox = oy = 0;
      lay.fill(0); bx0 = by0 = S; bx1 = by1 = 0;
      g = lay; fn(); g = fb; ox = sx; oy = sy;
      const idx = [], col = [], edge = [], under = [];
      const fixed = outline ? rgb(outline) : 0, hasLine = outline !== "";
      for (let i = S; i < N - S; i++) {
        if (lay[i]) { idx.push(i); col.push(lay[i]); continue; }
        const n = lay[i - S] || lay[i - 1] || lay[i + 1] || lay[i + S];
        if (n && hasLine) { edge.push(i, fixed || ink(n)); }
        else if (i > S * 4 && lay[i - S * 3 - 2]) under.push(i);
      }
      c = store[key] = { idx: idx, col: col, edge: edge, under: under };
    }
    const ddx = Math.round(dx || 0), ddy = Math.round(dy || 0), k = shear || 0;
    const at = i => {
      const x = i % S + ddx, y = (i / S | 0) + ddy + (k ? Math.round(k * (i % S - 82)) : 0);
      return x < 1 || y < 1 || x > S - 2 || y > S - 2 ? -1 : y * S + x;
    };
    if (shadow !== false) for (const i of c.under) { const j = at(i); if (j >= 0 && fb[j]) fb[j] = dim(fb[j]); }
    for (let n = 0; n < c.edge.length; n += 2) { const j = at(c.edge[n]); if (j >= 0) fb[j] = c.edge[n + 1]; }
    for (let n = 0; n < c.idx.length; n++) { const j = at(c.idx[n]); if (j >= 0) fb[j] = c.col[n]; }
  }
  // 十字のきらめき(8コマで明滅)
  function spark(t, at, x, y, r, c) {
    const d = ((t - at) % 48 + 48) % 48;
    if (d >= 8) return;
    const len = Math.round(r * [0.3, 0.55, 0.8, 1, 1, 0.75, 0.5, 0.25][d]);
    for (let i = 1; i <= len; i++) {
      const col = i > len * 0.55 ? (c || "#ffe58a") : "#ffffff";
      px(x - i, y, col); px(x + i, y, col); px(x, y - i, col); px(x, y + i, col);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
  }
  function wave(t, period, phase) { return Math.sin(t / period * TAU + (phase || 0)); }
  function ease(v) { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); }

  const WHITE = M(["#8c8494", "#b4aca8", "#d4ccbc", "#ece4d0", "#fcf6e4"], TX.stone);
  const DARK = M(["#1e1c2a", "#32303e", "#4a4854", "#66646e", "#8a8890"], TX.stone);
  const SIDE = M(["#2c2428", "#4c3e3c", "#6e5c50", "#907c68", "#b4a084"], TX.stone);
  const GOLD = M(["#8a5a10", "#c8901c", "#f4c438", "#ffe874", "#fffce0"], TX.flat);
  const CX = 82, CY = 79, K = 0.76;
  // 七重の輪。gapは各輪の切れ目の角度
  const RAD = [68, 59.6, 51.2, 42.8, 34.4, 26, 17.6];
  const GAP = [1.57, -0.7, 2.6, 0.5, -2.2, 1.2, -1.3];
  const at = (r, th) => [CX + Math.cos(th) * r, CY + Math.sin(th) * r * K];
  const route = [];
  (function() {
    for (let i = 0; i < 6; i++) {
      const r = RAD[i] - 4.2, a = GAP[i], b = GAP[i + 1];
      let d = ((b - a) % TAU + TAU) % TAU;
      if (d > Math.PI) d -= TAU;
      const n = Math.ceil(Math.abs(d) * r);
      for (let k = 0; k <= n; k++) route.push(at(r, a + d * k / n));
      for (let k = 1; k <= 8; k++) route.push(at(r - k * 1.05, b));
    }
    for (let k = 1; k <= 14; k++) route.push(at(13.4 - k * 0.96, GAP[6]));
  })();
  function plaza() {
    // 縁石の厚み
    for (let x = CX - 73; x <= CX + 73; x++) {
      const u = (x - CX) / 73.3, y = CY + Math.sqrt(1 - u * u) * 73 * K;
      const joint = (Math.asin(u) * 9 + 20) % 1 < 0.1;
      for (let j = -1; j <= 14; j++) px(x, y + j, joint ? "#2c2428" : tone(SIDE, 0.66 - u * 0.3 - j / 30, x, Math.round(y + j)));
    }
    for (let y = CY - 57; y <= CY + 57; y++) for (let x = CX - 74; x <= CX + 74; x++) {
      const dx = x - CX, dy = (y - CY) / K, r = Math.hypot(dx, dy);
      if (r > 73.3) continue;
      const th = Math.atan2(dy, dx);
      if (r > 68) {
        const seg = (th / TAU + 0.5) * 32, f = seg % 1;
        px(x, y, tone(WHITE, f < 0.07 ? 0.14 : 0.66 - (dx + dy) / 500 + (hash(seg | 0, 3) - 0.5) * 0.2 + (r > 72 ? (dy < 0 ? -0.2 : 0.24) : 0), x, y));
        continue;
      }
      let ring = 0;
      while (ring < 6 && r <= RAD[ring + 1]) ring++;
      if (r <= 17.6) ring = 6;
      const outer = RAD[ring];
      const gap = Math.abs((((th - GAP[ring]) % TAU) + TAU + Math.PI) % TAU - Math.PI) * outer;
      // 輪の外側は濃い丸石の壁、内側は白い敷石の道
      if (outer - r < 3.4 && gap > 5.5) {
        const n = Math.max(8, Math.round(outer * TAU / 6)), s = (th / TAU + 0.5) * n, f = s % 1 - 0.5, q = (outer - r) / 3.4 - 0.5;
        const d = f * f * 4 + q * q * 3.4;
        px(x, y, tone(DARK, d > 0.95 ? 0.02 : 0.66 - f * 0.5 + q * 0.6 - d * 0.2 + (hash(s | 0, ring) - 0.5) * 0.24, x, y));
      } else {
        const n = Math.max(6, Math.round(outer * TAU / 11)), s = (th / TAU + 0.5) * n + ring * 0.4, f = s % 1;
        const shade = outer - r >= 3.4 && outer - r < 5 && gap > 5.5 ? -0.26 : 0;
        px(x, y, tone(WHITE, f < 1.1 / (outer * TAU / n) ? 0.28 : 0.7 + (hash(s | 0, ring + 9) - 0.5) * 0.26 - (dx + dy) / 620 + shade, x, y));
      }
    }
    // 中央の紋章
    ell(CX, CY, 10, 10 * K, "#4a4854"); ell(CX, CY, 8.4, 8.4 * K, WHITE);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8, p = at(i % 2 ? 4.5 : 8, a); line(CX, CY, p[0], p[1], i % 2 ? "#c8901c" : "#8a5a10", i % 2 ? 1 : 2); }
    ell(CX, CY, 3, 2.3, GOLD);
    // 苔と欠け
    for (let i = 0; i < 90; i++) { const th = hash(i, 1) * TAU, p = at(68 + hash(i, 2) * 4, th); if (Math.sin(th) > -0.2 || i % 3 === 0) rect(p[0], p[1], 2, 1, i % 2 ? "#5c8440" : "#8cac54"); }
  }
  function scene(t) {
    cached("plaza", plaza, "#18141c");
    const n = route.length;
    for (let i = 0; i < 6; i++) {
      const p = ((t / 48 + i) / 6) % 1;
      for (let k = 9; k >= 1; k--) {
        const j = Math.floor(p * n) - k * 3;
        if (j >= 0) rect(route[j][0] - (k < 4 ? 1 : 0), route[j][1], k < 4 ? 2 : 1, k < 6 ? 2 : 1, k < 4 ? "#ffd84c" : k < 7 ? "#e8a420" : "#b87818");
      }
      const q = route[Math.min(n - 1, Math.floor(p * n))];
      part(() => { ell(q[0], q[1], 3, 2.8, GOLD); rect(q[0] - 1, q[1] - 1, 2, 2, "#ffffff"); }, "#8a4808", false);
    }
    const pulse = wave(t, 8) > 0;
    for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) line(CX + d[0] * 11, CY + d[1] * 9, CX + d[0] * (pulse ? 14 : 13), CY + d[1] * (pulse ? 12 : 11), "#ffe874", 2);
    spark(t, 6, CX, CY - 2, 7); spark(t, 22, 24, 58, 5); spark(t, 38, 134, 112, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_labyrinth_plaza_hi;
}
]);
