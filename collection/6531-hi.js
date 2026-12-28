window.pixelBatch("6531-hi",[
function(){
const tin_drummer_bear_hi = (() => {
  // 太鼓を叩くブリキの子熊　12fps・24コマ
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
  const TIN = R("2a1420 5a2a1e 82431f aa6228 cc8638 e5ac54 f6d285 fff2c4");
  const RED = R("34081a 6c1022 9c1a28 c92c2c e94b38 fb7c55 ffbc92");
  const BLUE = R("101632 1c2d5c 29468a 3c66b4 5a8ed6 8fbcf0 d4ecff");
  const GOLD = R("38200a 704708 a87410 d8a41e f9ce3c ffe985 fffbd6");
  const CREAM = R("4a3020 a8825a cbaa7c e6cc9c f6e5bd fff8e4");
  const STEEL = R("1c1c2c 4a5068 737d94 a4aec0 d2dae4 ffffff");
  const gloss = (x, y, v) => (v > 0.78 ? v + 0.14 : v - 0.03);
  function rivet(x, y) { px(x, y, GOLD[5]); px(x + 1, y, GOLD[3]); px(x, y + 1, GOLD[3]); px(x + 1, y + 1, TIN[1]); }
  const legs = layer(() => {
    for (const s of [-1, 1]) {
      cyl(82 + s * 16, 112, 134, 10, BLUE, { ry: 4, tex: gloss });
      ell(82 + s * 19, 140, 15, 8, RED, { tex: gloss });
      px(82 + s * 19 - 7, 137, RED[6]); px(82 + s * 19 - 6, 136, RED[6]);
      rivet(82 + s * 16, 118); rivet(82 + s * 16, 128);
    }
  });
  const torso = layer(() => {
    ell(82, 97, 30, 29, TIN, { tex: gloss });
    ell(82, 100, 27, 24, RED, {
      ink: RED[0], tex: gloss,
      col: (x, y, v) => (Math.abs(x - 82) < (y - 72) * 0.28 ? tone(CREAM, v, x, y) : 0)
    });
    for (let y = 86; y < 122; y += 2) { px(57 + (y > 108 ? (y - 108) / 2 : 0), y, GOLD[4]); px(107 - (y > 108 ? (y - 108) / 2 : 0), y, GOLD[2]); }
  });
  const head = layer(() => {
    for (const s of [-1, 1]) {
      ell(82 + s * 24, 28, 12, 12, TIN, { tex: gloss });
      ell(82 + s * 24, 29, 6.5, 6.5, CREAM, { ink: TIN[1] });
    }
    ell(82, 49, 30, 26, TIN, { tex: gloss });
    for (let y = 24; y < 40; y++) px(82, y, y % 4 === 0 ? TIN[6] : TIN[2]);
    ell(82, 61, 15, 11, CREAM, { ink: TIN[2] });
    ell(82, 55, 5.5, 3.8, TIN, { flat: 0.05 });
    px(80, 53, STEEL[5]); px(81, 53, STEEL[4]);
    line(82, 59, 82, 63, TIN[0]); line(82, 63, 77, 66, TIN[0]); line(82, 63, 87, 66, TIN[0]);
    for (const s of [-1, 1]) {
      disc(82 + s * 13, 46, 4, TIN[0]);
      rect(82 + s * 13 - 2, 44, 2, 2, STEEL[5]); px(82 + s * 13 + 1, 48, BLUE[4]);
      line(82 + s * 8, 38, 82 + s * 17, 37, TIN[1], 2);
      ell(82 + s * 21, 56, 5, 3.4, RED, { ink: 0, flat: 0.7 });
      rivet(82 + s * 25, 41);
    }
  });
  const drum = layer(() => {
    cyl(82, 100, 117, 23, RED, { ry: 7, tex: gloss });
    for (let i = -3; i < 3; i++) {
      const x = 82 + i * 8;
      const sag = u => Math.round(Math.sqrt(Math.max(0, 1 - ((u - 82) / 23.5) ** 2)) * 6);
      line(x, 101 + sag(x), x + 4, 115 + sag(x + 4), CREAM[4]);
      line(x + 4, 115 + sag(x + 4), x + 8, 101 + sag(x + 8), CREAM[2]);
    }
    for (const y of [100, 117]) for (let x = 59; x <= 105; x++) {
      const k = Math.sqrt(Math.max(0, 1 - ((x - 82) / 23.5) ** 2)), yy = y + Math.round(k * 6);
      px(x, yy - 1, GOLD[5]); px(x, yy, x < 92 ? GOLD[4] : GOLD[2]); px(x, yy + 1, GOLD[1]);
    }
    ell(82, 99, 23, 7, GOLD, { flat: 0.6 });
    ell(82, 99, 20, 5, CREAM, { flat: 0.85, ink: GOLD[1] });
  });
  function arm(s, lift, strike) {
    const sh = [82 + s * 25, 82], hand = [82 + s * 33, 93 - lift * 13];
    tube([sh, [82 + s * 36, 93 - lift * 4], hand], 8, 6.5, TIN, { tex: gloss });
    ell(sh[0], sh[1], 8, 8, RED, { tex: gloss });
    rivet(sh[0] - 1, sh[1] - 1);
    const tip = [82 + s * (9 + lift * 8), 98 - lift * 30];
    tube([hand, tip], 2, 2, CREAM);
    ell(tip[0], tip[1], 3.8, 3.8, CREAM);
    ell(hand[0], hand[1], 7.5, 7, TIN, { tex: gloss });
    if (strike) {
      for (const [dx, dy] of [[0, -9], [-7, -6], [7, -6]]) line(tip[0] + dx * 0.6, 98 + dy * 0.6, tip[0] + dx, 98 + dy, GOLD[5]);
    }
  }
  function draw(t, a) {
    const lift = k => (k < 3 ? [0.55, 0.15, 0][k] : k < 5 ? 0 : k < 12 ? (k - 4) / 7 : k < 20 ? 1 : [1, 0.95, 0.85, 0.7][k - 20]);
    const bob = t % 12 === 2 || t % 12 === 3 ? 1 : 0;
    // wind-up key on the back
    const turn = Math.abs(Math.cos(a * 2));
    tube([[55, 110], [36, 110]], 3, 3, GOLD);
    ell(32, 110 - 8 * turn - 2, 7, 2 + 7 * turn, GOLD);
    ell(32, 110 + 8 * turn + 2, 7, 2 + 7 * turn, GOLD);
    blit(legs);
    blit(torso, 0, bob);
    blit(head, Math.round(Math.sin(a) * 1.5), bob);
    blit(drum, 0, bob);
    arm(-1, lift(t), t === 2 || t === 3);
    arm(1, lift((t + 12) % 24), t === 14 || t === 15);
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
return tin_drummer_bear_hi;
},
function(){
const bouldering_crash_pad_hi = (() => {
  // 鮮やかなボルダリングマット　12fps・36コマ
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
  const BLUE = R("0c1438 14225e 1c358c 2450b4 3174d6 4f9bee 8cc8fb");
  const ORANGE = R("431204 822606 b84108 e4600c fa821c ffa743 ffcf82");
  const DARK = R("0d0d1a 1a1c2e 272b41 383e58 4d5574 6a7496");
  const STEEL = R("20222e 555c70 838b9e b4bccb e2e8f0 ffffff");
  const CHALK = R("7b82a0 c7cbdc ffffff");
  const A = [18, 80], U = [64, -34], V = [64, 30];
  const at = (u, v, h) => [A[0] + U[0] * u + V[0] * v, A[1] + U[1] * u + V[1] * v + h];
  const sides = layer(() => {
    const face = (p0, p1, base) => {
      for (const [ramp, f0, f1] of [[base, 0, 1]]) {
        const lerp = (k, h) => [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k + h];
        poly([lerp(f0, 0), lerp(f1, 0), lerp(f1, 27), lerp(f0, 27)], ramp, {
          v: (x, y) => {
            const k = (x - p0[0]) / (p1[0] - p0[0]), d = y - (p0[1] + (p1[1] - p0[1]) * k);
            return (ramp === BLUE ? 0.4 : 0.34) + (d < 3 ? 0.3 : 0) - (d > 22 ? 0.25 : 0) - (Math.abs(d - 13) < 1 ? 0.3 : 0) + (Math.abs(d - 15) < 1 ? 0.18 : 0) + (noise(x / 2, y / 2) - 0.5) * 0.14;
          }
        });
      }
      for (let k = 0.03; k < 1; k += 0.055) {
        const x = p0[0] + (p1[0] - p0[0]) * k, y = p0[1] + (p1[1] - p0[1]) * k;
        px(x, y + 4, ramp2(base)); px(x, y + 23, ramp2(base));
      }
    };
    const ramp2 = r => r[5];
    face(at(0, 0, 0), at(0, 1, 0), BLUE);
    face(at(0, 1, 0), at(1, 1, 0), ORANGE);
    // carry handle and buckle straps
    for (const k of [0.3, 0.72]) {
      const [x, y] = at(k, 1, 0);
      poly([[x - 4, y - 1], [x + 4, y - 5], [x + 4, y + 26], [x - 4, y + 30]], DARK, { v: (X) => (X < x ? 0.7 : 0.4) });
      rect(x - 5, y + 9, 11, 9, DARK[0]); rect(x - 4, y + 10, 9, 7, STEEL[3]); rect(x - 2, y + 12, 5, 3, DARK[2]); rect(x - 4, y + 10, 9, 1, STEEL[5]);
    }
    const [hx, hy] = at(0, 0.5, 11);
    tube(curve([hx - 12, hy - 5], [hx - 3, hy + 13], [hx + 12, hy + 6], 14), 3, 3, DARK, { tex: (x, y, v, s) => v + (s % 4 < 1 ? 0.25 : 0) });
  });
  const frames = [];
  function mat(press) {
    blit(sides);
    const sink = (u, v) => Math.exp(-((u - 0.5) * (u - 0.5) + (v - 0.5) * (v - 0.5)) * 17);
    for (let i = 0; i <= 132; i++) {
      const u = i / 132;
      for (let j = 0; j <= 112; j++) {
        const v = j / 112, s = sink(u, v), dep = 2 + press * 9;
        const [x, y] = at(u, v, s * dep);
        const X = Math.round(x), Y = Math.round(y);
        const half = v < 0.5;
        const ramp = u < 0.5 ? BLUE : ORANGE;
        let k = 0.68 - (u - 0.5) * 0.12 + s * ((0.5 - u) * 1.4 + (v - 0.5) * 0.9) * (0.25 + press * 0.55) - s * press * 0.2;
        const edge = Math.min(u, 1 - u, v, 1 - v);
        if (edge < 0.022) k += 0.24;
        else if (edge < 0.06 && edge > 0.045 && ((i + j) % 8 < 4)) k += 0.3;
        if (Math.abs(u - 0.5) < 0.016) k -= 0.42;
        else if (Math.abs(u - 0.53) < 0.012) k += 0.2;
        k += (hash(X >> 1, Y >> 1) - 0.5) * 0.12 + (half ? 0.02 : -0.02);
        px(X, Y, tone(ramp, k, X, Y));
        px(X, Y + 1, tone(ramp, k, X, Y + 1));
      }
    }
    const corners = [at(0, 0, 0), at(1, 0, 0), at(1, 1, 0), at(0, 1, 0)];
    for (let i = 0; i < 4; i++) {
      const p = corners[i], q = corners[(i + 1) % 4];
      line(p[0], p[1] + (i < 2 ? -1 : 2), q[0], q[1] + (i < 2 ? -1 : 2), DARK[0]);
    }
    // mountain emblem stitched near the far corner
    const [ex, ey] = at(0.8, 0.45, 0);
    poly([[ex - 10, ey + 3], [ex - 3, ey - 6], [ex + 1, ey - 1], [ex + 4, ey - 4], [ex + 11, ey + 3]], STEEL, { v: (x) => (x < ex - 2 ? 0.95 : 0.6) });
  }
  function draw(t, a) {
    const press = Math.pow(Math.max(0, Math.sin(a)), 0.7);
    const key = Math.round(press * 24);
    blit(frames[key] || (frames[key] = layer(() => mat(key / 24))));
    const phase = t / P;
    if (phase > 0.08 && phase < 0.85) {
      const k = (phase - 0.08) / 0.77;
      for (let i = 0; i < 24; i++) {
        const g = hash(i, 5) * TAU, sp = 14 + hash(i, 6) * 34;
        const x = 82 + Math.cos(g) * sp * Math.sqrt(k), y = 80 - Math.abs(Math.sin(g)) * sp * 0.9 * Math.sin(k * 2) - 6 * k;
        const r = (1 - k) * (1.5 + hash(i, 7) * 3);
        if (r < 0.5) { if (bay(x | 0, y | 0) > k - 0.3) px(x, y, CHALK[1]); continue; }
        disc(x, y, r, CHALK[1]); disc(x - 0.6, y - 0.6, r - 1.2, CHALK[2]);
        px(x + r * 0.7, y + r * 0.7, CHALK[0]);
      }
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
return bouldering_crash_pad_hi;
},
function(){
const woven_straw_star_hi = (() => {
  // 麦わら編みの北欧星飾り　12fps・48コマ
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
  const STRAW = R("3b2408 6f460c a06c12 c8941e e6b830 fbd650 ffec8c fffad0");
  const BACK = R("24160a 4a2f0c 6a4610 8a5e16 a8781e c29228");
  const RED = R("34061a 720f22 a81c28 d8342c f65a3c ff9a72");
  const CX = 82, CY = 87;
  const fiber = (x, y, v, s, q) => v + (Math.abs(q + 0.2) < 0.22 ? 0.16 : 0) + (hash(Math.floor(s / 9), Math.round(q * 2)) - 0.5) * 0.16 - (s % 17 < 1 ? 0.22 : 0);
  const P8 = (i, r) => [CX + Math.cos(i * Math.PI / 4 - Math.PI / 2) * r, CY + Math.sin(i * Math.PI / 4 - Math.PI / 2) * r];
  const back = layer(() => {
    for (let i = 0; i < 8; i++) {
      const g = i * Math.PI / 4 + Math.PI / 8;
      for (const d of [-0.07, 0.07]) tube([[CX, CY], [CX + Math.cos(g + d) * 37, CY + Math.sin(g + d) * 37]], 2.2, 1.6, BACK, { tex: fiber });
      disc(CX + Math.cos(g) * 34, CY + Math.sin(g) * 34, 3, RED[2]);
    }
  });
  const star = layer(() => {
    for (let i = 0; i < 8; i++) {
      const tip = P8(i, i & 1 ? 41 : 53);
      const l = P8(i - 0.5, 18), r = P8(i + 0.5, 18);
      tube([l, tip], 2.6, 2.2, STRAW, { tex: fiber });
      tube([r, tip], 2.6, 2.2, STRAW, { tex: fiber });
      tube([[CX, CY], tip], 2.8, 2.4, STRAW, { tex: fiber });
    }
    for (const rad of [18, 30]) for (let i = 0; i < 8; i++) tube([P8(i, rad), P8(i + (rad > 26 ? 2 : 1), rad)], 1.7, 1.7, STRAW, { tex: fiber });
    for (let i = 0; i < 8; i++) {
      const [x, y] = P8(i, i & 1 ? 34 : 44), g = i * Math.PI / 4 - Math.PI / 2;
      for (const o of [-2, 2]) line(x + Math.cos(g) * o - Math.sin(g) * 4, y + Math.sin(g) * o + Math.cos(g) * 4, x + Math.cos(g) * o + Math.sin(g) * 4, y + Math.sin(g) * o - Math.cos(g) * 4, RED[3], 2);
      px(x - 1, y - 1, RED[5]);
      const tip = P8(i, i & 1 ? 43 : 55);
      ell(tip[0], tip[1], 2.8, 2.8, RED);
    }
    ell(CX, CY, 12, 12, STRAW, { tex: (x, y, v) => v + ((Math.floor((x + y) / 3) + Math.floor((x - y + 164) / 3)) & 1 ? 0.14 : -0.2) });
    line(CX - 8, CY - 8, CX + 8, CY + 8, RED[0], 4);
    line(CX + 8, CY - 8, CX - 8, CY + 8, RED[0], 4);
    line(CX - 8, CY - 8, CX + 8, CY + 8, RED[3], 2);
    line(CX + 8, CY - 8, CX - 8, CY + 8, RED[3], 2);
    ell(CX, CY, 4.5, 4.5, RED);
    px(CX - 2, CY - 2, RED[5]);
  });
  function draw(t, a) {
    const ang = Math.sin(a) * 0.16;
    const px0 = CX, py0 = 20;
    const rx = -Math.sin(ang) * (CY - py0), ry = Math.cos(ang) * (CY - py0);
    const cx = px0 + rx, cy = py0 + ry;
    // hanging thread and loop
    line(px0, py0 + 4, cx + Math.sin(ang) * 51, cy - Math.cos(ang) * 51, RED[2]);
    for (let g = 0; g < TAU; g += 0.15) { px(px0 + Math.cos(g) * 4, py0 + Math.sin(g) * 4, RED[3]); px(px0 + Math.cos(g) * 3, py0 + Math.sin(g) * 3, RED[1]); }
    spin(back, CX, CY, ang + Math.sin(a - 0.9) * 0.12, cx - CX + Math.round(Math.sin(a) * 2) + 3, cy - CY + 4);
    spin(star, CX, CY, ang, cx - CX, cy - CY);
    const k = t % 16, n = Math.floor(t / 16);
    if (k < 10) {
      const g = [5, 1, 3][n] * Math.PI / 4 - Math.PI / 2 + ang;
      spark(cx + Math.cos(g) * 44, cy + Math.sin(g) * 44, 6 - Math.abs(k - 5), STRAW[7], STRAW[5]);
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
return woven_straw_star_hi;
},
function(){
const ceramic_udu_shaker_hi = (() => {
  // 丸い素焼きの粒入り壺楽器　12fps・32コマ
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

  const P = 32;
  const CLAY = R("2e0f0c 5c2015 84331b a94a24 c76532 dd8448 eda66a f9c995");
  const CREAM = R("4a2416 b4895f d3ab7c e9cc9c f7e4bc fff5da");
  const UMBER = R("1a0806 331209 4d1d0f 682b16 823c1e");
  const GRAIN = R("5a1c06 c2500c f7861a ffb83c ffe68a");
  const pot = layer(() => {
    const clay = (x, y, v) => v + (noise(x / 2.2, y / 2.2) - 0.5) * 0.14 + (hash(x, y) > 0.96 ? -0.2 : 0);
    cyl(82, 36, 62, t => 15 - Math.sin(t * Math.PI) * 4 + t * t * 6, CLAY, { tex: clay, ry: 3 });
    ell(82, 100, 46, 43, CLAY, {
      tex: clay,
      col: (x, y, v) => {
        const u = (x - 82) / 46, bend = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 8);
        const k = y - bend, s = Math.round(Math.asin(clamp(u, -1, 1)) * 40) + 200;
        if (k === 71 || k === 72 || k === 84 || k === 105 || k === 118 || k === 119) return tone(CREAM, v, x, y);
        if (k > 72 && k < 84) {
          const z = Math.abs((s % 14) - 7);
          return Math.abs(k - 74 - z) < 1.6 ? tone(CREAM, v, x, y) : k - 74 > z ? tone(UMBER, v, x, y) : 0;
        }
        if (k > 105 && k < 118) {
          const d = Math.abs((s % 16) - 8) + Math.abs(k - 112);
          return d < 3 ? tone(CREAM, v, x, y) : d < 6 ? tone(UMBER, v, x, y) : 0;
        }
        if (k === 123 && s % 5 < 2) return tone(CREAM, v, x, y);
        return 0;
      }
    });
    ell(82, 36, 18, 7, CLAY, { flat: 0.75 });
    ell(82, 36, 12, 4.4, UMBER, { flat: 0.1, ink: CLAY[1] });
    // side sound hole
    ell(98, 95, 12, 13, CLAY, { flat: 0.82, ink: CLAY[2] });
    ell(98, 95, 9, 10, UMBER, { flat: 0.12 });
    ell(97, 93, 6, 6.5, UMBER, { flat: 0, ink: 0 });
    disc(100, 100, 2, GRAIN[2]); disc(95, 101, 1.5, GRAIN[1]); px(99, 99, GRAIN[4]);
    ell(56, 84, 5, 9, CREAM, { rot: 0.7, flat: 0.9, ink: 0 });
    disc(52, 98, 1.5, CREAM[4]);
  });
  function draw(t, a) {
    const tilt = Math.sin(a) * 0.19, shift = Math.sin(a) * 7;
    spin(pot, 82, 138, tilt, shift, 0);
    // grain bursts fly out on each turn of the swing
    for (const side of [1, -1]) {
      const k = ((t - (side > 0 ? 7 : 23) + P) % P) / 14;
      if (k >= 1) continue;
      for (let i = 0; i < 9; i++) {
        const g = (i - 4) * 0.24 + (side > 0 ? -0.15 : Math.PI + 0.15);
        const d = 49 + k * (8 + hash(i, side + 3) * 9);
        const x = 82 + side * 6 + Math.cos(g) * d, y = 94 + Math.sin(g) * d * 0.85 + k * k * 10;
        const r = (1 - k) * (2.2 + hash(i, 9) * 1.6) + 0.5;
        disc(x, y, r + 1, GRAIN[0]); disc(x, y, r, GRAIN[2]); disc(x - 0.5, y - 0.5, r - 1.2, GRAIN[3]); px(x - 1, y - 1, GRAIN[4]);
      }
      for (let q = 0; q < 2; q++) {
        const rad = 52 + q * 6 + k * 4;
        if (k < 0.7) for (let g = -0.35; g <= 0.35; g += 0.03) {
          const base = side > 0 ? 0 : Math.PI;
          px(82 + Math.cos(base + g) * rad, 98 + Math.sin(base + g) * rad, GRAIN[q ? 1 : 2]);
        }
      }
    }
    spark(58 + shift * 1.6, 78, t % 16 < 6 ? 3 - Math.abs((t % 16) - 3) : 0, CREAM[5], CREAM[4]);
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
return ceramic_udu_shaker_hi;
},
function(){
const bundled_cinnamon_bark_hi = (() => {
  // 麻紐で結んだ肉桂の樹皮束　12fps・48コマ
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
  const BARK = R("1f0a08 3f150c 62230f 843415 a4491d c0632a d8823e eaa45c");
  const BARK2 = R("1f0a08 36110c 551c10 742a14 923a19 ad5022 c66c33");
  const INNER = R("3a170c 7a3a18 a45a26 c67c38 de9e52 efc074 fbdc9c");
  const TWINE = R("2e1c0c 6a4a22 94703a bb9754 dcbc78 f2daa0 fff0c8");
  const AROMA = R("8a5a14 d89a2c f7cb58 ffee9e fffbe0");
  const DIR = [0.9, -0.43], NOR = [0.43, 0.9];
  const at = (s, q) => [82 + DIR[0] * s + NOR[0] * q, 96 + DIR[1] * s + NOR[1] * q];
  function quill(q, s0, s1, r, ramp, seed) {
    const a = at(s0, q), b = at(s1, q);
    tube([a, b], r, r, ramp, {
      tex: (x, y, v, s, w) => v + (noise(s / 13 + seed, w * 6) - 0.5) * 0.55 + (noise(s / 2.5, w * 11 + seed) - 0.5) * 0.18 - (Math.abs(w - 0.32) < 0.09 ? 0.32 : 0) + (Math.abs(w - 0.14) < 0.07 ? 0.18 : 0)
    });
    // rolled end seen on the lower-left side
    const ang = Math.atan2(DIR[1], DIR[0]);
    const c = at(s0 - 1, q);
    ell(c[0], c[1], r * 0.62, r + 0.6, INNER, {
      rot: ang, flat: 0.66, ink: BARK[0],
      col: (x, y, v, u, w) => {
        const d = Math.hypot(u, w), g = Math.atan2(w, u);
        if (d > 0.82) return tone(ramp, 0.55 - w * 0.25, x, y);
        const sp = ((d * 2.6 - g / TAU + seed * 0.13) % 1 + 1) % 1;
        return sp < 0.3 ? tone(BARK, 0.12, x, y) : 0;
      }
    });
  }
  const bundle = layer(() => {
    quill(-27, -40, 50, 9.5, BARK2, 1);
    quill(27, -52, 40, 9.5, BARK2, 4);
    quill(-13, -54, 56, 11, BARK, 7);
    quill(13, -42, 58, 11, BARK2, 10);
    quill(1, -58, 46, 12, BARK, 13);
    for (const s of [-6, 4]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const q = -37 + i * 74 / 16, k = q / 37;
        pts.push(at(s + (1 - k * k) * 7, q));
      }
      tube(pts, 3.4, 3.4, TWINE, { tex: (x, y, v, s2, w) => v + (((s2 + w * 4) % 5 + 5) % 5 < 1.6 ? -0.32 : 0.06) });
    }
  });
  const bow = layer(() => {
    const k = at(6, -2);
    const loop = (dx, dy, ex, ey) => tube(curve([k[0], k[1]], [k[0] + dx, k[1] + dy], [k[0] + ex, k[1] + ey], 10).concat(curve([k[0] + ex, k[1] + ey], [k[0] + ex * 0.2 - dx * 0.3, k[1] + ey + 6], [k[0], k[1]], 8)), 2.6, 2.6, TWINE, { tex: (x, y, v, s) => v + (s % 5 < 1.5 ? -0.25 : 0.05) });
    loop(-16, -26, -24, -12);
    loop(10, -30, 22, -20);
    tube(curve(k, [k[0] - 6, k[1] + 18], [k[0] - 14, k[1] + 30]), 2.6, 1.8, TWINE, { tex: (x, y, v, s) => v + (s % 5 < 1.5 ? -0.25 : 0.05) });
    tube(curve(k, [k[0] + 12, k[1] + 12], [k[0] + 12, k[1] + 32]), 2.6, 1.8, TWINE, { tex: (x, y, v, s) => v + (s % 5 < 1.5 ? -0.25 : 0.05) });
    for (const [x, y] of [[k[0] - 14, k[1] + 32], [k[0] + 12, k[1] + 34]]) for (let i = -2; i <= 2; i++) line(x, y - 2, x + i * 2, y + 4, TWINE[3 + (i & 1)]);
    ell(k[0], k[1], 5, 4.5, TWINE);
  });
  function draw(t, a) {
    blit(bundle);
    blit(bow);
    for (let i = 0; i < 12; i++) {
      const k = (t / P + i / 12) % 1;
      const x = 30 + ((i * 41) % 100) + Math.sin(a + i * 2) * 5 * k, y = 82 - ((i * 7) % 24) - k * 46;
      const g = Math.sin(k * Math.PI);
      if (g < 0.25) { px(x, y, AROMA[1]); continue; }
      if (i % 3 === 0) spark(x, y, 1 + g * 4, AROMA[3], AROMA[1]);
      else { disc(x, y, g * 2.2, AROMA[0]); disc(x, y, g * 1.5, AROMA[2]); px(x, y - 1, AROMA[4]); }
    }
    wisp(58, 68, 42, 6, a, 0.2, [AROMA[3], AROMA[2]]);
    wisp(108, 56, 36, 6, a, 0.65, [AROMA[3], AROMA[2]]);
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
return bundled_cinnamon_bark_hi;
},
function(){
const enamel_soap_bucket_hi = (() => {
  // 白ホーローの持ち手付き桶　12fps・36コマ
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
  const ENAMEL = R("1c2344 6c78a4 939fc4 b7c2dc d5ddec ecf1f8 fdfeff ffffff");
  const RIM = R("0a0f30 142260 1f368c 2c50b4 4272d6 66a0ee a4d0fc");
  const WATER = R("123a6a 2378b4 36a0d4 5cc4e6 90def2 c4f2fc ffffff");
  const WOOD = R("2a140a 5c3014 84491e aa672c cc883e e8ac5a fbd288");
  const METAL = R("191c2c 4c5570 77829c a6b0c4 d0d8e6 f8faff");
  const back = layer(() => {
    // inner wall seen above the water line
    ell(82, 70, 54, 17, ENAMEL, { flat: 0.55, tex: (x, y, v) => v - (x - 82) / -240 - (y < 66 ? 0.14 : 0) });
  });
  const front = layer(() => {
    cyl(82, 72, 134, t => 54 - t * 11, ENAMEL, {
      ry: 11,
      col: (x, y, v, u) => {
        const k = y - Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 13);
        if (k >= 123) return tone(RIM, v + (k === 124 ? 0.25 : 0), x, y);
        if (k === 80 || k === 81) return tone(RIM, v, x, y);
        return 0;
      },
      tex: (x, y, v) => v + (x >= 49 && x <= 54 ? 0.2 : 0) + (x === 58 || x === 59 ? 0.14 : 0)
    });
    // chipped enamel
    ell(108, 124, 4, 2.8, METAL, { flat: 0.2, ink: ENAMEL[2] });
    px(112, 122, METAL[1]); px(105, 126, METAL[1]); px(47, 93, METAL[2]); px(48, 94, METAL[1]); px(47, 94, METAL[1]);
    // bubble emblem
    for (const [x, y, r] of [[80, 112, 8], [93, 103, 5], [72, 101, 3.5]]) {
      disc(x, y, r, RIM[4]); disc(x, y, r - 1.3, ENAMEL[6]); px(x - r * 0.4, y - r * 0.4, ENAMEL[7]); px(x + r * 0.35, y + r * 0.45, RIM[5]); px(x + r * 0.5, y + r * 0.2, RIM[5]);
    }
    // lugs
    for (const x of [30, 134]) { ell(x, 79, 6, 8, RIM); disc(x, 79, 2.6, METAL[3]); px(x - 1, 78, METAL[5]); disc(x + 1, 80, 1, METAL[1]); }
  });
  function rimArc(from, to) {
    for (let g = from; g < to; g += 0.012) {
      const c = Math.cos(g), s = Math.sin(g);
      const x = 82 + c * 54, y = 70 + s * 17;
      px(x, y - 3, RIM[0]);
      px(x, y - 2, RIM[c < -0.3 ? 6 : 4]);
      px(x, y - 1, RIM[c < 0.3 ? 4 : 3]);
      px(x, y, RIM[3]); px(x, y + 1, RIM[s > 0 ? 2 : 3]); px(x, y + 2, RIM[0]);
    }
  }
  function bubble(x, y, r) {
    disc(x, y, r, WATER[3]);
    disc(x, y, r - 1, WATER[5]);
    disc(x + 0.5, y + 0.5, r - 2, WATER[4]);
    px(x - r * 0.4, y - r * 0.4, WATER[6]); px(x - r * 0.4 + 1, y - r * 0.4, WATER[6]);
  }
  function draw(t, a) {
    blit(back);
    // water surface
    for (let y = 62; y <= 86; y++) for (let x = 32; x <= 132; x++) {
      const d = ((x - 82) / 49) ** 2 + ((y - 74) / 12.5) ** 2;
      if (d > 1 || ((x - 82) / 52) ** 2 + ((y - 70) / 16) ** 2 > 1) continue;
      const r = Math.hypot((x - 68) / 2.6, y - 74);
      let v = 0.42 + (y - 74) / 40 + Math.sin(r * 0.9 - a * 2) * 0.17 * Math.max(0.2, 1 - r / 30) + Math.sin(x * 0.13 + y * 0.4 + a) * 0.08;
      if (d > 0.82 && y < 74) v -= 0.25;
      px(x, y, d > 0.93 && y > 74 ? WATER[5] : tone(WATER, v, x, y));
    }
    bubble(58 + Math.sin(a) * 2, 71 + Math.cos(a), 5);
    bubble(96 - Math.sin(a) * 3, 77 + Math.sin(a * 2), 6.5);
    bubble(106 + Math.cos(a) * 2, 70, 3.5);
    bubble(66 + Math.cos(a) * 2, 79, 3);
    bubble(88 + Math.sin(a + 2) * 2, 68, 2.5);
    rimArc(Math.PI, TAU);
    blit(front);
    rimArc(0, Math.PI);
    // bail handle with wooden grip
    const lean = Math.sin(a) * 2.5;
    const arc = curve([30, 79], [32, 8], [82 + lean, 19], 18).concat(curve([82 + lean, 19], [132, 8], [134, 79], 18));
    tube(arc, 2.6, 2.6, METAL);
    tube([[66 + lean, 25], [98 + lean, 25]], 7, 7, WOOD, { tex: (x, y, v) => v + (noise((x - lean) / 9, y / 1.6) - 0.5) * 0.4 });
    for (const x of [69, 95]) rect(x + lean, 19, 2, 13, METAL[2]);
    for (let i = 0; i < 4; i++) {
      const k = (t / P + i / 4) % 1;
      const x = 48 + i * 24 + Math.sin(k * TAU + i) * 4, y = 66 - k * 30;
      const r = 1.5 + ((i * 3) % 4);
      if (k < 0.82) {
        for (let g = 0; g < TAU; g += 0.25) px(x + Math.cos(g) * r, y + Math.sin(g) * r, WATER[g > 2.6 && g < 5.2 ? 4 : 2]);
        px(x - r * 0.4, y - r * 0.4, WATER[6]);
      } else spark(x, y, 3, WATER[5], WATER[3]);
    }
    const s = t % 36;
    if (s < 10) spark(50, 102, 7 - Math.abs(s - 5) * 1.3, ENAMEL[7], ENAMEL[3]);
    if (s > 16 && s < 26) spark(118, 76, 6 - Math.abs(s - 21), ENAMEL[7], RIM[6]);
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
return enamel_soap_bucket_hi;
},
function(){
const moon_crescent_wave_hi = (() => {
  // 蒼い三日月斬波エフェクト　12fps・24コマ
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
  const WAVE = R("081236 10286e 1846aa 1e6cd8 2a98f0 4cc4fa 8ce6ff ccf8ff ffffff");
  function crescent(cx, cy, scale, a, fade) {
    const R1 = 66 * scale, cut = 58 * scale, shift = 28 * scale;
    for (let y = Math.floor(cy - R1); y <= cy + R1; y++) {
      for (let x = Math.floor(cx - R1); x <= cx + R1; x++) {
        const d1 = Math.hypot((x - cx) * 1.22, y - cy);
        if (d1 > R1) continue;
        const d2 = Math.hypot((x - cx + shift) * 1.1, y - cy);
        if (d2 < cut) continue;
        const rim = R1 - d1, inner = d2 - cut, width = rim + inner;
        const k = inner / (width + 0.001);
        const g = Math.atan2(y - cy, x - cx + 20 * scale);
        const streak = Math.sin(g * 13 - a * 3 + k * 7) * 0.5 + Math.sin(g * 29 + a * 2) * 0.3;
        let v = 0.12 + k * 0.82 + streak * 0.16;
        if (rim < 3 * scale) v = 1;
        else if (Math.abs(k - 0.62) < 0.05) v += 0.22;
        else if (Math.abs(k - 0.34) < 0.045) v += streak > 0 ? 0.3 : 0.05;
        if (fade) {
          if (bay(x, y) > fade * (0.35 + k * 0.6)) continue;
          v = v * 0.35 + 0.08;
        }
        put(x, y, tone(WAVE, v, x, y));
      }
    }
    seal(fade ? 0 : WAVE[0]);
  }
  const frames = [];
  function draw(t, a) {
    const push = Math.round(Math.sin(a) * 4);
    blit(frames[t] || (frames[t] = layer(() => {
      // afterimages
      crescent(64 + push * 0.3, 82, 0.84, a, 0.45);
      crescent(78 + push * 0.6, 82, 0.93, a, 0.7);
      crescent(84 + push, 82, 1, a, 0);
    })));
    // speed lines
    for (let i = 0; i < 9; i++) {
      const k = (t / P + hash(i, 3)) % 1;
      const y = 38 + i * 11, x1 = 92 - k * 62 - Math.abs(i - 4) * 1.5, len = (1 - k) * 26 + 3;
      const x0 = Math.max(12, x1 - len);
      line(x0, y, x1, y, WAVE[3]);
      line(x0 + (x1 - x0) * 0.45, y, x1, y, WAVE[6], i & 1 ? 1 : 2);
      px(x1 + 1, y, WAVE[8]);
    }
    for (let i = 0; i < 30; i++) {
      const k = (t / P + i / 30) % 1;
      const side = i & 1 ? 1 : -1;
      const x = 104 - hash(i, 8) * 24 - k * 58, y = 82 + side * (12 + hash(i, 9) * 50) + side * k * 8 + k * k * 12;
      const s = (1 - k) * (2 + hash(i, 10) * 3);
      if (x < 14 || y < 10 || y > 152) continue;
      if (i % 4 === 0) spark(x, y, s + 1, WAVE[8], WAVE[5]);
      else if (s > 1.6) { poly([[x, y - s], [x + s, y], [x, y + s], [x - s, y]], WAVE, { v: (X, Y) => (Y < y ? 0.95 : 0.6) }); }
      else { px(x, y, WAVE[6]); px(x + 1, y, WAVE[4]); }
    }
    const tipY = 82 - 62;
    spark(98 + push, tipY, t % 8 < 4 ? 7 : 5, WAVE[8], WAVE[6]);
    spark(98 + push, 144, t % 8 < 4 ? 5 : 7, WAVE[8], WAVE[6]);
    spark(147 + push - 4, 82 + Math.sin(a * 2) * 3, 6 + Math.sin(a * 3) * 2, WAVE[8], WAVE[7]);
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
return moon_crescent_wave_hi;
},
function(){
const mountain_cable_basket_hi = (() => {
  // 一人乗りの開放ロープ籠　12fps・48コマ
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
  const YELLOW = R("3c1e06 7a460a ab6c0c d89612 f6bc1e ffd948 ffee8c fffbd0");
  const STEEL = R("13141f 2c3040 454b60 646c84 8a93aa b4bccd e0e6ee");
  const WOOD = R("26120a 532a14 7a421e a05e2c c27e40 dda05c f2c484");
  const RED = R("34081a 8a1626 c42a2c ee5038 ff9a70");
  const car = layer(() => {
    // back posts and rail
    for (const x of [58, 110]) tube([[x, 78], [x, 122]], 2.4, 2.4, YELLOW, { tex: (X, y, v) => v - 0.22 });
    tube([[58, 100], [110, 100]], 2.4, 2.4, YELLOW, { tex: (x, y, v) => v - 0.2 });
    tube([[58, 80], [110, 80]], 2.4, 2.4, YELLOW, { tex: (x, y, v) => v - 0.15 });
    for (let x = 68; x <= 100; x += 11) tube([[x, 80], [x, 120]], 1.2, 1.2, STEEL);
    // wooden seat
    poly([[62, 111], [106, 111], [110, 119], [58, 119]], WOOD, { v: (x, y) => 0.72 + (noise(x / 8, y) - 0.5) * 0.4 - (y === 115 ? 0.4 : 0) });
    poly([[58, 119], [110, 119], [110, 123], [58, 123]], WOOD, { v: 0.3 });
    // floor and lower body
    poly([[46, 122], [122, 122], [118, 148], [50, 148]], YELLOW, {
      v: (x, y) => {
        let k = 0.72 - (x - 46) / 190 - (y - 122) / 110;
        const s = (x - 50) % 14;
        if (y > 128 && y < 143 && x > 52 && x < 116) k += s < 2 ? -0.3 : s < 4 ? 0.2 : 0;
        return k + (hash(x, y) > 0.97 ? -0.28 : 0);
      }
    });
    tube([[45, 122], [123, 122]], 3.5, 3.5, YELLOW);
    tube([[50, 147], [118, 147]], 2.6, 2.6, STEEL);
    rect(70, 129, 28, 13, STEEL[0]); rect(71, 130, 26, 11, STEEL[6]); rect(72, 131, 24, 9, RED[2]);
    // numeral 7 and peak mark
    rect(76, 132, 7, 2, STEEL[6]); line(82, 133, 78, 139, STEEL[6], 2);
    line(86, 138, 89, 133, STEEL[6]); line(89, 133, 93, 138, STEEL[6]);
    // front posts and guard rail
    for (const x of [48, 120]) tube([[x, 82], [x, 124]], 3, 3, YELLOW);
    tube(curve([48, 84], [48, 70], [70, 68], 8).concat(curve([98, 68], [120, 70], [120, 84], 8)), 3, 3, YELLOW);
    tube([[48, 102], [120, 102]], 2.6, 2.6, YELLOW);
    for (const [x, y] of [[48, 102], [120, 102], [48, 122], [120, 122]]) { disc(x, y, 2.4, STEEL[3]); px(x - 1, y - 1, STEEL[6]); }
    // canopy crossbar
    tube([[62, 68], [106, 68]], 4, 4, STEEL);
    // lamp
    ell(121, 112, 4, 5, RED); px(119, 110, RED[4]);
  });
  function draw(t, a) {
    const yAt = x => 34 - (x - 82) * 0.17;
    const sway = Math.sin(a) * 0.075;
    const bx = Math.round(Math.sin(a * 2) * 1.5), pivot = yAt(82 + bx) + 3;
    // steel cable with moving strand twist
    tube([[17, yAt(17)], [147, yAt(147)]], 3, 3, STEEL, { tex: (x, y, v, s, q) => v + ((((s + q * 3 + t * 8 / P * 6) % 6) + 6) % 6 < 2 ? -0.26 : 0.08) });
    const hang = layer(() => {
      blit(car);
      tube([[84, 68], [84, 52], [82, 36]], 3.6, 3.6, STEEL);
      line(84, 60, 63, 68, STEEL[2], 2); line(84, 60, 105, 68, STEEL[2], 2);
      disc(84, 53, 4.5, STEEL[1]); disc(84, 53, 3, STEEL[4]); px(83, 52, STEEL[6]);
    });
    spin(hang, 82, 34, sway, bx, pivot - 37);
    // pulley trolley on the cable
    const cx = 82 + bx;
    poly([[cx - 17, yAt(cx - 17) - 3], [cx + 17, yAt(cx + 17) - 3], [cx + 8, yAt(cx) + 8], [cx - 8, yAt(cx) + 9]], STEEL, { v: (x, y) => (y < yAt(x) ? 0.75 : 0.45) });
    for (const d of [-12, 12]) {
      const x = cx + d, y = yAt(x) - 7;
      ell(x, y, 8, 8, STEEL);
      disc(x, y, 4, STEEL[2]);
      for (let i = 0; i < 3; i++) { const g = t / P * TAU * 3 + i * TAU / 3; line(x, y, x + Math.cos(g) * 5, y + Math.sin(g) * 5, STEEL[6]); }
      disc(x, y, 1.5, YELLOW[4]);
    }
    for (let i = 0; i < 4; i++) {
      const k = (t / 24 + i / 4) % 1;
      const x = 40 - k * 24, y = 78 + i * 19 + k * 5, len = Math.sin(k * Math.PI) * 13;
      if (len > 2) { line(x, y, x + len, y - len * 0.17, STEEL[5]); px(x + len + 1, y - len * 0.17, STEEL[4]); }
    }
    if (t % 24 < 10) spark(58, 126, 5 - Math.abs((t % 24) - 5), YELLOW[7], YELLOW[6]);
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
return mountain_cable_basket_hi;
},
function(){
const poison_vial_warning_hi = (() => {
  // 毒状態の紫しずく印　12fps・36コマ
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
  const RING = R("160a26 2e1850 472878 62409c 8260bc a888da d4bcf6");
  const DARK = R("0c0518 140828 1e0e3a 2a144c 381c62");
  const POISON = R("210634 46086c 6c12a4 9422ce ba42ec dc74fc f2b4ff fff0ff");
  const ACID = R("14300a 4a8a10 8ad01c c8f84a f2ffb0");
  const CX = 82, CY = 82;
  const frameArt = layer(() => {
    for (let y = CY - 63; y <= CY + 63; y++) for (let x = CX - 63; x <= CX + 63; x++) {
      const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
      if (d > 62.5) continue;
      if (d > 49) {
        const k = (d - 55.75) / 6.75, nx = dx / d * k, ny = dy / d * k;
        let v = lit(nx, ny, Math.sqrt(Math.max(0, 1 - k * k)));
        const g = Math.atan2(dy, dx);
        if (Math.abs(((g / TAU * 24) % 1 + 1) % 1) < 0.07) v -= 0.3;
        px(x, y, d > 61.6 || d < 50 ? RING[0] : tone(RING, v, x, y));
      } else {
        let v = d / 56 - 0.1 + (dx + dy) / 260 + (noise(x / 9, y / 9) - 0.5) * 0.3;
        px(x, y, d > 46.5 ? DARK[1] : tone(DARK, v, x, y));
      }
    }
    for (let i = 0; i < 8; i++) {
      const g = i * TAU / 8 + TAU / 16;
      const x = CX + Math.cos(g) * 56, y = CY + Math.sin(g) * 56;
      ell(x, y, 3.6, 3.6, RING, { tex: (X, Y, v) => v + 0.18 });
    }
  });
  const half = (y, top, cy, r) => (y >= cy ? Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy))) : r * Math.pow(clamp((y - top) / (cy - top), 0, 1), 1.45) * (1.0 - 0.0 * y));
  function drop(t, a) {
    const sq = Math.sin(a) * 2;
    const top = 45 + sq, cy = 92, r = 27 - sq * 0.4;
    for (let y = Math.round(top); y <= cy + r; y++) {
      const w = half(y, top, cy, r);
      for (let x = Math.ceil(CX - w); x <= CX + w; x++) {
        const u = (x - CX) / (w + 0.5), ny = (y - cy) / 40;
        let v = lit(u * 0.9, ny, Math.sqrt(Math.max(0, 1 - u * u * 0.85))) * 0.9 + 0.04;
        if (u > 0.68) v += 0.24;
        v += Math.sin(x * 0.18 + Math.sin(y * 0.15 + a) * 2.2) * 0.06;
        put(x, y, tone(POISON, v, x, y));
      }
    }
    seal(POISON[0]);
    // gloss
    tube(curve([66, 92], [66, 78], [76, 66], 10), 2.6, 1.2, POISON, { ink: 0, tex: () => 0.99 });
    disc(68, 100, 2, POISON[7]);
    // tiny skull floating in the venom
    const sy = 92 + Math.round(Math.sin(a - 1) * 2);
    ell(84, sy, 13, 11, ACID, { tex: (x, y, v) => v + 0.25, ink: POISON[1] });
    rect(78, sy + 8, 13, 7, POISON[1]); rect(79, sy + 7, 11, 7, ACID[3]);
    for (let x = 81; x < 90; x += 3) rect(x, sy + 10, 1, 4, ACID[1]);
    ell(79, sy + 1, 3.8, 4, POISON, { flat: 0.05, ink: 0 });
    ell(90, sy + 1, 3.8, 4, POISON, { flat: 0.05, ink: 0 });
    px(78, sy, ACID[4]); px(89, sy, ACID[4]);
    poly([[84, sy + 4], [82, sy + 8], [87, sy + 8]], POISON, { v: 0.1, ink: 0 });
  }
  function draw(t, a) {
    blit(frameArt);
    drop(t, a);
    const list = [[52, 108, 6, 0], [112, 104, 7, 0.3], [106, 70, 4.5, 0.62], [58, 74, 4, 0.8], [98, 118, 4, 0.5], [68, 122, 3.5, 0.15]];
    for (const [bx, by, r, off] of list) {
      const k = (t / P + off) % 1;
      const x = bx + Math.sin(k * TAU * 2 + off * 9) * 2.5, y = by - k * 30;
      const size = r * Math.min(1, k * 2.2 + 0.3);
      if (k < 0.8) {
        disc(x, y, size + 1, POISON[0]);
        disc(x, y, size, ACID[2]);
        disc(x + 0.7, y + 0.7, size - 1.6, POISON[3]);
        disc(x, y, size - 3, POISON[4]);
        px(x - size * 0.45, y - size * 0.45, ACID[4]); px(x - size * 0.45 + 1, y - size * 0.45, ACID[4]);
      } else {
        const p = (k - 0.8) / 0.2;
        for (let i = 0; i < 6; i++) {
          const g = i * TAU / 6 + 0.3, d = r + p * 6;
          line(x + Math.cos(g) * d, y + Math.sin(g) * d, x + Math.cos(g) * (d + 3 * (1 - p)), y + Math.sin(g) * (d + 3 * (1 - p)), ACID[p < 0.5 ? 3 : 2]);
        }
      }
    }
    const g = t / P * TAU;
    for (let i = 0; i < 22; i++) {
      const q = g + i * 0.035;
      px(CX + Math.cos(q) * 59, CY + Math.sin(q) * 59, RING[i > 12 ? 6 : 5]);
      if (i > 8) px(CX + Math.cos(q) * 58, CY + Math.sin(q) * 58, RING[6]);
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
return poison_vial_warning_hi;
},
function(){
const wooden_ferry_pier_hut_hi = (() => {
  // 切符売り場の小さな桟橋小屋　12fps・36コマ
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
  const WALL = R("14283c 2e6484 3f86a6 58a6c2 7ac4d8 a2dcea ccf0f6");
  const ROOF = R("0e1030 1b245a 2a3a80 3c56a4 5676c4 7c9cdc b0c8f4");
  const WOOD = R("251209 4c2814 6e3d1e 92572a b4753a d09654 e8ba7a");
  const CREAM = R("3a2a22 a89078 cdb698 e8d6b4 f8ecd0 fffaec");
  const RED = R("30071a 7e1424 b82430 e24636 fc7a52 ffb690");
  const GLOWL = R("5a2a0a d88820 fbbc3a ffdc6e fff3b0");
  const SEA = R("10284c 2b6aa4 4a96c8 86c8e6 d0f4fc");
  const hut = layer(() => {
    // pier posts, braces and deck
    for (const x of [30, 62, 102, 134]) cyl(x, 128, 148, 5, WOOD, { tex: (X, y, v) => v - 0.14 + (noise(X / 1.4, y / 7) - 0.5) * 0.4 });
    line(34, 132, 59, 145, WOOD[1], 3); line(105, 145, 130, 132, WOOD[1], 3);
    poly([[20, 120], [144, 120], [144, 130], [20, 130]], WOOD, { v: (x, y) => (y < 123 ? 0.82 : 0.45) + (noise(x / 10, y / 2) - 0.5) * 0.3 - (x % 12 === 3 ? 0.4 : 0) });
    for (let x = 26; x < 144; x += 12) { px(x, 125, WOOD[0]); px(x, 126, WOOD[6]); }
    // plank wall
    poly([[36, 62], [116, 62], [116, 119], [36, 119]], WALL, {
      v: (x, y) => {
        const m = (y - 62) % 8;
        return 0.6 + (m === 0 ? -0.36 : m === 1 ? 0.24 : 0) + (noise(x / 11, y / 2.3) - 0.5) * 0.28 - (y < 71 ? 0.28 : 0) - (x - 36) / 420;
      }
    });
    for (const x of [36, 112]) poly([[x, 62], [x + 5, 62], [x + 5, 119], [x, 119]], CREAM, { v: X => (X < x + 2 ? 0.85 : 0.5) });
    // ticket counter opening with shutter and warm light
    rect(44, 75, 40, 29, CREAM[0]); rect(45, 76, 38, 27, CREAM[4]); rect(48, 79, 32, 21, CREAM[0]);
    for (let y = 80; y < 99; y++) for (let x = 49; x < 79; x++) px(x, y, tone(GLOWL, 0.85 - Math.hypot(x - 64, (y - 86) * 1.4) / 26, x, y));
    rect(63, 80, 2, 19, CREAM[1]);
    ell(56, 93, 4.5, 4.5, WOOD, { flat: 0.3, ink: 0 }); poly([[50, 99], [62, 99], [59, 95], [53, 95]], WOOD, { v: 0.25, ink: 0 });
    poly([[42, 101], [86, 101], [88, 107], [40, 107]], WOOD, { v: (x, y) => (y < 104 ? 0.85 : 0.4) });
    // ticket sign
    rect(51, 110, 26, 8, CREAM[0]); rect(52, 111, 24, 6, CREAM[4]);
    for (let x = 55; x < 74; x += 5) { rect(x, 112, 3, 1, RED[2]); rect(x + 1, 113, 1, 3, RED[2]); }
    // door
    poly([[92, 76], [108, 76], [108, 119], [92, 119]], WOOD, { v: (x, y) => 0.58 - ((x - 92) % 5 === 0 ? 0.3 : 0) + (noise(x / 2, y / 9) - 0.5) * 0.35 });
    disc(96, 100, 1.8, GLOWL[2]); rect(95, 80, 10, 9, CREAM[1]); rect(96, 81, 8, 7, SEA[2]); line(97, 86, 101, 82, SEA[4]);
    // roof
    poly([[26, 66], [58, 34], [94, 34], [126, 66]], ROOF, {
      v: (x, y) => {
        const row = Math.floor((y - 34) / 6), m = (y - 34) % 6, s = (x + row * 4) % 9;
        return 0.72 - (x - 26) / 250 + (m === 5 ? -0.45 : m === 0 ? 0.14 : 0) - (s === 0 ? 0.28 : 0);
      }
    });
    poly([[23, 66], [129, 66], [129, 71], [23, 71]], CREAM, { v: (x, y) => (y < 68 ? 0.82 : 0.4) });
    poly([[56, 29], [96, 29], [96, 35], [56, 35]], ROOF, { v: (x, y) => (y < 31 ? 0.9 : 0.4) });
    tube([[108, 52], [108, 16]], 1.6, 1.6, WOOD);
    disc(108, 14, 2.5, GLOWL[2]); px(107, 13, GLOWL[4]);
  });
  function lifebuoy(cx, cy) {
    for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) {
      const d = Math.hypot(x, y);
      if (d > 11.6 || d < 4.6) continue;
      const k = (d - 8.1) / 3.6;
      const v = lit(x / d * k, y / d * k, Math.sqrt(Math.max(0, 1 - k * k)));
      const q = Math.floor((Math.atan2(y, x) / TAU + 1.0625) * 8) & 1;
      put(Math.round(cx) + x, Math.round(cy) + y, tone(q ? RED : CREAM, v, x + 200, y + 200));
    }
    seal(RED[0]);
  }
  function draw(t, a) {
    blit(hut);
    // flag
    for (let x = 110; x <= 138; x++) {
      const k = (x - 110) / 28, wave = Math.sin(a * 2 - k * 7) * 3.4 * k;
      const y0 = 17 + wave + k * 3, y1 = 33 + wave - k * 3;
      px(x, y0 - 1, RED[0]); px(x, y1 + 1, RED[0]);
      for (let y = Math.round(y0); y <= y1; y++) {
        const v = 0.6 + Math.cos(a * 2 - k * 7) * 0.3;
        px(x, y, tone(Math.abs(y - (y0 + y1) / 2) < 2 ? CREAM : RED, v, x, y));
      }
      if (x === 138) line(x + 1, y0, x + 1, y1, RED[0]);
    }
    const sw = Math.sin(a) * 4;
    line(124, 71, 124 + sw, 82, CREAM[1], 2);
    lifebuoy(124 + sw, 93);
    // water around the posts
    for (let i = 0; i < 4; i++) {
      const x = [30, 62, 102, 134][i], k = Math.sin(a + i * 1.6);
      const y = 147 + Math.round(k);
      for (let d = -12 - k * 2; d <= 12 + k * 2; d++) {
        px(x + d, y + Math.round(Math.sin(d * 0.5 + a * 2) * 1.2), SEA[Math.abs(d) < 7 ? 4 : 2]);
        px(x + d, y + 2 + Math.round(Math.sin(d * 0.5 + a * 2) * 1.2), SEA[1]);
      }
    }
    for (let x = 14; x <= 148; x += 18) { const ox = x + Math.sin(a + x) * 4; line(ox, 154, ox + 7, 154, SEA[2]); px(ox + 2, 153, SEA[3]); }
    if (t % 18 < 8) spark(46, 72, 0 + 4 - Math.abs((t % 18) - 4), CREAM[5], CREAM[4]);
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
return wooden_ferry_pier_hut_hi;
}
]);
