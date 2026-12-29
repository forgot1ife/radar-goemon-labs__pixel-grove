window.pixelBatch("7821-hi",[
function(){
const aircraft_black_box_hi = (() => {
  // 海中でも目立つ鮮やかな橙の飛行記録装置　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), HC = {}, layers = new Map();
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) {
    let c = HC[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HC[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function deep(c) { return pack((c & 255) * 0.3 + 20 | 0, (c >> 8 & 255) * 0.24 + 8 | 0, (c >> 16 & 255) * 0.3 + 28 | 0); }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.68 | 0, (c >> 16 & 255) * 0.78 | 0); }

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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    grain: (x, y) => { const h = hash(x, y); return (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (h > 0.94 ? 0.11 : h < 0.06 ? -0.11 : 0); },
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.03, y * 0.09) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.08, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.03) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.8, y * 0.08) - 0.5) * 0.12; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.26 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.85, y * 0.06) - 0.5) * 0.15,
    silk: (x, y) => (((x + y * 2) & 3) === 0 ? 0.035 : ((x * 2 - y) & 7) === 0 ? -0.045 : 0) + (noise(x * 0.11 + y * 0.04, y * 0.025) - 0.5) * 0.2,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.17 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    rock: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    shell: (x, y) => { const a = noise(x * 0.34, y * 0.34); return (a > 0.72 ? -0.09 : 0) + (hash(x, y) > 0.95 ? 0.1 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1; }
  };
  // 材質：色の段階を3倍に補間して多段階の陰影にする
  function M(list, tex, spec, dith) {
    const src = list.map(col), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0, d: dith === undefined ? 0.85 : dith };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * (n - 1) + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * m.d);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, v);
  }
  // 楕円体の陰影
  function ball(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? col(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = 0.1 + 0.84 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.68 && 0.5 * nx + 0.7 * ny > 0.35) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 丸棒（両端の太さを変えられる）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? col(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.12 + 0.82 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.6 && 0.5 * nx + 0.7 * ny > 0.3) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 面取り付き多角形。bevelは縁の丸み、baseは面の明るさ
  function poly(p, m, bevel, base) {
    const flat = typeof m === "string" ? col(m) : 0;
    let ax = 999, ay = 999, zx = -999, zy = -999;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); zx = Math.max(zx, q[0]); zy = Math.max(zy, q[1]); }
    const bw = bevel === undefined ? 3 : bevel, b0 = base === undefined ? 0.56 : base, n = p.length;
    for (let y = Math.ceil(ay); y <= Math.floor(zy); y++) {
      const sy = Math.min(zy - 0.01, Math.max(ay + 0.01, y)), xs = [];
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (flat) { put(x, y, flat); continue; }
          let t = b0 + ((ax + zx) / 2 - x) / (zx - ax + 1) * 0.2 + ((ay + zy) / 2 - y) / (zy - ay + 1) * 0.26;
          if (bw) {
            let best = bw * bw, nx = 0, ny = 0;
            for (let i = 0; i < n; i++) {
              const a = p[i], b = p[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1];
              let s = ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1);
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = a[0] + ex * s - x, qy = a[1] + ey * s - y, d = qx * qx + qy * qy;
              if (d < best) { best = d; nx = qx; ny = qy; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best), l = d || 1;
              t += (-0.5 * nx / l - 0.72 * ny / l) * 0.4 * (1 - d / bw * 0.6);
            }
          }
          put(x, y, tone(m, t, x, y));
        }
      }
    }
  }
  function rr(x, y, w, h, r, m, bevel, base) {
    const p = [], c = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.14159]];
    for (const q of c) for (let i = 0; i <= 4; i++) { const a = q[2] + i * 0.3927; p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); }
    poly(p, m, bevel, base);
  }
  // fnが明るさ(0〜1)を返す自由形状（nullは塗らない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      const ox = Math.round(x - (W - 1) / 2), oy = Math.round(y - (W - 1) / 2);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(ox + a, oy + b, v);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, k) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (k || 8); s++) {
        const t = s / (k || 8), t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  // 部品を合成。edge: undefined=なじませ輪郭 / 色 / null=なし。shade=下の部品へ影
  function merge(edge, shade) {
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 2); x++) {
        const i = y * S + x, v = tmp[i];
        if (v) { fb[i] = v; continue; }
        if (edge !== null) {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (n) { fb[i] = e || deep(n); continue; }
        }
        if (shade && fb[i] && (tmp[i - S * 2] || tmp[i - S * 2 - 1] || tmp[i - S * 3 - 2])) fb[i] = dim(fb[i]);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function draw(fn) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = fb;
  }
  function part(fn, edge, shade) { draw(fn); merge(edge, shade); }
  // 動かない（または平行移動だけする）部品は一度だけ描いて使い回す
  function stamp(key, fn, dx, dy, edge, shade) {
    let L = layers.get(key);
    if (!L) {
      draw(fn);
      const idx = [], val = [];
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { idx.push(i); val.push(tmp[i]); tmp[i] = 0; }
      }
      L = { idx: Int32Array.from(idx), val: Uint32Array.from(val), box: [bx0, by0, bx1, by1] };
      layers.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0), off = oy * S + ox;
    for (let i = 0; i < L.idx.length; i++) tmp[L.idx[i] + off] = L.val[i];
    bx0 = L.box[0] + ox; by0 = L.box[1] + oy; bx1 = L.box[2] + ox; by1 = L.box[3] + oy;
    merge(edge, shade);
  }
  // 4方向のきらめき
  function spark(x, y, r, c) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 1; i <= r; i++) {
        const k = i > r * 0.55 ? (c || "#ffd860") : "#ffffff";
        px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) px(x + a, y + b, c || "#ffd860");
    }, "#4a3470");
  }
  function wave(t, period, ph) { return Math.sin(t / period * TAU + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(k) { return k * k * (3 - 2 * k); }

  const ORG = M(["#5c1404", "#8c2406", "#c03c08", "#ec5c0c", "#ff801c", "#ffa844", "#ffd494"], TX.grain, 1);
  const REFL = M(["#6c749c", "#98a0c4", "#c8d0e8", "#ecf0fc", "#ffffff"], TX.felt, 0.6);
  const SIL = M(["#2c3050", "#4c547c", "#7c84ac", "#b0b8d4", "#e0e6f6", "#ffffff"], TX.brushV, 1.2);
  const DARK = M(["#0e0a1a", "#1e1a30", "#343048", "#524c6c", "#847ca0"], TX.soft, 1);
  function chest() {
    for (const x of [28, 96]) { rr(x, 134, 16, 13, 2, DARK, 3, 0.5); line(x + 3, 143, x + 12, 143, "#847ca0"); }
    poly([[12, 68], [40, 40], [140, 40], [112, 68]], ORG, 3, 0.7);
    poly([[112, 68], [140, 40], [140, 110], [112, 138]], ORG, 3, 0.34);
    poly([[12, 68], [112, 68], [112, 138], [12, 138]], ORG, 5, 0.56);
    for (const x of [24, 78]) {
      poly([[x, 68], [x + 16, 68], [x + 16, 138], [x, 138]], REFL, 1, 0.64);
      poly([[x, 68], [x + 28, 40], [x + 44, 40], [x + 16, 68]], REFL, 1, 0.86);
      for (let y = 72; y < 136; y += 6) for (let i = 2; i < 15; i += 6) px(x + i + (y % 12 ? 3 : 0), y, "#c8d0e8");
      line(x + 15, 69, x + 15, 137, "#98a0c4");
    }
    line(13, 68, 111, 68, "#ffd494"); line(113, 67, 139, 41, "#ffd494"); line(112, 69, 112, 136, "#8c2406"); line(42, 41, 138, 41, "#ffd494");
    for (const [x, y] of [[18, 74], [104, 74], [18, 130], [104, 130]]) { ball(x, y, 3.4, 3.4, SIL); line(x - 2, y, x + 2, y, "#2c3050"); }
    for (const [x, y] of [[121, 74], [133, 62], [121, 120], [133, 108]]) { ball(x, y, 2, 2.6, "#5c1404"); px(x - 1, y - 1, "#ff801c"); }
    // 中央の表示板
    rr(45, 82, 28, 34, 3, DARK, 2, 0.34);
    rr(48, 85, 22, 28, 2, REFL, 2, 0.6);
    for (let i = 0; i < 4; i++) poly([[50 + i * 6, 88], [53 + i * 6, 88], [49 + i * 6, 96], [48 + i * 6, 92]], ORG, 0, 0.5);
    poly([[59, 98], [67, 110], [51, 110]], ORG, 1, 0.66);
    rect(58, 102, 2, 4, "#1e1a30"); rect(58, 107, 2, 2, "#1e1a30");
    // 持ち手
    poly([[48, 37], [56, 28], [106, 28], [98, 37]], DARK, 2, 0.7);
    rr(48, 36, 51, 13, 2, DARK, 3, 0.45);
    for (let x = 54; x < 96; x += 5) line(x, 40, x, 46, "#0e0a1a", 2);
  }
  function beacon() {
    rr(96, 96, 40, 34, 4, DARK, 3, 0.4);
    area(90, 101, 140, 126, SIL, (x, y) => {
      const u = (y - 113.5) / 12.5;
      if (Math.abs(u) > 1) return null;
      return 0.46 + Math.cos((u + 0.4) * 1.5) * 0.42 - 0.12 + (Math.abs(u + 0.5) < 0.09 ? 0.3 : 0);
    });
    ball(90, 113.5, 6, 12.5, SIL);
    ball(140, 113.5, 7, 12.5, SIL); ball(141, 113.5, 4.6, 9, "#2c3050"); ball(141, 113.5, 3.2, 6.6, "#44b4f4"); px(140, 110, "#ffffff"); px(139, 111, "#ffffff");
    for (const x of [102, 126]) { rr(x, 98, 7, 31, 2, DARK, 2, 0.55); ball(x + 3, 101, 1.4, 1.4, SIL); ball(x + 3, 125, 1.4, 1.4, SIL); }
  }
  function scene(t) {
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24, r = 11 + u * 9;
      const c = u < 0.35 ? "#d4f8ff" : u < 0.68 ? "#54ccff" : "#2c80d4";
      part(() => arc(133, 114, r, r * 1.25, -1.15, 1.15, c, u < 0.55 ? 3 : 2), "#14386c");
    }
    stamp("chest", chest, 0, 0, "#2c0804");
    stamp("beacon", beacon, -4, 0, "#14102c", true);
    const on = (t % 24) < 12;
    part(() => { ball(120, 50, 5, 3.6, on ? "#8cffac" : "#1c7440"); if (on) rect(117, 48, 3, 2, "#ffffff"); }, "#2c0804");
    const g = (t * 3) % 144;
    if (g < 76) for (const x of [24, 78]) part(() => { const y = 62 + g + (x > 40 ? 6 : 0); if (y > 72 && y < 132) { line(x + 2, y + 5, x + 13, y - 5, "#a4f4ff", 3); line(x + 2, y + 11, x + 13, y + 1, "#a4f4ff"); } }, null);
    spark(132, 46, 9 * pulse(t, 8, 12, 15, 21));
    spark(22, 46, 8 * pulse(t, 28, 32, 35, 40), "#8fe8ff");
    spark(48, 126, 6 * pulse(t, 40, 43, 45, 48));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return aircraft_black_box_hi;
},
function(){
const diatom_radiolarian_star_hi = (() => {
  // 放射状のガラス骨格を持つ放散虫標本　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), HC = {}, layers = new Map();
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) {
    let c = HC[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HC[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function deep(c) { return pack((c & 255) * 0.3 + 20 | 0, (c >> 8 & 255) * 0.24 + 8 | 0, (c >> 16 & 255) * 0.3 + 28 | 0); }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.68 | 0, (c >> 16 & 255) * 0.78 | 0); }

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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    grain: (x, y) => { const h = hash(x, y); return (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (h > 0.94 ? 0.11 : h < 0.06 ? -0.11 : 0); },
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.03, y * 0.09) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.08, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.03) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.8, y * 0.08) - 0.5) * 0.12; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.26 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.85, y * 0.06) - 0.5) * 0.15,
    silk: (x, y) => (((x + y * 2) & 3) === 0 ? 0.035 : ((x * 2 - y) & 7) === 0 ? -0.045 : 0) + (noise(x * 0.11 + y * 0.04, y * 0.025) - 0.5) * 0.2,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.17 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    rock: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    shell: (x, y) => { const a = noise(x * 0.34, y * 0.34); return (a > 0.72 ? -0.09 : 0) + (hash(x, y) > 0.95 ? 0.1 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1; }
  };
  // 材質：色の段階を3倍に補間して多段階の陰影にする
  function M(list, tex, spec, dith) {
    const src = list.map(col), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0, d: dith === undefined ? 0.85 : dith };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * (n - 1) + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * m.d);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, v);
  }
  // 楕円体の陰影
  function ball(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? col(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = 0.1 + 0.84 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.68 && 0.5 * nx + 0.7 * ny > 0.35) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 丸棒（両端の太さを変えられる）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? col(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.12 + 0.82 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.6 && 0.5 * nx + 0.7 * ny > 0.3) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 面取り付き多角形。bevelは縁の丸み、baseは面の明るさ
  function poly(p, m, bevel, base) {
    const flat = typeof m === "string" ? col(m) : 0;
    let ax = 999, ay = 999, zx = -999, zy = -999;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); zx = Math.max(zx, q[0]); zy = Math.max(zy, q[1]); }
    const bw = bevel === undefined ? 3 : bevel, b0 = base === undefined ? 0.56 : base, n = p.length;
    for (let y = Math.ceil(ay); y <= Math.floor(zy); y++) {
      const sy = Math.min(zy - 0.01, Math.max(ay + 0.01, y)), xs = [];
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (flat) { put(x, y, flat); continue; }
          let t = b0 + ((ax + zx) / 2 - x) / (zx - ax + 1) * 0.2 + ((ay + zy) / 2 - y) / (zy - ay + 1) * 0.26;
          if (bw) {
            let best = bw * bw, nx = 0, ny = 0;
            for (let i = 0; i < n; i++) {
              const a = p[i], b = p[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1];
              let s = ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1);
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = a[0] + ex * s - x, qy = a[1] + ey * s - y, d = qx * qx + qy * qy;
              if (d < best) { best = d; nx = qx; ny = qy; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best), l = d || 1;
              t += (-0.5 * nx / l - 0.72 * ny / l) * 0.4 * (1 - d / bw * 0.6);
            }
          }
          put(x, y, tone(m, t, x, y));
        }
      }
    }
  }
  function rr(x, y, w, h, r, m, bevel, base) {
    const p = [], c = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.14159]];
    for (const q of c) for (let i = 0; i <= 4; i++) { const a = q[2] + i * 0.3927; p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); }
    poly(p, m, bevel, base);
  }
  // fnが明るさ(0〜1)を返す自由形状（nullは塗らない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      const ox = Math.round(x - (W - 1) / 2), oy = Math.round(y - (W - 1) / 2);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(ox + a, oy + b, v);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, k) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (k || 8); s++) {
        const t = s / (k || 8), t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  // 部品を合成。edge: undefined=なじませ輪郭 / 色 / null=なし。shade=下の部品へ影
  function merge(edge, shade) {
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 2); x++) {
        const i = y * S + x, v = tmp[i];
        if (v) { fb[i] = v; continue; }
        if (edge !== null) {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (n) { fb[i] = e || deep(n); continue; }
        }
        if (shade && fb[i] && (tmp[i - S * 2] || tmp[i - S * 2 - 1] || tmp[i - S * 3 - 2])) fb[i] = dim(fb[i]);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function draw(fn) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = fb;
  }
  function part(fn, edge, shade) { draw(fn); merge(edge, shade); }
  // 動かない（または平行移動だけする）部品は一度だけ描いて使い回す
  function stamp(key, fn, dx, dy, edge, shade) {
    let L = layers.get(key);
    if (!L) {
      draw(fn);
      const idx = [], val = [];
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { idx.push(i); val.push(tmp[i]); tmp[i] = 0; }
      }
      L = { idx: Int32Array.from(idx), val: Uint32Array.from(val), box: [bx0, by0, bx1, by1] };
      layers.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0), off = oy * S + ox;
    for (let i = 0; i < L.idx.length; i++) tmp[L.idx[i] + off] = L.val[i];
    bx0 = L.box[0] + ox; by0 = L.box[1] + oy; bx1 = L.box[2] + ox; by1 = L.box[3] + oy;
    merge(edge, shade);
  }
  // 4方向のきらめき
  function spark(x, y, r, c) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 1; i <= r; i++) {
        const k = i > r * 0.55 ? (c || "#ffd860") : "#ffffff";
        px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) px(x + a, y + b, c || "#ffd860");
    }, "#4a3470");
  }
  function wave(t, period, ph) { return Math.sin(t / period * TAU + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(k) { return k * k * (3 - 2 * k); }

  const GLASS = M(["#2c5088", "#4478b4", "#64a4d8", "#94ccf0", "#c4e8fc", "#ecfbff", "#ffffff"], TX.none, 0, 1);
  const DEEP = M(["#0c1438", "#142454", "#1c3c74", "#24608c", "#3088a0", "#54b4bc"], TX.grain, 0, 1.2);
  const CORE = M(["#14586c", "#24908c", "#44c4b0", "#8cecd4", "#e0fff4"], TX.grain, 1.4);
  const CX = 82, CY = 82, R = 36;
  const DIRS = [];
  for (const [x, y, z] of [[1, 0.08, 0.18], [-1, -0.08, -0.18], [0.04, 1, 0.12], [-0.04, -1, -0.12], [0.66, 0.66, -0.4], [-0.66, -0.66, 0.4], [0.66, -0.66, 0.4], [-0.66, 0.66, -0.4], [0.18, 0.04, 1], [-0.18, -0.04, -1], [-0.56, 0.24, 0.8], [0.56, -0.24, -0.8], [0.3, 0.9, -0.32], [-0.3, -0.9, 0.32]]) {
    const m = Math.hypot(x, y, z); DIRS.push([x / m, y / m, z / m]);
  }
  const PORES = [];
  for (let i = 0; i < 52; i++) {
    const y = 1 - (i + 0.5) / 26, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    PORES.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  function spine(d, i) {
    const [x, y, z] = d, front = z >= 0;
    const len = i < 4 ? 66 : i < 8 ? 64 : 58;
    const k = len * (1 + z * 0.06);
    const x0 = CX + x * (R - 3), y0 = CY + y * (R - 3), x1 = CX + x * k, y1 = CY + y * k;
    part(() => {
      cap(x0, y0, x1, y1, 3.2, 0.3, front ? GLASS : DEEP);
      line(x0, y0, x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.7, front ? "#ecfbff" : "#64a4d8");
      const bx = CX + x * (k * 0.79), by = CY + y * (k * 0.79), nx = -y, ny = x, l = Math.hypot(nx, ny) || 1;
      for (const s of [-1, 1]) line(bx, by, bx + (nx / l * s * 6 + x * 4), by + (ny / l * s * 6 + y * 4), front ? "#c4e8fc" : "#4478b4");
      ball(x1, y1, 2.2, 2.2, front ? "#ffffff" : "#94ccf0");
    }, front ? "#1c2c60" : "#2c4478");
  }
  function scene(t) {
    const a = t / 48 * TAU, ca = Math.cos(a), sa = Math.sin(a);
    const spines = DIRS.map(([x, y, z], i) => [[x * ca + z * sa, y, -x * sa + z * ca], i]);
    spines.filter(s => s[0][2] < 0).sort((p, q) => p[0][2] - q[0][2]).forEach(s => spine(s[0], s[1]));
    // 回転させた孔の中心（裏に回ったものは省く）
    const P = PORES.map(([x, y, z]) => [x * ca + z * sa, y, -x * sa + z * ca]).filter(p => p[2] > -0.25);
    part(() => {
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
        const u = i / (R + 0.3), v = j / (R + 0.3), q = 1 - u * u - v * v;
        if (q < 0) continue;
        const z = Math.sqrt(q);
        let d1 = 9, d2 = 9;
        for (let n = 0; n < P.length; n++) {
          const p = P[n], ex = p[0] - u, ey = p[1] - v, ez = p[2] - z, d = ex * ex + ey * ey + ez * ez;
          if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
        }
        const edge = Math.sqrt(d2) - Math.sqrt(d1), light = Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
        const x = CX + i, y = CY + j;
        if (edge < 0.066 || q < 0.11) put(x, y, tone(GLASS, 0.28 + light * 0.7 + (q < 0.04 ? 0.2 : 0), x, y));
        else if (edge < 0.11) put(x, y, tone(GLASS, 0.1 + light * 0.3, x, y));
        else put(x, y, tone(DEEP, 0.92 - Math.sqrt(u * u + v * v) * 0.86 + (edge > 0.26 ? -0.1 : 0.08), x, y));
      }
    }, "#14244c", true);
    part(() => {
      ball(CX, CY, 11, 11, CORE);
      ball(CX - 4, CY - 4, 3, 2.4, "#ffffff", -0.6);
    }, "#14586c");
    arc(CX, CY, R - 5, R - 5, Math.PI * 1.1, Math.PI * 1.4, "#ffffff", 2);
    px(CX - 25, CY - 2, "#ffffff"); px(CX - 25, CY - 1, "#ffffff");
    spines.filter(s => s[0][2] >= 0).sort((p, q) => p[0][2] - q[0][2]).forEach(s => spine(s[0], s[1]));
    spark(32, 34, 9 * pulse(t, 4, 9, 12, 19), "#8fe8ff");
    spark(130, 124, 9 * pulse(t, 24, 29, 32, 39), "#8fe8ff");
    spark(128, 32, 7 * pulse(t, 36, 40, 42, 47), "#8fe8ff");
    spark(34, 128, 6 * pulse(t, 16, 20, 22, 28), "#8fe8ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return diatom_radiolarian_star_hi;
},
function(){
const climbing_cam_device_hi = (() => {
  // 岩の割れ目に噛み合う登攀用カム器具　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), HC = {}, layers = new Map();
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) {
    let c = HC[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HC[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function deep(c) { return pack((c & 255) * 0.3 + 20 | 0, (c >> 8 & 255) * 0.24 + 8 | 0, (c >> 16 & 255) * 0.3 + 28 | 0); }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.68 | 0, (c >> 16 & 255) * 0.78 | 0); }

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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    grain: (x, y) => { const h = hash(x, y); return (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (h > 0.94 ? 0.11 : h < 0.06 ? -0.11 : 0); },
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.03, y * 0.09) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.08, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.03) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.8, y * 0.08) - 0.5) * 0.12; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.26 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.85, y * 0.06) - 0.5) * 0.15,
    silk: (x, y) => (((x + y * 2) & 3) === 0 ? 0.035 : ((x * 2 - y) & 7) === 0 ? -0.045 : 0) + (noise(x * 0.11 + y * 0.04, y * 0.025) - 0.5) * 0.2,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.17 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    rock: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    shell: (x, y) => { const a = noise(x * 0.34, y * 0.34); return (a > 0.72 ? -0.09 : 0) + (hash(x, y) > 0.95 ? 0.1 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1; }
  };
  // 材質：色の段階を3倍に補間して多段階の陰影にする
  function M(list, tex, spec, dith) {
    const src = list.map(col), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0, d: dith === undefined ? 0.85 : dith };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * (n - 1) + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * m.d);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, v);
  }
  // 楕円体の陰影
  function ball(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? col(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = 0.1 + 0.84 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.68 && 0.5 * nx + 0.7 * ny > 0.35) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 丸棒（両端の太さを変えられる）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? col(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.12 + 0.82 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.6 && 0.5 * nx + 0.7 * ny > 0.3) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 面取り付き多角形。bevelは縁の丸み、baseは面の明るさ
  function poly(p, m, bevel, base) {
    const flat = typeof m === "string" ? col(m) : 0;
    let ax = 999, ay = 999, zx = -999, zy = -999;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); zx = Math.max(zx, q[0]); zy = Math.max(zy, q[1]); }
    const bw = bevel === undefined ? 3 : bevel, b0 = base === undefined ? 0.56 : base, n = p.length;
    for (let y = Math.ceil(ay); y <= Math.floor(zy); y++) {
      const sy = Math.min(zy - 0.01, Math.max(ay + 0.01, y)), xs = [];
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (flat) { put(x, y, flat); continue; }
          let t = b0 + ((ax + zx) / 2 - x) / (zx - ax + 1) * 0.2 + ((ay + zy) / 2 - y) / (zy - ay + 1) * 0.26;
          if (bw) {
            let best = bw * bw, nx = 0, ny = 0;
            for (let i = 0; i < n; i++) {
              const a = p[i], b = p[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1];
              let s = ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1);
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = a[0] + ex * s - x, qy = a[1] + ey * s - y, d = qx * qx + qy * qy;
              if (d < best) { best = d; nx = qx; ny = qy; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best), l = d || 1;
              t += (-0.5 * nx / l - 0.72 * ny / l) * 0.4 * (1 - d / bw * 0.6);
            }
          }
          put(x, y, tone(m, t, x, y));
        }
      }
    }
  }
  function rr(x, y, w, h, r, m, bevel, base) {
    const p = [], c = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.14159]];
    for (const q of c) for (let i = 0; i <= 4; i++) { const a = q[2] + i * 0.3927; p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); }
    poly(p, m, bevel, base);
  }
  // fnが明るさ(0〜1)を返す自由形状（nullは塗らない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      const ox = Math.round(x - (W - 1) / 2), oy = Math.round(y - (W - 1) / 2);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(ox + a, oy + b, v);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, k) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (k || 8); s++) {
        const t = s / (k || 8), t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  // 部品を合成。edge: undefined=なじませ輪郭 / 色 / null=なし。shade=下の部品へ影
  function merge(edge, shade) {
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 2); x++) {
        const i = y * S + x, v = tmp[i];
        if (v) { fb[i] = v; continue; }
        if (edge !== null) {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (n) { fb[i] = e || deep(n); continue; }
        }
        if (shade && fb[i] && (tmp[i - S * 2] || tmp[i - S * 2 - 1] || tmp[i - S * 3 - 2])) fb[i] = dim(fb[i]);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function draw(fn) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = fb;
  }
  function part(fn, edge, shade) { draw(fn); merge(edge, shade); }
  // 動かない（または平行移動だけする）部品は一度だけ描いて使い回す
  function stamp(key, fn, dx, dy, edge, shade) {
    let L = layers.get(key);
    if (!L) {
      draw(fn);
      const idx = [], val = [];
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { idx.push(i); val.push(tmp[i]); tmp[i] = 0; }
      }
      L = { idx: Int32Array.from(idx), val: Uint32Array.from(val), box: [bx0, by0, bx1, by1] };
      layers.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0), off = oy * S + ox;
    for (let i = 0; i < L.idx.length; i++) tmp[L.idx[i] + off] = L.val[i];
    bx0 = L.box[0] + ox; by0 = L.box[1] + oy; bx1 = L.box[2] + ox; by1 = L.box[3] + oy;
    merge(edge, shade);
  }
  // 4方向のきらめき
  function spark(x, y, r, c) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 1; i <= r; i++) {
        const k = i > r * 0.55 ? (c || "#ffd860") : "#ffffff";
        px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) px(x + a, y + b, c || "#ffd860");
    }, "#4a3470");
  }
  function wave(t, period, ph) { return Math.sin(t / period * TAU + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(k) { return k * k * (3 - 2 * k); }

  const BLUE = M(["#0c1c5c", "#14348c", "#1e54bc", "#2c7ce4", "#4ca8fc", "#8cd4ff", "#d8f4ff"], TX.brush, 1);
  const NAVY = M(["#080e34", "#101c58", "#182c7c", "#2444a0", "#3864c0"], TX.brush, 1);
  const SIL = M(["#2c3050", "#4c547c", "#7c84ac", "#b0b8d4", "#e0e6f6", "#ffffff"], TX.brushV, 1.4);
  const RED = M(["#600c20", "#981830", "#d42c3c", "#ff5850", "#ff9c88", "#ffdcd0"], TX.leather, 1);
  const GOLD = M(["#7c4804", "#b87808", "#eca814", "#ffd034", "#fff090"], TX.felt, 0.6);
  const AX = 82, AY = 58;
  function lobe(side, a0, a1, r0, r1, m, rot, dk) {
    const ox = AX + side * 2;
    const P = (a, r) => [ox - side * Math.cos(a) * r, AY - Math.sin(a) * r];
    const pts = [[ox, AY + 9], [ox - side * 8, AY - 5]];
    for (let i = 0; i <= 12; i++) pts.push(P(a1 + rot + (a0 - a1) * i / 12, r1 + (r0 - r1) * i / 12));
    part(() => {
      poly(pts, m, 5, dk);
      for (let i = 0; i < 8; i++) {
        const a = a0 + rot + (a1 - a0) * (i + 0.5) / 8, r = r0 + (r1 - r0) * (i + 0.5) / 8;
        line(...P(a, r - 1), ...P(a, r - 7), m === BLUE ? "#d8f4ff" : "#3864c0");
        line(...P(a + 0.06, r - 1), ...P(a + 0.06, r - 7), "#0c1c5c", 2);
      }
      const mid = (a0 + a1) / 2 + rot;
      ball(...P(mid, (r0 + r1) * 0.3), 5.4, 4.4, "#080e34");
      ball(...P(mid, (r0 + r1) * 0.3), 3, 2.4, "#24245c");
      path([P(a0 + rot + 0.06, r0 * 0.78), P(mid, (r0 + r1) * 0.4), P(a1 + rot - 0.06, r1 * 0.78)], m === BLUE ? "#8cd4ff" : "#182c7c", 1);
    }, "#04082c", true);
    return P((a0 + a1) / 2 + rot - 0.34, (r0 + r1) * 0.24);
  }
  function scene(t) {
    const pull = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 28 ? 1 : t < 34 ? 1 - (t - 28) / 6 : 0;
    const k = ease(pull), ty = 98 + Math.round(k * 14), rot = -k * 0.66;
    lobe(1, 0.52, 1.3, 42, 45, NAVY, rot, 0.6); lobe(-1, 0.52, 1.3, 42, 45, NAVY, rot, 0.44);
    const wl = lobe(1, -0.56, 0.3, 50, 58, BLUE, rot, 0.64), wr = lobe(-1, -0.56, 0.3, 50, 58, BLUE, rot, 0.46);
    part(() => { curve([wl, [68, (wl[1] + ty) / 2 + 4], [68, ty]], "#e0e6f6", 2); curve([wr, [96, (wr[1] + ty) / 2 + 4], [96, ty]], "#b0b8d4", 2); }, "#14102c");
    stamp("stem", () => {
      cap(AX, AY, AX, 122, 7, 6.4, SIL);
      for (let y = 66; y < 118; y += 6) { line(AX - 6, y + 3, AX + 6, y, "#4c547c"); line(AX - 6, y + 4, AX + 6, y + 1, "#e0e6f6"); }
    }, 0, 0, "#14102c", true);
    part(() => {
      ball(AX, AY, 13, 13, SIL); ball(AX, AY, 6.6, 6.6, "#2c3050"); ball(AX, AY, 4.6, 4.6, SIL);
      line(AX - 3, AY, AX + 3, AY, "#2c3050"); px(AX - 6, AY - 8, "#ffffff"); px(AX - 5, AY - 9, "#ffffff");
    }, "#14102c", true);
    stamp("trigger", () => {
      cap(60, 101, 104, 101, 6, 6, RED);
      ball(58, 101, 6, 8, RED); ball(106, 101, 6, 8, RED);
      rr(73, 93, 19, 17, 4, SIL, 3, 0.55);
      for (let x = 62; x < 72; x += 3) { line(x, 97, x, 105, "#981830"); line(164 - x, 97, 164 - x, 105, "#981830"); }
    }, 0, ty - 101, "#2c0414", true);
    stamp("sling", () => {
      rr(73, 115, 19, 12, 4, SIL, 4, 0.55);
      arc(82, 134, 11, 10, 0, TAU, "#eca814", 6);
      arc(82, 134, 11, 10, Math.PI * 0.95, Math.PI * 1.7, "#fff090", 2);
      arc(82, 134, 11, 10, 0.1, 1.5, "#b87808", 2);
      rr(77, 122, 11, 9, 1, GOLD, 2, 0.6);
      for (let y = 124; y < 130; y += 2) line(79, y, 85, y, "#7c4804");
    }, 0, 0, "#341c04", true);
    if (pull > 0 && t < 28) for (const x of [46, 118]) part(() => { line(x, ty - 7, x, ty + 7, "#ffd434", 3); poly([[x - 6, ty + 4], [x + 6, ty + 4], [x, ty + 12]], GOLD, 1, 0.7); }, "#6a3408");
    if (t >= 34 && t < 42) for (const d of [-1, 1]) {
      const o = (t - 34) * 0.7;
      part(() => { line(82 + d * (54 + o * 0.5), 34 - o, 82 + d * (59 + o * 0.7), 28 - o, "#ffd434", 3); line(82 + d * (57 + o * 0.6), 46, 82 + d * (62 + o * 0.7), 46, "#ffd434", 3); }, "#6a3408");
    }
    spark(48, 36, 10 * pulse(t, 35, 38, 41, 47));
    spark(110, 118, 8 * pulse(t, 2, 6, 9, 15), "#c8e8ff");
    spark(120, 40, 6 * pulse(t, 18, 21, 23, 28), "#c8e8ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return climbing_cam_device_hi;
},
function(){
const chinese_tang_jacket_hi = (() => {
  // チャイナ結びボタンが並ぶ深紅の唐装上着　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), HC = {}, layers = new Map();
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) {
    let c = HC[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HC[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function deep(c) { return pack((c & 255) * 0.3 + 20 | 0, (c >> 8 & 255) * 0.24 + 8 | 0, (c >> 16 & 255) * 0.3 + 28 | 0); }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.68 | 0, (c >> 16 & 255) * 0.78 | 0); }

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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    grain: (x, y) => { const h = hash(x, y); return (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (h > 0.94 ? 0.11 : h < 0.06 ? -0.11 : 0); },
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.03, y * 0.09) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.08, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.03) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.8, y * 0.08) - 0.5) * 0.12; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.26 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.85, y * 0.06) - 0.5) * 0.15,
    silk: (x, y) => (((x + y * 2) & 3) === 0 ? 0.035 : ((x * 2 - y) & 7) === 0 ? -0.045 : 0) + (noise(x * 0.11 + y * 0.04, y * 0.025) - 0.5) * 0.2,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.17 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    rock: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    shell: (x, y) => { const a = noise(x * 0.34, y * 0.34); return (a > 0.72 ? -0.09 : 0) + (hash(x, y) > 0.95 ? 0.1 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1; }
  };
  // 材質：色の段階を3倍に補間して多段階の陰影にする
  function M(list, tex, spec, dith) {
    const src = list.map(col), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0, d: dith === undefined ? 0.85 : dith };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * (n - 1) + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * m.d);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, v);
  }
  // 楕円体の陰影
  function ball(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? col(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = 0.1 + 0.84 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.68 && 0.5 * nx + 0.7 * ny > 0.35) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 丸棒（両端の太さを変えられる）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? col(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.12 + 0.82 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.6 && 0.5 * nx + 0.7 * ny > 0.3) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 面取り付き多角形。bevelは縁の丸み、baseは面の明るさ
  function poly(p, m, bevel, base) {
    const flat = typeof m === "string" ? col(m) : 0;
    let ax = 999, ay = 999, zx = -999, zy = -999;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); zx = Math.max(zx, q[0]); zy = Math.max(zy, q[1]); }
    const bw = bevel === undefined ? 3 : bevel, b0 = base === undefined ? 0.56 : base, n = p.length;
    for (let y = Math.ceil(ay); y <= Math.floor(zy); y++) {
      const sy = Math.min(zy - 0.01, Math.max(ay + 0.01, y)), xs = [];
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (flat) { put(x, y, flat); continue; }
          let t = b0 + ((ax + zx) / 2 - x) / (zx - ax + 1) * 0.2 + ((ay + zy) / 2 - y) / (zy - ay + 1) * 0.26;
          if (bw) {
            let best = bw * bw, nx = 0, ny = 0;
            for (let i = 0; i < n; i++) {
              const a = p[i], b = p[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1];
              let s = ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1);
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = a[0] + ex * s - x, qy = a[1] + ey * s - y, d = qx * qx + qy * qy;
              if (d < best) { best = d; nx = qx; ny = qy; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best), l = d || 1;
              t += (-0.5 * nx / l - 0.72 * ny / l) * 0.4 * (1 - d / bw * 0.6);
            }
          }
          put(x, y, tone(m, t, x, y));
        }
      }
    }
  }
  function rr(x, y, w, h, r, m, bevel, base) {
    const p = [], c = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.14159]];
    for (const q of c) for (let i = 0; i <= 4; i++) { const a = q[2] + i * 0.3927; p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); }
    poly(p, m, bevel, base);
  }
  // fnが明るさ(0〜1)を返す自由形状（nullは塗らない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      const ox = Math.round(x - (W - 1) / 2), oy = Math.round(y - (W - 1) / 2);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(ox + a, oy + b, v);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, k) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (k || 8); s++) {
        const t = s / (k || 8), t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  // 部品を合成。edge: undefined=なじませ輪郭 / 色 / null=なし。shade=下の部品へ影
  function merge(edge, shade) {
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 2); x++) {
        const i = y * S + x, v = tmp[i];
        if (v) { fb[i] = v; continue; }
        if (edge !== null) {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (n) { fb[i] = e || deep(n); continue; }
        }
        if (shade && fb[i] && (tmp[i - S * 2] || tmp[i - S * 2 - 1] || tmp[i - S * 3 - 2])) fb[i] = dim(fb[i]);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function draw(fn) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = fb;
  }
  function part(fn, edge, shade) { draw(fn); merge(edge, shade); }
  // 動かない（または平行移動だけする）部品は一度だけ描いて使い回す
  function stamp(key, fn, dx, dy, edge, shade) {
    let L = layers.get(key);
    if (!L) {
      draw(fn);
      const idx = [], val = [];
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { idx.push(i); val.push(tmp[i]); tmp[i] = 0; }
      }
      L = { idx: Int32Array.from(idx), val: Uint32Array.from(val), box: [bx0, by0, bx1, by1] };
      layers.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0), off = oy * S + ox;
    for (let i = 0; i < L.idx.length; i++) tmp[L.idx[i] + off] = L.val[i];
    bx0 = L.box[0] + ox; by0 = L.box[1] + oy; bx1 = L.box[2] + ox; by1 = L.box[3] + oy;
    merge(edge, shade);
  }
  // 4方向のきらめき
  function spark(x, y, r, c) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 1; i <= r; i++) {
        const k = i > r * 0.55 ? (c || "#ffd860") : "#ffffff";
        px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) px(x + a, y + b, c || "#ffd860");
    }, "#4a3470");
  }
  function wave(t, period, ph) { return Math.sin(t / period * TAU + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(k) { return k * k * (3 - 2 * k); }

  const SILK = M(["#34040e", "#5c0818", "#881024", "#b01a2c", "#d42a36", "#f04c48", "#ff8c74"], TX.silk, 0, 0.9);
  const GOLD = M(["#6a3a08", "#a46c10", "#dc9e1c", "#ffc930", "#ffe878", "#fffad0"], TX.brush, 1.4);
  const CUFF = M(["#a8948c", "#d0bcb0", "#f0e0d4", "#fff6ec", "#ffffff"], TX.felt);
  const X = (s, d) => 82 + s * d;
  function medallion(x, y, r) {
    arc(x, y, r, r, 0, TAU, "#e06a34");
    arc(x, y, r - 3, r - 3, 0, TAU, "#c4482c");
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + Math.PI / 4;
      arc(x + Math.cos(a) * (r * 0.42), y + Math.sin(a) * (r * 0.42), r * 0.24, r * 0.24, 0, TAU, "#e8843c");
    }
    px(x, y, "#ffc930"); px(x + 1, y, "#ffc930"); px(x, y + 1, "#ffc930"); px(x - 1, y, "#ffc930"); px(x, y - 1, "#ffc930");
  }
  function sleeve(s) {
      poly([[X(s, 24), 36], [X(s, 46), 44], [X(s, 68), 104], [X(s, 48), 116], [X(s, 30), 76]], SILK, 8, s < 0 ? 0.58 : 0.46);
      curve([[X(s, 36), 52], [X(s, 46), 76], [X(s, 55), 104]], "#5c0818", 2);
      curve([[X(s, 39), 50], [X(s, 50), 74], [X(s, 59), 101]], s < 0 ? "#f04c48" : "#d42a36", 2);
      curve([[X(s, 31), 66], [X(s, 37), 70], [X(s, 43), 68]], "#5c0818");
      medallion(X(s, 47), 66, 7);
      poly([[X(s, 68), 104], [X(s, 48), 116], [X(s, 52), 126], [X(s, 71), 114]], CUFF, 3, 0.66);
      line(X(s, 68), 103, X(s, 48), 115, "#ffc930", 3);
      line(X(s, 70), 111, X(s, 51), 123, "#dc9e1c", 2);
  }
  function body() {
      poly([[64, 27], [100, 27], [116, 40], [112, 76], [122, 146], [90, 150], [82, 140], [74, 150], [42, 146], [52, 76], [48, 40]], SILK, 9, 0.56);
      curve([[56, 74], [66, 80], [70, 92]], "#5c0818", 2); curve([[108, 74], [98, 80], [94, 92]], "#5c0818", 2);
      curve([[52, 112], [58, 126], [54, 144]], "#5c0818", 2); curve([[55, 110], [62, 126], [58, 144]], "#f04c48");
      curve([[111, 112], [105, 128], [109, 144]], "#5c0818", 2);
      curve([[50, 44], [58, 60], [54, 74]], "#5c0818", 2); curve([[114, 44], [106, 60], [110, 74]], "#5c0818", 2);
      for (const [x, y, r] of [[63, 56, 8], [102, 90, 8], [62, 120, 9], [101, 128, 7], [103, 52, 6], [61, 94, 6]]) medallion(x, y, r);
    path([[43, 143], [74, 146], [82, 136], [90, 146], [121, 143]], "#ffc930", 2);
    path([[43, 140], [73, 143], [82, 133], [91, 143], [120, 140]], "#a46c10", 1);
    line(81, 37, 81, 132, "#34040e", 2);
    line(83, 37, 83, 132, "#ffc930", 2);
    line(85, 37, 85, 132, "#a46c10");
  }
  // 立ち襟
  function collar() {
      poly([[62, 17], [80, 20], [80, 39], [65, 34], [59, 28]], SILK, 4, 0.66);
      poly([[102, 17], [84, 20], [84, 39], [99, 34], [105, 28]], SILK, 4, 0.46);
      path([[60, 28], [62, 17], [80, 20], [80, 39]], "#ffc930", 2);
      path([[104, 28], [102, 17], [84, 20], [84, 39]], "#dc9e1c", 2);
      path([[59, 29], [65, 34], [80, 39]], "#a46c10", 2); path([[105, 29], [99, 34], [84, 39]], "#a46c10", 2);
  }
  function frog(y, on) {
    const hi = on ? "#fffad0" : "#ffc930", lo = on ? "#ffe878" : "#dc9e1c";
    part(() => {
      for (const s of [-1, 1]) {
        line(X(s, 3), y, X(s, 12), y, hi, 3);
        arc(X(s, 15), y, 4.4, 4, 0, TAU, hi, 2);
        arc(X(s, 20), y - 1, 2.6, 2.4, 0, TAU, lo, 2);
        px(X(s, 15), y, "#a46c10");
      }
    }, "#3c0810", true);
    part(() => {
      ball(82, y, 4.6, 4.6, GOLD);
      if (on) ball(82, y, 3, 3, "#fffad0");
      px(80, y - 2, "#ffffff"); px(81, y - 2, "#ffffff");
      line(80, y + 1, 84, y - 1, on ? "#ffc930" : "#6a3a08");
    }, "#3c0810");
  }
  function scene(t) {
    stamp("sleeveL", () => sleeve(-1), 0, 0, "#24020a", true);
    stamp("sleeveR", () => sleeve(1), 0, 0, "#24020a", true);
    stamp("body", body, 0, 0, "#24020a", true);
    stamp("collar", collar, 0, 0, "#24020a", true);
    const lit = Math.floor(t / 7);
    for (let i = 0; i < 5; i++) frog(48 + i * 18, lit === i);
    for (let i = 0; i < 5; i++) spark(82 + (i % 2 ? -17 : 17), 46 + i * 18, 9 * pulse(t, i * 7 - 1, i * 7 + 2, i * 7 + 4, i * 7 + 9));
    if (t >= 36) for (let i = 0; i < 5; i++) if ((t + i) % 4 < 2) part(() => ball(82, 48 + i * 18, 2.6, 2.6, "#ffffff"), "#dc9e1c");
    spark(136, 30, 9 * pulse(t, 38, 41, 43, 48));
    spark(24, 136, 8 * pulse(t, 40, 43, 45, 48));
    const s = (t * 4) % 192;
    for (let y = 40; y < 132; y++) {
      const x = 46 + s - (y - 40) * 0.35;
      for (let d = 0; d < 4; d++) {
        const xx = Math.round(x + d), i = y * S + xx;
        if (xx > 52 && xx < 112 && ((xx + y) & 1) === 0) {
          const c = fb[i], r = c & 255, gg = c >> 8 & 255;
          if (r > 80 && gg < 70) fb[i] = col("#f04c48");
        }
      }
    }
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chinese_tang_jacket_hi;
},
function(){
const blueberry_milk_swirl_hi = (() => {
  // 紫と白の渦が可愛いブルーベリーミルク　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), HC = {}, layers = new Map();
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function col(h) {
    let c = HC[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = HC[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function deep(c) { return pack((c & 255) * 0.3 + 20 | 0, (c >> 8 & 255) * 0.24 + 8 | 0, (c >> 16 & 255) * 0.3 + 28 | 0); }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.68 | 0, (c >> 16 & 255) * 0.78 | 0); }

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
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    grain: (x, y) => { const h = hash(x, y); return (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (h > 0.94 ? 0.11 : h < 0.06 ? -0.11 : 0); },
    wood: (x, y) => { const w = y * 0.3 + noise(x * 0.03, y * 0.09) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.08, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.3 + noise(x * 0.09, y * 0.03) * 5, f = w - Math.floor(w); return (f < 0.17 ? -0.15 : f < 0.3 ? 0.07 : 0) + (noise(x * 0.8, y * 0.08) - 0.5) * 0.12; },
    leather: (x, y) => (noise(x * 0.55, y * 0.55) - noise(x * 0.55 - 0.5, y * 0.55 - 0.5)) * 0.26 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
    brush: (x, y) => (noise(x * 0.06, y * 0.85) - 0.5) * 0.15,
    brushV: (x, y) => (noise(x * 0.85, y * 0.06) - 0.5) * 0.15,
    silk: (x, y) => (((x + y * 2) & 3) === 0 ? 0.035 : ((x * 2 - y) & 7) === 0 ? -0.045 : 0) + (noise(x * 0.11 + y * 0.04, y * 0.025) - 0.5) * 0.2,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.17 + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    rock: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.1 : 0),
    shell: (x, y) => { const a = noise(x * 0.34, y * 0.34); return (a > 0.72 ? -0.09 : 0) + (hash(x, y) > 0.95 ? 0.1 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.1; }
  };
  // 材質：色の段階を3倍に補間して多段階の陰影にする
  function M(list, tex, spec, dith) {
    const src = list.map(col), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0, d: dith === undefined ? 0.85 : dith };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    const k = Math.floor((t + m.tex(x, y)) * (n - 1) + 0.5 + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * m.d);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), col(c)); }
  function rect(x, y, w, h, c) {
    const v = col(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(X + i, Y + j, v);
  }
  // 楕円体の陰影
  function ball(cx, cy, rx, ry, m, ang) {
    const flat = typeof m === "string" ? col(m) : 0;
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1.02) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(Math.max(0, 1 - d));
        let t = 0.1 + 0.84 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.68 && 0.5 * nx + 0.7 * ny > 0.35) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.95) t += (h - 0.95) * 9 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 丸棒（両端の太さを変えられる）
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = typeof m === "string" ? col(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = 0.12 + 0.82 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.66 * nz);
        if (d > 0.6 && 0.5 * nx + 0.7 * ny > 0.3) t += 0.14;
        if (m.spec) { const h = -0.3 * nx - 0.42 * ny + 0.86 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
        put(x, y, tone(m, t, x, y));
      }
    }
  }
  // 面取り付き多角形。bevelは縁の丸み、baseは面の明るさ
  function poly(p, m, bevel, base) {
    const flat = typeof m === "string" ? col(m) : 0;
    let ax = 999, ay = 999, zx = -999, zy = -999;
    for (const q of p) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); zx = Math.max(zx, q[0]); zy = Math.max(zy, q[1]); }
    const bw = bevel === undefined ? 3 : bevel, b0 = base === undefined ? 0.56 : base, n = p.length;
    for (let y = Math.ceil(ay); y <= Math.floor(zy); y++) {
      const sy = Math.min(zy - 0.01, Math.max(ay + 0.01, y)), xs = [];
      for (let i = 0; i < n; i++) {
        const a = p[i], b = p[(i + 1) % n];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (flat) { put(x, y, flat); continue; }
          let t = b0 + ((ax + zx) / 2 - x) / (zx - ax + 1) * 0.2 + ((ay + zy) / 2 - y) / (zy - ay + 1) * 0.26;
          if (bw) {
            let best = bw * bw, nx = 0, ny = 0;
            for (let i = 0; i < n; i++) {
              const a = p[i], b = p[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1];
              let s = ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1);
              s = s < 0 ? 0 : s > 1 ? 1 : s;
              const qx = a[0] + ex * s - x, qy = a[1] + ey * s - y, d = qx * qx + qy * qy;
              if (d < best) { best = d; nx = qx; ny = qy; }
            }
            if (best < bw * bw) {
              const d = Math.sqrt(best), l = d || 1;
              t += (-0.5 * nx / l - 0.72 * ny / l) * 0.4 * (1 - d / bw * 0.6);
            }
          }
          put(x, y, tone(m, t, x, y));
        }
      }
    }
  }
  function rr(x, y, w, h, r, m, bevel, base) {
    const p = [], c = [[x + w - r, y + r, -1.5708], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1.5708], [x + r, y + r, 3.14159]];
    for (const q of c) for (let i = 0; i <= 4; i++) { const a = q[2] + i * 0.3927; p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]); }
    poly(p, m, bevel, base);
  }
  // fnが明るさ(0〜1)を返す自由形状（nullは塗らない）
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const v = col(c), W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      const ox = Math.round(x - (W - 1) / 2), oy = Math.round(y - (W - 1) / 2);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(ox + a, oy + b, v);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, k) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (k || 8); s++) {
        const t = s / (k || 8), t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    return pts;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let qx = cx + Math.cos(a0) * rx, qy = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(qx, qy, x, y, c, w);
      qx = x; qy = y;
    }
  }

  // 部品を合成。edge: undefined=なじませ輪郭 / 色 / null=なし。shade=下の部品へ影
  function merge(edge, shade) {
    if (bx1 < bx0) return;
    const e = edge ? col(edge) : 0;
    for (let y = by0 - 1; y <= Math.min(S - 2, by1 + 3); y++) {
      for (let x = bx0 - 1; x <= Math.min(S - 2, bx1 + 2); x++) {
        const i = y * S + x, v = tmp[i];
        if (v) { fb[i] = v; continue; }
        if (edge !== null) {
          const n = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (n) { fb[i] = e || deep(n); continue; }
        }
        if (shade && fb[i] && (tmp[i - S * 2] || tmp[i - S * 2 - 1] || tmp[i - S * 3 - 2])) fb[i] = dim(fb[i]);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function draw(fn) {
    g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    g = fb;
  }
  function part(fn, edge, shade) { draw(fn); merge(edge, shade); }
  // 動かない（または平行移動だけする）部品は一度だけ描いて使い回す
  function stamp(key, fn, dx, dy, edge, shade) {
    let L = layers.get(key);
    if (!L) {
      draw(fn);
      const idx = [], val = [];
      for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { idx.push(i); val.push(tmp[i]); tmp[i] = 0; }
      }
      L = { idx: Int32Array.from(idx), val: Uint32Array.from(val), box: [bx0, by0, bx1, by1] };
      layers.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0), off = oy * S + ox;
    for (let i = 0; i < L.idx.length; i++) tmp[L.idx[i] + off] = L.val[i];
    bx0 = L.box[0] + ox; by0 = L.box[1] + oy; bx1 = L.box[2] + ox; by1 = L.box[3] + oy;
    merge(edge, shade);
  }
  // 4方向のきらめき
  function spark(x, y, r, c) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = 1; i <= r; i++) {
        const k = i > r * 0.55 ? (c || "#ffd860") : "#ffffff";
        px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
      }
      rect(x - 1, y - 1, 3, 3, "#ffffff");
      if (r > 4) for (const a of [-2, 2]) for (const b of [-2, 2]) px(x + a, y + b, c || "#ffd860");
    }, "#4a3470");
  }
  function wave(t, period, ph) { return Math.sin(t / period * TAU + (ph || 0)); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(k) { return k * k * (3 - 2 * k); }

  const BERRY = M(["#100a34", "#1e1660", "#30288c", "#4844bc", "#6c70e4", "#98a8fc", "#d0dcff"], TX.grain, 1.2);
  const ICE = M(["#5c8cc4", "#88b8e8", "#b4dcfc", "#dcf2ff", "#ffffff"], TX.soft, 0, 1);
  const GLASS = M(["#6c94c0", "#94bce0", "#bcdcf4", "#dcf0fc", "#f8ffff"], TX.none);
  const SW = [
    M(["#c4bcd4", "#e0dcec", "#f2f0fa", "#fffefd", "#ffffff"], TX.none, 0, 1),
    M(["#a890c8", "#c4ace0", "#ddc8f0", "#f0e2fc"], TX.none, 0, 1),
    M(["#6c3c9c", "#8c50b8", "#ac6cd0", "#c890e4"], TX.none, 0, 1),
    M(["#2c0c50", "#44146c", "#5c208c", "#7834a8"], TX.none, 0, 1)
  ];
  const CX = 82, TOP = 56, BOT = 140;
  const hw = y => 52 - (y - TOP) * 0.16;
  function glassBack() {
    ball(CX, TOP, 53, 13, GLASS);
    ball(CX, TOP + 1, 49, 10.5, "#7ca4cc");
    ball(CX, TOP + 3, 48, 9, "#c4ace0");
    ball(CX - 6, TOP + 2, 38, 7, "#f2f0fa");
  }
  let cells = null;
  function prepare() {
    cells = [];
    for (let y = TOP + 6; y <= BOT + 9; y++) {
      const w = hw(Math.min(y, BOT)) - 3;
      for (let x = Math.ceil(CX - w); x <= CX + w; x++) {
        const u = (x - CX) / w, edge = Math.sqrt(1 - u * u);
        if (y < TOP + 11 * edge - 1 || y > BOT + 9 * edge) continue;
        const dx = (x - CX) / 44, dy = (y - 100) / 36, r = Math.hypot(dx, dy);
        cells.push([x, y, Math.atan2(dy, dx) * 2 + r * 6.4, dy * 4, Math.sin(dy * 3 + dx * 2), Math.cos(dy * 3 + dx * 2), Math.max(0, dy - 0.45) * 2.4, 0.72 - u * 0.24 - u * u * u * u * 0.34 - (y - 100) / 320]);
      }
    }
  }
  function drink(t) {
    const a = t / 48 * TAU, ca = Math.cos(a), sa = Math.sin(a);
    if (!cells) prepare();
    for (const [x, y, p, w1, s2, c2, low, base] of cells) {
        const v = Math.sin(p - a * 2 + Math.sin(w1 + a) * 0.55) + (s2 * ca + c2 * sa) * 0.3 + low;
        const q = v > 0.9 ? 3 : v > 0.5 ? 2 : v > 0.14 ? 1 : 0;
        let s = base;
        if (q === 2 && v < 0.58) s += 0.3;
        if (q === 3 && v > 1.25) s -= 0.2;
        put(x, y, tone(SW[q], s, x, y));
    }
  }
  function glassFront() {
    for (let y = TOP; y <= BOT; y++) {
      const w = hw(y);
      for (const s of [-1, 1]) for (let d = 0; d < 4; d++) put(Math.round(CX + s * (w - d)), y, tone(GLASS, (s < 0 ? 0.72 : 0.34) + (d === 1 ? 0.24 : 0) - (d === 3 ? 0.2 : 0), Math.round(CX + s * (w - d)), y));
    }
    area(CX - 40, BOT, CX + 40, BOT + 14, GLASS, (x, y) => {
      const u = (x - CX) / hw(BOT);
      const e = Math.sqrt(Math.max(0, 1 - u * u));
      if (y < BOT + 9 * e || y > BOT + 13 * e) return null;
      return 0.6 - u * 0.3 + (y > BOT + 12 * e ? -0.2 : 0);
    });
    arc(CX, BOT + 2, hw(BOT) - 1, 11, 0.05, Math.PI - 0.05, "#dcf0fc", 2);
    arc(CX, TOP, 52, 12.5, 0.02, Math.PI - 0.02, "#f8ffff", 3);
    arc(CX, TOP + 3, 52, 12.5, 0.2, Math.PI - 0.2, "#6c94c0");
    line(40, 72, 45, 126, "#ffffff", 4); line(48, 80, 49, 96, "#ffffff", 2);
    line(123, 74, 116, 124, "#bcdcf4", 2);
  }
  function ice(x, y, a, n) {
    const c = Math.cos(a), s = Math.sin(a), P = (p, q) => [x + (c * p - s * q) * n, y + (s * p + c * q) * n];
    {
      poly([P(-13, -6), P(-7, -12), P(9, -11), P(13, -4), P(12, 9), P(6, 12), P(-10, 10)], ICE, 4, 0.6);
      poly([P(-10, -6), P(-6, -10), P(8, -9), P(10, -4), P(-7, -2)], ICE, 1, 0.88);
      line(...P(10, -2), ...P(9, 7), "#88b8e8", 2); line(...P(-9, 8), ...P(5, 9), "#88b8e8"); line(...P(-9, -1), ...P(-8, 5), "#ffffff", 2);
    }
  }
  function berry(x, y, n) {
    {
      ball(x, y, 16, 15.4, BERRY);
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; poly([[x + 2, y - 11], [x + 2 + Math.cos(a - 0.3) * 4, y - 11 + Math.sin(a - 0.3) * 2.4], [x + 2 + Math.cos(a) * 7, y - 11 + Math.sin(a) * 4.4], [x + 2 + Math.cos(a + 0.3) * 4, y - 11 + Math.sin(a + 0.3) * 2.4]], "#6c70e4"); }
      ball(x + 2, y - 11, 3.4, 2.2, "#100a34");
      ball(x - 7, y - 5, 4, 2.8, "#d0dcff", -0.7); px(x - 9, y - 6, "#ffffff"); px(x - 8, y - 7, "#ffffff");
      arc(x, y, 12, 11.6, 0.35, 1.25, "#98a8fc");
    }
  }
  function scene(t) {
    stamp("back", glassBack, 0, 0, "#243460");
    drink(t);
    stamp("front", glassFront, 0, 0, null);
    part(() => { arc(CX, BOT, hw(BOT) + 1, 13.6, 0.02, Math.PI - 0.02, "#243460"); line(CX - 53, TOP, CX - hw(BOT) - 1, BOT, "#243460"); line(CX + 53, TOP, CX + hw(BOT) + 1, BOT, "#243460"); }, null);
    const bi = Math.round(wave(t, 48) * 2);
    stamp("iceL", () => ice(56, 53, -0.28, 1), 0, -bi, "#345c94", true); stamp("iceR", () => ice(108, 51, 0.34, 1), 0, bi, "#345c94", true);
    const bob = ph => Math.round(Math.abs(wave(t, 48, ph)) * 8);
    const y1 = 44 - bob(0), y2 = 40 - bob(Math.PI / 2);
    stamp("berryL", () => berry(69, 44, 1), 0, y1 - 44, "#08041c", true); stamp("berryR", () => berry(98, 40, 1), 0, y2 - 40, "#08041c", true);
    part(() => {
      const y = y1 - 12;
      poly([[79, y + 2], [83, y - 9], [92, y - 15], [103, y - 14], [97, y - 5], [88, y]], M(["#0c4424", "#1c7438", "#34a44c", "#68cc5c", "#b4f088"], TX.soft), 3, 0.6);
      line(80, y + 1, 100, y - 13, "#c4f4a0");
    }, "#06281c", true);
    for (const [x, y0, d] of [[118, 120, 0], [112, 96, 17], [52, 126, 31], [60, 100, 9]]) {
      const u = (t + d) % 48;
      if (u < 30) part(() => { ball(x, y0 - u * 0.6, 2, 2, "#ffffff"); }, "#8c70b4");
    }
    spark(136, 26, 10 * pulse(t, 6, 10, 13, 19), "#d0b0ff");
    spark(24, 34, 8 * pulse(t, 28, 32, 35, 41), "#d0b0ff");
    spark(142, 128, 6 * pulse(t, 38, 41, 43, 48), "#d0b0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return blueberry_milk_swirl_hi;
},
function(){
const japanese_suiban_stone_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const POT = M("#0d0a14 #1b1626 #2e2740 #4a4262 #7b7498 #b9b6d4", TX.gloss, 0.9);
  const SAND = M("#a9a08e #c9c2b0 #e3ddcd #f4f0e4 #ffffff", TX.clay);
  const ROCK = M("#121119 #211f2a #34323e #4c4a55 #6b696f #96938f", TX.stone);
  const MOSS = M("#16300f #2b501a #487324 #72992f #a9c648 #d6e878", (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.45);
  const CX = 82, CY = 108, RX = 66, RY = 29;
  const base = layer(() => {
    for (const x of [38, 126]) ell(x, 141, 11, 6, POT, { add: -0.1 });
    area(CX - 72, CY, CX + 72, CY + 43, POT, (x, y) => {
      const u = (x - CX) / 72;
      if (Math.abs(u) > 1) return null;
      const s = Math.sqrt(1 - u * u), top = CY + 2, bot = CY + 9 + 29 * s;
      if (y < top || y > bot) return null;
      let t = 0.56 - 0.5 * u * u - (y - top) / 90 + (u > -0.62 && u < -0.45 ? 0.28 : 0) + (u > 0.8 && u < 0.88 ? 0.2 : 0);
      if (y > bot - 3) t -= 0.18;
      return t;
    });
  });
  const rim = layer(() => {
    ell(CX, CY, 72, 34, POT, { add: 0.06 });
    ell(CX, CY + 1, RX + 1, RY + 1, POT, { add: -0.4 });
    for (let i = 0; i <= 60; i++) {
      const t = Math.PI * (1.08 + i / 60 * 0.5);
      put(Math.round(CX + Math.cos(t) * 69), Math.round(CY + Math.sin(t) * 31.5), C(i > 12 && i < 40 ? "#e8e6fa" : "#8a84a8"));
    }
  }, true);
  const sandMask = new Uint8Array(A);
  const sand = layer(() => {
    area(CX - RX, CY - RY + 2, CX + RX, CY + RY, SAND, (x, y) => {
      const u = (x - CX) / RX, v = (y - CY - 2) / (RY - 2);
      if (u * u + v * v > 1) return null;
      sandMask[y * N + x] = 1;
      const d1 = Math.hypot(x - 72, (y - 108) * 2.3), d2 = Math.hypot(x - 122, (y - 115) * 2.3);
      let w;
      if (d1 < 60) w = d1 / 8; else if (d2 < 30) w = d2 / 7; else w = (y + 3.2 * Math.sin(x * 0.11)) / 6;
      const p = w - Math.floor(w);
      let t = p < 0.22 ? 0.42 : p < 0.5 ? 0.92 : 0.72;
      if (v < -0.55) t -= (-0.55 - v) * 0.6;
      return t;
    });
  }, false);
  const stone = layer(() => {
    const body = [[42, 108], [45, 92], [53, 80], [56, 64], [62, 52], [65, 36], [72, 27], [78, 33], [82, 48], [89, 56], [92, 72], [101, 84], [106, 104], [98, 115], [76, 119], [54, 116]];
    poly(body, ROCK, { t: 0.62, gr: 0.3 });
    poly([[72, 29], [78, 34], [82, 49], [88, 57], [91, 72], [99, 85], [104, 104], [92, 112], [86, 92], [78, 80], [80, 62], [73, 48]], ROCK, { t: 0.36, gr: 0.2 });
    poly([[65, 38], [71, 29], [72, 46], [66, 58], [62, 53]], ROCK, { t: 0.86, gr: 0.1, bv: 1 });
    poly([[46, 92], [54, 81], [63, 84], [58, 98], [47, 104]], ROCK, { t: 0.74, gr: 0.14 });
    curve([[72, 46], [69, 62], [74, 74], [70, 90], [73, 104]], "#16141e", 1);
    curve([[73, 47], [70, 62], [75, 74], [71, 90]], "#77747c", 1);
    curve([[88, 72], [82, 82], [84, 96]], "#16141e", 1);
    curve([[57, 66], [63, 70], [66, 80]], "#1b1924", 1);
    curve([[55, 100], [62, 94], [64, 104]], "#1b1924", 1);
  });
  function tuft(list) {
    for (const p of list) ell(p[0], p[1], p[2], p[3], MOSS, { add: 0.02 });
  }
  const moss = layer(() => {
    tuft([[48, 110, 9, 6], [58, 115, 10, 5.5], [70, 117, 7, 4], [88, 113, 9, 5], [99, 110, 8, 6], [93, 116, 8, 4]]);
    tuft([[87, 58, 6, 3.5], [92, 63, 4, 4], [57, 66, 5, 2.6], [70, 30, 4, 2.4]]);
    for (let i = 0; i < 40; i++) {
      const x = 44 + (hash(i, 1) * 60 | 0), y = 107 + (hash(i, 2) * 10 | 0);
      if (x < 76 || x > 82) put(x, y, C(i % 3 ? "#bcd858" : "#eaf59a"));
    }
  });
  const pebble = layer(() => {
    ell(121, 115, 13, 8.5, ROCK, { add: 0.05 });
    ell(118, 109, 7, 3.6, MOSS);
    ell(110, 123, 4.5, 3, ROCK, { add: 0.1 });
    curve([[121, 112], [126, 116], [125, 121]], "#1b1924", 1);
  });
  function scene(f, a) {
    blit(base, 0, 0, false);
    blit(rim, 0, 0, false);
    blit(sand, 0, 0, false);
    const sweep = f * 4 - 22;
    for (let y = CY - RY; y <= CY + RY + 2; y++) {
      const x0 = sweep + Math.round((CY + RY - y) * 0.7);
      for (let i = 0; i < 13; i++) {
        const x = x0 + i, j = y * N + x;
        if (x > 0 && x < N && sandMask[j]) g[j] = mix(g[j], C("#fff0ac"), i > 3 && i < 9 ? 0.6 : 0.3);
      }
    }
    blit(stone);
    blit(moss);
    blit(pebble);
    twinkle(f, 6, 68, 36, "#cfe0ff", 6);
    twinkle(f, 30, 130, 100, "#ffe9a0", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_suiban_stone_hi;
},
function(){
const turmeric_dye_roots_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const BARK = M("#2c150e #512a15 #7a451c #a46a2a #c99442 #e8c06a", TX.clay);
  const FLESH = M("#8a3200 #c25400 #ec7d00 #ffa310 #ffc52e #ffe56a");
  const POWDER = M("#a85200 #d67a00 #f4a300 #ffc21a #ffdf48 #fff29a", TX.clay);
  const TWINE = M("#4a3418 #7d5c2c #ae8a48 #d8b974 #f4e0a8", (x, y) => ((x * 2 + y) % 5 === 0 ? -0.22 : 0.02));
  function root(pts, r0, r1) {
    const p = spline(pts, 6);
    tube(p, r0, r1, BARK);
    for (let i = 4; i < p.length - 2; i += 5) {
      const dx = p[i + 1][0] - p[i - 1][0], dy = p[i + 1][1] - p[i - 1][1], L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L, ny = dx / L, r = (r0 + (r1 - r0) * i / p.length) - 1;
      const bx = dx / L * 2.4, by = dy / L * 2.4;
      curve([[p[i][0] - nx * r, p[i][1] - ny * r], [p[i][0] + bx, p[i][1] + by], [p[i][0] + nx * r, p[i][1] + ny * r]], "#5a2f14", 1);
      curve([[p[i][0] - nx * r * 0.8 + 1, p[i][1] - ny * r * 0.8 + 1], [p[i][0] + bx + 1, p[i][1] + by + 1], [p[i][0] + nx * r * 0.5 + 1, p[i][1] + ny * r * 0.5 + 1]], "#dca850", 1);
    }
  }
  function cut(x, y, rx, ry, ang) {
    dyn(() => {
      ell(x, y, rx, ry, BARK, { a: ang, add: 0.1 });
      ell(x, y, rx - 2.2, ry - 2.2, FLESH, { a: ang, add: 0.14 });
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let i = 0; i < 48; i++) {
        const t = i / 48 * TAU, u = Math.cos(t) * (rx - 2) * 0.55, v = Math.sin(t) * (ry - 2) * 0.55;
        put(Math.round(x + u * ca - v * sa), Math.round(y + u * sa + v * ca), C("#c65400"));
      }
      for (let i = 0; i < 7; i++) {
        const t = i / 7 * TAU + 0.3, u = Math.cos(t), v = Math.sin(t);
        const p = (k) => [x + u * (rx - 2) * k * ca - v * (ry - 2) * k * sa, y + u * (rx - 2) * k * sa + v * (ry - 2) * k * ca];
        const s = p(0.2), e = p(0.44);
        seg(s[0], s[1], e[0], e[1], "#ffd848", 1);
      }
      oval(x - rx * 0.28, y - ry * 0.34, 2.6, 1.6, "#fff6b0");
    });
  }
  const bundle = layer(() => {
    dyn(() => { root([[62, 108], [54, 86], [42, 70], [34, 50], [32, 38]], 12, 8); root([[48, 78], [34, 76], [24, 66]], 7, 5); root([[38, 58], [46, 46], [48, 34]], 5.5, 4); });
    cut(31, 35, 9, 6, 0.25);
    dyn(() => { root([[96, 108], [104, 88], [118, 72], [124, 52], [122, 40]], 12.5, 8.5); root([[112, 78], [128, 80], [140, 70]], 7.5, 5); root([[120, 60], [110, 48], [108, 36]], 5.5, 4); });
    cut(138, 68, 7, 8, 0.7);
    dyn(() => { root([[80, 116], [78, 92], [70, 68], [72, 46], [66, 26]], 13.5, 8); root([[73, 58], [86, 46], [92, 30]], 8, 6); root([[72, 76], [58, 64], [58, 52]], 6, 4.5); });
    cut(92, 27, 8, 6.5, -0.5);
  }, false);
  const tie = layer(() => {
    for (let k = 0; k < 4; k++) tube(spline([[52, 86 + k * 5], [66, 91 + k * 5], [86, 92 + k * 5], [106, 84 + k * 5]]), 3, 3, TWINE);
    tube(spline([[84, 100], [92, 112], [88, 124]]), 2.4, 1.8, TWINE);
    tube(spline([[86, 100], [100, 108], [106, 120]]), 2.4, 1.8, TWINE);
    ell(84, 101, 6, 5, TWINE);
  });
  const heap = layer(() => {
    area(20, 102, 146, 148, POWDER, (x, y) => {
      const u = (x - 82) / 60;
      if (Math.abs(u) > 1) return null;
      const top = 144 - 30 * Math.pow(1 - u * u, 1.5) - noise(x * 0.2, 3) * 4, bot = 144 + 4 * Math.sqrt(1 - u * u);
      if (y < top || y > bot) return null;
      const ridge = noise(x * 0.09 + (y - top) * 0.04, (y - top) * 0.11);
      return 0.82 - u * 0.34 - (y - top) / 80 + (ridge - 0.5) * 0.45 + (y < top + 2 ? 0.14 : 0);
    });
  });
  const piece = layer(() => {
    root([[24, 134], [36, 140], [50, 138]], 8.5, 7);
    root([[34, 137], [34, 126], [40, 122]], 4.5, 3.5);
  });
  function scene(f, a) {
    blit(bundle);
    blit(tie);
    blit(heap);
    blit(piece);
    cut(51, 138, 5.5, 7.5, -0.1);
    cut(116, 133, 11, 8, 0.12);
    for (let i = 0; i < 26; i++) {
      const p = ((f / 48 + hash(i, 5)) % 1);
      const x = 22 + hash(i, 9) * 122 + Math.sin(p * TAU + i) * 5;
      const y = 134 - p * (40 + hash(i, 4) * 70);
      const big = Math.sin(p * Math.PI);
      if (i % 4 === 0) spark(x, y, 1 + big * 3, "#ffc21a");
      else if (big > 0.3) { rect(Math.round(x), Math.round(y), 2, 2, i % 2 ? "#ffc21a" : "#f09000"); put(Math.round(x), Math.round(y), C("#fff29a")); }
    }
    twinkle(f, 4, 40, 118, "#ffe27a", 5);
    twinkle(f, 26, 100, 122, "#ffe27a", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return turmeric_dye_roots_hi;
},
function(){
const marimbula_bass_box_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const WOOD = M("#3a170c #642a12 #914418 #bb6524 #dc8e3c #f4bb68", TX.grainH, 0.4);
  const SIDE = M("#2a0f0a #4a1c0e #6c2c13 #8c401a #ac5a27", TX.grainV);
  const TOP = M("#6a2e14 #99501e #c4772f #e4a04c #fbca7a #ffe6ac", TX.grainH);
  const DARK = M("#0a0408 #180a10 #2a121a #40201f", TX.plain);
  const STEEL = M("#3c4256 #636c84 #929cb4 #c2cbdc #e8eef8 #ffffff", TX.metalV, 1);
  const BRASS = M("#5a3a0c #94681a #c99a2c #efc851 #ffee9c", TX.metalH, 1);
  const RUB = M("#150e16 #2c222e #4a3e4c #6e6272", TX.plain);
  const body = layer(() => {
    for (const x of [30, 108, 130]) dyn(() => ell(x, x === 130 ? 139 : 145, 9, 6, RUB));
    dyn(() => poly([[122, 46], [146, 30], [146, 126], [122, 144]], SIDE, { t: 0.55 }));
    dyn(() => poly([[18, 46], [42, 30], [146, 30], [122, 46]], TOP, { t: 0.86, gr: 0.2 }));
    dyn(() => {
      poly([[18, 46], [122, 46], [122, 144], [18, 144]], WOOD, { t: 0.76, gr: 0.3, bv: 3 });
      for (const y of [72, 118]) { seg(19, y, 121, y, "#4a1c0c", 1); seg(19, y + 1, 121, y + 1, "#e9a452", 1); }
      for (const p of [[25, 53], [115, 53], [25, 137], [115, 137]]) { disc(p[0], p[1], 2.4, "#5a3a0c"); disc(p[0] - 0.5, p[1] - 0.5, 1.4, "#ffe28a"); }
    });
    ell(132, 92, 4, 9, DARK);
  }, false);
  const hole = layer(() => {
    ell(70, 101, 35, 35, BRASS, { add: -0.02 });
    ell(70, 101, 31, 31, WOOD, { add: 0.1 });
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * TAU;
      disc(70 + Math.cos(t) * 33, 101 + Math.sin(t) * 33, 0.8, i % 2 ? "#5a3a0c" : "#fff2b0");
    }
    area(43, 74, 97, 128, DARK, (x, y) => {
      const d = Math.hypot(x - 70, y - 101);
      if (d > 27) return null;
      return 0.1 + Math.max(0, (x - 70 + y - 101) / 54) * 0.8 + (d > 25 ? 0.2 : 0);
    });
  });
  const bridge = layer(() => {
    tube([[30, 66], [110, 66]], 6.5, 6.5, SIDE, 0.12);
    tube([[32, 77], [108, 77]], 3, 3, BRASS);
  });
  const caps = layer(() => {
    tube([[30, 64], [110, 64]], 2.8, 2.8, STEEL);
    for (const x of [32, 108]) { disc(x, 64, 3, "#5a3a0c"); disc(x - 0.5, 63.5, 1.8, "#ffe28a"); }
  });
  const LEN = [52, 58, 64, 62, 56, 50];
  function tongue(i, f) {
    const x = 39 + i * 12.4, since = (f - i * 8 + 48) % 48;
    const amp = since < 20 ? Math.pow(1 - since / 20, 1.3) : 0;
    const bend = Math.round(Math.cos(since * 2.2) * amp * 4);
    const end = 62 + LEN[i] + bend;
    dyn(() => {
      poly([[x - 4, 61], [x + 4, 61], [x + 4, end - 5], [x + 3, end - 1], [x, end + 1], [x - 3, end - 1], [x - 4, end - 5]], STEEL, { t: 0.82 + (since < 3 ? 0.16 : 0), gr: 0.36, bv: 1 });
      seg(x - 2, 80, x - 2, end - 6, "#ffffff", 1);
      seg(x + 2, 82, x + 2, end - 4, "#7d88a2", 1);
      seg(x - 3, end - 7, x + 3, end - 7, "#8a94ae", 1);
    });
  }
  function scene(f, a) {
    blit(body);
    blit(hole, 0, 0, false);
    for (let i = 0; i < 6; i++) tongue(i, f);
    blit(bridge);
    blit(caps);
    for (let i = 0; i < 6; i++) {
      const since = (f - i * 8 + 48) % 48, x = 39 + i * 12.4, y = 62 + LEN[i];
      if (since < 9) {
        const r = 6 + since * 1.6;
        for (let k = -6; k <= 6; k++) {
          const t = k / 9;
          const px = Math.round(x + Math.sin(t) * r), py = Math.round(y + 2 + Math.cos(t) * r * 0.8);
          rect(px, py, 2, 2, since < 4 ? "#fff6c0" : "#ffd45a");
        }
      }
      if (since < 8) spark(x, y - 2, 5 - since * 0.5, "#bfe0ff");
    }
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const x = Math.round(k ? 138 - Math.sin(p * 7) * 4 : 26 + Math.sin(p * 7) * 4), y = Math.round(34 - p * 18);
      dyn(() => { oval(x - 2, y + 9, 4, 3, "#ffd45a"); seg(x + 1, y + 9, x + 1, y - 3, "#ffd45a", 2); seg(x + 2, y - 3, x + 6, y + 1, "#ffd45a", 2); }, "#4a2410");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marimbula_bass_box_hi;
},
function(){
const umbrella_drip_sleeve_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const NAVY = M("#0b0f2c #141c4a #1f2d6c #2e448e #4664b0 #7894d0", TX.cloth);
  const DOT = M("#4a5890 #8a98c4 #c4cee8 #eef2ff #ffffff", TX.cloth);
  const PILE = M("#8a7a78 #b8a69c #ddcdbc #f4e8d6 #ffffff", (x, y) => (noise(x * 0.6, y * 0.6) - 0.5) * 0.5);
  const WOOD = M("#35150a #62290f #924618 #bd6c28 #e09a48 #ffd088", TX.grainV, 0.8);
  const STEEL = M("#3a4054 #666e86 #9aa4bc #ccd4e4 #ffffff", TX.metalV, 1);
  const STRAP = M("#0d1234 #1b2660 #2c3e86 #4a62ac #7c96d4", TX.cloth);
  const CX = 80;
  const half = y => 27 - (y - 46) * 0.085;
  const sleeve = layer(() => {
    area(CX - 30, 46, CX + 30, 150, (x, y) => {
      const u = (x - CX) / half(y);
      const sx = Math.asin(Math.max(-1, Math.min(1, u))) * half(y);
      const row = Math.round((y - 56) / 15), ox = (row & 1) * 9;
      const dx = sx - (Math.round((sx - ox) / 18) * 18 + ox), dy = y - (56 + row * 15);
      return dx * dx + dy * dy < 17 && y < 132 ? DOT : NAVY;
    }, (x, y) => {
      const u = (x - CX) / half(y);
      if (Math.abs(u) > 1) return null;
      const bot = 143 + 7 * Math.sqrt(1 - u * u);
      if (y > bot || y < 46 + 7 * Math.sqrt(1 - u * u)) return null;
      let t = 0.66 - 0.36 * (u + 0.35) * (u + 0.35) - 0.1 * u + (u > -0.58 && u < -0.42 ? 0.2 : 0) + (u > 0.86 ? 0.14 : 0);
      t += Math.sin((y + u * 14) * 0.17) * (y > 100 ? 0.05 : 0.02);
      return t;
    });
    for (let x = CX - 18; x <= CX + 18; x++) {
      const u = (x - CX) / half(138);
      const y = Math.round(135 + 7 * Math.sqrt(1 - u * u));
      put(x, y, C("#9fb4ee"));
      if (x % 3) put(x, y - 3, C("#8aa0dc"));
    }
  });
  const inner = layer(() => {
    ell(CX, 47, 28, 9, NAVY, { add: -0.32 });
    ell(CX, 46, 22, 6, M("#05061a #0e1030 #1a1c44"), { add: -0.1 });
  });
  const shaft = layer(() => {
    tube([[CX - 2, 46], [CX - 2, 27]], 3.4, 3.4, STEEL);
    tube(spline([[CX - 2, 34], [CX - 3, 22], [CX + 6, 13], [CX + 18, 14], [CX + 24, 23], [CX + 23, 31]], 8), 5.6, 5.6, WOOD);
    disc(CX + 23, 32, 4, "#f0c060"); disc(CX + 22, 31, 2, "#fff2b8");
    tube([[CX - 7, 36], [CX + 3, 36]], 2.6, 2.6, STEEL);
  });
  const pile = layer(() => {
    for (let i = 0; i <= 26; i++) {
      const t = i / 26 * Math.PI, x = CX - Math.cos(t) * 26, y = 47 + Math.sin(t) * 8.4;
      ell(x, y + (hash(i, 3) - 0.5) * 1.6, 4.4, 4.4, PILE, { add: 0.06 });
    }
  });
  const strap = layer(() => {
    tube(spline([[CX + 23, 52], [CX + 38, 46], [CX + 45, 58], [CX + 41, 76], [CX + 26, 82]], 8), 3.8, 3.8, STRAP);
    ell(CX + 23, 53, 4.6, 4.6, STEEL);
    ell(CX + 25, 82, 4.6, 4.6, STEEL);
  });
  const DROP = [[-17, 62, 0], [13, 74, 10], [-7, 92, 20], [18, 104, 29], [-14, 114, 38], [6, 56, 43], [1, 122, 15], [-20, 86, 33]];
  function scene(f, a) {
    blit(inner);
    blit(shaft);
    blit(sleeve);
    blit(pile);
    blit(strap);
    for (let i = 0; i < DROP.length; i++) {
      const d = DROP[i], t = (f - d[2] + 48) % 48;
      const x = CX + d[0];
      if (t < 26) {
        const grow = Math.min(1, 0.55 + t / 20), fall = t < 14 ? 0 : (t - 14) * (t - 14) * 0.16;
        const y = d[1] + fall, r = 3.6 * grow;
        if (fall > 2) seg(x, y - Math.min(12, fall), x, y - r, "#8fc4ff", 1);
        dyn(() => {
          oval(x, y, r, r * 1.2, "#6fb4f4");
          oval(x, y + r * 0.35, r * 0.7, r * 0.6, "#c4e8ff");
          disc(x - r * 0.35, y - r * 0.45, 1.1, "#ffffff");
        }, "#0c2050", false);
      } else if (t < 34) {
        spark(x, d[1] + 23, 6 - Math.abs(t - 29), "#bfe6ff");
      }
    }
    twinkle(f, 12, CX - 14, 76, "#d8ecff", 5);
    twinkle(f, 34, CX + 18, 19, "#ffe9a0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return umbrella_drip_sleeve_hi;
},
function(){
const fx_volcanic_ash_plume_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  // 煙の塊は大きさ違いを先に焼き込み、下からの照り返しで3段階の色味を持たせる
  const ASH = M("#110e16 #1f1b26 #312c39 #48424f #655e6a #8a828a #b0a8ac", TX.none);
  const GLOW = M("#2a1016 #521a18 #8c2c16 #c84a12 #f47a1c #ffb23c", TX.none);
  const HOT = M("#7a1808 #c23408 #f46a0c #ffa418 #ffd23c #fff2a0", TX.none);
  const ROCK = M("#100c12 #221a22 #3a2c32 #574246 #7a5e5c", TX.stone);
  const RAD = [8, 11, 14, 17, 20, 23, 26, 29];
  function cloud(R, seed, heat) {
    return layer(() => {
      const lobes = [];
      for (let i = 0; i < 8; i++) {
        const t = i / 8 * TAU + hash(i, seed) * 0.6, r = R * (0.3 + hash(seed, i) * 0.18);
        lobes.push([82 + Math.cos(t) * (R - r), 82 + Math.sin(t) * (R - r), r]);
      }
      lobes.push([82, 82, R * 0.72]);
      lobes.sort((p, q) => p[1] - q[1]);
      lobes.push([82 - R * 0.22, 82 - R * 0.26, R * 0.5]);
      for (const l of lobes) {
        const cx = l[0], cy = l[1], r = l[2];
        for (let y = Math.floor(cy - r); y <= cy + r; y++) {
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const nx = (x - cx) / r, ny = (y - cy) / r, d = nx * nx + ny * ny;
            if (d > 1) continue;
            const nz = Math.sqrt(1 - d);
            const under = (y - 82) / R * 0.7 + ny * 0.5 + (noise(x * 0.18, y * 0.18 + seed) - 0.5) * 0.9;
            let m = ASH, t = 0.16 + 0.72 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) - ((y - 82) / R) * 0.12;
            t += (noise(x * 0.24 + seed, y * 0.24) - 0.5) * 0.24;
            if (heat && under > (heat > 1 ? 0.3 : 0.66)) { m = GLOW; t = 0.2 + (under - (heat > 1 ? 0.3 : 0.66)) * 0.9; }
            put(x, y, shade(m, t, x, y));
          }
        }
      }
    }, "#0c0810");
  }
  const sprites = [0, 1, 2].map(h => RAD.map((r, i) => cloud(r, i * 7 + h, h)));
  const vent = layer(() => {
    poly([[38, 151], [50, 138], [60, 132], [68, 136], [76, 131], [90, 135], [98, 130], [108, 138], [122, 151], [104, 155], [62, 155]], ROCK, { t: 0.66, gr: 0.26, bv: 2 });
    poly([[60, 134], [70, 138], [80, 133], [92, 137], [99, 133], [94, 142], [68, 143]], HOT, { t: 0.82, gr: 0.3, bv: 0 });
    for (const c of [[[52, 141], [58, 146], [55, 152]], [[108, 141], [102, 147], [106, 153]], [[80, 144], [84, 149], [79, 154]]]) {
      curve(c, "#e8540c", 2); curve(c, "#ffc234", 1);
    }
  });
  const lip = layer(() => {
    poly([[52, 147], [58, 137], [68, 144], [62, 153]], ROCK, { t: 0.6 });
    poly([[96, 144], [106, 137], [112, 149], [100, 154]], ROCK, { t: 0.55 });
    poly([[70, 149], [80, 143], [92, 148], [88, 155], [74, 155]], ROCK, { t: 0.62 });
  });
  const COUNT = 12;
  function scene(f, a) {
    blit(vent);
    const list = [];
    for (let i = 0; i < COUNT; i++) list.push([(f / 48 + i / COUNT) % 1, i]);
    list.sort((p, q) => q[0] - p[0]);
    for (const it of list) {
      const p = it[0], i = it[1];
      const rise = 1 - Math.pow(1 - p, 1.45);
      let size = p < 0.55 ? p / 0.55 * 7 : 7 - (p > 0.82 ? (p - 0.82) / 0.18 * 7 : 0);
      size = Math.max(0, Math.min(7, Math.round(size)));
      const side = (i % 3 - 1) * 1.0 + (hash(i, 2) - 0.5);
      const x = Math.round(80 + side * 26 * Math.pow(p, 0.8) + Math.sin(p * 5 + i * 2.1) * 6);
      const y = Math.round(130 - rise * 93);
      const heat = p < 0.2 ? 2 : p < 0.5 ? 1 : 0;
      blit(sprites[heat][size], x - 82, y - 82, false);
    }
    blit(lip);
    for (let i = 0; i < 40; i++) {
      const p = (f / 48 * (i % 3 === 0 ? 2 : 1) + hash(i, 21)) % 1;
      const spread = (hash(i, 8) - 0.5) * 2;
      const x = Math.round(80 + spread * (12 + p * 56) + Math.sin(p * 11 + i) * 5);
      const y = Math.round(134 - p * (70 + hash(i, 13) * 52));
      if (p > 0.92) continue;
      const hot = p < 0.45 ? "#ffd23c" : p < 0.7 ? "#ff8a1c" : "#e2400c";
      rect(x, y, 2, 2, hot);
      if (i % 4 === 0 && p < 0.7) spark(x, y, 3, "#ff8a1c");
      else if (p < 0.5) { put(x, y, C("#fff6c0")); put(x, y + 2, C("#e2500c")); put(x, y + 3, C("#8c2410")); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_volcanic_ash_plume_hi;
}
]);
