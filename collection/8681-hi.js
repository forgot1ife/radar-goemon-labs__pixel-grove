window.pixelBatch("8681-hi",[
function(){
const street_mountain_trail_register_hi = (() => {
  // 登山道の入口に立つ屋根付きの登山届箱　12fps・48コマ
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

  const BARK = M(["#24110c", "#3e2016", "#5e3420", "#82502e", "#a87444"], woodV);
  const ROOF = M(["#1e0e0c", "#3a1c14", "#5a2e1c", "#7e4428", "#a4623a"], woodH, 0.5);
  const WALL = M(["#5a3018", "#854c24", "#b07034", "#d29850", "#ecc078"], woodV);
  const PAPER = M(["#b4aa9c", "#dcd4c4", "#f4efe2", "#fffcf4"], soft);
  const RED = M(["#701020", "#b01e2a", "#e23c36", "#ff7458", "#ffb498"], soft, 1);
  const ROCK = M(["#3a3654", "#5c5a76", "#85849a", "#adaebc", "#d4d6dc"], stone);
  const GRASS = M(["#14432a", "#22682e", "#3c9434", "#6cbc3c", "#aadc58"], soft);
  const BRASS = M(["#6a3e10", "#a87220", "#dca838", "#ffd860", "#fff4b4"], soft, 1);
  const MOSS = M(["#2a5a20", "#4a8426", "#76ac32", "#a8d048"], speck);

  function blade(x, y, h, lean, c) {
    poly([[x - 2.5, y], [x + lean, y - h], [x + 2.5, y]], GRASS, c, 0.2, 0);
  }

  function pillar() {
    // 柱
    part(() => poly([[66, 100], [88, 100], [90, 144], [64, 144]], BARK, 0.56, 0.5, 2), "#190a08");
    for (const [x, y, h] of [[71, 106, 18], [78, 112, 26], [84, 104, 14]]) { line(x, y, x + 1, y + h, "#2e160e", 1); line(x + 1, y, x + 2, y + h, "#a87444", 1); }
    ell(76, 126, 3, 4, "#3e2016"); ell(76, 126, 1.2, 2, "#1e0e08");
    // 筋交い
    part(() => { cap(56, 101, 68, 120, 3.6, 3.6, BARK); cap(98, 101, 86, 120, 3.6, 3.6, BARK); }, "#190a08");
  }

  function box() {
    // 箱の奥板
    part(() => poly([[36, 50], [118, 50], [118, 92], [36, 92]], WALL, 0.42, 0.3, 2), "#220e08");
    for (let x = 46; x < 116; x += 10) { line(x, 52, x, 91, "#5a3018", 1); line(x + 1, 52, x + 1, 91, "#c89048", 1); }
    area(37, 50, 117, 60, (x, y) => y < 55 || (x + y) % 2 === 0 ? hex("#5a3018") : 0);
    // 掲示の紙
    part(() => poly([[52, 59], [102, 58], [103, 83], [53, 84]], PAPER, 0.76, 0.18, 1), "#4a2a18");
    // 山の印と記入欄
    poly([[58, 72], [66, 62], [70, 67], [74, 63], [82, 72]], M(["#24506c", "#3a7a8c", "#5aa8a4"], flatTex), 0.6, 0.4, 0);
    poly([[63, 66], [66, 62], [69, 66], [67, 65], [65, 67]], PAPER, 0.95, 0, 0);
    for (let k = 0; k < 4; k++) line(85, 63 + k * 3, 98 - (k % 2) * 4, 63 + k * 3, "#8a8098", 1);
    for (let k = 0; k < 3; k++) line(58, 75 + k * 3, 96 - k * 7, 75 + k * 3, "#8a8098", 1);
    for (const x of [55, 100]) { ell(x, 61, 2.2, 2.2, RED); px(x - 1, 60, "#ffd0c0"); }
    // 側柱
    for (const x of [34, 112]) {
      part(() => poly([[x, 46], [x + 8, 46], [x + 8, 94], [x, 94]], BARK, 0.6, 0.45, 1.6), "#190a08");
      rect(x + 3, 52, 2, 2, "#d4a060"); rect(x + 3, 86, 2, 2, "#d4a060");
    }
    // 記入台
    part(() => poly([[30, 90], [124, 90], [132, 100], [22, 100]], PAPER, 0.74, 0.25, 1), "#4a2a18");
    part(() => poly([[22, 100], [132, 100], [132, 108], [22, 108]], WALL, 0.6, 0.35, 2), "#220e08");
    for (let x = 30; x < 126; x += 23) line(x, 104, x + 13, 104, "#854c24", 1);
    // 開いた登山届のノート
    part(() => poly([[44, 91], [66, 92], [64, 99], [39, 98]], PAPER, 0.92, 0.1, 1), "#6a5a70");
    part(() => poly([[66, 92], [88, 91], [93, 98], [64, 99]], PAPER, 0.85, 0.1, 1), "#6a5a70");
    for (let k = 0; k < 3; k++) { line(45 - k, 93 + k * 2, 62 - k, 93 + k * 2, "#7a86b0", 1); line(68 + k, 93 + k * 2, 85 + k, 93 + k * 2, "#7a86b0", 1); }
  }

  function roof() {
    part(() => poly([[18, 48], [77, 14], [136, 48], [136, 53], [77, 24], [18, 53]], ROOF, 0.6, 0.4, 2), "#140806");
    part(() => poly([[29, 48], [77, 23], [125, 48]], WALL, 0.5, 0.3, 1.6), "#220e08");
    for (let k = 0; k < 4; k++) line(46 + k * 6, 43 - k * 5, 108 - k * 6, 43 - k * 5, "#6a3a1c", 1);
    part(() => { cap(16, 51, 77, 16, 4.6, 4.6, ROOF); }, "#140806");
    part(() => { cap(138, 51, 77, 16, 4.6, 4.6, ROOF); }, "#140806");
    for (let k = 1; k < 8; k++) {
      const x = 16 + k * 8, y = 51 - k * 4.6;
      line(x, y - 4, x + 3, y + 3, "#1e0e0c", 1); line(x + 1, y - 4, x + 4, y + 3, "#b87044", 1);
      line(154 - x, y - 4, 151 - x, y + 3, "#1e0e0c", 1);
    }
    part(() => ell(77, 17, 5.5, 5.5, ROOF), "#140806");
    for (const [x, y, r] of [[33, 40, 5], [41, 36, 3.6], [104, 29, 4], [27, 45, 3]]) ell(x, y, r, r * 0.55, MOSS, -0.5);
    // 山印の丸板
    part(() => ell(77, 37, 9, 9, BRASS), "#2a1406");
    part(() => ell(77, 37, 6.4, 6.4, M(["#0f4030", "#1c6440", "#2e8a50"], soft)), "#0c2418");
    path([[72, 40], [76, 33], [78, 36], [80, 34], [83, 40]], "#fffbe8", 2);
  }

  function ground() {
    part(() => { ell(44, 141, 17, 10, ROCK); }, "#1c1830");
    part(() => ell(33, 145, 9, 5.5, ROCK), "#1c1830");
    part(() => ell(108, 143, 15, 8, ROCK), "#1c1830");
    part(() => ell(124, 146, 8, 4.4, ROCK), "#1c1830");
    ell(40, 135, 7, 2.6, MOSS, -0.2); ell(104, 137, 5, 2, MOSS);
    part(() => {
      for (const [x, h, l] of [[22, 13, -4], [27, 18, 1], [32, 11, 4], [55, 12, -2], [61, 17, 1], [66, 10, 3], [90, 12, -3], [95, 17, 2], [128, 13, -1], [133, 19, 3], [138, 10, 4]]) blade(x, 148, h, l, 0.45 + (x % 3) * 0.14);
    }, "#0c2a18");
  }

  function scene(f) {
    part(pillar, "#190a08", "post");
    part(box, "#220e08", "box");
    part(roof, "#140806", "roof");
    part(ground, "#0c2a18", "ground");
    // 紐で下がる赤い鉛筆
    const a = Math.sin(f * TAU / 48) * 0.3 + Math.sin(f * TAU / 24) * 0.04;
    const ax = 127, ay = 104, L = 16;
    const ex = ax + Math.sin(a) * L, ey = ay + Math.cos(a) * L;
    ell(ax, ay, 2.6, 2.6, BRASS);
    curve([[ax, ay], [ax + Math.sin(a) * 6 + 3, ay + 10], [ex, ey]], "#3a2018", 2);
    curve([[ax + 1, ay], [ax + Math.sin(a) * 6 + 4, ay + 10], [ex + 1, ey]], "#e8d4a0", 1);
    const dx = Math.sin(a * 1.4), dy = Math.cos(a * 1.4);
    part(() => cap(ex, ey, ex + dx * 22, ey + dy * 22, 4.2, 4.2, RED), "#3a0610");
    part(() => poly([[ex + dx * 24 - dy * 4, ey + dy * 24 + dx * 4], [ex + dx * 24 + dy * 4, ey + dy * 24 - dx * 4], [ex + dx * 33, ey + dy * 33]], PAPER, 0.3, 0.4, 1), "#3a2018");
    ell(ex + dx * 31, ey + dy * 31, 1.6, 1.6, "#7a1020");
    part(() => cap(ex, ey, ex + dx * 3, ey + dy * 3, 4.4, 4.4, BRASS), "#3a2008");
    line(ex + dx * 6 - 2, ey + dy * 6, ex + dx * 20 - 2, ey + dy * 20, "#ffc4a8", 1);
    // 山風に舞う葉
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      const x = 146 - u * 128, y = 62 + i * 52 + Math.sin(u * TAU * 2) * 8 + u * 8;
      if (u > 0.04 && u < 0.96 && (x < 30 || x > 134)) {
        part(() => ell(x, y, 4.4, 2.2, i ? GRASS : M(["#8a4a10", "#c8801c", "#f0b830", "#ffe070"], soft), u * 14), "#2a2410");
      }
    }
    twinkle(f, 12, 118, 26, 6);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return street_mountain_trail_register_hi;
},
function(){
const sci_galvanic_daniell_cell_hi = (() => {
  // 塩橋で二槽の青液を繋ぐダニエル電池実験　12fps・48コマ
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

  const GLS = M(["#6c94bc", "#9cc4dc", "#cce6f2", "#e8f6fc", "#ffffff"], flatTex);
  const BLUE = M(["#0e2c70", "#154a9c", "#1e72c8", "#38a0e4", "#7ccef4", "#bcecff"], flatTex);
  const CLEAR = M(["#7a9cc0", "#9cbcd8", "#bcd8ea", "#d8ecf6", "#f0fbff"], flatTex);
  const CU = M(["#4a140c", "#7e2a14", "#b4481e", "#e0702c", "#ffa254", "#ffd29a"], speck, 1);
  const ZN = M(["#3e3e5a", "#66688a", "#9498b4", "#c4c8da", "#f0f3fc"], speck, 1);
  const BRS = M(["#6a3e10", "#a87220", "#dca838", "#ffd860", "#fff4b4"], brush, 1);
  const DRK = M(["#181428", "#2e2a46", "#4a486c", "#74749a"], speck, 0.8);
  const WOOD = M(["#3c1c14", "#62321e", "#8c4e2a", "#b4743c", "#d89c58"], woodH);

  function beaker(x0, x1, liq, top) {
    const cx = (x0 + x1) / 2, w = (x1 - x0) / 2;
    area(x0, top, x1, 140, (x, y) => {
      const u = (x - cx) / w;
      if (Math.abs(u) > 1) return 0;
      if (y > 136 && Math.abs(u) > 1 - (y - 136) * 0.04) return 0;
      let t = 0.62 - u * 0.2 + (Math.abs(u) > 0.86 ? 0.22 : 0);
      if (y < 80) return shade(GLS, t + 0.04, x, y);
      t = 0.74 - (y - 80) * 0.006 - Math.abs(u + 0.25) * 0.34 + (Math.abs(u) > 0.88 ? 0.24 : 0) + (y > 134 ? 0.18 : 0);
      return shade(liq, t, x, y);
    });
    ell(cx, 80, w - 1, 5, liq);
    arc(cx, 80, w - 2, 5, 0, Math.PI, "#e8fbff", 1);
  }

  function front(x0, x1, top) {
    const cx = (x0 + x1) / 2, w = (x1 - x0) / 2;
    arc(cx, top, w + 2, 6, 0, TAU, "#8cb4d4", 2);
    arc(cx, top - 1, w + 1, 5, 3.4, 6.0, "#ffffff", 1);
    line(x0 + 5, top + 10, x0 + 5, 130, "#ffffff", 2);
    line(x0 + 10, top + 10, x0 + 10, top + 24, "#ffffff", 1);
    line(x1 - 5, top + 14, x1 - 5, 128, "#cdeefc", 1);
    for (let k = 0; k < 6; k++) line(x1 - 17 + (k % 2) * 4, 90 + k * 8, x1 - 8, 90 + k * 8, "#eaf8ff", 1);
    arc(cx, 136, w - 3, 3, 0.3, 2.8, "#e8fbff", 1);
  }

  function base() {
    beaker(14, 68, BLUE, 66);
    beaker(96, 150, CLEAR, 66);
    // 電極
    part(() => poly([[25, 52], [37, 52], [37, 124], [25, 124]], CU, 0.62, 0.55, 2), "#2a0806");
    part(() => poly([[127, 52], [139, 52], [139, 124], [127, 124]], ZN, 0.66, 0.55, 2), "#1c1830");
    area(26, 81, 36, 123, (x, y) => (x + y) % 2 ? hex("#1e72c8") : 0);
    line(27, 55, 27, 79, "#ffd29a", 2);
    line(129, 55, 129, 118, "#f0f3fc", 2);
    front(14, 68, 66);
    front(96, 150, 66);
    part(() => poly([[10, 140], [154, 140], [150, 150], [14, 150]], WOOD, 0.58, 0.35, 2), "#22100a");
  }

  const U = [[52, 110], [52, 68], [56, 54], [68, 46], [82, 44], [96, 46], [108, 54], [112, 68], [112, 110]];
  const path1 = spline(U, 10);

  function bridge() {
    part(() => {
      for (let i = 0; i < path1.length; i += 2) ell(path1[i][0], path1[i][1], 6.6, 6.6, GLS);
    }, "#35608c");
    for (let i = 0; i < path1.length; i++) ell(path1[i][0], path1[i][1], 3.6, 3.6, "#c4e4f4");
    curve(U.map(p => [p[0] - (p[0] < 82 ? 4 : p[0] > 82 ? -1 : 0), p[1] - 4]), "#ffffff", 1);
    for (const x of [52, 112]) part(() => lathe(x, 109, 116, 6, DRK), "#0c0818");
  }

  function wires() {
    for (const [p, c, hi] of [[[[31, 49], [28, 32], [40, 22], [58, 28], [69, 40]], "#c4242c", "#ff8a74"], [[[133, 49], [136, 32], [124, 22], [106, 28], [95, 40]], "#2e2a46", "#8c8ab0"]]) {
      part(() => curve(p, c, 3), "#12081c");
      curve(p.map(q => [q[0] - 1, q[1] - 1]), hi, 1);
    }
    for (const x of [31, 133]) {
      part(() => lathe(x, 46, 55, 7, BRS), "#3a2008");
      line(x - 6, 51, x + 6, 51, "#8a5a18", 1);
    }
    // ソケット
    part(() => poly([[64, 36], [100, 36], [104, 43], [60, 43]], DRK, 0.6, 0.4, 1.5), "#0c0818");
    part(() => lathe(82, 30, 37, 9, BRS), "#3a2008");
    line(73, 32, 91, 32, "#8a5a18", 1); line(73, 35, 91, 35, "#8a5a18", 1);
  }

  function scene(f) {
    const glow = 0.5 + 0.5 * Math.sin(f * TAU / 24);
    part(base, "#1c2c50", "base");
    // 液中を巡る粒子
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16 / 3) % 48) / 48;
      const x = 45 + Math.sin(i * 2.4) * 14 + Math.sin(u * TAU + i) * 3, y = 130 - u * 44;
      ell(x, y, 2, 2, "#8cdcff"); px(x - 1, y - 1, "#ffffff");
      const x2 = 118 + Math.sin(i * 1.7 + 1) * 14 + Math.sin(u * TAU * 2 + i) * 2, y2 = 88 + u * 44;
      ell(x2, y2, 2, 2, "#7894bc"); px(x2 - 1, y2 - 1, "#ffffff");
    }
    part(bridge, "#35608c", "bridge");
    for (let i = 2; i < path1.length - 2; i++) {
      if ((i - f) % 12 === 0 || (i - f) % 12 === -0) ell(path1[i][0], path1[i][1], 1.8, 1.8, "#e8a0c8");
    }
    part(wires, "#12081c", "wires");
    // 導線を走る電子
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      const a = spline([[31, 49], [28, 32], [40, 22], [58, 28], [69, 40]], 12);
      const b = spline([[95, 40], [106, 28], [124, 22], [136, 32], [133, 49]], 12);
      const p = u < 0.5 ? a[Math.floor(u * 2 * (a.length - 1))] : b[Math.floor((u * 2 - 1) * (b.length - 1))];
      part(() => ell(p[0], p[1], 2.4, 2.4, "#fff27a"), "#c46a10");
    }
    // 豆電球
    const BULB = M(glow > 0.5 ? ["#e8901c", "#ffc02c", "#ffe25c", "#fff6ac", "#ffffe8"] : ["#c87a24", "#eca42c", "#ffcc44", "#ffe684", "#fff8c8"], flatTex, 1);
    part(() => { ell(82, 17, 13, 12.5, BULB); poly([[73, 24], [91, 24], [89, 30], [75, 30]], BULB, 0.55, 0.3, 0); }, "#8a4a10");
    line(78, 29, 76, 19, "#c4600c", 1); line(86, 29, 88, 19, "#c4600c", 1);
    path([[76, 19], [79, 15], [82, 19], [85, 15], [88, 19]], glow > 0.5 ? "#ffffff" : "#ff8a20", 2);
    ell(76, 12, 2.6, 3.4, "#ffffff", 0.7);
    // 光の筋
    const r = 17 + Math.round(glow * 3);
    part(() => {
      for (const a of [-3.14, -2.6, -2.05, -1.09, -0.54, 0]) {
        line(82 + Math.cos(a) * r, 18 + Math.sin(a) * r * 0.82, 82 + Math.cos(a) * (r + 4 + glow * 4), 18 + Math.sin(a) * (r + 4 + glow * 4) * 0.62, "#ffd83c", 2);
      }
    }, "#c4781c");
    twinkle(f, 8, 22, 92, 5, "#bfe8ff");
    twinkle(f, 32, 142, 100, 5, "#e8f4ff");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sci_galvanic_daniell_cell_hi;
},
function(){
const terr_submerged_forest_stumps_hi = (() => {
  // 青い湖底から白い枯れ木が並ぶ水没林床　12fps・48コマ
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

  const DEAD = M(["#6a6488", "#948ea8", "#bcb6c4", "#dcd6d8", "#f4f0ea", "#fffdf8"], woodV);
  const SAND = M(["#2c5a68", "#4a7c78", "#74a088", "#a4c09c", "#d0dcb4"], stone);
  const ROCK = M(["#14344c", "#22505e", "#38706e", "#5c9480"], stone);
  const SOIL = M(["#241c34", "#3a2c40", "#56404a", "#7a5c56"], stone);
  const TOPW = M(["#0c6a8c", "#12909c", "#22b8b4", "#52dcc8", "#9cf4de", "#e0fff4"], flatTex);
  const LW = M(["#062c54", "#0a4470", "#0e6488", "#16889c", "#2cb0ac", "#6cd8c4"], flatTex);
  const RW = M(["#04203e", "#083458", "#0a4c6e", "#106c84", "#1e8c94", "#48b8ac"], flatTex);
  // 水ブロックの頂点
  const L = [13, 76], B = [82, 48], R = [151, 76], F = [82, 104], D = 40;

  function caustic(x, y, f) {
    const p = f * TAU / 48;
    const a = Math.sin(x * 0.17 + Math.sin(y * 0.21 + p) * 2.2 + p);
    const b = Math.sin((x * 0.09 + y * 0.23) * 1.2 + Math.sin(x * 0.11 - p) * 2.4 - p);
    return Math.abs(a + b) < 0.24;
  }

  // ノイズは一度だけ計算して使い回す
  let grain = null, bedY = null;
  function water(f) {
    if (!grain) {
      grain = new Float32Array(N); bedY = new Int16Array(N);
      for (let y = B[1]; y <= F[1] + D; y++) for (let x = L[0]; x <= R[0]; x++) {
        const i = y * S + x, u = x <= F[0] ? (x - L[0]) / (F[0] - L[0]) : (x - F[0]) / (R[0] - F[0]);
        const d = y - (x <= F[0] ? L[1] + (F[1] - L[1]) * u : F[1] + (R[1] - F[1]) * u);
        grain[i] = y <= F[1] && inside([L, B, R, F], x, y) ? (noise(x * 0.07, y * 0.13) - 0.5) * 0.3 : (noise(x * 0.08, d * 0.05) - 0.5) * 0.12;
        bedY[i] = D - 11 + Math.round(noise(x * 0.11, 3) * 6);
      }
    }
    // 左右の水の断面
    area(L[0], L[1], R[0], F[1] + D, (x, y) => {
      const left = x <= F[0];
      const u = left ? (x - L[0]) / (F[0] - L[0]) : (x - F[0]) / (R[0] - F[0]);
      const top = left ? L[1] + (F[1] - L[1]) * u : F[1] + (R[1] - F[1]) * u;
      const d = y - top;
      if (d < 0 || d > D) return 0;
      const bed = bedY[y * S + x];
      if (d > bed) {
        if (d > D - 4) return shade(SOIL, (left ? 0.55 : 0.36) + (d > D - 2 ? -0.2 : 0.1), x, y);
        return shade(SAND, (left ? 0.6 : 0.4) + (d - bed < 2 ? 0.25 : 0) + (caustic(x, y, f) ? 0.24 : 0), x, y);
      }
      let t = 0.76 - d / bed * 0.55 + grain[y * S + x];
      if (d < 3) t += 0.24;
      if (Math.abs(((x * 0.8 - d * 0.5 + f * 1.0) % 24 + 24) % 24 - 6) < 2 && d > 3 && d < bed - 6) t += 0.11;
      return shade(left ? LW : RW, t, x, y);
    });
    // 水面
    area(L[0], B[1], R[0], F[1], (x, y) => {
      const q = Math.abs(x - F[0]) / (F[0] - L[0]) * (F[1] - L[1]);
      if (y < B[1] + q || y > F[1] - q) return 0;
      let t = 0.34 + (y - B[1]) / (F[1] - B[1]) * 0.3 + grain[y * S + x];
      if (caustic(x, y * 1.9, f)) t += 0.34;
      return shade(TOPW, t, x, y);
    });
    path([L, F, R], "#c8fff0", 2);
    path([L, B, R], "#7ce8d4", 1);
    line(F[0], F[1] + 2, F[0], F[1] + D - 12, "#6cd8c4", 1);
  }

  // 水中の幹と根（水色に沈んで見える）
  function sunken(x, y0, y1, w, f) {
    area(x - w - 8, y0, x + w + 8, y1, (i, j) => {
      const sway = Math.round(Math.sin(j * 0.33 + f * TAU / 24) * 1.2);
      const flare = Math.max(0, (j - y1 + 9)) * 0.8;
      const u = (i - x - sway) / (w * 0.82 + flare);
      if (Math.abs(u) > 1) return 0;
      const fade = (j - y0) / (y1 - y0);
      if (fade > 0.8 && (i + j) % 2) return 0;
      return shade(u < -0.2 ? LW : RW, 0.95 - fade * 0.3 - u * 0.22, i, j);
    });
  }

  function trunk(x, y, h, w, branches, seed) {
    part(() => {
      for (const b of branches) tube(b.map(q => [x + q[0], y - q[1]]), b.length > 2 ? 3.6 : 3, 1.2, DEAD);
      lathe(x, y - h, y, j => w * (0.78 + 0.22 * (j - y + h) / h) + Math.max(0, j - y + 5) * 0.9, DEAD);
      // 折れた先端
      poly([[x - w * 0.8, y - h + 2], [x - w * 0.6, y - h - 6], [x - w * 0.1, y - h - 1], [x + w * 0.35, y - h - 9], [x + w * 0.8, y - h + 2]], DEAD, 0.66, 0.4, 1);
    }, "#24304c");
    for (let k = 0; k < 3; k++) {
      const gx = x - w * 0.45 + k * w * 0.45, gy = y - h + 6 + hash(seed, k) * h * 0.4;
      line(gx, gy, gx + (hash(k, seed) - 0.5) * 3, gy + 8 + hash(seed + 1, k) * (h * 0.3), "#8a84a0", 1);
    }
    ell(x + 1, y - h * 0.45, 2.2, 3.2, "#5a5478"); px(x, y - h * 0.45 - 1, "#2c2848");
    line(x - w * 0.55, y - h + 4, x - w * 0.55, y - 8, "#fffdf8", 1);
  }

  const TREES = [
    [52, 70, 34, 6, [[[-3, 20], [-16, 28], [-19, 40]], [[4, 26], [12, 33]]], 3],
    [92, 64, 44, 7, [[[3, 26], [17, 36], [19, 52]], [[-4, 34], [-13, 44], [-12, 51]], [[14, 34], [27, 36]]], 7],
    [123, 79, 24, 5.4, [[[2, 14], [13, 20], [16, 29]]], 11],
    [72, 90, 18, 7, [[[-4, 8], [-14, 13]]], 5]
  ];

  function scene(f) {
    water(f);
    for (const [x, y, h, w] of TREES) {
      sunken(x, y + 1, Math.min(y + 34, 128), w, f);
    }
    // 水底の石と水草
    for (const [x, y, r] of [[30, 109, 8], [44, 118, 5], [108, 125, 7], [134, 108, 6], [63, 128, 6]]) {
      ell(x, y, r, r * 0.6, ROCK);
      arc(x, y, r - 2, r * 0.6 - 1, 3.4, 4.6, "#7cb49c", 1);
    }
    for (let i = 0; i < 6; i++) {
      const x = [24, 36, 96, 120, 142, 54][i], y = [106, 114, 130, 118, 100, 122][i];
      const s = Math.sin(f * TAU / 24 + i) * 2.4;
      curve([[x, y], [x + s * 0.5, y - 6], [x + s, y - 12]], "#2c9c6c", 2);
      curve([[x + 3, y], [x + 4 + s, y - 8]], "#1c7460", 1);
    }
    for (const t of TREES) {
      const [x, y, h, w, br, seed] = t;
      // 水際の波紋と映り込み
      arc(x, y + 1, w + 8 + Math.sin(f * TAU / 24 + seed), 4.4, 0, TAU, "#b4f8e4", 1);
      arc(x, y + 2, w + 14 + 2 * Math.sin(f * TAU / 24 + seed + 1.6), 6.6, 0.2, 2.9, "#72e0cc", 1);
      part(() => trunk(x, y, h, w, br, seed), "#24304c", "tree" + seed);
      arc(x, y + 1, w + 3, 2.6, 0.1, 3.0, "#eafff8", 2);
    }
    // 泳ぐ小魚
    const fx = 42 + Math.sin(f * TAU / 48) * 10, fy = 103 + Math.sin(f * TAU / 24) * 2;
    const dir = Math.cos(f * TAU / 48) >= 0 ? 1 : -1;
    ell(fx, fy, 4.6, 2.4, "#ffb454"); px(fx + dir * 2, fy - 1, "#2a1428");
    poly([[fx - dir * 4, fy], [fx - dir * 8, fy - 3], [fx - dir * 8, fy + 3]], "#f07c40");
    // 泡
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48;
      const x = [28, 112, 140, 66][i] + Math.sin(u * 12) * 1.5, y = [116, 126, 104, 130][i] - u * 22;
      arc(x, y, 2, 2, 0, TAU, "#b8f4f0", 1); px(x - 1, y - 1, "#ffffff");
    }
    twinkle(f, 4, 36, 75, 5, "#c8fff0");
    twinkle(f, 20, 112, 90, 6, "#c8fff0");
    twinkle(f, 36, 128, 66, 5, "#c8fff0");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return terr_submerged_forest_stumps_hi;
},
function(){
const bg_bamboo_raft_karst_river_hi = (() => {
  // 奇岩峰が連なる霧の大河を進む竹いかだ景　12fps・48コマ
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

  const SKY = M(["#8ca8c8", "#aec4d8", "#d2dce0", "#f0e6d8", "#ffeed0"], flatTex);
  const FAR = M(["#8298b8", "#98aec8", "#b0c4d6"], stone);
  const MID = M(["#486886", "#5c829a", "#769ca8", "#96b6b4"], stone);
  const NEAR = M(["#122e44", "#1c4654", "#2a6062", "#3e7c6c", "#62987a"], speck);
  const RIV = M(["#0c3a54", "#14566a", "#20747c", "#3c968e", "#6cbaa4", "#b4e0c4"], flatTex);
  const BAM = M(["#4a3810", "#7a621c", "#ac9230", "#d4bc4c", "#f2e084"], soft, 1);
  const STRAW = M(["#6a4214", "#a06c22", "#cc9838", "#ecc458", "#ffe694"], (x, y) => (((x + y * 2) % 3 === 0) ? -0.1 : 0.03));
  const COAT = M(["#3c1824", "#6a2830", "#98403a", "#c06248", "#e08a62"], weave);
  const HOR = 96;

  // 奇岩峰：中心、半幅、高さ
  const P0 = [[24, 10, 46], [46, 14, 38], [74, 9, 58], [96, 13, 40], [120, 11, 54], [142, 15, 34]];
  const P1 = [[16, 15, 52], [38, 9, 36], [112, 12, 36], [136, 16, 60]];
  const P2 = [[12, 16, 28], [34, 11, 17], [146, 18, 34], [125, 10, 20]];

  function peak(cx, w, h, m, t, fade) {
    const top = HOR - h;
    area(cx - w - 3, top - 2, cx + w + 3, HOR - 1, (x, y) => {
      if (x < 13 || x > 150) return 0;
      const v = (y - top) / h;
      const hw = w * Math.min(1, Math.pow(Math.max(0, v * 2.6), 0.55)) * (0.82 + 0.18 * v) + (noise(y * 0.19, cx) - 0.5) * 5;
      const u = (x - cx) / hw;
      if (Math.abs(u) > 1) return 0;
      let s = t - u * 0.22 + (noise(x * 0.35, y * 0.07 + cx) - 0.5) * 0.4;
      if (u < -0.72) s += 0.16;
      if (v > 0.6) s += (v - 0.6) * fade;
      return shade(m, s, x, y);
    });
  }

  function tree(x, y, r) {
    x = Math.max(22, Math.min(140, x));
    ell(x, y, r, r * 0.6, NEAR);
    ell(x - r * 0.7, y + 1, r * 0.6, r * 0.45, NEAR);
    ell(x + r * 0.7, y + 1, r * 0.6, r * 0.45, NEAR);
  }

  function land() {
    area(13, 17, 150, HOR - 1, (x, y) => shade(SKY, (y - 17) / 80 + 0.06 - (x - 13) * 0.0006, x, y));
    ell(105, 34, 10, 10, "#ffd6a0"); ell(105, 34, 7, 7, "#fff0c8");
    for (const [cx, w, h] of P0) peak(cx, w, h, FAR, 0.55, 1.1);
    area(13, HOR - 24, 150, HOR - 1, (x, y) => (y - HOR + 24) / 30 > B4[(y & 3) * 4 + (x & 3)] / 16 + 0.12 ? hex("#c4d4de") : 0);
    for (const [cx, w, h] of P1) { peak(cx, w, h, MID, 0.56, 0.8); tree(cx - 2, HOR - h + 3, 5); tree(cx + w * 0.6, HOR - h * 0.5, 3.4); }
    for (const [cx, w, h] of P2) { peak(cx, w, h, NEAR, 0.52, 0.2); tree(cx - 3, HOR - h + 3, 6); tree(cx + 6, HOR - h * 0.55, 5); tree(cx - w * 0.6, HOR - 6, 6); }
  }

  // 水面に映る山影は一度だけ作る
  let mirror = null;
  function buildMirror() {
    mirror = new Uint32Array(N);
    const all = P0.map(p => [p, "#6c92a4"]).concat(P1.map(p => [p, "#3a6c80"]), P2.map(p => [p, "#1c4c5c"]));
    for (const [p, c] of all) {
      const h = p[2] * 0.72, col = hex(c);
      for (let d = 0; d <= h; d++) {
        const hw = p[1] * Math.min(1, Math.pow(Math.max(0, (h - d) / h * 2.6), 0.55));
        for (let x = Math.ceil(p[0] - hw); x <= p[0] + hw; x++) if (x >= 0 && x < S) mirror[(HOR + d) * S + x] = col;
      }
    }
  }

  function river(f) {
    if (!mirror) buildMirror();
    for (let y = HOR; y <= 146; y++) {
      const d = y - HOR;
      const wob = Math.round(Math.sin(y * 0.8 + f * TAU / 24) * (0.6 + d * 0.05) + Math.sin(y * 0.33 - f * TAU / 24) * 1.2);
      const t0 = 0.84 - d / 50 * 0.66;
      for (let x = 13; x <= 150; x++) {
        const ref = mirror[y * S + x + wob];
        const ripple = ((y + Math.round(noise(x * 0.06, y * 0.5) * 5)) % 5 === 0) && noise(x * 0.13, y * 0.7) > 0.5;
        const moving = y % 4 === 1 && ((x + y * 7 + (y % 8 === 1 ? f : -f)) % 48 + 48) % 48 < 8;
        if (ref && !moving) { put(x, y, ripple ? shade(RIV, t0 + 0.12, x, y) : ref); continue; }
        if (y % 3 === 0 && Math.abs(x + wob - 105) < 7 - d * 0.08) { put(x, y, hex("#ffe4b4")); continue; }
        put(x, y, shade(RIV, t0 + (moving ? 0.24 : ripple ? 0.1 : 0), x, y));
      }
    }
    line(13, HOR, 150, HOR, "#e4f0e8", 1);
  }

  function raft() {
    // 竹いかだ
    for (let k = 0; k < 4; k++) {
      part(() => tube([[42 + k * 3, 122 + k * 4], [52 + k * 3, 126 + k * 4], [98 + k * 2, 125 + k * 4], [112 + k, 118 + k * 4]], 2.6, 2.6, BAM), "#2a1c08");
      for (const x of [58, 74, 90]) line(x + k * 3, 123 + k * 4, x + k * 3, 128 + k * 4, "#6a5014", 1);
    }
    for (const x of [56, 96]) { line(x, 123, x + 9, 139, "#5a3414", 2); line(x + 1, 123, x + 10, 139, "#c49050", 1); }
    // 船頭
    part(() => { cap(72, 118, 70, 129, 3.4, 3, M(["#1c1830", "#34305a", "#54508a"], soft)); cap(82, 118, 85, 130, 3.4, 3, M(["#1c1830", "#34305a", "#54508a"], soft)); }, "#10081c");
    part(() => poly([[70, 102], [78, 97], [86, 103], [88, 121], [68, 121]], COAT, 0.58, 0.55, 2.4), "#240a14");
    line(69, 115, 87, 115, "#e8c060", 2);
    part(() => ell(78, 98, 5.6, 5.6, M(["#a05c44", "#d89070", "#f4bc94", "#ffdcb8"], soft)), "#3a1810");
    rect(80, 97, 2, 2, "#2a1420");
    part(() => poly([[62, 96], [78, 83], [95, 96], [90, 98], [68, 98]], STRAW, 0.62, 0.6, 1.6), "#2a1804");
    for (const x of [68, 74, 82, 89]) line(78, 85, x, 96, "#a06c22", 1);
  }

  function scene(f) {
    part(land, "", "land");
    // 流れる朝霧
    const band = (y0, amp, c, dir, seed) => {
      const col = hex(c);
      for (let x = 13; x <= 150; x++) {
        const u = x + dir * f;
        const th = 2.2 + 2.4 * Math.sin((u + seed) * TAU / 48) + 1.6 * Math.sin((u * 2 + seed * 3) * TAU / 48);
        const cy = y0 + Math.sin((u + seed) * TAU / 48) * amp;
        for (let y = Math.ceil(cy - th); y < cy + th; y++) {
          if (Math.abs(y - cy) < th * 0.6 || (x + y) % 2) put(x, y, col);
        }
      }
    };
    band(62, 2, "#dfe8ea", 1, 0);
    band(82, 3, "#eef4f0", -1, 21);
    river(f);
    band(97, 1, "#e4eee8", 1, 9);
    const rx = Math.round(Math.sin(f * TAU / 48) * 8), ry = Math.round(Math.sin(f * TAU / 24));
    // いかだの影と波紋
    area(36 + rx, 138, 122 + rx, 146, (x, y) => Math.pow((x - 79 - rx) / 42, 2) + Math.pow((y - 141) / 4.6, 2) < 1 && y % 2 === 0 ? hex("#0c3a4c") : 0);
    arc(80 + rx, 134, 47 + Math.sin(f * TAU / 24) * 2, 9, 0.35, 1.3, "#c4ece0", 1);
    arc(80 + rx, 134, 47 + Math.sin(f * TAU / 24) * 2, 9, 1.8, 2.75, "#c4ece0", 1);
    off(rx, ry, () => {
      part(raft, "#1c1008", "raft");
      // 竿
      const s = Math.round(Math.sin(f * TAU / 48) * 3);
      part(() => cap(96 + s, 80, 56 - s, 143, 1.6, 1.6, BAM), "#2a1c08");
      part(() => { cap(81, 104, 89, 92 + s * 0.3, 2.6, 2, COAT); ell(89 + s * 0.3, 91, 2.6, 2.6, "#f4bc94"); }, "#240a14");
    });
    // 鳥の列
    for (const [bx, by, p] of [[42, 34, 0], [52, 29, 8], [60, 36, 16]]) {
      const w = Math.round(Math.sin((f + p) * TAU / 24) * 2.4), dx = Math.round(Math.sin(f * TAU / 48 + p) * 4);
      path([[bx - 4 + dx, by - w], [bx + dx, by], [bx + 4 + dx, by - w]], "#2c4460", 1);
    }
    // 額縁
    part(() => {
      const F1 = M(["#2a1420", "#4e2a2c", "#74483a", "#9c6c4c"], woodH);
      poly([[10, 13], [154, 13], [154, 18], [10, 18]], F1, 0.7, 0.2, 1);
      poly([[10, 145], [154, 145], [154, 150], [10, 150]], F1, 0.45, 0.2, 1);
      poly([[10, 18], [14, 18], [14, 145], [10, 145]], F1, 0.65, 0.2, 1);
      poly([[150, 18], [154, 18], [154, 145], [150, 145]], F1, 0.4, 0.2, 1);
    }, "#1a0a14", "frame");
    twinkle(f, 14, 118, 112, 4, "#fff4cc");
    twinkle(f, 36, 36, 138, 4, "#d8fff0");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bg_bamboo_raft_karst_river_hi;
},
function(){
const sport_bowling_ball_rack_hi = (() => {
  // ボールが転がり戻るボウリングの返球台　12fps・48コマ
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

  const SLV = M(["#34325a", "#5c5e86", "#8c92b4", "#bcc2d8", "#e6eaf6", "#ffffff"], brush, 1);
  const BLK = M(["#0e0c1a", "#1c1a30", "#302e4a", "#4c4a6c", "#74749a"], speck, 0.8);
  const RED = M(["#4a0618", "#860c24", "#c01c2e", "#ea3e3a", "#ff7a5c"], (x, y) => (noise(x * 0.11 + y * 0.05, y * 0.11) - 0.5) * 0.26, 1);
  const BLU = M(["#0a1450", "#10288a", "#1c4cc4", "#2e82ea", "#6cbcff"], (x, y) => (noise(x * 0.11 + 7, y * 0.11) - 0.5) * 0.26, 1);
  const PUR = M(["#240a48", "#44127a", "#6c22a8", "#9a44d0", "#cc80f0"], (x, y) => (noise(x * 0.11, y * 0.11 + 9) - 0.5) * 0.26, 1);
  const LED = M(["#0c5c6c", "#14a0a8", "#3ce0d0", "#b8fff0"], flatTex);

  function ball(x, y, r, m, spin) {
    part(() => ell(x, y, r, r, m), "#10061c");
    // 3つの指穴
    const s = r / 22, c = Math.cos(spin), d = Math.sin(spin);
    for (const [u, v, q] of [[-3, -8, 2.9], [5, -7, 2.9], [0, 2, 3.4]]) {
      const hx = x + (u * c - (v + 3) * d) * s + 3 * s, hy = y + (u * d + (v + 3) * c) * s - 3 * s;
      ell(hx, hy, q * s + 0.4, q * s * 0.86 + 0.4, "#170a24");
      arc(hx, hy + 0.5, q * s, q * s * 0.8, 0.2, 2.6, "#ffffff", 1);
    }
    ell(x - r * 0.45, y - r * 0.5, r * 0.2, r * 0.14, "#ffffff", -0.7);
    px(x - r * 0.62, y - r * 0.22, "#ffffff");
    arc(x, y, r - 2.6, r - 2.6, 0.45, 1.3, "#ffd8f0", 1);
  }

  function hood() {
    // 返球口のフード
    part(() => {
      area(42, 18, 122, 100, (x, y) => {
        const u = (x - 82) / 40, v = (y - 58) / 40;
        if (y < 58 && u * u + v * v > 1) return 0;
        let t = 0.62 - u * 0.34 - (y - 18) * 0.0022 + Math.exp(-Math.pow((u + 0.55) * 6, 2)) * 0.3 + Math.exp(-Math.pow((u - 0.66) * 9, 2)) * 0.18;
        return shade(SLV, t, x, y);
      });
    }, "#141028");
    arc(82, 58, 34, 34, 3.5, 4.5, "#ffffff", 2);
    arc(82, 58, 37, 37, 3.2, 6.2, "#8c92b4", 1);
    part(() => {
      area(56, 38, 108, 96, (x, y) => {
        const u = (x - 82) / 26, v = (y - 64) / 26;
        if (y < 64 && u * u + v * v > 1) return 0;
        const depth = Math.min(1, Math.hypot(u, (y - 74) / 34));
        return shade(BLK, depth * 0.55 - 0.08 + (y > 88 ? 0.15 : 0), x, y);
      });
    }, "#0a0614");
    arc(82, 64, 28, 28, Math.PI, TAU, "#e6eaf6", 2);
    line(54, 64, 54, 94, "#e6eaf6", 2);
    line(110, 64, 110, 94, "#5c5e86", 2);
    part(() => poly([[66, 24], [98, 24], [100, 32], [64, 32]], BLK, 0.45, 0.3, 1), "#0a0614");
  }

  function deck() {
    part(() => poly([[24, 92], [140, 92], [153, 124], [11, 124]], BLK, 0.55, 0.35, 2), "#0a0614");
    // 奥から手前へのレール
    for (const x of [69, 95]) {
      part(() => cap(x + (x < 82 ? 4 : -4), 94, x, 124, 2.4, 3.6, SLV), "#141028");
    }
    for (const [a, b] of [[20, 58], [106, 144]]) {
      part(() => cap(a, 112, b, 112, 2.6, 2.6, SLV), "#141028");
    }
    for (const x of [15, 149]) part(() => ell(x, 118, 4, 7, SLV), "#141028");
  }

  function base() {
    part(() => poly([[10, 123], [154, 123], [148, 140], [134, 147], [30, 147], [16, 140]], SLV, 0.6, 0.45, 2.6), "#141028");
    part(() => poly([[20, 129], [144, 129], [140, 138], [132, 141], [32, 141], [24, 138]], BLK, 0.5, 0.3, 1.5), "#0a0614");
    line(14, 125, 150, 125, "#ffffff", 1);
    for (const x of [30, 134]) { part(() => ell(x, 135, 4.4, 4.4, SLV), "#0a0614"); px(x - 2, 133, "#ffffff"); }
  }

  function scene(f) {
    part(hood, "#141028", "hood");
    part(deck, "#0a0614", "deck");
    part(base, "#141028", "base");
    // 流れる表示灯
    for (let i = 0; i < 9; i++) {
      const lit = ((i - Math.floor(f / 3)) % 4 + 4) % 4;
      rect(46 + i * 8, 133, 5, 4, lit === 0 ? "#b8fff0" : lit === 1 ? "#3ce0d0" : "#0c5c6c");
    }
    for (let i = 0; i < 3; i++) ell(74 + i * 8, 28, 2.4, 2.4, (Math.floor(f / 8) + i) % 3 === 0 ? "#b8fff0" : "#14707c");
    // 手前の赤い球：奥へ戻って、ころんと出てくる
    let u = 1, hop = 0, spin = 0;
    if (f >= 8 && f < 18) { u = 1 - (f - 7) / 10; spin = -(f - 7) * TAU / 10; }
    else if (f >= 18 && f < 24) u = 0;
    else if (f >= 24 && f < 36) { const k = (f - 23) / 12; u = k * k * (3 - 2 * k); spin = u * TAU; }
    else if (f >= 36 && f < 42) hop = Math.round(Math.sin((f - 36 + 0.5) / 6 * Math.PI) * 5);
    const r = 12 + 14 * u, ry = 68 + 34 * u - hop;
    if (u > 0.55) area(82 - r, 110, 82 + r, 122, (x, y) => Math.pow((x - 82) / (r - 2), 2) + Math.pow((y - 116) / 5, 2) < 1 ? hex("#14102a") : 0);
    if (u > 0 || f >= 18) ball(82, ry, r, RED, spin);
    // 左右で待つ球
    const bump = f >= 36 && f < 42 ? (f % 2 ? 1 : 0) : 0;
    ball(36 - bump, 90, 22, BLU, 0.25);
    ball(128 + bump, 90, 22, PUR, -0.35);
    if (f >= 36 && f < 40) {
      const d = f - 36;
      part(() => {
        line(62 - d, 118, 57 - d * 2, 116 - d, "#ffe45c", 2);
        line(102 + d, 118, 107 + d * 2, 116 - d, "#ffe45c", 2);
      }, "#b46a14");
    }
    twinkle(f, 2, 108, 30, 7);
    twinkle(f, 20, 25, 76, 6, "#bfe0ff");
    twinkle(f, 40, 141, 78, 6, "#e8c8ff");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return sport_bowling_ball_rack_hi;
},
function(){
const cloth_french_breton_cap_hi = (() => {
  // 金の組紐と錨ボタンが映える紺のマリン帽　12fps・48コマ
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

  const NAVY = M(["#0a0c24", "#141a40", "#1f2a62", "#2e3f88", "#4660ac", "#6c8ace"], (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08 + (hash(x, y) > 0.95 ? 0.1 : 0), 0.3);
  const BAND = M(["#080a1e", "#10153a", "#1a2254", "#28336e"], (x, y) => ((x % 3 === 0) ? -0.12 : (x % 3 === 1) ? 0.07 : 0), 0.4);
  const GLOSS = M(["#04040e", "#0c0e24", "#181c3c", "#2c3260", "#525c90", "#98a8d4"], flatTex, 1);
  const GOLD = M(["#5c3408", "#925c0e", "#c88c18", "#f0bc2c", "#ffe264", "#fff8bc"], flatTex, 1);
  const CRV = spline([[28, 103], [52, 110], [82, 113], [112, 110], [136, 103]], 16);

  function crown() {
    // 丸く張り出した天
    part(() => {
      area(12, 26, 152, 96, (x, y) => {
        const u = (x - 82) / 68, v = (y - 58) / (y < 58 ? 29 : 34), d = u * u + v * v;
        if (d > 1) return 0;
        const nz = Math.sqrt(1 - d);
        let t = 0.3 - u * 0.24 - v * 0.34 + nz * 0.34;
        if (d > 0.86 && v > 0.2) t += 0.08;
        return shade(NAVY, t, x, y);
      });
    }, "#04041a");
    // 天の縫い目
    for (let k = 0; k <= 46; k++) {
      const a = Math.PI * (0.02 + k / 48), x = 82 + Math.cos(a) * 62, y = 60 + Math.sin(a) * 16;
      if (k % 3 !== 2) { px(x, y, "#6c8ace"); px(x, y + 1, "#0a0c24"); }
    }
    curve([[30, 52], [46, 38], [70, 32], [94, 33]], "#5a76bc", 2);
    curve([[36, 49], [52, 39], [70, 36]], "#86a0dc", 1);
    curve([[82, 31], [84, 46], [82, 62], [82, 75]], "#141a40", 1);
    curve([[83, 31], [85, 46], [83, 62], [83, 75]], "#3c54a0", 1);
    part(() => ell(82, 30, 8, 4.4, NAVY), "#04041a");
    ell(79, 28, 3, 1.4, "#8ca8e0");
  }

  function band() {
    part(() => {
      area(24, 72, 140, 118, (x, y) => {
        const u = (x - 82) / 56;
        if (Math.abs(u) > 1) return 0;
        const top = 77 + 9 * (1 - u * u), bot = 101 + 13 * (1 - u * u);
        if (y < top || y > bot) return 0;
        let t = 0.6 - u * 0.34 + Math.exp(-Math.pow((u + 0.42) * 4, 2)) * 0.22;
        if (y < top + 3) t -= 0.3;
        return shade(BAND, t, x, y);
      });
    }, "#04041a");
  }

  function brim() {
    part(() => {
      area(20, 96, 144, 146, (x, y) => {
        const u = (x - 82) / 58;
        if (Math.abs(u) > 1) return 0;
        const top = 102 + 12 * (1 - u * u), bot = 102 + 40 * Math.pow(1 - u * u, 0.62);
        if (y < top || y > bot) return 0;
        const v = (y - top) / (bot - top + 0.01);
        let t = 0.46 - u * 0.2 + Math.exp(-Math.pow((v - 0.36 - u * u * 0.2) * 5, 2)) * 0.24 - v * 0.14;
        if (v < 0.12) t -= 0.25;
        if (y > bot - 3) t += 0.34;
        return shade(GLOSS, t, x, y);
      });
    }, "#02020a");
  }

  function braid(f) {
    // 金の組紐
    part(() => {
      for (let i = 0; i < CRV.length; i += 2) ell(CRV[i][0], CRV[i][1] - 3, 4.2, 4.2, GOLD);
      for (let i = 1; i < CRV.length; i += 2) ell(CRV[i][0], CRV[i][1] + 4, 3, 3, GOLD);
    }, "#3c2004", "braid");
    for (let i = 2; i < CRV.length - 2; i += 4) {
      const p = CRV[i];
      line(p[0] - 2, p[1] - 6, p[0] + 2, p[1], "#8a540c", 1);
      line(p[0] - 1, p[1] - 6, p[0] + 3, p[1], "#fff2a0", 1);
      line(p[0] + 2, p[1] + 2, p[0] - 1, p[1] + 6, "#8a540c", 1);
    }
  }

  function button(x, y) {
    part(() => ell(x, y, 10, 10, GOLD), "#2c1602");
    arc(x, y, 7, 7, 0, TAU, "#925c0e", 1);
    arc(x, y, 7, 7, 0.3, 2.2, "#ffe264", 1);
    // 錨
    line(x, y - 4, x, y + 4, "#5c3408", 1);
    line(x - 2, y - 2, x + 2, y - 2, "#5c3408", 1);
    arc(x, y, 4, 4.4, 0.35, 2.8, "#5c3408", 1);
    px(x, y - 5, "#5c3408");
    rect(x - 5, y - 6, 2, 2, "#ffffff");
  }

  function badge() {
    part(() => ell(82, 87, 13, 13, GOLD), "#2c1602");
    part(() => ell(82, 87, 9.4, 9.4, BAND), "#5c3408");
    part(() => {
      ell(82, 80.5, 2.6, 2.6, GOLD);
      cap(82, 83, 82, 93, 1.3, 1.3, GOLD);
      cap(78, 85, 86, 85, 1.1, 1.1, GOLD);
      tube([[76, 89], [78, 93], [82, 94], [86, 93], [88, 89]], 1.3, 1.3, GOLD);
    }, "#1a0c02");
    px(82, 80, "#2c1602");
  }

  function scene(f) {
    part(crown, "#04041a", "crown");
    part(band, "#04041a", "band");
    part(brim, "#02020a", "brim");
    braid(f);
    part(() => { button(27, 101); button(137, 101); }, "#2c1602", "buttons");
    part(badge, "#2c1602", "badge");
    // つばの艶を走る光
    const sx = -6 + f * 5.4;
    area(sx - 14, 112, sx + 22, 144, (x, y) => {
      const u = (x - 82) / 58;
      if (Math.abs(u) > 0.98) return 0;
      const top = 103 + 12 * (1 - u * u), bot = 100 + 40 * Math.pow(1 - u * u, 0.62);
      if (y < top + 6 || y > bot) return 0;
      const d = x + (y - 128) * 0.8 - sx;
      if (d >= 0 && d < 5) return hex(d < 1 || d > 3 ? "#98a8d4" : "#e4ecff");
      return d >= 8 && d < 10 ? hex("#98a8d4") : 0;
    });
    // 組紐を追うきらめき
    const k = CRV[Math.min(CRV.length - 1, Math.floor((f % 24) / 24 * CRV.length))];
    star(k[0], k[1] - 4, 5);
    twinkle(f, 8, 82, 76, 7);
    twinkle(f, 22, 141, 96, 7);
    twinkle(f, 36, 24, 96, 7);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return cloth_french_breton_cap_hi;
},
function(){
const drink_italian_bicerin_layer_hi = (() => {
  // 珈琲とチョコと生クリームの三層ビチェリン　12fps・48コマ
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

  const CHOC = M(["#1a0806", "#2e100a", "#481c10", "#642c18", "#844222"], (x, y) => (noise(x * 0.1, y * 0.3) - 0.5) * 0.16, 0.5);
  const COFF = M(["#4a1c0a", "#72300e", "#9c4a14", "#c46c20", "#e89438"], (x, y) => (noise(x * 0.14, y * 0.2) - 0.5) * 0.2, 0.5);
  const CREAM = M(["#c4a890", "#e0ccb4", "#f4e8d6", "#fdf7ec", "#ffffff"], (x, y) => (noise(x * 0.16, y * 0.22) - 0.5) * 0.12);
  const GLS = M(["#7c9cc0", "#a8c6dc", "#d0e6f0", "#ecf8fc", "#ffffff"], flatTex, 1);
  const CHINA = M(["#8c8cb4", "#b8bad6", "#dcdeee", "#f4f5fc", "#ffffff"], soft, 1);
  const SPOON = M(["#4a4a6c", "#7c80a4", "#b0b6cc", "#e0e4f0", "#ffffff"], brush, 1);
  const GOLD = M(["#8a5a14", "#c8902c", "#ecbc48", "#fff0a0"], flatTex, 1);
  const CX = 74;
  const half = y => 36 - (y - 42) * 0.085 - Math.max(0, y - 116) * 0.55;

  function saucer() {
    part(() => ell(80, 132, 70, 17, CHINA), "#3a3460");
    ell(80, 130, 62, 12.6, M(["#a4a6c8", "#c8cae0", "#e4e6f4", "#f6f7fd"], flatTex), 0);
    arc(80, 132, 68, 15.4, 0.25, 2.9, "#c8902c", 2);
    arc(80, 132, 68, 15.4, 3.3, 6.1, "#ecbc48", 1);
    ell(78, 129, 40, 8, "#c0c2da");
  }

  function handle() {
    part(() => tube([[104, 56], [122, 53], [134, 62], [135, 78], [126, 93], [108, 100]], 5.6, 5.6, GLS), "#3c5c88");
    curve([[108, 54], [122, 52], [132, 61], [133, 76], [124, 90]], "#ffffff", 2);
    curve([[108, 60], [122, 59], [128, 67], [129, 77], [121, 89], [108, 95]], "#8cb0d0", 1);
  }

  function liquid() {
    area(CX - 36, 52, CX + 36, 124, (x, y) => {
      const u = (x - CX) / (half(y) - 4);
      if (Math.abs(u) > 1 || y > 121 + (1 - u * u) * 2) return 0;
      const bulge = (1 - u * u) * 5;
      const s1 = 96 + bulge + Math.sin(x * 0.21) * 1.2 + (noise(x * 0.2, 1) - 0.5) * 3;
      const s2 = 70 + bulge + Math.sin(x * 0.27 + 2) * 1.4 + (noise(x * 0.18, 9) - 0.5) * 4;
      let t = 0.62 - Math.abs(u + 0.3) * 0.34 + (u > 0.82 ? 0.2 : 0);
      if (y > s1) return shade(CHOC, t + (y < s1 + 2.5 ? 0.26 : 0), x, y);
      if (y > s2) return shade(COFF, t + (y - s2) * -0.012 + 0.14 + (y < s2 + 3 ? 0.22 : 0), x, y);
      return shade(CREAM, 0.72 - Math.max(0, u) * 0.34 + (y > s2 - 3 ? -0.2 : 0.04), x, y);
    });
  }

  function glass() {
    // 上の空き部分と底
    area(CX - 36, 42, CX + 36, 129, (x, y) => {
      const u = (x - CX) / half(y);
      if (Math.abs(u) > 1) return 0;
      if (y < 52) return shade(GLS, 0.6 - u * 0.2 + (Math.abs(u) > 0.86 ? 0.2 : 0), x, y);
      if (Math.abs(u) > (half(y) - 4) / half(y)) return shade(GLS, u < 0 ? 0.84 : 0.4, x, y);
      if (y > 123) return shade(GLS, 0.55 - u * 0.25 + (y === 126 ? 0.3 : 0), x, y);
      return 0;
    });
  }

  function cream() {
    part(() => {
      ell(CX, 47, 33, 8, CREAM);
      ell(CX - 16, 42, 15, 9, CREAM);
      ell(CX + 15, 43, 16, 8.4, CREAM);
      ell(CX - 1, 36, 17, 11, CREAM);
      ell(CX + 3, 28, 10, 7.6, CREAM);
      tube([[CX + 3, 24], [CX + 1, 19], [CX + 6, 15], [CX + 10, 18]], 4, 1.2, CREAM);
    }, "#7c5c54");
    curve([[CX - 24, 45], [CX - 10, 48], [CX + 8, 44], [CX + 22, 47]], "#d4bca4", 2);
    curve([[CX - 13, 37], [CX - 2, 40], [CX + 10, 34]], "#d4bca4", 1);
    curve([[CX - 5, 27], [CX + 3, 31], [CX + 11, 26]], "#d4bca4", 1);
    ell(CX - 8, 30, 3.4, 2.4, "#ffffff", -0.6);
    for (let i = 0; i < 46; i++) {
      const x = CX - 22 + hash(i, 5) * 44, y = 30 + hash(9, i) * 17;
      rect(x, y, i % 4 === 0 ? 2 : 1, 1, i % 3 ? "#8a4a26" : "#4a1c0c");
    }
  }

  function spoon() {
    part(() => {
      cap(98, 140, 138, 130, 2.4, 3, SPOON);
      ell(91, 142, 10, 4.6, SPOON, -0.22);
      ell(141, 129, 5, 3.4, SPOON, -0.25);
    }, "#24203c");
    ell(89, 141, 5, 2, "#e0e4f0", -0.22);
  }

  function scene(f) {
    part(saucer, "#3a3460", "saucer");
    part(handle, "#3c5c88", "handle");
    part(() => { liquid(); glass(); }, "#35507c", "glass");
    arc(CX, 42, half(42), 7, 0, Math.PI, "#ffffff", 2);
    arc(CX, 123, half(123) - 2, 4.4, 0.15, 3.0, "#e4f6ff", 1);
    part(cream, "#7c5c54", "cream");
    // 層を照らす艶
    const g1 = Math.round(Math.sin(f * TAU / 48) * 3);
    line(CX - 27 + g1, 57, CX - 25 + g1, 112, "#ffffff", 3);
    line(CX - 21 + g1, 58, CX - 20 + g1, 74, "#fff4e4", 1);
    line(CX + 27 - g1, 66, CX + 25 - g1, 108, "#ffe4c4", 1);
    const sy = 56 + (f * 2) % 96;
    for (let k = 0; k < 14; k++) {
      const y = sy + k * 0.5, x = CX - 14 + k;
      if (y > 56 && y < 120) { px(x, y, "#f8d8b0"); px(x + 1, y, "#fff0dc"); }
    }
    part(spoon, "#24203c", "spoon");
    steam(42, 36, 22, f, 0.4);
    steam(104, 34, 20, f, 2.2);
    steam(92, 22, 14, f, 4.1);
    twinkle(f, 6, 46, 62, 7);
    twinkle(f, 28, 130, 63, 6);
    twinkle(f, 40, 30, 131, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return drink_italian_bicerin_layer_hi;
},
function(){
const toy_wooden_pretend_bakery_hi = (() => {
  // トングと丸パンが並ぶおままごとパン屋台　12fps・48コマ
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

  const PALE = M(["#8a5a34", "#b8844c", "#dcb074", "#f2d49c", "#fdecc4"], woodH);
  const PALEV = M(["#8a5a34", "#b8844c", "#dcb074", "#f2d49c", "#fdecc4"], woodV);
  const INNER = M(["#3c2018", "#5c3420", "#80502c", "#a4703c"], woodH);
  const CRUST = M(["#6c2c0a", "#a04c10", "#cc721c", "#eca032", "#ffcc62", "#ffe8a4"], (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.16, 0.7);
  const CRUMB = M(["#c8985c", "#e8c488", "#f8e0b0", "#fff2d4"], speck);
  const PINK = M(["#8a1c30", "#c4303c", "#ee5a52", "#ff9078", "#ffc4b0"], weave);
  const WHITE = M(["#c0b4c0", "#e4dce0", "#faf6f0", "#ffffff"], weave);
  const GLS = M(["#8cb4d0", "#c4e0ee", "#f0fbff"], flatTex);

  function croissant(x, y) {
    part(() => {
      ell(x - 15, y + 4, 7, 4.6, CRUST, -0.45);
      ell(x + 15, y + 4, 7, 4.6, CRUST, 0.45);
      ell(x - 8.6, y + 0.5, 8, 7.4, CRUST, -0.3);
      ell(x + 8.6, y + 0.5, 8, 7.4, CRUST, 0.3);
      ell(x, y - 1, 8.6, 9, CRUST);
    }, "#4a1a04");
    curve([[x - 8, y - 6], [x - 5, y], [x - 8, y + 7]], "#8a3c0c", 1);
    curve([[x + 8, y - 6], [x + 5, y], [x + 8, y + 7]], "#8a3c0c", 1);
    curve([[x - 15, y], [x - 12, y + 4], [x - 14, y + 7]], "#8a3c0c", 1);
    curve([[x + 15, y], [x + 12, y + 4], [x + 14, y + 7]], "#8a3c0c", 1);
    line(x - 3, y - 6, x + 3, y - 6, "#ffe8a4", 2);
  }

  function loaf(x, y) {
    part(() => {
      ell(x - 9, y - 6, 9, 8, CRUST); ell(x + 9, y - 6, 9, 8, CRUST); ell(x, y - 8, 9, 8, CRUST);
      poly([[x - 17, y - 6], [x + 17, y - 6], [x + 16, y + 9], [x - 16, y + 9]], CRUST, 0.6, 0.4, 2.4);
    }, "#4a1a04");
    part(() => poly([[x - 13, y - 3], [x + 4, y - 3], [x + 4, y + 7], [x - 13, y + 7]], CRUMB, 0.66, 0.3, 1.2), "#a86c30");
    for (const k of [-6, 3, 11]) line(x + k, y - 14, x + k + 2, y - 8, "#ffe8a4", 2);
  }

  function anpan(x, y) {
    part(() => ell(x, y, 13, 10, CRUST), "#4a1a04");
    ell(x - 4, y - 5, 4, 2.2, "#ffe8a4", -0.4);
    for (const [a, b] of [[0, -3], [-3, -1], [3, -1], [0, 1], [2, -5]]) { rect(x + a, y + b, 2, 1, "#2a1008"); }
  }

  function stand() {
    // 背板
    part(() => poly([[20, 48], [112, 48], [112, 134], [20, 134]], INNER, 0.55, 0.3, 2), "#1c0c08");
    for (let x = 34; x < 110; x += 15) { line(x, 50, x, 132, "#3c2018", 1); line(x + 1, 50, x + 1, 132, "#a4703c", 1); }
    area(21, 49, 111, 56, (x, y) => y < 52 || (x + y) % 2 ? 0 : hex("#3c2018"));
    // 柱
    for (const x of [14, 110]) part(() => poly([[x, 30], [x + 8, 30], [x + 8, 142], [x, 142]], PALEV, 0.68, 0.4, 1.6), "#3c1c0c");
    // 棚
    for (const y of [86, 120]) {
      part(() => poly([[16, y], [116, y], [120, y + 6], [12, y + 6]], PALE, 0.84, 0.25, 1), "#3c1c0c");
      part(() => poly([[12, y + 6], [120, y + 6], [120, y + 14], [12, y + 14]], PALE, 0.58, 0.35, 1.6), "#3c1c0c");
      for (const x of [17, 66, 115]) ell(x, y + 10, 1.8, 1.8, "#8a5a34");
    }
    for (const x of [16, 106]) part(() => poly([[x, 134], [x + 10, 134], [x + 8, 147], [x + 2, 147]], PALE, 0.55, 0.45, 1.4), "#3c1c0c");
    // ガラスの低い囲い
    line(22, 80, 110, 80, "#f0fbff", 1);
    for (const x of [26, 30, 96]) line(x, 85, x + 6, 75, "#c4e0ee", 1);
  }

  function awning() {
    part(() => {
      for (let x = 8; x <= 124; x++) {
        const s = Math.floor((x - 8) / 13), local = ((x - 8) % 13) / 12;
        const top = 17 + (x < 16 ? 16 - x : x > 116 ? x - 116 : 0) * 0.7;
        const low = 37 + Math.round(Math.sin(local * Math.PI) * 6);
        for (let y = Math.round(top); y <= low; y++) {
          let t = 0.82 - (y - top) / 40 + (local < 0.15 ? -0.18 : local < 0.5 ? 0.12 : 0) - (x - 66) * 0.0018;
          if (y === 34) t -= 0.3;
          put(x, y, shade(s % 2 ? WHITE : PINK, t, x, y));
        }
      }
    }, "#4a0c20");
    part(() => poly([[14, 14], [118, 14], [118, 18], [14, 18]], PALE, 0.7, 0.3, 1), "#3c1c0c");
  }

  function scene(f) {
    part(stand, "#1c0c08", "stand");
    part(awning, "#4a0c20", "awning");
    // トングがクロワッサンを持ち上げる
    let lift = 0, open = 1;
    if (f >= 6 && f < 12) open = 1 - (f - 5) / 6;
    else if (f >= 12 && f < 34) open = 0;
    else if (f >= 34 && f < 40) open = (f - 33) / 6;
    if (f >= 12 && f < 19) lift = (f - 11) / 7;
    else if (f >= 19 && f < 27) lift = 1;
    else if (f >= 27 && f < 34) lift = 1 - (f - 26) / 8;
    lift = Math.round(lift * 14);
    loaf(46, 74);
    croissant(88, 75 - lift);
    anpan(34, 109); anpan(62, 109);
    part(() => { loaf(95, 110); }, "#4a1a04");
    // 値札
    for (const [x, y] of [[46, 92], [88, 92], [48, 126], [95, 126]]) {
      part(() => poly([[x - 7, y], [x + 7, y], [x + 7, y + 7], [x - 7, y + 7]], WHITE, 0.82, 0.2, 1), "#6a3c20");
      line(x - 4, y + 3, x + 4, y + 3, "#c4303c", 1);
    }
    // トング（右側の手前）
    const gap = 17 + Math.round(open * 9);
    const jx = 88, jy = 74 - lift;
    const hx = 143, hy = 44 - lift * 0.6;
    part(() => {
      tube([[hx, hy], [128, jy - gap - 4], [110, jy - gap], [jx + 7, jy - gap + 6]], 3.4, 3.8, PALE);
      tube([[hx, hy], [144, jy - 6], [130, jy + gap - 6], [jx + 14, jy + gap - 9]], 3.4, 3.8, PALE);
      ell(jx + 5, jy - gap + 7, 7, 4, PALE, -0.45);
      ell(jx + 13, jy + gap - 9, 7, 4, PALE, 0.35);
    }, "#3c1c0c");
    part(() => ell(hx, hy, 5.6, 5.6, PINK), "#4a0c20");
    px(hx - 2, hy - 2, "#ffffff");
    // 手前の小皿
    part(() => ell(132, 140, 19, 6, PALE), "#3c1c0c");
    ell(132, 139, 13, 3.6, "#b8844c");
    part(() => { ell(128, 135, 8, 6, CRUST); ell(139, 137, 6, 5, CRUST); }, "#4a1a04");
    ell(125, 132, 2.4, 1.4, "#ffe8a4");
    if (lift > 8) {
      part(() => {
        for (const [x, y, dx] of [[66, 58, -3], [110, 56, 3], [88, 46, 0]]) line(x, y, x + dx, y - 5, "#ffe45c", 2);
      }, "#b46a14");
    }
    twinkle(f, 20, 68, 50, 6);
    twinkle(f, 40, 26, 66, 5);
    twinkle(f, 2, 104, 26, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return toy_wooden_pretend_bakery_hi;
},
function(){
const deco_japanese_kumiko_coaster_panel_hi = (() => {
  // 麻の葉模様を白木で組んだ和の組子飾り額　12fps・48コマ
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

  const HINOKI = M(["#7a4a2a", "#ac7844", "#d4a468", "#eccb92", "#fae6bc", "#fff8e0"], woodH, 0.4);
  const HINV = M(["#7a4a2a", "#ac7844", "#d4a468", "#eccb92", "#fae6bc", "#fff8e0"], woodV, 0.4);
  const FRAME = M(["#3c1c14", "#66321c", "#905028", "#bc7638", "#e0a058"], woodH, 0.5);
  const paper = (x, y) => (noise(x * 0.6, y * 0.18) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.12 : 0);
  const SAKURA = M(["#8c1c3c", "#b83452", "#dc5870", "#f08494", "#ffb0b4"], paper);
  const PINK = M(["#c87884", "#e8a0a4", "#fac4c0", "#ffdfd8", "#fff2ec"], paper);
  const CX = 82, CY = 82;

  function hexPts(r) {
    const p = [];
    for (let k = 0; k < 6; k++) p.push([CX + Math.cos(k * TAU / 6) * r, CY + Math.sin(k * TAU / 6) * r]);
    return p;
  }
  // 六角形の中心からの距離（辺までが等値）
  function hexDist(x, y) {
    const a = Math.abs(x - CX), b = Math.abs(y - CY);
    return Math.max(b, a * 0.8660254 + b * 0.5) / 0.8660254;
  }

  // 組子の白木片：上下の縁で立体感
  function slat(x0, y0, x1, y1, w) {
    const vertical = Math.abs(y1 - y0) > Math.abs(x1 - x0);
    const m = vertical ? HINV : HINOKI;
    let nx = -(y1 - y0), ny = x1 - x0;
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    if (nx + ny * 1.4 > 0) { nx = -nx; ny = -ny; }
    const h = w / 2;
    area(Math.min(x0, x1) - w, Math.min(y0, y1) - w, Math.max(x0, x1) + w, Math.max(y0, y1) + w, (x, y) => {
      const dx = x1 - x0, dy = y1 - y0;
      let s = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy);
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
      if (ex * ex + ey * ey > h * h) return 0;
      const side = (ex * nx + ey * ny) / h;
      return shade(m, 0.66 + side * 0.28, x, y);
    });
  }

  function panel() {
    // 外枠
    const O = hexPts(72), I = hexPts(63);
    for (let k = 0; k < 6; k++) {
      const j = (k + 1) % 6;
      const lum = [0.36, 0.3, 0.46, 0.74, 0.82, 0.58][k];
      part(() => poly([O[k], O[j], I[j], I[k]], FRAME, lum, 0.16, 1.4), "#22100c");
    }
    // 和紙
    area(CX - 64, CY - 56, CX + 64, CY + 56, (x, y) => {
      const d = hexDist(x, y);
      if (d > 63.5) return 0;
      const t = 0.74 - (x - CX) * 0.0016 - (y - CY) * 0.002 - (d > 59 ? 0.22 : 0);
      return shade(d < 33 ? SAKURA : PINK, d < 33 ? t - 0.34 + (33 - d) * 0.006 : t, x, y);
    });
  }

  function lattice() {
    const R = 63, s = R / 2, h = s * 0.8660254;
    const V = (i, j) => [CX + (i + j / 2) * s, CY + j * h];
    const tris = [];
    const ok = (i, j) => Math.max(Math.abs(i), Math.abs(j), Math.abs(i + j)) <= 2;
    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        if (ok(i, j) && ok(i + 1, j) && ok(i, j + 1)) tris.push([V(i, j), V(i + 1, j), V(i, j + 1)]);
        if (ok(i + 1, j) && ok(i, j + 1) && ok(i + 1, j + 1)) tris.push([V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)]);
      }
    }
    // 麻の葉の細い組み手
    part(() => {
      for (const t of tris) {
        const c = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
        for (const v of t) slat(v[0], v[1], c[0], c[1], 3);
      }
    }, "#7a3440");
    // 地組の太い桟
    part(() => {
      const seen = {};
      for (const t of tris) {
        for (let k = 0; k < 3; k++) {
          const a = t[k], b = t[(k + 1) % 3];
          const id = Math.round(a[0] + b[0]) + ":" + Math.round(a[1] + b[1]);
          if (seen[id]) continue;
          seen[id] = 1;
          slat(a[0], a[1], b[0], b[1], 4.4);
        }
      }
    }, "#6c2c34");
    const I = hexPts(63);
    for (let k = 0; k < 6; k++) slat(I[k][0], I[k][1], I[(k + 1) % 6][0], I[(k + 1) % 6][1], 4.6);
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (ok(i, j)) {
      const p = V(i, j);
      ell(p[0], p[1], 2.4, 2.4, "#eccb92");
      px(p[0] - 1, p[1] - 1, "#fff8e0"); px(p[0] + 1, p[1] + 1, "#ac7844");
    }
    part(() => ell(CX, CY, 5.4, 5.4, HINOKI), "#5c2430");
  }

  // 光を当てる画素と元の色を一度だけ集める
  let lit = null;
  function sweep(f) {
    const gx = 30 + f * 5.2;
    if (gx - 14 > 236) return;
    for (let y = 12; y <= 152; y++) {
      const lo = Math.max(10, Math.ceil(gx - y * 0.62 - 14)), hi = Math.min(154, Math.floor(gx - y * 0.62 + 6));
      for (let x = lo; x <= hi; x++) {
        const c = g[y * S + x];
        if (!c || hexDist(x, y) > 71) continue;
        const d = x + y * 0.62 - gx;
        const k = d >= -5 && d < 2 ? 0.62 : (d >= -11 && d < -9) || (d >= 4) ? 0.34 : d >= -13 && d < 6 ? 0.12 : 0;
        if (k) g[y * S + x] = mix(c, lit, k);
      }
    }
  }

  function scene(f) {
    lit = hex("#fffef4");
    part(() => { panel(); lattice(); }, "#22100c", "panel");
    sweep(f);
    twinkle(f, 30, 118, 34, 8);
    twinkle(f, 4, 33, 104, 7);
    twinkle(f, 18, 82, 82, 6, "#ffc8d8");
    // 舞う桜の花びら
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      const x = (i ? 132 : 26) + Math.sin(u * TAU) * 7, y = 14 + u * 128;
      if (u > 0.02 && u < 0.98 && hexDist(x, y) > 60) part(() => ell(x, y, 4.4, 2.8, SAKURA, u * 9), "#6c1430");
    }
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return deco_japanese_kumiko_coaster_panel_hi;
},
function(){
const mat_raw_gum_arabic_tears_hi = (() => {
  // 水彩絵の具を練る澄んだ琥珀色の樹液粒　12fps・48コマ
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

  const AMB = M(["#5c2004", "#8c3a06", "#bc5c08", "#e08612", "#f8ac24", "#ffd04c", "#ffee98"], flatTex, 1);
  const HONEY = M(["#8a4c08", "#bc7410", "#e49c1c", "#fcc038", "#ffdc68", "#fff0a8", "#fffbe0"], flatTex, 1);
  const DEEP = M(["#420e04", "#6c1e06", "#98380a", "#c05a10", "#e48420", "#fcb240"], flatTex, 1);
  const WOOD = M(["#2c140e", "#4a241a", "#6c3a24", "#945630", "#bc7a44"], woodH, 0.4);
  const KINDS = [AMB, HONEY, DEEP];
  const RIM = ["#4a1804", "#6a3404", "#340a02"];
  const GLOW = [["#ffc83c", "#ffee98"], ["#ffe884", "#fffbe0"], ["#f0901c", "#ffc858"]];

  // [x, y, 半径x, 半径y, 色]
  const LUMPS = [
    [82, 46, 17, 16, 1],
    [63, 62, 18, 17, 0], [101, 61, 18, 17, 2],
    [83, 70, 19, 17, 1],
    [45, 83, 19, 18, 2], [120, 82, 19, 18, 1],
    [66, 89, 20, 18, 0], [101, 90, 20, 18, 0],
    [29, 108, 18, 17, 1], [137, 107, 17, 17, 0],
    [52, 110, 21, 19, 1], [84, 111, 21, 19, 2], [115, 110, 21, 19, 1],
    [68, 128, 17, 13, 0], [100, 129, 18, 13, 0]
  ];

  function lump(x, y, rx, ry, k, seed) {
    const m = KINDS[k];
    part(() => {
      area(x - rx - 3, y - ry - 3, x + rx + 3, y + ry + 3, (i, j) => {
        const a = Math.atan2(j - y, i - x);
        const wob = 1 + (noise(a * 2.3 + seed * 7, seed) - 0.5) * 0.14;
        const u = (i - x) / (rx * wob), v = (j - y) / (ry * wob), d = u * u + v * v;
        if (d > 1) return 0;
        // 透ける粒：右下に光が抜ける
        let t = 0.46 - u * 0.1 - v * 0.14;
        const q = Math.hypot(u - 0.28, v - 0.34);
        if (q < 0.62) t += (0.62 - q) * 0.72;
        if (d > 0.72) t -= (d - 0.72) * 1.1;
        t += (noise(i * 0.17 + seed * 3, j * 0.17) - 0.5) * 0.24;
        return shade(m, t, i, j);
      });
    }, RIM[k]);
    // 内部のひび
    const cx = x + (hash(seed, 1) - 0.5) * rx * 0.6, cy = y + (hash(1, seed) - 0.5) * ry * 0.4;
    path([[cx - rx * 0.4, cy - 2], [cx - rx * 0.1, cy + 2], [cx + rx * 0.2, cy], [cx + rx * 0.42, cy + 4]], GLOW[k][0], 1);
    line(cx - rx * 0.1, cy + 2, cx - rx * 0.16, cy + ry * 0.4, GLOW[k][0], 1);
    ell(x - rx * 0.42, y - ry * 0.46, rx * 0.24, ry * 0.16, "#fffdf0", -0.6);
    rect(x - rx * 0.66, y - ry * 0.16, 2, 2, "#fffdf0");
    px(x - rx * 0.12, y - ry * 0.66, "#fffdf0");
    arc(x, y, rx * 0.72, ry * 0.72, 0.4, 1.35, GLOW[k][1], 2);
    for (let i = 0; i < 4; i++) px(x + (hash(i, seed) - 0.3) * rx, y + (hash(seed, i + 3) - 0.2) * ry, GLOW[k][1]);
  }

  function tray() {
    part(() => ell(82, 134, 72, 16, WOOD), "#140806");
    ell(82, 131, 66, 11.6, M(["#2c140e", "#4a241a", "#6c3a24"], woodH));
    arc(82, 133, 70, 14.4, 0.2, 2.95, "#e0a464", 1);
    arc(82, 135, 68, 14, 0.4, 2.7, "#4a241a", 1);
    // 琥珀色の照り返し
    area(24, 126, 140, 143, (x, y) => Math.pow((x - 86) / 54, 2) + Math.pow((y - 134) / 8, 2) < 1 && (x + y) % 2 === 0 ? hex("#a4601c") : 0);
  }

  function scene(f) {
    part(tray, "#140806", "tray");
    for (let i = 0; i < LUMPS.length; i++) {
      const p = LUMPS[i];
      part(() => lump(p[0], p[1], p[2], p[3], p[4], i + 2), RIM[p[4]], "l" + i);
      // 屈折する光がゆっくり移る
      const t = (f - i * 7 + 96) % 48;
      if (t < 14 && i < 13) {
        const a = 0.3 + t / 14 * 1.1;
        arc(p[0], p[1], p[2] * 0.56, p[3] * 0.56, a - 0.25, a + 0.25, "#fff6c4", 2);
      }
    }
    for (const [x, y, rx, ry, k, s] of [[22, 137, 8, 7, 0, 31], [141, 138, 9, 7, 1, 37]]) part(() => lump(x, y, rx, ry, k, s), RIM[k], "s" + s);
    twinkle(f, 0, 74, 39, 10);
    twinkle(f, 9, 126, 73, 8);
    twinkle(f, 17, 40, 74, 9);
    twinkle(f, 25, 108, 108, 7);
    twinkle(f, 33, 93, 55, 8);
    twinkle(f, 40, 45, 103, 8);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return mat_raw_gum_arabic_tears_hi;
}
]);
