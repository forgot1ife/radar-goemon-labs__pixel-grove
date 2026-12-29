window.pixelBatch("7911-hi",[
function(){
const marina_power_pedestal_hi = (() => {
    // 船へ電気と水を繋ぐ港の青いマリーナ給電柱　12fps・48コマ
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
  Z = 0.87; OY = 1;
  const WHT = M("5c6890 8894b4 b8c2d8 e0e8f2 f8fbff ffffff", TX.soft, 1);
  const NAVY = M("08102e 10204e 1c3674 2c509c 4874c4 7ca4e4", TX.soft, 1);
  const LAMP = M("123c9c 1c66d0 2c98f0 5cc8ff a8ecff ffffff", TX.soft, 1);
  const YEL = M("6c3c04 a86808 dc9a0c ffc820 ffe458 fff8b0", TX.soft, 0.8);
  const PLANK = M("2c140c 4c2814 704020 945c2c b87c40 d8a060", TX.wood);
  const MET = M("34344e 5c6080 9094ac c4c8da f0f2fa", TX.brush, 1);
  function dock() {
    for (let i = 0; i < 4; i++) part(() => rr(11 + i * 36 - (i ? 0 : 0), 137, 35, 12, 2, PLANK, 3, 0.62 + (i % 2) * 0.06), "#1c0a06");
    for (let i = 0; i < 4; i++) for (const x of [16, 40]) { ell(x + i * 36, 142, 1.6, 1.4, "#2c140c"); px(x + i * 36 - 1, 141, "#d8a060"); }
    for (const x of [18, 138]) part(() => lathe(x + 4, 149, 157, 7, PLANK, 3), "#1c0a06");
  }
  function post() {
    part(() => rr(40, 126, 62, 13, 4, NAVY, 5), "#04081c");
    part(() => rr(47, 46, 48, 82, 5, WHT, 9, 0.66), "#1c2450");
    part(() => rr(45, 44, 52, 16, 4, NAVY, 5), "#04081c");
    part(() => rr(45, 108, 52, 14, 3, NAVY, 5), "#04081c");
    line([[50, 111], [91, 111]], "#e0e8f2", 1); line([[50, 117], [91, 117]], "#c82838", 2);
    // 電源ソケット
    part(() => rr(54, 65, 34, 32, 6, M("8894b4 b8c2d8 e0e8f2 f8fbff"), 4), "#2c3670");
    part(() => ell(71, 80, 12, 12, YEL), "#3c2004");
    ell(71, 80, 7.5, 7.5, "#22243c");
    for (const [x, y] of [[68, 78], [74, 78], [71, 84]]) { ell(x, y, 1.6, 1.6, "#c4c8da"); }
    line([[60, 101], [83, 101]], "#8894b4", 1); line([[60, 104], [83, 104]], "#8894b4", 1);
    for (const [x, y] of [[57, 68], [85, 68], [57, 94], [85, 94]]) { ell(x, y, 1.5, 1.5, MET); }
    // 水栓
    part(() => { rr(31, 76, 17, 9, 3, MET, 3); rr(31, 80, 8, 15, 2, MET, 3); }, "#14182c");
    part(() => { rr(36, 68, 5, 9, 1, MET, 2); rr(30, 66, 17, 5, 2, M("5c0c18 a41c2c e4404c ff8c84"), 2); }, "#2c040c");
  }
  function cable() {
    const Cx = 116, Cy = 90;
    part(() => rr(94, 60, 19, 9, 3, MET, 3), "#14182c");
    for (let i = 4; i >= 0; i--) {
      const rx = 25 - i * 1.4, ry = 29 - i * 1.6, x = Cx + (i - 2) * 2.4, y = Cy + (i % 2) * 2;
      part(() => scan(x - rx - 4, y - ry - 4, x + rx + 4, y + ry + 4, (X, Y) => {
        const u = (X - x) / rx, v = (Y - y) / ry, d = Math.hypot(u, v);
        const e = (d - 1) * Math.min(rx, ry) / 3.2;
        if (Math.abs(e) > 1) return 0;
        return lit(YEL, u / d * e, v / d * e, Math.sqrt(1 - e * e), X, Y);
      }), "#4c2c04");
    }
    part(() => rr(108, 58, 18, 11, 4, NAVY, 4), "#04081c");
    tube([[124, 114], [133, 124], [122, 133], [106, 130]], 3.6, 3.6, YEL);
    part(() => { rr(96, 122, 16, 14, 4, NAVY, 4); rr(91, 125, 7, 3, 1, MET, 1); rr(91, 130, 7, 3, 1, MET, 1); }, "#04081c");
  }
  function scene(f, a) {
    const k = (Math.sin(a) + 1) / 2;
    S("dock", dock, 0, 0, "#1c0a06");
    S("post", post, 0, 0, "#10183c");
    S("cable", cable);
    S("collar", () => { part(() => rr(52, 36, 38, 10, 3, MET, 4), "#14182c"); }, 0, 0);
    const lamp = M("123c9c 1c66d0 2c98f0 5cc8ff a8ecff ffffff", TX.soft, 1);
    part(() => {
      scan(54, 10, 88, 37, (x, y) => {
        const u = (x - 71) / 16.5, v = (y - 30) / 19.5, d = u * u + v * v;
        if (d > 1) return 0;
        const g1 = Math.max(0, 1 - ((x - 71) ** 2 + (y - 26) ** 2) / 170);
        return shade(lamp, 0.2 + 0.3 * k + g1 * (0.3 + k * 0.4) - 0.16 * (u + v), x, y);
      });
      curve([[60, 25], [63, 17], [70, 14]], "#ffffff", 2);
    }, "#0a1c5c");
    S("cap", () => {
      part(() => rr(66, 6, 11, 7, 2, NAVY, 3), "#04081c");
      line([[71, 14], [71, 36]], "#1c3674", 1);
      curve([[55, 28], [71, 33], [87, 28]], "#1c3674", 2);
    });
    fx(() => {
      for (let i = 0; i < 7; i++) {
        const t = Math.PI * (0.92 + i * 0.195), r0 = 24, r1 = 26 + k * 10;
        if (k > 0.25) line([[71 + Math.cos(t) * r0, 28 + Math.sin(t) * r0 * 0.95], [71 + Math.cos(t) * r1, 28 + Math.sin(t) * r1 * 0.95]], i % 2 ? "#5cc8ff" : "#2c98f0", 2);
      }
    });
    S("led", () => { ell(62, 52, 3, 3, "#04081c"); ell(80, 52, 3, 3, "#04081c"); });
    ell(62, 52, 1.8, 1.8, f % 24 < 14 ? "#58f088" : "#1c6c3c"); ell(80, 52, 1.8, 1.8, "#ffc820");
    const d = (f % 24) / 24;
    if (d < 0.8) fx(() => part(() => { const y = 99 + d * d * 46; ell(33, y, 2.2, 3, "#8cd0f8"); px(32, y - 1, "#ffffff"); }, "#1c5ca0"));
    twinkle(f, 20, 54, 50, 6, "#bcecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return marina_power_pedestal_hi;
},
function(){
const submerged_ruin_steps_hi = (() => {
    // 澄んだ水底へ沈みゆく苔むした古代石段　12fps・48コマ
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
  const STONE = M("283c44 405860 5c767a 7c948e a4b8a8 ccd8c0 eef0d8", TX.stone);
  const MOSS = M("123c1c 1e5c24 34802c 58a434 8cc840 c4e468", TX.speck);
  const WATER = M("041c3c 083458 0c5474 14788c 20a0a4 48c8bc");
  const SIN = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i * TAU / 1024);
  const sn = v => SIN[((v * 162.97466) | 0) & 1023];
  function block(x, y, w, h, d) {
    part(() => {
      poly([[x, y], [x + d, y - d * 0.75], [x + w + d, y - d * 0.75], [x + w, y]], STONE, 3, 0.82);
      poly([[x + w, y], [x + w + d, y - d * 0.75], [x + w + d, y + h - d * 0.75], [x + w, y + h]], STONE, 3, 0.36);
      rr(x, y, w, h, 2, STONE, 3, 0.55);
      line([[x, y], [x + w - 1, y]], "#eef0d8", 1);
    }, "#0c2028");
  }
  function moss(x, y, w, seed) {
    for (let i = 0; i < w; i += 3) {
      const h = 1.5 + hash(i, seed) * 3.5;
      ell(x + i, y + hash(seed, i) * 2, 3, 2.4, MOSS);
      if (hash(i, seed + 3) > 0.6) line([[x + i, y], [x + i, y + h + 4]], "#34802c", 2);
    }
  }
  function column(x, top, bottom, seed) {
    part(() => {
      lathe(x, top, bottom, 10, STONE, 3);
      for (let y = top + 14; y < bottom; y += 17) curve([[x - 10, y], [x, y + 3], [x + 10, y]], "#283c44", 1);
      for (const dx of [-5, 0, 5]) line([[x + dx, top + 6], [x + dx, bottom]], "#5c767a", 1);
      rr(x - 13, top - 3, 26, 9, 2, STONE, 3, 0.66);
      ell(x + 3, top - 3, 8, 3, "#405860");
    }, "#0c2028");
    moss(x - 11, top - 2, 16, seed);
  }
  function ruins() {
    column(30, 30, 112, 3);
    column(58, 46, 92, 9);
    const steps = [[32, 56], [50, 70], [68, 84], [86, 98], [104, 112], [122, 126]];
    steps.forEach(([x, y], i) => {
      block(x - 14, y, 36, 150 - y, 15);
      // 彫刻
      const cx = x + 4, cy = y + 9;
      line([[cx - 9, cy + 3], [cx - 9, cy - 3], [cx - 3, cy - 3], [cx - 3, cy + 1], [cx - 6, cy + 1]], "#283c44", 1);
      line([[cx + 1, cy + 3], [cx + 1, cy - 3], [cx + 7, cy - 3], [cx + 7, cy + 1], [cx + 4, cy + 1]], "#283c44", 1);
      for (let yy = y + 18; yy < 148; yy += 13) line([[x - 13, yy], [x + 20, yy]], "#405860", 1);
      if (i % 2 === 0) moss(x - 10, y - 1, 17, i * 7 + 1); else moss(x + 12, y - 9, 16, i * 5 + 2);
    });
  }
  let ruin = null;
  function scene(f, a) {
    if (!ruin) ruin = layer(ruins, "#0c2028");
    const surf = x => 74 + Math.sin(x * 0.1 + a * 2) * 2 + Math.sin(x * 0.23 - a) * 1;
    // 水の背景
    const pool_ = (top, bottom) => scan(10, top, 155, bottom, (x, y) => {
      if (y < surf(x) || x < 11 || x > 154 || y > 152) return 0;
      const cx = x < 19 ? 19 - x : x > 146 ? x - 146 : 0, cy = y > 144 ? y - 144 : 0;
      if (cx * cx + cy * cy > 70) return 0;
      return shade(WATER, 0.86 - (y - 72) / 95, x, y);
    });
    S("water", () => scan(11, 78, 154, 152, (x, y) => {
      const cx = x < 19 ? 19 - x : x > 146 ? x - 146 : 0, cy = y > 144 ? y - 144 : 0;
      return cx * cx + cy * cy > 70 ? 0 : shade(WATER, 0.86 - (y - 72) / 95, x, y);
    }), 0, 0, "");
    pool_(69, 78);
    stamp(ruin);
    const tint = [col("#20a0a4"), col("#10687c"), col("#063458")];
    const top = new Float32Array(N);
    for (let X = 0; X < N; X++) top[X] = surf(ux(X));
    for (let Y = Math.round(vy(69)); Y < N - 6; Y++) for (let X = 8; X < N - 8; X++) {
      const i = Y * N + X, c = g[i];
      if (!c) continue;
      const x = ux(X), y = uy(Y), dep = y - top[X];
      if (dep < 0) continue;
      let v = mix(c, dep < 26 ? tint[0] : dep < 52 ? tint[1] : tint[2], Math.min(0.72, 0.28 + dep / 150));
      const n = sn(x * 0.17 + a + sn(y * 0.14 - a + TAU * 4) * 1.7 + TAU * 4) + sn(y * 0.24 - a + sn(x * 0.12 + a) * 1.8 + TAU * 4);
      if (Math.abs(n) < 0.2) v = mix(v, col("#c8fff0"), Math.max(0.12, 0.62 - dep / 130));
      g[i] = v;
    }
    for (let x = 11; x <= 154; x++) {
      const y = surf(x);
      line([[x, y], [x, y + 1]], Math.sin(x * 0.19 + a) > 0.2 ? "#e8fff8" : "#70dcd0", 1);
      if (Math.sin(x * 0.13 - a * 2) > 0.8) px(x, y + 4, "#a8f0e0");
    }
    const fishx = 46 + Math.sin(a) * 18, fy = 124 + Math.sin(a * 2) * 3, dir = Math.cos(a) > 0 ? 1 : -1;
    part(() => {
      const O = M("8c2c08 d0540c ff8c20 ffc050 ffe8a0");
      poly([[fishx - dir * 8, fy], [fishx - dir * 16, fy - 6 + Math.sin(a * 4) * 2], [fishx - dir * 16, fy + 6 + Math.sin(a * 4) * 2]], O, 2);
      ell(fishx, fy, 10, 6, O);
      line([[fishx - 1, fy - 4], [fishx - 1, fy + 4]], "#fff4e0", 2);
      ell(fishx + dir * 5, fy - 1, 1.8, 1.8, "#101020");
    }, "#2c1008");
    for (let i = 0; i < 6; i++) {
      const u = (hash(i, 3) + f / 48) % 1, x = 110 + hash(i, 4) * 34 + Math.sin(u * 10 + i) * 2, y = 146 - u * 64;
      if (y > surf(x) + 3) { px(x, y - 1, "#c8fff0"); px(x - 1, y, "#c8fff0"); px(x + 1, y, "#70dcd0"); px(x, y + 1, "#70dcd0"); }
    }
    twinkle(f, 4, 100, 76, 7, "#a8f0e0");
    twinkle(f, 26, 140, 78, 6, "#a8f0e0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return submerged_ruin_steps_hi;
},
function(){
const bg_alpine_meadow_haystacks_hi = (() => {
    // 干し草の円錐塚が点在する夏のアルプス丘　12fps・48コマ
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
  const SKY = M("2c6cc8 4488dc 64a8ec 8cc6f8 bce2fc e4f6ff", TX.soft);
  const ROCK = M("2c3460 465080 66709c 8c96bc b4bcd8", TX.stone);
  const SNOW = M("8ca4cc b4c8e4 dceaf8 ffffff", TX.soft);
  const FAR = M("1c5448 2c7048 448c48 64a84c 8cc458", TX.speck);
  const LAWN = M("1c5c24 2c802c 48a030 6cbc34 98d43c c8e858", TX.speck);
  const HAY = M("6c3c08 9c6410 cc9418 ecbc28 ffdc50 fff098", TX.speck);
  const inFrame = (x, y) => {
    if (x < 11 || x > 153 || y < 16 || y > 148) return false;
    const cx = x < 22 ? 22 - x : x > 142 ? x - 142 : 0, cy = y < 27 ? 27 - y : y > 137 ? y - 137 : 0;
    return cx * cx + cy * cy <= 122;
  };
  const clip = (m, top, tfn) => scan(11, top, 153, 148, (x, y) => { if (!inFrame(x, y)) return 0; const t = tfn(x, y); return t === null ? 0 : shade(m, t, x, y); });
  const interp = (p, x) => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1]; };
  function sky() { clip(SKY, 16, (x, y) => 0.08 + (y - 16) / 80); }
  function land() {
    const ridge = [[11, 74], [30, 56], [46, 40], [58, 54], [68, 62], [84, 52], [104, 34], [120, 52], [134, 60], [153, 50]];
    clip(ROCK, 30, (x, y) => {
      const h = interp(ridge, x) + noise(x * 0.3, 2) * 2;
      if (y < h || y > 92) return null;
      const lightSide = interp(ridge, x + 2) < interp(ridge, x);
      return (lightSide ? 0.72 : 0.34) - (y - h) / 200;
    });
    clip(SNOW, 30, (x, y) => {
      const h = interp(ridge, x) + noise(x * 0.3, 2) * 2;
      const limit = (x < 75 ? 40 : 34) + 16 + noise(x * 0.25, y * 0.12) * 12 + Math.abs((x % 9) - 4) - 6;
      if (y < h || y > limit || y > 66) return null;
      return (interp(ridge, x + 2) < interp(ridge, x) ? 0.92 : 0.36);
    });
    const hill = [[11, 82], [34, 74], [58, 84], [86, 72], [114, 82], [138, 70], [153, 76]];
    clip(FAR, 68, (x, y) => { const h = interp(hill, x); return y < h ? null : 0.72 - (y - h) / 46 + (noise(x * 0.3, y * 0.4) > 0.6 ? -0.14 : 0); });
    const low = [[11, 90], [40, 92], [70, 100], [100, 94], [128, 100], [153, 108]];
    clip(LAWN, 86, (x, y) => { const h = interp(low, x); return y < h ? null : (y < h + 3 ? 0.92 : 0.66 - (y - h) / 110 + (noise(x * 0.07, y * 0.16) - 0.5) * 0.4); });
    for (let i = 0; i < 16; i++) {
      const x = 16 + hash(i, 2) * 132, y = interp(hill, x) + 3 + hash(i, 3) * 8;
      poly([[x, y - 7], [x + 3.5, y + 2], [x - 3.5, y + 2]], M("123c34 1c5440 2c7048"), 2, 0.5);
    }
  }
  function stack(x, y, w, h) {
    ell(x + w * 0.35, y + 1, w * 1.05, 4, "#1c5c24");
    part(() => {
      const p = spline([[x - w, y], [x - w * 0.82, y - h * 0.34], [x - w * 0.34, y - h * 0.82], [x, y - h], [x + w * 0.34, y - h * 0.82], [x + w * 0.82, y - h * 0.34], [x + w, y], [x, y + 3], [x - w, y]], 6);
      poly(p, HAY, 0);
      scan(x - w - 2, y - h - 2, x + w + 2, y + 5, (X, Y) => {
        if (!g[Math.round(vy(Y)) * N + Math.round(vx(X))]) return 0;
        const u = (X - x) / (w * (0.2 + 0.8 * (Y - y + h) / h) + 1);
        const ang = (X - x) / (Y - y + h + 3);
        return shade(HAY, 0.62 - u * 0.3 + (noise(ang * 16, (Y - y) * 0.09) - 0.5) * 0.5, X, Y);
      });
      for (let i = 0; i < w * 2.4; i++) {
        const v = hash(i, x | 0) * 0.85 + 0.1, u = (hash(i, y | 0) - 0.5) * 1.6;
        const sx = x + u * w * v, sy = y - h + h * v;
        line([[sx, sy], [sx + u * 3, sy + 4]], i % 3 === 0 ? "#fff098" : i % 3 === 1 ? "#9c6410" : "#ffdc50", 1);
      }
      line([[x, y - h - 6], [x, y - h + 3]], "#6c3c08", 2);
      curve([[x - w * 0.32, y - h * 0.7], [x, y - h * 0.62], [x + w * 0.32, y - h * 0.7]], "#6c3c08", 2);
    }, "#3c2004");
  }
  function cloud(cx, cy, s) {
    const list = [[-13, 2, 7], [-4, -3, 10], [8, -1, 8], [17, 3, 5], [2, 3, 9]];
    clip(SNOW, 17, (x, y) => {
      if (y > cy + 8 * s || Math.abs(x - cx) > 26 * s || Math.abs(y - cy) > 18 * s) return null;
      let best = -1, ny = 0, nx = 0;
      for (const [dx, dy, r] of list) {
        const d = Math.hypot(x - cx - dx * s, y - cy - dy * s), rr_ = r * s;
        if (d < rr_ && rr_ - d > best) { best = rr_ - d; nx = (x - cx - dx * s) / rr_; ny = (y - cy - dy * s) / rr_; }
      }
      if (best < 0) return null;
      return 0.86 - Math.max(0, ny) * 0.55 - (y > cy + 5 * s ? 0.18 : 0) - nx * 0.12;
    });
  }
  function scene(f, a) {
    S("sky", sky, 0, 0, "#1c2450");
    S("sun", () => { ell(130, 33, 12, 12, "#ffec80"); ell(130, 33, 9, 9, "#fffbd0"); ell(127, 30, 4, 4, "#ffffff"); }, 0, 0, "#ffd040");
    cloud(46 + Math.sin(a) * 13, 34, 1);
    cloud(96 + Math.sin(a + 2.4) * 11, 27, 0.66);
    S("land", land, 0, 0, "");
    S("s1", () => stack(96, 112, 13, 30));
    S("s2", () => stack(44, 134, 24, 52));
    S("s3", () => stack(122, 138, 21, 45));
    // 草穂の波
    for (let i = 0; i < 84; i++) {
      const x = 15 + (i % 28) * 4.9 + hash(i, 6) * 4, y = 142 - Math.floor(i / 28) * 6 + hash(i, 7) * 6;
      if (i >= 56 && ((x > 22 && x < 68) || (x > 100 && x < 146))) continue;
      const sw = Math.sin(a * 2 - x * 0.09 + i % 3 * 0.4) * 3.2, h = 7 + hash(i, 8) * 6;
      curve([[x, y], [x + sw * 0.35, y - h * 0.55], [x + sw, y - h]], i % 2 ? "#c8e858" : "#2c802c", 1);
      if (i % 5 === 0) { px(x + sw, y - h - 1, "#ffffff"); px(x + sw - 1, y - h, "#ffffff"); px(x + sw + 1, y - h, "#ffffff"); px(x + sw, y - h + 1, "#ffffff"); px(x + sw, y - h, "#ffc820"); }
      else if (i % 7 === 0) ell(x + sw, y - h, 1.6, 1.6, "#ff80a8");
    }
    fx(() => {
      for (const [bx, by, p] of [[68, 56, 0], [80, 62, 2]]) {
        const x = bx + Math.sin(a + p) * 9, y = by + Math.cos(a * 2 + p) * 2, w = Math.sin(a * 4 + p) * 2.4;
        curve([[x - 5, y - w], [x - 2, y - 1], [x, y + 1], [x + 2, y - 1], [x + 5, y - w]], "#1c2450", 1);
      }
    });
    twinkle(f, 14, 104, 40, 5, "#bce2fc");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bg_alpine_meadow_haystacks_hi;
},
function(){
const person_bird_bander_ranger_hi = (() => {
    // 双眼鏡と手帳で野鳥を記録する森の観察員　12fps・48コマ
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
  const KHAKI = M("3c3410 5c521c 807430 a89c48 ccc068 e8e094 fcf8c4", TX.weave);
  const VEST = M("2c2c14 444820 606830 80883c a4ac54 c8cc78", TX.twill);
  const SHIRT = M("5c4c2c 8c784c b8a474 dccc9c f4ecc8", TX.weave);
  const SKIN = M("8c4024 b86438 dc8c54 f4b078 ffd0a0 ffe8c8", TX.soft);
  const HAIR = M("1c0c08 38180c 582c14 7c4420 a4642c", TX.fur, 0.6);
  const BINO = M("0c0c18 1c1e30 30344c 4c526c 747c98", TX.leather, 1);
  const BOOT = M("200c08 3c1a0c 5c2c14 80441c a86430", TX.leather, 0.6);
  const LEAF = M("14401c 1e6428 349030 5cbc38 a0e050", TX.soft, 0.6);
  function legs() {
    part(() => poly([[54, 118], [80, 118], [78, 146], [56, 146]], M("2c200c 4c3818 6c5024 8c6c34 ac8c48", TX.twill), 6, 0.55), "#140c04");
    part(() => poly([[84, 118], [110, 118], [108, 146], [86, 146]], M("2c200c 4c3818 6c5024 8c6c34 ac8c48", TX.twill), 6, 0.48), "#140c04");
    for (const x of [50, 84]) {
      part(() => rr(x, 140, 30, 14, 6, BOOT, 6), "#100604");
      line([[x + 9, 143], [x + 19, 143]], "#e8d8a0", 1); line([[x + 9, 147], [x + 19, 147]], "#e8d8a0", 1);
      line([[x + 2, 151], [x + 27, 151]], "#200c08", 2);
    }
  }
  function torso() {
    part(() => poly([[56, 72], [108, 72], [118, 90], [112, 122], [52, 122], [46, 90]], SHIRT, 8, 0.58), "#2c1c0c");
    part(() => poly([[55, 73], [70, 72], [80, 96], [80, 121], [52, 121], [50, 92]], VEST, 7, 0.62), "#141808");
    part(() => poly([[94, 72], [109, 73], [114, 92], [112, 121], [84, 121], [84, 96]], VEST, 7, 0.5), "#141808");
    for (const x of [56, 89]) {
      part(() => rr(x, 100, 20, 17, 3, VEST, 4, 0.66), "#141808");
      part(() => rr(x - 1, 99, 22, 6, 2, VEST, 2, 0.8), "#141808");
      ell(x + 10, 103, 1.6, 1.6, "#e8b84a");
    }
    part(() => rr(52, 117, 61, 7, 2, BOOT, 3), "#100604");
    part(() => rr(77, 116, 11, 9, 2, M("7c5410 c8942c ffd458 fff4b0"), 3), "#2c1c04");
    curve([[66, 62], [70, 88], [82, 94]], "#3c1a0c", 2);
  }
  function head() {
    part(() => ell(82, 57, 29, 24, HAIR), "#0c0402");
    part(() => ell(82, 58, 24, 22, SKIN), "#4c1c10");
    ell(58, 60, 5, 6, SKIN); ell(106, 60, 5, 6, SKIN);
    for (const [x, y, x2, y2] of [[60, 44, 57, 58], [66, 42, 64, 52], [104, 44, 107, 58], [98, 42, 101, 52]]) cap(x, y, x2, y2, 4, 1, HAIR);
    ell(64, 69, 5, 3, "#f48870"); ell(100, 69, 5, 3, "#f48870");
    curve([[76, 73], [79, 76], [85, 76], [88, 73]], "#5c1c14", 2);
  }
  function hat() {
    part(() => ell(82, 39, 49, 11, KHAKI), "#201c04");
    part(() => {
      lathe(82, 17, 37, y => 20 + (y - 17) * 0.45, KHAKI, 5);
      ell(82, 18, 17, 6, M("807430 a89c48 ccc068 e8e094", TX.weave));
    }, "#201c04");
    curve([[58, 35], [82, 40], [106, 35]], "#5c2c14", 5);
    curve([[58, 33], [82, 38], [106, 33]], "#a86430", 1);
    curve([[36, 41], [56, 48], [82, 50], [108, 48], [128, 41]], "#fcf8c4", 1);
    part(() => ell(101, 34, 4, 4, M("7c1c10 c83c20 ff7840 ffc070")), "#2c0804");
  }
  function arms() {
    tube([[52, 86], [39, 102], [52, 101], [63, 80]], 8, 6.5, SHIRT);
    tube([[112, 86], [125, 102], [112, 101], [101, 80]], 8, 6.5, SHIRT);
  }
  function binoculars() {
    for (const x of [68, 96]) {
      part(() => { lathe(x, 52, 72, y => 9 + (y - 52) * 0.14, BINO, 3); }, "#04040c");
      part(() => ell(x, 72, 11.5, 9, BINO), "#04040c");
      ell(x, 72, 8, 6, "#14408c"); ell(x - 1, 71, 5.5, 4, "#2c80d0"); ell(x - 3, 70, 2.4, 1.8, "#c8f0ff"); px(x + 4, 74, "#8cd0f8");
      line([[x - 8, 58], [x + 8, 58]], "#747c98", 1);
    }
    part(() => rr(76, 56, 13, 8, 2, BINO, 3), "#04040c");
    ell(82, 60, 2.5, 2.5, "#e8b84a");
    for (const s of [-1, 1]) {
      const x = 82 + s * 25;
      part(() => ell(x, 70, 7.5, 9, SKIN), "#4c1c10");
      for (let k = 0; k < 3; k++) line([[x - s * 6, 66 + k * 4], [x, 67 + k * 4]], "#b86438", 1);
    }
  }
  function book() {
    part(() => { rr(117, 108, 24, 30, 3, M("5c0c14 8c1c20 c03c2c e86c44"), 5); rr(137, 111, 5, 24, 1, "#f4ecc8"); }, "#240408");
    line([[122, 112], [122, 133]], "#ffc050", 1); rr(126, 115, 9, 6, 1, "#f4ecc8");
    line([[131, 108], [131, 142]], "#ffd458", 1);
  }
  function bird(f, a) {
    const x = 134 + Math.sin(a) * 3, y = 24 + Math.sin(a * 2) * 3, w = Math.sin(a * 6);
    const B = M("0c2c6c 1c54ac 2c84dc 5cb4f8 a8e0ff");
    part(() => {
      poly([[x + 7, y + 1], [x + 18, y - 3], [x + 16, y + 5], [x + 6, y + 6]], B, 2);
      ell(x + 1, y + 2, 10, 7.5, B); ell(x - 6, y - 2, 6.5, 6, B);
      ell(x - 1, y + 5, 7, 3.6, M("d8784c f8a86c ffd8ac fff0dc"));
      poly([[x - 12, y - 3], [x - 18, y - 1], [x - 12, y + 1]], "#ffc028", 0);
      ell(x - 7, y - 3, 1.6, 1.6, "#08081c"); px(x - 8, y - 4, "#ffffff");
      poly([[x - 1, y], [x + 12, y - 2 - w * 9], [x + 7, y + 4]], M("08245c 144490 2470c8 48a0ec"), 2);
    }, "#06143c");
  }
  function scene(f, a) {
    const lift = Math.round((Math.sin(a - 0.6) > 0 ? Math.pow(Math.sin(a - 0.6), 0.6) : 0) * 4);
    S("legs", legs); S("torso", torso); S("head", head);
    S("book", book);
    S("hat", hat, 0, -lift * 0.5);
    S("arms", arms, 0, -lift);
    S("bino", binoculars, 0, -lift);
    const s = Math.sin(a * 2 + 0.5) * 3;
    part(() => {
      curve([[46, 84], [42, 76], [40 + s * 0.6, 68]], "#349030", 2);
      ell(34 + s, 66, 8, 4.6, LEAF, 0.45); ell(46 + s, 63, 8, 4.6, LEAF, -0.6);
      line([[30 + s, 64], [39 + s, 68]], "#14401c", 1); line([[42 + s, 66], [50 + s, 60]], "#14401c", 1);
    }, "#08240c");
    bird(f, a);
    fx(() => {
      for (const [at, x, y] of [[0, 22, 46], [24, 30, 30]]) {
        const k = (f - at + 48) % 48;
        if (k > 24) continue;
        const u = k / 24, X = x - u * 6 + Math.sin(u * 7) * 3, Y = y - u * 16;
        part(() => { ell(X, Y, 3.6, 2.8, "#f8c83c", -0.4); line([[X + 3, Y], [X + 3, Y - 12], [X + 8, Y - 8]], "#f8c83c", 2); }, "#5c3404");
      }
    });
    twinkle(f, 18, 96, 70 - lift, 6, "#bcecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return person_bird_bander_ranger_hi;
},
function(){
const pachisi_cross_cloth_hi = (() => {
    // 十字布と子安貝の古代パチーシ盤　12fps・48コマ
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
  const RED = M("3c040c 6c0c18 9c1c24 c83430 e85c40 f89060", TX.weave);
  const GOLD = M("6c3c08 a86c10 dca420 fcd040 fff088", TX.twill);
  const SHELL = M("8c6c48 bc9c70 e4cc9c f8ecc8 ffffff", TX.speck, 1);
  const CROSS = [[60, 45], [104, 45], [104, 76], [150, 76], [150, 110], [104, 110], [104, 143], [60, 143], [60, 110], [14, 110], [14, 76], [60, 76]];
  function cloth() {
    part(() => poly(CROSS.map(([x, y]) => [x, y + 7]), M("2c040c 4c0810 6c0c18 9c1c24", TX.twill), 4, 0.4), "#14020a");
    part(() => poly(CROSS, RED, 5, 0.6), "#20040c");
    const bord = [[64, 49], [100, 49], [100, 80], [146, 80], [146, 106], [100, 106], [100, 139], [64, 139], [64, 106], [18, 106], [18, 80], [64, 80], [64, 49]];
    line(bord, "#fcd040", 2); line(bord.map(([x, y]) => [x + 1, y + 1]), "#6c3c08", 1);
    const cell = (x, y, w, h) => { line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], "#dca420", 1); ell(x + w / 2, y + h / 2, 1.6, 1.4, "#fcd040"); };
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) {
      cell(67 + i * 10, 52 + k * 8.6, 10, 8.6); cell(67 + i * 10, 111 + k * 8.6, 10, 8.6);
      cell(21 + k * 13.4, 83 + i * 7, 13.4, 7); cell(103 + k * 13.4, 83 + i * 7, 13.4, 7);
    }
    part(() => poly([[82, 78], [103, 93], [82, 109], [61, 93]], GOLD, 4, 0.66), "#3c1c04");
    part(() => poly([[82, 83], [96, 93], [82, 103], [68, 93]], RED, 3, 0.5), "#3c0410");
    for (let i = 0; i < 8; i++) { const t = i * TAU / 8; ell(82 + Math.cos(t) * 7, 93 + Math.sin(t) * 5, 2.4, 1.8, "#fcd040"); }
    ell(82, 93, 3, 2.4, "#fff088");
    for (const [x, y] of [[17, 115], [150, 115], [62, 149], [102, 149]]) for (let k = -2; k <= 2; k++) line([[x, y], [x + k * 1.6, y + 7 - Math.abs(k)]], k % 2 ? "#dca420" : "#fcd040", 1);
  }
  function pawn(m, x, y) {
    lathe(x, y - 7, y + 3, v => 11 + (v - y) * 0.2, m, 4);
    lathe(x, y - 24, y - 8, v => 3.6 + Math.pow((v - y + 24) / 16, 1.6) * 6, m, 2);
    curve([[x - 9, y - 6], [x, y - 2], [x + 9, y - 6]], "#fff4bc", 1);
    ell(x, y - 26, 6, 3, m);
    ell(x, y - 33, 7.5, 7.5, m);
    ell(x - 3, y - 36, 2, 1.6, "#ffffff");
  }
  function cowrie(x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => {
      ell(x, y, 10, 7.2, SHELL, ang);
      curve([[x - c * 7, y - s * 7], [x - s * 1.4, y + c * 1.4], [x + c * 7, y + s * 7]], "#5c3c20", 2);
      for (let k = -2; k <= 2; k++) {
        const px0 = x + c * k * 2.8, py0 = y + s * k * 2.8;
        line([[px0 - s * -2.6, py0 + c * -2.6], [px0 + s * -2.6, py0 - c * -2.6]], "#8c6c48", 1);
      }
    }, "#3c2410");
  }
  const P = {
    blue: M("08144c 102c8c 1c50c0 3480e8 6cb4fc c0e4ff", TX.woodV, 1),
    green: M("04301c 0c5428 188038 34ac48 70d468 c0f4a0", TX.woodV, 1),
    yellow: M("6c3404 ac6408 e09c10 ffcc24 ffe868 fffbc0", TX.woodV, 1),
    red: M("4c0414 8c0c20 c81c2c f04438 ff8468 ffc8b0", TX.woodV, 1)
  };
  function scene(f, a) {
    S("cloth", cloth, 0, 0, "#14020a");
    S("pb", () => part(() => pawn(P.blue, 82, 57), "#040a28"));
    S("pg", () => part(() => pawn(P.green, 31, 93), "#021808"));
    S("py", () => part(() => pawn(P.yellow, 133, 93), "#3c1c04"));
    // 赤駒の前進と戻り
    let step = 0, h = 0;
    if (f >= 6 && f < 18) { const u = (f - 6) / 12; step = u; h = Math.sin(u * Math.PI) * 16; }
    else if (f >= 18 && f < 32) step = 1;
    else if (f >= 32 && f < 44) { const u = (f - 32) / 12; step = 1 - u; h = Math.sin(u * Math.PI) * 10; }
    const ry = 136 - step * 15;
    ell(82, ry + 3, 11 - h * 0.25, 4, "#4c0810");
    S("pr", () => part(() => pawn(P.red, 82, 130), "#24020a"), 0, ry - 130 - h);
    const bounce = k => (k < 14 ? Math.sin(k / 14 * Math.PI) * 17 : k < 22 ? Math.sin((k - 14) / 8 * Math.PI) * 5 : 0);
    [[33, 135, 0.35, 0], [129, 134, -0.5, 16], [145, 122, 1.2, 30]].forEach(([x, y, ang, at]) => {
      const k = (f - at + 48) % 48, hh = bounce(k);
      ell(x + 1, y + 6, 8 - hh * 0.2, 2.6, "#3c2448");
      cowrie(x, y - hh, ang + (k < 14 ? Math.sin(k / 14 * Math.PI) * 1.3 : 0));
    });
    twinkle(f, 2, 82, 93, 7);
    twinkle(f, 22, 130, 60, 5);
    twinkle(f, 36, 36, 60, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return pachisi_cross_cloth_hi;
},
function(){
const electric_multi_cooker_hi = (() => {
    // 蒸気弁から湯気が立つ電気マルチ調理鍋　12fps・48コマ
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
  const STEEL = M("2c2c48 50506c 787c98 a4a8c0 ccd0e0 eef0f8 ffffff", TX.brush, 1.2);
  const BLK = M("06060e 14121e 26243a 403e58 66647e 9896ac", TX.soft, 1.2);
  const RED = M("4c040c 8c0c14 c81c20 f4443c ff8c74 ffd0c0", TX.soft, 1);
  const BLUE = M("08206c 0c48ac 1878e0 3cacfc 94e0ff e8fcff", TX.soft, 1);
  function body() {
    part(() => { rr(30, 141, 24, 12, 4, BLK, 4); rr(110, 141, 24, 12, 4, BLK, 4); }, "#020208");
    for (const s of [-1, 1]) part(() => rr(82 + s * 66 - 10, 82, 21, 15, 6, BLK, 6), "#020208");
    part(() => lathe(82, 72, 138, y => 61 - Math.pow(Math.max(0, y - 116) / 22, 2) * 8, STEEL, 10), "#14142c");
    part(() => lathe(82, 72, 80, 63, BLK, 9), "#020208");
    part(() => lathe(82, 132, 139, 55, BLK, 9), "#020208");
    // 操作パネル
    part(() => poly([[52, 93], [112, 93], [108, 131], [82, 134], [56, 131]], BLK, 8, 0.45), "#020208");
    rr(62, 97, 40, 13, 2, "#04101c");
    line([[64, 99], [99, 99]], "#14344c", 1);
    part(() => ell(82, 121, 9.5, 9.5, STEEL), "#06060e");
    ell(82, 121, 7, 7, BLUE);
    ell(79.5, 118.5, 2.2, 1.8, "#ffffff");
    for (const x of [63, 101]) { part(() => ell(x, 119, 4, 4, STEEL), "#06060e"); ell(x, 119, 2, 2, "#26243a"); }
  }
  function lid() {
    part(() => lathe(82, 66, 72, 60, STEEL, 9), "#14142c");
    part(() => scan(22, 40, 142, 70, (x, y) => {
      const u = (x - 82) / 56, v = (y - 68) / 27;
      const d = u * u + v * v;
      if (d > 1 || y > 68 + 7 * Math.sqrt(Math.max(0, 1 - u * u))) return 0;
      return lit(STEEL, u * 0.9, Math.min(0, v) * 0.85, Math.sqrt(Math.max(0, 1 - d * 0.85)), x, y);
    }), "#14142c");
    curve([[30, 62], [42, 50], [60, 44]], "#ffffff", 3);
    curve([[29, 68], [52, 75], [82, 77], [112, 75], [135, 68]], "#50506c", 2);
    part(() => { rr(56, 36, 52, 12, 5, BLK, 5); }, "#020208");
    part(() => lathe(68, 30, 38, 8, BLK, 3), "#020208");
    part(() => ell(100, 42, 6, 3.5, STEEL), "#06060e");
  }
  function valve() {
    part(() => lathe(68, 22, 29, 4.5, STEEL, 2), "#14142c");
    part(() => { lathe(68, 14, 22, 10, RED, 4); cap(74, 17, 90, 15, 4, 3.5, RED); }, "#2c0408");
    ell(68, 13, 6, 2.2, "#ff8c74"); ell(91, 15, 2, 2.4, "#4c040c");
  }
  function scene(f, a) {
    S("body", body, 0, 0, "#10102a"); S("lid", lid, 0, 0, "#10102a");
    const jig = Math.sin(a * 6) * (f % 24 < 14 ? 1.4 : 0.4);
    S("valve", valve, jig, f % 24 < 14 && f % 4 < 2 ? -1 : 0, "#2c0408");
    // 表示窓の動く目盛り
    for (let i = 0; i < 9; i++) {
      const h = 2 + Math.round((Math.sin(a * 2 + i * 0.8) + 1) * 2.6);
      line([[66 + i * 4, 108], [66 + i * 4, 108 - h]], i < 6 ? "#40f0a0" : "#ffc830", 2);
    }
    ell(82, 121, 3.5 + Math.sin(a * 2), 3.5 + Math.sin(a * 2), f % 24 < 12 ? "#e8fcff" : "#94e0ff");
    fx(() => part(() => {
      for (let i = 0; i < 6; i++) {
        const u = ((f + i * 8) % 48) / 48, x = 96 + u * 40 + Math.sin(u * 9 + i) * 3, y = 16 - Math.sin(u * 2.4) * 8 + u * u * 6;
        const r = Math.sin((u * 0.86 + 0.1) * Math.PI) * 8.5;
        if (r < 1.5) continue;
        ell(x, y + 2, r, r * 0.8, "#d4d8f0"); ell(x - 1, y + 1, r * 0.82, r * 0.64, "#ffffff");
      }
    }, "#8c88b0"));
    twinkle(f, 10, 40, 58, 6);
    twinkle(f, 30, 128, 92, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return electric_multi_cooker_hi;
},
function(){
const alphabet_letter_stamps_hi = (() => {
    // 持ち手付きの木製文字はんこ収納箱　12fps・48コマ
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
  const WOOD = M("2c0e04 4c200a 743812 9c541c c47830 e8a450 ffd084", TX.wood, 0.5);
  const DARK = M("180804 2c1008 48200e 643216 844a24", TX.wood);
  const BEECH = M("6c3810 9c5c20 cc8838 eeb460 ffd88c ffefc0", TX.woodV, 1);
  const RUB = M("4c040c 8c0c1c c41c30 ee4450 ff8c8c", TX.speck);
  const BRASS = M("5c3804 946008 cc9418 f8c838 ffec88 fffcd8", TX.soft, 1.2);
  function lidBox() {
    part(() => poly([[24, 20], [140, 20], [146, 92], [18, 92]], WOOD, 5, 0.6), "#1c0802");
    part(() => poly([[33, 29], [131, 29], [135, 86], [29, 86]], DARK, 6, 0.42), "#1c0802");
    for (const x of [50, 109]) part(() => rr(x, 88, 8, 8, 2, BRASS, 2), "#2c1804");
  }
  function tray() {
    part(() => poly([[18, 92], [146, 92], [152, 126], [12, 126]], DARK, 6, 0.36), "#1c0802");
    line([[20, 93], [144, 93]], "#c47830", 2);
    for (let i = 1; i < 4; i++) line([[18 + i * 32, 94], [12 + i * 35, 125]], "#9c541c", 3);
    line([[15, 110], [149, 110]], "#9c541c", 3);
    line([[16, 108], [148, 108]], "#e8a450", 1);
  }
  function front() {
    part(() => rr(12, 126, 141, 24, 4, WOOD, 6, 0.62), "#1c0802");
    line([[16, 128], [148, 128]], "#ffd084", 2);
    for (const x of [13, 141]) {
      part(() => rr(x, 127, 11, 22, 2, BRASS, 3), "#2c1804");
      ell(x + 5, 132, 1.6, 1.6, "#5c3804"); ell(x + 5, 144, 1.6, 1.6, "#5c3804");
    }
    part(() => rr(69, 124, 27, 17, 4, BRASS, 5), "#2c1804");
    ell(82, 131, 3.4, 3.4, "#2c1804"); rr(80, 132, 5, 6, 1, "#2c1804");
    line([[72, 126], [92, 126]], "#fffcd8", 1);
  }
  function stamp_(x, y) {
    part(() => rr(x - 12, y - 7, 25, 9, 2, RUB, 3), "#2c0408");
    part(() => rr(x - 13, y - 20, 27, 14, 3, BEECH, 4), "#3c1c06");
    part(() => lathe(x, y - 37, y - 21, v => 5 + Math.pow(Math.abs(v - (y - 29)) / 8, 2) * 3.4, BEECH, 2), "#3c1c06");
    part(() => ell(x, y - 43, 10, 9, BEECH), "#3c1c06");
    ell(x - 3.5, y - 47, 2.6, 2, "#ffefc0");
    line([[x - 9, y - 13], [x + 9, y - 13]], "#9c5c20", 1);
    line([[x - 4, y - 16], [x + 4, y - 16]], "#9c5c20", 1);
  }
  function scene(f, a) {
    S("lid", lidBox, 0, 0, "#1c0802");
    S("tray", tray, 0, 0, "#1c0802");
    S("sb", () => { for (const x of [50, 82, 114]) stamp_(x, 100); }, 0, 0, "");
    const xs = [34, 98, 130];
    S("sf", () => { for (const x of xs) stamp_(x, 120); }, 0, 0, "");
    let lift = 0;
    if (f >= 6 && f < 20) lift = 24 * (1 - Math.pow(1 - (f - 6) / 14, 2));
    else if (f >= 20 && f < 27) lift = 24 + Math.sin((f - 20) / 7 * Math.PI) * 2;
    else if (f >= 27 && f < 36) lift = 24 * (1 - Math.pow((f - 27) / 9, 2));
    else if (f >= 36 && f < 41) lift = -Math.sin((f - 36) / 5 * Math.PI) * 2;
    ell(66, 117, 13 - lift * 0.2, 4, "#2c1008");
    S("mid", () => stamp_(66, 120), 0, -lift, "");
    S("front", front, 0, 0, "#1c0802");
    if (f >= 36 && f < 46) fx(() => {
      const u = (f - 36) / 10;
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const x = 66 + s * (15 + u * 12), y = 118 - k * 5 - u * k * 3;
        if (u < 0.9) part(() => ell(x, y, 2.6 * (1 - u) + 0.6, 2.2 * (1 - u) + 0.6, "#fff0c0"), "#a86c20");
      }
    });
    twinkle(f, 20, 62, 58, 7);
    twinkle(f, 2, 88, 130, 6);
    twinkle(f, 30, 128, 80, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return alphabet_letter_stamps_hi;
},
function(){
const apothecary_scale_counter_hi = (() => {
    // ガラス扉に薬瓶が並ぶ古風な調剤棚　12fps・48コマ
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
  const WOOD = M("1c0804 341408 52240e 743816 9c5424 c47c3c e8ac60", TX.woodV, 0.6);
  const WOODH = M("1c0804 341408 52240e 743816 9c5424 c47c3c e8ac60", TX.wood, 0.6);
  const BACK = M("0c0810 181018 281a24 3c2830", TX.soft);
  const AMB = M("3c1404 6c2804 a44c08 d87c14 ffb434 ffe488", TX.soft, 1.4);
  const BLU = M("040c40 0c2474 1848ac 2c7cdc 60b8fc c0ecff", TX.soft, 1.4);
  const LABEL = M("9c845c ccb488 f0e0b8 fffae4");
  const BRASS = M("5c3804 946008 cc9418 f8c838 ffec88", TX.soft, 1);
  function bottle(x, base, w, h, m, kind) {
    part(() => {
      const neck = Math.round(h * 0.22);
      lathe(x, base - h + neck, base - 2, y => (y < base - h + neck + 4 ? w * 0.55 + (y - (base - h + neck)) * w * 0.11 : w), m, 2);
      lathe(x, base - h + 3, base - h + neck, w * 0.42, m, 1);
      lathe(x, base - h, base - h + 3, w * 0.6, kind ? BRASS : LABEL, 1.5);
    }, "#140604");
    rr(x - w + 1.5, base - h * 0.47, w * 2 - 2, h * 0.27, 1, LABEL, 2, 0.66);
    line([[x - w * 0.4, base - h * 0.37], [x + w * 0.4, base - h * 0.37]], "#6c4c28", 1);
    line([[x - w * 0.6, base - h * 0.6], [x - w * 0.6, base - 5]], "#ffffff", 1);
  }
  function cabinet() {
    part(() => rr(20, 138, 14, 15, 3, WOOD, 4), "#0c0402"); part(() => rr(130, 138, 14, 15, 3, WOOD, 4), "#0c0402");
    part(() => rr(19, 20, 126, 124, 3, WOOD, 6, 0.58), "#0c0402");
    part(() => rr(11, 14, 142, 12, 3, WOODH, 4, 0.68), "#0c0402");
    part(() => rr(17, 8, 130, 8, 3, WOODH, 3, 0.6), "#0c0402");
    for (let x = 22; x < 144; x += 7) rr(x, 22, 4, 3, 0, "#341408");
    part(() => rr(15, 108, 134, 8, 2, WOODH, 3, 0.74), "#0c0402");
    for (const x of [26, 84]) {
      rr(x, 30, 55, 75, 2, BACK, 6, 0.6);
      for (const y of [65, 103]) { rr(x, y, 55, 4, 0, WOODH, 1, 0.72); line([[x, y + 4], [x + 54, y + 4]], "#0c0810", 1); }
    }
    [[36, 65, 7, 28, AMB, 0], [52, 65, 6.5, 24, BLU, 1], [69, 65, 8, 31, AMB, 1], [39, 103, 9, 25, BLU, 0], [58, 103, 6, 32, AMB, 0], [72, 103, 6, 21, BLU, 1],
      [93, 65, 6.5, 29, BLU, 1], [110, 65, 8, 24, AMB, 0], [128, 65, 7, 30, BLU, 0], [95, 103, 7, 22, AMB, 1], [111, 103, 7, 31, BLU, 0], [128, 103, 7.5, 26, AMB, 1]].forEach(b => bottle(...b));
    for (const x of [25, 83]) {
      part(() => {
        rr(x, 29, 56, 4, 0, WOODH, 1, 0.8); rr(x, 104, 56, 4, 0, WOODH, 1, 0.56);
        rr(x, 29, 4, 79, 0, WOOD, 1, 0.74); rr(x + 52, 29, 4, 79, 0, WOOD, 1, 0.5);
      }, "#1c0804");
    }
    for (const x of [77, 87]) part(() => ell(x, 70, 2.4, 4, BRASS), "#2c1804");
    for (const x of [24, 84]) {
      part(() => rr(x, 120, 56, 18, 2, WOODH, 4, 0.7), "#0c0402");
      rr(x + 5, 124, 46, 10, 1, WOODH, 2, 0.48);
      part(() => rr(x + 21, 126, 14, 6, 3, BRASS, 3), "#2c1804");
      rr(x + 7, 127, 9, 5, 0, LABEL, 1);
    }
  }
  function scene(f, a) {
    S("cab", cabinet, 0, 0, "#0c0402");
    // ガラスを横切る光
    const s = 2 + (f % 48) * 4.2;
    const xa = Math.round(vx(29)), xb = Math.round(vx(135)), ya = Math.round(vy(33)), yb = Math.round(vy(103));
    const white = col("#e8f8ff");
    for (let Y = ya; Y <= yb; Y++) for (let X = xa; X <= xb; X++) {
      const x = ux(X), y = uy(Y);
      if ((x > 77 && x < 87)) continue;
      const d = x + (y - 30) * 0.55 - s;
      const k = d > -12 && d < 0 ? 0.42 : d > 4 && d < 8 ? 0.3 : 0;
      const rest = (x + y * 0.55) % 58;
      const base = rest > 34 && rest < 39 ? 0.13 : 0;
      if (k || base) g[Y * N + X] = mix(g[Y * N + X], white, Math.max(k, base));
    }
    twinkle(f, 4, 48, 47, 5);
    twinkle(f, 18, 113, 79, 6, "#c0ecff");
    twinkle(f, 32, 66, 41, 5);
    twinkle(f, 40, 126, 127, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return apothecary_scale_counter_hi;
},
function(){
const usb_midi_breath_pipe_hi = (() => {
    // 息を吹いて音を操る電子ウインド演奏機　12fps・48コマ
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
  const STEEL = M("26263e 484a64 6c7090 989cb8 c4c8dc ecf0fa ffffff", TX.brush, 1.4);
  const BLK = M("04040c 100e1c 201e32 383650 5c5a76 8c8aa4", TX.soft, 1.2);
  const BLUE = M("08206c 0c50b4 1888ec 40c0ff a0ecff f0feff", TX.soft, 1);
  const A = [40, 132], B = [128, 40];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], V = [-U[1], U[0]];
  const at = (t, s) => [A[0] + U[0] * t + V[0] * (s || 0), A[1] + U[1] * t + V[1] * (s || 0)];
  function barrel(t0, t1, r0, r1, m, ol) {
    part(() => scan(8, 8, 156, 156, (x, y) => {
      const dx = x - A[0], dy = y - A[1], t = dx * U[0] + dy * U[1], s = dx * V[0] + dy * V[1];
      if (t < t0 || t > t1) return 0;
      const r = r0 + (r1 - r0) * (t - t0) / (t1 - t0), u = s / r;
      if (Math.abs(u) > 1) return 0;
      return lit(m, V[0] * u, V[1] * u, Math.sqrt(1 - u * u), x, y);
    }), ol || "#08081c");
  }
  function cable() {
    tube([at(-4), [28, 147], [15, 142], [13, 126], [22, 114], [20, 98]], 3.4, 3.4, BLK);
    part(() => rr(12, 80, 17, 20, 3, BLK, 4), "#04040c");
    part(() => rr(15, 66, 11, 15, 1, STEEL, 2), "#14142c");
    rr(17, 70, 3, 4, 0, "#26263e"); rr(22, 70, 3, 4, 0, "#26263e");
    line([[18, 86], [23, 86]], "#8c8aa4", 1); line([[20, 86], [20, 95]], "#8c8aa4", 1);
  }
  function pipe() {
    barrel(-6, 8, 7, 9, BLK);
    barrel(8, 88, 11.5, 11.5, STEEL);
    barrel(88, 112, 13, 13, BLK);
    barrel(8, 14, 13.5, 13.5, BLK);
    barrel(82, 88, 13.5, 13.5, STEEL);
    barrel(106, 112, 14, 14, STEEL);
    barrel(112, 124, 8, 6, STEEL);
    // 吹き口
    const p = [at(123), at(132, 2), at(139, 8)];
    part(() => tube(p, 6, 3.4, BLK), "#04040c");
    line([at(126, -3), at(134, -1)], "#8c8aa4", 2);
    // タッチキー
    for (let i = 0; i < 6; i++) {
      const [x, y] = at(23 + i * 11.4, -10.5);
      part(() => ell(x, y, 5.6, 5.6, STEEL), "#14142c");
      ell(x, y, 3, 3, "#484a64"); ell(x - 0.5, y - 0.5, 2, 2, "#989cb8"); px(x - 2, y - 2, "#ffffff");
    }
    for (let i = 0; i < 3; i++) { const [x, y] = at(93 + i * 7, -10); part(() => ell(x, y, 3, 3, STEEL), "#04040c"); }
    line([at(14, 4), at(80, 4)], "#04040c", 8);
  }
  function note(x, y, c, d) {
    part(() => {
      ell(x - 4, y, 4, 3, c, -0.4); ell(x + 7, y - 3, 4, 3, c, -0.4);
      line([[x - 1, y], [x - 1, y - 13]], c, 2); line([[x + 10, y - 3], [x + 10, y - 16]], c, 2);
      line([[x - 1, y - 13], [x + 10, y - 16]], c, 3);
    }, d);
  }
  function scene(f, a) {
    S("cable", cable, 0, 0, "#04040c");
    S("pipe", pipe, 0, 0, "#08081c");
    // 下から上へ波打つ光
    for (let t = 15; t < 80; t += 1) {
      const w = Math.sin(t * 0.13 - a * 2) * 0.5 + 0.5, hw = 1 + w * 1.8;
      line([at(t, 4 - hw), at(t, 4 + hw)], w > 0.8 ? "#f0feff" : w > 0.55 ? "#a0ecff" : w > 0.3 ? "#40c0ff" : "#1888ec", 2);
    }
    for (let i = 0; i < 6; i++) {
      const on = (Math.floor(f / 4) % 6) === i;
      if (on) { const [x, y] = at(23 + i * 11.4, -10.5); ell(x, y, 3.2, 3.2, BLUE); px(x - 1, y - 1, "#ffffff"); }
    }
    fx(() => {
      for (const [off, x, y, c, d] of [[0, 44, 66, "#40c8f8", "#0c3c7c"], [16, 118, 118, "#f864a8", "#741848"], [32, 66, 48, "#ffd038", "#7c4804"]]) {
        const u = ((f + off) % 48) / 48;
        if (u > 0.8) continue;
        note(x + Math.sin(u * 7) * 4 + u * 8, y - u * 30, c, d);
      }
      for (let i = 0; i < 2; i++) {
        const u = ((f + i * 12) % 24) / 24, [x, y] = at(141 + u * 8, 10 + u * 6);
        if (u < 0.75) part(() => ell(Math.min(151, x), y - u * 10, 2 + u * 2.5, 2 + u * 2.5, "#d0f0ff"), "#3c80c0");
      }
    });
    twinkle(f, 12, at(60, -5)[0], at(60, -5)[1], 6, "#a0ecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return usb_midi_breath_pipe_hi;
},
function(){
const seismic_shake_table_hi = (() => {
    // 建物の揺れを比べる理科の耐震実験台　12fps・48コマ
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
  const BASE = M("1c1c34 34364e 54586e 7c8098 a8acc0 d4d8e6", TX.brush, 1);
  const BLDG = M("6c749c 9ca4c4 c8ceE0 eaeef6 ffffff", TX.speck);
  const GLS = M("0c2460 14489c 2474d4 4ca8f4 a0e0ff", TX.gloss, 1);
  const YEL = M("7c4c04 c48c08 ffc420 ffec80", TX.soft, 1);
  function base() {
    part(() => rr(9, 138, 146, 15, 4, BASE, 5, 0.5), "#08081c");
    for (let x = 18; x < 146; x += 16) part(() => poly([[x, 143], [x + 8, 143], [x + 3, 149], [x - 5, 149]], YEL, 1), "#2c1c04");
    for (const x of [15, 149]) ell(x, 141, 1.8, 1.8, "#d4d8e6");
  }
  function table() {
    part(() => rr(14, 112, 136, 13, 3, BASE, 5, 0.66), "#08081c");
    line([[18, 115], [145, 115]], "#d4d8e6", 1);
    for (let x = 24; x <= 140; x += 14.5) { ell(x, 120, 1.8, 1.8, "#d4d8e6"); px(x, 121, "#34364e"); }
  }
  function building(x, w, top, roof) {
    const h = 113 - top;
    poly([[x + w, top], [x + w + 9, top - 6], [x + w + 9, 107], [x + w, 113]], BLDG, 2, 0.32);
    poly([[x, top], [x + 9, top - 6], [x + w + 9, top - 6], [x + w, top]], BLDG, 2, 0.92);
    rr(x, top, w + 1, h, 1, BLDG, 4, 0.66);
    for (let y = top + 7; y < 98; y += 15) {
      for (let cx = x + 5; cx < x + w - 6; cx += 12) {
        rr(cx - 1, y - 1, 10, 11, 1, "#54608c"); rr(cx, y, 8, 9, 0, GLS, 2);
        line([[cx + 1, y + 5], [cx + 5, y + 1]], "#e0f8ff", 1);
      }
      line([[x, y + 12], [x + w, y + 12]], "#9ca4c4", 1);
      line([[x + w, y + 12], [x + w + 9, y + 6]], "#54608c", 1);
      rr(x + w + 3, y - 1, 3, 9, 0, "#14489c");
    }
    rr(x + w / 2 - 6, 101, 13, 12, 1, "#34364e"); line([[x + w / 2, 102], [x + w / 2, 112]], "#7c8098", 1);
    poly([[x - 3, top + 1], [x + 8, top - 8], [x + w + 12, top - 8], [x + w + 2, top + 1]], roof, 2, 0.75);
    rr(x - 3, top + 1, w + 6, 4, 0, roof, 1, 0.5);
  }
  function spring(x, dx) {
    const p = [];
    for (let i = 0; i <= 8; i++) p.push([x + dx * (1 - i / 8) + (i === 0 || i === 8 ? 0 : i % 2 ? 7 : -7), 124 + i * 1.9]);
    part(() => { line(p, "#c4c8dc", 3); line(p.map(q => [q[0], q[1] - 1]), "#ffffff", 1); }, "#14142c");
  }
  function scene(f, a) {
    const dx = Math.sin(a * 4) * 4;
    S("base", base, 0, 0, "#08081c");
    for (const x of [30, 64, 100, 134]) spring(x, dx);
    S("table", table, dx, 0, "#08081c");
    const bend = (top, amp) => (x, y) => { const u = Math.max(0, (113 - y) / (113 - top)); return [x - dx - amp * u * u, y]; };
    const tallAmp = Math.sin(a * 4 - 1.5) * 8, lowAmp = Math.sin(a * 6 - 0.6) * 4.5;
    warp("tall", () => {
      part(() => building(30, 36, 27, M("6c0c1c ac1c2c e84440 ff8c74")), "#1c2048");
      line([[48, 19], [48, 9]], "#54586e", 2);
      part(() => poly([[49, 9], [62, 12], [49, 16]], M("ac1c2c e84440 ff8c74"), 2), "#3c040c");
    }, bend(27, tallAmp), "#1c2048");
    warp("low", () => {
      part(() => building(96, 36, 66, M("04503c 0c8c60 24c488 7cf0b8")), "#1c2048");
      part(() => ell(116, 54, 4, 4, YEL), "#3c2404");
      line([[116, 56], [116, 60]], "#54586e", 2);
    }, bend(66, lowAmp), "#1c2048");
    fx(() => {
      const k = Math.abs(Math.cos(a * 4));
      if (k > 0.45) {
        const s = Math.cos(a * 4) > 0 ? 1 : -1;
        for (const [x, y] of [[82 + s * 70, 88], [82 + s * 72, 100], [82 + s * 69, 112]]) part(() => curve([[x, y - 5], [x + s * 4, y], [x, y + 5]], "#ffb020", 2), "#8c4c04");
      }
      for (const [x, y] of [[13, 131], [151, 131]]) line([[x - 3 + dx, y], [x + 3 + dx, y]], "#ff8c20", 2);
    });
    twinkle(f, 6, 40, 40, 5, "#a0e0ff");
    twinkle(f, 30, 106, 78, 5, "#a0e0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return seismic_shake_table_hi;
}
]);
