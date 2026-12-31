window.pixelBatch("8651-hi",[
function(){
const street_harbor_life_ladder_hi = (() => {
  // 港の岸壁の救助はしご　12fps・48コマ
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

  const STONE = M(["#3c4054", "#575d72", "#737a8d", "#9299a8", "#b0b5be", "#cdcfd2"], TX.stone);
  const CAP = M(["#56566a", "#7a7a8a", "#a09ea6", "#c4c0bc", "#e2ddd2"], TX.stone);
  const YEL = M(["#6e3c08", "#a86a08", "#dc9a0c", "#ffc61a", "#ffe04a", "#fff6a6"], TX.grain, 0.5);
  const IRON = M(["#1c1a2a", "#34344a", "#56586e", "#8a8ea2"], TX.grain, 0.4);

  function wall() {
    rect(16, 34, 132, 100, "#34374a");
    for (let r = 0; r < 6; r++) {
      const y = 35 + r * 17, off = r % 2 ? 17 : 0;
      for (let x = 16 - off; x < 148; x += 34) {
        const a = Math.max(16, x + 1), b = Math.min(147, x + 33);
        if (b - a < 4) continue;
        box(a, y, b - a, 15, 3, STONE, 0.48 + hash(x, r) * 0.2, 3, 0.18);
      }
    }
  }
  function ladder() {
    for (let y = 45; y < 136; y += 13) {
      tube([[68, y], [96, y]], 2.6, YEL);
      line(70, y + 4, 95, y + 4, "#181a2c", 2);
    }
    for (const x of [66, 98]) {
      tube([[x, 138], [x, 24], [x + (x < 82 ? -3 : 3), 17], [x + (x < 82 ? -9 : 9), 16], [x + (x < 82 ? -13 : 13), 22], [x + (x < 82 ? -13 : 13), 30]], 4, YEL);
      for (const y of [52, 91]) {
        box(x - 6, y, 13, 6, 2, IRON, 0.55, 2);
        px(x - 4, y + 2, "#c8cce0"); px(x + 4, y + 2, "#c8cce0");
      }
      for (const [dy, len] of [[61, 4], [98, 7], [113, 3]]) line(x + 1, dy, x + 1, dy + len, "#b4601a");
    }
  }
  const surf = (x, t) => Math.round(122 + 3.2 * wave(t, 48, x * 0.09) + 1.6 * wave(t, 24, -x * 0.19));

  function art(t) {
    keep("wall", wall);
    keep("groove", () => {
      rect(56, 32, 52, 104, "#262840");
      for (let y = 34; y < 136; y++) for (let x = 59; x < 106; x++) px(x, y, tone(STONE, 0.17 + (x > 96 ? 0.14 : 0) - (x < 64 ? 0.1 : 0), x, y));
      line(106, 33, 106, 135, "#a8adbc"); line(57, 33, 57, 135, "#171a2c", 2);
    });
    keep("cap", () => {
      box(12, 27, 45, 13, 3, CAP, 0.62, 4);
      box(107, 27, 45, 13, 3, CAP, 0.56, 4);
      for (let x = 24; x < 150; x += 24) if (x < 55 || x > 108) line(x, 29, x, 37, "#5c5a6a");
    });
    keep("ring", () => {
      box(29, 64, 9, 8, 2, IRON, 0.5, 2);
      arc(33.5, 79, 7, 8, 0, TAU, "#3a3a52", 3);
      arc(33.5, 79, 7, 8, 3.3, 4.6, "#8a8ea2");
      line(34, 89, 34, 105, "#a0603a");
    });
    keep("tire", () => {
      line(127, 40, 128, 70, "#8a6a40", 2);
      ell(129, 84, 14, 15, M(["#12101c", "#222032", "#38364c", "#56566e"], TX.grain, 0.4));
      ell(129, 84, 6, 7, M(["#14162a", "#2a2e44", "#474c62"], TX.stone));
      arc(129, 84, 10, 11, 3.2, 4.9, "#77778e");
    });
    keep("ladder", ladder);
    keep("moss", () => {
      for (let i = 0; i < 170; i++) {
        const x = 17 + hash(i, 1) * 130, y = 126 - Math.pow(hash(i, 2), 2) * 19;
        if (x > 60 && x < 104) continue;
        const k = hash(i, 3);
        rect(x, y, k > 0.6 ? 3 : 2, 2, k > 0.66 ? "#6ea45c" : k > 0.33 ? "#4a7c4c" : "#35604a");
      }
      for (const [x, y] of [[22, 110], [28, 114], [48, 108], [115, 111], [139, 108], [143, 114], [110, 116], [52, 115]]) {
        ell(x, y, 3, 2.4, M(["#7a7468", "#c4bcaa", "#f2ecda"])); px(x, y, "#4a4438");
      }
    }, 0, 0, null);
    part(() => {
      for (let x = 10; x <= 154; x++) {
        const s = surf(x, t);
        const low = 149 - Math.round(Math.pow(Math.max(0, Math.abs(x - 82) - 58) / 14, 2) * 8);
        for (let y = s; y <= low; y++) {
          const d = y - s;
          let c = d < 2 ? "#eafcff" : d < 4 ? "#8ee0ee" : d < 9 ? "#42aed4" : d < 16 ? "#2c86c0" : d < 22 ? "#22649c" : "#1b4a7c";
          if (d > 5 && noise(x * 0.11 - wave(t, 48) * 1.5, y * 0.55) > 0.7) c = d < 14 ? "#74cce6" : "#3c88bc";
          if (d > 6 && (x > 64 && x < 70 || x > 96 && x < 102) && ((y + Math.floor(wave(t, 24, y * 0.5) * 2)) % 5) < 2) c = "#c9b640";
          px(x, y, c);
        }
      }
    }, "#14304e");
    const slap = wave(t, 24);
    for (const x of [66, 98]) {
      const s = surf(x, t);
      for (const d of [-1, 1]) {
        const ex = x + d * (7 + slap * 2);
        ell(ex, s + 1, 4 + slap, 1.6, "#ffffff");
        px(ex + d * 4, s - 3 - Math.max(0, slap) * 3, "#ffffff");
        px(ex + d * 7, s - 1 - Math.max(0, slap) * 4, "#b8ecf8");
      }
      line(x - 3, s, x + 3, s, "#ffffff");
    }
    for (let i = 0; i < 6; i++) {
      const x = 22 + i * 24 + wave(t, 48, i * 1.7) * 4, y = 134 + (i % 3) * 5;
      line(x - 4, y, x + 4, y, "#a4e4f4"); line(x - 1, y + 1, x + 6, y + 1, "#2c86c0");
    }
    twinkle(t, 6, 66, 50, 4); twinkle(t, 30, 98, 76, 4);
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_harbor_life_ladder_hi;
},
function(){
const sci_copper_eddy_current_hi = (() => {
  // 銅パイプと磁石の渦電流実験　12fps・48コマ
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

  const CU = M(["#3c140c", "#6e2a14", "#a0461e", "#c8682e", "#e88e4c", "#ffbe82", "#ffe6c4"], TX.brush, 0.8);
  const INNER = M(["#140a14", "#2c1418", "#4c2018", "#76341c", "#a4522a"], TX.brush);
  const AG = M(["#2e3450", "#596084", "#8e98b6", "#c2cbdd", "#eef3fc", "#ffffff"], TX.brush, 1);
  const WOOD = M(["#3a1c10", "#66341a", "#945226", "#c07a38", "#e4a660"], TX.woodH, 0.2);
  const open = (x, y) => {
    const dy = y < 48 ? 48 - y : y > 114 ? y - 114 : 0;
    return Math.abs(x - 82) <= 22 - dy * dy / 14 && y >= 39 && y <= 123;
  };
  function ring(cy, rx, t, front, hot) {
    for (let i = 0; i < 90; i++) {
      const a = (front ? 0 : Math.PI) + i / 90 * Math.PI;
      const x = 82 + Math.cos(a) * rx, y = cy + Math.sin(a) * 5.5;
      const lit = mod(i - t * 3.75, 22.5) < 6;
      px(x, y, lit ? "#ffffff" : hot);
      px(x, y + 1, lit ? "#8fe4ff" : "#2a7ae0");
    }
  }
  function art(t) {
    keep("base", () => {
      box(30, 135, 104, 14, 5, WOOD, 0.55, 4);
      ell(82, 136, 38, 6, WOOD, 0, 0.06);
      for (const x of [38, 126]) { ell(x, 143, 3, 3, M(["#5a3a10", "#c89a30", "#ffe890"])); line(x - 2, 143, x + 2, 143, "#5a3a10"); }
    });
    keep("pipe", () => {
      cyl(82, 24, 134, 29, 29, CU);
      ell(82, 134, 29, 5, CU, 0, -0.1);
      for (let i = 0; i < 60; i++) {
        const x = 55 + hash(i, 4) * 54, y = 28 + hash(i, 9) * 102;
        line(x, y, x, y + 1 + hash(i, 5) * 3, hash(i, 6) > 0.5 ? "#f8a868" : "#8a3a1c");
      }
      for (let i = 0; i < 7; i++) { ell(98 + (i % 3) * 2, 122 + i, 2.4, 1.4, "#4c8a70"); }
      line(63, 30, 63, 128, "#ffdcb0"); line(65, 34, 65, 120, "#ffc890");
    });
    keep("hole", () => {
      for (let y = 37; y <= 125; y++) for (let x = 56; x <= 108; x++) {
        const inside = (xx, yy) => open(xx, yy);
        if (inside(x, y)) {
          const u = (x - 82) / 23;
          px(x, y, tone(INNER, 0.2 + 0.55 * Math.max(0, u * 0.7 + 0.35) * (1 - u * u * 0.6), x, y));
        }
      }
    }, 0, 0, "#ffd2a0", 2);
    const u = mod(t + 24, 48) / 48;
    const my = Math.round(30 + u * 102);
    cut = open;
    ring(my - 23, 20 + Math.round(wave(t, 16)), t, false, "#3aa8ff");
    ring(my + 23, 20 - Math.round(wave(t, 16)), t, false, "#3aa8ff");
    part(() => {
      cyl(82, my - 16, my + 16, 16, 16, AG);
      ell(82, my + 16, 16, 4.5, AG, 0, -0.14);
      ell(82, my - 16, 16, 4.5, AG, 0, 0.22);
      arc(82, my - 16, 9, 2.4, 0, TAU, "#8e98b6");
      line(73, my - 10, 73, my + 13, "#ffffff", 2);
      line(92, my - 10, 92, my + 15, "#c2cbdd");
      arc(82, my - 1, 16, 4.5, 0.1, Math.PI - 0.1, "#596084");
    }, "#140e28");
    ring(my - 23, 20 + Math.round(wave(t, 16)), t, true, "#6cd4ff");
    ring(my + 23, 20 - Math.round(wave(t, 16)), t, true, "#6cd4ff");
    line(99, 50, 103, 62, "#f4d8ff"); line(101, 67, 103, 74, "#a890c8");
    cut = null;
    for (const s of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const r = 37 + j * 9 + wave(t, 16, j * 1.6) * 2;
        const a = s < 0 ? Math.PI : 0;
        const cy = clamp(my, 46, 118);
        part(() => arc(82, cy, r, 20 + j * 7, a - 0.5 + j * 0.06, a + 0.5 - j * 0.06, j ? "#4aa0f0" : "#8ce0ff", j ? 2 : 3), "#1c3c8c");
      }
    }
    keep("collar", () => {
      for (const y of [17, 123]) {
        cyl(82, y, y + 11, 33, 33, CU, y < 60 ? 0.06 : -0.02);
        ell(82, y + 11, 33, 5, CU, 0, -0.12);
        ell(82, y, 33, 5.5, CU, 0, 0.2);
        arc(82, y + 7, 32, 4, 0.2, Math.PI - 0.2, "#6e2a14");
        for (const x of [58, 82, 106]) { ell(x, y + 8, 2, 2, AG); }
      }
      ell(82, 17, 23, 3.6, M(["#140a14", "#2c1418", "#58241a"]));
    });
    twinkle(t, 8, 59, 22, 5); twinkle(t, 30, 103, 129, 4, "#ffe8c8", "#8c3a20");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_copper_eddy_current_hi;
},
function(){
const terr_granite_tor_stack_hi = (() => {
  // 花崗岩の積み重なる岩塔　12fps・48コマ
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

  const GR = M(["#3e3a54", "#625e74", "#87828e", "#aaa4a6", "#cbc5be", "#e6e1d4", "#faf6e8"], TX.stone);
  const GRASS = M(["#163a2c", "#24583a", "#3c7a3a", "#5c9c3c", "#86bc44", "#b4d858"], TX.fur);

  function rock(cx, cy, rx, ry, seed) {
    scan(cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 3, (x, y) => {
      const wob = 1 + (noise(x * 0.09 + seed, y * 0.09) - 0.5) * 0.2 + (noise(x * 0.3, y * 0.3 + seed) - 0.5) * 0.07;
      const u = (x - cx) / (rx * wob), v = (y - cy) / (ry * wob);
      const d = Math.pow(Math.abs(u), 2.7) + Math.pow(Math.abs(v), 2.7);
      if (d > 1) return 0;
      const nx = u * Math.abs(u) * 0.85, ny = v * Math.abs(v) * 1.05;
      let l = light(nx, ny, Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny))), 0) + 0.06;
      if (v < -0.42 - (noise(x * 0.12, seed) - 0.5) * 0.3) l += 0.14;
      if (v > 0.58) l -= 0.13;
      return tone(GR, l, x, y);
    });
  }
  function crack(pts) {
    path(pts, "#4a4460");
    path(pts.map(p => [p[0] + 1, p[1] + 1]), "#e6e1d4");
  }
  function lichen(cx, cy, r, c1, c2) {
    for (let i = 0; i < r * r; i++) {
      const a = hash(i, cx) * TAU, q = Math.sqrt(hash(i, cy)) * r;
      rect(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.55, 2, 1, hash(i, 7) > 0.5 ? c1 : c2);
    }
  }
  function art(t) {
    keep("hill", () => {
      const pts = [[10, 150], [15, 139], [30, 130], [52, 123], [82, 120], [112, 123], [134, 130], [150, 140], [154, 150]];
      poly(pts, GRASS, 0.56, 5, 0.45);
      for (let i = 0; i < 230; i++) {
        const x = 20 + hash(i, 11) * 124, y = 126 + hash(i, 12) * 21;
        if (y < 125 + Math.pow((x - 82) / 72, 2) * 16) continue;
        line(x, y, x + (hash(i, 13) - 0.5) * 3, y - 2 - hash(i, 14) * 3, hash(i, 15) > 0.55 ? "#a8d050" : "#2c6434");
      }
    });
    keep("tor", () => {
      part(() => { rock(75, 114, 49, 16, 2); rock(120, 122, 15, 9, 8); });
      part(() => rock(90, 87, 43, 15, 5));
      part(() => rock(70, 63, 45, 13, 11));
      part(() => rock(85, 35, 41, 19, 17));
      crack([[82, 18], [79, 26], [85, 31], [83, 39], [86, 45]]);
      crack([[46, 61], [55, 66], [58, 73]]);
      crack([[104, 80], [101, 88], [106, 93], [104, 99]]);
      crack([[56, 108], [62, 116], [60, 125]]);
      for (const [y, a, b] of [[74, 56, 112], [101, 52, 106], [52, 54, 104]]) line(a, y, b, y + 1, "#332c48", 2);
      lichen(101, 27, 8, "#c8c46a", "#9aa050");
      lichen(36, 62, 7, "#dc9a3c", "#eec05c");
      lichen(116, 90, 6, "#c8c46a", "#e8e498");
      lichen(46, 112, 8, "#8aa054", "#b6c46c");
      for (let i = 0; i < 26; i++) rect(58 + hash(i, 3) * 40, 17 + hash(i, 8) * 9, 2, 1, "#ffffff");
    }, 0, 0, null);
    const tuft = (x, y, h, ph) => {
      const s = wave(t % 24, 24, ph) * 3.2;
      keep("tuft" + x + "_" + t % 24, () => {
        for (let i = -3; i <= 3; i++) {
          const len = h - Math.abs(i) * 2.2;
          tube(bez([x + i * 1.6, y], [x + i * 2, y - len * 0.5], [x + i * 2.8 + s * 0.3, y - len * 0.85], [x + i * 3.6 + s, y - len], 8), s2 => 1.7 - s2 * 1.1, i % 2 ? "#4c8c38" : i < 0 ? "#a8d450" : "#76b440");
        }
      }, 0, 0, "#14342a");
    };
    tuft(24, 139, 18, 0); tuft(42, 130, 15, 1.1); tuft(124, 133, 17, 2.2); tuft(141, 143, 15, 3.1);
    tuft(66, 140, 12, 4.2); tuft(100, 138, 13, 5);
    const flower = (x, y, h, petal, ph) => {
      const s = wave(t, 24, ph) * 2.6;
      tube(bez([x, y], [x, y - h * 0.5], [x + s * 0.4, y - h * 0.8], [x + s, y - h], 8), 1, "#2e6c34");
      part(() => {
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * TAU - 1.57;
          ell(x + s + Math.cos(a) * 3.4, y - h + Math.sin(a) * 3, 2.8, 2.8, petal);
        }
        ell(x + s, y - h, 2, 2, "#ffc424"); px(x + s - 1, y - h - 1, "#fff6b0");
      }, "#3c2448");
    };
    const WHITE = M(["#b8bcd8", "#e4e6f4", "#ffffff"]), PINK = M(["#c4487c", "#f478a4", "#ffb4cc"]), GOLD = M(["#d89410", "#ffc82c", "#ffec80"]);
    flower(31, 144, 13, WHITE, 0.6); flower(55, 141, 11, GOLD, 2); flower(113, 143, 12, PINK, 3.3); flower(134, 141, 14, WHITE, 4.5); flower(84, 146, 9, PINK, 1.4);
    const bx = 135 + wave(t, 48) * 6, by = 62 + wave(t, 24) * 3, f = wave(t, 8) * 4;
    part(() => {
      tube([[bx - 9, by - f], [bx - 4, by - 2 - f * 0.3], [bx, by + 1], [bx + 4, by - 2 - f * 0.3], [bx + 9, by - f]], s => 0.8 + Math.sin(s * Math.PI) * 1.3, "#4c4668");
    }, null);
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_granite_tor_stack_hi;
},
function(){
const bg_desert_stargazing_dome_hi = (() => {
  // 砂漠の星空ドームキャンプ　12fps・48コマ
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

  const SKY = M(["#0a0a26", "#121440", "#1c2058", "#2a2c6c", "#423a7e", "#64488a", "#8c5a8a"]);
  const ROCK = M(["#24102a", "#44182e", "#682630", "#8e3a30", "#b25434", "#d87c44"], TX.stone);
  const SAND = M(["#2c1228", "#4c1e2e", "#702c30", "#963e32", "#bc5c38", "#e08c4c"], TX.grain);
  const inPanel = (x, y) => {
    const cx = clamp(x, 26, 137), cy = clamp(y, 26, 137);
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 196;
  };
  const STARS = [];
  for (let i = 0; i < 130; i++) STARS.push([15 + Math.floor(hash(i, 31) * 134), 15 + Math.floor(hash(i, 32) * 74), Math.floor(hash(i, 33) * 48)]);

  function art(t) {
    keep("sky", () => {
      scan(12, 12, 151, 151, (x, y) => {
        if (!inPanel(x, y)) return 0;
        let l = (y - 14) / 100;
        const band = Math.abs(y - (64 - (x - 14) * 0.34) + (noise(x * 0.08, y * 0.08) - 0.5) * 18);
        if (band < 15) l += (1 - band / 15) * 0.32 * noise(x * 0.16, y * 0.16) * 1.6;
        return tone(SKY, l, x, y);
      });
      for (let i = 0; i < 160; i++) {
        const x = 14 + hash(i, 41) * 134, y = 66 - (x - 14) * 0.34 + (hash(i, 42) - 0.5) * 22;
        if (y > 14 && inPanel(x, y)) px(x, y, hash(i, 43) > 0.6 ? "#a8a0e0" : "#6c64b0");
      }
      ell(123, 32, 10, 10, M(["#e8c884", "#fff0c0", "#fffbe8"]));
      ell(128, 29, 8.5, 8.5, M(["#121440", "#1a1c50"]));
      px(117, 34, "#d8b070"); px(119, 38, "#d8b070");
    }, 0, 0, "#070718");
    for (const [x, y, ph] of STARS) {
      if (!inPanel(x, y) || Math.hypot(x - 123, y - 32) < 13) continue;
      const k = mod(t + ph, 24);
      const big = ph % 11 === 0;
      px(x, y, k < 4 ? "#ffffff" : k < 10 ? "#cdd4ff" : ph % 3 ? "#8890cc" : "#b8a8e0");
      if (big && k < 8) { px(x - 1, y, "#8890cc"); px(x + 1, y, "#8890cc"); px(x, y - 1, "#8890cc"); px(x, y + 1, "#8890cc"); }
      if (big && k < 4) { px(x - 2, y, "#6c64b0"); px(x + 2, y, "#6c64b0"); px(x, y - 2, "#6c64b0"); px(x, y + 2, "#6c64b0"); }
    }
    const sm = mod(t - 4, 48);
    if (sm < 18) {
      const hx = 24 + sm * 5.2, hy = 20 + sm * 1.9;
      for (let i = 0; i < 26; i++) {
        const x = hx - i * 1.1, y = hy - i * 0.4;
        if (x < 18) break;
        px(x, y, i < 5 ? "#ffffff" : i < 12 ? "#c4e4ff" : i < 19 ? "#7c9cec" : "#4c5cac");
        if (i < 6) px(x, y + 1, "#c4e4ff");
      }
      spark(hx, hy, 3);
    }
    keep("land", () => {
      cut = inPanel;
      poly([[12, 110], [12, 74], [18, 70], [30, 70], [33, 80], [40, 84], [44, 98], [52, 110]], ROCK, 0.3, 4);
      poly([[104, 110], [112, 96], [116, 84], [122, 82], [125, 66], [138, 66], [142, 76], [152, 78], [152, 110]], ROCK, 0.3, 4);
      for (const y of [78, 88, 98]) { line(14, y, 38, y + 1, "#44182e"); line(116, y - 3, 150, y - 2, "#44182e"); }
      poly([[12, 108], [44, 101], [110, 102], [152, 107], [152, 152], [12, 152]], SAND, 0.5, 4, 0.4);
      poly([[22, 124], [40, 114], [116, 113], [138, 125], [128, 134], [36, 135]], SAND, 0.68, 5);
      poly([[36, 135], [128, 134], [138, 125], [134, 140], [120, 146], [42, 147], [28, 138], [22, 124]], SAND, 0.3, 3);
      for (let i = 0; i < 120; i++) {
        const x = 16 + hash(i, 51) * 132, y = 104 + hash(i, 52) * 44;
        rect(x, y, 2, 1, hash(i, 53) > 0.6 ? "#c4683c" : "#4c1e2e");
      }
      for (const [x, y, r] of [[20, 140, 8], [142, 138, 9], [132, 147, 6], [30, 148, 5]]) ell(x, y, r, r * 0.66, ROCK, 0, 0.1);
      cut = null;
    }, 0, 0, null);
    keep("dome", () => {
      const AMB = M(["#6c2c2c", "#a44a24", "#d87420", "#fca42c", "#ffcc54", "#ffec94", "#fffbd8"]);
      scan(36, 66, 100, 122, (x, y) => {
        const u = (x - 66) / 32, v = (y - 118) / 46, d = u * u + v * v;
        if (d > 1 || y > 118) return 0;
        const g = Math.hypot((x - 66) / 30, (y - 104) / 32);
        return tone(AMB, 1.02 - g * 0.72 - (d > 0.86 ? 0.14 : 0), x, y);
      });
      box(48, 106, 34, 9, 3, M(["#8c3c48", "#c4605c", "#f49c80", "#ffd4b0"]), 0.55, 3);
      ell(54, 105, 7, 4, M(["#c8a890", "#ffe8d0", "#ffffff"]));
      line(84, 116, 84, 100, "#6c3420", 2); ell(84.5, 97, 4, 4, "#fff6c0"); poly([[80, 96], [82, 91], [88, 91], [90, 96]], "#c4581c");
      for (const rx of [12, 24]) arc(66, 118, rx, 46, Math.PI, TAU, "#8c5478");
      for (const [ry, rx] of [[15, 30], [30, 24.5]]) arc(66, 118 - ry, rx, 4, 0.15, Math.PI - 0.15, "#8c5478");
      line(66, 73, 66, 90, "#8c5478");
      arc(66, 118, 32, 46, Math.PI, TAU, "#c8dcff");
      arc(66, 118, 27, 41, 3.45, 4.15, "#ffffff", 2);
      arc(66, 118, 27, 41, 4.3, 4.45, "#ffffff", 2);
      rect(33, 117, 67, 5, "#4c3454"); rect(33, 117, 67, 1, "#b48ca0");
      for (let x = 37; x < 100; x += 9) px(x, 120, "#ffd080");
      ell(66, 71, 3, 2, "#c8dcff");
    });
    const flick = Math.round(wave(t, 12) * 2 + wave(t, 8) * 1.4);
    keep("pit", () => {
      for (let i = 0; i < 9; i++) ell(117 + Math.cos(i / 9 * TAU) * 13, 133 + Math.sin(i / 9 * TAU) * 4.5, 3.6, 2.8, ROCK, 0, 0.22);
      tube([[107, 134], [126, 128]], 2.6, M(["#2c1410", "#5c3018", "#96582c"], TX.woodH));
      tube([[108, 128], [127, 134]], 2.6, M(["#2c1410", "#5c3018", "#96582c"], TX.woodH));
    });
    part(() => {
      poly([[109, 130], [110, 122], [113, 124], [114, 116 - flick], [117, 120], [119 + flick * 0.6, 108 - Math.abs(flick)], [121, 119], [124, 117 + flick], [125, 124], [126, 130], [118, 133]], "#f4641c");
      poly([[112, 130], [114, 122], [116, 124], [118 + flick * 0.4, 115 - flick * 0.5], [120, 122], [122, 120], [123, 130], [118, 132]], "#ffb02c");
      poly([[115, 130], [117, 124], [118, 121 - flick * 0.4], [120, 126], [120, 130]], "#fff4a0");
    }, "#7c1a24");
    for (let i = 0; i < 5; i++) {
      const k = mod(t + i * 9.6, 24) / 24;
      const x = 117 + Math.sin(k * 7 + i * 2) * 5, y = 112 - k * 24;
      px(x, y, k < 0.5 ? "#ffd454" : "#e8602c");
      if (k < 0.4) px(x + 1, y, "#ffb02c");
    }
    for (let x = 96; x < 138; x += 2) if (bayer(x, 0) < 0.7) px(x + wave(t, 12), 139 + (x % 4 ? 0 : 1), "#e88c48");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_desert_stargazing_dome_hi;
},
function(){
const sport_baseball_chalk_bag_hi = (() => {
  // ロジンバッグと舞う粉　12fps・48コマ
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

  const CLOTH = M(["#6c6890", "#948fae", "#bab6cc", "#d8d5e2", "#f0eef4", "#ffffff"], TX.weave);
  const DIRT = M(["#4a2024", "#6c3428", "#8e4c30", "#b06a3c", "#cc8a50", "#e6ac6c"], TX.grain);
  const BALL = M(["#8c86a4", "#bcb8cc", "#e4e2ea", "#ffffff"], TX.grain, 0.5);

  function bag(sq) {
    ell(76, 100 + sq, 33 + sq * 1.5, 27 - sq, CLOTH, 0, 0.1);
    ell(60, 108 + sq, 17, 15 - sq * 0.6, CLOTH, 0.35, 0.02);
    ell(94, 107 + sq, 18, 16 - sq * 0.6, CLOTH, -0.3, -0.03);
    poly([[65, 79 + sq * 2], [87, 79 + sq * 2], [82, 66 + sq * 2], [70, 66 + sq * 2]], CLOTH, 0.62, 4);
    poly([[69, 66 + sq * 2], [56, 52 + sq * 2], [68, 55 + sq * 2], [74, 46 + sq * 2], [81, 55 + sq * 2], [97, 51 + sq * 2], [84, 67 + sq * 2]], CLOTH, 0.72, 4);
    for (const [a, b] of [[[71, 65], [62, 56]], [[76, 64], [75, 52]], [[81, 65], [90, 56]]]) line(a[0], a[1] + sq * 2, b[0], b[1] + sq * 2, "#948fae");
    for (const s of [-1, 1]) {
      path(bez([76 + s * 6, 79 + sq * 2], [76 + s * 12, 88 + sq], [76 + s * 8, 96 + sq], [76 + s * 17, 106 + sq]), "#a8a4c0", 2);
      path(bez([76 + s * 10, 80 + sq * 2], [76 + s * 22, 86 + sq], [76 + s * 25, 94 + sq], [76 + s * 30, 96 + sq]), "#bab6cc");
    }
    arc(76, 99 + sq, 26, 20, 0.45, 2.7, "#948fae");
    for (let i = 0; i < 22; i++) { const a = 0.45 + i * 0.105; px(76 + Math.cos(a) * 29, 99 + sq + Math.sin(a) * 23, "#6c6890"); }
    box(63, 74 + sq * 2, 26, 7, 3, M(["#6c1024", "#a41c30", "#d43438", "#f46450", "#ffa080"], TX.weave), 0.56, 3);
  }
  function art(t) {
    keep("mound", () => {
      poly([[10, 147], [20, 132], [40, 123], [76, 118], [116, 122], [142, 132], [154, 147], [146, 150], [18, 150]], DIRT, 0.55, 6, 0.4);
      for (let i = 0; i < 190; i++) {
        const x = 24 + hash(i, 61) * 116, y = 125 + hash(i, 62) * 23;
        rect(x, y, hash(i, 63) > 0.8 ? 3 : 1, 1, hash(i, 64) > 0.5 ? "#e6ac6c" : "#6c3428");
      }
      box(30, 123, 82, 9, 3, BALL, 0.66, 3);
      line(33, 130, 108, 130, "#9c96b0");
      for (let i = 0; i < 90; i++) px(45 + hash(i, 65) * 66, 124 + hash(i, 66) * 16, hash(i, 67) > 0.4 ? "#f0eef4" : "#d8c8c4");
    });
    const k = mod(t, 24) / 24;
    const air = k < 0.66 ? Math.sin(k / 0.66 * Math.PI) : 0;
    const hop = Math.round(air * 17);
    const sq = k < 0.66 ? (air < 0.25 ? 1 : -1) : Math.round(Math.sin((k - 0.66) / 0.34 * Math.PI) * 5);
    part(() => ell(76, 126, 30 - hop * 0.7, 4, "#4a2428"), null);
    keep("bag" + sq, () => bag(sq), 0, -hop);
    keep("ball", () => {
      ell(126, 128, 17, 17, BALL);
      for (const s of [-1, 1]) {
        arc(126 + s * 19, 128, 14, 18, s < 0 ? -0.85 : Math.PI - 0.85, s < 0 ? 0.85 : Math.PI + 0.85, "#8c86a4");
        for (let i = -4; i <= 4; i++) {
          const a = i * 0.19, x = 126 + s * (19 - Math.cos(a) * 14), y = 128 + Math.sin(a) * 18;
          line(x - 3, y - 1, x, y, "#c81c34"); line(x, y, x + 3, y - 1, "#c81c34");
        }
      }
    });
    const b = mod(t - 16, 24) / 24;
    if (b < 0.92) {
      const spread = 1 - (1 - b) * (1 - b);
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (0.94 + i / 10 * 1.12);
        const r = (i % 2 ? 10 : 8) * (1 - b * 0.75) + 1;
        const x = 76 + Math.cos(a) * (31 + spread * 27), y = 104 + Math.sin(a) * (28 + spread * 30) + (i % 3) * 3;
        part(() => puff(x, y, r, "#fbfaff", 1 - b * 0.65), b < 0.5 ? "#a8a4c4" : null);
        puff(x - 2, y - 2, r * 0.5, "#ffffff", 1 - b * 0.5);
      }
      for (let i = 0; i < 34; i++) {
        const a = Math.PI * (0.9 + hash(i, 71) * 1.2), d = 24 + spread * (15 + hash(i, 72) * 17);
        rect(76 + Math.cos(a) * d * 1.05, 101 + Math.sin(a) * d + b * b * 16, b < 0.45 ? 2 : 1, b < 0.45 ? 2 : 1, i % 3 ? "#ffffff" : "#bab6d4");
      }
    }
    twinkle(t, 8, 118, 118, 4, "#ffffff", "#6c6890");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sport_baseball_chalk_bag_hi;
},
function(){
const cloth_korean_jokduri_crown_hi = (() => {
  // 韓国の花冠帽チョクトゥリ　12fps・48コマ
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

  const BK = M(["#0c0818", "#171028", "#251b3c", "#382c56", "#534678", "#7e70a4"], TX.weave, 0.4);
  const GD = M(["#5c3008", "#94580e", "#cc8c18", "#f6bc2c", "#ffe066", "#fff8bc"], TX.grain, 0.8);
  const RD = M(["#4c0620", "#7c0c28", "#b41830", "#e2323a", "#ff6a58", "#ffa488"], TX.grain);
  const JD = M(["#083c38", "#106454", "#1e9470", "#48c494", "#94ecc0", "#dcfff0"], null, 1);
  const RB = M(["#48042c", "#86083c", "#c4144c", "#f43860", "#ff8098", "#ffd0d8"], null, 1);
  const PL = M(["#8478a4", "#b0a4c4", "#d8d0e0", "#f4eef2", "#ffffff"], null, 1);

  function gem(x, y, r, m) {
    part(() => { ell(x, y, r + 1.6, r + 1.6, GD); }, "#3c1c08");
    ell(x, y, r, r, m, 0, 0.04);
    rect(x - r * 0.5, y - r * 0.55, r > 4 ? 2 : 1, r > 4 ? 2 : 1, "#ffffff");
    if (r > 3) { px(x + r * 0.35, y + r * 0.45, m.r[m.r.length - 2]); }
  }
  function blossom(x, y, r, petal, core) {
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU - 1.57;
        ell(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.82, r * 0.62, r * 0.52, petal, a);
        line(x, y, x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r, petal.r[3]);
      }
    });
    gem(x, y, r * 0.46, core);
  }
  function cap() {
    part(() => {
      poly([[29, 84], [52, 103], [58, 122], [35, 112]], BK, 0.64, 3);
      poly([[52, 103], [112, 103], [106, 122], [58, 122]], BK, 0.45, 3);
      poly([[112, 103], [135, 84], [129, 112], [106, 122]], BK, 0.27, 3);
    });
    part(() => poly([[29, 84], [52, 67], [112, 67], [135, 84], [112, 103], [52, 103]], BK, 0.6, 4, 0.45));
    for (const [a, b] of [[[52, 103], [58, 122]], [[112, 103], [106, 122]]]) line(a[0], a[1], b[0], b[1], "#7e70a4");
    path([[30, 85], [52, 103], [112, 103], [134, 85]], "#8c7cb0");
    for (let i = 0; i < 26; i++) px(34 + hash(i, 1) * 96, 72 + hash(i, 2) * 26, "#534678");
    const rim = [[36, 110], [58, 120], [82, 121], [106, 120], [128, 110]];
    tube(rim, 2.6, GD);
    for (let i = 0; i < 17; i++) {
      const x = 40 + i * 5.3, y = x < 58 ? 109 + (x - 36) * 0.42 : x > 106 ? 119 - (x - 106) * 0.44 : 118;
      ell(x, y - 4, 1.8, 1.8, PL); px(x - 1, y - 5, "#ffffff");
    }
    gem(82, 111, 5, RB); gem(66, 110, 3, JD); gem(98, 110, 3, JD);
    for (const s of [-1, 1]) {
      const x = 82 + s * 36;
      path([[x - 5 * s, 107], [x, 101], [x + 4 * s, 106], [x, 111], [x - 3 * s, 108]], "#f6bc2c", 2);
    }
    part(() => {
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; ell(82 + Math.cos(a) * 25, 83 + Math.sin(a) * 9.5, 6, 3.4, GD, a); }
      ell(82, 82, 25, 10, GD);
    }, "#3c1c08");
    arc(82, 82, 19, 7, 0, TAU, "#94580e");
    arc(82, 82, 14, 5, 3.4, 5.6, "#fff8bc");
  }
  function tassel(s, sw, t) {
    const x = 82 + s * 52, top = 90;
    path(bez([82 + s * 44, 92], [x - s * 2, 90], [x + s * 4, 94], [x + sw * 0.3, 104]), "#b41830", 3);
    ell(x + sw * 0.4, 108, 5.5, 5.5, GD); px(x + sw * 0.4 - 2, 106, "#fff8bc");
    ell(x + sw * 0.55, 117, 4, 4.5, JD); px(x + sw * 0.55 - 1, 115, "#ffffff");
    const tx = x + sw * 0.75;
    part(() => {
      poly([[tx - 5, 125], [tx + 5, 125], [tx + 9 + sw * 0.7, 148], [tx - 9 + sw * 0.7, 148]], RD, 0.56, 3, 0.2);
      for (let i = -3; i <= 3; i++) line(tx + i * 1.3, 127, tx + i * 2.6 + sw * 0.7, 148, i % 2 ? "#7c0c28" : "#ff6a58");
      for (let i = -3; i <= 3; i += 2) line(tx + i * 2.6 + sw * 0.7, 147, tx + i * 2.7 + sw * 0.8, 151, "#e2323a");
    });
    tube([[tx - 4, 124], [tx + 4, 124]], 2.8, GD);
  }
  function art(t) {
    const sw = wave(t, 48) * 5;
    for (const s of [-1, 1]) tassel(s, sw + wave(t, 24, s) * 1.2, t);
    keep("cap", cap);
    const bob = Math.round(wave(t, 24) * 1.4);
    part(() => {
      tube([[82, 76], [82, 38 + bob]], 1.6, GD);
      tube(bez([72, 78], [66, 66], [56, 64], [52, 54 + bob]), 1.3, GD);
      tube(bez([92, 78], [98, 66], [108, 64], [112, 54 - bob]), 1.3, GD);
      tube(bez([76, 76], [70, 60], [66, 50], [64, 42 - bob]), 1, GD);
      tube(bez([88, 76], [94, 60], [98, 50], [100, 42 + bob]), 1, GD);
    });
    keep("leaves", () => {
      for (const [x, y, a] of [[54, 82, -0.3], [110, 82, 0.3], [66, 68, 0.7], [98, 68, -0.7]]) {
        ell(x, y, 10, 4.5, JD, a); line(x - 7 * Math.cos(a), y - 7 * Math.sin(a), x + 7 * Math.cos(a), y + 7 * Math.sin(a), "#94ecc0");
      }
    });
    keep("bl1", () => blossom(62, 74, 8, PL, RB), 0, 0, null);
    keep("bl2", () => blossom(102, 74, 8, PL, RB), 0, 0, null);
    keep("bl3", () => blossom(82, 66, 11, RD, GD), 0, 0, null);
    gem(52, 53 + bob, 4.5, JD); gem(112, 53 - bob, 4.5, JD);
    gem(64, 41 - bob, 3.4, PL); gem(100, 41 + bob, 3.4, PL);
    blossom(82, 36 + bob, 7, PL, JD);
    gem(82, 23 + bob, 4.5, RB);
    twinkle(t, 2, 79, 20 + bob, 6, "#ffffff", "#94580e");
    twinkle(t, 14, 108, 76, 5, "#fff8bc", "#94580e");
    twinkle(t, 26, 49, 50 + bob, 5, "#ffffff", "#106454");
    twinkle(t, 36, 79, 108, 5, "#ffffff", "#86083c");
    twinkle(t, 40, 40, 104, 4, "#fff8bc", "#94580e");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return cloth_korean_jokduri_crown_hi;
},
function(){
const drink_indian_kesar_badam_milk_hi = (() => {
  // サフランアーモンドミルク　12fps・48コマ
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

  const SV = M(["#2e2c4c", "#54587a", "#7e86a6", "#aab2cc", "#d4dcec", "#f4f8ff", "#ffffff"], TX.brush, 1.1);
  const MK = M(["#a4580a", "#cc7c10", "#eea01c", "#ffbc30", "#ffd456", "#ffe890", "#fff6c4"], TX.grain);
  const ALM = M(["#54240c", "#884016", "#b86428", "#de9048", "#f6bc78"], TX.woodV);

  function almond(x, y, a, len) {
    part(() => {
      ell(x, y, len, len * 0.56, ALM, a);
      for (let i = -2; i <= 2; i++) line(x - Math.cos(a) * len * 0.6, y - Math.sin(a) * len * 0.6 + i * 1.6, x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6 + i * 0.6, "#884016");
      px(x - len * 0.4, y - len * 0.3, "#ffe0b0");
    });
  }
  function strand(x, y, a, len, bend) {
    const dx = Math.cos(a) * len, dy = Math.sin(a) * len * 0.45;
    const p = bez([x - dx / 2, y - dy / 2], [x - dx / 6, y - dy / 6 - bend], [x + dx / 6, y + dy / 6 + bend], [x + dx / 2, y + dy / 2], 10);
    path(p.map(q => [q[0] + 1, q[1] + 1]), "#8c1018");
    path(p, "#e02418");
    px(p[0][0], p[0][1], "#ff7a30"); px(p[10][0], p[10][1], "#ff9a40");
  }
  function cup() {
    part(() => {
      ell(80, 137, 66, 14, SV, 0, -0.04);
      ell(80, 134, 62, 11, SV, 0, 0.14);
      ell(80, 134, 46, 8, SV, 0, -0.12);
    });
    arc(80, 134, 54, 9.5, 0.2, 2.9, "#f4f8ff");
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; px(80 + Math.cos(a) * 58, 135 + Math.sin(a) * 11, i % 2 ? "#54587a" : "#ffffff"); }
    part(() => {
      scan(30, 62, 130, 134, (x, y) => {
        const k = (y - 62) / 68;
        if (k < 0 || k > 1) return 0;
        const r = k < 0.55 ? 45 - k * 6 : 41.7 - Math.pow((k - 0.55) / 0.45, 2) * 20;
        const u = (x - 80) / r;
        if (Math.abs(u) > 1) return 0;
        return tone(SV, light(u, k > 0.75 ? 0.3 : -0.06, Math.sqrt(1 - u * u), 1) + (u > 0.55 && u < 0.72 ? 0.2 : 0) + (u > -0.28 && u < -0.2 ? -0.18 : 0), x, y);
      });
      cyl(80, 130, 136, 22, 26, SV);
    });
    for (const [y, r, sag] of [[77, 44, 8], [80, 43.5, 8], [110, 40, 9], [113, 39, 9]]) {
      arc(80, y, r - 1, sag, 0.08, Math.PI - 0.08, y % 3 ? "#54587a" : "#f4f8ff");
    }
    for (let i = -4; i <= 4; i++) {
      const a = Math.PI / 2 - i * 0.31, x = 80 + Math.cos(a) * 40, y = 92 + Math.sin(a) * 10;
      const w = 4.5 * Math.sin(a) + 0.8;
      path([[x - w, y], [x, y - 8], [x + w, y], [x, y + 8], [x - w, y]], "#54587a");
      path([[x - w, y + 1], [x, y + 9], [x + w, y + 1]], "#f4f8ff");
      dot(x, y, 1.6, "#2e2c4c"); px(x, y - 1, "#ffffff");
    }
    part(() => ell(80, 62, 47, 14, SV, 0, 0.1));
    for (let i = 0; i < 56; i++) {
      const a = i / 56 * TAU;
      line(80 + Math.cos(a) * 43.5, 62 + Math.sin(a) * 12.4, 80 + Math.cos(a) * 46, 62 + Math.sin(a) * 13.5, i % 2 ? "#54587a" : "#f4f8ff");
    }
    part(() => ell(80, 62, 41, 10.5, M(["#2e2c4c", "#54587a", "#7e86a6"])), "#54587a");
    part(() => {
      ell(80, 64, 39, 8.6, MK, 0, 0.06);
      for (let i = 0; i < 46; i++) {
        const a = hash(i, 5) * TAU, q = Math.sqrt(hash(i, 6));
        rect(80 + Math.cos(a) * q * 34, 64 + Math.sin(a) * q * 7, 2, 1, hash(i, 7) > 0.5 ? "#ffe890" : "#e08a14");
      }
    }, "#8c4c08");
    arc(80, 64, 35, 6.8, 3.4, 4.5, "#fff6c4");
    arc(80, 64, 33, 6, 0.5, 1.4, "#ffd456");
  }
  function art(t) {
    keep("cup", cup);
    const d = Math.round(wave(t, 48) * 2.4), d2 = Math.round(wave(t, 24, 1.4) * 1.2);
    for (const [x, y, ph] of [[68, 63, 0], [96, 66, 2], [82, 60, 4], [88, 69, 1]]) {
      strand(x + wave(t, 48, ph) * 2.4, y, ph * 0.9 - 0.6, 15, wave(t, 24, ph) * 2.6);
    }
    for (const [x, y, s] of [[60, 65, 1], [101, 61, -1], [76, 67, 1], [92, 62, 1]]) {
      part(() => {
        poly([[x - 4 + d * s, y], [x - 1 + d * s, y - 3], [x + 4 + d * s, y - 2], [x + 2 + d * s, y + 2], [x - 2 + d * s, y + 2]], M(["#34581a", "#5c8a28", "#90bc3c", "#c4e46c"], TX.grain), 0.66, 2);
        px(x - 1 + d * s, y - 1, "#eafc9c");
      }, "#4c3808");
    }
    almond(72 + d2, 60, 0.2, 5.5);
    steam(62, 57, 46, t, 0.1); steam(84, 54, 52, t, 0.42); steam(103, 58, 42, t, 0.74);
    keep("nuts", () => {
      almond(31, 135, -0.5, 10); almond(42, 142, 0.25, 9); almond(131, 137, 0.6, 9.5);
      for (const [x, y] of [[121, 143], [21, 131]]) {
        part(() => poly([[x - 5, y + 1], [x - 1, y - 4], [x + 6, y - 2], [x + 3, y + 3], [x - 2, y + 4]], M(["#34581a", "#5c8a28", "#90bc3c", "#c4e46c"], TX.grain), 0.6, 2));
      }
      strand(56, 144, 0.3, 14, 3); strand(62, 141, -0.8, 12, 2); strand(106, 143, 2.6, 13, 3); strand(100, 146, 0.1, 10, -2);
    }, 0, 0, null);
    twinkle(t, 6, 116, 80, 5, "#ffffff", "#54587a");
    twinkle(t, 22, 42, 63, 4, "#ffffff", "#54587a");
    twinkle(t, 36, 112, 128, 4, "#ffffff", "#54587a");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return drink_indian_kesar_badam_milk_hi;
},
function(){
const toy_plush_red_panda_hi = (() => {
  // ふさふさ縞尾のレッサーパンダ人形　12fps・48コマ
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

  const RF = M(["#451018", "#701e16", "#9e3418", "#c84e1e", "#e86e28", "#fc9440", "#ffbc68"], TX.fur);
  const CR = M(["#8c6464", "#b89484", "#dcc0a4", "#f4e0c4", "#fff4e0", "#ffffff"], TX.fur);
  const DK = M(["#150a14", "#28121c", "#421e24", "#603030", "#84483c"], TX.fur);

  function fringe(cx, cy, rx, ry, m, n, seed, a0 = 0, a1 = TAU) {
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      const len = 1.5 + hash(i, seed) * 2.6;
      const l = 0.55 - Math.cos(a) * 0.18 - Math.sin(a) * 0.24;
      line(x - Math.cos(a) * 2, y - Math.sin(a) * 2, x + Math.cos(a) * len, y + Math.sin(a) * len + 1, tone(m, l, Math.round(x), Math.round(y)), 2);
    }
  }
  function tail(sw) {
    const pts = bez([90, 122], [122, 142], [148, 108], [132 + sw, 66 + Math.abs(sw) * 0.2], 18);
    const stripe = (s) => s > 0.9 ? DK : Math.floor(s * 7.6 + 0.35) % 2 ? CR : RF;
    const rad = (s) => s < 0.2 ? 11 + s * 30 : s < 0.72 ? 17 : 17 - (s - 0.72) * 36;
    part(() => {
      tube(pts, rad, (s, x, y) => stripe(clamp(s + (noise(x * 0.4, y * 0.4) - 0.5) * 0.06, 0, 1)));
      for (let i = 1; i < 18; i++) {
        const a = pts[i - 1], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, s = i / 18, r = rad(s) - 1.5;
        for (const d of [-1, 1]) {
          const x = pts[i][0] + nx * r * d, y = pts[i][1] + ny * r * d;
          line(x, y, x + nx * d * 3 + (b[0] - a[0]) / L * 3, y + ny * d * 3 + (b[1] - a[1]) / L * 3, tone(stripe(s), 0.55 - nx * d * 0.2 - ny * d * 0.3, Math.round(x), Math.round(y)), 2);
        }
      }
    });
  }
  function body() {
    part(() => { ell(68, 116, 33, 31, RF); fringe(68, 116, 32, 30, RF, 46, 3, -0.4, Math.PI + 0.4); });
    part(() => ell(68, 122, 20, 22, DK, 0, 0.04));
    for (let y = 104; y < 140; y += 5) { line(68, y, 68, y + 2, "#c4906c"); }
    for (const s of [-1, 1]) {
      part(() => ell(68 + s * 25, 139, 16, 11.5, DK));
      part(() => {
        ell(68 + s * 25, 141, 7, 5, M(["#8c4450", "#c06c74", "#e89c9c", "#ffc8c0"]));
        for (let i = -1; i <= 1; i++) ell(68 + s * 25 + i * 7.5, 133.5 + Math.abs(i) * 2.2, 3, 2.6, M(["#8c4450", "#c06c74", "#e89c9c", "#ffc8c0"]));
      }, "#28121c");
    }
  }
  function arm(s) {
    part(() => { ell(68 + s * 26, 108, 9.5, 19, DK, s * 0.42); fringe(68 + s * 29, 116, 7, 9, DK, 14, 8, 0, Math.PI); });
    for (let i = -1; i <= 1; i++) line(68 + s * 33 + i * 3.6, 121, 68 + s * 33 + i * 3.6, 125, "#c4906c");
  }
  function head(blink, flap) {
    for (const s of [-1, 1]) {
      const ex = 68 + s * 33;
      part(() => poly([[ex - s * 18, 39], [ex + s * (3 + flap), 16 + Math.abs(flap)], [ex + s * (10 + flap), 22 + Math.abs(flap)], [ex + s * 12, 38], [ex + s * 7, 60]], RF, 0.56, 5));
      part(() => poly([[ex - s * 10, 39], [ex + s * (3 + flap), 23 + Math.abs(flap)], [ex + s * 7, 34], [ex + s * 3, 47]], CR, 0.64, 4), null);
      for (let i = 0; i < 7; i++) line(ex - s * (6 - i), 42 - i, ex - s * (2 - i), 36 - i, "#fff4e0");
    }
    part(() => {
      ell(68, 64, 42, 34, RF);
      fringe(68, 64, 41, 33, RF, 62, 5, -0.2, Math.PI + 0.2);
      fringe(68, 64, 41, 33, RF, 30, 9, Math.PI + 0.3, TAU - 0.3);
    });
    for (const s of [-1, 1]) {
      part(() => {
        poly([[68 + s * 27, 62], [68 + s * 45, 72], [68 + s * 40, 76], [68 + s * 43, 83], [68 + s * 31, 85], [68 + s * 20, 90], [68 + s * 12, 78], [68 + s * 22, 68]], CR, 0.66 - (s > 0 ? 0.1 : 0), 4);
      }, "#9e3418");
      part(() => ell(68 + s * 17, 46, 8.5, 5, CR, -s * 0.35, 0.08), "#9e3418");
      tube(bez([68 + s * 19, 64], [68 + s * 22, 74], [68 + s * 27, 80], [68 + s * 34, 82]), v => 4.4 - v * 3, RF, -0.06);
    }
    part(() => ell(68, 79, 18, 14, CR, 0, 0.06), "#b89484");
    for (const s of [-1, 1]) {
      const x = 68 + s * 17;
      if (blink) { arc(x, 60, 6, 4, 0.2, Math.PI - 0.2, "#1c0a14", 2); }
      else {
        part(() => ell(x, 61, 6, 7, M(["#10060c", "#241018", "#3c1c24"])), "#5c1c18");
        rect(x - 3, 57, 3, 3, "#ffffff"); rect(x + 1, 64, 2, 2, "#c8a0c0"); px(x + 3, 62, "#6c4458");
      }
      for (let i = 0; i < 3; i++) line(68 + s * (26 + i * 4), 72 + i, 68 + s * (24 + i * 4), 76 + i, "#ff8880", 1);
      line(68 + s * 14, 78, 68 + s * 9, 80, "#b89484");
    }
    part(() => ell(68, 73, 7.5, 5, M(["#14060e", "#321822", "#56303c", "#8a5c6c"], null, 1)), "#14060e");
    rect(65, 70, 3, 2, "#d8b4c4");
    path([[68, 78], [68, 83]], "#421e24", 2);
    path(bez([59, 84], [62, 89], [66, 88], [68, 83]), "#421e24", 2);
    path(bez([68, 83], [70, 88], [74, 89], [77, 84]), "#421e24", 2);
    for (let y = 34; y < 50; y += 5) line(68, y, 68, y + 2, "#ffbc68");
  }
  function art(t) {
    const p = t % 24;
    const sw = Math.round(wave(p, 24, -0.8) * 6);
    keep("floor", () => ell(74, 147, 60, 4.5, "#a8a0bc"), 0, 0, null);
    keep("tail" + sw, () => tail(sw), 0, 0, null);
    keep("body", body, 0, 0, null);
    const bob = Math.round(wave(p, 24) * 2);
    keep("armL", () => arm(-1), 0, Math.round(bob / 2), null);
    keep("armR", () => arm(1), 0, Math.round(bob / 2), null);
    const flap = Math.round(wave(p, 24, 1.2) * 2.4);
    const blink = t >= 36 && t <= 38;
    keep("head" + flap + blink, () => head(blink, flap), 0, bob, null);
    twinkle(t, 10, 145, 34, 5, "#ffc86c", "#9e3418");
    twinkle(t, 30, 24, 96, 5, "#ffc86c", "#9e3418");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_plush_red_panda_hi;
},
function(){
const deco_porcelain_delft_windmill_hi = (() => {
  // デルフト焼きの風車置物　12fps・48コマ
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

  const PC = M(["#545a8c", "#7c84b0", "#a8b2d4", "#ccd6ee", "#e8eefc", "#ffffff"], null, 1.2);
  const CB = M(["#0a1050", "#141e74", "#22369e", "#3454c4", "#5a80e0", "#96b8f8"], TX.brush, 1);

  function flower(x, y, r) {
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.55, r * 0.42, i < 3 ? "#22369e" : "#3454c4", a); }
    dot(x, y, r * 0.42, "#0a1050"); px(x, y, "#e8eefc");
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.52; px(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6, "#5a80e0"); }
  }
  function tower() {
    part(() => { ell(82, 140, 58, 11, PC, 0, -0.08); ell(82, 136, 55, 9.5, PC, 0, 0.1); });
    arc(82, 136, 49, 7.5, 0, TAU, "#22369e", 2);
    for (let i = 0; i < 24; i++) { const a = 0.1 + i / 24 * (Math.PI - 0.2); px(82 + Math.cos(a) * 55, 143 + Math.sin(a) * 7, "#22369e"); dot(82 + Math.cos(a) * 54, 141 + Math.sin(a) * 7, 1.2, "#3454c4"); }
    part(() => cyl(82, 70, 134, 26, 38, PC, 0.03));
    arc(82, 126, 36, 6, 0.1, Math.PI - 0.1, "#22369e", 2);
    arc(82, 130, 37, 6, 0.1, Math.PI - 0.1, "#3454c4");
    for (let i = -4; i <= 4; i++) {
      const x = 82 + i * 8, y = 124 + Math.sqrt(1 - Math.pow(i * 8 / 38, 2)) * 5 - 6;
      path([[x - 4, y], [x - 2, y - 4], [x, y - 5], [x + 2, y - 4], [x + 4, y]], "#22369e");
      px(x, y - 2, "#5a80e0");
    }
    part(() => {
      box(73, 108, 18, 24, 2, CB, 0.45, 2);
      ell(82, 109, 9, 8, CB, 0, -0.08);
    }, "#0a1050");
    line(82, 102, 82, 131, "#0a1050"); px(79, 118, "#ffffff"); px(85, 118, "#ffffff"); line(75, 108, 75, 129, "#5a80e0");
    for (const x of [58, 106]) {
      flower(x, 100, 5);
      path(bez([x, 106], [x - 2, 112], [x + 3, 116], [x, 122]), "#22369e");
      ell(x - 4, 113, 3.4, 1.6, "#3454c4", 0.6); ell(x + 4, 117, 3.4, 1.6, "#3454c4", -0.6);
    }
    line(61, 80, 56, 116, "#ffffff", 2); line(65, 76, 64, 82, "#ffffff");
    part(() => {
      scan(46, 26, 118, 74, (x, y) => {
        const v = (74 - y) / 46;
        if (v < 0 || v > 1) return 0;
        const r = 33 * Math.sqrt(Math.max(0, 1 - v * v * 0.96));
        const u = (x - 82) / r;
        if (Math.abs(u) > 1) return 0;
        return tone(CB, light(u * 0.9, -v * 0.7, Math.sqrt(1 - u * u * 0.9), 1) + 0.08, x, y);
      });
      cyl(82, 72, 77, 34, 34, PC, 0.06);
    });
    for (const x of [-22, -8, 8, 22]) path(bez([82 + x * 0.3, 29], [82 + x * 0.9, 40], [82 + x * 1.2, 56], [82 + x * 1.3, 70]), "#96b8f8");
    for (const [x, y] of [[66, 52], [98, 52], [74, 40], [90, 40], [60, 66], [104, 66]]) { px(x, y, "#ffffff"); px(x - 1, y + 1, "#e8eefc"); px(x + 1, y + 1, "#e8eefc"); px(x, y + 2, "#e8eefc"); }
    part(() => ell(82, 25, 5, 5, PC));
    dot(82, 20, 1.8, "#22369e");
    arc(82, 75, 33, 3, 0.1, Math.PI - 0.1, "#22369e");
  }
  function sails(a0) {
    const cx = 82, cy = 66;
    for (let i = 0; i < 4; i++) {
      const a = a0 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      const P = (r, w) => [cx + c * r - s * w, cy + s * r + c * w];
      part(() => {
        poly([P(14, 1), P(52, 1), P(52, 16), P(17, 16)], PC, 0.62 - s * 0.08 - c * 0.04, 3, 0.2);
        for (const w of [6.5, 12]) path([P(17, w), P(50, w)], "#5a80e0");
        for (let r = 21; r <= 49; r += 7) path([P(r, 2), P(r, 15)], "#22369e");
        path([P(17, 15), P(50, 15), P(50, 2)], "#22369e", 2);
        tube([P(3, 0), P(54, 0)], 2.4, CB, 0.06);
      }, "#0a1050");
    }
    part(() => ell(cx, cy, 8, 8, CB), "#0a1050");
    ell(cx, cy, 4, 4, PC); dot(cx, cy, 1.6, "#22369e"); px(cx - 3, cy - 4, "#ffffff");
  }
  function art(t) {
    keep("tower", tower);
    const step = t % 24;
    keep("sail" + step, () => sails(0.5 + step / 24 * Math.PI / 2), 0, 0, null);
    twinkle(t, 3, 62, 46, 6, "#ffffff", "#22369e");
    twinkle(t, 19, 108, 112, 5, "#ffffff", "#22369e");
    twinkle(t, 34, 50, 134, 5, "#ffffff", "#22369e");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_porcelain_delft_windmill_hi;
},
function(){
const mat_raw_kintsugi_gold_powder_hi = (() => {
  // 金継ぎ用の純金粉の紙包み　12fps・48コマ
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

  const WA = M(["#7c6c78", "#a89a9a", "#ccc0b4", "#e6dccc", "#f8f2e4", "#fffef8"], TX.paper);
  const GD = M(["#5c2c04", "#8c4c06", "#c07c0a", "#eaa814", "#ffce34", "#ffe878", "#fffbd4"]);
  const UR = M(["#10060c", "#221018", "#3c1a20", "#5e2a2a", "#884438"], null, 1.4);
  const BAM = M(["#4c2c10", "#7c5420", "#b08434", "#dcb458", "#f8dc8c"], TX.woodV, 0.4);
  const GRAINS = [];
  for (let i = 0; i < 260; i++) {
    const u = hash(i, 81) * 2 - 1, v = hash(i, 82);
    GRAINS.push([Math.round(82 + u * 33 * (0.35 + v * 0.65)), Math.round(78 + v * 34 - (1 - Math.abs(u)) * 4), Math.floor(hash(i, 83) * 24)]);
  }
  function tools() {
    part(() => {
      ell(36, 45, 21, 16, UR, -0.55);
      ell(36, 44, 15, 10.5, UR, -0.55, 0.08);
    }, "#08040a");
    path([[22, 52], [28, 47], [31, 49], [35, 40], [42, 42], [46, 34], [52, 33]], "#8c4c06", 3);
    path([[22, 51], [28, 46], [31, 48], [35, 39], [42, 41], [46, 33], [52, 32]], "#ffce34");
    path([[31, 49], [34, 56], [41, 57]], "#eaa814", 2);
    arc(36, 44, 17, 12, 3.3, 4.3, "#b4808c");
    tube([[146, 20], [116, 50]], 4.4, BAM);
    for (const k of [0.16, 0.5]) { const x = 146 - 30 * k, y = 20 + 30 * k; line(x - 3, y - 3, x + 3, y + 3, "#4c2c10", 2); }
    tube([[116, 50], [110, 56]], 4.8, M(["#4c0c14", "#8c1c20", "#c43c2c", "#f07050"], null, 0.6));
    part(() => {
      poly([[113, 55], [106, 52], [94, 66], [89, 76], [99, 72], [112, 61]], M(["#170c10", "#34202a", "#54384a", "#806070"], TX.fur), 0.5, 3);
      line(97, 68, 91, 74, "#ffce34", 2);
    });
  }
  function paper() {
    part(() => poly([[13, 101], [82, 46], [151, 101], [82, 150]], WA, 0.62, 4, 0.34));
    part(() => poly([[44, 76], [82, 46], [120, 76], [100, 84], [82, 71], [63, 84]], WA, 0.78, 3, 0.18), "#8c7c80");
    part(() => poly([[13, 101], [44, 76], [58, 88], [50, 104], [57, 120], [44, 123]], WA, 0.68, 3, 0.2), "#8c7c80");
    part(() => poly([[151, 101], [120, 76], [106, 88], [114, 104], [107, 120], [120, 123]], WA, 0.5, 3, 0.2), "#8c7c80");
    part(() => poly([[44, 123], [60, 116], [82, 123], [104, 116], [120, 123], [82, 150]], WA, 0.56, 3, 0.2), "#8c7c80");
    line(48, 76, 82, 50, "#ffffff"); line(18, 101, 43, 80, "#ffffff");
    line(46, 123, 82, 147, "#a89a9a"); line(82, 126, 82, 146, "#ccc0b4");
    for (let i = 0; i < 120; i++) {
      const x = 26 + hash(i, 84) * 112, y = 66 + hash(i, 85) * 72;
      if (Math.abs(x - 82) / 62 + Math.abs(y - 100) / 42 < 1) line(x, y, x + (hash(i, 86) - 0.5) * 5, y + (hash(i, 87) - 0.5) * 2, hash(i, 88) > 0.5 ? "#ccc0b4" : "#fffef8");
    }
    ell(82, 108, 43, 15, "#b09a94");
  }
  function mound() {
    part(() => {
      const top = (x) => {
        const u = (x - 82) / 42;
        return 108 - 40 * Math.pow(Math.max(0, 1 - Math.abs(u)), 1.35) - (noise(x * 0.2, 3) - 0.5) * 4;
      };
      scan(40, 62, 124, 120, (x, y) => {
        const u = (x - 82) / 42;
        if (Math.abs(u) > 1) return 0;
        const bottom = 107 + 12 * Math.sqrt(1 - u * u), t0 = top(x);
        if (y < t0 || y > bottom) return 0;
        const slope = top(x + 2) - top(x - 2);
        let l = 0.56 - slope * 0.075 - (y - t0) / 90 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.3 + (hash(x, y) - 0.5) * 0.28;
        if (y > bottom - 3) l -= 0.18;
        return tone(GD, l, x, y);
      });
    }, "#5c2c04");
    path([[58, 100], [70, 85], [78, 73], [81, 69]], "#fffbd4");
    for (const [x, y] of [[34, 104], [39, 112], [126, 101], [132, 107], [121, 115], [50, 126], [112, 127], [96, 134], [68, 133], [29, 99]]) {
      rect(x, y, 3, 2, "#eaa814"); px(x, y, "#fffbd4"); px(x + 1, y + 2, "#8c4c06"); px(x + 3, y + 1, "#8c4c06");
    }
  }
  function art(t) {
    keep("tools", tools, 0, 0, null);
    keep("paper", paper, 0, 0, null);
    keep("mound", mound, 0, 0, null);
    for (const [x, y, ph] of GRAINS) {
      const k = mod(t + ph, 24);
      if (k < 3) px(x, y, "#ffffff"); else if (k < 6) px(x, y, "#fffbd4");
    }
    const big = [[82, 71, 0], [66, 96, 9], [103, 101, 17], [88, 87, 27], [73, 110, 35], [126, 101, 42], [34, 104, 21], [96, 134, 12]];
    for (const [x, y, ph] of big) twinkle(t, ph, x, y, 6, "#ffffff", "#8c4c06");
    for (let i = 0; i < 9; i++) {
      const k = mod(t + i * 16 / 3, 48) / 48;
      const x = 56 + i * 6.5 + Math.sin(k * TAU + i) * 5, y = 78 - k * 46 + (i % 3) * 5;
      if (k < 0.82) {
        const big2 = k < 0.45 && i % 2 === 0;
        part(() => { rect(x, y, big2 ? 2 : 1, big2 ? 2 : 1, "#ffe878"); px(x, y - 1, "#ffce34"); }, "#a86408");
      }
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
return mat_raw_kintsugi_gold_powder_hi;
}
]);
