window.pixelBatch("7801-hi",[
function(){
const foursquare_court_bounce_hi = (() => {
  // 四分割のマスで跳ねる四角ドッジ盤　12fps・48コマ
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

  const PAD = [
    M(["#8a1830", "#b8263a", "#e0443e", "#f4685a", "#ffa088"], TX.grain),
    M(["#153a70", "#20569c", "#2f7ad0", "#4c9ce8", "#94ccff"], TX.grain),
    M(["#8e5c10", "#c08a14", "#eeb828", "#ffd44c", "#fff0a0"], TX.grain),
    M(["#14522e", "#1f7640", "#33a455", "#54c466", "#a4ea94"], TX.grain)
  ];
  const SLAB = M(["#2e2446", "#463a60", "#655680", "#8a7aa4", "#b4a6c8"], TX.rock);
  const LINE = M(["#a8a0b4", "#d8d0d8", "#f6f2ea", "#ffffff"], TX.felt);
  const RUB = M(["#54081c", "#8a1028", "#c01c30", "#e43438", "#ff6450", "#ffa088"], TX.grain, 1);
  const CY = 68, CH = 68;
  const half = v => 48 + v * 22;
  const at = (u, v) => [82 + (u - 0.5) * 2 * half(v), CY + v * CH];
  const SPOT = [at(0.25, 0.27), at(0.75, 0.27), at(0.75, 0.74), at(0.25, 0.74)];
  function court(lit) {
    stamp("slab", () => {
      poly([[12, 136], [152, 136], [150, 148], [146, 151], [18, 151], [14, 148]], SLAB, 4, 0.36);
      for (let x = 24; x < 146; x += 20) { line(x, 139, x - 1, 149, "#463a60"); line(x + 1, 139, x, 149, "#8a7aa4"); }
      line(14, 137, 150, 137, "#b4a6c8");
    }, 0, 0, "#1c1230");
    stamp("top" + lit, () => {
      for (let y = CY; y <= CY + CH; y++) {
        const v = (y - CY) / CH, hw = half(v);
        for (let x = Math.ceil(82 - hw); x <= 82 + hw; x++) {
          const u = (x - 82) / (2 * hw) + 0.5;
          const du = Math.abs(u - 0.5) * 2 * hw, dv = Math.abs(v - 0.5) * CH;
          const edge = Math.min((0.5 - Math.abs(u - 0.5)) * 2 * hw, v * CH, (1 - v) * CH);
          if (du < 2.2 || dv < 1.8 || edge < 3.5) { put(x, y, tone(LINE, 0.78 - v * 0.14 - (edge < 1.2 ? 0.3 : 0), x, y)); continue; }
          const q = v < 0.5 ? (u < 0.5 ? 0 : 1) : (u < 0.5 ? 3 : 2);
          let t = 0.66 - v * 0.18 - (u - 0.5) * 0.14 + (q === lit ? 0.2 : 0);
          if (edge < 5.5 || du < 4 || dv < 3.4) t += (v < 0.5 ? dv < 3.4 : edge < 5.5) ? -0.2 : 0.08;
          if (Math.abs((u * 2 + v * 1.3) % 1 - 0.5) < 0.035) t += 0.09;
          put(x, y, tone(PAD[q], t, x, y));
        }
      }
    }, 0, 0, "#241030");
  }
  function scene(t) {
    const hop = Math.floor(t / 12), u = (t % 12) / 12;
    court(u < 0.3 ? hop : -1);
    const a = SPOT[hop], b = SPOT[(hop + 1) % 4];
    const x = a[0] + (b[0] - a[0]) * u, gy = a[1] + (b[1] - a[1]) * u;
    const h = Math.sin(u * Math.PI) * 34;
    const sq = t % 12 === 0 ? 5 : (t % 12 === 1 || t % 12 === 11) ? 2 : 0;
    const rx = 21 + sq, ry = 21 - sq, cy = Math.max(gy - 17 - h + sq, 34);
    part(() => ball(x, gy + 1, 19 - h * 0.22, 6 - h * 0.08, "#4a1c48"), null);
    part(() => {
      ball(x, cy, rx, ry, RUB);
      arc(x + 4, cy, rx * 0.6, ry - 2, -1.25, 1.25, "#8a1028", 2);
      arc(x + 2, cy, rx * 0.6, ry - 3, -1.1, 1.1, "#ff6450");
      arc(x - 6, cy - 2, rx * 0.5, ry - 4, 1.9, 4.3, "#8a1028");
      ball(x - rx * 0.42, cy - ry * 0.46, 5, 3.2, "#ffd8c8", -0.6);
      ball(x - rx * 0.46, cy - ry * 0.5, 2.4, 1.6, "#ffffff", -0.6);
      px(x - rx * 0.62, cy - ry * 0.18, "#ffd8c8");
    }, "#3a0618");
    if (u < 0.34) {
      const d = 24 + u * 34;
      for (const s of [-1, 1]) {
        part(() => { line(x + s * d, gy + 3, x + s * (d + 6), gy - 1, "#ffffff", 2); line(x + s * (d - 3), gy - 5, x + s * (d + 1), gy - 11, "#ffffff", 2); }, "#4a3470");
      }
    }
    spark(146, 62, 8 * pulse(t, 14, 18, 21, 28));
    spark(20, 70, 6 * pulse(t, 36, 39, 42, 47));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return foursquare_court_bounce_hi;
},
function(){
const smart_water_leak_sensor_hi = (() => {
  // 水滴を検知して光る丸い漏水アラーム　12fps・48コマ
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

  const SHELL = M(["#6a7098", "#9ca4c4", "#c8d0e4", "#e4eaf6", "#f6f9ff", "#ffffff"], TX.soft, 0.7);
  const SIDE = M(["#545a80", "#7c84a8", "#a8b0cc", "#d0d8ec", "#f0f4ff"], TX.brush, 0.5);
  const GOLD = M(["#7a4a10", "#b47c1c", "#e8b838", "#ffe478", "#fff8c8"], TX.brush, 1);
  const WATER = M(["#10286c", "#1a48a8", "#2474dc", "#38a4f4", "#70d0ff", "#c8f4ff"], TX.none, 1);
  const RING = ["#d8f4ff", "#8cdcff", "#4cb8f4", "#2c8cd8", "#2868b4"];
  const CX = 82, CY = 96;
  function body() {
    for (const x of [50, 82, 114]) {
      const y = x === 82 ? 142 : 134;
      cap(x, y - 6, x, y + 4, 5, 5, GOLD);
      line(x - 3, y + 1, x + 3, y + 1, "#7a4a10");
    }
    ball(CX, CY + 20, 52, 27, SIDE);
    area(CX - 52, CY, CX + 52, CY + 20, SIDE, (x, y) => {
      const u = (x - CX) / 52;
      if (Math.abs(u) > 1) return null;
      return 0.62 - u * 0.3 - u * u * 0.34 + (Math.abs(u + 0.55) < 0.06 ? 0.22 : 0);
    });
    arc(CX, CY + 13, 52, 27, 0.06, Math.PI - 0.06, "#7c84a8", 2);
    arc(CX, CY + 15, 52, 27, 0.1, Math.PI - 0.1, "#f0f4ff");
    for (let i = -4; i <= 4; i++) {
      const x = CX + i * 6, y = CY + 27 * Math.sqrt(1 - (i * 6 / 52) ** 2) + 3;
      line(x, y, x, y + 4, "#545a80", 2);
      line(x + 2, y, x + 2, y + 4, "#e4eaf6");
    }
    ball(CX, CY, 52, 28, SHELL);
    area(CX - 40, CY - 22, CX + 40, CY + 22, SHELL, (x, y) => {
      const u = (x - CX) / 39, v = (y - CY) / 21, d = u * u + v * v;
      return d > 1 ? null : 0.66 - u * 0.13 - v * 0.16;
    });
    arc(CX, CY, 40, 22, Math.PI * 0.95, Math.PI * 1.95, "#8c94b8", 2);
    arc(CX, CY, 40, 22, -0.05 * Math.PI, Math.PI * 0.95, "#ffffff", 2);
    arc(CX, CY, 47, 25, Math.PI * 1.08, Math.PI * 1.42, "#ffffff", 2);
    for (let i = 0; i < 5; i++) ball(CX - 14 + i * 7, CY + 16 - Math.abs(i - 2) * 1.4, 1.6, 1.2, "#6a7098");
    ball(CX, CY + 2, 19, 10, "#8c94b8");
    ball(CX, CY + 1, 17, 8.5, "#545a80");
  }
  function scene(t) {
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 12) % 24) / 24;
      const rx = 54 + u * 17, ry = 34 + u * 14, c = RING[Math.floor(u * 5)];
      part(() => arc(CX, CY + 14, rx, ry, 0, TAU, c, u < 0.4 ? 4 : u < 0.72 ? 3 : 2), "#1c3c70");
    }
    stamp("body", body, 0, 0, "#262046", true);
    const on = 0.5 + 0.5 * wave(t, 24);
    part(() => ball(CX, CY + 1, 15, 7, on > 0.55 ? "#8cdcff" : "#2c8cd8"), null);
    const bob = Math.round(wave(t, 24, 1) * 2);
    const tip = 36 + bob, cy = 76 + bob;
    part(() => {
      poly([[CX, tip], [CX + 7, tip + 12], [CX + 14, tip + 25], [CX + 18, cy - 2], [CX, cy + 4], [CX - 18, cy - 2], [CX - 14, tip + 25], [CX - 7, tip + 12]], WATER, 7, 0.48 + on * 0.14);
      ball(CX, cy, 18.5, 17, WATER);
      arc(CX + 1, cy, 13, 12, 0.15, 1.6, "#70d0ff", 2);
      ball(CX - 8, cy - 6, 3.4, 6, "#e4fbff", 0.5);
      ball(CX - 9, cy - 8, 1.8, 3, "#ffffff", 0.5);
      px(CX - 5, tip + 16, "#e4fbff"); px(CX - 4, tip + 14, "#e4fbff"); px(CX - 3, tip + 11, "#e4fbff");
      px(CX - 10, cy + 6, "#ffffff"); px(CX - 9, cy + 7, "#ffffff");
    }, "#0c1c4c");
    const f = (t % 24) / 24;
    if (f < 0.66) {
      const d = 26 + f * 16, c = f < 0.33 ? "#38a4f4" : "#70d0ff";
      part(() => { arc(CX, cy - 10, d, d * 0.82, -0.62, 0.08, c, 3); arc(CX, cy - 10, d, d * 0.82, Math.PI - 0.08, Math.PI + 0.62, c, 3); }, "#1c3c70");
    }
    part(() => ball(121, 101, 4, 2.6, (t % 12) < 6 ? "#ff5448" : "#8c2438"), "#262046");
    if (t % 12 < 6) px(120, 100, "#ffd0c8");
    spark(126, 36, 8 * pulse(t, 6, 10, 13, 19), "#8cdcff");
    spark(36, 48, 6 * pulse(t, 28, 32, 35, 41), "#8cdcff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return smart_water_leak_sensor_hi;
},
function(){
const brass_pen_nib_holder_hi = (() => {
  // 斜め軸が美しいカリグラフィーペン軸　12fps・48コマ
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

  const EBONY = M(["#0e0812", "#1c1220", "#302036", "#4c3854", "#7c6488", "#c0a8cc"], TX.wood, 1.2);
  const BRASS = M(["#4c2a08", "#86520e", "#c08418", "#eeb830", "#ffe070", "#fff6c4"], TX.brush, 1);
  const NIB = M(["#6a3c0a", "#a86e14", "#dca428", "#ffd24c", "#ffec98", "#fffce0"], TX.soft, 1.2);
  const INK = M(["#141040", "#201c68", "#343a9c", "#5864c8"], TX.none);
  function scene(t) {
    const ang = -Math.PI * 0.75 + wave(t, 48) * 0.065;
    const dx = Math.cos(ang), dy = Math.sin(ang), ox = 136, oy = 134;
    const P = (u, v) => [ox + (dx * u - dy * v) * 0.93, oy + (dy * u + dx * v) * 0.93];
    const quad = (pts, m, bevel, base) => poly(pts.map(q => P(q[0], q[1])), m, bevel, base);
    const rod = (u0, u1, r0, r1, m) => cap(...P(u0, 0), ...P(u1, 0), r0, r1, m);
    // 書き終えた飾り線
    const ink = ((t + 40) % 48) / 40;
    part(() => {
      const pts = spline([[20, 128], [34, 139], [52, 142], [62, 134], [54, 128], [47, 136], [60, 145], [82, 142], [96, 135]], 10);
      const n = Math.min(pts.length - 1, Math.floor(ink * pts.length));
      for (let i = 1; i <= n; i++) {
        const w = Math.max(1, Math.round(1.4 + Math.sin(i / 7) * 1.6));
        line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "#343a9c", w);
      }
      if (n > 0) ball(pts[n][0], pts[n][1], 3, 2.4, INK);
    }, "#141040");
    // 黒檀の軸
    part(() => {
      rod(2, 28, 4, 8, EBONY);
      rod(28, 82, 8, 7, EBONY);
      curve([P(8, -2), P(30, -4.5), P(55, -4), P(80, -3.5)], "#c0a8cc");
      curve([P(14, 3), P(36, 4), P(52, 2), P(76, 4)], "#4c3854");
      ball(...P(2, 0), 4.5, 4.5, BRASS);
    }, "#08040c", true);
    part(() => {
      rod(79, 96, 8.5, 8, BRASS);
      for (const u of [81, 84, 93]) { line(...P(u, -8), ...P(u, 8), "#86520e"); line(...P(u + 1.4, -7), ...P(u + 1.4, 3), "#fff6c4"); }
    }, "#2c1604", true);
    // 斜めに張り出すフランジ
    part(() => {
      quad([[92, 3], [101, 2], [112, 17], [113, 26], [104, 27], [101, 18], [95, 10]], BRASS, 3, 0.52);
      ball(...P(108, 22), 2.6, 2.6, "#4c2a08");
      px(...P(107, 21), "#ffe070");
    }, "#2c1604", true);
    // 金のペン先
    part(() => {
      quad([[100, 14], [112, 9], [126, 9], [142, 16], [162, 26], [146, 29], [130, 33], [113, 32], [101, 28]], NIB, 6, 0.6);
      line(...P(128, 22), ...P(160, 26), "#6a3c0a", 1);
      line(...P(128, 21), ...P(155, 24), "#fffce0");
      ball(...P(124, 21), 3.4, 3.4, "#4c2a08");
      px(...P(123, 20), "#ffd24c");
      curve([P(104, 16), P(114, 13), P(124, 12), P(138, 17)], "#fffce0");
      curve([P(104, 26), P(116, 29), P(130, 29)], "#a86e14");
      curve([P(107, 18), P(112, 22), P(108, 26)], "#86520e");
    }, "#2c1604", true);
    part(() => rod(98, 110, 0, 0, "#86520e"), null);
    part(() => quad([[99, 13], [106, 12], [107, 29], [99, 28]], BRASS, 2, 0.5), "#2c1604", true);
    part(() => ball(...P(162, 26), 2.6, 2.6, INK), "#08041c");
    // 金の輝きが刃先へ走る
    const k = (t % 24) / 18;
    if (k <= 1) {
      const u = 104 + k * 52, v = 17 + k * 8;
      part(() => { line(...P(u, v - 5), ...P(u - 3, v + 4), "#ffffff", 2); px(...P(u - 6, v), "#fffce0"); }, null);
    }
    spark(...P(150, 17), 11 * pulse(t, 14, 18, 21, 27));
    spark(...P(88, -12), 7 * pulse(t, 26, 30, 33, 39));
    spark(78, 34, 6 * pulse(t, 38, 41, 43, 48));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_pen_nib_holder_hi;
},
function(){
const rolling_library_ladder_hi = (() => {
  // レールを滑る真鍮フック付きの書棚梯子　12fps・48コマ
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

  const OAK = M(["#35160c", "#5a2a14", "#86461e", "#ad662a", "#d18c3c", "#f0b862"], TX.woodV, 0.6);
  const STEP = M(["#3c1a0e", "#663016", "#955022", "#be7430", "#e09c46", "#fcc872"], TX.wood, 0.6);
  const BRASS = M(["#4c2c08", "#84540e", "#be881a", "#eab82e", "#ffe06c", "#fff8c8"], TX.brush, 1);
  const RUBBER = M(["#120e1c", "#241e32", "#3c344e", "#5e5474", "#948aac"], TX.felt, 0.6);
  const rail = () => {
    cap(20, 34, 144, 34, 4.6, 4.6, BRASS);
    for (const x of [20, 144]) {
      rr(x - 5, 22, 10, 24, 3, BRASS, 3, 0.5);
      ball(x, 27, 2.2, 2.2, "#4c2c08"); px(x - 1, 26, "#fff8c8");
      ball(x, 41, 2.2, 2.2, "#4c2c08"); px(x - 1, 40, "#fff8c8");
    }
  };
  const C = 82;
  const L = y => C - 22 - (y - 34) * 0.1, R = y => C + 22 + (y - 34) * 0.1;
  function steps() {
    for (let i = 0; i < 6; i++) {
      const y = 52 + i * 15;
      poly([[L(y), y], [R(y), y], [R(y + 3) + 1, y + 3], [L(y + 3) - 1, y + 3]], STEP, 1, 0.82);
      poly([[L(y) - 1, y + 4], [R(y) + 1, y + 4], [R(y + 7), y + 7], [L(y + 7), y + 7]], STEP, 1, 0.46);
      line(L(y) + 4, y + 8, R(y) - 4, y + 8, "#35160c");
      for (let x = C - 14; x <= C + 14; x += 4) px(x, y + 1, "#663016");
    }
  }
  function side(F, lit) {
    poly([[F(32) - 5, 32], [F(32) + 5, 32], [F(140) + 5, 140], [F(140) - 5, 140]], OAK, 3, lit);
    line(F(36) - 2, 36, F(136) - 2, 136, "#f0b862");
    line(F(36) + 3, 36, F(136) + 3, 136, "#5a2a14");
    for (let i = 0; i < 6; i++) {
      const y = 55 + i * 15;
      ball(F(y), y, 2.2, 2.2, BRASS);
    }
  }
  function hook(F) {
    const x = F(34);
    arc(x, 33, 9, 12, Math.PI * 1.0, Math.PI * 2.04, "#eab82e", 4);
    arc(x, 33, 9, 12, Math.PI * 1.05, Math.PI * 1.7, "#fff8c8");
    cap(x + 9, 34, x + 9, 41, 2, 2.6, BRASS);
    cap(x - 8, 33, x - 3, 56, 2.6, 2.6, BRASS);
    rr(x - 7, 52, 11, 8, 2, BRASS, 2, 0.55);
    px(x - 4, 55, "#4c2c08"); px(x + 1, 55, "#4c2c08");
  }
  function foot(F, off) {
    const x = F(140);
    rr(x - 8, 134, 16, 9, 2, BRASS, 3, 0.55);
    ball(x, 146, 9.5, 9.5, RUBBER);
    ball(x, 146, 5, 5, BRASS);
    const a = off / 9.5;
    for (let i = 0; i < 3; i++) {
      const b = a + i * TAU / 3;
      line(x, 146, x + Math.cos(b) * 4, 146 + Math.sin(b) * 4, "#4c2c08");
    }
    ball(x, 146, 1.6, 1.6, "#fff8c8");
  }
  function scene(t) {
    const off = Math.round(wave(t, 48) * 15);
    stamp("rail", rail, 0, 0, "#2a1604");
    stamp("steps", steps, off, 0, "#2a1008", true);
    stamp("sideL", () => side(L, 0.62), off, 0, "#2a1008", true);
    stamp("sideR", () => side(R, 0.5), off, 0, "#2a1008", true);
    stamp("hookL", () => hook(L), off, 0, "#2a1604", true);
    stamp("hookR", () => hook(R), off, 0, "#2a1604", true);
    part(() => foot(L, off), "#12081c", true);
    part(() => foot(R, off), "#12081c", true);
    const v = Math.cos(t / 48 * TAU);
    if (Math.abs(v) > 0.55) {
      const d = v > 0 ? -1 : 1, e = (d < 0 ? L(100) : R(100)) + off;
      for (let i = 0; i < 3; i++) {
        const len = Math.round(Math.abs(v) * 14) - (i % 2) * 4;
        part(() => line(e + d * 11, 76 + i * 22, e + d * (11 + len), 76 + i * 22, "#d8d0ee", 2), "#4a3c6c");
      }
    }
    const g = (t % 24) / 24;
    part(() => line(24 + g * 110, 31, 30 + g * 110, 31, "#fffce8", 2), null);
    spark(C + off - 34, 20, 7 * pulse(t, 8, 12, 15, 21));
    spark(C + off + 34, 74, 6 * pulse(t, 30, 34, 37, 43));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rolling_library_ladder_hi;
},
function(){
const marine_epirb_beacon_hi = (() => {
  // 海上で赤灯を点滅させる黄色い救難発信機　12fps・48コマ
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

  const YEL = M(["#7c3c06", "#b4660a", "#e4940e", "#ffbc1c", "#ffdc40", "#fff8a0"], TX.grain, 1);
  const DARK = M(["#120e1e", "#242036", "#3c3654", "#605878", "#948cac"], TX.soft, 0.8);
  const WHITE = M(["#6c7498", "#a4acc8", "#d4dcec", "#f4f7ff", "#ffffff"], TX.soft, 0.8);
  const GLASS = M(["#46628c", "#6c90bc", "#9cc0e4", "#cce6fc", "#f4fcff"], TX.none, 1.4);
  const REDG = M(["#6c0c20", "#b01c2c", "#ec3c38", "#ff7c60", "#ffd8c4"], TX.none, 1.4);
  const SEA = M(["#0c2458", "#14408c", "#1c64b4", "#2c90d4", "#68c4ee", "#d4f6ff"], TX.soft);
  const CX = 72;
  function body() {
    cap(CX, 82, CX, 122, 24, 25, YEL);
    rr(CX - 27, 74, 54, 14, 6, YEL, 5, 0.6);
    line(CX - 25, 87, CX + 25, 87, "#b4660a"); line(CX - 25, 89, CX + 25, 89, "#fff8a0");
    rr(CX - 26, 105, 52, 17, 3, DARK, 3, 0.45);
    for (let x = -21; x <= 14; x += 13) poly([[CX + x + 5, 107], [CX + x + 11, 107], [CX + x + 5, 119], [CX + x - 1, 119]], WHITE, 1, 0.76);
    rr(CX - 9, 91, 20, 12, 2, REDG, 2, 0.55);
    rect(CX - 1, 93, 3, 8, "#ffffff"); rect(CX - 4, 96, 9, 2, "#ffffff");
    for (const x of [-19, 19]) { ball(CX + x, 96, 2.6, 2.6, DARK); px(CX + x - 1, 95, "#d4dcec"); }
    line(CX - 18, 90, CX - 19, 104, "#fff8a0", 3);
    curve([[CX + 20, 124], [CX + 30, 132], [CX + 24, 142], [CX + 8, 140]], "#e4940e", 2);
    rr(CX - 18, 63, 36, 12, 3, DARK, 3, 0.55);
    for (let x = -13; x <= 13; x += 5) { line(CX + x, 66, CX + x, 72, "#120e1e"); line(CX + x + 1, 66, CX + x + 1, 72, "#948cac"); }
  }
  function scene(t) {
    const bob = Math.round(wave(t, 24) * 2);
    const flash = (t % 12) < 6, red = (t % 24) < 12;
    if (flash) {
      const u = (t % 12) / 6, c = red ? ["#ff6a5a", "#d82c48"] : ["#e4f0ff", "#7ca4ec"];
      for (let k = 0; k < 2; k++) {
        const r = 28 + u * 9 + k * 13;
        part(() => { arc(CX, 48 + bob, r, r * 0.82, Math.PI - 0.55, Math.PI + 0.6, c[k], 3 - k); arc(CX, 48 + bob, r, r * 0.82, -0.6, 0.3, c[k], 3 - k); }, "#3a1c58");
      }
    }
    part(() => {
      cap(100, 78 + bob, 112, 68 + bob, 4, 4, DARK);
      cap(111, 68 + bob, 119, 20 + bob, 2.4, 1.6, WHITE);
      for (let y = 58; y > 24; y -= 12) line(109 + (68 - y) * 0.167, y + bob, 114 + (68 - y) * 0.167, y + 1 + bob, "#6c7498", 2);
      ball(119, 18 + bob, 4.6, 4.6, REDG);
      px(117, 16 + bob, "#ffffff");
    }, "#241c3c");
    stamp("body", body, 0, bob, "#3a1c08", true);
    part(() => {
      const m = flash && red ? REDG : GLASS;
      ball(CX, 52 + bob, 14, 14, m);
      rr(CX - 14, 52 + bob, 29, 11, 2, m, 3, 0.56);
      for (const y of [56, 60]) { line(CX - 12, y + bob, CX + 12, y + bob, flash && red ? "#ff7c60" : "#9cc0e4"); }
      ball(CX, 52 + bob, 6, 8, flash ? (red ? "#ffd8c4" : "#ffffff") : "#8a2038");
      ball(CX, 52 + bob, 2.6, 4, flash ? "#ffffff" : "#b84050");
      arc(CX, 52 + bob, 11, 11, 3.4, 4.5, "#ffffff", 2);
      rr(CX - 15, 61 + bob, 31, 4, 1, WHITE, 1, 0.7);
    }, "#1c1c48", true);
    if (flash) spark(CX, 50 + bob, red ? 13 : 18, red ? "#ff9a7a" : "#b8d4ff");
    part(() => {
      const ph = t / 24 * TAU;
      for (let x = 12; x <= 152; x++) {
        const y = Math.round(128 + Math.sin(x / 11 + ph) * 3.6 + Math.sin(x / 5.5 - ph) * 1.2);
        const bottom = 151 - Math.round(Math.pow(Math.abs(x - 82) / 70, 4) * 12);
        for (let j = y; j <= bottom; j++) {
          const d = j - y;
          let v = d < 2 ? 1 : d < 5 ? 0.72 : 0.56 - (d - 5) * 0.025;
          if (d > 4 && Math.abs(Math.sin((x + t * (j > 142 ? -1 : 1) * 1.0) / 24 * TAU / 1 + j * 1.3)) > 0.95 && j % 5 < 2) v += 0.24;
          put(x, j, tone(SEA, v, x, j));
        }
      }
    }, "#081440", true);
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 19) % 48) / 48, x = 42 + i * 15 + Math.sin(u * TAU) * 3, y = 128 - Math.sin(u * Math.PI) * 9;
      if (u < 0.6 && (i < 1 || i > 3)) part(() => ball(x, y, 2, 2, "#d4f6ff"), "#14408c");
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
return marine_epirb_beacon_hi;
},
function(){
const ciliate_stentor_trumpet_hi = (() => {
  // ラッパ型で繊毛が回る微生物ラッパムシ　12fps・48コマ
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

  const JELLY = M(["#0a3c50", "#10606c", "#188a86", "#2cb49c", "#5cd8b8", "#a4f4d4", "#e4fff4"], TX.grain, 0, 1.1);
  const INNER = M(["#06202e", "#0c3444", "#125260", "#1a747a", "#2c9c94"], TX.soft);
  const NUC = M(["#2c1c60", "#4c2c94", "#7448c4", "#a478e8", "#dcc4ff"], TX.grain, 1);
  const VAC = M(["#1c7880", "#44b4b0", "#90e4d4", "#e4fff8"], TX.none, 1);
  function scene(t) {
    const sway = Math.round(wave(t, 48) * 5);
    const TOP = 52, BOT = 138;
    const cx = y => 82 + sway * (BOT - y) / (BOT - TOP);
    const hw = y => {
      const k = Math.max(0, (118 - y) / (118 - TOP));
      return 9 + 43 * Math.pow(k, 1.9) + (y > 118 ? (y - 118) * 0.2 : 0) + 3 * Math.sin(Math.max(0, Math.min(1, (y - 90) / 40)) * Math.PI);
    };
    const tx = cx(TOP);
    // 付着根
    part(() => {
      for (const d of [-20, -11, -3, 6, 14, 22]) {
        const e = Math.abs(d) < 8 ? 9 : 6;
        curve([[cx(BOT) + d * 0.2, BOT - 3], [cx(BOT) + d * 0.6, BOT + 4], [cx(BOT) + d, BOT + e + wave(t, 24, d) * 1.2]], "#2cb49c", 2);
      }
    }, "#08283c");
    stamp("body" + sway, () => {
      area(20, TOP, 144, BOT, JELLY, (x, y) => {
        const w = hw(y), u = (x - cx(y)) / w;
        if (Math.abs(u) > 1) return null;
        let v = 0.5 - u * 0.2 + (Math.abs(u) > 0.8 ? 0.22 : 0) - (Math.abs(u) > 0.94 ? 0.06 : 0) - (y - TOP) / 500;
        const rib = Math.abs(((Math.asin(u) / Math.PI * 9) % 1 + 1) % 1 - 0.5);
        if (rib < 0.09) v += u < 0.1 ? 0.2 : -0.14;
        if (u > -0.66 && u < -0.54) v += 0.16;
        return v;
      });
      ball(cx(BOT), BOT, hw(BOT), 4, JELLY);
    }, 0, 0, "#08283c");
    // 数珠状の大核と収縮胞
    for (let i = 0; i < 7; i++) {
      const y = 76 + i * 8.4, x = cx(y) + Math.sin(i * 0.95 + 0.4) * (11 - i * 1.1) + wave(t, 24, i) * 0.8;
      part(() => { ball(x, y, 5.2 - i * 0.2, 4.4 - i * 0.15, NUC); px(x - 2, y - 2, "#ffffff"); }, "#122c50");
    }
    const vr = 4 + 2 * pulse(t, 6, 24, 30, 42);
    part(() => { ball(cx(80) + 19, 80, vr, vr, VAC); px(cx(80) + 17, 78, "#ffffff"); }, "#0a3c50");
    for (let i = 0; i < 26; i++) {
      const y = 66 + hash(i, 7) * 64, x = cx(y) + (hash(i, 19) - 0.5) * hw(y) * 1.5;
      rect(x, y + Math.round(wave(t, 48, i)), 2, 2, i % 3 ? "#a4f4d4" : "#e4ffa0");
    }
    // 口縁
    part(() => { ball(tx, TOP, 53, 17, JELLY); }, "#08283c");
    part(() => {
      area(tx - 45, TOP - 13, tx + 45, TOP + 13, INNER, (x, y) => {
        const u = (x - tx) / 44, v = (y - TOP - 1) / 12.5, d = u * u + v * v;
        if (d > 1) return null;
        const a = Math.atan2(v, u), r = Math.sqrt(d);
        return 0.86 - r * 0.18 - (1 - r) * 0.5 + (Math.sin(a * 2 + r * 10 - t / 48 * TAU * 2) > 0.8 ? 0.2 : 0) - v * 0.1;
      });
    }, "#0a3c50");
    arc(tx, TOP, 49, 14.5, Math.PI * 1.08, Math.PI * 1.55, "#e4fff4", 2);
    arc(tx, TOP, 49, 14.5, 0.1, Math.PI * 0.6, "#a4f4d4");
    // 繊毛の波
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * TAU, w = Math.sin(t / 12 * TAU - i * 0.94);
      const x = tx + Math.cos(a) * 52, y = TOP + Math.sin(a) * 16.5;
      const out = Math.atan2(Math.sin(a) * 2.6, Math.cos(a)), b = out + w * 0.5;
      const len = 9 + w * 2.5 + (Math.sin(a) < 0 ? 2 : 0);
      part(() => curve([[x, y], [x + Math.cos(out) * len * 0.6, y + Math.sin(out) * len * 0.6], [x + Math.cos(b) * len, y + Math.sin(b) * len]], i % 2 ? "#e4fff4" : "#7ce8cc", i % 2 ? 1 : 2), "#0c4860");
    }
    // 渦に引き寄せられる粒
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 24) / 24, a = u * 4.6 + i * TAU / 6;
      const r = (1 - u) * 40 + 4;
      const x = tx + Math.cos(a) * r, y = TOP - 4 + Math.sin(a) * r * 0.34 - (1 - u) * 18;
      part(() => ball(x, y, 3 - u * 1.8, 3 - u * 1.8, i % 2 ? "#d8f8ff" : "#8cdcff"), "#20548c");
    }
    for (const s of [0, Math.PI]) part(() => arc(tx, TOP - 13, 30, 8, t / 24 * TAU + s, t / 24 * TAU + s + 1.3, "#b8ecff", 2), "#2c5c94");
    spark(26, 100, 6 * pulse(t, 10, 15, 18, 25), "#8fffe0");
    spark(136, 112, 5 * pulse(t, 30, 34, 36, 42), "#8fffe0");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ciliate_stentor_trumpet_hi;
},
function(){
const key_finder_tray_leather_hi = (() => {
  // 玄関で鍵と小銭を受ける四隅留めの革トレイ　12fps・48コマ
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

  const HIDE = M(["#4a1e0c", "#723214", "#9a4a1c", "#bc6628", "#d8863a", "#f0aa58", "#ffcc84"], TX.leather, 0.3);
  const FLOOR = M(["#3c1808", "#5c2610", "#7c3816", "#9c4e20", "#b8682e", "#d0843c"], TX.leather);
  const GOLD = M(["#6a3a08", "#a46c10", "#dc9e1c", "#ffc930", "#ffe878", "#fffad0"], TX.brush, 1.3);
  const SILVER = M(["#444a6c", "#6c7498", "#9ca4c4", "#ccd4e8", "#f4f7ff"], TX.brush, 1);
  const COPPER = M(["#5c2410", "#8c3c18", "#bc5c2c", "#e4864c", "#ffbc88"], TX.grain, 1);
  function stitches(x0, y0, x1, y1) {
    const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 7);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.2) / n, b = (i + 0.72) / n;
      line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a + 1, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b + 1, "#4a1e0c", 2);
      line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b, "#ffe6b0");
    }
  }
  function tray() {
    poly([[14, 116], [150, 116], [150, 127], [138, 141], [26, 141], [14, 127]], HIDE, 4, 0.34);
    stitches(30, 134, 134, 134);
    // 四隅を起こした縁
    poly([[32, 46], [132, 46], [150, 116], [138, 128], [26, 128], [14, 116]], HIDE, 5, 0.6);
    poly([[43, 58], [121, 58], [134, 112], [30, 112]], FLOOR, 2, 0.5);
    poly([[32, 47], [43, 58], [30, 112], [16, 115]], HIDE, 2, 0.34);
    poly([[132, 47], [121, 58], [134, 112], [148, 115]], HIDE, 2, 0.72);
    poly([[36, 47], [128, 47], [121, 58], [43, 58]], HIDE, 2, 0.4);
    line(43, 58, 121, 58, "#3c1808", 2); line(43, 59, 30, 112, "#3c1808", 2); line(121, 59, 134, 112, "#5c2610");
    line(31, 113, 133, 113, "#f0aa58");
    stitches(47, 63, 117, 63); stitches(47, 63, 36, 107); stitches(117, 63, 128, 107); stitches(36, 107, 128, 107);
    stitches(30, 121, 134, 121);
    for (const [x, y] of [[33, 53], [131, 53], [23, 117], [141, 117]]) {
      ball(x + 1, y + 1, 7, 5.6, "#3c1808");
      ball(x, y, 6.4, 5.2, GOLD);
      ball(x, y, 2.8, 2.2, "#a46c10");
      ball(x - 0.5, y - 0.6, 1.8, 1.4, GOLD);
      px(x - 3, y - 2, "#ffffff");
    }
  }
  function contents() {
    // 影
    ball(63, 97, 15, 11, "#5c2610");
    cap(70, 96, 112, 84, 4, 4, "#5c2610");
    // 鍵の輪と軸
    ball(60, 88, 16, 14, GOLD);
    ball(58, 87, 8, 7, "#6a3a08");
    ball(59, 88, 7, 6, FLOOR);
    arc(60, 88, 12.5, 10.5, Math.PI * 0.95, Math.PI * 1.7, "#fffad0", 2);
    cap(73, 85, 112, 74, 4.2, 3.6, GOLD);
    cap(75, 85, 79, 84, 5.6, 5.6, GOLD);
    poly([[93, 80], [99, 78], [102, 90], [96, 92], [95, 88], [93, 89]], GOLD, 2, 0.58);
    poly([[103, 77], [110, 75], [112, 84], [106, 86]], GOLD, 2, 0.52);
    line(80, 82, 108, 74, "#fffad0");
    // 硬貨
    for (const [x, y, m] of [[104, 101, SILVER], [88, 103, COPPER]]) {
      ball(x + 1, y + 2, 11, 7, "#5c2610");
      ball(x, y + 1, 11, 7, m);
      ball(x, y - 1, 11, 6.6, m);
      arc(x, y - 1, 8, 4.6, 0, TAU, m === SILVER ? "#8c94b8" : "#8c3c18");
      line(x - 1, y - 4, x - 1, y + 2, m === SILVER ? "#6c7498" : "#8c3c18", 2);
    }
    // 予備の鍵輪
    arc(47, 100, 7, 5, 0, TAU, "#ccd4e8", 2);
    arc(47, 100, 7, 5, 0.2, 2.6, "#6c7498", 2);
  }
  function scene(t) {
    stamp("tray", tray, 0, 0, "#240c04");
    stamp("items", contents, 0, 0, "#2c1404", true);
    const k = (t % 48) - 22;
    if (k >= 0 && k < 18) {
      const x = 50 + k * 3.5;
      part(() => {
        const y = x < 74 ? 84 - (x - 50) * 0.2 : 86 - (x - 73) * 0.28;
        line(x + 2, y - 5, x - 2, y + 4, "#ffffff", 2);
        line(x + 6, y - 5, x + 3, y + 2, "#fffad0");
      }, null);
    }
    const s = (t * 2) % 96;
    if (s < 68) part(() => line(48 + s, 63, 52 + s, 63, "#fff4d0"), null);
    spark(52, 80, 11 * pulse(t, 22, 27, 30, 37));
    spark(108, 73, 9 * pulse(t, 34, 38, 41, 46));
    spark(132, 50, 7 * pulse(t, 6, 10, 12, 18));
    spark(108, 97, 6 * pulse(t, 12, 16, 19, 24), "#c8e0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return key_finder_tray_leather_hi;
},
function(){
const fx_emerald_bamboo_slash_hi = (() => {
  // 青竹の葉が舞い散る鋭い一閃の翠斬撃軌跡　12fps・48コマ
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

  const LEAF = M(["#06341c", "#0c5a30", "#14803c", "#2aa848", "#5cd054", "#a4ec6c", "#e8ffac"], TX.soft, 0.4);
  const BLADE = ["#0a7c50", "#14b468", "#3ce48c", "#94ffc4", "#e0fff0", "#ffffff"];
  function scene(t) {
    const u = (t + 14) % 48;
    const head = u < 8 ? 28 + (u + 1) * 13.8 : 140;
    const thick = u < 8 ? 15 : u < 24 ? 15 - (u - 8) * 0.25 : u < 40 ? 11 - (u - 24) * 0.55 : 2.2;
    const tail = u < 28 ? 22 : 22 + (u - 28) * 4;
    const Y = x => 90 - (x - 82) * 0.12 - Math.sin((x - 16) / 132 * Math.PI) * 6;
    const blade = (k, c, lift, edge) => {
      if (head - tail < 6) return;
      const a = [], b = [];
      for (let i = 0; i <= 28; i++) {
        const x = tail + (head - tail) * i / 28;
        const w = thick * k * 3.7 * Math.pow(i / 28, 1.7) * Math.pow(1 - i / 28, 0.7);
        a.push([x, Y(x) - w + lift]); b.push([x, Y(x) + w * 0.7 + lift]);
      }
      part(() => poly(a.concat(b.reverse()), c), edge);
    };
    blade(1.16, BLADE[0], 1, "#043020");
    blade(0.95, BLADE[1], 0, null);
    blade(0.72, BLADE[2], -1, null);
    blade(0.52, BLADE[3], -2, null);
    blade(0.34, BLADE[4], -2, null);
    blade(0.18, BLADE[5], -2, null);
    if (head - tail > 6) part(() => {
      line(tail - 6, Y(tail - 6), head + 2, Y(head + 2) - 1, "#e0fff0", 1);
      line(tail, Y(tail), head - 4, Y(head) - 1, "#ffffff", 2);
    }, "#0a7c50");
    for (let i = 0; i < 7; i++) {
      const x = 22 + ((i * 41 + u * 5) % 104), side = i % 2 ? 1 : -1;
      const y = Y(x) + side * (thick * 0.9 + 8 + (i % 3) * 3);
      if (thick > 5) part(() => line(x, y, x + 20 - (i % 3) * 4, y - 3.6, i % 2 ? "#94ffc4" : "#f0fff8"), "#0c7a4c");
    }
    const leaf = (x, y, a, len, wid) => {
      const c = Math.cos(a), s = Math.sin(a);
      const P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
      part(() => {
        const up = [], dn = [], shape = k => wid * Math.pow(Math.sin(Math.min(1, k * 1.25) * Math.PI / 2), 0.8) * Math.pow(1 - k, 0.62) * 1.5;
        for (let i = 0; i <= 14; i++) {
          const k = i / 14, p = -len + 2 * len * k;
          const w = shape(k);
          up.push(P(p, -w)); dn.push(P(p, w));
        }
        area(x - Math.abs(c) * len - wid, y - Math.abs(s) * len - wid, x + Math.abs(c) * len + wid, y + Math.abs(s) * len + wid, LEAF, (i, j) => {
          const p = (i - x) * c + (j - y) * s, q = -(i - x) * s + (j - y) * c, k = (p + len) / (2 * len);
          if (k < 0 || k > 1) return null;
          if (Math.abs(q) > wid * 1.3) return null;
          const w = shape(k);
          if (Math.abs(q) > w + 0.3) return null;
          let v = (q < 0 ? 0.7 : 0.42) + k * 0.2 - (Math.abs(q) / (w + 1)) * 0.12;
          if (Math.abs(Math.abs(q) - w * 0.5) < 0.55) v -= 0.16;
          return v;
        });
        line(...P(-len - 4, 0), ...P(len * 0.66, 0), "#c8f884");
        px(...P(len, 0).map(Math.round), "#e8ffac");
      }, "#042414", true);
    };
    const L = [[42, 40, 0.6, 22], [98, 30, -0.5, 20], [116, 122, 0.9, 23], [66, 132, -0.35, 22], [34, 120, 1.9, 15], [126, 44, 2.4, 15], [132, 92, 0.2, 9]];
    for (let i = 0; i < L.length; i++) {
      const [x, y, a, n] = L[i], ph = i * 1.7;
      const spin = a + wave(t, 48, ph) * 0.8;
      const flip = 0.4 + 0.6 * Math.abs(Math.cos(t / 48 * TAU + ph));
      leaf(x + wave(t, 48, ph + 1) * 5, y + wave(t, 24, ph) * 4, spin, n, Math.max(2.4, n * 0.34 * flip));
    }
    for (let i = 0; i < 12; i++) {
      const v = (u + i * 5) % 24;
      if (v < 14) {
        const x = 28 + (i * 37) % 106, y = Y(x) + (i % 2 ? 1 : -1) * (11 + v * 1.6), r = v < 6 ? 2.4 : 1.4;
        part(() => ball(x, y, r, r, i % 3 ? "#94ffc4" : "#ffffff"), "#0c7a4c");
      }
    }
    if (u < 22) spark(head - 4, Y(head - 4), u < 8 ? 11 : 11 - (u - 8) * 0.8, "#8cffc0");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_emerald_bamboo_slash_hi;
},
function(){
const person_weather_observer_hi = (() => {
  // 百葉箱の前で風速計を掲げる気象観測員　12fps・48コマ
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

  const COAT = M(["#7c3c04", "#b06808", "#dc960c", "#fcbc18", "#ffd838", "#fff088"], TX.felt, 0.6);
  const WHITE = M(["#646c94", "#949cc0", "#c4cce4", "#e8edf8", "#ffffff"], TX.wood, 0.5);
  const SKIN = M(["#a85448", "#d07c64", "#f0a884", "#ffcaa4", "#ffe4cc"], TX.soft, 0.3);
  const HAIR = M(["#2c140c", "#4c2414", "#743a20", "#9c5830"], TX.woodV);
  const BOOT = M(["#102050", "#1c3878", "#2c54a4", "#4c7cd0", "#8cb4f0"], TX.soft, 1.2);
  const CUP = M(["#60081c", "#9c1c2c", "#d8303c", "#ff6854", "#ffbc98"], TX.none, 1.5);
  const METAL = M(["#444c70", "#747c9c", "#a8b0cc", "#d8deee", "#ffffff"], TX.brush, 1);
  function screenBox() {
    for (const x of [14, 50]) { cap(x + 2, 108, x, 148, 3, 3, WHITE); }
    cap(32, 108, 32, 142, 2.6, 2.6, WHITE);
    line(16, 130, 50, 130, "#949cc0", 3);
    rr(10, 62, 48, 50, 2, WHITE, 3, 0.62);
    for (let y = 68; y < 106; y += 6) {
      poly([[13, y], [55, y], [55, y + 2], [13, y + 2]], "#f4f7ff");
      rect(13, y + 3, 43, 1, "#949cc0"); rect(13, y + 4, 43, 1, "#646c94");
    }
    rr(31, 66, 6, 44, 1, WHITE, 2, 0.6);
    ball(39, 89, 2, 3, "#c4831c");
    poly([[6, 60], [34, 46], [62, 60], [62, 65], [6, 65]], WHITE, 3, 0.7);
    line(8, 60, 34, 48, "#ffffff", 2); line(34, 48, 60, 60, "#c4cce4", 2);
    line(8, 63, 60, 63, "#949cc0");
  }
  function observer() {
    for (const x of [82, 104]) {
      rr(x, 124, 15, 23, 4, BOOT, 4, 0.52);
      rr(x - 2, 140, 19, 9, 4, BOOT, 3, 0.45);
      line(x + 2, 128, x + 2, 142, "#8cb4f0", 2);
      line(x + 1, 126, x + 13, 126, "#102050");
    }
    poly([[83, 86], [116, 86], [125, 130], [110, 134], [96, 131], [76, 130]], COAT, 6, 0.58);
    line(98, 92, 97, 130, "#b06808", 2); line(100, 92, 99, 130, "#fff088");
    for (const y of [97, 108, 119]) { ball(104, y, 2.2, 2.2, "#3c2458"); px(103, y - 1, "#ffffff"); }
    rr(80, 112, 14, 9, 2, COAT, 2, 0.66); line(81, 115, 93, 115, "#b06808");
    rr(108, 113, 13, 9, 2, COAT, 2, 0.46); line(109, 116, 120, 116, "#7c3c04");
    // 下ろした腕
    cap(84, 92, 74, 111, 7, 5.5, COAT);
    ball(73, 116, 5.4, 5.6, SKIN);
    line(72, 116, 72, 120, "#d07c64");
    // 顔（空を見上げる）
    ball(100, 67, 20, 20, SKIN);
    ball(82, 70, 7, 13, HAIR);
    ball(87, 78, 4, 7, HAIR);
    ball(92, 56, 12, 6, HAIR, -0.3);
    for (const x of [99, 113]) {
      ball(x, 63, 3, 4.6, "#2a1430");
      ball(x, 64.5, 2, 2.4, "#6c3c40");
      rect(x, 59, 2, 2, "#ffffff"); px(x - 1, 66, "#ffd8c8");
      line(x - 3, 55, x + 3, 53, "#743a20", 2);
    }
    ball(96, 73, 4, 2.4, "#ff9084"); ball(117, 71, 3, 2.2, "#ff9084");
    curve([[104, 76], [108, 78], [112, 75]], "#8c2c34", 2);
    px(108, 69, "#d07c64"); px(109, 68, "#d07c64");
    // 雨合羽の帽子
    ball(96, 47, 21, 14, COAT, -0.12);
    poly([[72, 57], [82, 49], [112, 45], [128, 50], [122, 54], [96, 55], [80, 62]], COAT, 4, 0.66);
    curve([[82, 51], [97, 48], [112, 47]], "#b06808", 2);
    curve([[84, 40], [92, 35], [102, 36]], "#fff088", 2);
    // 襟
    poly([[86, 85], [99, 88], [93, 98], [82, 92]], COAT, 3, 0.7);
    poly([[113, 84], [101, 88], [108, 97], [118, 90]], COAT, 3, 0.5);
    // 掲げた腕
    cap(113, 92, 134, 80, 8, 6.5, COAT);
    cap(134, 80, 132, 58, 6.5, 5.5, COAT);
    curve([[116, 87], [130, 79], [129, 62]], "#fff088", 2);
    line(127, 60, 138, 61, "#b06808", 2);
  }
  function scene(t) {
    stamp("screen", screenBox, 5, 0, "#242c54", true);
    stamp("observer", observer, -3, 0, "#3a1c08", true);
    const HX = 129, HY = 28;
    part(() => cap(HX, 54, HX, HY, 2, 2, METAL), "#1c2040");
    part(() => { ball(HX, 52, 6, 6.4, SKIN); line(HX - 4, 51, HX + 3, 51, "#d07c64"); line(HX - 4, 54, HX + 3, 54, "#d07c64"); }, "#4a1c20");
    const spin = t / 16 * TAU;
    const cups = [0, 1, 2].map(i => spin + i * TAU / 3).sort((a, b) => Math.sin(a) - Math.sin(b));
    const cup = a => {
      const x = HX + Math.cos(a) * 17, y = HY + Math.sin(a) * 8;
      part(() => cap(HX, HY, x, y, 1.2, 1.2, METAL), "#1c2040");
      part(() => {
        ball(x, y, 7, 7, CUP);
        const c = Math.cos(a);
        if (Math.abs(c) > 0.3) ball(x - Math.sign(c) * 3, y, 4.4 * Math.abs(c), 5.4, "#4c0818");
        px(x - 3, y - 4, "#ffffff");
      }, "#300818");
    };
    cups.filter(a => Math.sin(a) < 0).forEach(cup);
    part(() => { ball(HX, HY, 4, 4, METAL); }, "#1c2040");
    cups.filter(a => Math.sin(a) >= 0).forEach(cup);
    for (let i = 0; i < 3; i++) {
      const x = 20 + ((t * 2 + i * 32) % 96) * 0.7, y = [18, 32, 44][i];
      if ((t * 2 + i * 32) % 96 < 84) part(() => { curve([[x, y], [x + 10, y - 1], [x + 19, y], [x + 22, y - 4], [x + 18, y - 6], [x + 16, y - 3]], "#eef8ff", 2); }, "#4c74b0");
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
return person_weather_observer_hi;
},
function(){
const pedestrian_bollard_retract_hi = (() => {
  // 地面から上下して道を塞ぐ電動昇降ポール　12fps・48コマ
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

  const STEEL = M(["#2c3050", "#485074", "#6c7498", "#98a0c0", "#c8d0e4", "#f0f4ff", "#ffffff"], TX.brushV, 0.8);
  const PAVE = M(["#48405c", "#645c78", "#847c96", "#a49cb0", "#c4bcc8"], TX.rock);
  const HAZ = M(["#7c4a06", "#b87a0c", "#eca818", "#ffd030", "#fff090"], TX.grain);
  const BLACK = M(["#100c1c", "#201c30", "#363048", "#544c68"], TX.soft);
  const LAMP = M(["#8c0c24", "#d01c30", "#ff4440", "#ff8c70", "#ffe4d0"], TX.none, 1.5);
  const OFF = M(["#34081c", "#541028", "#781c34", "#9c3444", "#c46470"], TX.none, 1.5);
  const CX = 82, GY = 118, R = 24;
  function tube(x, m, base) { const u = (x - CX) / R; return base + Math.cos((u + 0.38) * 1.5) * 0.5 - 0.1 + (Math.abs(u + 0.46) < 0.07 ? 0.3 : 0) + (u > 0.82 ? 0.16 : 0); }
  function ground() {
    poly([[30, 99], [134, 99], [152, 138], [12, 138]], PAVE, 3, 0.58);
    poly([[12, 138], [152, 138], [152, 148], [12, 148]], PAVE, 3, 0.3);
    line(21, 118, 143, 118, "#645c78"); line(21, 119, 143, 119, "#a49cb0");
    for (const [x, y] of [[44, 101], [82, 101], [120, 101], [30, 120], [134, 120]]) { line(x, y, x - 3, y + 15, "#645c78"); line(x + 1, y, x - 2, y + 15, "#a49cb0"); }
    line(12, 139, 152, 139, "#c4bcc8");
    ball(CX, GY + 1, 39, 15, STEEL);
    ball(CX, GY, 34, 12.5, "#2c3050");
    ball(CX, GY - 1, 33, 11.5, STEEL);
    ball(CX, GY, 27, 8.6, "#100c1c");
    for (const [x, y] of [[-31, 0], [31, 0], [-19, 9], [19, 9]]) { ball(CX + x, GY + y - 1, 2.4, 1.8, "#2c3050"); px(CX + x - 1, GY + y - 2, "#ffffff"); }
  }
  function scene(t) {
    const u = (t + 14) % 48;
    const k = u < 16 ? u / 16 : u < 34 ? 1 : u < 44 ? 1 - (u - 34) / 10 : 0;
    const h = Math.round(10 + ease(k) * 74);
    const top = GY - h;
    stamp("ground", ground, 0, 0, "#1c1430");
    part(() => {
      area(CX - R, top, CX + R, GY + 9, STEEL, (x, y) => {
        const q = (x - CX) / R, curveY = 7 * Math.sqrt(Math.max(0, 1 - q * q));
        if (y > GY + curveY || y < top + curveY - 7) return null;
        const dy = y - top - curveY;
        let v = tube(x, STEEL, 0.36);
        if (dy === 17 || dy === 34 || dy === 46) v -= 0.3;
        if (dy === 18 || dy === 35 || dy === 47) v += 0.24;
        return v;
      });
      area(CX - R, top, CX + R, GY + 9, HAZ, (x, y) => {
        const q = (x - CX) / R, curveY = 7 * Math.sqrt(Math.max(0, 1 - q * q));
        const dy = y - top - curveY;
        if (y > GY + curveY || dy < 20 || dy > 32) return null;
        const stripe = ((x + dy + Math.round(q * q * q * 6)) % 14 + 14) % 14 < 6;
        return stripe ? null : tube(x, HAZ, 0.34);
      });
      area(CX - R, top, CX + R, GY + 9, BLACK, (x, y) => {
        const q = (x - CX) / R, curveY = 7 * Math.sqrt(Math.max(0, 1 - q * q));
        const dy = y - top - curveY;
        if (y > GY + curveY || dy < 20 || dy > 32) return null;
        return ((x + dy + Math.round(q * q * q * 6)) % 14 + 14) % 14 < 6 ? tube(x, BLACK, 0.3) : null;
      });
    }, "#141028", true);
    // 手前の縁金具
    part(() => { arc(CX, GY, 27, 8.6, 0.12, Math.PI - 0.12, "#c8d0e4", 2); arc(CX, GY + 2, 27, 8.6, 0.3, Math.PI - 0.3, "#6c7498"); }, null);
    const on = (t % 12) < 6, m = on ? LAMP : OFF;
    part(() => {
      ball(CX, top + 2, R + 2, 8, m);
      area(CX - R - 2, top - 8, CX + R + 2, top + 2, m, (x, y) => Math.abs(x - CX) <= R + 2 ? tube(x, m, 0.4) : null);
    }, "#300818", true);
    part(() => {
      ball(CX, top - 9, R + 1, 8.5, STEEL);
      ball(CX, top - 10, R - 6, 5, STEEL);
      arc(CX, top - 9, R - 3, 6.5, Math.PI * 1.05, Math.PI * 1.5, "#ffffff");
      ball(CX, top - 13, 7, 4.4, m);
      px(CX - 3, top - 15, "#ffffff"); px(CX - 2, top - 15, "#ffffff");
    }, "#141028");
    if (on) {
      for (const d of [-1, 1]) part(() => {
        line(CX + d * 33, top - 3, CX + d * 43, top - 3, "#ff5448", 3);
        line(CX + d * 31, top - 13, CX + d * 39, top - 20, "#ff5448", 3);
        line(CX + d * 31, top + 6, CX + d * 37, top + 10, "#ff8c70", 2);
      }, "#6a0c20");
    }
    if (u < 16 || (u >= 34 && u < 44)) {
      const d = u < 16 ? -1 : 1, y = 78 + ((u % 6) * d);
      for (const x of [27, 137]) part(() => poly([[x - 4, y - 8 * d], [x + 4, y - 8 * d], [x + 4, y], [x + 10, y], [x, y + 11 * d], [x - 10, y], [x - 4, y]].map(p => p), HAZ, 2, 0.7), "#4a2408");
    }
    spark(CX - 14, top + 16, 6 * pulse(u, 18, 22, 25, 30), "#c8e0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pedestrian_bollard_retract_hi;
}
]);
