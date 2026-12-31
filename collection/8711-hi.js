window.pixelBatch("8711-hi",[
function(){
const terr_badlands_hoodoo_stripes_hi = (() => {
  // 橙と白の縞層が削り出された悪地の岩丘　12fps・48コマ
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

  const RED = M("4a1410 702016 9c3420 c44e2a e07038 f49a54 ffc078", TX.stone);
  const ORANGE = M("6a2c10 964418 c46420 e8882c f8ac44 ffce6c ffe6a0", TX.stone);
  const OCHRE = M("6e4818 946824 bc8c34 dcb04c f0d070 fce89c", TX.stone);
  const WHITE = M("7c6458 a08878 c4ae9a e2d0bc f6e8d4 fff8ea", TX.stone);
  const DUSK = M("3a101c 581c28 7c2c30 a04438 bc6044", TX.stone);
  const SCRUB = M("24341c 3c5428 5c7834 849c48 b0c060", TX.fur);

  // 全部の岩で高さをそろえた地層
  const BANDS = [[34, RED], [42, WHITE], [51, ORANGE], [58, DUSK], [70, ORANGE], [76, WHITE], [90, RED], [97, OCHRE], [108, ORANGE], [113, WHITE], [124, RED], [132, DUSK], [141, ORANGE], [160, RED]];
  function strata(x, y) {
    const yy = y + Math.round(Math.sin(x * 0.07) * 2.2 + (noise(x * 0.09, 3) - 0.5) * 4);
    for (let i = 0; i < BANDS.length; i++) if (yy < BANDS[i][0]) return [BANDS[i][1], yy - (i ? BANDS[i - 1][0] : 0), BANDS[i][0] - yy];
    return [RED, 1, 1];
  }
  // prof は [y, 半幅] の列。雨の縦溝を刻んだ柱
  function spire(cx, prof, flute, seed) {
    const top = prof[0][0], bot = prof[prof.length - 1][0];
    const half = y => {
      let i = 1;
      while (i < prof.length - 1 && prof[i][0] < y) i++;
      const [y0, w0] = prof[i - 1], [y1, w1] = prof[i];
      const k = (y - y0) / (y1 - y0 || 1);
      return w0 + (w1 - w0) * k + (noise(seed, y * 0.22) - 0.5) * 3.4;
    };
    for (let y = top; y <= bot; y++) {
      const w = half(y);
      for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
        const u = (x - cx) / w;
        if (Math.abs(u) > 1) continue;
        const [m, up, down] = strata(x, y);
        const g1 = Math.sin((u * flute + noise(x * 0.1 + seed, y * 0.035) * 1.6) * Math.PI);
        let t = 0.6 - u * 0.3 - u * u * 0.16 + g1 * 0.17 - (Math.abs(g1) < 0.2 ? 0.12 : 0);
        if (up <= 1) t += 0.2;
        if (down <= 1) t -= 0.2;
        if (y < top + 2) t += 0.18;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function bush(x, y, r) {
    for (let i = 0; i < 16; i++) {
      const q = Math.PI + hash(i, x) * Math.PI, d = 0.4 + hash(x, i) * 0.8;
      line(x, y, x + Math.cos(q) * r * d * 1.3, y + Math.sin(q) * r * d, i % 3 ? "#5c7834" : "#b0c060", 1);
    }
    ell(x, y - 1, r * 0.8, r * 0.45, SCRUB);
  }

  function scene(f, a) {
    part("back", () => {
      spire(62, [[30, 11], [34, 20], [52, 22], [64, 19], [90, 25], [130, 30]], 3.5, 11);
      spire(110, [[46, 17], [52, 24], [70, 22], [92, 28], [130, 34]], 4, 23);
    }, "#2a0c10");
    // 頂きの硬い岩（帽子岩）を持つ尖塔
    part("hoodoo1", () => {
      spire(34, [[51, 4], [54, 11], [60, 12], [63, 6], [70, 8], [76, 5], [88, 11], [96, 8], [110, 14], [132, 19]], 2, 5);
    }, "#2a0c10");
    part("hoodoo2", () => {
      spire(92, [[61, 5], [64, 13], [70, 14], [73, 7], [82, 9], [87, 6], [100, 13], [106, 9], [118, 16], [136, 22]], 2.5, 41);
    }, "#2a0c10");
    part("hoodoo3", () => {
      spire(132, [[65, 5], [68, 10], [74, 9], [78, 4], [86, 7], [94, 5], [106, 10], [134, 16]], 2, 67);
    }, "#2a0c10");
    part("hoodoo4", () => {
      spire(58, [[86, 4], [89, 9], [95, 8], [98, 4], [105, 7], [112, 5], [124, 11], [136, 14]], 1.5, 83);
    }, "#2a0c10");
    // 手前の地形ブロック
    part("block", () => {
      const lip = x => 126 + Math.round(Math.sin(x * 0.09) * 3 + noise(x * 0.14, 9) * 5);
      for (let x = 12; x <= 152; x++) {
        const t0 = lip(x), b = 147 - (x < 15 || x > 149 ? 2 : 0);
        for (let y = t0; y <= b; y++) {
          if (y < t0 + 5) { put(x, y, shade(OCHRE, 0.74 - (y - t0) * 0.04 - (x - 82) / 500, x, y)); continue; }
          const [m, up, down] = strata(x, y);
          const groove = Math.sin(x * 0.42 + noise(x * 0.11, y * 0.08) * 5);
          let t = 0.54 - (x - 82) / 330 + (groove > 0.78 ? -0.2 : groove < -0.7 ? 0.12 : 0) - (y - t0) * 0.006;
          if (up <= 1) t += 0.16;
          if (down <= 1) t -= 0.16;
          if (y === t0 + 5) t -= 0.25;
          put(x, y, shade(m, t, x, y));
        }
      }
      for (let i = 0; i < 40; i++) {
        const x = 16 + hash(i, 61) * 130;
        ell(x, lip(x) + 2 + hash(3, i) * 2, 1 + hash(i, i) * 2, 1 + hash(i, 5), i % 2 ? RED : WHITE);
      }
      bush(22, 130, 7); bush(112, 131, 8); bush(143, 129, 5); bush(76, 134, 4);
    }, "#1e080c");
    // 雲
    const cx = Math.round(Math.sin(a) * 5);
    part("cloud", () => {
      const C = M("9c94b8 c4bed8 e4e0f0 faf8ff ffffff", TX.soft);
      ell(122, 25, 13, 8, C); ell(110, 29, 10, 6, C); ell(134, 29, 11, 6, C); cap(108, 31, 137, 31, 4, 4, C);
    }, "#5c5480", false);
    part("sun", () => { ell(27, 28, 10, 10, M("e88420 ffb430 ffd850 fff094 fffbd8", TX.none)); }, "#a8501c");
    // 風に舞う砂粒
    for (let i = 0; i < 46; i++) {
      const u = (f / 48 + hash(i, 5)) % 1;
      const x = 14 + u * 134, y = 44 + hash(7, i) * 86 + Math.sin(u * 9 + i) * 4 - u * 8;
      if (u < 0.06 || u > 0.94) continue;
      const c = i % 3 === 0 ? "#fff0c0" : i % 3 === 1 ? "#e8a454" : "#a85424";
      glow(x, y, c); glow(x + 1, y, c);
      if (i % 4 === 0) { glow(x - 2, y + 1, c); glow(x, y - 1, "#fffbe8"); glow(x - 4, y + 1, c); }
    }
    twinkle(f, 8, 31, 24, 6, "#ffe878", "#a8501c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return terr_badlands_hoodoo_stripes_hi;
},
function(){
const bg_lighthouse_storm_waves_hi = (() => {
  // 荒波と稲光に立ち向かう岬の白灯台の夜景　12fps・48コマ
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
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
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

  const SKY = M("060818 0c1028 141a3c 1e2854 2c3a6c 40528a", TX.none);
  const CLOUD = M("0a0c20 131836 20284e 323c68 4c5884 6c78a0", TX.soft);
  const SEA = M("040a1c 08162e 0e2646 163c62 245880 3c7c9c", TX.none);
  const FOAM = M("5c80a8 8cb0d0 bcd8ec e4f4fc ffffff", TX.speck);
  const ROCK = M("06060e 100e1c 1c1a2e 2e2a42 463e58 66566c", TX.stone);
  const WHITE = M("404466 666a90 9498bc c2c4dc e8e8f4 ffffff", TX.stone);
  const REDM = M("3c0c1c 641424 942430 c04040 e06c54", TX.stone);
  const DARK = M("080a14 14182a 242a42 3a4260", TX.none, 1);
  const LX = 58, LY = 50;
  const WOB = new Float32Array(AREA);

  function frameOk(x, y) {
    if (x < 10 || x > 153 || y < 12 || y > 151) return false;
    const cx = x < 22 ? 22 - x : x > 141 ? x - 141 : 0, cy = y < 24 ? 24 - y : y > 139 ? y - 139 : 0;
    return cx * cx + cy * cy <= 145;
  }
  function sky() {
    scan(10, 12, 153, 116, (x, y) => {
      if (!frameOk(x, y)) return 0;
      const n = noise(x * 0.04, y * 0.085) * 0.65 + noise(x * 0.11, y * 0.2) * 0.35;
      if (n > 0.5 && y < 96) {
        const under = noise(x * 0.04, (y + 4) * 0.085) * 0.65 + noise(x * 0.11, (y + 4) * 0.2) * 0.35;
        return shade(CLOUD, (n - 0.5) * 1.6 + 0.2 + (under < 0.52 ? 0.3 : 0), x, y);
      }
      return shade(SKY, 0.12 + (y - 12) / 130, x, y);
    });
  }
  function cape() {
    const rock = [[10, 101], [24, 94], [34, 97], [42, 88], [55, 85], [74, 88], [80, 99], [90, 103], [93, 116], [104, 126], [108, 140], [10, 144]];
    scan(10, 84, 110, 144, (x, y) => {
      if (!frameOk(x, y) || !inside(rock, x + 0.01, y + 0.02)) return 0;
      // 割れた岩面
      const cx = Math.floor((x + noise(x * 0.1, y * 0.1) * 9) / 11), cy = Math.floor((y + noise(y * 0.12, x * 0.12) * 8) / 9);
      let t = 0.2 + hash(cx, cy) * 0.46 - (x - 40) / 260;
      if (Math.floor((x - 1 + noise((x - 1) * 0.1, y * 0.1) * 9) / 11) !== cx) t += 0.22;
      if (Math.floor((y + 1 + noise((y + 1) * 0.12, x * 0.12) * 8) / 9) !== cy) t -= 0.26;
      if (!inside(rock, x + 0.01, y - 2)) t += 0.34;
      return shade(ROCK, t, x, y);
    });
    // 灯台の塔
    scan(LX - 14, 56, LX + 14, 90, (x, y) => {
      const w = 8.5 + (y - 56) * 0.13, u = (x - LX) / w;
      if (Math.abs(u) > 1) return 0;
      const red = y >= 66 && y < 75;
      return shade(red ? REDM : WHITE, 0.7 - u * 0.34 - u * u * 0.2 - (y < 60 ? 0.2 : 0), x, y);
    });
    for (let y = 60; y < 90; y += 6) line(LX - 8 - (y - 56) * 0.11, y, LX - 3, y, "#9498bc", 1);
    for (const y of [61, 79]) { rect(LX - 2, y, 4, 6, "#14182a"); rect(LX - 1, y + 1, 2, 4, "#ffd860"); }
    // 灯室と回廊
    rrect(LX - 13, 54, 26, 4, 1, DARK, 0.6);
    for (let x = LX - 12; x <= LX + 12; x += 4) line(x, 49, x, 54, "#3a4260", 1);
    line(LX - 13, 49, LX + 13, 49, "#66709c", 1);
    rect(LX - 7, 44, 15, 10, "#fff6b0");
    rect(LX - 7, 50, 15, 4, "#ffc840");
    for (const x of [-7, -2, 3, 7]) line(LX + x, 43, LX + x, 53, "#242a42", 1);
    poly([[LX - 11, 44], [LX, 33], [LX + 11, 44]], REDM, 0.55, 0.6);
    line(LX - 11, 44, LX + 11, 44, "#e06c54", 1);
    line(LX, 33, LX, 27, "#66709c", 2);
    ell(LX, 27, 2, 2, DARK);
    // 番小屋
    rrect(32, 78, 18, 14, 1, WHITE, 0.42, 0.4);
    poly([[29, 79], [41, 69], [53, 79]], REDM, 0.4, 0.5);
    rect(36, 82, 5, 5, "#ffd860"); line(38, 82, 38, 86, "#64381c", 1);
    rect(44, 83, 4, 9, "#14182a");
  }
  function beam(angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    // 手前を向くほど短く太くなる
    const dir = c >= 0 ? 0.06 : Math.PI - 0.06;
    const reach = 26 + Math.abs(c) * 84, spread = 0.1 + Math.abs(s) * 0.22;
    const dx = Math.cos(dir), dy = Math.sin(dir) - s * 0.14;
    const k = 1 / Math.hypot(dx, dy), ux = dx * k, uy = dy * k;
    const rim = 3 + reach * spread, ex = LX + ux * reach, ey = LY + uy * reach;
    scan(Math.max(10, Math.min(LX, ex) - 4), Math.max(16, Math.min(LY, ey) - rim), Math.min(153, Math.max(LX, ex) + 4), Math.min(96, Math.max(LY, ey) + rim), (x, y) => {
      const px = x - LX, py = y - LY, al = px * ux + py * uy;
      if (al < 6 || al > reach || !frameOk(x, y)) return 0;
      const ac = Math.abs(-px * uy + py * ux), w = 2.5 + al * spread;
      if (ac > w) return 0;
      const q = ac / w, far = al / reach;
      const bay = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
      if (bay < far * far * 0.95 + q * q * 0.35 - 0.1) return 0;
      return hex(q < 0.3 ? (far < 0.5 ? "#fffbe0" : "#ffe890") : q < 0.68 ? "#f4c850" : "#b08438");
    });
  }

  function scene(f, a) {
    const flash = (f >= 9 && f < 13) || (f >= 15 && f < 17) || (f >= 34 && f < 37);
    part("sky", sky, "#04040c", false);
    if (flash) {
      const right = f < 30;
      const bolt = right ? [[124, 14], [116, 32], [124, 38], [110, 58], [118, 62], [108, 86]] : [[25, 14], [31, 28], [21, 40], [27, 45], [17, 66]];
      path(bolt, "#8c94f0", 5);
      path(bolt, "#dce4ff", 3);
      path(bolt, "#ffffff", 1);
      path([bolt[2], [bolt[2][0] + 14, bolt[2][1] + 7], [bolt[2][0] + 17, bolt[2][1] + 18]], "#c4ccff", 1);
      for (let i = 0; i < 60; i++) {
        const x = bolt[2][0] + (hash(i, 77) - 0.5) * 44, y = bolt[2][1] + (hash(78, i) - 0.5) * 30;
        if (frameOk(x, y)) glow(x, y, "#5c68b0");
      }
    }
    // 回転する二本の光条
    part("beam" + (f % 24), () => { beam((f % 24) * Math.PI / 24); beam((f % 24) * Math.PI / 24 + Math.PI); }, "", false);
    // 沖の波
    for (let x = 10; x <= 153; x++) {
      const top = 98 + Math.sin(x * 0.11 + a * 2) * 3 + Math.sin(x * 0.047 - a) * 3;
      // 岩と手前の波に隠れる範囲は塗らない
      for (let y = Math.ceil(top), end = x < 86 ? 105 : 144; y <= end; y++) {
        if (!frameOk(x, y)) continue;
        // うねりのゆがみは固定なので一度だけ計算する
        const i = y * N + x, bend = WOB[i] || (WOB[i] = x * 0.09 + y * 0.33 + Math.sin(y * 0.18 + x * 0.03) * 2);
        const w = Math.sin(bend - a * 3);
        if (y < top + 2) fb[i] = hex(w > 0 ? "#8cb0d0" : "#3c7c9c");
        else if (w > 0.82 && Math.abs(x - LX - 34) < 30 - (y - 100) * 0.4) fb[i] = hex("#c89c48");
        else fb[i] = shade(SEA, 0.46 - (y - top) * 0.007 + w * 0.2, x, y);
      }
    }
    part("cape", cape, "#03030a");
    // 灯の芯
    const core = Math.abs(Math.sin(a));
    puff(LX, 48, 2 + core * 2.6, "#fffdf0", "#ffd860");
    // 岩に砕ける白波
    const u = ((f % 24) >> 1) / 12, rise = Math.sin(u * Math.PI);
    part("foam" + ((f % 24) >> 1), () => scan(62, 66, 148, 143, (x, y) => {
      if (!frameOk(x, y)) return 0;
      const dx = (x - 101) / (14 + rise * 12), dy = (y - 128) / (10 + rise * 34);
      const n = noise(x * 0.19, y * 0.19 + u * 7) + noise(x * 0.5, y * 0.5 + u * 11) * 0.45;
      const d = dx * dx + dy * dy + (n - 0.75) * 1.3;
      if (d > 0.8 || (d > 0.5 && ((x + y) & 1))) return 0;
      return shade(FOAM, 0.95 - d * 0.55 - (x - 101) / 130, x, y);
    }), "", false);
    for (let i = 0; i < 26; i++) {
      const v = (u + hash(i, 9) * 0.3) % 1;
      const x = 101 + (hash(i, 3) - 0.45) * 62 * v, y = 126 - Math.sin(v * Math.PI) * (16 + hash(4, i) * 42);
      if (v > 0.93 || !frameOk(x, y)) continue;
      glow(x, y, "#e4f4fc");
      if (i % 3 === 0) { glow(x + 1, y, "#ffffff"); glow(x, y + 1, "#8cb0d0"); glow(x + 1, y + 1, "#bcd8ec"); }
    }
    // 手前のうねり
    for (let x = 10; x <= 153; x++) {
      const top = 137 + Math.sin(x * 0.075 - a * 2) * 6 + Math.sin(x * 0.19 + a * 3) * 2;
      for (let y = Math.ceil(top); y <= 151; y++) {
        if (!frameOk(x, y)) continue;
        const n = y < top + 8 ? noise(x * 0.22 - a * 1.5, y * 0.3) : 0;
        fb[y * N + x] = y < top + 3 + n * 5 ? shade(FOAM, 0.82 - (y - top) * 0.09 + (n - 0.5) * 0.4, x, y)
          : shade(SEA, 0.34 - (y - top) * 0.012 + Math.sin(x * 0.2 + y * 0.5 - a * 2) * 0.14, x, y);
      }
    }
    // 雨
    for (let i = 0; i < 42; i++) {
      const v = (f / 12 + hash(i, 21)) % 1;
      const x = 14 + hash(22, i) * 140 - v * 10, y = 14 + v * 108 + hash(i, 23) * 16;
      for (let k = 0; k < 4; k++) if (frameOk(x - k * 0.5, y + k)) glow(x - k * 0.5, y + k, k < 2 ? "#44548c" : "#7488b8");
    }
    // 枠
    path([[22, 12], [141, 12], [149, 15], [153, 24], [153, 139], [149, 148], [141, 151], [22, 151], [14, 148], [10, 139], [10, 24], [14, 15], [22, 12]], "#303c6c", 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bg_lighthouse_storm_waves_hi;
},
function(){
const sport_swimming_hand_paddles_hi = (() => {
  // 水を掴む穴あき青い水泳トレーニングパドル　12fps・48コマ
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
  // 曲線に沿った立体の紐・管
  function tube(p, r, m) { const q = spline(p, 6); for (let i = 1; i < q.length; i++) cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], r, r, m); }
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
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

  const BLUE = M("0a3470 0e56a0 1482cc 24ace8 58d0f4 a0ecfc e0fcff", TX.soft, 1.4);
  const BAND = M("8c5a06 c4880a f0b414 ffd838 ffee7c fffcc8", TX.soft, 1.6);

  // 手のひら形の板。cx を中心、mir は左右反転
  function paddle(cx, mir) {
    const P = list => list.map(([x, y]) => [cx + x * mir, y]);
    const outline = spline(P([[-4, 24], [8, 26], [20, 34], [27, 50], [27, 68], [33, 76], [34, 90], [27, 96], [27, 112], [20, 130], [4, 140], [-14, 136], [-25, 122], [-30, 100], [-31, 74], [-29, 50], [-20, 32], [-4, 24]]), 8);
    const holes = [[-15, 45, 4.5], [1, 40, 5], [16, 48, 4.5], [-19, 63, 4], [19, 66, 4], [-20, 83, 4.5], [21, 84, 4], [-13, 100, 5], [3, 96, 3.5], [16, 101, 5], [-3, 119, 4.5], [13, 119, 3.5], [-15, 118, 3]].map(([x, y, r]) => [cx + x * mir, y, r]);
    const open = (x, y) => holes.some(([hx, hy, r]) => (x - hx) ** 2 + (y - hy) ** 2 <= r * r);
    part(null, () => {
      // 厚み
      scan(cx - 38, 24, cx + 38, 146, (x, y) => (inside(outline, x - 2.5, y - 4) && !open(x, y) && !inside(outline, x + 0.01, y + 0.02)) ? shade(BLUE, 0.16, x, y) : 0);
      scan(cx - 38, 22, cx + 38, 142, (x, y) => {
        if (!inside(outline, x + 0.01, y + 0.02)) return 0;
        for (const [hx, hy, r] of holes) {
          const d = Math.hypot(x - hx, y - hy);
          if (d <= r) {
            // 穴の内壁だけ残して抜く
            return d > r - 1.8 && (x - hx) + (y - hy) < -1 ? shade(BLUE, 0.1, x, y) : 0;
          }
          if (d <= r + 1.8) return shade(BLUE, 0.6 + ((x - hx) + (y - hy)) / r * 0.24, x, y);
        }
        const u = (x - cx) / 34, v = (y - 82) / 60;
        let t = 0.62 - u * 0.2 - v * 0.22 - (u * u + v * v) * 0.08;
        if (!inside(outline, x - 3, y - 4)) t += 0.24;
        else if (!inside(outline, x + 3, y + 4)) t -= 0.22;
        return shade(BLUE, t, x, y);
      });
    }, "#081c48");
    // 流れを整える筋
    for (const k of [-9, 8]) {
      curve(P([[k, 52], [k * 1.15, 74], [k * 0.9, 90]]), "#0e56a0", 2);
      curve(P([[k - 2, 52], [k * 1.15 - 2, 74], [k * 0.9 - 2, 90]]), "#a0ecfc", 1);
    }
    // 指と手首の黄色いシリコン帯
    part(null, () => {
      tube(P([[-13, 61], [-7, 54], [1, 52], [9, 55], [13, 62]]), 3.6, BAND);
      tube(P([[-26, 111], [-14, 106], [1, 104], [15, 107], [25, 112]]), 4.6, BAND);
    }, "#4a2c04");
    curve(P([[-10, 55], [-3, 51], [6, 52]]), "#fffcc8", 1);
    curve(P([[-20, 105], [-4, 101], [12, 103]]), "#fffcc8", 1);
    for (const [x, y] of [[-13, 61], [13, 62], [-26, 111], [25, 112]]) {
      ell(cx + x * mir, y + 1, 3.4, 3.4, BLUE); dot(cx + x * mir, y + 1, "#e0fcff", 1.2);
    }
  }

  function drop(x, y, r) {
    ell(x, y, r, r, BLUE);
    line(x, y - r - 2, x, y - r + 1, "#24ace8", 2);
    rect(x - 1, y - 1, 1, 1, "#ffffff");
  }

  function scene(f, a) {
    const s = Math.round(Math.sin(a * 2) * 6);
    off(0, s, () => part("L", () => paddle(45, 1), "", false));
    off(0, -s, () => part("R", () => paddle(119, -1), "", false));
    // 水をかく流れ
    for (const [x, dir, ph] of [[45, 1, 0], [119, -1, Math.PI]]) {
      const v = Math.cos(a * 2 + ph);
      const y = v > 0 ? 19 : 145;
      if (Math.abs(v) > 0.35) {
        curve([[x - 22, y + (v > 0 ? 6 : -6) - s * dir * 0.3], [x, y - s * dir * 0.3], [x + 22, y + (v > 0 ? 6 : -6) - s * dir * 0.3]], "#58d0f4", 2);
        curve([[x - 12, y + (v > 0 ? 3 : -3) - s * dir * 0.3], [x, y - s * dir * 0.3 - (v > 0 ? 1 : -1)]], "#e0fcff", 1);
      }
    }
    // 水滴
    for (let i = 0; i < 9; i++) {
      const u = (f / 24 + hash(i, 31)) % 1;
      const x = [13, 14, 151, 19, 150, 144, 12, 16, 148][i] + Math.sin(u * 3 + i) * 2;
      const y = 28 + hash(i, 33) * 66 + u * u * 42;
      if (u < 0.9) drop(x, y, 1.5 + hash(34, i) * 2);
    }
    twinkle(f, 3, 30, 36 + s, 7, "#e0fcff", "#0e56a0");
    twinkle(f, 27, 133, 36 - s, 7, "#e0fcff", "#0e56a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sport_swimming_hand_paddles_hi;
},
function(){
const cloth_indian_mojari_shoes_hi = (() => {
  // 金糸と鏡粒の刺繍が輝く紅色の反りつま先靴　12fps・48コマ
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
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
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

  const RED = M("3c0614 640a1c 921224 bc2028 e03a30 f86a44 ffa06c", TX.leather, 1);
  const INNER = M("2a0c14 4c1a1c 74302c 9c5044", TX.leather);
  const SOLE = M("4a2a10 74481c a47030 c89848 e4c070", TX.wood);
  const GOLD = M("6a4008 9c6c10 cc9c1c f0c830 ffe868 fff8b8 ffffff", TX.none, 1.6);
  const MIRROR = M("58688c 8ca0c0 c0d4ec ecf8ff ffffff", TX.none, 2);

  function flower(x, y, r) {
    for (let i = 0; i < 6; i++) {
      const q = i * Math.PI / 3 + 0.3;
      ell(x + Math.cos(q) * r, y + Math.sin(q) * r, r * 0.55, r * 0.42, GOLD, q);
    }
    ell(x, y, r * 0.55, r * 0.55, MIRROR);
    ring(x, y, r * 0.62, r * 0.62, "#9c6c10", 1);
  }
  // 左がつま先の片足。(0,0) が靴の左下の基準
  function shoe(ox0, oy0) {
    const P = list => list.map(([x, y]) => [ox0 + x, oy0 + y]);
    // 開口部の内側
    poly(spline(P([[60, -36], [76, -46], [98, -47], [112, -38], [100, -30], [80, -28], [60, -36]]), 8), INNER, 0.45, 0.4);
    // 革底
    poly(spline(P([[18, -2], [40, 2], [80, 2], [110, 0], [118, -5], [118, 3], [108, 9], [76, 10], [38, 9], [20, 4], [18, -2]]), 8), SOLE, 0.5, 0.4);
    // 甲革
    const up = spline(P([[10, -44], [7, -52], [11, -59], [19, -60], [22, -54], [18, -51], [16, -54], [13, -51], [14, -44], [20, -34], [34, -27], [52, -30], [62, -36], [78, -28], [98, -28], [112, -40], [119, -30], [120, -6], [110, 1], [76, 3], [40, 3], [22, -3], [11, -20], [8, -34], [10, -44]]), 8);
    scan(ox0 + 2, oy0 - 64, ox0 + 124, oy0 + 6, (x, y) => {
      if (!inside(up, x + 0.01, y + 0.02)) return 0;
      const lx = x - ox0, ly = y - oy0;
      let t = 0.54 - (ly + 20) / 75 - (lx - 60) / 420;
      if (!inside(up, x - 2, y - 4)) t += 0.3;
      else if (!inside(up, x + 3, y + 4)) t -= 0.2;
      return shade(RED, t, x, y);
    });
    // 縁の金モール
    for (const [pts, w] of [[[[60, -36], [70, -30], [84, -27], [98, -28], [106, -33], [112, -40]], 3], [[[15, -42], [21, -33], [34, -28], [50, -30], [61, -36]], 3], [[[14, -15], [24, -5], [42, -1], [76, -1], [108, -3], [118, -8]], 3]]) {
      const q = spline(P(pts), 8);
      path(q, "#cc9c1c", w);
      for (let i = 0; i < q.length; i += 4) { dot(q[i][0], q[i][1], "#fff8b8"); dot(q[i][0] + 2, q[i][1], "#6a4008"); }
    }
    // 底の縫い目
    for (let x = 26; x < 110; x += 5) line(ox0 + x, oy0 + 6, ox0 + x + 2, oy0 + 6, "#fce8b0", 1);
    // 甲の唐草
    curve(P([[20, -20], [28, -26], [38, -18], [50, -24], [58, -14], [70, -22]]), "#cc9c1c", 2);
    curve(P([[70, -22], [80, -12], [92, -20], [104, -12], [112, -22], [108, -28], [103, -24]]), "#cc9c1c", 2);
    curve(P([[20, -20], [14, -28], [16, -36], [20, -32]]), "#f0c830", 1);
    for (const [x, y, q] of [[30, -12, 0.6], [46, -9, -0.5], [68, -9, 0.4], [84, -22, -0.7], [96, -8, 0.5], [112, -13, -1], [34, -23, -0.4]]) {
      ell(ox0 + x, oy0 + y, 3.4, 1.6, GOLD, q);
      dot(ox0 + x + 4, oy0 + y - 3, "#ffe868");
    }
    flower(ox0 + 38, oy0 - 15, 5.4);
    flower(ox0 + 60, oy0 - 19, 4);
    flower(ox0 + 80, oy0 - 15, 6);
    flower(ox0 + 103, oy0 - 18, 4.4);
    for (let x = 20; x < 114; x += 7) { dot(ox0 + x, oy0 - 5, "#ffe868"); dot(ox0 + x + 3, oy0 - 7, "#f0c830"); }
    // 反り返ったつま先の金糸と飾り房
    curve(P([[20, -30], [13, -42], [11, -53], [15, -57]]), "#f0c830", 2);
    for (const [x, y] of [[15, -33], [11, -42], [10, -50]]) dot(ox0 + x, oy0 + y, "#fff8b8", 1);
    ell(ox0 + 19, oy0 - 58, 4, 4, GOLD);
  }

  function scene(f, a) {
    const b = Math.round(Math.sin(a * 2) * 1.5);
    off(0, -b, () => part("back", () => shoe(32, 86), "#1c040c"));
    off(0, b, () => part("front", () => shoe(10, 134), "#1c040c"));
    // 金糸を走る艶
    const sweep = (f % 24) / 24 * 190 - 20;
    for (let i = 0; i < AREA; i++) {
      const c = fb[i];
      if (!c) continue;
      const r = c & 255, gg = c >> 8 & 255, bb = c >> 16 & 255;
      if (r < 150 || gg < 100 || bb > 160) continue;
      const d = (i % N) + ((i / N) | 0) * 0.5 - sweep - 30;
      if (d > 0 && d < 9) fb[i] = mix(c, 0xffffffff, d > 2 && d < 7 ? 0.8 : 0.45);
    }
    // 左右のつま先が交互にきらり
    twinkle(f, 2, 51, 28 - b, 11);
    twinkle(f, 26, 29, 76 + b, 11);
    twinkle(f, 14, 112, 71 - b, 7);
    twinkle(f, 38, 90, 119 + b, 7);
    twinkle(f, 20, 135, 67 - b, 6, "#d8f4ff", "#58688c");
    twinkle(f, 44, 48, 119 + b, 6, "#d8f4ff", "#58688c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cloth_indian_mojari_shoes_hi;
},
function(){
const drink_italian_chinotto_soda_hi = (() => {
  // 苦み柑橘と氷が香る深い琥珀のキノット杯　12fps・48コマ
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
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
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
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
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

  const COLA = M("140408 2c0a0c 4c1410 721e14 9c3018 c44c1c e47828 ffac48", TX.soft);
  const GLASS = M("5878a0 80a0c0 a8c4da cce0ec e8f4f8 ffffff", TX.none);
  const RIND = M("14461c 22682a 369438 58bc44 8cdc58 c8f488", TX.speck, 1);
  const PULP = M("668c20 90b42c bcd844 dcee6c f4fcac", TX.speck);
  const MINT = M("0e4434 16684a 22905c 40b870 74dc8c b8f8b4", TX.soft, 0.6);
  const ICE = M("6c3c34 a06c54 c8a488 e8d4c0 fffaf0", TX.soft, 1.5);
  const CX = 76;
  const half = y => 40 - (y - 40) * 0.098;

  function ice(x, y, r, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const p = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]);
    poly(p, ICE, 0.46, 0.55);
    path([p[0], p[1], p[2]], "#e8d4c0", 1);
    path([p[2], p[3], p[0]], "#a06c54", 1);
    line(p[0][0] + 3, p[0][1] + 3, p[0][0] + r, p[0][1] + 4, "#fffaf0", 2);
  }
  function glass() {
    // 空の上部と飲み物本体
    scan(CX - 42, 34, CX + 42, 150, (x, y) => {
      const w = half(y), u = (x - CX) / w;
      if (Math.abs(u) > 1 || y > 143 + Math.sqrt(Math.max(0, 1 - u * u)) * 7) return 0;
      const lip = Math.sqrt(Math.max(0, 1 - u * u)) * 7;
      if (y < 40 - lip) return 0;
      if (y < 58 + lip * 0.8) {
        let t = 0.68 - u * 0.2;
        if (y < 58 - lip * 0.8) t += 0.14;
        if (Math.abs(u + 0.62) < 0.09 || Math.abs(u - 0.74) < 0.05) t = 0.98;
        if (Math.abs(u) > 0.93) t = 0.14;
        return shade(GLASS, t, x, y);
      }
      // 液面
      if (y < 58 + lip && y > 58 - lip) return shade(COLA, 0.72 - u * 0.2 + (y - 58) * 0.014, x, y);
      if (y > 141 + lip * 0.7) return shade(GLASS, 0.44 - u * 0.34, x, y);
      if (Math.abs(u) > 0.93) return shade(GLASS, u < 0 ? 0.6 : 0.2, x, y);
      let t = 0.33 + (y - 62) / 190 - u * 0.08 + Math.pow(Math.max(0, 1 - Math.abs(u - 0.38) * 2.2), 2) * 0.28;
      t += (noise(x * 0.07, y * 0.05) - 0.5) * 0.16 - (Math.abs(u) > 0.82 ? 0.14 : 0);
      // 切子のひし形
      if (y > 104 && y < 138) {
        const du = ((x + y - 2) % 18 + 18) % 18, dv = ((x - y + 180) % 18 + 18) % 18;
        if (du < 1 || dv < 1) t += 0.34;
        else if (du < 3 || dv < 3) t -= 0.14;
        else t += (du < 10 ? 0.07 : -0.03) + (dv < 10 ? 0.05 : -0.05);
      }
      return shade(COLA, t, x, y);
    });
    ring(CX, 40, 40, 7, "#cce0ec", 3);
    ring(CX, 39, 40, 7, "#ffffff", 1, Math.PI, Math.PI * 2);
    ring(CX, 58, half(58) - 2, 6, "#ffac48", 1, 0.1, Math.PI - 0.1);
    for (const y of [104, 138]) ring(CX, y - 4, half(y) - 3, 5, "#e47828", 1, 0.15, Math.PI - 0.15);
    line(CX - 30, 62, CX - 24, 138, "#f4d8c0", 3);
    line(CX - 25, 66, CX - 23, 90, "#ffffff", 1);
    line(CX + 31, 66, CX + 27, 100, "#e8a878", 1);
  }
  function wheel(x, y, r) {
    ell(x, y, r, r, RIND);
    ell(x, y, r - 4, r - 4, M("b4bc80 dce4a8 f4f8d0 fffff0", TX.speck));
    ell(x, y, r - 6, r - 6, PULP);
    for (let i = 0; i < 9; i++) {
      const q = i * Math.PI * 2 / 9 + 0.2;
      line(x, y, x + Math.cos(q) * (r - 6), y + Math.sin(q) * (r - 6), "#f4fcac", 2);
      const m = q + Math.PI / 9;
      line(x + Math.cos(m) * 5, y + Math.sin(m) * 5, x + Math.cos(m) * (r - 9), y + Math.sin(m) * (r - 9), "#dcee6c", 1);
    }
    ell(x, y, 3, 3, M("b4bc80 f4f8d0 fffff0", TX.none));
    ring(x, y, r - 1, r - 1, "#c8f488", 1, 2.6, 4.6);
  }
  function leaf(x, y, len, wid, ang) {
    const c = Math.cos(ang), s = Math.sin(ang), pts = [];
    const w = k => Math.sin(Math.pow(k, 0.8) * Math.PI) * wid * (1 + ((k * 9) % 1) * 0.16);
    for (let i = 0; i <= 18; i++) { const k = i / 18; pts.push([x + c * k * len - s * w(k), y + s * k * len + c * w(k)]); }
    for (let i = 18; i >= 0; i--) { const k = i / 18; pts.push([x + c * k * len + s * w(k), y + s * k * len - c * w(k)]); }
    poly(pts, MINT, 0.56, 0.5);
    line(x, y, x + c * len * 0.85, y + s * len * 0.85, "#b8f8b4", 1);
    for (let k = 0.2; k < 0.7; k += 0.17) for (const d of [-1, 1]) {
      const bx = x + c * len * k, by = y + s * len * k;
      line(bx, by, bx + Math.cos(ang + d * 0.8) * wid * 0.75, by + Math.sin(ang + d * 0.8) * wid * 0.75, "#74dc8c", 1);
    }
  }

  function scene(f, a) {
    part("glass", glass, "#1c1430");
    // 氷がゆれる
    const b = Math.round(Math.sin(a * 2) * 2), b2 = Math.round(Math.sin(a * 2 + 2.1) * 2);
    off(0, b, () => part("ice1", () => ice(61, 70, 12, -0.3), "#4c1410"));
    off(0, b2, () => part("ice2", () => ice(88, 78, 10, 0.45), "#4c1410"));
    part("ice3", () => ice(71, 94, 8, 0.15), "#4c1410");
    // 底から昇る黄金の泡
    for (let i = 0; i < 30; i++) {
      const u = (f / 48 * (i % 3 === 0 ? 2 : 1) + hash(i, 41)) % 1;
      const y = 136 - u * 74;
      const x = CX + (hash(i, 43) - 0.5) * 2 * (half(y) - 8) + Math.sin(u * 14 + i) * 1.6;
      const r = 0.8 + hash(44, i) * 1.8 * (0.5 + u * 0.5);
      if (r < 1.5) { glow(x, y, "#ffd860"); glow(x, y - 1, "#fff8c8"); }
      else { puff(x, y, r, "#e89424", "#ffdc68", "#fff0a0"); glow(x - 1, y - 1, "#ffffff"); }
    }
    // 液面の泡
    for (let i = 0; i < 9; i++) {
      const x = CX - 30 + i * 7.4 + Math.sin(a + i) * 1.5;
      if (((f >> 2) + i * 5) % 12 < 9) puff(x, 58 + Math.sin(i * 2.3) * 4, 1.6, "#ffcc78", "#9c3018", "#ffffff");
    }
    part("garnish", () => {
      wheel(112, 42, 25);
      leaf(46, 40, 30, 9, -2.2);
      leaf(48, 40, 24, 7, -1.2);
      tube([[46, 46], [47, 40], [48, 37]], 1.6, MINT);
    }, "#0c2c18");
    twinkle(f, 5, 47, 66, 7, "#fff8e0", "#9c5030");
    twinkle(f, 29, 100, 116, 8, "#ffe878", "#9c3018");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return drink_italian_chinotto_soda_hi;
},
function(){
const toy_wooden_castle_blocks_hi = (() => {
  // 赤青の三角屋根が映える木製の城積み木セット　12fps・48コマ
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
  function dot(x, y, c, r) { if (!r) put(Math.round(x), Math.round(y), hex(c)); else ell(x, y, r, r, c); }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? Math.PI * 2 : a1;
    const n = Math.max(4, Math.ceil(Math.abs(e - s) * Math.max(rx, ry) / 3));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = s + (e - s) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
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

  const PALE = M("6a3c20 92592e bc7e44 dca462 eec488 fce0ac fff4d4", TX.wood, 0.5);
  const GRAIN = M("6a3c20 92592e bc7e44 dca462 eec488 fce0ac fff4d4", TX.woodV, 0.5);
  const RED = M("5a0c18 86181e b42a28 dc4434 f46e4c ffa47c", TX.wood, 1);
  const BLUE = M("0e2058 17367e 2454aa 3a7ad2 62a4ec a8d8fc", TX.wood, 1);
  const GREEN = M("103c28 1a5c34 2c8440 4cac50 84d06c", TX.wood, 0.7);
  const YEL = M("7a4c08 ac7410 dca41c fccc34 ffe86c fff8b4", TX.wood, 0.8);

  function block(x, y, w, h, m) {
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, 0.6, 0.34);
    line(x + 1, y + 1, x + w - 2, y + 1, "#fff4d4", 1);
  }
  // 木の円柱（上面の年輪つき）
  function drum(cx, y0, y1, r, m) {
    scan(cx - r, y0, cx + r, y1 + 5, (x, y) => {
      const u = (x - cx) / r, lip = Math.sqrt(Math.max(0, 1 - u * u)) * 4;
      if (Math.abs(u) > 1 || y > y1 + lip) return 0;
      return shade(m, lit(m, u * 0.94, -0.08, Math.sqrt(1 - u * u * 0.9)), x, y);
    });
    ell(cx, y0, r, 4.5, PALE);
    ring(cx, y0, r * 0.62, 2.6, "#bc7e44", 1);
    ring(cx, y0, r * 0.26, 1.2, "#92592e", 1);
  }
  function cone(cx, tip, base, r, m) {
    scan(cx - r, tip, cx + r, base + 6, (x, y) => {
      const k = Math.min(1, (y - tip) / (base - tip)), w = r * k;
      if (w < 0.6) return 0;
      const u = (x - cx) / w;
      if (Math.abs(u) > 1) return 0;
      if (y > base && y > base + Math.sqrt(1 - u * u) * 6 - 0.5) return 0;
      let t = lit(m, u * 0.9, -0.38, Math.sqrt(1 - u * u * 0.85) * 0.9);
      if (y > base + Math.sqrt(1 - u * u) * 4) t -= 0.2;
      return shade(m, t, x, y);
    });
    ell(cx, tip - 1, 2.8, 2.8, YEL);
  }
  function arch(x, y, w, h, frame) {
    const r = w / 2;
    ell(x + r, y + r, r + 2, r + 2, frame);
    rect(x - 2, y + r, w + 5, h - r, "#92592e");
    ell(x + r, y + r, r, r, "#2c1420");
    rect(x, y + r, w + 1, h - r, "#2c1420");
  }
  function window_(x, y, c) {
    ell(x, y, 4.4, 4.4, "#92592e"); rect(x - 4, y, 9, 8, "#92592e");
    ell(x, y, 3, 3, c); rect(x - 3, y, 7, 6, c);
    line(x, y - 3, x, y + 5, "#92592e"); line(x - 3, y + 2, x + 3, y + 2, "#92592e");
  }

  function castle() {
    // 中央の天守
    block(60, 60, 44, 40, GRAIN);
    block(56, 54, 52, 8, PALE);
    cone(82, 25, 53, 25, RED);
    window_(72, 70, "#3a7ad2"); window_(92, 70, "#3a7ad2");
    ell(82, 70, 4, 4, YEL); ring(82, 70, 4, 4, "#7a4c08", 1);
    // 左右の塔
    drum(36, 74, 128, 17, GRAIN);
    drum(128, 74, 128, 17, GRAIN);
    block(17, 68, 38, 7, PALE); block(109, 68, 38, 7, PALE);
    cone(36, 34, 66, 21, RED);
    cone(128, 34, 66, 21, BLUE);
    window_(36, 87, "#dc4434"); window_(128, 87, "#2454aa");
    window_(36, 108, "#fccc34"); window_(128, 108, "#fccc34");
    // 胸壁の積み木
    for (const x of [52, 68, 85, 101]) block(x, 89, 11, 11, x === 68 || x === 85 ? YEL : GREEN);
    // アーチ門
    block(52, 100, 60, 34, PALE);
    line(52, 112, 112, 112, "#bc7e44", 1);
    for (const [x, y] of [[60, 106], [104, 106]]) { ell(x, y, 3.4, 3.4, BLUE); dot(x - 1, y - 1, "#a8d8fc"); }
    arch(69, 106, 26, 28, RED);
    for (let x = 73; x < 95; x += 6) line(x, 112, x, 133, "#6a3c20", 2);
    line(70, 122, 94, 122, "#6a3c20", 2);
    // 土台の板
    block(14, 134, 136, 11, GRAIN);
    block(26, 128, 20, 6, BLUE); block(118, 128, 20, 6, RED);
  }

  function scene(f, a) {
    part("castle", castle, "#2c1218");
    // 手前のばら積み木
    part("loose", () => {
      off(0, -3, () => {
      block(17, 141, 17, 13, RED);
      poly([[38, 154], [50, 139], [62, 154]], YEL, 0.62, 0.45);
      drum(128, 144, 150, 9, BLUE);
      block(141, 142, 13, 12, GREEN);
      ell(25, 147, 3.6, 3.6, PALE);
      });
    }, "#2c1218");
    // そよ風にひらめく旗
    line(82, 22, 82, 11, "#6a3c20", 2);
    ell(82, 11, 2.2, 2.2, YEL);
    part(null, () => {
      for (let x = 0; x < 28; x++) {
        const k = x / 27;
        const wave = Math.sin(x * 0.3 - a * 4) * 3.4 * k, h = Math.round(13 * (1 - k * 0.45));
        const y = Math.round(14 + wave + k * 3);
        const slope = Math.cos(x * 0.3 - a * 4);
        for (let j = 0; j < h; j++) put(83 + x, y + j, shade(RED, 0.62 + slope * 0.26 - j / h * 0.14, 83 + x, y + j));
        if (x > 4 && x < 13) for (let j = 4; j < h - 3; j++) if (Math.abs(x - 8.5) + Math.abs(j - h / 2) < 4) put(83 + x, y + j, hex("#ffe86c"));
      }
    }, "#3c0810");
    // 小旗
    for (const [x, m, ph] of [[36, "#3a7ad2", 1], [128, "#dc4434", 2.4]]) {
      line(x, 32, x, 21, "#6a3c20", 1);
      for (let i = 1; i < 13; i++) {
        const y = 21 + Math.sin(i * 0.5 - a * 4 + ph) * 1.6 * (i / 12);
        line(x + i, y + i * 0.2, x + i, y + 7 - i * 0.35, m, 1);
      }
    }
    twinkle(f, 6, 42, 52, 7);
    twinkle(f, 20, 122, 52, 7, "#d8f4ff", "#17367e");
    twinkle(f, 34, 90, 40, 8);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return toy_wooden_castle_blocks_hi;
},
function(){
const deco_mexican_tin_heart_milagro_hi = (() => {
  // 炎と翼が彫られた鮮やかな赤のブリキハート飾り　12fps・48コマ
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

  const RED = M("46040e 700a14 a0141c cc2426 ee4434 ff7c58 ffc0a0", TX.speck, 1.6);
  const GOLD = M("5c3404 8c5a08 bc8a14 e4b828 fce04c fff498 fffde0", TX.brush, 1.8);
  const SILVER = M("404460 686e8c 969eb8 c2c8da e6eaf4 ffffff", TX.brush, 1.8);
  const TEAL = M("064448 0a7074 12a4a0 3cd0c0 a0f4e0", TX.soft, 1.4);

  const HEART = spline([[82, 70], [92, 55], [108, 50], [122, 57], [128, 74], [123, 94], [108, 114], [94, 130], [82, 147], [70, 130], [56, 114], [41, 94], [36, 74], [42, 57], [56, 50], [72, 55], [82, 70]], 8);
  const shrink = k => HEART.map(([x, y]) => [82 + (x - 82) * k, 94 + (y - 94) * k]);

  function heart() {
    const inner = shrink(0.82);
    // 打ち出しの膨らみ：左右それぞれの丸みに沿って光る
    scan(36, 48, 128, 148, (x, y) => {
      if (!inside(HEART, x + 0.01, y + 0.02)) return 0;
      const u = (x - 82) / 48, v = (y - 90) / 56;
      let t = 0.54 - u * 0.2 - v * 0.2;
      const lobe = Math.hypot((x - (x < 82 ? 57 : 106)) / 22, (y - 74) / 22);
      t += Math.max(0, 1 - lobe) * 0.34 - (Math.abs(x - 82) < 3 && y < 82 ? 0.2 : 0);
      if (!inside(inner, x + 0.01, y + 0.02)) {
        t += 0.02;
        if (!inside(HEART, x - 3, y - 4)) t += 0.3;
        else if (!inside(HEART, x + 3, y + 4)) t -= 0.24;
      }
      return shade(RED, t, x, y);
    });
    // 金の打ち出し点と内枠
    path(inner, "#5c3404", 3);
    path(inner.map(p => [p[0] - 1, p[1] - 1]), "#e4b828", 1);
    const studs = shrink(0.91);
    for (let i = 3; i < studs.length - 2; i += 5) {
      ell(studs[i][0], studs[i][1], 2.4, 2.4, GOLD);
    }
    // 唐草の刻み
    for (const m of [1, -1]) {
      const P = list => list.map(([x, y]) => [82 + x * m, y]);
      curve(P([[10, 70], [22, 64], [32, 70], [30, 80], [23, 79], [24, 73]]), "#5c0810", 2);
      curve(P([[10, 69], [22, 63], [32, 69]]), "#ff7c58", 1);
      curve(P([[8, 124], [18, 112], [28, 102], [30, 92], [24, 91], [23, 97]]), "#5c0810", 2);
      for (const [x, y] of [[18, 84], [30, 86], [14, 114], [20, 66], [8, 132]]) dot(82 + x * m, y, "#ff9c78", 1);
    }
    // 中央の花と葉
    for (const m of [1, -1]) ell(82 + 17 * m, 101, 9, 4.4, TEAL, 0.5 * m);
    ell(82, 115, 4.5, 8, TEAL);
    for (let i = 0; i < 8; i++) {
      const q = i * Math.PI / 4;
      ell(82 + Math.cos(q) * 11, 93 + Math.sin(q) * 11, 7, 4.6, i % 2 ? SILVER : GOLD, q);
    }
    ell(82, 93, 8, 8, GOLD);
    ell(82, 93, 5, 5, TEAL);
    rect(79, 90, 2, 2, "#ffffff");
    line(76, 58, 70, 54, "#ffc0a0", 2);
    curve([[44, 70], [48, 60], [58, 56]], "#ffe8d8", 3);
  }
  function wing(m) {
    const P = list => list.map(([x, y]) => [82 + x * m * 0.9, y]);
    // 羽根を下から重ねる
    const feathers = [[[34, 100], [48, 112], [58, 114], [52, 100]], [[34, 90], [56, 102], [70, 101], [60, 88]], [[34, 80], [62, 90], [76, 86], [66, 76]], [[32, 72], [58, 76], [76, 68], [66, 62]], [[30, 66], [50, 60], [70, 46], [56, 48]]];
    for (const fe of feathers) {
      const q = spline(P([...fe, fe[0]]), 6);
      poly(q, SILVER, 0.6, 0.55);
      path(q, "#404460", 1);
      const [a, , c] = P(fe);
      line(a[0], a[1], c[0], c[1], "#686e8c", 1);
      line(a[0], a[1] - 1, c[0], c[1] - 1, "#ffffff", 1);
    }
    ell(82 + 35 * m, 74, 8, 8, SILVER);
    ring(82 + 35 * m, 74, 4, 4, "#686e8c", 1);
  }
  function flame(cx, base, w, h, sway, m) {
    const p = spline([[cx, base], [cx - w, base - h * 0.2], [cx - w * 0.7, base - h * 0.55], [cx - w * 0.15 + sway, base - h], [cx + w * 0.15, base - h * 0.6], [cx + w * 0.55 + sway * 0.6, base - h * 0.72], [cx + w, base - h * 0.28], [cx, base]], 8);
    poly(p, m, 0.6, 0.45);
  }

  function scene(f, a) {
    const s = Math.round(Math.sin(a * 4) * 3);
    part("fire" + s, () => {
      flame(82, 66, 22, 52, s, GOLD);
      flame(68, 62, 10, 28, -s, GOLD);
      flame(96, 62, 10, 28, s, GOLD);
      flame(82, 63, 12, 32, -s * 0.6, M("8c1408 d03410 f46c14 ffa424 ffd450", TX.soft, 1));
      flame(82, 62, 6, 17, s * 0.4, M("f49c18 ffd040 fff098 fffff0", TX.none));
      for (const k of [-13, 13]) curve([[82 + k * 0.5, 56], [82 + k, 45], [82 + k * 0.7 + s * 0.5, 34]], "#8c5a08", 1);
    }, "#4a1c04");
    part("wings", () => { wing(-1); wing(1); }, "#22203c");
    part("heart", heart, "#2a0208");
    part("loop", () => {
      ring(82, 63, 9, 5, "#e4b828", 3);
      ring(82, 62, 9, 5, "#fff498", 1, Math.PI, Math.PI * 2);
    }, "#3a2004");
    part("charm", () => { ell(82, 150, 4, 4, GOLD); }, "#3a2004");
    // 炎と翼が交互に光る
    if (f < 12) {
      const k = Math.sin((f + 0.5) / 12 * Math.PI);
      star(82 + s, 22, 9 * k);
      star(70, 42, 6 * k);
      star(96, 40, 5 * k);
    }
    if (f >= 24 && f < 36) {
      const k = Math.sin((f - 23.5) / 12 * Math.PI);
      star(23, 62, 9 * k, "#d8f4ff", "#404460");
      star(141, 62, 9 * k, "#d8f4ff", "#404460");
      star(35, 101, 6 * k, "#d8f4ff", "#404460");
      star(129, 101, 6 * k, "#d8f4ff", "#404460");
    }
    twinkle(f, 14, 56, 66, 8, "#ffe0d0", "#a0141c");
    twinkle(f, 40, 108, 108, 6, "#ffe0d0", "#a0141c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return deco_mexican_tin_heart_milagro_hi;
},
function(){
const mat_raw_indigo_sashiko_skein_hi = (() => {
  // 刺し子用の生成りと藍の太綿糸の綛二束　12fps・48コマ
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
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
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

  const WHITE = M("7c6c68 a4948a c8b8a8 e2d4c0 f4eada fffaee ffffff", TX.speck, 0.5);
  const INDIGO = M("070a24 0e1640 182a62 244486 3864a8 5c8cc8 90bce4", TX.speck, 0.5);
  const KRAFT = M("5c3a20 82582e a87c46 c89e62 e0bc84 f2d8a8", TX.paper);

  // 撚った綛：軸方向 s、直交方向 t の座標で糸束を描く
  function skein(cx, cy, ang, len, wid, m, seed) {
    const c = Math.cos(ang), s = Math.sin(ang), R = len / 2 + 4;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
      const k = u / (len / 2);
      if (Math.abs(k) > 1) return 0;
      const end = Math.abs(k);
      let w = wid * (0.82 + 0.18 * Math.cos(k * 7.2)) * (end > 0.78 ? Math.sqrt(Math.max(0, 1 - ((end - 0.78) / 0.22) ** 2)) * 0.95 + 0.05 : 1);
      // 両端の折り返し輪
      const hole = ((u - Math.sign(u) * (len / 2 - 10)) / 6) ** 2 + (v / 3.6) ** 2;
      if (hole < 1) return 0;
      if (Math.abs(v) > w) return 0;
      const q = v / w;
      // 二束がねじれ合う筋と、細い糸目
      const twist = u * 0.062 + Math.asin(Math.max(-1, Math.min(1, q))) * 0.62 + (noise(u * 0.05, seed) - 0.5) * 0.18;
      const ply = ((twist % 1) + 1) % 1;
      const round = Math.sin(ply * Math.PI);
      const fiberPos = v + u * 0.34 + Math.sin(u * 0.08 + seed) * 2 + (ply < 0.5 ? 0 : u * 0.18);
      const fiber = ((fiberPos % 4) + 4) % 4;
      let t = 0.2 + round * 0.46 - q * (s >= 0 ? 0.2 : 0.14) - q * q * 0.16;
      t += fiber < 1 ? -0.17 : fiber < 2 ? 0.14 : 0.02;
      if (ply < 0.07 || ply > 0.93) t -= 0.14;
      if (hole < 1.9) t -= 0.2;
      return shade(m, t, x, y);
    });
  }
  function label(cx, cy, ang, halfW, halfH, stitch, paper) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    poly([P(-halfW, -halfH), P(halfW, -halfH), P(halfW, halfH), P(-halfW, halfH)], paper, 0.66, 0.34);
    for (const u of [-halfW + 3, halfW - 3]) for (let v = -halfH + 2; v < halfH - 2; v += 4) { const a = P(u, v), b = P(u, v + 2); line(a[0], a[1], b[0], b[1], stitch, 1); }
    // 刺し子の十字模様
    for (const [u, v] of [[0, -halfH + 7], [0, 0], [0, halfH - 7]]) {
      const n = P(u - 6, v), e = P(u + 6, v), t = P(u, v - 4), b = P(u, v + 4);
      line(n[0], n[1], e[0], e[1], stitch, 1); line(t[0], t[1], b[0], b[1], stitch, 1);
      for (const [a1, a2] of [[n, t], [t, e], [e, b], [b, n]]) {
        line(a1[0], a1[1], (a1[0] + a2[0]) / 2, (a1[1] + a2[1]) / 2, stitch, 1);
      }
    }
  }
  function fuzz(cx, cy, ang, len, wid, col, seed) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let i = 0; i < 34; i++) {
      const u = (hash(i, seed) - 0.5) * len * 0.82, side = i % 2 ? 1 : -1;
      const v = side * wid * (0.82 + 0.18 * Math.cos(u / (len / 2) * 7.2));
      const x = cx + u * c - v * s, y = cy + u * s + v * c;
      line(x, y, x - s * side * 3 + c * 2, y + c * side * 3 + s * 2, col, 1);
    }
  }

  function scene(f, a) {
    const b = Math.round(Math.sin(a * 2) * 1.4);
    off(0, -b, () => part("indigo", () => {
      fuzz(88, 70, -0.6, 142, 22, "#3864a8", 3);
      skein(88, 70, -0.6, 142, 22, INDIGO, 2);
    }, "#04061a"));
    off(0, b, () => part("white", () => {
      fuzz(76, 96, 0.52, 140, 22, "#e2d4c0", 7);
      skein(76, 96, 0.52, 140, 22, WHITE, 5);
    }, "#46383c"));
    off(0, b, () => part("band", () => label(76, 96, 0.52, 13, 25, "#182a62", KRAFT), "#2a1808"));
    off(0, -b, () => part("band2", () => label(116, 51, -0.6, 8, 23, "#fffaee", INDIGO), "#04061a"));
    // 糸端と針
    part("needle", () => {
      curve([[20, 66], [14, 82], [22, 93], [16, 108], [26, 116]], "#a4948a", 3);
      curve([[20, 66], [14, 82], [22, 93], [16, 108], [26, 116]], "#fffaee", 1);
      curve([[126, 140], [140, 132], [134, 122], [146, 112], [142, 101]], "#182a62", 3);
      curve([[126, 140], [140, 132], [134, 122], [146, 112], [142, 101]], "#5c8cc8", 1);
      const N1 = M("46465e 74768e a8acc0 dce0ec ffffff", TX.none, 2);
      cap(86, 150, 124, 141, 2.2, 1.6, N1);
      cap(124, 141, 134, 138, 1.4, 0.6, N1);
      line(89, 149, 95, 148, "#04061a", 1);
    }, "#1c1428");
    // 糸目をすべる艶
    const sweep = (f % 48) / 48 * 260 - 50;
    for (let i = 0; i < AREA; i++) {
      const c = fb[i];
      if (!c) continue;
      const d = (i % N) * 0.82 + ((i / N) | 0) * 0.57 - sweep;
      if (d > 0 && d < 14) fb[i] = mix(c, 0xffffffff, Math.sin(d / 14 * Math.PI) * 0.34);
    }
    twinkle(f, 4, 46, 72 + b, 8, "#ffffff", "#7c6c68");
    twinkle(f, 20, 137, 35 - b, 8, "#c8e4ff", "#182a62");
    twinkle(f, 34, 113, 119 + b, 7, "#ffffff", "#7c6c68");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mat_raw_indigo_sashiko_skein_hi;
},
function(){
const inst_baroque_glass_armonica_hi = (() => {
  // 大小の硝子椀が横軸で回るグラスアルモニカ　12fps・48コマ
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

  const WOOD = M("24100c 421e10 663016 8c4a20 b06c2e d49448 f0bc6c", TX.wood, 0.7);
  const BRASS = M("5c3a0a 8c6014 bc8c24 e4bc3c fce46c fff8bc", TX.brush, 1.8);
  const GLASS = M("2c5c8c 4a88b4 74b4d4 a4d8ea d2f2f8 ffffff", TX.none, 2);
  const RIMS = ["#e4bc3c", "#4a9ce0", "#e4bc3c", "#8c6cd8", "#4cc090", "#e4bc3c", "#e86c74", "#4a9ce0", "#e4bc3c"];
  const CY = 82;
  // [中心x, 縦半径]
  const BOWLS = [[40, 37], [52, 34], [63, 31], [74, 28], [84, 25], [94, 22], [103, 19], [112, 16.5], [120, 14]];

  // 軸に串刺しのガラス椀。右へ口を向けた丸い椀を一つずつ重ねる
  function bowl(cx, ry, rim) {
    const rx = ry * 0.22 + 2, deep = ry * 0.46 + 3;
    scan(cx - deep, CY - ry, cx + rx, CY + ry, (x, y) => {
      const v = (y - CY) / ry;
      if (Math.abs(v) > 1) return 0;
      const half = Math.sqrt(1 - v * v);
      const mouth = (x - cx) / rx;
      const back = cx - deep * Math.pow(half, 0.7);
      if (x < back || (x > cx && mouth > half)) return 0;
      if (x > cx - rx * half) {
        // 口の内側
        return shade(GLASS, 0.34 + v * 0.34 + (mouth / (half || 1)) * 0.16, x, y);
      }
      let t = 0.62 - v * 0.26 + (x - cx) / deep * 0.14;
      if (x - back < 2) t -= 0.3;
      if (v > -0.72 && v < -0.54) t += 0.4;
      if (v > 0.74 && v < 0.82) t += 0.3;
      return shade(GLASS, t, x, y);
    });
    ring(cx, CY, rx, ry, rim, 2);
    ring(cx - 1, CY, rx, ry, "#ffffff", 1, Math.PI * 0.95, Math.PI * 1.45);
  }
  function glass() {
    cap(20, CY, 146, CY, 3, 3, BRASS);
    for (let i = 0; i < BOWLS.length; i++) bowl(BOWLS[i][0], BOWLS[i][1], RIMS[i]);
    cap(122, CY, 146, CY, 3.4, 3.4, BRASS);
  }
  function box() {
    // 脚
    for (const [x, d] of [[26, -1], [134, 1]]) {
      cap(x, 126, x + d * 7, 150, 5.5, 3.5, WOOD);
      ell(x + d * 7, 151, 5, 3, BRASS);
    }
    cap(30, 142, 130, 142, 2.6, 2.6, WOOD);
    // 箱の胴
    poly([[14, 100], [146, 100], [139, 130], [21, 130]], WOOD, 0.55, 0.4);
    poly([[11, 94], [149, 94], [147, 102], [13, 102]], WOOD, 0.72, 0.3);
    line(14, 95, 146, 95, "#f0bc6c", 1);
    poly([[26, 107], [134, 107], [131, 123], [29, 123]], WOOD, 0.42, 0.2);
    path([[26, 107], [134, 107], [131, 123], [29, 123], [26, 107]], "#e4bc3c", 1);
    for (const m of [1, -1]) {
      curve([[80 + m * 12, 115], [80 + m * 24, 109], [80 + m * 36, 115], [80 + m * 45, 120], [80 + m * 49, 114], [80 + m * 45, 112]], "#e4bc3c", 1);
      for (let k = 0; k < 3; k++) ell(80 + m * (17 + k * 9), 118 - k % 2 * 3, 3, 1.5, BRASS, m * 0.5);
    }
    ell(80, 115, 7, 6, BRASS); ell(80, 115, 3, 2.6, WOOD);
    // 軸受け
    for (const x of [18, 143]) {
      poly([[x - 6, 96], [x - 5, 78], [x, 73], [x + 5, 78], [x + 6, 96]], WOOD, 0.6, 0.45);
      ell(x, CY, 4.6, 4.6, BRASS);
    }
  }

  function scene(f, a) {
    part("glass", glass, "#102848");
    // 回転する光の筋
    for (let i = 0; i < BOWLS.length; i++) {
      const [cx, ry] = BOWLS[i], rx = ry * 0.22 + 2;
      for (let k = 0; k < 2; k++) {
        const q = a * 2 + i * 0.55 + k * Math.PI;
        if (Math.cos(q) < -0.1) continue;
        const y = CY + Math.sin(q) * ry * 0.9, x = cx - rx - 2 - Math.cos(q) * 1.5;
        line(x, y - 2, x, y + 2, "#ffffff", 2);
        glow(x + 2, y - 1, "#d2f2f8"); glow(x + 2, y, "#d2f2f8");
        const e = CY + Math.sin(q + 0.7) * ry;
        glow(cx + Math.cos(q + 0.7) * rx, e, "#ffffff"); glow(cx + Math.cos(q + 0.7) * rx + 1, e, "#ffffff");
      }
    }
    part("box", box, "#1a0808");
    // 回し車
    part("crank", () => { ring(145, CY, 8, 14, "#bc8c24", 3); ring(144, CY - 1, 8, 14, "#fff8bc", 1, 2.4, 4.6); }, "#2a1804");
    for (let k = 0; k < 4; k++) {
      const q = a * 4 + k * Math.PI / 2;
      line(145, CY, 145 + Math.cos(q) * 7, CY + Math.sin(q) * 12, "#8c6014", 2);
    }
    ell(145, CY, 3, 3, BRASS);
    ell(145 + Math.cos(a * 4) * 7, CY + Math.sin(a * 4) * 12, 3, 3, BRASS);
    // 立ちのぼる青い光輪
    for (let k = 0; k < 3; k++) {
      const u = (f / 48 + k / 3) % 1;
      const cx = 46 + k * 32 + Math.sin(u * 5 + k) * 3, y = 48 - u * 34, r = 9 + Math.sin(u * Math.PI) * 9;
      const n = 64;
      for (let i = 0; i < n; i++) {
        if (u > 0.68 && i % 4 > 1) continue;
        const q = i / n * Math.PI * 2;
        const x = cx + Math.cos(q) * r, yy = y + Math.sin(q) * r * 0.3;
        glow(x, yy, "#38a8ec"); glow(x, yy + 1, "#1c64b4");
        if (Math.sin(q) < -0.3) glow(x, yy - 1, "#b8ecff");
      }
    }
    // 音符
    for (const [x0, ph] of [[24, 0.15], [138, 0.65]]) {
      const u = (f / 48 + ph) % 1;
      if (u > 0.9) continue;
      const x = x0 + Math.sin(u * 9) * 3, y = 50 - u * 30;
      ell(x, y + 7, 3.4, 2.6, "#2454a8", -0.4);
      line(x + 3, y + 6, x + 3, y - 4, "#2454a8", 2);
      line(x + 4, y - 4, x + 8, y - 1, "#2454a8", 2);
    }
    twinkle(f, 8, 33, 58, 7, "#d2f2f8", "#2c5c8c");
    twinkle(f, 26, 73, 60, 6, "#d2f2f8", "#2c5c8c");
    twinkle(f, 40, 108, 70, 6, "#d2f2f8", "#2c5c8c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return inst_baroque_glass_armonica_hi;
},
function(){
const ui_waveform_trim_handles_hi = (() => {
  // 音の波形を左右の黄色い枠で切り抜く編集UI　12fps・48コマ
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
  // 縁つきの丸い粒（泡・湯気・しぶき）
  function puff(x, y, r, body, edge, lite) {
    for (let j = Math.floor(-r - 1); j <= r + 1; j++) for (let i = Math.floor(-r - 1); i <= r + 1; i++) {
      const d = Math.hypot(i, j);
      if (d <= r) glow(x + i, y + j, lite && i + j < -r * 0.4 ? lite : body);
      else if (edge && d <= r + 1) glow(x + i, y + j, edge);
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

  const PANEL = M("0a0c1c 12162c 1a2040 242c54 30386a", TX.none);
  const BAR = M("0e3c8c 1464c4 2490ec 4cbcff 9ce4ff e8fcff", TX.none, 0.8);
  const DIM = M("1c2448 2c3864 404e80 586894", TX.none);
  const YEL = M("7c4c04 b47c08 e8ac10 ffd42c fff06c fffbc8", TX.brush, 1.4);
  const MID = 82;

  function height(i) {
    const env = 0.3 + 0.7 * Math.pow(Math.abs(Math.sin(i * 0.34 + 0.5)), 0.7);
    return Math.round(5 + env * (12 + hash(i, 12) * 24));
  }
  function bar(x, h, m, bright) {
    for (let y = MID - h; y <= MID + h; y++) {
      const d = Math.abs(y - MID);
      for (let k = 0; k < 4; k++) {
        if (d > h - 1 && (k === 0 || k === 3)) continue;
        const t = bright + [0.16, 0.06, -0.08, -0.26][k] + (1 - d / h) * 0.18;
        put(x + k, y, shade(m, t, x + k, y));
      }
    }
  }
  function panel() {
    rrect(10, 34, 144, 96, 11, PANEL, 0.5, 0.45);
    for (const y of [50, 66, 98, 114]) for (let x = 18; x < 148; x += 4) rect(x, y, 2, 1, "#242c54");
    line(16, MID, 148, MID, "#30386a", 1);
    // 時間目盛り
    for (let x = 18, i = 0; x <= 146; x += 8, i++) line(x, 123, x, i % 4 === 0 ? 119 : 121, "#586894", 1);
  }
  function handle(x, dir) {
    // dir=1 は左側の持ち手
    rrect(x, 40, 12, 84, 4, YEL, 0.62, 0.45);
    line(x + 2, 45, x + 2, 118, "#fffbc8", 1);
    line(x + 10, 46, x + 10, 118, "#b47c08", 1);
    for (const k of [-4, 0, 4]) { line(x + 4, MID + k, x + 8, MID + k, "#7c4c04", 2); line(x + 4, MID + k + 1, x + 8, MID + k + 1, "#fff06c", 1); }
    const c = x + 6;
    for (const [y, s] of [[52, 1], [112, -1]]) {
      line(c - dir * 2, y - 4, c + dir * 2, y, "#7c4c04", 2);
      line(c + dir * 2, y, c - dir * 2, y + 4, "#7c4c04", 2);
    }
  }

  function scene(f, a) {
    part("panel", panel, "#04050e");
    let k;
    if (f < 8) k = 0;
    else if (f < 18) k = (1 - Math.cos((f - 8) / 10 * Math.PI)) / 2;
    else if (f < 36) k = 1;
    else if (f < 46) k = (1 + Math.cos((f - 36) / 10 * Math.PI)) / 2;
    else k = 0;
    const L = Math.round(20 + k * 14), R = Math.round(132 - k * 14);
    const glowing = k > 0.98;
    for (let i = 0, x = 17; x < 148; i++, x += 6) {
      let h = height(i);
      const sel = x > L + 12 && x + 3 < R;
      if (!sel) { bar(x, Math.round(h * 0.86), DIM, 0.45); continue; }
      h = Math.min(37, h + Math.round(Math.sin(a * 4 + i * 0.9) * 2));
      const pulse = glowing ? Math.max(0, 1 - Math.abs(i - (f - 18) * 1.3) / 4) : 0;
      bar(x, h, BAR, 0.38 + k * 0.18 + pulse * 0.3);
      if (k > 0.5) { rect(x + 1, MID - h - 3, 2, 1, "#4cbcff"); rect(x + 1, MID + h + 3, 2, 1, "#1464c4"); }
    }
    // 上下の枠と左右の持ち手
    part("frame" + L, () => {
      rrect(L + 8, 40, R - L - 4, 6, 1, YEL, 0.66, 0.2);
      rrect(L + 8, 118, R - L - 4, 6, 1, YEL, 0.48, 0.2);
      handle(L, 1);
      handle(R, -1);
    }, "#2c1a02");
    // 再生位置
    const span = R - L - 14, px = L + 13 + Math.round((f % 48) / 47 * span);
    line(px, 47, px, 116, "#ffffff", 2);
    line(px + 1, 47, px + 1, 116, "#9cb4e0", 1);
    puff(px, 48, 3.4, "#ff5468", "#5c0c1c", "#ffc0c8");
    // 寄せた瞬間の合図
    if (f >= 18 && f < 26) {
      const d = f - 18;
      for (const [x, dir] of [[L + 6, -1], [R + 6, 1]]) {
        for (const q of [-0.6, 0, 0.6]) {
          line(x + dir * q * 6, 33 - d - Math.abs(q), x + dir * q * (9 + d), 28 - d, "#ffd42c", 2);
        }
      }
    }
    twinkle(f, 19, L + 3, 43, 7, "#ffe878", "#7c4c04");
    twinkle(f, 24, R + 10, 120, 7, "#ffe878", "#7c4c04");
    twinkle(f, 30, 82, 58, 6, "#d8f4ff", "#1464c4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    begin();
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ui_waveform_trim_handles_hi;
}
]);
