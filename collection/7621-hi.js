window.pixelBatch("7621-hi",[
function(){
const gravy_boat_porcelain_hi = (() => {
  // 注ぎ口と受け皿が優雅な白磁のソースポット　12fps・48コマ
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

  const PORC = M("7c7ca8 a8acc8 d0d4e8 eef0fa ffffff", null, 1);
  const PORCD = M("68688c 9094b0 b8bcd4 d8dcec f0f2fc", null, 1);
  const GOLD = M("6c4004 a86c08 e0a418 fcd440 fff4a0", null, 1.4);
  const SAUCE = M("2c0c04 501804 7c2c08 a84810 d4741c f4a840", TX.soft, 1);
  const NAVY = M("101c60 24389c 4868d0 90b0f4", null, 0.6);
  function saucer() {
    ell(82, 134, 68, 17, PORCD);
    ell(82, 132, 66, 15.4, PORC);
    ell(82, 133, 52, 9.6, M("8488ac a8acc8 ccd0e4 eef0fa"));
    ring(82, 132, 65, 14.8, "#e0a418", 2);
    ring(82, 132, 65, 14.8, "#fff4a0", 1, Math.PI * 0.6, Math.PI * 1.3);
    ring(82, 132, 58, 12.6, "#a86c08", 1);
    for (let i = 0; i < 18; i++) { const t = i * TAU / 18; dot(82 + Math.cos(t) * 61.6, 132 + Math.sin(t) * 13.6, 1, "#4868d0"); }
  }
  const HULL = spline([[13, 56], [30, 68], [48, 72], [78, 74], [104, 70], [122, 66], [128, 76], [124, 96], [112, 112], [96, 119], [66, 119], [50, 110], [38, 92], [26, 76], [13, 56]], 8);
  function boat() {
    tube(spline([[118, 68], [132, 58], [144, 64], [146, 80], [139, 95], [122, 106]], 8), 6.4, 5.4, PORC);
    curve([[120, 66], [132, 57], [143, 62], [146, 79], [139, 95], [123, 106]], "#e0a418", 2);
    ell(121, 67, 5, 4, GOLD);
    poly([[68, 116], [94, 116], [96, 124], [106, 130], [56, 130], [66, 124]], PORCD, 0.62, -0.6, -0.2);
    ell(81, 130, 25, 4.4, PORC);
    ring(81, 130, 24, 4, "#e0a418", 2, 0, Math.PI);
    scan(10, 52, 132, 122, (x, y) => {
      if (!inside(HULL, x, y)) return 0;
      const u = (x - 80) / 52, v = (y - 90) / 32;
      let t = 0.66 - 0.28 * u - 0.24 * v - 0.16 * u * u;
      if (Math.hypot((x - 58) / 7, (y - 90) / 17) < 1) t += 0.2;
      if (!inside(HULL, x + 4, y + 5)) t -= 0.14;
      if (!inside(HULL, x + 1.5, y + 2)) t += 0.16;
      return shade(PORC, t, x, y);
    });
    curve([[30, 80], [42, 96], [54, 110], [68, 115], [96, 115], [112, 108], [122, 92]], "#e0a418", 1);
    for (const d of [-1, 1]) {
      curve([[84, 96], [84 + d * 11, 100], [84 + d * 22, 96], [84 + d * 28, 90], [84 + d * 24, 87], [84 + d * 22, 91]], "#24389c", 2);
      ell(84 + d * 14, 103, 5.4, 2.4, NAVY, d * 0.5);
      ell(84 + d * 16, 92, 4.6, 2, NAVY, -d * 0.6);
      dot(84 + d * 30, 97, 1.6, "#4868d0");
    }
    for (let k = 0; k < 6; k++) { const t = k * TAU / 6; ell(84 + Math.cos(t) * 5.6, 95 + Math.sin(t) * 5.6, 3.8, 2.8, NAVY, t); }
    dot(84, 95, 3, GOLD);
  }
  const RIM = spline([[13, 56], [30, 56], [52, 58], [82, 56], [106, 57], [122, 66], [106, 76], [80, 80], [52, 76], [30, 68], [13, 56]], 8);
  function opening() {
    poly(RIM, PORC, 0.8, -0.2, -0.2, 0);
    const inner = RIM.map(p => [70 + (p[0] - 70) * 0.9, 67 + (p[1] - 67) * 0.74]);
    poly(inner, PORCD, 0.3, 0.2, 0.5, 0);
    const sauce = RIM.map(p => [72 + (p[0] - 72) * 0.82, 70 + (p[1] - 67) * 0.54]);
    poly(sauce, SAUCE, 0.5, -0.3, -0.3, -0.12);
    path(RIM, "#e0a418", 2);
    curve([[14, 55], [30, 55], [52, 57], [82, 55], [106, 56], [120, 64]], "#fff4a0", 1);
  }
  function scene(f, a) {
    P("saucer", saucer);
    P("boat", boat);
    P("open", opening);
    D(() => {
      const s = Math.sin(a) * 7;
      curve([[46 + s, 68], [56 + s, 65], [70 + s, 66]], "#f4a840", 2);
      curve([[84 - s * 0.7, 72], [94 - s * 0.7, 70], [102 - s * 0.7, 66]], "#d4741c", 2);
      dot(76 + Math.cos(a) * 5, 70, 1.4, "#fff0c0");
      const bx = 92 + Math.sin(a) * 3;
      ring(bx, 68, 2 + Math.sin(a * 2), 1.6, "#f4a840", 1);
    }, "");
    steam(46, 52, 36, f, 0.05);
    steam(72, 50, 42, f, 0.37);
    steam(96, 52, 34, f, 0.7);
    twk(f, 10, 40, 92, "#c0d0ff");
    twk(f, 26, 136, 62, "#ffe060");
    twk(f, 40, 124, 134, "#ffe060");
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
return gravy_boat_porcelain_hi;
},
function(){
const fx_rainbow_meteor_drop_hi = (() => {
  // 七色の尾を引く星粒が中央へ降り注ぐ流星撃　12fps・48コマ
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

  const HUE = [
    M("70081c b41028 ec3440 ff787c ffd0c8", null, 1),
    M("8c5400 d08c00 fcc410 ffe858 fffcc0", null, 1),
    M("08582c 109444 30d064 88f498 e0ffe0", null, 1),
    M("0c2880 1854cc 3090f8 74ccff d8f4ff", null, 1),
    M("3c1070 6c24b4 a44cec d490ff f4dcff", null, 1)
  ];
  const DUSK = M("140c30 24164c 38246c 503890 7458b4", TX.grit);
  const HIT = [80, 122];
  const FROM = [[25, 44], [46, 25], [84, 23], [121, 27], [139, 48]];
  function circle() {
    ell(80, 136, 64, 17, DUSK);
    ring(80, 136, 60, 14.6, "#9c7cf0", 2);
    ring(80, 136, 46, 11, "#6c50c0", 1);
    for (let i = 0; i < 16; i++) {
      const t = i * TAU / 16, x = 80 + Math.cos(t) * 53, y = 136 + Math.sin(t) * 12.8;
      line(x - 2, y, x + 2, y, "#d8c8ff", 1); line(x, y - 1, x, y + 1, "#d8c8ff", 1);
    }
  }
  function starShape(x, y, R, rot) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const t = rot + i * Math.PI / 5 - Math.PI / 2, r = i & 1 ? R * 0.48 : R;
      p.push([x + Math.cos(t) * r, y + Math.sin(t) * r]);
    }
    return p;
  }
  function scene(f, a) {
    P("circle", circle);
    D(() => {
      for (let k = 0; k < 2; k++) {
        const p = (f / 12 + k / 2) % 1;
        ring(80, 135, 12 + p * 46, 3 + p * 11, p < 0.5 ? "#ffffff" : "#c0a8ff", p < 0.4 ? 2 : 1);
      }
    }, "");
    for (let i = 0; i < 5; i++) {
      const p = (f / 24 + [0, 0.6, 0.2, 0.8, 0.4][i]) % 1;
      const s = 0.12 + p * 0.88, m = HUE[i];
      const fx0 = FROM[i][0], fy0 = FROM[i][1];
      const x = fx0 + (HIT[0] + (i - 2) * 7 - fx0) * s * s, y = fy0 + (HIT[1] - fy0) * s * s;
      const tail = Math.max(0, s - 0.34), tx = fx0 + (HIT[0] + (i - 2) * 7 - fx0) * tail * tail, ty = fy0 + (HIT[1] - fy0) * tail * tail;
      D(() => {
        const mx = (x + tx) / 2, my = (y + ty) / 2;
        tube([[tx, ty], [mx, my], [x, y]], 0.8, 7, M("000000"));
        scan(Math.min(x, tx) - 8, Math.min(y, ty) - 8, Math.max(x, tx) + 8, Math.max(y, ty) + 8, (px0, py0) => {
          if (!g[py0 * N + px0]) return 0;
          const dx = x - tx, dy = y - ty, l2 = dx * dx + dy * dy || 1;
          const u = clamp(((px0 - tx) * dx + (py0 - ty) * dy) / l2, 0, 1);
          const off = Math.abs((px0 - tx) * dy - (py0 - ty) * dx) / Math.sqrt(l2);
          return shade(m, 0.18 + u * 0.66 - off * 0.05 + (off < 1.4 ? 0.26 : 0), px0, py0);
        });
      });
      D(() => {
        const rot = a * 2 + i;
        poly(starShape(x, y, 13, rot), m, 0.6, -0.4, -0.5, 0.22);
        poly(starShape(x, y, 6, rot), m, 0.95, -0.1, -0.1, 0);
        dot(x - 2, y - 2, 1.6, "#ffffff");
      });
      for (let k = 1; k <= 3; k++) {
        const q = Math.max(0, s - k * 0.11);
        const qx = fx0 + (HIT[0] + (i - 2) * 7 - fx0) * q * q + Math.sin(k * 2.4 + a * 3 + i) * 7, qy = fy0 + (HIT[1] - fy0) * q * q + Math.cos(k * 1.7 + i) * 3;
        fx(qx, qy, "#ffffff"); fx(qx - 1, qy, m.r[5]); fx(qx + 1, qy, m.r[5]); fx(qx, qy - 1, m.r[5]); fx(qx, qy + 1, m.r[5]);
      }
    }
    const burst = (f % 12) / 12;
    D(() => {
      const r = 13 + burst * 16;
      if (burst < 0.75) {
        const out = starShape(80, 126, r, burst);
        for (let i = 0; i < 10; i++) line(out[i][0], out[i][1], out[(i + 1) % 10][0], out[(i + 1) % 10][1], "#ffffff", burst < 0.4 ? 3 : 1);
      }
      poly(starShape(80, 127, 11 - burst * 5, -burst), M("c0b0f0 e8e0ff ffffff"), 0.8);
    }, "#6848c0");
    for (let k = 0; k < 8; k++) {
      const t = Math.PI + (k + 0.5) * Math.PI / 8, d = 14 + burst * 30;
      const x = 80 + Math.cos(t) * d * 1.5, y = 130 + Math.sin(t) * d * 0.8 + burst * burst * 10;
      if (burst < 0.8) { fx(x, y, "#ffffff"); fx(x, y + 1, HUE[k % 5].r[5]); fx(x + 1, y, HUE[k % 5].r[5]); }
    }
    twk(f, 14, 22, 104, "#ffd858");
    twk(f, 36, 142, 98, "#80d0ff");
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
return fx_rainbow_meteor_drop_hi;
},
function(){
const ui_web_focus_blur_lens_hi = (() => {
  // 枠の中央だけがくっきり際立つ焦点合わせUI　12fps・48コマ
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

  const BLUE = M("08206c 0c3cb0 1464e8 3c98ff 88ccff e0f4ff", TX.soft, 1);
  const METAL = M("12101f 221f38 3a3858 5c5c84 8c90b4 c8ccdc", TX.brushH, 1);
  const GLASS = M("041028 0a2450 104080 1c68b0 3ca0dc a0e4fc", null, 1);
  const GREEN = M("044420 0c8838 28d058 84ff98 e8ffe8", null, 1);
  function bracket(sx, sy) {
    const x = 82 + sx * 66, y = 82 + sy * 66, L = 33, W = 11;
    const X = u => x - sx * u, Y = v => y - sy * v;
    const pts = [[X(0), Y(6)], [X(2), Y(2)], [X(6), Y(0)], [X(L), Y(0)], [X(L), Y(W)], [X(W), Y(W)], [X(W), Y(L)], [X(0), Y(L)]];
    poly(pts, BLUE, 0.62, -0.3, -0.35, 0.26);
    line(X(4), Y(4), X(L - 4), Y(4), "#88ccff", 1); line(X(4), Y(4), X(4), Y(L - 4), "#88ccff", 1);
    dot(X(L - 4), Y(7), 1.6, "#e0f4ff"); dot(X(7), Y(L - 4), 1.6, "#e0f4ff");
  }
  function bokeh() {
    const list = [[50, 46, 13, "#f890b0"], [116, 50, 11, "#f8c850"], [48, 118, 12, "#68d098"], [118, 114, 14, "#a890f0"], [82, 29, 9, "#70c0f8"], [82, 137, 8, "#f8a070"], [27, 82, 8, "#b8d860"], [138, 82, 9, "#f890d8"]];
    for (const q of list) {
      scan(q[0] - q[2], q[1] - q[2], q[0] + q[2], q[1] + q[2], (x, y) => {
        const d = Math.hypot(x - q[0], y - q[1]) / q[2];
        if (d > 1) return 0;
        const th = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        return (d < 0.55 ? 0.85 : (1 - d) * 1.9) > th ? C(q[3]) : 0;
      });
    }
  }
  function lensBody() {
    ell(82, 82, 43, 43, METAL);
    ring(82, 82, 40, 40, "#12101f", 2);
    for (let i = 0; i < 60; i++) { const t = i * TAU / 60; line(82 + Math.cos(t) * 36, 82 + Math.sin(t) * 36, 82 + Math.cos(t) * 39, 82 + Math.sin(t) * 39, i % 2 ? "#8c90b4" : "#221f38", 1); }
    ell(82, 82, 34, 34, METAL);
    ell(82, 82, 30, 30, BLUE);
    ell(82, 82, 26, 26, M("04040c 12101f 221f38"));
    scan(58, 58, 106, 106, (x, y) => {
      const d = Math.hypot(x - 82, y - 82) / 23;
      if (d > 1) return 0;
      const dir = ((x - 82) * 0.6 + (y - 82) * 0.8) / 23;
      let t = 0.3 + dir * 0.34 - (d > 0.86 ? 0.14 : 0);
      if (((d * 4) % 1) < 0.14) t += 0.14;
      return shade(GLASS, t, x, y);
    });
    ring(82, 82, 18, 18, "#e0f4ff", 3, Math.PI * 1.08, Math.PI * 1.45);
    ring(82, 82, 17, 17, "#88ccff", 2, Math.PI * 0.14, Math.PI * 0.38);
    ell(72, 70, 4, 2.6, "#ffffff", -0.7);
    ring(82, 82, 42, 42, "#c8ccdc", 1, Math.PI * 1.05, Math.PI * 1.45);
  }
  function scene(f, a) {
    const pull = f < 12 ? 0 : f < 20 ? smooth((f - 12) / 8) : f < 38 ? 1 : 1 - smooth((f - 38) / 9);
    const locked = f >= 20 && f < 39;
    const o = locked ? 0 : Math.round(Math.sin(a * 2) * 2);
    P("bokeh", bokeh, o, -o, "");
    P("lens", lensBody);
    D(() => {
      const r = 46.5;
      for (let k = 0; k < 4; k++) {
        const t = a / 4 + k * TAU / 4;
        ring(82, 82, r, r, locked ? "#38e068" : "#3c98ff", 2, t + 0.25, t + 1.0);
      }
    }, "");
    const n = Math.round(pull * 11);
    for (const q of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      P("br" + q[0] + q[1], () => bracket(q[0], q[1]), -q[0] * n, -q[1] * n);
    }
    D(() => {
      const c = locked ? "#38e068" : "#e0f4ff";
      ring(82, 82, 9 - pull * 2, 9 - pull * 2, c, 1);
      for (const d of [-1, 1]) { line(82 + d * 12, 82, 82 + d * 16, 82, c, 2); line(82, 82 + d * 12, 82, 82 + d * 16, c, 2); }
      ell(82, 82, 3.6, 3.6, locked ? GREEN : M("8090b0 c8d4ec ffffff"));
    }, "#04142c");
    if (locked) {
      const t = f - 20;
      spark(82, 82, t < 10 ? [3, 6, 10, 13, 11, 9, 7, 5, 4, 2][t] : 2, "#84ff98");
      if (t < 8) D(() => ring(82, 82, 8 + t * 4, 8 + t * 4, "#84ff98", 1), "");
    }
    twk(f, 4, 60, 22, "#88ccff");
    twk(f, 40, 108, 144, "#88ccff");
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
return ui_web_focus_blur_lens_hi;
},
function(){
const magnetic_sand_hourglass_toy_hi = (() => {
  // 砂鉄がトゲトゲ育つ不思議な磁気砂時計　12fps・48コマ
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

  const WOOD = M("2c1204 502408 7c3c10 ac5c1c d48434 f4b060", TX.woodH, 0.8);
  const BRASS = M("4c2c04 805408 b88814 e8bc30 fce060 fffcc8", TX.brushV, 1.2);
  const GLASS = M("8cb0cc b0d0e4 d0e8f4 eafaff ffffff");
  const SAND = M("06060c 12121c 24242f 3c3c4c 60607c 9898b4", TX.grit, 1);
  const RED = M("6c0c18 ac1c24 e43c34 ff7c64", null, 1);
  const PROF = [[24, 32], [34, 35], [48, 32], [62, 20], [72, 7], [78, 5.4], [84, 7], [94, 21], [108, 34], [122, 36], [130, 33]];
  const half = y => {
    let i = 0;
    while (i < PROF.length - 2 && y > PROF[i + 1][0]) i++;
    const p = PROF[i], q = PROF[i + 1];
    return p[1] + (q[1] - p[1]) * clamp((y - p[0]) / (q[0] - p[0]), 0, 1);
  };
  function glassBack() {
    scan(40, 24, 124, 130, (x, y) => {
      const u = (x - 82) / half(y);
      if (Math.abs(u) > 1) return 0;
      let t = 0.62 - u * 0.14;
      if (Math.abs(u) > 0.86) t -= 0.36;
      return shade(GLASS, t, x, y);
    });
  }
  function glassShine() {
    for (const q of [[28, 58], [96, 122]]) {
      const pts = [], p2 = [];
      for (let y = q[0]; y <= q[1]; y += 4) { pts.push([82 - half(y) * 0.72, y]); if (y > q[0] + 6 && y < q[1] - 8) p2.push([82 + half(y) * 0.78, y]); }
      path(pts, "#ffffff", 3); path(p2, "#eafaff", 1);
    }
    line(64, 62, 72, 70, "#ffffff", 1);
  }
  function posts() {
    for (const x of [33, 131]) {
      tube([[x, 22], [x, 136]], 4, 4, BRASS);
      for (const y of [28, 79, 130]) ell(x, y, 6, 4, BRASS);
    }
    tube([[77, 78], [87, 78]], 3.4, 3.4, BRASS);
  }
  function wood() {
    poly([[30, 10], [134, 10], [140, 16], [140, 24], [24, 24], [24, 16]], WOOD, 0.6, -0.35, -0.45);
    ell(82, 11, 44, 4.4, WOOD);
    for (const x of [33, 131]) dot(x, 17, 3.4, BRASS);
    poly([[24, 128], [140, 128], [146, 134], [146, 150], [18, 150], [18, 134]], WOOD, 0.52, -0.35, -0.3);
    ell(82, 129, 56, 4.6, WOOD);
    rect(20, 138, 125, 1, "#f4b060"); rect(20, 147, 125, 1, "#502408");
    poly([[64, 137], [100, 137], [100, 147], [64, 147]], BRASS, 0.55, -0.4, -0.3);
    rect(68, 140, 14, 5, "#e43c34"); rect(82, 140, 14, 5, "#dce4f0"); rect(68, 140, 28, 1, "#ffffff");
    for (const x of [30, 134]) dot(x, 143, 3, BRASS);
  }
  function scene(f, a) {
    P("glassB", glassBack, 0, 0, "#54789c");
    const level = 46 + (1 - Math.cos(a)) * 5;
    D(() => {
      scan(48, 36, 116, 80, (x, y) => {
        const w = half(y) - 3;
        if (Math.abs(x - 82) > w) return 0;
        const top = level + Math.max(0, 12 - Math.abs(x - 82)) * 0.6 - Math.abs(x - 82) * 0.05;
        if (y < top) return 0;
        return shade(SAND, (y < top + 2 ? 0.66 : 0.34) - (x - 82) / 120 + (hash(x, y + f) > 0.96 ? 0.3 : 0), x, y);
      });
    }, "");
    D(() => {
      for (let y = 72; y < 106; y++) {
        const x = 82 + Math.round(Math.sin(y * 0.5 - a * 6) * 0.8);
        rect(x - 1, y, 3, 1, SAND.r[((y - f * 2) % 6 + 6) % 6 < 2 ? 5 : 2]);
      }
      for (let k = 0; k < 7; k++) {
        const y = 82 + ((f * 2 + k * 7) % 28), x = 82 + Math.sin(k * 3.1) * 5 * (y - 80) / 28;
        rect(x, y, 2, 2, SAND.r[3]);
      }
    }, "");
    D(() => {
      scan(48, 108, 116, 128, (x, y) => {
        const top = 124 - 13 * Math.exp(-Math.pow((x - 82) / 17, 2));
        if (Math.abs(x - 82) > half(y) - 3 || y < top) return 0;
        return shade(SAND, 0.4 - (x - 82) / 100 - (y - top) * 0.014, x, y);
      });
      const list = [[-27, 10, -0.5], [-21, 17, -0.34], [-13, 22, -0.22], [-6, 20, -0.08], [0, 28, 0], [7, 21, 0.1], [14, 23, 0.24], [21, 16, 0.36], [27, 10, 0.5]];
      list.forEach((q, i) => {
        const grow = 0.72 + 0.28 * Math.sin(a * 2 - Math.abs(q[0]) * 0.13);
        const bx = 82 + q[0], by = 124 - 13 * Math.exp(-Math.pow(q[0] / 17, 2)) + 3;
        const lean = q[2] + Math.sin(a * 3 + i * 1.3) * 0.07;
        const len = q[1] * grow, tx = bx + Math.sin(lean) * len, ty = by - Math.cos(lean) * len;
        poly([[bx - 4.2, by + 1], [tx, ty], [bx + 4.2, by + 1]], SAND, 0.42, -0.45, -0.2, 0.18);
        line(bx - 2, by - 2, tx, ty + 1, "#9898b4", 1);
        px(tx, ty, "#dce0f4");
      });
    }, "#06060c");
    P("shine", glassShine, 0, 0, "");
    P("posts", posts);
    P("wood", wood);
    twk(f, 6, 58, 36, "#a0e0ff");
    twk(f, 22, 108, 112, "#a0e0ff");
    twk(f, 36, 92, 141, "#ffe060");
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
return magnetic_sand_hourglass_toy_hi;
},
function(){
const snowshoe_racing_pair_hi = (() => {
  // 雪上を駆ける色鮮やかな競技スノーシュー　12fps・48コマ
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

  const ORG = M("701c00 b03800 e85c00 ff8c14 ffbc4c ffe4a0", TX.soft, 1.2);
  const BLK = M("08080f 14141f 242434 3a3a50 5c5c78 8c8ca8", TX.cloth, 0.6);
  const ALU = M("4c5470 7c87a4 b0bcd4 dce6f4 ffffff", TX.brushV, 1.2);
  const SNOW = M("7c98cc a4bce4 c8dcf4 e8f4ff ffffff", TX.soft);
  function shoe(cx, tilt) {
    const c = Math.cos(tilt), s = Math.sin(tilt);
    const R = (u, v) => [cx + u * c - v * 0.91 * s, 83 + u * s + v * 0.91 * c];
    const outline = spline([[0, -66], [17, -60], [26, -42], [28, -16], [24, 14], [17, 40], [7, 60], [0, 65], [-7, 60], [-17, 40], [-24, 14], [-28, -16], [-26, -42], [-17, -60], [0, -66]].map(p => R(p[0], p[1])), 6);
    for (const d of [-1, 1]) for (const v of [-34, -8, 18, 38]) {
      const e = v < 0 ? 27 : v < 30 ? 22 : 16;
      poly([R(d * e, v - 5), R(d * (e + 7), v), R(d * e, v + 5)], ALU, 0.5, -0.4, -0.3);
    }
    poly(outline, BLK, 0.42, -0.3, -0.2, 0);
    for (let v = -52; v < 54; v += 9) {
      const e = 24 - Math.max(0, v) * 0.34 - Math.max(0, -v - 36) * 0.5;
      path([R(-e, v), R(e, v + 7)], "#3a3a50", 1);
      path([R(e, v), R(-e, v + 7)], "#242434", 1);
    }
    const inner = outline;
    for (let i = 0; i < inner.length - 1; i++) cap(inner[i][0], inner[i][1], inner[i + 1][0], inner[i + 1][1], 4.2, 4.2, i > inner.length * 0.34 && i < inner.length * 0.66 ? BLK : ORG);
    path(spline([[-21, -44], [-13, -56], [0, -61], [12, -57]].map(p => R(p[0], p[1])), 6), "#ffe4a0", 1);
    for (const v of [-42, 30]) poly([R(-25, v - 4), R(25, v - 4), R(25, v + 4), R(-25, v + 4)], ALU, 0.6, -0.4, -0.5);
    poly([R(-13, -30), R(13, -30), R(15, 6), R(10, 22), R(-10, 22), R(-15, 6)], ORG, 0.55, -0.45, -0.3, 0.22);
    poly([R(-8, -24), R(8, -24), R(9, 8), R(-9, 8)], BLK, 0.5, -0.4, -0.3);
    for (const v of [-20, -7, 6]) {
      tube([R(-17, v + 2), R(0, v - 2), R(17, v + 2)], 3.6, 3.6, BLK);
      path([R(-14, v), R(0, v - 4), R(14, v)], "#ff8c14", 1);
      const b = R(9, v - 0.5);
      rect(b[0] - 3, b[1] - 3, 6, 6, "#dce6f4"); rect(b[0] - 1, b[1] - 1, 2, 2, "#4c5470");
    }
    tube([R(-9, 14), R(0, 22), R(9, 14)], 3, 3, BLK);
    for (const d of [-1, 1]) { const p = R(d * 19, -42); dot(p[0], p[1], 2.4, "#ffffff"); const q = R(d * 19, 30); dot(q[0], q[1], 2.4, "#ffffff"); }
    const lace = R(0, 44); ell(lace[0], lace[1], 6, 6, ALU); dot(lace[0], lace[1], 2.4, ORG);
  }
  function mound(x) {
    ell(x, 146, 34, 8, SNOW);
    ell(x - 16, 146, 13, 6, SNOW); ell(x + 18, 147, 14, 6, SNOW);
  }
  function scene(f, a) {
    P("m1", () => mound(46));
    P("m2", () => mound(118));
    const s = Math.sin(a * 2);
    const l = Math.round(Math.max(0, s) * 9), r = Math.round(Math.max(0, -s) * 9);
    P("s1", () => shoe(46, -0.13), 0, -l);
    P("s2", () => shoe(118, 0.13), 0, -r);
    for (let k = 0; k < 2; k++) {
      const t = (f - (k ? 0 : 12) + 48) % 24, cx = k ? 118 : 46;
      if (t < 11) {
        const u = t / 11;
        for (let i = 0; i < 9; i++) {
          const d = i - 4, x = cx + d * (5 + u * 3.6), y = 143 - Math.sin(u * Math.PI) * (13 + (i * 7) % 11) + u * u * 6;
          const size = u < 0.6 && i % 2 === 0 ? 2 : 1;
          D(() => dot(x, y, size + 0.4, "#ffffff"), "#6c88c4");
        }
      }
    }
    for (let i = 0; i < 14; i++) {
      const p = (f / 48 + hash(i, 8)) % 1;
      const x = 16 + hash(3, i) * 132 + Math.sin(p * TAU + i) * 4, y = 14 + p * 122;
      fx(x, y, "#88a8e0");
      if (i % 3 === 0) { fx(x - 1, y, "#a8c4f0"); fx(x + 1, y, "#a8c4f0"); fx(x, y - 1, "#a8c4f0"); fx(x, y + 1, "#a8c4f0"); }
    }
    twk(f, 14, 26, 44, "#a0d0ff");
    twk(f, 34, 140, 52, "#a0d0ff");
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
return snowshoe_racing_pair_hi;
},
function(){
const striped_boatneck_shirt_hi = (() => {
  // 白地に紺縞の爽やかなバスクシャツ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const white = M("7c80a8 aeb4d0 d8dcec f2f3fa ffffff", "knit");
  const navy = M("0c1232 17224e 243774 34529a 5a7cc0", "knit");
  const s1 = 0, s2 = 0, hs = 0;
  const striped = (ph, sway) => (x, y, t) => {
    const wy = y;
    const fold = Math.sin(x * 0.2 + y * 0.045 + ph) * 0.07 + Math.sin(y * 0.13 - x * 0.08 + sway * 0.12) * 0.05;
    return tone(wy > 50 && (wy - 52) % 13 < 6 ? navy : white, t + fold, x, y);
  };
  let cloth = cache.cloth;
  if (!cloth) {
  P(null, () => {
    poly([52, 30, 62, 36, 50, 68, 40 + s1 * 0.5, 96, 34 + s1, 128, 14 + s1, 121 + s2 * 0.3, 19 + s1 * 0.6, 92, 30, 52, 39, 36], striped(0.5, s1), 7);
  });
  P(null, () => {
    poly([112, 30, 102, 36, 114, 68, 124 + s2 * 0.5, 96, 130 + s2, 128, 150 + s2, 121 + s1 * 0.3, 145 + s2 * 0.6, 92, 134, 52, 125, 36], striped(2.4, s2), 7);
  });
  // 襟ぐりの内側（後ろ身頃）
  P("back", () => {
    poly([55, 30, 66, 26, 82, 24, 98, 26, 109, 30, 98, 38, 82, 41, 66, 38], M("4a4e78 6e739c 9ca1c2 c4c8de", "knit"), 3);
    box(77, 28, 10, 7, "#f4f0e4"); box(79, 30, 6, 1, "#8a86a0"); box(79, 32, 4, 1, "#8a86a0");
  });
  P(null, () => {
    poly([42, 33, 55, 29, 64, 36, 73, 39.5, 82, 40.5, 91, 39.5, 100, 36, 109, 29, 122, 33, 117, 60, 114, 88, 117 + hs * 0.5, 116,
      120 + hs, 141 + s2 * 0.4, 101 + hs, 144 - s1 * 0.5, 82 + hs, 141 + s2 * 0.5, 63 + hs, 144 + s1 * 0.4, 44 + hs, 140 - s2 * 0.4, 47 + hs * 0.5, 116, 50, 88, 47, 60], striped(1.3, hs), 8);
    // 襟と裾のステッチ
    curve([55, 30, 64, 37, 73, 40.5, 82, 41.5, 91, 40.5, 100, 37, 109, 30], "#ffffff", 2);
    curve([55, 34, 66, 42, 82, 45.5, 98, 42, 109, 34], "#9298bc", 1);
    curve([45 + hs, 135, 63 + hs, 139 + s1 * 0.4, 82 + hs, 136 + s2 * 0.5, 101 + hs, 139 - s1 * 0.5, 119 + hs, 136], "#8f9ac4", 1);
    curve([50, 36, 52, 50, 53, 66], "#8f96ba", 1);
    curve([114, 36, 112, 50, 111, 66], "#8f96ba", 1);
    curve([55, 74, 60, 92, 57 + hs * 0.5, 112], "#8188ae", 1);
    curve([109, 80, 104, 100, 108 + hs * 0.5, 126], "#8188ae", 1);
  });
  // 袖口のリブ
  for (const [x0, y0, x1, y1] of [[14 + s1, 121 + s2 * 0.3, 34 + s1, 128], [130 + s2, 128, 150 + s2, 121 + s1 * 0.3]]) {
    P(null, () => {
      poly([x0, y0 - 5, x1, y1 - 5, x1 - 1, y1 + 3, x0 + 1, y0 + 3], navy, 2);
      for (let k = 1; k < 6; k++) { const x = x0 + (x1 - x0) * k / 6, y = y0 + (y1 - y0) * k / 6; line(x, y - 4, x, y + 1, "#17224e", 1); }
    });
  }
    cloth = cache.cloth = fb.slice();
    fb.fill(0);
  }
  // 裾と袖を海風でなびかせる（下ほど大きく揺れる）
  const col = [];
  for (let x = 0; x < S; x++) col.push(Math.sin(a - x * 0.075) * 2.2);
  for (let y = 4; y < S - 4; y++) {
    const wt = Math.max(0, Math.min(1, (y - 40) / 90)), row = y * S;
    const l = Math.sin(a - y * 0.035) * 4 * wt, r = Math.sin(a - y * 0.035 - 1.1) * 4 * wt;
    const dl = Math.round(l * 1.2), dm = Math.round(l * 0.8), dn = Math.round(r * 0.8), dr = Math.round(r * 1.2);
    for (let x = 4; x < S - 4; x++) {
      const dx = x < 50 ? dl : x <= 82 ? dm : x <= 114 ? dn : dr;
      const c = cloth[row - Math.round(col[x] * wt) * S + x - dx];
      if (c) fb[row + x] = c;
    }
  }
  fx(() => {
    spark(139, 30, 6 * pulse(f, 4, 18), "#cfe8ff", "#5a7cc0");
    spark(27, 24, 5 * pulse(f, 26, 18), "#cfe8ff", "#5a7cc0");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return striped_boatneck_shirt_hi;
},
function(){
const guarana_berry_soda_hi = (() => {
  // 赤い実の泡が弾ける南米ガラナソーダ杯　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const soda = M("5c2004 93400a c86a0c ec9a14 ffc52c ffe468", "soft", 0.6);
  const glass = M("5f8fb0 93c2d8 c4e4ee eefaff ffffff", "soft", 0.8);
  const red = M("4c0614 8a0f1c c42020 ee3f2a ff7a4c", "skin", 1);
  const leaf = M("0f3a22 1c6030 2f8a38 62b843 a8de5c", "soft");
  P("glass", () => {
    poly([26, 50, 110, 50, 101, 142, 96, 148, 40, 148, 35, 142], glass, 4);
  });
  P("liquid", () => {
    poly([31, 62, 105, 62, 98, 136, 93, 140, 43, 140, 38, 136], (x, y, t) => tone(soda, t - 0.12 + (y - 62) / -260 + Math.sin(x * 0.16 + 1) * 0.08, x, y), 9);
    for (const [x, y, s, r] of [[52, 72, 20, 0.25], [76, 83, 18, -0.35], [57, 101, 15, 0.6]]) {
      const c = Math.cos(r) * s / 2, d = Math.sin(r) * s / 2;
      poly([x - c, y - d, x + d, y - c, x + c, y + d, x - d, y + c], M("d8820e f4ac24 ffd24c fff0a8 fffbe0", "soft"), 4);
    }
    // ガラスの反射と厚い底
    line(36, 66, 41, 126, "#fff7c2", 3);
    line(42, 66, 44, 96, "#ffe98a", 1);
    line(99, 68, 95, 120, "#ffd24c", 2);
    curve([44, 137, 68, 140, 92, 137], "#ffcf48", 2);
  });
  // 水面と泡
  P(null, () => {
    ell(68, 61, 37, 6, M("c86a0c ec9a14 ffc52c ffe468 fff4b0", "soft"));
    for (let i = 0; i < 13; i++) {
      const u = (i + 0.5) / 13, x = 35 + u * 66 + Math.sin(a + i * 2) * 1.5, p = pulse(f, (i * 11) % 48, 20);
      ell(x, 60 - p * 3 + (hash(i, 2) - 0.5) * 5, 1.5 + p * 3, 1.5 + p * 2.6, M("ec9a14 ffd24c fff0a8 ffffff", "soft", 1));
    }
  });
  for (let i = 0; i < 15; i++) {
    const t = ((f + i * 17) % 24) / 24, x = 40 + hash(i, 5) * 50 + Math.sin(t * 9 + i) * 2, y = 134 - t * 68, r = 1 + hash(i, 9) * 2.2;
    ell(x, y, r, r, "#ffe468");
    if (r > 1.8) { dot(x, y, "#ffb018"); dot(x - 1, y - 1, "#ffffff"); }
  }
  P("rim", () => {
    curve([26, 50, 36, 45, 68, 43, 100, 45, 110, 50, 100, 54, 68, 56, 36, 54, 26, 50], "#eefaff", 2);
    line(28, 52, 37, 140, "#ffffff", 2);
    line(108, 54, 101, 132, "#93c2d8", 1);
    line(42, 145, 94, 145, "#ffffff", 1);
  });
  fx(() => {
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48, x = 40 + i * 9 + Math.sin(a * 2 + i) * 3, y = 40 - t * 25;
      if (t < 0.72) {
        const r = i % 2 ? 2 : 3;
        for (let k = 0; k < 16; k++) dot(x + Math.cos(k / 16 * TAU) * r, y + Math.sin(k / 16 * TAU) * r, "#e08a10");
        dot(x - 1, y - 1, "#ffc52c");
      } else spark(x, y, 2, "#ffe468", "#e08a10");
    }
  });
  const bob = Math.round(Math.sin(a) * 1.5);
  P("leaves", () => {
    poly([114, 38, 116, 22, 128, 13, 144, 12, 140, 26, 128, 36], leaf, 4);
    curve([115, 37, 126, 26, 142, 14], "#bfe870", 1);
    for (let k = 0; k < 4; k++) line(119 + k * 5, 33 - k * 5, 126 + k * 4, 33 - k * 4, "#62b843", 1);
    tube([104, 56, 112, 42, 120, 38, 128, 56], 2, 2, M("3a1c08 6a3810 9a5c20", "soft"));
  });
  for (const [k, x, y, r, open] of [[0, 112, 50, 15, 1], [1, 134, 68, 13, 1], [2, 116, 82, 11, 0]]) {
    P("fruit" + k, () => {
      ell(x, y, r, r * 0.96, red);
      if (open) {
        ell(x - 1, y + 2, r * 0.68, r * 0.55, M("b8a890 e4dac4 fffaf0 ffffff", "soft"));
        ell(x - 1, y + 2, r * 0.4, r * 0.4, M("08040c 1c0c14 3c2028 7a5060", "soft", 1.4));
        box(x - 4, y - 1, 2, 2, "#ffffff");
        curve([x - r * 0.75, y - 1, x, y - r * 0.45, x + r * 0.75, y], "#ff8a58", 2);
      } else {
        curve([x - 4, y - r + 3, x + 1, y, x - 1, y + r - 2], "#7a0c18", 1);
        box(x - 6, y - 6, 3, 2, "#ffd0b0");
      }
    }, 0, k === 1 ? -bob : bob);
  }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return guarana_berry_soda_hi;
},
function(){
const beaded_curtain_arch_hi = (() => {
  // 虹色の木玉が揺れる入り口のビーズのれん　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const wood = M("2c140c 562a12 85461c b06c2c d89c50 f2c880", "wood", 0.4);
  const ramps = ["52061c 96101e d82a28 ff5c40 ffaa80", "6a2204 b04a08 ee7a10 ffa428 ffd478", "7a4a04 bc8408 f0bc14 ffe03c fff6a4",
    "083424 0e6234 1c9a44 4cc84c b0ee84", "0c1658 14349a 2064d4 40a0f4 a8e0ff"];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const x = 27 + i * 11, q = Math.abs(i - 5) / 5, len = Math.round(3 + 7 * Math.pow(q, 1.4));
    const sway = j => Math.sin(a - j * 0.42 + i * 0.5) * 3.6 * Math.min(1, j / 8);
    for (let j = 0; j <= len; j++) line(x + sway(j - 1), 25 + (j - 1) * 11, x + sway(j), 25 + j * 11, "#6a4028", 1);
    for (let j = 0; j < len; j++) {
      const c = (j + Math.abs(i - 5)) % 5;
      P("bead" + c, () => {
        ell(20, 20, 5.6, 5.6, M(ramps[c], "streak", 1.3));
        box(17, 17, 2, 2, "#ffffff");
        box(19, 15, 2, 1, "#3c1c10");
      }, x + sway(j) - 20, 35 + j * 11 - 20);
    }
    const ex = x + sway(len), ey = 33 + len * 11;
    P(null, () => {
      poly([ex - 2.5, ey - 1, ex + 2.5, ey - 1, ex + 4.5, ey + 5, ex - 4.5, ey + 5], wood, 2);
    });
  }
  P("bar", () => {
    rr(21, 15, 123, 14, 6, wood, 6);
    for (let i = 0; i < n; i++) {
      const x = 27 + i * 11;
      box(x - 2, 26, 4, 3, "#3c1c10");
      dot(x - 1, 26, "#f2c880");
    }
    curve([30, 20, 50, 22, 70, 20], "#562a12", 1);
    curve([96, 23, 114, 20, 136, 22], "#562a12", 1);
    ell(51, 22, 3, 2, "#562a12"); ell(118, 20, 2, 1.5, "#562a12");
  });
  P("knobs", () => {
    for (const x of [21, 143]) {
      ell(x, 22, 9, 9, wood);
      ell(x, 22, 4, 4, M("7a4a04 c8901c ffd450 fff6b0", "soft", 1.2));
    }
    rr(26, 13, 6, 18, 2, M("7a4a04 bc8408 f0bc14 fff6a4", "brush", 1), 2);
    rr(133, 13, 6, 18, 2, M("7a4a04 bc8408 f0bc14 fff6a4", "brush", 1), 2);
  });
  fx(() => {
    spark(34, 46, 5 * pulse(f, 6, 14), "#ffffff", "#8a5a14");
    spark(130, 82, 5 * pulse(f, 24, 14), "#ffffff", "#8a5a14");
    spark(82, 40, 4 * pulse(f, 38, 12), "#ffffff", "#8a5a14");
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beaded_curtain_arch_hi;
},
function(){
const quilt_batting_roll_hi = (() => {
  // ふんわり真っ白な中綿キルト芯のロール　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const wad = M("8486b0 b0b4d4 d6d8ee f0f0fa ffffff ffffff", "fluff");
  const inner = M("70709c 9a9cc0 c6c8e2 e8e8f4 ffffff", "fluff");
  const band = M("08424c 0e6a70 1a9a92 40c4ac 96ead0", "weave");
  const bob = Math.round(Math.sin(a * 2) * 1.6), sw = Math.sin(a);
  // ほどけた端のシート
  const k4 = f >> 2, wa = k4 / 12 * TAU, wv = Math.round(Math.sin(wa) * 3) / 3;
  P("sheet" + k4, () => {
    const a = wa, sw = wv;
    poly([46, 106, 126, 108, 142, 122, 150 + sw, 138 - sw * 3, 128, 145, 96, 141, 66, 146, 34, 140, 38, 122], wad, 9);
    for (let i = 0; i < 30; i++) ell(36 + i * 3.8, 141 + Math.sin(i * 2.3 + a) * 1.2 + (i > 25 ? -(i - 25) * 1.4 : 0), 3.6, 3, wad);
    curve([48, 122, 76, 127, 106, 123, 138, 130], "#9a9cc0", 1);
    curve([58, 134, 84, 137, 114, 133], "#b0b4d4", 1);
  });
  // めくれた角
  P("flap" + k4, () => {
    const sw = wv;
    poly([122, 140, 133, 127 - sw * 3, 150 + sw, 124 - sw * 4, 152 + sw, 137 - sw * 3, 138, 145], inner, 6);
    curve([126, 140, 136, 132 - sw * 3, 150 + sw, 128 - sw * 4], "#ffffff", 2);
  });
  // 本体の筒
  P("body", () => {
    poly([48, 34, 122, 34, 134, 40, 142, 56, 144, 74, 141, 94, 132, 108, 120, 114, 48, 114], (x, y, t) => {
      const u = (y - 74) / 41;
      return tone(wad, 0.16 + 0.8 * Math.max(0, -u * 0.62 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.72) - (x > 128 ? (x - 128) / 60 : 0) + (u > 0.82 ? 0.1 : 0), x, y);
    }, 0);
    for (let i = 0; i < 17; i++) {
      ell(52 + i * 4.6, 36 + Math.sin(i * 2.1) * 1.3, 4.6, 4, wad);
      ell(52 + i * 4.5, 112 + Math.sin(i * 1.7) * 1.3, 4.6, 4, inner);
    }
    curve([60, 52, 88, 49, 114, 54, 134, 50], "#c6c8e2", 1);
    curve([56, 96, 84, 101, 112, 97, 136, 92], "#9a9cc0", 1);
    curve([126, 40, 134, 56, 135, 80, 126, 108], "#b0b4d4", 1);
  }, 0, bob);
  // 渦巻きの断面
  P("end", () => {
    ell(46, 74, 29, 41, inner);
    for (let i = 0; i < 30; i++) {
      const t = i / 30 * TAU;
      ell(46 + Math.cos(t) * 27, 74 + Math.sin(t) * 39, 4, 4, inner);
    }
    const sp = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90 * TAU * 3.1 + 1.2, r = 1 - i / 100;
      sp.push(46 + Math.cos(t) * 26 * r, 74 + Math.sin(t) * 37 * r);
    }
    for (let i = 0; i < sp.length - 3; i += 2) {
      line(sp[i] + 1, sp[i + 1] + 2, sp[i + 2] + 1, sp[i + 3] + 2, "#ffffff", 2);
      line(sp[i], sp[i + 1], sp[i + 2], sp[i + 3], "#7a7ca8", 2);
    }
    ell(46, 74, 2, 3, "#565884");
  }, 0, bob);
  P("band", () => {
    poly([87, 30, 107, 30, 111, 50, 112, 74, 110, 100, 105, 118, 86, 118, 91, 100, 93, 74, 92, 50], band, 4);
    line(92, 32, 97, 50, "#96ead0", 1); line(97, 50, 98, 90, "#96ead0", 1);
    rr(94, 62, 16, 26, 3, M("c0a878 e8d8b0 fff6dc ffffff", "grain"), 2);
    for (const [x, y] of [[102, 69], [98, 74], [106, 74], [102, 79]]) ell(x, y, 2.6, 2.6, "#e0607a");
    ell(102, 74, 2, 2, "#ffd450");
    box(97, 84, 10, 1, "#8a7a58");
  }, 0, bob);
  // まち針
  P("pins", () => {
    line(128, 52, 140, 24, "#8c94b0", 2);
    line(129, 51, 140, 25, "#eef2ff", 1);
    ell(141, 21, 6.5, 6.5, M("52061c 96101e d82a28 ff5c40 ffaa80", "soft", 1.4));
    line(72, 40, 66, 18, "#8c94b0", 2);
    ell(65, 17, 5.5, 5.5, M("7a4a04 bc8408 f0bc14 ffe03c fff6a4", "soft", 1.4));
  }, 0, bob);
  fx(() => {
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48, x = [18, 150, 30, 118, 152, 14][i] + Math.sin(a + i) * 3, y = [50, 62, 24, 22, 96, 100][i] - t * 8;
      if (t < 0.6) { ell(x, y, 2, 1.6, "#ffffff"); line(x - 2, y + 2, x + 2, y + 2, "#8486b0", 1); }
    }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quilt_batting_roll_hi;
},
function(){
const kokyu_bowed_lute_hi = (() => {
  // 弓で弾く日本唯一の擦弦楽器胡弓　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N), zb = new Float32Array(N);
  const cache = {}, colors = {}, mats = {}, late = [];
  let g = fb, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  // 紫を帯びた影色
  function dim(c, k) { return pack((c & 255) * k + 10 | 0, (c >> 8 & 255) * k + 5 | 0, (c >> 16 & 255) * k + 20 | 0); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減）
  const TX = {
    flat: () => 0,
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.08,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.09 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.09,
    wood: (x, y) => { const w = y * 0.6 + noise(x * 0.04, y * 0.09) * 8, q = w - Math.floor(w / 3) * 3; return (q < 0.6 ? -0.14 : q < 1.1 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.1; },
    woodv: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.85) - 0.5) * 0.15,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.08,
    knit: (x, y) => { const u = x & 3, q = (y + (u < 2 ? u : 3 - u)) % 4; return (q === 0 ? -0.075 : q === 1 ? 0.04 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.06; },
    stone: (x, y) => (noise(x * 0.12, y * 0.14) - 0.5) * 0.34 + (noise(x * 0.42, y * 0.42) - 0.5) * 0.2,
    fluff: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 + (noise(x * 0.55 + y * 0.2, y * 0.3) - 0.5) * 0.16,
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? -0.12 : 0),
    streak: (x, y) => (noise(x * 0.75, y * 0.05) - 0.5) * 0.13
  };
  function M(list, tex, spec) {
    const key = list + tex + spec;
    let m = mats[key];
    if (m) return m;
    const src = list.split(" ").map(h => C("#" + h)), r = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(src[i], src[i + 1], k / 3));
    r.push(src[src.length - 1]);
    return (mats[key] = { r: r, tex: TX[tex || "soft"], spec: spec || 0 });
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const n = m.r.length;
    const k = Math.floor(t * (n - 1) + 0.5);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // m は色文字列・材質・関数(x,y,明るさ)のいずれか
  function paint(m, t, x, y) { return typeof m === "object" ? tone(m, t, x, y) : typeof m === "function" ? m(x, y, t) : C(m); }
  function put(x, y, c) {
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), typeof c === "string" ? C(c) : c); }
  function box(x, y, w, h, c) {
    const col = typeof c === "string" ? C(c) : c;
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function light(nx, ny, nz) { const d = -0.45 * nx - 0.6 * ny + 0.66 * nz; return d > 0 ? d : 0; }
  function volume(m, nx, ny, d2, x, y) {
    if (typeof m === "string") return C(m);
    const nz = Math.sqrt(Math.max(0, 1 - d2));
    let t = 0.12 + 0.76 * light(nx, ny, nz);
    if (ny > 0.35 && d2 > 0.7) t += 0.11;
    if (m.spec) { const h = -0.26 * nx - 0.36 * ny + 0.9 * nz; if (h > 0.93) t += (h - 0.93) * 8 * m.spec; }
    return paint(m, t, x, y);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d <= 1) put(x, y, volume(m, u * ca - v * sa, u * sa + v * ca, d, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s, ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, d = ex * ex + ey * ey;
        if (d <= 1) put(x, y, volume(m, ex, ey, d, x, y));
      }
    }
  }
  function spline(p, n) {
    const out = [], last = p.length / 2 - 1;
    const at = (i, k) => p[Math.max(0, Math.min(last, i)) * 2 + k];
    for (let i = 0; i < last; i++) {
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        for (let k = 0; k < 2; k++) {
          const a = at(i - 1, k), b = at(i, k), c = at(i + 1, k), d = at(i + 2, k);
          out.push(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3));
        }
      }
    }
    out.push(p[last * 2], p[last * 2 + 1]);
    return out;
  }
  // なめらかな管。太さは r0 から r1 へ
  function tube(pts, r0, r1, m) {
    const p = spline(pts, 6), n = p.length / 2, R = Math.max(r0, r1);
    let a = S, b = S, c = 0, d = 0;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    a = Math.max(0, Math.floor(a - R)); b = Math.max(0, Math.floor(b - R)); c = Math.min(S - 1, Math.ceil(c + R)); d = Math.min(S - 1, Math.ceil(d + R));
    for (let y = b; y <= d; y++) zb.fill(9, y * S + a, y * S + c + 1);
    const nxs = [], nys = [];
    for (let i = 0; i < n - 1; i++) {
      const x0 = p[i * 2], y0 = p[i * 2 + 1], dx = p[i * 2 + 2] - x0, dy = p[i * 2 + 3] - y0, L = dx * dx + dy * dy || 1;
      const w = r0 + (r1 - r0) * (i / (n - 1));
      for (let y = Math.max(b, Math.floor(Math.min(y0, y0 + dy) - w)); y <= Math.min(d, Math.max(y0, y0 + dy) + w); y++) {
        for (let x = Math.max(a, Math.floor(Math.min(x0, x0 + dx) - w)); x <= Math.min(c, Math.max(x0, x0 + dx) + w); x++) {
          let s = ((x - x0) * dx + (y - y0) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = (x - x0 - s * dx) / w, ey = (y - y0 - s * dy) / w, q = ex * ex + ey * ey, j = y * S + x;
          if (q <= 1 && q < zb[j]) { zb[j] = q; nxs[j] = ex; nys[j] = ey; }
        }
      }
    }
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const j = y * S + x; if (zb[j] <= 1) put(x, y, volume(m, nxs[j], nys[j], zb[j], x, y)); }
  }
  // 角丸の板。bev は面取りの幅
  function rr(x0, y0, w, h, r, m, bev) {
    const cx = x0 + (w - 1) / 2, cy = y0 + (h - 1) / 2, hx = (w - 1) / 2 + 0.25, hy = (h - 1) / 2 + 0.25, B = bev === undefined ? 3 : bev;
    for (let y = Math.ceil(cy - hy); y <= cy + hy; y++) {
      for (let x = Math.ceil(cx - hx); x <= cx + hx; x++) {
        const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r;
        const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
        const e = r - len - Math.min(Math.max(qx, qy), 0);
        if (e < 0) continue;
        let nx = 0, ny = 0;
        if (e < B) {
          const k = (1 - e / B) * 0.82;
          if (len > 0) { nx = ax / len; ny = ay / len; } else if (qx > qy) nx = 1; else ny = 1;
          nx *= x < cx ? -k : k; ny *= y < cy ? -k : k;
        }
        const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - x0) / w) * 0.12 + (0.5 - (y - y0) / h) * 0.18;
        put(x, y, paint(m, t, x, y));
      }
    }
  }
  // 多角形。p は x,y の並び
  function poly(p, m, bev) {
    const n = p.length / 2, B = bev === undefined ? 3 : bev;
    let a = 999, b = 999, c = -999, d = -999;
    for (let i = 0; i < n; i++) { a = Math.min(a, p[i * 2]); c = Math.max(c, p[i * 2]); b = Math.min(b, p[i * 2 + 1]); d = Math.max(d, p[i * 2 + 1]); }
    for (let y = Math.ceil(b); y <= d; y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = p[i * 2], yi = p[i * 2 + 1], xj = p[j * 2], yj = p[j * 2 + 1];
        if ((yi <= s) !== (yj <= s)) xs.push(xi + (s - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          let nx = 0, ny = 0;
          if (B > 0 && typeof m !== "string") {
            let best = B * B, gx = 0, gy = 0;
            for (let i = 0, j = n - 1; i < n; j = i++) {
              const x0 = p[j * 2], y0 = p[j * 2 + 1], dx = p[i * 2] - x0, dy = p[i * 2 + 1] - y0;
              let u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
              u = u < 0 ? 0 : u > 1 ? 1 : u;
              const ex = x0 + u * dx - x, ey = y0 + u * dy - y, q = ex * ex + ey * ey;
              if (q < best) { best = q; gx = ex; gy = ey; }
            }
            const e = Math.sqrt(best);
            if (e < B && e > 0.01) { const k2 = (1 - e / B) * 0.82 / e; nx = gx * k2; ny = gy * k2; }
          }
          const t = 0.14 + 0.74 * light(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))) + (0.5 - (x - a) / (c - a || 1)) * 0.12 + (0.5 - (y - b) / (d - b || 1)) * 0.18;
          put(x, y, paint(m, t, x, y));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c, W = w || 1, h = (W - 1) >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      if (W === 1) put(x, y, col);
      else for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 2; i < p.length; i += 2) line(p[i - 2], p[i - 1], p[i], p[i + 1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // きらめき
  function spark(x, y, r, c, edge) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    const pts = [[0, 0]];
    for (let k = 1; k <= r; k++) pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
    if (r > 2) pts.push([1, 1], [-1, 1], [1, -1], [-1, -1]);
    const e = C(edge || "#b9701c"), col = C(c || "#fff6b0");
    for (const q of pts) for (const o of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + q[0] + o[0], Y = y + q[1] + o[1];
      if (!g[Y * S + X]) put(X, Y, e);
    }
    for (const q of pts) put(x + q[0], y + q[1], Math.abs(q[0]) + Math.abs(q[1]) < 2 ? C("#ffffff") : col);
  }
  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば描画結果を再利用
  function P(key, fn, ox, oy) {
    let L = key ? cache[key] : null;
    if (!L) {
      const prev = g;
      g = tmp; bx0 = by0 = S; bx1 = by1 = 0;
      fn();
      g = prev;
      const idx = [], col = [], ol = [], oc = [], sh = [];
      for (let y = Math.max(0, by0 - 1); y <= Math.min(S - 1, by1 + 3); y++) {
        for (let x = Math.max(0, bx0 - 1); x <= Math.min(S - 1, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); continue; }
          const q = tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S];
          if (q) { ol.push(i); oc.push(dim(q, 0.36)); }
          else if (tmp[i - S * 3 - 2] || tmp[i - S * 2 - 1]) sh.push(i);
        }
      }
      for (const i of idx) tmp[i] = 0;
      L = { idx: idx, col: col, ol: ol, oc: oc, sh: sh };
      if (key) cache[key] = L;
    }
    const d = Math.round(oy || 0) * S + Math.round(ox || 0);
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.oc[i]; }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  // 外周の輪郭を付けた後に描くもの（湯気・光など）
  function fx(fn) { late.push(fn); }
  function pulse(f, at, len) { const t = (f - at + 48) % 48; return t < len ? Math.sin((t + 0.5) / len * Math.PI) : 0; }
  function ink() {
    for (let i = 0; i < N; i++) {
      let c = fb[i];
      if (!c) {
        const q = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - S * 2];
        c = q ? dim(q, 0.2) : 0;
      }
      data[i] = c;
    }
  }

  function scene(f, a) {
  const wood = M("240c08 481a0c 723014 9c4c1e c87830 eaa858", "woodv", 0.8);
  const lacq = M("08040c 160c16 2a1826 48303e 7c5c6c", "soft", 1.2);
  const ivory = M("8c7450 c0a878 e8d8b0 fff4d8 ffffff", "streak", 0.6);
  const skin = M("a89c90 d0c6b8 ebe4d8 faf6ee ffffff", "skin");
  const gold = M("6a3c08 a8701a dca830 ffd860 fff4b0", "soft", 1.2);
  P("neck", () => {
    poly([77, 30, 87, 30, 88, 94, 76, 94], lacq, 4);
    line(79, 34, 79, 92, "#6c4c60", 1);
    // 天神（反った頭部）
    tube([82, 34, 82, 24, 79, 17, 72, 13], 6, 4, lacq);
    tube([79, 17, 72, 13, 67, 17], 4, 2.5, lacq);
    box(75, 29, 14, 3, gold.r[8]);
    box(80, 19, 3, 9, "#06020a");
  });
  P("pegs", () => {
    for (const [y, s] of [[24, -1], [36, 1], [48, -1]]) {
      tube([82 + s * 5, y, 82 + s * 15, y - 1], 2.6, 3, wood);
      poly([82 + s * 14, y - 5, 82 + s * 29, y - 7, 82 + s * 31, y + 4, 82 + s * 14, y + 3], wood, 3);
      for (let k = 0; k < 3; k++) line(82 + s * (18 + k * 4), y - 5, 82 + s * (18 + k * 4), y + 2, "#481a0c", 1);
      ell(82 + s * 31, y - 1.5, 2.6, 5.6, ivory);
    }
  });
  P("spike", () => {
    tube([82, 136, 82, 147], 3, 2.5, lacq);
    ell(82, 147, 3.5, 3, gold);
  });
  P("body", () => {
    poly([50, 92, 66, 88, 98, 88, 114, 92, 117, 114, 114, 136, 98, 140, 66, 140, 50, 136, 47, 114], wood, 7);
    rr(57, 96, 51, 37, 7, skin, 4);
    for (const [x, y] of [[53, 94], [111, 94], [53, 134], [111, 134]]) ell(x, y, 2.6, 2.6, gold);
    curve([60, 99, 57, 114, 60, 130], "#8c7450", 1);
    // 駒
    poly([73, 119, 91, 119, 94, 126, 87, 124, 77, 124, 70, 126], ivory, 2);
    rr(72, 90, 20, 6, 2, lacq, 2);
    poly([74, 133, 90, 133, 86, 144, 78, 144], M("52061c 96101e d82a28 ff7a5c", "weave"), 2);
  });
  // 弦（弓が動く間は震える）
  const vib = Math.cos(a * 2);
  for (let i = -1; i <= 1; i++) {
    const w = Math.abs(vib) > 0.25 ? ((f + i + 3) % 2 ? 1.6 : -1.6) : 0;
    curve([82 + i * 2, 28, 82 + i * 3 + w, 72, 82 + i * 3, 120, 82 + i, 134], i ? "#f0c850" : "#fff6c0", 1);
  }
  // 長い弓
  const bx = Math.round(Math.sin(a) * 7);
  P("bow", () => {
    tube([31, 103, 55, 94, 88, 93, 116, 99, 138, 108], 1.8, 2.6, M("2a1008 5a2812 8c4a20 c07c38 f0bc70", "soft", 1));
    line(32, 108, 130, 116, "#8c7450", 2);
    line(32, 106, 130, 114, "#fffdf2", 2);
    line(36, 108, 122, 115, "#d8ccb0", 1);
    cap(31, 103, 32, 109, 2.4, 2.4, ivory);
    tube([135, 108, 126, 116], 3.6, 3.2, lacq);
    ell(135, 108, 3, 3, gold);
  }, bx, 0);
  // 房
  P(null, () => {
    const x = 136 + bx, sw = Math.sin(a - 1) * 4;
    ell(x, 112, 3, 3, gold);
    for (let k = -3; k <= 3; k++) curve([x, 113, x + k + sw * 0.4, 124, x + k * 1.6 + sw, 136 - Math.abs(k)], k % 2 ? "#ee3f2a" : "#b01828", 2);
    box(x - 2, 115, 5, 2, "#ffd860");
  });
  fx(() => {
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      if (t > 0.82) continue;
      const x = Math.round([34, 130, 40][i] + Math.sin(t * 8 + i) * 5), y = Math.round([76, 72, 60][i] - t * 42);
      P(null, () => {
        ell(x, y, 4, 3, M("7a4a04 c8901c ffd450 fff6b0", "soft"), -0.4);
        line(x + 3, y - 1, x + 3, y - 14, "#f0bc14", 2);
        curve([x + 4, y - 14, x + 9, y - 10, x + 8, y - 5], "#f0bc14", 2);
      });
    }
  });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); late.length = 0; g = fb;
    scene(f, f / 48 * TAU);
    ink();
    g = data;
    for (const fn of late) fn();
    g = fb;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kokyu_bowed_lute_hi;
}
]);
