window.pixelBatch("8691-hi",[
function(){
const inst_welsh_crwth_bowed_hi = (() => {
  // 四角い木枠の中を弦が走る中世の弓琴クルース　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const BODY = M(["#4a1c0a", "#763010", "#a44c18", "#cc7428", "#eca048", "#fcc878"], (x, y) => woodV(x, y) * 0.9, 0.6);
  const SIDE = M(["#2a0e06", "#4a1c0c", "#6c2c10", "#8c421a"], woodV);
  const EBONY = M(["#120a10", "#241620", "#3c2630", "#5c4046", "#88686a"], woodV, 0.6);
  const BONE = M(["#a48c70", "#d4c0a0", "#f4e8cc", "#fffaec"], soft, 0.6);
  const BRS = M(["#6a3e10", "#a87220", "#dca838", "#ffd860", "#fff4b4"], flatTex, 1);
  const HAIR = M(["#b0a488", "#e0d8c0", "#fffcf0"], flatTex);
  const BOW = M(["#3c1408", "#6c280e", "#a04818", "#cc6c28", "#f09c48"], brush, 0.8);
  const HOLE = M(["#0e0408", "#220c0c", "#3c180e"], soft);

  function rrect(x0, y0, x1, y1, r, m, t, k) {
    area(x0, y0, x1, y1, (x, y) => {
      const qx = Math.max(x0 + r - x, 0, x - (x1 - r)), qy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (qx * qx + qy * qy > r * r) return 0;
      let v = t + k * (0.5 - ((x - x0) / (x1 - x0) * 0.6 + (y - y0) / (y1 - y0) * 0.4));
      const edge = r - Math.hypot(qx, qy);
      const near = Math.min(x - x0, y - y0, x1 - x, y1 - y, qx || qy ? edge : 99);
      if (near < 3) v += (x - x0 + y - y0 < x1 - x + y1 - y) ? 0.2 : -0.2;
      return shade(m, v, x, y);
    });
  }

  function body() {
    part(() => rrect(32, 18, 138, 151, 22, SIDE, 0.5, 0.3), "#180604");
    part(() => rrect(27, 14, 132, 147, 22, BODY, 0.6, 0.45), "#2a0c04");
    // 左右の手穴
    for (const [a, b] of [[40, 62], [97, 119]]) {
      part(() => rrect(a, 29, b, 84, 10, HOLE, 0.4, -0.3), "#2a0c04");
      line(a + 3, 82, b - 8, 84, "#fcc878", 2);
      line(b + 1, 40, b + 1, 76, "#fcc878", 1);
      line(a - 1, 40, a - 1, 76, "#763010", 1);
    }
    curve([[33, 36], [35, 24], [46, 18], [80, 17], [113, 18], [124, 24], [126, 36]], "#fcc878", 1);
    // 縁飾り
    for (let y = 36; y <= 128; y += 8) {
      for (const x of [33, 126]) { poly([[x, y - 3], [x + 3, y], [x, y + 3], [x - 3, y]], BONE, 0.66, 0.4, 0); }
    }
    // 響き穴
    for (const x of [55, 104]) {
      part(() => ell(x, 108, 9.4, 9.4, BONE), "#4a1c0a");
      part(() => ell(x, 108, 7, 7, HOLE), "#1a0604");
      for (let k = 0; k < 3; k++) { const a = k * TAU / 6; line(x - Math.cos(a) * 6, 108 - Math.sin(a) * 6, x + Math.cos(a) * 6, 108 + Math.sin(a) * 6, "#c8a878", 1); }
      ell(x, 108, 2.4, 2.4, BONE);
    }
    // 指板
    part(() => poly([[71, 22], [88, 22], [92, 94], [67, 94]], EBONY, 0.56, 0.4, 1.6), "#0c0408");
    line(71, 30, 88, 30, "#e8d8b8", 2);
    for (const y of [46, 61, 74, 85]) line(70, y, 89, y, "#8c6c68", 1);
    // 糸巻き頭
    part(() => rrect(64, 16, 95, 29, 5, EBONY, 0.6, 0.4), "#0c0408");
    for (let i = 0; i < 6; i++) { ell(68 + i * 4.6, 22 + (i % 2) * 2 - 1, 2, 2, BRS); }
    // 緒止め板と駒
    part(() => poly([[68, 126], [91, 126], [86, 146], [73, 146]], EBONY, 0.6, 0.4, 1.6), "#0c0408");
    part(() => poly([[58, 112], [101, 108], [103, 115], [60, 120]], BONE, 0.7, 0.35, 1.4), "#3c2010");
    ell(80, 140, 2.6, 2.6, BRS);
  }

  function strings(f) {
    // 指板の4弦と外側の持続弦2本。弓が当たる弦は震える
    for (let i = 0; i < 6; i++) {
      const drone = i >= 4;
      const x0 = drone ? [66, 93][i - 4] : 73 + i * 4.4, x1 = drone ? [70, 89][i - 4] : 71 + i * 5.6;
      const amp = Math.abs(Math.cos(f * TAU / 24)) * (drone ? 0.6 : 1.4);
      for (let y = 23; y <= 127; y++) {
        const u = (y - 23) / 104;
        const x = x0 + (x1 - x0) * u + Math.round(Math.sin(u * Math.PI) * amp * ((f + i) % 2 ? 1 : -1) * 0.8);
        px(x, y, drone ? "#e8a848" : "#fff4d8");
        px(x + 1, y, drone ? "#6c3808" : "#8c6850");
      }
    }
  }

  function note(x, y, c) {
    part(() => {
      ell(x, y, 4.4, 3.4, c, -0.35);
      line(x + 3, y, x + 3, y - 13, c, 2);
      tube([[x + 4, y - 13], [x + 9, y - 10], [x + 9, y - 5]], 1.6, 0.8, BRS);
    }, "#3c1c04");
    px(x - 2, y - 1, "#ffffff");
  }

  function scene(f) {
    part(body, "#2a0c04", "body");
    strings(f);
    // 弓：左右へなめらかに往復
    const s = Math.round(Math.sin(f * TAU / 48) * 15);
    const y = 99 + Math.round(Math.cos(f * TAU / 48) * 1.5);
    part(() => {
      for (let x = 28; x <= 124; x++) { put(x + s, y + 5, hex("#fffcf0")); put(x + s, y + 6, shade(HAIR, 0.5, x, y)); put(x + s, y + 7, hex("#b0a488")); }
    }, "#4a3420");
    part(() => tube([[28 + s, y + 5], [36 + s, y - 4], [58 + s, y - 8], [84 + s, y - 7], [112 + s, y - 2], [128 + s, y + 3]], 2.6, 3, BOW), "#240a02");
    part(() => {
      poly([[116 + s, y - 1], [130 + s, y + 1], [130 + s, y + 9], [118 + s, y + 9]], EBONY, 0.62, 0.4, 1.4);
    }, "#0c0408");
    ell(123 + s, y + 4, 2.2, 2.2, BONE);
    part(() => ell(131 + s, y + 3, 3.4, 4.4, BRS), "#3c2004");
    // 立ち上る音符
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      if (u > 0.06 && u < 0.92) {
        const left = i % 2 === 0;
        const x = (left ? 18 : 142) + Math.sin(u * TAU * 1.5 + i) * 4, yy = 86 - u * 58;
        note(x, yy, left ? "#f0b030" : "#e87838");
      }
    }
    twinkle(f, 5, 40, 22, 6);
    twinkle(f, 27, 116, 136, 6);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return inst_welsh_crwth_bowed_hi;
},
function(){
const tool_shoe_stretcher_wood_hi = (() => {
  // 金属ネジで靴幅を広げる木製の靴伸ばし具　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M(["#8c5428", "#bc803c", "#e0ac60", "#f4cc88", "#fde6b4", "#fff6da"], (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.035) * 7; return (((w % 2) + 2) % 2 < 0.3 ? -0.14 : 0.01) + (noise(x * 0.9, y * 0.1) - 0.5) * 0.08; }, 0.8);
  const WALL = M(["#4a2410", "#74401c", "#9c6030", "#c08448"], woodV);
  const STEEL = M(["#2c2a48", "#55567a", "#888cb0", "#bcc2da", "#e8ecfa", "#ffffff"], brush, 1);
  const BRS = M(["#6a3e10", "#a87220", "#dca838", "#ffd860", "#fff4b4"], soft, 1);
  // 右半分の外形（中心からの横距離, y）
  const HALF = spline([[2, 8], [16, 10], [30, 19], [38, 34], [39, 50], [33, 66], [25, 80], [23, 93], [28, 104], [30, 114], [26, 124], [16, 129], [2, 130]], 8);
  const CX = 82;

  function half(side) {
    const P = HALF.map(p => [CX + side * p[0], p[1]]);
    const Q = P.map(p => [p[0] + 3, p[1] + 7]);
    part(() => poly(Q, WALL, side < 0 ? 0.62 : 0.42, 0.25, 0), "#2a1004");
    part(() => {
      area(CX - 42, 6, CX + 42, 132, (x, y) => {
        if (!inside(P, x, y)) return 0;
        const u = Math.abs(x - CX) / 40;
        let t = 0.62 - (side < 0 ? u * u * 0.26 - (1 - u) * 0.02 : -0.08 + u * 0.3) - (y - 60) * 0.0013;
        if (!inside(P, x - 2, y - 3)) t += 0.26;
        else if (!inside(P, x + 3, y + 3)) t -= 0.22;
        t += Math.exp(-(Math.pow((x - CX - side * 20 + 8) / 6, 2) + Math.pow((y - 38) / 18, 2))) * 0.26;
        return shade(WOOD, t, x, y);
      });
    }, "#4a2008");
    // 内側の割れ面
    rect(side < 0 ? CX - 6 : CX + 2, 9, 4, 121, side < 0 ? "#bc803c" : "#fde6b4");
    line(side < 0 ? CX - 7 : CX + 7, 12, side < 0 ? CX - 7 : CX + 7, 127, side < 0 ? "#fff6da" : "#8c5428", 1);
    // 当て駒用の穴と金具
    for (const [dx, dy] of side < 0 ? [[22, 36], [16, 110]] : [[22, 50], [16, 112]]) {
      const x = CX + side * dx;
      part(() => ell(x, dy, 5.4, 5.4, STEEL), "#5c3010");
      ell(x, dy, 2.8, 2.8, "#3a2440");
      arc(x, dy + 0.5, 2.6, 2.6, 0.3, 2.6, "#e8ecfa", 1);
    }
  }

  function knob(f) {
    const a = f * TAU / 48;
    part(() => lathe(CX, 131, 137, 8, BRS), "#3a2008");
    part(() => ell(CX, 141, 27, 9.4, STEEL), "#14102a", "ring");
    part(() => ell(CX, 140, 18, 5, STEEL), "#2c2a48", "ring2");
    ell(CX, 140, 14.6, 3.4, "#55567a");
    // 回るスポーク
    for (let k = 0; k < 4; k++) {
      const b = a + k * TAU / 4;
      part(() => cap(CX, 140, CX + Math.cos(b) * 20, 140 + Math.sin(b) * 6.4, 2.4, 2.4, STEEL), "#14102a");
    }
    part(() => ell(CX, 139, 6, 4, BRS), "#3a2008");
    for (let k = 0; k < 6; k++) {
      const b = a * 2 + k * TAU / 6, s = Math.sin(b);
      if (s > -0.2) rect(CX + Math.cos(b) * 25 - 1, 141 + s * 7.6 - 1, 2, 3, "#2c2a48");
    }
  }

  function rod(gap) {
    // ねじ棒
    part(() => lathe(CX, 38, 133, 5, STEEL), "#1c1834");
    for (let y = 41; y < 131; y += 4) { line(CX - 4, y + 1, CX + 4, y - 1, "#55567a", 1); line(CX - 4, y + 2, CX + 4, y, "#ffffff", 1); }
    // 幅を押し広げる金具
    for (const y of [56, 92]) {
      part(() => {
        cap(CX - gap - 6, y, CX, y + 7, 2.6, 2.6, STEEL);
        cap(CX + gap + 6, y, CX, y + 7, 2.6, 2.6, STEEL);
      }, "#1c1834");
      part(() => ell(CX, y + 7, 6.6, 6.6, BRS), "#3a2008");
      line(CX - 3, y + 7, CX + 3, y + 7, "#6a3e10", 2);
      for (const s of [-1, 1]) { part(() => ell(CX + s * (gap + 7), y, 4, 4, STEEL), "#1c1834"); }
    }
    part(() => ell(CX, 36, 7, 5, STEEL), "#1c1834");
    ell(CX - 2, 34, 2.4, 1.6, "#ffffff");
  }

  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f * TAU / 48);
    const gap = 6 + Math.round(open * 7);
    off(-gap, 0, () => part(() => half(-1), "#2a1004", "left"));
    off(gap, 0, () => part(() => half(1), "#2a1004", "right"));
    rod(gap);
    knob(f);
    // 回転を示す矢印
    part(() => {
      arc(CX, 141, 37, 10, 2.55, 3.45, "#ffc830", 2);
      arc(CX, 141, 37, 10, -0.3, 0.6, "#ffc830", 2);
      const a = 0.6, x = CX + Math.cos(a) * 37, y = 141 + Math.sin(a) * 10;
      path([[x + 5, y - 3], [x, y], [x + 1, y - 6]], "#ffc830", 2);
      path([[CX - 40, 143], [CX - 35, 137], [CX - 31, 143]], "#ffc830", 2);
    }, "#8a4a08");
    // 広がるときの動き線
    if (f > 6 && f < 22) {
      const d = (f - 6) / 3;
      part(() => {
        for (const s of [-1, 1]) {
          line(CX + s * (45 + gap + d), 40, CX + s * (50 + gap + d), 40, "#ffc830", 2);
          line(CX + s * (44 + gap + d), 50, CX + s * (50 + gap + d), 50, "#ffc830", 2);
        }
      }, "#8a4a08");
    }
    // 木肌を流れる艶
    const gy = -10 + f * 4.2;
    area(CX - gap - 30, Math.max(18, gy - 16), CX - gap - 12, Math.min(72, gy + 16), (x, y) => {
      const d = y + (x - CX + gap + 20) * 0.9 - gy;
      return d >= 0 && d < 3 && inside(HALF.map(p => [CX - gap - p[0] + 6, p[1]]), x, y) ? hex("#fffbe8") : 0;
    });
    twinkle(f, 2, CX - gap - 24, 28, 8);
    twinkle(f, 20, CX + gap + 28, 62, 6);
    twinkle(f, 34, CX + 22, 138, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return tool_shoe_stretcher_wood_hi;
},
function(){
const bld_portuguese_windmill_sails_hi = (() => {
  // 三角帆が八枚回る白い円筒形の南欧風車　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const PLASTER = M(["#7c7ca8", "#aaaccc", "#d4d6e6", "#f0f0f4", "#fffdf6"], (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.1 + (hash(x, y) > 0.96 ? -0.1 : 0));
  const TILE = M(["#5a0c18", "#921c1c", "#c43824", "#ea6030", "#ff9050", "#ffc088"], soft, 0.5);
  const BLUE = M(["#10265c", "#1c4c9c", "#2c7cd0", "#60b4f0"], soft, 0.8);
  const WOOD = M(["#3a1c10", "#60321a", "#8a5028", "#b4783c"], woodH);
  const SAIL = M(["#9a94b0", "#c4bed0", "#e8e2e4", "#fcf8ee", "#ffffff"], (x, y) => ((x + y * 3) % 7 === 0 ? -0.08 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08);
  const GRASS = M(["#14482a", "#247030", "#449a34", "#76c040", "#b0e05c"], speck);
  const STONE = M(["#4a4468", "#6c6a88", "#9896a8", "#c4c2c4"], stone);
  const CX = 82, HX = 82, HY = 67;

  function tower() {
    // 丘
    part(() => ell(CX, 145, 58, 7, GRASS), "#0c2c18");
    part(() => { ell(44, 143, 9, 5, STONE); ell(122, 144, 11, 5, STONE); }, "#1c1830");
    // 円筒の塔
    part(() => lathe(CX, 52, 145, y => 26 + (y - 52) * 0.13, PLASTER), "#34305c");
    // 裾の青帯
    part(() => lathe(CX, 137, 145, y => 26 + (y - 52) * 0.13, BLUE), "#0c1a3c");
    // 扉
    part(() => { ell(CX, 122, 10, 10, BLUE); poly([[CX - 10, 122], [CX + 10, 122], [CX + 10, 144], [CX - 10, 144]], BLUE, 0.5, 0.3, 1.4); }, "#0c1a3c");
    for (const x of [-5, 0, 5]) line(CX + x, 115, CX + x, 143, "#10265c", 1);
    ell(CX + 5, 131, 1.6, 1.6, "#ffd860");
    // 窓
    for (const [x, y] of [[CX - 17, 102], [CX + 18, 96]]) {
      part(() => { poly([[x - 6, y - 7], [x + 6, y - 7], [x + 6, y + 8], [x - 6, y + 8]], BLUE, 0.6, 0.3, 1.2); }, "#0c1a3c");
      rect(x - 3, y - 4, 6, 9, "#24305c"); line(x, y - 4, x, y + 4, "#60b4f0", 1); line(x - 3, y, x + 2, y, "#60b4f0", 1);
      px(x - 2, y - 3, "#ffffff");
      part(() => poly([[x - 7, y + 9], [x + 7, y + 9], [x + 7, y + 11], [x - 7, y + 11]], PLASTER, 0.8, 0.2, 0), "#34305c");
    }
  }

  function roof() {
    part(() => {
      lathe(CX, 14, 53, y => 2 + (y - 14) * 0.82, TILE);
    }, "#2c040c");
    for (let k = 1; k <= 6; k++) {
      const y = 14 + k * 6, w = 2 + (y - 14) * 0.82;
      for (let x = -w + 2; x < w - 1; x += 5) arc(CX + x + (k % 2) * 2, y - 1, 2.4, 2.4, 0.3, 2.8, x < 0 ? "#921c1c" : "#5a0c18", 1);
    }
    part(() => lathe(CX, 52, 58, 35, WOOD), "#1c0c04");
    line(CX - 33, 53, CX + 33, 53, "#dca060", 1);
    part(() => { cap(CX, 14, CX, 11, 1.4, 1.4, WOOD); ell(CX, 12, 3, 3, M(["#8a5a14", "#dca838", "#fff0a0"], flatTex)); }, "#2c1404");
  }

  function sail(a) {
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const q = (r, s) => [HX + ux * r + vx * s, HY + uy * r + vy * s];
    // 三角の帆
    part(() => {
      const T = [q(23, 0), q(55, 0), q(48, 19)];
      const xs = T.map(p => p[0]), ys = T.map(p => p[1]);
      area(Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 2, Math.max(...ys) + 2, (x, y) => {
        const dx = x - HX, dy = y - HY, r = dx * ux + dy * uy, s = dx * vx + dy * vy;
        if (s < 0 || r < 23 || r > 55) return 0;
        const lim = r < 48 ? (r - 23) / 25 * 19 : (55 - r) / 7 * 19;
        if (s > lim) return 0;
        let t = 0.86 - s / 40 + Math.sin(s / 19 * Math.PI) * 0.1 - (-ux - uy) * 0.02 + (vx + vy) * -0.08;
        if (s > lim - 2) t -= 0.22;
        return shade(SAIL, t, x, y);
      });
      line(T[0][0], T[0][1], T[2][0], T[2][1], "#8a84a4", 1);
    }, "#3c3458");
  }

  function sails(f) {
    const a0 = f / 24 * TAU / 8 + 0.12;
    for (let i = 0; i < 8; i++) sail(a0 + i * TAU / 8);
    for (let i = 0; i < 8; i++) {
      const a = a0 + i * TAU / 8;
      part(() => cap(HX, HY, HX + Math.cos(a) * 56, HY + Math.sin(a) * 56, 1.6, 1.4, WOOD), "#1c0c04");
    }
    // 腕をつなぐ綱
    for (let i = 0; i < 8; i++) {
      const a = a0 + i * TAU / 8, b = a + TAU / 8;
      line(HX + Math.cos(a) * 21, HY + Math.sin(a) * 21, HX + Math.cos(b) * 21, HY + Math.sin(b) * 21, "#8a5028", 1);
    }
    part(() => ell(HX, HY, 9, 9, WOOD), "#1c0c04");
    part(() => ell(HX, HY, 4.4, 4.4, BLUE), "#0c1a3c");
    px(HX - 2, HY - 2, "#ffffff");
  }

  function scene(f) {
    part(tower, "#34305c", "tower");
    part(roof, "#2c040c", "roof");
    sails(f);
    // 風の筋
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 15 + u * 18, y = [106, 26, 124][i];
      if (u > 0.1 && u < 0.9) {
        part(() => curve([[x, y], [x + 8, y - 2], [x + 16, y], [x + 18, y - 4], [x + 15, y - 5]], "#bfe0f4", 2), "#6890b8");
      }
    }
    // 草花
    for (let i = 0; i < 9; i++) {
      const x = [32, 39, 50, 58, 104, 112, 120, 128, 135][i], sw = Math.round(Math.sin(f * TAU / 24 + i) * 1.4);
      line(x, 147, x + sw, 141 - (i % 3), "#247030", 2);
      if (i % 2) { ell(x + sw, 140 - (i % 3), 2.4, 2.4, i % 4 === 1 ? "#ffe45c" : "#ff8a9c"); px(x + sw, 140 - (i % 3), "#ffffff"); }
    }
    twinkle(f, 12, 138, 24, 6);
    twinkle(f, 36, 24, 46, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bld_portuguese_windmill_sails_hi;
},
function(){
const eq_sea_glass_buckler_hi = (() => {
  // 淡い海色の硝子片を嵌めた潮風の手盾　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const DRIFT = M(["#3c3c5c", "#62667e", "#8c92a4", "#b8bec8", "#dee2e6", "#fbfcfc"], (x, y) => { const a = Math.atan2(y - 82, x - 82), r = Math.hypot(x - 82, y - 82); const w = r * 0.55 + noise(a * 5, r * 0.06) * 4; return (((w % 2) + 2) % 2 < 0.3 ? -0.15 : 0.02) + (noise(x * 0.4, y * 0.4) - 0.5) * 0.08; }, 0.7);
  const KIND = [
    M(["#0a4c48", "#107868", "#1cac8c", "#4cd8b0", "#a0f4d4", "#e0fff0"], flatTex, 1),
    M(["#0c4464", "#146c98", "#249cc8", "#54c8e8", "#a4e8fa", "#e4fbff"], flatTex, 1),
    M(["#8ca0b4", "#b4c8d4", "#d4e4ea", "#eef7f8", "#ffffff"], flatTex, 1),
    M(["#124c2c", "#207840", "#38a858", "#70d478", "#b8f4a8", "#ecffdc"], flatTex, 1)
  ];
  const SLV = M(["#34325a", "#5c5e86", "#8c92b4", "#c0c6da", "#eef1fa", "#ffffff"], brush, 1);
  const CX = 82, CY = 82;

  // ひび割れ状の配置：中心からの輪ごとに種点を置く
  const seeds = [];
  [[25, 9], [39, 14], [52, 19]].forEach(([r, n], ring) => {
    for (let i = 0; i < n; i++) {
      const a = (i + (ring % 2) * 0.5) / n * TAU + (hash(i, ring) - 0.5) * 0.16;
      const q = r + (hash(ring, i) - 0.5) * 4;
      seeds.push({ x: CX + Math.cos(a) * q, y: CY + Math.sin(a) * q, k: Math.floor(hash(i * 7 + 3, ring * 11 + 1) * 4), a: (a + TAU) % TAU, ring: ring, px: [] });
    }
  });

  function mosaic() {
    for (let y = CY - 60; y <= CY + 60; y++) {
      for (let x = CX - 60; x <= CX + 60; x++) {
        const r = Math.hypot(x - CX, y - CY);
        if (r > 59.5) continue;
        let d1 = 1e9, d2 = 1e9, s = null;
        for (const q of seeds) {
          const d = Math.hypot(x - q.x, y - q.y) + (noise(x * 0.16, y * 0.16) - 0.5) * 1.6;
          if (d < d1) { d2 = d1; d1 = d; s = q; } else if (d < d2) d2 = d;
        }
        const gap = d2 - d1;
        if (gap < 2 || r < 16) {
          put(x, y, shade(SLV, gap < 1 ? 0.2 : 0.42 - (x - CX + y - CY) * 0.002, x, y));
          continue;
        }
        const u = (x - s.x) / 9, v = (y - s.y) / 9;
        let t = 0.58 - (u + v) * 0.14 - (x - CX + y - CY) * 0.0017;
        if (gap < 4.6) t += (u + v < 0) ? 0.24 : -0.2;
        t += (noise(x * 0.45, y * 0.45) - 0.5) * 0.14 + (hash(x, y) > 0.95 ? 0.14 : 0);
        put(x, y, shade(KIND[s.k], t, x, y));
        s.px.push(x, y, t);
      }
    }
  }

  function rim() {
    area(CX - 70, CY - 70, CX + 70, CY + 70, (x, y) => {
      const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const outer = 69 + (noise(a * 6 + 20, 2) - 0.5) * 3.4;
      if (r > outer || r < 58) return 0;
      const n = (r - 64) / 6.5;
      let t = 0.6 + (dx + dy) / r * -n * 0.34 - (dx + dy) * 0.0016 + (1 - n * n) * 0.12;
      return shade(DRIFT, t, x, y);
    });
    arc(CX, CY, 59, 59, 0, TAU, "#3c3c5c", 1);
    for (const [a0, a1, r] of [[0.2, 0.9, 65], [1.8, 2.3, 62], [2.9, 3.8, 66], [4.4, 5.1, 63], [5.5, 6.0, 66]]) arc(CX, CY, r, r, a0, a1, "#62667e", 1);
    for (const [a, r] of [[0.6, 66], [3.3, 62]]) { ell(CX + Math.cos(a) * r, CY + Math.sin(a) * r, 2.6, 2, "#62667e", a); }
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16, x = CX + Math.cos(a) * 63.6, y = CY + Math.sin(a) * 63.6;
      part(() => ell(x, y, 3.8, 3.8, SLV), "#24203c");
      px(x - 1, y - 1, "#ffffff");
    }
  }

  function boss(f) {
    part(() => ell(CX, CY, 17, 17, SLV), "#1c1834", "boss");
    part(() => ell(CX, CY, 11.4, 11.4, SLV), "#3c3c5c", "boss2");
    const g1 = 0.5 + 0.5 * Math.sin(f * TAU / 48);
    part(() => ell(CX, CY, 7.6, 7.6, KIND[1]), "#0c2c4c");
    ell(CX + 2, CY + 2, 3.6 + g1, 3 + g1, "#7ce0fa");
    ell(CX - 3, CY - 3, 2.4, 2, "#ffffff", -0.7);
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6; px(CX + Math.cos(a) * 14, CY + Math.sin(a) * 14, "#ffffff"); px(CX + Math.cos(a) * 14 + 1, CY + Math.sin(a) * 14 + 1, "#34325a"); }
  }

  let pieces = false;
  function scene(f) {
    if (!cache.mosaic) { for (const q of seeds) q.px.length = 0; }
    part(mosaic, "#14243c", "mosaic");
    // 波光：輪に沿って順番にきらめく
    const sweep = f / 48 * TAU;
    for (const s of seeds) {
      let d = ((sweep + s.ring * 0.5 - s.a) % TAU + TAU) % TAU;
      if (d > 0.9) continue;
      const lift = Math.sin(d / 0.9 * Math.PI) * 0.34;
      for (let i = 0; i < s.px.length; i += 3) put(s.px[i], s.px[i + 1], shade(KIND[s.k], s.px[i + 2] + lift, s.px[i], s.px[i + 1]));
    }
    // 各片の小さな反射
    for (const s of seeds) {
      line(s.x - 3, s.y - 2, s.x - 1, s.y - 4, "#f4ffff", 1);
      px(s.x - 3, s.y, "#f4ffff");
    }
    part(rim, "#1c1834", "rim");
    boss(f);
    for (let k = 0; k < 4; k++) {
      const s = seeds[[24, 4, 36, 14][k]];
      twinkle(f, k * 12 + 3, s.x, s.y, 8, "#c4f4ff");
    }
    twinkle(f, 20, 40, 34, 7);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return eq_sea_glass_buckler_hi;
},
function(){
const nat_prayer_plant_calathea_hi = (() => {
  // ピンクの葉脈縞が美しいカラテアの葉株　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const LEAF = M(["#04261c", "#083c28", "#105434", "#1c7040", "#34904c", "#60b05c"], (x, y) => (noise(x * 0.24, y * 0.24) - 0.5) * 0.14, 0.5);
  const LEAF2 = M(["#082c20", "#10442c", "#1c5e36", "#2c7c42", "#4c9c4e"], soft);
  const BACK = M(["#3c0c2c", "#641a42", "#8c2c58", "#b44870", "#d87490"], soft);
  const PINK = M(["#a82464", "#d83c80", "#f8649c", "#ff94b8", "#ffc8d8"], flatTex);
  const TERRA = M(["#5c1c14", "#8c3420", "#b85030", "#dc7444", "#f4a064", "#ffcc94"], speck, 0.4);
  const SOIL = M(["#1c0c0a", "#34180e", "#54281a", "#784028"], stone);
  const CRM = M(["#b89878", "#e4c8a0", "#faecc8", "#fffcec"], soft);

  // 葉：付け根(x,y)、向きang、長さL、幅W、閉じ具合fold
  function leaf(x, y, ang, L, W, side) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const tx = x + ca * L, ty = y + sa * L;
    part(() => {
      area(Math.min(x, tx) - W, Math.min(y, ty) - W, Math.max(x, tx) + W, Math.max(y, ty) + W, (i, j) => {
        const dx = i - x, dy = j - y;
        const u = (dx * ca + dy * sa) / L, v = -dx * sa + dy * ca;
        if (u < 0 || u > 1 || v > W || v < -W) return 0;
        const half = W * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 0.72);
        const q = v / (half || 1);
        if (Math.abs(q) > 1) return 0;
        const lit = q * side < 0;
        let t = (lit ? 0.66 : 0.44) - u * 0.06 - Math.abs(q) * 0.14 + (Math.abs(q) > 0.86 ? (lit ? 0.22 : 0.08) : 0);
        // 羽根状の桃色の葉脈
        const av = Math.abs(v);
        const stripe = ((u * L - av * 0.85) % 10 + 10) % 10;
        if (av < 1.3) return shade(PINK, u > 0.7 ? 0.82 : 0.66, i, j);
        if (u > 0.1 && u < 0.86 && Math.abs(q) < 0.74 && stripe < 3 - Math.abs(q) * 1.8) return shade(PINK, (lit ? 0.62 : 0.4) - Math.abs(q) * 0.14, i, j);
        if (Math.abs(q) > 0.74 && Math.abs(q) < 0.82 && u > 0.12 && u < 0.9) return shade(PINK, 0.34, i, j);
        return shade(LEAF, t, i, j);
      });
    }, "#021810");
    line(x + ca * L * 0.06, y + sa * L * 0.06, x + ca * L * 0.6, y + sa * L * 0.6, "#ffd4e0", 1);
  }

  function stem(x0, y0, x1, y1, bend) {
    part(() => tube([[x0, y0], [(x0 + x1) / 2 + bend, (y0 + y1) / 2 + 4], [x1, y1]], 2.8, 2, BACK), "#24041c");
  }

  function pot() {
    part(() => lathe(82, 111, 148, y => y < 122 ? 39 : 34 - (y - 122) * 0.42, TERRA), "#2c0a08");
    part(() => ell(82, 111, 39, 7.4, TERRA), "#2c0a08");
    ell(82, 111, 33, 5, SOIL);
    for (let i = 0; i < 34; i++) px(82 - 30 + hash(i, 2) * 60, 108 + hash(3, i) * 6, i % 3 ? "#a86c44" : "#d8b080");
    line(44, 121, 120, 121, "#5c1c14", 2);
    line(46, 123, 80, 123, "#f4a064", 1);
    // 帯模様
    for (let x = 54; x <= 110; x += 8) {
      poly([[x, 131], [x + 3.4, 135], [x, 139], [x - 3.4, 135]], CRM, x < 82 ? 0.74 : 0.5, 0.3, 0);
    }
    line(52, 128, 112, 128, "#faecc8", 1); line(54, 142, 110, 142, "#faecc8", 1);
  }

  function scene(f) {
    // 閉じ具合：0で開き、1で閉じる
    const raw = 0.5 - 0.5 * Math.cos(f * TAU / 48);
    const k = raw * raw * (3 - 2 * raw);
    const A = (open, shut) => (open + (shut - open) * k) * Math.PI / 180;
    // 奥の若葉
    part(() => {
      const d = 1 - k * 0.4;
      ell(60, 80, 9, 20, LEAF2, -0.5 * d);
      ell(105, 78, 9, 21, LEAF2, 0.5 * d);
      ell(82, 62, 8, 20, LEAF2, 0.04);
    }, "#021810");
    stem(76, 110, 66, 66, -6);
    stem(88, 110, 98, 64, 6);
    leaf(66, 68, A(-132, -101), 53, 22 - k * 6, -1);
    leaf(98, 66, A(-50, -80), 53, 22 - k * 6, 1);
    stem(72, 111, 56, 96, -8);
    stem(92, 111, 108, 94, 8);
    leaf(58, 97, A(172, 252), 46, 20 - k * 5, -1);
    leaf(106, 95, A(8, -72), 46, 20 - k * 5, 1);
    // 中央の巻いた新芽
    part(() => {
      tube([[82, 110], [81, 92], [83, 76]], 2.6, 2, BACK);
      ell(83, 70, 4.4, 12, BACK, 0.12);
    }, "#24041c");
    line(82, 62, 84, 78, "#f8649c", 1);
    part(pot, "#2c0a08", "pot");
    // 夜の訪れと朝の光
    if (k > 0.45) {
      const a = (k - 0.45) / 0.55;
      part(() => {
        area(134, 14, 154, 36, (x, y) => Math.hypot(x - 143, y - 25) < 9 && Math.hypot(x - 148, y - 22) > 8 ? shade(CRM, 0.72, x, y) : 0);
      }, "#6c5070");
      star(22, 30, Math.round(5 * a), "#c8d8ff");
      star(34, 16, Math.round(3 * a), "#c8d8ff");
    } else {
      twinkle(f, 2, 24, 40, 6);
      twinkle(f, 40, 140, 52, 5);
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return nat_prayer_plant_calathea_hi;
},
function(){
const mon_pocket_watch_owl_hi = (() => {
  // お腹が文字盤になった真鍮の懐中時計ミミズク　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const BRS = M(["#3c1c06", "#66340a", "#965810", "#c4841c", "#e8b034", "#ffd862", "#fff4ac"], (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.965 ? -0.12 : 0), 1);
  const DARK = M(["#2c1204", "#522808", "#7c440c", "#a86414", "#cc8c24"], soft, 0.8);
  const DIAL = M(["#b0a8b8", "#dcd4d0", "#f4eee2", "#fffcf2", "#ffffff"], soft);
  const BLUE = M(["#10185c", "#1c2c94", "#3458cc", "#6c94f0"], flatTex, 1);
  const BEAK = M(["#8c3c08", "#d46c10", "#fca024", "#ffd060"], soft, 1);
  const CX = 82, CY = 88;

  function tuft(s) {
    part(() => {
      poly([[CX + s * 18, 46], [CX + s * 50, 18], [CX + s * 47, 38], [CX + s * 53, 40], [CX + s * 46, 66]], BRS, s < 0 ? 0.66 : 0.46, 0.5, 2);
    }, "#2c1004");
    curve([[CX + s * 28, 48], [CX + s * 38, 36], [CX + s * 47, 23]], "#fff4ac", 1);
    curve([[CX + s * 32, 52], [CX + s * 40, 42], [CX + s * 47, 34]], "#66340a", 1);
  }

  function body() {
    tuft(-1); tuft(1);
    // 竜頭と吊り輪
    part(() => { ell(CX, 16, 12, 10, BRS); }, "#2c1004");
    part(() => { ell(CX, 16, 6, 4.6, "#3c1c2c"); }, "#2c1004");
    part(() => lathe(CX, 26, 36, y => y < 29 ? 9 : 7, DARK), "#2c1004");
    for (let x = CX - 6; x <= CX + 6; x += 3) line(x, 29, x, 35, "#e8b034", 1);
    part(() => ell(CX, CY, 51, 52, BRS), "#2c1004");
    arc(CX, CY, 46, 47, 0, TAU, "#965810", 2);
    arc(CX, CY, 44, 45, 3.3, 4.6, "#fff4ac", 2);
    arc(CX, CY, 48, 49, 0.3, 1.5, "#ffd862", 1);
    // 胸の唐草彫り
    for (const s of [-1, 1]) {
      curve([[CX + s * 38, 90], [CX + s * 43, 104], [CX + s * 36, 113], [CX + s * 33, 108], [CX + s * 37, 104]], "#66340a", 1);
      curve([[CX + s * 38, 91], [CX + s * 42, 104], [CX + s * 36, 112]], "#fff4ac", 1);
    }
  }

  function face() {
    // 目のまわりの真鍮の輪
    for (const s of [-1, 1]) {
      part(() => ell(CX + s * 19, 60, 19, 18, BRS), "#3c1c06");
      part(() => ell(CX + s * 19, 61, 13.6, 13.4, DIAL), "#66340a");
    }
    part(() => { curve([[CX - 36, 46], [CX - 18, 41], [CX, 50], [CX + 18, 41], [CX + 36, 46]], "#965810", 4); }, "#3c1c06");
  }

  function dial() {
    part(() => ell(CX, 104, 32, 31, DARK), "#2c1004");
    part(() => ell(CX, 104, 27.5, 26.5, DIAL), "#3c1c06");
    arc(CX, 104, 25.5, 24.5, 0, TAU, "#b0a8b8", 1);
    for (let k = 0; k < 60; k += 5) {
      const a = k / 60 * TAU, big = k % 15 === 0;
      line(CX + Math.cos(a) * (big ? 19 : 22), 104 + Math.sin(a) * (big ? 18 : 21), CX + Math.cos(a) * 24, 104 + Math.sin(a) * 23, "#3c2050", big ? 2 : 1);
    }
    arc(CX, 104, 15, 14.4, 0, TAU, "#e0d4c8", 1);
  }

  function wing(s, a) {
    // 付け根を中心に羽ばたく
    const bx = CX + s * 46, by = 84;
    const R = (u, v) => {
      const c = Math.cos(a), d = Math.sin(a);
      return [bx + s * (u * c + v * d), by + (-u * d + v * c)];
    };
    // 先のとがった三枚羽根と肩の丸み
    for (let i = 2; i >= 0; i--) {
      const n = i * 9;
      part(() => poly([R(0, n - 6), R(12, n - 4), R(22 - i * 3, n + 9), R(9, n + 8), R(0, n + 7)], i % 2 ? DARK : BRS, i % 2 ? 0.66 : 0.56, 0.4, 1.6), "#2c1004");
      const p = R(3, n), q = R(18 - i * 3, n + 7);
      line(p[0], p[1], q[0], q[1], "#fff4ac", 1);
    }
    const c = R(4, -1);
    part(() => ell(c[0], c[1], 8.6, 9, BRS), "#2c1004");
    ell(c[0], c[1], 2.6, 2.6, DARK);
    px(c[0] - 1, c[1] - 1, "#fff4ac");
  }

  function scene(f) {
    const flap = Math.sin(f * TAU / 16);
    const bob = Math.round(Math.sin(f * TAU / 24) * 1.4);
    // 足
    part(() => {
      for (const s of [-1, 1]) {
        for (const d of [-8, 0, 8]) cap(CX + s * 20, 141, CX + s * 20 + d, 148, 4, 2.4, BEAK);
      }
    }, "#4a1c04", "feet");
    off(0, bob, () => {
      wing(-1, 0.1 + flap * 0.36);
      wing(1, 0.1 + flap * 0.36);
      part(body, "#2c1004", "body");
      part(face, "#3c1c06", "face");
      part(dial, "#2c1004", "dial");
      // 目
      const blink = f >= 36 && f < 39;
      const look = f >= 14 && f < 26 ? 2 : 0;
      for (const s of [-1, 1]) {
        const ex = CX + s * 19;
        if (blink) {
          part(() => ell(ex, 61, 13.6, 13.4, BRS), "#66340a");
          curve([[ex - 9, 61], [ex, 66], [ex + 9, 61]], "#2c1004", 2);
          continue;
        }
        part(() => ell(ex + look, 61, 8.6, 9.4, M(["#1c0c10", "#34181c", "#5c3420", "#8c5c28"], flatTex, 1)), "#2c1004");
        ell(ex + look, 64, 5, 3.6, "#a86c24");
        ell(ex + look, 61, 4.4, 5, "#140808");
        ell(ex - 3 + look, 57, 3, 2.8, "#ffffff");
        rect(ex + 2 + look, 64, 2, 2, "#ffe8c0");
      }
      part(() => poly([[CX - 7, 68], [CX + 7, 68], [CX, 81]], BEAK, 0.66, 0.5, 1.4), "#4a1c04");
      line(CX - 3, 70, CX + 1, 70, "#fff0c0", 1);
      // 文字盤の針
      const m = f / 48 * TAU - TAU / 4, h = Math.sin(f * TAU / 48) * 0.12 - TAU * 0.42;
      part(() => {
        cap(CX, 104, CX + Math.cos(h) * 13, 104 + Math.sin(h) * 13, 2.2, 1.2, BLUE);
        cap(CX, 104, CX + Math.cos(m) * 21, 104 + Math.sin(m) * 20, 1.8, 0.9, BLUE);
      }, "#080c30");
      const sec = Math.floor(f / 2) / 24 * TAU * 2 - TAU / 4;
      line(CX - Math.cos(sec) * 5, 104 - Math.sin(sec) * 5, CX + Math.cos(sec) * 20, 104 + Math.sin(sec) * 19, "#d82c28", 1);
      part(() => ell(CX, 104, 3.4, 3.4, BRS), "#2c1004");
      line(CX - 20, 94, CX - 12, 85, "#ffffff", 2);
      line(CX - 21, 101, CX - 18, 97, "#ffffff", 1);
    });
    twinkle(f, 4, 44, 54, 7);
    twinkle(f, 20, 120, 120, 6);
    twinkle(f, 34, 104, 22, 6);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mon_pocket_watch_owl_hi;
},
function(){
const char_truffle_forager_hi = (() => {
  // 籠と小さな鍬を持って森を歩くトリュフ採り　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = M(["#9c4c3c", "#cc7c5c", "#eca880", "#fcc8a0", "#ffe0c0"], flatTex);
  const HAIR = M(["#2c1008", "#4c200c", "#74381a", "#a05828", "#c8803c"], fur, 0.5);
  const HAT = M(["#0c2c1c", "#14482a", "#226838", "#369048", "#60b458", "#98d470"], weave);
  const VEST = M(["#2c1208", "#4c2410", "#723c1a", "#9c5c2a", "#c48440"], (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.18, 0.4);
  const SHIRT = M(["#a89880", "#d4c4a4", "#f0e4c4", "#fffae4"], soft);
  const PANTS = M(["#24202c", "#3c3848", "#5c5664", "#807880"], weave);
  const BOOT = M(["#1c0a06", "#3a1a0e", "#5c2e18", "#844828", "#ac6c3c"], soft, 0.8);
  const WICKER = M(["#5c3008", "#8c5410", "#bc7c1c", "#e0a434", "#f8cc60", "#ffe89c"], (x, y) => (((Math.floor(x / 4) + Math.floor(y / 4)) % 2) ? -0.13 : 0.08));
  const WOOD = M(["#4a2410", "#74421c", "#a0662e", "#c89050"], brush);
  const STEEL = M(["#34325a", "#62648c", "#989cbc", "#d0d4e4", "#ffffff"], brush, 1);
  const TRUF = M(["#0c0608", "#24141a", "#402830", "#644448", "#8c6c64"], (x, y) => (noise(x * 0.7, y * 0.7) - 0.5) * 0.45);
  const SOIL = M(["#20100c", "#3c2014", "#5c3420", "#825030", "#a87044"], stone);
  const MOSS = M(["#143c1c", "#286028", "#488c30", "#7cb83c"], speck);
  const RED = M(["#701018", "#b42424", "#e84c30", "#ff8c54"], soft, 0.6);
  const CX = 80;

  function ground() {
    part(() => ell(82, 145, 70, 8.4, SOIL), "#140806");
    for (let i = 0; i < 70; i++) px(20 + hash(i, 4) * 124, 140 + hash(5, i) * 11, i % 3 ? "#3c2014" : "#c89460");
    part(() => { ell(24, 142, 11, 4, MOSS); ell(138, 141, 13, 4.4, MOSS); }, "#08200c");
    part(() => { ell(137, 138, 7, 5.4, TRUF); }, "#0c0408");
    for (const [x, h] of [[18, 9], [22, 13], [27, 8], [146, 10], [150, 7]]) poly([[x - 2, 143], [x + 1, 143 - h], [x + 2, 143]], MOSS, 0.7, 0.2, 0);
  }

  function legs() {
    for (const s of [-1, 1]) {
      part(() => cap(CX + s * 10, 112, CX + s * 13, 132, 8.4, 7.4, PANTS), "#10081c");
      part(() => {
        lathe(CX + s * 13, 128, 141, 8.6, BOOT);
        ell(CX + s * 16, 142, 11.4, 6, BOOT);
      }, "#10040a");
      line(CX + s * 13 - 7, 131, CX + s * 13 + 7, 131, "#ac6c3c", 2);
      for (let k = 0; k < 2; k++) line(CX + s * 13 - 2, 135 + k * 3, CX + s * 13 + 3, 135 + k * 3, "#f8cc60", 1);
    }
  }

  function torso() {
    part(() => poly([[CX - 19, 78], [CX + 19, 78], [CX + 24, 116], [CX - 24, 116]], SHIRT, 0.62, 0.4, 2), "#3c2418");
    for (const s of [-1, 1]) {
      part(() => poly([[CX + s * 6, 79], [CX + s * 20, 79], [CX + s * 26, 114], [CX + s * 4, 116], [CX + s * 3, 98]], VEST, s < 0 ? 0.66 : 0.46, 0.45, 2.4), "#1c0a04");
      part(() => poly([[CX + s * 9, 101], [CX + s * 20, 100], [CX + s * 21, 109], [CX + s * 10, 110]], VEST, 0.6, 0.3, 1), "#1c0a04");
      ell(CX + s * 15, 102, 1.6, 1.6, "#f8cc60");
    }
    for (const y of [91, 99]) ell(CX, y, 1.6, 1.6, "#a89880");
    part(() => poly([[CX - 24, 110], [CX + 24, 110], [CX + 24, 117], [CX - 24, 117]], BOOT, 0.6, 0.4, 1.4), "#10040a");
    part(() => poly([[CX - 6, 109], [CX + 6, 109], [CX + 6, 118], [CX - 6, 118]], WICKER, 0.8, 0.2, 1), "#3c1c04");
    rect(CX - 2, 112, 4, 3, "#3c1c04");
    part(() => poly([[CX - 12, 76], [CX + 12, 76], [CX, 90]], RED, 0.6, 0.4, 1.4), "#3a0408");
  }

  function head() {
    // 後ろ髪
    part(() => { ell(CX, 56, 30, 27, HAIR); ell(CX - 24, 68, 8, 11, HAIR); ell(CX + 24, 68, 8, 11, HAIR); }, "#160804");
    part(() => ell(CX, 58, 24, 22, SKIN), "#5c2418");
    for (const s of [-1, 1]) part(() => ell(CX + s * 24, 60, 4.4, 5.6, SKIN), "#5c2418");
    // 前髪
    part(() => {
      poly([[CX - 25, 40], [CX + 25, 40], [CX + 25, 56], [CX + 17, 47], [CX + 13, 55], [CX + 4, 45], [CX - 2, 53], [CX - 9, 46], [CX - 16, 55], [CX - 19, 48], [CX - 25, 60]], HAIR, 0.58, 0.45, 1.6);
    }, "#160804");
    // 帽子
    part(() => ell(CX, 41, 41, 10.4, HAT), "#04140c");
    part(() => {
      area(CX - 28, 9, CX + 28, 41, (x, y) => {
        const u = (x - CX - (40 - y) * 0.1) / (19 + (y - 10) * 0.28), v = (41 - y) / 29;
        if (Math.abs(u) > 1 || v > 1 - u * u * 0.4) return 0;
        return shade(HAT, 0.6 - u * 0.36 + v * 0.16 - (y < 17 && Math.abs(u) < 0.2 ? 0.3 : 0), x, y);
      });
    }, "#04140c");
    part(() => poly([[CX - 27, 31], [CX + 26, 31], [CX + 28, 39], [CX - 28, 39]], VEST, 0.66, 0.4, 1.2), "#1c0a04");
    ell(CX - 16, 35, 3, 3, "#f8cc60"); px(CX - 17, 34, "#ffffff");
  }

  function scene(f) {
    const bob = Math.round(Math.sin(f * TAU / 24) * 1.2);
    let dig = 0;
    if (f >= 10 && f < 16) dig = -(f - 9) / 6;
    else if (f >= 16 && f < 20) dig = -1 + (f - 15) / 4 * 2;
    else if (f >= 20 && f < 26) dig = 1;
    else if (f >= 26 && f < 34) dig = 1 - (f - 25) / 8;
    part(ground, "#140806", "ground");
    part(legs, "#10040a", "legs");
    off(0, bob, () => {
      part(torso, "#1c0a04", "torso");
      part(head, "#160804", "head");
      // 羽根飾り
      const w = Math.sin(f * TAU / 24) * 2;
      part(() => tube([[CX + 22, 32], [CX + 32 + w * 0.4, 20], [CX + 40 + w, 10]], 4.6, 1.2, RED), "#3a0408");
      line(CX + 22, 32, CX + 38 + w, 12, "#ffe0b0", 1);
      // 顔
      const blink = f >= 40 && f < 43;
      for (const ex of [CX - 10, CX + 10]) {
        if (blink) { curve([[ex - 4, 62], [ex, 64], [ex + 4, 62]], "#2c0c10", 2); continue; }
        ell(ex, 62, 3.6, 5, "#2c0c10");
        ell(ex, 64, 2.2, 2.4, "#6c3018");
        rect(ex - 2, 58, 2, 3, "#ffffff");
        px(ex + 1, 65, "#ffd8b0");
      }
      line(CX - 14, 54, CX - 7, 53, "#4c200c", 2); line(CX + 7, 53, CX + 14, 54, "#4c200c", 2);
      ell(CX - 16, 70, 4.4, 2.4, "#f89080"); ell(CX + 16, 70, 4.4, 2.4, "#f89080");
      px(CX, 67, "#cc7c5c"); px(CX + 1, 68, "#cc7c5c");
      curve([[CX - 5, 71], [CX, 74], [CX + 5, 71]], "#7c2420", 2);
      // 籠を持つ腕
      part(() => tube([[CX - 17, 82], [CX - 30, 92], [CX - 39, 98]], 6.4, 5, SHIRT), "#3c2418");
      part(() => curve([[20, 108], [24, 91], [39, 88], [55, 93], [58, 108]], "#bc7c1c", 4), "#3c1c04");
      part(() => {
        ell(31, 106, 9, 7.6, TRUF); ell(46, 104, 10, 8.4, TRUF); ell(39, 100, 7, 6.4, TRUF);
      }, "#0c0408");
      for (const [x, y] of [[29, 103], [44, 100], [38, 97]]) { px(x, y, "#c8a488"); px(x + 1, y, "#8c6c64"); }
      part(() => lathe(39, 108, 131, y => 23 - (y - 108) * 0.32, WICKER), "#3c1c04");
      part(() => cap(17, 108, 61, 108, 3.4, 3.4, WICKER), "#3c1c04");
      line(20, 119, 58, 119, "#8c5410", 2); line(20, 117, 40, 117, "#ffe89c", 1);
      part(() => ell(CX - 40, 96, 5.6, 5.6, SKIN), "#5c2418");
      // 掘り具を持つ腕
      const a = 0.25 + dig * 0.55;
      const hx = CX + 36, hy = 94 + Math.round(dig * 4);
      part(() => tube([[CX + 17, 82], [CX + 29, 93], [hx, hy]], 6.4, 5, SHIRT), "#3c2418");
      const ex = hx + Math.sin(a + 0.3) * 24, ey = hy - Math.cos(a + 0.3) * 24;
      part(() => cap(hx - Math.sin(a + 0.3) * 9, hy + Math.cos(a + 0.3) * 9, ex, ey, 3.2, 3.2, WOOD), "#24100a");
      part(() => {
        const c = Math.cos(a + 0.3), s = Math.sin(a + 0.3);
        cap(ex - c * 4, ey - s * 4, ex + c * 12, ey + s * 12, 4, 3, STEEL);
        cap(ex + c * 12, ey + s * 12, ex + c * 15 - s * 9, ey + s * 15 + c * 9, 3.4, 1.2, STEEL);
      }, "#18142c");
      part(() => ell(hx, hy, 5.8, 5.8, SKIN), "#5c2418");
    });
    // 香りの筋
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      if (u < 0.04 || u > 0.9) continue;
      const x = 25 + i * 10 + Math.sin(u * 9 + i) * 3, y = 92 - u * 40;
      part(() => curve([[x, y], [x - 3, y - 4], [x + 2, y - 8], [x, y - 12]], "#ffe8a0", 2), "#b4802c");
    }
    if (f >= 20 && f < 27) {
      const d = f - 20;
      part(() => {
        for (const [dx, dy] of [[-8, -6], [2, -11], [11, -5]]) ell(128 + dx * (1 + d * 0.2), 134 + dy * (1 + d * 0.14) + d * d * 0.3, 2.4, 2, SOIL);
      }, "#140806");
    }
    twinkle(f, 22, 138, 126, 6);
    twinkle(f, 40, 22, 78, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return char_truffle_forager_hi;
},
function(){
const daily_silicone_lid_flower_hi = (() => {
  // 鍋へぴたりと吸いつく花形のシリコン落し蓋　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const SIL = M(["#5c0a10", "#8c1614", "#c42c18", "#ee4c1e", "#ff7834", "#ffa45c", "#ffd29c"], (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.05, 0.8);
  const PETAL = M(["#a8280c", "#e04c14", "#ff7c28", "#ffaa48", "#ffd47c", "#fff0b8"], flatTex, 0.8);
  const POT = M(["#4c4a74", "#7c7ea4", "#aeb2cc", "#dadcea", "#f8f9fd", "#ffffff"], brush, 1);
  const DARK = M(["#14102a", "#282444", "#444066", "#6c6890"], speck, 0.8);
  const CLOTH = M(["#1c6c7c", "#2c9c9c", "#58c8bc", "#a4ece0"], weave);
  const CX = 82;

  function pot() {
    // 鍋敷き
    part(() => ell(CX, 138, 62, 13, CLOTH), "#0c2c34");
    arc(CX, 138, 55, 10, 0.1, 3.05, "#e4fff8", 1);
    // 持ち手
    for (const s of [-1, 1]) {
      part(() => tube([[CX + s * 52, 90], [CX + s * 66, 92], [CX + s * 68, 101], [CX + s * 52, 106]], 4.6, 4.6, DARK), "#08061a");
    }
    // 胴
    part(() => {
      area(CX - 58, 78, CX + 58, 142, (x, y) => {
        const u = (x - CX) / 56;
        if (Math.abs(u) > 1) return 0;
        const bot = 126 + 13 * Math.sqrt(Math.max(0, 1 - u * u));
        if (y > bot || y < 82) return 0;
        let t = 0.6 - u * 0.34 + Math.exp(-Math.pow((u + 0.5) * 6, 2)) * 0.32 + Math.exp(-Math.pow((u - 0.72) * 8, 2)) * 0.22 - (y > bot - 4 ? 0.2 : 0);
        return shade(POT, t, x, y);
      });
    }, "#24203c");
    curve([[CX - 54, 114], [CX - 30, 122], [CX, 125], [CX + 30, 122], [CX + 54, 114]], "#7c7ea4", 2);
    curve([[CX - 54, 116], [CX - 30, 124], [CX, 127], [CX + 30, 124], [CX + 54, 116]], "#ffffff", 1);
    for (const s of [-1, 1]) { ell(CX + s * 50, 98, 3, 4, "#dadcea"); px(CX + s * 50 - 1, 96, "#ffffff"); }
    part(() => ell(CX, 83, 59, 19, POT), "#24203c");
  }

  function lid() {
    // 吸いつく縁
    part(() => { ell(CX, 79, 58, 24, SIL); }, "#3c0408");
    part(() => {
      area(CX - 56, 50, CX + 56, 100, (x, y) => {
        const u = (x - CX) / 51, v = (y - 75) / 20.4, d = u * u + v * v;
        if (d > 1) return 0;
        let t = 0.62 - u * 0.18 - v * 0.2;
        if (d > 0.8) t += v > 0 ? 0.16 : -0.16;
        else if (d > 0.66) t -= v > 0 ? 0.14 : -0.1;
        return shade(SIL, t, x, y);
      });
    }, "#5c0a10");
    arc(CX, 75, 54, 22, 3.5, 4.6, "#ffd29c", 2);
    arc(CX, 79, 56, 22.6, 0.5, 1.4, "#ffa45c", 1);
    // 蒸気抜き穴
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16, x = CX + Math.cos(a) * 36, y = 75 + Math.sin(a) * 14.4;
      ell(x, y, 5, 3, "#4c060c");
      ell(x, y + 0.6, 3.4, 1.8, "#24020a");
      arc(x, y, 5.6, 3.6, 0.2, 2.9, "#ffa45c", 1);
    }
  }

  function knob(lift) {
    part(() => ell(CX, 74, 24, 10, SIL), "#5c0a10");
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - TAU / 4;
      const x = CX + Math.cos(a) * 14, y = 65 - lift + Math.sin(a) * 8;
      part(() => ell(x, y, 12.4, 8.4, PETAL, a * 0.5 + (Math.cos(a) > 0 ? 0.1 : -0.1)), "#7c140c");
      line(CX + Math.cos(a) * 9, 65 - lift + Math.sin(a) * 5, CX + Math.cos(a) * 20, 65 - lift + Math.sin(a) * 11.4, "#ffd47c", 1);
    }
    part(() => ell(CX, 62 - lift, 10.4, 7.4, M(["#b86408", "#e8a014", "#ffcc30", "#ffe870", "#fffac0"], speck, 1)), "#7c2c08");
    ell(CX - 3, 59 - lift, 3, 1.8, "#ffffff", -0.3);
  }

  function scene(f) {
    part(pot, "#24203c", "pot");
    // 湯気に押されて蓋が小さく踊る
    const hop = [0, 1, 2, 1, 0, 0, 0, 0][f % 8] > 1 ? -1 : 0;
    off(0, hop, () => {
      part(lid, "#3c0408", "lid");
      knob(f % 12 < 3 ? 1 : 0);
    });
    // ぽこぽこ抜ける湯気
    const holes = [[CX - 34, 68], [CX + 34, 68], [CX - 15, 61], [CX + 15, 61]];
    for (let i = 0; i < holes.length; i++) {
      const [hx, hy] = holes[i];
      for (let k = 0; k < 2; k++) {
        const u = ((f + i * 6 + k * 12) % 24) / 24;
        if (u > 0.93) continue;
        const x = hx + Math.sin(u * 5 + i) * 4 + (i % 2 ? 1 : -1) * u * 9, y = hy - u * (i < 2 ? 44 : 36);
        const r = 2 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 5;
        puff(x, y, r);
        if (u > 0.2 && u < 0.8) { puff(x - r * 0.7, y + r * 0.4, r * 0.6); puff(x + r * 0.7, y + r * 0.2, r * 0.55); }
      }
    }
    twinkle(f, 5, 40, 76, 7);
    twinkle(f, 21, 30, 118, 8);
    twinkle(f, 37, 124, 84, 6);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return daily_silicone_lid_flower_hi;
},
function(){
const fx_crimson_petal_shield_hi = (() => {
  // 深紅の薔薇花弁が球状に守る防御オーラ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const PET = M(["#34040e", "#640818", "#981024", "#c81c34", "#ee3c48", "#ff7070", "#ffb0a4"], (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12, 0.6);
  const AURA = M(["#d86088", "#f08cac", "#ffb4c8", "#ffd8e2", "#fff4f6"], flatTex);
  const LEAF = M(["#0c3c20", "#1c6430", "#348c40", "#60b450"], soft);
  const CX = 82, CY = 82;

  // 一枚の花弁：中心(x,y)、向き、長さ、幅、反り
  function petal(x, y, a, len, wid, tone) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(len, wid) + 1;
    part(() => {
      area(x - R, y - R, x + R, y + R, (i, j) => {
        const u = ((i - x) * ca + (j - y) * sa) / len, v = (-(i - x) * sa + (j - y) * ca) / wid;
        if (u < -1 || u > 1) return 0;
        // 付け根が細く、先が扇形に広がって中央が浅くくぼむ薔薇の花弁
        const w = Math.pow(Math.max(0, (u + 1) / 2), 0.62) * 1.04;
        const top = 0.95 - v * v * 0.42 - Math.max(0, 0.2 - Math.abs(v)) * 0.9;
        if (Math.abs(v) > w || u > top) return 0;
        const q = v / (w || 1);
        let t = tone - 0.14 + (u + 1) * 0.2 - q * 0.14 + Math.sin(v * 7 + u * 2) * 0.04;
        if (u > top - 0.2) t += 0.34;
        else if (u > top - 0.42) t -= 0.12;
        if (u < -0.45) t -= 0.16;
        return shade(PET, t, i, j);
      });
    }, "#4c0614");
    curve([[x - ca * len * 0.6, y - sa * len * 0.6], [x - sa * wid * 0.2, y + ca * wid * 0.2], [x + ca * len * 0.3 - sa * wid * 0.34, y + sa * len * 0.3 + ca * wid * 0.34]], "#ee3c48", 1);
  }

  function aura(pulse) {
    const r = 52 + pulse * 3;
    area(CX - r - 2, CY - r - 2, CX + r + 2, CY + r + 2, (x, y) => {
      const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy) / r;
      if (d > 1) return 0;
      // 中心は白く、縁へ向かって紅が濃くなる薄い光球
      let t = 0.98 - Math.pow(d, 3) * (0.62 - pulse * 0.1) - (dx + dy) / r * 0.07;
      if (d > 0.95) t = 0.18 + (dx + dy < 0 ? 0.16 : 0);
      else if (d > 0.9) t += 0.16;
      return shade(AURA, t, x, y);
    });
    arc(CX, CY, r - 6, r - 6, 3.5, 4.5, "#ffffff", 3);
    arc(CX, CY, r - 6, r - 6, 4.7, 4.95, "#ffffff", 3);
    arc(CX, CY, r - 7, r - 7, 0.4, 1.1, "#ffffff", 1);
  }

  function rose() {
    part(() => {
      for (let k = 0; k < 3; k++) petal(CX + Math.cos(k * 2.094 + 0.55) * 20, CY + Math.sin(k * 2.094 + 0.55) * 20, k * 2.094 + 0.55, 10, 5, 0.3);
    }, "#04180c");
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + 0.55;
      part(() => ell(CX + Math.cos(a) * 22, CY + Math.sin(a) * 22, 11, 5.6, LEAF, a), "#04180c");
      line(CX + Math.cos(a) * 14, CY + Math.sin(a) * 14, CX + Math.cos(a) * 31, CY + Math.sin(a) * 31, "#90d470", 1);
    }
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - TAU / 4;
      petal(CX + Math.cos(a) * 12, CY + Math.sin(a) * 12, a, 13, 14, k < 2 || k === 4 ? 0.56 : 0.44);
    }
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - TAU / 4 + TAU / 10;
      petal(CX + Math.cos(a) * 7, CY + Math.sin(a) * 7, a, 9, 10, 0.5);
    }
    part(() => ell(CX, CY, 10, 9.4, PET), "#28020c");
    arc(CX, CY, 7, 6.4, 0.2, 2.9, "#34040e", 2);
    arc(CX + 1, CY - 1, 4.4, 4, 2.6, 5.6, "#34040e", 2);
    arc(CX, CY, 8.6, 8, 3.3, 4.8, "#ff7070", 1);
    arc(CX, CY - 1, 2, 2, 0, 3.6, "#ff9088", 1);
  }

  // 周回する花弁：傾いた三つの軌道
  const ORBITS = [[0.5, 0.52, 6], [-0.62, 0.5, 6], [1.62, 0.46, 5]];

  function scene(f) {
    const pulse = 0.5 + 0.5 * Math.sin(f * TAU / 24);
    const back = [], front = [];
    ORBITS.forEach(([tilt, flat, n], o) => {
      const c = Math.cos(tilt), s = Math.sin(tilt);
      for (let i = 0; i < n; i++) {
        const a = (i / n + f / 48 * (o === 1 ? -2 : 2) / n + o * 0.13) * TAU;
        const x = Math.cos(a) * 61, y = Math.sin(a) * 61 * flat, z = Math.sin(a);
        // 向きとひるがえりは軌道上の位置だけで決め、ループ境界を滑らかにする
        const item = [CX + x * c - y * s, CY + x * s + y * c, z, a + tilt + o, a];
        (z < 0 ? back : front).push(item);
      }
    });
    const draw = it => {
      const [x, y, z, rot, a] = it;
      const size = 0.96 + z * 0.14;
      const flip = 0.68 + 0.32 * Math.abs(Math.cos(a * 2 + 0.6));
      petal(x, y, rot + Math.PI / 2 + Math.sin(a * 3) * 0.5, 9.4 * size, 11.4 * size * flip, 0.56 + z * 0.14);
    };
    part(() => aura(pulse), "", "aura" + Math.round(pulse * 4));
    for (const it of back) draw(it);
    part(rose, "#28020c", "rose");
    // 脈打つ光の輪
    const u = (f % 24) / 24;
    for (let k = 0; k < 40; k++) {
      if (k % 2) continue;
      const a = k * TAU / 40 + f * TAU / 96, r = 30 + u * 26;
      rect(CX + Math.cos(a) * r - 1, CY + Math.sin(a) * r - 1, u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1, "#f0608c");
    }
    front.sort((a, b) => a[2] - b[2]);
    for (const it of front) draw(it);
    twinkle(f, 3, 42, 44, 7, "#ffc0d4");
    twinkle(f, 19, 122, 58, 7, "#ffc0d4");
    twinkle(f, 33, 58, 126, 6, "#ffc0d4");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return fx_crimson_petal_shield_hi;
},
function(){
const gui_talent_branch_node_hi = (() => {
  // 光線が伸びて枝分かれ解放する技能盤UI　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), haze = new Uint8Array(N);
  const hexCache = {}, rampCache = {}, cache = {}, pool = [], post = [];
  let g = fb, ox = 0, oy = 0, hazy = false, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    if (typeof h === "number") return h;
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
  const soft = (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08;
  const flatTex = () => 0;
  const speck = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0);
  const woodH = (x, y) => { const w = y * 0.42 + noise(x * 0.045, y * 0.13) * 5; return (((w % 2) + 2) % 2 < 0.34 ? -0.14 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.1; };
  const woodV = (x, y) => woodH(y, x);
  const weave = (x, y) => (((x + y) % 4 === 0) ? -0.09 : ((x - y + 400) % 4 === 0) ? 0.06 : 0) + (noise(x * 0.15, y * 0.15) - 0.5) * 0.09;
  const fur = (x, y) => (noise(x * 0.8 + y * 0.15, y * 0.25) - 0.5) * 0.24 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
  const stone = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.12 : hash(x, y) < 0.05 ? -0.12 : 0);
  const brush = (x, y) => (noise(x * 0.05, y * 0.9) - 0.5) * 0.12;

  // 暗い順の色並びから、影側と光側を足した細かい色段を作る
  function M(list, tex, sh) {
    const key = list.join();
    let r = rampCache[key];
    if (!r) {
      const src = list.map(hex);
      src.unshift(mix(src[0], hex("#1a0c34"), 0.3));
      src.push(mix(src[src.length - 1], hex("#fffbea"), 0.45));
      const n = (src.length - 1) * 3 + 1;
      r = rampCache[key] = new Uint32Array(n);
      for (let i = 0; i < n; i++) {
        const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
        r[i] = mix(src[k], src[k + 1], p - k);
      }
    }
    return { r: r, tex: tex || soft, sh: sh || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), hex(c)); }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.floor(x0), xb = Math.ceil(x1), ya = Math.floor(y0), yb = Math.ceil(y1);
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const c = fn(x, y); if (c) put(x, y, c); }
  }
  function rect(x, y, w, h, c) { const col = hex(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col); }
  // 球面の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = m.r ? 0 : hex(m), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42;
      if (ny > 0.4 && nx > 0.1 && d > 0.74) t += 0.11;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  // 丸みのある棒
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const flat = m.r ? 0 : hex(m), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.36 * nx - 0.46 * ny + 0.81 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y);
    });
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  // 曲がる管
  function tube(p, r0, r1, m) {
    const q = spline(p, 7), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：t=基準の明るさ、k=左上から右下への明暗差、b=面取り幅
  function poly(p, m, t, k, b) {
    const flat = m.r ? 0 : hex(m);
    let a = 999, c = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    const T = t === undefined ? 0.56 : t, K = k === undefined ? 0.5 : k, B = b === undefined ? 1.6 : b;
    area(a, c, d, e, (x, y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let v = T + K * (0.5 - ((x - a) / (d - a || 1) * 0.45 + (y - c) / (e - c || 1) * 0.55));
      if (B) {
        if (!inside(p, x - B * 0.6, y - B)) v += 0.22;
        else if (!inside(p, x + B * 0.7, y + B)) v -= 0.2;
      }
      return shade(m, v, x, y);
    });
  }
  // 回転体：half(y) は半幅。縦の円柱状の陰影
  function lathe(cx, y0, y1, half, m, lift) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const w = typeof half === "function" ? half(y) : half;
      if (w <= 0) continue;
      const dw = typeof half === "function" ? (half(y + 1) - half(y - 1)) / 2 : 0;
      for (let x = Math.ceil(cx - w); x <= Math.floor(cx + w); x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = (-0.6 * u + 0.66 * z + 0.3) / 1.2 + Math.max(-0.2, Math.min(0.2, dw * 0.22)) + (lift || 0);
        if (u > 0.8) t += 0.1;
        if (m.sh && u > -0.6 && u < -0.34) t += 0.22 * m.sh;
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1, h = Math.floor((W - 1) / 2);
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function off(dx, dy, fn) { const a = ox, b = oy; ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b; }
  // 部品：別の層へ描き、輪郭を付けて重ねる。key があれば描画結果を保存して使い回す
  function grow(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function part(fn, edge, key) {
    const line = edge === "" ? 0 : hex(edge || "#2a1a30");
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1, buf = pool.pop() || new Uint32Array(N);
      g = buf; if (key) { ox = 0; oy = 0; } bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev; ox = a; oy = b;
      const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      let idx = null, col = null, ol = null;
      if (key) { idx = []; col = []; ol = []; }
      if (x1 >= x0) {
        for (let y = y0 - 1; y <= y1 + 1; y++) {
          for (let x = x0 - 1, i = y * S + x0 - 1; x <= x1 + 1; x++, i++) {
            const c = buf[i];
            if (c) { if (key) { idx.push(i); col.push(c); } else g[i] = c; }
            else if (line && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) { if (key) ol.push(i); else if (g[i]) g[i] = line; }
          }
        }
        for (let y = y0; y <= y1; y++) buf.fill(0, y * S + x0, y * S + x1 + 1);
        if (!key) { grow(x0, y0); grow(x1, y1); }
      }
      pool.push(buf);
      if (!key) return;
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), x0: x0, y0: y0, x1: x1, y1: y1 };
    }
    const d = oy * S + ox;
    if (line) for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = line; }
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + d;
      if (j > S * 2 && j < N - S * 2) g[j] = L.col[i];
    }
    if (L.idx.length) { grow(L.x0 + ox, L.y0 + oy); grow(L.x1 + ox, L.y1 + oy); }
  }
  // 湯気や霧
  function puff(x, y, r) {
    for (let Y = Math.floor(y - r); Y <= y + r; Y++) {
      for (let X = Math.floor(x - r); X <= x + r; X++) {
        if (X > 2 && Y > 2 && X < S - 3 && Y < S - 3 && (X - x) * (X - x) + (Y - y) * (Y - y) <= r * r) { haze[Y * S + X] = 1; hazy = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 1) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4, y - k, (0.6 + 2.1 * Math.sin((ph + 0.5) / 18 * Math.PI)) * (k > h - 9 ? 0.6 : 1));
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const W = hex("#ffffff"), C = hex(c || "#ffe36a"), E = hex("#a86a2c");
    for (let k = 1; k <= r; k++) {
      const col = k > r * 0.55 ? C : W;
      post.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
      if (k <= r * 0.5) post.push([x - k, y - 1, C], [x + 1, y - k, C], [x + k, y + 1, C], [x - 1, y + k, C]);
    }
    post.push([x, y, W], [x - 1, y, W], [x + 1, y, W], [x, y - 1, W], [x, y + 1, W]);
    post.push([x - r - 1, y, E], [x + r + 1, y, E], [x, y - r - 1, E], [x, y + r + 1, E]);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(r * Math.sin((t + 0.7) / 10.4 * Math.PI)), c);
  }
  function begin() {
    fb.fill(0); post.length = 0;
    if (hazy) { haze.fill(0); hazy = false; }
    g = fb; ox = 0; oy = 0;
  }
  function flush() {
    for (let i = S; i < N - S; i++) {
      let c = fb[i];
      if (!c) {
        const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S];
        if (n) c = pack(18 + (n & 255) * 0.2 | 0, 8 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
      }
      data[i] = c;
    }
    if (hazy) {
      const edge = hex("#9a92b8"), body = hex("#fbfcff"), low = hex("#d5d9f2");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (haze[i]) data[i] = haze[i + 1] && haze[i + S] && haze[i + S + 1] ? body : low;
        else if (!data[i] && (haze[i - 1] || haze[i + 1] || haze[i - S] || haze[i + S])) data[i] = edge;
      }
    }
    for (const p of post) if (p[0] > 1 && p[1] > 1 && p[0] < S - 2 && p[1] < S - 2) data[p[1] * S + p[0]] = p[2];
    ctx.putImageData(img, 0, 0);
  }

  const NAVY = M(["#080a22", "#10163c", "#1a2458", "#263674", "#364c90"], (x, y) => (noise(x * 0.06, y * 0.06) - 0.5) * 0.24 + (hash(x, y) > 0.985 ? 0.3 : 0));
  const GOLD = M(["#4c2804", "#804808", "#b87410", "#e8a820", "#ffd444", "#fff08c", "#fffcd8"], brush, 1);
  const STONE = M(["#22223c", "#3a3c5c", "#585c7c", "#7c80a0", "#a8acc4"], stone, 0.6);
  const BLUE = M(["#0c1c64", "#143ca4", "#1c6cdc", "#34a4f8", "#78d8ff", "#d0f6ff"], flatTex, 1);
  const DIM = M(["#14183c", "#222a54", "#343e6c", "#4c5884", "#6c7aa0"], flatTex, 0.6);
  const CX = 82, CY = 82;

  function panel() {
    part(() => ell(CX, CY, 72, 72, GOLD), "#241004");
    part(() => ell(CX, CY, 65, 65, STONE), "#241004");
    part(() => ell(CX, CY, 60, 60, GOLD), "#241004");
    area(CX - 58, CY - 58, CX + 58, CY + 58, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      if (r > 56.5) return 0;
      let t = 0.62 - r / 56 * 0.34 + (x - CX + y - CY) * 0.0012;
      if (r > 52) t -= (CX - x + CY - y > 0 ? 0.3 : -0.12);
      return shade(NAVY, t, x, y);
    });
    // 魔法陣の細線
    for (const r of [46, 30]) arc(CX, CY, r, r, 0, TAU, "#2c3c80", 1);
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24;
      line(CX + Math.cos(a) * 46, CY + Math.sin(a) * 46, CX + Math.cos(a) * (k % 2 ? 49 : 51), CY + Math.sin(a) * (k % 2 ? 49 : 51), "#3c50a0", 1);
    }
    for (const [x, y] of [[50, 50], [114, 52], [112, 114], [48, 112], [66, 42], [100, 122]]) { px(x, y, "#a8b8f0"); px(x - 1, y, "#4c60a8"); px(x + 1, y, "#4c60a8"); px(x, y - 1, "#4c60a8"); px(x, y + 1, "#4c60a8"); }
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + TAU / 16, x = CX + Math.cos(a) * 68.4, y = CY + Math.sin(a) * 68.4;
      part(() => ell(x, y, 2.6, 2.6, GOLD), "#4c2804");
    }
    // 未解放の上下の枝
    for (const s of [-1, 1]) {
      part(() => cap(CX, CY + s * 20, CX, CY + s * 36, 3, 3, DIM), "#080a22");
      part(() => diamond(CX, CY + s * 40, 9, STONE), "#06081c");
      part(() => diamond(CX, CY + s * 40, 4.6, DIM), "#10163c");
    }
  }

  function diamond(x, y, r, m) {
    // 四つの面で明暗を変える
    const faces = [[[x, y - r], [x, y], [x - r, y], 0.86], [[x, y - r], [x + r, y], [x, y], 0.62], [[x - r, y], [x, y], [x, y + r], 0.46], [[x, y], [x + r, y], [x, y + r], 0.24]];
    for (const f of faces) poly([f[0], f[1], f[2]], m, f[3], 0.18, 0);
  }

  function star5(x, y, R, r) {
    const P = [];
    for (let k = 0; k < 10; k++) {
      const a = k * TAU / 10 - TAU / 4, q = k % 2 ? r : R;
      P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    part(() => {
      poly(P, GOLD, 0.66, 0.3, 0);
      for (let k = 0; k < 10; k += 2) {
        const o = P[k], a = P[(k + 9) % 10], b = P[(k + 1) % 10];
        const lum = [0.88, 0.76, 0.5, 0.56, 0.82][k / 2];
        poly([[x, y], a, o], GOLD, lum, 0.14, 0);
        poly([[x, y], o, b], GOLD, lum - 0.3, 0.14, 0);
      }
    }, "#3c1c02");
  }

  function beam(s, p, flow, f) {
    const x0 = CX + s * 17, x1 = CX + s * 30;
    // 土台の溝
    part(() => cap(x0, CY, x1 + s * 2, CY, 4.4, 4.4, DIM), "#080a22");
    if (p <= 0) return;
    const xe = x0 + (x1 - x0) * p;
    part(() => cap(x0, CY, xe, CY, 3.8, 3.8, GOLD), "#804808");
    for (let x = Math.min(x0, xe); x <= Math.max(x0, xe); x++) {
      put(Math.round(x), CY - 1, hex((Math.round(x * s) - f * 2 + 96) % 12 < 5 ? "#fffcd8" : "#fff08c"));
      if ((Math.round(x) + f) % 7 === 0) { px(x, CY - 7, "#ffd444"); px(x - s * 3, CY + 7, "#b87410"); }
    }
    if (flow) {
      part(() => ell(xe, CY, 5, 5, "#fffcd8"), "#e8a820");
    }
  }

  function node(s, lit, f) {
    const x = CX + s * 40;
    part(() => diamond(x, CY, 17, lit > 0 ? GOLD : STONE), "#06081c");
    part(() => diamond(x, CY, 11.4, lit > 0.5 ? BLUE : DIM), lit > 0 ? "#3c1c02" : "#10163c");
    if (lit > 0.5) {
      line(x - 6, CY - 1, x - 1, CY - 6, "#ffffff", 2);
      px(x + 3, CY + 3, "#d0f6ff");
    }
    if (lit >= 1) {
      const r = 20 + Math.sin(f * TAU / 12) * 1.4;
      for (const [dx, dy] of [[0, -1], [s, 0], [0, 1]]) line(x + dx * (r + 1), CY + dy * (r + 1), x + dx * (r + 4), CY + dy * (r + 4), "#78d8ff", 2);
      for (const [dx, dy] of [[0.7, -0.7], [0.7, 0.7]]) px(x + s * dx * r, CY + dy * r, "#d0f6ff");
    }
  }

  function scene(f) {
    part(panel, "#241004", "panel");
    // 0-6 待機、6-18 光線が伸びる、18-42 点灯、42-48 消える
    let p = 0, lit = 0, flow = false;
    if (f >= 6 && f < 18) { p = (f - 5) / 12; flow = true; }
    else if (f >= 18 && f < 42) { p = 1; lit = f < 21 ? 0.7 : 1; }
    else if (f >= 42) { p = (48 - f) / 7; lit = f < 45 ? 0.7 : 0.2; }
    for (const s of [-1, 1]) { beam(s, p, flow, f); node(s, lit, f); }
    // 中央の星
    part(() => ell(CX, CY, 21, 21, GOLD), "#241004");
    part(() => ell(CX, CY, 17, 17, NAVY), "#3c1c02");
    const grow = f >= 3 && f < 9 ? Math.sin((f - 2.5) / 6 * Math.PI) * 2.4 : 0;
    star5(CX, CY + 1, 18 + grow, 8 + grow * 0.5);
    ell(CX - 2, CY - 4, 2, 2, "#ffffff");
    // 中央の脈動
    const u = (f % 24) / 24;
    for (let k = 0; k < 16; k++) {
      const a = k * TAU / 16 + TAU / 32;
      if (Math.abs(Math.sin(a)) < 0.3) continue;
      const r = 23 + u * 6;
      px(CX + Math.cos(a) * r, CY + Math.sin(a) * r, u < 0.5 ? "#fff08c" : "#b87410");
    }
    if (f >= 18 && f < 28) {
      const k = Math.round(Math.sin((f - 17.3) / 11 * Math.PI) * 9);
      star(CX - 40, CY - 9, k, "#8ce0ff");
      star(CX + 40, CY - 9, k, "#8ce0ff");
    }
    twinkle(f, 30, 45, 34, 7);
    twinkle(f, 44, 122, 128, 7);
    twinkle(f, 0, CX + 6, CY - 14, 6);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return gui_talent_branch_node_hi;
}
]);
