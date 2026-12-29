window.pixelBatch("7611-hi",[
function(){
const swiss_granary_stilt_barn_hi = (() => {
  // 丸い石盤の上に乗るネズミ返し付き穀物倉　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const LOG = M("1c0a06 381608 58260e 7c3a16 a05422 c47832", TX.woodH);
  const SHG = M("2c1410 4c2418 743a22 9c5630 c47c44 e4a864", TX.woodV);
  const STONE = M("34344a 545470 7c7c94 a8a8bc d4d4e0 f4f4fc", TX.stone);
  const POST = M("2c1408 50240c 743a14 9c5820 c47c30", TX.woodV);
  const GRASS = M("10381c 1c5c24 30842c 58ac34 9cd444", TX.grit);
  const POT = M("6c2410 a83c18 d86428 f89450", null, 0.6);
  function ground() {
    ell(82, 146, 68, 7, GRASS);
    for (let i = 0; i < 60; i++) {
      const x = 18 + hash(i, 2) * 128, y = 142 + hash(3, i) * 8;
      line(x, y, x + (hash(i, i) - 0.5) * 3, y - 3 - hash(i, 7) * 3, i % 3 ? "#58ac34" : "#9cd444", 1);
    }
  }
  function stilts() {
    for (const x of [44, 66, 98, 120]) {
      const inner = x === 66 || x === 98, y = inner ? 143 : 147;
      poly([[x - 7, 122], [x + 7, 122], [x + 9, y], [x - 9, y]], POST, inner ? 0.42 : 0.58, -0.6, -0.1);
    }
    for (const x of [44, 66, 98, 120]) {
      ell(x, 121, 14, 5.6, STONE);
      ell(x, 119, 13, 4, M("7c7c94 a8a8bc d4d4e0 f4f4fc", TX.stone));
      rect(x - 6, 109, 13, 8, "#381608"); rect(x - 5, 109, 4, 8, "#7c3a16");
    }
  }
  function cabin() {
    poly([[34, 62], [82, 30], [130, 62], [130, 110], [34, 110]], LOG, 0.3, -0.2, -0.1, 0);
    for (let y = 108; y > 36; y -= 8) {
      const half = y > 62 ? 47 : (y - 30) * 1.5 - 3;
      if (half < 4) continue;
      tube([[82 - half, y - 2], [82 + half, y - 2]], 4.4, 4.4, LOG);
    }
    for (let y = 106; y > 66; y -= 8) for (const x of [32, 132]) {
      ell(x, y, 5.6, 4.2, "#1c0a06"); ell(x, y, 4.4, 3.2, M("7c3a16 b06c2c d89c4c f0c470")); ring(x, y, 2, 1.4, "#7c3a16", 1);
    }
    poly([[68, 72], [96, 72], [96, 112], [68, 112]], LOG, 0.2, -0.2, 0);
    poly([[71, 75], [93, 75], [93, 111], [71, 111]], POST, 0.6, -0.4, -0.2);
    for (const x of [78, 85]) line(x, 76, x, 110, "#50240c", 1);
    for (const y of [82, 103]) { rect(71, y, 16, 3, "#34344a"); rect(71, y, 16, 1, "#a8a8bc"); dot(73, y + 1, 1, "#f4f4fc"); }
    dot(89, 94, 2.2, "#f0c840");
    for (const x of [46, 106]) {
      rect(x - 1, 79, 16, 16, "#c47832"); rect(x + 1, 81, 12, 12, "#1c0a06");
      rect(x + 6, 81, 2, 12, "#a05422"); rect(x + 1, 86, 12, 2, "#a05422");
      rect(x + 2, 82, 3, 3, "#ffd060"); rect(x - 2, 95, 18, 3, "#e4a864");
    }
    ell(82, 52, 7, 7, "#c47832"); ell(82, 52, 5, 5, "#1c0a06"); line(82, 47, 82, 57, "#a05422", 1); line(77, 52, 87, 52, "#a05422", 1);
    rect(32, 109, 101, 5, "#7c3a16"); rect(32, 109, 101, 1, "#e4a864");
  }
  function roof() {
    for (const d of [-1, 1]) {
      const pts = [[82, 14], [82 + d * 66, 56], [82 + d * 66, 70], [82, 29]];
      poly(pts, SHG, d < 0 ? 0.66 : 0.46, -0.1, -0.2, 0.1);
      scan(12, 10, 152, 74, (x, y) => {
        if (!inside(pts, x, y)) return 0;
        const run = Math.abs(x - 82), drop = y - (14 + run * 0.636);
        const row = Math.floor(drop / 5), col = ((run + (row & 1) * 4) % 8 + 8) % 8;
        let t = (d < 0 ? 0.66 : 0.46) + (hash(Math.floor((run + (row & 1) * 4) / 8), row + d * 9) - 0.5) * 0.3;
        const k = drop - row * 5;
        if (k > 3.8 || col < 1) t -= 0.36; else if (k < 1) t += 0.14;
        return shade(SHG, t, x, y);
      });
      tube([[82, 13], [82 + d * 67, 56]], 3, 3, LOG);
    }
    dot(82, 14, 3.6, SHG);
  }
  function pot(x, sw, c) {
    D(() => {
      const px0 = x + sw, y = 87;
      line(x, 68, px0 - 5, y - 2, "#a8a8bc", 1); line(x, 68, px0 + 5, y - 2, "#a8a8bc", 1);
      poly([[px0 - 8, y - 2], [px0 + 8, y - 2], [px0 + 5, y + 9], [px0 - 5, y + 9]], POT, 0.6, -0.7, -0.1);
      rect(px0 - 9, y - 3, 19, 3, "#f89450");
      for (let i = 0; i < 6; i++) {
        const gx = px0 - 8 + i * 3.2, gy = y - 6 - (i % 2) * 4;
        ell(gx + 1, gy + 2, 3, 1.8, GRASS, i - 2.5);
        for (let k = 0; k < 5; k++) dot(gx + Math.cos(k * 1.26) * 2, gy - 2 + Math.sin(k * 1.26) * 2, 1.4, c);
        px(gx, gy - 2, "#fff080");
      }
    });
  }
  function scene(f, a) {
    P("ground", ground);
    P("stilts", stilts);
    P("cabin", cabin);
    P("roof", roof);
    pot(25, Math.round(Math.sin(a) * 2.6), "#f4485c");
    pot(139, Math.round(Math.sin(a + 1.3) * 2.6), "#f878c0");
    for (let k = 0; k < 2; k++) {
      const p = (f / 48 + k / 2) % 1, x = 16 + p * 26 + k * 100, y = 100 + p * 40 + Math.sin(p * TAU * 2) * 4;
      if (p < 0.85) { fx(x, y, "#f878c0"); fx(x + 1, y, "#ffc0e0"); fx(x, y + 1, "#c04c8c"); }
    }
    twk(f, 18, 50, 84, "#ffd060");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return swiss_granary_stilt_barn_hi;
},
function(){
const nautilus_shell_buckler_hi = (() => {
  // 螺旋の貝殻に金縁を施した海賊のオウムガイ盾　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const BRASS = M("3c2004 6c4008 a0700c d4a420 f4d040 fff6a0", TX.brushH, 1);
  const IVORY = M("7c5c4c ac8c74 d4b89c ecdcc0 fcf4dc ffffff", TX.soft, 1);
  const BROWN = M("2c0c08 581c0c 883410 b45418 d87c28 f0a850", TX.soft, 1);
  const PEARL = ["#e8fcff", "#c8f0ff", "#e8d8ff", "#ffe0f0", "#ffffff"];
  const CX = 82, CY = 82, OX = 90, OY = 88;
  function spiral(x, y) {
    const dx = x - OX, dy = y - OY, r = Math.hypot(dx, dy) + 0.001;
    const th = Math.atan2(dy, dx);
    const turn = Math.log(r / 6) / Math.log(2.6) - th / TAU;
    return { r, th, turn, k: turn - Math.floor(turn) };
  }
  function shield() {
    ell(CX, CY, 70, 70, BRASS);
    ell(CX, CY, 62, 62, M("241004 3c2004 6c4008 a0700c"));
    scan(20, 20, 144, 144, (x, y) => {
      const d = Math.hypot(x - CX, y - CY) / 59;
      if (d > 1) return 0;
      const s = spiral(x, y);
      const nx = (x - CX) / 66, ny = (y - CY) / 66, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let t = 0.1 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.68 * nz);
      t += Math.sin(Math.PI * s.k) * 0.2 - 0.1;
      if (s.k < 0.07) t -= 0.42; else if (s.k < 0.13) t += 0.2;
      const flame = Math.sin(s.th * 9 + s.k * 7 + noise(x * 0.09, y * 0.09) * 5);
      const stripe = flame > 0.34 && s.k > 0.34 && s.r > 9;
      if (!stripe && ((s.k * 9) % 1) < 0.12) t -= 0.05;
      return shade(stripe ? BROWN : IVORY, t, x, y);
    });
    ell(OX, OY, 6, 6, BROWN);
    ring(OX, OY, 3, 3, "#2c0c08", 1, 0, Math.PI * 1.5);
    ring(CX, CY, 60.5, 60.5, "#3c2004", 2);
    ring(CX, CY, 68, 68, "#fff6a0", 1, Math.PI * 0.95, Math.PI * 1.6);
    ring(CX, CY, 64, 64, "#6c4008", 1);
    for (let i = 0; i < 10; i++) {
      const t = i * TAU / 10 + 0.31, x = CX + Math.cos(t) * 65.4, y = CY + Math.sin(t) * 65.4;
      dot(x + 1, y + 1, 3.6, "#3c2004"); dot(x, y, 3.2, BRASS); dot(x - 1, y - 1, 0.8, "#ffffff");
    }
  }
  let list = null;
  function scene(f, a) {
    P("shield", shield);
    if (!list) {
      list = [];
      for (let y = 24; y < 141; y++) for (let x = 24; x < 141; x++) {
        if (Math.hypot(x - CX, y - CY) > 58) continue;
        const s = spiral(x, y);
        if (s.k < 0.07) continue;
        const v = Math.log(s.r / 6) / Math.log(2.6) + (s.k - 0.5) * 0.12;
        list.push(y * N + x, clamp(v / 2.6, 0, 1), Math.abs(s.k - 0.3));
      }
    }
    const pos = (f / 48) * 1.5 - 0.2;
    for (let i = 0; i < list.length; i += 3) {
      const d = Math.abs(list[i + 1] - pos);
      if (d > 0.1) continue;
      const j = list[i], x = j % N, y = (j / N) | 0;
      const strength = (1 - d / 0.1) * (1 - list[i + 2] * 1.3);
      if (strength > (BAYER[(y & 3) * 4 + (x & 3)] + 1) / 17) g[j] = C(PEARL[((x + y) >> 3) % 4 + (strength > 0.8 ? 1 : 0)]);
    }
    const t = a, gx = CX + Math.cos(t) * 66, gy = CY + Math.sin(t) * 66;
    spark(Math.round(gx), Math.round(gy), 3, "#fff080");
    twk(f, 12, 62, 50, "#c0e8ff");
    twk(f, 32, 108, 104, "#ffd0f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return nautilus_shell_buckler_hi;
},
function(){
const blue_quandong_fruit_hi = (() => {
  // 鮮やかな瑠璃色に輝く熱帯の青い実の枝　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const BARK = M("24120a 442412 66391c 8a552c ac7640 c89858", TX.woodH);
  const LEAF = M("05241a 0a3c24 12582c 1f7634 36943c 66b84c", TX.soft, 0.6);
  const LEAF2 = M("0a3020 145030 227038 3c9440 64b848 a0dc68", TX.soft, 0.6);
  const BLUE = M("070a40 0c1670 1228a8 1c48d8 2c74f4 58a8ff a8dcff", TX.soft, 1.4);
  function leaf(x, y, len, wid, ang, bend, m) {
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(x - len - 10, y - len - 10, x + len + 10, y + len + 10, (i, j) => {
      const u = ((i - x) * c + (j - y) * s) / len;
      if (u < 0 || u > 1) return 0;
      const v = (-(i - x) * s + (j - y) * c - bend * Math.sin(u * Math.PI)) / wid;
      const half = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.9);
      if (Math.abs(v) > half) return 0;
      let t = 0.5 - v * 0.2 * (c >= 0 ? 1 : -1) - (s - 0.5) * 0.08 + (0.5 - u) * 0.12;
      if (Math.abs(v) < 0.09 && u < 0.9) t += 0.3;
      else if (((u * 8 - Math.abs(v) * 2.6) % 1 + 1) % 1 < 0.14 && Math.abs(v) < half * 0.8) t += 0.13;
      if (Math.abs(v) > half - 0.16) t -= 0.1;
      return shade(m, t, i, j);
    });
  }
  function branch() {
    tube(spline([[14, 48], [44, 38], [82, 42], [118, 32], [150, 38]], 8), 5.6, 3.2, BARK);
    for (const q of [[44, 38, 38, 25], [118, 32, 126, 19], [82, 42, 86, 28]]) cap(q[0], q[1], q[2], q[3], 3, 1.8, BARK);
    for (let i = 0; i < 18; i++) { const x = 18 + i * 7.3; dot(x, 40 - Math.sin(x * 0.04) * 3 + (hash(i, 3) - 0.5) * 4, 0.9, "#c89858"); }
  }
  function foliage(list) {
    list.forEach(q => P("leaf" + q[0] + "_" + q[4], () => leaf(q[0], q[1], q[2], q[3], q[4], q[5], q[6])));
  }
  const BACKL = [[46, 38, 62, 11, 2.02, 6, LEAF], [118, 32, 66, 11, 1.16, -7, LEAF], [84, 42, 52, 10, 1.62, 4, LEAF]];
  const TOPL = [[38, 26, 30, 8, 3.55, 3, LEAF2], [40, 26, 32, 8, -0.5, -4, LEAF2], [126, 20, 27, 7, -0.05, 3, LEAF2], [86, 29, 30, 8, -0.75, 4, LEAF2], [138, 38, 30, 8, 1.9, -5, LEAF2], [24, 46, 42, 9, 1.8, -5, LEAF2]];
  function berry(x, y, r) {
    scan(x - r, y - r, x + r, y + r, (i, j) => {
      const u = (i - x) / r, v = (j - y) / (r * 1.02), d = u * u + v * v;
      if (d > 1) return 0;
      const z = Math.sqrt(1 - d);
      let t = 0.06 + 0.72 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
      if (d > 0.62 && u * 0.6 + v * 0.8 > 0.4) t += 0.26;
      t += (hash(i, j) - 0.5) * 0.04;
      return shade(BLUE, t, i, j);
    });
    ell(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.16, "#f0fbff", -0.7);
    dot(x - r * 0.05, y - r * 0.62, 1.3, "#a8dcff");
    dot(x + r * 0.45, y + r * 0.5, 1.4, "#58a8ff");
    ell(x + r * 0.08, y + r * 0.86, 3, 1.6, "#0c1670");
  }
  function scene(f, a) {
    foliage(BACKL);
    P("br", branch);
    const list = [[44, 38, 42, 100, 21, 0], [118, 33, 122, 106, 20, 1.9], [84, 42, 82, 126, 23, 3.6]];
    for (let k = 0; k < 3; k++) {
      const q = list[k], dx = Math.round(Math.sin(a + q[5]) * 3.2), dy = Math.round(Math.cos(a * 2 + q[5]) * 0.8);
      D(() => {
        const bx = q[2] + dx, by = q[3] + dy;
        curve([[q[0], q[1]], [(q[0] + bx) / 2 - 2, (q[1] + by - q[4]) / 2], [bx, by - q[4] + 1]], "#2c6428", 3);
        curve([[q[0] - 1, q[1]], [(q[0] + bx) / 2 - 3, (q[1] + by - q[4]) / 2], [bx - 1, by - q[4]]], "#8cc04c", 1);
      });
      P("b" + k, () => berry(q[2], q[3], q[4]), dx, dy);
      const gp = Math.round(Math.sin(a + k * 2) * 4);
      for (let i = 0; i < 4; i++) fx(q[2] + dx - q[4] * 0.55 + gp + i * 0.6, q[3] + dy - i * 2 + 2, "#c8ecff");
    }
    foliage(TOPL);
    twk(f, 6, 34, 90, "#90d0ff");
    twk(f, 22, 114, 96, "#90d0ff");
    twk(f, 36, 73, 114, "#90d0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return blue_quandong_fruit_hi;
},
function(){
const luthier_peg_shaver_hi = (() => {
  // 楽器の糸巻きを削り整える真鍮のペグ削り　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const BRASS = M("3c2004 6c4408 a07410 d4a824 f4d048 fff6a8", TX.brushH, 1);
  const EBONY = M("0a060c 180e18 2c1a24 482c34 6c4648", TX.woodH, 0.8);
  const STL = M("40465c 70788e a4aec4 d4dcec ffffff", TX.brushH, 1);
  const SHAV = M("8c5418 c08030 e4ac54 fcd488 fff0c4", TX.woodV);
  const ROSE = M("2c0c0c 4c1814 702820 944030 b86044", TX.woodH, 1);
  function block() {
    poly([[20, 58], [46, 34], [142, 34], [116, 58]], EBONY, 0.72, -0.25, -0.2, 0.18);
    poly([[116, 58], [142, 34], [142, 102], [116, 130]], EBONY, 0.34, -0.2, -0.2);
    poly([[20, 58], [116, 58], [116, 130], [20, 130]], EBONY, 0.55, -0.3, -0.3, 0.2);
    for (const x of [20, 104]) {
      poly([[x, 58], [x + 12, 58], [x + 12, 130], [x, 130]], BRASS, 0.56, -0.2, -0.35);
      poly([[x, 58], [x + 26, 34], [x + 38, 34], [x + 12, 58]], BRASS, 0.76);
      for (const y of [65, 122]) { dot(x + 6, y, 3, BRASS); line(x + 4, y + 2, x + 8, y - 2, "#3c2004", 1); }
    }
    poly([[116, 58], [142, 34], [142, 39], [116, 64]], BRASS, 0.45);
    poly([[116, 122], [142, 95], [142, 102], [116, 130]], BRASS, 0.3);
    poly([[50, 52], [65, 39], [112, 39], [98, 52]], STL, 0.66, -0.4, -0.3, 0.2);
    line(57, 49, 103, 49, "#ffffff", 1); line(56, 50, 101, 50, "#40465c", 1);
    for (const q of [[67, 44], [97, 44]]) { ell(q[0], q[1], 4, 2.6, BRASS); line(q[0] - 2, q[1], q[0] + 2, q[1], "#3c2004", 1); }
    ell(68, 94, 29, 29, BRASS);
    ring(68, 94, 25, 25, "#3c2004", 1);
    ell(68, 94, 23, 23, M("6c4408 a07410 d4a824 f4d048"));
    scan(47, 73, 89, 115, (x, y) => {
      const d = Math.hypot(x - 68, y - 94) / 20;
      if (d > 1) return 0;
      const dir = ((x - 68) * 0.5 + (y - 94) * 0.6) / 20;
      let t = d * 0.52 + dir * 0.34;
      if (((d * 6) % 1) < 0.2) t -= 0.14;
      return shade(BRASS, t, x, y);
    });
    ell(71, 97, 7, 7, "#140804");
    poly([[64, 92], [68, 75], [72, 76], [70, 93]], STL, 0.7);
    ring(68, 94, 27, 27, "#fff6a8", 1, Math.PI * 0.9, Math.PI * 1.55);
    for (let k = 0; k < 4; k++) { const t = k * TAU / 4 + 0.78; dot(68 + Math.cos(t) * 33.5, 94 + Math.sin(t) * 33.5, 2.2, BRASS); }
  }
  function peg() {
    tube([[44, 146], [110, 138]], 3.8, 6, ROSE);
    tube([[108, 138], [116, 137]], 8, 8, BRASS);
    tube([[118, 137], [126, 136]], 4.6, 4.6, ROSE);
    ell(137, 134, 13, 11, ROSE, -0.12);
    ell(137, 134, 3.6, 3.2, BRASS); dot(136, 133, 1, "#ffffff");
    ring(137, 134, 9, 7, "#2c0c0c", 1, 0, Math.PI);
  }
  function chips() {
    for (const q of [[20, 142, 1], [31, 148, -1], [142, 150, 1]]) {
      ring(q[0], q[1], 5, 3.4, "#c08030", 2, 0, Math.PI * 1.6);
      ring(q[0] + q[2], q[1] - 1, 2.4, 1.8, "#fcd488", 1);
    }
  }
  function curl(x, y, R, rot, stretch) {
    D(() => {
      const n = 46;
      let prev = null;
      for (let i = 0; i <= n; i++) {
        const u = i / n, t = rot + u * TAU * 1.75;
        const r = R * (1 - u * 0.62);
        const p = [x + Math.cos(t) * r + u * stretch, y + Math.sin(t) * r * 0.78 - u * stretch * 0.4];
        if (prev) {
          cap(prev[0], prev[1], p[0], p[1], 3.2 - u * 1.4, 3.2 - u * 1.4, SHAV);
        }
        prev = p;
      }
    });
  }
  function scene(f, a) {
    P("block", block);
    P("peg", peg);
    P("chips", chips);
    const p = f / 48;
    const x = 68 - 47 * smooth(p * 1.2) + Math.sin(p * TAU * 2) * 4;
    const y = 90 - 66 * Math.sin(p * Math.PI * 0.62);
    const grow = p < 0.16 ? 0.35 + p * 4 : p > 0.86 ? 1 - (p - 0.86) * 5.6 : 1;
    curl(x, y, 12 * grow, p * TAU * 2, 7 * grow);
    const p2 = (p + 0.5) % 1;
    if (p2 < 0.4) for (let k = 0; k < 3; k++) {
      const cx = 70 - p2 * 90 + k * 8, cy = 90 - p2 * 110 + k * k * 4 + p2 * p2 * 80;
      fx(cx, cy, "#fcd488"); fx(cx + 1, cy, "#e4ac54"); fx(cx, cy + 1, "#c08030");
    }
    twk(f, 8, 31, 61, "#ffe060");
    twk(f, 24, 104, 41, "#c0e0ff");
    twk(f, 38, 84, 80, "#ffe060");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return luthier_peg_shaver_hi;
},
function(){
const public_shoe_shine_stand_hi = (() => {
  // 銅の足置きが二つ並ぶ駅前の靴磨き台　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const WOOD = M("2c0e06 501c0a 7c3012 a84a1a d06c28 f09c48", TX.woodH, 0.8);
  const WOODV = M("2c0e06 501c0a 7c3012 a84a1a d06c28 f09c48", TX.woodV, 0.8);
  const PLANK = M("3c1c0c 643014 8c4a1e b46c2c d89444 f0bc6c", TX.woodH);
  const BRASS = M("4c2c04 805408 b88814 e8bc30 fce060 fffcc8", TX.soft, 1.4);
  const RED = M("380610 640c1c 941828 c02c38 e45050 ff8c80", TX.cloth, 0.6);
  const BLK = M("08080e 16161f 2a2a3a 48485c 74748c", null, 1);
  const CLOTH = M("8c8ca8 b8bcd0 e0e4f0 ffffff", TX.cloth);
  function chair() {
    for (const x of [26, 86]) tube([[x, 92], [x, 132]], 4.2, 3.6, WOODV);
    for (const x of [26, 86]) { ell(x, 108, 5.6, 4, WOODV); ell(x, 126, 5, 3, WOODV); }
    cap(28, 120, 84, 120, 2.6, 2.6, WOOD);
    poly([[28, 24], [34, 16], [46, 12], [66, 12], [78, 16], [84, 24], [84, 80], [28, 80]], WOOD, 0.6, -0.35, -0.25);
    poly([[36, 27], [44, 22], [68, 22], [76, 27], [76, 71], [36, 71]], RED, 0.6, -0.35, -0.4, -0.2);
    for (let y = 34; y < 66; y += 13) for (let x = 45; x < 72; x += 11) {
      const ox = ((y - 34) / 13) & 1 ? 5 : 0;
      line(x + ox - 4, y - 5, x + ox + 4, y + 5, "#640c1c", 1); line(x + ox + 4, y - 5, x + ox - 4, y + 5, "#640c1c", 1);
      dot(x + ox, y, 1.8, BRASS);
    }
    for (const x of [27, 85]) { tube([[x, 17], [x, 94]], 4.6, 4.6, WOODV); ell(x, 14, 5, 5, BRASS); }
    poly([[21, 84], [91, 84], [91, 95], [21, 95]], WOOD, 0.55, -0.3, -0.4);
    poly([[25, 78], [87, 78], [89, 85], [23, 85]], RED, 0.7, -0.4, -0.3);
    for (const x of [18, 90]) {
      tube([[x + 4, 64], [x + 4, 84]], 3, 3, WOODV);
      poly([[x - 4, 59], [x + 12, 59], [x + 12, 66], [x - 4, 66]], WOOD, 0.72, -0.3, -0.5);
    }
    rect(30, 90, 52, 1, "#f09c48");
  }
  function platform() {
    poly([[14, 130], [150, 130], [153, 137], [11, 137]], PLANK, 0.75, -0.25, -0.2);
    poly([[11, 137], [153, 137], [153, 149], [11, 149]], PLANK, 0.5, -0.35, -0.2);
    for (let x = 36; x < 150; x += 28) { line(x, 139, x, 147, "#3c1c0c", 1); line(x + 1, 139, x + 1, 147, "#d89444", 1); }
    for (const x of [16, 148]) for (const y of [141, 145]) dot(x, y, 1.6, BRASS);
  }
  function rest(x, y) {
    cap(x + 4, y + 8, x + 4, 131, 3.6, 3.6, BRASS);
    ell(x + 4, 132, 10, 3.6, BRASS);
    ell(x + 4, y + 18, 5, 3, BRASS);
    const sole = spline([[x - 11, y + 2], [x - 7, y - 4], [x + 2, y - 3], [x + 8, y], [x + 17, y - 4], [x + 22, y], [x + 20, y + 7], [x + 10, y + 7], [x + 1, y + 9], [x - 8, y + 8], [x - 11, y + 2]], 5);
    poly(sole, BRASS, 0.62, -0.45, -0.55, 0.25);
    curve([[x - 6, y + 1], [x + 2, y + 2], [x + 8, y + 3], [x + 17, y]], "#805408", 1);
    for (let i = 0; i < 4; i++) dot(x - 5 + i * 3.4, y - 0.5, 0.7, "#805408");
  }
  function tools() {
    lathe(140, [[96, 4], [100, 7], [102, 7]], WOODV);
    poly([[124, 112], [153, 112], [151, 130], [126, 130]], WOOD, 0.55, -0.5, -0.2);
    rect(125, 116, 27, 2, "#e8bc30");
    ell(132, 108, 8, 5, BLK); ell(132, 106, 8, 3.6, M("40465c 70788e a4aec4 d4dcec")); ell(132, 106, 4, 1.8, "#40465c");
    poly([[138, 92], [155, 92], [153, 99], [140, 99]], WOOD, 0.7, -0.4, -0.4);
    for (let x = 140; x < 154; x += 2) line(x, 99, x + (x - 147) * 0.12, 111, x & 2 ? "#16161f" : "#48485c", 2);
  }
  function scene(f, a) {
    P("chair", chair);
    P("platform", platform);
    P("tools", tools, -4, 0);
    P("r1", () => rest(62, 110));
    P("r2", () => rest(101, 106));
    D(() => {
      const sw = Math.round(Math.sin(a) * 3);
      curve([[21, 63], [18 + sw * 0.3, 74], [17 + sw, 92]], "#e0e4f0", 6);
      poly([[13 + sw, 90], [22 + sw, 89], [24 + sw * 1.4, 112], [12 + sw * 1.4, 110]], CLOTH, 0.62, -0.5, -0.1);
      line(13 + sw * 1.3, 104, 23 + sw * 1.3, 106, "#c02c38", 2);
    });
    const pos = (f % 24) * 3 - 16;
    for (const q of [[62, 110], [101, 106]]) {
      for (let j = -5; j <= 9; j++) {
        const x = Math.round(q[0] - 11 + pos - j * 0.6), y = q[1] + j;
        for (let k = 0; k < 3; k++) {
          if (y < 4 || x + k < 4 || x + k > 158) continue;
          const i = y * N + x + k, c = g[i];
          if (c && (c & 255) > 150 && x + k > q[0] - 12 && x + k < q[0] + 23) g[i] = C(k === 1 ? "#ffffff" : "#fffcc8");
        }
      }
    }
    twk(f, 10, 54, 107, "#ffe060");
    twk(f, 26, 120, 103, "#ffe060");
    twk(f, 40, 85, 12, "#ffe060");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return public_shoe_shine_stand_hi;
},
function(){
const stalactite_curtain_drape_hi = (() => {
  // カーテンのように波打つ鍾乳石のドレープ岩壁　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const IVORY = M("4c3430 785444 a47c5c c8a478 e4c89c f8e4c0 fff8e4", TX.soft, 0.6);
  const AMBER = M("3c1808 68300c 944c10 c07018 e4982c fcc050 ffe090", TX.soft, 0.8);
  const ROCK = M("1c1418 322428 4c3838 6c5248 8c7060 b09478", TX.stone);
  const WATER = M("0c2c5c 165c90 2894bc 58c8e0 b4f0fc", null, 1);
  const hem = x => {
    const tip = 26 * Math.exp(-Math.pow((x - 92) / 13, 2)) + 14 * Math.exp(-Math.pow((x - 46) / 11, 2)) + 9 * Math.exp(-Math.pow((x - 126) / 9, 2));
    return 92 + tip + Math.sin(x * 0.21) * 6 + Math.sin(x * 0.55) * 2.4;
  };
  function drape() {
    scan(18, 30, 146, 134, (x, y) => {
      const wx = x + Math.sin(y * 0.065) * 7 + Math.sin(y * 0.17 + 1) * 2.4;
      const inner = clamp((y - 30) / 26, 0, 1);
      const left = 28 - 6 * Math.sin((y - 30) * 0.045), right = 136 + 6 * Math.sin((y - 30) * 0.06);
      if (x < left || x > right || y > hem(wx) * inner + hem(x) * (1 - inner)) return 0;
      const ph = wx * 0.27 + Math.sin(wx * 0.09) * 1.6;
      const fold = Math.sin(ph), slope = Math.cos(ph);
      let t = 0.56 + slope * 0.24 + fold * 0.1 - (x - 82) / 260;
      if (y < 42) t -= (42 - y) * 0.022;
      const edge = hem(x) - y;
      if (edge < 5) t += edge < 2 ? -0.18 : 0.2;
      if (x < left + 2) t += 0.15;
      if (x > right - 3) t -= 0.18;
      const band = y + fold * 5 + noise(x * 0.07, y * 0.07) * 8;
      const b = ((band % 26) + 26) % 26;
      const amber = b < 7 || (b > 12 && b < 14.4) || edge < 11 && edge >= 5;
      t += speck(x, y, 0.08);
      return shade(amber ? AMBER : IVORY, t, x, y);
    });
  }
  function ceiling() {
    const p = [[15, 14], [32, 9], [52, 14], [76, 8], [104, 13], [128, 9], [148, 16], [146, 32], [132, 37], [118, 31], [96, 39], [70, 32], [48, 40], [28, 33], [17, 35]];
    poly(p, ROCK, 0.55, -0.3, -0.45, 0.22);
    for (let i = 0; i < 14; i++) {
      const x = 22 + i * 9, y = 15 + hash(i, 3) * 13;
      path([[x, y], [x + 5, y + 3 + hash(i, 4) * 3], [x + 8, y + 2]], "#1c1418", 1);
      line(x + 1, y - 1, x + 5, y + 2, "#b09478", 1);
    }
    for (const q of [[20, 33, 48], [140, 34, 54], [58, 35, 46]]) tube([[q[0], q[1] - 3], [q[0] + 1, q[2]]], 5.4, 1, IVORY);
  }
  function floor() {
    poly([[20, 147], [30, 141], [52, 143], [62, 139], [126, 140], [138, 134], [144, 143], [148, 148], [138, 152], [28, 152]], ROCK, 0.56, -0.3, -0.4, 0.2);
    tube([[36, 143], [36, 128]], 7, 2, IVORY);
    ell(36, 143, 10, 3.4, AMBER);
    tube([[134, 138], [135, 126]], 5, 1.4, IVORY);
    ell(94, 147, 30, 6, M("1c1418 322428 4c3838"));
  }
  function scene(f, a) {
    P("floor", floor);
    D(() => scan(68, 142, 120, 152, (x, y) => {
      const u = (x - 94) / 26, v = (y - 147) / 4.2, d = Math.hypot(u, v);
      if (d > 1) return 0;
      let t = 0.45 - v * 0.2 - u * 0.15;
      if (f >= 27) t += Math.sin(d * 16 - (f - 27) * 0.9) * 0.3 * clamp(1 - (f - 27) / 21, 0, 1);
      else t += Math.sin(d * 8 - a) * 0.08;
      return shade(WATER, t, x, y);
    }), "");
    P("drape", drape);
    P("ceil", ceiling);
    const tx = 92, ty = Math.round(hem(tx)) - 1;
    D(() => {
      if (f < 16) {
        const r = 1.6 + f * 0.22;
        ell(tx, ty + r, r, r * 1.2, WATER);
        px(tx - 1, ty + r - 1, "#ffffff");
      } else if (f < 27) {
        const u = (f - 16) / 11, y = ty + 6 + u * u * (141 - ty - 6);
        ell(tx, y, 3.4, 5, WATER);
        tube([[tx, y - 9], [tx, y - 3]], 0.6, 2.2, WATER);
        px(tx - 1, y - 1, "#ffffff"); px(tx - 1, y, "#ffffff");
      }
    });
    if (f >= 27 && f < 36) {
      const t = f - 27;
      for (const d of [-1, -0.4, 0.5, 1]) {
        const x = tx + d * t * 2.6, y = 144 - Math.sin(t / 9 * Math.PI) * (16 - Math.abs(d) * 6);
        fx(x, y, "#e8fcff"); fx(x + 1, y, "#58c8e0"); fx(x, y + 1, "#2894bc");
      }
    }
    for (let k = 0; k < 2; k++) {
      const p = (f / 48 + k / 2) % 1, x = 46 + k * 80;
      if (p < 0.6) { const y = hem(x) + p * p * 90; if (y < 137) { fx(x, y, "#b4f0fc"); fx(x, y + 1, "#2894bc"); } }
    }
    twk(f, 4, tx - 3, ty + 1, "#a0e8ff");
    twk(f, 20, 52, 60, "#ffe8a0");
    twk(f, 36, 118, 78, "#ffe8a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return stalactite_curtain_drape_hi;
},
function(){
const bg_wind_turbine_meadow_hi = (() => {
  // 緑の丘で白い風車が回る爽やかな風力原　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const SKY = M("2464c4 3884dc 54a4ec 78c0f4 a4d8fc d0ecff");
  const FAR = M("2c7858 3c9860 58b468 7ccc78");
  const MID = M("24702c 389430 58b038 84cc40 b4e454", TX.grit);
  const NEAR = M("105420 1c7428 2c9430 50b438 8cd444", TX.grit);
  const TOWER = M("7c84a4 a8b0cc d0d8ec f0f4ff ffffff", null, 1);
  const FRAME = M("4c2c10 7c4c1c ac7430 d8a048 f8cc70", TX.woodH, 1);
  const inFrame = (x, y) => x >= 16 && x <= 148 && y >= 20 && y <= 144;
  function cloudShape(x, y) {
    return Math.max(1 - ((x * x) / 196 + ((y - 1) * (y - 1)) / 30), 1 - (((x + 3) * (x + 3) + (y + 3) * (y + 3)) / 46), 1 - (((x - 6) * (x - 6) + (y + 1) * (y + 1)) / 34));
  }
  function sky() {
    area(16, 20, 148, 128, SKY, (x, y) => 0.08 + (y - 20) / 118);
    ell(128, 40, 13, 13, "#fff4a0"); ell(128, 40, 10, 10, M("f8b820 fcd838 fff070 fffcd0"));
  }
  function hills() {
    scan(16, 82, 148, 144, (x, y) => {
      const far = 98 + Math.sin(x * 0.047 + 0.4) * 9 + Math.sin(x * 0.11) * 2;
      if (y < far) return 0;
      const mid = 114 + Math.sin(x * 0.038 + 2.6) * 9;
      if (y < mid) return shade(FAR, 0.78 - (y - far) * 0.02, x, y);
      const near = 130 + Math.sin(x * 0.05 - 0.5) * 6;
      if (y < near) return shade(MID, y < mid + 2 ? 0.95 : 0.68 - (y - mid) * 0.016 - (x - 82) / 500, x, y);
      return shade(NEAR, y < near + 2 ? 0.9 : 0.6 - (y - near) * 0.024, x, y);
    });
    curve([[88, 144], [96, 134], [78, 124], [86, 114], [82, 108]], "#e8cc88", 5);
    curve([[87, 144], [95, 134], [77, 124], [85, 114]], "#fce8b0", 2);
  }
  function tower(x, base, hub, w) {
    scan(x - w - 1, hub, x + w + 1, base, (i, j) => {
      const half = w * (0.38 + 0.62 * (j - hub) / (base - hub)), u = (i - x) / half;
      if (Math.abs(u) > 1) return 0;
      return shade(TOWER, 0.66 - u * 0.4, i, j);
    });
    ell(x, base, w + 2, 2.4, "#a8b0cc");
  }
  function rotor(x, y, len, ang) {
    D(() => {
      for (let k = 0; k < 3; k++) {
        const t = ang + k * TAU / 3, c = Math.cos(t), s = Math.sin(t);
        poly([[x - s * 2, y + c * 2], [x + c * len * 0.3 - s * 5, y + s * len * 0.3 + c * 5], [x + c * len, y + s * len], [x + c * len * 0.25 + s * 1.6, y + s * len * 0.25 - c * 1.6]], TOWER, 0.74, -0.2, -0.3, 0.2);
        line(x + c * len * 0.72, y + s * len * 0.72, x + c * len * 0.86, y + s * len * 0.86, "#f0504c", 2);
      }
      dot(x, y, 4, TOWER); dot(x, y, 1.6, "#586080");
    }, "#44548c");
  }
  function frame() {
    for (const q of [[10, 14, 154, 20], [10, 144, 154, 151]]) poly([[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]], FRAME, 0.62, -0.3, -0.4);
    for (const x of [10, 148]) poly([[x, 20], [x + 6, 20], [x + 6, 144], [x, 144]], M("4c2c10 7c4c1c ac7430 d8a048 f8cc70", TX.woodV, 1), 0.6, -0.4, -0.2);
    for (const x of [13, 151]) for (const y of [17, 147]) { dot(x, y, 2.6, FRAME); px(x - 1, y - 1, "#fff0b0"); }
  }
  function scene(f, a) {
    P("sky", sky, 0, 0, "");
    D(() => {
      for (const q of [[0, 38, 1], [70, 56, 0.8], [110, 30, 0.6]]) {
        const cx = 2 + ((q[0] + f * 164 / 48) % 164);
        scan(cx - 16, q[1] - 11, cx + 16, q[1] + 8, (x, y) => {
          const dx = (x - cx) / q[2], dy = (y - q[1]) / q[2];
          if (!inFrame(x, y) || cloudShape(dx, dy) <= 0 || dy > 4) return 0;
          return C(dy > 1.6 ? "#c4dcfc" : cloudShape(dx, dy + 2.4) <= 0 ? "#ffffff" : "#f0f8ff");
        });
      }
    }, "");
    P("hills", hills, 0, 0, "#1c5c48");
    P("t2", () => tower(110, 110, 66, 4.4), 0, 0, "#44548c");
    P("t3", () => tower(136, 118, 84, 3.6), 0, 0, "#44548c");
    P("t1", () => tower(52, 122, 58, 6), 0, 0, "#44548c");
    rotor(110, 66, 30, a / 3 + 0.5);
    rotor(136, 84, 11, a / 3 + 1.4);
    rotor(52, 58, 35, a / 3 - 0.25);
    D(() => {
      for (let i = 0; i < 34; i++) {
        const x = 20 + hash(i, 5) * 124, y = 130 + hash(6, i) * 13;
        const sw = Math.sin(a + x * 0.07) * 2.2;
        line(x, y, x + sw, y - 5, i & 1 ? "#8cd444" : "#c4f060", 1);
        if (i % 3 === 0) { dot(x + sw, y - 6, 1.8, i % 9 === 0 ? "#ffffff" : i % 9 === 3 ? "#f878a8" : "#ffe048"); px(x + sw, y - 6, "#f08020"); }
      }
    }, "");
    for (let k = 0; k < 2; k++) {
      const x = 22 + ((f + k * 6) * 120 / 48) % 118, y = 30 + k * 5 + Math.sin(a * 2 + k) * 3, w = Math.round(Math.sin(a * 4 + k * 2) * 2);
      for (let i = 0; i < 4; i++) { fx(x - i, y - w * i / 3, "#34406c"); fx(x + i, y - w * i / 3, "#34406c"); }
    }
    P("frame", frame);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bg_wind_turbine_meadow_hi;
},
function(){
const mon_stained_glass_fish_hi = (() => {
  // 教会の色ガラス鱗が透けて泳ぐ空中ステンド魚　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const GLASS = [
    M("5c0820 9c1030 e02c40 ff6468 ffc0b8", null, 1),
    M("0c1c6c 1840b4 2c74ec 60b4ff c8ecff", null, 1),
    M("084828 0c8044 28c064 70e88c d0ffd0", null, 1),
    M("844000 c87400 f8b414 ffe04c fff8c0", null, 1),
    M("38106c 6824ac 9c48e4 cc8cff f0d8ff", null, 1)
  ];
  const LEAD = M("12101c 24222f 3c3a4c 64627c 9c9ab8", TX.grit, 1);
  const BODY = spline([[28, 86], [36, 68], [52, 54], [74, 48], [96, 54], [112, 70], [120, 80], [120, 92], [112, 102], [96, 116], [74, 122], [52, 116], [36, 102], [28, 86]], 6);
  const SEEDS = [];
  for (let col = 0; col < 8; col++) for (let row = 0; row < 7; row++) {
    const x = 62 + col * 12 + (hash(col, row) - 0.5) * 2;
    const y = 50 + row * 13 + (col & 1) * 6.5 + (hash(row, col + 9) - 0.5) * 2;
    SEEDS.push([x, y, (col * 2 + row * 3 + (col & 1)) % 5]);
  }
  function glass(x, y, m, u, v, extra) {
    let t = 0.56 - u * 0.2 - v * 0.28 + (noise(x * 0.13, y * 0.13) - 0.5) * 0.3 + (extra || 0);
    const band = ((x + y * 0.7) % 29 + 29) % 29;
    if (band < 2.2) t += 0.26;
    return shade(m, t, x, y);
  }
  function body() {
    scan(24, 44, 124, 126, (x, y) => {
      if (!inside(BODY, x, y)) return 0;
      const edge = !inside(BODY, x - 3.4, y) || !inside(BODY, x + 3.4, y) || !inside(BODY, x, y - 3.4) || !inside(BODY, x, y + 3.4);
      const u = (x - 74) / 48, v = (y - 85) / 38;
      if (edge) return shade(LEAD, 0.45 - u * 0.2 - v * 0.3, x, y);
      const gill = Math.hypot(x - 36, y - 86) - 27;
      if (Math.abs(gill) < 1.6 && x > 46) return shade(LEAD, 0.55 - v * 0.3, x, y);
      if (gill < 0) {
        if (Math.abs(y - 86 - (x - 28) * 0.12) < 1 || Math.abs(x - 48 - (y - 86) * 0.4) < 1 && y < 70) return shade(LEAD, 0.4, x, y);
        return glass(x, y, GLASS[y < 70 ? 1 : y < 87 + (x - 28) * 0.1 ? 3 : 0], u, v);
      }
      let a = 1e9, b = 1e9, pick = null;
      for (const s of SEEDS) {
        const d = Math.hypot(x - s[0], y - s[1]);
        if (d < a) { b = a; a = d; pick = s; } else if (d < b) b = d;
      }
      if (b - a < 1.7) return shade(LEAD, 0.45 - v * 0.3, x, y);
      return glass(x, y, GLASS[pick[2]], u, v, (b - a < 4 ? -0.1 : 0) - (y - pick[1]) * 0.014);
    });
    ell(46, 76, 10.5, 10.5, LEAD);
    ell(46, 76, 8, 8, M("a8b8d8 d4e0f8 f4f8ff ffffff"));
    ell(44, 77, 4.8, 5.4, "#141028");
    dot(42.4, 74.6, 1.9, "#ffffff"); px(46, 80, "#80b0ff");
    curve([[28, 89], [34, 91], [40, 96]], "#24222f", 3);
  }
  function fin(key, base, ang, spread, len, n, colorShift, dy0) {
    P(key, () => {
      const cx = Math.cos(ang), cy = Math.sin(ang), limit = Math.cos(spread);
      scan(base[0] - (cx < -0.5 ? len : len * 0.7), base[1] - (cy < -0.3 ? len : len * 0.8), base[0] + (cx > -0.5 ? len : 4), base[1] + (cy > -0.3 ? len : 4), (x, y) => {
        const dx = x - base[0], dy = y - base[1], r = Math.hypot(dx, dy);
        if (r > len || dx * cx + dy * cy < r * limit) return 0;
        let t = Math.atan2(dy, dx) - ang;
        if (t > Math.PI) t -= TAU; else if (t < -Math.PI) t += TAU;
        const s = (t / spread + 1) / 2 * n, k = s - Math.floor(s);
        const R = len * (0.86 + Math.sin(k * Math.PI) * 0.14) * (1 - 0.16 * (1 - Math.abs(t) / spread) * (spread > 0.8 ? 1 : 0));
        if (r > R) return 0;
        const lead = r > R - 3 || Math.abs(t) > spread - 2.4 / Math.max(r, 3) || Math.min(k, 1 - k) * (spread * 2 / n) * r < 1 || Math.abs(r - len * 0.52) < 1.2;
        if (lead) return shade(LEAD, 0.5 - dy / len * 0.3, x, y);
        const c = (Math.floor(s) + (r > len * 0.52 ? 2 : 0) + colorShift) % 5;
        return glass(x, y, GLASS[c], dx / len - 0.4, dy / len);
      });
    }, 0, dy0);
  }
  function scene(f, a) {
    const bob = Math.round(Math.sin(a) * 3);
    const h = f % 24, w = f % 16;
    const flap = Math.sin(h * TAU / 24), wag = Math.sin(w * TAU / 16);
    fin("tail" + h, [112, 86], flap * 0.16, 0.82 + Math.cos(h * TAU / 24) * 0.08, 42, 5, 0, bob);
    fin("top" + (h >> 2), [76, 58], -1.45 + Math.sin((h >> 2) * TAU / 6) * 0.07, 0.6, 33, 4, 1, bob);
    fin("low" + (h >> 2), [78, 112], 1.5 - Math.sin((h >> 2) * TAU / 6) * 0.1, 0.5, 29, 3, 3, bob);
    P("body", body, 0, bob);
    fin("side" + w, [68, 96], 0.5 + wag * 0.28, 0.42, 25, 3, 2, bob);
    D(() => {
      for (let i = 0; i < 2; i++) {
        const p = (f / 48 + i / 2) % 1, x = 22 + Math.sin(p * TAU * 2 + i) * 3, y = 80 - p * 54 + bob;
        ring(x, y, 3 + i, 3 + i, "#8cd0ff", 1); px(x - 1, y - 2, "#ffffff");
      }
    }, "#3870c0");
    const flash = (f % 48) / 48 * 150 + 10;
    for (let y = 52; y < 120; y++) {
      const x = Math.round(flash - (y - 52) * 0.5), i = y * N + x;
      if (x > 24 && x < 120 && inside(BODY, x, y - bob) && (g[i] & 0xffffff) !== 0 && (y & 1)) { g[i] = mix(g[i], C("#ffffff"), 0.55); g[i + 1] = mix(g[i + 1], C("#ffffff"), 0.35); }
    }
    twk(f, 4, 132, 44, "#ffd858");
    twk(f, 20, 40, 130, "#70e8ff");
    twk(f, 36, 136, 130, "#ff90c0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mon_stained_glass_fish_hi;
},
function(){
const rooster_red_comb_hi = (() => {
  // ぷるんと揺れるニワトリの鶏冠　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const RED = M("4c040c 80081a b80c20 e42424 fc5038 ff8c68", TX.soft, 1.2);
  const WHITE = M("7c7498 a8a0bc ccc8dc ececf4 ffffff", TX.soft);
  const GOLD = M("7c3c04 b86404 e89810 fcc830 ffec90", null, 1);
  const CREST = [[36, 106], [30, 78], [30, 48], [33, 46], [50, 56], [56, 29], [59, 27], [73, 45], [84, 18], [87, 18], [97, 45], [113, 27], [116, 29], [118, 52], [137, 48], [138, 51], [130, 76], [114, 104], [80, 112]];
  function comb() {
    const dist = new Float32Array(A);
    for (let y = 10; y < 118; y++) for (let x = 12; x < 144; x++) if (inside(CREST, x, y)) dist[y * N + x] = 99;
    const relax = (i, a, b) => { if (dist[i]) dist[i] = Math.min(dist[i], dist[i + a] + 1, dist[i + b] + 1, dist[i + a + b] + 1.4, dist[i + a - b] + 1.4); };
    for (let i = N; i < A - N; i++) relax(i, -1, -N);
    for (let i = A - N - 1; i > N; i--) relax(i, 1, N);
    const depth = i => { const d = Math.min(dist[i], 12) / 12; return Math.sqrt(d * (2 - d)) * 11; };
    scan(12, 10, 143, 117, (x, y) => {
      const i = y * N + x;
      if (!dist[i]) return 0;
      const gx = (depth(i + 2) - depth(i - 2)) / 4, gy = (depth(i + 2 * N) - depth(i - 2 * N)) / 4;
      const l = Math.hypot(gx, gy, 1);
      let t = 0.16 + 0.74 * Math.max(0, (0.5 * gx + 0.6 * gy + 0.62) / l);
      const h = (0.3 * gx + 0.37 * gy + 0.88) / l;
      if (h > 0.95) t += (h - 0.95) * 7;
      t += (noise(x * 0.45, y * 0.45) - 0.5) * 0.13 - clamp((y - 82) / 60, 0, 0.2);
      return shade(RED, t, x, y);
    });
    for (const q of [[52, 70], [70, 62], [92, 62], [112, 68], [42, 68]]) {
      curve([[q[0] - 3, q[1] - 6], [q[0] + 1, q[1] + 2], [q[0], q[1] + 12]], "#a00a1c", 1);
      curve([[q[0] - 1, q[1] - 6], [q[0] + 3, q[1] + 2], [q[0] + 2, q[1] + 10]], "#ff6444", 1);
    }
    for (let i = 0; i < 46; i++) {
      const x = Math.round(36 + hash(i, 7) * 90), y = Math.round(44 + hash(8, i) * 44);
      if (dist[y * N + x] > 4) { px(x, y, "#ff8c68"); px(x + 1, y + 1, "#900818"); }
    }
    for (const q of [[33, 51], [58, 32], [85, 23], [114, 32]]) { line(q[0], q[1] + 4, q[0], q[1], "#ffd0c0", 2); px(q[0] + 1, q[1], "#ffffff"); }
  }
  function head() {
    ell(88, 126, 40, 30, WHITE);
    poly([[50, 122], [126, 118], [138, 150], [48, 150]], WHITE, 0.55, -0.4, -0.2, 0);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9 - (row & 1); i++) {
      const x = 58 + i * 9 + (row & 1) * 4 + row * 1, y = 126 + row * 8 + (i > 4 ? -2 : 0);
      curve([[x - 3, y], [x, y + 7], [x + 4, y + 2]], "#a8a0bc", 1);
      curve([[x - 2, y - 1], [x, y + 4], [x + 3, y]], "#ffffff", 1);
    }
    ell(64, 112, 27, 23, WHITE);
    ell(56, 110, 17, 16, RED);
    for (let i = 0; i < 26; i++) px(44 + hash(i, 5) * 24, 99 + hash(6, i) * 23, i & 1 ? "#ff8c68" : "#a00a1c");
    ell(55, 108, 8.6, 8.6, GOLD);
    ell(54, 108, 4.4, 4.8, "#140808");
    dot(52.4, 106, 1.7, "#ffffff");
    ell(78, 122, 6, 8, WHITE); ring(78, 122, 3, 5, "#a8a0bc", 1);
    poly([[44, 102], [30, 104], [17, 116], [30, 117], [44, 117]], GOLD, 0.7, -0.2, -0.5);
    poly([[24, 119], [44, 117], [44, 124], [31, 126]], GOLD, 0.42, -0.2, -0.4);
    curve([[18, 116], [30, 117], [45, 117]], "#5c2c04", 1);
    line(32, 108, 37, 106, "#5c2c04", 2); line(23, 112, 30, 107, "#fff4c0", 1);
  }
  function wattle(sw) {
    D(() => {
      tube(spline([[44, 123], [40 + sw * 0.5, 136], [39 + sw, 146]], 8), 5, 9.5, RED);
      tube(spline([[54, 126], [54 + sw * 0.5, 136], [53 + sw, 142]], 8), 3.6, 6.4, RED);
      line(36 + sw, 143, 37 + sw, 147, "#ff8c68", 2);
    });
  }
  function scene(f, a) {
    const j = Math.sin(a * 2), k = Math.sin(a * 4);
    warp("comb", comb, (x, y) => j * 6.5 * Math.pow(clamp((102 - y) / 84, 0, 1.1), 1.4) + k * 1.2 * clamp((80 - y) / 60, 0, 1),
      (x, y) => Math.abs(j) * 2.6 * clamp((100 - y) / 84, 0, 1) * (0.5 + Math.abs(x - 74) / 60));
    P("head", head);
    wattle(Math.sin(a * 2 - 0.9) * 4);
    const gx = Math.round(j * 5);
    spark(86 + gx, 24, 2 + (f % 12 < 6 ? 1 : 0), "#ffc0a0");
    twk(f, 8, 136, 30, "#ffd858");
    twk(f, 30, 22, 66, "#ffd858");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return rooster_red_comb_hi;
},
function(){
const physical_therapy_putty_hi = (() => {
  // 指を鍛える色分けリハビリ粘土缶　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A), tmp = new Uint32Array(A), mist = new Uint8Array(A);
  const hc = {}, cache = {}, post = [];
  let g = fb, bx0 = N, by0 = N, bx1 = -1, by1 = -1, misted = false;

  function C(h) {
    if (typeof h !== "string") return h;
    let c = hc[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順の色列を中間色つきの階調にする
  function M(list, tex, spec) {
    const s = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i <= (s.length - 1) * 2; i++) r.push(i & 1 ? mix(s[i >> 1], s[(i >> 1) + 1], 0.5) : s[i >> 1]);
    return { r, tex: tex || null, spec: spec || 0 };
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
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const speck = (x, y, k) => { const h = hash(x, y); return h > 0.93 ? k : h < 0.07 ? -k : 0; };
  const TX = {
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.08,
    woodH: (x, y) => { const w = y * 0.28 + noise(x * 0.035, y * 0.09) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.28 + noise(x * 0.09, y * 0.035) * 4; return (w - Math.floor(w) < 0.16 ? -0.15 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    brushH: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.14,
    brushV: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.2 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.12 + speck(x, y, 0.1),
    cloth: (x, y) => (((x + y) & 3) < 2 ? 0.045 : -0.045) + ((x & 1) && (y & 1) ? -0.04 : 0),
    grit: (x, y) => speck(x, y, 0.13) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.12
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (m.tex) t += m.tex(x, y);
    const n = m.r.length;
    const k = Math.floor(t * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    g[y * N + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(3, Math.floor(x0)), xb = Math.min(N - 4, Math.ceil(x1));
    const ya = Math.max(3, Math.floor(y0)), yb = Math.min(N - 4, Math.ceil(y1));
    for (let y = ya; y <= yb; y++)
      for (let x = xa; x <= xb; x++) {
        const c = fn(x, y);
        if (!c) continue;
        g[y * N + x] = c;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
  }
  function lit(m, nx, ny, nz, x, y, d) {
    let t = 0.14 + 0.8 * Math.max(0, -0.5 * nx - 0.6 * ny + 0.62 * nz);
    if (ny > 0.35 && nx > 0.15 && d > 0.7) t += 0.12;
    if (m.spec) { const h = -0.3 * nx - 0.37 * ny + 0.88 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return shade(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const flat = typeof m !== "object" ? C(m) : 0, ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      return flat || lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, d);
    });
  }
  function ring(cx, cy, rx, ry, c, w, a0, a1) {
    const s = a0 === undefined ? 0 : a0, e = a1 === undefined ? TAU : a1;
    const n = Math.ceil(Math.abs(e - s) * Math.max(rx, ry)) + 2;
    let lx = cx + Math.cos(s) * rx, ly = cy + Math.sin(s) * ry;
    for (let i = 1; i <= n; i++) {
      const a = s + (e - s) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(lx, ly, x, y, c, w);
      lx = x; ly = y;
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, o = (k - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      if (k === 1) px(x, y, col);
      else for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const q = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        q.push([f(0), f(1)]);
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 折れ線に沿う丸い棒（r0からr1へ太さが変わる）
  function tube(p, r0, r1, m) {
    const flat = typeof m !== "object" ? C(m) : 0, R = Math.max(r0, r1), n = p.length - 1;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1.0001, nx = 0, ny = 0;
      for (let i = 0; i < n; i++) {
        const x0 = p[i][0], y0 = p[i][1], dx = p[i + 1][0] - x0, dy = p[i + 1][1] - y0;
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * (i + s) / n;
        const v = (ex * ex + ey * ey) / (w * w);
        if (v < best) { best = v; nx = ex / w; ny = ey / w; }
      }
      if (best > 1) return 0;
      return flat || lit(m, nx, ny, Math.sqrt(1 - best), x, y, best);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) { tube([[x0, y0], [x1, y1]], r0, r1, m); }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面：基本の明るさbと、左右gx・上下gyの勾配、縁の面取りbv
  function poly(p, m, b, gx, gy, bv) {
    const flat = typeof m !== "object" ? C(m) : 0;
    const base = b === undefined ? 0.55 : b, kx = gx === undefined ? -0.2 : gx, ky = gy === undefined ? -0.25 : gy, e = bv === undefined ? 0.2 : bv;
    let a = 999, t0 = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); t0 = Math.min(t0, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, t0, c, d, (x, y) => {
      if (!inside(p, x + 0.01, y + 0.01)) return 0;
      if (flat) return flat;
      let t = base + kx * ((x - a) / (c - a || 1) - 0.5) + ky * ((y - t0) / (d - t0 || 1) - 0.5);
      if (e) {
        if (!inside(p, x - 1.2, y - 1.6)) t += e;
        else if (!inside(p, x + 1.4, y + 1.8)) t -= e;
      }
      return shade(m, t, x, y);
    });
  }
  function area(x0, y0, x1, y1, m, fn) {
    scan(x0, y0, x1, y1, (x, y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  }
  // 回転体：[[y, 半幅], ...] を上から順に指定
  function lathe(cx, pr, m) {
    const hw = y => {
      let i = 0;
      while (i < pr.length - 2 && y > pr[i + 1][0]) i++;
      const a = pr[i], b = pr[i + 1];
      return a[1] + (b[1] - a[1]) * clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1);
    };
    for (let y = pr[0][0]; y <= pr[pr.length - 1][0]; y++) {
      const w = hw(y) + 0.4, s = clamp((hw(y + 2) - hw(y - 2)) / 4, -1.4, 1.4);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, z = Math.sqrt(Math.max(0, 1 - u * u)), l = Math.hypot(1, s * 0.8);
        px(x, y, lit(m, u / l * 1, -s * 0.8 / l, z / l, x, y, u * u));
      }
    }
  }
  function ink(c) {
    return (0xff000000 | (Math.round(((c >> 16) & 255) * 0.28 + 24) << 16) | (Math.round(((c >> 8) & 255) * 0.2 + 9) << 8) | Math.round((c & 255) * 0.3 + 17)) >>> 0;
  }
  function grab(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const idx = [], col = [], ol = [], oc = [];
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (n && edge !== "") { ol.push(i); oc.push(edge ? C(edge) : ink(n)); }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    return { idx, col, ol, oc };
  }
  function blit(L, dx, dy) {
    const d = (dy | 0) * N + (dx | 0), ol = L.ol, idx = L.idx;
    for (let i = 0; i < ol.length; i++) {
      const j = ol[i] + d + N + 1, c = g[j];
      if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = L.col[i];
  }
  // 静止部品（1回だけ描いて使い回す）
  function P(key, fn, dx, dy, edge) {
    blit(cache[key] || (cache[key] = grab(fn, edge)), Math.round(dx || 0), Math.round(dy || 0));
  }
  // 毎コマ形が変わる部品
  function D(fn, edge) {
    const prev = g;
    g = tmp; bx0 = by0 = N; bx1 = by1 = -1;
    fn();
    g = prev;
    const line = edge ? C(edge) : 0;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1, i = y * N + x; x <= bx1 + 1; x++, i++) {
        const c = tmp[i];
        if (c) { g[i] = c; continue; }
        if (edge === "") continue;
        const n = tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N];
        if (!n) continue;
        const j = i + N + 1, u = g[j];
        if (u && !tmp[j]) g[j] = (u - ((u >>> 2) & 0x003f3f3f)) >>> 0;
        if (g[i]) g[i] = line || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 静止部品を画素ごとにずらして揺らす
  function warp(key, fn, fx, fy) {
    let L = cache[key];
    if (!L) {
      const q = grab(fn, "");
      const src = new Uint32Array(A);
      let a = N, b = N, c = 0, d = 0;
      q.idx.forEach((i, k) => {
        src[i] = q.col[k];
        const x = i % N, y = (i / N) | 0;
        a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
      });
      L = cache[key] = { src, a, b, c, d };
    }
    D(() => {
      for (let y = L.b - 6; y <= L.d + 6; y++) {
        for (let x = L.a - 6; x <= L.c + 6; x++) {
          const sx = x - Math.round(fx(x, y)), sy = y - Math.round(fy(x, y));
          if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
          const c = L.src[sy * N + sx];
          if (c) px(x, y, c);
        }
      }
    });
  }
  // 効果（輪郭なしで最前面）
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 2 && y > 2 && x < N - 3 && y < N - 3) post.push(y * N + x, C(c));
  }
  function spark(x, y, r, c) {
    if (r < 1) return;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) fx(x + k, y + j, k && j ? c : "#ffffff");
    for (let k = 2; k <= r; k++) {
      const col = k > r * 0.55 ? c : "#ffffff";
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function twk(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, [1, 2, 4, 6, 7, 7, 5, 4, 2, 1][t], c || "#ffd858");
  }
  function puff(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i > 3 && j > 3 && i < N - 4 && j < N - 4 && (i - x) ** 2 + (j - y) ** 2 <= r * r) { mist[j * N + i] = 1; misted = true; }
  }
  function steam(x, y, h, f, seed) {
    for (let j = 0; j < 2; j++) {
      const p = (f / 48 + j / 2 + seed) % 1;
      for (let s = 0; s < 14; s++) {
        const q = p - s * 0.029;
        if (q < 0) break;
        const r = Math.sin(Math.PI * clamp(p * 0.9 + 0.08, 0, 1)) * 3.8 * (1 - s / 18);
        if (r > 0.8) puff(x + Math.sin(q * TAU * 1.7 + seed * 9) * (2 + q * 5), y - q * h, r);
      }
    }
  }
  function flush() {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2, i = y * N + 2; x < N - 2; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N] || fb[i - N * 2];
          c = n ? ink(n) : 0;
        }
        out[i] = c;
      }
    }
    if (misted) {
      const edge = C("#948cb4"), body = C("#f8f9ff"), low = C("#d3d8f4");
      for (let i = N * 3; i < A - N * 3; i++) {
        if (mist[i]) out[i] = mist[i + 1] && mist[i + N] ? body : low;
        else if (!out[i] && (mist[i - 1] || mist[i + 1] || mist[i - N] || mist[i + N])) out[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 2) out[post[i]] = post[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  const TIN = M("747a94 a4aac0 ccd0e0 eceef6 ffffff", TX.soft, 1);
  const YEL = M("945000 c88400 eeb000 ffd418 ffec60 fffab8", TX.soft, 0.8);
  const RED = M("70101c ac1c2c e4384c ff7484", null, 1);
  const GRN = M("0c5028 188844 34bc60 80e898", null, 1);
  const BLU = M("10346c 1c5cac 3490e0 80ccff", null, 1);
  function lid() {
    ell(106, 52, 39, 36, TIN, -0.2);
    ell(104, 53, 34, 31, M("606680 8c92ac b4b8cc d8dce8"), -0.2);
    ring(104, 53, 29, 26, "#ffffff", 1, 0.1, Math.PI * 0.8);
    ring(104, 53, 29, 26, "#747a94", 1, Math.PI, Math.PI * 1.8);
    ell(103, 52, 19, 17, YEL, -0.2);
    ring(103, 52, 13, 11.6, "#c88400", 1);
    for (let k = 0; k < 3; k++) curve([[96, 46 + k * 6], [103, 43 + k * 6], [110, 46 + k * 6]], "#945000", 2);
  }
  function tinBack() {
    ell(78, 100, 60, 21, TIN);
    ell(78, 100, 54, 17, M("444a64 606680 8c92ac b4b8cc"));
  }
  function tinFront() {
    scan(18, 100, 138, 148, (x, y) => {
      const u = (x - 78) / 60;
      if (Math.abs(u) > 1) return 0;
      const c = Math.sqrt(1 - u * u);
      if (y < 100 + 17 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 78) / 54, 2))) * (Math.abs(x - 78) <= 54 ? 1 : 0) || y > 126 + c * 21) return 0;
      let t = 0.66 - u * 0.36;
      if (u > -0.62 && u < -0.42) t += 0.3;
      if (u > 0.9) t += 0.12;
      const d = y - c * 21;
      if (d > 123) t -= 0.2;
      return shade(TIN, t, x, y);
    });
    ring(78, 100, 59, 20.4, "#ffffff", 1, 0.05, Math.PI - 0.05);
    ring(78, 111, 60, 21, "#a4aac0", 1, 0.06, Math.PI - 0.06);
    ring(78, 122, 60, 21, "#747a94", 1, 0.06, Math.PI - 0.06);
    for (let k = 0; k < 4; k++) dot(60 + k * 12, 133 + Math.sin((k + 0.5) * Math.PI / 4) * 3, 3, [YEL, RED, GRN, BLU][k]);
    ring(60, 133 + Math.sin(Math.PI / 8) * 3, 5, 5, "#444a64", 1);
  }
  function scene(f, a) {
    const press = f < 16 ? smooth(f / 14) : f < 20 ? 1 : f < 40 ? Math.cos((f - 20) * 0.5) * Math.exp(-(f - 20) * 0.13) : 0;
    P("lid", lid);
    P("back", tinBack);
    D(() => {
      const top = x => {
        const u = (x - 78) / 50;
        const dome = 34 * Math.pow(Math.max(0, 1 - u * u), 0.55) * (1 - 0.05 * press);
        const dent = press * 21 * Math.exp(-Math.pow((x - 74) / 14, 2)) - press * 5 * Math.exp(-Math.pow((Math.abs(x - 74) - 27) / 9, 2));
        return 102 - dome + dent;
      };
      for (let x = 28; x <= 128; x++) {
        const u = (x - 78) / 50, y0 = top(x), y1 = 100 + 15 * Math.sqrt(Math.max(0, 1 - u * u));
        const slope = (top(x + 3) - top(x - 3)) / 6;
        for (let y = Math.ceil(y0); y <= y1; y++) {
          const d = y - y0, k = clamp(d / 30, 0, 1);
          let t = 0.62 - u * 0.24 - k * 0.28 - slope * 0.26 * (1 - k);
          if (d < 4) t += 0.14;
          t += (noise(x * 0.09, y * 0.16) - 0.5) * 0.14;
          const q = Math.hypot((x - 74) / 20, (y - top(74) - 6) / 8);
          if (q < 1) t -= press * (1 - q) * 0.34;
          else if (q < 1.3 && y > top(74) + 6) t += press * 0.14;
          if (y > y1 - 3) t -= 0.14;
          px(x, y, shade(YEL, t, x, y));
        }
      }
      curve([[46, top(46) + 8], [54, top(54) + 4], [62, top(62) + 5]], "#fffab8", 3);
      curve([[94, top(94) + 16], [104, top(104) + 13], [114, top(114) + 14]], "#c88400", 1);
      dot(51, top(51) + 11, 1.4, "#ffffff");
    }, "#7c4400");
    P("front", tinFront);
    for (let k = 0; k < 2; k++) {
      const q = [[139, 140, RED], [20, 143, BLU]][k];
      const s = Math.sin(a * 2 + k * 2) * 0.6;
      D(() => { ell(q[0], q[1] + s, 10 + s, 8 - s, q[2]); ell(q[0] - 3, q[1] - 3, 2.4, 1.6, "#ffffff"); });
    }
    if (f >= 20 && f < 32) {
      const t = f - 20;
      for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { fx(74 + d * (24 + t * 2 + i), 56 - t - i * (d > 0 ? 0.8 : 0.8), "#e89800"); fx(74 + d * (24 + t * 2 + i), 57 - t - i * 0.8, "#ffd418"); }
    }
    twk(f, 36, 58, 76, "#ffd858");
    twk(f, 12, 128, 108, "#c0e0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return physical_therapy_putty_hi;
}
]);
