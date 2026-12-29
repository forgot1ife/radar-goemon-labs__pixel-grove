window.pixelBatch("7901-hi",[
function(){
const peak_flow_meter_hi = (() => {
    // 息の強さを測る喘息用ピークフロー計　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.945;
  const WHITE = M("6f7098 9a9cbc c3c6da e2e4ee f7f7fb ffffff", TX.soft, 1);
  const BLUE = M("1d2f66 2a4c96 3a72c4 5a9ee2 93c8f4 d2ecff", TX.soft, 1);
  const GREY = M("34344e 52536e 767892 a0a3b8 caccda eeeff6", TX.brush, 1);
  const RED = M("5e0c1e 92142a c8252f ee4a3c ff8a66 ffd0b0", TX.soft, 1);
  function tubeBody() {
    // 本体の横向き円筒
    rr(27, 48, 118, 50, 14, WHITE, 0);
    scan(27, 48, 144, 97, (x, y) => {
      if (!g[y * N + x]) return 0;
      const v = (y - 72.5) / 25.5;
      return lit(WHITE, 0, v, Math.sqrt(Math.max(0, 1 - v * v)), x, y);
    });
    line([[38, 55], [134, 55]], "#ffffff", 2);
    line([[36, 90], [136, 90]], "#b4b7d0", 1);
  }
  function scale() {
    rr(40, 62, 96, 26, 4, "#41395c");
    rr(42, 64, 92, 22, 3, "#f4f1e8", 0);
    const bands = [[46, 73, "1f7a48 2fa45a 58c96c 9ae68c"], [74, 101, "b07a10 e0a414 ffd030 fff088"], [102, 129, "8c1426 c22430 ee4440 ff8c74"]];
    for (const [a, b, c] of bands) {
      rr(a, 74, b - a + 1, 11, 1, M(c, TX.soft), 3, 0.65);
      line([[a + 1, 75], [b - 2, 75]], c.split(" ")[3].replace(/^/, "#"), 1);
    }
    for (let i = 0; i <= 20; i++) {
      const x = 46 + i * 83 / 20;
      line([[x, 65], [x, i % 5 === 0 ? 72 : 69]], "#3a3050", i % 5 === 0 ? 2 : 1);
    }
  }
  function endcaps() {
    lathe(150, 54, 92, 5, GREY, 3);
    part(() => { rr(137, 44, 14, 58, 5, BLUE, 5); for (let y = 51; y <= 94; y += 6) { line([[139, y], [148, y]], "#1d2f66"); line([[139, y + 1], [148, y + 1]], "#93c8f4"); } });
    part(() => { rr(21, 45, 14, 56, 5, BLUE, 5); line([[25, 50], [25, 94]], "#d2ecff", 2); });
  }
  function mouth() {
    rr(8, 56, 17, 34, 6, BLUE, 6);
    ell(10, 73, 4, 14, "#1d2f66");
    ell(11, 74, 2.4, 10, "#101838");
    line([[16, 60], [23, 60]], "#d2ecff", 2);
  }
  function grip() {
    rr(52, 96, 34, 54, 9, BLUE, 8);
    for (let y = 108; y <= 138; y += 8) {
      rr(55, y, 28, 5, 2, M("16244e 223a7a 3a72c4 5a9ee2", TX.soft), 2);
      line([[57, y + 5], [80, y + 5]], "#93c8f4");
    }
    rr(48, 96, 42, 9, 3, GREY, 3);
    rr(56, 147, 26, 7, 3, GREY, 3);
  }
  function scene(f, a) {
    // 指標の位置：一気に跳ねて滑らかに戻る
    let k;
    if (f < 6) k = 0;
    else if (f < 14) k = 1 - Math.pow(1 - (f - 6) / 8, 3);
    else if (f < 24) k = 1 + Math.sin((f - 14) * 1.3) * 0.03 * (24 - f) / 10;
    else { const t = (f - 24) / 24; k = 1 - t * t * (3 - 2 * t); }
    const x = Math.round(48 + k * 74);
    S("grip", grip);
    S("mouth", mouth);
    S("body", tubeBody);
    S("scale", scale);
    S("caps", endcaps);
    S("slot", () => { rr(40, 49, 94, 6, 2, "#4a4266"); line([[42, 54], [131, 54]], "#d8dae8"); });
    part(() => {
      poly([[x - 3, 50], [x + 3, 50], [x, 74]], RED, 2);
      rr(x - 9, 30, 19, 17, 5, RED, 5);
      rr(x - 5, 46, 11, 9, 2, RED, 3);
      for (let i = -4; i <= 4; i += 4) line([[x + i, 34], [x + i, 42]], "#92142a", 1);
      line([[x - 5, 32], [x + 3, 32]], "#ffd0b0", 2);
    }, "#3c0814");
    if (f >= 5 && f < 17) {
      fx(() => {
        for (let i = 0; i < 3; i++) {
          const t = (f - 5 - i) / 9;
          if (t < 0 || t > 1) continue;
          const y = 34 - i * 7 + t * 2, xx = 8 + t * 14 + i * 3;
          part(() => curve([[xx - 2, y + 9], [xx + 5, y + 5], [xx + 12, y + 6], [xx + 14, y + 2]], "#d2ecff", 2), "#3a72c4");
        }
        if (f >= 11 && f < 17) spark(x + 16, 28, 8 - Math.abs(f - 13) * 2);
      });
    }
    twinkle(f, 30, 131, 56, 5, "#b8e4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return peak_flow_meter_hi;
},
function(){
const toy_cloth_activity_cube_hi = (() => {
    // 鏡や紐が付いた柔らかい布製の知育キューブ　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.89; OY = 1;
  const RED = M("6c1030 a01c3a d8303c f45a48 ff8a68 ffc0a0", TX.weave);
  const YEL = M("a86a10 d69814 f8c022 ffdc48 fff088 fffbd0", TX.weave);
  const BLU = M("14246a 1e3c9a 2a5cc8 4286e8 74b4f8 bce0ff", TX.weave);
  const GRN = M("0e5438 16804a 2cac52 62d060 a8ee7c", TX.weave);
  const PNK = M("8c1c62 c23486 ee5ca8 ff90c4 ffcce4", TX.weave);
  const PUR = M("3a1c70 5a30a4 824cd0 ac78ee d8b4ff", TX.weave);
  const WHT = M("8a8aac b4b6cc dcdde8 f6f5f2 ffffff", TX.weave);
  const MIR = M("1c2860 2c4484 4868a8 6c90c8 9cc0e4 d0e8fc", TX.soft, 1);
  function stitch(p, c) {
    const q = spline(p, 24);
    for (let i = 0; i < q.length - 1; i++) if ((i >> 2) % 2 === 0) line([q[i], q[i + 1]], c, 1);
  }
  function cube() {
    part(() => poly([[24, 58], [52, 30], [141, 30], [111, 58]], YEL, 9, 0.72), "#4a2410");
    part(() => poly([[111, 58], [141, 30], [144, 118], [113, 147]], BLU, 9, 0.46), "#101840");
    part(() => rr(21, 57, 93, 91, 15, RED, 14, 0.62), "#4a0c24");
    stitch([[29, 65], [106, 65]], "#ffc0a0"); stitch([[106, 65], [106, 140]], "#ffc0a0");
    stitch([[106, 140], [29, 140]], "#ff8a68"); stitch([[29, 140], [29, 65]], "#ffc0a0");
    stitch([[40, 54], [55, 39], [126, 39]], "#fffbd0"); stitch([[127, 40], [110, 56]], "#d69814");
    stitch([[117, 63], [136, 45], [138, 114], [118, 133], [117, 63]], "#74b4f8");
    // 鏡
    part(() => { ell(67, 102, 31, 31, YEL); }, "#4a1420");
    for (let i = 0; i < 24; i++) { const t = i * TAU / 24; line([[67 + Math.cos(t) * 26, 102 + Math.sin(t) * 26], [67 + Math.cos(t + 0.13) * 26, 102 + Math.sin(t + 0.13) * 26]], "#a86a10", 2); }
    part(() => { ell(67, 102, 22, 22, MIR); }, "#5c3410");
    poly([[50, 96], [62, 83], [69, 84], [51, 104]], "#ffffff");
    poly([[55, 112], [80, 87], [83, 91], [61, 115]], "#dcefff");
    // 上面の丸い飾りと紐
    part(() => ell(92, 43, 18, 8.5, PNK), "#4a1030");
    part(() => ell(92, 42, 8, 3.6, WHT), "#6a1c48");
    curve([[84, 43], [68, 48], [56, 40], [46, 45]], "#5a30a4", 3);
    curve([[84, 42], [68, 47], [56, 39], [46, 44]], "#d8b4ff", 1);
    part(() => ell(45, 45, 6, 5, PUR), "#2a1050");
    // 側面のフェルト
    part(() => poly([[127, 57], [131, 68], [136, 66], [133, 76], [138, 85], [129, 83], [123, 93], [123, 80], [117, 79], [124, 71]], GRN, 3), "#0c2c2c");
    part(() => ell(128, 108, 8, 11, YEL, 0.35), "#3c2410");
    px(126, 104, "#fffbd0"); px(127, 104, "#fffbd0"); px(126, 105, "#fffbd0");
  }
  function tag(x, y, dx, dy, w, c, flap) {
    const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ex = x + dx - uy * flap, ey = y + dy + ux * flap;
    const vx = -uy * w, vy = ux * w;
    part(() => {
      poly([[x + vx, y + vy], [ex + vx, ey + vy], [ex + ux * 4, ey + uy * 4], [ex - vx, ey - vy], [x - vx, y - vy]], c, 3);
      line([[x + ux * 3, y + uy * 3], [ex - ux * 2, ey - uy * 2]], "#ffffff", 1);
    }, "#2a1630");
  }
  function scene(f, a) {
    const s = Math.sin(a * 2), sq = s > 0 ? s * 0.035 : s * 0.055;
    const sx = 1 - sq * 0.7, sy = 1 + sq, ox = 82, oy = 148;
    const T = (x, y) => [ox + (x - ox) * sx, oy + (y - oy) * sy];
    const tags = [[30, 62, -17, -10, 5, GRN, 0], [22, 112, -16, 4, 5.5, BLU, 2], [76, 33, -3, -18, 5, PUR, 4], [137, 42, 13, -14, 5, PNK, 1], [141, 90, 14, 2, 5.5, RED, 3], [48, 145, -7, 11, 5, YEL, 5]];
    for (const [x, y, dx, dy, w, c, ph] of tags) {
      const p = T(x, y);
      tag(p[0], p[1], dx, dy, w, c, Math.sin(a * 3 + ph * 1.1) * 3.5);
    }
    warp("cube", cube, (x, y) => [ox + (x - ox) / sx, oy + (y - oy) / sy], "#2a1020");
    twinkle(f, 4, ...T(55, 90), 7, "#bce0ff");
    twinkle(f, 28, ...T(81, 112), 5, "#bce0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return toy_cloth_activity_cube_hi;
},
function(){
const canoe_polo_helmet_hi = (() => {
    // 顔面ガードが付いた青いカヌーポロ兜　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.93;
  const BLU = M("0c1650 162c82 1e4ab4 2c70dc 4c9cf4 86ccff d8f4ff", TX.soft, 1.4);
  const WHT = M("555a80 868cac b8bed4 e2e6f0 ffffff", TX.soft, 1);
  const BLK = M("12101c 221e32 383450 5a5674 8a88a4", TX.leather);
  const FOAM = M("181428 2c2844 474262 6c678a", TX.stone);
  function shellPath() {
    return spline([[18, 92], [16, 68], [25, 42], [47, 24], [76, 18], [103, 25], [121, 44], [128, 62], [116, 66], [98, 70], [91, 88], [88, 106], [72, 112], [60, 104], [50, 108], [30, 106], [18, 92]], 5);
  }
  function shell() {
    const p = shellPath();
    poly(p, BLU, 0);
    scan(14, 16, 130, 114, (x, y) => {
      if (!g[y * N + x]) return 0;
      let nx = (x - 72) / 60, ny = (y - 74) / 60;
      const d = nx * nx + ny * ny;
      if (d > 0.98) { const k = Math.sqrt(0.98 / d); nx *= k; ny *= k; }
      return lit(BLU, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y);
    });
    // 通気孔
    for (const [x, y, w, h, r] of [[45, 45, 11, 4.5, -0.75], [68, 34, 11, 4.5, -0.25], [93, 38, 10, 4.5, 0.35], [63, 56, 11, 4.5, -0.4], [91, 55, 8, 3.8, 0.1]]) {
      ell(x + 1.5, y + 1.8, w, h, "#86ccff", r);
      ell(x, y, w, h, "#0c1650", r);
      ell(x - 0.6, y - 0.8, w - 3, h - 2.2, "#070a26", r);
    }
    curve([[24, 62], [34, 40], [52, 28], [72, 24]], "#d8f4ff", 3);
    curve([[22, 74], [23, 68], [25, 62]], "#d8f4ff", 2);
    curve([[24, 98], [52, 100], [62, 96], [72, 104], [84, 100], [88, 84], [96, 66], [122, 58]], "#86ccff", 2);
    curve([[30, 89], [50, 76], [72, 72], [88, 66]], "#ffffff", 3);
    curve([[31, 93], [52, 80], [74, 76], [86, 72]], "#162c82", 2);
  }
  function ear() {
    part(() => ell(62, 92, 20, 21, BLU), "#0a0e34");
    part(() => ell(62, 92, 13, 14, FOAM), "#0a0e34");
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) ell(62 + i * 7, 92 + j * 7, 2, 2, "#0c0a18");
    for (const [x, y] of [[62, 74], [46, 92], [62, 110]]) { ell(x, y, 2.5, 2.5, WHT); }
  }
  function strap() {
    tube([[44, 106], [50, 130], [70, 143], [88, 140], [98, 124]], 5, 5, BLK);
    part(() => rr(62, 135, 24, 16, 5, BLK, 5));
    line([[66, 139], [81, 139]], "#8a88a4", 2);
    part(() => rr(44, 118, 12, 12, 3, WHT, 3));
  }
  function backBars() {
    tube([[112, 62], [134, 72], [142, 92], [130, 116], [104, 130]], 2.2, 2.2, M("40456a 6a7096 9aa0c0", TX.soft));
  }
  function guard() {
    const bar = p => part(() => { tube(p, 3, 3, WHT); curve(p.map(q => [q[0] - 1, q[1] - 1]), "#ffffff", 1); }, "#20244a");
    bar([[108, 62], [106, 90], [98, 112], [88, 112]]);
    bar([[112, 62], [144, 76], [152, 94], [138, 118], [108, 134], [88, 116]]);
    bar([[126, 66], [132, 90], [124, 112], [108, 132]]);
    bar([[108, 78], [134, 82], [150, 88]]);
    bar([[104, 98], [130, 102], [149, 102]]);
    bar([[96, 114], [118, 122], [132, 122]]);
    for (const [x, y] of [[110, 62], [89, 113]]) part(() => { ell(x, y, 6.5, 6.5, WHT); ell(x, y, 2.5, 2.5, "#41466e"); });
  }
  function helmet() {
    S("h0", backBars); S("h1", strap); S("h2", shell); S("h3", ear); S("h4", guard);
  }
  function drop(x, y, r) {
    part(() => { ell(x, y, r, r, M("2c70dc 4c9cf4 86ccff d8f4ff")); if (r > 1.5) poly([[x - r * 0.7, y - r * 0.5], [x + r * 0.7, y - r * 0.5], [x, y - r * 2.2]], "#86ccff"); px(x - 1, y - 1, "#ffffff"); }, "#1e4ab4");
  }
  function scene(f, a) {
    const t = Math.sin(a) * 0.045, c = Math.cos(t), s = Math.sin(t), ox = 70, oy = 138;
    warp("all", helmet, (x, y) => [ox + (x - ox) * c + (y - oy) * s, oy - (x - ox) * s + (y - oy) * c], "#0a0e34");
    fx(() => {
      const hits = [[34, 38, 0, -1, -0.8], [88, 24, 11, 0.4, -1], [144, 78, 23, 0.8, -0.7], [22, 80, 33, -1, -0.2], [122, 40, 40, 0.9, -0.6]];
      for (const [x, y, at, dx, dy] of hits) {
        const k = (f - at + 48) % 48;
        if (k > 13) continue;
        const u = k / 13;
        for (let i = -1; i <= 1; i++) {
          const vx = dx + i * dy * 0.8, vy = dy - i * dx * 0.8;
          const xx = x + vx * u * 14, yy = y + vy * u * 14 + u * u * 9;
          if (xx > 8 && xx < 155 && yy > 9 && yy < 155) drop(xx, yy, Math.max(1, (i ? 2.6 : 3.6) * (1 - u * 0.7)));
        }
      }
    });
    twinkle(f, 16, 40 + Math.sin(a) * 3, 36, 8, "#86ccff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return canoe_polo_helmet_hi;
},
function(){
const ski_bib_salopette_hi = (() => {
    // 肩紐と撥水生地の鮮やかな防寒スキー服　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.96;
  const TEAL = M("06364e 0a5a70 108694 1cb4b4 40dcd0 8cf6e4 d8fff6", TX.twill);
  const WHT = M("6a7a9c 94a8c4 bed0e2 e4eef6 ffffff", TX.twill);
  const BLK = M("100e1a 211e30 36324a 555070 807a9c", TX.weave);
  const MET = M("3c3c58 6c7090 a4a8c0 d8dae8 ffffff", TX.brush, 1);
  function legs() {
    part(() => poly([[46, 80], [82, 80], [80, 100], [76, 147], [40, 147], [43, 108]], TEAL, 11, 0.56), "#04202e");
    part(() => poly([[81, 80], [118, 80], [121, 108], [124, 147], [88, 147], [83, 100]], TEAL, 11, 0.5), "#04202e");
    for (const d of [0, 1]) {
      const m = x => (d ? 164 - x : x);
      const p = (q) => q.map(v => [m(v[0]), v[1]]);
      part(() => poly(p([[43, 106], [79, 104], [77, 128], [42, 130]]), WHT, 8, d ? 0.56 : 0.66), "#0a4458");
      part(() => poly(p([[49, 111], [72, 110], [70, 124], [49, 125]]), BLK, 4), "#141020");
      line(p([[52, 114], [68, 113]]), "#807a9c"); line(p([[52, 119], [68, 118]]), "#807a9c");
      part(() => rr(d ? 87 : 38, 141, 40, 13, 4, BLK, 5));
      line(p([[44, 144], [70, 144]]), "#807a9c", 1);
      curve(p([[55, 88], [50, 96], [52, 104]]), "#0a5a70", 2);
      curve(p([[70, 132], [60, 137], [48, 135]]), "#0a5a70", 2);
      curve(p([[68, 131], [59, 134], [50, 132]]), "#8cf6e4", 1);
      line(p([[46, 90], [43, 140]]), "#8cf6e4", 1);
      ell(m(58), 144, 3, 3, MET);
    }
  }
  function bib() {
    part(() => poly([[52, 42], [66, 40], [74, 47], [90, 47], [98, 40], [112, 42], [116, 72], [118, 82], [46, 82], [48, 72]], TEAL, 9, 0.64), "#04202e");
    part(() => poly([[59, 52], [105, 52], [101, 70], [63, 70]], WHT, 6, 0.7), "#0a4458");
    line([[65, 57], [99, 57]], "#36324a", 3);
    for (let x = 66; x < 98; x += 4) px(x, 57, "#d8dae8");
    part(() => { rr(94, 56, 5, 11, 2, MET, 2); });
    line([[55, 46], [52, 72]], "#d8fff6", 1); line([[110, 46], [113, 72]], "#0a5a70", 1);
    part(() => rr(44, 75, 76, 12, 3, BLK, 4), "#0c0a16");
    for (const x of [52, 68, 96, 108]) part(() => rr(x, 73, 5, 16, 2, TEAL, 2), "#04202e");
    part(() => { rr(74, 74, 16, 14, 3, MET, 4); rr(78, 78, 8, 6, 1, "#36324a"); }, "#181428");
    line([[82, 88], [82, 102]], "#04202e", 2);
    line([[80, 89], [80, 100]], "#8cf6e4", 1);
  }
  function strap(side, s) {
    const m = x => 82 + side * (x - 82);
    const p = [[m(62), 45], [m(57) + s, 31], [m(59) + s * 1.4, 18], [m(68) + s * 1.6, 11]];
    part(() => { tube(p, 4.5, 4.5, BLK); curve(p.map(q => [q[0] - 1, q[1]]), "#807a9c", 1); }, "#08060e");
    part(() => rr(m(68) + s * 1.6 - 5, 7, 10, 9, 3, MET, 3), "#181428");
    part(() => { rr(m(62) - 7, 40, 14, 14, 4, MET, 5); rr(m(62) - 3, 44, 6, 5, 2, "#36324a"); }, "#181428");
  }
  function flake(x, y, r) {
    part(() => {
      for (let i = 0; i < 3; i++) {
        const t = i * Math.PI / 3 + 0.5236, c = Math.cos(t) * r, s = Math.sin(t) * r;
        line([[x - c, y - s], [x + c, y + s]], "#eafaff", 1);
      }
      if (r > 3) ell(x, y, 1.4, 1.4, "#ffffff");
    }, r > 2.5 ? "#2a78b4" : "#60b8dc");
  }
  function scene(f, a) {
    const s = Math.sin(a) * 2.2;
    strap(1, s); strap(-1, s);
    S("legs", legs); S("bib", bib);
    fx(() => {
      const src = [[48, 68, -1, 0], [116, 74, 1, 9], [46, 112, -1, 19], [119, 116, 1, 30], [110, 40, 1, 38], [54, 38, -1, 27], [104, 134, 1, 44], [58, 135, -1, 13]];
      for (const [x, y, d, at] of src) {
        const k = (f - at + 48) % 48;
        if (k > 27) continue;
        const u = k / 27, xx = x + d * (4 + u * 24) + Math.sin(u * 7) * 2, yy = y - Math.sin(u * 3) * 8 + u * u * 16;
        flake(xx, yy, Math.max(1, Math.sin((u * 0.85 + 0.12) * Math.PI) * 5.5));
      }
    });
    twinkle(f, 6, 60, 93, 6, "#8cf6e4");
    twinkle(f, 30, 103, 61, 5, "#bce8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return ski_bib_salopette_hi;
},
function(){
const cucumber_lime_tonic_hi = (() => {
    // 薄切りきゅうりとライムの涼風トニック　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.98;
  const WATER = M("5ca8b4 82c8c8 a6e2da c6f2e6 e2fcf2 f6fffa", TX.soft);
  const CUKE = M("2c7430 58a43c 8ccc52 bce874 e2f8a8 f6fed8", TX.soft);
  const SKIN = M("0a3420 145430 20763a 34984a 60bc5c", TX.speck);
  const LIME = M("4c8a14 76b81c a4dc2c ccf450 eefc98", TX.speck);
  const ICE = M("5a9cc0 8cc6dc bce6f0 e4f8fc ffffff", TX.gloss, 1);
  const GLASS = "#3c7894";
  const half = y => 36 - (y - 30) * 0.08;
  function back() {
    poly([[38, 30], [110, 30], [101, 150], [47, 150]], M("9cc4d4 bcdce6 d8eef2 eef9fa"), 8, 0.7);
    scan(38, 46, 110, 142, (x, y) => {
      const h = half(y) - 3, u = (x - 74) / h;
      if (Math.abs(u) > 1) return 0;
      return shade(WATER, 0.68 - (y - 46) / 190 - u * u * 0.3 - u * 0.1, x, y);
    });
    ell(74, 46, half(46) - 3, 6, "#e2fcf2");
    line([[46, 46], [102, 46]], "#c6f2e6");
  }
  function ribbon() {
    const p = spline([[88, 45], [66, 56], [52, 72], [70, 88], [92, 99], [82, 116], [56, 122], [66, 136], [82, 139]], 12);
    const n = p.length;
    const wid = i => 3 + 7.5 * Math.abs(Math.cos(i / n * 7.3));
    part(() => { for (let i = 0; i < n; i++) ell(p[i][0], p[i][1], wid(i), wid(i), "#145430"); }, "#0a3420");
    for (let i = 0; i < n; i++) ell(p[i][0] - 1, p[i][1] - 1, wid(i) - 1.6, wid(i) - 1.6, i % 3 ? "#8ccc52" : "#8ccc52");
    for (let i = 0; i < n; i++) if (wid(i) > 4.5) ell(p[i][0] - 1.5, p[i][1] - 2, wid(i) - 4, wid(i) - 4, "#bce874");
    for (let i = 4; i < n - 4; i += 4) if (wid(i) > 6) {
      ell(p[i][0] - 1, p[i][1] - 2, 1.2, 1.8, "#f6fed8", 0.6);
      px(p[i][0] + 2, p[i][1] + 1, "#58a43c");
    }
  }
  function wheel(x, y, r, sq) {
    part(() => {
      ell(x, y, r, r * sq, LIME);
      ell(x, y, r - 3, (r - 3) * sq, "#f4fcd0");
      ell(x, y, r - 5, (r - 5) * sq, M("76b81c a4dc2c ccf450 eefc98", TX.speck));
      for (let i = 0; i < 8; i++) {
        const t = i * TAU / 8 + 0.3;
        line([[x, y], [x + Math.cos(t) * (r - 4), y + Math.sin(t) * (r - 4) * sq]], "#f4fcd0", 1);
      }
      ell(x, y, 2.5, 2.5 * sq, "#fcfff0");
    }, "#245c14");
  }
  function ice(x, y, s, ang) {
    const q = [0, 1, 2, 3].map(i => { const t = ang + i * TAU / 4; return [x + Math.cos(t) * s, y + Math.sin(t) * s]; });
    part(() => {
      poly(q, ICE, 6, 0.62);
      line([[q[2][0] * 0.7 + x * 0.3, q[2][1] * 0.7 + y * 0.3], [q[3][0] * 0.7 + x * 0.3, q[3][1] * 0.7 + y * 0.3]], "#ffffff", 2);
      line([[x + 2, y + 4], [x + 5, y + 1]], "#8cc6dc", 2);
    }, "#3c7894");
  }
  function front() {
    line([[40, 33], [48, 148]], GLASS, 2); line([[108, 33], [100, 148]], GLASS, 2);
    line([[45, 52], [51, 134]], "#ffffff", 3); line([[50, 56], [51, 76]], "#ffffff", 2);
    line([[101, 60], [97, 122]], "#e4f8fc", 2);
    poly([[47, 142], [101, 142], [100, 153], [48, 153]], M("5a9cc0 8cc6dc bce6f0 e4f8fc ffffff", TX.gloss), 4);
    line([[52, 147], [90, 147]], "#ffffff", 2);
    for (const [x, y] of [[56, 66], [95, 80], [59, 104], [92, 130], [54, 128], [97, 56]]) { ell(x, y, 1.6, 2.2, "#ffffff"); px(x + 1, y + 2, "#3c7894"); }
  }
  function rim(front_) {
    for (let i = 0; i <= 120; i++) {
      const t = (front_ ? 0 : Math.PI) + i / 120 * Math.PI;
      const x = 74 + Math.cos(t) * 36, y = 30 + Math.sin(t) * 7;
      line([[x, y], [x, y + 1]], front_ ? "#e4f8fc" : "#8cc6dc", 2);
      px(x, y + (front_ ? 3 : -2), GLASS);
    }
  }
  function scene(f, a) {
    S("back", back, 0, 0, "#2a5a78");
    S("rimB", () => rim(false), 0, 0, "");
    S("ribbon", ribbon);
    wheel(62, 108 + Math.sin(a + 2) * 2.5, 14, 0.75);
    ice(84, 66 + Math.sin(a) * 3, 17, 0.5 + Math.sin(a) * 0.1);
    ice(63, 84 + Math.sin(a + 2.2) * 3, 15, 1.05 + Math.sin(a + 1) * 0.1);
    ice(81, 126 + Math.sin(a + 4) * 2.5, 16, 0.25 + Math.sin(a + 3) * 0.08);
    for (let i = 0; i < 26; i++) {
      const t = (hash(i, 5) + f / 48 * (1 + (i % 2))) % 1;
      const x = 52 + hash(i, 9) * 44 + Math.sin(t * 12 + i) * 2, y = 140 - t * 92;
      const r = i % 5 === 0 ? 2.8 : i % 3 === 0 ? 1.8 : 1;
      if (r > 1.2) { ell(x, y, r, r, "#4c98ac"); ell(x - 0.4, y - 0.4, r - 1, r - 1, "#ffffff"); }
      else { px(x, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y + 1, "#5ca8b4"); }
    }
    S("front", front, 0, 0, "");
    S("rimF", () => rim(true), 0, 0, "");
    S("lime", () => {
      wheel(116, 36, 27, 0.96);
      line([[96, 30], [100, 22], [108, 15]], "#f6fed8", 2);
      line([[108, 46], [104, 58]], "#2a5a78", 1);
    }, 0, 0, "#143c10");
    twinkle(f, 2, 47, 58, 8, "#bcf0ff");
    twinkle(f, 20, 123, 24, 7, "#eefc98");
    twinkle(f, 33, 92, 62, 5, "#bcf0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return cucumber_lime_tonic_hi;
},
function(){
const tin_shadow_box_moon_hi = (() => {
    // 三日月と星を奥行きよく重ねた切り絵灯箱　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.99;
  const WOOD = M("0a0e2e 141c4c 22306e 34488e 4e68ae 7c98d4", TX.wood, 0.5);
  const WOODV = M("0a0e2e 141c4c 22306e 34488e 4e68ae 7c98d4", TX.woodV, 0.5);
  const GOLD = M("7a3c0a b0660e e09818 ffc430 ffe468 fff8c0", TX.speck, 1);
  const C1 = M("2c3672 465298 6674b6 8c9cd2 b4c2e8", TX.speck);
  const C2 = M("5864a0 7c8ac0 a4b2dc c8d4f0 e4ecfc", TX.speck);
  const C3 = M("8c96c4 b4bee0 d8dff4 eef2fd ffffff", TX.speck);
  function frame() {
    // 箱の四辺（外枠と奥へ向かう内壁）
    poly([[11, 11], [153, 11], [137, 27], [27, 27]], WOOD, 4, 0.78);
    poly([[11, 153], [27, 137], [137, 137], [153, 153]], WOOD, 4, 0.4);
    poly([[11, 11], [27, 27], [27, 137], [11, 153]], WOODV, 4, 0.66);
    poly([[153, 11], [153, 153], [137, 137], [137, 27]], WOODV, 4, 0.46);
    line([[11, 11], [27, 27]], "#0a0e2e"); line([[153, 11], [137, 27]], "#0a0e2e");
    line([[11, 153], [27, 137]], "#0a0e2e"); line([[153, 153], [137, 137]], "#0a0e2e");
    line([[14, 13], [149, 13]], "#a8c0f0", 1); line([[13, 14], [13, 148]], "#7c98d4", 1);
    line([[25, 25], [139, 25], [139, 139], [25, 139], [25, 25]], "#d8a030", 2);
    line([[26, 26], [138, 26]], "#ffe468", 1);
    for (const [x, y] of [[18, 18], [146, 18], [18, 146], [146, 146]]) {
      part(() => ell(x, y, 4.2, 4.2, GOLD), "#2a1004");
      line([[x - 2, y + 2], [x + 2, y - 2]], "#7a3c0a", 1);
    }
  }
  function moon(dy) {
    part(() => scan(44, 30, 120, 106, (x, y) => {
      const ax = x - 78, ay = y - 66 - dy, bx = x - 95, by = y - 56 - dy;
      const d = Math.hypot(ax, ay), e = Math.hypot(bx, by);
      if (d > 33 || e < 27) return 0;
      let nx = 0, ny = 0;
      if (33 - d < 7) { const k = 1 - (33 - d) / 7; nx = ax / d * k; ny = ay / d * k; }
      else if (e - 27 < 6) { const k = 1 - (e - 27) / 6; nx = -bx / e * k; ny = -by / e * k; }
      return lit(GOLD, nx * 0.9, ny * 0.9, Math.sqrt(Math.max(0, 1 - 0.81 * (nx * nx + ny * ny))), x, y);
    }), "#5a2c08");
    ell(58, 66 + dy, 3, 2.4, "#e09818"); ell(64, 84 + dy, 4, 3, "#e09818"); ell(57, 64 + dy, 2, 1.4, "#ffe468");
  }
  function starShape(x, y, r) {
    const p = [];
    for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.46 : r; p.push([x + Math.cos(t) * q, y + Math.sin(t) * q]); }
    part(() => poly(p, GOLD, 3, 0.66), "#5a2c08");
  }
  function cloud(list, base, m, edge) {
    part(() => {
      scan(27, 80, 137, 137, (x, y) => {
        let inn = y >= base ? 1 : 0, nx = 0, ny = 0, best = -99;
        for (const [cx, cy, r] of list) {
          const d = Math.hypot(x - cx, y - cy);
          if (d < r && r - d > best) { best = r - d; nx = (x - cx) / r; ny = (y - cy) / r; inn = 1; }
        }
        if (!inn) return 0;
        let t = 0.66;
        if (best >= 0 && best < 5 && y < base + 4) t += -0.34 * (0.5 * nx + 0.9 * ny) * (1 - best / 5) + 0.06;
        return shade(m, t - (y - 96) / 240, x, y);
      });
    }, edge);
  }
  function scene(f, a) {
    const glow = (Math.sin(a) + 1) / 2, dy = Math.sin(a) * 1.4;
    const sky = M("0c1238 172056 27306e 45407e 7c5484 bc7470 eca05c ffcc68 ffec9c");
    scan(27, 27, 137, 137, (x, y) => {
      const d = Math.hypot(x - 80, (y - 70) * 1.1);
      let t = 1.0 + glow * 0.14 - d / (68 + glow * 14);
      return shade(sky, Math.max(0.06, Math.min(0.99, t)), x, y);
    });
    for (let i = 0; i < 16; i++) {
      const x = 32 + hash(i, 1) * 100, y = 30 + hash(i, 2) * 60;
      if (Math.hypot(x - 80, y - 68) < 38) continue;
      px(x, y, (i + (f >> 3)) % 4 ? "#ffe468" : "#ffffff");
    }
    // 吊り糸と星
    const s1 = Math.sin(a) * 2, s2 = Math.sin(a + 2) * 2.4, s3 = Math.sin(a + 4) * 2;
    line([[42, 27], [42 + s1, 54]], "#d8a030"); starShape(42 + s1, 61, 8.5);
    line([[119, 27], [119 + s2, 67]], "#d8a030"); starShape(119 + s2, 75, 9.5);
    line([[105, 27], [105 + s3, 37]], "#d8a030"); starShape(105 + s3, 42, 6);
    moon(dy);
    const w = Math.sin(a) * 2;
    S("c1", () => cloud([[37, 103, 13], [53, 96, 12], [69, 106, 12], [96, 101, 13], [113, 93, 15], [130, 102, 14]], 106, C1, "#1c2258"), w, 0, "#1c2258");
    S("c2", () => cloud([[32, 118, 12], [49, 113, 15], [67, 121, 11], [86, 117, 14], [106, 122, 12], [128, 114, 16]], 121, C2, "#38427c"), -w, 0, "#38427c");
    S("c3", () => cloud([[34, 134, 11], [54, 130, 12], [76, 134, 14], [97, 129, 11], [116, 134, 13], [134, 130, 10]], 134, C3, "#5864a0"), Math.sin(a + 1.6) * 1.5, 0, "#5864a0");
    S("frame", frame, 0, 0, "#05081c");
    twinkle(f, 3, 68, 42, 7);
    twinkle(f, 19, 108 + s3, 92, 5);
    twinkle(f, 33, 50, 80, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return tin_shadow_box_moon_hi;
},
function(){
const coconut_coir_fiber_hi = (() => {
    // 椰子の実から採れた茶色の繊維コイヤー束　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.94;
  const CORD = M("5a3c14 8c6424 bc9040 e0be68 f8e49c", TX.twill);
  const SHELL = M("2c140a 4a2410 6c3816 8c5020 ac6c30", TX.stone);
  const COIR = ["#3c160a", "#5c240e", "#7c3812", "#9c5018", "#bc6c22", "#d68c34", "#ecb054", "#fad488"];
  const fibers = [];
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 180; i++) {
      const s = side < 0 ? 0 : 400, v = hash(i, s + 1) * 2 - 1;
      const len = 46 + hash(i, s + 2) * 24 - Math.abs(v) * 8;
      const end = v * 46 + (hash(i, s + 3) - 0.5) * 9, mid = v * 17 + (hash(i, s + 4) - 0.5) * 11;
      const tone = Math.max(0, Math.min(7, Math.floor((1 - (v + 1) / 2) * 5 + hash(i, s + 5) * 3.6)));
      fibers.push({ side, v, len, end, mid, tone, w: i % 5 < 2 ? 2 : 1, layer: hash(i, s + 6) });
    }
  }
  fibers.sort((p, q) => p.layer * 8 + p.tone - (q.layer * 8 + q.tone));
  function husk(a) {
    for (let side = -1; side <= 1; side += 2) {
      const d = Math.sin(a + (side > 0 ? 1.4 : 0)) * 3;
      part(() => poly([[82, 70], [82 + side * 40, 48 + d], [82 + side * 63, 43 + d * 1.6], [82 + side * 56, 66 + d], [82 + side * 70, 84 + d * 1.3], [82 + side * 58, 100 + d], [82 + side * 64, 121 + d * 1.6], [82 + side * 40, 115 + d], [82, 96]], M("3c160a 5c240e 7c3812 9c5018", TX.fur), 8, 0.5), "#220a04");
    }
  }
  function bundle() {
    husk(0.4);
    for (const b of fibers) {
      const x0 = 82 + b.side * 4, y0 = 83 + b.v * 11, x1 = 82 + b.side * b.len * 0.55, y1 = 83 + b.mid, x2 = 82 + b.side * (b.len + 6), y2 = 83 + b.end;
      const pts = [[x0, y0]];
      for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; pts.push([u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2]); }
      line(pts, COIR[b.tone], b.w);
    }
    for (let i = 0; i < 42; i++) {
      const side = i % 2 ? 1 : -1, x = 82 + side * (26 + hash(i, 40) * 42), y = 50 + hash(i, 41) * 66;
      curve([[x, y], [x + side * 4, y + (hash(i, 42) - 0.5) * 7], [x + side * 8, y + (hash(i, 43) - 0.5) * 13]], COIR[3 + i % 4], 1);
    }
  }
  function scene(f, a) {
    // 左右の束は一度だけ描き、外側ほど大きくしならせる
    const d0 = Math.sin(a) * 4, d1 = Math.sin(a + 1.4) * 4;
    warp("bundle", bundle, (x, y) => {
      const u = (x - 82) / 66;
      return [x, y - (u < 0 ? d0 : d1) * u * u];
    }, "#220a04");
    S("tie", () => {
      part(() => rr(70, 62, 25, 44, 9, CORD, 9), "#2c1404");
      for (let y = 68; y <= 99; y += 6) { line([[71, y], [82, y + 3], [93, y]], "#5a3c14", 2); line([[72, y - 2], [82, y + 1], [92, y - 2]], "#f8e49c", 1); }
      part(() => ell(82, 84, 8, 7, CORD), "#2c1404");
      curve([[77, 82], [82, 87], [88, 83]], "#5a3c14", 2);
    });
    const t = Math.sin(a + 0.7) * 3;
    part(() => { tube([[80, 89], [72, 108], [68 + t, 126]], 3, 2.5, CORD); tube([[84, 89], [94, 110], [93 + t, 132]], 3, 2.5, CORD); }, "#2c1404");
    for (const [x, y] of [[68 + t, 128], [93 + t, 134]]) for (let k = -2; k <= 2; k++) line([[x, y - 3], [x + k * 2.2, y + 5 - Math.abs(k)]], k % 2 ? "#bc9040" : "#f8e49c", 1);
    S("nut", () => {
      part(() => ell(128, 137, 15, 12, SHELL), "#1c0a04");
      for (let i = 0; i < 40; i++) { const x = 117 + hash(i, 60) * 22, y = 128 + hash(i, 61) * 17; if (Math.hypot((x - 128) / 14, (y - 137) / 11) < 0.9) line([[x, y], [x + 3, y - 1]], i % 2 ? "#d68c34" : "#3c160a", 1); }
      for (const [x, y] of [[123, 134], [130, 133], [127, 140]]) ell(x, y, 2, 2, "#1c0a04");
    });
    twinkle(f, 12, 56, 62, 5, "#fad488");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return coconut_coir_fiber_hi;
},
function(){
const rebec_medieval_fiddle_hi = (() => {
    // 細長い洋梨型の胴を持つ中世の弓楽器レベック　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.94; OY = 1;
  const WOOD = M("3a1408 5e2410 88401a b06026 d4863a f0b060 fcd894", TX.woodV, 0.8);
  const DARK = M("140a10 2a141c 46242a 6a3c36 946048", TX.woodV, 0.6);
  const PEG = M("2a1008 54260e 804418 ac682a d89a4c", TX.soft, 1);
  const HAIR = M("a89c80 d4caa8 f4eed4 ffffff", TX.soft);
  function body() {
    const half = [[0, 40], [9, 44], [13, 60], [22, 82], [31, 102], [33, 120], [28, 136], [17, 146], [0, 150]];
    const p = spline(half.map(([x, y]) => [72 + x, y]), 5).concat(spline(half.slice().reverse().map(([x, y]) => [72 - x, y]), 5));
    part(() => poly(p, WOOD, 13, 0.6), "#200a06");
    const inner = p.map(([x, y]) => [72 + (x - 72) * 0.82, 96 + (y - 96) * 0.89]);
    inner.push(inner[0]);
    line(inner, "#5e2410", 2);
    line(inner.map(([x, y]) => [x - 1, y - 1]), "#fcd894", 1);
    // 響孔
    for (const s of [-1, 1]) {
      curve([[72 + s * 13, 90], [72 + s * 19, 98], [72 + s * 18, 110], [72 + s * 23, 118]], "#1c0a08", 3);
      ell(72 + s * 13, 90, 2.6, 2.6, "#1c0a08"); ell(72 + s * 23, 119, 2.6, 2.6, "#1c0a08");
      curve([[72 + s * 13 + 2, 93], [72 + s * 19 + 2, 100], [72 + s * 18 + 2, 110]], "#fcd894", 1);
    }
  }
  function neck() {
    part(() => rr(64, 26, 17, 70, 3, DARK, 4), "#12060a");
    line([[66, 30], [66, 92]], "#946048", 1);
    for (let y = 44; y < 88; y += 11) line([[65, y], [79, y]], "#d89a4c", 1);
    part(() => poly([[65, 30], [61, 24], [62, 13], [68, 7], [77, 7], [83, 13], [84, 24], [79, 30]], WOOD, 6), "#200a06");
    ell(72.5, 13, 3, 3, "#3a1408"); px(72, 12, "#fcd894");
    for (const [x, y, s] of [[62, 16, -1], [83, 19, 1], [62, 25, -1]]) {
      part(() => { cap(x, y, x + s * 9, y, 2, 2, PEG); ell(x + s * 13, y, 4.5, 5.5, PEG); }, "#200a06");
      px(x + s * 12, y - 2, "#fcd894");
    }
  }
  function fittings() {
    part(() => poly([[64, 130], [81, 130], [76, 148], [69, 148]], DARK, 3), "#12060a");
    part(() => rr(59, 122, 27, 5, 2, PEG, 2), "#200a06");
    line([[62, 125], [62, 128]], "#54260e", 2); line([[82, 125], [82, 128]], "#54260e", 2);
    ell(72.5, 149, 3, 3, PEG);
  }
  function note(x, y, c, d) {
    part(() => {
      ell(x, y, 4.2, 3.2, c, -0.4); line([[x + 3, y], [x + 3, y - 14]], c, 2);
      curve([[x + 3, y - 14], [x + 8, y - 11], [x + 9, y - 6]], c, 2);
      px(x - 1, y - 1, "#ffffff");
    }, d);
  }
  function scene(f, a) {
    S("body", body); S("neck", neck); S("fit", fittings);
    const bx = Math.sin(a * 2) * 17, moving = Math.abs(Math.cos(a * 2));
    [68, 72.5, 77].forEach((x, i) => {
      const w = moving > 0.4 ? Math.sin(f * 2.4 + i * 2) * 1.3 : 0;
      curve([[x, 16 + i * 4], [x, 34], [x + w, 80], [x - 1 + i + w * 0.6, 123]], i === 0 ? "#e8d8a0" : "#fff8d8", 1);
      line([[x + 1, 36], [x + 1, 106]], "#54260e", 1);
    });
    // 弓
    const y = 112 + Math.sin(a * 4) * 0.8;
    part(() => { tube([[28 + bx, y - 2], [46 + bx, y - 13], [82 + bx, y - 18], [116 + bx, y - 12], [131 + bx, y - 1]], 2.4, 2.4, PEG); }, "#200a06");
    part(() => { rr(28 + bx, y - 2, 104, 4, 1, HAIR, 1); line([[30 + bx, y], [128 + bx, y]], "#d4caa8", 1); }, "#54260e");
    part(() => rr(120 + bx, y - 7, 13, 11, 3, DARK, 3), "#12060a");
    ell(126 + bx, y - 2, 2.2, 2.2, "#f4eed4");
    part(() => ell(29 + bx, y, 3, 4, PEG), "#200a06");
    for (const [at, x0, y0, dx, c, d] of [[0, 120, 78, 14, "#f0609c", "#6c1440"], [16, 26, 74, -10, "#50a8f0", "#14306c"], [32, 112, 52, 18, "#58c878", "#0c4428"]]) {
      const k = (f - at + 48) % 48;
      if (k > 30) continue;
      const u = k / 30;
      fx(() => note(x0 + dx * u + Math.sin(u * 8) * 3, y0 - u * 40, c, d));
    }
    twinkle(f, 22, 54, 108, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return rebec_medieval_fiddle_hi;
},
function(){
const animal_sea_bunny_slug_hi = (() => {
    // 白いもふもふと黒耳がウサギそっくりのゴマフビロード　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.95;
  const FUR = M("6c6c98 9696bc bcbcd8 dcdcec f4f2f8 ffffff", TX.fur);
  const EAR = M("0c0a16 1e1a2c 36304a 544c6e 80789c", TX.fur, 0.6);
  const SAND = M("5c90bc 80b4d4 a8d4e8 d0ecf4", TX.stone);
  function fluff(cx, cy, rx, ry, n, seed) {
    for (let i = 0; i < n; i++) {
      const t = i * TAU / n, c = Math.cos(t), s = Math.sin(t), k = 1 + hash(i, seed) * 0.05;
      const x = cx + c * rx * 0.97, y = cy + s * ry * 0.97;
      cap(x, y, cx + c * (rx + 5.5) * k, cy + s * (ry + 5.5) * k + 0.8, 3, 0.4, s < 0.25 && c < 0.6 ? "#f4f2f8" : s < 0.6 ? "#dcdcec" : "#9696bc");
    }
  }
  function body() {
    part(() => {
      fluff(80, 106, 57, 33, 46, 3);
      fluff(108, 98, 31, 28, 26, 4);
      ell(80, 106, 58, 34, FUR);
      ell(108, 98, 32, 29, FUR);
    }, "#34305a");
    // もふもふの突起
    for (let i = 0; i < 250; i++) {
      const x = 28 + hash(i, 21) * 108, y = 72 + hash(i, 22) * 62;
      if (Math.hypot((x - 80) / 53, (y - 106) / 29) > 1 && Math.hypot((x - 108) / 28, (y - 98) / 25) > 1) continue;
      const low = y > 116 || x < 40;
      line([[x - 2, y + 1], [x, y - 1], [x + 2, y + 1]], low ? "#9696bc" : "#bcbcd8", 1);
      px(x, y - 2, low ? "#dcdcec" : "#ffffff");
    }
    // 黒い小点
    for (let i = 0; i < 62; i++) {
      const x = 28 + hash(i, 31) * 104, y = 76 + hash(i, 32) * 54;
      if (Math.hypot((x - 80) / 52, (y - 106) / 28) > 1 && Math.hypot((x - 108) / 27, (y - 98) / 24) > 1) continue;
      if (x > 90 && x < 138 && y > 90 && y < 118) continue;
      ell(x, y, i % 4 === 0 ? 2.4 : 1.4, i % 4 === 0 ? 2 : 1.1, "#3a3456");
      if (i % 4 === 0) px(x - 1, y - 1, "#80789c");
    }
    for (const x of [103, 126]) {
      ell(x, 103, 4.2, 5, "#141020");
      ell(x - 1.4, 101, 1.6, 1.8, "#ffffff"); px(x + 2, 105, "#bcbcd8");
      ell(x + (x < 115 ? -7 : 6), 111, 4.5, 2.6, "#ffa0b8");
    }
    curve([[111, 110], [113, 112], [115, 110], [117, 112], [119, 110]], "#3a3456", 1);
  }
  function ear(x, y, lean, seed) {
    const tip = [x + lean, y - 43], mid = [x + lean * 0.35, y - 23];
    part(() => {
      tube([[x, y], mid, tip], 7, 9, EAR);
      for (let i = 0; i < 34; i++) {
        const u = 0.2 + hash(i, seed) * 0.85, side = (hash(i, seed + 1) - 0.5) * 13;
        const xx = x + lean * u * u + side, yy = y - 43 * u;
        line([[xx, yy], [xx + side * 0.25, yy - 3]], i % 5 === 0 ? "#dcdcec" : i % 2 ? "#544c6e" : "#1e1a2c", 1);
      }
      curve([[x - 4, y - 8], [mid[0] - 4, mid[1]], [tip[0] - 4, tip[1] + 1]], "#80789c", 2);
    }, "#05040c");
  }
  function gills(a) {
    const list = [[-20, -20], [-10, -29], [1, -30], [11, -23], [-25, -9]];
    list.forEach(([dx, dy], i) => {
      const w = Math.sin(a * 2 + i * 1.3) * 2.6;
      part(() => {
        tube([[46, 92], [46 + dx * 0.5, 92 + dy * 0.55], [46 + dx + w, 92 + dy]], 3.4, 2.4, EAR);
        for (let k = 1; k <= 3; k++) { const u = k / 4, x = 46 + (dx + w) * u, y = 92 + dy * u; line([[x - 5, y - 2], [x, y + 1], [x + 5, y - 3]], "#544c6e", 1); }
        ell(46 + dx + w, 92 + dy, 2.2, 2.2, "#dcdcec");
      }, "#14102a");
    });
  }
  function scene(f, a) {
    const bob = Math.sin(a * 2), mx = Math.sin(a) * 4;
    S("sand", () => {
      part(() => ell(82, 143, 68, 8, SAND), "#34688c");
      for (let i = 0; i < 46; i++) px(22 + hash(i, 51) * 120, 140 + hash(i, 52) * 7, i % 3 ? "#d0ecf4" : "#5c90bc");
    });
    const T = (x, y) => [x + mx, y + bob * 1.2];
    const tw = f % 24 < 8 ? Math.sin(f % 24 / 8 * TAU) * 7 : 0;
    ear(92 + mx, 79 + bob, -11 + Math.sin(a) * 2 + tw, 71);
    ear(120 + mx, 79 + bob, 13 + Math.sin(a) * 2 - tw * 0.6, 83);
    S("gBase", () => {}, 0, 0);
    part(() => ell(46 + mx, 93 + bob, 9, 6, EAR), "#14102a");
    const prev = OX;
    OX += Math.round(mx * Z); gills(a); OX = prev;
    const sx = 1 + bob * 0.018, sy = 1 - bob * 0.028;
    warp("body", body, (x, y) => [80 + (x - mx - 80) / sx, 138 + (y - 138) / sy], "#34305a");
    fx(() => {
      for (const [x, at, r] of [[143, 0, 5.5], [28, 17, 4], [138, 30, 3]]) {
        const u = ((f - at + 48) % 48) / 48, xx = x + Math.sin(u * 9) * 3, yy = 98 - u * 76;
        part(() => { ell(xx, yy, r, r, "#8cd0f4"); ell(xx, yy, r - 1.6, r - 1.6, "#e4f6ff"); px(xx - 1, yy - 1, "#ffffff"); }, "#2c6cac");
      }
    });
    twinkle(f, 8, T(61, 90)[0], T(61, 90)[1], 6, "#bcd8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return animal_sea_bunny_slug_hi;
},
function(){
const food_yakisoba_roll_bun_hi = (() => {
    // 紅生姜が映えるふんわりコッペの焼きそばパン　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(NN), pool = [], over = [], hc = {}, rc = {}, sc = {};
  let g = fb;
  // 全体の縮尺と位置。設計座標→画面座標
  let Z = 1, OX = 0, OY = 0, DX = 0, DY = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const vx = x => (x - 82) * Z + 82 + OX, vy = y => (y - 82) * Z + 82 + OY;
  const ux = X => (X - 82 - OX) / Z + 82, uy = Y => (Y - 82 - OY) / Z + 82;
  function mark(x, y) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  function col(h) {
    let c = hc[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hc[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.08,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.05, y * 0.12) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.05) * 6; return (((w % 2.6) + 2.6) % 2.6 < 0.5 ? -0.13 : 0.02) + (noise(x * 0.8, y * 0.09) - 0.5) * 0.12; },
    weave: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.08 : 0.035) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    twill: (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x + y) % 4 === 1 ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.15, y * 0.3) - 0.5) * 0.2 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.2 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.12 + (hash(x, y) > 0.96 ? 0.12 : 0),
    brush: (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.1,
    leather: (x, y) => { const a = noise(x * 0.45, y * 0.45), b = noise(x * 0.45 - 0.5, y * 0.45 - 0.5); return (a - b) * 0.24 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12; },
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.03, y * 0.14); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  // 暗い順の色列から中間色つきの階調を作る。m=M(色列, 質感, 光沢)
  function M(s, tex, sp) {
    let r = rc[s];
    if (!r) {
      const src = s.split(" ").map(v => col("#" + v));
      r = [];
      for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
      r.push(src[src.length - 1]);
      rc[s] = r;
    }
    return { r, tex: tex || null, sp: sp || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    if (typeof m === "string") return col(m);
    const r = m.r, n = r.length;
    if (m.tex) t += m.tex(DX, DY);
    const k = Math.floor(t * n + (B4[(DY & 3) * 4 + (DX & 3)] / 16 - 0.47) * 0.7);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  // 左上手前からの光
  function lit(m, nx, ny, nz, x, y) {
    let t = 0.2 + 0.74 * (-0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (ny > 0.55 && nz < 0.6) t += 0.1;
    if (m.sp) { const h = -0.32 * nx - 0.4 * ny + 0.86 * nz; if (h > 0.955) t += (h - 0.955) * 11 * m.sp; }
    return shade(m, t, x, y);
  }
  function dot1(X, Y, v) {
    if (X > 0 && Y > 0 && X < N - 1 && Y < N - 1) { g[Y * N + X] = v; mark(X, Y); }
  }
  function px(x, y, c) { dot1(Math.round(vx(x)), Math.round(vy(y)), typeof c === "string" ? col(c) : c); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor(vx(x0))), xb = Math.min(N - 2, Math.ceil(vx(x1))), ya = Math.max(1, Math.floor(vy(y0))), yb = Math.min(N - 2, Math.ceil(vy(y1)));
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      DX = X; DY = Y;
      const c = fn(ux(X), uy(Y));
      if (c) { g[Y * N + X] = c; mark(X, Y); }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string" ? col(m) : 0;
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
      if (d > 1.02) return 0;
      if (flat) return flat;
      return lit(m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(Math.max(0, 1 - d)), x, y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string" ? col(m) : 0;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      return flat || lit(m, ex / w, ey / w, Math.sqrt(1 - d), x, y);
    });
  }
  // 面取りした多角形
  function poly(p, m, bev, base) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(a, b, c, d, (x, y) => {
      let inn = false, best = 1e9, bx = 0, by = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
        if (flat) continue;
        const ex = xj - xi, ey = yj - yi;
        let s = ((x - xi) * ex + (y - yi) * ey) / (ex * ex + ey * ey || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const qx = xi + ex * s - x, qy = yi + ey * s - y, dd = qx * qx + qy * qy;
        if (dd < best) { best = dd; bx = qx; by = qy; }
      }
      if (!inn) return 0;
      if (flat) return flat;
      const dist = Math.sqrt(best), k = B && dist < B ? (1 - dist / B) / (dist || 1) : 0;
      const t = T - 0.42 * k * (0.55 * bx + 0.75 * by) - ((x - a) / (c - a || 1) - 0.5) * 0.14 - ((y - b) / (d - b || 1) - 0.5) * 0.2;
      return shade(m, t, x, y);
    });
  }
  // 角丸の板（面取りつき）
  function rr(x0, y0, w, h, r, m, bev, base) {
    const x1 = x0 + w - 1, y1 = y0 + h - 1, flat = typeof m === "string" ? col(m) : 0, B = bev === undefined ? 4 : bev, T = base === undefined ? 0.6 : base;
    scan(x0, y0, x1, y1, (x, y) => {
      const qx = x < x0 + r ? x - x0 - r : x > x1 - r ? x - x1 + r : 0, qy = y < y0 + r ? y - y0 - r : y > y1 - r ? y - y1 + r : 0;
      let nx = 0, ny = 0, dist;
      if (qx && qy) { const l = Math.sqrt(qx * qx + qy * qy); if (l > r + 0.35) return 0; dist = r - l; nx = qx / l; ny = qy / l; }
      else {
        const l = x - x0, rt = x1 - x, t = y - y0, bt = y1 - y;
        dist = Math.min(l, rt, t, bt);
        if (dist === t) ny = -1; else if (dist === l) nx = -1; else if (dist === bt) ny = 1; else nx = 1;
      }
      if (flat) return flat;
      const k = B && dist < B ? 1 - Math.max(0, dist) / B : 0;
      return shade(m, T - 0.42 * k * (0.55 * nx + 0.75 * ny) - ((x - x0) / w - 0.5) * 0.12 - ((y - y0) / h - 0.5) * 0.2, x, y);
    });
  }
  // 回転体（半径は高さごとの関数か定数）。ry=上下端の丸み
  function lathe(cx, y0, y1, rf, m, ry) {
    const f = typeof rf === "number" ? () => rf : rf, e = ry || 0;
    let R = 0;
    for (let y = y0; y <= y1; y += 1) R = Math.max(R, f(y));
    scan(cx - R - 1, y0 - e, cx + R + 1, y1 + e, (x, y) => {
      const yy = Math.max(y0, Math.min(y1, y)), r = f(yy) + 0.3, u = (x - cx) / r;
      if (u < -1 || u > 1) return 0;
      const z = Math.sqrt(1 - u * u);
      if (y > y1 + e * z || y < y0 + (e ? e * z - e : 0)) return 0;
      const slope = f(Math.min(y1, yy + 1)) - f(Math.max(y0, yy - 1));
      return lit(m, u * 0.96, -slope * 0.35, z * 0.9, x, y);
    });
  }
  function line(p, c, w) {
    const v = typeof c === "string" ? col(c) : c, W = w || 1;
    for (let i = 1; i < p.length; i++) {
      const x0 = vx(p[i - 1][0]), y0 = vy(p[i - 1][1]), x1 = vx(p[i][0]), y1 = vy(p[i][1]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (W <= 1) dot1(Math.round(x), Math.round(y), v);
        else {
          const xa = Math.round(x - (W - 1) / 2), ya = Math.round(y - (W - 1) / 2);
          for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) if (W < 3 || (a % (W - 1)) || (b % (W - 1))) dot1(xa + a, ya + b, v);
        }
      }
    }
  }
  function spline(p, step) {
    const out = [], s = step || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { line(spline(p), c, w); }
  // 太さが変わる丸い管
  function tube(p, r0, r1, m, step) {
    const q = spline(p, step || 4), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function layer(fn, ol) {
    const prev = g, buf = pool.pop() || new Uint32Array(NN), k0 = bx0, k1 = by0, k2 = bx1, k3 = by1;
    g = buf; bx0 = by0 = N; bx1 = by1 = 0;
    fn(); g = prev;
    const idx = [], cs = [], o = [], sh = [];
    const xa = Math.max(1, bx0 - 2), xb = Math.min(N - 2, bx1 + 2), ya = Math.max(1, by0 - 1), yb = Math.min(N - 2, by1 + 2);
    if (bx1 >= bx0) for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const i = y * N + x;
      if (buf[i]) { idx.push(i); cs.push(buf[i]); }
      else if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) o.push(i);
      else if (buf[i - N * 2] || buf[i - N * 2 - 1]) sh.push(i);
    }
    for (let i = 0; i < idx.length; i++) buf[idx[i]] = 0;
    pool.push(buf);
    bx0 = k0; by0 = k1; bx1 = k2; by1 = k3;
    return { idx, cs, o, sh, line: ol === "" ? 0 : col(ol || "#2a1a2e") };
  }
  function stamp(L, dx, dy) {
    dx = Math.round((dx || 0) * Z); dy = Math.round((dy || 0) * Z);
    const d = dy * N + dx;
    const ok = j => { const x = (j % N); return j > N && j < NN - N && x > 0 && x < N - 1; };
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d; if (ok(j) && g[j]) g[j] = (g[j] - ((g[j] >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.o.length; i++) { const j = L.o[i] + d; if (ok(j)) { g[j] = L.line; mark(j % N, (j / N) | 0); } }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (ok(j)) { g[j] = L.cs[i]; mark(j % N, (j / N) | 0); } }
  }
  // 静止部品は一度だけ描いて使い回す
  function S(key, fn, dx, dy, ol) { stamp(sc[key] || (sc[key] = layer(fn, ol)), dx, dy); }
  function part(fn, ol) { stamp(layer(fn, ol)); }
  // 静止部品を逆写像で変形して貼る
  function warp(key, fn, inv, ol) {
    let b = sc[key];
    if (!b) {
      const L = layer(fn, ol), buf = new Uint32Array(NN);
      const prev = g; g = buf; stamp(L); g = prev;
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < NN; i++) if (buf[i]) { const x = i % N, y = (i / N) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      b = sc[key] = { buf, x0, y0, x1, y1 };
    }
    for (let Y = Math.max(2, b.y0 - 12); Y <= Math.min(N - 3, b.y1 + 12); Y++) {
      for (let X = Math.max(2, b.x0 - 12); X <= Math.min(N - 3, b.x1 + 12); X++) {
        const p = inv(ux(X), uy(Y)), sx = Math.round(vx(p[0])), sy = Math.round(vy(p[1]));
        if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
        const c = b.buf[sy * N + sx];
        if (c) { g[Y * N + X] = c; mark(X, Y); }
      }
    }
  }
  // 輪郭のあとに重ねる光や湯気
  function fx(fn) { over.push(fn); }
  function spark(x, y, r, c) {
    const X = Math.round(vx(x)), Y = Math.round(vy(y)); r = Math.round(r * Z);
    if (r < 1) return;
    const e = c || "#ffd858";
    for (let k = -r; k <= r; k++) {
      const v = Math.abs(k) > r * 0.5 ? e : "#ffffff";
      dot1(X + k, Y, col(v)); dot1(X, Y + k, col(v));
    }
    if (r > 2) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot1(X + i, Y + j, col(e));
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) fx(() => spark(x, y, Math.sin((t + 0.5) / 12 * Math.PI) * (r || 6), c));
  }
  function steam(x, y, h, f, seed, edge) {
    fx(() => part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = (((k - f + seed * 7) % 24) + 24) % 24;
        if (ph > 17) continue;
        const w = Math.sin((ph + 0.5) / 18 * Math.PI) * 3.2 * (1 - k / h * 0.45);
        const sx = x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * 4.5;
        if (w > 0.6) { ell(sx, y - k, w, 1.2, "#f7f8ff"); px(sx + w - 1, y - k, "#d5d9f2"); }
      }
    }, edge || "#8f8ab0"));
  }
  function ink(c) {
    return (0xff000000 | ((28 + ((c >> 16) & 255) * 0.2) << 16) | ((10 + ((c >> 8) & 255) * 0.15) << 8) | (22 + (c & 255) * 0.18)) >>> 0;
  }
  function flush() {
    for (let i = N; i < NN - N; i++) {
      let c = fb[i];
      if (!c) {
        const x = i % N;
        if (x > 0 && x < N - 1) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; if (n) c = ink(n); }
      }
      data[i] = c;
    }
    g = data;
    for (let i = 0; i < over.length; i++) over[i]();
    g = fb;
    ctx.putImageData(img, 0, 0);
  }
  function pulse(f, a, b) { return f >= a && f < b ? Math.sin((f - a) / (b - a) * Math.PI) : 0; }
  Z = 0.97;
  const CRUST = M("5c2408 8a3c0c b85c14 da8222 f2a636 fcc858 ffe28c", TX.speck, 0.6);
  const CRUMB = M("b4802c d8aa50 f2d07c fdeaa8 fff8d4", TX.stone);
  const CAB = M("5c8c24 8cb83c bcd864 e4f0a0", TX.soft);
  const BENI = M("6c0820 a41030 d82840 f8545c ff9890", TX.soft, 1);
  const NOODLE = [["#5c2808", "#a85c14", "#d89030", "#fac468"], ["#4c1c08", "#8c4410", "#bc6c1c", "#e8a440"], ["#6c3008", "#b86c18", "#eaa838", "#ffdc80"]];
  function backBun() {
    const p = spline([[10, 100], [16, 72], [36, 58], [82, 52], [128, 58], [148, 72], [154, 98], [130, 104], [82, 110], [34, 104], [10, 100]], 8);
    part(() => poly(p, CRUST, 12, 0.56), "#2c0c04");
    part(() => ell(82, 86, 64, 25, CRUMB), "#8a3c0c");
    curve([[28, 65], [52, 57], [82, 55], [112, 57], [132, 64]], "#ffe28c", 2);
  }
  function noodles() {
    ell(82, 85, 56, 19, "#6c3008");
    ell(82, 79, 40, 18, "#6c3008");
    for (let i = 0; i < 92; i++) {
      const u = hash(i, 1) * 2 - 1, v = i / 92;
      const x = 82 + u * 48, y = 63 + v * 33 + u * u * 14 * (1 - v);
      const c = NOODLE[i % 3], len = 9 + hash(i, 2) * 10, tilt = (hash(i, 3) - 0.5) * 9;
      const p = [[x - len, y + tilt * 0.4], [x - len * 0.35, y - 4 + hash(i, 4) * 3], [x + len * 0.3, y + 4 - hash(i, 5) * 3], [x + len, y - tilt]];
      curve(p, c[0], 5);
      curve(p, c[2], 3);
      curve(p.map(q => [q[0], q[1] - 1]), c[3], 1);
      if (i % 9 === 5) part(() => poly([[x - 6, y - 2], [x + 2, y - 6], [x + 7, y - 1], [x + 1, y + 3]], CAB, 2), "#3c5c10");
    }
    // 紅生姜
    for (const [x, y, x2, y2] of [[66, 68, 82, 60], [72, 72, 90, 68], [78, 64, 88, 75], [68, 62, 78, 74], [86, 63, 99, 70], [74, 58, 90, 62], [62, 72, 76, 68]]) {
      part(() => cap(x, y, x2, y2, 2.6, 1.8, BENI), "#4c0414");
      line([[x + 1, y - 1], [x2 - 3, y2 - 1]], "#ff9890", 1);
    }
    // 青のり
    for (let i = 0; i < 70; i++) {
      const x = 40 + hash(i, 8) * 84, y = 62 + hash(i, 9) * 30 + Math.pow((x - 82) / 42, 2) * 9;
      px(x, y, "#1c6428"); px(x + 1, y, i % 2 ? "#3c9438" : "#1c6428"); if (i % 3 === 0) px(x, y - 1, "#7cc450");
    }
  }
  function frontBun() {
    const p = spline([[10, 92], [22, 90], [42, 99], [82, 103], [122, 99], [142, 90], [154, 92], [152, 112], [134, 130], [104, 138], [60, 138], [30, 130], [12, 112], [10, 92]], 8);
    part(() => poly(p, CRUST, 17, 0.6), "#2c0c04");
    curve([[14, 93], [23, 93], [42, 102], [82, 106], [122, 102], [142, 93], [151, 93]], "#fdeaa8", 4);
    curve([[18, 97], [42, 106], [82, 110], [122, 106], [146, 97]], "#f2a636", 2);
    curve([[24, 113], [44, 120], [70, 122]], "#fcc858", 3);
    curve([[29, 112], [42, 117], [56, 119]], "#ffe28c", 2);
    curve([[34, 130], [60, 135], [104, 135], [132, 126]], "#8a3c0c", 2);
    for (let i = 0; i < 40; i++) {
      const x = 26 + hash(i, 12) * 112, y = 111 + hash(i, 13) * 21;
      px(x, y, i % 2 ? "#ffe28c" : "#b85c14"); px(x + 1, y, i % 2 ? "#fcc858" : "#b85c14");
    }
  }
  function scene(f, a) {
    S("back", backBun); S("noodle", noodles); S("front", frontBun);
    // 照りが麺の上を流れる
    const sx = 30 + (f % 48) * 3.4;
    for (let k = 0; k < 24; k++) {
      const x = Math.round(sx + k * 0.6 - 7), y = 96 - k * 1.6;
      for (let d = 0; d < 3; d++) {
        const X = Math.round(vx(x + d)), Y = Math.round(vy(y)), c = g[Y * N + X];
        const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
        if (c && x > 34 && x < 130 && y < 94 && r > 100 && gr > 50 && b < 110) g[Y * N + X] = mix(c, col("#fff4b0"), 0.6);
      }
    }
    steam(48, 50, 36, f, 0, "#a89cbc");
    steam(81, 46, 34, f, 1.7, "#a89cbc");
    steam(114, 50, 36, f, 3.4, "#a89cbc");
    twinkle(f, 7, 56, 76, 5);
    twinkle(f, 27, 101, 80, 6);
    twinkle(f, 38, 36, 114, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return food_yakisoba_roll_bun_hi;
}
]);
