window.pixelBatch("8671-hi",[
function(){
const ui_mask_clipping_frame_hi = (() => {
  // 星形クリッピングマスクの編集UI　12fps・48コマ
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

  const GD = M(["#6c3404", "#a46004", "#dc940c", "#fcc420", "#ffe458", "#fff8ac"], TX.brush, 1.4);
  const BG = M(["#c0c8e0", "#d6ddef", "#e6ebf8", "#f4f6fd", "#ffffff"]);
  const BL = M(["#1c4c9c", "#2c6cc8", "#4c94ec", "#88c0fc", "#d4ecff"], null, 1);
  const SKY = M(["#1c64cc", "#2c84e4", "#4ca4f4", "#78c4fc", "#a8e0ff", "#d8f4ff"]);
  const MT = M(["#1c2458", "#2c3a78", "#425898", "#5c78b4", "#80a0d0"], TX.stone);
  const SNOW = M(["#98a8d8", "#c4d4f4", "#ecf4ff", "#ffffff"], TX.grain);
  const HILL = M(["#12442c", "#1c6830", "#2e9034", "#54b43c", "#8cd84c"], TX.fur);
  const CY = 86;

  function starPts(R, r) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R;
      p.push([82 + Math.cos(a) * q, CY + Math.sin(a) * q]);
    }
    return p;
  }
  function within(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    }
    return c;
  }
  function scene() {
    scan(20, 20, 144, 144, (x, y) => tone(SKY, (y - 30) / 85, x, y));
    ell(103, 67, 10, 10, M(["#ffd850", "#fff09c", "#ffffe4"]));
    arc(103, 67, 13, 13, 0, TAU, "#d8f4ff");
    poly([[30, 122], [66, 76], [102, 122]], MT, 0.62, 3, 0.4);
    poly([[66, 76], [102, 122], [76, 122], [68, 96]], MT, 0.34, 2, 0.2);
    poly([[66, 76], [78, 91], [72, 89], [68, 96], [63, 90], [55, 90]], SNOW, 0.75, 2);
    poly([[64, 124], [102, 86], [140, 124]], MT, 0.7, 3, 0.4);
    poly([[102, 86], [140, 124], [113, 124], [104, 101]], MT, 0.42, 2, 0.2);
    poly([[102, 86], [113, 97], [108, 96], [104, 101], [99, 96], [93, 96]], SNOW, 0.72, 2);
    poly([[26, 118], [50, 107], [72, 114], [96, 108], [120, 116], [140, 108], [140, 146], [26, 146]], HILL, 0.66, 4, 0.3);
    poly([[26, 127], [58, 118], [88, 126], [112, 120], [140, 126], [140, 146], [26, 146]], HILL, 0.4, 4, 0.3);
    for (const [x, y] of [[52, 112], [57, 115], [112, 113], [118, 117], [84, 116]]) {
      line(x, y, x, y + 3, "#4c2c14");
      poly([[x - 4, y], [x, y - 9], [x + 4, y]], HILL, 0.3, 2);
    }
  }
  function windowArt(k) {
    const s = 1 + k * 0.026;
    const inner = starPts(48 * s, 25 * s);
    part(() => poly(starPts(58 * s, 31.5 * s), GD, 0.56, 4, 0.55), "#4c2404");
    path(starPts(53 * s, 28.2 * s).concat([starPts(53 * s, 28.2 * s)[0]]), "#a46004");
    let view = sprites.get("scene");
    if (!view) { view = build(scene, null, 0); sprites.set("scene", view); }
    for (let i = 0; i < view.idx.length; i++) {
      const x = view.idx[i] % N, y = view.idx[i] / N | 0;
      if (within(inner, x, y)) put(x, y, view.col[i]);
    }
    for (let i = 0; i < 10; i++) {
      line(inner[i][0], inner[i][1], inner[(i + 1) % 10][0], inner[(i + 1) % 10][1], "#6c3404", 2);
    }
    const o = starPts(56 * s, 30.4 * s);
    for (const i of [8, 9, 0, 6]) line(o[i][0], o[i][1], o[(i + 1) % 10][0], o[(i + 1) % 10][1], "#fff8ac");
    for (let i = 0; i < 10; i += 2) { ell(o[i][0] * 0.94 + 82 * 0.06, o[i][1] * 0.94 + CY * 0.06, 2.2, 2.2, "#fff8ac"); }
  }
  function art(t) {
    keep("panel", () => {
      part(() => box(14, 14, 136, 136, 10, BG, 0.74, 4, 0.22), "#4c5888");
      for (let y = 19; y < 145; y += 9) for (let x = 19; x < 145; x += 9) {
        if (((x - 19) / 9 + (y - 19) / 9) % 2) rect(x, y, Math.min(9, 145 - x), Math.min(9, 145 - y), "#d6ddef");
      }
    }, 0, 0, null);
    const flow = Math.floor(t / 4);
    for (let i = 22; i < 142; i++) {
      if (mod(i - flow, 12) < 7) rect(i, 21, 1, 2, "#5868a8");
      if (mod(i + flow, 12) < 7) rect(i, 141, 1, 2, "#5868a8");
      if (mod(i + flow, 12) < 7) rect(21, i, 2, 1, "#5868a8");
      if (mod(i - flow, 12) < 7) rect(141, i, 2, 1, "#5868a8");
    }
    keep("handles", () => {
      for (const [x, y] of [[22, 22], [142, 22], [22, 142], [142, 142], [82, 142], [22, 82], [142, 82]]) {
        part(() => box(x - 5, y - 5, 11, 11, 2, M(["#aab8e0", "#e4ecff", "#ffffff"]), 0.7, 2), "#1c4c9c");
        box(x - 2, y - 2, 5, 5, 1, BL, 0.55, 1);
      }
    }, 0, 0, null);
    const k = Math.round(1 - Math.cos(t % 24 / 24 * TAU));
    keep("win" + k, () => windowArt(k), 0, 0, null);
    const glint = mod(t, 24);
    const o = starPts(55 * (1 + k * 0.026), 29.8 * (1 + k * 0.026));
    const seg = Math.floor(glint / 2.4), f = glint / 2.4 - seg;
    const a = o[seg % 10], b = o[(seg + 1) % 10];
    spark(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 5, "#ffffff", "#dc940c");
    twinkle(t, 6, 40, 42, 7, "#ffffff", "#dc940c");
    twinkle(t, 20, 128, 52, 6, "#ffffff", "#dc940c");
    twinkle(t, 34, 120, 128, 7, "#ffffff", "#dc940c");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_mask_clipping_frame_hi;
},
function(){
const ani_red_lipped_batfish_hi = (() => {
  // 真っ赤な唇のアカグツ　12fps・48コマ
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

  const SD = M(["#3c2418", "#624028", "#8c643c", "#b48c54", "#d4b074", "#ecd098", "#fcecc0"], TX.stone);
  const BL = M(["#a88c6c", "#d0b894", "#ecdcbc", "#fcf4dc", "#ffffff"], TX.grain);
  const LP = M(["#4c0010", "#80041c", "#b80c28", "#e81c34", "#ff4c50", "#ff8c80"], null, 1.8);
  const SF = M(["#7c5434", "#a87c4c", "#c89c64", "#e4bc80", "#f8daa4", "#fff0c8"], TX.grain);

  function floor() {
    poly([[16, 141], [28, 132], [52, 128], [112, 129], [136, 133], [148, 142], [138, 150], [26, 150]], SF, 0.62, 5, 0.3);
    for (let i = 0; i < 200; i++) {
      const x = 27 + hash(i, 111) * 108, y = 132 + hash(i, 112) * 17;
      rect(x, y, hash(i, 113) > 0.85 ? 3 : 1, 1, hash(i, 114) > 0.5 ? "#fff0c8" : "#a87c4c");
    }
    for (const [x, y] of [[32, 144], [132, 143], [50, 146]]) {
      poly([[x - 7, y + 2], [x - 4, y - 4], [x, y - 6], [x + 4, y - 4], [x + 7, y + 2]], M(["#b4505c", "#e08484", "#ffb8ac", "#ffe0d4"]), 0.6, 2);
      for (let i = -2; i <= 2; i++) line(x, y + 2, x + i * 2.6, y - 4, "#b4505c");
    }
  }
  function fin(s, m, lift) {
    const X = (d) => 82 + s * d * 0.89;
    part(() => {
      tube(bez([X(30), 92], [X(50), 92], [X(58), 100], [X(56) + m, 122 - lift]), v => 12 - v * 4.4, SD, s > 0 ? -0.07 : 0.02);
      poly([[X(52) + m, 116 - lift], [X(62) + m, 122 - lift], [X(73) + m, 135 - lift], [X(64) + m, 134 - lift], [X(64) + m, 141 - lift], [X(56) + m, 135 - lift], [X(50) + m, 141 - lift], [X(46) + m, 132 - lift], [X(40) + m, 135 - lift], [X(48) + m, 120 - lift]], SD, s > 0 ? 0.46 : 0.56, 3, 0.2);
    });
    for (const [dx, dy] of [[70, 133], [62, 137], [50, 138], [42, 133]]) line(X(54) + m, 119 - lift, X(dx) + m, dy - lift, "#624028");
    path(bez([X(33), 85], [X(50), 86], [X(62), 100], [X(59) + m, 118 - lift]), "#ecd098");
  }
  function tailFin(sw) {
    part(() => poly([[105, 54], [119, 36 + sw], [132, 27 + sw], [146, 25 + sw], [142, 36 + sw], [150, 46 + sw], [140, 52 + sw], [143, 64 + sw], [122, 66], [112, 70]], SD, 0.56, 4, 0.4));
    for (const [x, y] of [[143, 28], [146, 45], [140, 61]]) path(bez([112, 60], [122, 52], [132, y + sw], [x, y + sw]), "#624028");
  }
  function body() {
    part(() => {
      poly([[82, 30], [100, 39], [120, 55], [140, 80], [136, 96], [120, 112], [100, 120], [82, 122], [64, 120], [44, 112], [28, 96], [24, 80], [44, 55], [64, 39]], SD, 0.54, 14, 0.4);
    });
    part(() => ell(82, 103, 36, 17, BL), null);
    for (let i = 0; i < 44; i++) {
      const x = 34 + hash(i, 121) * 96, y = 42 + hash(i, 122) * 54;
      if (Math.abs(x - 82) / 56 + Math.abs(y - 76) / 46 > 1 || (Math.abs(x - 82) < 46 && y > 56 && y < 90)) continue;
      const r = 1.4 + hash(i, 123) * 2;
      ell(x, y, r, r * 0.85, M(["#8c643c", "#b48c54", "#ecd098"]));
      px(x - r, y - r, "#fcecc0"); px(x + 1, y + r, "#3c2418");
    }
    part(() => tube(bez([82, 40], [81, 26], [84, 18], [92, 16]), v => 4.6 - v * 2.4, SD, 0.08));
    part(() => ell(94, 16, 4.4, 4.4, M(["#c8745c", "#f4a884", "#ffd8b8"])));
    part(() => tube([[82, 38], [82, 58], [82, 73]], v => 2 + v * 4, SD, 0.14), null);
  }
  function face(blink) {
    for (const s of [-1, 1]) {
      const x = 82 + s * 27, y = 67;
      part(() => ell(x, y, 13, 13, SD, 0, 0.08), "#3c2418");
      part(() => ell(x, y + 1, 9.5, 9.5, M(["#c89c40", "#ecc860", "#fce894", "#fff8d0"])), "#4c2c18");
      if (blink) {
        ell(x, y + 1, 9.5, 9.5, SD);
        arc(x, y - 1, 7, 5, 0.25, Math.PI - 0.25, "#3c2418", 2);
      } else {
        ell(x - s * 1.5, y + 2, 5.6, 6.4, "#160c18");
        rect(x - s * 1.5 - 3, y - 2, 3, 3, "#ffffff"); rect(x - s * 1.5 + 2, y + 5, 2, 2, "#b8a0c8");
      }
      tube(bez([x - s * 13, y - 9], [x - s * 6, y - 17], [x + s * 5, y - 16], [x + s * 13, y - 10]), v => 1.4 + Math.sin(v * Math.PI) * 1.8, SD, -0.08);
      ell(82 + s * 40, 87, 6.5, 3.6, M(["#c47458", "#e89878", "#f8b898"]));
    }
    ell(78, 79, 1.8, 2.4, "#3c2418"); ell(86, 79, 1.8, 2.4, "#3c2418");
  }
  function lips(open) {
    part(() => ell(82, 98, 21, 4 + open, "#3c0814"), null);
    if (open > 3) ell(82, 99 + open * 0.6, 11, open * 0.45, M(["#8c2440", "#c85068", "#ee8490"]));
    part(() => {
      poly([[55, 97], [62, 90 - open * 0.4], [71, 86 - open * 0.5], [77, 86 - open * 0.5], [82, 89 - open * 0.4], [87, 86 - open * 0.5], [93, 86 - open * 0.5], [102, 90 - open * 0.4], [109, 97], [100, 96 - open * 0.3], [90, 97 - open * 0.5], [82, 99 - open * 0.4], [74, 97 - open * 0.5], [64, 96 - open * 0.3]], LP, 0.56, 4, 0.3);
    }, "#300008");
    part(() => {
      poly([[55, 98], [64, 99 + open * 0.6], [74, 100 + open], [82, 100 + open], [90, 100 + open], [100, 99 + open * 0.6], [109, 98], [103, 107 + open * 0.8], [93, 113 + open], [82, 115 + open], [71, 113 + open], [61, 107 + open * 0.8]], LP, 0.56, 6, 0.4);
    }, "#300008");
    line(65, 91 - open * 0.4, 74, 88 - open * 0.5, "#ffc4bc", 2); line(89, 89 - open * 0.5, 95, 89 - open * 0.5, "#ff8c80");
    path(bez([66, 106 + open], [70, 110 + open], [74, 111 + open], [79, 111 + open]), "#ffc4bc", 2);
    rect(83, 110 + open, 3, 2, "#ffffff");
    for (const x of [74, 82, 91]) line(x, 103 + open, x - 1, 107 + open, "#b80c28");
  }
  function art(t) {
    keep("floor", floor, 0, 0, null);
    const p = t % 24;
    const b = -Math.round(Math.abs(wave(p, 24)) * 3);
    part(() => ell(82, 133, 44 + b * 2, 5, "#a87c4c"), null);
    const sw = Math.round(wave(p, 24, 1.2) * 2);
    keep("tail" + sw, () => tailFin(sw), 0, b, null);
    for (const s of [-1, 1]) {
      const ph = s < 0 ? 0 : Math.PI;
      const q = p - p % 3, m = Math.round(wave(q, 24, ph) * 2) * 2, lift = Math.max(0, Math.round(wave(q, 24, ph + 1.57) * 2) * 3);
      keep("fin" + s + "_" + m + "_" + lift, () => fin(s, m, lift), 0, 0, null);
    }
    keep("body", body, 0, b, null);
    const blink = t >= 40 && t <= 42;
    keep("face" + blink, () => face(blink), 0, b, null);
    const open = 3 + Math.round(wave(p, 24, -1.2) * 2) * 1.5;
    keep("lips" + open, () => lips(open), 0, b, null);
    for (let i = 0; i < 4; i++) {
      const k = mod(t / 48 + i / 4, 1);
      const x = 22 + i * 3 + Math.sin(k * 10 + i) * 4, y = 74 - k * 58;
      const r = i % 2 ? 3 : 4.5;
      part(() => { arc(x, y, r, r, 0, TAU, "#8cd4f4"); px(x - r * 0.4, y - r * 0.4, "#ffffff"); px(x - r * 0.4 + 1, y - r * 0.4, "#ffffff"); }, "#2c6c9c");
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
return ani_red_lipped_batfish_hi;
},
function(){
const food_italian_pesto_trofie_hi = (() => {
  // ジェノベーゼのトロフィエ　12fps・48コマ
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

  const PL = M(["#6c70a0", "#9ca2c4", "#c4cae0", "#e0e5f4", "#f4f6fd", "#ffffff"], null, 1);
  const PS = M(["#0c2c0c", "#1c4c10", "#306c14", "#4c9018", "#74b424", "#a4d440"], TX.stone, 0.6);
  const PA = M(["#4c6c14", "#789020", "#a8b834", "#d0d850", "#ecec80", "#fcfcc0"], TX.grain, 0.8);
  const BS = M(["#0c3818", "#14581c", "#248020", "#40a828", "#6ccc38", "#a8ec60"], TX.leaf, 0.8);
  const NUT = M(["#8c5c20", "#c49448", "#ecc87c", "#fce8b0", "#fffae0"], null, 1);

  function trofie(x, y, a, len, seed) {
    const c = Math.cos(a), s = Math.sin(a), pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10 - 0.5, w = Math.sin(i / 10 * TAU + seed) * 2.8;
      pts.push([x + c * u * len - s * w, y + s * u * len + c * w]);
    }
    part(() => {
      tube(pts, v => 1.4 + Math.sin(v * Math.PI) * 4.4, (v, xx, yy) => {
        const q = mod(v * len + ((xx - x) * -s + (yy - y) * c) * 1.2 + seed * 3, 9);
        return q < 2.6 ? PS : PA;
      }, 0.05);
      path(pts.slice(2, 8).map(p => [p[0] - 1, p[1] - 2]), "#fcfcc0");
    }, "#122c08");
  }
  function basil(x, y, a, len) {
    const c = Math.cos(a), s = Math.sin(a);
    const P = (u, w) => [x + c * u * len - s * w * len, y + s * u * len + c * w * len];
    part(() => poly([P(0, 0), P(0.18, 0.24), P(0.45, 0.34), P(0.72, 0.25), P(0.9, 0.1), P(1.05, 0), P(0.9, -0.1), P(0.72, -0.25), P(0.45, -0.34), P(0.18, -0.24)], BS, 0.56, 5, 0.4), "#06240c");
    path([P(-0.08, 0), P(0.35, 0.02), P(0.7, 0.01), P(0.95, 0)], "#b8f070");
    for (const u of [0.25, 0.45, 0.65]) for (const d of [-1, 1]) line(...P(u, 0), ...P(u + 0.17, d * 0.2), "#6ccc38");
  }
  function pinenut(x, y, a) {
    part(() => ell(x, y, 4.6, 2.8, NUT, a, 0.06), "#5c3808");
    px(x - 1, y - 1, "#ffffff");
  }
  function dish() {
    part(() => {
      ell(82, 112, 71, 38, PL, 0, -0.08);
      ell(82, 108, 70, 35, PL, 0, 0.08);
    });
    arc(82, 108, 64, 31, 0, TAU, "#2c6c4c");
    arc(82, 108, 61, 29, 0, TAU, "#40906c");
    scan(20, 80, 144, 140, (x, y) => {
      const u = (x - 82) / 55, v = (y - 109) / 25, d = u * u + v * v;
      return d <= 1 ? tone(PL, 0.62 + u * 0.14 + v * 0.34 - (d > 0.86 ? (v < 0 ? 0.3 : -0.1) : 0), x, y) : 0;
    });
    part(() => {
      scan(30, 70, 136, 134, (x, y) => {
        const u = (x - 82) / 46, v = (y - 106) / (y < 106 ? 34 : 22), d = u * u + v * v;
        const w = 1 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.35;
        return d <= w ? tone(PS, 0.46 - u * 0.14 - v * 0.2, x, y) : 0;
      });
    }, "#122c08");
    const pieces = [[68, 87, -0.3, 30], [97, 86, 0.5, 30], [82, 78, 0.1, 27], [53, 100, -0.8, 31], [111, 100, 0.85, 31], [80, 96, 0.4, 32], [62, 115, 0.25, 31], [101, 116, -0.35, 31], [82, 123, 0.05, 29], [46, 112, 0.7, 24], [119, 111, -0.7, 24], [94, 103, -0.7, 30], [69, 103, 1.1, 27], [81, 111, -0.2, 30]];
    pieces.forEach((p, i) => trofie(p[0], p[1], p[2], p[3], i * 1.7));
    for (const [x, y, a] of [[58, 92, 0.4], [108, 91, -0.6], [89, 118, 0.2], [52, 109, -0.3], [114, 108, 0.9], [72, 96, -1], [98, 96, 0.3]]) pinenut(x, y, a);
    for (const [x, y] of [[74, 85], [104, 110], [64, 109], [90, 92], [85, 104], [58, 119]]) {
      part(() => poly([[x - 4, y], [x + 1, y - 3], [x + 5, y - 1], [x, y + 2]], NUT, 0.86, 1), "#8c6820");
    }
    for (let i = 0; i < 90; i++) {
      const x = 46 + hash(i, 131) * 72, y = 80 + hash(i, 132) * 44;
      px(x, y, hash(i, 133) > 0.5 ? "#fffae0" : "#1c4c10");
    }
    basil(80, 82, -2.55, 30); basil(83, 80, -0.85, 33); basil(82, 82, -1.72, 24);
    pinenut(27, 111, 0.6); pinenut(139, 116, -0.4);
  }
  function art(t) {
    keep("dish", dish, 0, 0, null);
    const g = mod(t, 48);
    for (const [x, y, at] of [[62, 83, 0], [100, 80, 12], [106, 113, 24], [66, 118, 36], [80, 93, 18], [112, 97, 42], [63, 62, 30], [94, 58, 6]]) {
      const k = mod(g - at, 48);
      if (k < 10) spark(x, y, Math.sin((k + 0.5) / 10 * Math.PI) * 4, "#ffffff", null);
    }
    steam(45, 85, 52, t, 0.15, "#f4f6ff", "#aeb8d8");
    steam(83, 54, 46, t, 0.55, "#f4f6ff", "#aeb8d8");
    steam(121, 83, 52, t, 0.85, "#f4f6ff", "#aeb8d8");
    twinkle(t, 10, 27, 98, 5, "#ffffff", "#6c70a0");
    twinkle(t, 34, 128, 134, 5, "#ffffff", "#6c70a0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_italian_pesto_trofie_hi;
},
function(){
const med_urine_test_strip_hi = (() => {
  // 尿試験紙と色見本ボトル　12fps・48コマ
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

  const WH = M(["#646c94", "#8c94b8", "#b4bcd8", "#d6dcee", "#eef2fc", "#ffffff"], null, 1);
  const BC = M(["#0c245c", "#143c84", "#1c5cb4", "#2c80dc", "#54a8f4", "#a4d4ff"], null, 1);
  const PAD = [
    [["#946808", "#cc9c0c", "#f4c818", "#ffe448", "#fff8a0"]],
    [["#0c5424", "#1c8434", "#34b044", "#68d460", "#b4f49c"]],
    [["#10387c", "#1c60b4", "#2c88e4", "#60b4fc", "#b4e0ff"]],
    [["#8c3004", "#c45408", "#f47c14", "#ffa440", "#ffd090"]],
    [["#74103c", "#ac2064", "#e04090", "#fc70b4", "#ffb8d8"]]
  ].map(p => M(p[0], TX.paper, 0.6));
  const DULL = [["#8c846c", "#b4ac90", "#d4ccb0", "#e8e2cc"], ["#74887c", "#9cb0a0", "#c0d0c0", "#dce8da"], ["#747c98", "#9ca6c0", "#c0cade", "#dce4f0"], ["#94807c", "#baa49c", "#dac8c0", "#eee2dc"], ["#90788c", "#b4a0b0", "#d4c4d0", "#eadfe8"]].map(c => M(c, TX.paper));

  function bottle() {
    part(() => {
      cyl(55, 48, 140, 36, 36, WH, 0.03);
      ell(55, 140, 36, 8, WH, 0, -0.08);
    });
    part(() => { cyl(55, 34, 48, 29, 29, WH); ell(55, 48, 32, 6, WH, 0, 0.06); });
    for (let i = -6; i <= 6; i++) line(55 + i * 4.4, 36, 55 + i * 4.4, 45, i < 0 ? "#b4bcd8" : "#8c94b8");
    part(() => ell(55, 33, 30, 6.5, WH, 0, 0.14));
    part(() => ell(55, 33, 24, 4.6, M(["#242444", "#404064", "#64648c"])), "#8c94b8");
    part(() => cyl(55, 58, 130, 36, 36, BC));
    for (const y of [58, 127]) cyl(55, y, y + 3, 36, 36, WH, 0.08);
    part(() => box(28, 66, 54, 57, 4, M(["#c0c8e4", "#e4e9f8", "#f8faff", "#ffffff"], TX.paper), 0.72, 2), "#0c245c");
    const chart = [["#fff4b4", "#fce070", "#f0c030", "#c89014"], ["#d8f4b4", "#98dc64", "#40b044", "#187440"], ["#d0ecff", "#7cc4f8", "#3088e0", "#2450a8"], ["#ffe0c0", "#ffb470", "#f47c30", "#bc4c18"], ["#ffd8ec", "#fc9cc8", "#e85498", "#a82864"]];
    for (let r = 0; r < 5; r++) {
      line(31, 74 + r * 10, 33, 74 + r * 10, "#646c94", 2);
      for (let c = 0; c < 4; c++) {
        const x = 37 + c * 11, y = 70 + r * 10;
        rect(x - 1, y - 1, 10, 9, "#646c94"); rect(x, y, 8, 7, chart[r][c]); rect(x, y, 8, 1, "#ffffff");
      }
    }
    line(24, 55, 24, 136, "#ffffff", 2); line(29, 36, 29, 45, "#ffffff");
  }
  function cap() {
    part(() => {
      cyl(92, 135, 146, 19, 19, BC);
      ell(92, 146, 19, 5, BC, 0, -0.1);
    });
    part(() => ell(92, 135, 19, 6.5, BC, 0, 0.18), "#0c245c");
    arc(92, 135, 13, 4, 0, TAU, "#a4d4ff");
    for (let i = -4; i <= 4; i++) line(92 + i * 4, 141, 92 + i * 4, 146, i < 0 ? "#54a8f4" : "#143c84");
  }
  function pad(i, on) {
    const y = 115 - i * 22;
    part(() => box(115, y, 27, 17, 2, on ? PAD[i] : DULL[i], 0.62, 3, 0.3), "#30344c");
    if (on) { line(118, y + 3, 127, y + 3, "#ffffff"); px(118, y + 5, "#ffffff"); }
  }
  function art(t) {
    keep("shadow", () => { ell(58, 145, 45, 6, "#a4aac4"); ell(130, 150, 20, 2.6, "#a4aac4"); }, 0, 0, null);
    keep("bottle", bottle, 0, 0, null);
    keep("cap", cap, 0, 0, null);
    keep("strip", () => {
      part(() => box(113, 12, 31, 138, 4, WH, 0.74, 3, 0.2), "#3c4264");
      line(117, 16, 117, 146, "#ffffff", 2); line(140, 18, 140, 144, "#b4bcd8");
      for (let y = 136; y < 146; y += 3) line(122, y, 135, y, "#d6dcee");
    }, 0, 0, null);
    const k = mod(t + 34, 48);
    for (let i = 0; i < 5; i++) {
      const on = k >= 4 + i * 6, fresh = on && k < 10 + i * 6;
      keep("pad" + i + on, () => pad(i, on), 0, 0, null);
      if (fresh) {
        const y = 123 - i * 22, d = Math.floor((k - 4 - i * 6) / 2);
        const c = PAD[i].r[5];
        for (const s of [-1, 1]) {
          const x = 128 + s * (18 + d * 1.5);
          for (const dy of [-7, 0, 7]) part(() => line(x, y + dy, x + s * 4, y + dy * 1.35, c, 2), "#30344c");
        }
        spark(119, y - 6, 5 - d, "#ffffff", PAD[i].r[1]);
      }
    }
    twinkle(t, 36, 144, 22, 6, "#ffffff", "#2c80dc");
    twinkle(t, 40, 104, 60, 6, "#ffffff", "#34b044");
    twinkle(t, 14, 78, 56, 4, "#ffffff", "#1c5cb4");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_urine_test_strip_hi;
},
function(){
const body_frog_sticky_pad_hi = (() => {
  // 枝に吸い付くアマガエルの指　12fps・48コマ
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

  const FG = M(["#0c3820", "#165824", "#247c28", "#3ca42c", "#68c830", "#9ce43c", "#d4fc70", "#f4ffc0"], TX.grain, 1.4);
  const OR = M(["#6c1c04", "#a43804", "#dc5c08", "#fc8414", "#ffac2c", "#ffd458", "#fff4a8"], TX.grain, 1.6);
  const BR = M(["#241008", "#40200c", "#643416", "#8c4c22", "#b46c34", "#d89450", "#f4bc78"], TX.woodH);
  const LV = M(["#10381c", "#1c5824", "#30802c", "#50a838", "#80cc4c"], TX.leaf, 0.4);

  function branch() {
    part(() => tube(bez([36, 106], [30, 90], [24, 82], [28, 68]), v => 5 - v * 2, BR, 0.04));
    part(() => poly([[28, 70], [15, 62], [12, 48], [21, 38], [28, 30], [35, 42], [41, 54], [37, 66]], LV, 0.56, 6, 0.45), "#082410");
    path(bez([28, 70], [26, 56], [28, 44], [28, 32]), "#9cdc64");
    for (const [y, d] of [[62, -1], [52, -1], [44, -1], [58, 1], [48, 1]]) line(27, y, 27 + d * 10, y - 7, "#80cc4c");
    part(() => tube(bez([28, 119], [60, 112], [98, 108], [139, 93]), v => 13 - v * 4, BR));
    part(() => tube(bez([114, 101], [126, 108], [130, 118], [139, 122]), v => 5.4 - v * 3, BR, -0.05));
    for (const [x, y] of [[29, 119], [137, 94]]) { ell(x, y, 4, x < 80 ? 9.4 : 6.4, M(["#8c5c2c", "#c49454", "#ecc888"]), x < 80 ? -0.15 : -0.35); arc(x, y, 2, x < 80 ? 5 : 3, 0, TAU, "#8c5c2c"); }
    for (const [x, y, r] of [[44, 113, 4], [122, 100, 3]]) { ell(x, y, r * 1.3, r, BR, -0.2, -0.15); ell(x, y, r * 0.5, r * 0.4, "#241008"); }
    for (let i = 0; i < 40; i++) {
      const x = 34 + hash(i, 141) * 98, y = 120 - (x - 14) * 0.2 + (hash(i, 142) - 0.6) * 14;
      line(x, y, x + 5, y - 1, hash(i, 143) > 0.5 ? "#40200c" : "#d89450");
    }
    for (let i = 0; i < 60; i++) {
      const x = 58 + hash(i, 144) * 24 + (i % 3) * 22, y = 121 - (x - 14) * 0.22 + hash(i, 145) * 5;
      rect(x, y, 2, 1, i % 2 ? "#6c8c2c" : "#98ac3c");
    }
  }
  const BX = 80, BY = 98;
  const ANG = [-1.38, -0.48, 0.34, 1.22], LEN = [50, 62, 65, 52];
  function hand(grip) {
    const fingers = ANG.map((a, i) => {
      const spread = a * (1.08 - grip * 0.28), L = LEN[i] * (1 - grip * 0.23);
      const mx = BX + Math.sin(spread * 0.72) * L * 0.58, my = BY - Math.cos(spread * 0.72) * L * 0.58;
      return { mx, my, ex: BX + Math.sin(spread) * L, ey: BY - Math.cos(spread) * L };
    });
    part(() => {
      tube(bez([48, 143], [55, 132], [68, 124], [BX, BY + 6]), v => 10.5 + v * 1.5, FG);
      ell(BX, BY, 18, 15, FG);
      for (const f of fingers) tube([[BX, BY], [(BX + f.mx) / 2, (BY + f.my) / 2], [f.mx, f.my], [f.ex, f.ey]], v => 7.4 - Math.sin(v * Math.PI * 0.92) * 2.9 + (v > 0.45 && v < 0.62 ? 0.7 : 0), FG, 0.02);
    }, "#062414");
    for (const f of fingers) {
      path(bez([BX, BY - 6], [(BX + f.mx) / 2 - 1, (BY + f.my) / 2 - 2], [f.mx - 1, f.my - 1], [f.ex - 1, f.ey + 6], 12), "#d4fc70");
      line(f.mx - 3, f.my + 1, f.mx + 3, f.my - 1, "#247c28");
    }
    ell(BX - 3, BY + 1, 9, 7, FG, 0, 0.16);
    for (const [x, y, r] of [[52, 137, 3], [61, 128, 2.4], [72, 116, 2], [90, 102, 2.6], [70, 100, 2], [86, 92, 1.6], [56, 140, 1.6]]) {
      ell(x, y, r, r * 0.8, FG, 0, -0.16); px(x - 1, y - 1, "#f4ffc0");
    }
    path(bez([47, 138], [55, 129], [64, 122], [72, 114]), "#f4ffc0");
    for (const f of fingers) {
      const rx = 11 + grip * 1.2, ry = 11 - grip * 1.2;
      part(() => ell(f.ex, f.ey, rx, ry, OR), "#481004");
      arc(f.ex, f.ey, rx * 0.55, ry * 0.55, 0.4, 2.3, "#dc5c08", 2);
      ell(f.ex - rx * 0.35, f.ey - ry * 0.38, 2.8, 2, "#fff4a8"); rect(f.ex - rx * 0.45, f.ey - ry * 0.48, 2, 2, "#ffffff");
    }
  }
  function art(t) {
    keep("branch", branch, 0, 0, null);
    const grip = Math.round((0.5 - 0.5 * Math.cos(t / 48 * TAU)) * 10) / 10;
    keep("hand" + grip, () => hand(grip), 0, 0, null);
    const u = mod(t, 48) / 48;
    const dy = 112 + Math.round(Math.pow(Math.max(0, u - 0.55), 2) * 180);
    part(() => {
      ell(127, dy, 3.6, 4.4, M(["#2874b8", "#54acec", "#9cdcff", "#e8faff"]));
      poly([[124, dy - 2], [127, dy - 9], [130, dy - 2]], "#9cdcff");
    }, "#14447c");
    px(126, dy - 2, "#ffffff"); px(126, dy - 1, "#ffffff");
    twinkle(t, 10, 141, 62, 6, "#ffffff", "#247c28");
    twinkle(t, 26, 32, 92, 5, "#ffffff", "#643416");
  }

  return function(frame = 0) {
    main.fill(0);
    art(mod(Math.floor(frame), 48));
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_frog_sticky_pad_hi;
},
function(){
const play_amusement_caterpillar_hi = (() => {
  // 緑の幌が閉じる遊園地の青虫列車遊具　12fps・48コマ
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

  const GRN = M(["#155236", "#1f7a3a", "#37a63f", "#66cc48", "#a8e862", "#dcf79a"], speck, 0.7);
  const LIME = M(["#4f9a34", "#86c93f", "#bfe85a", "#eafc9e"], weave);
  const YEL = M(["#a8601a", "#e09a22", "#ffc93a", "#ffe56e", "#fff6b8"], soft, 0.5);
  const RED = M(["#701a28", "#a82c30", "#d8483a", "#f47a52", "#ffb080"], soft, 0.8);
  const WOOD = M(["#4a2418", "#74402a", "#a0643a", "#c98e54"], woodH);
  const POST = M(["#5a2030", "#8c3438", "#bc5442", "#e48660", "#ffc09a"], brush, 0.6);
  const STEEL = M(["#2c2744", "#4c4a70", "#7c7ea4", "#b8bdd6", "#eef2ff"], soft, 1);
  const rail = x => 112 + 5 * Math.sin((x + scene.f) * TAU / 48);

  function wheel(x, y, f) {
    part(() => {
      ell(x, y, 7.5, 7.5, STEEL);
      ell(x, y, 5, 5, "#3a3354");
      for (let k = 0; k < 4; k++) {
        const a = f * TAU / 24 + k * TAU / 4;
        line(x, y, x + Math.cos(a) * 5, y + Math.sin(a) * 5, "#c4c8e0", 1);
      }
      ell(x, y, 2.4, 2.4, YEL);
    });
  }

  function car(x, f, n) {
    const y = Math.round(rail(x)) - 21;
    part(() => cap(x + 12, y + 8, x + 22, y + 8, 3, 3, STEEL));
    part(() => ell(x, y, 17.5, 17, GRN));
    part(() => ell(x + 1, y + 8, 12.5, 7.5, YEL));
    for (let k = -1; k <= 1; k++) arc(x + 1, y + 1 + k * 4, 11, 8, 0.6, 2.5, "#c47c1e", 1);
    // 背中の水玉
    ell(x - 9, y - 7, 2.6, 2.2, "#c6f27c");
    ell(x + 8, y - 9, 2, 1.8, "#c6f27c");
    // 顔
    const blink = (f + n * 11) % 48 >= 40 && (f + n * 11) % 48 < 43;
    for (const ex of [x - 5, x + 7]) {
      if (blink) { line(ex - 2, y - 4, ex + 2, y - 4, "#16262a", 1); continue; }
      ell(ex, y - 4, 2.3, 3.4, "#16262a");
      rect(ex - 1, y - 6, 2, 2, "#ffffff");
      px(ex + 1, y - 2, "#9fd8c0");
    }
    curve([[x - 3, y + 1], [x + 1, y + 4], [x + 5, y + 1]], "#14402a", 1);
    ell(x - 10, y + 1, 3, 1.8, "#ff8f86");
    ell(x + 12, y + 1, 3, 1.8, "#ff8f86");
    wheel(x - 10, y + 15, f);
    wheel(x + 10, y + 15, f);
  }

  function scene(f) {
    scene.f = f;
    // 土台と支柱
    part(() => {
      poly([[14, 139], [150, 139], [146, 147], [18, 147]], WOOD, 0.55, 0.3);
      for (let x = 26; x < 146; x += 22) { rect(x, 141, 2, 2, "#e8c27a"); rect(x, 142, 2, 1, "#5a3420"); }
    }, "#2a1410", "base");
    for (const x of [24, 54, 84, 114, 140]) {
      const y = Math.round(rail(x)) + 6;
      part(() => {
        lathe(x, y, 139, 3, POST);
        lathe(x, 136, 139, 5, POST, -0.1);
      });
    }
    part(() => {
      for (let i = 0; i < 4; i++) {
        const a = 24 + i * 30 - (i === 3 ? 0 : 0), b = a + (i === 3 ? 26 : 30);
        line(a, rail(a) + 11, b, 136, "#8c3438", 2);
        line(b, rail(b) + 11, a, 136, "#bc5442", 2);
      }
    });
    // 波打つレール
    part(() => {
      for (let x = 12; x <= 152; x++) {
        const y = Math.round(rail(x));
        const c = ["#ffe2b0", "#ffae6a", "#e8663e", "#c0402e", "#8a2430"];
        for (let k = 0; k < 5; k++) px(x, y + k, c[k]);
        if ((x + f) % 12 < 3) { px(x, y + 5, "#c98e54"); px(x, y + 6, "#74402a"); }
      }
    });
    const sway = Math.round(2.5 * Math.sin(f * TAU / 48));
    const bob = Math.round(1.6 * Math.sin(f * TAU / 24));
    // 幌の支柱
    part(() => {
      cap(19 + sway, 52 + bob, 22, 92, 2, 2, STEEL);
      cap(96 + sway, 52 + bob, 92, 92, 2, 2, STEEL);
      cap(57 + sway, 44 + bob, 57, 82, 2, 2, STEEL);
    });
    car(37, f, 0);
    car(73, f, 1);
    // 緑の幌
    part(() => {
      const x0 = 14, x1 = 102;
      for (let x = x0; x <= x1; x++) {
        const xs = x + sway;
        const u = (x - 58) / 44;
        const top = Math.round(24 + 19 * u * u + bob);
        const s = Math.floor((x - x0) / 11);
        const local = ((x - x0) % 11) / 10;
        const low = top + 21 + Math.round(Math.sin(Math.min(1, local) * Math.PI) * 5 + 2 * Math.sin((x * 0.09) - f * TAU / 24));
        const m = s % 2 ? LIME : GRN;
        for (let y = top; y <= low; y++) {
          const d = (y - top) / (low - top);
          let t = 0.86 - d * 0.55 - Math.max(0, u) * 0.14 + Math.sin(local * Math.PI) * 0.12 - 0.05;
          if (y === top + 16) t -= 0.25;
          if (y > low - 3) t += 0.2;
          put(xs, y, shade(m, t, xs, y));
        }
        if (local === 0) for (let y = top + 1; y < low - 3; y++) put(xs, y, hex("#1c6434"));
      }
    }, "#10382a");
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 11, u = (x - 58) / 44;
      part(() => ell(x + sway, 24 + 19 * u * u + bob + 24 + 2 * Math.sin(x * 0.09 - f * TAU / 24), 2.5, 2.5, YEL));
    }
    part(() => { cap(58 + sway, 22 + bob, 58 + sway, 17 + bob, 1.4, 1.4, STEEL); ell(58 + sway, 17 + bob, 3.4, 3.4, YEL); });
    part(() => {
      const w = Math.round(2 * Math.sin(f * TAU / 12));
      poly([[60 + sway, 17 + bob], [75 + sway, 18 + bob + w], [60 + sway, 24 + bob]], RED, 0.66, 0.3);
    });
    // 先頭の顔
    const hx = 122, hy = Math.round(rail(hx)) - 30;
    const t1 = Math.round(2 * Math.sin(f * TAU / 24)), t2 = Math.round(2 * Math.sin(f * TAU / 24 + 1.7));
    part(() => {
      tube([[hx - 8, hy - 20], [hx - 11, hy - 31], [hx - 16 + t1, hy - 37]], 2.4, 1.8, GRN);
      tube([[hx + 8, hy - 20], [hx + 12, hy - 31], [hx + 17 + t2, hy - 36]], 2.4, 1.8, GRN);
    });
    part(() => ell(hx - 17 + t1, hy - 39, 5.5, 5.5, YEL));
    part(() => ell(hx + 18 + t2, hy - 38, 5.5, 5.5, YEL));
    part(() => ell(hx, hy, 26, 25, GRN));
    ell(hx - 13, hy - 16, 4, 2.6, "#c6f27c", -0.6);
    px(hx - 17, hy - 11, "#eaffc0"); px(hx - 16, hy - 11, "#eaffc0");
    const blink = f >= 30 && f < 33;
    for (const ex of [hx - 8, hx + 10]) {
      if (blink) { curve([[ex - 4, hy - 5], [ex, hy - 3], [ex + 4, hy - 5]], "#122428", 2); continue; }
      ell(ex, hy - 5, 4.6, 6.6, "#122428");
      ell(ex, hy - 2.5, 3, 3, "#2c6a5a");
      ell(ex - 1.5, hy - 8, 2, 2.3, "#ffffff");
      rect(ex + 1, hy - 2, 2, 1, "#d8fff0");
    }
    part(() => ell(hx + 1, hy + 9, 6.5, 5.5, "#7a1c34"), "#14402a");
    ell(hx + 1, hy + 12, 4, 2.4, "#ff6f86");
    rect(hx - 4, hy + 4, 11, 2, "#ffffff");
    ell(hx - 16, hy + 5, 4.6, 2.8, "#ff8f86");
    ell(hx + 18, hy + 5, 4.6, 2.8, "#ff8f86");
    wheel(hx - 14, hy + 24, f);
    wheel(hx + 13, hy + 24, f);
    twinkle(f, 6, 138, 40, 6);
    twinkle(f, 28, 24, 24, 5);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return play_amusement_caterpillar_hi;
},
function(){
const appl_electric_carpet_cleaner_hi = (() => {
  // 布ソファの汚れを吸い上げる水洗い掃除機　12fps・48コマ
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

  const WHT = M(["#6c739c", "#99a3c4", "#c6d0e6", "#e8eef8", "#fbfdff"], soft, 0.8);
  const BLU = M(["#173a72", "#23609e", "#3690cc", "#62c2ec", "#aee8fc"], soft, 1);
  const GLS = M(["#5b93b8", "#8cc4dc", "#b8e4f0", "#dcf6fb", "#f6feff"], flatTex, 1);
  const DRK = M(["#1d1a34", "#35335a", "#57588a", "#868bb8"], speck, 0.8);
  const MUD = M(["#5e4830", "#866a44", "#ab905e", "#cdb680"], soft);
  const SOFA = M(["#5c2c48", "#8a4258", "#b4606a", "#d68a80", "#efb49c"], weave);
  const ORG = M(["#9a2c2a", "#d8503a", "#ff8a58", "#ffc090"], soft, 1);
  const hose = [[53, 46], [49, 31], [60, 20], [80, 18], [99, 25], [109, 39], [112, 52]];
  const hosePts = spline(hose, 24);

  function machine() {
    // 取っ手
    part(() => tube([[26, 60], [25, 47], [32, 41], [50, 41], [61, 47], [63, 60]], 3.6, 3.6, BLU));
    // 本体
    part(() => {
      poly([[20, 61], [28, 55], [68, 55], [78, 61], [78, 128], [70, 136], [22, 136], [14, 128], [14, 68]], WHT, 0.62, 0.45, 2.4);
    });
    part(() => {
      poly([[14, 110], [78, 104], [78, 128], [70, 136], [22, 136], [14, 128]], BLU, 0.55, 0.45, 2.4);
    });
    line(16, 108, 76, 102, "#62c2ec", 2);
    // ホースの差し込み口
    part(() => { lathe(53, 46, 56, y => y < 50 ? 6 : 8, BLU); });
    // タンクの窓枠
    part(() => poly([[22, 63], [70, 63], [70, 101], [22, 104]], DRK, 0.5, 0.3, 1.5));
    // 操作部
    part(() => ell(28, 120, 6, 6, ORG));
    line(28, 116, 28, 120, "#fff4dc", 2);
    for (let k = 0; k < 4; k++) { line(40, 115 + k * 5, 68, 113 + k * 5, "#173a72", 2); line(40, 117 + k * 5, 68, 115 + k * 5, "#62c2ec", 1); }
    // 車輪
    for (const x of [26, 66]) {
      part(() => ell(x, 138, 9, 9, DRK));
      part(() => ell(x, 138, 4, 4, WHT));
    }
  }

  function sofa() {
    part(() => {
      poly([[72, 138], [78, 130], [146, 130], [150, 137], [149, 147], [75, 148]], SOFA, 0.52, 0.3, 2);
    }, "#35162c");
    for (let x = 80; x < 148; x += 4) { px(x, 142, "#efb49c"); px(x + 1, 142, "#efb49c"); }
    line(75, 140, 149, 139, "#7a3450", 1);
    ell(136, 135, 6, 2.4, "#a0506a");
  }

  function scene(f) {
    part(sofa, "#35162c", "sofa");
    off(0, Math.round(0.6 * Math.sin(f * TAU / 8)), () => part(machine, "#241c3c", "body"));
    const jig = Math.round(0.6 * Math.sin(f * TAU / 8));
    // タンク内の汚水
    for (let x = 25; x <= 67; x++) {
      const top = Math.round(80 + 2.2 * Math.sin(x * 0.19 + f * TAU / 16) + 1.2 * Math.sin(x * 0.4 - f * TAU / 12));
      for (let y = 66; y <= 99; y++) {
        const yy = y + jig;
        if (y < top) put(x, yy, shade(GLS, 0.62 - (x - 25) * 0.004 + (y - 66) * 0.008, x, y));
        else if (y < top + 2) put(x, yy, hex("#f2e6c0"));
        else put(x, yy, shade(MUD, 0.8 - (y - top) * 0.028 - Math.abs(x - 44) * 0.008, x, y));
      }
    }
    for (let i = 0; i < 7; i++) {
      const u = ((f + i * 7) % 24) / 24;
      const x = 29 + i * 6 + Math.round(Math.sin(u * 7 + i) * 1.6), y = 98 - u * 16;
      ell(x, y + jig, 1.4 + (i % 2), 1.4 + (i % 2), "#e8d8a8");
      px(x - 1, y - 1 + jig, "#fffbe4");
    }
    line(27, 68 + jig, 27, 94 + jig, "#ffffff", 2);
    line(31, 68 + jig, 31, 73 + jig, "#ffffff", 1);
    for (const y of [72, 80, 88]) { line(61, y + jig, 66, y + jig, "#e8f8ff", 1); }
    // 蛇腹ホース
    part(() => { for (let i = 0; i < hosePts.length; i += 3) ell(hosePts[i][0], hosePts[i][1], 6.4, 6.4, GLS); }, "#2e5480", "hose");
    for (let i = 4; i < hosePts.length - 3; i++) {
      const p = hosePts[i], flow = ((i - f * 2) % 24 + 24) % 24;
      if (flow < 7) ell(p[0], p[1] + 1, 3.2, 3.2, "#b49a68");
      else if (flow >= 13 && flow < 16) ell(p[0], p[1], 2.2, 2.2, "#8ed4f4");
      else if (flow === 3 + 7) px(p[0] - 1, p[1] - 3, "#ffffff");
    }
    for (let i = 6; i < hosePts.length - 4; i += 7) {
      const a = hosePts[i - 1], b = hosePts[i + 1], p = hosePts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      line(p[0] - dy / l * 6, p[1] + dx / l * 6, p[0] + dy / l * 6, p[1] - dx / l * 6, "#6aa4c6", 1);
      px(p[0] + dy / l * 3, p[1] - dx / l * 3, "#ffffff");
    }
    // 透明T字ノズル
    part(() => {
      poly([[104, 55], [121, 55], [122, 98], [142, 112], [144, 126], [82, 126], [84, 112], [103, 98]], GLS, 0.64, 0.4, 2);
    }, "#2e5480");
    part(() => { lathe(112.5, 49, 61, y => y < 52 ? 9 : 11, BLU); });
    line(104, 58, 121, 58, "#aee8fc", 1);
    // ノズル内を吸い上がる水と泡
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 4.8) % 24) / 24;
      const spread = u < 0.45 ? (1 - u / 0.45) * 22 : 0;
      const x = 112 + (i % 2 ? 1 : -1) * spread * (0.4 + (i % 3) * 0.3) + Math.sin(u * 10 + i) * 4;
      const y = 119 - u * 56;
      if (i % 3 === 0) {
        part(() => ell(x, y, 3.4, 3.4, "#e4fbff"), "#4a90c0");
        rect(Math.round(x) - 2, Math.round(y) - 2, 2, 2, "#ffffff");
      } else if (i % 3 === 1) {
        part(() => { cap(x, y + 5, x, y, 1, 2.8, BLU); }, "#2e5480");
      } else {
        part(() => cap(x, y + 4, x, y, 1, 2.2, MUD), "#5e4830");
      }
    }
    line(108, 64, 108, 96, "#ffffff", 2);
    line(90, 115, 102, 104, "#ffffff", 2);
    line(118, 64, 118, 94, "#7fbcda", 1);
    part(() => poly([[81, 122], [145, 122], [143, 128], [83, 128]], BLU, 0.62, 0.3, 1), "#173a72");
    for (let x = 87; x < 140; x += 5) line(x, 126, x + 2, 126, "#0f2850", 1);
    // 床の水しぶき
    for (let i = 0; i < 8; i++) {
      const u = ((f + i * 3) % 12) / 12, side = i % 2 ? 1 : -1;
      const x = 113 + side * (38 - 14 * u) - side * (i % 4) * 2;
      const y = 133 - Math.sin(u * Math.PI * 0.6) * (8 + (i % 3) * 4);
      part(() => ell(x, y, 2.6 - u, 2.6 - u, i < 4 ? "#8ed4f4" : "#f4fdff"), "#2e6ca8");
    }
    twinkle(f, 10, 138, 76, 6, "#bff0ff");
    twinkle(f, 34, 92, 72, 5, "#bff0ff");
    twinkle(f, 22, 72, 62, 4);
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return appl_electric_carpet_cleaner_hi;
},
function(){
const stat_magnetic_pushpin_pawn_hi = (() => {
  // チェス駒形の可愛い色とりどり磁石ピン　12fps・48コマ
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

  const COLS = [
    ["#6c0c30", "#a81838", "#de3044", "#fa645a", "#ffa894", "#ffe0d4"],
    ["#8a4a08", "#c47a0a", "#f0a814", "#ffd232", "#ffec76", "#fffac8"],
    ["#08503e", "#0f7a4a", "#22a858", "#52d272", "#9cf0a0", "#dcffd8"],
    ["#14246c", "#1c46a4", "#2c74d8", "#52a8f6", "#94d8ff", "#dcf6ff"]
  ];
  const RESIN = COLS.map(c => M(c, flatTex, 1));
  const STEEL = M(["#2e2a48", "#55547a", "#8b8cb0", "#c2c6dc", "#f2f5ff"], brush, 1);
  const XS = [23, 49, 75, 101, 130], ORDER = [0, 1, 2, 3, 0];

  function pawn(x, base, ci, sq, gl) {
    const m = RESIN[ci], C = COLS[ci];
    const top = base - 72 + sq * 2;
    // 磁石の台
    part(() => { lathe(x, base - 3, base + 3, y => y >= base + 2 ? 10 : 11, STEEL); }, "#1e1834");
    line(x - 9, base + 1, x + 9, base + 1, "#3a3658", 1);
    // 胴体
    part(() => {
      const y0 = top + 26, y1 = base - 4;
      lathe(x, y0, y1, y => {
        const u = (y - y0) / (y1 - y0);
        if (u > 0.84) return 12 + sq - (u > 0.96 ? 1 : 0);
        if (u > 0.74) return 8.5 + sq * 0.6;
        return 4.6 + Math.pow(u, 2.4) * 5 + sq * u;
      }, m);
    }, C[0]);
    line(x - 9 - sq, base - 11, x + 9 + sq, base - 11, C[0], 1);
    line(x - 9 - sq, base - 10, x + 1, base - 10, C[4], 1);
    // 首の輪
    part(() => ell(x, top + 27, 10.5 + sq * 0.5, 3.4, m), C[0]);
    line(x - 7, top + 26, x - 1, top + 25, C[5], 1);
    // 頭
    part(() => ell(x, top + 13, 12 + sq * 0.6, 12.4 - sq * 0.8, m), C[0]);
    // 透ける樹脂の芯と反射
    arc(x, top + 13, 8.6, 9, 0.25, 1.45, C[4], 2);
    arc(x, top + 13, 6.4, 7, 0.45, 1.25, C[5], 1);
    ell(x - 4, top + 7.5, 3, 2.4, "#ffffff", -0.6);
    rect(x - 7, top + 12, 2, 2, "#ffffff");
    line(x - 2, top + 33, x - 4, base - 17, C[4], 2);
    line(x - 2, top + 33, x - 3, top + 38, "#ffffff", 1);
    line(x + 3, top + 34, x + 5, base - 17, C[3], 1);
    line(x - 7, base - 7, x - 4, base - 7, "#ffffff", 1);
    arc(x, base - 7, 8 + sq, 2.4, 0.2, 1.4, C[4], 1);
    if (gl) { rect(x + 4, top + 7, 2, 2, C[5]); px(x + 6, top + 10, "#ffffff"); }
  }

  // 樹脂を通った色つきの影
  function shadow(x, base, ci, w) {
    const C = COLS[ci];
    area(x - w, base + 3, x + w, base + 12, (i, j) => {
      const u = (i - x) / w, v = (j - base - 7) / 4.2, d = u * u + v * v;
      if (d > 1) return 0;
      if (d < 0.22) return hex(C[4]);
      if (d < 0.45) return hex(C[3]);
      return d < 0.75 || (i + j) % 2 ? hex("#8a82aa") : 0;
    });
  }

  function scene(f) {
    let lift = 0, sq = 0;
    if (f >= 8 && f < 11) sq = 2;
    else if (f >= 11 && f < 29) lift = Math.round(34 * Math.sin((f - 11 + 0.5) / 18.5 * Math.PI));
    else if (f >= 29 && f < 32) sq = 3;
    else if (f >= 32 && f < 35) sq = 1;
    for (let i = 0; i < 5; i++) {
      const base = 122 + (i % 2) * 6;
      const l = i === 4 ? lift : 0;
      shadow(XS[i], base, ORDER[i], 14 - l * 0.2);
      const nudge = i === 3 && f >= 29 && f < 34 ? (f % 2 ? 1 : 2) : 0;
      const p = (f - i * 6 + 48) % 48;
      pawn(XS[i], base - l - nudge, ORDER[i], i === 4 ? sq : 0, p < 5);
    }
    if (f >= 29 && f < 36) {
      const d = f - 29;
      part(() => {
        for (const s of [-1, 1]) {
          line(130 + s * (13 + d), 120, 130 + s * (15 + d), 114 - d, "#ffe45c", 2);
          line(130 + s * (14 + d), 127, 130 + s * (17 + d), 128, "#ffe45c", 2);
          line(130 + s * (12 + d), 133, 130 + s * (14 + d), 137 + d * 0.6, "#fff6b0", 2);
        }
      }, "#b46a14");
    }
    twinkle(f, 34, 138, 44, 7, "#ffc0b0");
    twinkle(f, 2, 33, 42, 8);
    twinkle(f, 16, 82, 40, 7);
    twinkle(f, 26, 54, 36, 6, "#bfe8ff");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return stat_magnetic_pushpin_pawn_hi;
},
function(){
const furn_french_bistro_table_hi = (() => {
  // 大理石天板と黒鉄脚のパリ風カフェ丸卓　12fps・48コマ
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

  const IRON = M(["#100d1a", "#221e32", "#37324c", "#56516e", "#86829e"], speck, 1);
  const BRS = M(["#5c3410", "#8e5a18", "#c08a2a", "#e8b848", "#ffe080", "#fff6c4"], brush, 1);
  const MRB = M(["#b4b6cc", "#cfd1e0", "#e4e6ee", "#f4f4f8", "#fdfdff"], (x, y) => (noise(x * 0.07, y * 0.12) - 0.5) * 0.3 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.08);
  const CX = 82, TY = 45, RX = 66, RY = 25;

  function iron(p, r0, r1) {
    part(() => tube(p, r0, r1, IRON), "#07050e");
    curve(p.map(q => [q[0] - 1, q[1] - 1]), "#6e6a8a", 1);
  }

  function legs() {
    // 奥の脚
    iron([[84, 96], [93, 108], [95, 122], [103, 128], [112, 126]], 4.6, 3.2);
    part(() => ell(113, 128, 6, 3.6, BRS), "#3a2008");
    // 左右の脚
    iron([[78, 92], [68, 104], [68, 118], [54, 129], [36, 135], [27, 145]], 5.4, 3.8);
    iron([[86, 92], [96, 104], [96, 118], [110, 129], [128, 135], [137, 145]], 5.4, 3.8);
    // 渦巻き飾り
    iron([[41, 133], [36, 123], [26, 119], [18, 125], [19, 134], [27, 136], [31, 131], [28, 127], [24, 128]], 2.8, 1.6);
    iron([[123, 133], [128, 123], [138, 119], [146, 125], [145, 134], [137, 136], [133, 131], [136, 127], [140, 128]], 2.8, 1.6);
    iron([[70, 109], [60, 108], [53, 114], [55, 121], [61, 121], [63, 117], [60, 115]], 2.4, 1.4);
    iron([[94, 109], [104, 108], [111, 114], [109, 121], [103, 121], [101, 117], [104, 115]], 2.4, 1.4);
    for (const x of [27, 137]) {
      part(() => ell(x, 146, 8, 3.6, BRS), "#3a2008");
      rect(x - 4, 144, 4, 1, "#fff6c4");
    }
    // 中央の柱
    part(() => {
      lathe(CX, 70, 124, y => {
        if (y < 76) return 14;
        if (y < 80) return 8;
        if (y > 118) return 7 - (y - 118) * 0.6;
        return 6 + Math.max(0, 1 - Math.abs(y - 102) / 11) * 5 + Math.max(0, 1 - Math.abs(y - 84) / 4) * 4;
      }, IRON);
    }, "#07050e");
    for (const y of [80, 89, 115]) {
      part(() => ell(CX, y, 10, 2.6, BRS), "#3a2008");
    }
    for (let k = -2; k <= 2; k++) line(CX + k * 3.6, 94 + Math.abs(k), CX + k * 3.2, 111 - Math.abs(k), k < 0 ? "#8a86a8" : "#4a4664", 1);
    part(() => ell(CX, 128, 4.5, 6, BRS), "#3a2008");
  }

  function top() {
    // 真鍮の縁の側面
    part(() => {
      for (let x = CX - RX; x <= CX + RX; x++) {
        const u = (x - CX) / RX, e = RY * Math.sqrt(Math.max(0, 1 - u * u));
        for (let y = Math.round(TY); y <= Math.round(TY + e + 10); y++) {
          const d = y - (TY + e);
          let t = 0.62 - u * 0.3 + Math.exp(-Math.pow((u + 0.45) * 7, 2)) * 0.35 + Math.exp(-Math.pow((u - 0.72) * 9, 2)) * 0.2;
          if (d > 7.5) t -= 0.3; else if (d > 3 && d < 5) t -= 0.22; else if (d < 2) t += 0.12;
          put(x, y, shade(BRS, t, x, y));
        }
      }
      ell(CX, TY, RX, RY, "#c08a2a");
    }, "#3a2008");
    for (let i = 1; i < 22; i++) {
      const a = i / 22 * Math.PI, x = CX - Math.cos(a) * (RX - 1), y = TY + Math.sin(a) * RY + 7;
      rect(x, y, 2, 2, "#5c3410"); px(x, y, "#fff6c4");
    }
    // 大理石
    area(CX - RX, TY - RY, CX + RX, TY + RY, (x, y) => {
      const u = (x - CX) / (RX - 3.5), v = (y - TY + 0.5) / (RY - 2.5), d = u * u + v * v;
      if (d > 1) {
        const o = Math.pow((x - CX) / (RX + 0.3), 2) + Math.pow((y - TY) / (RY + 0.3), 2);
        if (o > 1) return 0;
        return shade(BRS, 0.82 - u * 0.28 - (v > 0 ? 0.12 : 0), x, y);
      }
      let t = 0.66 - u * 0.14 - v * 0.14;
      if (d > 0.9) t += v > 0 ? 0.14 : -0.2;
      return shade(MRB, t, x, y);
    });
    const veins = [
      [[26, 43], [40, 47], [48, 43], [62, 49], [68, 58], [74, 66]],
      [[62, 23], [72, 32], [86, 30], [100, 38], [118, 36], [134, 45], [145, 46]],
      [[86, 30], [92, 24], [104, 22]],
      [[100, 38], [104, 48], [116, 52], [122, 62]],
      [[48, 43], [46, 34], [52, 28]]
    ];
    for (const v of veins) curve(v, "#a2a4bc", 1);
    curve([[27, 44], [40, 48], [48, 44], [60, 49]], "#c2c4d6", 1);
    curve([[72, 33], [86, 31], [99, 39]], "#c2c4d6", 2);
    curve([[36, 56], [50, 54], [58, 62]], "#c8cadc", 1);
    curve([[110, 58], [126, 50], [132, 52]], "#c8cadc", 1);
  }

  function scene(f) {
    part(legs, "#07050e", "legs");
    part(top, "#2e1a08", "top");
    // 斜めに通る光沢
    const gx = -10 + f * 4.6;
    area(CX - RX, TY - RY, CX + RX, TY + RY + 9, (x, y) => {
      const u = (x - CX) / (RX - 3.5), v = (y - TY + 0.5) / (RY - 2.5);
      const d = x + (y - TY) * 1.3 - gx;
      if (u * u + v * v <= 1) {
        if (d >= 0 && d < 9) return hex(d < 2 || d > 7 ? "#eef6ff" : "#ffffff");
        if (d >= 14 && d < 17) return hex("#ffffff");
        return 0;
      }
      const e = TY + RY * Math.sqrt(Math.max(0, 1 - Math.pow((x - CX) / RX, 2)));
      return y > e && y < e + 9 && d >= 0 && d < 5 ? hex("#fffbe0") : 0;
    });
    twinkle(f, 26, 124, 34, 8, "#ffe9a0");
    twinkle(f, 2, 24, 62, 7, "#ffe9a0");
    twinkle(f, 38, 67, 30, 5, "#bfe0ff");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return furn_french_bistro_table_hi;
},
function(){
const dev_barcode_price_gun_hi = (() => {
  // 値札シールを次々貼る赤い手動ラベラー機　12fps・48コマ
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

  const RED = M(["#560a24", "#8c1230", "#c42036", "#ea4044", "#ff7a62", "#ffb89c"], speck, 1);
  const PAPER = M(["#9a94b4", "#c6c2d8", "#e6e4f0", "#f8f7fc", "#ffffff"], soft);
  const DRK = M(["#181428", "#2e2a46", "#4a486c", "#74749a"], speck, 0.8);
  const STEEL = M(["#4a4a70", "#7a7ea4", "#aeb4cc", "#dce0ee", "#ffffff"], brush, 1);
  const CARD = M(["#7a5030", "#a87a48", "#d0a868"], soft);

  function backBody() {
    // 紙ロールの支え
    part(() => poly([[60, 70], [70, 34], [80, 34], [92, 70]], RED, 0.42, 0.3, 2), "#3a0418");
    // 固定グリップ
    part(() => {
      poly([[82, 82], [106, 80], [103, 103], [92, 143], [87, 148], [71, 145], [70, 140], [80, 104]], RED, 0.52, 0.45, 3);
    }, "#3a0418");
    for (let k = 0; k < 6; k++) {
      line(79 - k * 1.3, 108 + k * 6, 93 - k * 1.4, 111 + k * 6, "#7a0c2a", 2);
      line(79 - k * 1.3, 110 + k * 6, 93 - k * 1.4, 113 + k * 6, "#ff7a62", 1);
    }
  }

  function headBody() {
    // 本体上部
    part(() => {
      poly([[38, 66], [58, 56], [112, 58], [134, 68], [146, 76], [146, 94], [124, 96], [112, 90], [84, 94], [54, 90], [36, 86]], RED, 0.6, 0.45, 3);
    }, "#3a0418");
    line(42, 68, 58, 61, "#ffb89c", 2);
    line(60, 60, 110, 62, "#ff9a80", 2);
    curve([[40, 82], [70, 86], [96, 82], [116, 84], [142, 90]], "#8c1230", 2);
    curve([[40, 84], [70, 88], [96, 84], [116, 86], [142, 92]], "#ff7a62", 1);
    // 数字合わせの窓
    part(() => poly([[98, 67], [128, 69], [128, 80], [98, 79]], DRK, 0.45, 0.2, 1.5), "#3a0418");
    for (let i = 0; i < 5; i++) {
      rect(101 + i * 5, 70, 4, 7, "#e8e6f2");
      rect(102 + i * 5, 72, 2, 1, "#2e2a46");
      rect(102 + i * 5 + (i % 2), 73, 1, 3, "#2e2a46");
      rect(101 + i * 5, 76, 4, 1, "#9a94b4");
    }
    // ねじ
    for (const [x, y, r] of [[52, 76, 5], [88, 75, 7]]) {
      part(() => ell(x, y, r, r, STEEL), "#3a0418");
      line(x - r * 0.55, y + r * 0.55, x + r * 0.55, y - r * 0.55, "#3a3658", 2);
    }
    // 先端の押し出しローラー
    part(() => poly([[134, 92], [147, 92], [148, 108], [138, 110]], DRK, 0.5, 0.4, 2), "#0c0818");
    part(() => ell(140, 110, 9, 9, DRK), "#0c0818");
    part(() => ell(140, 110, 3.6, 3.6, STEEL), "#1e1834");
    for (let k = 0; k < 8; k++) px(140 + Math.cos(k * TAU / 8) * 7, 110 + Math.sin(k * TAU / 8) * 7, "#9a9ac0");
  }

  function roll(f) {
    part(() => { ell(75, 41, 28, 28, PAPER); }, "#2e2850", "roll");
    for (const r of [23, 18, 14]) arc(75, 41, r, r, 0, TAU, r === 18 ? "#c6c2d8" : "#dad7e8", 1);
    const a = f * TAU / 48;
    part(() => ell(75, 41, 11, 11, CARD), "#4a2c18");
    part(() => ell(75, 41, 6, 6, DRK), "#181428");
    for (let k = 0; k < 3; k++) line(75, 41, 75 + Math.cos(a + k * TAU / 3) * 9, 41 + Math.sin(a + k * TAU / 3) * 9, "#d0a868", 2);
    part(() => ell(75, 41, 2.6, 2.6, STEEL), "#1e1834");
    arc(75, 41, 25, 25, 3.6, 4.5, "#ffffff", 2);
  }

  // 値札
  function tag(x, y, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const q = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    part(() => poly([q(-13, -8), q(13, -8), q(13, 8), q(-13, 8)], PAPER, 0.82, 0.16, 1.2), "#3a3460");
    for (let i = 0; i < 9; i++) {
      const u = -8 + i * 2;
      const a = q(u, -1), b = q(u, i % 3 ? 4 : 5);
      line(a[0], a[1], b[0], b[1], "#2e2a46", 1);
    }
    const c = q(-8, -5), d = q(8, -5);
    line(c[0], c[1], d[0], d[1], "#ea4044", 2);
  }

  function scene(f) {
    let sq = 0;
    if (f >= 8 && f < 16) sq = (f - 7) / 8;
    else if (f >= 16 && f < 24) sq = 1;
    else if (f >= 24 && f < 32) sq = 1 - (f - 23) / 9;
    const kick = f >= 16 && f < 19 ? 2 : 0;
    part(backBody, "#3a0418", "back");
    off(kick, 0, () => {
      // 紙の通り道
      part(() => tube([[99, 50], [114, 57], [122, 68]], 4.5, 4.5, PAPER), "#2e2850");
      roll(f);
      for (let i = 0; i < 3; i++) line(105 + i * 5, 47 + i * 4, 101 + i * 5, 53 + i * 4, "#b0acc8", 1);
    });
    // 可動レバー
    const hx = sq * 13;
    part(() => {
      poly([[56, 86], [76, 90], [70 + hx, 112], [55 + hx * 1.5, 142], [49 + hx * 1.5, 147], [35 + hx * 1.5, 142], [36 + hx * 1.3, 134], [50 + hx * 0.5, 108]], RED, 0.6, 0.45, 3);
    }, "#3a0418");
    for (let k = 0; k < 5; k++) line(52 + hx * (0.6 + k * 0.2) - k * 2.4, 111 + k * 6, 62 + hx * (0.6 + k * 0.2) - k * 2.6, 114 + k * 6, "#8c1230", 2);
    line(59, 92, 46 + hx * 1.3, 133, "#ff7a62", 2);
    part(() => tube([[76, 98], [70, 104], [72 + hx * 0.4, 110]], 2, 2, STEEL), "#1e1834");
    off(kick, 0, () => part(headBody, "#3a0418", "head"));
    // 貼り出し待ちの値札と飛び出す値札
    if (f < 16 || f >= 40) {
      const grow = f >= 40 ? (f - 40) / 8 : 1;
      part(() => poly([[130, 118], [130 + 18 * grow, 118], [130 + 18 * grow, 124], [130, 124]], PAPER, 0.8, 0.2, 1), "#3a3460");
    }
    if (f >= 16 && f < 40) {
      const u = (f - 16) / 23;
      const x = 134 - u * 14 + Math.sin(u * 5) * 4, y = 120 - Math.sin(Math.min(1, u * 2.2) * Math.PI) * 14 + u * u * 22;
      tag(x, y + 6, Math.sin(u * 7) * 0.42);
      if (f < 22) {
        part(() => {
          const d = f - 16;
          line(146, 100 - d, 149, 97 - d, "#ffe45c", 2);
          line(149, 108, 151 + d * 0.4, 108, "#ffe45c", 2);
          line(122 - d, 128 + d, 118 - d, 132 + d, "#ffe45c", 2);
        }, "#b46a14");
      }
    }
    twinkle(f, 4, 132, 50, 7);
    twinkle(f, 28, 36, 52, 6, "#ffc8b8");
  }

  return function(frame = 0) {
    begin();
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return dev_barcode_price_gun_hi;
}
]);
