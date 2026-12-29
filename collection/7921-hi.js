window.pixelBatch("7921-hi",[
function(){
const mesh_produce_bag_hi = (() => {
    // 果物が透けて見える生成り綿の網目買い物袋　12fps・48コマ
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
  const NET = M("8c7048 b49868 d8c090 f0e0b4 fff6d8", TX.weave);
  const APPLE = M("4c040c 8c0c14 c81c24 ec4034 ff7c58 ffc0a0", TX.speck, 1);
  const ORANGE = M("7c2804 bc4c04 ec7808 ffa414 ffcc3c fff094", TX.speck, 1);
  const GREEN = M("14401c 2c7424 58a82c 9cd840", TX.soft);
  const inBag = spline([[62, 54], [42, 70], [22, 100], [20, 122], [34, 143], [60, 151], [104, 151], [130, 143], [144, 122], [142, 100], [122, 70], [102, 54], [62, 54]], 6);
  function apple(x, y, r) {
    part(() => {
      ell(x - r * 0.28, y, r * 0.8, r, APPLE); ell(x + r * 0.28, y, r * 0.8, r, APPLE);
      ell(x, y + 1, r * 0.86, r * 0.96, APPLE);
      ell(x, y - r + 3, r * 0.35, 2, "#8c0c14");
      line([[x, y - r + 3], [x + 2, y - r - 5]], "#4c2408", 2);
      ell(x + 7, y - r - 1, 5.5, 3, GREEN, -0.4);
      ell(x - r * 0.45, y - r * 0.4, 3.4, 2.4, "#ffc0a0", -0.6); px(x - r * 0.5, y - r * 0.45, "#ffffff");
    }, "#34040c");
  }
  function orange(x, y, r) {
    part(() => {
      ell(x, y, r, r, ORANGE);
      for (let i = 0; i < 26; i++) { const t = i * 2.4, q = Math.sqrt((i + 0.5) / 26) * (r - 3); px(x + Math.cos(t) * q, y + Math.sin(t) * q, i % 2 ? "#ffcc3c" : "#bc4c04"); }
      ell(x + 2, y - r + 4, 2.4, 1.6, "#2c7424");
      ell(x - r * 0.42, y - r * 0.42, 3, 2.2, "#fff094", -0.6);
    }, "#5c1c04");
  }
  function bag() {
    // 持ち手
    part(() => tube([[60, 58], [56, 34], [68, 16], [82, 12], [96, 16], [108, 34], [104, 58]], 4.5, 4.5, NET), "#3c2810");
    poly(inBag, M("c4a878 dcc498 eedcb4", TX.weave), 14, 0.5);
    orange(56, 78 + 8, 17); apple(100, 85, 19); orange(40, 116, 19); apple(77, 108, 21); orange(118, 114, 20);
    apple(58, 134, 17); orange(94, 134, 18); apple(122, 134, 13);
    // 網目
    const mask = (x, y) => {
      let inn = false;
      for (let i = 0, j = inBag.length - 1; i < inBag.length; j = i++) {
        const p = inBag[i], q = inBag[j];
        if ((p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0]) inn = !inn;
      }
      return inn;
    };
    scan(18, 52, 146, 153, (x, y) => {
      if (!mask(x, y)) return 0;
      const bulge = (y - 100) / 52, wx = 82 + (x - 82) / Math.sqrt(Math.max(0.3, 1 - bulge * bulge * 0.55));
      const u = (((wx + y * 0.9) % 17) + 17) % 17, v = (((wx - y * 0.9) % 17) + 17) % 17;
      const lite = 0.75 - (x - 82) / 190 - (y - 100) / 190;
      if (u < 2.2 || v < 2.2) return shade(NET, lite + (u < 1 || v < 1 ? 0.15 : -0.18), x, y);
      return 0;
    });
    for (let i = 0; i < inBag.length - 1; i++) line([inBag[i], inBag[i + 1]], "#d8c090", 3);
    for (let x = -5; x < 17; x += 17) for (let y = 62; y < 148; y += 9.4) for (let k = -3; k <= 3; k++) { const X = 82 + k * 17 * Math.sqrt(Math.max(0.3, 1 - ((y - 100) / 52) ** 2 * 0.55)); if (mask(X, y)) ell(X, y, 1.8, 1.8, "#f0e0b4"); }
    part(() => rr(55, 49, 54, 12, 5, NET, 5), "#3c2810");
    for (let x = 60; x < 106; x += 5) line([[x, 51], [x + 3, 59]], "#8c7048", 1);
    part(() => rr(69, 8, 27, 11, 4, M("5c2c10 8c4c1c bc742c e4a454", TX.leather), 4), "#2c1004");
    for (const x of [73, 79, 85, 91]) px(x, 13, "#ffe0a0");
  }
  function scene(f, a) {
    const t = Math.sin(a) * 0.085, c = Math.cos(t), s = Math.sin(t), k = 1 + Math.cos(a * 2) * 0.028, ox = 82, oy = 14;
    ell(82 - Math.sin(t) * 120, 154, 48, 2.6, "#b8bed4");
    warp("bag", bag, (x, y) => {
      const X = (x - ox) * c + (y - oy) * s, Y = -(x - ox) * s + (y - oy) * c;
      return [ox + X * k, oy + Y / k];
    }, "#3c2810");
    twinkle(f, 5, 48 + Math.sin(a) * 8, 108, 6);
    twinkle(f, 27, 108 + Math.sin(a) * 8, 80, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mesh_produce_bag_hi;
},
function(){
const foot_arch_tendon_hi = (() => {
    // バネのようにしなる足の土踏まず　12fps・48コマ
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
  const SKIN = M("a45c44 c87c5c e4a07c f8c4a0 ffdcc0 fff0e0", TX.soft);
  const BONE = M("8c6c48 b89c70 dcc89c f4e8c4 fffbe8", TX.speck, 0.6);
  const TEND = M("58040c 940c1c d0242c f85448 ff9880", TX.soft, 1);
  const BLUE = M("0c2468 1448b0 2478e0 50acff a8e0ff", TX.soft, 1);
  function bone(x0, y0, x1, y1, r) {
    part(() => {
      cap(x0, y0, x1, y1, r * 0.75, r * 0.75, BONE);
      ell(x0, y0, r, r, BONE); ell(x1, y1, r * 0.92, r * 0.92, BONE);
    }, "#6c4c2c");
  }
  function ground() {
    part(() => rr(8, 144, 149, 9, 3, M("2c2c48 484c6c 6c7094 989cbc", TX.stone), 3), "#10101e");
    for (let x = 14; x < 154; x += 12) line([[x, 147], [x - 4, 151]], "#2c2c48", 2);
  }
  function foot() {
    // 皮膚の断面
    const outline = spline([[44, 36], [78, 36], [80, 66], [96, 84], [118, 102], [134, 116], [154, 126], [156, 137], [146, 143], [120, 143], [108, 138], [88, 120], [68, 118], [52, 136], [38, 143], [18, 141], [10, 128], [14, 112], [30, 94], [42, 70], [44, 36]], 6);
    part(() => {
      poly(outline, SKIN, 11, 0.68);
      for (let i = 0; i < outline.length - 1; i++) line([outline[i], outline[i + 1]], "#c87c5c", 1);
    }, "#4c1c14");
    // 脛と足首
    part(() => rr(51, 36, 20, 42, 6, BONE, 7), "#6c4c2c");
    line([[56, 42], [56, 70]], "#fffbe8", 2);
    part(() => ell(62, 86, 15, 11, BONE), "#6c4c2c");
    part(() => poly([[18, 118], [30, 104], [50, 98], [62, 104], [46, 122], [34, 134], [18, 132]], BONE, 9, 0.66), "#6c4c2c");
    bone(68, 93, 84, 97, 8.5);
    bone(89, 100, 97, 104, 7.5);
    bone(104, 108, 126, 126, 6);
    bone(133, 131, 141, 133, 4.4);
    bone(147, 134, 151, 134, 3.4);
    // 腱
    const t = [[31, 131], [50, 126], [78, 109], [104, 122], [127, 136]];
    part(() => {
      tube(t, 5, 5, TEND, 5);
      curve(t.map(p => [p[0], p[1] - 2]), "#ff9880", 1);
      curve(t.map(p => [p[0], p[1] + 2]), "#940c1c", 1);
    }, "#3c0208");
    for (const [x, y] of [[31, 131], [127, 136]]) { part(() => ell(x, y, 6.5, 6.5, TEND), "#3c0208"); ell(x - 2, y - 2, 1.6, 1.6, "#ffd0c0"); }
  }
  function scene(f, a) {
    // 荷重 0〜1：沈んで弾み戻る
    let k;
    if (f < 18) { const u = f / 18; k = u * u * (3 - 2 * u); }
    else if (f < 24) k = 1;
    else { const u = (f - 24) / 24; k = Math.cos(u * Math.PI * 3.5) * Math.pow(1 - u, 1.7); }
    const d = k * 12;
    S("ground", ground, 0, 0, "#10101e");
    // 足は一度だけ描き、荷重に合わせて土踏まずを中心にたわませる
    const sink = [[0, 0.1], [30, 0.3], [52, 0.95], [70, 1.15], [88, 1.15], [108, 0.8], [130, 0.3], [164, 0.05]];
    warp("foot", foot, (x, y) => {
      let w = 0;
      for (let i = 1; i < sink.length; i++) if (x >= sink[i - 1][0] && x < sink[i][0]) w = sink[i - 1][1] + (sink[i][1] - sink[i - 1][1]) * (x - sink[i - 1][0]) / (sink[i][0] - sink[i - 1][0]);
      const floor = x < 56 || x > 104 ? Math.max(0, Math.min(1, (146 - y) / 24)) : 1;
      return [x, y - d * w * floor];
    }, "#4c1c14");
    // 荷重の矢印
    const ay = 8 + Math.max(0, k) * 10;
    part(() => poly([[53, ay], [69, ay], [69, ay + 12], [78, ay + 12], [61, ay + 26], [44, ay + 12], [53, ay + 12]], BLUE, 5, 0.66), "#04103c");
    line([[57, ay + 3], [57, ay + 14]], "#e0f4ff", 2);
    fx(() => {
      if (f >= 10 && f < 25) for (const s of [-1, 1]) {
        const x = 80 + s * 20;
        curve([[x, 132 + s], [x + s * 6, 128], [x + s * 14, 129]], "#ffb020", 2);
        curve([[x, 138], [x + s * 8, 138], [x + s * 16, 137]], "#ffd860", 1);
      }
      if (f >= 24 && f < 36) for (const x of [66, 84, 102]) {
        const y = 134 - (f - 24) * 1.5;
        part(() => line([[x - 4, y + 4], [x, y], [x + 4, y + 4]], "#fff088", 2), "#c46c04");
      }
    });
    twinkle(f, 27, 112, 70, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return foot_arch_tendon_hi;
},
function(){
const rehab_pedal_exerciser_hi = (() => {
    // 椅子に座って漕ぐリハビリ用ペダル機　12fps・48コマ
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
  const BLUE = M("081450 102c84 1c50bc 3080e4 64b4fc b4e4ff", TX.soft, 1.2);
  const BLK = M("06060e 16141f 2a283a 44425a 6c6a86 9c9ab4", TX.leather, 0.8);
  const STEEL = M("34344e 585c78 888ca6 b8bcd0 e4e6f0 ffffff", TX.brush, 1);
  function base() {
    for (const s of [-1, 1]) {
      part(() => tube([[82 + s * 14, 112], [82 + s * 42, 136], [82 + s * 58, 143]], 7, 6, BLK), "#020208");
      part(() => rr(82 + s * 58 - 14, 141, 29, 12, 5, BLK, 5), "#020208");
      line([[82 + s * 58 - 9, 144], [82 + s * 58 + 8, 144]], "#9c9ab4", 1);
    }
  }
  function body() {
    part(() => rr(70, 40, 24, 36, 8, BLUE, 8), "#040a30");
    part(() => rr(55, 22, 54, 28, 7, BLK, 6), "#020208");
    rr(61, 27, 42, 17, 2, "#0c2c2c");
    line([[61, 27], [102, 27]], "#1c5c54", 1);
    part(() => ell(82, 98, 38, 38, BLUE), "#040a30");
    part(() => ell(82, 98, 27, 27, STEEL), "#14142c");
    part(() => ell(82, 98, 22, 22, BLUE), "#040a30");
    curve([[51, 88], [58, 72], [72, 64]], "#e8f8ff", 3);
    for (let i = 0; i < 10; i++) { const t = i * TAU / 10; ell(82 + Math.cos(t) * 32.5, 98 + Math.sin(t) * 32.5, 1.7, 1.7, "#b4e4ff"); }
    part(() => rr(75, 56, 14, 7, 3, M("7c4c04 c48c08 ffc420 ffec80"), 3), "#3c2404");
  }
  function pedal(x, y, far) {
    const m = far ? M("04040a 0e0c16 1c1a28 2c2a3e 42405a", TX.leather) : BLK;
    part(() => {
      rr(x - 21, y, 43, 11, 4, m, 4);
      for (let i = -16; i <= 16; i += 6) line([[x + i, y + 8], [x + i + 2, y + 8]], far ? "#585c78" : "#b8bcd0", 1);
    }, "#020208");
    part(() => {
      tube([[x - 14, y], [x - 9, y - 13], [x + 4, y - 16], [x + 13, y - 10], [x + 15, y]], 4.6, 4.6, m);
      curve([[x - 12, y - 4], [x - 8, y - 14], [x + 3, y - 17], [x + 11, y - 13]], far ? "#6c6a86" : "#d0d0e4", 1);
    }, "#020208");
    rr(x - 5, y - 19, 11, 6, 1, far ? "#44425a" : "#9c9ab4");
    line([[x - 3, y - 16], [x + 3, y - 16]], "#2a283a", 1);
  }
  function crank(x, y, far) {
    part(() => {
      cap(82, 98, x, y, 6, 4.6, STEEL);
      ell(x, y, 5.5, 5.5, STEEL);
    }, far ? "#04040c" : "#14142c");
    ell(x, y, 2.2, 2.2, "#34344e");
  }
  function scene(f, a) {
    const x1 = 82 + Math.cos(a) * 43, y1 = 98 + Math.sin(a) * 28, x2 = 164 - x1, y2 = 196 - y1;
    S("base", base, 0, 0, "#020208");
    crank(x2, y2, true); pedal(x2, y2 - 5, true);
    S("body", body, 0, 0, "#040a30");
    // 液晶の心拍と回数
    for (let i = 0; i < 7; i++) {
      const h = 3 + Math.round((Math.sin(a * 2 - i * 0.9) + 1) * 4.4);
      line([[65 + i * 5.6, 41], [65 + i * 5.6, 41 - h]], "#48f0a8", 3);
    }
    S("hub", () => { part(() => ell(82, 98, 11, 11, STEEL), "#14142c"); ell(82, 98, 4.5, 4.5, "#34344e"); ell(80, 96, 1.6, 1.6, "#ffffff"); }, 0, 0);
    crank(x1, y1, false); pedal(x1, y1 - 5, false);
    ell(x1, y1 + 1, 4, 4, "#e4e6f0"); ell(x1, y1 + 1, 2, 2, "#585c78");
    // 回転の向き
    fx(() => {
      for (const off of [0, Math.PI]) {
        const p = [];
        for (let i = 0; i <= 8; i++) { const t = a + off - 1.15 + i * 0.075; p.push([Math.max(8, Math.min(156, 82 + Math.cos(t) * 68)), 96 + Math.sin(t) * 52]); }
        const e = p[8], q = p[6], dx = e[0] - q[0], dy = e[1] - q[1], l = Math.hypot(dx, dy) || 1, ux_ = dx / l, uy_ = dy / l;
        part(() => {
          line(p, "#58c8ff", 3);
          poly([[e[0] + ux_ * 7, e[1] + uy_ * 7], [e[0] - uy_ * 5, e[1] + ux_ * 5], [e[0] + uy_ * 5, e[1] - ux_ * 5]], "#58c8ff", 0);
        }, "#104c9c");
      }
    });
    twinkle(f, 14, 62, 80, 6, "#bcecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return rehab_pedal_exerciser_hi;
},
function(){
const fx_electric_arc_coil_hi = (() => {
    // 二極の間を紫電の弧がばちばち走る放電アーク　12fps・48コマ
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
  Z = 0.85; OY = 2;
  const COP = M("3c1004 6c2408 a44410 d87020 ffa43c ffd880", TX.soft, 1.4);
  const IRON = M("0c0c1c 1c1c34 303050 4c4c74 7474a0 a8a8cc", TX.brush, 1);
  const ORB = M("2c30a0 4c68e0 78a8ff b4dcff e8f8ff ffffff", TX.soft, 1);
  function tower(x) {
    part(() => lathe(x, 141, 148, 24, IRON, 5), "#04040c");
    part(() => lathe(x, 132, 140, 19, IRON, 4), "#04040c");
    part(() => lathe(x, 82, 130, 11, IRON, 3), "#04040c");
    for (let y = 88; y <= 124; y += 7.2) {
      part(() => lathe(x, y, y + 3, 15.5, COP, 4), "#2c0c02");
    }
    part(() => lathe(x, 76, 80, 16, IRON, 4), "#04040c");
    part(() => lathe(x, 66, 76, y => 6 + Math.abs(y - 71) * 0.5, IRON, 2), "#04040c");
    ell(x, 145, 3, 2.2, "#a0f0ff");
  }
  function orb(x, pulse_) {
    part(() => {
      ell(x, 50, 18, 18, ORB);
      ell(x, 50, 8 + pulse_ * 3, 8 + pulse_ * 3, M("b4dcff e8f8ff ffffff"));
      ell(x - 7, 43, 4, 3, "#ffffff", -0.7);
      curve([[x + 4, 64], [x + 12, 59], [x + 15, 51]], "#c4a0ff", 2);
    }, "#3c1c9c");
  }
  function bolt(x0, y0, x1, y1, seed, amp, n) {
    let p = [[x0, y0]];
    for (let i = 1; i < n; i++) {
      const u = i / n, env = Math.sin(u * Math.PI) * 0.7 + 0.3;
      p.push([x0 + (x1 - x0) * u + (hash(seed, i) - 0.5) * 8, y0 + (y1 - y0) * u + ((i % 2 ? 1 : -1) * 0.45 + hash(i, seed + 7) - 0.5) * amp * env * 1.5]);
    }
    p.push([x1, y1]);
    return p;
  }
  function scene(f, a) {
    S("t", () => { tower(32); tower(132); }, 0, 0, "");
    const p1 = bolt(48, 50, 116, 50, f * 3 + 1, 30, 9), p2 = bolt(46, 56, 118, 56, f * 3 + 2, 22, 7), p3 = bolt(46, 43, 118, 43, f * 3 + 3, 20, 8);
    part(() => {
      const sub = f % 2 ? p2 : p3;
      line(sub, "#8c38e8", 3); line(sub, "#d8a0ff", 1);
      line(p1, "#9c40f8", 6); line(p1, "#dcb0ff", 4); line(p1, "#ffffff", 2);
      for (let b = 0; b < 4; b++) {
        const s = p1[2 + ((f + b * 2) % 6)], dir = b % 2 ? 1 : -1;
        const ex = s[0] + (hash(f, b + 3) - 0.5) * 34, ey = s[1] + dir * (14 + hash(b, f + 5) * 22);
        const br = bolt(s[0], s[1], ex, Math.max(12, Math.min(96, ey)), f * 11 + b, 9, 4);
        line(br, "#a850ff", 3); line(br, "#f0dcff", 1);
      }
    }, "#3c1090");
    const k = (Math.sin(a * 4) + 1) / 2;
    orb(32, k); orb(132, 1 - k);
    // 電極まわりの放電
    part(() => {
      for (const [cx, side] of [[32, -1], [132, 1]]) for (let i = 0; i < 3; i++) {
        const t = -Math.PI / 2 + side * (0.25 + i * 0.85) + (hash(f, i + cx) - 0.5) * 0.5, r = 27 + hash(i, f + cx) * 7;
        line(bolt(cx + Math.cos(t) * 20, 50 + Math.sin(t) * 20, cx + Math.cos(t) * r, 50 + Math.sin(t) * r, f * 5 + i + cx, 8, 3), "#c890ff", 2);
      }
    }, "#4c18a8");
    // コイルを上る光
    for (const x of [32, 132]) {
      const y = 124 - ((f % 12) / 12) * 36;
      curve([[x - 14, y], [x, y + 4], [x + 14, y]], "#e8d0ff", 1);
    }
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 5) % 16) / 16, x = 56 + hash(i, 9) * 52 + (hash(i, 11) - 0.5) * u * 24, y = 58 + u * u * 74;
      px(x, y, "#c890ff"); px(x + 1, y, "#8c38e8"); if (u < 0.5) px(x, y - 1, "#ffffff");
    }
    twinkle(f, 0, 48, 50, 8, "#d8a0ff");
    twinkle(f, 16, 116, 50, 8, "#d8a0ff");
    twinkle(f, 32, 82, 50, 9, "#d8a0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return fx_electric_arc_coil_hi;
},
function(){
const ui_game_auto_sort_bag_hi = (() => {
    // 整理の矢印が巡る持ち物自動整頓ボタンUI　12fps・48コマ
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
  const LEA = M("2c0e04 4c1c08 743410 9c501c c47430 e8a04c ffd080", TX.leather, 0.6);
  const GRN = M("04381c 0c6428 18943c 34c450 6cec6c c4ffa8", TX.soft, 1);
  const GOLD = M("6c3c04 a86c08 e4a818 ffd840 fff4a0", TX.soft, 1.2);
  function arrow(start) {
    const R = 63, T = 6.5, span = 2.25;
    part(() => {
      scan(10, 10, 154, 154, (x, y) => {
        const dx = x - 82, dy = y - 82, r = Math.hypot(dx, dy);
        if (r < R - T || r > R + T) return 0;
        let t = Math.atan2(dy, dx) - start;
        t -= Math.floor(t / TAU) * TAU;
        if (t > span) return 0;
        const w = T * (0.45 + 0.55 * Math.min(1, t / 1.3)), v = (r - R) / w;
        if (Math.abs(v) > 1) return 0;
        return lit(GRN, dx / r * v, dy / r * v, Math.sqrt(1 - v * v), x, y);
      });
      const e = start + span, c = Math.cos(e), s = Math.sin(e);
      const tip = start + span + 0.36;
      poly([[82 + c * (R - 13), 82 + s * (R - 13)], [82 + c * (R + 13), 82 + s * (R + 13)], [82 + Math.cos(tip) * R, 82 + Math.sin(tip) * R]], GRN, 5, 0.66);
    }, "#02240e");
    const q = [];
    for (let i = 2; i <= 16; i++) { const t = start + i * 0.12; q.push([82 + Math.cos(t) * (R + 1), 82 + Math.sin(t) * (R + 1)]); }
    line(q, "#e4ffd0", 1);
  }
  function bag() {
    const p = spline([[68, 58], [53, 70], [41, 92], [40, 110], [50, 122], [68, 127], [96, 127], [114, 122], [124, 110], [123, 92], [111, 70], [96, 58], [68, 58]], 7);
    part(() => poly(p, LEA, 15, 0.6), "#1c0802");
    part(() => poly([[66, 58], [52, 39], [62, 44], [70, 35], [80, 42], [90, 34], [96, 43], [112, 38], [98, 58]], LEA, 5, 0.66), "#1c0802");
    ell(82, 46, 14, 4, "#2c0e04");
    part(() => rr(61, 55, 43, 10, 4, GOLD, 4), "#3c1c02");
    for (let x = 66; x < 100; x += 6) line([[x, 57], [x + 3, 62]], "#a86c08", 2);
    part(() => { tube([[70, 62], [62, 74], [61, 86]], 2.4, 2.4, GOLD); tube([[76, 63], [76, 76], [72, 82]], 2.4, 2.4, GOLD); }, "#3c1c02");
    for (const [x, y] of [[61, 89], [71, 85]]) part(() => ell(x, y, 4, 4.5, GOLD), "#3c1c02");
    curve([[52, 104], [56, 116], [70, 121], [94, 121], [109, 115], [113, 104]], "#4c1c08", 1);
    for (let i = 0; i < 17; i++) { const x = 54 + i * 3.5; px(x, 117 - Math.pow((x - 82) / 30, 2) * 9, "#ffd080"); px(x + 1, 117 - Math.pow((x - 82) / 30, 2) * 9, "#ffd080"); }
    curve([[50, 90], [55, 78], [63, 70]], "#ffd080", 2);
    // 整頓マーク
    part(() => rr(74, 82, 34, 28, 6, M("3c1808 5c2c0c 743c14 94541c"), 4), "#1c0802");
    for (let i = 0; i < 3; i++) {
      rr(79, 87 + i * 7, 5, 5, 1, GOLD, 1);
      rr(87, 88 + i * 7, 16 - i * 4, 3, 0, "#ffd840");
    }
  }
  function scene(f, a) {
    // 0〜29で半回転し、30以降は袋が弾んで光る
    const u = Math.min(1, f / 30), turn = (u * u * (3 - 2 * u)) * Math.PI;
    if (f < 30) { arrow(-2.75 + turn); arrow(-2.75 + Math.PI + turn); }
    else S("arrows", () => { arrow(-2.75 + Math.PI); arrow(-2.75 + TAU); }, 0, 0, "");
    let sq = 0;
    if (f >= 28 && f < 44) { const t = (f - 28) / 16; sq = Math.sin(t * Math.PI * 3) * (1 - t) * 0.13; }
    const sx = 1 + sq, sy = 1 - sq;
    warp("bag", bag, (x, y) => [82 + (x - 82) / sx, 127 + (y - 127) / sy], "#1c0802");
    if (f >= 30 && f < 46) fx(() => {
      const t = (f - 30) / 16;
      for (let i = 0; i < 8; i++) {
        const g_ = i * TAU / 8 + 0.4, r = 38 + t * 14;
        if (t < 0.75) line([[82 + Math.cos(g_) * r, 84 + Math.sin(g_) * r], [82 + Math.cos(g_) * (r + 7 * (1 - t)), 84 + Math.sin(g_) * (r + 7 * (1 - t))]], "#ffd028", 2);
      }
      spark(52, 56, Math.sin(t * Math.PI) * 10);
      spark(116, 100, Math.sin(Math.max(0, t - 0.2) * Math.PI) * 8);
      spark(108, 48, Math.sin(Math.min(1, t * 1.3) * Math.PI) * 6);
    });
    twinkle(f, 6, 58, 80, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); over.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return ui_game_auto_sort_bag_hi;
},
function(){
const hydrobike_water_cycle_hi = (() => {
  // 水上自転車　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const RED = R("56081c 8c1224 c8202a ee4434 ff8a5c ffd2a8");
  const AQUA = R("0a3668 0e64a0 1496c8 26c4e4 7ae8f4 d6fdff");
  const STEEL = R("2a2c48 50577a 868fb0 bcc6dc eef4ff");
  const GOLD = R("6a3608 a8660e e09c1c ffcc3c fff09a");
  const DARK = R("140c1c 2a1e30 463448 6c5468 9a8090");
  const BROWN = R("2c100c 562416 8a4020 bc6a30 e8a058");
  const WATER = R("123a7a 1c62b0 2e92da 62c4f4 c8f2ff");
  const tube = (x0, y0, x1, y1, r, ramp) => cap(x0, y0, x1, y1, r, r, cyl(x0, y0, x1, y1, r, ramp));
  function pontoon(x0, x1, y, r, ramp, key, dy) {
    part(() => {
      cap(x0, y, x1 - 16, y, r, r, cyl(x0, y, x1, y, r, ramp, brushed));
      poly([[x1 - 20, y - r], [x1 - 4, y - r - 2], [x1 + 8, y - r - 5], [x1 - 1, y + 1], [x1 - 12, y + r]], cyl(x0, y, x1, y, r + 3, ramp));
      rect(x0 + 2, y - 2, x1 - x0 - 14, 2, C("#f4ffff"));
      rect(x0 + 2, y, x1 - x0 - 16, 1, C("#e0343c"));
      for (let x = x0 + 14; x < x1 - 14; x += 26) { rect(x, y - r + 1, 2, r * 2 - 2, C("#0e5a94")); px(x, y - r + 3, C("#e8fcff")); px(x, y + 4, C("#e8fcff")); }
      ell(x1 - 30, y - r + 3, 9, 1, C("#e8fdff"));
    }, { key, dy });
  }
  function pedal(a, far) {
    const x = 80 + Math.cos(a) * 17, y = 90 + Math.sin(a) * 17;
    part(() => {
      tube(80, 90, x, y, 2, far ? DARK : STEEL);
      poly([[x - 7, y - 2], [x + 7, y - 2], [x + 6, y + 3], [x - 6, y + 3]], flat(far ? 0.3 : 0.6, DARK));
      rect(x - 5, y - 1, 3, 2, C("#ffb830")); rect(x + 2, y - 1, 3, 2, C("#ffb830"));
    });
  }
  const art = (t, a) => {
    const bob = Math.round(Math.sin(a * 2) * 1.4);
    pontoon(40, 140, 108 + bob, 8, R("08244c 0c466e 106a94 1a8cac 46b4c8"), "far", 0);
    const crank = a * 2;
    pedal(crank + Math.PI, true);
    part(() => {
      tube(50, 106, 50, 126, 3, STEEL); tube(118, 104, 118, 124, 3, STEEL);
      tube(48, 108, 62, 58, 3, RED);
      tube(80, 90, 60, 52, 4, RED);
      tube(64, 61, 111, 58, 4, RED);
      tube(80, 90, 112, 68, 4, RED);
      tube(80, 90, 48, 108, 3.5, RED);
      tube(110, 54, 120, 108, 3.5, RED);
      ell(80, 90, 6, 6, ball(80, 90, 7, 7, RED));
      ell(48, 108, 5, 5, ball(48, 108, 6, 6, STEEL));
    }, { key: "frame", dy: bob, shadow: true });
    part(() => {
      tube(60, 52, 57, 44, 2.5, STEEL);
      poly([[42, 41], [52, 38], [66, 41], [76, 44], [72, 47], [56, 47], [44, 46]], lin(50, 36, 0.95, 62, 49, 0.15, BROWN, grainy));
      path([[45, 41], [53, 39], [64, 42]], C("#f4bc78"));
      tube(110, 55, 107, 40, 2.5, STEEL);
      path([[105, 39], [120, 37], [128, 42], [128, 50]], cyl(105, 39, 128, 39, 3, STEEL), 5);
      cap(100, 40, 110, 39, 3, 3, cyl(100, 40, 110, 39, 3, DARK));
      cap(128, 46, 128, 52, 3, 3, cyl(128, 46, 128, 53, 3, DARK));
      ell(117, 49, 4, 4, ball(117, 49, 5, 5, GOLD));
      px(116, 48, C("#ffffff")); px(115, 48, C("#ffffff"));
    }, { key: "seat", dy: bob });
    part(() => {
      for (let i = 0; i < 20; i++) {
        const q = i / 20 * TAU + crank;
        ell(80 + Math.cos(q) * 14, 90 + bob + Math.sin(q) * 14, 1.3, 1.3, C("#e09c1c"));
      }
      ell(80, 90 + bob, 13, 13, ball(80, 90 + bob, 15, 15, GOLD, brushed));
      for (let i = 0; i < 5; i++) {
        const q = i / 5 * TAU + crank;
        ell(80 + Math.cos(q) * 7.5, 90 + bob + Math.sin(q) * 7.5, 2.4, 2.4, C("#6a3608"));
      }
      ell(80, 90 + bob, 3.5, 3.5, ball(80, 90 + bob, 4, 4, STEEL));
    });
    path([[80, 77 + bob], [47, 103 + bob]], C("#3a2a40"), 2);
    path([[80, 103 + bob], [48, 113 + bob]], C("#3a2a40"), 2);
    pedal(crank, false);
    // 船尾のスクリュー
    part(() => {
      tube(48, 108, 30, 122, 2.5, STEEL);
      const q = a * 4;
      for (let i = 0; i < 3; i++) {
        const h = Math.sin(q + i * TAU / 3) * 12, w = Math.cos(q + i * TAU / 3) * 3;
        cap(27, 123 + bob, 27 + w, 123 + h + bob, 2, 4.5, ball(27 + w, 123 + h * 0.6 + bob, 8, 10, GOLD));
      }
      ell(28, 123 + bob, 4, 4, ball(28, 123 + bob, 5, 5, STEEL));
    });
    pontoon(36, 140, 126 + bob, 11, AQUA, "near", 0);
    // 水面と泡
    part(() => {
      for (let x = 18; x <= 148; x++) {
        const y = 141 + Math.round(Math.sin(x * 0.17 + a * 2) * 1.8);
        const h = x < 26 || x > 140 ? 4 : 8 + Math.round(noise(x * 0.2, 1) * 2);
        for (let j = 0; j < h; j++) px(x, y + j, pick(WATER, 0.86 - j * 0.09 + (Math.sin(x * 0.4 - a * 3 + j) > 0.82 ? 0.25 : 0), x, y + j));
      }
    }, { line: "#0e2a5c", rim: 0.2 });
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 16 / 3) % 24) / 24;
      const x = 40 - k * 28 + (i % 3) * 3, y = 137 - Math.sin(k * Math.PI) * (8 + (i % 3) * 7) + (i % 2) * 3;
      const r = 4.2 * (1 - k * 0.75);
      part(() => { ell(x, y, r, r, ball(x, y, r + 1, r + 1, R("7ab8e0 b8e4f8 e8fbff ffffff"))); }, { line: "#2a6aa8", rim: 0 });
    }
    for (let i = 0; i < 5; i++) {
      const x = 46 + i * 23 + ((t + i * 5) % 16) / 3;
      path([[x, 143 + bob], [x + 6, 143 + bob]], C("#e8fbff"), 2);
    }
    twinkle(t, 6, 62, 121 + bob, "#c8f8ff", "#1a6aa0");
    twinkle(t, 30, 122, 40 + bob);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hydrobike_water_cycle_hi;
},
function(){
const mountain_funicular_shed_hi = (() => {
  // ケーブル巻き上げ舎　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const STONE = R("2a2438 4a4256 6e6674 948c92 bcb4b0 e2dcd0");
  const WOOD = R("2a0e10 4e2014 7a381c a85a28 d4884a f4bc7c");
  const PLASTER = R("8a6a62 bc9a80 e0c49c f6e2bc fff6dc");
  const ROOF = R("1e1030 36204c 533468 744e86 9c78a4 caaccc");
  const RED = R("50061c 8a1024 c41e28 ee3c30 ff7a50 ffc09a");
  const GRASS = R("123024 1e5030 2e7838 52a042 8cc852 d4ee82");
  const EARTH = R("26121c 46262a 684038 8c5e46 b0845c");
  const STEEL = R("241f38 484660 767894 aab0c6 e4ecfa");
  const slope = x => 142 - Math.max(0, x - 18) * 0.34;
  const art = (t, a) => {
    // 急斜面
    part(() => {
      poly([[12, 143], [30, 137], [60, 126], [100, 114], [132, 102], [150, 97], [152, 150], [14, 153]], lin(60, 100, 0.75, 110, 156, 0.05, EARTH, grainy));
      for (let x = 12; x <= 151; x++) {
        const y = slope(x) + 1;
        const h = 6 + Math.round(noise(x * 0.3, 3) * 5);
        for (let j = 0; j < h; j++) px(x, y + j, pick(GRASS, 0.82 - j * 0.07 + (hash(x, j) > 0.85 ? 0.2 : 0), x, Math.round(y + j)));
      }
      for (let i = 0; i < 16; i++) {
        const x = 20 + hash(i, 5) * 124, y = slope(x) + 13 + hash(5, i) * (148 - slope(x) - 14);
        ell(x, Math.min(y, 148), 2 + hash(i, i) * 3, 2, ball(x, Math.min(y, 148), 5, 3, STONE));
      }
    }, { key: "hill" });
    // 軌道と枕木
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 16 + i * 7, y = 138 - i * 3.1;
        cap(x - 2, y - 4, x + 4, y + 7, 1.8, 1.8, flat(0.45, WOOD, wood(1)));
      }
      cap(12, 136, 70, 110, 1.3, 1.3, cyl(12, 136, 70, 110, 2, STEEL));
      cap(16, 144, 74, 118, 1.3, 1.3, cyl(16, 144, 74, 118, 2, STEEL));
    }, { key: "rail" });
    // 石積みの土台
    part(() => {
      poly([[44, 108], [132, 96], [132, 112], [104, 120], [70, 130], [44, 136]], flat(0.5, STONE));
      for (let r = 0; r < 6; r++) {
        const y = 100 + r * 7;
        for (let x = 44 - (r % 2) * 6; x < 132; x += 13) {
          const l = 0.4 + hash(x, r) * 0.4;
          for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) {
            const X = x + i, Y = y + j;
            if (X < 44 || X > 131 || Y > 139 - (X - 44) * 0.33) continue;
            if (Y < 108 - (X - 44) * 0.136) continue;
            px(X, Y, pick(STONE, l + (j === 0 || i === 0 ? 0.22 : 0) - (j === 5 || i === 11 ? 0.3 : 0) + grainy(X, Y), X, Y));
          }
        }
      }
    }, { key: "base", shadow: true });
    // 木組みの駅舎
    part(() => {
      poly([[47, 56], [129, 52], [129, 97], [47, 108]], lin(60, 50, 0.92, 120, 110, 0.4, PLASTER, speck(0.14)));
      const beam = (x0, y0, x1, y1, w) => cap(x0, y0, x1, y1, w, w, cyl(x0, y0, x1, y1, w + 0.5, WOOD, wood(Math.atan2(y1 - y0, x1 - x0))));
      beam(49, 56, 49, 106, 3); beam(127, 52, 127, 96, 3); beam(62, 57, 62, 104, 2); beam(116, 54, 116, 98, 2);
      beam(47, 58, 129, 54, 2.5); beam(47, 105, 129, 94, 3);
      beam(50, 60, 61, 78, 1.5); beam(50, 100, 61, 80, 1.5); beam(117, 56, 126, 74, 1.5); beam(117, 94, 126, 76, 1.5);
      for (const [x, y] of [[49, 58], [62, 58], [116, 55], [127, 54], [49, 104], [127, 94]]) { rect(x - 1, y - 1, 2, 2, C("#2a1420")); px(x - 1, y - 1, C("#d4d8ea")); }
    }, { key: "house" });
    // 大窓
    part(() => {
      ell(89, 76, 27, 27, flat(0.55, WOOD, wood(0.4)));
      ell(89, 76, 23, 23, lin(75, 60, 0.05, 105, 96, 0.55, R("140c24 221638 342450 4a3668")));
      for (let y = 92; y < 100; y++) for (let x = 72; x < 108; x++) if ((x - 89) ** 2 + (y - 76) ** 2 < 500) px(x, y, pick(STEEL, y === 92 ? 0.6 : 0.2, x, y));
    }, { key: "pane" });
    const ang = a / 6 * 2;
    part(() => {
      const cx = 89, cy = 76;
      for (let i = 0; i < 6; i++) {
        const q = ang + i * Math.PI / 3, x = cx + Math.cos(q) * 18, y = cy + Math.sin(q) * 18;
        cap(cx, cy, x, y, 2.5, 1.8, cyl(cx, cy, x, y, 3, RED));
      }
      const ringPaint = ball(cx, cy, 24, 24, RED);
      ell(cx, cy, 21, 21, (x, y) => ((x - cx) ** 2 + (y - cy) ** 2 > 248 ? ringPaint(x, y) : 0));
      path(arc(cx, cy, 18, 18, 0, TAU), C("#5a0a20"));
      for (let i = 0; i < 12; i++) { const q = ang + i * Math.PI / 6; px(cx + Math.cos(q) * 19.5, cy + Math.sin(q) * 19.5, C("#ffd0a0")); }
      ell(cx, cy, 6, 6, ball(cx, cy, 7, 7, RED));
      ell(cx, cy, 2.5, 2.5, ball(cx, cy, 3, 3, R("7a4a08 d89a1c ffd84a fff6b0")));
    }, { rim: 0.2 });
    // 窓枠の桟とガラスの反射
    part(() => {
      const paint = flat(0.62, WOOD);
      ell(89, 76, 26, 26, (x, y) => ((x - 89) ** 2 + (y - 76) ** 2 > 510 ? paint(x, y) : 0));
      for (const q of [0, 1, 2, 3]) { const x = 89 + Math.cos(q * Math.PI / 2) * 24, y = 76 + Math.sin(q * Math.PI / 2) * 24; ell(x, y, 2, 2, C("#f4bc7c")); }
    }, { key: "frame" });
    const sh = C("#cfe8ff");
    path(arc(89, 76, 20, 20, 3.4, 4.3), sh, 2);
    path(arc(89, 76, 16, 16, 3.6, 4.0), sh);
    // ケーブル
    const cable = [[75, 89], [44, 115], [14, 139]];
    path(cable, C("#1c1426"), 3);
    path(cable, (x, y) => ((x + (t % 6)) % 6 < 2 ? C("#e8ecf8") : C("#767894")));
    // 屋根
    part(() => {
      const p = [[38, 59], [62, 24], [112, 20], [140, 52], [134, 58], [44, 65]];
      poly(p, (x, y) => {
        const row = Math.floor((y + (x - 38) * 0.04) / 6), v = (y + (x - 38) * 0.04) - row * 6, u = (x + (row % 2) * 5) % 10;
        const l = 0.72 - (y - 20) / 100 - (x - 38) / 420 + (v < 1.5 ? 0.18 : v > 4.6 ? -0.28 : 0) + (u === 0 ? -0.2 : 0) + (hash(Math.floor((x + (row % 2) * 5) / 10), row) - 0.5) * 0.22;
        return pick(ROOF, l, x, y);
      });
      cap(61, 24, 113, 20, 3, 3, cyl(61, 24, 113, 20, 4, WOOD));
      path([[39, 60], [44, 66], [134, 59], [140, 53]], cyl(40, 63, 138, 55, 4, WOOD, wood(0)), 4);
      ell(61, 22, 3, 3, ball(61, 22, 4, 4, R("7a4a08 d89a1c ffd84a fff6b0")));
      ell(113, 18, 3, 3, ball(113, 18, 4, 4, R("7a4a08 d89a1c ffd84a fff6b0")));
    }, { key: "roof", shadow: true });
    // 灯りと針葉樹
    part(() => {
      cap(134, 66, 140, 66, 1, 1, C("#4a4660"));
      ell(140, 73, 4, 5, ball(140, 73, 6, 7, (t % 24) < 12 ? R("e08a14 ffc030 ffe870 fffbd0") : R("c06a10 f0a020 ffd048 fff0a0")));
      rect(137, 66, 7, 3, C("#3a3050"));
    });
    part(() => {
      rect(140, 92, 3, 12, flat(0.4, WOOD));
      for (let i = 0; i < 3; i++) {
        const y = 66 + i * 10 + 10, w = 5 + i * 3;
        poly([[141, y - 14], [141 + w, y + 5], [141, y + 2], [141 - w, y + 5]], lin(132, y - 10, 0.85, 152, y + 6, 0.2, GRASS, speck(0.3)));
      }
    }, { key: "pine", dy: 6 });
    twinkle(t, 10, 76, 62, "#d0ecff", "#4a3a78");
    twinkle(t, 34, 110, 22);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mountain_funicular_shed_hi;
},
function(){
const frost_crystal_rapier_hi = (() => {
  // 雪結晶レイピア　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const ICE = R("123a80 1c66b8 2c9ada 58c8f0 a0e8fc e8feff");
  const SILVER = R("2c2a50 525a86 8692b4 bac8e0 e6f0ff ffffff");
  const LEATHER = R("10102c 1c2458 2c3c84 4660ac 7490d0");
  const GEM = R("0c2a70 1460c0 28a0f0 7ce0ff f0ffff");
  const art = (t, a) => {
    const tip = [148, 16], root = [60, 104];
    const dx = (tip[0] - root[0]) / 124.45, dy = (tip[1] - root[1]) / 124.45;
    const at = (s, w) => [root[0] + dx * s - dy * w, root[1] + dy * s + dx * w];
    // 柄と柄頭
    part(() => {
      cap(50, 114, 28, 136, 6, 5, cyl(50, 114, 28, 136, 6, LEATHER, grainy));
      for (let i = 0; i < 5; i++) {
        const x = 46 - i * 4.4, y = 118 + i * 4.4;
        path([[x - 5, y - 4], [x + 4, y + 5]], C("#c4d4f4"), 2);
      }
      cap(53, 111, 50, 114, 8, 8, cyl(56, 108, 46, 118, 9, SILVER));
      cap(28, 136, 26, 138, 7, 7, cyl(32, 132, 22, 142, 8, SILVER));
    }, { key: "grip" });
    part(() => {
      poly([[22, 134], [29, 141], [23, 152], [14, 153], [13, 144]], lin(16, 138, 0.95, 28, 152, 0.2, GEM));
      path([[22, 135], [20, 144], [15, 152]], C("#c8f4ff"));
      path([[20, 144], [27, 141]], C("#1c66b8"));
    }, { key: "pommel" });
    // 護拳の籠（奥側）
    part(() => {
      path(bez([73, 91], [96, 118], [66, 146], [30, 137]), cyl(40, 128, 90, 128, 8, SILVER), 4);
      path(bez([73, 91], [92, 124], [56, 128], [44, 122]), cyl(40, 120, 90, 110, 7, SILVER), 3);
      path(bez([46, 90], [28, 92], [26, 110], [38, 122]), cyl(30, 90, 30, 120, 6, SILVER), 3);
    }, { key: "basket" });
    // 氷の刀身
    part(() => {
      poly([at(0, 7), at(92, 4), at(124, 0), at(0, 0)], lin(root[0], root[1], 0.75, tip[0], tip[1], 0.95, ICE, (x, y) => (noise((x - y) * 0.09, (x + y) * 0.3) - 0.5) * 0.25));
      poly([at(0, 0), at(124, 0), at(92, -4), at(0, -7)], lin(root[0], root[1], 0.22, tip[0], tip[1], 0.62, ICE, (x, y) => (noise((x - y) * 0.09, (x + y) * 0.3) - 0.5) * 0.3));
      path([at(2, 0), at(122, 0)], C("#f4ffff"));
      for (let i = 0; i < 7; i++) {
        const s = 14 + i * 14, side = i % 2 ? 1 : -1;
        path([at(s, 0), at(s + 7, side * 3), at(s + 10, side * 5)], C("#c8f4ff"));
      }
    }, { line: "#123066", rim: 0.4, key: "blade" });
    const run = ((t % 24) / 24) * 160 - 16;
    for (let k = 0; k < 14; k++) {
      const s = run + k * 0.8;
      if (s > 2 && s < 114) { const w = 5.5 - s * 0.03; path([at(s, -w), at(s + 4, w)], C("#ffffff")); }
    }
    // 六角雪結晶の護拳
    const cx = 60, cy = 104, spin = 0;
    part(() => {
      path(arc(cx, cy, 15, 15, 0, TAU), cyl(cx - 15, cy, cx + 15, cy, 18, SILVER), 3);
      for (let i = 0; i < 6; i++) {
        const q = spin + i * Math.PI / 3 - Math.PI / 2, c = Math.cos(q), s = Math.sin(q);
        cap(cx, cy, cx + c * 23, cy + s * 23, 2.6, 1.2, cyl(cx, cy, cx + c * 23, cy + s * 23, 3, SILVER));
        for (const [r, len] of [[11, 7], [17, 5]]) {
          for (const d of [-1, 1]) {
            const qq = q + d * 0.85;
            cap(cx + c * r, cy + s * r, cx + c * r + Math.cos(qq) * len, cy + s * r + Math.sin(qq) * len, 1.4, 0.8, flat(d < 0 ? 0.9 : 0.62, SILVER));
          }
        }
        ell(cx + c * 23, cy + s * 23, 2, 2, ball(cx + c * 23, cy + s * 23, 3, 3, GEM));
      }
      poly([0, 1, 2, 3, 4, 5].map(i => [cx + Math.cos(i * Math.PI / 3) * 8, cy + Math.sin(i * Math.PI / 3) * 8]), ball(cx, cy, 10, 10, GEM));
      path([[cx - 5, cy - 2], [cx - 1, cy - 6], [cx + 3, cy - 5]], C("#ffffff"));
    }, { key: "flake", shadow: true });
    // 切っ先から舞う氷晶
    for (let i = 0; i < 16; i++) {
      const k = ((t + i * 3) % 48) / 48;
      const s = 122 - hash(i, 1) * 56;
      const p = at(s, (hash(i, 2) - 0.25) * 16);
      const x = p[0] + Math.sin(k * TAU + i) * 4 + k * 3, y = p[1] + k * (22 + hash(i, 3) * 22);
      if (x > 155 || x < 8) continue;
      const r = k < 0.7 ? 1 + (i % 3 === 0 ? 2 : i % 2) : 1;
      part(() => {
        const c = C(i % 2 ? "#ffffff" : "#d4f6ff");
        for (let j = -r; j <= r; j++) { px(x + j, y, c); px(x, y + j, c); }
        if (r > 2) { px(x - 1, y - 1, c); px(x + 1, y + 1, c); px(x + 1, y - 1, c); px(x - 1, y + 1, c); }
      }, { line: "#2c7ac0", rim: 0 });
    }
    twinkle(t, 2, 146, 18, "#a0e8fc", "#1c5aa8");
    twinkle(t, 26, 54, 98, "#c8f4ff", "#2c3c84");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return frost_crystal_rapier_hi;
},
function(){
const fire_rainbow_horizon_arc_hi = (() => {
  // 環水平アーク　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const CLOUD = R("6e7cb8 94a6d6 b8cbec d8e6fa eef6ff ffffff");
  const HUES = [R("7a0c38 c01838 f02e34 ff6a4a ffb494"), R("8a2a10 d05010 ff7a14 ffa634 ffd68a"), R("9a6208 d89a08 ffcc14 ffea48 fffab0"),
    R("0c5a3c 148a40 2cc048 74e458 d0ff9a"), R("0c4a88 0e7cc0 18b0e8 50dcff c0f8ff"), R("2a1a78 3c34b4 5a58e4 8a84ff cec4ff")];
  const art = (t, a) => {
    const sway = Math.round(Math.sin(a) * 2);
    // 炎のように揺らぐ七色の帯
    part(() => {
      for (let x = 14; x <= 150; x++) {
        const u = (x - 82) / 68;
        const top = 62 + u * u * 17 + Math.sin(x * 0.11 + a) * 2;
        const flick = Math.sin(x * 0.31 + a * 2) * 6 + Math.sin(x * 0.73 - a * 3) * 4 + noise(x * 0.16, 7) * 24;
        const len = (44 + flick) * (1 - Math.pow(Math.abs(u), 4) * 0.7);
        for (let j = 0; j < len; j++) {
          const y = Math.round(top + j);
          const warp = Math.sin(x * 0.09 + j * 0.13 - a * 2) * 3.4 + Math.sin(x * 0.23 - j * 0.07 + a) * 2;
          const band = Math.max(0, Math.min(5, Math.floor((j + warp) / 8.4)));
          const streak = noise((x + j * 0.35) * 0.34, j * 0.05 + Math.sin(a) * 0.9 + 3);
          let l = 0.3 + streak * 0.62 + Math.sin((x + j * 0.4) * 0.5 - a * 3) * 0.1 - (j > len - 5 ? 0.12 : 0);
          if (j > len * 0.72 && hash(x, j) > 0.55 + (len - j) / len) continue;
          px(x, y, pick(HUES[band], l, x, y));
        }
      }
    }, { line: "#3a1c5c", rim: 0.15 });
    // 巻雲の筋
    const wisps = (x0, y0, len, bend, w, phase, key) => {
      const pts = bez([x0, y0], [x0 + len * 0.3, y0 - bend], [x0 + len * 0.7, y0 + bend * 0.4], [x0 + len, y0 - bend * 0.7]);
      part(() => {
        for (let i = 1; i < pts.length; i++) {
          const r = w * Math.sin(i / pts.length * Math.PI) + 0.4;
          cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, lin(0, y0 - 9, 1, 0, y0 + 9, 0.35, CLOUD));
        }
      }, { line: "#5a68a8", key, dx: Math.round(Math.sin(a + phase) * 3) });
    };
    wisps(20, 34, 62, 12, 3.6, 0, "w1");
    wisps(78, 24, 66, 9, 3, 2, "w2");
    wisps(60, 16, 40, 7, 2, 4, "w3");
    // 雲の本体
    part(() => {
      const puffs = [[30, 62, 15, 10], [46, 53, 19, 16], [68, 44, 23, 21], [95, 46, 21, 19], [117, 55, 18, 14], [134, 66, 13, 9], [56, 62, 20, 11], [82, 60, 26, 13], [108, 63, 20, 11]];
      for (const [x, y, rx, ry] of puffs) ell(x, y, rx, ry, ball(x - 2, y - 2, rx + 5, ry + 5, CLOUD, (px0, py0) => (noise(px0 * 0.14, py0 * 0.22) - 0.5) * 0.28));
      for (let x = 20; x <= 144; x++) {
        const u = (x - 82) / 68, y = 62 + u * u * 17;
        const h = 6 + noise(x * 0.2, 2) * 7;
        for (let j = -4; j < h; j++) px(x, y + j, pick(CLOUD, 0.62 - j * 0.045 + (noise(x * 0.25, j * 0.4) - 0.5) * 0.3, x, Math.round(y + j)));
      }
      path(bez([40, 58], [52, 50], [62, 62], [78, 54]), C("#ffffff"), 2);
      path(bez([88, 40], [102, 34], [108, 48], [120, 48]), C("#ffffff"), 2);
      path(bez([52, 67], [70, 72], [88, 62], [112, 68]), C("#b8cbec"), 2);
    }, { line: "#4a5694", rim: 0.3, key: "cloud", dx: sway });
    for (let i = 0; i < 6; i++) {
      const k = ((t + i * 8) % 48) / 48, x = 30 + i * 21 + Math.sin(k * TAU) * 3, y = 126 + (i % 3) * 8 - k * 10;
      if (k < 0.6) part(() => { const c = HUES[i][7]; px(x, y, c); px(x, y - 1, c); if (k > 0.15 && k < 0.45) { px(x - 1, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x, y - 2, c); } }, { rim: 0 });
    }
    twinkle(t, 4, 44, 100);
    twinkle(t, 20, 114, 92, "#d0f8ff", "#3c34b4");
    twinkle(t, 34, 78, 110, "#fffab0", "#8a2a10");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fire_rainbow_horizon_arc_hi;
},
function(){
const sailmaker_palm_thimble_hi = (() => {
  // 帆縫い当て　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const LEATHER = R("28100c 4a1e10 743414 a4541c d07c2c eea850 ffd48a");
  const BRASS = R("4a2606 7e4e0a b47c12 e4ac22 ffd850 fff6b4");
  const DARK = R("1c0a08 34140c 52220e 783818 9c5424");
  const art = (t, a) => {
    const flex = Math.sin(a * 2);
    // 手の甲へ回る帯（奥）
    part(() => {
      const paint = lin(30, 20, 0.85, 130, 90, 0.2, DARK, grainy);
      ell(82, 68 - flex * 2, 54, 46 + flex * 2, (x, y) => (((x - 82) / 37) ** 2 + ((y - 72 + flex * 2) / 31) ** 2 > 1 ? paint(x, y) : 0));
      path(arc(82, 68 - flex * 2, 49, 41 + flex * 2, Math.PI * 1.03, Math.PI * 1.97), (x, y) => ((x >> 2) % 2 ? C("#f4d49c") : 0), 2);
      path(arc(82, 72 - flex * 2, 40, 34, Math.PI * 1.05, Math.PI * 1.95), (x, y) => ((x >> 2) % 2 ? C("#d4a46c") : 0));
    });
    // 掌の厚革
    const sag = 0, bend = Math.round(flex * 1.5);
    const outline = [[22, 66], [42, 58], [60, 66], [82, 69], [106, 66], [126, 57], [144, 68], [146, 94], [136, 122], [116, 142 + sag], [82, 148 + sag], [48, 141 + sag], [28, 120], [18, 92]];
    const hole = (x, y) => ((x - 42) / 12) ** 2 + ((y - 91) / 17) ** 2 < 1;
    part(() => {
      const base = ball(76, 92, 84, 76, LEATHER, (x, y) => grainy(x, y) + (noise(x * 0.07, y * 0.07) - 0.5) * 0.24);
      poly(outline, (x, y) => (hole(x, y) ? 0 : base(x, y)));
    }, { shadow: true, rim: 0.3, key: "palm", dy: bend });
    // 縁取りの縫い目
    const stitch = (pts, gap) => {
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], len = Math.hypot(x1 - x0, y1 - y0);
        for (let s = 0; s < len; s++, acc++) {
          if (acc % gap >= gap - 3) continue;
          const x = x0 + (x1 - x0) * s / len, y = y0 + (y1 - y0) * s / len;
          rect(x, y, 2, 2, C("#fbe2ac")); px(x + 1, y + 2, C("#4a1e10"));
        }
      }
    };
    part(() => {
    stitch([[27, 72], [42, 65], [59, 72], [82, 75], [106, 72], [124, 64], [138, 72], [140, 93], [131, 118], [113, 135 + sag], [82, 141 + sag], [52, 135 + sag], [34, 117], [25, 93], [27, 72]], 8);
    stitch(arc(42, 91, 17, 22, 0, TAU), 7);
    }, { line: "", rim: 0, key: "stitch", dy: bend });
    // 親指穴の厚い縁
    part(() => {
      const paint = cyl(30, 70, 56, 112, 16, DARK);
      ell(42, 91, 14, 19, (x, y) => (hole(x, y) ? 0 : paint(x, y)));
    }, { rim: 0.35, key: "thumb", dy: bend });
    // 当て革と真鍮の針押し
    part(() => {
      ell(96, 104 + sag, 36, 35, lin(70, 74, 0.55, 122, 134, 0.1, LEATHER, grainy));
      for (let i = 0; i < 18; i++) { const q = i / 18 * TAU; rect(95 + Math.cos(q) * 32, 103 + sag + Math.sin(q) * 31, 2, 2, C("#fbe2ac")); }
    }, { shadow: true, key: "pad", dy: bend });
    part(() => {
      ell(96, 104 + sag, 27, 26, ball(96, 104 + sag, 30, 29, BRASS, brushed));
      ell(96, 104 + sag, 22, 21, lin(80, 88, 0.45, 114, 122, 0.85, BRASS, brushed));
      for (let row = -3; row <= 3; row++) {
        for (let col = -4; col <= 4; col++) {
          const x = 96 + col * 8 + (row & 1) * 4, y = 104 + sag + row * 6;
          if ((x - 96) ** 2 + (y - 104 - sag) ** 2 > 340) continue;
          poly([[x - 3, y - 1], [x, y - 3], [x + 3, y - 1], [x + 3, y + 1], [x, y + 3], [x - 3, y + 1]], C("#7e4e0a"));
          rect(x - 1, y - 1, 3, 2, C("#4a2606"));
          px(x, y + 2, C("#fff6b4")); px(x + 1, y + 2, C("#ffd850")); px(x + 2, y + 1, C("#ffd850"));
        }
      }
    }, { rim: 0.4, shadow: true, key: "disc", dy: bend });
    path(arc(96, 104 + bend, 24, 23, 3.4, 4.6), C("#fff6b4"), 2);
    // 走る光
    const sweep = (t % 48) * 4 - 50;
    for (let y = -21; y <= 21; y++) {
      const x = sweep - y * 0.6 - 26;
      for (let w = 0; w < 4; w++) if ((x + w) ** 2 + y * y < 440) px(96 + x + w, 104 + bend + y, C(w === 1 || w === 2 ? "#ffffff" : "#fff6b4"));
    }
    // 留め鋲
    part(() => {
      for (const [x, y] of [[132, 75], [36, 68]]) {
        ell(x, y, 5, 5, ball(x, y, 6, 6, BRASS));
        px(x - 2, y - 2, C("#ffffff")); px(x - 1, y - 2, C("#ffffff"));
      }
    }, { key: "rivet", dy: bend });
    twinkle(t, 14, 82, 90 + bend);
    twinkle(t, 36, 132, 75);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sailmaker_palm_thimble_hi;
}
]);
