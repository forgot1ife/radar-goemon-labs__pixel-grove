window.pixelBatch("8551-hi",[
function(){
const fx_kaleidoscope_mandala_hi = (() => {
  // 幾何学の色硝子紋が咲き広がる万華鏡光　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    const fn = typeof f === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      px(i, j, fn ? f(i, j, (i - x0 + 0.5) / (x1 - x0) * 2 - 1, (j - y0 + 0.5) / (y1 - y0) * 2 - 1) : f);
    }
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const BLUE = R("17205e 1f3a96 2a5fc8 3f8fe8 74c2f8 c4ecff");
  const PINK = R("6a1450 9c2468 d23c80 f26a9c ff9cba ffd4e0");
  const GOLD = R("7a3c10 b06a14 e09a1e ffc62e ffe268 fff6c0");
  const JADE = R("0c4a48 127060 1c9c74 3cc486 82e4a4 d0fcd0");
  const LEAD = C("#2a1440"), SEC = TAU / 8;
  const SHAPE = new Float32Array(256);
  for (let i = 0; i < 256; i++) SHAPE[i] = Math.pow(Math.sin(Math.PI * Math.pow((i + 0.5) / 256, 0.85)), 0.8);
  const polar = [];
  for (let y = 12; y < 153; y++) for (let x = 12; x < 153; x++) {
    const dx = x - 82, dy = y - 82, r = Math.sqrt(dx * dx + dy * dy);
    if (r <= 68) polar.push([x, y, r, Math.atan2(dy, dx) / SEC, (-dx - dy) / 420]);
  }
  function scene(f, p) {
    const rot = f / 48 * SEC, turn = f / 48, bloom = 1 + 0.045 * Math.sin(p), inner = 1 - 0.06 * Math.sin(p);
    const layers = [
      [BLUE, 22, 63 * bloom, 16, 0], [JADE, 22, 53 * inner, 9.5, 0.5],
      [PINK, 13, 45 * bloom, 13, 0.5], [GOLD, 8, 35 * inner, 9.5, 0],
      [BLUE, 6, 23 * bloom, 6.5, 0.5]
    ];
    const cs = layers.map(() => [0, 0]);
    for (let n = 0; n < polar.length; n++) {
      const q = polar[n], r = q[2];
      let col = 0;
      for (let off = 0; off < 2; off++) {
        let d = q[3] - turn - off * 0.5;
        d = (d - Math.round(d)) * SEC;
        cs[off][0] = r * Math.cos(d); cs[off][1] = r * Math.sin(d);
      }
      for (let i = 0; i < layers.length; i++) {
        const L = layers[i], c = cs[L[4] ? 1 : 0], a = c[0], b = c[1], s = (a - L[1]) / (L[2] - L[1]);
        if (s < -0.06 || s > 1.04) continue;
        const gap = (s > 0 && s < 1 ? L[3] * SHAPE[s * 256 | 0] : 0) - (b < 0 ? -b : b);
        if (gap < -1.2) continue;
        if (gap < 0.5) { col = LEAD; continue; }
        let v = 0.42 + (b > 0 ? 0.2 : -0.08) + (s - 0.45) * 0.45;
        if (gap < 2.4) v += b > 0 ? -0.2 : 0.3;
        if (b > -0.8 && b < 0.8 && s > 0.15 && s < 0.85) v = 0.9;
        if (s > 0.545 && s < 0.615 && gap > 2) v -= 0.28;
        col = tone(L[0], v + q[4], q[0], q[1]);
      }
      if (col) px(q[0], q[1], col);
    }
    for (let k = 0; k < 8; k++) {
      const a = rot + (k + 0.5) * SEC, q = 57 + 4 * Math.sin(p * 2);
      ell(82 + Math.cos(a) * q, 82 + Math.sin(a) * q, 5.5, 5.5, LEAD);
      ell(82 + Math.cos(a) * q, 82 + Math.sin(a) * q, 4.3, 4.3, ball(GOLD));
      const b = rot + k * SEC, q2 = 67 * bloom;
      ell(82 + Math.cos(b) * q2, 82 + Math.sin(b) * q2, 3.5, 3.5, LEAD);
      ell(82 + Math.cos(b) * q2, 82 + Math.sin(b) * q2, 2.3, 2.3, ball(JADE));
    }
    part(() => ell(82, 82, 11 + Math.sin(p * 2), 11 + Math.sin(p * 2), ball(GOLD)), LEAD);
    part(() => {
      ell(82, 82, 7, 7, ball(PINK));
      rect(78, 78, 3, 2, C("#ffffff"));
    }, LEAD);
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + 0.4 - rot, s = blinkAt(f, k * 12, 12);
      spark(82 + Math.cos(a) * 46, 82 + Math.sin(a) * 46, 7 * s);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_kaleidoscope_mandala_hi;
},
function(){
const gui_parry_spark_ring_hi = (() => {
  // 受け流しの好機を知らせる黄金の閃き輪UI　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function brush(x, y) { return (noise(x * 0.07, y * 0.9) - 0.5) * 0.16; }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const GOLD = R("5c2c10 8c4c12 c07c16 eeac22 ffd444 ffee8a fffbd8");
  const STEEL = R("2c3050 4c5478 78849c a8b4c8 d4deec ffffff");
  const BLUE = R("14164e 1c2a80 2448b4 3470dc 58a0f4 9cd4ff");
  const EDGE = C("#2a1430");
  const shield = layer(() => {
    const outer = [[82, 46], [95, 52], [112, 54], [111, 78], [103, 99], [82, 118], [61, 99], [53, 78], [52, 54], [69, 52]];
    const inner = [[82, 53], [93, 58], [105, 60], [104, 78], [97, 95], [82, 109], [67, 95], [60, 78], [59, 60], [71, 58]];
    part(() => {
      poly(outer, lin(STEEL, 58, 48, 106, 114, brush));
      poly(inner, (x, y) => tone(BLUE, (x < 82 ? 0.74 : 0.4) - (y - 60) / 130 + (Math.abs(x - y + 6) < 4 ? 0.22 : 0), x, y));
      path([...inner, inner[0]], C("#10103c"), 2);
      for (const [x, y] of [[82, 49.5], [56, 57], [108, 57], [57, 78], [107, 78], [82, 113]]) {
        ell(x, y, 2, 2, C("#4c5478")); px(x - 1, y - 1, C("#ffffff"));
      }
    }, EDGE);
    part(() => {
      const s = [[82, 64], [86, 76], [97, 80], [86, 85], [82, 98], [78, 85], [67, 80], [78, 76]];
      poly(s, lin(GOLD, 72, 68, 94, 96));
      poly([[82, 64], [82, 80], [67, 80], [78, 76]], C("#fff2a0"));
      poly([[82, 80], [97, 80], [86, 85], [82, 98]], C("#c07c16"));
    }, EDGE);
  });
  function ring(rad, wid, boost) {
    part(() => {
      for (let y = 6; y < 159; y++) for (let x = 6; x < 159; x++) {
        const dx = x - 82, dy = y - 82, r = Math.sqrt(dx * dx + dy * dy), q = (r - rad) / wid;
        if (q < -0.5 || q > 0.5) continue;
        const lightDir = -(dx + dy) / (r * 1.42);
        let v = 0.5 + lightDir * (q > 0 ? 0.34 : -0.3) - Math.abs(q) * 0.3 + boost;
        if (Math.abs(q) < 0.1) v += 0.16;
        const a = Math.atan2(dy, dx) / TAU * 32;
        if (Math.abs(q) < 0.24 && a - Math.floor(a) < 0.12) v -= 0.3;
        px(x, y, tone(GOLD, v, x, y));
      }
    }, EDGE);
  }
  function scene(f, p) {
    const hit = f >= 22 && f < 34;
    let rad;
    if (f < 22) rad = 68 - 22 * Math.pow(f / 22, 2);
    else if (f < 27) rad = 46 + (f - 22) * 2.4;
    else rad = 58 + 10 * Math.min(1, (f - 27) / 16);
    const flash = hit ? Math.sin((f - 21) / 13 * Math.PI) : 0;
    ring(rad, 10, flash * 0.3);
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + TAU / 8;
      part(() => {
        ell(82 + Math.cos(a) * rad, 82 + Math.sin(a) * rad, 6, 6, ball(GOLD));
        ell(82 + Math.cos(a) * rad, 82 + Math.sin(a) * rad, 3.5, 3.5, ball(BLUE));
        px(Math.round(81 + Math.cos(a) * rad), Math.round(81 + Math.sin(a) * rad), C("#ffffff"));
      }, EDGE);
    }
    if (f < 22) {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8, q = rad - 9 - (f % 6);
        if (f > 6) line(82 + Math.cos(a) * q, 82 + Math.sin(a) * q, 82 + Math.cos(a) * (q - 4), 82 + Math.sin(a) * (q - 4), C("#eeac22"), 2);
      }
    }
    stamp(shield, 0, hit && f < 26 ? 2 : 0);
    if (flash > 0) {
      const L = 68 * flash, W = 9 * flash, D = 30 * flash, wc = C("#ffffff");
      part(() => {
        poly([[82, 82 - L], [82 + W, 82 - W], [82 + L, 82], [82 + W, 82 + W], [82, 82 + L], [82 - W, 82 + W], [82 - L, 82], [82 - W, 82 - W]], wc);
        for (const sx of [-1, 1]) for (const sy of [-1, 1]) line(82, 82, 82 + sx * D, 82 + sy * D, C("#fff6b0"), 3);
        ell(82, 82, 14 * flash, 14 * flash, wc);
      }, C("#eea016"));
    }
    if (f >= 27 && f < 42) {
      const t = (f - 27) / 15;
      for (let k = 0; k < 10; k++) {
        const a = k * TAU / 10 + 0.3, q = 40 + t * 32;
        spark(82 + Math.cos(a) * q, 82 + Math.sin(a) * q, (k % 2 ? 4 : 6) * (1 - t));
      }
    }
    if (!hit) spark(61, 58, 6 * blinkAt(f, 2, 14));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gui_parry_spark_ring_hi;
},
function(){
const veh_rail_caboose_red_hi = (() => {
  // 屋根に展望窓が乗る赤いレトロな車掌車　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function wood(x, y) {
    const w = y * 0.42 + noise(x * 0.06, y * 0.16) * 3.2;
    return (w - Math.floor(w) < 0.17 ? -0.17 : 0) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.14;
  }
  function woodV(x, y) { return wood(y, x); }
  function speck(x, y) {
    const h = hash(x, y);
    return (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (h > 0.94 ? 0.13 : h < 0.06 ? -0.13 : 0);
  }
  function brush(x, y) { return (noise(x * 0.07, y * 0.9) - 0.5) * 0.16; }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    const fn = typeof f === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      px(i, j, fn ? f(i, j, (i - x0 + 0.5) / (x1 - x0) * 2 - 1, (j - y0 + 0.5) / (y1 - y0) * 2 - 1) : f);
    }
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, c);
    }
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = 0.98 - Math.abs(u - 0.3) * 1.25;
      if (u > 0.86) l += 0.2;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  function cloud(list, hi, mid, edge) {
    part(() => {
      for (const q of list) if (q[2] >= 1) ell(q[0], q[1], q[2], q[2], mid);
      for (const q of list) if (q[2] >= 2) ell(q[0] - 1, q[1] - 1, q[2] - 1.5, q[2] - 1.5, hi);
    }, edge);
  }
  const RED = R("3c0a1c 661020 901a22 bc2a26 e04832 f87850 ffb088");
  const ROOF = R("1c0c1c 341424 521e2a 743034 9c4a44");
  const CREAM = R("8c5c30 c08c48 e8bc6c ffe4a4 fff8dc");
  const GLASS = R("c86c1c f0a028 ffc848 ffe890 fff8d0");
  const IRON = R("16121e 2a2636 45425a 68667e 9694aa cccadc");
  const WOOD = R("3c1c14 603020 884a28 ac6a34 d09450");
  const EDGE = C("#24101c");
  function pane(x, y, w, h) {
    part(() => {
      rect(x - 3, y - 3, w + 6, h + 6, lin(CREAM, x - 3, y - 3, x + w, y + h + 8));
      rect(x, y, w, h, lin(GLASS, x + w, y + h, x, y - 4));
      rect(x + w / 2 - 1, y, 2, h, C("#c08c48"));
      rect(x, y + h / 2 - 1, w, 2, C("#c08c48"));
      line(x + 2, y + 6, x + 6, y + 2, C("#ffffff"));
      rect(x - 4, y + h + 3, w + 8, 2, C("#8c5c30"));
    }, EDGE);
  }
  const body = layer(() => {
    part(() => {
      rect(72, 30, 20, 4, lin(ROOF, 70, 28, 70, 40));
      rect(60, 36, 46, 30, (x, y) => tone(RED, 0.55 - (y - 36) / 90 + ((x - 60) % 7 === 0 ? -0.2 : 0), x, y));
    }, EDGE);
    for (const x of [65, 79, 93]) pane(x, 44, 8, 10);
    part(() => poly([[55, 39], [60, 32], [70, 29], [96, 29], [106, 32], [111, 39]], lin(ROOF, 62, 28, 80, 44, speck)), EDGE);
    part(() => rect(56, 39, 54, 3, lin(CREAM, 56, 36, 100, 46)), EDGE);
    part(() => {
      rect(25, 68, 114, 46, (x, y) => {
        const k = (x - 25) % 8;
        return tone(RED, 0.64 - (y - 68) / 100 + (k === 0 ? -0.3 : k === 1 ? 0.14 : 0) + wood(y, x) * 0.6 - (x > 126 ? 0.12 : 0), x, y);
      });
      rect(25, 96, 114, 3, lin(CREAM, 20, 92, 60, 108));
      rect(25, 109, 114, 5, lin(RED, 20, 100, 30, 118));
    }, EDGE);
    for (const x of [38, 72, 112]) pane(x, 75, 14, 15);
    for (const x of [29, 63, 97, 133]) for (const y of [72, 104]) { ell(x, y, 1.2, 1.2, C("#3c0a1c")); px(x - 1, y - 1, C("#ffb088")); }
    part(() => {
      rect(91, 72, 14, 42, lin(RED, 88, 70, 112, 118, wood));
      rect(93, 76, 10, 14, lin(GLASS, 103, 92, 93, 72));
      ell(101, 98, 2, 2, ball(CREAM));
    }, EDGE);
    part(() => poly([[19, 70], [24, 62], [36, 58], [128, 58], [140, 62], [145, 70]], (x, y) => tone(ROOF, 0.82 - (y - 58) / 16 + speck(x, y) + ((x - 19) % 16 === 0 ? -0.25 : 0), x, y)), EDGE);
    part(() => rect(21, 68, 122, 4, lin(CREAM, 40, 64, 130, 78)), EDGE);
    part(() => {
      rect(119, 33, 7, 27, cyl(IRON, 119, 126));
      rect(117, 29, 11, 6, cyl(IRON, 117, 128));
      rect(117, 50, 11, 3, cyl(IRON, 117, 128));
    }, EDGE);
    for (const [a, b] of [[11, 25], [139, 153]]) {
      part(() => {
        rect(a + 1, 82, 2, 32, cyl(IRON, a, a + 4));
        rect(b - 4, 82, 2, 32, cyl(IRON, b - 5, b - 1));
        rect(a, 81, b - a, 3, lin(CREAM, a, 78, a, 88));
        rect(a + 2, 96, b - a - 4, 2, C("#9694aa"));
      }, EDGE);
      part(() => rect(a, 113, b - a, 5, lin(WOOD, a, 110, a, 120, wood)), EDGE);
    }
    part(() => {
      rect(20, 115, 124, 8, lin(IRON, 40, 112, 46, 126));
      for (let x = 26; x < 140; x += 12) rect(x, 118, 2, 2, C("#cccadc"));
    }, EDGE);
  });
  function wheel(x, a) {
    part(() => {
      ell(x, 131, 12, 12, ball(IRON));
      ell(x, 131, 9, 9, C("#16121e"));
      ell(x, 131, 8, 8, ball(RED));
      for (let k = 0; k < 4; k++) {
        const t = a + k * TAU / 4;
        line(x, 131, x + Math.cos(t) * 8, 131 + Math.sin(t) * 8, C("#cccadc"), 2);
      }
      ell(x, 131, 3.5, 3.5, ball(IRON));
      px(Math.round(x + Math.cos(a + 0.7) * 10), Math.round(131 + Math.sin(a + 0.7) * 10), C("#ffffff"));
    }, EDGE);
  }
  function scene(f, p) {
    part(() => {
      for (let x = 14; x < 148; x += 13) rect(x, 147, 8, 6, lin(WOOD, x, 145, x + 6, 156, woodV));
    }, EDGE);
    part(() => rect(10, 143, 144, 4, lin(IRON, 10, 141, 10, 149, brush)), EDGE);
    const dy = f % 12 < 6 ? 0 : 1;
    stamp(body, 0, dy);
    part(() => { rect(30, 123, 40, 5, lin(IRON, 30, 120, 30, 132)); rect(94, 123, 40, 5, lin(IRON, 94, 120, 94, 132)); }, EDGE);
    for (const x of [38, 63, 101, 126]) wheel(x, f / 48 * TAU * 3);
    const puffs = [];
    for (let k = 0; k < 3; k++) {
      const t = ((f / 24 + k / 3) % 1);
      const x = 122.5 + t * 20 + Math.sin(t * 7) * 2, y = 25 - t * 8;
      const r = t < 0.15 ? 3 : 6.5 * Math.sin(Math.PI * (t * 0.75 + 0.2));
      puffs.push([x, y, r], [x + r * 0.7, y + 1, r * 0.65]);
    }
    for (let k = 0; k < puffs.length; k += 2) cloud(puffs.slice(k, k + 2), C("#ffffff"), C("#d4d8ee"), C("#7c78a0"));
    spark(44, 80, 6 * blinkAt(f, 6, 12));
    spark(133, 66, 5 * blinkAt(f, 30, 12));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_rail_caboose_red_hi;
},
function(){
const bld_dutch_drawbridge_white_hi = (() => {
  // 白い木枠の跳ね上げ腕が優美な運河の跳ね橋　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function wood(x, y) {
    const w = y * 0.42 + noise(x * 0.06, y * 0.16) * 3.2;
    return (w - Math.floor(w) < 0.17 ? -0.17 : 0) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.14;
  }
  function woodV(x, y) { return wood(y, x); }
  function speck(x, y) {
    const h = hash(x, y);
    return (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (h > 0.94 ? 0.13 : h < 0.06 ? -0.13 : 0);
  }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    const fn = typeof f === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      px(i, j, fn ? f(i, j, (i - x0 + 0.5) / (x1 - x0) * 2 - 1, (j - y0 + 0.5) / (y1 - y0) * 2 - 1) : f);
    }
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, f) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, fn = typeof f === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        px(x, y, fn ? f(x, y, ex / w, ey / w) : f);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, c);
    }
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = 0.98 - Math.abs(u - 0.3) * 1.25;
      if (u > 0.86) l += 0.2;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const WHITE = R("646a94 8e96ba b8c0da dce2f0 f4f6fc ffffff");
  const BRICK = R("4a1c20 743028 a04834 c46844 e09060");
  const STONE = R("4c4860 706c84 9894a8 c0bccc e4e2ec");
  const WATER = R("10307a 1850a4 2478c8 38a0e0 68c8f0 b4ecff");
  const DECK = R("4c2818 74441e a0682c c89044 e8bc6c");
  const IRON = R("1c1a2c 3a384c 605e74 94929e");
  const EDGE = C("#201430");
  const banks = layer(() => {
    for (const [a, b] of [[11, 40], [124, 153]]) {
      part(() => {
        rect(a, 104, b - a, 38, (x, y) => {
          const row = (y - 104) / 6 | 0, k = (x + (row & 1) * 6) % 12;
          if ((y - 104) % 6 === 0 || k === 0) return C("#d8b490");
          return tone(BRICK, 0.55 + (hash((x + (row & 1) * 6) / 12, row) - 0.5) * 0.5 - (y - 104) / 130 + speck(x, y) * 0.5 - (a > 80 ? 0 : 0.04), x, y);
        });
      }, EDGE);
      part(() => {
        rect(a - 1, 99, b - a + 2, 7, lin(STONE, a, 96, a + 8, 112, speck));
        for (let x = a + 8; x < b; x += 10) rect(x, 99, 1, 7, C("#706c84"));
      }, EDGE);
    }
  });
  function post(x, top, bottom) {
    part(() => {
      rect(x, top, 9, bottom - top, cyl(WHITE, x, x + 9, woodV));
      rect(x - 2, top - 4, 13, 5, cyl(WHITE, x - 2, x + 11));
      rect(x - 2, bottom - 7, 13, 7, cyl(WHITE, x - 2, x + 11));
      for (let y = top + 14; y < bottom - 10; y += 18) { ell(x + 4, y, 1.3, 1.3, C("#3a384c")); px(x + 3, y - 1, C("#c0bccc")); }
    }, EDGE);
  }
  function bar(x0, y0, x1, y1, w, ramp) {
    part(() => cap(x0, y0, x1, y1, w, w, ball(ramp, wood)), EDGE);
  }
  function scene(f, p) {
    const a = 0.19 * (0.5 - 0.5 * Math.cos(p));
    const ca = Math.cos(a), sa = Math.sin(a);
    part(() => {
      rect(30, 122, 108, 28, (x, y) => {
        const w = Math.sin(x * 0.17 + y * 0.9 + Math.sin(y * 0.4) * 2 - p * 2) + noise(x * 0.12, y * 0.3) - 0.5;
        let v = 0.62 - (y - 122) / 46 + (w > 0.9 ? 0.34 : w < -0.9 ? -0.16 : 0);
        if (Math.abs(x - 60) < 6 && ((y + (f >> 2)) & 3) < 2) v += 0.24;
        return tone(WATER, v, x, y);
      });
    }, EDGE);
    // 奥の門柱と天秤腕
    const fx = 62, top = 34;
    post(fx + 8, top - 4, 100);
    bar(fx + 12 - 44 * ca, top - 4 + 44 * sa, fx + 12 + 58 * ca, top - 4 - 58 * sa, 3, WHITE);
    stamp(banks);
    // 橋桁
    const hx = 40, hy = 103, L = 82;
    const ex = hx + L * ca, ey = hy - L * sa;
    line(fx + 12 + 56 * ca, top - 3 - 56 * sa, ex + 4, ey - 8, C("#3a384c"), 2);
    part(() => {
      poly([[hx, hy - 6], [hx + 10, hy - 12], [ex + 10, ey - 12], [ex, ey - 6]], lin(DECK, hx, hy - 16, hx + 30, hy + 10, woodV));
      for (let k = 8; k < L; k += 8) line(hx + k * ca, hy - 6 - k * sa, hx + 10 + k * ca, hy - 12 - k * sa, C("#74441e"));
      poly([[hx, hy - 6], [ex, ey - 6], [ex, ey + 4], [hx, hy + 4]], (x, y) => tone(WHITE, 0.78 - (y - (hy - 6 - (x - hx) * sa / ca)) / 18, x, y));
    }, EDGE);
    for (let k = 6; k < L; k += 14) { ell(hx + k * ca, hy - 1 - k * sa, 1.4, 1.4, C("#3a384c")); }
    // 欄干
    part(() => {
      for (let k = 4; k <= L - 6; k += 12) rect(hx + k * ca, hy - 20 - k * sa, 3, 14, cyl(WHITE, hx + k * ca, hx + k * ca + 3));
      line(hx + 4, hy - 20 - 4 * sa, hx + (L - 4) * ca, hy - 20 - (L - 4) * sa, C("#f4f6fc"), 3);
    }, EDGE);
    // 手前の門柱・横木・天秤腕
    const tipX = fx - 6 + 62 * ca, tipY = top + 6 - 62 * sa;
    const tailX = fx - 6 - 42 * ca, tailY = top + 6 + 42 * sa;
    post(fx - 12, top + 8, 112);
    bar(fx - 8, top + 24, fx + 12, top + 12, 2.5, WHITE);
    bar(tailX, tailY, tipX, tipY, 4.5, WHITE);
    for (const k of [-36, -16, 16, 40]) {
      ell(fx - 6 + k * ca, top + 6 - k * sa, 1.5, 1.5, C("#3a384c"));
    }
    part(() => {
      rect(tailX - 6, tailY - 2, 14, 20, lin(IRON, tailX - 6, tailY - 6, tailX + 10, tailY + 22, speck));
      rect(tailX - 6, tailY + 4, 14, 2, C("#94929e"));
    }, EDGE);
    part(() => { ell(fx - 7, top + 8, 4, 4, ball(IRON)); px(fx - 8, top + 7, C("#ffffff")); }, EDGE);
    for (let k = 0; k <= 1; k += 0.07) {
      const x = tipX - 2 + (ex - 3 - tipX + 2) * k, y = tipY + 4 + (ey - 6 - tipY - 4) * k;
      part(() => ell(x, y, 1.2, 2, C("#94929e")), EDGE);
    }
    for (let k = 0; k < 3; k++) {
      const x = 50 + k * 30 + (f % 24) / 4, y = 134 + k * 5;
      line(x, y, x + 8, y, C("#b4ecff"));
    }
    spark(tailX + 40 * ca, tailY - 40 * sa - 3, 5 * blinkAt(f, 20, 12));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_dutch_drawbridge_white_hi;
},
function(){
const eq_hourglass_crystal_staff_hi = (() => {
  // 先端の砂時計が反転する時空導師の銀杖　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function brush(x, y) { return (noise(x * 0.07, y * 0.9) - 0.5) * 0.16; }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    const fn = typeof f === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      px(i, j, fn ? f(i, j, (i - x0 + 0.5) / (x1 - x0) * 2 - 1, (j - y0 + 0.5) / (y1 - y0) * 2 - 1) : f);
    }
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, f) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, fn = typeof f === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        px(x, y, fn ? f(x, y, ex / w, ey / w) : f);
      }
    }
  }
  function smooth(p) {
    const out2 = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out2.push(p[p.length - 1]);
    return out2;
  }
  function tube(p, r0, r1, f) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cyl(r, x0, x1, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = 0.98 - Math.abs(u - 0.3) * 1.25;
      if (u > 0.86) l += 0.2;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const SILVER = R("262444 444668 6c7494 9ca8c4 ccd8ec ffffff");
  const GEM = R("141460 2030a0 2c5cd8 48a0f4 90dcff e8fcff");
  const GLASS = R("4c74b4 78a8dc a4d0f4 d0ecff f4fcff");
  const SAND = R("1c2cb0 2858e0 3c90ff 70ccff c8f4ff");
  const WRAP = R("1c1438 34245c 503c84 7058ac");
  const EDGE = C("#1c1434");
  const CY = 50;
  const staff = layer(() => {
    part(() => {
      rect(78, 86, 9, 56, (x, y) => {
        const s = (y + (x - 78) * 1.4) % 13;
        if (s >= 0 && s < 3) return tone(SILVER, s < 1 ? 0.95 : 0.55 - (x - 78) / 30, x, y);
        return tone(SILVER, 0.7 - Math.abs(x - 80) / 9 + brush(y, x), x, y);
      });
    }, EDGE);
    part(() => {
      rect(77, 104, 11, 20, (x, y) => tone(WRAP, 0.85 - Math.abs(x - 80) / 10 + (((x + y) % 5 === 0) ? -0.3 : 0), x, y));
      rect(76, 101, 13, 4, cyl(SILVER, 76, 89));
      rect(76, 123, 13, 4, cyl(SILVER, 76, 89));
    }, EDGE);
    part(() => {
      poly([[76, 140], [89, 140], [86, 146], [82, 151], [79, 146]], cyl(SILVER, 75, 89));
      ell(82, 140, 6, 5, ball(GEM));
      px(80, 138, C("#ffffff"));
    }, EDGE);
    // 頂部の受け台と翼飾り
    for (const s of [-1, 1]) {
      part(() => {
        tube(smooth([[82 + s * 4, 90], [82 + s * 24, 88], [82 + s * 40, 74], [82 + s * 45, 58]]), 4.5, 1, ball(SILVER));
        tube(smooth([[82 + s * 22, 87], [82 + s * 34, 88], [82 + s * 44, 82]]), 2.5, 1, ball(SILVER));
      }, EDGE);
    }
    part(() => {
      for (let y = 8; y < 94; y++) for (let x = 40; x < 125; x++) {
        const dx = x - 82, dy = y - CY, r = Math.sqrt(dx * dx + dy * dy), q = (r - 34) / 8;
        if (q < -0.5 || q > 0.5) continue;
        let v = 0.55 - (dx + dy) / (r * 1.42) * (q > 0 ? 0.35 : -0.25) - Math.abs(q) * 0.25;
        const a = Math.atan2(dy, dx) / TAU * 24;
        if (Math.abs(q) < 0.22 && a - Math.floor(a) < 0.16) v -= 0.28;
        px(x, y, tone(SILVER, v, x, y));
      }
    }, EDGE);
    part(() => { poly([[74, 80], [90, 80], [88, 92], [82, 96], [76, 92]], cyl(SILVER, 74, 90)); ell(82, 87, 3.5, 3.5, ball(GEM)); }, EDGE);
  });
  function hourglass(f) {
    const turn = f < 36 ? 0 : (f - 36) / 12;
    const ang = Math.PI * turn * turn * (3 - 2 * turn);
    const s = Math.min(1, f / 36), ca = Math.cos(ang), sa = Math.sin(ang);
    const hTop = 18 * Math.sqrt(1 - s), hLow = 18 * Math.sqrt(s), slide = 3 * turn;
    part(() => {
      for (let y = CY - 28; y <= CY + 28; y++) for (let x = 54; x <= 110; x++) {
        const dx = x - 82, dy = y - CY, lx = dx * ca + dy * sa, ly = dy * ca - dx * sa, ay = Math.abs(ly), ax = Math.abs(lx);
        if (ay > 26) continue;
        if (ay > 21) {
          if (ax < 17) px(x, y, tone(SILVER, 0.78 - (lx + 6) / 34 - (ay > 24 ? 0.25 : 0), x, y));
          continue;
        }
        const hw = 2.5 + 11.5 * Math.pow(Math.sin(Math.min(1, ay / 17) * Math.PI / 2), 1.3) - (ay > 17 ? (ay - 17) * 0.5 : 0);
        if (ax > hw) continue;
        let col;
        const low = ly > 0 && ly > 21 - hLow - slide * (21 - hLow > 3 ? 1 : 0) + ax * 0.25 && ly < 21 - slide;
        const up = ly < 0 && ly > -hTop - (s < 1 ? ax * 0.18 : 0);
        if (ax > hw - 1.6) col = tone(GLASS, lx < 0 ? 0.95 : 0.25, x, y);
        else if (up || low) col = tone(SAND, 0.55 - lx / 30 + (hash(x, y + (f % 6)) - 0.5) * 0.6, x, y);
        else col = tone(GLASS, 0.72 - (lx + 5) / 40 + (lx > -hw + 2.5 && lx < -hw + 5 ? 0.4 : 0), x, y);
        px(x, y, col);
      }
      if (f < 36) for (let y = CY; y < CY + 21 - hLow; y++) px(82, y, (y + f * 2) % 5 < 3 ? C("#70ccff") : C("#c8f4ff"));
    }, EDGE);
  }
  function scene(f, p) {
    stamp(staff);
    hourglass(f);
    for (const [a, k] of [[Math.PI, 0], [0, 1], [-Math.PI / 2, 2]]) {
      const x = 82 + Math.cos(a) * 34, y = CY + Math.sin(a) * 34;
      part(() => { ell(x, y, 5.5, 5.5, ball(SILVER)); ell(x, y, 3.5, 3.5, ball(GEM)); px(Math.round(x - 1), Math.round(y - 2), C("#ffffff")); }, EDGE);
      spark(x + 2, y - 1, 5 * blinkAt(f, k * 16, 10));
    }
    for (let k = 0; k < 6; k++) {
      const t = (f / 24 + k / 6) % 1;
      const x = 82 + Math.sin(k * 2.4) * 40 + Math.sin(t * TAU) * 2, y = 68 + t * 46;
      if (t < 0.8 && Math.abs(x - 82) > 12) part(() => { px(Math.round(x), Math.round(y), C("#90dcff")); px(Math.round(x), Math.round(y) - 1, C("#e8fcff")); }, C("#2c5cd8"));
    }
    spark(57, 25, 4 * blinkAt(f, 24, 12));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return eq_hourglass_crystal_staff_hi;
},
function(){
const nat_corkscrew_rush_plant_hi = (() => {
  // 緑の茎がくるくる螺旋に巻くラセンイ草　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function speck(x, y) {
    const h = hash(x, y);
    return (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (h > 0.94 ? 0.13 : h < 0.06 ? -0.13 : 0);
  }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, f) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, fn = typeof f === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        px(x, y, fn ? f(x, y, ex / w, ey / w) : f);
      }
    }
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const LEAF = R("0c3c28 14602c 208c30 3cb834 74dc44 b8f468 ecffb0");
  const BACK = R("08282c 0c4030 145c30 207c34 40a040");
  const SOIL = R("241018 3c1c1c 5c3020 7c4828 a06c3c");
  const SEED = R("3c1810 70341c a45824 d48838 f4bc60");
  const STONE = R("44405c 68647c 928ea4 bcb8c8 e4e2ec");
  const EDGE = C("#0c2018");
  const ground = layer(() => {
    part(() => {
      ell(82, 139, 58, 14, ball(SOIL, speck));
      for (let k = 0; k < 90; k++) {
        const x = 30 + hash(k, 1) * 104, y = 130 + hash(k, 2) * 18;
        if (Math.pow((x - 82) / 55, 2) + Math.pow((y - 139) / 12, 2) < 1) { px(x | 0, y | 0, C(k % 3 ? "#a06c3c" : "#241018")); px((x | 0) + 1, y | 0, C("#7c4828")); }
      }
    }, EDGE);
    part(() => {
      for (let k = 0; k < 22; k++) ell(40 + k * 4 + hash(k, 5) * 3, 132 + Math.sin(k * 0.8) * 2 + hash(5, k) * 2, 4.5, 2.6, ball(BACK, speck));
    }, EDGE);
    for (const [x, y, rx, ry] of [[36, 144, 10, 7], [128, 143, 12, 8], [116, 149, 6, 4], [52, 149, 5, 3.5]]) {
      part(() => ell(x, y, rx, ry, ball(STONE, speck)), EDGE);
    }
  });
  // 立体らせん：奥側を暗く描いてから手前側を重ねる
  function stem(base, height, turns, amp, lean, phase, p, head) {
    const pts = [], n = 90;
    const bounce = 1 + 0.035 * Math.sin(p * 2 + phase);
    for (let i = 0; i <= n; i++) {
      const s = i / n, th = s * turns * TAU + phase, A = amp * Math.min(1, s * 3.5);
      const sway = 6 * Math.sin(p + phase * 0.5) * s * s;
      pts.push([base + lean * s + Math.cos(th) * A + sway, 134 - s * height * bounce + Math.sin(th) * A * 0.42, Math.sin(th), s]);
    }
    for (const front of [false, true]) {
      let i = 0;
      while (i < n) {
        const seg = [];
        while (i <= n && (pts[i][2] >= -0.15) === front) seg.push(pts[i++]);
        if (i <= n && seg.length) seg.push(pts[i]);
        if (seg.length > 1) {
          part(() => {
            for (let k = 0; k < seg.length - 1; k++) {
              const r = 3.7 - 2 * seg[k][3];
              cap(seg[k][0], seg[k][1], seg[k + 1][0], seg[k + 1][1], r, r, ball(front ? LEAF : BACK));
            }
          }, EDGE);
        }
        if (!seg.length) i++;
      }
    }
    const tip = pts[n];
    if (head) part(() => ell(tip[0] + 1, tip[1] - 5, 3.6, 7, ball(SEED, speck), 0.25), EDGE);
    else part(() => cap(tip[0], tip[1], tip[0] + 2, tip[1] - 7, 1.8, 0.5, ball(LEAF)), EDGE);
  }
  function scene(f, p) {
    stamp(ground);
    stem(60, 100, 4, 9, -20, 2.2, p, false);
    stem(102, 94, 3.6, 9, 20, 4.4, p, false);
    stem(82, 105, 4.5, 10, 2, 0.3, p, true);
    stem(70, 76, 3, 9.5, -30, 5.2, p, true);
    stem(94, 70, 2.8, 9.5, 31, 1.3, p, true);
    stem(80, 52, 2.2, 8, -6, 3.4, p, false);
    part(() => { for (let k = 0; k < 9; k++) ell(52 + k * 7.5, 137 + (k % 3), 4, 2.4, ball(LEAF, speck)); }, EDGE);
    spark(44, 66 + Math.sin(p) * 3, 4 * blinkAt(f, 10, 14));
    spark(124, 52, 4 * blinkAt(f, 32, 14));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nat_corkscrew_rush_plant_hi;
},
function(){
const mon_bottle_ship_mimic_hi = (() => {
  // ガラス瓶の中から触手を伸ばす小瓶海魔　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function wood(x, y) {
    const w = y * 0.42 + noise(x * 0.06, y * 0.16) * 3.2;
    return (w - Math.floor(w) < 0.17 ? -0.17 : 0) + (noise(x * 0.18, y * 0.9) - 0.5) * 0.14;
  }
  function woodV(x, y) { return wood(y, x); }
  function speck(x, y) {
    const h = hash(x, y);
    return (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (h > 0.94 ? 0.13 : h < 0.06 ? -0.13 : 0);
  }
  function weave(x, y) {
    return (((x + (y >> 1 & 1) * 2) & 3) === 0 ? -0.13 : (y & 3) === 0 ? -0.08 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.12;
  }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    const fn = typeof f === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      px(i, j, fn ? f(i, j, (i - x0 + 0.5) / (x1 - x0) * 2 - 1, (j - y0 + 0.5) / (y1 - y0) * 2 - 1) : f);
    }
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, f) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, fn = typeof f === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        px(x, y, fn ? f(x, y, ex / w, ey / w) : f);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function smooth(p) {
    const out2 = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out2.push(p[p.length - 1]);
    return out2;
  }
  function tube(p, r0, r1, f) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = 0.98 - Math.abs(u - 0.3) * 1.25;
      if (u > 0.86) l += 0.2;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const SKIN = R("34105c 541c84 7830ac a04cd0 c478e8 e8b0fc");
  const SUCK = R("8c4c9c c884c8 f4b8e4 ffe0f4");
  const AIR = R("78b4dc 98d0ec b8e4f8 d8f4ff f4fdff");
  const SEA = R("103c7c 18609c 2488bc 44b4d4 84dcec");
  const EYE = R("a45808 e09808 ffc814 ffe848 fff8a0");
  const CORK = R("5c3418 8c5828 bc8440 e4b064 fcd894");
  const WOOD = R("2c1418 4c2420 70382a 985434 c07c44");
  const SAIL = R("a88c70 d8c4a0 f4e8c8 fffaf0");
  const EDGE = C("#1c1038"), GEDGE = C("#1c3464");
  const inside = (x, y) => {
    const nx = Math.abs(x - 66) / 52, ny = Math.abs(y - 82) / 40;
    return (Math.pow(nx, 3.2) + Math.pow(ny, 2.6) <= 1) || (x > 100 && x < 134 && Math.abs(y - 82) < 12 + Math.max(0, 114 - x) * 1.3);
  };
  const stand = layer(() => {
    part(() => {
      rect(30, 134, 78, 10, lin(WOOD, 30, 130, 44, 148, wood));
      rect(24, 144, 90, 7, lin(WOOD, 24, 142, 40, 154, wood));
    }, EDGE);
    for (const x of [34, 90]) part(() => poly([[x, 122], [x + 6, 116], [x + 8, 126], [x + 14, 124], [x + 16, 135], [x - 2, 135]], lin(WOOD, x, 116, x + 14, 138, woodV)), EDGE);
  });
  function scene(f, p) {
    stamp(stand);
    const level = x => 100 + Math.sin(x * 0.11 - p * 2) * 2.4;
    part(() => {
      for (let y = 40; y < 126; y++) for (let x = 12; x < 136; x++) {
        if (!inside(x, y)) continue;
        const w = level(x);
        if (y > w) px(x, y, tone(SEA, 0.85 - (y - w) / 30 + (y - w < 2 ? 0.3 : 0), x, y));
        else px(x, y, tone(AIR, 0.75 - (x + y - 110) / 190, x, y));
      }
    }, GEDGE);
    const bob = Math.round(Math.sin(p) * 2);
    // 帆船の残骸
    part(() => {
      rect(32, 58 + bob, 3, 46, cyl(WOOD, 32, 35));
      poly([[35, 60 + bob], [50, 70 + bob], [48, 80 + bob], [35, 82 + bob]], lin(SAIL, 34, 58, 52, 84, weave));
      poly([[31, 66 + bob], [20, 82 + bob], [31, 82 + bob]], lin(SAIL, 20, 66, 34, 86, weave));
      poly([[35, 52 + bob], [46, 55 + bob], [35, 59 + bob]], C("#e03c48"));
      poly([[18, 100 + bob], [52, 100 + bob], [46, 110 + bob], [24, 110 + bob]], lin(WOOD, 20, 98, 30, 114, wood));
    }, EDGE);
    // 触手（奥）
    const w1 = Math.sin(p * 2) * 4;
    part(() => tube(smooth([[62, 98], [46, 112], [30, 108], [24 + w1 * 0.4, 96], [30 + w1 * 0.4, 91]]), 7, 1.5, ball(SKIN)), EDGE);
    part(() => tube(smooth([[80, 100], [86, 115], [100, 116], [108, 106 + w1 * 0.5], [103, 101 + w1 * 0.5]]), 6.5, 1.5, ball(SKIN)), EDGE);
    // 頭と目
    const hy = 80 + bob;
    part(() => {
      ell(71, hy, 25, 24, ball(SKIN, speck));
      ell(71, hy + 16, 20, 10, ball(SKIN));
      for (const [x, y, r] of [[60, -17, 3], [76, -19, 2], [88, -9, 2.5], [53, -8, 1.8]]) ell(x, hy + y, r, r, C("#c478e8"));
    }, EDGE);
    const shut = f >= 30 && f < 33;
    for (const ex of [61, 83]) {
      if (shut) { part(() => path([[ex - 7, hy + 1], [ex, hy + 4], [ex + 7, hy + 1]], EDGE, 2), 0); continue; }
      part(() => {
        ell(ex, hy + 1, 9, 9.5, ball(EYE));
        ell(ex + 1, hy + 2, 2.8, 6, C("#24081c"));
        rect(ex - 5, hy - 5, 4, 3, C("#ffffff"));
        px(ex + 4, hy + 6, C("#fff8a0"));
      }, EDGE);
    }
    part(() => path([[68, hy + 14], [72, hy + 16], [76, hy + 14]], C("#34105c"), 2), 0);
    // 瓶口から伸びる触手
    const reach = Math.sin(p) * 3;
    const arm = smooth([[86, 94], [102, 90], [118, 82 + w1 * 0.5], [132, 80], [141 + reach, 66 - w1], [136 + reach, 54 - w1], [129 + reach, 57 - w1]]);
    part(() => tube(arm, 7, 1.8, ball(SKIN)), EDGE);
    for (let i = 4; i < arm.length - 6; i += 4) ell(arm[i][0] + 1, arm[i][1] + 3.5 - i * 0.05, 2 - i * 0.025, 1.6 - i * 0.02, ball(SUCK));
    // 硝子の縁と反射
    part(() => {
      for (let y = 40; y < 126; y++) for (let x = 12; x < 134; x++) {
        if (!inside(x, y)) continue;
        if (!inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y - 2) || !inside(x, y + 2)) {
          if (x >= 132) continue;
          px(x, y, C(y < 78 ? "#e8fcff" : "#68b4e0"));
        }
      }
      path(smooth([[22, 74], [28, 56], [46, 47], [68, 46]]), C("#ffffff"), 3);
      path([[78, 46], [86, 47]], C("#ffffff"), 3);
      path(smooth([[30, 112], [48, 117], [70, 118]]), C("#b8e4f8"), 2);
      path([[118, 73], [128, 73]], C("#ffffff"), 2);
    }, 0);
    part(() => rect(129, 66, 7, 33, (x, y) => tone(AIR, 0.95 - (y - 66) / 40 - (x > 133 ? 0.2 : 0), x, y)), GEDGE);
    // コルク栓
    const pop = Math.round(blinkAt(f, 14, 14) * 5);
    part(() => {
      poly([[138 + pop, 89], [149 + pop, 86], [152 + pop, 107], [140 + pop, 109]], lin(CORK, 138, 86, 156, 108, speck));
      ell(150 + pop, 96.5, 3, 10.5, lin(CORK, 148, 84, 156, 112), -0.12);
    }, EDGE);
    for (let k = 0; k < 4; k++) {
      const t = (f / 24 + k / 4) % 1, x = [46, 96, 104, 52][k] + Math.sin(t * 9) * 1.5, y = 118 - t * 56;
      part(() => { ell(x, y, 1.8 + k % 2, 1.8 + k % 2, C("#b8e4f8")); px(Math.round(x - 1), Math.round(y - 1), C("#ffffff")); }, C("#2488bc"));
    }
    spark(32, 55, 6 * blinkAt(f, 2, 12));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_bottle_ship_mimic_hi;
},
function(){
const char_windmill_miller_hi = (() => {
  // 白い粉まみれのエプロンで麦袋を担ぐ粉ひき職人　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function speck(x, y) {
    const h = hash(x, y);
    return (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (h > 0.94 ? 0.13 : h < 0.06 ? -0.13 : 0);
  }
  function weave(x, y) {
    return (((x + (y >> 1 & 1) * 2) & 3) === 0 ? -0.13 : (y & 3) === 0 ? -0.08 : 0.02) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.12;
  }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    const fn = typeof f === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      px(i, j, fn ? f(i, j, (i - x0 + 0.5) / (x1 - x0) * 2 - 1, (j - y0 + 0.5) / (y1 - y0) * 2 - 1) : f);
    }
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, f) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, fn = typeof f === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        px(x, y, fn ? f(x, y, ex / w, ey / w) : f);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function smooth(p) {
    const out2 = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out2.push(p[p.length - 1]);
    return out2;
  }
  function tube(p, r0, r1, f) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = 0.98 - Math.abs(u - 0.3) * 1.25;
      if (u > 0.86) l += 0.2;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  function cloud(list, hi, mid, edge) {
    part(() => {
      for (const q of list) if (q[2] >= 1) ell(q[0], q[1], q[2], q[2], mid);
      for (const q of list) if (q[2] >= 2) ell(q[0] - 1, q[1] - 1, q[2] - 1.5, q[2] - 1.5, hi);
    }, edge);
  }
  const SKIN = R("a04c44 cc7458 ec9c74 ffc498 ffdcb8 ffeed8");
  const SHIRT = R("8c6c54 b89470 dcbc90 f4dcb0 fff2d4");
  const APRON = R("7c7490 a8a0b8 d0ccda ecebf2 ffffff");
  const PANTS = R("2c1a20 4a2c28 6c4430 906040");
  const BOOT = R("200e18 3c1c1c 5c2c20 84482c ac6c3c");
  const SACK = R("5c3820 845830 ac7c44 d0a45c ecc87c fce4a8");
  const HAIR = R("3c1810 682c14 98481c c46c2c");
  const CAP = R("8c7c84 b8a8a4 e0d4c4 f8f0e0 ffffff");
  const EDGE = C("#2a1420");
  const legs = layer(() => {
    for (const [x, s] of [[55, -1], [78, 1]]) {
      part(() => poly([[x, 112], [x + 15, 112], [x + 14 + s, 138], [x + 1 + s, 138]], cyl(PANTS, x - 1, x + 16, weave)), EDGE);
      part(() => {
        rect(x + s, 135, 15, 10, cyl(BOOT, x - 2, x + 17));
        ell(x + 7 + s * 4, 146, 11, 6.5, ball(BOOT));
        rect(x + s, 134, 16, 4, cyl(BOOT, x - 4, x + 14));
        line(x + s * 4, 150, x + 14 + s * 4, 150, C("#200e18"), 2);
      }, EDGE);
    }
  });
  function scene(f, p) {
    const t = (f % 48);
    const toss = t >= 10 && t < 26 ? Math.sin((t - 10) / 16 * Math.PI) : 0;
    const settle = t >= 26 && t < 34 ? Math.sin((t - 26) / 8 * Math.PI) : 0;
    const by = Math.round(Math.sin(p * 2) * 0.8 + settle * 2);
    const sy = Math.round(-toss * 9 + settle * 2) + by;
    stamp(legs);
    // 左腕と胴
    part(() => {
      tube(smooth([[57, 82 + by], [43, 92 + by], [41, 106 + by]]), 8.5, 6.5, ball(SHIRT, weave));
      rect(35, 105 + by, 13, 5, cyl(SHIRT, 35, 48));
    }, EDGE);
    part(() => { ell(41, 115 + by, 6.5, 7, ball(SKIN)); ell(46, 113 + by, 2.5, 4, ball(SKIN), -0.4); }, EDGE);
    part(() => poly([[58, 72 + by], [90, 72 + by], [100, 86 + by], [99, 118 + by], [50, 118 + by], [49, 86 + by]], lin(SHIRT, 52, 70, 104, 122, weave)), EDGE);
    part(() => {
      poly([[62, 86 + by], [88, 86 + by], [90, 97 + by], [98, 100 + by], [101, 128 + by], [76, 132 + by], [50, 128 + by], [53, 100 + by], [60, 97 + by]], (x, y) => {
        const fold = Math.sin(x * 0.23 + Math.sin(y * 0.09)) * 0.09;
        return tone(APRON, 0.82 - (x - 52) / 150 - (y - 86) / 130 + fold - (noise(x * 0.14, y * 0.14) > 0.72 ? 0.12 : 0), x, y);
      });
      line(62, 87 + by, 60, 72 + by, C("#d0ccda"), 3);
      line(88, 87 + by, 91, 73 + by, C("#a8a0b8"), 3);
      rect(53, 99 + by, 46, 3, C("#7c7490"));
      path([[63, 108 + by], [63, 121 + by], [69, 123 + by], [82, 123 + by], [88, 121 + by], [88, 108 + by]], C("#8c84a0"));
      path([[63, 108 + by], [88, 108 + by]], C("#8c84a0"), 2);
      for (let k = 0; k < 40; k++) px(56 + (hash(k, 9) * 40 | 0), (90 + hash(9, k) * 38 | 0) + by, C("#ffffff"));
    }, EDGE);
    // 頭
    const hx = 62, hy = 52 + by;
    part(() => rect(68 - 6, hy + 17, 16, 8, lin(SKIN, 60, hy + 8, 66, hy + 30)), EDGE);
    part(() => { ell(hx - 23, hy + 3, 5, 7, ball(SKIN)); }, EDGE);
    part(() => {
      ell(hx, hy, 23, 22, ball(SKIN));
      ell(hx - 13, hy + 9, 5, 3, ball(R("e47c70 f49484 ffac98")));
      ell(hx + 14, hy + 9, 4.5, 3, ball(R("e47c70 f49484 ffac98")));
    }, EDGE);
    part(() => {
      for (const [x, y, rx, ry] of [[-21, -8, 6, 10], [-15, -16, 9, 7], [0, -19, 12, 5], [16, -16, 8, 7], [22, -7, 4, 8]]) ell(hx + x, hy + y, rx, ry, ball(HAIR, speck));
    }, EDGE);
    const happy = toss > 0.2;
    for (const ex of [hx - 8, hx + 9]) {
      if (happy || (f >= 40 && f < 43)) path([[ex - 4, hy + 3], [ex - 2, hy], [ex + 1, hy], [ex + 3, hy + 3]], EDGE, 2);
      else {
        ell(ex, hy + 1, 3, 4.5, EDGE);
        rect(ex - 2, hy - 2, 2, 2, C("#ffffff"));
        px(ex + 1, hy + 3, C("#c46c2c"));
      }
      line(ex - 4, hy - 7, ex + 3, hy - 8, C("#682c14"), 2);
    }
    part(() => { ell(hx + 1, hy + 7, 4, 3, ball(SKIN)); }, C("#a04c44"));
    part(() => {
      tube(smooth([[hx, hy + 11], [hx - 7, hy + 13], [hx - 13, hy + 10]]), 3, 1, ball(HAIR));
      tube(smooth([[hx + 2, hy + 11], [hx + 9, hy + 13], [hx + 15, hy + 10]]), 3, 1, ball(HAIR));
    }, EDGE);
    poly([[hx - 4, hy + 15], [hx + 6, hy + 15], [hx + 1, hy + 19]], C("#8c2c34"));
    // ふっくら帽子
    part(() => {
      ell(hx - 8, hy - 29, 16, 11, ball(CAP));
      ell(hx + 9, hy - 28, 15, 11, ball(CAP));
      ell(hx, hy - 33, 15, 10, ball(CAP));
    }, EDGE);
    part(() => {
      rect(hx - 20, hy - 24, 41, 9, cyl(CAP, hx - 24, hx + 26));
      for (let x = hx - 14; x < hx + 20; x += 7) rect(x, hy - 23, 1, 7, C("#b8a8a4"));
    }, EDGE);
    // 小麦袋
    const sx = 112, cy = 66 + sy;
    const sq = 1 + settle * 0.07 - toss * 0.04;
    part(() => {
      ell(sx, cy + 4, 29 * sq, 27 / sq, ball(SACK, weave));
      ell(sx + 2, cy + 14, 27 * sq, 17 / sq, ball(SACK, weave));
      poly([[sx - 6, cy - 18], [sx + 18, cy - 18], [sx + 12, cy - 30], [sx + 20, cy - 40], [sx + 8, cy - 37], [sx + 2, cy - 43], [sx - 2, cy - 35], [sx - 11, cy - 37], [sx, cy - 29]], lin(SACK, sx - 10, cy - 42, sx + 20, cy - 16, weave));
    }, EDGE);
    part(() => {
      cap(sx - 2, cy - 28, sx + 14, cy - 27, 2.5, 2.5, C("#a43c30"));
      line(sx + 13, cy - 27, sx + 20, cy - 18, C("#a43c30"), 2);
      line(sx + 12, cy - 26, sx + 14, cy - 15, C("#a43c30"), 2);
    }, EDGE);
    // 麦の穂の印
    part(() => {
      line(sx + 4, cy - 5, sx + 4, cy + 18, C("#845830"), 2);
      for (let k = 0; k < 4; k++) {
        ell(sx - 1, cy - 3 + k * 6, 4, 2, C("#845830"), 0.7);
        ell(sx + 9, cy - 3 + k * 6, 4, 2, C("#845830"), -0.7);
      }
    }, 0);
    path(smooth([[sx - 25, cy - 2], [sx - 20, cy + 6], [sx - 22, cy + 16]]), C("#845830"), 1);
    path(smooth([[sx + 20, cy - 14], [sx + 17, cy - 6], [sx + 23, cy + 2]]), C("#845830"), 1);
    // 右腕（袋を支える）
    part(() => {
      tube(smooth([[91, 82 + by], [106, 100 + by], [116, 98 + sy * 0.5]]), 8.5, 6, ball(SHIRT, weave));
    }, EDGE);
    part(() => {
      cap(114, 96 + sy * 0.7, 116, 92 + sy * 0.7, 6, 6, ball(SKIN));
      for (let k = 0; k < 3; k++) cap(113 + k * 5, 92 + sy * 0.7, 114 + k * 5, 85 + sy * 0.8, 2.4, 2.2, ball(SKIN));
    }, EDGE);
    // 舞う小麦粉
    if (t >= 26 && t < 46) {
      const k = (t - 26) / 20;
      for (let i = 0; i < 7; i++) {
        const a = -2.9 + i * 0.47, q = 30 + k * 16 + (i % 3) * 3;
        const x = 112 + Math.cos(a) * q * 1.05, y = 60 + Math.sin(a) * q + k * k * 14;
        const r = (i % 2 ? 4.5 : 3) * Math.sin(Math.PI * (0.2 + k * 0.8));
        if (r >= 1) cloud([[x, y, r], [x + r, y + 1, r * 0.6]], C("#ffffff"), C("#e4e0ee"), C("#9c90b0"));
      }
    }
    spark(135, 28, 5 * blinkAt(f, 16, 12));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_windmill_miller_hi;
},
function(){
const tool_metal_rivet_gun_hi = (() => {
  // 金属板をカシメ留めする黄色いハンドリベッター　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function speck(x, y) {
    const h = hash(x, y);
    return (noise(x * 0.3, y * 0.3) - 0.5) * 0.14 + (h > 0.94 ? 0.13 : h < 0.06 ? -0.13 : 0);
  }
  function brush(x, y) { return (noise(x * 0.07, y * 0.9) - 0.5) * 0.16; }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, f) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    const fn = typeof f === "function";
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      px(i, j, fn ? f(i, j, (i - x0 + 0.5) / (x1 - x0) * 2 - 1, (j - y0 + 0.5) / (y1 - y0) * 2 - 1) : f);
    }
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, f) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, fn = typeof f === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        px(x, y, fn ? f(x, y, ex / w, ey / w) : f);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function smooth(p) {
    const out2 = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out2.push(p[p.length - 1]);
    return out2;
  }
  function tube(p, r0, r1, f) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, f);
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function lin(r, x0, y0, x1, y1, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y);
  }
  function cyl(r, x0, x1, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = 0.98 - Math.abs(u - 0.3) * 1.25;
      if (u > 0.86) l += 0.2;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function layer(draw) {
    const prev = T, buf = new Uint32Array(N * N);
    T = buf; draw(); T = prev;
    const idx = [], col = [];
    for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  function stamp(L, dx, dy) {
    const idx = L.idx, col = L.col;
    if (!dx && !dy) { for (let i = 0; i < idx.length; i++) T[idx[i]] = col[i]; return; }
    for (let i = 0; i < idx.length; i++) px(idx[i] % N + (dx || 0), (idx[i] / N | 0) + (dy || 0), col[i]);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const YEL = R("6c3408 a05c04 d89004 fcbc10 ffdc3c fff088 fffbd4");
  const BLK = R("0e0c16 1c1a28 2e2c3e 46465c 68687e 9896ac");
  const STEEL = R("343654 545a78 7c86a0 aab6cc d8e2f0 ffffff");
  const EDGE = C("#1c1024");
  const head = layer(() => {
    part(() => {
      rect(80, 9, 5, 16, cyl(STEEL, 80, 85));
      ell(82, 10, 3, 2.5, ball(STEEL));
    }, EDGE);
    part(() => { ell(82.5, 25, 10, 4.5, ball(STEEL)); rect(78, 26, 10, 5, cyl(STEEL, 78, 88)); }, EDGE);
    part(() => {
      poly([[73, 31], [92, 31], [95, 39], [70, 39]], cyl(STEEL, 70, 95, brush));
      rect(74, 39, 17, 8, cyl(STEEL, 74, 91));
      for (let y = 41; y < 47; y += 2) line(74, y, 90, y, C("#545a78"));
    }, EDGE);
    part(() => {
      poly([[70, 47], [95, 47], [103, 57], [101, 82], [94, 94], [71, 94], [64, 82], [62, 57]], (x, y) => {
        let v = 0.86 - Math.abs(x - 74) / 40 - (y - 47) / 150 + speck(x, y) * 0.5;
        if (x > 98) v += 0.18;
        return tone(BLK, v, x, y);
      });
      path([[71, 49], [64, 58], [66, 80]], C("#9896ac"), 2);
      path([[72, 49], [93, 49]], C("#68687e"));
    }, EDGE);
    part(() => {
      rect(70, 58, 25, 13, lin(R("8c1420 c02830 ec4c44 ff8c70"), 72, 56, 84, 74));
      rect(73, 61, 19, 2, C("#fff0e0"));
      for (let x = 74; x < 91; x += 3) rect(x, 65, 2, 3, C("#fff0e0"));
    }, EDGE);
    for (const [x, y] of [[69, 52], [96, 52], [68, 76], [97, 76]]) {
      part(() => { ell(x, y, 2.6, 2.6, ball(STEEL)); line(x - 1, y + 1, x + 1, y - 1, C("#343654")); }, EDGE);
    }
  });
  function grip(s, a) {
    const px0 = 82 + s * 9, py = 85;
    const at = (len, o) => { const q = len * 0.87; return [px0 + s * (Math.sin(a) * q + Math.cos(a) * (o || 0)), py + Math.cos(a) * q - Math.sin(a) * (o || 0)]; };
    part(() => {
      const k = at(2), m = at(30, 2);
      cap(k[0], k[1], m[0], m[1], 7, 5.5, ball(STEEL, brush));
    }, EDGE);
    part(() => {
      const pts = smooth([at(24, 1), at(40, 4), at(54, 3), at(68, 0)]);
      tube(pts, 6.5, 8.5, ball(YEL));
      path(smooth([at(26, 1 - 3), at(40, 4 - 4), at(52, 3 - 4)]), C("#fff088"), 2);
    }, EDGE);
    part(() => {
      const k = at(46, 4), m = at(64, 1);
      cap(k[0], k[1], m[0], m[1], 6, 6.5, ball(BLK, speck));
      for (let q = 48; q < 64; q += 4) {
        const u = at(q, 6), v = at(q + 1, -2);
        line(u[0], u[1], v[0], v[1], C("#68687e"));
      }
    }, EDGE);
    part(() => { const e = at(69, 0); ell(e[0], e[1], 8.5, 5, ball(BLK), -s * a); }, EDGE);
  }
  function scene(f, p) {
    const close = f < 14 ? 0 : f < 22 ? Math.pow((f - 14) / 8, 2) : f < 30 ? 1 : f < 42 ? 1 - (f - 30) / 12 : 0;
    const a = 0.52 - 0.36 * close;
    const kick = f >= 22 && f < 25 ? 2 : 0;
    // 戻しバネ
    const reach = 40, sx = Math.sin(a) * reach + Math.cos(a) * -3 + 9, sy = 85 + Math.cos(a) * reach;
    const left = 82 - sx + 6, right = 82 + sx - 6, step = (right - left) / 7;
    for (let i = 0; i < 7; i++) {
      const x = left + step * i;
      line(x, sy + 5, x + step * 0.55, sy - 5, C("#1c1024"), 3);
      line(x + step * 0.55, sy - 5, x + step, sy + 5, C("#545a78"));
      line(x + 1, sy + 4, x + step * 0.55, sy - 4, C("#d8e2f0"));
    }
    grip(-1, a);
    grip(1, a);
    stamp(head, 0, kick);
    part(() => { ell(82, 87 + kick, 11, 11, ball(STEEL, brush)); ell(82, 87 + kick, 6, 6, ball(BLK)); ell(82, 87 + kick, 3, 3, ball(STEEL)); }, EDGE);
    line(80, 89 + kick, 84, 85 + kick, C("#343654"), 2);
    if (f >= 22 && f < 34) {
      const t = (f - 22) / 12;
      for (const [dx, dy] of [[-1, -0.3], [1, -0.3], [-0.8, 0.5], [0.8, 0.5]]) spark(82 + dx * (16 + t * 16), 24 + dy * (10 + t * 12), 6 * (1 - t));
    }
    spark(68, 50, 5 * blinkAt(f, 2, 12));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_metal_rivet_gun_hi;
},
function(){
const med_dental_shade_guide_hi = (() => {
  // 歯の白さを比べる扇形のシェード見本　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  let T = fb, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colorCache = {};
  function C(h) {
    let c = colorCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = colorCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
    }
    return c;
  }
  function R(s) { return s.split(" ").map(h => C("#" + h)); }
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
  function tone(r, v, x, y) {
    const n = r.length;
    const i = Math.floor(v * n + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.6);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function brush(x, y) { return (noise(x * 0.07, y * 0.9) - 0.5) * 0.16; }
  function px(x, y, c) {
    if (!c || x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    T[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, f, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), m = Math.max(rx, ry), fn = typeof f === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
      const dx = x - cx, dy = y - cy;
      const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      if (u * u + v * v > 1) continue;
      px(x, y, fn ? f(x, y, u * ca - v * sa, u * sa + v * ca) : f);
    }
  }
  function poly(p, f) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const fn = typeof f === "function";
    for (let y = Math.ceil(b - 0.5); y <= Math.floor(d + 0.5); y++) {
      const s = Math.min(d - 0.01, Math.max(b + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const m = p[i], n = p[(i + 1) % p.length];
        if ((m[1] <= s) !== (n[1] <= s)) xs.push(m[0] + (s - m[1]) * (n[0] - m[0]) / (n[1] - m[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? f(x, y, (x - a) / (c - a || 1) * 2 - 1, (y - b) / (d - b || 1) * 2 - 1) : f);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, f) {
    const m = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, fn = typeof f === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        if (ex * ex + ey * ey > w * w) continue;
        px(x, y, fn ? f(x, y, ex / w, ey / w) : f);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), k = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), y = Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) px(x + a, y + b, c);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function smooth(p) {
    const out2 = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 7; s++) {
        const t = s / 7, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out2.push(p[p.length - 1]);
    return out2;
  }
  function ball(r, tex) {
    return (x, y, u, v) => {
      const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
      let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.3;
      if (v > 0.4 && u > 0 && d > 0.68) l += 0.12;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function cyl(r, x0, x1, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0);
      let l = 0.98 - Math.abs(u - 0.3) * 1.25;
      if (u > 0.86) l += 0.2;
      return tone(r, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function ink(c) {
    const r = 18 + (c & 255) * 0.22 | 0, g = 8 + (c >>> 8 & 255) * 0.17 | 0, b = 26 + (c >>> 16 & 255) * 0.24 | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  const pool = [];
  function part(draw, edge) {
    const prev = T, a = bx0, b = by0, c = bx1, d = by1;
    const buf = pool.pop() || new Uint32Array(N * N);
    T = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    T = prev;
    const e = edge === 0 ? 0 : 1;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (buf[i]) { T[i] = buf[i]; continue; }
        if (!e) continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) T[i] = edge || ink(n);
      }
    }
    for (let y = by0; y <= by1; y++) buf.fill(0, y * N + bx0, y * N + bx1 + 1);
    pool.push(buf);
    bx0 = Math.min(a, bx0 - e); by0 = Math.min(b, by0 - e); bx1 = Math.max(c, bx1 + e); by1 = Math.max(d, by1 + e);
  }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const tint = c || C("#ffd84a"), white = C("#ffffff");
    part(() => {
      for (let k = -r; k <= r; k++) {
        const col = Math.abs(k) > r * 0.55 ? tint : white;
        px(x + k, y, col); px(x, y + k, col);
      }
      const s = Math.floor(r / 3);
      for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) if (Math.abs(i) + Math.abs(j) <= s + 1) px(x + i, y + j, white);
    }, C("#a8641c"));
  }
  function blinkAt(f, at, len) {
    const t = (f - at + 48) % 48, n = len || 10;
    return t < n ? Math.sin((t + 0.5) / n * Math.PI) : 0;
  }
  const SILVER = R("2c2c48 4c5070 747c9c a4b0c8 d4e0ee ffffff");
  const SHADES = [
    "8c6428 b89448 d8bc6c eed894 fcecb8 fffadc",
    "94703c bc9c60 dcc284 f0dcaa fcf0cc fffce8",
    "9c7c4c c4a870 e0cc98 f4e4bc fef4da fffdf0",
    "a48c60 ccb484 e6d4a8 f6eaca fff8e4 ffffff",
    "a89874 d0c098 eaddbc f8f0d8 fffaee ffffff",
    "a8a088 d0c8ac e8e2cc f8f4e4 fffcf4 ffffff",
    "9c9ca8 c4c4cc e0e0e4 f2f2f4 fcfcfc ffffff",
    "8c9cbc b4c4dc d8e4f0 eef6fc fafeff ffffff",
    "88a0cc b0c8e8 d4ecfc ecfaff fcffff ffffff"
  ].map(R);
  const EDGE = C("#2c1c34");
  const CX = 77, CY = 122;
  function tab(i, ang, pull) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const at = (a, b) => [CX + sa * a * 0.96 + ca * b, CY - ca * a * 0.96 + sa * b];
    part(() => {
      const u = at(2, 0), v = at(46 + pull, 0);
      cap(u[0], u[1], v[0], v[1], 3.2, 2.4, ball(SILVER, brush));
      const m = at(16, 0), n = at(34 + pull, 0);
      line(m[0], m[1], n[0], n[1], C("#ffffff"));
    }, EDGE);
    part(() => {
      const q = pull;
      poly([at(42 + q, -4), at(48 + q, -5.5), at(48 + q, 5.5), at(42 + q, 4)], ball(SILVER));
    }, EDGE);
    part(() => {
      const pts = [[48, -4.5], [54, -5.5], [62, -8], [69, -8.5], [73, -7], [74.5, -3], [73, 0], [74.5, 3], [73, 7], [69, 8.5], [62, 8], [54, 5.5], [48, 4.5]].map(([a, b]) => at(a + pull, b));
      poly(pts, (x, y) => {
        const dx = x - CX, dy = y - CY, a = (dx * sa - dy * ca) / 0.96 - pull, b = dx * ca + dy * sa;
        let v = 0.66 - b / 24 + (a - 58) / 90;
        if (a < 54) v -= 0.25;
        if (b > -5.5 && b < -2.5 && a > 55 && a < 70) v += 0.3;
        if (a > 71) v += 0.12;
        return tone(SHADES[i], v + (noise(x * 0.5, y * 0.5) - 0.5) * 0.1, x, y);
      });
      const g0 = at(52 + pull, 1), g1 = at(60 + pull, 2);
      line(g0[0], g0[1], g1[0], g1[1], SHADES[i][2]);
    }, EDGE);
  }
  function scene(f, p) {
    const pull = f < 10 ? 0 : f < 18 ? Math.round(10 * Math.sin((f - 10) / 8 * Math.PI / 2)) : f < 32 ? 10 : f < 40 ? Math.round(10 * (1 - (f - 32) / 8)) : 0;
    const sway = Math.sin(p) * 0.015;
    for (let i = 0; i < 9; i++) {
      const ang = -1.04 + i * 0.26 + sway * (i - 4) / 2;
      tab(i, ang, i === 8 ? pull : 0);
    }
    // 留め具と持ち手
    part(() => {
      poly([[68, 126], [86, 126], [84, 142], [77, 148], [70, 142]], cyl(SILVER, 66, 90, brush));
      ell(77, 141, 3.5, 3.5, C("#4c5070"));
      ell(77, 141, 2, 2, C("#2c2c48"));
    }, EDGE);
    part(() => {
      ell(CX, CY, 15, 14, ball(SILVER, brush));
      ell(CX, CY, 9, 8.5, ball(R("4c5070 747c9c a4b0c8 d4e0ee")));
    }, EDGE);
    part(() => { ell(CX, CY, 5, 5, ball(SILVER)); line(CX - 3, CY, CX + 3, CY, C("#4c5070"), 2); }, EDGE);
    path(smooth([[CX - 11, CY - 2], [CX - 8, CY - 9], [CX - 1, CY - 11]]), C("#ffffff"), 2);
    const tipA = -1.04 + 8 * 0.26;
    if (pull > 5) {
      const x = CX + Math.sin(tipA) * 86, y = CY - Math.cos(tipA) * 86;
      spark(x, y, 7 * blinkAt(f, 18, 12));
      spark(x - 10, y - 14, 5 * blinkAt(f, 24, 10));
    }
    spark(CX + Math.sin(-0.26) * 68, CY - Math.cos(-0.26) * 68, 5 * blinkAt(f, 2, 12));
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); T = fb;
    scene(f, f / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return med_dental_shade_guide_hi;
}
]);
