window.pixelBatch("8071-hi",[
function(){
const brachistochrone_ramp_race_hi = (() => {
  // 最速降下線を競う曲坂と直坂の実験　12fps・48コマ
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

  const WOOD = M(["#3a1c0c", "#623418", "#8c5024", "#b87434", "#dc9c50", "#f6c67c"], TX.wood, 1);
  const PALE = M(["#8a6434", "#b48c50", "#d8b474", "#f0d69c", "#fff0c8"], TX.wood);
  const RED = M(["#4a0410", "#8a0c1c", "#c41c28", "#f04438", "#ff8c70", "#ffd4c0"], TX.flat, 1);
  const BLUE = M(["#06164a", "#0c2c84", "#1450bc", "#2c80ec", "#70bcff", "#d4f0ff"], TX.flat, 1);
  const BRASS = M(["#6a4410", "#a87c20", "#e0b83c", "#fff0a0"], TX.brush, 1);
  const X0 = 24, Y0 = 40, TE = 2.86, R = 44.9;
  const curveAt = q => { const th = q * TE; return [X0 + R * (th - Math.sin(th)), Y0 + R * (1 - Math.cos(th))]; };
  const straightAt = q => [X0 + 116 * q, Y0 + 88 * q];
  const track = [];
  for (let i = 0; i <= 80; i++) track.push(curveAt(i / 80));
  function stand() {
    // 台座
    poly([[12, 138], [152, 138], [152, 148], [12, 148]], WOOD, { t: 0.5, k: 0.4 });
    poly([[16, 132], [148, 132], [152, 138], [12, 138]], PALE, { t: 0.66, k: 0.3 });
    // 支柱
    cap(20, 36, 20, 134, 5, 5, WOOD); ell(20, 30, 6, 6, BRASS); px(18, 28, "#ffffff");
    cap(148, 112, 148, 134, 4, 4, WOOD);
    cap(64, 112, 64, 134, 3.4, 3.4, WOOD);
    // 目盛り板
    for (let i = 0; i < 9; i++) { const y = 48 + i * 10; line(14, y, 17, y, "#f6c67c"); }
    // 奥の直線坂
    poly([[20, 36], [146, 131], [142, 138], [20, 47]], PALE, { t: 0.56, k: 0.34, b: 2, a: 0.649 });
    line(22, 38, 146, 132, "#fff0c8", 2); line(22, 46, 141, 136, "#8a6434");
    // 手前のサイクロイド坂
    const low = track.map(p => [p[0] - 2, p[1] + 9]).reverse();
    poly(track.concat([[146, 130], [144, 137]], low), WOOD, { t: 0.56, k: 0.36, b: 2, a: 0.5 });
    path(track, "#f6c67c", 2); path(track.map(p => [p[0] - 1, p[1] + 8]), "#3a1c0c");
    for (let i = 8; i < 80; i += 12) { const p = track[i]; dot(p[0] - 1, p[1] + 5, 1.6, BRASS); }
    // 出発の止め木とゴール
    box(19, 24, 7, 16, 2, BRASS);
    cap(150, 132, 150, 92, 1.6, 1.6, BRASS); ell(150, 90, 2.8, 2.8, BRASS);
  }
  function ball(p, mat, roll) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    part(() => {
      ell(x, y, 8.5, 8.5, mat);
      // 転がりがわかる白帯
      for (let k = -6; k <= 6; k++) {
        const c = Math.cos(roll), s = Math.sin(roll), bend = (1 - (k / 7) ** 2) * 2;
        px(x + c * k - s * bend, y + s * k + c * bend, "#fff4e8");
      }
      ell(x - 3, y - 3.4, 2.4, 1.8, "#ffffff", -0.6);
    }, "#10081c");
  }
  function scene(t) {
    cached("stand", stand, "#1c0c04");
    let qc, qs;
    if (t < 4) { qc = 0; qs = 0; }
    else if (t < 40) { qc = Math.min(1, (t - 4) / 22); qs = Math.min(1, ((t - 4) / 29) ** 2); }
    else { const p = 1 - ease((t - 40) / 8); qc = p; qs = p; }
    const s = straightAt(qs), c = curveAt(qc);
    // 速度の残像
    if (t > 8 && t < 27) for (let k = 2; k <= 9; k++) { const q = curveAt(Math.max(0, qc - k * 0.022)); rect(q[0], q[1] - 9, 2, 2, k < 5 ? "#ff6050" : "#ffac94"); if (k % 2) rect(q[0] - 1, q[1] - 14, 2, 1, "#ff8c70"); }
    if (t > 16 && t < 33) for (let k = 4; k <= 9; k++) { const q = straightAt(Math.max(0, qs - k * 0.026)); rect(q[0] + 4, q[1] - 12, 2, 2, "#70bcff"); }
    ball([s[0] + 6, s[1] - 9.5], BLUE, qs * 18);
    const th = qc * TE;
    const tx = 1 - Math.cos(th), ty = Math.sin(th), l = Math.hypot(tx, ty);
    const nx = l < 0.05 ? 1 : ty / l, ny = l < 0.05 ? 0 : -tx / l;
    ball([c[0] + nx * 8.5, c[1] + ny * 8.5], RED, qc * 20);
    // ゴール旗
    const red = t >= 26 && t < 40;
    part(() => {
      for (let x = 0; x < 20; x++) {
        const dy = Math.round(Math.sin(x * 0.4 - t / 48 * TAU * 3) * 2 * x / 18);
        for (let y = 0; y < 13; y++) px(149 - x, 92 + y + dy, red ? (y < 2 ? "#ff8c70" : "#e0282c") : (((x >> 2) + (y >> 2)) & 1 ? "#2c2440" : "#f4f0ff"));
      }
    }, "#14081c");
    if (red && t < 34) for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = 5 + (t - 26) * 0.9; rect(139 + Math.cos(a) * r, 120 + Math.sin(a) * r, 2, 2, i % 2 ? "#ffd84c" : "#ff7c5c"); }
    spark(t, 26, 142, 108, 8); spark(t, 33, 146, 118, 6, "#a8d8ff"); spark(t, 0, 20, 29, 6);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brachistochrone_ramp_race_hi;
},
function(){
const pillow_lava_seafloor_hi = (() => {
  // 海底で枕状に固まった枕状溶岩床　12fps・48コマ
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

  const ROCK = M(["#08060e", "#141019", "#231e2a", "#373240", "#514c5c", "#74707e", "#9c9ca8"], TX.stone, 1);
  const BASE = M(["#0a1024", "#121c3c", "#1c2c54", "#2a406e", "#40608c"], TX.stone);
  const SEA = M(["#061430", "#0a2048", "#103064", "#184680", "#24609c"], TX.soft);
  const PILLOWS = [
    [48, 72, 25, 15, -0.15], [94, 66, 29, 17, 0.08], [132, 80, 21, 14, 0.3],
    [30, 94, 20, 14, 0.25], [68, 92, 27, 16, 0.12], [112, 94, 28, 16, -0.2], [142, 104, 13, 12, 0.5],
    [46, 114, 29, 17, -0.08], [96, 115, 31, 16, 0.14], [132, 119, 20, 13, -0.3]];
  function water() {
    // 海水の塊と地盤
    poly([[10, 62], [32, 30], [132, 30], [154, 62], [154, 112], [10, 112]], SEA, { t: 0.5, k: 0.7, b: 0 });
    for (let i = 0; i < 6; i++) area(14, 31, 150, 80, SEA, (x, y) => { const d = x - (30 + i * 22 + (y - 30) * 0.35); return d > 0 && d < 3 + i % 3 * 2 && y < 72 - (i % 2) * 8 && inPoly([[10, 62], [32, 30], [132, 30], [154, 62], [154, 112], [10, 112]], x, y) ? 0.82 - (y - 30) / 110 : null; });
    poly([[10, 112], [154, 112], [150, 140], [128, 150], [36, 150], [14, 140]], BASE, { t: 0.46, k: 0.5, b: 3 });
    for (const s of [[20, 134, 60, 138], [60, 138, 100, 133], [100, 133, 148, 137]]) line(s[0], s[1], s[2], s[3], "#0a1024", 2);
    for (const c of [[34, 130, 40, 148], [74, 134, 70, 149], [104, 133, 112, 147], [132, 128, 128, 140]]) { line(c[0], c[1], c[2], c[3], "#0a1024"); line(c[0] + 1, c[1], c[2] + 1, c[3], "#40608c"); }
  }
  function pillow(p, seed) {
    const x = p[0], y = p[1], rx = p[2], ry = p[3], a = p[4], ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + u * rx * ca - v * ry * sa, y + u * rx * sa + v * ry * ca];
    part(() => {
      ell(x, y, rx, ry, ROCK, a);
      // 冷え固まった皮のしわと放射状の割れ目
      for (const k of [-0.45, 0.05, 0.5]) {
        const pts = [P(k - 0.14, -0.82), P(k + 0.06, -0.3), P(k + 0.08, 0.25), P(k - 0.1, 0.78)];
        curve(pts, "#0e0a14");
        curve(pts.map(q => [q[0] + 1, q[1]]), "#5c5868");
      }
      for (let i = 0; i < 4; i++) { const q = P((hash(seed, i) - 0.5) * 1.3, 0.3 + hash(i, seed) * 0.45), r = P((hash(seed + 3, i) - 0.5) * 1.4, 0.7); line(q[0], q[1], r[0], r[1], "#0e0a14"); }
      for (let i = 0; i < 16; i++) { const q = P((hash(i, seed + 7) - 0.6) * 1.1, -0.2 - hash(seed, i + 5) * 0.55); px(q[0], q[1], i % 3 ? "#7c94b4" : "#c4e0f0"); }
      curve([P(-0.72, -0.3), P(-0.45, -0.68), P(-0.05, -0.82)], "#8cb4d4", 2);
      curve([P(0.45, 0.8), P(0.8, 0.45), P(0.94, 0.05)], "#24487c");
    }, "#04030a");
  }
  function rocks() { for (let i = 0; i < PILLOWS.length; i++) pillow(PILLOWS[i], i + 1); }
  function scene(t) {
    cached("water", water, "#04081c");
    cached("rocks", rocks, "");
    // 隙間の熱光
    const glows = [[70, 77, 8], [52, 88, 6], [90, 103, 9], [120, 107, 7], [72, 108, 6], [124, 90, 5], [36, 105, 6], [106, 79, 6], [66, 127, 7], [118, 130, 6]];
    for (let i = 0; i < glows.length; i++) {
      const gx = glows[i][0], gy = glows[i][1], len = glows[i][2];
      const v = wave(t, 24, i * 1.7);
      for (let k = -len; k <= len; k++) {
        const y = gy + Math.round(Math.sin(k * 0.6 + i) * 1.4 + k * k / 60), edge = 1 - Math.abs(k) / len;
        const hot = edge + v * 0.35;
        px(gx + k, y, hot > 0.7 ? "#ffd484" : hot > 0.3 ? "#f8843c" : "#a83c24");
        if (hot > 0.55) { px(gx + k, y + 1, "#c44c24"); if (v > 0.3 && (k & 1)) px(gx + k, y - 2, "#8c3430"); }
      }
    }
    // 気泡
    for (let i = 0; i < 11; i++) {
      const src = glows[i % glows.length];
      const p = ((t + i * 13) % 48) / 48;
      const x = src[0] + Math.sin(p * 11 + i) * 3, y = src[1] - p * (src[1] - 14);
      const r = 1 + (i % 3) * 0.9 + p * 1.2;
      if (p > 0.95) continue;
      for (let k = 0; k < 24; k++) { const th = k / 24 * TAU; px(x + Math.cos(th) * r, y + Math.sin(th) * r, th > 3.4 && th < 5.2 ? "#e8fcff" : "#6cb4e0"); }
      px(x - r * 0.3, y - r * 0.3, "#ffffff");
    }
    for (let i = 0; i < 26; i++) {
      const x = 20 + (i * 37) % 126 + wave(t, 48, i) * 3, y = 36 + (i * 23) % 24 + wave(t, 24, i * 2) * 1.5;
      px(x, y, i % 3 ? "#5c94c4" : "#b4dcf4");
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
return pillow_lava_seafloor_hi;
},
function(){
const bg_kyoto_bamboo_snow_night_hi = (() => {
  // 雪積もる竹林小径に足元灯が連なる景　12fps・48コマ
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

  const SKY = M(["#070a20", "#0c1234", "#141e4a", "#1e2e64", "#2c447c"], TX.soft);
  const FAR = M(["#0c1c34", "#122a42", "#1a3a50"], TX.flat);
  const BAMBOO = M(["#06201c", "#0c3428", "#145036", "#207044", "#349054", "#60b470"], TX.soft, 1);
  const SNOW = M(["#4c5a94", "#7484b8", "#9cacd8", "#c8d6f0", "#eef4ff", "#ffffff"], TX.speck);
  const STONE = M(["#141a34", "#222a48", "#353e5e", "#4e5876", "#6c7694"], TX.stone);
  const POST = M(["#2a140c", "#502814", "#7c421c", "#a86428"], TX.wood);
  const inFrame = (x, y) => {
    const dx = Math.max(10 + 12 - x, x - (153 - 12), 0), dy = Math.max(10 + 12 - y, y - (153 - 12), 0);
    return x >= 10 && x <= 153 && y >= 10 && y <= 153 && dx * dx + dy * dy <= 146;
  };
  const LAMPS = [[30, 134, 1], [134, 136, 1], [52, 108, 0.68], [113, 109, 0.68], [65, 92, 0.46], [99, 92, 0.46], [73, 83, 0.3], [91, 83, 0.3]];
  function stalk(x0, y0, x1, y1, w, mat) {
    part(() => {
      cap(x0, y0, x1, y1, w, w * 0.82, mat);
      const len = y0 - y1, gap = 12 + w * 3;
      for (let d = 8 + (x0 % 11); d < len; d += gap) {
        const s = d / len, x = x0 + (x1 - x0) * s, y = y0 - d;
        line(x - w - 1, y, x + w + 1, y, mat === BAMBOO ? "#8cd08c" : "#2c5464");
        line(x - w, y + 1, x + w, y + 1, "#041410");
        if (mat === BAMBOO && w > 2.4) line(x - w, y - 2, x, y - 2, "#e8f2ff", 1);
      }
    }, mat === BAMBOO ? "#031014" : "", false);
  }
  function leaves(x, y, n, seed) {
    part(() => {
      for (let i = 0; i < n; i++) {
        const a = 0.25 + hash(seed, i) * 2.6, r = 7 + hash(i, seed) * 9;
        const bx = x + (hash(i, seed + 2) - 0.5) * 18, by = y + (hash(i, seed + 4) - 0.5) * 9;
        const ex = bx + Math.cos(a) * r, ey = by + Math.sin(a) * r * 0.7;
        const mx = (bx + ex) / 2, my = (by + ey) / 2;
        poly([[bx, by], [mx, my - 2.6], [ex, ey], [mx, my + 1.6]], BAMBOO, { t: 0.5 + hash(i, 9) * 0.2, k: 0.3, b: 0 });
        if (i % 3 === 0) line(bx + 1, by - 1, mx, my - 2, "#eef4ff");
      }
    }, "#03141a", false);
  }
  function back() {
    area(10, 10, 153, 153, SKY, (x, y) => inFrame(x, y) ? 0.12 + Math.min(y, 90) / 130 : null);
    for (let i = 0; i < 26; i++) px(16 + hash(i, 31) * 130, 14 + hash(i, 37) * 46, i % 3 ? "#6c84c0" : "#d8e8ff");
    for (let i = 0; i < 22; i++) {
      const x = 14 + i * 6.4 + hash(i, 1) * 4;
      if (Math.abs(x - 82) < 9 && i % 2) continue;
      stalk(x, 96, x + (x - 82) * 0.06, 10 + hash(i, 2) * 14, 1.2, FAR);
    }
    // 雪の地面と石畳
    area(10, 80, 153, 153, SNOW, (x, y) => inFrame(x, y) ? 0.3 + (y - 80) / 190 + (noise(x * 0.06, y * 0.14) - 0.5) * 0.3 : null);
    for (let y = 80; y <= 153; y++) {
      const k = (y - 76) / 77, half = 5 + k * 40;
      const depth = Math.pow(k, 0.55) * 9, row = Math.floor(depth), fy = depth - row;
      for (let x = Math.ceil(82 - half); x <= 82 + half; x++) {
        if (!inFrame(x, y)) continue;
        const u = (x - 82) / half * 2.4 + (row & 1) * 0.5 + 9, col = Math.floor(u), fx = u - col;
        const gap = fy < 0.14 || fx < 0.07;
        const edge = Math.abs(x - 82) > half - 2 - noise(y * 0.4, x * 0.1) * 5 * k;
        if (edge) continue;
        px(x, y, tone(STONE, gap ? 0.04 : 0.42 + (hash(row, col) - 0.5) * 0.4 + (fy < 0.3 ? 0.24 : 0) - (1 - k) * 0.12, x, y));
        if (!gap && fy < 0.3 && noise(x * 0.3, y * 0.3) > 0.66) px(x, y, "#9cacd8");
      }
    }
    // 中景と手前の竹
    for (const s of [[60, 90, 57, 10, 2], [105, 90, 108, 10, 2], [46, 102, 41, 10, 2.8], [120, 103, 126, 10, 2.8], [35, 116, 30, 10, 3.4], [134, 118, 137, 10, 3.2]]) stalk(s[0], s[1], s[2], s[3], s[4], BAMBOO);
    stalk(19, 140, 16, 11, 5, BAMBOO); stalk(146, 142, 148, 11, 4.6, BAMBOO);
    for (const l of [[30, 30, 16], [58, 22, 12], [108, 24, 12], [136, 32, 16], [44, 52, 8], [124, 56, 8], [82, 14, 8], [20, 62, 8], [144, 68, 8]]) leaves(l[0], l[1], l[2], l[0]);
    for (const b of [[19, 141, 14, 5], [146, 143, 12, 5], [35, 117, 9, 3], [134, 119, 9, 3]]) ell(b[0], b[1], b[2], b[3], SNOW);
    // 枠に沿って切り抜く
    for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) if (!inFrame(x, y)) g[y * S + x] = 0;
  }
  function lamp(x, y, s, lit) {
    const w = Math.max(3, Math.round(8 * s)), h = Math.max(4, Math.round(12 * s));
    // 足元の明かり溜まり
    const R = 24 * s + (lit ? 2 : 0);
    for (let dy = -Math.round(R * 0.4); dy <= R * 0.4; dy++) for (let dx = -Math.round(R); dx <= R; dx++) {
      const d = Math.hypot(dx / R, dy / (R * 0.4)), X = x + dx, Y = y + dy + 1;
      if (d < 1 && inFrame(X, Y) && (1 - d) * 20 > BAYER[(Y & 3) * 4 + (X & 3)]) px(X, Y, d < 0.5 ? "#e0a070" : "#8c6870");
    }
    part(() => {
      rect(x - w, y - h - 2, w * 2 + 1, h + 1, POST.r[3]);
      rect(x - w + 1, y - h - 1, w * 2 - 1, h - 1, lit ? "#ffb448" : "#f0902c");
      rect(x - Math.round(w / 2), y - h + 1, Math.round(w / 2) * 2 + 1, Math.max(1, h - 5), lit ? "#ffe890" : "#ffcc60");
      if (s > 0.4) rect(x - 1, y - Math.round(h / 2) - 1, 3, 3, "#fffbe0");
      rect(x, y - h - 1, 1, h, "#7c421c"); rect(x - w, y - Math.round(h / 2), w * 2 + 1, 1, "#a86428");
      rect(x - w - 2, y - h - 4, w * 2 + 5, 2, "#2a140c");
      rect(x - w - 1, y - h - 6, w * 2 + 3, 2, "#eef4ff"); rect(x - w + 1, y - h - 7, w * 2 - 1, 1, "#c8d6f0");
      rect(x - w, y - 1, 2, 3, "#2a140c"); rect(x + w - 1, y - 1, 2, 3, "#2a140c");
    }, "#14080c", false);
  }
  function scene(t) {
    cached("back", back, "#04061a");
    for (let i = LAMPS.length - 1; i >= 0; i--) {
      const l = LAMPS[i], lit = wave(t, 16, i * 2.3) + wave(t, 12, i) > 0.1;
      lamp(l[0], l[1], l[2], lit);
    }
    // 粉雪
    for (let i = 0; i < 80; i++) {
      const near = i % 4 === 0, speed = near ? 3 : i % 2 ? 2 : 1;
      const y = 10 + (hash(i, 51) * 144 + t * speed * 3) % 144;
      const x = 12 + hash(i, 53) * 138 + Math.sin(t / 48 * TAU * (1 + i % 2) + i) * (near ? 3 : 2);
      const X = Math.round(x), Y = Math.round(y);
      if (!inFrame(X, Y) || !inFrame(X + 1, Y + 1) || !inFrame(X - 1, Y - 1)) continue;
      if (near) { rect(X, Y, 2, 2, "#ffffff"); px(X - 1, Y, "#c8d6f0"); px(X + 2, Y + 1, "#c8d6f0"); }
      else px(X, Y, speed === 2 ? "#e8f0ff" : "#8ca0d0");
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
return bg_kyoto_bamboo_snow_night_hi;
},
function(){
const archery_bowstring_sight_hi = (() => {
  // 照準ピンが光る洋弓の精密サイト具　12fps・48コマ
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

  const ALU = M(["#0c0c16", "#1a1c28", "#2e3040", "#484c60", "#6c728a", "#9ca4bc", "#d4dcec"], TX.brush, 1);
  const STEEL = M(["#3c4054", "#646a80", "#949cb0", "#c4ccdc", "#f4f8ff"], TX.brush, 1);
  const BRASS = M(["#6a4410", "#a87c20", "#e0b83c", "#fff0a0"], TX.brush, 1);
  const PINS = [["#b81420", "#ff4040", "#ffb0a0", 50], ["#b88400", "#ffdc20", "#fff8b0", 72], ["#0c8430", "#38f060", "#c0ffcc", 94]];
  const CX = 62, CY = 72;
  function screw(x, y, r) {
    ell(x, y, r, r, STEEL); ell(x, y, r * 0.55, r * 0.55, "#1a1c28");
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6; px(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, "#646a80"); }
    px(x - r * 0.6, y - r * 0.6, "#ffffff");
  }
  function sight() {
    // 腕と取付板
    part(() => {
      poly([[98, 80], [112, 76], [146, 120], [134, 132], [100, 98]], ALU, { t: 0.5, k: 0.5, b: 3, a: 0.85 });
      line(108, 89, 133, 120, "#0c0c16", 5); line(111, 90, 135, 119, "#6c728a");
    }, "#06060e");
    part(() => {
      box(126, 108, 26, 44, 5, ALU, { t: 0.56, k: 0.5, b: 3 });
      for (let i = 0; i < 6; i++) { line(128, 128 + i * 0, 128, 128, "#0c0c16"); }
      for (let y = 112; y < 148; y += 4) line(147, y, 150, y, "#9ca4bc");
      screw(138, 120, 5); screw(138, 140, 5);
    }, "#06060e");
    // 上下左右の調整つまみ
    for (const k of [[105, 74, -0.5], [113, 101, 0.9]]) {
      part(() => {
        const x = k[0], y = k[1];
        ell(x, y, 10, 10, BRASS);
        for (let i = 0; i < 18; i++) { const a = i * TAU / 18; line(x + Math.cos(a) * 7.5, y + Math.sin(a) * 7.5, x + Math.cos(a) * 10, y + Math.sin(a) * 10, i % 2 ? "#6a4410" : "#fff0a0"); }
        ell(x, y, 5.5, 5.5, BRASS); line(x - 3, y + 1, x + 3, y - 1, "#3c2408", 2);
      }, "#1c1004");
    }
    // 照準リング
    part(() => {
      for (let y = CY - 54; y <= CY + 54; y++) for (let x = CX - 54; x <= CX + 54; x++) {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
        if (r > 53 || r < 40) continue;
        const u = (r - 46.5) / 6.5, v = Math.sqrt(Math.max(0, 1 - u * u));
        const t = light(dx / r * u, dy / r * u, v) + (noise(Math.atan2(dy, dx) * 2, r * 1.3) - 0.5) * 0.2;
        px(x, y, tone(ALU, t * 0.92, x, y));
      }
      for (let i = 0; i < 160; i++) { const a = i / 160 * TAU; if (a > 3.3 && a < 4.6) px(CX + Math.cos(a) * 50, CY + Math.sin(a) * 50, "#d4dcec"); px(CX + Math.cos(a) * 41, CY + Math.sin(a) * 41, "#48d0a0"); }
      for (const a of [0.5, 2.1, 3.7, 5.3]) screw(CX + Math.cos(a) * 47, CY + Math.sin(a) * 47, 3);
    }, "#06060e");
    // 水準器
    part(() => {
      box(48, 116, 28, 11, 5, STEEL);
      box(52, 118, 20, 7, 3, "#7cc830"); line(53, 119, 70, 119, "#d8ff90");
      line(59, 118, 59, 124, "#2c5c10"); line(65, 118, 65, 124, "#2c5c10");
    }, "#06060e");
    // 3本の発光ファイバーピン
    for (const p of PINS) {
      part(() => {
        const y = p[3], x = 56;
        cap(102, y, x + 4, y, 3.4, 2.8, ALU);
        curve([[104, y - 1], [86, y - 5], [70, y - 3], [x, y]], p[1], 2);
        curve([[102, y - 3], [86, y - 7], [72, y - 5]], p[2]);
        ell(x, y, 5.6, 5.6, STEEL);
      }, "#06060e");
    }
    part(() => { box(98, 44, 9, 58, 3, ALU, { t: 0.62 }); for (const p of PINS) screw(102, p[3], 3); }, "#06060e");
  }
  function scene(t) {
    cached("sight", sight, "#06060e");
    const b = wave(t, 24) * 2.4;
    ell(62 + b, 121.5, 2.6, 2.4, "#f0ffd0"); px(61 + b, 120, "#ffffff");
    for (let i = 0; i < 3; i++) {
      const p = PINS[i], x = 56, y = p[3];
      const d = ((t - i * 16) % 48 + 48) % 48, on = d < 12;
      const r = 3.4 + (on ? Math.sin(d / 12 * Math.PI) * 1.4 : 0);
      ell(x, y, r, r, p[0]); ell(x, y, r - 1, r - 1, p[1]); ell(x - 1, y - 1, 1.5, 1.5, p[2]);
      if (on) {
        const len = Math.round(Math.sin(d / 12 * Math.PI) * 11);
        for (let k = 7; k <= 7 + len; k++) { px(x - k, y, p[1]); px(x, y - k, p[1]); px(x, y + k, p[1]); }
        for (let k = 6; k <= 4 + len * 0.7; k++) for (const s of [-1, 1]) px(x - k * 0.75, y + s * k * 0.75, p[2]);
        rect(x - 1, y - 1, 2, 2, "#ffffff");
      }
    }
    const sweep = t / 48 * TAU;
    for (let i = 0; i < 22; i++) {
      const a = sweep + i * 0.02;
      rect(CX + Math.cos(a) * 48, CY + Math.sin(a) * 48, i > 6 && i < 16 ? 2 : 1, i > 6 && i < 16 ? 2 : 1, i > 6 && i < 16 ? "#ffffff" : "#b4c0dc");
    }
    spark(t, 6, 36, 34, 6, "#d0e0ff"); spark(t, 30, 134, 114, 5, "#d0e0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return archery_bowstring_sight_hi;
},
function(){
const mexican_rebozo_shawl_hi = (() => {
  // 縞織りと長い房が揺れる伝統ショール　12fps・48コマ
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

  const CL = {
    r: M(["#4a0614", "#800c1c", "#b81824", "#e43430", "#ff6c50"], TX.weave),
    y: M(["#8a5004", "#c08008", "#ecac14", "#ffd434", "#fff088"], TX.weave),
    b: M(["#080c3c", "#101c6c", "#1c32a0", "#3454cc", "#5c84ec"], TX.weave),
    w: M(["#8c88a0", "#bcb8c8", "#e4e0e0", "#fffaf0", "#ffffff"], TX.weave),
    k: M(["#1c0820", "#301038", "#4a1c50", "#66306c", "#844c88"], TX.weave)
  };
  const WOOD = M(["#2c1008", "#502010", "#783418", "#a45428", "#cc7c40"], TX.wood, 1);
  const STRIPE = "kbbbbywrrrrrrkyyywbbbkrrwy";
  function panel(t, side) {
    const a = t / 48 * TAU, x0 = side < 0 ? 22 : 90, w = 52;
    for (let y = 26; y <= 118; y++) {
      const h = (y - 26) / 92;
      const sway = Math.sin(y * 0.062 - a * 2 + side) * 4.4 * h + side * h * 4;
      const half = w / 2 * (0.86 + 0.14 * h);
      const mid = x0 + w / 2 + sway;
      for (let x = Math.ceil(mid - half); x <= mid + half; x++) {
        const u = (x - mid + half) / (half * 2);
        const fold = Math.sin(u * 13 + h * 2.2 + side * 1.6 - a * 2 * h) * (0.15 + h * 0.09) + Math.sin(u * 5 - 1) * 0.08;
        const m = CL[STRIPE[Math.floor(u * 25.99)]];
        let v = 0.6 + fold - (y < 34 ? (34 - y) * 0.035 - 0.12 : 0) + (u < 0.04 ? 0.14 : u > 0.95 ? -0.2 : 0);
        // 裾の横段の織り模様
        const band = y - Math.round(Math.sin(y * 0.02) * 2);
        let mm = m;
        if (band >= 100 && band < 114) {
          const z = (x - Math.round(sway)) % 8, d = Math.abs((z + 8) % 8 - 4) + Math.abs((band - 100) % 8 - 4);
          if (band === 100 || band === 113) mm = CL.w;
          else mm = d < 2 ? CL.y : d < 4 ? CL.w : CL.b;
        }
        px(x, y, tone(mm, v, x - Math.round(sway), y));
      }
    }
  }
  function fringe(t, side) {
    const a = t / 48 * TAU, x0 = side < 0 ? 22 : 90, w = 52;
    const sway = y => Math.sin(y * 0.062 - a * 2 + side) * 4.4 * Math.min(1.25, (y - 26) / 92) + side * (y - 26) / 92 * 4;
    // 結び編みの菱格子
    for (let y = 119; y <= 130; y++) for (let x = 0; x <= w; x += 1) {
      const d1 = (x + (y - 119)) % 9, d2 = (x - (y - 119) + 90) % 9;
      if (d1 !== 0 && d2 !== 0) continue;
      const X = x0 + x + sway(y);
      px(X, y, "#fffaf0"); px(X + 1, y, "#c8c4d8");
      if (d1 === 0 && d2 === 0) { rect(X - 1, y - 1, 3, 3, "#ffffff"); px(X + 1, y + 1, "#a8a4bc"); }
    }
    // 長い房
    for (let i = 0; i <= 12; i++) {
      const bx = x0 + 1 + i * 4.2, len = 19 + (i * 7) % 5;
      let lx = bx + sway(130), ly = 130;
      for (let k = 2; k <= len; k += 2) {
        const y = 130 + k, q = k / len;
        const x = bx + sway(130) + Math.sin(a * 2 - q * 2.6 + i * 0.45 + side) * 4.4 * q + side * q * 2;
        line(lx, ly, x, y, i % 2 ? "#fffaf0" : "#e4e0f0", q < 0.3 ? 2 : 1);
        line(lx + 1, ly, x + 1, y, "#b4b0c8");
        lx = x; ly = y;
      }
      rect(bx + sway(130) - 1, 129, 3, 3, "#ffffff");
      rect(lx - 1, ly - 1, 3, 2, "#fffaf0");
    }
  }
  function rod() {
    cap(20, 27, 144, 27, 5, 5, WOOD);
    for (const x of [19, 145]) { ell(x, 27, 6, 7.4, WOOD); ell(x - 1, 25, 2, 2.4, "#cc7c40"); }
  }
  function drape() {
    // 竿にかかる上の折り返し
    const shape = [[24, 24], [34, 17], [54, 14], [74, 18], [82, 22], [90, 18], [110, 14], [130, 17], [140, 24], [140, 36], [118, 32], [96, 40], [82, 36], [68, 40], [46, 32], [24, 36]];
    for (let y = 14; y <= 41; y++) for (let x = 24; x <= 140; x++) {
      if (!inPoly(shape, x + 0.1, y + 0.1)) continue;
      const u = x < 82 ? (x - 24) / 58 : (x - 82) / 58;
      const m = CL[STRIPE[Math.min(25, Math.floor(u * 26))]];
      const v = 0.78 - (y - 14) / 48 + Math.sin(u * 14 + y * 0.12) * 0.13;
      px(x, y, tone(m, v, x, y));
    }
    curve([[34, 19], [54, 16], [74, 20]], "#ffe8c0"); curve([[90, 20], [110, 16], [130, 19]], "#ffe8c0");
  }
  function scene(t) {
    cached("rod", rod, "#180804");
    const h = t % 24;
    cached("cloth" + h, () => {
      for (const side of [-1, 1]) {
        part(() => panel(h, side), "#14041c");
        part(() => fringe(h, side), "#3c3454", false);
      }
    }, "", 0, 0, 0, false);
    cached("drape", drape, "#14041c");
    spark(t, 8, 145, 24, 5); spark(t, 26, 50, 70, 5); spark(t, 40, 114, 106, 4);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    data.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mexican_rebozo_shawl_hi;
},
function(){
const taiwanese_aiyu_lemon_cup_hi = (() => {
// ぷるぷる黄金ゼリーとレモンの愛玉子　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function ring(cx, cy, rx, ry, c, a0, a1) {
  const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
  const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 1;
  for (let i = 0; i <= n; i++) {
    const a = s + (e - s) * i / n;
    px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const GEL = ramp("8a4e06 bc7a08 e3a514 f7c62c ffe058 fff19a fffad8");
const ICE = ramp("5f8fb4 8cbcd8 b9ddec def2f8 ffffff");
const SYR = ramp("b9770c d8960f eeb322 fbcc3e ffdf66");
const RIND = ramp("9a7000 cf9c00 f2c70c ffe23a fff58c");
const LEAF = ramp("14501f 25792c 3da63a 72ca4c b8ec80");
const GLASS = ramp("46718f 72a4c2 a6d0e4 d8f0f8 ffffff");
const CX = 82, TOP = 58, BOT = 132;
function halfW(y) {
  const t = Math.max(0, Math.min(1, (y - TOP) / (BOT - TOP)));
  return 55 - 8 * t - 11 * t * t * t * t;
}
function cube(cx, cy, s, pal, seed, sq) {
  const w = s * (1 + sq * 0.09), h = s * (1 - sq * 0.11), top = h * 0.5;
  const A = [cx, cy - h], B = [cx + w, cy - h + top], C = [cx, cy - h + top * 2], D = [cx - w, cy - h + top];
  const E = [cx - w, cy + h - top], F = [cx, cy + h], G = [cx + w, cy + h - top];
  const wob = (x, y) => (noise(x * 0.17 + seed, y * 0.17) - 0.5) * 0.22;
  part(() => {
    poly([A, B, C, D], pal, (x, y) => 0.8 - (y - A[1]) / (top * 2) * 0.14, wob);
    poly([D, C, F, E], pal, (x, y) => 0.4 + (y - D[1]) / (h * 2) * 0.28, wob);
    poly([C, B, G, F], pal, (x, y) => 0.26 + (y - B[1]) / (h * 2) * 0.3, wob);
    path([D, C, B], pal[pal.length - 2], 1);
    line(C[0], C[1], F[0], F[1] - 1, pal[pal.length - 5], 1);
    line(D[0] + 2, D[1] + 3, E[0] + 2, E[1] - 2, pal[pal.length - 4], 1);
    line(cx - w * 0.55, cy - h + top * 0.75, cx - w * 0.1, cy - h + top * 0.32, pal[pal.length - 1], 2);
    px(cx - w * 0.55, cy + h * 0.2, pal[pal.length - 1]);
    px(cx + w * 0.55, cy + h * 0.45, pal[pal.length - 3]);
  }, pal[1]);
}
const back = bake(() => {
  part(() => {
    for (let y = TOP; y <= BOT + 10; y++) {
      const hw = y <= BOT ? halfW(y) : halfW(BOT) * Math.sqrt(Math.max(0, 1 - ((y - BOT) / 10.5) ** 2));
      for (let x = Math.round(CX - hw); x <= CX + hw; x++) {
        const u = (x - CX) / (hw || 1);
        px(x, y, tone(GLASS, 0.72 - 0.34 * u * u * u * u - 0.1 * (y - TOP) / 90, x, y));
      }
    }
    ball(CX, TOP, 55, 14, GLASS, (x, y) => -0.05);
    disc(CX, TOP + 1, 50, 11, GLASS[7]);
  }, rgb("2f566f"));
});
const lemon = bake(() => {
  part(() => {
    ball(112, 47, 25, 25, RIND);
    disc(112, 47, 21, 21, rgb("fff6cf"));
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9 + 0.2, b = a + Math.PI * 2 / 9 - 0.12, m = (a + b) / 2;
      const P = (ang, r) => [112 + Math.cos(ang) * r, 47 + Math.sin(ang) * r];
      poly([P(m, 3.5), P(a, 16), P(a + 0.12, 18.5), P(m, 19), P(b - 0.1, 18.5), P(b, 16)], ramp("d79a00 f2bd0a ffd92c ffec6c fffbc0"),
        (x, y) => 0.55 - (x - 112 + y - 47) / 70, (x, y) => (noise(x * 0.9, y * 0.35) - 0.5) * 0.4);
    }
    disc(112, 47, 2, 2, rgb("fffbe8"));
    ring(112, 47, 21, 21, rgb("e8c858"), 0.2, 2.4);
    ring(112, 47, 23, 23, rgb("fffbd0"), 3.5, 4.6);
  }, rgb("7a5200"));
});
const front = bake(() => {
  const rim = rgb("e8f8ff"), mid = rgb("a9d4ea"), dark = rgb("2f566f"), white = rgb("ffffff");
  ring(CX, TOP, 55, 14, dark, 0, Math.PI);
  ring(CX, TOP + 1, 54, 13, white, 0.15, Math.PI - 0.15);
  ring(CX, TOP + 2, 53, 13, rim, 0.05, Math.PI - 0.05);
  ring(CX, TOP + 3, 52, 13, mid, 0.3, Math.PI - 0.3);
  ring(CX, TOP + 4, 52, 13, dark, 0.45, Math.PI - 0.45);
  for (let y = TOP + 16; y <= BOT - 6; y++) {
    const hw = halfW(y);
    px(CX - hw + 4, y, white); px(CX - hw + 5, y, white);
    if (y % 2 === 0 || y < TOP + 40) px(CX - hw + 6, y, rim);
    if (y > TOP + 26 && y < BOT - 18) px(CX - hw + 10, y, rim);
    px(CX + hw - 5, y, mid);
    if (y > TOP + 30 && y < BOT - 10) px(CX + hw - 4, y, rim);
  }
  ring(CX, BOT - 3, halfW(BOT) - 3, 9, rim, 0.25, Math.PI - 0.25);
  ring(CX, BOT + 2, halfW(BOT) - 7, 6, mid, 0.2, Math.PI - 0.2);
});
const foot = bake(() => {
  part(() => { ball(CX, 144, 25, 6, GLASS); poly([[CX - 14, 139], [CX + 14, 139], [CX + 20, 145], [CX - 20, 145]], GLASS, (x, y) => 0.62 - (x - CX) / 60); }, rgb("2f566f"));
  line(CX - 18, 145, CX - 4, 147, rgb("ffffff"), 1);
});
function draw(f) {
  const t = f * Math.PI / 24, bob = k => Math.round(Math.sin(t + k) * 1.6), sq = k => Math.sin(t * 2 + k);
  blit(foot);
  blit(back);
  blit(lemon, 0, Math.round(Math.sin(t + 2) * 1.5));
  disc(CX, 68, 49, 9, SYR[10]);
  for (let y = 68; y <= BOT + 6; y++) {
    const hw = (y <= BOT ? halfW(y) : halfW(BOT) * Math.sqrt(Math.max(0, 1 - ((y - BOT) / 10) ** 2))) - 5;
    for (let x = Math.round(CX - hw); x <= CX + hw; x++) {
      const u = (x - CX) / (hw || 1);
      px(x, y, tone(SYR, 0.78 - (y - 68) / 120 - 0.3 * u * u + Math.sin(x * 0.09 + y * 0.16 - t) * 0.05, x, y));
    }
  }
  ring(CX, 68, 49, 9, SYR[12], 0.1, Math.PI - 0.1);
  cube(60, 76 + bob(0.4), 13, GEL, 1, sq(0));
  cube(92, 79 + bob(2.1), 14, GEL, 7, sq(1.9));
  cube(116, 84 + bob(3.4), 11, GEL, 3, sq(3.1));
  cube(44, 95 + bob(4.2), 13, GEL, 9, sq(4.4));
  cube(75, 93 + bob(1.0), 14, ICE, 4, 0);
  cube(103, 101 + bob(2.9), 15, GEL, 11, sq(0.9));
  cube(60, 110 + bob(5.1), 15, GEL, 5, sq(2.6));
  cube(88, 116 + bob(3.9), 13, GEL, 13, sq(5.2));
  cube(115, 112 + bob(0.8), 9, ICE, 8, 0);
  cube(73, 129 + bob(2.0), 10, GEL, 15, sq(3.8));
  cube(101, 126 + bob(4.8), 10, GEL, 17, sq(1.2));
  part(() => {
    for (const [x, y, a, l] of [[47, 66, -0.5, 13], [56, 60, -1.5, 11]]) {
      ball(x, y + bob(1), l, 6, LEAF, null, a);
      line(x - Math.cos(a) * l * 0.8, y + bob(1) - Math.sin(a) * l * 0.8, x + Math.cos(a) * l * 0.7, y + bob(1) + Math.sin(a) * l * 0.7, LEAF[10], 1);
    }
  }, rgb("0f3a18"));
  blit(front);
  for (const [x, y, k] of [[37, 92, 0], [42, 118, 2], [126, 76, 4], [121, 104, 1], [113, 128, 3]]) {
    disc(x, y, 1.6, 2.2, rgb("cdeefa"));
    px(x - 1, y - 1, rgb("ffffff")); px(x + 1, y + 2, rgb("4c86a6"));
  }
  for (const [x, y, k] of [[78, 80, 0], [52, 104, 16], [106, 93, 32], [126, 40, 8]]) {
    const p = (f + k) % 48;
    if (p < 12) glint(x, y, [1, 2, 3, 4, 5, 5, 4, 3, 3, 2, 1, 1][p], rgb("ffffff"), rgb("fff6b0"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return taiwanese_aiyu_lemon_cup_hi;
},
function(){
const clockwork_hopping_bunny_hi = (() => {
// 後ろ足を揃えて跳ねるブリキ兎玩具　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function ring(cx, cy, rx, ry, c, a0, a1) {
  const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
  const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 1;
  for (let i = 0; i <= n; i++) {
    const a = s + (e - s) * i / n;
    px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
const TIN = ramp("4c4a74 7c7ca6 aeb1d0 d6d9ec f1f2fc ffffff");
const FAR = ramp("3c3a60 5c5a84 8284aa a8aac8 c4c6de");
const BLUE = ramp("23496e 356f9c 5a9fcb 8ccbec bfe8fb e8faff");
const PINK = ramp("8e3458 c45880 ee86a8 ffb4ca ffdbe6");
const SILVER = ramp("2e3048 585c78 8a90ac c0c8da eef4ff ffffff");
const OUT = rgb("26203c");
const gloss = (x, y, u, v) => (u > -0.62 && u < -0.34 && v > -0.6 && v < 0.05 ? 0.14 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.05;
function rivet(x, y) { disc(x, y, 1.4, 1.4, TIN[4]); px(x - 1, y - 1, TIN[15]); px(x + 1, y + 1, TIN[1]); }
function ear(x0, y0, mx, my, x1, y1, pal, inner) {
  part(() => {
    tube(x0, y0, mx, my, 6.5, 9.5, pal);
    tube(mx, my, x1, y1, 9.5, 4, pal);
  }, OUT);
  if (inner) part(() => {
    const f = (a, b) => a + (b - a) * 0.3;
    tube(f(x0, mx), f(y0, my), mx, my, 2.4, 4.2, PINK);
    tube(mx, my, f(x1, mx) , f(y1, my), 4.2, 1.4, PINK);
  }, PINK[2]);
}
function key(x, y, f) {
  const w = Math.cos(f * Math.PI / 6), r = 4 + 9 * Math.abs(w);
  part(() => { ball(x, y, 6.5, 6.5, SILVER); }, OUT);
  disc(x, y, 2.5, 2.5, SILVER[3]);
  part(() => {
    tube(x - 2, y - 1, x - 20, y - 8, 2.6, 2.6, SILVER);
    ball(x - 25, y - 10 - r * 0.72, 8, Math.max(3, r * 0.72), SILVER, null, 0.35);
    ball(x - 25, y - 10 + r * 0.72, 8, Math.max(3, r * 0.72), SILVER, null, 0.35);
    ball(x - 22, y - 9, 4, 4, SILVER);
  }, OUT);
  if (r > 8) {
    disc(x - 25, y - 10 - r * 0.72, 3, r * 0.3, SILVER[2]);
    disc(x - 25, y - 10 + r * 0.72, 3, r * 0.3, SILVER[2]);
  }
  px(x - 1, y - 2, SILVER[15]);
}
function draw(f) {
  const t = f % 24;
  const h = [0, 0, 0, 2, 6, 10, 13, 15, 16, 16, 15, 13, 10, 6, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
  const sq = [3, 5, 2, -1, -2, -1, 0, 0, 0, 0, 0, 0, 0, -1, -1, 3, 5, 3, 1, 0, 0, 0, 0, 1][t];
  const lag = [1, 3, 0, -5, -7, -6, -4, -2, 0, 2, 4, 6, 7, 8, 7, 2, -2, -3, -1, 1, 2, 1, 0, 0][t];
  const y = 1 - Math.round(h * 0.45), u = y + sq;
  const sw = 34 - h;
  disc(84, 148, sw + 8, 5, rgb("9a94b8"));
  disc(84, 148, sw - 4, 3, rgb("766e9c"));
  ear(102, 52 + u, 116 + lag * 0.6, 35 + u + Math.abs(lag) * 0.3, 122 + lag * 1.4, 21 + u + Math.abs(lag) * 0.8, FAR);
  part(() => ball(102, 138 + y, 20, 7, FAR), OUT);
  part(() => { tube(96, 90 + u, 116, 101 + u, 7, 5.5, FAR); }, OUT);
  part(() => ball(46, 101 + u - sq * 0.4, 11, 11, TIN, (x, yy) => (noise(x * 0.55, yy * 0.55) - 0.5) * 0.28), OUT);
  part(() => ball(78, 99 + u, 27, 29 - sq * 0.3, TIN, gloss), OUT);
  part(() => {
    const top = 103 + u;
    ball(78, 99 + u, 27, 29 - sq * 0.3, BLUE, (x, yy) => (x + yy - u) % 9 === 0 ? -0.04 : 0, 0, (x, yy) => yy >= top);
    line(53, top, 103, top, BLUE[13], 2);
    line(54, top + 2, 102, top + 2, BLUE[2], 1);
    for (let x = 58; x < 102; x += 5) px(x, top + 4, BLUE[14]);
  }, OUT);
  part(() => { tube(84, 78 + u, 80, 104 + u, 3, 3, BLUE); tube(100, 82 + u, 101, 104 + u, 2.6, 2.6, BLUE); }, BLUE[1]);
  disc(80, 104 + u, 2.5, 2.5, rgb("ffd850")); px(79, 103 + u, rgb("fff8c8"));
  disc(101, 104 + u, 2, 2, rgb("ffd850"));
  rivet(70, 76 + u); rivet(66, 90 + u);
  part(() => { ball(66, 118 + u - sq * 0.4, 20, 18, BLUE); }, OUT);
  ring(66, 118 + u - sq * 0.4, 14, 12, BLUE[3], 3.6, 7.2);
  part(() => tube(72, 128 + u, 84, 134 + y, 7, 6, BLUE), OUT);
  line(80, 126 + y, 75, 137 + y, BLUE[14], 2);
  part(() => ball(84, 141 + y, 28, 8.5, TIN, gloss), OUT);
  line(103, 138 + y, 105, 147 + y, TIN[4], 1); line(96, 140 + y, 98, 148 + y, TIN[4], 1);
  line(66, 135 + y, 90, 133 + y, TIN[15], 1);
  rivet(70, 141 + y);
  part(() => ball(99, 64 + u, 25, 22, TIN, gloss), OUT);
  ring(99, 64 + u, 24, 21, TIN[3], 0.5, 1.5);
  ear(89, 50 + u, 75 + lag * 0.5, 31 + u + Math.abs(lag) * 0.3, 67 + lag * 1.4, 17 + u + Math.abs(lag) * 0.8, TIN, true);
  rivet(90, 49 + u);
  disc(112, 72 + u, 5.5, 3.5, PINK[9]);
  disc(108, 60 + u, 4.5, 6, OUT);
  disc(108, 62 + u, 3, 3.5, rgb("55406e"));
  disc(106.5, 57.5 + u, 1.8, 1.8, rgb("ffffff"));
  px(110, 64 + u, rgb("b8c0ff"));
  line(102, 51 + u, 110, 50 + u, TIN[3], 1);
  disc(122, 66 + u, 3, 2.4, PINK[5]); px(121, 65 + u, PINK[12]);
  path([[123, 69 + u], [122, 74 + u], [118, 76 + u], [115, 74 + u]], rgb("8a5a80"), 1);
  line(122, 74 + u, 122, 77 + u, rgb("8a5a80"), 1);
  line(126, 69 + u, 138, 66 + u, TIN[5], 1); line(126, 72 + u, 137, 75 + u, TIN[5], 1);
  part(() => { tube(92, 92 + u, 112, 103 + u + (h ? -3 : 0), 7.5, 6, TIN, (x, yy, a) => a > 14 && a < 16 ? -0.18 : 0); }, OUT);
  part(() => ball(114, 104 + u - (h ? 3 : 0), 8.5, 7.5, TIN), OUT);
  line(116, 104 + u - (h ? 3 : 0), 120, 101 + u - (h ? 3 : 0), TIN[4], 1); line(115, 108 + u - (h ? 3 : 0), 121, 106 + u - (h ? 3 : 0), TIN[4], 1);
  key(65, 90 + u, f);
  for (const [gx, gy, k] of [[34, 62, 2], [134, 46, 18], [128, 112, 32]]) {
    const p = (f + k) % 48;
    if (p < 9) glint(gx, gy, [1, 2, 3, 4, 4, 3, 2, 1, 1][p], rgb("ffffff"), rgb("8ccbec"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return clockwork_hopping_bunny_hi;
},
function(){
const nordic_straw_yule_goat_hi = (() => {
// 麦わらと赤リボンで結んだ北欧ヤギ飾り　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
}
function hash(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const STRAW = ramp("5a3206 8c5a0c bc8416 e2ac2a f8d04e ffec90 fffad0");
const DIM = ramp("43260a 684210 8e6216 b48a24 d0aa3c");
const RED = ramp("500616 8c0c22 c4182e ee343a ff7866 ffb4a0");
const OUT = rgb("3c2006");
function straw(x0, y0, x1, y1, r0, r1, pal, seed) {
  part(() => {
    tube(x0, y0, x1, y1, r0, r1, pal || STRAW, (x, y, a, s) => {
      const k = Math.floor((s + 40 + Math.sin(a * 0.07 + seed) * 1.2) / 1.7);
      const h = hash(k, seed);
      return (h - 0.5) * 0.46 + (hash((a + h * 40) / 11 | 0, k + seed) > 0.8 ? 0.13 : 0) + (((s + 40) % 3.4) < 0.7 ? -0.08 : 0);
    });
  }, OUT);
}
function chain(pts, pal, seed) { for (let i = 1; i < pts.length; i++) straw(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], pts[i - 1][2], pts[i][2], pal, seed + i); }
function fray(x, y, dx, dy, n, seed) {
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * 2.6, l = 5 + hash(i, seed) * 6;
    line(x + o * 0.8, y, x + o * 1.25 + dx * l, y + dy * l, STRAW[6 + (i * 5) % 11], 1);
    px(x + o * 1.25 + dx * l + 1, y + dy * l, OUT);
  }
}
function band(x0, y0, x1, y1, r) {
  part(() => tube(x0, y0, x1, y1, r, r, RED, (x, y, a, s) => (Math.abs(s - 1) < 0.6 ? 0.08 : 0) + (((x + y) & 3) === 0 ? -0.05 : 0)), RED[0]);
  line(x0 + 1, y0, x1 + 1, y1, RED[2], 1);
}
function ribbon(x, y, ex, ey, sway, w) {
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push([x + (ex - x) * t + Math.sin(t * 3.4 + sway) * 5 * t, y + (ey - y) * t]);
  }
  part(() => {
    for (let i = 1; i < pts.length; i++) {
      const turn = Math.sin(i * 0.9 + sway);
      tube(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, w, RED, () => turn * 0.17);
    }
  }, RED[0]);
}
const body = bake(() => {
  chain([[112, 40, 7], [108, 24, 6], [94, 16, 5], [78, 18, 4], [68, 28, 3], [68, 38, 1.6]], DIM, 40);
  chain([[64, 96, 8], [62, 120, 7.5], [58, 142, 9]], DIM, 11);
  chain([[108, 96, 8], [106, 120, 7.5], [102, 142, 9]], DIM, 17);
  fray(58, 143, -0.1, 0.9, 6, 3); fray(102, 143, -0.1, 0.9, 6, 4);
  chain([[124, 82, 8], [138, 70, 6], [146, 60, 3]], STRAW, 60);
  fray(145, 62, 0.45, -0.45, 4, 9);
  chain([[46, 96, 9], [38, 120, 8.5], [30, 141, 10.5]], STRAW, 3);
  chain([[118, 94, 9.5], [130, 118, 8.5], [136, 141, 10.5]], STRAW, 23);
  fray(30, 142, -0.3, 0.9, 7, 1); fray(136, 142, 0.3, 0.9, 7, 2);
  straw(46, 88, 124, 86, 19, 20, STRAW, 5);
  chain([[60, 90, 17], [50, 70, 12], [44, 54, 11]], STRAW, 31);
  chain([[46, 52, 12], [30, 61, 9], [17, 71, 6]], STRAW, 51);
  straw(27, 71, 28, 89, 3.6, 1.2, STRAW, 71);
  fray(27, 87, 0, 1, 3, 8);
  straw(48, 50, 66, 57, 4.6, 1.5, DIM, 73);
  chain([[46, 46, 8], [54, 27, 8.5], [72, 17, 8], [91, 22, 6.5], [101, 37, 5], [98, 52, 2.5]], STRAW, 81);
  for (let i = 0; i < 9; i++) {
    const P = [[50, 36], [54, 28], [61, 23], [69, 19], [77, 20], [85, 22], [91, 28], [96, 35], [97, 43]][i];
    const n = [[0.9, 0.45], [0.8, 0.6], [0.6, 0.8], [0.2, 1], [-0.1, 1], [-0.35, 0.93], [-0.7, 0.7], [-0.9, 0.45], [-1, 0]][i];
    const w = i < 6 ? 7 : 5;
    line(P[0] - n[0] * w, P[1] - n[1] * w, P[0] + n[0] * w, P[1] + n[1] * w, i % 2 ? STRAW[4] : STRAW[2], 1);
  }
  disc(37, 55, 4.6, 4.6, OUT); disc(37, 55, 3, 3, rgb("241004")); disc(36, 53.5, 1, 1, rgb("fffbe0"));
  disc(18, 71, 2.4, 2, OUT);
  band(78, 67, 74, 106, 3.4);
  band(104, 67, 108, 106, 3.4);
  band(25, 60, 33, 72, 2.2);
  band(72, 9, 75, 25, 2.8);
  band(31, 133, 43, 137, 3); band(122, 135, 135, 132, 3);
  band(58, 130, 67, 131, 2.6); band(100, 130, 109, 131, 2.6);
  band(131, 68, 138, 78, 3);
});
function bow(x, y, s) {
  part(() => {
    ball(x - 7 * s, y - 2 * s, 7.5 * s, 5 * s, RED, null, 0.45);
    ball(x + 7 * s, y - 2 * s, 7.5 * s, 5 * s, RED, null, -0.45);
  }, RED[0]);
  disc(x - 7 * s, y - 2 * s, 3 * s, 1.6 * s, RED[2]); disc(x + 7 * s, y - 2 * s, 3 * s, 1.6 * s, RED[2]);
  part(() => ball(x, y, 4 * s, 4 * s, RED), RED[0]);
}
function draw(f) {
  const t = f * Math.PI / 24;
  disc(84, 149, 64, 3, rgb("b4a48c"));
  blit(body);
  ribbon(52, 79, 42, 118, t, 2.8);
  ribbon(56, 78, 66, 114, t + 1.6, 2.6);
  bow(54, 76, 1.15);
  ribbon(73, 23, 68, 48, t * 2 + 0.5, 1.8);
  ribbon(75, 23, 84, 50, t * 2 + 2.2, 1.8);
  bow(73, 20, 0.85);
  ribbon(133, 74, 141, 100, t + 3, 2);
  bow(134, 73, 0.75);
  for (const [x, y, k] of [[20, 30, 0], [128, 30, 14], [147, 104, 28], [84, 58, 38]]) {
    const p = (f + k) % 48;
    if (p < 10) glint(x, y, [1, 2, 3, 3, 4, 4, 3, 2, 1, 1][p], rgb("ffffff"), rgb("ffd860"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return nordic_straw_yule_goat_hi;
},
function(){
const raw_vanadinite_hex_cluster_hi = (() => {
// 朱色の六角板結晶が群生する鉱石塊　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function poly(p, r, lv, tex) {
  let a = 999, b = -999;
  for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
  for (let y = Math.ceil(a); y <= Math.floor(b); y++) {
    const s = Math.min(b - 0.02, y + 0.01), xs = [];
    for (let i = 0; i < p.length; i++) {
      const m = p[i], n = p[(i + 1) % p.length];
      if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) {
        if (typeof r === "number") px(x, y, r);
        else px(x, y, tone(r, (typeof lv === "function" ? lv(x, y) : lv) + (tex ? tex(x, y) : 0), x, y));
      }
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const ROCK = ramp("3a2414 5e3e22 866036 a98250 c8a470 e2c694 f4e2bc");
const RED = ramp("4a0408 7c080c b4140e e23012 fa5a1c ff9038 ffc878");
const OUT = rgb("2c0c06");
const stone = (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.2 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.16 : 0);
const prisms = [
  [62, 80, -0.32, 34, 13], [90, 72, 0.06, 40, 16], [116, 86, 0.48, 30, 12], [42, 98, -0.78, 26, 11],
  [134, 104, 0.95, 22, 9], [76, 92, -0.12, 27, 14], [106, 98, 0.24, 24, 13], [56, 108, -0.45, 20, 11],
  [88, 112, 0.05, 17, 12], [124, 115, 0.62, 15, 9], [34, 118, -0.95, 16, 8], [68, 122, -0.25, 12, 9], [108, 120, 0.3, 13, 9]
];
const tops = [];
function prism(bx, by, ang, h, r, i) {
  const ax = Math.sin(ang), ay = -Math.cos(ang), nx = -ay, ny = ax;
  const at = (k, d) => {
    const a = k * Math.PI / 3 + 0.22;
    return [bx + ax * d + nx * Math.cos(a) * r - ax * Math.sin(a) * r * 0.48, by + ay * d + ny * Math.cos(a) * r - ay * Math.sin(a) * r * 0.48];
  };
  const faces = [];
  part(() => {
    for (let k = 0; k < 6; k++) {
      const m = (k + 0.5) * Math.PI / 3 + 0.22;
      if (Math.sin(m) <= -0.05) continue;
      const a = at(k, 0), b = at(k + 1, 0), c = at(k + 1, h), d = at(k, h);
      const c0 = Math.cos(m), base = 0.42 - c0 * 0.26 * (nx > 0 ? 1 : -1);
      poly([a, b, c, d], RED, (x, y) => base + (((x - bx) * ax + (y - by) * ay) / h - 0.5) * 0.3,
        (x, y) => (noise((x - bx) * 0.35 * nx + (y - by) * 0.35 * ny + i, ((x - bx) * ax + (y - by) * ay) * 0.07) - 0.5) * 0.2);
      line(a[0], a[1], d[0], d[1], RED[base > 0.4 ? 12 : 8], 1);
      if (base > 0.42) line(d[0] * 0.7 + c[0] * 0.3 - ax * 5, d[1] * 0.7 + c[1] * 0.3 - ay * 5, a[0] * 0.7 + b[0] * 0.3 + ax * h * 0.42, a[1] * 0.7 + b[1] * 0.3 + ay * h * 0.42, RED[14], 2);
    }
    const cap = [0, 1, 2, 3, 4, 5].map(k => at(k, h));
    poly(cap, RED, (x, y) => 0.73 - ((x - bx - ax * h) * 0.5 + (y - by - ay * h)) / (r * 4));
    for (let k = 0; k < 6; k++) line(cap[k][0], cap[k][1], cap[(k + 1) % 6][0], cap[(k + 1) % 6][1], RED[k < 3 ? 16 : 11], 1);
    const inner = cap.map(p => [p[0] * 0.55 + (bx + ax * h) * 0.45, p[1] * 0.55 + (by + ay * h) * 0.45]);
    for (let k = 0; k < 6; k++) line(inner[k][0], inner[k][1], inner[(k + 1) % 6][0], inner[(k + 1) % 6][1], RED[k > 2 ? 15 : 11], 1);
    faces.push(cap);
  }, OUT);
  tops[i] = faces[0];
}
const rockBack = bake(() => {
  part(() => {
    poly([[18, 124], [29, 100], [48, 86], [72, 74], [100, 72], [128, 86], [146, 106], [152, 126], [138, 146], [100, 152], [54, 150], [24, 142]], ROCK, (x, y) => 0.62 - (x - 82) / 280 - (y - 110) / 150, stone);
  }, rgb("2a180a"));
});
const rockFront = bake(() => {
  const facet = (p, l) => part(() => poly(p, ROCK, (x, y) => l - (y - 130) / 120, stone), rgb("3c2410"));
  facet([[18, 124], [34, 112], [50, 126], [44, 146], [24, 141]], 0.66);
  facet([[50, 126], [70, 120], [88, 132], [80, 150], [44, 146]], 0.54);
  facet([[88, 132], [112, 122], [126, 134], [114, 151], [80, 150]], 0.46);
  facet([[126, 134], [146, 112], [153, 128], [138, 146], [114, 151]], 0.3);
  line(34, 113, 49, 125, ROCK[16], 1); line(52, 126, 69, 121, ROCK[16], 1); line(90, 131, 111, 123, ROCK[15], 1);
  path([[62, 132], [66, 138], [63, 144]], ROCK[3], 1); path([[104, 134], [100, 142], [103, 147]], ROCK[2], 1);
});
const crystals = bake(() => {
  prisms.forEach((p, i) => prism(82 + (p[0] - 82) * 0.92, p[1] + 2, p[2], p[3] * 0.92, p[4], i));
});
const pebbles = bake(() => {
  for (const [x, y, a, h, r] of [[54, 138, -0.3, 7, 5], [62, 140, 0.4, 5, 4], [103, 142, 0.2, 6, 4.5], [134, 133, 0.7, 6, 4]]) prism(x, y, a, h, r, 20);
});
function draw(f) {
  blit(rockBack);
  blit(crystals);
  blit(rockFront);
  blit(pebbles);
  const order = [0, 1, 2, 6, 5, 3, 7, 8, 9, 4, 10, 12];
  for (let j = 0; j < 12; j++) {
    const p = (f - j * 4 + 48) % 48;
    if (p >= 7) continue;
    const cap = tops[order[j]];
    const hi = [rgb("fff0d0"), rgb("ffffff"), rgb("ffffff"), rgb("ffffff"), rgb("fff0d0"), rgb("ffc878"), rgb("ff9038")][p];
    if (p < 5) poly([cap[3], cap[4], cap[5], [(cap[3][0] + cap[0][0]) / 2, (cap[3][1] + cap[0][1]) / 2]], hi);
    for (let k = 2; k < 6; k++) line(cap[k][0], cap[k][1], cap[(k + 1) % 6][0], cap[(k + 1) % 6][1], hi, 1);
    glint(cap[4][0], cap[4][1], [3, 6, 9, 8, 6, 4, 2][p], rgb("ffffff"), rgb("ffd8a0"));
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return raw_vanadinite_hex_cluster_hi;
},
function(){
const chinese_suona_horn_hi = (() => {
// 真鍮の朝顔口が広がる中国の嗩吶笛　12fps・48コマ
const N = 164;
const canvas = document.createElement("canvas");
canvas.width = canvas.height = N;
const ctx = canvas.getContext("2d");
const img = ctx.createImageData(N, N);
const screen = new Uint32Array(img.data.buffer);
const tmp = new Uint32Array(N * N);
let dst = screen, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
function rgb(h) { const n = parseInt(h, 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; }
function px(x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (!c || x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
  dst[y * N + x] = c;
  if (x < bx0) bx0 = x;
  if (x > bx1) bx1 = x;
  if (y < by0) by0 = y;
  if (y > by1) by1 = y;
}
function ramp(list) {
  const s = list.split(" ").map(h => parseInt(h, 16));
  const n = (s.length - 1) * 3 + 1, out = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    const k = Math.min(s.length - 2, (i / 3) | 0), t = i / 3 - k, a = s[k], b = s[k + 1];
    const mix = sh => Math.round((a >> sh & 255) + ((b >> sh & 255) - (a >> sh & 255)) * t);
    out[i] = (0xff000000 | (mix(0) << 16) | (mix(8) << 8) | mix(16)) >>> 0;
  }
  return out;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(r, l, x, y) {
  const k = Math.round(l * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
  return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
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
function part(draw, edge) {
  const back = dst;
  dst = tmp; bx0 = by0 = N; bx1 = by1 = -1;
  draw();
  dst = back;
  if (bx1 < 0) return;
  const e = edge ? 1 : 0;
  for (let y = by0 - e; y <= by1 + e; y++) {
    for (let x = bx0 - e; x <= bx1 + e; x++) {
      const i = y * N + x;
      if (tmp[i]) back[i] = tmp[i];
      else if (e && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) back[i] = edge;
    }
  }
  for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
}
function ball(cx, cy, rx, ry, r, tex, ang, clip) {
  const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
  for (let y = Math.floor(cy - R); y <= cy + R; y++) {
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
      const d = u * u + v * v;
      if (d > 1 || (clip && !clip(x, y))) continue;
      const nz = Math.sqrt(1 - d), nx = u * ca - v * sa, ny = u * sa + v * ca;
      const k = Math.max(0, -0.48 * nx - 0.62 * ny + 0.62 * nz);
      let l = 0.14 + 0.72 * k + 0.22 * k * k * k * k * k * k;
      if (nz < 0.5 && nx * 0.6 + ny * 0.8 > 0.45) l += 0.11;
      if (tex) l += tex(x, y, u, v);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function tube(x0, y0, x1, y1, r0, r1, r, tex) {
  const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (len * len)));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t + 0.3;
      const d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) continue;
      const k = Math.max(0, (-0.48 * ex - 0.62 * ey) / w + 0.62 * Math.sqrt(1 - d));
      let l = 0.14 + 0.72 * k + 0.2 * k * k * k * k * k * k;
      if (tex) l += tex(x, y, t * len, ((x - x0) * -dy + (y - y0) * dx) / len);
      px(x, y, tone(r, l, x, y));
    }
  }
}
function line(x0, y0, x1, y1, c, w) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    px(x, y, c);
    if (w > 1) for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x + a, y + b, c);
  }
}
function path(p, c, w) {
  for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
}
function disc(cx, cy, rx, ry, c) {
  for (let y = Math.ceil(cy - ry - 0.3); y <= cy + ry + 0.3; y++) {
    const v = (y - cy) / (ry + 0.35), s = (rx + 0.35) * Math.sqrt(Math.max(0, 1 - v * v));
    for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
  }
}
function glint(x, y, s, c, c2) {
  x = Math.round(x); y = Math.round(y);
  px(x, y, c);
  for (let i = 1; i <= s; i++) {
    const k = i > s / 2 ? c2 || c : c;
    px(x - i, y, k); px(x + i, y, k); px(x, y - i, k); px(x, y + i, k);
  }
  if (s > 2) { px(x - 1, y - 1, c2 || c); px(x + 1, y - 1, c2 || c); px(x - 1, y + 1, c2 || c); px(x + 1, y + 1, c2 || c); }
}
function bake(draw) {
  const buf = new Uint32Array(N * N), back = dst;
  dst = buf; draw(); dst = back;
  let x0 = N, y0 = N, x1 = 0, y1 = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (buf[y * N + x]) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return { buf, x0, y0, x1, y1 };
}
function blit(s, dx, dy, shift) {
  dx = dx || 0; dy = dy || 0;
  for (let y = s.y0; y <= s.y1; y++) {
    const ty = y + dy;
    if (ty < 2 || ty > N - 3) continue;
    const ox = shift ? dx + shift(y) : dx;
    for (let x = s.x0; x <= s.x1; x++) {
      const c = s.buf[y * N + x], tx = x + ox;
      if (c && tx > 1 && tx < N - 2) dst[ty * N + tx] = c;
    }
  }
}
const BRASS = ramp("4a2604 7c4a08 b0760c dca418 f8cc34 ffe87a fffbd8");
const WOOD = ramp("2e0606 561010 841a14 ae2c1a d24c28 ee7c48 ffb888");
const REED = ramp("6a4a18 96702c c29c4c e4c478 fbe6ac");
const OUT = rgb("2a1204");
const MX = 21, MY = 136, A = -0.66, ux = Math.cos(A), uy = Math.sin(A);
const P = (a, s) => [MX + ux * a - uy * s, MY + uy * a + ux * s];
function seg(a0, a1, r0, r1, pal, tex) {
  const p = P(a0, 0), q = P(a1, 0);
  part(() => tube(p[0], p[1], q[0], q[1], r0, r1, pal, tex), OUT);
}
function collar(a, w, r) { seg(a - w, a + w, r, r, BRASS, (x, y, t, s) => Math.abs(s + r * 0.45) < 1 ? 0.18 : 0); }
function flare(a) {
  const t = Math.max(0, Math.min(1, (a - 82) / 40));
  return 8 + 4 * t + 24 * t * t * t;
}
const horn = bake(() => {
  seg(0, 13, 1.8, 2.2, REED, (x, y, a, s) => Math.abs(s) < 0.6 ? -0.25 : 0);
  seg(9, 24, 2.8, 3, BRASS);
  const b = P(19, 0);
  part(() => ball(b[0], b[1], 5.5, 5.5, BRASS), OUT);
  const grain = (x, y, a, s) => (noise(a * 0.08, s * 0.9) - 0.5) * 0.28;
  seg(28, 82, 5.2, 8.2, WOOD, grain);
  const d = P(27, 0);
  part(() => ball(d[0], d[1], 5, 15, BRASS, (x, y, u, v) => { const q = u * u + v * v; return (q > 0.28 && q < 0.42 ? -0.22 : 0) + (q > 0.6 && q < 0.72 ? 0.14 : 0); }, A), OUT);
  const hub = P(28.5, 0);
  part(() => ball(hub[0], hub[1], 2.6, 6, BRASS, null, A), OUT);
  for (let i = 0; i < 7; i++) {
    const h = P(38 + i * 6.6, -1.4);
    disc(h[0], h[1], 2.4, 2.4, BRASS[13]); disc(h[0], h[1], 1.6, 1.6, rgb("1c0404")); px(h[0] + 1, h[1] + 1, WOOD[10]);
  }
  collar(33, 1.6, 7.2); collar(81, 2.4, 10);
});
const bell = bake(() => {
  part(() => {
    for (let y = 3; y < N - 3; y++) for (let x = 3; x < N - 3; x++) {
      const a = (x - MX) * ux + (y - MY) * uy, s = -(x - MX) * uy + (y - MY) * ux;
      if (a < 82 || a > 133) continue;
      let w = flare(a);
      const rimA = a - 122;
      if (a > 122) w = 36 * Math.sqrt(Math.max(0, 1 - (rimA / 10.5) ** 2));
      if (Math.abs(s) > w) continue;
      const n = s / (w || 1), nz = Math.sqrt(Math.max(0, 1 - n * n));
      const k = Math.max(0, -n * 0.72 + nz * 0.66);
      let l = 0.12 + 0.62 * k + 0.34 * k ** 9;
      l += Math.abs(n - 0.62) < 0.09 ? 0.2 : 0;
      l += (noise(n * 9, a * 0.06) - 0.5) * 0.12;
      if (a > 98 && a < 100.4) l -= 0.2;
      if (a > 100.4 && a < 102) l += 0.18;
      if (a > 111 && a < 112.6) l -= 0.14;
      px(x, y, tone(BRASS, l, x, y));
    }
  }, OUT);
  const c = P(122, 0);
  part(() => ball(c[0], c[1], 10.5, 36, BRASS, (x, y, u, v) => v < 0 ? 0.12 : -0.04, A), OUT);
  const inner = P(122.6, 0);
  ball(inner[0], inner[1], 8, 31, ramp("170802 301404 5a2c06 8a500a b87c10"), (x, y, u, v) => -0.3 + u * 0.3 + v * 0.34 + (Math.abs(u * u + v * v - 0.62) < 0.07 ? 0.2 : 0), A);
  ball(P(122, 0)[0], P(122, 0)[1], 2.5, 9, ramp("120400 2a1002 4a2004"), null, A);
});
function tassel(f) {
  const s = Math.sin(f * Math.PI / 24), p = P(27, 14);
  const mx = p[0] + 5 + s * 3, my = p[1] + 9;
  part(() => { tube(p[0], p[1], mx, my, 1.2, 1.2, WOOD); }, OUT);
  part(() => ball(mx, my + 2, 3.4, 3.4, BRASS), OUT);
  part(() => {
    for (let i = -3; i <= 3; i++) tube(mx + i * 0.6, my + 4, mx + i * 2 + s * 4, my + 13 - Math.abs(i), 1.4, 0.9, WOOD);
  }, rgb("3a0808"));
}
function note(x, y, c) {
  part(() => { disc(x, y, 3, 2.3, c); line(x + 3, y - 10, x + 3, y, c, 1); path([[x + 3, y - 10], [x + 6, y - 8], [x + 7, y - 4]], c, 2); }, OUT);
}
function draw(f) {
  const bz = f % 4 === 1 ? 1 : f % 4 === 3 ? -1 : 0;
  const c = P(128, 0);
  for (let k = 0; k < 3; k++) {
    const p = ((f + k * 8) % 24) / 24, R = 14 + p * 19, span = 0.95 - p * 0.3;
    for (let i = -40; i <= 40; i++) {
      const a = A + i / 40 * span;
      const x = c[0] - ux * 14 + Math.cos(a) * R, y = c[1] - uy * 14 + Math.sin(a) * R;
      if (p > 0.66 && (i & 3) > 1) continue;
      px(x, y, BRASS[p < 0.5 ? 13 : 10]); px(x - ux, y - uy, BRASS[p < 0.6 ? 11 : 8]); px(x, y - 1, BRASS[p < 0.5 ? 14 : 10]);
      if (p < 0.4) { px(x - ux * 2, y - uy * 2, BRASS[8]); px(x + ux, y + uy, BRASS[16]); }
    }
  }
  blit(horn);
  blit(bell, Math.round(-uy * bz), Math.round(ux * bz));
  tassel(f);
  const n1 = (f % 48) / 48, n2 = ((f + 24) % 48) / 48;
  note(28 + Math.sin(n1 * 9) * 5, 70 - n1 * 44, BRASS[12]);
  note(62 + Math.sin(n2 * 9) * 5, 52 - n2 * 34, BRASS[10]);
  for (let k = 0; k < 2; k++) {
    const p = (f + k * 24) % 48, q = P(108 + k * 6, -12 - k * 6);
    if (p < 9) glint(q[0], q[1], [2, 3, 5, 6, 5, 4, 3, 2, 1][p], rgb("ffffff"), BRASS[15]);
  }
}
return function(frame = 0) {
  const f = ((Math.floor(frame) % 48) + 48) % 48;
  screen.fill(0);
  draw(f);
  ctx.putImageData(img, 0, 0);
  return canvas;
};
})();
return chinese_suona_horn_hi;
}
]);
