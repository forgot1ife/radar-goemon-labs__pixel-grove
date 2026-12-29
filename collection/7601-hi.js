window.pixelBatch("7601-hi",[
function(){
const tartan_wool_bolt_hi = (() => {
  // 赤と緑の格子織りが温かなウール生地巻き　12fps・48コマ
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

  const RED = M("4a0c1e 7c1426 ab2030 d23a38 ee6a52", TX.cloth);
  const DRED = M("301020 511a28 6f2a30 8c3c38 a85448", TX.cloth);
  const GRN = M("08231f 0f3a2c 185438 2a7044 469050", TX.cloth);
  const GOLD = M("7a4a10 b07818 dca828 f8d448 fff094", TX.cloth);
  const CREAM = M("8a6a50 b89a70 dcc498 f4e4bc fff6dc", TX.cloth);
  const CORE = M("4a2818 704022 9a6030 c08848 dcae68", TX.woodV);
  function plaid(u, v) {
    const a = ((u % 34) + 34) % 34, b = ((v % 34) + 34) % 34;
    if ((a >= 24 && a < 26) || (b >= 24 && b < 26)) return GOLD;
    if (a === 30 || b === 30) return CREAM;
    const ga = a < 13, gb = b < 13;
    if (ga && gb) return GRN;
    if (ga || gb) return (a === 6 || b === 6) ? GOLD : DRED;
    return (a === 18 || b === 18) ? GRN : RED;
  }
  function roll() {
    scan(34, 20, 140, 84, (x, y) => {
      const cy = 52, v = (y - cy) / 31;
      const bulge = Math.round(7 * Math.sqrt(Math.max(0, 1 - v * v)));
      if (Math.abs(v) > 1 || x > 132 + bulge || x < 36) return 0;
      const th = Math.asin(clamp(v, -1, 1));
      let t = 0.2 + 0.7 * Math.max(0, -0.6 * v + 0.75 * Math.cos(th));
      if (x > 128 + bulge) t -= 0.18;
      if (v > 0.82) t += 0.06;
      return shade(plaid(Math.round(x - bulge * 0.5) + 4, Math.round(th * 31) + 9), t, x, y);
    });
  }
  function endcap() {
    scan(20, 20, 52, 84, (x, y) => {
      const u = (x - 36) / 14, v = (y - 52) / 31, d = Math.hypot(u, v);
      if (d > 1) return 0;
      const s = d * 6 - Math.atan2(v, u) / TAU;
      const k = s - Math.floor(s);
      let t = 0.66 - 0.25 * v - 0.12 * u + (k < 0.2 ? -0.32 : k > 0.7 ? 0.08 : 0);
      if (d > 0.9) t += 0.1;
      if (d < 0.34) return shade(CORE, 0.7 - v * 0.6 - (d > 0.26 ? -0.15 : 0), x, y);
      return shade(Math.floor(s) % 3 === 0 ? GRN : RED, t, x, y);
    });
    ell(36, 52, 2.6, 6, "#2a1218");
  }
  function scene(f, a) {
    P("roll", roll);
    P("end", endcap);
    const sw = [], cw = [];
    for (let x = 26; x <= 150; x++) { sw[x] = Math.sin(x * 0.085 - a); cw[x] = Math.cos(x * 0.085 - a); }
    const wave = x => sw[Math.round(x)];
    D(() => {
      const lf = [], rt = [];
      for (let y = 62; y <= 150; y++) {
        const k = clamp((y - 66) / 62, 0, 1);
        lf[y] = 44 - 10 * k + Math.sin(y * 0.09 - a) * 2.2 * k;
        rt[y] = 128 + 9 * k + Math.sin(y * 0.09 - a + 1.7) * 2.6 * k;
      }
      scan(30, 62, 146, 142, (x, y) => {
        const left = lf[y], right = rt[y];
        if (x < left || x > right) return 0;
        const k = clamp((y - 66) / 62, 0, 1), w = sw[x] * k, q = (x - 86) / 46, top = 66 + 5 * q * q * q * q;
        const hem = 130 + sw[x] * 6 + Math.sin(x * 0.05) * 2;
        if (y < top || y > hem) return 0;
        const slope = cw[x] * k;
        let t = 0.6 - 0.28 * slope - 0.12 * (x - 86) / 50 + 0.09 * Math.sin(x * 0.21 + 1) * k;
        if (y < top + 4) t += 0.2 - (y - top) * 0.03;
        else if (y < top + 9) t -= 0.1;
        if (x < left + 2) t += 0.12;
        if (x > right - 3) t -= 0.18;
        if (y > hem - 2) t -= 0.16;
        return shade(plaid(Math.round(x - w * 4) + 4, Math.round(y - w * 5) + 2), t, x, y);
      });
    });
    D(() => {
      for (let i = 0; i < 17; i++) {
        const x = 37 + i * 5.9, w = wave(x), y = 129 + w * 6 + Math.sin(x * 0.05) * 2;
        const sway = Math.sin(a - i * 0.6) * 2.4;
        const m = i % 3 === 0 ? GRN : i % 3 === 1 ? RED : GOLD;
        curve([[x, y], [x + sway * 0.3, y + 7], [x + sway, y + 14 + (i % 2) * 2]], m.r[4], 3);
        curve([[x - 1, y], [x + sway * 0.3 - 1, y + 7], [x + sway - 1, y + 12]], m.r[7], 1);
        line(x - 2, y + 3, x + 2, y + 3, m.r[1], 1);
      }
    });
    twk(f, 6, 62, 30, "#ffd858");
    twk(f, 30, 116, 92, "#ffb0a0");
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
return tartan_wool_bolt_hi;
},
function(){
const daegeum_bamboo_flute_hi = (() => {
  // 振動膜の穴が響く韓国の長い竹横笛テグム　12fps・48コマ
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

  const BAM = M("5a3008 8c540e be8418 e4b434 fadc70 fff4b8", TX.brushH, 1);
  const NODE = M("3a1c08 643410 8c5418 b47c28 d8a444", null, 0.6);
  const SILVER = M("40445c 6a7290 9aa4c0 cdd6ea ffffff", TX.brushH, 1);
  const TAS = M("500818 8a1024 c01c30 e8403c ff8468", TX.brushV);
  const JADE = M("0c4038 147058 28a078 58cc98 b0f0c8", null, 1);
  const X0 = 30, Y0 = 130, X1 = 140, Y1 = 28;
  const L = Math.hypot(X1 - X0, Y1 - Y0), ux = (X1 - X0) / L, uy = (Y1 - Y0) / L;
  const at = (s, o) => [X0 + ux * s - uy * o, Y0 + uy * s + ux * o];
  function body() {
    tube([at(0, 0), at(L, 0)], 10.5, 9.5, BAM);
    for (const s of [14, 58, 96, 132]) {
      tube([at(s, -10), at(s, 10)], 2.6, 2.6, NODE);
      path([at(s + 3, -9), at(s + 3, 9)], "#fff0a8", 1);
      path([at(s - 3, -9), at(s - 3, 9)], "#70400c", 1);
    }
    for (const s of [25, 36, 47, 67, 77, 87]) {
      const p = at(s, -2);
      ell(p[0], p[1], 3.8, 3.2, "#c88c20", -0.75);
      ell(p[0], p[1], 2.8, 2.3, "#2c1406", -0.75);
      px(p[0] + 1, p[1] + 1, "#8a5010");
    }
    const b = at(126, -2);
    ell(b[0], b[1], 4.6, 3.8, "#e8c060", -0.75);
    ell(b[0], b[1], 3.3, 2.5, "#220e04", -0.75);
    for (let i = 0; i < 26; i++) {
      const s = 5 + hash(i, 4) * (L - 14), o = (hash(i, 9) - 0.5) * 13;
      path([at(s, o), at(s + 3 + hash(i, 2) * 5, o)], i % 3 ? "#b47814" : "#ffe890", 1);
    }
    for (const s of [2, L - 2]) tube([at(s, -9.5), at(s, 9.5)], 2.8, 2.8, NODE);
  }
  function membrane() {
    const q = [at(102, -8), at(118, -8), at(118, 7), at(102, 7)];
    poly(q, SILVER, 0.6, -0.2, -0.2);
    poly([at(105, -5), at(115, -5), at(115, 4), at(105, 4)], M("8ca4c8 c4d8f0 eef6ff ffffff"), 0.7);
    for (const s of [103, 117]) for (const o of [-6, 5]) { const p = at(s, o); dot(p[0], p[1], 1.2, "#50546c"); }
  }
  function arcRing(cx, cy, p, a0, a1, big) {
    const r = 9 + p * big;
    const n = Math.ceil((a1 - a0) * r);
    for (let i = 0; i <= n; i++) {
      if (p > 0.66 && ((i >> 2) & 1)) continue;
      const th = a0 + (a1 - a0) * i / n;
      fx(cx + Math.cos(th) * r, cy + Math.sin(th) * r, "#48b8f8");
      fx(cx + Math.cos(th) * (r - 1), cy + Math.sin(th) * (r - 1), p < 0.4 ? "#c8f4ff" : "#48b8f8");
      if (p < 0.5) fx(cx + Math.cos(th) * (r + 1), cy + Math.sin(th) * (r + 1), "#2868c0");
    }
  }
  function note(x, y, c) {
    D(() => {
      ell(x, y, 4, 3, c, -0.4);
      line(x + 3, y - 1, x + 3, y - 14, c, 2);
      curve([[x + 4, y - 14], [x + 9, y - 10], [x + 8, y - 5]], c, 2);
      px(x - 2, y - 1, "#ffffff"); px(x - 1, y - 2, "#ffffff");
    }, "#14306c");
  }
  function scene(f, a) {
    P("body", body);
    P("mem", membrane);
    const sh = Math.round(Math.sin(a) * 2.5);
    D(() => {
      const p = at(8, 9);
      curve([p, [p[0] + 4, p[1] + 6], [p[0] + 3 + sh * 0.4, p[1] + 11]], "#c01c30", 2);
      const kx = p[0] + 3 + sh * 0.4, ky = p[1] + 13;
      ell(kx, ky, 4, 4, JADE);
      for (let i = -3; i <= 3; i++) curve([[kx + i * 0.7, ky + 4], [kx + i * 1.6 + sh * 0.5, ky + 11], [kx + i * 2.2 + sh, ky + 17 - Math.abs(i)]], TAS.r[4 + (i & 1) * 3 - (i > 1 ? 2 : 0)], 2);
    });
    const m = at(110, -9), b = at(127, -9);
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k / 2) % 1;
      arcRing(m[0], m[1], p, Math.PI * 0.98, Math.PI * 1.5, 24);
      arcRing(b[0] + 5, b[1] + 6, (p + 0.25) % 1, -0.55, 0.7, 14);
    }
    note(36, 46 + Math.round(Math.sin(a) * 4), "#58c8ff");
    note(122, 108 + Math.round(Math.sin(a + 2.4) * 4), "#3888e8");
    twk(f, 4, 124, 36, "#ffe060");
    twk(f, 28, 66, 96, "#ffe060");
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
return daegeum_bamboo_flute_hi;
},
function(){
const dice_tower_castle_hi = (() => {
  // 塔から転がり出る木製ダイスタワー　12fps・48コマ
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

  const STONE = M("4a3428 75503a a47650 cc9e6c eac48c fde4b0", TX.stone);
  const STSD = M("2e2028 4c3434 6e4c3c 8c6448 a87c58", TX.stone);
  const WOOD = M("4a2010 74361a a05224 c87434 e89c50", TX.woodH, 0.5);
  const FELT = M("08281c 0e4028 165c34 24783e", TX.grit);
  const DIE = M("5c0818 941020 cc2028 f04438 ff8c70", null, 1);
  const FLAG = M("78101c b01c28 e03834 ff7060", TX.cloth);
  function blocks(x0, y0, x1, y1, m, hw) {
    poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], m, 0.6, -0.3, -0.15, 0.14);
    for (let row = 0, y = y0 + 2; y < y1; y += 11, row++) {
      if (y + 10 < y1) path([[x0 + 1, y + 9], [x1 - 1, y + 9]], m.r[1], 1);
      if (y + 10 < y1) path([[x0 + 1, y + 10], [x1 - 1, y + 10]], m.r[6], 1);
      for (let x = x0 + (row & 1 ? hw : hw / 2); x < x1 - 3; x += hw) {
        line(x, y, x, Math.min(y1 - 1, y + 8), m.r[1], 1);
        line(x + 1, y + 1, x + 1, Math.min(y1 - 1, y + 8), m.r[6], 1);
      }
    }
  }
  function tower() {
    poly([[82, 42], [94, 34], [94, 112], [82, 122]], STSD, 0.5, -0.2, -0.2);
    for (let y = 50; y < 112; y += 11) line(83, y + 4, 93, y - 4, "#3a2830", 1);
    blocks(30, 42, 82, 122, STONE, 17);
    poly([[26, 32], [84, 32], [84, 44], [26, 44]], STONE, 0.66, -0.3, -0.3);
    poly([[84, 32], [96, 25], [96, 36], [84, 44]], STSD, 0.5);
    poly([[26, 32], [39, 25], [96, 25], [84, 32]], STONE, 0.8, -0.2, -0.1);
    ell(58, 28.5, 19, 2.6, "#2a1820");
    for (const x of [26, 48, 70]) {
      poly([[x, 17], [x + 14, 17], [x + 14, 32], [x, 32]], STONE, 0.66, -0.25, -0.3);
      poly([[x, 17], [x + 5, 14], [x + 19, 14], [x + 14, 17]], STONE, 0.84);
      poly([[x + 14, 17], [x + 19, 14], [x + 19, 28], [x + 14, 32]], STSD, 0.45);
    }
    ell(56, 58, 6, 7, "#24101c"); rect(50, 58, 13, 10, "#24101c");
    ring(56, 58, 8, 9, "#eac48c", 2, Math.PI, TAU);
    line(56, 52, 56, 67, "#74361a", 2); line(50, 60, 62, 60, "#74361a", 2);
    rect(48, 68, 17, 3, "#fde4b0");
    ell(56, 99, 17, 18, "#1c0a16"); rect(39, 99, 35, 23, "#1c0a16");
    for (let i = 0; i <= 8; i++) {
      const th = Math.PI + i * Math.PI / 8;
      cap(56 + Math.cos(th) * 19, 99 + Math.sin(th) * 20, 56 + Math.cos(th + 0.24) * 19, 99 + Math.sin(th + 0.24) * 20, 3, 3, i & 1 ? STONE : STSD);
    }
    poly([[42, 122], [47, 108], [67, 108], [72, 122]], WOOD, 0.45);
    for (let y = 111; y < 122; y += 4) line(46, y, 68, y, "#4a2010", 1);
  }
  function trayBack() {
    poly([[24, 116], [132, 116], [146, 143], [14, 143]], FELT, 0.62, -0.25, -0.2, 0);
    poly([[22, 113], [134, 113], [132, 118], [24, 118]], WOOD, 0.7);
    poly([[22, 113], [27, 117], [18, 144], [12, 143]], WOOD, 0.65);
    poly([[129, 117], [134, 113], [148, 143], [141, 145]], WOOD, 0.45);
  }
  function trayFront() {
    poly([[12, 141], [148, 141], [147, 151], [13, 151]], WOOD, 0.58, -0.35, -0.3);
    for (const x of [18, 146]) { dot(x, 146, 2.4, M("7a4a10 b88420 ecc040 fff098", null, 1)); }
  }
  function die(x, y, ang, s) {
    D(() => {
      const c = Math.cos(ang), n = Math.sin(ang);
      const q = [[-s, -s], [s, -s], [s, s], [-s, s]].map(p => [x + p[0] * c - p[1] * n, y + p[0] * n + p[1] * c]);
      for (const p of q) dot(p[0] + 4, p[1] - 4, 1.5, DIE.r[2]);
      for (let i = 0; i < 4; i++) {
        const p = q[i], r = q[(i + 1) % 4];
        if ((r[0] - p[0]) - (r[1] - p[1]) > 0) poly([p, r, [r[0] + 5, r[1] - 5], [p[0] + 5, p[1] - 5]], DIE, r[0] - p[0] > Math.abs(r[1] - p[1]) ? 0.82 : 0.3, 0, 0, 0.05);
      }
      poly(q, DIE, 0.58, -0.3, -0.3, 0.2);
      for (const p of [[-0.52, -0.52], [0, 0], [0.52, 0.52], [0.52, -0.52], [-0.52, 0.52]])
        dot(x + (p[0] * c - p[1] * n) * s, y + (p[0] * n + p[1] * c) * s, 2, "#fff8ec");
    });
  }
  function scene(f, a) {
    P("trayB", trayBack);
    P("tower", tower);
    const wv = x => Math.sin(x * 0.32 - a * 2) * 2.4 * (x - 110) / 30;
    D(() => { cap(108, 14, 108, 116, 2, 2, M("404058 70708c a4a4c0 e4e4f4", null, 1)); dot(108, 12, 3.4, M("7a4a10 c09020 f0c840 fff0a0", null, 1)); });
    D(() => scan(110, 12, 142, 46, (x, y) => {
      const u = x - 110, yy = y - wv(x);
      if (u < 0 || u > 30 || yy < 16 || yy > 38 - (u > 18 ? 0 : 0) || (u > 20 && Math.abs(yy - 27) < (u - 20) * 0.8)) return 0;
      return shade(FLAG, 0.6 - Math.cos(x * 0.32 - a * 2) * 0.26 - (yy - 27) * 0.012, x, y);
    }));
    if (f < 12) die(60, 26 + Math.max(0, f - 2) * 1.9, f * 0.35, 8 - Math.max(0, f - 8) * 1.3);
    else if (f >= 14) {
      const t = f - 14;
      let x, y, ang;
      if (t < 8) { x = 55 + t * 3.6; y = 108 + t * t * 0.42; ang = t * 0.5; }
      else if (t < 18) { const u = (t - 8) / 10; x = 84 + u * 26; y = 134 - Math.sin(u * Math.PI) * 26; ang = 4 + u * 4.2; }
      else if (t < 25) { const u = (t - 18) / 7; x = 110 + u * 12; y = 134 - Math.sin(u * Math.PI) * 9; ang = 8.2 + u * 1.22; }
      else { x = 122; y = 134; ang = TAU * 1.5; }
      die(x, y, ang, 9);
      if (t === 8 || t === 9 || t === 18) for (let k = -2; k <= 2; k++) spark(x + k * 9, 144 - Math.abs(k), 2, "#ffe0a0");
    }
    P("trayF", trayFront);
    twk(f, 40, 126, 128, "#ffc0b0");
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
return dice_tower_castle_hi;
},
function(){
const electric_sake_warmer_hi = (() => {
  // 徳利を湯煎で温める卓上電気酒燗器　12fps・48コマ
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

  const BLACK = M("100c1c 221e34 383450 565474 8482a4", TX.brushH, 1);
  const STEEL = M("40445a 6c7490 9ca6c0 ccd6e8 f8fcff", TX.brushH, 1);
  const PORC = M("8c8cb0 b8bcd8 dce0f0 f4f4fc ffffff", null, 1);
  const BLUE = M("101c60 1c3494 2c58c4 5088e4", null, 0.6);
  const WATER = M("1c5c8c 2c8cb4 54bcd4 9ce4ec e4fcfc");
  const RED = M("70101c b82428 f04838 ff9078", null, 1);
  function base() {
    lathe(82, [[92, 60], [96, 62], [134, 58], [142, 52]], BLACK);
    ell(82, 140, 50, 7, BLACK);
    for (const x of [42, 122]) cap(x - 5, 147, x + 5, 147, 3.6, 3.6, BLACK);
    lathe(82, [[118, 59.6], [122, 59.2]], STEEL);
    ell(82, 92, 61, 17, STEEL);
    ell(82, 92, 54, 13.5, M("202438 3a4058 5c6480 8890ac"));
    ring(82, 92, 59, 16, "#ffffff", 1, Math.PI * 0.85, Math.PI * 1.55);
    ell(82, 131, 11, 9, STEEL);
    ell(82, 131, 7, 5.6, BLACK);
    for (let i = 0; i <= 6; i++) { const th = Math.PI * (0.8 + i * 0.233); rect(82 + Math.cos(th) * 15 - 1, 131 + Math.sin(th) * 12 - 1, 2, 2, "#ccd6e8"); }
    ell(112, 128, 4.4, 3.8, "#1c1428");
  }
  function water(a) {
    scan(28, 78, 136, 106, (x, y) => {
      const u = (x - 82) / 51, v = (y - 94) / 11.5, d = Math.hypot(u, v);
      if (d > 1) return 0;
      let t = 0.5 - 0.18 * u - 0.1 * v;
      t += Math.sin(d * 19 - a * 3) * 0.14;
      if (noise(x * 0.14 + Math.cos(a) * 2, y * 0.4 + Math.sin(a) * 2) > 0.7) t += 0.22;
      if (v < -0.55) t -= 0.2;
      return shade(WATER, t, x, y);
    });
  }
  function bottle() {
    const pr = [[32, 11], [36, 9], [42, 7.5], [48, 9], [58, 20], [70, 28], [82, 29], [92, 26], [96, 23]];
    lathe(82, pr, PORC);
    ell(82, 32, 11.6, 3.6, PORC);
    ell(82, 32, 7, 2, "#585878");
    for (const y of [61, 85]) for (let x = 56; x <= 108; x++) {
      const u = (x - 82) / (y === 61 ? 23 : 28.8);
      if (Math.abs(u) > 1) continue;
      const yy = y + 3 * Math.sqrt(1 - u * u);
      rect(x, yy, 1, 3, BLUE.r[u < -0.3 ? 5 : u < 0.4 ? 3 : 1]);
    }
    for (const q of [[68, 75], [82, 78], [97, 75]]) {
      for (let k = 0; k < 5; k++) { const th = k * TAU / 5 - 1.57; ell(q[0] + Math.cos(th) * 4, q[1] + Math.sin(th) * 4, 2.6, 2.2, BLUE, th); }
      dot(q[0], q[1], 1.6, "#f0c848");
    }
    curve([[70, 70], [67, 78], [69, 88]], "#ffffff", 2);
    line(78, 44, 78, 50, "#ffffff", 2);
  }
  function scene(f, a) {
    P("base", base);
    D(() => water(a), "");
    P("bottle", bottle);
    D(() => {
      scan(48, 90, 116, 106, (x, y) => {
        const u = (x - 82) / 25, yy = 94 + 7 * Math.sqrt(Math.max(0, 1 - u * u)) + Math.sin(x * 0.45 + a * 3) * 0.9;
        if (Math.abs(u) > 1.05 || y < yy - 2 || y > yy + 2) return 0;
        return shade(WATER, y < yy ? 0.95 : 0.62, x, y);
      });
    }, "");
    D(() => ell(112, 128, 3, 2.6, f % 24 < 16 ? RED : M("40080c 681018 90181c b82428")));
    if (f % 24 < 16) { fx(111, 127, "#ffffff"); fx(117, 125, "#ff9078"); fx(107, 125, "#ff9078"); }
    steam(82, 27, 20, f, 0.1);
    steam(40, 80, 44, f, 0.45);
    steam(126, 80, 46, f, 0.8);
    twk(f, 12, 62, 68, "#a0c0ff");
    twk(f, 34, 128, 102, "#ffffff");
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
return electric_sake_warmer_hi;
},
function(){
const paint_tube_wringer_hi = (() => {
  // 絵の具を最後まで絞る金属チューブ絞り　12fps・48コマ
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

  const STEEL = M("2c3048 505874 7c87a4 aab6cc dce6f4 ffffff", TX.brushH, 1);
  const DSTEEL = M("1c1c34 34385a 50587c 747e9c 9ca8c0", TX.brushH, 0.6);
  const PAINT = M("4c0818 80101c b41c24 e43830 ff7860 ffc0a0", null, 1);
  const TUBE = M("60687c 8c94a8 bcc4d4 e4e8f0 ffffff", TX.brushV, 1);
  const BRASS = M("5c3408 946010 c89420 f0c840 fff4a8", null, 1);
  function crimp(f, a) {
    scan(40, 16, 108, 72, (x, y) => {
      if (y < 20 || y > 70) return 0;
      const s = y + f * 14 / 48, ph = ((s % 14) + 14) % 14 / 14;
      const hw = 25 + Math.sin(ph * TAU) * 4.5;
      const u = (x - 74) / hw;
      if (Math.abs(u) > 1) return 0;
      let t = 0.54 + Math.cos(ph * TAU) * 0.3 - u * 0.24;
      if (Math.abs(u) > 0.9) t -= 0.2;
      if (y < 25) t = 0.55 - u * 0.3 + ((x >> 1) & 1 ? 0.15 : -0.1);
      return shade(y < 25 ? TUBE : PAINT, t, x, y);
    });
  }
  function lowerTube() {
    lathe(74, [[96, 27], [112, 26], [128, 19], [136, 12], [139, 11]], TUBE);
    scan(46, 114, 102, 128, (x, y) => {
      const hw = y < 112 ? 26 : 26 - (y - 112) * 7 / 16;
      const u = (x - 74) / hw;
      if (Math.abs(u) > 1) return 0;
      return shade(PAINT, 0.55 - u * 0.36 - (y - 120) * 0.008, x, y);
    });
    ell(74, 121, 6, 4, "#fff0d8"); dot(74, 121, 2.2, "#e43830");
    lathe(74, [[137, 8], [141, 8]], DSTEEL);
    lathe(74, [[141, 12], [151, 12]], TUBE);
    for (let x = 64; x <= 84; x += 4) line(x, 142, x, 150, "#60687c", 1);
  }
  function roller(y) {
    tube([[38, y], [112, y]], 12.5, 12.5, STEEL);
    for (let x = 46; x < 110; x += 7) { line(x, y - 10, x - 1, y + 10, "#505874", 1); line(x + 1, y - 9, x, y + 9, "#dce6f4", 1); }
  }
  function frame() {
    for (const x of [32, 110]) {
      poly([[x, 60], [x + 4, 56], [x + 11, 56], [x + 15, 60], [x + 15, 108], [x + 11, 113], [x + 4, 113], [x, 108]], DSTEEL, 0.6, -0.4, -0.2);
      for (const y of [63, 106]) { dot(x + 7.5, y, 3, BRASS); line(x + 6, y, x + 9, y, "#5c3408", 1); }
    }
  }
  function gear(x, y, r, ang) {
    D(() => {
      scan(x - r, y - r, x + r, y + r, (i, j) => {
        const dx = i - x, dy = j - y, d = Math.hypot(dx, dy);
        if (d > r) return 0;
        const tooth = ((((Math.atan2(dy, dx) - ang) / TAU * 8) % 1) + 1) % 1 < 0.52;
        if (d > r - 4.2 && !tooth) return 0;
        let t = 0.56 - (dx + dy) / r * 0.2;
        if (d > r - 1.8 || (d > r - 5.6 && d < r - 4.2 && !tooth)) t += dx + dy < 0 ? 0.24 : -0.24;
        if (Math.abs(d - r + 7) < 0.7) t -= 0.3;
        return shade(STEEL, t, i, j);
      });
      for (let k = 0; k < 4; k++) dot(x + Math.cos(ang + k * TAU / 4) * 4.6, y + Math.sin(ang + k * TAU / 4) * 4.6, 1.6, "#2c3048");
      dot(x, y, 2.6, BRASS);
    });
  }
  function handle(a) {
    const c = Math.cos(a), s = Math.sin(a);
    D(() => {
      cap(123, 74, 134, 74, 4, 4, STEEL);
      const h = 23 * c, w = 23 * s * 0.25;
      for (const d of [1, -1]) {
        const tx = 138 + w * d, ty = 74 + h * d;
        cap(136, 74, tx, ty, 3.2, 4, BRASS);
        ell(tx, ty, 9, 5 + Math.abs(s) * 4, BRASS, -0.25 * d);
        ell(tx - 2, ty - 1, 3, 2, "#fff4a8");
      }
      dot(137, 74, 6, BRASS);
      dot(137, 74, 2, "#5c3408");
    });
  }
  function scene(f, a) {
    D(() => crimp(f, a));
    P("low", lowerTube);
    P("r1", () => roller(73));
    P("r2", () => roller(97));
    D(() => {
      for (let x = 50; x < 100; x += 1) {
        const y = 85 + Math.round(Math.sin(x * 0.5) * 0.8);
        rect(x, y - 2, 1, 4, PAINT.r[x < 62 ? 7 : x < 84 ? 5 : 2]);
      }
    });
    D(() => {
      for (let x = 46; x < 108; x += 14) {
        const o = Math.round(((a * 3 / TAU) % 1) * 7);
        line(x + 2, 64 + o, x + 5, 64 + o, "#ffffff", 1);
        line(x + 2, 95 + 7 - o, x + 5, 95 + 7 - o, "#ffffff", 1);
      }
    }, "");
    P("frame", frame);
    const turn = (f % 24) / 24 * TAU / 4;
    gear(27, 73, 17, turn);
    gear(27, 101, 14, 0.4 - turn);
    handle(a);
    twk(f, 8, 56, 66, "#c0e0ff");
    twk(f, 30, 92, 36, "#ffb090");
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
return paint_tube_wringer_hi;
},
function(){
const sewing_cabinet_foldout_hi = (() => {
  // 引き出しが階段状に広がる裁縫小箱台　12fps・48コマ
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

  const WOOD = M("3c1808 68300e 964c18 c06c24 e09438 fabc60", TX.woodH, 0.5);
  const WOODD = M("2c1008 4c2010 6c3014 8c441c a85c28", TX.woodH);
  const WLEG = M("3c1808 68300e 964c18 c06c24 e8a044", TX.woodV, 0.8);
  const BRASS = M("5c3408 946010 c89420 f0c840 fff4a8", null, 1);
  const PIN = M("5c0c20 981828 d03038 f46050 ffa088", TX.cloth, 0.5);
  const COLS = [M("700c20 b01c30 e83c48 ff8878", null, 1), M("0c3470 1860b0 3898e0 90d8ff", null, 1), M("0c5028 18884c 38bc70 98f0a8", null, 1), M("6c4c08 b08810 e8c020 fff080", null, 1), M("3c1468 6830a8 9c58d8 d0a0ff", null, 1), M("7c2c08 c05410 f48420 ffc070", null, 1)];
  function box(x, y, w, h, depth) {
    poly([[x, y], [x + 6, y - depth], [x + w + 6, y - depth], [x + w, y]], WOODD, 0.55, -0.2, 0, 0.12);
    poly([[x + w, y], [x + w + 6, y - depth], [x + w + 6, y + h - depth], [x + w, y + h]], WOODD, 0.35);
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], WOOD, 0.6, -0.3, -0.3);
    rect(x + 3, y + 3, w - 6, 1, "#68300e"); rect(x + 3, y + h - 4, w - 6, 1, "#fabc60");
    dot(x + w / 2, y + h / 2, 2.8, BRASS);
    line(x + w / 2 - 6, y + h / 2, x + w / 2 - 4, y + h / 2, "#f0c840", 1);
    line(x + w / 2 + 4, y + h / 2, x + w / 2 + 6, y + h / 2, "#f0c840", 1);
  }
  function spool(x, y, m) {
    lathe(x, [[y - 11, 4.5], [y - 2, 4.5]], m);
    for (let j = y - 10; j < y - 2; j += 2) line(x - 4, j, x + 4, j + 1, m.r[2], 1);
    ell(x, y - 12, 6, 2.4, WOOD); ell(x, y - 1, 6, 2.4, WOOD);
    dot(x, y - 12.5, 1.2, "#2c1008");
  }
  function legs() {
    cap(66, 100, 56, 150, 3.6, 2, WOODD); cap(100, 100, 110, 150, 3.6, 2, WOODD);
    cap(60, 108, 46, 152, 4.4, 2.4, WLEG); cap(104, 108, 118, 152, 4.4, 2.4, WLEG);
    for (const q of [[46, 152], [118, 152]]) ell(q[0], q[1], 3.4, 2.2, BRASS);
    cap(55, 134, 109, 134, 2.2, 2.2, WOODD);
    ell(82, 134, 5, 4, WLEG);
  }
  function middle() {
    box(56, 86, 52, 26, 8);
    poly([[60, 83], [68, 79], [108, 79], [104, 83]], "#2c1008");
    ell(83, 76, 15, 11, PIN);
    for (let k = -1; k <= 1; k++) curve([[83, 66], [83 + k * 10, 70], [83 + k * 13, 80]], "#981828", 1);
    for (const q of [[75, 67, -6, -10, 1], [88, 66, 5, -12, 3], [94, 72, 9, -7, 2]]) {
      line(q[0], q[1], q[0] + q[2], q[1] + q[3], "#dce6f4", 1);
      dot(q[0] + q[2], q[1] + q[3], 2.6, COLS[q[4]]);
    }
    rect(68, 81, 32, 6, "#f0c840");
    for (let x = 70; x < 100; x += 3) rect(x, 81, 1, x % 9 === 7 ? 4 : 2, "#5c3408");
  }
  function handle() {
    cap(62, 84, 62, 36, 2.6, 2.6, WLEG); cap(104, 82, 104, 36, 2.6, 2.6, WLEG);
    tube(spline([[62, 36], [68, 24], [83, 20], [98, 24], [104, 36]], 6), 3.6, 3.6, WOOD);
    dot(62, 36, 4, BRASS); dot(104, 36, 4, BRASS);
  }
  function tray(x, y, c1, c2, c3, key) {
    box(x, y, 32, 16, 8);
    poly([[x + 2, y - 1], [x + 6, y - 6], [x + 35, y - 6], [x + 31, y - 1]], "#3c1808");
    spool(x + 8, y - 1, COLS[c1]); spool(x + 19, y - 2, COLS[c2]); spool(x + 30, y - 3, COLS[c3]);
  }
  function scene(f, a) {
    const o = Math.round((1 - Math.cos(a)) * 2);
    P("handle", handle);
    P("legs", legs);
    D(() => {
      for (const d of [-1, 1]) {
        const x0 = 83 + d * 24;
        cap(x0, 100, x0 + d * (16 + o), 80, 2, 2, BRASS);
        cap(x0 + d * (4 + o), 84, x0 + d * (24 + o * 2), 58, 2, 2, BRASS);
      }
    });
    P("mid", middle);
    P("l1", () => tray(24, 92, 0, 3, 1), -o, 0);
    P("r1", () => tray(106, 92, 2, 5, 4), o, 0);
    P("l2", () => tray(20, 60, 4, 1, 5), -o * 1.5, 0);
    P("r2", () => tray(110, 60, 3, 0, 2), o * 1.5, 0);
    D(() => {
      const x = 24 - o, sw = Math.sin(a) * 3;
      curve([[x + 4, 108], [x + 1 + sw, 122], [x + 3 + sw * 1.6, 136]], "#e83c48", 1);
      const x2 = 137 + o;
      curve([[x2, 108], [x2 + 5 - sw, 120], [x2 + 3 - sw * 1.4, 132]], "#3898e0", 1);
      ell(x2 + 3 - sw * 1.4, 137, 5, 5, COLS[1]);
      dot(x + 3 + sw * 1.6, 140, 4.6, COLS[0]);
    });
    twk(f, 20, 83, 22, "#ffd858");
    twk(f, 40, 30 - o, 44, "#ffb0c0");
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
return sewing_cabinet_foldout_hi;
},
function(){
const digital_multimeter_yellow_hi = (() => {
  // ダイヤルと二本針の黄色いデジタルテスター　12fps・48コマ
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

  const YEL = M("6c3c04 a86804 dc9c08 f8c818 ffe458 fff8b0", TX.soft, 1);
  const FACE = M("181a2c 2a2e46 40466a 5c6490 8890bc", TX.grit);
  const DIAL = M("10101c 222234 3a3a54 5a5a7c 9494b8", TX.brushV, 1);
  const LCD = M("5c7c5c 84a478 a8c490 c4dca4 dcecbc");
  const RED = M("600c14 9c1420 d42c2c f45844 ff9c80", null, 1);
  const BLK = M("0c0c18 1c1c2c 32324a 505070 8080a0", null, 1);
  const STL = M("505870 8890a8 c0c8dc ffffff", null, 1);
  function rrect(x0, y0, x1, y1, r) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i * Math.PI / 10; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x0 + r, y0 + r, Math.PI); corner(x1 - r, y0 + r, Math.PI * 1.5); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, Math.PI / 2);
    return p;
  }
  function body() {
    poly(rrect(45, 14, 125, 151, 14), YEL, 0.4, -0.35, -0.2, 0.14);
    poly(rrect(42, 11, 120, 148, 14), YEL, 0.66, -0.4, -0.25, 0.22);
    for (let y = 56; y < 118; y += 7) { line(44, y, 48, y, "#a86804", 2); line(114, y, 118, y, "#a86804", 2); line(44, y - 2, 48, y - 2, "#fff8b0", 1); }
    poly(rrect(50, 19, 112, 140, 8), FACE, 0.45, -0.3, -0.25, -0.2);
    poly(rrect(54, 23, 108, 61, 4), BLK, 0.3, -0.2, -0.1, -0.15);
    poly(rrect(57, 26, 105, 58, 2), LCD, 0.7, -0.3, -0.35, -0.12);
    for (let x = 60; x <= 100; x += 8) line(x, 29, x, 31, "#34503c", 1);
    line(60, 29, 100, 29, "#34503c", 1);
    ell(81, 94, 26, 26, BLK);
    for (let i = 0; i < 11; i++) {
      const th = Math.PI * (0.8 + i * 0.14);
      dot(81 + Math.cos(th) * 29.5, 94 + Math.sin(th) * 29.5, 1.6, ["#f8c818", "#f8c818", "#f45844", "#58d878", "#58b8f8", "#ffffff"][i % 6]);
    }
    for (const q of [[64, 129, BLK], [81, 129, YEL], [98, 129, RED]]) {
      ell(q[0], q[1], 6.4, 6.4, STL); ell(q[0], q[1], 4.8, 4.8, q[2]); ell(q[0], q[1], 2.4, 2.4, "#0c0810");
    }
    for (const x of [60, 100]) { rect(x - 3, 66, 8, 4, "#8890a8"); rect(x - 3, 66, 8, 1, "#dce6f4"); }
  }
  function probe(x, m, side, sw) {
    const tip = 26 + 0;
    D(() => {
      curve([[x, 112], [x + side * 2 + sw, 134], [x - side * 8 + sw * 0.5, 150], [x - side * 24, 146], [x - side * 30, 134]], m.r[3], 3);
      curve([[x - 1, 112], [x + side * 2 + sw - 1, 134], [x - side * 8 + sw * 0.5, 148]], m.r[7], 1);
      cap(x, tip + 4, x, tip + 22, 1.4, 2.2, STL);
      lathe(x, [[tip + 22, 3], [tip + 30, 6], [tip + 34, 8.5], [tip + 37, 8.5], [tip + 39, 5], [tip + 80, 6.5], [tip + 86, 3]], m);
      for (let y = tip + 52; y < tip + 76; y += 5) line(x - 5, y, x + 5, y + 1, m.r[1], 2);
    });
  }
  function scene(f, a) {
    const s = Math.sin(a);
    probe(27, BLK, -1, s * 1.5);
    probe(139, RED, 1, -s * 1.5);
    P("body", body);
    D(() => {
      for (let i = 0; i < 11; i++) {
        const h = Math.round(5 + 8 + Math.sin(i * 0.8 - a * 2) * 6 + Math.sin(i * 1.7 + a * 3) * 2.4);
        for (let j = 0; j < h; j += 3) rect(60 + i * 4, 54 - j, 3, 2, "#213c2c");
      }
    }, "");
    D(() => {
      const th = -Math.PI / 2 + Math.sin(a) * 0.55;
      const c = Math.cos(th), n = Math.sin(th);
      ell(81, 94, 19, 19, DIAL);
      for (let i = 0; i < 16; i++) { const t = i * TAU / 16 + th; line(81 + Math.cos(t) * 16, 94 + Math.sin(t) * 16, 81 + Math.cos(t) * 19, 94 + Math.sin(t) * 19, "#10101c", 1); }
      cap(81 - c * 13, 94 - n * 13, 81 + c * 13, 94 + n * 13, 5, 5, BLK);
      line(81 + c * 7, 94 + n * 7, 81 + c * 16, 94 + n * 16, "#ffffff", 3);
      dot(81, 94, 2.4, "#f8c818");
    });
    twk(f, 10, 81 + 4, 78, "#ffd858");
    twk(f, 32, 52, 18, "#ffffff");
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
return digital_multimeter_yellow_hi;
},
function(){
const pascal_hydraulic_press_hi = (() => {
  // 大小の筒で力が倍増するパスカル水圧器　12fps・48コマ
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

  const WOOD = M("42200c 6c3814 985420 c47830 e8a450", TX.woodH, 0.5);
  const STL = M("30344c 545c78 838ea8 b4bed2 e4ecf8 ffffff", TX.brushV, 1);
  const GLASS = M("7890ac a4bcd4 c8dcec e8f4fc ffffff");
  const LIQ = M("0c2870 1450b0 2484dc 48b4f0 98e4fc", null, 0.6);
  const IRON = M("14141f 26263a 3e4058 5c607c 8a90ac c0c6da", TX.grit, 1);
  const RED = M("6c0c18 a81824 dc3830 ff705c ffb098", null, 1);
  const BRASS = M("5c3408 946010 c89420 f0c840 fff4a8", null, 1);
  function glassTube(x0, x1, top) {
    area(x0, top, x1, 128, GLASS, x => {
      const u = (x - x0) / (x1 - x0);
      return u < 0.1 || u > 0.9 ? 0.2 : u < 0.28 ? 0.85 : 0.6 - (u - 0.5) * 0.2;
    });
  }
  function back() {
    poly([[14, 136], [150, 136], [154, 142], [154, 151], [10, 151], [10, 142]], WOOD, 0.5, -0.3, -0.3);
    rect(11, 141, 143, 2, "#e8a450");
    for (const x of [20, 144]) dot(x, 147, 2.6, BRASS);
    glassTube(29, 51, 56);
    glassTube(73, 141, 66);
    poly([[29, 118], [141, 118], [141, 136], [29, 136]], STL, 0.5, -0.2, -0.3);
    for (const x of [36, 62, 106, 134]) { dot(x, 131, 2.4, IRON); }
  }
  function rims() {
    for (const q of [[29, 51, 56], [73, 141, 66], [29, 51, 116], [73, 141, 116]]) {
      tube([[q[0] - 1, q[2]], [q[1] + 1, q[2]]], 3.4, 3.4, BRASS);
    }
  }
  function liquid(x0, x1, top, a) {
    scan(x0 + 2, top - 3, x1 - 2, 128, (x, y) => {
      const u = (x - x0) / (x1 - x0), surf = top + Math.sin(x * 0.3 + a * 2) * 1.2;
      if (y < surf) return 0;
      let t = 0.62 - u * 0.4;
      if (u < 0.22 && u > 0.1) t += 0.3;
      if (y < surf + 2.4) t = 0.95;
      return shade(LIQ, t, x, y);
    });
  }
  function weight() {
    ring(107, 24, 9, 9, "#8a90ac", 4);
    ring(107, 24, 10, 10, "#c0c6da", 1, Math.PI * 0.9, Math.PI * 1.7);
    poly([[91, 31], [123, 31], [133, 62], [81, 62]], IRON, 0.55, -0.55, -0.15, 0.2);
    rect(94, 41, 26, 12, "#26263a");
    for (let k = 0; k < 3; k++) { rect(97 + k * 7, 44, 5, 6, "#8a90ac"); rect(97 + k * 7, 44, 5, 1, "#c0c6da"); }
    poly([[78, 62], [136, 62], [136, 68], [78, 68]], IRON, 0.62, -0.4, -0.2);
  }
  function scene(f, a) {
    const d = smooth((1 - Math.cos(a)) / 2);
    const lt = Math.round(68 + d * 34), rt = Math.round(98 - d * 13);
    P("back", back);
    D(() => { liquid(29, 51, lt, a); liquid(73, 141, rt, a); scan(52, 119, 72, 126, (x, y) => shade(LIQ, y < 122 ? 0.7 : 0.35, x, y)); }, "");
    D(() => {
      for (let k = 0; k < 4; k++) {
        const p = (f / 24 + k / 4) % 1;
        const x = 34 + k * 30 + p * 12;
        dot(x, 122 - Math.sin(p * Math.PI) * 2, 1.6, "#c8f4ff");
      }
    }, "");
    D(() => {
      cap(40, lt - 32, 40, lt - 4, 3.6, 3.6, STL);
      tube([[29, lt - 34], [51, lt - 34]], 5.4, 5.4, RED);
      poly([[31, lt - 7], [49, lt - 7], [49, lt + 1], [31, lt + 1]], STL, 0.5, -0.6, -0.2);
      rect(31, lt - 3, 19, 2, "#26263a");
    });
    D(() => {
      const top = rt - 9;
      cap(107, top - 8, 107, top, 11, 11, STL);
      poly([[75, top], [139, top], [139, rt + 1], [75, rt + 1]], STL, 0.55, -0.6, -0.2);
      rect(75, rt - 3, 65, 2, "#26263a");
    });
    P("rims", rims);
    P("wt", weight, 0, rt - 17 - 68);
    const down = Math.sin(a) > 0.15, up = Math.sin(a) < -0.15;
    if (down || up) D(() => {
      const o = Math.round((f % 8) / 2);
      const arrow = (x, y, dir, c) => { rect(x - 2, y - 5, 5, 10, c); poly([[x - 7, y + dir * 4], [x + 8, y + dir * 4], [x + 0.5, y + dir * 12]], c); };
      if (down) { arrow(17, 66 + o, 1, "#f45844"); arrow(147, 54 - o, -1, "#48d878"); }
      else { arrow(17, 66 - o, -1, "#48d878"); arrow(147, 54 + o, 1, "#f45844"); }
    });
    twk(f, 24, 96, 36, "#c0e0ff");
    twk(f, 4, 33, 98, "#ffffff");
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
return pascal_hydraulic_press_hi;
},
function(){
const ui_game_stealth_bush_hi = (() => {
  // 茂みマークが揺れて隠蔽を示す草むら隠れUI　12fps・48コマ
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

  const BACK = M("04180f 082818 0e3c22 155030 1e6438", TX.soft);
  const MID = M("082818 125030 1c703c 2c9048 48ac50", TX.soft);
  const FRONT = M("10401c 24682a 409434 6cbc40 a8dc54 e0f488", TX.soft);
  const DARK = M("020808 04100c 081c14");
  function leaf(x, y, len, wid, ang, m, bright) {
    const c = Math.cos(ang), s = Math.sin(ang);
    scan(x - len, y - len, x + len, y + len, (i, j) => {
      const u = ((i - x) * c + (j - y) * s) / len, v = (-(i - x) * s + (j - y) * c) / wid;
      if (u < 0 || u > 1) return 0;
      const half = Math.sin(Math.PI * Math.pow(u, 0.75)) * (1 - u * 0.15);
      if (Math.abs(v) > half) return 0;
      const side = v * (c > 0 ? 1 : -1);
      let t = bright - side * 0.12 - s * 0.14 + (u - 0.5) * 0.18;
      if (Math.abs(v) < 0.09 && u < 0.82) t += 0.26;
      else if (((u * 7 - Math.abs(v) * 2.4) % 1 + 1) % 1 < 0.17 && Math.abs(v) < half * 0.75) t -= 0.14;
      return shade(m, t, i, j);
    });
  }
  const fan = (cx, cy, n, a0, a1, len, seed) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const t = a0 + (a1 - a0) * i / (n - 1);
      out.push([82 + (cx - 82) * 0.82 + Math.cos(t) * 5, cy + Math.sin(t) * 6, len * (0.68 + hash(i, seed) * 0.24), t]);
    }
    return out;
  };
  function layer(key, lists, m, seed) {
    return cache[key] || (cache[key] = lists.map((l, i) => grab(() => {
      for (let k = 0; k < l.length; k++) {
        const q = l[k], bright = 0.52 + (hash(k, seed + i) - 0.5) * 0.3;
        leaf(q[0], q[1], q[2], q[2] * 0.36, q[3], m, bright);
        line(q[0], q[1], q[0] + Math.cos(q[3]) * q[2] * 0.3, q[1] + Math.sin(q[3]) * q[2] * 0.3, m.r[1], 1);
      }
    })));
  }
  function scene(f, a) {
    const sw = k => Math.round(Math.sin(a + k) * 2);
    const back = layer("b", [fan(82, 90, 7, -2.75, -0.4, 66, 1), fan(52, 100, 6, -3.3, -1.7, 44, 2), fan(112, 100, 6, -1.45, 0.15, 44, 3)], BACK, 5);
    blit(back[0], sw(0), 0); blit(back[1], sw(1.7), 0); blit(back[2], sw(3.1), 0);
    const mid = layer("m", [fan(48, 112, 7, -3.5, -1.2, 40, 4), fan(116, 112, 7, -1.95, 0.35, 40, 6), fan(82, 70, 6, -2.8, -0.35, 34, 7)], MID, 9);
    blit(mid[2], sw(2.4), 0);
    P("hole", () => ell(82, 92, 36, 27, DARK), 0, 0, "#020806");
    blit(mid[0], sw(0.9), sw(2) >> 1); blit(mid[1], sw(4), sw(5) >> 1);
    const blink = (f >= 20 && f < 24) || (f >= 38 && f < 41);
    const look = f < 10 ? -3 : f < 28 ? 0 : f < 38 ? 3 : 0;
    D(() => {
      for (const x of [68, 96]) {
        if (blink) { curve([[x - 9, 89], [x, 93], [x + 9, 89]], "#f8fcff", 3); continue; }
        ell(x, 89, 9, 11.5, M("8c98c0 c8d0ec f0f4ff ffffff"));
        ell(x + look, 91, 4.6, 6.4, "#0c1424");
        dot(x + look - 1.6, 87.6, 2, "#ffffff");
        px(x + look + 2, 94, "#88a8e0"); px(x + look + 1, 95, "#88a8e0");
      }
    }, "#020806");
    const front = layer("f", [fan(40, 134, 8, -3.45, -0.75, 34, 11), fan(124, 134, 8, -2.4, 0.3, 34, 13), fan(82, 144, 9, -3.0, -0.14, 34, 15)], FRONT, 17);
    blit(front[0], sw(2.2), 0); blit(front[1], sw(5.1), 0); blit(front[2], sw(3.6) >> 1, 0);
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 + k / 3) % 1;
      const x = 24 + k * 56 + Math.sin(p * TAU + k) * 8, y = 30 + k * 6 + p * 46;
      D(() => leaf(x, y, 10, 3.6, p * TAU + k, FRONT, 0.66));
    }
    twk(f, 26, 110, 56, "#c0f060");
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
return ui_game_stealth_bush_hi;
},
function(){
const timber_log_truck_hi = (() => {
  // 荷台に長い丸太を束ねて積む大型木材運搬車　12fps・48コマ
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

  const GRN = M("08301c 0c5028 147c38 28a848 5cd060 b0f090", TX.soft, 1);
  const STL = M("1c2030 363c52 586078 848ea6 b8c0d4 eef2ff", TX.brushH, 1);
  const BARK = M("24100a 44200e 66341a 8a4c24 ac6a32 c88c4c", TX.woodH);
  const CUT = M("7c4818 b07830 d8a850 f4d080 fff0b8", TX.grit);
  const GLASS = M("183c6c 2870a8 48a8d8 90dcf4 e8fcff", null, 1);
  const RUBBER = M("08080f 14141f 24243a 3c3c54 5c5c78", TX.grit);
  const AMBER = M("8c3c08 d46c10 f8a020 ffd458 fff4b0", null, 1);
  const RED = M("6c0c18 a81824 dc3830 ff705c", null, 1);
  function cab() {
    poly([[14, 58], [22, 46], [56, 46], [58, 112], [10, 112], [10, 84]], GRN, 0.6, -0.3, -0.35);
    poly([[18, 60], [24, 52], [39, 52], [39, 78], [15, 78]], GLASS, 0.62, -0.4, -0.5, -0.2);
    line(22, 72, 32, 56, "#e8fcff", 2); line(27, 74, 33, 64, "#e8fcff", 1);
    poly([[43, 52], [52, 52], [52, 78], [43, 78]], GLASS, 0.5, -0.4, -0.5, -0.2);
    path([[41, 50], [41, 108], [55, 108]], "#0c5028", 1); path([[13, 82], [41, 82]], "#0c5028", 1);
    rect(31, 86, 7, 3, "#eef2ff"); rect(31, 89, 7, 1, "#1c2030");
    rect(10, 94, 10, 9, "#1c2030");
    for (let y = 95; y < 102; y += 2) rect(11, y, 8, 1, "#848ea6");
    ell(13, 88, 3.4, 3.8, AMBER);
    poly([[8, 104], [26, 104], [26, 115], [8, 115]], STL, 0.6, -0.2, -0.4);
    poly([[24, 40], [50, 40], [52, 46], [22, 46]], STL, 0.6, -0.2, -0.4);
    ell(31, 40, 5, 4, AMBER);
    cap(60, 30, 60, 104, 3.6, 3.6, STL); rect(56, 28, 9, 4, "#363c52");
    cap(12, 64, 12, 76, 2.4, 2.4, STL); line(12, 66, 18, 64, "#363c52", 2);
    for (const x of [16, 52]) ell(x, 64 + 0, 0.6, 0.6, "#b0f090");
  }
  function bed() {
    poly([[56, 104], [149, 104], [149, 114], [56, 114]], STL, 0.45, -0.2, -0.4);
    for (let x = 62; x < 152; x += 10) dot(x, 109, 1.3, "#eef2ff");
    rect(144, 107, 5, 5, "#dc3830");
  }
  function log(x0, x1, y, r, seed) {
    tube([[x0, y], [x1, y]], r, r, BARK);
    for (let i = 0; i < 9; i++) {
      const x = x0 + 4 + hash(i, seed) * (x1 - x0 - 16), yy = y - r + 3 + hash(seed, i) * (r * 2 - 6);
      line(x, yy, x + 4 + hash(i, i + seed) * 9, yy, "#24100a", 1);
      line(x, yy + 1, x + 4, yy + 1, "#c88c4c", 1);
    }
    ell(x1, y, r * 0.62, r + 0.4, "#44200e");
    ell(x1, y, r * 0.62 - 1.4, r - 1.4, CUT);
    ring(x1, y, r * 0.38, r * 0.62, "#b07830", 1);
    ring(x1, y, r * 0.18, r * 0.3, "#b07830", 1);
    line(x1, y, x1 + 2, y - r + 3, "#7c4818", 1);
  }
  function posts() {
    for (const x of [72, 104, 130]) {
      poly([[x, 50], [x + 5, 50], [x + 5, 106], [x, 106]], STL, 0.55, -0.7, -0.1);
      rect(x - 1, 48, 7, 3, "#b8c0d4");
    }
    for (const x of [73, 103]) { curve([[x, 56], [x + 16, 36], [x + 30, 56]], "#f8a020", 2); }
  }
  function wheel(x, ang) {
    const y = 130;
    D(() => {
      ell(x, y, 17, 17, RUBBER);
      for (let i = 0; i < 12; i++) { const t = ang + i * TAU / 12; line(x + Math.cos(t) * 13.5, y + Math.sin(t) * 13.5, x + Math.cos(t + 0.2) * 17, y + Math.sin(t + 0.2) * 17, "#08080f", 2); }
      ell(x, y, 10, 10, STL);
      ring(x, y, 7, 7, "#363c52", 1);
      for (let i = 0; i < 6; i++) { const t = ang + i * TAU / 6; dot(x + Math.cos(t) * 5.4, y + Math.sin(t) * 5.4, 1.5, "#1c2030"); }
      dot(x, y, 2.6, STL); dot(x - 1, y - 1, 0.8, "#ffffff");
    });
  }
  function scene(f, a) {
    const b = Math.round((1 - Math.cos(a * 4)) / 2 * 1.4);
    D(() => { rect(14, 110, 140, 10, "#14141f"); });
    P("bed", bed, 0, b);
    P("logs", () => {
      for (const q of [[68, 139, 95, 1], [66, 143, 77, 2], [71, 137, 60, 3], [76, 132, 45, 4]]) log(q[0], q[1], q[2], 9.2, q[3]);
    }, 0, b);
    P("posts", posts, 0, b);
    P("cab", cab, 0, b);
    D(() => {
      for (const x of [31, 96, 128]) ring(x, 130 + b * 0, 20, 20, "#0c5028", 3, Math.PI * 1.08, Math.PI * 1.92);
    });
    wheel(31, a * 2); wheel(94, a * 2); wheel(128, a * 2);
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      puff(61 + p * 30, 23 - Math.sin(p * Math.PI / 2) * 9, 2.4 + p * 3.6 - (p > 0.8 ? (p - 0.8) * 16 : 0));
    }
    for (let k = 0; k < 5; k++) {
      const x = 146 - ((f * 3 + k * 26) % 128);
      for (let i = 0; i < 9 - k % 3 * 2; i++) fx(x + i - 4, 152 + (k & 1) * 3, i < 3 ? "#b8a890" : "#8c7c68");
    }
    twk(f, 14, 22, 55, "#c0e8ff");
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
return timber_log_truck_hi;
}
]);
