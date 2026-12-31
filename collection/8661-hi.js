window.pixelBatch("8661-hi",[
function(){
const inst_greek_aulos_double_hi = (() => {
  // 古代ギリシャの双管笛アウロス　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const WD = M(["#2e1008", "#541e0e", "#823418", "#ae5422", "#d27c34", "#eea856", "#ffd48c"], TX.woodV, 0.5);
  const SV = M(["#2a2a48", "#50567a", "#848cac", "#b6bfd8", "#e2e9f8", "#ffffff"], null, 1.2);
  const REED = M(["#6c4c1c", "#a88034", "#d8b45c", "#f4dc94", "#fff4c8"], TX.woodV);
  const RIB = M(["#5c0818", "#96102a", "#cc2038", "#f4485a", "#ff8c90"], TX.weave);

  function pipe(s) {
    const a = [82 + s * 10, 126], b = [82 + s * 43, 57];
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const P = (d, w = 0) => [a[0] + ux * d + nx * w, a[1] + uy * d + ny * w];
    tube([P(-20), P(-7)], v => 1.6 + v * 2, REED);
    tube([P(-9), P(1)], v => 4.6 + Math.sin(v * Math.PI) * 1.4, WD, 0.06);
    tube([P(0), P(L - 9), P(L - 4), P(L)], v => v < 0.82 ? 5.6 + v * 1.4 : 6.8 + (v - 0.82) * 27, WD);
    for (const d of [2, 17, L - 16, L - 2]) {
      const r = d > L - 5 ? 11.2 : d < 10 ? 7 : 7.6;
      tube([P(d, -r + 3), P(d, r - 3)], 3, SV);
      line(...P(d - 3, -r + 1), ...P(d - 3, r - 1), "#2e1008");
    }
    part(() => ell(b[0] + ux * 2, b[1] + uy * 2, 11.5, 5, SV, Math.atan2(ny, nx)), "#1c142c");
    ell(b[0] + ux * 2, b[1] + uy * 2, 7.5, 2.8, "#2e1008", Math.atan2(ny, nx));
    for (let i = 0; i < 5; i++) {
      const [x, y] = P(27 + i * 8.6, -0.8 * s);
      ell(x, y, 2.8, 2.8, "#f4b868"); ell(x, y, 1.9, 1.9, "#220a06"); px(x + 1, y + 1, "#6c2c14");
    }
    line(...P(4, -s * 3.2), ...P(L - 20, -s * 3.6), s < 0 ? "#ffd48c" : "#d27c34");
  }
  function note(x, y, c) {
    part(() => {
      ell(x, y, 4, 3, c, -0.4);
      line(x + 3, y, x + 3, y - 14, c, 2);
      tube(bez([x + 4, y - 14], [x + 6, y - 10], [x + 11, y - 10], [x + 9, y - 3], 8), 1.3, c);
    }, "#2a1838");
    px(x - 2, y - 1, "#ffffff");
  }
  function art(t) {
    keep("pipes", () => { part(() => pipe(-1)); part(() => pipe(1)); }, 0, 0, null);
    keep("knot", () => {
      part(() => tube([[65, 101], [74, 106], [82, 108], [90, 106], [99, 101]], 3.4, RIB));
      part(() => { ell(75, 108, 7, 4.6, RIB, 0.5); ell(89, 108, 7, 4.6, RIB, -0.5); ell(82, 108, 4, 4, RIB); });
    }, 0, 0, null);
    const sw = Math.round(wave(t % 24, 24) * 3);
    keep("tail" + sw, () => {
      part(() => {
        tube(bez([80, 111], [76 + sw * 0.5, 122], [70 - sw * 0.3, 132], [68 + sw, 145]), 2.8, RIB);
        tube(bez([84, 111], [88, 124], [94 + sw * 0.5, 130], [95 + sw * 1.3, 142]), 2.8, RIB);
        ell(68 + sw, 147, 3.4, 3.4, M(["#8c5408", "#d89418", "#ffd040", "#fff4a0"], null, 1));
        ell(95 + sw * 1.3, 144, 3.4, 3.4, M(["#8c5408", "#d89418", "#ffd040", "#fff4a0"], null, 1));
      });
    }, 0, 0, null);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const k = mod(t / 24 + (s > 0 ? 0.5 : 0) + j * 0.5, 1);
        if (k > 0.93) continue;
        const cx = 82 + s * (45 + k * 5), cy = 52 - k * 9, r = 7 + k * 21;
        const c = k < 0.35 ? "#1c6cc8" : k < 0.65 ? "#30a0e4" : "#70ccf4";
        part(() => arc(cx, cy, r, r * 0.72, -Math.PI / 2 - 0.85 + s * 0.3, -Math.PI / 2 + 0.85 + s * 0.3, c, k < 0.55 ? 3 : k < 0.75 ? 2 : 1), k < 0.55 ? "#14285c" : null);
      }
    }
    note(79, 46 + Math.round(wave(t, 24) * 4), "#ffc62c");
    note(62, 73 + Math.round(wave(t, 24, 2.6) * 3), "#5cc8a4");
    twinkle(t, 8, 58, 92, 5, "#ffffff", "#50567a");
    twinkle(t, 28, 122, 44, 5, "#ffffff", "#50567a");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return inst_greek_aulos_double_hi;
},
function(){
const bld_icelandic_turf_church_hi = (() => {
  // アイスランドの芝屋根の小教会　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const TF = M(["#10342c", "#1c4c30", "#2e6834", "#488a34", "#6cac3a", "#98cc4a", "#c8e870"], TX.fur);
  const WW = M(["#6c74a0", "#969ec4", "#c0c8e0", "#e0e6f4", "#f8faff", "#ffffff"], TX.grain);
  const RD = M(["#4c0814", "#841420", "#bc2428", "#e44438", "#ff7c5c"], TX.woodV);
  const ST = M(["#3c3c54", "#5c5c74", "#848294", "#aca8b0", "#d0ccc8"], TX.stone);
  const roof = [[82, 34], [99, 41], [120, 70], [135, 100], [145, 137], [124, 141], [40, 141], [19, 137], [29, 100], [44, 70], [65, 41]];

  function church() {
    poly([[15, 140], [32, 132], [132, 132], [149, 140], [142, 149], [22, 149]], M(["#1c3c30", "#2c5834", "#4c7c38", "#78a83c", "#a4cc4c"], TX.fur), 0.6, 4, 0.4);
    part(() => poly(roof, TF, 0.54, 7, 0.62));
    for (let i = 0; i < 330; i++) {
      const y = 46 + hash(i, 91) * 90, half = 16 + (y - 40) * 0.53;
      const x = 82 + (hash(i, 92) * 2 - 1) * half;
      line(x, y, x + (x < 82 ? -2 : 2), y + 3, x < 82 ? (i % 3 ? "#98cc4a" : "#1c4c30") : (i % 3 ? "#488a34" : "#10342c"));
    }
    part(() => poly([[82, 48], [121, 87], [121, 138], [43, 138], [43, 87]], WW, 0.73, 3, 0.22));
    for (let x = 49; x < 120; x += 7) {
      const top = 52 + Math.abs(x - 82);
      line(x, top + 2, x, 135, "#969ec4"); line(x + 1, top + 3, x + 1, 135, "#ffffff");
    }
    part(() => {
      tube([[37, 90], [82, 46], [127, 90]], 4.6, M(["#2a1420", "#4c2830", "#744448", "#a06c60"], TX.woodH));
    });
    part(() => box(40, 135, 84, 9, 2, ST, 0.55, 3));
    for (let x = 52; x < 118; x += 13) line(x, 136, x, 142, "#3c3c54");
    part(() => { box(68, 102, 28, 35, 2, WW, 0.5, 2); });
    part(() => { box(71, 108, 22, 29, 1, RD, 0.55, 2); ell(82, 108, 11, 8, RD, 0, -0.04); }, "#3c0610");
    line(82, 101, 82, 136, "#4c0814"); line(73, 109, 73, 134, "#ff7c5c");
    part(() => { rect(80, 107, 5, 18, "#ffffff"); rect(75, 112, 15, 5, "#ffffff"); }, "#6c1420");
    ell(79, 127, 1.5, 1.5, "#ffd040"); ell(86, 127, 1.5, 1.5, "#ffd040");
    part(() => ell(82, 76, 9, 9, RD), "#3c0610");
    ell(82, 76, 6, 6, M(["#1c4c7c", "#3c8cc0", "#8cd0f0", "#e0f8ff"]));
    line(82, 70, 82, 82, "#f8faff"); line(76, 76, 88, 76, "#f8faff");
    part(() => box(66, 139, 32, 6, 2, ST, 0.66, 2));
    part(() => { cyl(82, 21, 49, 16, 16, WW, 0.05); });
    box(66, 21, 33, 28, 1, WW, 0.7, 2, 0.34);
    for (const x of [70, 94]) line(x, 23, x, 47, "#969ec4");
    part(() => { box(73, 28, 19, 19, 1, "#251c38"); ell(82, 29, 9, 6, "#251c38"); }, "#6c74a0");
    for (let i = 0; i < 16; i++) {
      const x = 21 + hash(i, 95) * 20 + (i % 2) * 102, y = 137 + hash(i, 96) * 9;
      const c = ["#ffffff", "#ffe050", "#c890f4", "#ff98b8"][i % 4];
      rect(x - 1, y, 4, 2, c); rect(x, y - 1, 2, 4, c); px(x, y, "#ff9820");
    }
  }
  function spire() {
    part(() => poly([[59, 23], [82, 11], [105, 23], [101, 26], [63, 26]], RD, 0.56, 3, 0.3), "#3c0610");
    line(64, 21, 81, 13, "#ff7c5c");
    part(() => { rect(81, 6, 3, 6, "#f8faff"); rect(78, 7, 9, 2, "#f8faff"); }, "#3c2c48");
  }
  function art(t) {
    keep("church", church, 0, 0, null);
    keep("spire", spire, 0, 0, null);
    const sw = Math.round(wave(t % 24, 24) * 3);
    keep("bell" + sw, () => {
      part(() => {
        line(82, 29, 82 + sw * 0.4, 33, "#8c6020", 2);
        poly([[79 + sw * 0.4, 32], [86 + sw * 0.4, 32], [89 + sw, 42], [76 + sw, 42]], M(["#5c3408", "#94600c", "#cc941c", "#f8c838", "#fff098"], null, 1), 0.6, 3, 0.5);
        rect(75 + sw, 42, 16, 2, "#f8c838");
        ell(82 + sw * 1.4, 45, 2, 2, "#8c5c14");
      }, "#3c2008");
    }, 0, 0, null);
    const p = t % 24;
    for (let i = 0; i < 22; i++) {
      const s = i < 11 ? -1 : 1, k = i % 11;
      const y = 45 + k * 8.6, x = 82 + s * (13 + k * 5);
      const w = wave(p, 24, i * 0.9) * 2.6;
      keep("g" + i + "_" + Math.round(w * 2), () => {
        for (let j = -1; j <= 1; j++) line(x + j * 2.4, y + 3, x + j * 3.4 + Math.round(w * 2) / 2 + s, y - 4 - (j ? 0 : 2), j < 0 ? "#c8e870" : j ? "#6cac3a" : "#98cc4a");
      }, 0, 0, "#1c4c30");
    }
    twinkle(t, 14, 114, 106, 4, "#ffffff", "#969ec4");
    twinkle(t, 36, 88, 34, 4, "#ffffff", "#8c6020");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_icelandic_turf_church_hi;
},
function(){
const eq_amber_fossil_hammer_hi = (() => {
  // 琥珀塊を抱えた古代の戦槌　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const AM = M(["#3c1004", "#6c2004", "#a43c04", "#d46406", "#f48c0c", "#ffb422", "#ffd850", "#fff29c"]);
  const IR = M(["#14121e", "#262434", "#403e54", "#605e78", "#8a8ca6", "#bcc2d6", "#f0f4ff"], TX.brush, 1.3);
  const WD = M(["#24100c", "#421e12", "#66321a", "#8c4c24", "#b46c34", "#da9450"], TX.woodV);
  const LE = M(["#2c1018", "#4c1c20", "#762e28", "#a04830", "#c86c40"], TX.grain);
  const AU = M(["#5c3408", "#a06c10", "#e0a820", "#ffd848", "#fff4a8"], null, 1);
  const block = [[55, 16], [110, 16], [126, 29], [131, 55], [120, 78], [104, 86], [60, 86], [44, 78], [33, 55], [38, 29]];

  function haft() {
    part(() => tube([[82, 86], [82, 138]], 6.6, WD));
    part(() => {
      tube([[82, 108], [82, 131]], 8, LE);
      for (let y = 106; y < 132; y += 6) { line(75, y + 5, 89, y - 1, "#2c1018", 2); line(75, y + 3, 89, y - 3, "#c86c40"); }
    });
    for (const y of [104, 134]) part(() => tube([[76, y], [88, y]], 3.6, IR));
    part(() => ell(82, 142, 13, 8, IR));
    ell(82, 142, 4.5, 4, AM, 0, 0.18); px(80, 140, "#ffffff");
  }
  function fern(dy) {
    const stem = bez([66, 77], [72, 60], [84, 46], [101, 29], 12);
    path(stem.map(p => [p[0], p[1] + dy]), "#5c3408", 3);
    for (let i = 1; i < 11; i++) {
      const [x, y] = stem[i], len = 17 - i * 1.25;
      for (const s of [-1, 1]) {
        const a = -0.9 + s * 1.15, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len + dy;
        tube(bez([x, y + dy], [x + (ex - x) * 0.3, y + dy + (ey - y - dy) * 0.3 - 2], [ex - 2, ey], [ex, ey + 1], 6), v => 2.6 - v * 1.8, v => v < 0.5 ? "#62540a" : "#7c6c10");
        line(x, y + dy, ex, ey, "#b09a1c");
      }
    }
    path(stem.map(p => [p[0] - 1, p[1] + dy - 1]), "#c4a824");
  }
  function amber(glow) {
    part(() => {
      scan(30, 14, 134, 88, (x, y) => {
        let c = false;
        for (let i = 0, j = block.length - 1; i < block.length; j = i++) {
          const a = block[i], b = block[j];
          if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
        }
        if (!c) return 0;
        const dx = (x - 82) / 50, dy = (y - 52) / 37, d = Math.sqrt(dx * dx + dy * dy);
        let l = 0.82 - d * 0.5 + glow * 0.055 + Math.max(0, dx * 0.3 + dy * 0.6) * 0.45;
        l += (noise(x * 0.07, y * 0.07) - 0.5) * 0.2;
        return tone(AM, l, x, y);
      });
    }, "#3c1004");
    poly([[55, 18], [110, 18], [101, 28], [63, 28]], AM, 0.8, 0, 0.2);
    poly([[38, 30], [54, 18], [62, 29], [48, 40], [36, 54]], AM, 0.7, 0, 0.2);
    path([[63, 28], [48, 40], [46, 66], [60, 76]], "#ffb422");
    path([[101, 28], [118, 40], [121, 62], [108, 76]], "#f48c0c");
    line(57, 19, 104, 19, "#fff29c"); line(40, 31, 53, 21, "#fff29c"); line(37, 35, 35, 52, "#ffd850");
    fern(0);
    for (const [x, y, r] of [[55, 42, 3], [108, 58, 2.4], [96, 70, 1.8], [61, 62, 1.5], [113, 40, 1.5]]) {
      ell(x, y, r, r, "#ffd850"); px(x - 1, y - 1, "#ffffff"); px(x + r, y + 1, "#a43c04");
    }
    line(64, 24, 82, 22, "#ffffff", 2); line(44, 39, 53, 30, "#ffffff"); line(42, 44, 41, 48, "#ffffff");
  }
  function frame() {
    for (const s of [-1, 1]) {
      const X = d => 82 + s * d;
      part(() => {
        tube([[X(53), 27], [X(55), 52], [X(50), 76]], 6, IR);
        tube([[X(53), 30], [X(48), 17], [X(34), 11], [X(22), 14]], v => 6.4 - v * 3.4, IR, 0.03);
        tube([[X(50), 74], [X(41), 87], [X(24), 93], [X(8), 90]], v => 6.6 - v * 1.6, IR);
        tube([[X(56), 52], [X(68), 52]], v => 6 - v * 5, IR);
        tube([[X(49), 52], [X(38), 50]], v => 5 - v * 3.6, IR, 0.05);
      });
      part(() => ell(X(54), 52, 6, 8, AU));
      ell(X(54), 52, 2.6, 4, AM, 0, 0.2); px(X(54) - 1, 49, "#ffffff");
      for (const [x, y] of [[X(50), 30], [X(50), 74]]) { part(() => ell(x, y, 2.6, 2.6, AU), "#14121e"); px(x - 1, y - 1, "#ffffff"); }
    }
    part(() => {
      box(60, 85, 44, 13, 3, IR, 0.5, 4);
      poly([[68, 97], [96, 97], [90, 105], [74, 105]], IR, 0.4, 3);
    });
    line(62, 88, 101, 88, "#bcc2d6");
    for (const x of [66, 82, 98]) { ell(x, 92, 3, 3, AU); px(x - 1, 91, "#ffffff"); }
  }
  function art(t) {
    keep("haft", haft, 0, 0, null);
    const glow = Math.round(wave(t % 24, 24) * 2);
    keep("amber" + glow, () => amber(glow / 2), 0, 0, null);
    const gx = mod(t, 48) * 5 - 30;
    for (let y = 21; y < 82; y++) {
      const x = Math.round(gx + (80 - y) * 0.55);
      if (x > 46 && x < 116) { px(x, y, "#fff29c"); px(x + 1, y, "#ffffff"); px(x + 2, y, "#fff29c"); if (bayer(x, y) > 0.5) px(x + 5, y, "#ffd850"); }
    }
    keep("frame", frame, 0, 0, null);
    const sp = mod(t * 3, 144);
    if (sp < 44) for (const s of [-1, 1]) line(82 + s * 56, 30 + sp, 82 + s * 56, 36 + sp, "#ffffff");
    for (let i = 0; i < 4; i++) {
      const k = mod(t + i * 12, 48) / 48;
      const x = [22, 143, 30, 137][i] + Math.sin(k * TAU) * 3, y = [70, 66, 34, 30][i] - k * 14;
      spark(x, y, Math.sin(k * Math.PI) * 3.4, "#ffd850", "#a43c04");
    }
    twinkle(t, 12, 110, 26, 6, "#ffffff", "#d46406");
    twinkle(t, 34, 34, 22, 5, "#ffffff", "#403e54");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return eq_amber_fossil_hammer_hi;
},
function(){
const nat_skeleton_flower_diphylleia_hi = (() => {
  // 雨に透けるサンカヨウ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const LF = M(["#082420", "#103828", "#1a5030", "#286c34", "#3c8a38", "#5caa40", "#8ccc54"], TX.leaf, 0.4);
  const WT = M(["#7c82a8", "#a8aecc", "#d0d4ea", "#eef0fa", "#ffffff"], TX.grain);
  const CL = M(["#4c9480", "#70b8a4", "#98d8c8", "#c4f0e8", "#eefffc"], null, 1.4);

  function leaf(dir) {
    const P = (x, y) => [82 + dir * x * 0.91, y];
    const outline = [P(1, 72), P(15, 60), P(34, 55), P(44, 62), P(58, 61), P(57, 75), P(72, 83), P(63, 93), P(70, 108), P(54, 110), P(50, 124), P(36, 119), P(24, 132), P(14, 118), P(2, 112)];
    part(() => poly(outline, LF, dir < 0 ? 0.56 : 0.44, 4, 0.5));
    const hub = P(5, 99);
    for (const [x, y] of [[54, 65], [66, 85], [64, 106], [46, 118], [26, 126], [32, 60], [14, 66]]) {
      const e = P(x, y), mid = [(hub[0] + e[0]) / 2 + dir * 1, (hub[1] + e[1]) / 2 - 4];
      const vein = bez(hub, mid, mid, e, 10);
      path(vein, "#8ccc54");
      path(vein.map(p => [p[0], p[1] + 1]), "#103828");
      for (const k of [4, 7]) {
        const [vx, vy] = vein[k];
        line(vx, vy, vx + dir * 6, vy - 7, "#5caa40"); line(vx, vy, vx + dir * 8, vy + 3, "#5caa40");
      }
    }
  }
  function flower(cx, cy, R, glass) {
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU - Math.PI / 2 + 0.24;
      const ex = cx + Math.cos(a) * R * 0.6, ey = cy + Math.sin(a) * R * 0.55, r = R * 0.45;
      const clear = glass > (i * 5 % 6) / 6 + 0.04;
      part(() => {
        if (clear) {
          const ca = Math.cos(a), sa = Math.sin(a);
          scan(ex - r - 2, ey - r - 2, ex + r + 2, ey + r + 2, (x, y) => {
            const u = ((x - ex) * ca + (y - ey) * sa) / (r * 1.14), v = ((y - ey) * ca - (x - ex) * sa) / r;
            const d = u * u + v * v;
            if (d > 1) return 0;
            if (d > 0.72) return C("#e4fffa");
            if (bayer(x, y) < 0.4) return tone(LF, 0.62 - d * 0.2, x, y);
            return tone(CL, 0.5 - u * ca * 0.2 - v * 0.25 + d * 0.2, x, y);
          });
        } else ell(ex, ey, r * 1.14, r, WT, a, 0.1);
      }, clear ? "#2c7464" : "#50588c");
      const tip = [cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.85];
      line(cx, cy, tip[0], tip[1], clear ? "#ffffff" : "#c4c8e4");
      for (const s of [-1, 1]) line(cx + Math.cos(a) * R * 0.35, cy + Math.sin(a) * R * 0.32, ex + Math.cos(a + s * 1.25) * r * 0.62, ey + Math.sin(a + s * 1.25) * r * 0.58, clear ? "#c4f0e8" : "#d0d4ea");
      if (clear) { rect(ex - r * 0.45, ey - r * 0.45, 2, 2, "#ffffff"); px(ex + r * 0.35, ey + r * 0.3, "#ffffff"); }
    }
    part(() => ell(cx, cy, R * 0.22, R * 0.2, M(["#3c6414", "#6c9c1c", "#a4cc30", "#dcf070"], null, 1)), "#2c4408");
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.5, x = cx + Math.cos(a) * R * 0.36, y = cy + Math.sin(a) * R * 0.32;
      line(cx + Math.cos(a) * R * 0.18, cy + Math.sin(a) * R * 0.16, x, y, "#e0e8a0");
      part(() => ell(x, y, 2.4, 2, "#ffcc1c"), "#8c6408"); px(x - 1, y - 1, "#fff6a0");
    }
  }
  function drop(x, y, s) {
    part(() => {
      ell(x, y, 3.2 * s, 3.8 * s, M(["#2868b0", "#4c9ce0", "#8cd0fc", "#dcf6ff"]));
      poly([[x - 2.4 * s, y - 2 * s], [x, y - 8 * s], [x + 2.4 * s, y - 2 * s]], "#8cd0fc");
    }, "#14447c");
    px(x - 1, y - 1, "#ffffff"); px(x - 1, y - 2, "#ffffff");
  }
  const amount = (k) => k < 8 ? 0 : k < 20 ? (k - 8) / 12 : k < 32 ? 1 : k < 44 ? (44 - k) / 12 : 0;
  function art(t) {
    keep("leaves", () => {
      tube(bez([80, 108], [76, 124], [84, 134], [80, 145]), 3.6, LF, 0.14);
      leaf(-1); leaf(1);
      tube(bez([82, 104], [70, 86], [52, 80], [46, 58]), 2.2, LF, 0.2);
      tube(bez([82, 104], [94, 84], [112, 82], [119, 54]), 2.2, LF, 0.2);
      tube(bez([82, 104], [84, 88], [80, 76], [82, 62]), 2.6, LF, 0.22);
    }, 0, 0, null);
    const specs = [[45, 54, 24, 16], [120, 49, 24, 32], [82, 62, 35, 0]];
    specs.forEach(([x, y, R, ph], i) => {
      const g = Math.round(amount(mod(t + ph, 48)) * 6) / 6;
      keep("f" + i + "_" + g, () => flower(x, y, R, g), 0, 0, null);
    });
    const falls = [[82, 44, 46], [120, 34, 30], [45, 38, 14], [136, 86, 22]];
    for (let i = 0; i < 4; i++) {
      const [x, land, at] = falls[i];
      const k = mod(t - at, 48);
      if (k < 9) drop(x + (i === 0 ? 7 : 0), 18 + (land - 18) * (k / 9) * (k / 9), 1);
      else if (k < 16) {
        const d = k - 8, ox = x + (i === 0 ? 7 : 0);
        for (const [ux, uy] of [[-1.8, -0.7], [1.8, -0.7], [-0.8, -1.6], [0.8, -1.6]]) {
          part(() => rect(ox + ux * d * 1.6, land + uy * d * 1.8 + d * d * 0.24, 2, 2, "#8cd0fc"), "#1c5c9c");
        }
      }
    }
    for (const [x, y] of [[29, 92], [131, 104], [52, 115], [110, 72]]) {
      ell(x, y, 3.6, 3, M(["#3c8cb0", "#8cd4ec", "#e8fcff"])); px(x - 1, y - 1, "#ffffff"); line(x - 1, y + 3, x + 2, y + 3, "#082420");
    }
    twinkle(t, 20, 70, 52, 5, "#ffffff", "#4c9480");
    twinkle(t, 38, 38, 48, 4, "#ffffff", "#4c9480");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_skeleton_flower_diphylleia_hi;
},
function(){
const mon_honeycomb_golem_hi = (() => {
  // 黄金の巣板でできた蜂蜜ゴーレム　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const HN = M(["#3c1402", "#682a04", "#9c4a06", "#cc7408", "#eea010", "#ffc424", "#ffe050", "#fff6a8"]);
  const HY = M(["#7c3004", "#b45a04", "#e08808", "#ffb014", "#ffd030", "#ffee80"], null, 1.6);
  const CELL = 18;

  function hexAt(x, y, ox, oy) {
    let best = 999, second = 999, hx = 0, hy = 0;
    const row = Math.round((y - oy) / (CELL * 0.866));
    for (let r = row - 1; r <= row + 1; r++) {
      const off = ox + (r & 1) * CELL / 2;
      const c = Math.round((x - off) / CELL);
      for (let i = c - 1; i <= c + 1; i++) {
        const cx = off + i * CELL, cy = oy + r * CELL * 0.866, d = Math.hypot(x - cx, y - cy);
        if (d < best) { second = best; best = d; hx = cx; hy = cy; } else if (d < second) second = d;
      }
    }
    return { gap: second - best, dx: x - hx, dy: y - hy };
  }
  function combBall(cx, cy, rx, ry, face) {
    part(() => {
      scan(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d > 1) return 0;
        let l = light(u, v, Math.sqrt(1 - d), 0.6) + 0.04;
        if (face && Math.pow((x - cx) / 32, 2) + Math.pow((y - cy - 5) / 22, 2) < 1) return tone(HN, l * 0.5 + 0.45, x, y);
        const h = hexAt(x, y, cx + 9, cy - 1);
        if (h.gap < 2.2) return tone(HN, l * 0.5 - 0.08, x, y);
        if (h.gap < 4.4) return tone(HN, l + (h.dy + h.dx * 0.6 < 0 ? -0.18 : 0.3), x, y);
        return tone(HN, l + 0.08 - h.dy * 0.018 - h.dx * 0.008, x, y);
      });
    }, "#3c1402");
    if (face) arc(cx, cy + 5, 32, 22, 0, TAU, "#9c4a06");
  }
  function hexLimb(x, y, r) {
    part(() => {
      const p = [];
      for (let i = 0; i < 6; i++) p.push([x + Math.cos(i * Math.PI / 3) * r, y + Math.sin(i * Math.PI / 3) * r * 0.92]);
      poly(p, HN, 0.6, 5, 0.5);
    }, "#3c1402");
    const q = [];
    for (let i = 0; i <= 6; i++) q.push([x + Math.cos(i * Math.PI / 3) * r * 0.52, y + Math.sin(i * Math.PI / 3) * r * 0.48]);
    path(q, "#9c4a06", 2); path(q.slice(3, 6), "#ffee80");
  }
  function face(blink) {
    const cx = 82, cy = 82;
    for (const s of [-1, 1]) {
      const x = cx + s * 17, y = cy + 1;
      if (blink) { arc(x, y + 3, 7, 6, Math.PI + 0.3, TAU - 0.3, "#3c1408", 3); }
      else {
        part(() => ell(x, y, 6.5, 8.5, M(["#200804", "#3c1408", "#5c2410"])), "#682a04");
        rect(x - 3, y - 5, 4, 4, "#ffffff"); rect(x + 1, y + 3, 2, 2, "#ffb450");
      }
      ell(cx + s * 27, cy + 12, 6, 3.4, M(["#e85c38", "#ff8460", "#ffac88"]));
    }
    part(() => {
      poly([[72, cy + 12], [78, cy + 15], [86, cy + 15], [92, cy + 12], [89, cy + 20], [82, cy + 23], [75, cy + 20]], "#5c1c10");
    }, "#3c1408");
    ell(82, cy + 20, 4.5, 2.2, "#f4606c");
  }
  function honey(drip) {
    const top = 32;
    part(() => {
      poly([[47, top + 14], [56, top + 2], [70, top - 3], [94, top - 3], [110, top + 3], [118, top + 15], [112, top + 19], [106, top + 16], [104, top + 22], [96, top + 17], [80, top + 16], [66, top + 18], [56, top + 17]], HY, 0.6, 6, 0.4);
      for (const [x, y, len, r] of [[61, top + 14, 19 - drip, 4.6], [101, top + 14, 13 + drip, 4.6], [113, top + 14, 6 + drip, 3], [74, top + 14, 4 + drip * 0.5, 3.4]]) {
        tube([[x, y], [x, y + len]], v => r * (0.85 - Math.sin(v * Math.PI) * 0.3) + v * v * 1.6, HY);
      }
    }, "#682a04");
    path(bez([58, top + 9], [66, top], [80, top - 2], [94, top + 1]), "#fff6a8", 2);
    for (const [x, y] of [[59, top + 30 - drip], [99, top + 24 + drip], [106, top + 9], [54, top + 12]]) { rect(x, y, 2, 3, "#ffffff"); }
    tube(bez([83, top - 2], [80, top - 14], [88, top - 18], [93, top - 13]), v => 4 - v * 2.6, HY);
  }
  function art(t) {
    const p = t % 24;
    const s = wave(p, 24);
    const sq = Math.round(s * 2);
    part(() => ell(82, 148, 48 + sq * 2, 3.5, "#b08c70"), null);
    keep("feet", () => { hexLimb(56, 138, 14); hexLimb(108, 138, 14); }, 0, 0, null);
    for (const d of [-1, 1]) {
      const y = 100 + sq - Math.round(s * d * 4);
      keep("hand" + d, () => hexLimb(82 + d * 55, 100, 13), d * Math.max(0, sq), y - 100, null);
    }
    const blink = t >= 21 && t <= 24;
    const drip = Math.round(3 + 3 * wave(t, 48));
    keep("head" + sq, () => combBall(82, 82 + sq, 50 + sq, 50 - sq, true), 0, 0, null);
    keep("face" + blink, () => face(blink), 0, sq, null);
    keep("honey" + drip, () => honey(drip), 0, 2 * sq, null);
    const k = mod(t, 48) / 48;
    if (k > 0.45) {
      const y = 57 + (k - 0.45) * 150;
      if (y < 140) part(() => { ell(137, y, 3.2, 4, HY); poly([[135, y - 2], [137, y - 8], [139, y - 2]], "#ffc424"); px(136, y - 1, "#ffffff"); }, "#682a04");
    }
    twinkle(t, 4, 30, 44, 6, "#ffee80", "#9c4a06");
    twinkle(t, 18, 138, 38, 5, "#ffee80", "#9c4a06");
    twinkle(t, 32, 25, 126, 4, "#ffee80", "#9c4a06");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_honeycomb_golem_hi;
},
function(){
const char_umbrella_craftsman_hi = (() => {
  // 色和紙を貼る和傘職人　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const RD = M(["#4c0418", "#780a22", "#a81428", "#d4262c", "#f04838", "#ff7850", "#ffb080"], TX.paper);
  const NV = M(["#0c1030", "#161e48", "#243066", "#354686", "#4c62a6", "#7490c8"], TX.weave);
  const SK = M(["#8c4438", "#bc6c54", "#e09474", "#f8b894", "#ffd4b4", "#ffe8d4"], null, 0.4);
  const HR = M(["#100a14", "#221822", "#3a2c34", "#584850", "#807078"], TX.fur, 0.5);
  const BM = M(["#5c3414", "#8c5c24", "#bc8a3c", "#e4b860", "#fce094"], TX.woodV, 0.4);
  const OB = M(["#3c3024", "#645440", "#8c7a58", "#b4a478", "#dccc9c"], TX.weave);
  const UX = 99, UY = 66, UR = 54;

  function umbrella(rot) {
    part(() => tube([[UX - 2, UY + 4], [142, 146]], 3.2, BM));
    const n = 20, pts = [];
    for (let i = 0; i < n; i++) {
      const a = rot + i * TAU / n;
      pts.push([UX + Math.cos(a) * UR, UY + Math.sin(a) * UR * 0.97]);
    }
    part(() => {
      scan(UX - UR, UY - UR, UX + UR, UY + UR, (x, y) => {
        const dx = x - UX, dy = (y - UY) / 0.97, r = Math.hypot(dx, dy);
        const a = mod(Math.atan2(dy, dx) - rot, TAU / n) / (TAU / n);
        const edge = UR * (0.997 - Math.sin(a * Math.PI) * 0.012);
        if (r > edge) return 0;
        let l = 0.6 - (dx + dy) / (UR * 4.2) + (a - 0.5) * -0.3 + (a < 0.12 ? 0.14 : 0);
        if (r > UR - 6) l -= 0.14;
        if (r > 27 && r < 37) return tone(M(["#a07070", "#d0a8a0", "#f0d8c8", "#fff4e4", "#ffffff"], TX.paper), l, x, y);
        return tone(RD, l, x, y);
      });
    }, "#2c0410");
    for (let i = 0; i < n; i++) {
      line(UX, UY, pts[i][0], pts[i][1], "#6c0c1c");
      line(UX + 1, UY + 1, pts[i][0] + 1, pts[i][1] + 1, "#ff8c60");
      ell(pts[i][0], pts[i][1], 2, 2, "#2c1014"); px(pts[i][0] - 1, pts[i][1] - 1, "#e4b860");
    }
    arc(UX, UY, 27, 26, 0, TAU, "#a81428"); arc(UX, UY, 37, 36, 0, TAU, "#a81428");
    arc(UX, UY, UR - 8, UR - 9, 0, TAU, "#780a22");
    for (let i = 0; i < 10; i++) {
      const a = rot + (i + 0.5) * TAU / 10, x = UX + Math.cos(a) * 32, y = UY + Math.sin(a) * 31;
      for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; ell(x + Math.cos(b) * 2.4, y + Math.sin(b) * 2.4, 1.7, 1.7, "#e4587c"); }
      px(x, y, "#ffd040");
    }
    part(() => ell(UX, UY, 9, 9, M(["#140a10", "#2c1820", "#4c3038", "#785058", "#a87c80"], null, 1)), "#14060a");
    arc(UX, UY, 5.5, 5.5, 0, TAU, "#e4b860"); dot(UX, UY, 2, "#8c5c24"); px(UX - 1, UY - 1, "#fce094");
  }
  function man() {
    part(() => {
      poly([[12, 150], [15, 132], [28, 122], [62, 122], [82, 134], [90, 150]], NV, 0.5, 5, 0.3);
    });
    path(bez([20, 142], [36, 136], [52, 150], [80, 143]), "#0c1030", 2);
    path(bez([28, 130], [40, 140], [60, 136], [70, 134]), "#4c62a6");
    part(() => poly([[23, 90], [36, 82], [56, 83], [68, 96], [70, 129], [20, 130], [17, 105]], NV, 0.58, 6, 0.4));
    part(() => { poly([[33, 84], [46, 104], [59, 85], [54, 82], [46, 94], [39, 81]], M(["#8c90b8", "#c4c8e4", "#eef0fc", "#ffffff"]), 0.66, 2); });
    path([[32, 85], [46, 107], [61, 86]], "#7490c8", 2);
    line(46, 108, 44, 118, "#0c1030", 2);
    part(() => box(21, 116, 49, 11, 3, OB, 0.55, 3));
    line(23, 120, 68, 120, "#dccc9c"); line(23, 123, 68, 123, "#645440");
    for (const [x, y] of [[26, 98], [62, 108], [28, 137], [58, 143], [73, 140], [42, 129], [23, 112]]) {
      line(x - 2, y, x + 2, y, "#7490c8"); line(x, y - 2, x, y + 2, "#7490c8"); px(x - 2, y - 2, "#4c62a6"); px(x + 2, y + 2, "#4c62a6");
    }
    part(() => { box(40, 72, 13, 13, 3, SK, 0.4, 2); });
    part(() => ell(46, 59, 20, 22, SK, 0, 0.06), "#5c2420");
    part(() => ell(26, 63, 4, 6, SK), "#5c2420");
    px(26, 63, "#bc6c54"); px(26, 65, "#bc6c54");
    part(() => {
      poly([[24, 60], [23, 47], [30, 37], [42, 33], [55, 35], [65, 43], [68, 57], [63, 53], [60, 46], [50, 49], [40, 47], [31, 52], [29, 61]], HR, 0.55, 5, 0.4);
      ell(40, 31, 8, 6, HR);
    });
    path(bez([29, 47], [36, 38], [48, 37], [58, 43]), "#807078");
    for (const x of [39, 57]) {
      line(x - 5, 52, x + 4, 52, "#3a2c34", 2);
      part(() => { ell(x, 60, 7.5, 7, M(["#a8c8e8", "#d4ecfc", "#f4fcff"])); }, "#2c1c30");
      rect(x - 1, 58, 4, 5, "#1c0c14"); px(x, 59, "#ffffff");
      line(x - 5, 58, x - 2, 55, "#ffffff");
    }
    line(46, 59, 50, 59, "#2c1c30", 2); line(31, 59, 26, 61, "#2c1c30");
    line(49, 65, 51, 68, "#bc6c54"); line(48, 69, 51, 69, "#bc6c54");
    ell(33, 69, 4, 2.4, "#ff9488"); ell(62, 69, 3.4, 2.4, "#ff9488");
    path(bez([43, 74], [46, 77], [51, 77], [54, 73]), "#8c2c30", 2);
  }
  function pot() {
    part(() => {
      cyl(108, 134, 148, 13, 11, M(["#2c2c4c", "#4c5274", "#7c84a4", "#b4bcd4", "#e8eefc"], TX.grain, 1));
      ell(108, 148, 11, 3, "#4c5274");
    });
    part(() => ell(108, 134, 13, 4.5, M(["#7c84a4", "#b4bcd4", "#e8eefc"])), "#2c2c4c");
    ell(108, 134, 9.5, 2.8, "#f8f0d4"); ell(105, 133, 3, 1, "#ffffff");
    arc(108, 141, 12, 2.4, 0.2, Math.PI - 0.2, "#22408c", 2);
  }
  function brush(dx, dy) {
    const hx = 79 + dx, hy = 103 + dy;
    part(() => {
      tube(bez([57, 94], [66, 108], [70, 112], [hx - 2, hy + 2]), v => 9.5 - v * 3, NV, 0.05);
    });
    path(bez([56, 100], [63, 112], [70, 116], [hx - 3, hy + 7]), "#0c1030", 2);
    part(() => tube([[hx - 5, hy + 7], [hx + 12, hy - 13]], 2.2, BM));
    part(() => poly([[hx + 10, hy - 13], [hx + 18, hy - 23], [hx + 17, hy - 14], [hx + 14, hy - 9]], M(["#b4a890", "#e8e0c8", "#fffcf0"], TX.fur), 0.66, 2), "#4c2c14");
    px(hx + 17, hy - 21, "#c8dcf8"); px(hx + 18, hy - 23, "#ffffff");
    part(() => {
      ell(hx, hy, 6, 5.5, SK, -0.6);
      ell(hx + 4, hy - 3, 3.4, 2.4, SK, -0.7);
    }, "#5c2420");
    line(hx - 1, hy + 2, hx + 3, hy - 1, "#bc6c54");
  }
  function art(t) {
    const step = Math.round(wave(t, 48) * 6);
    keep("umb" + step, () => umbrella(0.15 + step * 0.028), 0, 0, null);
    keep("man", man, 0, 0, null);
    const bx = Math.round(wave(t % 16, 16) * 3), by = Math.round(wave(t % 16, 16, 1.6) * 2);
    keep("brush" + bx + "_" + by, () => brush(bx, by), 0, 0, null);
    keep("hand2", () => {
      part(() => ell(30, 126, 7, 5, SK, 0.4), "#5c2420");
      line(27, 126, 33, 128, "#bc6c54");
    }, 0, 0, null);
    keep("pot", pot, 0, 0, null);
    twinkle(t, 6, 76, 30, 6, "#ffffff", "#a81428");
    twinkle(t, 22, 134, 46, 5, "#ffffff", "#a81428");
    twinkle(t, 36, 124, 98, 5, "#fff4c0", "#780a22");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_umbrella_craftsman_hi;
},
function(){
const daily_glass_cruet_vinegar_spray_hi = (() => {
  // 銀蓋のオイルスプレー瓶　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const SV = M(["#22223c", "#444868", "#6c7294", "#9aa2be", "#c8d0e4", "#eef2fc", "#ffffff"], TX.brush, 1.4);
  const OL = M(["#4c3404", "#7c5a06", "#ac8608", "#d8b210", "#f4d428", "#ffec6c", "#fffac0"]);
  const GL = M(["#4c7c94", "#78acbc", "#a8d4dc", "#d4f0f0", "#ffffff"]);
  const LV = M(["#122c1c", "#24482c", "#406c34", "#649040", "#94b454", "#c4d878"], TX.leaf);
  const OV = M(["#10140c", "#283418", "#485c24", "#728834", "#a4b850", "#e0ec98"], null, 1.4);

  function bottle() {
    const half = (y) => y < 62 ? 15 : y < 80 ? 15 + (y - 62) / 18 * 15 - Math.sin((y - 62) / 18 * TAU) * 1.6 : y < 140 ? 30 : 30 - Math.pow((y - 140) / 9, 2) * 8;
    part(() => {
      for (let y = 52; y <= 149; y++) {
        const r = half(y);
        for (let x = Math.ceil(58 - r); x <= 58 + r; x++) {
          const u = (x - 58) / r;
          const rim = Math.abs(u) > 0.86;
          if (y > 144 || rim) px(x, y, tone(GL, 0.42 - u * 0.34 + (y > 146 ? 0.2 : 0), x, y));
          else if (y < 76) px(x, y, tone(GL, 0.72 - Math.abs(u + 0.3) * 0.34, x, y));
          else {
            let l = light(u, 0, Math.sqrt(1 - u * u), 0) * 0.75 + 0.18;
            if (u > 0.45 && u < 0.72) l += 0.2;
            l += (noise(x * 0.09, y * 0.09) - 0.5) * 0.12;
            px(x, y, tone(OL, l, x, y));
          }
        }
      }
    }, "#1c3c50");
  }
  function glassShine() {
    line(33, 84, 33, 138, "#ffffff", 2); line(37, 86, 37, 112, "#fffac0"); line(37, 118, 37, 122, "#fffac0");
    line(81, 90, 81, 134, "#ffec6c");
    line(47, 56, 47, 66, "#ffffff", 2);
    arc(58, 146, 22, 2.5, 0.3, 2.84, "#d4f0f0");
    part(() => box(38, 96, 40, 32, 4, M(["#b49c74", "#d8c8a0", "#f0e4c4", "#fffaec"], TX.paper), 0.7, 3), "#6c5428");
    box(41, 99, 34, 26, 3, "#4c7030"); box(43, 101, 30, 22, 2, M(["#d8c8a0", "#f0e4c4", "#fffaec"], TX.paper), 0.7, 0);
    path(bez([47, 119], [54, 116], [62, 110], [69, 105]), "#406c34", 2);
    for (const [x, y, a] of [[53, 112, -1.2], [58, 117, 0.2], [62, 107, -1.3], [65, 112, 0.1]]) ell(x, y, 5, 2.2, LV, a, 0.1);
    for (const [x, y] of [[50, 107], [68, 118]]) { ell(x, y, 3, 3.8, OV); px(x - 1, y - 2, "#ffffff"); }
  }
  function collar() {
    part(() => { cyl(58, 40, 53, 17, 17, SV); ell(58, 40, 17, 4, SV, 0, 0.12); });
    for (let x = 43; x <= 73; x += 4) { line(x, 43, x, 51, "#444868"); line(x + 1, 43, x + 1, 51, "#eef2fc"); }
    arc(58, 53, 17, 3.5, 0, Math.PI, "#444868");
  }
  function pump(p) {
    part(() => cyl(58, 24 + p, 39, 6, 6, SV, 0.04));
    part(() => {
      poly([[38, 16 + p], [48, 11 + p], [72, 12 + p], [86, 17 + p], [86, 27 + p], [70, 30 + p], [48, 30 + p], [40, 26 + p]], SV, 0.58, 6, 0.4);
    });
    line(44, 17 + p, 50, 14 + p, "#ffffff", 2); line(52, 14 + p, 70, 15 + p, "#eef2fc");
    line(46, 27 + p, 72, 27 + p, "#6c7294");
    part(() => ell(87, 22 + p, 3, 5.5, SV), "#10101c");
    ell(88, 22 + p, 1.2, 2.2, "#10101c");
  }
  function sprig() {
    part(() => {
      tube(bez([90, 149], [108, 138], [130, 128], [146, 100]), 2.2, M(["#3c2c14", "#645024", "#948044"], TX.woodV));
    });
    for (const [x, y, a, len] of [[98, 143, -2.0, 12], [101, 142, 0.25, 13], [114, 134, -2.1, 14], [118, 132, 0.05, 14], [128, 125, -2.4, 13], [134, 120, -0.1, 12], [138, 113, -2.5, 12], [146, 101, -1.2, 11], [144, 106, -0.3, 9]]) {
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      part(() => ell(ex, ey, len, len * 0.3, LV, a, 0.06));
      line(x, y, ex + Math.cos(a) * len * 0.75, ey + Math.sin(a) * len * 0.75, "#c4d878");
    }
    for (const [x, y, r] of [[106, 144, 7], [121, 141, 6.4], [132, 130, 5.6]]) {
      line(x, y - r - 3, x, y - r, "#645024", 2);
      part(() => ell(x, y, r * 0.86, r, OV), "#10140c");
      rect(x - r * 0.45, y - r * 0.55, 2, 2, "#ffffff");
    }
  }
  function art(t) {
    const k = mod(t, 24);
    const press = k < 3 ? k * 2 : k < 9 ? 6 : k < 12 ? (12 - k) * 2 : 0;
    keep("bottle", bottle, 0, 0, null);
    const amp = k < 14 ? 1.8 : 0.8;
    const surf = (x) => Math.round(79 + wave(k, 24, x * 0.19) * amp);
    for (let x = 30; x <= 86; x++) {
      const s = surf(x);
      for (let y = 75; y < s; y++) px(x, y, tone(GL, 0.7 - Math.abs((x - 58) / 30 + 0.3) * 0.34, x, y));
      px(x, s, "#fffac0"); px(x, s + 1, "#ffec6c");
    }
    line(55, 52, 55, 142, "#d8e8c8"); line(56, 52, 56, 142, "#8c9450"); line(54, 52, 54, 76, "#4c7c94");
    for (let i = 0; i < 7; i++) {
      const u = mod(t + i * 48 / 7, 48) / 48, x = 36 + (i * 17) % 46 + Math.sin(u * TAU * 2) * 2, y = 140 - u * 56;
      ell(x, y, i % 3 ? 1.5 : 2.4, i % 3 ? 1.5 : 2.4, "#ffec6c"); px(x - 1, y - 1, "#ffffff");
    }
    keep("shine", glassShine, 0, 0, null);
    keep("collar", collar, 0, 0, null);
    keep("pump" + press, () => pump(press), 0, 0, null);
    keep("sprig", sprig, 0, 0, null);
    const m = k - 2;
    if (m >= 0 && m < 20) {
      const reach = 1 - Math.pow(1 - Math.min(1, m / 9), 2), fade = m > 9 ? (m - 9) / 11 : 0;
      part(() => {
        for (let i = 0; i < 130; i++) {
          if (hash(i, 101) < fade) continue;
          const u = hash(i, 102), v = hash(i, 103) - 0.5;
          const d = (5 + u * 52) * reach;
          const x = 92 + d + fade * 3, y = 28 + v * d * 0.78 + u * u * 8 + fade * 12;
          const big = i % 7 === 0 && m < 14;
          if (big) ell(x, y, 2, 2, "#ffd820");
          else { px(x, y, i % 4 ? "#f4c414" : "#fff08c"); if (i % 3 === 0 && m < 12) px(x + 1, y, "#ffd820"); }
        }
      }, m < 10 ? "#a47808" : null);
      if (m < 8) puff(100 + m * 4, 29 + m, 5 + m, "#fffac0", 0.4);
    }
    twinkle(t, 4, 78, 82, 5, "#ffffff", "#ac8608");
    twinkle(t, 16, 45, 45, 5, "#ffffff", "#444868");
    twinkle(t, 30, 34, 92, 6, "#ffffff", "#7c5a06");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_glass_cruet_vinegar_spray_hi;
},
function(){
const fx_firefly_lantern_spiral_hi = (() => {
  // 蛍火が集う螺旋の光　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const CORE = ["#fffff4", "#fdffc8", "#eaff78", "#c8f03c", "#92cc28", "#5c9c28", "#336c30"];
  const FLY = [];
  for (let i = 0; i < 16; i++) FLY.push(i);

  function path2(i, v) {
    const a = i * 2.39996 + v * 3.5;
    const r = 68 - Math.pow(v, 0.9) * 47;
    return [82 + Math.cos(a) * r, 82 + Math.sin(a) * r * 0.95];
  }
  function orb(beat) {
    const R = 21 + beat;
    part(() => {
      scan(82 - R - 11, 82 - R - 11, 82 + R + 11, 82 + R + 11, (x, y) => {
        const d = Math.hypot(x - 81, y - 81);
        if (d <= R) {
          let k = d / R * 5.4 + (bayer(x, y) - 0.5) * 0.9 + (noise(x * 0.18, y * 0.18) - 0.5) * 1.3;
          return C(CORE[clamp(Math.floor(k), 0, 5)]);
        }
        const q = (d - R) / 11;
        if (q < 1 && bayer(x, y) > q * 0.85 + 0.18) return C(q < 0.4 ? "#b4e434" : q < 0.7 ? "#80b828" : "#548c2c");
        return 0;
      });
    }, null);
    arc(82, 82, R - 3, R - 3, 3.45, 4.35, "#ffffff", 2);
  }
  function art(t) {
    const beat = Math.round(wave(t, 24) * 2);
    for (let arm = 0; arm < 3; arm++) {
      for (let i = 0; i < 40; i++) {
        const v = i / 40, a = arm * TAU / 3 + v * 4.2 + t / 48 * TAU / 3, r = 62 - v * 34;
        if (mod(i - t / 2, 6) < 2) {
          const x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r * 0.95;
          px(x, y, i < 14 ? "#4c8c38" : i < 28 ? "#7cb430" : "#b4e434");
          if (i > 24) px(x + 1, y, "#7cb430");
        }
      }
    }
    keep("orb" + beat, () => orb(beat), 0, 0, null);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + t / 48 * TAU / 8;
      const len = 7 + (i % 2 ? beat : -beat) * 2;
      line(82 + Math.cos(a) * 34, 82 + Math.sin(a) * 34, 82 + Math.cos(a) * (34 + len), 82 + Math.sin(a) * (34 + len), "#a4d830", i % 2 ? 1 : 2);
    }
    spark(82, 82, 13 + beat * 2, "#ffffff", "#c8f03c");
    const list = FLY.map(i => [i, mod(i * 0.381966 + t / 48, 1)]).sort((a, b) => a[1] - b[1]);
    for (const [i, u] of list) {
      const size = u < 0.1 ? 0.45 + u * 5.5 : u > 0.9 ? (1 - u) * 6 + 0.4 : 1;
      for (let j = 14; j >= 1; j--) {
        const v = u - j * 0.012;
        if (v < 0) continue;
        const [x, y] = path2(i, v);
        const r = (1 - j / 16) * 2.3 * size;
        if (j > 9) px(x, y, "#4c8c38"); else dot(x, y, r, j > 5 ? "#78b02c" : "#b4e434");
      }
      const [x, y] = path2(i, u);
      const r = 4.2 * size;
      part(() => {
        ell(x, y, r, r, "#c8f03c");
        ell(x - 0.4, y - 0.4, r * 0.68, r * 0.68, "#f4ff94");
        ell(x - 0.8, y - 0.8, r * 0.34, r * 0.34, "#ffffff");
      }, "#3c742c");
      if (r > 3) {
        const flap = (t + i) % 4 < 2 ? 0 : 2;
        const a = i * 2.39996 + u * 3.5;
        part(() => {
          for (const s of [-1, 1]) ell(x + Math.cos(a) * s * 6, y + Math.sin(a) * s * 6 - flap, 3, 1.8, "#e4f8ff", a + s * 0.5);
        }, "#4c84a0");
      }
    }
    twinkle(t, 6, 28, 30, 6, "#fdffc8", "#5c9c28");
    twinkle(t, 22, 136, 34, 5, "#fdffc8", "#5c9c28");
    twinkle(t, 34, 132, 134, 6, "#fdffc8", "#5c9c28");
    twinkle(t, 44, 30, 132, 4, "#fdffc8", "#5c9c28");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_firefly_lantern_spiral_hi;
},
function(){
const gui_crop_growth_stage_hi = (() => {
  // 三段階の農作成長UI　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const WD = M(["#321808", "#54280c", "#7c4214", "#a86020", "#d08634", "#ecac54", "#ffd484"], TX.woodH, 0.3);
  const PA = M(["#b48c54", "#d4b074", "#ecd098", "#f8e4b8", "#fff4d8"], TX.paper);
  const LF = M(["#14441c", "#247024", "#3c9c2c", "#68c434", "#9ce448", "#d4fc7c"], null, 0.6);
  const RB = M(["#48040c", "#7c0814", "#b4141c", "#e42c24", "#ff5c3c", "#ff9c70"], null, 1.4);
  const BR = M(["#2c160c", "#4c2814", "#74421e", "#9c622e"], TX.stone);
  const XS = [37, 82, 127];

  function frameArt() {
    part(() => box(9, 40, 146, 90, 12, WD, 0.55, 6, 0.3), "#24100a");
    box(15, 46, 134, 78, 8, M(["#321808", "#54280c", "#7c4214"], TX.woodH), 0.5, 0);
    part(() => box(17, 48, 130, 74, 7, PA, 0.66, 4, 0.3), "#54280c");
    line(24, 43, 140, 43, "#ffd484"); line(24, 127, 140, 127, "#54280c");
    for (const [x, y] of [[17, 48], [147, 48], [17, 122], [147, 122]]) {
      part(() => ell(x, y, 5, 5, M(["#6c4408", "#b88414", "#f0bc30", "#ffe480"], null, 1.4)), "#3c2004");
      line(x - 2, y - 2, x + 2, y + 2, "#8c6010");
    }
  }
  function medal(i, on, fresh) {
    const x = XS[i], y = 77;
    part(() => ell(x, y, 17, 17, on ? (fresh ? M(["#4c8c08", "#8cd820", "#ccff5c", "#f4ffc0"]) : LF) : WD), "#2c160a");
    part(() => ell(x, y, 13.5, 13.5, on ? M(["#8cc8e0", "#bce4f4", "#e4f8ff", "#ffffff"]) : M(["#9c8c78", "#bcac94", "#d4c8b0"], TX.grain), 0, 0.05), on ? "#1c5c24" : "#4c3018");
    arc(x, y, 11, 11, 3.3, 4.6, on ? "#ffffff" : "#ece0c8", 2);
    part(() => ell(x, 108, 6.5, 6.5, on ? M(["#1c6c14", "#3cac1c", "#7ce030", "#d4ff84"], null, 1.4) : M(["#3c2c24", "#5c4a3c", "#847060", "#a8947c"], null, 0.6)), "#2c160a");
    rect(x - 3, 105, 2, 2, on ? "#ffffff" : "#c4b49c");
  }
  function sprout(sw) {
    const x = XS[0];
    part(() => ell(x, 88, 11, 3.6, BR), "#2c160c");
    tube(bez([x, 87], [x - 1, 82], [x + 1, 78], [x + sw * 0.5, 75]), 1.6, LF);
    part(() => {
      ell(x - 6 + sw, 73, 7, 4.4, LF, 0.45, 0.1);
      ell(x + 7 + sw, 72, 7, 4.4, LF, -0.45, -0.02);
    }, "#14441c");
    line(x - 2 + sw, 75, x - 10 + sw, 71, "#d4fc7c"); line(x + 2 + sw, 75, x + 11 + sw, 70, "#9ce448");
  }
  function budling(sw) {
    const x = XS[1];
    part(() => ell(x, 88, 11, 3.6, BR), "#2c160c");
    tube(bez([x, 87], [x - 2, 80], [x + 2, 76], [x + sw, 70]), 1.7, LF);
    part(() => {
      ell(x - 7, 82, 6.6, 3.2, LF, 0.35, 0.08);
      ell(x + 7, 79, 6.6, 3.2, LF, -0.45, 0);
    }, "#14441c");
    part(() => {
      ell(x + sw, 69, 5.5, 7.5, M(["#8c1c4c", "#c44478", "#f078a4", "#ffacc8", "#ffe0ec"], null, 1));
      poly([[x + sw - 6, 69], [x + sw - 2, 73], [x + sw, 68], [x + sw + 2, 73], [x + sw + 6, 69], [x + sw + 4, 77], [x + sw - 4, 77]], LF, 0.55, 2);
    }, "#3c0c28");
    px(x + sw - 2, 65, "#ffffff"); px(x + sw - 2, 66, "#ffffff");
  }
  function fruit(sw) {
    const x = XS[2];
    part(() => ell(x, 89, 11, 3.6, BR), "#2c160c");
    part(() => { ell(x + sw * 0.5, 78, 11, 10.5, RB); }, "#3c0408");
    part(() => {
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; ell(x + sw * 0.5 + Math.cos(a) * 4.5, 69 + Math.sin(a) * 2.6, 4.6, 1.8, LF, a, 0.1); }
      tube([[x + sw * 0.5, 69], [x + sw + 2, 63]], 1.3, LF);
    }, "#14441c");
    ell(x + sw * 0.5 - 5, 74, 2.6, 2, "#ffffff"); px(x + sw * 0.5 - 6, 79, "#ffb498");
    for (const [dx, dy] of [[4, 77], [1, 83], [-4, 83], [7, 82]]) px(x + sw * 0.5 + dx, dy, "#ff9c70");
  }
  function arrow(x, on) {
    part(() => poly([[x - 4, 74], [x, 74], [x, 70], [x + 5, 77], [x, 84], [x, 80], [x - 4, 80]], on ? LF : WD, on ? 0.68 : 0.6, 2), on ? "#0c3010" : "#3c2008");
  }
  function leaf(x, y, d, sw) {
    part(() => poly([[x, y], [x + d * 8, y - 11 + sw], [x + d * 20, y - 12 + sw], [x + d * 27, y - 5 + sw], [x + d * 16, y + 1], [x + d * 6, y + 3]], LF, 0.55, 4, 0.4), "#0c3010");
    path(bez([x + d * 2, y], [x + d * 9, y - 5], [x + d * 17, y - 6 + sw], [x + d * 24, y - 6 + sw]), "#d4fc7c");
  }
  function art(t) {
    keep("frame", frameArt, 0, 0, null);
    const tt = mod(t + 36, 48), step = Math.floor(tt / 12);
    for (let i = 0; i < 3; i++) {
      const on = step === 3 || i <= step, fresh = step === i && tt % 12 < 4;
      keep("m" + i + on + fresh, () => medal(i, on, fresh), 0, 0, null);
    }
    const sw = Math.round(wave(t % 24, 24) * 1.6);
    keep("sprout" + sw, () => sprout(sw), 0, 0, null);
    keep("bud" + sw, () => budling(-sw), 0, 0, null);
    keep("fruit" + sw, () => fruit(sw), 0, 0, null);
    for (let i = 0; i < 2; i++) {
      const on = step === 3 || step > i;
      keep("arr" + i + on, () => arrow(i ? 104 : 59, on), 0, 0, null);
    }
    keep("leafL" + sw, () => { leaf(17, 41, 1, sw); }, 0, 0, null);
    keep("leafR" + sw, () => { leaf(147, 41, -1, -sw); }, 0, 0, null);
    if (step < 3) {
      twinkle(tt, step * 12 + 1, XS[step] + 15, 62, 7, "#ffffff", "#2c7a2c");
      twinkle(tt, step * 12 + 4, XS[step] - 15, 93, 5, "#ffffff", "#2c7a2c");
    } else {
      for (let i = 0; i < 3; i++) twinkle(tt, 36 + i * 2, XS[i] + 14, 61, 7, "#ffffff", "#2c7a2c");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_crop_growth_stage_hi;
},
function(){
const veh_london_black_cab_hi = (() => {
  // 丸いおでこの漆黒タクシー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), layers = [];
  const colors = new Map(), ramps = new Map(), sprites = new Map();
  let cur = main, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, cut = null, depth = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let v = colors.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, v);
    }
    return v;
  }
  function mix(a, b, k) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * k;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * k;
    const bl = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * k;
    return (0xff000000 | (Math.round(bl) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mod = (a, n) => ((a % n) + n) % n;
  const wave = (t, p, ph = 0) => Math.sin(t / p * TAU + ph);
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
  const TX = {
    grain: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.1 + (hash(x, y) - 0.5) * 0.06,
    stone: (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.24 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.95 ? 0.17 : hash(x, y) < 0.06 ? -0.17 : 0),
    woodH: (x, y) => { const w = y * 0.3 + noise(x * 0.045, y * 0.1) * 4; const f = w - Math.floor(w); return (f < 0.17 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.1, y * 0.8) - 0.5) * 0.1; },
    woodV: (x, y) => { const w = x * 0.34 + noise(x * 0.1, y * 0.045) * 4; const f = w - Math.floor(w); return (f < 0.18 ? -0.14 : f > 0.82 ? 0.06 : 0) + (noise(x * 0.8, y * 0.1) - 0.5) * 0.1; },
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.045 : -0.045) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.1,
    fur: (x, y) => (noise(x * 0.7 + y * 0.3, y * 0.26) - 0.5) * 0.3 + (noise(x * 0.3, y * 0.75) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.9, y * 0.07) - 0.5) * 0.13,
    paper: (x, y) => (noise(x * 0.25, y * 0.25) - 0.5) * 0.09 + (hash(x, y) > 0.94 ? -0.08 : 0),
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.14 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.07
  };
  function ramp(list) {
    const key = list.join();
    let r = ramps.get(key);
    if (r) return r;
    r = [];
    for (let i = 0; i < list.length - 1; i++) r.push(C(list[i]), mix(C(list[i]), C(list[i + 1]), 0.5));
    r.push(C(list[list.length - 1]));
    ramps.set(key, r);
    return r;
  }
  function M(list, tex, spec) { return { r: ramp(list), tex: tex || null, spec: spec || 0 }; }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  function tone(m, l, x, y) {
    if (m.tex) l += m.tex(x, y);
    const r = m.r, n = r.length, k = Math.floor(l * (n - 1) + 0.2 + 0.6 * bayer(x, y));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  const isFlat = m => typeof m === "string" || typeof m === "number";

  function put(x, y, c) {
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (cut && !cut(x, y)) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor(x0)), xb = Math.min(N - 1, Math.ceil(x1));
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(N - 1, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
      const c = fn(x, y);
      if (c) put(x, y, c);
    }
  }
  function light(nx, ny, nz, spec) {
    const d = -0.48 * nx - 0.6 * ny + 0.64 * nz;
    let l = 0.2 + 0.7 * (d > 0 ? d : 0);
    if (ny > 0.3 && nz < 0.6) l += 0.1;
    if (spec) {
      const h = -0.27 * nx - 0.34 * ny + 0.9 * nz;
      if (h > 0.93) l += (h - 0.93) * 8 * spec;
    }
    return l;
  }
  function ell(cx, cy, rx, ry, m, rot = 0, bias = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1, flat = isFlat(m);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return C(m);
      return tone(m, light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m.spec) + bias, x, y);
    });
  }
  function poly(p, m, base = 0.56, bevel = 3, grad = 0.3) {
    let a = 999, b = 999, c = -999, d = -999, area = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], s = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area += q[0] * s[1] - s[0] * q[1];
    }
    const o = area > 0 ? 1 : -1, flat = isFlat(m);
    const edges = p.map((q, i) => {
      const s = p[(i + 1) % p.length], dx = s[0] - q[0], dy = s[1] - q[1], L = Math.hypot(dx, dy) || 1;
      return [q[0], q[1], dx, dy, L * L, o * dy / L, -o * dx / L];
    });
    for (let y = Math.ceil(b); y <= Math.floor(d); y++) {
      const sy = clamp(y, b + 0.01, d - 0.01), xs = [];
      for (const e of edges) {
        const y0 = e[1], y1 = e[1] + e[3];
        if ((y0 <= sy) !== (y1 <= sy)) xs.push(e[0] + (sy - y0) * e[2] / e[3]);
      }
      xs.sort((i, j) => i - j);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        if (flat) { put(x, y, C(m)); continue; }
        let l = base + grad * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bevel) {
          let best = bevel, hit = null;
          for (const e of edges) {
            let s = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / (e[4] || 1);
            s = s < 0 ? 0 : s > 1 ? 1 : s;
            const dist = Math.hypot(x - e[0] - s * e[2], y - e[1] - s * e[3]);
            if (dist < best) { best = dist; hit = e; }
          }
          if (hit) l += (-0.55 * hit[5] - 0.75 * hit[6]) * 0.34 * (1 - best / (bevel + 0.5));
        }
        put(x, y, tone(m, l, x, y));
      }
    }
  }
  function box(x, y, w, h, r, m, base, bevel, grad) {
    const p = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 3; i++) { const q = a + i * Math.PI / 6; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0);
    corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(p, m, base, bevel, grad);
  }
  function cyl(cx, y0, y1, r0, r1, m, bias = 0) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      const r = r0 + (r1 - r0) * (y - y0) / (y1 - y0 || 1);
      for (let x = Math.ceil(cx - r); x <= Math.floor(cx + r); x++) {
        const u = (x - cx) / (r + 0.3);
        put(x, y, isFlat(m) ? C(m) : tone(m, light(u, -0.08, Math.sqrt(Math.max(0, 1 - u * u)), m.spec) + bias, x, y));
      }
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, q = 1 - s, a = q * q * q, b = 3 * q * q * s, c = 3 * q * s * s, d = s * s * s;
      out.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return out;
  }
  // 折れ線に沿った丸い筒。radius と material は始点0〜終点1の関数でもよい
  function tube(pts, radius, m, bias = 0) {
    const segs = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      segs.push([a[0], a[1], dx, dy, L, total]);
      total += L;
    }
    const rad = typeof radius === "function" ? radius : () => radius;
    let a = 999, b = 999, c = -999, d = -999, R = 0;
    for (let i = 0; i <= 10; i++) R = Math.max(R, rad(i / 10));
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
    scan(a - R, b - R, c + R, d + R, (x, y) => {
      let best = 1, bx = 0, by = 0, bs = -1;
      for (const g of segs) {
        let s = ((x - g[0]) * g[2] + (y - g[1]) * g[3]) / (g[4] * g[4] || 1);
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - g[0] - s * g[2], ey = y - g[1] - s * g[3], d2 = ex * ex + ey * ey;
        if (d2 > (R + 1) * (R + 1)) continue;
        const along = (g[5] + s * g[4]) / (total || 1), r = rad(along), q = d2 / (r * r);
        if (q <= best) { best = q; bx = ex / r; by = ey / r; bs = along; }
      }
      if (bs < 0) return 0;
      const mm = typeof m === "function" ? m(bs, x, y) : m;
      if (isFlat(mm)) return C(mm);
      return tone(mm, light(bx, by, Math.sqrt(Math.max(0, 1 - best)), mm.spec) + bias, x, y);
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else dot(x, y, w / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (w === 1) px(x, y, c); else dot(x, y, w / 2, c);
    }
  }
  function dot(cx, cy, r, c) {
    const v = C(c);
    for (let y = Math.ceil(cy - r); y <= cy + r; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) put(x, y, v);
    }
  }
  function rect(x, y, w, h, c) {
    const v = C(c);
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, v);
  }
  // 別の層に描いて輪郭を付け、画素の一覧にする。edge が "auto" なら隣の色を暗くして輪郭にする
  function build(draw, edge, thick) {
    const before = cur, box0 = [bx0, by0, bx1, by1], clip = cut;
    const layer = layers[depth] || (layers[depth] = new Uint32Array(N * N));
    depth++;
    cur = layer; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    depth--;
    cur = before; cut = clip;
    const idx = [], col = [], dark = C("#170c24");
    if (bx1 >= 0) {
      const e = edge ? thick : 0;
      for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
        for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
          const i = y * N + x;
          if (layer[i]) { idx.push(i); col.push(layer[i]); continue; }
          for (let k = 1; k <= e; k++) {
            const n = layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N];
            if (n) { idx.push(i); col.push(edge === "auto" ? mix(n, dark, 0.66) : C(edge)); break; }
          }
        }
      }
      for (let y = by0; y <= by1; y++) layer.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
    [bx0, by0, bx1, by1] = box0;
    return { idx, col };
  }
  function blit(s, dx = 0, dy = 0) {
    for (let i = 0; i < s.idx.length; i++) {
      const x = s.idx[i] % N + dx, y = (s.idx[i] / N | 0) + dy;
      if (x < 1 || y < 1 || x > N - 2 || y > N - 2) continue;
      cur[y * N + x] = s.col[i];
      if (depth) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function part(draw, edge = "auto", thick = 1) { blit(build(draw, edge, thick)); }
  function keep(key, draw, dx = 0, dy = 0, edge = "auto", thick = 1) {
    let s = sprites.get(key);
    if (!s) { s = build(draw, edge, thick); sprites.set(key, s); }
    blit(s, dx, dy);
  }
  function spark(x, y, r, c = "#ffffff", edge = null) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.round(r / 3);
      for (let i = -k; i <= k; i++) { px(x + i, y + i, c); px(x + i, y - i, c); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  function twinkle(t, start, x, y, r, c, edge) {
    const k = mod(t - start, 48);
    if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge);
  }
  // 端をディザでほぐした粒の塊（煙・粉・湯気）
  function puff(cx, cy, r, c, dense = 1) {
    const v = C(c);
    scan(cx - r, cy - r, cx + r, cy + r, (x, y) => {
      const d = Math.hypot(x - cx, y - cy) / r;
      return d <= 1 && bayer(x, y) < (1.15 - d) * 2.2 * dense ? v : 0;
    });
  }
  function steam(x, y, h, t, ph, c = "#ffffff", c2 = "#cfd8ee") {
    for (let j = 0; j < 2; j++) {
      const k = mod(t / 48 * 2 + ph + j * 0.5, 1), len = h * 0.42 * Math.sin(Math.PI * (k * 0.86 + 0.07));
      for (let i = 0; i < len; i++) {
        const yy = y - k * h * 0.8 - i, xx = x + Math.sin((y - yy) * 0.17 + ph * 9) * (2 + k * 3);
        const w = Math.sin(Math.PI * (i + 0.5) / len) * 2.6 * (1 - k * 0.4);
        for (let q = -Math.round(w); q <= Math.round(w); q++) {
          if (Math.abs(q) > w * 0.6 && bayer(Math.round(xx + q), Math.round(yy)) > 0.45) continue;
          px(xx + q, yy, q > 0 ? c2 : c);
        }
      }
    }
  }

  const BK = M(["#07060f", "#100e1e", "#1b1930", "#2a2846", "#424266", "#6c709a", "#a8b0d4", "#eef2ff"], null, 1.6);
  const CH = M(["#383c5c", "#626884", "#949ab4", "#c4cade", "#eaeefc", "#ffffff"], TX.brush, 1.4);
  const TYRE = M(["#08070c", "#14121c", "#24222e", "#3a3846", "#5a5866"], TX.grain);

  function shell() {
    part(() => {
      poly([[12, 92], [20, 84], [28, 80], [34, 58], [40, 47], [50, 41], [72, 38], [93, 41], [103, 48], [112, 62], [120, 78], [136, 82], [146, 89], [149, 100], [149, 116], [143, 122], [19, 122], [13, 114]], BK, 0.3, 7, 0.34);
    }, "#04030a");
    path(bez([36, 58], [46, 39], [78, 37], [101, 48]), "#6c709a", 2);
    path(bez([44, 46], [54, 41], [66, 40], [78, 41]), "#eef2ff");
    path(bez([14, 94], [40, 80], [110, 86], [147, 93]), "#6c709a");
    path(bez([120, 80], [132, 81], [142, 86], [145, 91]), "#a8b0d4", 2);
    line(124, 83, 136, 85, "#eef2ff");
    path(bez([20, 106], [56, 101], [100, 104], [147, 103]), "#2a2846");
    const glass = (pts) => part(() => {
      poly(pts, M(["#24447c", "#386cac", "#5c9cd4", "#98ccec", "#dcf4ff"]), 0.56, 2, 0.6);
    }, "#a8b0d4");
    glass([[39, 56], [45, 48], [56, 46], [56, 76], [33, 76]]);
    glass([[61, 45], [82, 45], [82, 76], [61, 76]]);
    glass([[87, 46], [95, 49], [103, 62], [110, 76], [87, 76]]);
    for (const [x, y] of [[40, 66], [63, 60], [89, 62]]) {
      line(x, y + 8, x + 11, y - 9, "#dcf4ff", 2); line(x + 6, y + 8, x + 15, y - 6, "#ffffff");
    }
    part(() => {
      ell(95, 69, 6, 7, M(["#8c5040", "#c48868", "#f0b894"]));
      ell(95, 63, 7, 3.6, M(["#24161c", "#4c3038", "#785058"]));
    }, null);
    rect(92, 68, 2, 2, "#1c0c14"); rect(89, 76, 13, 3, "#2c3c6c");
    for (const x of [58, 84]) { line(x, 46, x, 118, "#04030a", 2); line(x + 2, 80, x + 2, 116, "#424266"); }
    line(32, 79, 112, 79, "#c4cade");
    for (const x of [63, 89]) { part(() => box(x, 87, 11, 4, 2, CH, 0.6, 1), "#04030a"); }
    part(() => box(69, 98, 11, 7, 2, M(["#8c90a8", "#d0d4e4", "#ffffff"]), 0.7, 1), "#383c5c");
    for (let x = 71; x < 78; x += 2) line(x, 100, x, 103, "#2a2846");
    part(() => tube([[52, 120], [112, 120]], 3.4, CH));
    part(() => box(138, 96, 13, 19, 4, CH, 0.55, 4), "#14142a");
    for (let y = 100; y < 114; y += 3) line(140, y, 149, y, "#383c5c");
    part(() => ell(128, 96, 8, 8, CH), "#14142a");
    ell(128, 96, 5.5, 5.5, M(["#d4c884", "#fff4b4", "#fffef0"])); rect(125, 92, 3, 3, "#ffffff");
    part(() => ell(140, 92, 3.4, 3.4, M(["#b86408", "#ffac20", "#ffe078"])), "#3c2004");
    part(() => box(13, 94, 6, 14, 2, M(["#6c0814", "#b41424", "#f04048", "#ff9488"], null, 1), 0.55, 2), "#24040a");
    for (const [x, w] of [[12, 16], [136, 17]]) part(() => box(x, 116, w, 9, 4, CH, 0.55, 3), "#14142a");
    part(() => box(103, 78, 7, 5, 2, CH, 0.6, 1), "#14142a");
    for (const x of [38, 122]) {
      part(() => {
        scan(x - 25, 98, x + 25, 126, (xx, yy) => {
          const d = Math.hypot(xx - x, (yy - 125) * 1.02);
          return d <= 25 && d >= 19 ? tone(BK, 0.5 - (xx - x) / 80 - (d - 19) / 30 + (d > 23 ? 0.25 : 0), xx, yy) : 0;
        });
      }, "#04030a");
      scan(x - 19, 106, x + 19, 126, (xx, yy) => Math.hypot(xx - x, yy - 125) < 19 ? C("#07060f") : 0);
    }
  }
  function wheel(a) {
    part(() => ell(0 + 40, 40, 17, 17, TYRE), "#04030a");
    arc(40, 40, 13.5, 13.5, 3.3, 4.7, "#5a5866");
    part(() => ell(40, 40, 10, 10, CH), "#14121c");
    ell(40, 40, 6.5, 6.5, M(["#626884", "#949ab4", "#c4cade"]));
    for (let i = 0; i < 6; i++) {
      const q = a + i * TAU / 6;
      line(40, 40, 40 + Math.cos(q) * 8, 40 + Math.sin(q) * 8, "#383c5c", 2);
    }
    ell(40, 40, 3, 3, CH); px(39, 39, "#ffffff");
  }
  function sign(on) {
    part(() => {
      box(57, 23, 31, 15, 5, on ? M(["#a84c04", "#dc7808", "#ffac18", "#ffd448", "#fff6a4"]) : M(["#54280c", "#7c3c0c", "#a45810", "#c87818"]), 0.6, 4, 0.3);
    }, "#2c1404");
    box(61, 27, 23, 7, 2, on ? "#fff8b8" : "#d8902c");
    for (let x = 64; x < 82; x += 4) rect(x, 29, 2, 3, "#7c3c0c");
    part(() => box(61, 36, 23, 5, 2, CH, 0.55, 1), "#14142a");
  }
  function art(t) {
    const p = t % 24;
    const b = -Math.round(Math.abs(wave(p, 24)) * 2);
    keep("shadow", () => ell(82, 141, 70, 5, "#9aa0ba"), 0, 0, null);
    const on = wave(t, 16) > -0.2;
    keep("sign" + on, () => sign(on), 0, b, null);
    if (on) {
      for (const [x0, y0, x1, y1] of [[52, 27, 42, 23], [52, 34, 43, 36], [93, 27, 103, 23], [93, 34, 102, 36], [72, 18, 72, 10], [59, 19, 55, 13], [86, 19, 90, 13]]) {
        line(x0, y0 + b, x1, y1 + b, "#ffac18", 2);
      }
    }
    keep("shell", shell, 0, b, null);
    const step = t % 4;
    for (const x of [38, 122]) keep("wheel" + step, () => wheel(step / 4 * TAU / 6), x - 40, 84, null);
    for (let i = 0; i < 3; i++) {
      const k = mod(t / 24 + i / 3, 1);
      if (k < 0.8) part(() => puff(21 - k * 6, 134 - k * 16, 8 - k * 5, "#eceff8", 1 - k * 0.5), "#8c92b0");
    }
    const gx = mod(t, 48) * 7 - 60;
    for (let i = 0; i < 14; i++) if (gx + i > 44 && gx + i < 112) px(gx + i, 95 - i, "#a8b0d4");
    twinkle(t, 12, 42, 47, 6, "#ffffff", "#424266");
    twinkle(t, 30, 130, 96, 7, "#ffffff", "#949ab4");
    twinkle(t, 40, 114, 79, 5, "#ffffff", "#424266");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_london_black_cab_hi;
}
]);
