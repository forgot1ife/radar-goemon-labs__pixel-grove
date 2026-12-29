window.pixelBatch("7811-hi",[
function(){
const prism_bridge_beam_hi = (() => {
  // 虹色の光線が実体化して渡れる光橋床　12fps・48コマ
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

  const HUE = [["#a81c3c", "#e8384c", "#ff7c78", "#ffd0c8"], ["#b04808", "#f07818", "#ffaa48", "#ffe4bc"], ["#b07c08", "#f0c018", "#ffe458", "#fff8c4"], ["#147038", "#2cb448", "#6ce46c", "#d4ffc4"], ["#0c6088", "#18a8d8", "#5cdcf8", "#d0fbff"], ["#24389c", "#4468e4", "#7ca4ff", "#d0e0ff"], ["#502090", "#8844d0", "#bc80f4", "#ecd4ff"]].map(c => M(c, TX.none, 0, 1.1));
  const CRY = M(["#4c5c98", "#7c96c8", "#acc8ec", "#d8ecff", "#ffffff"], TX.soft, 1, 0.7);
  const STONE = M(["#38304c", "#544a6c", "#766c90", "#9c92b0", "#c4bcd4"], TX.rock);
  const GOLD = M(["#6a3a08", "#a46c10", "#dc9e1c", "#ffc930", "#ffee90"], TX.brush, 1);
  function base(x) {
    poly([[x - 16, 122], [x + 16, 122], [x + 18, 134], [x + 12, 146], [x - 12, 146], [x - 18, 134]], STONE, 4, 0.48);
    poly([[x - 16, 122], [x + 16, 122], [x + 18, 130], [x - 18, 130]], STONE, 2, 0.74);
    curve([[x - 8, 132], [x - 5, 138], [x - 8, 144]], "#38304c"); curve([[x + 9, 130], [x + 6, 135], [x + 10, 141]], "#38304c");
    rr(x - 13, 115, 27, 9, 3, GOLD, 3, 0.55);
    for (const d of [-7, 0, 7]) { ball(x + d, 119, 1.8, 1.8, "#6a3a08"); px(x + d - 1, 118, "#ffee90"); }
  }
  function crystal(x) {
    const top = 34;
    poly([[x, top], [x + 12, top + 18], [x + 12, 104], [x, 118], [x - 12, 104], [x - 12, top + 18]], CRY, 2, 0.6);
    poly([[x - 12, top + 18], [x - 4, top + 24], [x - 4, 108], [x - 12, 104]], CRY, 0, 0.74);
    poly([[x - 4, top + 24], [x + 5, top + 22], [x + 5, 108], [x - 4, 108]], CRY, 0, 0.9);
    poly([[x + 5, top + 22], [x + 12, top + 18], [x + 12, 104], [x + 5, 108]], CRY, 0, 0.3);
    poly([[x, top], [x - 4, top + 24], [x - 12, top + 18]], CRY, 0, 0.98);
    poly([[x, top], [x + 5, top + 22], [x - 4, top + 24]], CRY, 0, 0.76);
    poly([[x, top], [x + 12, top + 18], [x + 5, top + 22]], CRY, 0, 0.46);
    poly([[x - 4, 108], [x + 5, 108], [x, 118]], CRY, 0, 0.5);
    path([[x, top], [x - 4, top + 24], [x - 4, 108], [x, 117]], "#ffffff");
    path([[x, top], [x + 5, top + 22], [x + 5, 108], [x, 117]], "#7c96c8");
    line(x - 8, top + 34, x - 8, top + 52, "#ffffff", 2);
  }
  function scene(t) {
    const ph = t / 48 * TAU;
    const wy = (x, k) => 70 + k * 6.4 + Math.sin(x / 15 - ph * 2 + k * 0.3) * 3.6 + Math.sin((x - 24) / 116 * Math.PI) * 11;
    part(() => {
      for (let x = 31; x <= 133; x++) {
        for (let k = 0; k < 7; k++) {
          const y0 = Math.round(wy(x, k)), y1 = Math.round(wy(x, k + 1));
          const s = ((x + k * 5 - t * 3) % 48 + 48) % 48;
          for (let y = y0; y < y1; y++) {
            const f = (y - y0) / (y1 - y0);
            let v = 0.56 - f * 0.34 + (y === y0 ? 0.26 : 0) + (s < 7 ? 0.28 - Math.abs(s - 3) * 0.05 : 0) + Math.sin(x / 15 - ph * 2) * 0.08;
            if (k === 6 && f > 0.4 && ((x + y) & 1)) continue;
            put(x, y, tone(HUE[k], v, x, y));
          }
        }
      }
    }, "#2c2458");
    part(() => {
      for (let x = 34; x <= 130; x++) put(x, Math.round(wy(x, 0)), col("#ffffff"));
    }, null);
    for (const [x, d] of [[29, 0], [135, 24]]) {
      const b = Math.round(wave(t + d, 48) * 2);
      stamp("base" + x, () => base(x), 0, 0, "#1c1434", true);
      stamp("cry" + x, () => crystal(x), 0, b - 2, "#24346c", true);
      const glow = pulse((t + d) % 48, 4, 12, 18, 30);
      if (glow > 0.3) part(() => { ball(x, 74 + b, 3 + glow * 2, 8 + glow * 6, "#e8fbff"); }, "#5cb4e8");
      spark(x, 30 + b, 10 * pulse((t + d) % 48, 4, 10, 14, 22), "#a8e8ff");
    }
    const C = ["#e8384c", "#f07818", "#18a8d8", "#8844d0", "#2cb448", "#f0c018"];
    for (let i = 0; i < 6; i++) {
      const x = 34 + ((t * 2 + i * 16) % 96) * 0.9 + 3;
      const y = wy(x, (i * 2 + 1) % 6) + 2 - Math.abs(wave(t + i * 5, 16)) * 12;
      part(() => { ball(x, y, 2.8, 2.8, "#ffffff"); }, C[i]);
    }
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 19) % 48) / 48, x = 44 + i * 19 + Math.sin(u * TAU) * 4;
      if (u < 0.75) part(() => rect(x, 68 - u * 34, u < 0.4 ? 3 : 2, u < 0.4 ? 3 : 2, "#ffffff"), C[(i + 2) % 6]);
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
return prism_bridge_beam_hi;
},
function(){
const bg_autumn_persimmon_eaves_hi = (() => {
  // 軒先に橙の干し柿が連なる秋の古民家風景　12fps・48コマ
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

  const SKY = M(["#4c94d8", "#6cb0e8", "#90c8f4", "#b8dcf4", "#e0e8e8", "#fce0bc"], TX.none, 0, 1.2);
  const FAR = M(["#8c5470", "#a86470", "#c07c74", "#d49a84"], TX.grain);
  const WOOD = M(["#24100c", "#40201a", "#603020", "#86482a", "#ac6838", "#d09050"], TX.woodV, 0.3);
  const BEAM = M(["#24100c", "#40201a", "#603020", "#86482a", "#ac6838", "#d09050"], TX.wood, 0.3);
  const TILE = M(["#1c2038", "#30364e", "#4a5272", "#6c7698", "#98a2c0", "#c8d0e4"], TX.grain, 0.8);
  const KAKI = M(["#6c1c10", "#a83414", "#dc5418", "#f87820", "#ffa038", "#ffd078"], TX.grain, 1.2, 0.6);
  const LEAFS = [M(["#8c2414", "#c4401c", "#ec6c24", "#ff9c3c"], TX.felt), M(["#9c5c0c", "#cc8c14", "#f0b828", "#ffdc60"], TX.felt), M(["#54182c", "#88283c", "#b44048", "#d8685c"], TX.felt), M(["#24401c", "#3c5c24", "#5c7c30", "#88a440"], TX.felt)];
  function hills() {
    area(14, 26, 149, 120, SKY, (x, y) => (y - 26) / 100);
    for (const [x, y, s] of [[34, 56, 1], [112, 68, 0.8]]) {
      ball(x, y, 14 * s, 4.4 * s, "#ffffff"); ball(x + 5 * s, y - 3 * s, 7 * s, 4 * s, "#ffffff"); ball(x + 14 * s, y + 1, 9 * s, 2.6 * s, "#f0f4fc");
    }
    const ridge = (pts, m, lit) => {
      poly(pts, m, 3, lit);
    };
    ridge([[14, 98], [36, 74], [50, 84], [78, 64], [96, 80], [118, 70], [149, 94], [149, 122], [14, 122]], FAR, 0.6);
    line(36, 74, 30, 92, "#8c5470"); line(78, 64, 70, 88, "#8c5470"); line(118, 70, 112, 90, "#8c5470");
    for (let i = 0; i < 90; i++) {
      const x = 17 + hash(i, 1) * 128, y = 94 + hash(i, 2) * 26 - Math.sin(x / 24) * 7;
      if (x > 19 && x < 144) ball(x, y, 4 + hash(i, 3) * 3, 3.4 + hash(i, 4) * 2.4, LEAFS[Math.floor(hash(i, 5) * 3.99)]);
    }
    poly([[14, 122], [40, 108], [68, 120], [100, 110], [128, 118], [149, 108], [149, 134], [14, 134]], LEAFS[3], 3, 0.5);
    for (const [x, y] of [[48, 116], [60, 120]]) { poly([[x - 7, y], [x, y - 7], [x + 7, y]], TILE, 1, 0.6); rect(x - 5, y, 11, 5, "#e8d4b0"); rect(x - 1, y + 1, 3, 4, "#603020"); }
  }
  function frame() {
    // 縁側
    poly([[14, 130], [149, 130], [149, 150], [14, 150]], BEAM, 2, 0.66);
    for (const y of [136, 143]) { line(14, y, 149, y, "#24100c"); line(14, y + 1, 149, y + 1, "#d09050"); }
    for (const [x, y] of [[46, 131], [98, 137], [62, 144], [126, 144]]) line(x, y, x, y + 5, "#24100c");
    // 柱
    for (const x of [14, 140]) {
      rr(x, 38, 10, 94, 1, WOOD, 3, 0.55);
      rr(x - 1, 126, 12, 7, 1, TILE, 2, 0.5);
    }
    // 梁と吊り竿
    rr(14, 36, 136, 11, 2, BEAM, 3, 0.5);
    line(16, 39, 148, 39, "#ac6838");
    cap(22, 52, 142, 52, 2.6, 2.6, M(["#5c3c14", "#8c6420", "#bc9434", "#e4c45c"], TX.wood));
    for (const x of [28, 82, 136]) line(x, 46, x, 52, "#e8d8a0", 2);
    // 瓦屋根
    poly([[24, 13], [140, 13], [150, 33], [13, 33]], TILE, 2, 0.5);
    for (let x = 20; x <= 146; x += 12) {
      const tx = 82 + (x - 82) * 0.88;
      cap(tx, 17, x, 32, 2.6, 3.4, TILE);
      line(tx + 5, 17, x + 6, 32, "#1c2038", 2);
      ball(x, 33, 4.6, 4.2, TILE); ball(x, 33, 2, 1.8, "#30364e"); px(x - 2, 31, "#c8d0e4");
    }
    rr(22, 12, 120, 6, 3, TILE, 3, 0.66);
    for (let x = 30; x < 140; x += 9) line(x, 13, x, 17, "#30364e");
    for (let x = 26; x < 142; x += 12) rr(x, 37, 6, 5, 1, WOOD, 1, 0.34);
  }
  function fruit() {
    ball(20, 20, 7.4, 7.8, KAKI);
    curve([[16, 16], [15, 21], [17, 26]], "#a83414"); curve([[22, 15], [24, 21], [23, 26]], "#dc5418"); curve([[20, 17], [20, 23]], "#f87820");
    px(16, 18, "#ffe8c0"); px(17, 17, "#ffe8c0"); px(16, 17, "#ffffff");
    for (const [x, y] of [[21, 24], [18, 19], [24, 19]]) px(x, y, "#ffd8a0");
    poly([[15, 13], [20, 11], [25, 13], [22, 14], [20, 16], [18, 14]], LEAFS[3], 1, 0.6);
    line(20, 8, 20, 12, "#3c2410", 2);
  }
  function scene(t) {
    stamp("hills", hills, 0, 0, "#241838");
    stamp("frame", frame, 0, 0, "#140810", true);
    for (let i = 0; i < 5; i++) {
      const x0 = 34 + i * 24, n = i % 2 ? 2 : 3, y0 = 65 + (i % 2) * 3;
      const sw = wave(t, 48, -i * 0.9) * 4.2;
      const at = j => x0 + sw * (0.35 + j * 0.22);
      part(() => {
        const pts = [[x0, 53]];
        for (let j = 0; j < n; j++) pts.push([at(j), y0 + j * 15 - 7]);
        path(pts, "#f4e4b0", 1);
      }, "#6c4c20");
      for (let j = n - 1; j >= 0; j--) stamp("fruit", fruit, at(j) - 20, y0 + j * 15 - 20, "#3c1006", true);
    }
    for (let i = 0; i < 5; i++) {
      const u = ((t + i * 19) % 48) / 48, x = 30 + i * 24 + Math.sin(u * TAU * 2 + i) * 8, y = 56 + u * 86;
      const a = u * 9 + i, fl = Math.abs(Math.cos(u * 14 + i)) * 0.7 + 0.3;
      part(() => {
        const c = Math.cos(a), s = Math.sin(a), P = (p, q) => [x + c * p - s * q * fl, y + s * p + c * q * fl];
        poly([P(-6, 0), P(-2, -2), P(0, -6), P(2, -2), P(7, 0), P(2, 2), P(0, 6), P(-2, 2)], LEAFS[i % 3], 1, 0.7);
        line(...P(-7, 0), ...P(4, 0), "#6c1c10");
      }, "#3c1006");
    }
    for (let i = 0; i < 2; i++) {
      const x = 22 + ((t * 2.5 + i * 60) % 120) * 0.85, y = 62 + i * 58;
      if ((t * 2.5 + i * 60) % 120 < 96) part(() => curve([[x, y], [x + 9, y - 2], [x + 18, y], [x + 22, y - 3], [x + 19, y - 5]], "#fffcf0", 1), null);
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
return bg_autumn_persimmon_eaves_hi;
},
function(){
const crab_pincer_claw_hi = (() => {
  // かちんと挟む真っ赤なカニのハサミ　12fps・48コマ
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

  const SHELL = M(["#5c0818", "#8c1020", "#bc2024", "#e43c24", "#ff6430", "#ff944c", "#ffc884"], TX.shell, 1.2);
  const TIP = M(["#6c2430", "#a8545c", "#d8968c", "#f8cfbc", "#fff0e0"], TX.shell, 1);
  const JOINT = M(["#8c6c78", "#bc9c9c", "#e4ccc0", "#fff0e0", "#ffffff"], TX.grain, 1);
  const HX = 80, HY = 78;
  const rot = (p, q, r) => [HX + Math.cos(r) * p - Math.sin(r) * q, HY + Math.sin(r) * p + Math.cos(r) * q];
  const BASE = -0.6;
  function finger(pts, r, lower) {
    const P = spline(pts.map(([p, q]) => rot(p, q, r)).concat([rot(pts[0][0], pts[0][1], r)]), 5);
    poly(P, SHELL, 8, lower ? 0.46 : 0.6);
    const tipA = lower ? [[54, -1], [72, -10], [68, 4], [52, 10]] : [[52, -18], [66, -8], [72, 6], [60, -4], [50, -8]];
    poly(tipA.map(([p, q]) => rot(p, q, r)), TIP, 4, 0.66);
  }
  function teeth(r, dir) {
    for (let i = 0; i < 5; i++) {
      const p = 20 + i * 8.6, q = dir > 0 ? 4 + (i > 2 ? -(i - 2) * 1.6 : 0) : -4 - (i > 2 ? (i - 2) * 2 : 0);
      poly([rot(p - 3.6, q + dir * 1.4, r), rot(p, q - dir * (4.4 - i % 2), r), rot(p + 3.6, q + dir * 1.4, r)], JOINT, 1, 0.74);
    }
  }
  function arm() {
    cap(27, 139, 35, 122, 13, 15, SHELL);
    ball(40, 115, 14, 14, JOINT);
    arc(40, 115, 10, 10, 1.9, 4.4, "#bc9c9c", 2);
    cap(44, 108, 58, 94, 15, 17, SHELL);
    curve([[22, 134], [26, 124], [33, 115]], "#ff944c", 2);
    curve([[40, 101], [48, 92], [57, 84]], "#ffc884", 2);
    for (const [x, y] of [[25, 129], [28, 121], [52, 108], [58, 103]]) { ball(x, y, 2.6, 2.6, SHELL); px(x - 1, y - 1, "#ffe0b0"); }
  }
  function palm() {
    ball(68, 86, 33, 30, SHELL, -0.6);
    arc(68, 86, 26, 23, Math.PI * 1.05, Math.PI * 1.48, "#ffc884", 3);
    ball(52, 72, 5, 3, "#ffe8c8", -0.7); px(49, 73, "#ffffff"); px(50, 72, "#ffffff");
    curve([[60, 108], [78, 106], [92, 96]], "#8c1020", 2);
    curve([[60, 110], [79, 108], [93, 98]], "#ff6430");
    for (let i = 0; i < 26; i++) {
      const x = 46 + hash(i, 9) * 44, y = 72 + hash(i, 21) * 34;
      if ((x - 68) ** 2 / 800 + (y - 86) ** 2 / 650 < 1) { px(x, y, "#8c1020"); px(x + 1, y, "#8c1020"); px(x, y - 1, "#ff944c"); }
    }
    for (const [x, y] of [[77, 102], [86, 95], [93, 86]]) { ball(x, y, 3, 3, SHELL); px(x - 1, y - 2, "#ffe8c8"); }
    ball(HX - 5, HY - 2, 9, 9, JOINT);
    ball(HX - 5, HY - 2, 4.4, 4.4, "#8c6c78"); ball(HX - 6, HY - 3, 3.2, 3.2, JOINT);
    px(HX - 9, HY - 7, "#ffffff");
  }
  function scene(t) {
    const open = t < 4 ? 0 : t < 20 ? ease((t - 4) / 16) : t < 34 ? 1 : t < 37 ? 1 - (t - 33) / 4 : 0;
    const a = 0.06 + Math.round(open * 14) / 14 * 0.52;
    const snap = t >= 37 && t < 45;
    const jx = t >= 37 && t < 41 ? (t % 2 ? 2 : -1) : 0;
    stamp("arm", arm, 0, 0, "#3c0414", true);
    const low = BASE + 0.24, up = BASE - a;
    stamp("lower", () => { teeth(low, -1); finger([[-8, 0], [16, 2], [32, 4], [48, 2], [62, -4], [73, -12], [72, 0], [62, 12], [44, 20], [22, 25], [0, 24], [-10, 16]], low, true); teeth(low, -1); }, jx, 0, "#3c0414", true);
    stamp("upper" + Math.round(a * 100), () => {
      teeth(up, 1);
      finger([[-12, -10], [-2, -26], [18, -31], [38, -29], [56, -21], [69, -9], [73, 8], [62, -2], [48, -5], [30, -5], [12, -2], [-4, 0]], up, false);
      curve([rot(-4, -22, up), rot(18, -27, up), rot(40, -24, up), rot(56, -17, up)], "#ffc884", 2);
      curve([rot(6, -8, up), rot(30, -12, up), rot(52, -10, up)], "#8c1020");
      for (const p of [6, 20, 34]) { ball(...rot(p, -20, up), 2.4, 2.4, SHELL); px(...rot(p - 1, -21, up).map(Math.round), "#ffe8c8"); }
    }, jx, 0, "#3c0414", true);
    stamp("palm", palm, jx, 0, "#3c0414", true);
    const s = 10 + ((t * 3) % 96);
    if (s < 46) part(() => line(...rot(s - 4, -24, up), ...rot(s + 4, -23, up), "#fff4e0", 2), null);
    if (snap) {
      const c = rot(66, 2, BASE + 0.08), r = t < 40 ? 13 : 8;
      spark(Math.min(142, c[0]), Math.max(20, c[1]), r);
      const d = 0.55 + (t - 37) / 14;
      for (const [dx, dy] of [[-16, -16], [15, 15], [1, -22], [18, 0]]) {
        part(() => line(c[0] + dx * d * 0.7, c[1] + dy * d * 0.7, Math.min(150, c[0] + dx * d), Math.max(12, c[1] + dy * d), "#ffd434", 3), "#8a1424");
      }
    }
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48, x = 106 + i * 9 + Math.sin(u * 9) * 3, y = 142 - u * 42, r = 2 + (i % 2) * 1.6;
      part(() => { ball(x, y, r, r, "#c8f0ff"); px(x - 1, y - 1, "#ffffff"); }, "#2a6aa8");
    }
    spark(36, 50, 6 * pulse(t, 14, 18, 20, 26));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crab_pincer_claw_hi;
},
function(){
const dental_bite_wing_film_hi = (() => {
  // 歯を撮影する小型歯科エックス線板　12fps・48コマ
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

  const POUCH = M(["#6c749c", "#98a0c0", "#c0c8e0", "#e0e6f4", "#f4f7ff", "#ffffff"], TX.grain, 0.6);
  const PLATE = M(["#4c5c94", "#6c80b4", "#8ca4d0", "#acc4e8", "#cce0f8"], TX.soft, 0.8);
  const WING = M(["#0c2864", "#14449c", "#1c68d0", "#2c90f0", "#64bcff", "#bce8ff"], TX.soft, 1.2);
  const TOOTH = M(["#8c98c4", "#b4c0e0", "#d8e4f8", "#f4f9ff", "#ffffff"], TX.soft, 1);
  function tooth(x, y, up) {
    const d = up ? 1 : -1;
    for (const s of [-1, 1]) cap(x + s * 5, y - d * 1, x + s * 7, y - d * 13, 4, 1.4, TOOTH);
    ball(x, y + d * 4, 11, 9, TOOTH);
    ball(x - 5, y + d * 9, 5, 4, TOOTH); ball(x + 5, y + d * 9, 5, 4, TOOTH);
    curve([[x - 4, y + d * 5], [x, y + d * 2], [x + 4, y + d * 5]], "#8ca4d0");
    px(x - 6, y + d * 2, "#ffffff"); px(x - 5, y + d * 1, "#ffffff");
  }
  function pouch() {
    rr(14, 40, 136, 96, 20, M(["#48507c", "#646c98", "#8890b4", "#a8b0cc"]), 4, 0.5);
    rr(14, 32, 136, 98, 20, POUCH, 7, 0.62);
    for (let x = 34; x < 132; x += 6) { line(x, 35, x, 39, "#98a0c0", 2); line(x + 2, 35, x + 2, 39, "#ffffff"); line(x, 123, x, 127, "#98a0c0", 2); line(x + 2, 123, x + 2, 127, "#ffffff"); }
    for (let y = 52; y < 112; y += 6) { line(17, y, 21, y, "#98a0c0", 2); line(17, y + 2, 21, y + 2, "#ffffff"); line(142, y, 146, y, "#98a0c0", 2); line(142, y + 2, 146, y + 2, "#ffffff"); }
    rr(25, 42, 114, 78, 13, POUCH, 3, 0.4);
    rr(28, 45, 108, 72, 11, PLATE, 3, 0.52);
    curve([[20, 56], [23, 42], [34, 36], [56, 34]], "#ffffff", 2);
  }
  function teethLayer() {
    for (const x of [46, 118]) { tooth(x, 65, true); tooth(x, 97, false); }
  }
  function wing() {
    rr(65, 56, 38, 68, 12, WING, 3, 0.28);
    rr(62, 46, 38, 68, 13, WING, 8, 0.56);
    rr(68, 53, 26, 54, 8, WING, 2, 0.68);
    for (let y = 62; y < 102; y += 7) { line(73, y, 89, y, "#14449c", 2); line(73, y + 2, 89, y + 2, "#64bcff"); }
    curve([[66, 72], [66, 56], [71, 50], [84, 49]], "#bce8ff", 2);
    ball(69, 56, 2.6, 4, "#e8f8ff", 0.7); px(68, 54, "#ffffff");
  }
  function scene(t) {
    const bob = Math.round(wave(t, 48) * 3);
    const k = t / 36, sx = Math.round(20 + k * 124);
    stamp("pouch", pouch, 0, bob, "#20244c");
    if (t < 36) {
      stamp("teeth", teethLayer, 0, bob, "#48588c");
      // 走査前の範囲は暗く残す
      for (let y = 46 + bob; y < 116 + bob; y++) for (let x = Math.max(29, sx + 1); x < 135; x++) {
        const i = y * S + x;
        if ((x + y) % 2 === 0) fb[i] = dim(fb[i]);
      }
    } else stamp("teeth", teethLayer, 0, bob, "#48588c");
    stamp("wing", wing, 0, bob, "#081438", true);
    if (t < 36) {
      part(() => {
        line(sx, 24 + bob, sx, 138 + bob, "#5cf0ff", 4);
        line(sx, 30 + bob, sx, 132 + bob, "#ffffff", 2);
        ball(sx, 23 + bob, 4, 4, "#c8fcff"); ball(sx, 139 + bob, 4, 4, "#c8fcff");
      }, "#1474b4");
      for (let i = 0; i < 9; i++) {
        const y = 38 + i * 11 + bob, d = 6 + ((i * 7 + t * 3) % 12);
        if (sx - d > 18) part(() => rect(sx - d, y, 3, 2, "#5cf0ff"), "#1474b4");
      }
    }
    spark(132, 42 + bob, 14 * pulse(t, 35, 39, 41, 47), "#8fe8ff");
    spark(34, 112 + bob, 10 * pulse(t, 39, 42, 44, 48), "#8fe8ff");
    spark(140, 146, 7 * pulse(t, 8, 12, 16, 22), "#8fe8ff");
    spark(24, 24, 7 * pulse(t, 20, 24, 28, 34), "#8fe8ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dental_bite_wing_film_hi;
},
function(){
const ui_web_color_palette_wheel_hi = (() => {
  // 六色の輪がくるりと回転する配色ホイールUI　12fps・48コマ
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

  const HUES = [
    ["#7c1430", "#b01c34", "#e43440", "#ff6458", "#ffac9c"], ["#943808", "#cc540c", "#f87c1c", "#ffa844", "#ffd898"],
    ["#a06c04", "#d89c0c", "#ffcc20", "#ffe45c", "#fff8b4"], ["#0c5834", "#167c40", "#2cac50", "#5cd470", "#b4f4a8"],
    ["#142c80", "#1c4cb4", "#2c74e8", "#58a4ff", "#b4dcff"], ["#3c1870", "#5c28a0", "#8440cc", "#b06cec", "#e0b8ff"]
  ].map(c => M(c, TX.none, 0, 1.1));
  const CHROME = M(["#646c94", "#949cc0", "#c4cce4", "#eaeefa", "#ffffff"], TX.brush, 1);
  const CX = 82, CY = 84, R = 62, H = 33;
  const hueAt = a => Math.floor(((a / TAU * 6) % 6 + 6) % 6);
  let cells = null;
  // 角度と陰影は一度だけ計算し、毎コマは回転角だけを足す
  function prepare() {
    cells = [];
    for (let y = CY - R; y <= CY + R + 7; y++) for (let x = CX - R; x <= CX + R; x++) {
      const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
      if (d > R || d < H) {
        const e = Math.hypot(dx, dy - 6);
        if (e <= R && e >= H) cells.push({ x, y, a: Math.atan2(dy - 6, dx), d: e, v: 0.08 - dx / R * 0.08, side: true });
        continue;
      }
      const light = (-dx - dy * 1.2) / (d * 1.56), out = R - d, inn = d - H;
      let v = 0.52 + light * 0.2;
      if (out < 6) v += light * 0.34 * (1 - out / 6);
      if (inn < 6) v -= light * 0.34 * (1 - inn / 6);
      cells.push({ x, y, a: Math.atan2(dy, dx), d, v, side: false });
    }
  }
  function scene(t) {
    const spin = t / 48 * TAU;
    if (!cells) prepare();
    part(() => {
      const white = col("#ffffff");
      for (const c of cells) {
        const turn = ((c.a - spin) / TAU * 6 % 6 + 6) % 6, k = Math.floor(turn) % 6, local = turn - Math.floor(turn);
        let v = c.v;
        if (!c.side) {
          if (local * c.d * TAU / 6 < 1.6) { put(c.x, c.y, white); continue; }
          if ((1 - local) * c.d * TAU / 6 < 2) v -= 0.24;
        }
        put(c.x, c.y, tone(HUES[k], v, c.x, c.y));
      }
    }, "#1c1030", true);
    arc(CX, CY, R - 7, R - 7, Math.PI * 1.08, Math.PI * 1.36, "#ffffff", 3);
    arc(CX, CY, R - 7, R - 7, Math.PI * 1.42, Math.PI * 1.46, "#ffffff", 3);
    arc(CX, CY, H + 5, H + 5, 0.15, 0.85, "#ffffff", 2);
    const top = hueAt(-Math.PI / 2 - spin);
    stamp("hub", () => { ball(CX, CY, 27, 27, CHROME); ball(CX, CY, 23, 23, "#646c94"); }, 0, 0, "#1c1030", true);
    part(() => {
      ball(CX, CY, 21, 21, HUES[top]);
      ball(CX - 8, CY - 10, 6, 3.6, "#ffffff", -0.6);
      px(CX - 14, CY - 2, "#ffffff");
      arc(CX, CY, 16, 16, 0.3, 1.3, "#ffffff");
    }, "#1c1030");
    const bounce = Math.round(wave(t, 12) * 1);
    part(() => {
      ball(CX, CY - (R + H) / 2, 13, 13, CHROME);
    }, "#1c1030", true);
    part(() => {
      ball(CX, CY - (R + H) / 2, 8, 8, HUES[top]);
      ball(CX - 3, CY - (R + H) / 2 - 3, 2.4, 2, "#ffffff");
    }, "#2c2048");
    part(() => poly([[CX - 7, 10 + bounce], [CX + 7, 10 + bounce], [CX, 20 + bounce]], CHROME, 2, 0.8), "#1c1030");
    spark(CX + 12, CY - (R + H) / 2 - 10, 9 * pulse(t % 24, 2, 7, 10, 18));
    spark(24, 30, 7 * pulse(t, 10, 14, 17, 23));
    spark(140, 140, 8 * pulse(t, 30, 35, 38, 44));
    spark(142, 34, 6 * pulse(t, 40, 43, 45, 48));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_color_palette_wheel_hi;
},
function(){
const toy_pop_beads_chain_hi = (() => {
  // ぱちんと繋いで輪を作るカラフル連結ビーズ　12fps・48コマ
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

  const COL = [
    ["#741028", "#ac1c30", "#dc343c", "#ff645c", "#ffc0b4"], ["#8c5804", "#c4840c", "#f4b41c", "#ffd848", "#fff6a8"],
    ["#0c5430", "#16783c", "#2ca84c", "#58d060", "#c0f4a0"], ["#10307c", "#1c4cb0", "#2c78e4", "#54a8ff", "#c0e4ff"],
    ["#3c1870", "#5c2ca4", "#8848d0", "#b474f0", "#ecc8ff"]
  ].map(c => M(c, TX.soft, 1.6, 0.6));
  const CX = 82, CY = 84;
  function bead(i) {
    const m = COL[i % 5], x = 82, y = 82;
    if (i % 2) {
      const p = [];
      for (let k = 0; k < 10; k++) { const b = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 11.5 : 19; p.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); }
      poly(p, m, 4, 0.56);
      for (let k = 0; k < 5; k++) { const b = -Math.PI / 2 + k * TAU / 5; ball(x + Math.cos(b) * 14.5, y + Math.sin(b) * 14.5, 3.6, 3.6, m); }
      ball(x, y, 10, 10, m);
    } else {
      for (let k = 0; k < 8; k++) { const b = k * TAU / 8 + 0.2; ball(x + Math.cos(b) * 13, y + Math.sin(b) * 13, 4.6, 4.6, m); }
      ball(x, y, 13.6, 13.6, m);
      arc(x, y, 9.5, 9.5, 0.2, 1.5, ["#ac1c30", "#c4840c", "#16783c", "#1c4cb0", "#5c2ca4"][i % 5], 2);
    }
    ball(x - 4.5, y - 5, 3.4, 2.4, "#ffffff", -0.7);
    px(x - 6, y, "#ffffff");
  }
  function scene(t) {
    const open = t < 6 ? 0 : t < 18 ? ease((t - 6) / 12) : t < 26 ? 1 : t < 29 ? 1 - (t - 25) / 4 : 0;
    const bounce = t >= 29 && t < 41 ? [8, 5, 0, -4, -6, -4, 0, 2, 4, 2, 0, -2][t - 29] : 0;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a0 = -Math.PI / 2 + (i + 0.5) * TAU / 10;
      const a = a0 + open * 0.3 * (1 - (i + 0.5) / 5);
      const sq = bounce > 0 ? 1 - bounce * 0.008 : 1;
      pts.push([CX + Math.cos(a) * 51, CY + Math.sin(a) * 50 * sq + bounce * 0.5]);
    }
    const link = (p, q, i) => part(() => {
      cap(p[0], p[1], q[0], q[1], 5.4, 5.4, COL[i % 5]);
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      ball(mx, my, 7, 7, COL[i % 5]);
    }, "#200c28");
    for (let i = 0; i < 9; i++) link(pts[i], pts[i + 1], i);
    const a = pts[0], z = pts[9];
    if (open < 0.05) link(z, a, 9);
    else {
      const ux = (a[0] - z[0]), uy = (a[1] - z[1]), l = Math.hypot(ux, uy) || 1;
      const ex = z[0] + ux / l * 19, ey = z[1] + uy / l * 19;
      part(() => { cap(z[0], z[1], ex, ey, 4.4, 3.4, COL[4]); ball(ex, ey, 5.4, 5.4, COL[4]); }, "#200c28");
      part(() => { ball(a[0] - 13, a[1] + 2, 6, 7.6, COL[0]); ball(a[0] - 15, a[1] + 2, 2.8, 4, "#4c0c20"); }, "#200c28");
    }
    const order = [...pts.keys()].sort((i, j) => pts[i][1] - pts[j][1]);
    for (const i of order) stamp("b" + i, () => bead(i), pts[i][0] - 82, pts[i][1] - 82, "#200c28", true);
    const jy = 34 + bounce;
    spark(CX, jy, 14 * pulse(t, 27, 29, 32, 37));
    if (t >= 28 && t < 35) {
      for (const [dx, dy] of [[-22, -12], [22, -12], [-25, 6], [25, 6]]) {
        const k = (t - 27) / 9;
        part(() => line(CX + dx * k, jy + dy * k, CX + dx * (k + 0.28), jy + dy * (k + 0.28), "#ffd434", 3), "#8a3a0c");
      }
    }
    spark(CX - 4, CY, 10 * pulse(t, 8, 13, 16, 22), "#ffc0e0");
    spark(CX + 14, CY + 12, 7 * pulse(t, 38, 42, 44, 48), "#a0e0ff");
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_pop_beads_chain_hi;
},
function(){
const shut_the_box_wooden_hi = (() => {
  // 数字札を倒して遊ぶ木製の箱閉じ盤　12fps・48コマ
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

  const WOOD = M(["#34140a", "#582410", "#843c18", "#ac5a24", "#d07e34", "#ecaa58", "#ffcc80"], TX.wood, 0.3);
  const WOODV = M(["#34140a", "#582410", "#843c18", "#ac5a24", "#d07e34", "#ecaa58"], TX.woodV, 0.3);
  const TILEM = M(["#7c5428", "#b08444", "#dcb46c", "#f4d898", "#fff0c4", "#fffce8"], TX.wood, 0.6);
  const FELT = M(["#08301e", "#0e482c", "#15663c", "#1f844a", "#30a05c"], TX.felt, 0, 1);
  const BRASS = M(["#6a3a08", "#a46c10", "#dc9e1c", "#ffc930", "#ffee90"], TX.brush, 1);
  const DIE = M(["#8c90b4", "#b4b8d4", "#dcdfee", "#f6f7ff", "#ffffff"], TX.soft, 0.6);
  function box() {
    // 奥の壁
    poly([[22, 22], [142, 22], [144, 72], [20, 72]], WOOD, 4, 0.56);
    rr(28, 27, 108, 44, 2, FELT, 3, 0.34);
    line(24, 24, 140, 24, "#ffcc80");
    // 盤面
    poly([[20, 72], [144, 72], [154, 132], [10, 132]], WOOD, 3, 0.6);
    poly([[28, 76], [136, 76], [142, 127], [22, 127]], FELT, 3, 0.58);
    poly([[28, 76], [136, 76], [136, 83], [27, 83]], FELT, 0, 0.3);
    line(20, 72, 10, 132, "#ffcc80", 2); line(143, 72, 153, 132, "#582410", 2);
    for (const [x, y] of [[24, 28], [139, 28]]) { ball(x, y, 2.8, 2.8, BRASS); px(x - 1, y - 1, "#ffffff"); }
  }
  function lip() {
    poly([[10, 131], [154, 131], [152, 146], [147, 150], [17, 150], [12, 146]], WOOD, 4, 0.48);
    line(12, 132, 152, 132, "#ffcc80");
    for (const x of [13, 141]) { rr(x, 137, 11, 12, 2, BRASS, 3, 0.55); ball(x + 5, 143, 2, 2, "#6a3a08"); px(x + 4, 142, "#ffee90"); }
    rr(73, 135, 18, 8, 2, BRASS, 2, 0.6); ball(82, 139, 2.4, 2.4, "#6a3a08");
  }
  const MARK = [["#b41c34", 1], ["#1c3c84", 2], ["#14643c", 3]];
  function tile(i, f) {
    const x = 29 + i * 12, hinge = 72;
    if (f < 0.55) {
      const h = Math.round(42 * (1 - f * 1.45)), y = hinge - h;
      rr(x, y, 10, h, 2, TILEM, 2, 0.66 - f * 0.4);
      if (h > 26) {
        const [c, n] = MARK[i % 3];
        for (let k = 0; k < n; k++) { ball(x + 4.5, y + 7 + k * 8, 2.8, 2.8, c); px(x + 3, y + 6 + k * 8, "#ffffff"); }
        rect(x + 2, hinge - 6, 6, 2, "#b08444");
      }
    } else {
      const k = (f - 0.55) / 0.45, h = Math.round(6 + k * 25), sk = (i - 4) * k * 1.3;
      poly([[x, hinge], [x + 9, hinge], [x + 9 + sk, hinge + h], [x + sk, hinge + h]], TILEM, 2, 0.5);
      poly([[x + sk, hinge + h], [x + 9 + sk, hinge + h], [x + 9 + sk, hinge + h + 4], [x + sk, hinge + h + 4]], TILEM, 0, 0.3);
      line(x + 3 + sk * 0.5, hinge + 4, x + 3 + sk * 0.9, hinge + h - 3, "#fff0c4");
    }
  }
  function die(x, y, n, hop) {
    part(() => ball(x + 14, y + 25, 15 - hop * 0.4, 4.4, "#08301e"), null);
    const yy = y - hop;
    part(() => {
      poly([[x + 4, yy - 5], [x + 27, yy - 5], [x + 22, yy], [x, yy]], DIE, 1, 0.9);
      poly([[x + 22, yy], [x + 27, yy - 5], [x + 27, yy + 17], [x + 22, yy + 22]], DIE, 1, 0.3);
      rr(x, yy, 23, 23, 4, DIE, 4, 0.66);
      const dots = [[[11, 11]], [[5, 5], [17, 17]], [[5, 5], [11, 11], [17, 17]], [[5, 5], [17, 5], [5, 17], [17, 17]], [[5, 5], [17, 5], [11, 11], [5, 17], [17, 17]]][n];
      for (const [a, b] of dots) { const r = n === 0 ? 4.4 : 2.6; ball(x + a, yy + b, r, r, n === 0 ? "#d0203c" : "#251728"); px(x + a - 1, yy + b - 1, n === 0 ? "#ff9c9c" : "#646084"); }
    }, "#251728", true);
  }
  function scene(t) {
    stamp("box", box, 0, 0, "#1c0804");
    const fall = [];
    for (let i = 0; i < 9; i++) {
      const start = i === 2 ? 6 : i === 4 ? 13 : i === 6 ? 20 : -1;
      let f = 0;
      if (start >= 0) f = t < start ? 0 : t < start + 5 ? ((t - start) / 5) ** 2 : t < 38 ? 1 : t < 46 ? 1 - (t - 37) / 9 : 0;
      const q = Math.round(f * 10);
      stamp("t" + i + "_" + q, () => tile(i, q / 10), 0, 0, "#2c1004", true);
      if (start >= 0 && t >= start + 5 && t < start + 9) fall.push([i, t - start - 4]);
    }
    part(() => { cap(26, 72, 138, 72, 2.6, 2.6, BRASS); }, "#2c1004");
    for (const [i, d] of fall) {
      const x = 33 + i * 12 + (i - 4) * 1.3;
      part(() => { line(x - 7 - d * 2, 106 + d, x - 10 - d * 2, 110 + d, "#fff4b0", 2); line(x + 8 + d * 2, 106 + d, x + 11 + d * 2, 110 + d, "#fff4b0", 2); }, "#6a4408");
    }
    const rolling = t > 0 && t < 6;
    const hop = rolling ? Math.round(Math.sin(t / 6 * Math.PI) * 12) : 0;
    die(42, 101, rolling ? (t + 2) % 5 : 2, hop);
    die(96, 103, rolling ? (t + 4) % 5 : 4, rolling && t > 1 ? Math.max(0, hop - 3) : 0);
    stamp("lip", lip, 0, 0, "#1c0804", true);
    spark(142, 18, 9 * pulse(t, 28, 32, 35, 40));
    spark(16, 138, 7 * pulse(t, 8, 12, 14, 20));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return shut_the_box_wooden_hi;
},
function(){
const electric_herb_infuser_hi = (() => {
  // ハーブ油を抽出する卓上ボタニカル器　12fps・48コマ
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

  const STEEL = M(["#3c4268", "#5c6490", "#848cb4", "#b0b8d4", "#d8def0", "#f6f8ff", "#ffffff"], TX.brushV, 0.8);
  const BASE = M(["#0e0a1a", "#1c172c", "#302a44", "#4a4260", "#746c8c", "#a49cbc"], TX.soft, 1);
  const GREEN = M(["#06301c", "#0e4c30", "#187042", "#2c9c54", "#58c468", "#9ce884", "#e0ffc0"], TX.grain, 1);
  const GLOW = [M(["#0c3c28", "#146038", "#20884c", "#44b060", "#8cd884"], TX.none, 1), M(["#146038", "#24944c", "#48c45c", "#8ce874", "#d4ffac"], TX.none, 1), M(["#2c9c4c", "#60d864", "#a4f47c", "#e0ffac", "#ffffff"], TX.none, 1)];
  const CX = 76;
  function tube(x, x0, x1, base) { const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2); return base + Math.cos((u + 0.4) * 1.45) * 0.46 - 0.08 + (Math.abs(u + 0.5) < 0.07 ? 0.3 : 0) + (u > 0.84 ? 0.14 : 0); }
  function body() {
    // 取っ手
    arc(112, 98, 25, 28, -1.45, 1.45, "#187042", 11);
    arc(111, 97, 25, 28, -1.4, 0.4, "#58c468", 4);
    arc(112, 96, 27, 29, -1.1, -0.1, "#e0ffc0", 1);
    rr(105, 66, 16, 12, 3, GREEN, 3, 0.55); rr(105, 118, 16, 12, 3, GREEN, 3, 0.45);
    area(36, 62, 118, 140, STEEL, (x, y) => {
      const k = (y - 64) / 70, hw = 36 + k * 5;
      const c = Math.sqrt(Math.max(0, 1 - ((x - CX) / hw) ** 2));
      if (Math.abs(x - CX) > hw || y > 132 + c * 6 || y < 62) return null;
      let v = tube(x, CX - hw, CX + hw, 0.42);
      const d = y - c * 6;
      if (d === 72 || d === 122) v -= 0.3; else if (Math.round(d) === 73 || Math.round(d) === 123) v += 0.24;
      return v;
    });
    // 台座
    ball(CX, 140, 46, 10, BASE);
    area(CX - 46, 131, CX + 46, 142, BASE, (x, y) => {
      const u = (x - CX) / 46, c = Math.sqrt(Math.max(0, 1 - u * u));
      return Math.abs(u) <= 1 && y >= 127 + c * 8 ? tube(x, CX - 46, CX + 46, 0.34) : null;
    });
    arc(CX, 134, 43, 7, 0.1, Math.PI - 0.1, "#a49cbc");
    for (const [x, c] of [[62, "#ff6450"], [76, "#ffc830"], [90, "#44c4f4"]]) { ball(x, 144, 3.4, 2.4, c); px(x - 1, 143, "#ffffff"); }
    // ふた
    ball(CX, 63, 39, 9, BASE);
    area(CX - 34, 40, CX + 34, 62, STEEL, (x, y) => {
      const u = (x - CX) / 34, v = (y - 63) / 22, d = u * u + v * v;
      if (d > 1) return null;
      return 0.5 - u * 0.3 - v * 0.34 + (Math.hypot(u + 0.45, v + 0.62) < 0.2 ? 0.28 : 0) + (d > 0.86 ? -0.12 : 0);
    });
    arc(CX, 58, 33, 6, 0.15, Math.PI - 0.15, "#5c6490"); arc(CX, 59, 33, 6, 0.2, Math.PI - 0.2, "#ffffff");
    rr(CX - 9, 34, 19, 9, 3, GREEN, 3, 0.55);
    ball(CX, 34, 13, 5, GREEN);
    // 表示ランプの枠
    ball(CX, 96, 22, 22, STEEL); ball(CX, 96, 18, 18, "#3c4268"); ball(CX, 96, 16, 16, BASE);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; px(CX + Math.cos(a) * 19.5, 96 + Math.sin(a) * 19.5, "#3c4268"); }
  }
  function leaf(x, y, a, n) {
    const c = Math.cos(a), s = Math.sin(a), P = (p, q) => [x + c * p - s * q, y + s * p + c * q];
    part(() => {
      poly([P(-n, 0), P(-n * 0.45, -n * 0.52), P(n * 0.3, -n * 0.45), P(n, 0), P(n * 0.3, n * 0.45), P(-n * 0.45, n * 0.52)], GREEN, 3, 0.58);
      line(...P(-n - 3, 0), ...P(n * 0.6, 0), "#e0ffc0");
    }, "#06301c", true);
  }
  function scene(t) {
    const glow = 0.5 + 0.5 * wave(t, 24);
    stamp("body", body, 0, 0, "#141028");
    const m = GLOW[Math.min(2, Math.floor(glow * 3))];
    part(() => {
      ball(CX, 96, 12.5, 12.5, m);
      ball(CX - 4, 91, 3.6, 2.4, "#ffffff", -0.6);
      arc(CX, 96, 9, 9, 0.3, 1.4, "#e0ffc0");
    }, "#06241c");
    if (glow > 0.6) part(() => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t / 48 * TAU / 4; line(CX + Math.cos(a) * 24, 96 + Math.sin(a) * 24, CX + Math.cos(a) * (26 + glow * 3), 96 + Math.sin(a) * (26 + glow * 3), "#8ce874", 2); } }, "#14542c");
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      const x = CX + Math.sin(u * TAU + i * 2.1) * (5 + u * 30) + (i - 2.5) * 3, y = 30 - Math.sin(u * Math.PI / 2) * 12 + (i % 2) * 4;
      if (i % 2) leaf(x, y + (1 - u) * 4, u * 6 + i, u > 0.8 ? 6 : 10);
      else part(() => { const r = u > 0.75 ? 2 : 3.6; ball(x, y, r, r, "#b4f88c"); px(x - 1, y - 1, "#ffffff"); }, "#1c7840");
    }
    for (const [x0, ph] of [[46, 0], [106, 2.4]]) {
      const p = [];
      for (let k = 0; k <= 5; k++) p.push([x0 + Math.sin(k * 1.3 - t / 24 * TAU + ph) * 4, 56 - k * 7]);
      part(() => curve(p, "#e4fff0", 2), "#3c8c70");
    }
    leaf(26, 126, -2.0 + wave(t, 48) * 0.05, 14); leaf(22, 143, 2.9, 12);
    leaf(138, 143, -0.4 - wave(t, 48) * 0.05, 11);
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_herb_infuser_hi;
},
function(){
const archival_binder_screws_hi = (() => {
  // 書類を束ねて留める真鍮の組ねじ束　12fps・48コマ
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

  const BRASS = M(["#4c2806", "#7c480a", "#b47a12", "#e4aa1e", "#ffd23c", "#ffee84", "#fffce4"], TX.brush, 1.4);
  const PAPER = M(["#a8947c", "#c8b89c", "#e4d8bc", "#f6eeda", "#fffaf0"], TX.grain, 0);
  const THREAD = M(["#444a6c", "#6c7498", "#a4acc8", "#d8def0", "#ffffff"], TX.none, 1);
  function paper() {
    poly([[12, 122], [152, 122], [152, 142], [146, 150], [18, 150], [12, 142]], PAPER, 3, 0.4);
    for (let y = 126; y < 148; y += 4) { line(13, y, 151, y, "#a8947c"); line(13, y + 1, 151, y + 1, "#f6eeda"); }
    poly([[32, 62], [132, 62], [152, 124], [12, 124]], PAPER, 2, 0.8);
    line(33, 63, 131, 63, "#fffaf0");
    for (let y = 70; y < 90; y += 6) for (let x = 46; x < 112; x += 9) if (hash(x, y) > 0.2) line(x, y, x + 5 + hash(y, x) * 3, y, "#c8b89c");
  }
  function post(x, y, r, h, lift, rot) {
    const ry = r * 0.46, top = y - h - lift, sw = r * 0.44;
    part(() => ball(x + 5, y + 3, r + 4, ry + 2, "#a8947c"), null);
    part(() => {
      ball(x, y + 2, r, ry, BRASS);
      ball(x, y - 1, r * 0.92, ry * 0.86, BRASS);
    }, "#3c1c04", true);
    part(() => cap(x, y - h + 4, x, y - 3, sw, sw, BRASS), "#3c1c04", true);
    if (lift > 1) part(() => {
      area(x - sw * 0.66, top + 2, x + sw * 0.66, y - h + 2, THREAD, (i, j) => 0.6 - (i - x) / sw * 0.4 + ((j * 1 + Math.round((i - x) * 0.4) + Math.round(rot * 3)) % 4 === 0 ? -0.34 : ((j + Math.round((i - x) * 0.4) + Math.round(rot * 3)) % 4 === 1 ? 0.2 : 0)));
    }, "#20243c");
    part(() => {
      const hh = r * 0.32;
      ball(x, top, r, ry, BRASS);
      area(x - r, top - hh, x + r, top, BRASS, (i) => { const u = (i - x) / r; return Math.abs(u) <= 1 ? 0.5 + Math.cos((u + 0.4) * 1.5) * 0.4 - 0.1 + (Math.round(i - x + rot * r) % 5 === 0 ? -0.2 : 0) : null; });
      ball(x, top - hh, r, ry, BRASS);
    }, "#3c1c04", true);
    const cy = top - r * 0.32;
    arc(x, cy, r - 3, ry - 2, Math.PI * 1.08, Math.PI * 1.6, "#fffce4", 2);
    arc(x, cy, r - 3, ry - 2, 0.1, Math.PI * 0.55, "#b47a12");
    const c = Math.cos(rot) * (r - 4), s = Math.sin(rot) * (ry - 2);
    line(x - c, cy - s, x + c, cy + s, "#4c2806", 3);
    line(x - c * 0.9, cy - s * 0.9 + 2, x + c * 0.9, cy + s * 0.9 + 2, "#ffee84");
  }
  function scene(t) {
    stamp("paper", paper, 0, 0, "#3c2c30");
    const u = t < 24 ? ease(t / 24) : t < 34 ? 1 : 1 - ease((t - 34) / 14);
    const spin = u * TAU * 2;
    post(46, 80, 15, 22, 0, 0.5);
    post(118, 80, 15, 22, 0, -0.45);
    post(82, 107, 22, 26, Math.round(30 * (1 - u)), spin);
    post(34, 120, 14, 14, 0, -0.62);
    post(130, 120, 14, 14, 0, 0.72);
    if (t >= 2 && t < 22) {
      const y = 107 - 26 - Math.round(30 * (1 - u)) - 7;
      for (const o of [0, Math.PI]) part(() => arc(82, y, 31, 14, spin + o, spin + o + 0.9, "#ffd23c", 2), "#8a3a0c");
    }
    spark(82, 62, 14 * pulse(t, 23, 26, 29, 35));
    spark(40, 46, 9 * pulse(t, 6, 10, 13, 19));
    spark(140, 98, 8 * pulse(t, 36, 39, 42, 47));
    spark(124, 50, 7 * pulse(t, 14, 17, 19, 24));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archival_binder_screws_hi;
},
function(){
const kitchen_pot_rack_hanging_hi = (() => {
  // 天井から銅鍋を吊るす鉄枠ハンガー棚　12fps・48コマ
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

  const COPPER = M(["#4c140c", "#7c2812", "#ac441c", "#d4682c", "#f49048", "#ffbc7c", "#ffe8cc"], TX.grain, 1.6, 0.7);
  const INSIDE = M(["#3c100c", "#5c1c10", "#842c14", "#a84420"], TX.brush);
  const IRON = M(["#0e0a1a", "#1e1830", "#342e4c", "#524c70", "#8a84ac", "#c4c0e0"], TX.grain, 1);
  const BRASS = M(["#6a3a08", "#a46c10", "#dc9e1c", "#ffc930", "#ffee90"], TX.brush, 1);
  function chain(x0, y0, x1, y1) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4.6));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (i % 2) cap(x, y - 2.6, x, y + 2.6, 1.3, 1.3, IRON);
      else { ball(x, y, 3, 3.6, IRON); ball(x, y, 1, 1.6, "#0e0a1a"); }
    }
  }
  function backFrame() {
    ball(82, 13, 6, 6, IRON); ball(82, 13, 2.6, 2.6, "#0e0a1a");
    arc(82, 48, 65, 12, Math.PI, TAU, "#342e4c", 5);
    arc(82, 47, 65, 12, Math.PI + 0.1, TAU - 0.1, "#8a84ac");
    chain(78, 17, 38, 39); chain(86, 17, 126, 39);
    chain(80, 19, 64, 57); chain(84, 19, 100, 57);
  }
  function frontFrame() {
    arc(82, 48, 65, 12, 0, Math.PI, "#342e4c", 6);
    arc(82, 46, 65, 12, 0.12, Math.PI - 0.12, "#c4c0e0");
    arc(82, 50, 65, 12, 0.12, Math.PI - 0.12, "#1e1830", 2);
    for (const x of [37, 82, 127]) {
      const y = 48 + 12 * Math.sqrt(1 - ((x - 82) / 65) ** 2);
      rr(x - 4, y - 5, 9, 10, 2, BRASS, 2, 0.6); ball(x, y, 1.6, 1.6, "#6a3a08");
    }
    for (const x of [17, 147]) ball(x, 48, 5, 5, BRASS);
  }
  // 吊り鍋（基準位置 x=82, フック y=60）
  function skillet() {
    cap(82, 68, 82, 92, 4.4, 3.4, COPPER);
    ball(82, 72, 1.8, 2.6, "#4c140c");
    ball(82, 112, 22, 22, COPPER);
    ball(82, 112, 18, 18, "#7c2812");
    ball(83, 113, 16.5, 16.5, INSIDE);
    arc(82, 112, 20, 20, 3.3, 4.6, "#ffe8cc", 2);
    arc(82, 112, 13, 13, 0.2, 1.3, "#d4682c");
    arc(83, 113, 8, 8, 3.4, 4.5, "#a84420", 2);
  }
  function saucepan() {
    line(64, 101, 82, 68, "#d4682c", 3); line(100, 101, 82, 68, "#d4682c", 3);
    line(65, 100, 81, 70, "#ffbc7c");
    area(60, 101, 104, 134, COPPER, (x, y) => {
      const u = (x - 82) / 21;
      if (Math.abs(u) > 1 || y > 127 + 6 * Math.sqrt(1 - u * u)) return null;
      return 0.46 + Math.cos((u + 0.42) * 1.5) * 0.4 - 0.12 + (Math.abs(u + 0.5) < 0.08 ? 0.32 : 0) + (u > 0.84 ? 0.16 : 0);
    });
    rr(58, 98, 49, 7, 3, COPPER, 3, 0.66);
    for (const x of [68, 96]) { ball(x, 108, 2, 2, BRASS); }
    for (let y = 112; y < 126; y += 6) for (let x = 68; x < 98; x += 7) ball(x + (y % 12 ? 3 : 0), y, 1.4, 1.4, "#d4682c");
  }
  function pot() {
    ball(82, 68, 4, 4, BRASS);
    arc(58, 104, 8, 8, 1.4, 4.9, "#d4682c", 4); arc(106, 104, 8, 8, -1.8, 1.8, "#ac441c", 4);
    area(56, 92, 108, 138, COPPER, (x, y) => {
      const u = (x - 82) / 24;
      if (Math.abs(u) > 1 || y > 129 + 8 * Math.sqrt(1 - u * u) - (Math.abs(u) > 0.9 ? 3 : 0)) return null;
      let v = 0.46 + Math.cos((u + 0.42) * 1.5) * 0.4 - 0.12 + (Math.abs(u + 0.5) < 0.07 ? 0.34 : 0) + (u > 0.85 ? 0.18 : 0);
      if (y === 118) v -= 0.22; if (y === 119) v += 0.2;
      return v;
    });
    rr(54, 89, 57, 7, 3, COPPER, 3, 0.66);
    ball(82, 89, 24, 10, COPPER);
    area(55, 89, 109, 96, COPPER, (x, y) => Math.abs(x - 82) <= 27 ? 0.66 - (x - 82) / 90 + (y === 91 ? 0.24 : y > 93 ? -0.22 : 0) : null);
    cap(82, 75, 82, 80, 2, 3, BRASS); ball(82, 73, 6, 4.4, BRASS);
  }
  function scene(t) {
    stamp("back", backFrame, 0, 0, "#0e0a1a");
    const hang = (key, fn, x, fy, len, phase, amp, edge) => {
      const s = wave(t, 48, phase) * amp;
      part(() => {
        line(x, fy, x + s * 0.4, fy + len, "#8a84ac", 2);
        arc(x, fy + 2, 3, 3, -1.8, 2.2, "#c4c0e0", 2);
      }, "#0e0a1a");
      stamp(key, fn, x + s - 82, fy + len - 68, "#2c0808", true);
    };
    hang("skillet", skillet, 39, 57, 9, 0, 3, true);
    hang("saucepan", saucepan, 123, 57, 7, 2.4, 3, true);
    stamp("front", frontFrame, 0, 0, "#0e0a1a", true);
    hang("pot", pot, 82, 62, 10, 1.2, 6, true);
    spark(72, 112, 9 * pulse(t, 4, 8, 11, 17));
    spark(26, 104, 8 * pulse(t, 20, 24, 27, 33));
    spark(140, 108, 7 * pulse(t, 34, 38, 41, 46));
  }

  return function(frame = 0) {
    fb.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(fb);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kitchen_pot_rack_hanging_hi;
}
]);
