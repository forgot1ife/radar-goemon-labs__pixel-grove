window.pixelBatch("6541-hi",[
function(){
const silver_compass_amulet_hi = (() => {
  // 羅針盤を象る銀の護符　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const SILVER = R("161a30 3c4664 5e6a8a 828fac a8b4cc ccd6e6 eaf0f8 ffffff");
  const FACE = R("070a24 0f1644 1a2766 273c8a 3a58ac 5a7ccc");
  const BLUE = R("0a1c50 1a50b0 2c86e8 5cc0fc b8ecff ffffff");
  const GOLD = R("3a2408 8a5c10 cc961c f6c838 ffea88 fffbe0");
  const CX = 82, CY = 91;
  const body = layer(() => {
    // cord bail
    tube(curve([64, 14], [68, 28], [80, 32], 10), 2.2, 2.2, SILVER, { tex: (x, y, v, s) => v + (s % 5 < 2 ? -0.3 : 0.1) });
    tube(curve([100, 14], [96, 28], [84, 32], 10), 2.2, 2.2, SILVER, { tex: (x, y, v, s) => v + (s % 5 < 2 ? -0.3 : 0.1) });
    const loop = [];
    for (let i = 0; i <= 24; i++) loop.push([CX + Math.cos(i / 24 * TAU) * 9, 33 + Math.sin(i / 24 * TAU) * 9]);
    tube(loop, 3.4, 3.4, SILVER);
    for (const [x, y] of [[CX - 56, CY], [CX + 56, CY], [CX, CY + 56]]) ell(x, y, 6, 6, SILVER);
    ell(CX, 43, 8, 5, SILVER);
    for (let y = CY - 55; y <= CY + 55; y++) for (let x = CX - 55; x <= CX + 55; x++) {
      const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
      if (d > 53.5) continue;
      if (d > 39) {
        const k = (d - 46.25) / 7.25, nx = dx / d * k, ny = dy / d * k;
        let v = lit(nx, ny, Math.sqrt(Math.max(0, 1 - k * k)));
        const g = Math.atan2(dy, dx) / TAU;
        if (Math.abs(d - 46) < 2.6) {
          const s = ((g * 28) % 1 + 1) % 1;
          const wave = Math.abs(d - 46 - Math.sin(s * TAU) * 1.8);
          v += wave < 0.8 ? -0.34 : wave < 1.6 ? 0.14 : 0;
        }
        v += Math.sin(g * TAU * 2 + 0.6) * 0.09;
        px(x, y, d > 52.6 || d < 40 ? SILVER[0] : tone(SILVER, v, x, y));
      } else {
        const v = 0.75 - d / 56 + (dy - dx) / 300 + (noise(x / 5, y / 5) - 0.5) * 0.16 - (d > 35 && dx + dy < 0 ? 0.3 : 0);
        px(x, y, tone(FACE, v, x, y));
      }
    }
    for (let i = 0; i < 32; i++) {
      const g = i * TAU / 32, c = Math.cos(g), s = Math.sin(g), r = i % 4 === 0 ? 31 : 34;
      line(CX + c * r, CY + s * r, CX + c * 36, CY + s * 36, i % 4 === 0 ? SILVER[6] : FACE[5]);
    }
    // eight point rose
    for (const [off, len, wide] of [[Math.PI / 4, 22, 6], [0, 32, 7]]) {
      for (let i = 0; i < 4; i++) {
        const g = i * Math.PI / 2 + off - Math.PI / 2, c = Math.cos(g), s = Math.sin(g);
        const tip = [CX + c * len, CY + s * len];
        poly([[CX, CY], [CX - s * wide + c * wide, CY + c * wide + s * wide], tip], SILVER, { v: 0.86, ink: 0 });
        poly([[CX, CY], [CX + s * wide + c * wide, CY - c * wide + s * wide], tip], SILVER, { v: 0.3, ink: 0 });
      }
    }
    // cardinal mark
    line(CX - 3, 67 - 6, CX - 3, 61 - 6, GOLD[4]);
  });
  function needle(g) {
    const c = Math.cos(g - Math.PI / 2), s = Math.sin(g - Math.PI / 2);
    const P2 = (l, w) => [CX + c * l - s * w, CY + s * l + c * w];
    poly([P2(34, 0), P2(4, -7), P2(-3, 0)], BLUE, { v: 0.78, ink: FACE[0] });
    poly([P2(34, 0), P2(4, 7), P2(-3, 0)], BLUE, { v: 0.4, ink: 0 });
    poly([P2(-30, 0), P2(-4, -6), P2(3, 0)], SILVER, { v: 0.72, ink: FACE[0] });
    poly([P2(-30, 0), P2(-4, 6), P2(3, 0)], SILVER, { v: 0.34, ink: 0 });
    const a = P2(5, 0), b = P2(30, 0);
    line(a[0], a[1], b[0], b[1], BLUE[4]);
  }
  function draw(t, a) {
    blit(body);
    let g = 0;
    if (t >= 6 && t < 24) { const k = (t - 6) / 18; g = TAU * (1 - Math.pow(1 - k, 3)); }
    else if (t >= 24) g = Math.sin((t - 24) * 0.75) * 0.55 * Math.exp(-(t - 24) / 7);
    needle(g);
    ell(CX, CY, 6.5, 6.5, GOLD);
    px(CX - 2, CY - 2, GOLD[5]); px(CX - 1, CY - 2, GOLD[5]);
    // glass reflection
    for (let q = 3.55; q < 4.45; q += 0.02) { px(CX + Math.cos(q) * 34, CY + Math.sin(q) * 34, FACE[5]); px(CX + Math.cos(q) * 33, CY + Math.sin(q) * 33, BLUE[4]); }
    const stars = [[CX - 20, CY - 16, 0], [CX + 22, CY + 14, 12], [CX - 14, CY + 22, 30], [CX + 18, CY - 22, 40]];
    for (const [x, y, off] of stars) {
      const k = (t - off + P) % P;
      px(x, y, BLUE[3]);
      if (k < 10) spark(x, y, 5 - Math.abs(k - 5), BLUE[5], BLUE[3]);
    }
    for (const [x, y, off] of [[CX - 34, CY - 34, 8], [CX + 39, CY + 30, 26], [CX + 52, CY - 44, 36], [CX - 50, CY + 40, 44]]) {
      const k = (t - off + P) % P;
      if (k < 14) spark(x, y, 7 - Math.abs(k - 7), SILVER[7], BLUE[3]);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silver_compass_amulet_hi;
},
function(){
const opening_pine_cone_hi = (() => {
  // 鱗が開く乾いた松ぼっくり　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const WOODY = R("170a08 34170e 522515 70371c 8e4c25 ab6732 c78a4a e2b476");
  const CORE = R("100605 1e0c09 2e130c 401c10");
  const SEED = R("2a1408 8a5a26 b8863c dcb060 f4d690 fff0c4");
  const ROWS = [
    [43, 8, 2, 9, 12], [55, 17, 3, 11, 13], [69, 25, 3, 13, 15], [83, 31, 4, 13, 16],
    [98, 33, 4, 14, 16], [113, 28, 3, 14, 15], [126, 16, 2, 14, 14]
  ];
  function scale(x, y, g, w, l, open, seed) {
    const dx = Math.sin(g), dy = Math.cos(g), nx = dy, ny = -dx;
    const L = l * (1 + open * 0.2);
    const M = (a, b) => [x + dx * a + nx * b, y + dy * a + ny * b];
    const pts = [M(-7, -w * 0.45), M(L * 0.45, -w * 0.82), M(L * 0.86, -w * 0.55), M(L + 2, 0), M(L * 0.86, w * 0.55), M(L * 0.45, w * 0.82), M(-7, w * 0.45)];
    poly(pts, WOODY, {
      v: (px0, py0) => {
        const a = (px0 - x) * dx + (py0 - y) * dy, b = (px0 - x) * nx + (py0 - y) * ny;
        let v = 0.3 + clamp(a / L, 0, 1) * 0.54 - b / w * 0.14 - (px0 - 82) / 240;
        if (a > L * 0.66) v += 0.26 + (Math.abs(b) < w * 0.32 && a < L * 0.86 ? 0.14 : 0);
        if (a > L * 0.62 && a <= L * 0.66 + 1) v -= 0.22;
        if (Math.abs(b) < 1 && a > L * 0.66) v -= 0.3;
        return v + (noise(px0 / 1.8 + seed, py0 / 4) - 0.5) * 0.24;
      }
    });
    const tip = M(L, 0);
    disc(tip[0], tip[1], 1.6, WOODY[6]); px(tip[0] - 1, tip[1] - 1, WOODY[7]);
  }
  function draw(t, a) {
    const open = 0.5 - 0.5 * Math.cos(a);
    // stem
    tube([[82, 40], [80, 28], [86, 20]], 4.5, 3.5, WOODY, { tex: (x, y, v, s) => v + (s % 6 < 2 ? -0.25 : 0) });
    cyl(82, 44, 124, k => 4 + Math.sin(k * Math.PI * 0.85) * 24, CORE, { ry: 8 });
    for (let r = 0; r < ROWS.length; r++) {
      const [y, half, n, w, l] = ROWS[r];
      const count = n + (r & 1 ? 0 : 1);
      const list = [];
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0 : i / (count - 1) * 2 - 1;
        list.push([u, i]);
      }
      list.sort((p, q) => Math.abs(q[0]) - Math.abs(p[0]));
      for (const [u, i] of list) {
        const x = 82 + u * half * (0.94 + open * 0.16);
        const yy = y - (1 - u * u) * -3 - u * u * 3;
        const g = u * (0.75 + open * 0.4);
        if (open > 0.35 && (r === 2 && i === 0 || r === 3 && i === 3 || r === 4 && i === 1 || r === 5 && i === 2)) {
          const d = 9 + open * 7;
          const sx = x + Math.sin(g) * d + (u < 0 ? -5 : 5) * open, sy = yy + Math.cos(g) * d * 0.5;
          ell(sx + (u < 0 ? -5 : 5), sy - 2, 7, 3.4, SEED, { rot: u < 0 ? 0.45 : -0.45, flat: 0.85 });
          ell(sx, sy, 3.8, 3, SEED, { flat: 0.3 });
        }
        scale(x, yy - 6, g, w, l, open * (0.4 + 0.6 * Math.abs(u)), r * 7 + i);
      }
    }
    // a shed seed drifting down while the cone is open
    const k = (t - 16) / 24;
    if (k > 0 && k < 1) {
      const x = 128 + Math.sin(k * 9) * 6, y = 92 + k * 52;
      ell(x + Math.cos(k * 18) * 4, y - 3, 6, 2.8, SEED, { rot: Math.sin(k * 18) * 0.8, flat: 0.85 });
      ell(x, y, 3, 2.6, SEED, { flat: 0.3 });
    }
    if (t >= 20 && t < 30) spark(58, 56, 4 - Math.abs(t - 25), SEED[5], SEED[4]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return opening_pine_cone_hi;
},
function(){
const wooden_butter_paddle_hi = (() => {
  // 溝入りの木製バターへら　12fps・36コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 36;
  const BEECH = R("32180a 74441c 9c6228 c08438 dca650 eec470 fbdf9a fff2c8");
  const PALE = R("32180a 6c3c18 905622 b47430 d09444 e6b262 f6d08a ffe9b8");
  const CORD = R("3a0c12 8a1c24 c43830 ee6a4a ffa882");
  const BUTTER = R("7a4e08 d89c20 f8c838 ffe468 fff6b0");
  // shape and wood grain never change, so bake them once in paddle space (half pixel steps)
  const GW = 101, GH = 257;
  function bake(seed) {
    const shade = new Float32Array(GW * GH), kind = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const u = i / 2 - 25, v = j / 2 - 63; // v runs down the handle
      let w = 0, blade = false, knob = false;
      if (v >= -62 && v <= 12) {
        blade = true;
        w = v < -54 ? 24 - Math.pow((-54 - v) / 8, 2) * 8 : v < -10 ? 24 - (v + 54) / 44 * 5 : 19 - Math.pow((v + 10) / 22, 1.4) * 13;
      } else if (v > 12 && v <= 52) w = 6 + (v > 40 ? (v - 40) / 12 * 2 : 0);
      if ((u * u) + (v - 55) * (v - 55) <= 81) { knob = true; if (u * u + (v - 55) * (v - 55) <= 8) continue; }
      else if (Math.abs(u) > w) continue;
      const q = u / (knob ? 9 : w || 1);
      let k = 0.62 - q * 0.2;
      if (Math.abs(q) > 0.86) k += q < 0 ? 0.2 : -0.24;
      const grain = noise(u / 3.2 + noise(v / 17, seed) * 3 + seed, v / 26);
      k += (grain - 0.5) * 0.36 + (Math.abs(((grain * 9) % 1) - 0.5) < 0.09 ? -0.14 : 0);
      let gloss = false;
      if (blade && v > -58 && v < -4 && Math.abs(q) < 0.8) {
        const m = ((u + 30) % 7 + 7) % 7;
        const fade = v > -8 || v < -55 ? 0.5 : 1;
        k += (m < 2 ? -0.34 : m < 3 ? -0.14 : m < 4.2 ? 0.2 : 0) * fade;
        gloss = m >= 3 && m < 4.6;
      }
      shade[j * GW + i] = k;
      kind[j * GW + i] = gloss ? 2 : 1;
    }
    return { shade, kind };
  }
  const LEFT = bake(3), RIGHT = bake(9);
  function paddle(cx, cy, ang, ramp, wood, sweep) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const hx = 25 * Math.abs(c) + 65 * Math.abs(s), hy = 25 * Math.abs(s) + 65 * Math.abs(c);
    const x1 = Math.min(159, Math.ceil(cx + hx)), y1 = Math.min(159, Math.ceil(cy + hy));
    for (let y = Math.max(4, Math.floor(cy - hy)); y <= y1; y++) for (let x = Math.max(4, Math.floor(cx - hx)); x <= x1; x++) {
      const dx = x - cx, dy = y - cy;
      const u = dx * c + dy * s, v = dy * c - dx * s;
      const i = Math.round((u + 25) * 2), j = Math.round((v + 63) * 2);
      if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
      const g = j * GW + i, part = wood.kind[g];
      if (!part) continue;
      let k = wood.shade[g];
      const band = Math.abs(v + u * 0.7 - sweep);
      if (part === 2 && band < 8) k += 0.34;
      if (band < 3) k += 0.22;
      put(x, y, tone(ramp, k, x, y));
    }
    seal(ramp[0]);
    for (const off of [31, 34, 37]) {
      line(cx - c * 7 - s * off, cy - s * 7 + c * off, cx + c * 7 - s * (off + 2), cy + s * 7 + c * (off + 2), CORD[off === 34 ? 3 : 2], 2);
    }
  }
  function draw(t, a) {
    const sway = Math.sin(a) * 0.09;
    const lift = Math.round(Math.sin(a * 2) * 1.5);
    const sweep = -105 + ((t / P) % 1) * 170;
    paddle(56, 85 + lift, -0.24 + sway, PALE, LEFT, sweep);
    paddle(107, 85 - lift, 0.24 + sway, BEECH, RIGHT, sweep - 10);
    // butter curl resting below
    ell(82, 144, 17, 7, BUTTER);
    for (let g = 0; g < 4.6; g += 0.08) {
      const r = 9 - g * 1.6;
      px(82 + Math.cos(g + 2.2) * r * 1.5, 143 + Math.sin(g + 2.2) * r * 0.55, BUTTER[1]);
      px(82 + Math.cos(g + 2.2) * r * 1.5, 142 + Math.sin(g + 2.2) * r * 0.55, BUTTER[4]);
    }
    if (t < 10) spark(42 + Math.sin(a) * 6, 40, 6 - Math.abs(t - 5), BEECH[7], BEECH[6]);
    if (t >= 18 && t < 28) spark(122 + Math.sin(a) * 6, 52, 6 - Math.abs(t - 23), BEECH[7], BEECH[6]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_butter_paddle_hi;
},
function(){
const moss_shell_hermit_hi = (() => {
  // 苔貝を背負う森ヤドカリ　12fps・24コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 24;
  const SHELL = R("2a150e 56301c 7c4a2a a26a3a c48c52 deae70 f2d098 fff0c8");
  const MOSS = R("0c2416 1a4424 2c6830 488c34 6eb03c 9cd04c d0ee78");
  const CRAB = R("3a060e 6e0e18 a21a1e d22e24 f0502c ff8448 ffba80");
  const BELLY = R("4a1c14 a85038 d67c50 f4a870 ffd4a0");
  const EYE = R("0c0a18 221c38 ffffff");
  const CAP = R("34061a 8a1426 cc2c30 f2543c ff9a70");
  const CREAM = R("3a2a22 b89c7c dcc4a0 f4e2c0 fff8e8");
  const shell = layer(() => {
    const cx = 102, cy = 82;
    ell(cx, cy, 45, 42, SHELL, {
      tex: (x, y, v) => v + (noise(x / 3, y / 3) - 0.5) * 0.16,
      col: (x, y, v) => {
        const dx = x - 112, dy = y - 88, d = Math.hypot(dx, dy), g = Math.atan2(dy, dx);
        const s = ((Math.log(d + 6) * 2.3 - g / TAU) % 1 + 1) % 1;
        let k = v;
        if (s < 0.1) k -= 0.42;
        else if (s < 0.2) k += 0.18;
        else if (((g * 13 + d / 9) % 1 + 1) % 1 < 0.13) k -= 0.14;
        return tone(SHELL, k, x, y);
      }
    });
    // mossy crown
    const tufts = [[72, 62, 10], [84, 50, 13], [101, 43, 15], [119, 48, 13], [133, 61, 10], [93, 57, 12], [112, 58, 11], [141, 75, 6], [68, 76, 6]];
    for (const [x, y, r] of tufts) {
      ell(x, y, r, r * 0.74, MOSS, { tex: (X, Y, v) => v + (noise(X / 1.8, Y / 1.8) - 0.5) * 0.5 });
      for (let i = 0; i < r; i++) { const qx = x + (hash(i, x) - 0.5) * r * 1.6, qy = y + (hash(i, y) - 0.5) * r; px(qx, qy, MOSS[6]); px(qx + 1, qy + 1, MOSS[2]); }
    }
    for (const [x, y] of [[88, 46], [121, 56], [78, 66]]) { for (let g = 0; g < 5; g++) disc(x + Math.cos(g * TAU / 5) * 3, y + Math.sin(g * TAU / 5) * 3, 1.5, CREAM[3]); disc(x, y, 1.4, SHELL[5]); }
    ell(126, 98, 6, 4, MOSS); ell(117, 112, 4, 3, MOSS);
    // shell mouth
    ell(72, 106, 17, 20, SHELL, { rot: 0.4, flat: 0.75 });
    ell(70, 108, 13, 16, SHELL, { rot: 0.4, flat: 0.05 });
  });
  const plants = layer(() => {
    tube([[104, 34], [103, 22]], 3, 2.6, CREAM);
    ell(103, 21, 11, 7, CAP, { col: (x, y) => (y > 23 ? CREAM[2] : 0) });
    for (const [x, y] of [[98, 19], [105, 17], [110, 21]]) disc(x, y, 1.4, CREAM[4]);
    tube([[122, 36], [126, 24]], 1.4, 1, MOSS);
    ell(122, 22, 6, 3.4, MOSS, { rot: 0.6 }); ell(131, 23, 6, 3.4, MOSS, { rot: -0.5 });
  });
  const hairTex = (x, y, v, s) => v + (hash(x, y) > 0.93 ? 0.3 : 0);
  function leg(x0, y0, phase, a, far) {
    const step = Math.sin(a * 2 + phase), up = Math.max(0, Math.cos(a * 2 + phase)) * 6;
    const fx = x0 - 9 + step * 7, fy = 143 - up - (far ? 5 : 0);
    const tex = far ? (x, y, v) => v - 0.28 : hairTex;
    tube([[x0, y0], [x0 - 9 + step * 3, y0 + 2 - up * 0.5]], 4.6, 3.8, CRAB, { tex });
    tube([[x0 - 9 + step * 3, y0 + 2 - up * 0.5], [fx, fy - 9]], 3.8, 3, CRAB, { tex });
    tube([[fx, fy - 9], [fx - 3, fy]], 3, 0.8, CRAB, { tex });
  }
  function claw(x, y, s, open, far) {
    const tex = far ? (X, Y, v) => v - 0.2 : hairTex;
    tube([[x + s * 17, y + 9], [x + 6, y + 6]], 5, 6, CRAB, { tex });
    tube(curve([x + 2, y - 3], [x - 14 * s, y - 10 - open], [x - 21 * s, y - 2 - open], 8), 5 * s, 1.2, CRAB, { tex });
    tube(curve([x + 2, y + 7], [x - 12 * s, y + 13 + open], [x - 19 * s, y + 5 + open], 8), 4.2 * s, 1.2, CRAB, { tex });
    ell(x + 3, y + 2, 12 * s, 10 * s, CRAB, { tex: (X, Y, v) => v + (hash(X >> 1, Y >> 1) > 0.88 ? 0.2 : 0) - (far ? 0.2 : 0) });
    px(x - 1, y - 2, CRAB[6]); px(x + 2, y + 4, CRAB[6]);
  }
  function draw(t, a) {
    const bob = Math.round(Math.abs(Math.sin(a * 2)) * 2);
    leg(86, 118, Math.PI, a, true);
    leg(74, 116, 0, a, true);
    claw(50, 100 - bob, 0.75, 2 + Math.sin(a + 2) * 2, true);
    spin(shell, 100, 112, Math.sin(a * 2) * 0.035, 0, -bob);
    blit(plants, Math.round(Math.sin(a) * 2), -bob);
    ell(68, 115 - bob, 16, 13, BELLY, { tex: (x, y, v) => v - ((x + y / 2) % 7 < 1 ? 0.3 : 0) });
    ell(55, 109 - bob, 17, 14, CRAB, { tex: hairTex });
    leg(78, 121 - bob, 0, a, false);
    leg(65, 122 - bob, Math.PI, a, false);
    // eye stalks
    const blink = t === 18 || t === 19;
    for (const [x, ex, ey] of [[55, 49, 79], [66, 70, 75]]) {
      const w = Math.sin(a * 2 + x) * 1.5;
      tube([[x, 100 - bob], [ex + w, ey + 7 - bob]], 3.4, 2.8, CRAB);
      ell(ex + w, ey - bob, 7.5, 8, EYE, { col: (X, Y) => (Y < ey - bob + 9 ? EYE[blink ? 1 : 2] : 0) });
      if (blink) line(ex + w - 5, ey - bob + 1, ex + w + 5, ey - bob + 1, EYE[0]);
      else { disc(ex + w - 1.5, ey - bob + 1, 4.2, EYE[0]); rect(ex + w - 4, ey - bob - 2, 2, 2, EYE[2]); }
    }
    tube(curve([46, 103 - bob], [28, 82], [17 + Math.sin(a * 2) * 3, 76], 10), 1.2, 0.7, CRAB);
    claw(32, 119 - bob, 1, 2 + Math.max(0, Math.sin(a * 2)) * 4, false);
    line(46, 114 - bob, 52, 117 - bob, CRAB[0]); line(52, 117 - bob, 58, 115 - bob, CRAB[0]);
    for (let i = 0; i < 4; i++) {
      const k = (t / P + i / 4) % 1;
      if (k < 0.5) disc(98 + i * 9 + k * 24, 142 - Math.sin(k * TAU) * 5, 1.6 - k * 2, MOSS[4]);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moss_shell_hermit_hi;
},
function(){
const glassblower_artisan_hi = (() => {
  // 吹き竿を回すガラス職人　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const SKIN = R("3c1610 8a4430 b26444 d4865a ecaa76 fbc996 ffe4c0");
  const HAIR = R("14080a 2c1412 45221a 603424 7c4a30 9a6842");
  const SHIRT = R("10182c 22344e 304c68 426884 5c86a0 80a8bc a8ccd8");
  const APRON = R("1c0c08 3c1e10 592e18 784222 965a30 b47844 d09a60");
  const PANTS = R("0e0e1a 1e2030 2c3044 3c4258 505870");
  const STEEL = R("14151f 323746 50586c 747e94 9ea8bc ccd4e2 ffffff");
  const FIRE = R("5a0a08 a81c08 e0400c ff7410 ffa820 ffd440 fff08a fffde0");
  const BRASS = R("34200a 7a5410 b8881c e8bc3c ffe488");
  const man = layer(() => {
    // legs and boots
    tube([[46, 112], [40, 142]], 9, 7.5, PANTS);
    tube([[60, 112], [66, 142]], 9, 7.5, PANTS);
    ell(43, 147, 12, 6.5, APRON); ell(71, 147, 12, 6.5, APRON);
    // torso
    cyl(51, 66, 114, t => 18 + Math.sin(t * Math.PI * 0.8) * 4, SHIRT, { ry: 6, top: 7, tex: (x, y, v) => v + (noise(x / 3, y / 5) - 0.5) * 0.2 });
    // apron with pocket
    poly([[43, 82], [66, 82], [72, 130], [38, 130]], APRON, { v: (x, y) => 0.68 - (x - 40) / 90 + (noise(x / 3, y / 3) - 0.5) * 0.25 + (x % 11 === 2 && y > 100 ? -0.22 : 0) });
    line(45, 82, 43, 68, APRON[4], 3); line(64, 82, 62, 68, APRON[3], 3);
    poly([[47, 102], [66, 102], [65, 115], [48, 115]], APRON, { v: (x, y) => (y < 105 ? 0.85 : 0.5) });
    for (const x of [45, 64]) { disc(x, 85, 2, BRASS[3]); px(x - 1, 84, BRASS[4]); }
    tube([[55, 103], [54, 92]], 1.6, 1.6, STEEL); tube([[60, 103], [62, 94]], 1.6, 1.6, BRASS);
  });
  const head = layer(() => {
    cyl(52, 58, 68, 7, SKIN, { tex: (x, y, v) => v - 0.2 });
    ell(50, 42, 20, 21, SKIN);
    // hair and tied back knot
    ell(29, 34, 8, 8, HAIR);
    ell(47, 27, 22, 13, HAIR, { rot: -0.12, tex: (x, y, v) => v + (noise((x + y) / 2, (y * 2 - x) / 11) - 0.5) * 0.6 });
    ell(34, 39, 7, 14, HAIR, { rot: 0.15, tex: (x, y, v) => v + (noise(x / 1.5, y / 6) - 0.5) * 0.5 });
    ell(42, 46, 4.5, 5.5, SKIN); px(42, 46, SKIN[2]); px(43, 47, SKIN[2]);
    // goggles
    line(33, 37, 71, 36, APRON[1], 4);
    for (const [x, rx] of [[55, 8], [68, 5]]) {
      ell(x, 38, rx, 8, BRASS);
      ell(x, 38, rx - 2.4, 5.6, SHIRT, { flat: 0.78, ink: BRASS[0] });
      line(x - rx + 4, 40, x, 34, STEEL[6]); px(x + 1, 41, SHIRT[6]);
      disc(x + 1, 39, 1.6, SHIRT[0]);
    }
    line(48, 29, 60, 28, HAIR[1], 2);
  });
  const armBack = layer(() => {
    tube([[62, 74], [78, 88], [88, 79]], 6.5, 5, SHIRT, { tex: (x, y, v) => v - 0.18 });
  });
  function draw(t, a) {
    const puff = 0.5 - 0.5 * Math.cos(a * 2);
    const lean = Math.round(puff);
    const mouth = [68, 53 + lean], end = [116, 96];
    blit(man);
    blit(armBack);
    blit(head, 0, lean);
    // puffed cheek and lips
    ell(62, 52 + lean, 5 + puff * 3, 4.5 + puff * 2.4, SKIN, { ink: SKIN[2] });
    ell(60, 51 + lean, 2.6, 1.8, SKIN, { flat: 0.3, ink: 0 });
    ell(68, 53 + lean, 3, 3.4, SKIN, { flat: 0.45 });
    // blowpipe turning
    tube([mouth, end], 3, 3, STEEL, { tex: (x, y, v, s, q) => v + ((((s + q * 5 - t * 1.5) % 12) + 12) % 12 < 2 ? -0.3 : 0) });
    tube([[76, 60], [88, 71]], 4, 4, APRON, { tex: (x, y, v, s, q) => v + ((((s + q * 3 - t) % 4) + 4) % 4 < 1.4 ? -0.3 : 0.08) });
    // molten gather
    const r = 15 + puff * 7;
    const gx = end[0] + 0.72 * (r - 3), gy = end[1] + 0.69 * (r - 3);
    for (let j = -34; j <= 34; j++) for (let i = -34; i <= 34; i++) {
      const d = Math.hypot(i, j), X = Math.round(gx) + i, Y = Math.round(gy) + j;
      if (d > r + 3 && d < r + 10 && bay(X, Y) < (r + 10 - d) / 16) px(X, Y, FIRE[d < r + 6 ? 3 : 2]);
    }
    ell(gx, gy, r, r * 0.95, FIRE, {
      rot: 0.6,
      col: (x, y, v, u, w) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - w * w));
        const band = Math.sin(Math.atan2(u, z) * 4 + a * 4 + w * 3.2);
        return tone(FIRE, 0.22 + z * 0.62 - w * 0.16 + band * 0.18, x, y);
      }
    });
    disc(gx - r * 0.4, gy - r * 0.45, 2.6, FIRE[7]);
    disc(end[0], end[1], 4, STEEL[1]); disc(end[0], end[1], 2.4, FIRE[4]);
    // near arm supports and rolls the pipe
    const roll = Math.sin(a * 4) * 2;
    tube([[41, 75], [54, 97], [88 + roll, 78 + roll * 0.8]], 8, 5.5, SHIRT, { tex: (x, y, v) => v + (noise(x / 3, y / 4) - 0.5) * 0.18 });
    tube([[70 + roll * 0.5, 88 + roll * 0.4], [89 + roll, 76 + roll * 0.8]], 5, 4.6, SKIN);
    ell(92 + roll, 75 + roll * 0.8, 7, 6.5, SKIN);
    for (let i = 0; i < 3; i++) line(89 + roll + i * 3, 70 + roll * 0.8 + i * 2, 87 + roll + i * 3, 75 + roll * 0.8 + i * 2, SKIN[1]);
    ell(72 + roll * 0.5, 87 + roll * 0.4, 5.5, 6, SHIRT);
    for (let i = 0; i < 10; i++) {
      const k = (t / 24 + i / 10) % 1;
      const x = gx + (hash(i, 4) - 0.35) * 42 * k + 6, y = gy - r - k * 42 * (0.5 + hash(i, 5));
      if (k < 0.45) spark(x, y, 2 + (i % 2), FIRE[6], FIRE[3]);
      else if (k < 0.85) rect(x, y, 2, 2, FIRE[k < 0.65 ? 4 : 2]);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glassblower_artisan_hi;
},
function(){
const notification_mute_bell_hi = (() => {
  // 斜線が付く通知オフの鐘　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const SILVER = R("191d36 414a6c 626e92 8791b2 adb6d0 d0d8e8 edf2fa ffffff");
  const RED = R("3a0614 7a0e22 b4182a e22e30 fc5a42 ff947a ffcabc");
  const bell = layer(() => {
    // clapper
    ell(82, 132, 12, 11, SILVER, { tex: (x, y, v) => v - 0.1 });
    // crown loop
    const loop = [];
    for (let i = 0; i <= 20; i++) loop.push([82 + Math.cos(i / 20 * TAU) * 9, 27 + Math.sin(i / 20 * TAU) * 9]);
    tube(loop, 4, 4, SILVER);
    const prof = t => {
      if (t < 0.34) return Math.max(8, Math.sin(Math.acos(1 - t / 0.34)) * 31);
      if (t < 0.7) return 31 + (t - 0.34) / 0.36 * 7;
      return 38 + Math.pow((t - 0.7) / 0.3, 1.7) * 17;
    };
    cyl(82, 34, 112, prof, SILVER, {
      ry: 9,
      tex: (x, y, v, u) => {
        let k = v;
        if (u > -0.6 && u < -0.38) k += 0.26;
        if (u > -0.28 && u < -0.2) k += 0.14;
        if (u > 0.34 && u < 0.5) k -= 0.14;
        return k;
      }
    });
    for (const [y, hw] of [[95, 39], [100, 42]]) {
      for (let x = 82 - hw; x <= 82 + hw; x++) {
        const u = (x - 82) / hw, yy = y + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 8);
        px(x, yy, SILVER[2]); px(x, yy + 1, SILVER[u < 0.2 ? 7 : 5]);
      }
    }
    // flared lip
    for (let x = 24; x <= 140; x++) {
      const u = (x - 82) / 58.5, k = Math.sqrt(Math.max(0, 1 - u * u));
      const top = Math.round(109 + k * 9 - (1 - k) * 0), bot = Math.round(114 + k * 12);
      for (let y = top; y <= bot; y++) put(x, y, tone(SILVER, 0.78 - u * 0.4 - (y - top) / 22, x, y));
    }
    seal(SILVER[0]);
  });
  function slash(from, to) {
    if (to - from < 0.01) return;
    const p = k => [31 + k * 104, 29 + k * 106];
    const a = p(from), b = p(to);
    tube([[a[0] + 6, a[1] - 5], [b[0] + 6, b[1] - 5]], 3.4, 3.4, SILVER, { tex: () => 1 });
    tube([a, b], 6, 6, RED, { tex: (x, y, v) => v + 0.08 });
  }
  function draw(t, a) {
    let from = 0, to = 1, ang = 0, shift = 0;
    if (t >= 20 && t < 26) from = (t - 19) / 6;
    else if (t >= 26 && t < 30) from = to = 0;
    else if (t >= 30 && t < 38) to = 1 - Math.pow(1 - (t - 29) / 9, 2);
    else if (t >= 38) {
      const k = (t - 38) / 10;
      ang = Math.sin(k * TAU * 2) * 0.16 * (1 - k);
      shift = Math.round(Math.sin(k * TAU * 2) * 2 * (1 - k));
    }
    if (ang) spin(bell, 82, 27, ang, shift, 0);
    else blit(bell);
    slash(from, to);
    if (t >= 38 && t < 45) {
      for (const s of [-1, 1]) for (let q = 0; q < 2; q++) {
        const r = 58 + q * 8;
        for (let g = -0.28; g <= 0.28; g += 0.02) {
          const x = 82 + s * Math.cos(g) * r, y = 82 + Math.sin(g) * r;
          px(x, y, SILVER[3 - q]); px(x + s, y, SILVER[3 - q]);
        }
      }
    }
    if (t >= 30 && t < 38) {
      const k = to;
      spark(31 + k * 104, 29 + k * 106, 7, SILVER[7], RED[5]);
    }
    if (t < 12) spark(63, 56, 7 - Math.abs(t - 6), SILVER[7], SILVER[5]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return notification_mute_bell_hi;
},
function(){
const floating_sea_angel_hi = (() => {
  // 羽ばたく透明な海の妖精　12fps・24コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 24;
  const ICE = R("163066 3a72b4 5698d2 7cbcea a6dbf8 ccf0ff eafcff ffffff");
  const CORE = R("6a1406 b83a0c ea6a14 ff9c24 ffcc48 ffee94");
  const DEEP = R("3a0a2a 8a1c4a c83c56 f06c60 ffa484");
  const BUBBLE = R("2a5a9a 6aaade b4e4fa ffffff");
  function wing(side, flap, y0) {
    const root = [82 + side * 17, y0];
    const tip = [82 + side * (58 - Math.abs(flap) * 6), y0 - 6 - flap * 22];
    const n = 18, up = [], down = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const x = root[0] + (tip[0] - root[0]) * k, y = root[1] + (tip[1] - root[1]) * k + Math.sin(k * Math.PI) * flap * 6;
      const h = 5 + Math.sin(Math.min(1, k * 1.12) * Math.PI) * 11;
      up.push([x, y - h]); down.unshift([x, y + h * 0.85]);
    }
    poly(up.concat(down), ICE, {
      v: (x, y) => {
        const k = Math.abs(x - root[0]) / 58;
        const mid = root[1] + (tip[1] - root[1]) * k + Math.sin(k * Math.PI) * flap * 6;
        return 0.5 + k * 0.28 - (y - mid) / 44 - (side > 0 ? 0.08 : 0);
      }
    });
    for (const off of [-7, 0, 7]) {
      const end = [tip[0] - side * 5, tip[1] + off * 0.9];
      const rib = curve(root, [(root[0] + end[0]) / 2, (root[1] + end[1]) / 2 + flap * 8 + off], end, 24);
      rib.forEach(([x, y], i) => { if (i % 4 !== 3) px(x, y, ICE[off === 0 ? 7 : 6]); });
    }
  }
  function draw(t, a) {
    const bob = Math.round(Math.sin(a) * 4);
    const flap = Math.sin(a * 2);
    const y = 64 + bob;
    wing(-1, flap, y + 4);
    wing(1, flap, y + 4);
    // translucent tail and trunk
    const sw = Math.sin(a - 1) * 6;
    const rows = [];
    for (let j = 0; j <= 104; j++) {
      const k = j / 104;
      const w = k < 0.16 ? 14 + k * 30 : k < 0.45 ? 20 + Math.sin((k - 0.16) / 0.29 * Math.PI) * 4 : 20 * Math.pow(1 - (k - 0.45) / 0.55, 0.85) + 1;
      rows.push([82 + sw * k * k, y - 14 + j, w]);
    }
    for (const [cx, yy, w] of rows) {
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.5), z = Math.sqrt(Math.max(0, 1 - u * u));
        let v = 0.96 - z * 0.42 - u * 0.14;
        if (u > -0.68 && u < -0.48) v = 0.98;
        put(x, Math.round(yy), tone(ICE, v, x, Math.round(yy)));
      }
    }
    seal(ICE[0]);
    // glowing organs seen through the body
    const beat = Math.sin(a * 3) * 0.8;
    const glowY = y + 26;
    ell(82 + sw * 0.1, glowY, 10 + beat, 17 + beat, CORE, { ink: ICE[2], tex: (x, yy, v) => v + 0.16 + (noise(x / 3, yy / 3) - 0.5) * 0.3 });
    ell(81 + sw * 0.1, glowY - 4, 4.5, 8, DEEP, { ink: CORE[3], tex: (x, yy, v) => v + 0.1 });
    px(78, glowY - 8, CORE[5]); px(79, glowY - 9, CORE[5]);
    tube(curve([82, y + 2], [78 + sw * 0.2, y + 8], [82 + sw * 0.15, y + 12]), 2.4, 2, CORE, { ink: 0 });
    // head with two small horns
    for (const s of [-1, 1]) {
      const tipx = 82 + s * (17 + Math.sin(a * 2 + s) * 2);
      tube(curve([82 + s * 8, y - 28], [82 + s * 11, y - 38], [tipx, y - 43], 8), 4.4, 1.6, ICE);
      disc(tipx, y - 43, 2.4, CORE[2]); px(tipx - 1, y - 44, CORE[5]);
    }
    ell(82, y - 22, 16, 14, ICE, { tex: (x, yy, v) => v * 0.6 + 0.38 });
    ell(82, y - 19, 6, 5, CORE, { ink: ICE[3], flat: 0.6 });
    for (const s of [-1, 1]) { disc(82 + s * 8, y - 25, 2.4, ICE[0]); px(82 + s * 8 - 1, y - 26, ICE[7]); }
    line(75, y - 31, 79, y - 33, ICE[7], 2);
    for (const [bx, by, r, off] of [[30, 130, 4, 0], [132, 122, 3, 0.35], [44, 118, 2, 0.6], [122, 140, 4.5, 0.75], [106, 130, 2, 0.15]]) {
      const k = (t / P + off) % 1;
      const x = bx + Math.sin(k * TAU + off * 7) * 3, yy = by - k * 34;
      if (k > 0.9) { spark(x, yy, 3, BUBBLE[2], BUBBLE[1]); continue; }
      for (let g = 0; g < TAU; g += 0.2) px(x + Math.cos(g) * r, yy + Math.sin(g) * r, BUBBLE[g > 2.8 && g < 5.2 ? 2 : 1]);
      px(x - r * 0.4, yy - r * 0.4, BUBBLE[3]);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_sea_angel_hi;
},
function(){
const roasted_chestnut_bag_hi = (() => {
  // 紙袋入りの焼き栗セット　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const PAPER = R("2c160a 62401e 845a2c a4753c c2924e dab066 ecca86 fae2ac");
  const NUT = R("1a0604 3a0e08 5e1a0c 842a10 aa4016 ce6222 ee9040 ffd09a");
  const MEAT = R("6a3a08 b8780c e6a81c ffcc38 ffe872 fff8c0");
  const HILUM = R("2a1408 7a5432 a87c4c cca470 e8c896");
  const RED = R("3a0610 8a1420 c22a2a e84c36 ff8a60");
  const CREAM = R("3a2a1a c8a878 ecd6a8 fff0cc");
  const STEAM = R("8a8fa8 ffffff c8cede");
  function chestnut(cx, cy, r, rot, split) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const M = (u, v) => [cx + u * c - v * s, cy + u * s + v * c];
    const tip = M(0, -r * 1.12);
    poly([M(-r * 0.62, -r * 0.62), tip, M(r * 0.62, -r * 0.62)], NUT, { v: 0.55 });
    ell(cx, cy, r, r * 0.9, NUT, {
      rot,
      tex: (x, y, v, u, w) => v * 0.9 + (noise(u * 7 + cx, w * 2) - 0.5) * 0.24,
      col: (x, y, v, u, w) => (w > 0.52 + u * u * 0.2 ? tone(HILUM, v + 0.3 + (hash(x, y) - 0.5) * 0.4, x, y) : 0)
    });
    const g = M(-r * 0.42, -r * 0.38);
    ell(g[0], g[1], r * 0.2, r * 0.13, NUT, { rot: rot - 0.6, flat: 1, ink: 0 });
    if (split) {
      const q = [M(-r * 0.55, r * 0.04), M(-r * 0.1, -r * 0.3), M(r * 0.56, -r * 0.14), M(r * 0.14, r * 0.2)];
      poly(q, MEAT, { v: (x, y) => 0.72 - ((x - cx) * -s + (y - cy) * c) / (r * 0.7) + (noise(x / 2, y / 2) - 0.5) * 0.4, ink: NUT[0] });
      line(q[0][0], q[0][1] - 2, q[1][0], q[1][1] - 2, NUT[6]);
      line(q[1][0], q[1][1] - 2, q[2][0], q[2][1] - 2, NUT[6]);
    }
  }
  const art = layer(() => {
    // back flap of the bag
    poly([[34, 74], [42, 60], [50, 68], [60, 56], [72, 66], [84, 55], [96, 66], [108, 57], [118, 68], [126, 61], [132, 76], [130, 94], [36, 94]], PAPER, { v: (x, y) => 0.3 + (noise(x / 4, y / 9) - 0.5) * 0.25 });
    chestnut(58, 74, 18, -0.45, true);
    chestnut(107, 73, 18, 0.5, false);
    chestnut(83, 62, 19, 0.05, true);
    chestnut(70, 88, 18, 0.2, false);
    chestnut(99, 90, 19, -0.3, true);
    // front of the paper bag
    const pts = [[30, 80], [40, 90], [50, 83], [60, 94], [71, 87], [82, 97], [93, 88], [104, 95], [114, 85], [124, 92], [136, 78], [112, 147], [56, 147]];
    poly(pts, PAPER, {
      v: (x, y) => {
        let v = 0.72 - (x - 30) / 260 - (y - 100) / 300;
        if (x > 112 - (y - 80) * 0.12) v -= 0.24;
        if (x < 50 + (y - 80) * 0.22) v += 0.1;
        const crease = x - (52 + (y - 90) * 0.34);
        if (Math.abs(crease) < 1) v -= 0.28; else if (crease > 0 && crease < 2.4) v += 0.16;
        return v + (noise(x / 2, y / 8) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? -0.18 : 0);
      }
    });
    for (let i = 0; i + 1 < 11; i++) line(pts[i][0], pts[i][1] + 1, pts[i + 1][0], pts[i + 1][1] + 1, PAPER[7]);
    line(62, 143, 106, 143, PAPER[2]); line(57, 146, 68, 134, PAPER[2]); line(111, 146, 101, 134, PAPER[2]);
    // label
    ell(83, 119, 24, 17, RED);
    ell(83, 119, 20, 13.5, CREAM, { flat: 0.85, ink: CREAM[0] });
    // chestnut mark
    poly([[77, 118], [83, 108], [89, 118]], NUT, { v: 0.6 });
    ell(83, 119, 8.5, 7, NUT, { col: (x, y, v) => (y > 122 ? tone(HILUM, v + 0.3, x, y) : 0) });
    px(79, 116, NUT[7]); px(80, 115, NUT[7]);
    for (const x of [68, 96]) { line(x, 119, x + 3, 119, RED[2]); line(x + 1, 116, x + 2, 122, RED[2]); }
  });
  const loose = layer(() => {
    chestnut(36, 134, 17, -0.35, true);
    chestnut(132, 138, 13, 0.6, false);
  });
  function draw(t, a) {
    wisp(60, 56, 44, 7, a, 0, [STEAM[1], STEAM[2]]);
    wisp(105, 56, 40, 7, a, 0.45, [STEAM[1], STEAM[2]]);
    blit(art);
    blit(loose);
    wisp(83, 50, 36, 6, a, 0.73, [STEAM[1], STEAM[2]]);
    wisp(34, 112, 26, 3, a, 0.2, [STEAM[2], STEAM[0]]);
    if (t >= 6 && t < 16) spark(77, 52, 5 - Math.abs(t - 11), MEAT[5], MEAT[3]);
    if (t >= 28 && t < 38) spark(101, 66, 5 - Math.abs(t - 33), MEAT[5], MEAT[3]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_chestnut_bag_hi;
},
function(){
const cupped_blowing_lips_hi = (() => {
  // ふうっと息を吹く赤い唇　12fps・36コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 36;
  const LIP = R("3a0618 7a0c28 aa1634 d42a42 f04a54 ff767a ffaaa8 ffe0da");
  const MOUTH = R("14020c 2c0616 4a0c20");
  const AIR = R("5a6a9a 8ea4d0 b8ccec daeafc ffffff");
  function lips(pout) {
    const cx = 52 + pout * 3, cy = 86;
    const w = 33 - pout * 3, gap = 6.5 + pout * 2;
    const edgeTop = x => {
      const u = (x - cx) / w, k = Math.pow(Math.max(0, 1 - u * u), 0.6);
      return cy - k * (27 + pout * 3) + Math.exp(-((u - 0.06) * (u - 0.06)) * 30) * 7;
    };
    const edgeBot = x => {
      const u = (x - cx) / w;
      return cy + Math.pow(Math.max(0, 1 - u * u), 0.52) * (31 + pout * 3);
    };
    for (const top of [false, true]) {
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / w, uo = (x - cx - 3) / (gap * 1.5);
        const hole = Math.abs(uo) < 1 ? Math.sqrt(1 - uo * uo) * gap : 0;
        const seam = cy + u * u * 1.5 + Math.sin(u * 3.1) * 1.2;
        const y0 = Math.round(top ? edgeTop(x) : seam + hole), y1 = Math.round(top ? seam - hole : edgeBot(x));
        for (let y = y0; y <= y1; y++) {
          const k = (y - y0) / (y1 - y0 || 1);
          const ny = top ? k * 1.3 - 0.85 : k * 1.5 - 0.62;
          const nx = u * 0.85;
          let v = lit(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny * 0.7))) * (top ? 0.8 : 0.92);
          if (!top && k > 0.86) v += 0.16;
          const crease = ((x - cx - 2 + (y - cy) * u * 0.55) / 6.5 % 1 + 1) % 1;
          if (crease < 0.14 && k > 0.12 && k < 0.88) v -= 0.14;
          put(x, y, tone(LIP, v, x, y));
        }
      }
      seal(LIP[0]);
    }
    // opening
    ell(cx + 3, cy, gap * 1.35, gap * 0.85, MOUTH, { flat: 0.2, ink: LIP[1] });
    ell(cx + 4, cy + 1, gap * 0.8, gap * 0.45, MOUTH, { flat: 0, ink: 0 });
    // gloss
    ell(cx - 11, cy + 17, 8, 3.6, LIP, { rot: 0.16, flat: 1, ink: LIP[5] });
    ell(cx + 2, cy + 20, 2.4, 2, LIP, { flat: 1, ink: LIP[5] });
    ell(cx - 13, cy - 16, 5, 2.2, LIP, { rot: -0.45, flat: 0.86, ink: 0 });
    line(cx - w - 1, cy + 1, cx - w - 4, cy - 2, LIP[1], 2);
  }
  function swirl(x, y, size, turn, fade, dir) {
    if (size < 2) return;
    const pts = [];
    for (let g = 0; g <= 7.6; g += 0.2) {
      const r = size * (1 - g / 10);
      pts.push([x + Math.cos(g * dir + turn) * r, y + Math.sin(g * dir + turn) * r]);
    }
    const col = (X, Y, v, s) => 0;
    tube(pts, 2.8 * (1 - fade * 0.6), 0.6, AIR, {
      tex: (X, Y, v) => v * 0.8 + 0.1, col, ink: fade < 0.7 ? AIR[0] : AIR[1]
    });
  }
  function draw(t, a) {
    const pout = 0.5 - 0.5 * Math.cos(a);
    lips(Math.round(pout * 6) / 6);
    for (let i = 0; i < 3; i++) {
      const k = (t / P + i / 3) % 1;
      const x = 87 + k * 46, y = 85 + Math.sin(k * TAU + i * 2.1) * 5 + (i - 1) * k * 26;
      const size = 4 + Math.sin(Math.min(1, k * 1.1) * Math.PI * 0.62) * 14;
      swirl(x, y, size * (k > 0.86 ? (1 - k) * 7 : 1), k * 7, k, i === 2 ? -1 : 1);
    }
    // breath streaks leaving the lips
    for (let i = 0; i < 5; i++) {
      const k = (t / 18 + i / 5) % 1;
      const x0 = 70 + k * 56, len = Math.sin(k * Math.PI) * 17;
      const off = (i - 2) * (5 + k * 9);
      for (let s = 0; s <= len; s++) {
        const x = x0 + s, y = 86 + off * ((x - 66) / 56) + Math.sin(x * 0.13 - a * 3) * 2;
        if (k > 0.7 && (s & 1)) continue;
        px(x, y, AIR[s > len * 0.6 ? 2 : 1]); px(x, y + 1, AIR[0]);
      }
    }
    for (let i = 0; i < 8; i++) {
      const k = (t / P + i / 8) % 1;
      const x = 80 + k * 68, y = 86 + (hash(i, 2) - 0.5) * 80 * k;
      if (k > 0.2 && k < 0.9) spark(x, y, k < 0.6 ? 2 : 1, AIR[2], AIR[1]);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cupped_blowing_lips_hi;
},
function(){
const portable_uv_wand_hi = (() => {
  // 持ち運び式の紫外線除菌棒　12fps・36コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 36;
  const WHITE = R("1a2142 707a9e 98a2c0 bac4da d8dfec eef2f8 ffffff");
  const BLUE = R("0a1440 142a74 1e44a8 2c64d2 4a8cec 7cb4fa bcdcff");
  const VIOLET = R("2a1478 4a28b8 6c48e6 9472fa bca4ff e2d6ff ffffff");
  const GERM = R("10381c 2a8a34 5cc83c a8ee6a");
  const wand = layer(() => {
    // light bar with rounded ends
    tube([[30, 52], [104, 37]], 13, 13, WHITE, {
      tex: (x, y, v, s, q) => v + (Math.abs(q - 0.05) < 0.07 ? -0.24 : 0) + (q < -0.55 && q > -0.75 ? 0.14 : 0)
    });
    tube([[36, 62], [97, 50]], 4, 4, VIOLET, { tex: (x, y, v, s) => (s % 10 < 6 ? 0.92 : 0.6) });
    // hinge and folded grip
    tube([[108, 36], [135, 31]], 11, 10, BLUE, { tex: (x, y, v, s, q) => v + (s > 8 && s % 5 < 2 && q > -0.1 ? -0.24 : 0) + (q < -0.6 ? 0.12 : 0) });
    tube([[137, 31], [142, 29]], 7, 6, WHITE);
    ell(105, 37, 8, 13, BLUE, { rot: -0.2 });
    disc(105, 37, 4.5, BLUE[0]); disc(105, 37, 3.4, WHITE[4]); line(103, 39, 107, 35, WHITE[1]);
    // status button and shield mark
    ell(122, 28, 7, 4.4, WHITE, { rot: -0.18 });
    poly([[52, 37], [62, 35], [62, 42], [57, 47], [52, 43]], BLUE, { v: (x) => (x < 57 ? 0.75 : 0.5) });
    line(57, 38, 57, 43, WHITE[6]); line(55, 41, 59, 40, WHITE[6]);
    for (let x = 68; x <= 88; x += 5) line(x, 40 - (x - 68) * 0.2, x + 2, 40 - (x - 68) * 0.2, BLUE[4], 2);
  });
  function germ(x, y, r, a) {
    for (let i = 0; i < 7; i++) {
      const g = i * TAU / 7 + Math.sin(a) * 0.4;
      line(x, y, x + Math.cos(g) * (r + 3), y + Math.sin(g) * (r + 3), GERM[0]);
      disc(x + Math.cos(g) * (r + 3), y + Math.sin(g) * (r + 3), 1.2, GERM[1]);
    }
    ell(x, y, r, r, GERM);
    px(x - 2, y - 1, GERM[0]); px(x + 2, y - 1, GERM[0]); line(x - 1, y + 2, x + 1, y + 2, GERM[0]);
  }
  function draw(t, a) {
    // light curtain under the bar, dithered so the background shows through
    const top = x => 66 - (x - 36) * 0.197;
    for (let x = 12; x <= 134; x++) {
      for (let y = 46; y <= 144; y++) {
        const d = y - top(clamp(x, 36, 97));
        if (d < 0) continue;
        const spread = d * 0.3, l = 34 - spread, r = 100 + spread;
        if (x < l || x > r) continue;
        const u = (x - (l + r) / 2) / ((r - l) / 2);
        const band = (((d - t * 36 / P) % 18) + 18) % 18;
        const ray = Math.sin((x - 66) / (1 + d / 90) * 0.34 + a) * 0.1;
        let den = 0.7 - d / 150 - u * u * 0.22 + ray;
        if (band < 4) den += 0.3;
        if (bay(x, y) < den) px(x, y, VIOLET[band < 2 ? 4 : d < 14 ? 5 : d < 46 ? 3 : 2]);
      }
    }
    // lit surface at the bottom of the beam
    for (let x = 14; x <= 124; x++) {
      const u = (x - 69) / 55, k = Math.sqrt(Math.max(0, 1 - u * u));
      for (let y = Math.round(143 - k * 7); y <= 143 + k * 7; y++) {
        const den = 1 - Math.hypot(u, (y - 143) / 8);
        if (bay(x, y) < den * 1.4 + Math.sin(a * 2) * 0.08) px(x, y, VIOLET[den > 0.55 ? 5 : den > 0.3 ? 4 : 2]);
      }
      if (Math.abs(u) < 0.97) { px(x, 143 + k * 8, VIOLET[1]); px(x, 143 - k * 8, VIOLET[2]); }
    }
    blit(wand);
    const on = Math.sin(a * 3) > -0.3;
    disc(122, 28, 2.2, on ? GERM[3] : GERM[1]);
    // germs shrink away as the light passes over them
    [[52, 134, 6, 0], [89, 128, 5, 0.4], [112, 144, 4, 0.7]].forEach(([x, y, r, off]) => {
      const k = (t / P + off) % 1;
      if (k < 0.45) germ(x, y + Math.round(Math.sin(a * 2 + off * 9)), r, a * 2 + off);
      else if (k < 0.62) germ(x, y, r * (1 - (k - 0.45) / 0.2), a * 2);
      else if (k < 0.85) spark(x, y, 8 * Math.sin((k - 0.62) / 0.23 * Math.PI), VIOLET[6], VIOLET[4]);
    });
    for (let i = 0; i < 7; i++) {
      const k = (t / P + i / 7) % 1;
      const x = 40 + ((i * 29) % 64) + (i - 3) * k * 6, y = 68 + k * 62;
      spark(x, y, Math.sin(k * Math.PI) * 4, VIOLET[6], VIOLET[4]);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return portable_uv_wand_hi;
}
]);
