window.pixelBatch("8051-hi",[
function(){
const fx_solar_corona_wave_hi = (() => {
  // 太陽炎がうねる黄金コロナの衝撃輪　12fps・48コマ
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

  const BINS = 480, C = 82, pix = [];
  for (let y = 4; y < S - 4; y++) for (let x = 4; x < S - 4; x++) {
    const r = Math.hypot(x - C, y - C);
    if (r < 72) pix.push(x, y, r, Math.floor((Math.atan2(y - C, x - C) / TAU + 0.5) * BINS) % BINS, BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47);
  }
  // 角度方向に一周する流れ模様
  const flow = new Float32Array(BINS * 80);
  for (let r = 0; r < 80; r++) for (let b = 0; b < BINS; b++) {
    const p = b / BINS * 48, i = Math.floor(p), f = p - i, q = r / 9, j = Math.floor(q), e = q - j;
    const u = f * f * (3 - 2 * f), v = e * e * (3 - 2 * e);
    const n = (a, c) => hash(a % 48, c);
    flow[r * BINS + b] = (n(i, j) * (1 - u) + n(i + 1, j) * u) * (1 - v) + (n(i, j + 1) * (1 - u) + n(i + 1, j + 1) * u) * v;
  }
  const FIRE = ["#4e0c1c", "#7c1420", "#b0221a", "#dd3d14", "#f7620f", "#ff8a14", "#ffb020", "#ffd23c", "#ffe873", "#fff6b4", "#fffdea"].map(rgb);
  const outer = new Float32Array(BINS), inner = new Float32Array(BINS);
  function fire(k) { return FIRE[k < 0 ? 0 : k > 10 ? 10 : k | 0]; }
  function scene(t) {
    const a = t / 48 * TAU, breathe = wave(t, 24) * 1.6;
    for (let b = 0; b < BINS; b++) {
      const th = b / BINS * TAU;
      const lick = Math.pow(0.5 + 0.5 * Math.sin(9 * th - a * 3 + 1.3 * Math.sin(4 * th + a)), 3);
      const small = 0.5 + 0.5 * Math.sin(23 * th + a * 5);
      outer[b] = 46 + 15 * lick + 4 * small * lick + 2.4 * Math.sin(5 * th + a * 2) + breathe;
      inner[b] = 27 + 2.6 * Math.sin(6 * th + a * 2) + 1.2 * Math.sin(13 * th - a * 3) + breathe;
    }
    for (let i = 0; i < pix.length; i += 5) {
      const x = pix[i], y = pix[i + 1], r = pix[i + 2], b = pix[i + 3], d = pix[i + 4];
      const out = outer[b], inn = inner[b];
      if (r > out + 1.4 || r < inn - 1.4) continue;
      if (r > out || r < inn) { fb[y * S + x] = rgb("#3f0a18"); continue; }
      const u = (r - inn) / (out - inn);
      const n = flow[(r | 0) * BINS + ((b + t * 10 + (r * 2.2 | 0)) % BINS)];
      const n2 = flow[((r * 0.6 + 20) | 0) * BINS + ((b * 2 - t * 20 + BINS * 4) % BINS)];
      const heat = 1.06 - Math.abs(u - 0.2) * 1.12 + (n - 0.5) * 0.62 + (n2 - 0.5) * 0.3;
      fb[y * S + x] = fire(heat * 9.6 + d * 0.9);
    }
    // 中心から広がる衝撃の輪
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 12) % 24) / 24, rr = 9 + p * 17;
      for (let i = 0; i < 220; i++) {
        const th = i / 220 * TAU, r = rr + Math.sin(th * 7 + a * 4) * 0.8;
        const col = fire(10 - p * 6);
        if (p > 0.66 && i % 9 > 5) continue;
        px(C + Math.cos(th) * r, C + Math.sin(th) * r, col);
        if (p < 0.55) px(C + Math.cos(th) * (r - 1), C + Math.sin(th) * (r - 1), fire(8 - p * 5));
      }
    }
    // 灼熱の中心核
    const core = 9 + wave(t, 12);
    part(() => {
      for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) {
        const d = Math.hypot(x, y) / core;
        if (d > 1) continue;
        const n = noise((x + 9 * Math.cos(a)) * 0.34 + 30, (y + 9 * Math.sin(a)) * 0.34 + 30);
        px(C + x, C + y, fire(10.4 - d * d * 4.6 + (n - 0.5) * 3.4));
      }
    }, "#8a1a14", false);
    // 外へ飛ぶ火の粉の弧
    for (let i = 0; i < 9; i++) {
      const p = ((t + i * 16) % 48) / 48, s = i * TAU / 9 + 0.35 + p * 0.7, rad = 61 + p * 9;
      const span = 0.2 * (1 - p) + 0.04;
      part(() => {
        for (let k = 0; k <= 14; k++) {
          const q = k / 14, th = s + q * span, r = rad + Math.sin(q * Math.PI) * 3;
          const w = q > 0.6 ? 2 : 1;
          rect(C + Math.cos(th) * r, C + Math.sin(th) * r, w, w, fire(4 + q * 5 - p * 2));
        }
        px(C + Math.cos(s + span + 0.09) * (rad - 2), C + Math.sin(s + span + 0.09) * (rad - 2), "#fff6b4");
      }, "#7c1420", false);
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
return fx_solar_corona_wave_hi;
},
function(){
const ui_dungeon_torch_meter_hi = (() => {
  // 炎の残量で明るさを示す松明ゲージ　12fps・48コマ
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

  const STONE = M(["#111018", "#1d1c28", "#2c2b3a", "#403f50", "#5b596b", "#7d7a8c"], TX.stone);
  const IRON = M(["#14121a", "#2a2832", "#4a4756", "#706d7e", "#a7a4b4"], TX.brush, 1);
  const WOOD = M(["#2c1410", "#4a2416", "#6e3a1e", "#96582a", "#bd7c3c"], TX.wood);
  const CLOTH = M(["#3a2a1c", "#6a5234", "#957a4e", "#bea46e"], TX.weave);
  const WALL = M(["#0c0a12", "#15121c", "#221c28", "#342a34"], TX.stone);
  const AMBER = M(["#7a1c08", "#b83a08", "#e8660c", "#ff9416", "#ffbe2c", "#ffe36a", "#fff6c0"], TX.soft);
  function frameArt() {
    box(10, 36, 144, 96, 5, STONE, { t: 0.5, b: 3 });
    // 石積みの目地と欠け
    const joints = [[34, 36, 34, 50], [72, 36, 70, 50], [112, 36, 113, 50], [52, 118, 52, 132], [94, 118, 96, 132], [130, 118, 130, 132], [10, 66, 20, 66], [10, 100, 20, 99], [144, 64, 154, 64], [144, 98, 154, 100]];
    for (const j of joints) { line(j[0], j[1], j[2], j[3], "#0e0d14", 2); line(j[0] + 2, j[1] + 1, j[2] + 2, j[3], "#6a6779"); }
    for (const c of [[22, 41], [23, 42], [24, 42], [25, 43], [84, 127], [85, 126], [86, 126], [141, 45], [142, 46], [142, 47], [60, 43]]) rect(c[0], c[1], 2, 1, "#100f17");
    for (let i = 0; i < 46; i++) {
      const x = 12 + hash(i, 3) * 40, y = 124 + hash(i, 8) * 6 - (hash(i, 2) > 0.7 ? 3 : 0);
      rect(x, y, 2, 1, i % 3 ? "#3f5a34" : "#688440");
    }
    box(20, 48, 124, 72, 3, WALL, { t: 0.42, b: 0, k: 0.5 });
    line(21, 49, 142, 49, "#06050a", 3); line(21, 49, 21, 118, "#06050a", 3);
    line(22, 120, 142, 120, "#76738a"); line(144, 50, 144, 118, "#5f5c70");
    for (const c of [[18, 44], [146, 44], [18, 124], [146, 124]]) {
      poly([[c[0] - 7, c[1] - 7], [c[0] + 7, c[1] - 7], [c[0] + 7, c[1] + 7], [c[0] - 7, c[1] + 7]], IRON, { t: 0.45 });
      dot(c[0], c[1], 3, IRON); px(c[0] - 1, c[1] - 1, "#e8e6f4");
    }
    // ゲージの鉄枠
    box(62, 66, 76, 36, 5, IRON, { t: 0.52, b: 3 });
    box(68, 73, 64, 22, 2, "#120a10");
    for (const x of [65, 134]) for (const y of [69, 98]) { dot(x, y, 1.5, "#c9c6d8"); px(x + 1, y + 1, "#2a2832"); }
    line(66, 67, 134, 67, "#c2bfd0");
  }
  function handle() {
    cap(40, 84, 38, 126, 6, 4, WOOD);
    box(30, 106, 20, 6, 2, IRON);
    box(29, 80, 22, 12, 3, IRON);
    for (const x of [33, 39, 46]) { dot(x, 86, 1.4, "#d8d6e4"); px(x + 1, 87, "#1c1a24"); }
    cap(35, 76, 45, 76, 8, 8, CLOTH);
    for (let i = 0; i < 4; i++) line(29 + i * 5, 80, 36 + i * 5, 69, "#4a3822", 1);
    line(31, 71, 49, 72, "#d8c48c");
  }
  function scene(t) {
    const a = t / 48 * TAU, pulse = wave(t, 16) * 0.5 + 0.5;
    cached("frame", frameArt, "#08070c");
    // 松明の明かりが壁を照らす
    const rad = 27 + wave(t, 12) * 2 + wave(t, 8) * 1.2;
    for (let y = 50; y < 118; y++) for (let x = 22; x < 61; x++) {
      const d = Math.hypot(x - 40, (y - 66) * 0.95) / rad;
      if (d < 1 && (1 - d) * 16 > BAYER[(y & 3) * 4 + (x & 3)]) px(x, y, d < 0.55 ? "#7a3618" : "#48201a");
    }
    cached("handle", handle);
    part(() => {
      const layers = [[1, "#c22a0c"], [0.78, "#f25c0e"], [0.55, "#ffa020"], [0.34, "#ffdc4c"], [0.17, "#fff6c4"]];
      for (const L of layers) {
        const k = L[0];
        for (let y = -24; y <= 8; y++) {
          const h = y < 0 ? -y / 24 : 0;
          const sway = Math.sin(h * 4.5 - a * 4) * 4 * h + Math.sin(h * 9 - a * 7) * 1.5 * h;
          const w = (y < 0 ? 13 * Math.pow(1 - h, 0.72) * (1 + 0.16 * Math.sin(h * 11 - a * 6)) : 13 * Math.sqrt(1 - (y / 9) * (y / 9))) * k;
          if (h > k * 0.98) continue;
          for (let x = -Math.round(w); x <= Math.round(w); x++) px(40 + x + sway, 66 + y * (k < 0.5 ? 0.9 : 1) + (1 - k) * 5, L[1]);
        }
      }
      // ちぎれる炎の舌
      for (let i = 0; i < 2; i++) {
        const p = ((t + i * 6) % 12) / 12;
        dot(40 + (i ? 6 : -5) + wave(t, 12, i * 2) * 2, 49 - p * 9, 2.4 * (1 - p), "#ff8a18");
      }
    }, "#6a1408", false);
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 24) / 24;
      const x = 40 + Math.sin(i * 2.1 + p * 5) * (5 + p * 9), y = 60 - p * 10 - (i % 3) * 2;
      rect(x, y, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, p < 0.6 ? "#ffd860" : "#e8540e");
    }
    // 光残量バー
    const fill = 46 + Math.round(wave(t, 48) * 5);
    for (let x = 0; x < fill; x++) {
      for (let y = 0; y < 16; y++) {
        const gloss = y < 2 ? 0.66 : y < 6 ? 0.82 - (y - 2) * 0.05 : 0.58 - (y - 6) * 0.045;
        const flowing = ((x - t * 2 + y * 0.6) % 24 + 24) % 24 < 5 ? 0.16 : 0;
        px(70 + x, 76 + y, tone(AMBER, gloss + flowing + pulse * 0.18, 70 + x, 76 + y));
      }
    }
    for (let y = 0; y < 16; y++) px(70 + fill, 76 + y, y % 3 === (t % 3) ? "#fff8d0" : "#ffd040");
    for (let x = 80; x < 130; x += 10) { line(x, 76, x, 91, "#3a1208"); if (x < 70 + fill) line(x + 1, 77, x + 1, 90, "#ffc848"); }
    for (let x = 70 + fill + 1; x < 130; x++) if (x % 10) { px(x, 77, "#2a1620"); if ((x + t) % 4 === 0) px(x, 89, "#3c1c24"); }
    const lamp = pulse > 0.5 ? "#ffd44c" : "#e8761a";
    part(() => { poly([[100, 55], [106, 61], [100, 67], [94, 61]], AMBER, { t: 0.45 + pulse * 0.4, b: 2 }); }, "#2a0c08");
    for (let i = 0; i < 4; i++) {
      const th = i * TAU / 4 + TAU / 8, r = 9 + pulse * 2;
      rect(100 + Math.cos(th) * r, 61 + Math.sin(th) * r, 2, 2, lamp);
    }
    spark(t, 4, 126, 78, 5); spark(t, 28, 82, 68, 4);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_dungeon_torch_meter_hi;
},
function(){
const timber_dugout_canoe_hi = (() => {
  // 丸太をくり抜いた素朴な渓流丸木舟　12fps・48コマ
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

  const HULL = M(["#1f0c0c", "#361710", "#52251a", "#733a20", "#95532a", "#b87438"], TX.wood);
  const INNER = M(["#1a0a0a", "#2e140f", "#4a2416", "#69381f", "#8a5028"], TX.wood);
  const CUT = M(["#6a3c1c", "#94602c", "#bc8644", "#dcae66", "#f2d596"], TX.wood);
  const PADDLE = M(["#5a2e14", "#85481e", "#b06a2c", "#d29144", "#eeb868"], TX.wood, 1);
  const WATER = M(["#10285a", "#15407e", "#1c5e9e", "#2a82bc", "#48a8d2", "#84d0e8"], TX.soft);
  function boat() {
    const hull = [[12, 68], [24, 74], [44, 79], [72, 82], [102, 81], [128, 75], [144, 66], [153, 58], [150, 76], [140, 93], [122, 106], [96, 113], [66, 113], [42, 108], [24, 96], [14, 82]];
    poly(hull, HULL, { t: 0.52, k: 0.7, b: 3 });
    // 木目の流れと節
    for (const s of [[86, 0], [94, 1], [103, 2]]) curve([[19, s[0] - 6], [50, s[0] + 3], [88, s[0] + 4], [120, s[0] - 2], [144, s[0] - 18]], "#3a1810");
    for (const s of [89, 98]) curve([[28, s], [56, s + 4], [90, s + 5], [122, s - 3]], "#a96830");
    ell(58, 98, 4, 2.5, "#3a1810"); ell(58, 98, 2, 1, "#8a4a24"); ell(108, 92, 3, 2, "#3a1810"); px(107, 91, "#a96830");
    // 舟べりと内側のくり抜き
    const rim = [[13, 68], [26, 62], [48, 61], [82, 62], [112, 60], [134, 55], [153, 57], [142, 68], [126, 76], [102, 82], [72, 83], [44, 80], [24, 75]];
    poly(rim, CUT, { t: 0.62, k: 0.4 });
    poly([[24, 69], [36, 65], [60, 65], [90, 66], [116, 64], [138, 60], [130, 70], [108, 77], [78, 79], [48, 76], [30, 73]], INNER, { t: 0.34, k: -0.3, b: 0 });
    line(25, 69, 37, 66, "#170808", 2); curve([[36, 66], [62, 65], [92, 66], [118, 64], [137, 60]], "#170808", 2);
    for (const x of [58, 98]) { poly([[x - 4, 66], [x + 4, 66], [x + 6, 77], [x - 2, 77]], CUT, { t: 0.5 }); line(x - 1, 78, x + 5, 78, "#1a0a0a"); }
    for (let i = 0; i < 16; i++) line(34 + i * 6, 73 + (i % 3), 37 + i * 6, 73 + (i % 3), "#8a5028");
    // 両端の素朴な彫刻
    for (const e of [[24, 88, 1], [138, 80, -1]]) {
      const x = e[0], y = e[1], d = e[2];
      ell(x, y, 7, 7, CUT); ell(x, y, 5, 5, "#4a2416");
      curve([[x - 4 * d, y + 1], [x, y - 4], [x + 4 * d, y], [x, y + 3], [x - d, y], [x + d, y - 1]], "#e8c078");
      for (let k = 0; k < 3; k++) {
        const nx = x + d * (10 + k * 5), ny = y + 1 + k * 1;
        poly([[nx - 2, ny - 5], [nx + 2, ny], [nx - 2, ny + 5]], "#2a100c");
        line(nx - 2, ny - 6, nx + 2, ny - 1, "#d29a54");
      }
    }
  }
  function paddle() {
    cap(34, 40, 104, 76, 2.6, 2.6, PADDLE);
    cap(30, 34, 36, 45, 2.5, 2.5, PADDLE);
    poly([[100, 70], [112, 72], [134, 84], [144, 96], [136, 101], [120, 95], [106, 83], [98, 76]], PADDLE, { t: 0.62, b: 2, a: 0.55 });
    line(103, 74, 136, 94, "#f4c878"); line(104, 75, 135, 95, "#7a401c");
    for (let i = 0; i < 4; i++) line(52 + i * 3, 47 + i * 1.6, 49 + i * 3, 53 + i * 1.6, "#3a1c10", 2);
  }
  function water(t, top, front) {
    const a = t / 48 * TAU;
    for (let x = 8; x <= 156; x++) {
      const side = Math.min(1, Math.min(x - 8, 156 - x) / 18);
      const y0 = top + Math.round(Math.sin(x * 0.13 - a * 2) * 2.4 + Math.sin(x * 0.31 + a * 3) * 1);
      const y1 = y0 + Math.round((front ? 26 : 20) * Math.sqrt(Math.max(0, side))) - 2;
      for (let y = y0; y <= y1; y++) {
        const d = (y - y0) / 26;
        const ripple = Math.sin(x * 0.17 + y * 0.55 - a * 3) + Math.sin(x * 0.09 - y * 0.8 + a * 2);
        px(x, y, tone(WATER, 0.68 - d * 0.75 + (ripple > 1.15 ? 0.28 : ripple < -1.2 ? -0.14 : 0), x, y));
      }
      if (y1 > y0) { px(x, y0, Math.sin(x * 0.21 - a * 2) > 0.2 ? "#f2fdff" : "#84d0e8"); px(x, y1 + 1, "#0c1c42"); }
    }
  }
  function scene(t) {
    const tilt = wave(t, 24) * 0.05, bob = wave(t, 24, 1.2) * 2.4;
    water(t, 101, false);
    cached("boat", boat, "#160808", 0, bob, tilt);
    cached("paddle", paddle, "#1e0c08", 0, bob, tilt);
    water(t, 115 + Math.round(wave(t, 24, 2.4)), true);
    // 舟首の水しぶき
    for (let i = 0; i < 12; i++) {
      const p = ((t + i * 2) % 24) / 24, dir = i % 2 ? 1 : -0.6;
      const x = 138 + dir * p * (6 + (i % 4) * 3) - (i % 3) * 3, y = 108 - Math.sin(p * Math.PI) * (10 + (i % 5) * 3) + p * 6;
      if (p < 0.85) { rect(x, y, p < 0.4 ? 2 : 1, p < 0.4 ? 2 : 1, "#e8faff"); px(x + 1, y + 2, "#48a8d2"); }
    }
    for (let i = 0; i < 9; i++) {
      const x = 22 + i * 15 + ((t / 4 + i * 3) % 6), y = 127 + (i % 3) * 4 + wave(t, 16, i);
      if (wave(t, 24, i * 2.2) > 0) line(x, y, x + 5, y, "#c8f0fa");
    }
    spark(t, 6, 142, 92, 6, "#b8ecff"); spark(t, 22, 24, 116, 4, "#b8ecff"); spark(t, 36, 96, 134, 4, "#b8ecff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timber_dugout_canoe_hi;
},
function(){
const alpine_bell_foundry_barn_hi = (() => {
  // 吊り鐘を鋳造する煙突付きの鐘鋳造工房　12fps・48コマ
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

  const STONE = M(["#2e2630", "#4a424c", "#6c6468", "#928880", "#b8ae9e", "#dcd2bc"], TX.stone);
  const BRICK = M(["#4a1618", "#72241e", "#9c3a26", "#c05a34", "#dc8050"], TX.speck);
  const SHINGLE = M(["#1e1a2a", "#343046", "#4c4a66", "#6a6c8a", "#9094ae"], TX.wood);
  const TIMBER = M(["#2a1410", "#48241a", "#6e3c22", "#96582e", "#be7e42"], TX.wood);
  const BRONZE = M(["#3a2210", "#6c4418", "#a26c22", "#d09a34", "#f4cc62", "#fff0b0"], TX.soft, 1);
  const GRASS = M(["#1a3a2a", "#2a5a34", "#46803c", "#72a84c", "#a8cc68"], TX.speck);
  const SNOW = M(["#8a94bc", "#bcc8e4", "#e4ecfa", "#ffffff"], TX.soft);
  function barn() {
    // 煙突(レンガ積み)
    poly([[104, 24], [126, 24], [127, 70], [103, 70]], BRICK, { t: 0.5 });
    for (let r = 0; r < 8; r++) {
      const y = 29 + r * 5;
      line(104, y, 126, y, "#d8b89a");
      for (let x = 108 + (r % 2) * 5; x < 126; x += 10) line(x, y + 1, x, y + 4, "#d8b89a");
    }
    box(100, 18, 30, 8, 2, STONE, { t: 0.6 }); rect(106, 18, 18, 3, "#1c141c");
    // 石壁
    box(30, 72, 108, 66, 2, STONE, { t: 0.3, b: 0 });
    for (let row = 0; row < 7; row++) {
      let x = 30 - (row % 2) * 7;
      for (let i = 0; x < 137; i++) {
        const w = 11 + Math.floor(hash(row, i) * 8), y = 73 + row * 9.4;
        const x0 = Math.max(31, x), x1 = Math.min(137, x + w - 1);
        if (x1 - x0 > 3) box(x0, y, x1 - x0, 8.4, 3, STONE, { t: 0.45 + hash(i, row) * 0.3, k: 0.3 });
        x += w;
      }
    }
    // 屋根
    const roof = [[16, 76], [50, 34], [70, 28], [118, 40], [150, 74], [148, 80], [20, 82]];
    poly(roof, SHINGLE, { t: 0.5, k: 0.5 });
    for (let row = 0; row < 8; row++) {
      const y = 37 + row * 5.6;
      for (let x = 17 + (row % 2) * 4; x < 150; x += 8) {
        if (!inPoly(roof, x, y + 2) || !inPoly(roof, x + 6, y + 2)) continue;
        curve([[x, y], [x + 1, y + 4], [x + 4, y + 5], [x + 7, y + 4], [x + 7, y]], "#221e30");
        line(x + 2, y + 1, x + 2, y + 3, hash(x, row) > 0.5 ? "#8c90aa" : "#5a5874");
      }
    }
    // 軒の木組みと積雪
    cap(18, 81, 150, 79, 3.5, 3.5, TIMBER);
    for (let x = 24; x < 148; x += 11) { rect(x, 83, 4, 4, "#48241a"); rect(x, 83, 2, 1, "#be7e42"); }
    poly([[46, 37], [68, 27], [80, 29], [112, 37], [124, 45], [116, 44], [112, 49], [104, 40], [92, 40], [86, 36], [78, 41], [70, 33], [58, 38], [54, 43], [50, 38]], SNOW, { t: 0.72, b: 2 });
    // 丸窓
    ell(70, 58, 11, 11, TIMBER); ell(70, 58, 8, 8, "#2a1a20"); ell(70, 58, 7, 7, "#ffb43c"); ell(69, 57, 4, 4, "#ffdc78");
    line(70, 50, 70, 66, "#48241a", 2); line(62, 58, 78, 58, "#48241a", 2);
    // アーチの大扉と炉の灯
    ell(66, 108, 22, 20, STONE); box(44, 108, 45, 30, 1, STONE);
    for (let i = 0; i < 9; i++) { const th = Math.PI + i * Math.PI / 8; line(66 + Math.cos(th) * 18, 108 + Math.sin(th) * 16, 66 + Math.cos(th) * 22, 108 + Math.sin(th) * 20, "#2e2630"); }
    ell(66, 108, 17, 15, "#2a0e10"); rect(49, 108, 35, 30, "#2a0e10");
    // 扉の中の鋳型と坩堝
    ell(66, 126, 15, 11, "#8a2a10"); ell(66, 129, 12, 7, "#e86818"); ell(66, 131, 7, 4, "#ffc040");
    poly([[58, 137], [61, 117], [71, 117], [74, 137]], BRONZE, { t: 0.3 }); line(61, 122, 71, 122, "#f4cc62"); line(60, 131, 72, 131, "#d09a34");
    for (const d of [[40, -1], [86, 1]]) {
      const x = d[0];
      box(x, 100, 11, 38, 1, TIMBER, { t: 0.55, a: 1.571 });
      for (const y of [106, 128]) { rect(x, y, 11, 3, "#35303c"); px(x + 2, y + 1, "#c8c4d4"); px(x + 8, y + 1, "#c8c4d4"); }
    }
    // 吊り下げ梁
    cap(96, 88, 132, 88, 3, 3, TIMBER);
    line(100, 90, 110, 102, "#6e3c22", 3); line(100, 89, 110, 101, "#be7e42");
    // 薪と地面
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
      const x = 112 + i * 9 + r * 4.5, y = 133 - r * 8;
      ell(x, y, 4.5, 4.5, TIMBER); ell(x, y, 2.6, 2.6, "#d8a45c"); px(x, y, "#6e3c22");
    }
    poly([[12, 140], [24, 135], [42, 138], [90, 137], [142, 136], [154, 141], [146, 148], [20, 149]], GRASS, { t: 0.55 });
    for (let i = 0; i < 40; i++) { const x = 16 + hash(i, 5) * 132, y = 139 + hash(i, 9) * 6; line(x, y, x + 1, y - 3, i % 2 ? "#a8cc68" : "#2a5a34"); }
    for (const f of [[22, 142], [96, 144], [140, 142]]) { rect(f[0], f[1], 2, 2, "#fff4c0"); px(f[0] - 1, f[1], "#ffffff"); px(f[0] + 2, f[1] + 1, "#ffffff"); }
  }
  function scene(t) {
    cached("barn", barn);
    // 白煙
    part(() => {
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 12) % 48) / 48;
        const x = 115 + Math.sin(p * 6 + i) * 3 + p * 18, y = 17 - p * 7, r = 3 + p * 5 - (p > 0.75 ? (p - 0.75) * 16 : 0);
        ell(x, y, r, r * 0.85, SNOW);
      }
    }, "#7a80a8", false);
    // 揺れる試し鳴らしの鐘
    const sw = wave(t, 24) * 0.3, hx = 122, hy = 91;
    const at = (u, v) => [hx + u * Math.cos(sw) - v * Math.sin(sw), hy + u * Math.sin(sw) + v * Math.cos(sw)];
    part(() => {
      const k = at(Math.sin(t / 24 * TAU - 0.9) * 4, 25);
      cap(at(0, 12)[0], at(0, 12)[1], k[0], k[1], 1, 1, BRONZE); dot(k[0], k[1], 2.4, BRONZE);
    }, "#2a1408", false);
    part(() => {
      line(hx, hy, at(0, 6)[0], at(0, 6)[1], "#35303c", 2);
      const shape = [[-3, 5], [3, 5], [6, 9], [7, 17], [11, 22], [-11, 22], [-7, 17], [-6, 9]].map(q => at(q[0], q[1]));
      poly(shape, BRONZE, { t: 0.56, k: 0.55 });
      for (const v of [11, 19]) line(at(-6.5, v)[0], at(-6.5, v)[1], at(6.5, v)[0], at(6.5, v)[1], "#6c4418");
      line(at(-9, 21)[0], at(-9, 21)[1], at(9, 21)[0], at(9, 21)[1], "#fff0b0");
      line(at(-4, 9)[0], at(-4, 9)[1], at(-5, 17)[0], at(-5, 17)[1], "#fff0b0", 2);
    }, "#2a1408");
    if (t % 24 > 3 && t % 24 < 10) for (const d of [-1, 1]) { const r = 15 + (t % 24 - 4); line(hx + d * r, 108, hx + d * (r + 1), 112, "#ffe8a0"); line(hx + d * (r + 1), 112, hx + d * r, 116, "#ffe8a0"); }
    const f = t % 8;
    for (let i = 0; i < 5; i++) { const p = ((t + i * 5) % 12) / 12; px(60 + i * 3 + wave(t, 12, i) * 2, 126 - p * 16, p < 0.5 ? "#ffe060" : "#e86818"); }
    rect(64, 130 + (f < 4 ? 0 : 1), 4, 1, "#fff0a0");
    spark(t, 14, 115, 105, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alpine_bell_foundry_barn_hi;
},
function(){
const clockwork_gear_buckler_hi = (() => {
  // 中央の三連歯車が回る真鍮からくり盾　12fps・48コマ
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

  const BRONZE = M(["#1c1010", "#321c16", "#4e2e1c", "#704422", "#96602a", "#c08a3c"], TX.speck, 1);
  const RIM = M(["#2e180c", "#5a3414", "#8a5a1e", "#b8862c", "#e0b448", "#fbe488"], TX.brush, 1);
  const GOLD = M(["#4a2a0a", "#84560e", "#bc8a18", "#e8bc2c", "#ffe05c", "#fff6b8"], TX.brush, 1);
  const CX = 82, CY = 82;
  function shield() {
    ell(CX, CY, 69, 69, RIM);
    ell(CX, CY, 60, 60, "#1c0e0a");
    for (let y = CY - 58; y <= CY + 58; y++) for (let x = CX - 58; x <= CX + 58; x++) {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
      if (r > 58) continue;
      let t = 0.46 - (dx * 0.5 + dy * 0.66) / 190 + (r > 52 ? (dx + dy) / 260 : 0);
      if (Math.abs(r - 51) < 0.8 || Math.abs(r - 46) < 0.6) t -= 0.26;
      if (Math.abs(r - 52.4) < 0.7) t += 0.2;
      px(x, y, tone(BRONZE, t + (noise(Math.atan2(dy, dx) * 3, r * 0.8) - 0.5) * 0.14, x, y));
    }
    // 縁の段差とリベット
    for (let i = 0; i < 90; i++) { const th = i / 90 * TAU, lit = Math.cos(th + 2.2) > 0; px(CX + Math.cos(th) * 61, CY + Math.sin(th) * 61, lit ? "#3a200c" : "#fbe488"); }
    for (let i = 0; i < 12; i++) {
      const th = i / 12 * TAU + 0.26, x = Math.round(CX + Math.cos(th) * 64.6), y = Math.round(CY + Math.sin(th) * 64.6);
      ell(x, y, 3.8, 3.8, "#3a200c"); ell(x, y, 2.8, 2.8, GOLD); px(x - 1, y - 1, "#ffffff");
    }
    // 彫り模様
    for (let i = 0; i < 6; i++) {
      const th = i / 6 * TAU - 0.5, x = CX + Math.cos(th) * 49, y = CY + Math.sin(th) * 49;
      curve([[x - 6 * Math.sin(th), y + 6 * Math.cos(th)], [x + 2 * Math.cos(th), y + 2 * Math.sin(th)], [x + 6 * Math.sin(th), y - 6 * Math.cos(th)]], "#c08a3c");
    }
  }
  function gear(x, y, r, teeth, ang, spokes) {
    part(() => {
      for (let j = -r - 5; j <= r + 5; j++) for (let i = -r - 5; i <= r + 5; i++) {
        const d = Math.hypot(i, j), th = Math.atan2(j, i) - ang;
        const tooth = Math.max(-1, Math.min(1, Math.cos(th * teeth) * 2.2));
        const edge = r + tooth * 3.2;
        if (d > edge) continue;
        const sp = Math.abs(Math.sin(th * spokes / 2)) * d;
        if (d < r - 6.5 && d > r * 0.34 && sp > 2.8) continue;
        let t = 0.6 - (i * 0.5 + j * 0.65) / (r * 3.2);
        if (d > edge - 1.6) t += (i + j < 0 ? 0.24 : -0.26);
        else if (Math.abs(d - (r - 6)) < 1) t += (i + j < 0 ? -0.24 : 0.22);
        else if (Math.abs(d - (r - 4.4)) < 0.7) t -= 0.12;
        else if (d < r - 6.5 && d > r * 0.34) t += sp > 1.6 ? -0.2 : 0.06;
        t += (noise(d * 1.1, 7) - 0.5) * 0.16;
        px(x + i, y + j, tone(GOLD, t, x + i, y + j));
      }
    }, "#2a1406");
    ell(x, y, r * 0.3, r * 0.3, "#3a200c"); ell(x, y, r * 0.24, r * 0.24, RIM);
    for (let k = 0; k < 4; k++) { const th = ang + k * TAU / 4; dot(x + Math.cos(th) * r * 0.15, y + Math.sin(th) * r * 0.15, 0.8, "#2a1406"); }
    px(x - 2, y - 2, "#ffffff");
  }
  function scene(t) {
    cached("shield", shield, "#140808");
    const th = t / 48 * (TAU / 4);
    gear(82, 66, 25, 16, th, 4);
    gear(59, 99, 16, 10, -th * 1.6 + 0.31, 5);
    gear(105, 99, 16, 10, -th * 1.6 + 0.02, 5);
    // 盾を横切る反射光
    const sweep = -90 + (t % 48) * 6.5;
    for (let y = 14; y < 150; y++) for (let k = 0; k < 9; k++) {
      const x = Math.round(CX + sweep + (CY - y) * 0.6) + k;
      if (k > 3 && k < 6) continue;
      const d = Math.hypot(x - CX, y - CY);
      if (d > 68 || x < 2 || x > 161 || !fb[y * S + x] || (x + y) & 1) continue;
      fb[y * S + x] = mix(fb[y * S + x], rgb("#fff8d8"), 0.55);
    }
    spark(t, 8, 46, 42, 7); spark(t, 24, 118, 54, 5); spark(t, 38, 82, 142, 6);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_gear_buckler_hi;
},
function(){
const floating_water_chestnut_hi = (() => {
  // 水面に星形ロゼットを広げるヒシの葉　12fps・48コマ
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

  const POND = M(["#0c2440", "#123a58", "#1a566e", "#267684", "#3c9a9a", "#6cc0b4"], TX.soft);
  const LEAF = M(["#0c2a18", "#14441e", "#206224", "#34822a", "#56a434", "#8cc844", "#c4e66c"], TX.soft, 1);
  const LEAF2 = M(["#0a2018", "#10341c", "#184a20", "#266428", "#3e8230", "#62a03c"], TX.soft);
  const STEM = M(["#3a1a14", "#6e3020", "#a04c2c", "#c87844"], TX.soft);
  const PETAL = M(["#b4bcd8", "#dce2f0", "#f8faff", "#ffffff"], TX.soft);
  const CX = 82, CY = 84;
  function pond() {
    area(8, 30, 156, 140, POND, (x, y) => {
      const d = Math.hypot((x - CX) / 72, (y - CY) / 52);
      if (d > 1) return null;
      return 0.62 - d * 0.34 - (y - CY) / 230 + (noise(x * 0.05, y * 0.3) > 0.68 ? 0.18 : 0) + (d > 0.95 ? (y < CY ? -0.2 : 0.28) : 0);
    });
  }
  function leaf(key, ang, len, lift, mat, size) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const bx = CX + c * len, by = CY + s * len * 0.66;
    const P = (u, v) => [bx + c * u - s * v, by + (s * u + c * v) * 0.66];
    cached(key + "s", () => {
      tube([[CX, CY + 2], P(-len * 0.5, 2.5), P(-size * 0.4, 0)], () => 1.7, () => STEM);
      ell(P(-len * 0.45, 2)[0], P(-len * 0.45, 2)[1], 3.6, 2.4, STEM);
    }, "#1c0c0a", 0, 0, 0, false);
    const w = size * 1.05;
    const shape = [P(-size * 0.55, 0), P(-size * 0.2, -w * 0.55), P(size * 0.12, -w), P(size * 0.3, -w * 0.72), P(size * 0.5, -w * 0.68), P(size * 0.62, -w * 0.42), P(size * 0.82, -w * 0.34), P(size, 0), P(size * 0.82, w * 0.34), P(size * 0.62, w * 0.42), P(size * 0.5, w * 0.68), P(size * 0.3, w * 0.72), P(size * 0.12, w), P(-size * 0.2, w * 0.55)];
    const lit = 0.6 - (c * 0.16 + s * 0.2);
    cached(key, () => {
      poly(shape, mat, { t: lit, k: 0.34, b: 2 });
      const a = P(-size * 0.5, 0), b = P(size * 0.9, 0);
      line(a[0], a[1], b[0], b[1], "#c4e66c");
      for (const k of [-0.2, 0.15, 0.48]) for (const d of [-1, 1]) {
        const p = P(size * k, 0), q = P(size * (k + 0.28), d * w * (k > 0.3 ? 0.36 : 0.66));
        line(p[0], p[1], q[0], q[1], mat === LEAF ? "#8cc844" : "#4e8a34");
      }
      const gl = P(size * 0.05, -w * 0.5);
      if (mat === LEAF) { rect(gl[0], gl[1], 3, 1, "#e8fab0"); px(gl[0] + 1, gl[1] + 1, "#e8fab0"); }
    }, "#08180e", 0, lift);
  }
  function scene(t) {
    cached("pond", pond, "#081628");
    // 波紋
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 16) % 48) / 48, rx = 45 + p * 25, ry = rx * 0.7;
      for (let i = 0; i < 300; i++) {
        const th = i / 300 * TAU;
        if (p > 0.6 && (i % 10) > 4) continue;
        const x = CX + Math.cos(th) * rx, y = CY + Math.sin(th) * ry;
        if (Math.hypot((x - CX) / 71, (y - CY) / 51) < 1) px(x, y, p < 0.45 ? "#a8e4d4" : "#4ca6a0");
      }
    }
    const a = t / 48 * TAU;
    for (let i = 0; i < 6; i++) leaf("a" + i, i / 6 * TAU + 0.5, 42, Math.round(Math.sin(a * 2 + i * 1.1) * 1.4), LEAF2, 23);
    for (let i = 0; i < 9; i++) leaf("b" + i, (i * 4 % 9) / 9 * TAU - 0.2, 39, Math.round(Math.sin(a * 2 + (i * 4 % 9) * 0.7 + 1) * 2), LEAF, 22);
    for (let i = 0; i < 5; i++) leaf("c" + i, i / 5 * TAU + 0.15, 20, Math.round(Math.sin(a * 2 + i) * 1.6) - 2, LEAF, 15);
    // 中央の白い花
    const fy = CY - 9 + Math.round(wave(t, 24, 0.8) * 2);
    for (let i = 0; i < 4; i++) {
      const th = i * TAU / 4 + 0.5;
      part(() => { ell(CX + Math.cos(th) * 8, fy + Math.sin(th) * 6, 8, 5.4, PETAL, Math.atan2(Math.sin(th) * 6, Math.cos(th) * 8)); line(CX, fy, CX + Math.cos(th) * 10, fy + Math.sin(th) * 7, "#c4ccE4"); }, "#4a5478");
    }
    part(() => { ell(CX, fy, 4.4, 3.6, "#e8a41c"); ell(CX - 1, fy - 1, 2.6, 2, "#ffe260"); for (let i = 0; i < 6; i++) px(CX + Math.cos(i) * 3, fy + Math.sin(i) * 2.4, "#fff8c0"); }, "#8a5008", false);
    spark(t, 4, 132, 66, 6, "#c8fff0"); spark(t, 20, 30, 104, 5, "#c8fff0"); spark(t, 34, 112, 122, 4, "#c8fff0");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_water_chestnut_hi;
},
function(){
const mon_matchstick_knight_hi = (() => {
  // 赤い燐頭を兜にした小さなマッチ騎士　12fps・48コマ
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

  const HEAD = M(["#3c0814", "#6a0e1a", "#98141c", "#c4221e", "#e84428", "#ff7c48", "#ffb888"], TX.speck, 1);
  const WOOD = M(["#7a4c26", "#a8743c", "#cc9c58", "#e8c27c", "#fbe2a8"], TX.wood);
  const SILVER = M(["#2e3048", "#545a78", "#848ca8", "#b4bcd0", "#e0e6f2", "#ffffff"], TX.brush, 1);
  const CLOTH = M(["#10204a", "#1a3470", "#285098", "#3c74c0"], TX.weave);
  function legs() {
    cap(75, 112, 68, 141, 4.4, 3.6, WOOD); cap(90, 112, 98, 141, 4.4, 3.6, WOOD);
    ell(64, 144, 10, 5.4, SILVER); ell(102, 144, 10, 5.4, SILVER);
    line(58, 147, 70, 147, "#2e3048"); line(96, 147, 108, 147, "#2e3048");
  }
  function cape(t) {
    const a = t / 48 * TAU, w = i => Math.sin(a * 2 + i) * 3;
    poly([[72, 82], [96, 82], [116 + w(0), 100], [124 + w(1), 130], [112 + w(2), 124], [104 + w(3), 134], [94, 120], [70, 124], [60 - w(1), 130], [62, 100]], CLOTH, { t: 0.46, k: 0.5 });
    curve([[88, 90], [104 + w(0) * 0.6, 108], [112 + w(1), 126]], "#10204a", 2);
    curve([[76, 92], [68, 110], [66 - w(1), 124]], "#4c84cc");
  }
  function body() {
    poly([[73, 78], [93, 78], [92, 118], [74, 118]], WOOD, { t: 0.62, k: 0.3, a: 1.571, b: 3 });
    for (let x = 77; x < 92; x += 4) curve([[x, 82], [x + (x % 3) - 1, 100], [x, 116]], "#b88448");
    box(71, 100, 25, 7, 2, "#3a2014"); box(72, 101, 23, 4, 1, M(["#5a3014", "#8a5020", "#b87832"], TX.leather));
    box(80, 99, 8, 8, 2, SILVER);
    line(74, 82, 93, 98, "#6e4420", 3); line(74, 81, 93, 97, "#a86e36");
  }
  function head() {
    // 画びょうならぬ燐頭の丸兜
    ell(83, 54, 30, 29, HEAD);
    for (let i = 0; i < 90; i++) {
      const th = i * 2.39996, r = Math.sqrt(i / 90) * 27;
      const x = 83 + Math.cos(th) * r, y = 52 + Math.sin(th) * r * 0.95;
      if (y > 64) continue;
      px(x, y, i % 3 === 0 ? "#ff8c58" : i % 3 === 1 ? "#6a0e1a" : "#c4221e");
      if (i % 5 === 0) px(x + 1, y, "#4a0a16");
    }
    ell(70, 39, 7, 4, "#ff9870", -0.6); ell(68, 38, 3, 2, "#ffe0c8", -0.6);
    // 面の窓
    box(61, 58, 41, 19, 8, "#20060c");
    box(63, 60, 37, 17, 7, WOOD, { t: 0.66, k: 0.2 });
    rect(63, 60, 37, 3, "#7a4c26");
    curve([[58, 62], [68, 56], [83, 54], [98, 57], [107, 63]], "#3c0814", 2);
    curve([[58, 60], [68, 54], [83, 52], [98, 55], [107, 61]], "#ff7c48");
    for (const x of [59, 106]) { ell(x, 66, 3.5, 3.5, SILVER); px(x, 66, "#2e3048"); }
  }
  function eyes(shut) {
    for (const x of [73, 89]) {
      if (shut) { curve([[x - 4, 68], [x, 70], [x + 4, 68]], "#2a1008", 2); continue; }
      ell(x, 68, 3.4, 4.6, "#2a1008"); ell(x, 70, 2.2, 1.8, "#7a3420"); rect(x - 2, 65, 2, 3, "#ffffff"); px(x + 1, 70, "#ffd8c0");
    }
    for (const x of [66, 95]) { rect(x, 72, 4, 2, "#f08868"); }
    line(79, 74, 83, 74, "#8a4420");
  }
  function needle(dy) {
    part(() => {
      cap(46, 126 + dy, 29, 34 + dy, 2.6, 0.8, SILVER);
      line(29, 34 + dy, 27, 22 + dy, "#e0e6f2"); line(30, 34 + dy, 28, 24 + dy, "#848ca8");
      ell(45, 119 + dy, 1.4, 6, "#1c1428", -0.18);
    }, "#1c1428");
    part(() => {
      curve([[45, 118 + dy], [54, 126 + dy], [50, 136 + dy], [40, 134 + dy], [34, 142 + dy]], "#e8323c", 2);
    }, "#5a0814", false);
    part(() => { cap(72, 88, 55, 96 + dy, 3.6, 3, WOOD); cap(55, 96 + dy, 43, 94 + dy, 3, 3.4, WOOD); ell(41, 94 + dy, 5, 4.6, SILVER); }, "#2a140a");
  }
  function shieldArt(dy) {
    part(() => { cap(94, 88, 108, 100 + dy, 3.6, 3.4, WOOD); }, "#2a140a");
    part(() => {
      ell(111, 101 + dy, 21, 22, SILVER);
      ell(111, 101 + dy, 16, 17, "#545a78"); ell(111, 101 + dy, 15, 16, SILVER);
      ell(111, 101 + dy, 8, 8.5, "#545a78"); ell(111, 101 + dy, 7, 7.5, SILVER);
      ell(110, 100 + dy, 2.6, 2.6, "#1c1428"); px(109, 99 + dy, "#ffffff");
      curve([[97, 94 + dy], [101, 86 + dy], [110, 83 + dy]], "#ffffff", 2);
      for (let i = 0; i < 6; i++) { const th = i * TAU / 6 + 0.3; px(111 + Math.cos(th) * 18.6, 101 + dy + Math.sin(th) * 19.6, "#2e3048"); px(110 + Math.cos(th) * 18.6, 100 + dy + Math.sin(th) * 19.6, "#ffffff"); }
    }, "#1c1428");
  }
  function scene(t) {
    const bob = Math.round(wave(t, 24) * 1.6);
    cached("legs", legs, "#2a140a");
    part(() => cape(t), "#0a1030");
    cached("body", body, "#2a140a", 0, bob);
    // 頭頂の炎
    part(() => {
      const a = t / 48 * TAU;
      for (const L of [[1, "#e8480c"], [0.66, "#ff9c1c"], [0.36, "#ffe660"]]) {
        const k = L[0];
        for (let y = -19; y <= 6; y++) {
          const h = y < 0 ? -y / 19 : 0;
          if (h > k + 0.02) continue;
          const w = (y < 0 ? 9 * Math.pow(Math.max(0, 1 - h / k), 0.7) : 9 * Math.sqrt(1 - (y / 7) ** 2)) * k;
          const sway = Math.sin(h * 4 - a * 4) * 4 * h;
          for (let x = -Math.round(w); x <= Math.round(w); x++) px(84 + x + sway, 25 + y + bob + (1 - k) * 3, L[1]);
        }
      }
      ell(84, 27 + bob, 2, 3, "#fffbe0");
    }, "#7a1408", false);
    cached("head", head, "#24060c", 0, bob);
    oy = bob; eyes(t >= 40 && t < 44); oy = 0;
    shieldArt(bob);
    needle(Math.round(wave(t, 24, -0.6) * 2));
    for (let i = 0; i < 4; i++) { const p = ((t + i * 12) % 48) / 48; px(84 + Math.sin(i * 3 + p * 7) * (8 + p * 12), 22 - p * 12, p < 0.5 ? "#ffd040" : "#e8480c"); }
    spark(t, 10, 27, 22, 6, "#c8d8ff"); spark(t, 30, 120, 88, 6, "#c8d8ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_matchstick_knight_hi;
},
function(){
const narwhal_spiral_tusk_hi = (() => {
  // 螺旋の溝が輝くイッカクの一本牙　12fps・48コマ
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

  const IVORY = M(["#5c4a40", "#8a745c", "#b29c78", "#d4c096", "#ecdcb4", "#faf0d4", "#fffdf0"], TX.soft);
  const GROOVE = M(["#32262a", "#54423c", "#7a6450", "#9e8664", "#beaa80", "#d8c8a0"], TX.soft);
  const ROOT = M(["#38241c", "#5c3c28", "#825a38", "#a87c4c", "#c8a06c"], TX.speck);
  const ICE = M(["#1c3466", "#2c5492", "#4a82bc", "#78b4da", "#b4e0f0", "#ecfcff"], TX.soft, 1);
  const PTS = [[34, 132], [60, 108], [86, 82], [114, 52], [142, 22]];
  const RAD = s => 13 * (1 - s) + 1.2;
  function tusk(glint) {
    tube(PTS, RAD, (s, v, len) => {
      const turn = ((len * 0.092 - v * 0.62 + s * 1.1) % 1 + 1) % 1;
      const near = glint - s * 1;
      if (s < 0.11) {
        if (near > -0.04 && near < 0.04 && turn > 0.45) return "#fff0cc";
        return ROOT;
      }
      if (Math.abs(near) < 0.075 && turn >= 0.2) {
        const d = Math.abs(near) / 0.075;
        return turn > 0.38 && turn < 0.8 && d < 0.55 ? "#ffffff" : turn > 0.3 ? "#e4f4ff" : "#b4d4ee";
      }
      if (turn < 0.2) return GROOVE;
      return IVORY;
    });
    // 溝の縁の細い照り返し
    const q = spline(PTS, 24), acc = [0];
    for (let i = 1; i < q.length; i++) acc.push(acc[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = acc[q.length - 1];
    for (let i = 1; i < q.length; i++) {
      const s = acc[i] / total, dx = q[i][0] - q[i - 1][0], dy = q[i][1] - q[i - 1][1], l = Math.hypot(dx, dy) || 1;
      if (s < 0.14) continue;
      const r = RAD(s) * 0.45;
      if (((acc[i] * 0.092 + 0.3 + s * 1.1) % 1) < 0.3) px(q[i][0] + dy / l * r, q[i][1] - dx / l * r, "#fffef8");
    }
  }
  function ice() {
    const shard = (p, t) => poly(p, ICE, { t: t, k: 0.6, b: 2 });
    shard([[12, 134], [22, 110], [32, 122], [34, 146], [18, 148]], 0.5);
    shard([[44, 130], [56, 120], [64, 138], [58, 150], [40, 148]], 0.55);
    shard([[14, 142], [30, 130], [50, 134], [66, 146], [56, 153], [22, 153]], 0.6);
    line(22, 112, 26, 134, "#ecfcff"); line(56, 121, 52, 142, "#b4e0f0"); line(30, 131, 40, 150, "#2c5492");
    ell(36, 135, 14, 8, "#1c3466", -0.75);
  }
  function scene(t) {
    cached("ice", ice, "#101c40");
    const g2 = (t % 48) / 36 * 1.25 - 0.1;
    part(() => tusk(g2), "#34221e");
    part(() => {
      poly([[20, 143], [30, 132], [38, 138], [42, 130], [52, 140], [62, 144], [52, 152], [28, 152]], ICE, { t: 0.66, k: 0.5 });
      line(31, 134, 36, 146, "#ecfcff");
    }, "#101c40");
    if (g2 > 0 && g2 < 1) {
      const q = spline(PTS, 24), p = q[Math.min(q.length - 1, Math.floor(g2 * (q.length - 1)))];
      for (let i = 1; i <= 7; i++) { const c = i < 4 ? "#ffffff" : "#8cc8ff"; px(p[0] - i - 6, p[1] - i - 6, c); px(p[0] + i + 6, p[1] + i + 6, c); }
    }
    spark(t, 35, 142, 22, 10, "#bfe8ff"); spark(t, 4, 24, 114, 5, "#bfe8ff"); spark(t, 20, 118, 96, 6, "#bfe8ff"); spark(t, 30, 62, 62, 5, "#bfe8ff");
    for (let i = 0; i < 10; i++) {
      const p = ((t + i * 19) % 48) / 48, x = 70 + (i * 29) % 80 + Math.sin(p * TAU + i) * 3, y = 92 + (i * 17) % 40 - p * 14 + (i % 3) * 8;
      if (x > y * -1 + 190) { px(x, y, "#8cc8ff"); if (p > 0.3 && p < 0.7) { px(x - 1, y, "#b4e0ff"); px(x + 1, y, "#b4e0ff"); px(x, y - 1, "#b4e0ff"); px(x, y + 1, "#b4e0ff"); } }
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
return narwhal_spiral_tusk_hi;
},
function(){
const char_origami_lamp_maker_hi = (() => {
  // 星形の和紙灯を掲げる街の提灯職人　12fps・48コマ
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

  const SAMUE = M(["#0c1030", "#161e48", "#232f64", "#344484", "#4c60a4", "#6c84c0"], TX.weave);
  const SKIN = M(["#a85a48", "#d0826a", "#eea888", "#fcc8a4", "#ffe4c6"], TX.soft);
  const HAIR = M(["#180c14", "#2c1820", "#46282c", "#663c34", "#8c5a3c"], TX.fur);
  const BAND = M(["#8c8a9c", "#c4c2cc", "#eceae4", "#ffffff"], TX.weave);
  const PAPER = [
    M(["#b04c14", "#d8701c", "#f4982c", "#ffbc48", "#ffd878", "#ffeeac", "#fffbe4"], TX.paper),
    M(["#c05a18", "#e88424", "#ffac38", "#ffcc5c", "#ffe48c", "#fff4c0", "#fffef0"], TX.paper),
    M(["#d06c20", "#f49830", "#ffbc48", "#ffd870", "#ffeca0", "#fff9d4", "#ffffff"], TX.paper)];
  const GETA = M(["#4a2814", "#7a481e", "#a86c2c", "#d09444"], TX.wood);
  function body() {
    // 足元
    for (const x of [66, 98]) {
      cap(x, 130, x, 142, 6, 5, SKIN);
      box(x - 10, 143, 20, 6, 2, GETA); rect(x - 7, 149, 4, 3, "#4a2814"); rect(x + 3, 149, 4, 3, "#4a2814");
      line(x - 6, 143, x, 138, "#c4222c", 2); line(x, 138, x + 6, 143, "#c4222c", 2);
    }
    poly([[60, 112], [104, 112], [108, 135], [87, 137], [82, 122], [77, 137], [56, 135]], SAMUE, { t: 0.42, k: 0.4 });
    line(82, 114, 82, 122, "#0c1030", 2); curve([[64, 118], [66, 126], [62, 134]], "#161e48", 2); curve([[100, 118], [97, 127], [101, 134]], "#161e48", 2);
    // 上衣
    poly([[62, 68], [102, 68], [111, 80], [107, 116], [57, 116], [53, 80]], SAMUE, { t: 0.56, k: 0.46, b: 3 });
    poly([[72, 66], [82, 86], [92, 66], [96, 68], [83, 94], [68, 68]], BAND, { t: 0.66 });
    poly([[74, 66], [90, 66], [82, 82]], SKIN, { t: 0.5 });
    line(84, 94, 100, 114, "#0c1030", 2); box(57, 108, 50, 8, 2, SAMUE, { t: 0.28 });
    curve([[84, 112], [88, 122], [86, 128]], "#6c84c0", 2); curve([[80, 112], [77, 120], [78, 126]], "#4c60a4", 2);
    for (let i = 0; i < 10; i++) px(59 + i * 5, 112, "#8ca0d8");
  }
  function head() {
    ell(82, 24, 13, 11, HAIR);
    ell(82, 46, 28, 27, HAIR);
    ell(82, 51, 23, 22, SKIN);
    ell(58, 53, 4, 6, SKIN); ell(106, 53, 4, 6, SKIN);
    poly([[57, 50], [57, 32], [70, 22], [96, 22], [108, 34], [108, 52], [103, 42], [98, 40], [93, 34], [88, 41], [82, 33], [74, 42], [70, 36], [62, 44]], HAIR, { t: 0.55, k: 0.5 });
    for (const q of [[66, 40, 72, 28], [78, 36, 82, 26], [92, 37, 90, 27], [101, 42, 96, 30]]) line(q[0], q[1], q[2], q[3], "#8c5a3c");
    poly([[57, 34], [68, 25], [96, 25], [107, 35], [106, 40], [94, 32], [70, 32], [58, 40]], BAND, { t: 0.7 });
    line(64, 31, 100, 31, "#3c5cb0");
    poly([[105, 36], [115, 42], [113, 50], [107, 42]], BAND, { t: 0.55 });
    // 優しい笑顔
    for (const x of [72, 92]) { curve([[x - 5, 56], [x - 2, 52], [x + 2, 52], [x + 5, 56]], "#2c141c", 2); curve([[x - 5, 48], [x, 46], [x + 4, 48]], "#46282c"); }
    for (const x of [65, 96]) { rect(x, 60, 6, 1, "#f08878"); rect(x + 1, 62, 4, 1, "#f08878"); }
    curve([[76, 62], [79, 66], [85, 66], [88, 62]], "#8c2c28", 2); rect(79, 64, 6, 1, "#ffb0a0");
    px(82, 58, "#d0826a"); px(83, 59, "#d0826a");
  }
  function scene(t) {
    const glow = wave(t, 24) * 0.5 + 0.5, lv = glow < 0.33 ? 0 : glow < 0.7 ? 1 : 2;
    const bob = Math.round(wave(t, 48) * 1.5);
    // 灯りの光の粒
    for (let i = 0; i < 18; i++) {
      const th = i / 18 * TAU + t / 48 * TAU / 18, r = 34 + glow * 7 + (i % 2) * 6;
      const x = 82 + Math.cos(th) * r * 1.38, y = 98 + Math.sin(th) * r;
      if (y < 40 && Math.abs(x - 82) < 36) continue;
      rect(x, y, i % 2 ? 1 : 2, i % 2 ? 1 : 2, lv ? "#ffb43c" : "#d8701c");
    }
    cached("body", body, "#080a20");
    cached("head", head, "#1c0c14", 0, bob);
    // 袖
    cached("armL", () => { tube([[62, 74], [46, 92], [52, 110], [64, 112]], s => 10 - s * 3, () => SAMUE); }, "#080a20");
    cached("armR", () => { tube([[102, 74], [118, 92], [112, 110], [100, 112]], s => 10 - s * 3, () => SAMUE); }, "#080a20");
    // 星形の和紙灯
    const cx = 82, cy = 97;
    const pts = [];
    for (let i = 0; i < 10; i++) { const th = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 13 : 30; pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]); }
    cached("lamp" + lv, () => {
      for (let i = 0; i < 10; i++) {
        const a = pts[i], b = pts[(i + 1) % 10];
        const th = -Math.PI / 2 + (i + 0.5) * Math.PI / 5;
        const lit = (i % 2 ? 0.1 : -0.04) - (Math.cos(th) + Math.sin(th)) * 0.07;
        area(Math.min(cx, a[0], b[0]), Math.min(cy, a[1], b[1]), Math.max(cx, a[0], b[0]), Math.max(cy, a[1], b[1]), PAPER[lv], (x, y) => inPoly([[cx, cy], a, b], x + 0.01, y + 0.01) ? 0.92 - Math.hypot(x - cx, y - cy) / 46 + lit : null);
      }
      for (let i = 0; i < 10; i++) line(cx, cy, pts[i][0], pts[i][1], i % 2 ? "#e8821c" : "#fff0b8");
      for (let i = 0; i < 10; i++) line(pts[i][0], pts[i][1], pts[(i + 1) % 10][0], pts[(i + 1) % 10][1], "#c45c14");
      ell(cx, cy, 5 + lv, 5 + lv, "#fff6c8"); ell(cx, cy, 2.5 + lv * 0.5, 2.5 + lv * 0.5, "#ffffff");
    }, "#7a2c0c");
    for (const d of [-1, 1]) {
      part(() => {
        ell(82 + d * 17, 117, 8, 6, SKIN, d * -0.4);
        for (let k = 0; k < 3; k++) cap(82 + d * (21 - k * 5), 116 - k * 1.5, 82 + d * (19 - k * 5), 108 - k * 2, 2.6, 2.2, SKIN);
        cap(82 + d * 24, 118, 82 + d * 29, 115, 3.5, 3.5, BAND);
      }, "#5a241c");
    }
    spark(t, 12, 82, 62 + 6, 5); spark(t, 28, 120, 82, 6); spark(t, 40, 44, 84, 5);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_origami_lamp_maker_hi;
},
function(){
const leather_edge_beveler_hi = (() => {
  // 革の角を丸く削る木柄のヘリ落とし　12fps・48コマ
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

  const WOOD = M(["#2a0e0c", "#4a1c12", "#6e2e18", "#984620", "#be662c", "#e08e44", "#f8bc70"], TX.wood, 1);
  const BRASS = M(["#4a300c", "#80581a", "#b4882a", "#dcb444", "#f8dc74", "#fff6c4"], TX.brush, 1);
  const STEEL = M(["#2c3048", "#50566e", "#7c849c", "#aeb6ca", "#dce2ee", "#ffffff"], TX.brush, 1);
  const HIDE = M(["#3a180c", "#602a12", "#8a401a", "#ae5a26", "#cc7a3a", "#e8a05c"], TX.leather);
  const FLESH = M(["#7a4c30", "#a8734a", "#cc9866", "#e6bc8a", "#f6dcae"], TX.fur);
  function hide() {
    poly([[14, 118], [112, 102], [152, 106], [150, 116], [44, 138], [14, 134]], HIDE, { t: 0.56, k: 0.4 });
    poly([[14, 134], [44, 138], [150, 116], [150, 130], [46, 151], [16, 146]], FLESH, { t: 0.42, k: 0.3, b: 2, a: -0.2 });
    line(15, 134, 44, 138, "#f6dcae"); line(44, 138, 149, 116, "#f6dcae");
    // 縫い目と飾り溝
    curve([[14, 126], [44, 128], [146, 108]], "#4a200e");
    for (let i = 0; i < 12; i++) { const x = 18 + i * 10, y = x < 44 ? 123 : 123 - (x - 44) * 0.185; line(x, y + 1, x + 5, y - 1, "#f0d8a8", 2); px(x - 1, y + 2, "#3a180c"); px(x + 6, y - 1, "#3a180c"); }
    for (let i = 0; i < 24; i++) px(16 + hash(i, 1) * 120, 112 + hash(i, 7) * 12 - hash(i, 1) * 10, "#e8a05c");
  }
  function tool() {
    // 刃(V溝)
    cap(48, 121, 92, 79, 3.4, 4, STEEL);
    poly([[39, 126], [50, 115], [55, 121], [47, 128], [46, 123], [41, 130]], STEEL, { t: 0.68, b: 1 });
    line(43, 124, 51, 118, "#1c2038", 2); line(39, 126, 43, 122, "#ffffff"); line(41, 130, 46, 124, "#ffffff");
    line(56, 112, 86, 83, "#ffffff"); line(59, 114, 89, 85, "#50566e");
    // 口金
    cap(90, 81, 103, 69, 8, 9, BRASS);
    for (const k of [0, 8]) line(87 + k, 72 - k * 0.9, 98 + k, 84 - k * 0.9, "#80581a", 2);
    line(88, 74, 100, 63, "#fff6c4");
    // 丸い木柄
    tube([[99, 73], [108, 65], [116, 58], [123, 50], [129, 43], [132, 40]], s => 9 + 2 * Math.sin(s * 3.3) + (s > 0.5 ? Math.sin((s - 0.5) * Math.PI * 1.2) * 9 : 0), () => WOOD);
    curve([[105, 62], [115, 52], [121, 42], [129, 32]], "#f8bc70", 2);
    ell(126, 36, 5, 2.6, "#ffe4b0", -0.75);
    for (const r of [11, 7]) curve([[129 - r, 48 + r * 0.2], [133, 50 - r * 0.5], [140 - r * 0.3, 42]], "#4a1c12");
  }
  function scene(t) {
    cached("hide", hide, "#200c06");
    let slide, lift = 0, grow;
    if (t < 32) { const p = ease(t / 32); slide = p * 20 - 12; grow = p; }
    else { const p = ease((t - 32) / 16); slide = 8 - p * 20; lift = -Math.sin(p * Math.PI) * 9; grow = 0; }
    // 削った跡
    const tipX = 42 + slide, tipY = 126 - slide * 0.18;
    for (let x = 22; x < tipX - 2; x++) { const y = 126 - (x - 42) * 0.18; if (t < 40) { px(x, y, "#e6bc8a"); px(x, y + 1, "#f6dcae"); px(x, y - 1, "#602a12"); } }
    cached("tool", tool, "#160a14", slide, -slide * 0.18 + lift);
    // くるりと巻く削り屑
    const size = t < 32 ? 3 + grow * 13 : 16 - (t - 32) * 0.4;
    const bx = t < 32 ? tipX - 3 : 47 - (t - 32) * 1.2, by = t < 32 ? tipY - 2 : 114 + (t - 32) * 1.1;
    if (t < 46) part(() => {
      const pts = [[bx + 2, by]];
      for (let i = 0; i <= 26; i++) {
        const th = 0.9 + i / 26 * 8.4, r = size * (1 - i / 38);
        pts.push([bx - size + Math.sin(th) * r, by - size * 0.9 + Math.cos(th) * r * 0.9]);
      }
      tube(pts, s => 3 - s * 1.6, (s, v) => v > 0.25 ? "#e6bc8a" : v < -0.3 ? "#602a12" : HIDE);
    }, "#2a1008");
    spark(t, 6, tipX - 6, tipY - 8, 5); spark(t, 20, tipX + 24, tipY - 30, 5); spark(t, 38, 118, 40, 6);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return leather_edge_beveler_hi;
}
]);
