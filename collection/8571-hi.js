window.pixelBatch("8571-hi",[
function(){
const sport_golf_bag_clubs_hi = (() => {
  // 鮮やかな赤白のキャディバッグと並ぶゴルフ杖　12fps・48コマ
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
  const RED = R("4c0818 7c101c b01c24 dc3030 f85844 ff9474");
  const WHITE = R("666a90 9498b8 c0c4da e4e6f0 fafaff ffffff");
  const STEEL = R("2c3050 4c5478 76829e a8b4c8 dce6f2 ffffff");
  const BLK = R("0e0c18 201c30 363248 545068 7c7894");
  const GRASS = R("0c4028 186c2c 30a034 68cc3c b4ee64");
  const EDGE = C("#24101c");
  const turf = layer(() => {
    part(() => {
      ell(80, 148, 66, 6, ball(GRASS, speck));
      for (let k = 0; k < 40; k++) {
        const x = 20 + hash(k, 4) * 120, y = 145 + hash(4, k) * 7;
        line(x, y, x + (hash(k, k) - 0.5) * 4, y - 4, GRASS[2 + (k % 3)]);
      }
    }, EDGE);
  });
  function shaft(x0, y0, x1, y1) {
    part(() => cap(x0, y0, x1, y1, 1.7, 1.7, ball(STEEL)), EDGE);
  }
  function iron(x, y, s, n) {
    part(() => {
      poly([[x, y + 4], [x + s * 4, y - 6], [x + s * 15, y - 9], [x + s * 18, y - 3], [x + s * 12, y + 5], [x + s * 3, y + 9]], lin(STEEL, x - 8, y - 10, x + 12, y + 12, brush));
      for (let k = 0; k < 3; k++) line(x + s * 7, y - 4 + k * 3, x + s * 13, y - 6 + k * 3, C("#4c5478"));
      line(x + s * 5, y - 5, x + s * 14, y - 8, C("#ffffff"));
    }, EDGE);
  }
  function wood1(x, y, rx, ry, ramp) {
    part(() => {
      ell(x, y, rx, ry, ball(ramp));
      ell(x - 2, y - ry * 0.45, rx * 0.4, 1.5, C("#ffffff"));
      line(x - rx + 3, y + 3, x + rx - 3, y + 2, C("#dce6f2"), 2);
    }, EDGE);
  }
  function scene(f, p) {
    stamp(turf);
    const rock = Math.sin(p * 2) * 2 * (f < 24 ? 1 : 0.3);
    const at = y => Math.round(rock * (145 - y) / 110);
    // 自立脚
    part(() => {
      cap(100 + at(86), 82, 128, 146, 2.5, 2.5, ball(STEEL));
      cap(96 + at(92), 90, 112, 148, 2.5, 2.5, ball(STEEL));
    }, EDGE);
    part(() => { ell(129, 147, 4.5, 2.5, ball(BLK)); ell(113, 149, 4.5, 2.5, ball(BLK)); }, EDGE);
    const d = at(30);
    shaft(62 + at(70), 70, 46 + d, 30);
    shaft(68 + at(70), 70, 60 + d, 20);
    shaft(78 + at(70), 70, 80 + d, 26);
    shaft(88 + at(70), 70, 100 + d, 24);
    shaft(92 + at(70), 70, 114 + d, 40);
    iron(46 + d, 28, -1, 0);
    iron(113 + d, 40, 1, 1);
    wood1(56 + d, 20, 13, 9.5, BLK);
    wood1(102 + d, 23, 14, 10, RED);
    part(() => {
      ell(80 + d, 27, 10, 13, ball(WHITE, weave));
      rect(75 + d, 36, 11, 11, (x, y) => tone(y % 5 < 2 ? RED : WHITE, 0.8 - (x - d - 75) / 16, x, y));
      ell(80 + d, 15, 4.5, 4, ball(RED));
    }, EDGE);
    iron(72 + at(44), 48, -1, 2);
    iron(94 + at(46), 50, 1, 3);
    // 本体
    const body = (y0, y1, ramp, tex) => part(() => {
      for (let y = y0; y < y1; y++) {
        const dx = at(y), half = 24 - (y > 100 ? (y - 100) * 0.07 : 0);
        for (let x = Math.round(80 - half) + dx; x <= Math.round(80 + half) + dx; x++) {
          const u = (x - dx - 80 + half) / (half * 2);
          px(x, y, tone(ramp, 0.98 - Math.abs(u - 0.3) * 1.2 + (u > 0.9 ? 0.2 : 0) + (tex ? tex(x - dx, y) : 0), x, y));
        }
      }
    }, EDGE);
    body(62, 90, RED, weave);
    body(90, 110, WHITE, weave);
    body(110, 140, RED, weave);
    body(136, 147, BLK);
    body(68, 72, WHITE);
    part(() => ell(80 + at(61), 61, 26, 7, ball(BLK)), EDGE);
    part(() => ell(80 + at(61), 60.5, 20, 4, C("#0e0c18")), 0);
    shaft(68 + at(62), 61, 66 + at(48), 49);
    shaft(90 + at(62), 61, 93 + at(48), 49);
    // 前ポケットと背負い帯
    const dx = at(120);
    part(() => {
      poly([[62 + dx, 108], [94 + dx, 108], [97 + dx, 114], [95 + dx, 134], [62 + dx, 134], [59 + dx, 114]], lin(WHITE, 58, 100, 100, 144, weave));
      line(62 + dx, 114, 94 + dx, 114, C("#545068"), 2);
      rect(88 + dx, 114, 3, 7, ball(STEEL));
    }, EDGE);
    part(() => { ell(78 + dx, 124, 7, 7, ball(RED)); line(75 + dx, 124, 81 + dx, 124, C("#ffffff"), 2); line(78 + dx, 121, 78 + dx, 127, C("#ffffff"), 2); }, EDGE);
    part(() => tube(smooth([[58 + at(66), 66], [44 + at(80), 82], [43 + at(100), 102], [57 + at(122), 118]]), 4, 4, ball(BLK, weave)), EDGE);
    part(() => { const k = at(94); rect(39 + k, 90, 9, 13, cyl(BLK, 39 + k, 48 + k)); rect(41 + k, 93, 5, 2, C("#a8b4c8")); }, EDGE);
    // ティーとボール
    part(() => { poly([[28, 140], [40, 140], [36, 143], [35, 150], [33, 150], [32, 143]], lin(R("7c4418 c4843c f0c078"), 28, 138, 40, 152)); }, EDGE);
    part(() => {
      ell(34, 131, 10, 10, ball(WHITE));
      for (let y = 126; y < 139; y += 3) for (let x = 28 + (y % 2) * 2; x < 41; x += 4) if (Math.hypot(x - 34, y - 131) < 7) px(x, y, C("#c0c4da"));
    }, EDGE);
    const g = [[58, 14], [104, 18], [32, 22], [127, 34], [81, 15]];
    g.forEach((q, i) => spark(q[0] + d, q[1] + 2, 6 * blinkAt(f, i * 9, 10)));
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
return sport_golf_bag_clubs_hi;
},
function(){
const cloth_turkish_kaftan_coat_hi = (() => {
  // 金糸の唐草模様が華やかな深青のカフタン　12fps・48コマ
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
  const LAPIS = R("0a0c34 121a5c 1c2c88 2844b0 3a64d0 5c8ce8");
  const GOLD = R("6c3808 a46410 dc9c1c ffcc38 ffec80 fffbd0");
  const CRIM = R("3c0820 6c1028 a41c34 d4384c f4706c");
  const EDGE = C("#140c28");
  const silk = (x, y) => Math.sin(x * 0.21 + Math.sin(y * 0.05) * 1.6) * 0.14 + (((x + y) & 3) === 0 ? -0.05 : 0);
  function tulip(x, y, s) {
    const G = C("#dc9c1c"), Y = C("#ffcc38"), H = C("#ffec80"), D = C("#a41c34");
    path([[x, y + 3 * s], [x, y + 9 * s]], G);
    ell(x - 3 * s, y + 6 * s, 3 * s, 1.3 * s, G, 0.7);
    ell(x + 3 * s, y + 6 * s, 3 * s, 1.3 * s, G, -0.7);
    ell(x - 2.2 * s, y - 0.5 * s, 2 * s, 3.8 * s, Y, -0.35);
    ell(x + 2.2 * s, y - 0.5 * s, 2 * s, 3.8 * s, G, 0.35);
    ell(x, y, 1.8 * s, 4 * s, D);
    px(Math.round(x - 3 * s), Math.round(y - 2 * s), H);
    px(Math.round(x), Math.round(y - 2 * s), C("#f4706c"));
  }
  function trim(pts, w) {
    path(pts, C("#140c28"), w + 2);
    path(pts, C("#dc9c1c"), w);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let d = 2; d < len; d += 5) {
        const x = Math.round(a[0] + (b[0] - a[0]) * d / len), y = Math.round(a[1] + (b[1] - a[1]) * d / len);
        px(x, y, C("#ffec80")); px(x - 1, y, C("#ffec80")); px(x, y + 2, C("#6c3808"));
      }
    }
  }
  const coat = layer(() => {
    // 裏地と後ろ身頃
    part(() => poly([[62, 24], [102, 24], [124, 148], [82, 140], [40, 148]], lin(CRIM, 60, 40, 110, 170, silk)), EDGE);
    for (const s of [-1, 1]) {
      const X = v => 82 + s * v;
      part(() => {
        poly([[X(20), 24], [X(36), 30], [X(52), 54], [X(70), 100], [X(54), 108], [X(38), 74], [X(24), 62]], lin(LAPIS, 20, 20, 150, 130, silk));
        tulip(X(38), 46, 0.8); tulip(X(50), 70, 0.8); tulip(X(58), 90, 0.7);
      }, EDGE);
      part(() => trim([[X(70), 100], [X(54), 108]], 5), 0);
    }
    for (const s of [-1, 1]) {
      const X = v => 82 + s * v;
      part(() => {
        const pts = [[X(4), 36], [X(8), 22], [X(24), 24], [X(33), 36], [X(28), 70], [X(36), 100], [X(56), 144], [X(30), 151], [X(5), 146], [X(3), 90]];
        poly(pts, (x, y) => tone(LAPIS, 0.72 - (x - 40) / 260 - (y - 24) / 300 + silk(x, y), x, y));
        tulip(X(20), 44, 0.9); tulip(X(18), 66, 0.9);
        tulip(X(22), 100, 1.1); tulip(X(14), 126, 1.2); tulip(X(36), 128, 1.1); tulip(X(29), 112, 0.7);
        for (const [a, b] of [[24, 84], [12, 110], [27, 140], [14, 144], [44, 140], [30, 56], [11, 56]]) {
          ell(X(a), b, 1.5, 1.5, C("#dc9c1c")); px(X(a), b - 1, C("#ffec80"));
        }
      }, EDGE);
      part(() => {
        trim([[X(8), 23], [X(5), 40], [X(4), 90], [X(5), 144]], 5);
        trim([[X(6), 145], [X(30), 149], [X(54), 142]], 5);
      }, 0);
    }
    // 立ち襟と帯
    part(() => {
      poly([[67, 20], [74, 13], [90, 13], [97, 20], [92, 28], [82, 36], [72, 28]], lin(GOLD, 68, 10, 96, 36));
      poly([[73, 19], [82, 17], [91, 19], [82, 31]], lin(CRIM, 74, 16, 90, 32));
    }, EDGE);
    part(() => {
      poly([[53, 76], [111, 76], [112, 86], [52, 86]], lin(CRIM, 56, 70, 100, 92, silk));
      rect(53, 76, 59, 2, C("#ffcc38")); rect(52, 84, 61, 2, C("#dc9c1c"));
      for (let x = 57; x < 110; x += 8) { px(x, 81, C("#ffec80")); px(x - 1, 81, C("#dc9c1c")); px(x + 1, 81, C("#dc9c1c")); px(x, 80, C("#dc9c1c")); px(x, 82, C("#dc9c1c")); }
    }, EDGE);
    part(() => {
      ell(82, 81, 8, 8, ball(GOLD)); ell(82, 81, 4, 4, ball(R("0c4c58 148c8c 34c8b4 b4fce4")));
      px(80, 79, C("#ffffff"));
    }, EDGE);
    for (const y of [42, 53, 64]) part(() => { ell(82, y, 3, 3, ball(GOLD)); line(75, y, 89, y, C("#ffcc38")); ell(82, y, 2, 2, ball(GOLD)); }, EDGE);
  });
  function scene(f, p) {
    const idx = coat.idx, col = coat.col;
    for (let i = 0; i < idx.length; i++) {
      const x = idx[i] % N, y = idx[i] / N | 0;
      const k = Math.max(0, (y - 82) / 68);
      const side = Math.max(-1, Math.min(1, (x - 82) / 14));
      const dx = Math.round(k * k * (Math.sin(p + y * 0.035) * 4 + side * (1.6 + Math.sin(p * 2) * 1.6)));
      px(x + dx, y, col[i]);
    }
    // 金糸を走る光
    const run = f / 48 * 170 - 10;
    for (let y = 12; y < 154; y++) for (let x = 10; x < 154; x++) {
      const c = T[y * N + x];
      if (!c) continue;
      const d = y + x * 0.35 - 30 - run;
      if (d > -5 && d < 5) {
        if (c === C("#dc9c1c")) T[y * N + x] = C("#ffec80");
        else if (c === C("#ffcc38") || c === C("#ffec80")) T[y * N + x] = C("#ffffff");
      }
    }
    spark(77, 45, 5 * blinkAt(f, 4, 10));
    spark(98 + Math.round(Math.sin(p) * 2), 112, 6 * blinkAt(f, 20, 12));
    spark(61, 134, 5 * blinkAt(f, 34, 12));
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
return cloth_turkish_kaftan_coat_hi;
},
function(){
const drink_chinese_eight_treasure_tea_hi = (() => {
  // 棗やクコの実が彩る蓋碗の八宝茶　12fps・48コマ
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
  const WHITE = R("6870a0 98a4cc c4d0ea e4ecfa f8fcff ffffff");
  const BLUE = R("101850 1c2c84 2c4cb4 4c7cd8 88b4f0");
  const TEA = R("6c2c04 a0500c cc7c14 eca828 ffd050");
  const DATE = R("2c040c 540c14 801820 ac2c28 d8503c f8907c");
  const GOJI = R("8c1408 cc2c10 f45418 ff8c40 ffc888");
  const SUGAR = R("9cb8d4 c8dcec e8f4fc ffffff");
  const MUM = R("b47814 e4ac20 ffd840 fff080 fffbd0");
  const LEAF = R("123c14 28641c 4c8c24 80b834 bce05c");
  const EDGE = C("#202048");
  function swirl(x, y, s) {
    const c = BLUE[2];
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - 1.2;
      ell(x + Math.cos(a) * 4.2 * s, y + Math.sin(a) * 3.8 * s, 2.6 * s, 2.6 * s, c);
      px(Math.round(x + Math.cos(a) * 4.6 * s), Math.round(y + Math.sin(a) * 4.2 * s), BLUE[4]);
    }
    ell(x, y, 2 * s, 2 * s, WHITE[4]); px(Math.round(x), Math.round(y), BLUE[0]);
  }
  const lid = layer(() => {
    part(() => {
      ell(125, 46, 29, 21, ball(WHITE), 0.62);
      ell(125, 46, 24, 16.5, lin(BLUE, 100, 70, 150, 20), 0.62);
      ell(125, 46, 22, 15, ball(WHITE), 0.62);
      ell(131, 39, 11, 7, ball(WHITE), 0.62);
      ell(132, 37.5, 8, 5, ball(BLUE), 0.62);
      swirl(117, 52, 0.8); swirl(137, 55, 0.6); swirl(112, 36, 0.55);
    }, EDGE);
  });
  const cup = layer(() => {
    part(() => {
      ell(74, 139, 64, 14, ball(WHITE));
      ell(74, 137, 58, 10.5, lin(BLUE, 40, 110, 100, 160));
      ell(74, 137, 55, 9, lin(WHITE, 100, 152, 40, 122));
    }, EDGE);
    part(() => { poly([[55, 128], [93, 128], [96, 139], [52, 139]], cyl(WHITE, 48, 100)); rect(53, 135, 43, 2, BLUE[2]); }, EDGE);
    part(() => {
      for (let y = 82; y < 133; y++) {
        const t = (y - 82) / 50, half = 58 * Math.sqrt(Math.max(0, 1 - t * t * 0.86));
        for (let x = Math.round(74 - half); x <= Math.round(74 + half); x++) {
          const u = (x - 74 + half) / (half * 2);
          let l = 1.02 - Math.abs(u - 0.32) * 1.05 - t * t * 0.3 + (u > 0.9 ? 0.16 : 0);
          px(x, y, tone(WHITE, l, x, y));
        }
      }
      for (let x = 22; x < 127; x += 1) {
        const u = (x - 74) / 56, y = Math.round(100 + 9 * (1 - u * u));
        if (Math.abs(u) < 0.9) { px(x, y, BLUE[2]); px(x, y + 1, BLUE[1]); px(x, Math.round(y + 17 - 3 * u * u), BLUE[2]); }
      }
      swirl(74, 118, 1.5); swirl(43, 114, 1.1); swirl(105, 114, 1.1);
      for (const [x, y, s] of [[58, 119, 1], [90, 119, -1], [30, 108, 1], [118, 108, -1]]) {
        path(smooth([[x - 6 * s, y + 3], [x, y - 2], [x + 6 * s, y], [x + 5 * s, y + 4], [x + 2 * s, y + 3]]), BLUE[2]);
        ell(x - 2 * s, y - 2, 2.5, 1.3, BLUE[3], 0.5 * s);
      }
      path(smooth([[24, 90], [28, 104], [38, 118]]), C("#ffffff"), 3);
    }, EDGE);
    part(() => {
      ell(74, 82, 59, 19, ball(WHITE));
      ell(74, 82, 55, 16, BLUE[2]);
      ell(74, 82, 53, 14.5, WHITE[3]);
    }, EDGE);
  });
  function scene(f, p) {
    stamp(lid);
    stamp(cup);
    const bob = (k) => Math.round(Math.sin(p + k * 1.7) * 1.6);
    part(() => {
      ell(74, 83, 50, 12.5, (x, y, u, v) => {
        const w = Math.sin(Math.hypot((x - 74) / 3.6, y - 83) * 1.3 - p * 2);
        return tone(TEA, 0.55 - v * 0.22 - u * 0.2 + (w > 0.86 ? 0.22 : 0), x, y);
      });
    }, C("#8c5410"));
    // 茶葉
    for (const [x, y, a, k] of [[34, 83, -0.3, 1], [104, 77, 0.5, 2], [116, 86, -0.6, 3], [62, 93, 0.2, 4]]) {
      part(() => { ell(x, y + bob(k), 9, 3.8, ball(LEAF), a); line(x - 6, y + bob(k) - a * 6, x + 6, y + bob(k) + a * 6, LEAF[4]); }, EDGE);
    }
    // 氷砂糖
    for (const [x, y, s, k] of [[92, 75, 1, 0], [46, 74, 0.8, 5]]) {
      const b = bob(k);
      part(() => {
        poly([[x - 8 * s, y - 3 * s + b], [x, y - 10 * s + b], [x + 9 * s, y - 5 * s + b], [x + 7 * s, y + 6 * s + b], [x - 5 * s, y + 7 * s + b]], lin(SUGAR, x - 8, y - 10, x + 10, y + 8));
        poly([[x - 8 * s, y - 3 * s + b], [x, y - 10 * s + b], [x + 9 * s, y - 5 * s + b], [x, y - 1 * s + b]], SUGAR[3]);
        line(x, y - 1 * s + b, x - 1, y + 6 * s + b, SUGAR[0]);
      }, C("#4c6c9c"));
    }
    // 棗
    for (const [x, y, a, k] of [[53, 82, -0.45, 2], [100, 88, 0.35, 4], [71, 71, 0.1, 6]]) {
      const b = bob(k);
      part(() => {
        ell(x, y + b, 12, 8.5, ball(DATE, speck), a);
        path(smooth([[x - 8, y + b + 2], [x - 2, y + b - 1], [x + 6, y + b + 1]]), DATE[1]);
        path([[x - 4, y + b + 5], [x + 3, y + b + 3]], DATE[1]);
        ell(x - 4, y + b - 4, 3, 1.3, DATE[5], a);
      }, EDGE);
    }
    // 菊花
    const my = 80 + bob(1);
    part(() => {
      for (let k = 0; k < 16; k++) {
        const a = k / 16 * TAU + Math.sin(p) * 0.08;
        ell(76 + Math.cos(a) * 9.5, my + Math.sin(a) * 6.5, 6.5, 2, ball(MUM), Math.atan2(Math.sin(a) * 0.7, Math.cos(a)));
      }
    }, C("#8c540c"));
    part(() => {
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * TAU + 0.3;
        ell(76 + Math.cos(a) * 4.5, my - 2 + Math.sin(a) * 3, 3.6, 1.6, ball(MUM), Math.atan2(Math.sin(a) * 0.7, Math.cos(a)));
      }
      ell(76, my - 2, 3.5, 2.5, ball(R("8c4c04 d88c10 ffc020")));
    }, C("#a46410"));
    // クコの実
    for (const [x, y, a, k] of [[38, 89, 0.6, 0], [66, 88, -0.5, 3], [88, 93, 0.2, 5], [112, 79, -0.8, 1], [88, 83, 1.1, 2], [58, 71, -1, 4], [47, 92, -0.2, 6]]) {
      part(() => { ell(x + Math.round(Math.sin(p + k) * 1), y + bob(k), 5.8, 3.3, ball(GOJI), a); px(x - 2, y + bob(k) - 2, C("#ffffff")); }, EDGE);
    }
    part(() => path(smooth([[22, 80], [34, 93], [74, 100], [114, 93], [127, 80]]), WHITE[5], 2), 0);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const x0 = 46 + k * 25, t = (f / 48 + k * 0.37) % 1;
      const len = Math.round(30 * Math.sin(Math.PI * t));
      if (len < 4) continue;
      part(() => {
        for (let i = 0; i < len; i++) {
          const y = 62 - t * 20 - i, x = Math.round(x0 + Math.sin(i * 0.2 - p * 2 + k * 2) * 4.5);
          const w = i < 4 || i > len - 6 ? 2 : 3;
          for (let j = 0; j < w; j++) px(x + j, Math.round(y), C(j === 0 ? "#ffffff" : "#eceefc"));
        }
      }, C("#9ca0c8"));
    }
    spark(30, 100, 6 * blinkAt(f, 12, 12));
    spark(146, 30, 5 * blinkAt(f, 34, 12));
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
return drink_chinese_eight_treasure_tea_hi;
},
function(){
const toy_cloth_quiet_book_hi = (() => {
  // ボタンやファスナーが付いた布製のしかけ絵本　12fps・48コマ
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
  const COVER = R("2c1454 482478 6c3ca0 9460c4 bc90e0");
  const PINK = R("a84470 d46894 f490b4 ffb4cc ffd4e0 ffeef2");
  const SKYF = R("346c9c 5498c4 7cbce0 a8d8f0 d0eefc ecfaff");
  const RED = R("6c0c24 a8182c dc3438 f86450 ffa088");
  const LEAF = R("145030 24803c 44ac48 80d060 bcec8c");
  const CLOUD = R("8c9cc4 b8c8e4 dce8f8 f4f8ff ffffff");
  const SUN = R("b45c04 e48c08 ffbc14 ffe040 fff8a0");
  const EDGE = C("#2c1430");
  const felt = (x, y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.17 + (hash(x, y) > 0.9 ? 0.09 : 0);
  function stitches(pts, c) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let d = 0; d + 3 <= len; d += 6) {
        line(a[0] + (b[0] - a[0]) * d / len, a[1] + (b[1] - a[1]) * d / len, a[0] + (b[0] - a[0]) * (d + 3) / len, a[1] + (b[1] - a[1]) * (d + 3) / len, c);
      }
    }
  }
  const book = layer(() => {
    part(() => poly([[10, 36], [45, 31], [82, 40], [119, 31], [154, 36], [154, 134], [119, 130], [82, 141], [45, 130], [10, 134]], lin(COVER, 20, 30, 110, 170, felt)), EDGE);
    part(() => poly([[14, 126], [46, 123], [82, 134], [118, 123], [150, 126], [150, 130], [118, 127], [82, 138], [46, 127], [14, 130]], COVER[4]), EDGE);
    for (const [s, ramp, dark] of [[-1, PINK, PINK[1]], [1, SKYF, SKYF[1]]]) {
      const X = v => 82 + s * v;
      const page = smooth([[X(1), 36], [X(16), 29], [X(38), 27], [X(68), 31]]).concat([[X(68), 124]], smooth([[X(68), 124], [X(38), 121], [X(16), 124], [X(1), 133]]));
      part(() => {
        poly(page, (x, y) => tone(ramp, 0.74 - Math.pow(Math.max(0, 1 - Math.abs(x - 82) / 13), 2) * 0.45 - (y - 30) / 330 + felt(x, y), x, y));
      }, EDGE);
      stitches([[X(5), 41], [X(17), 34], [X(38), 32], [X(63), 36], [X(63), 118], [X(38), 116], [X(17), 119], [X(5), 126], [X(5), 41]], dark);
    }
    // 中央の綴じリボン
    for (let y = 45; y < 130; y += 14) part(() => { rect(75, y, 15, 5, cyl(R("b47c10 f0bc2c ffe878"), 75, 90)); px(77, y + 2, C("#6c4404")); px(86, y + 2, C("#6c4404")); }, EDGE);
    // 草の帯
    part(() => poly([[20, 112], [28, 101], [32, 108], [40, 98], [44, 108], [54, 99], [57, 108], [68, 103], [72, 113], [50, 112]], lin(LEAF, 20, 98, 60, 118, felt)), EDGE);
  });
  function scene(f, p) {
    stamp(book);
    const open = f < 6 ? 0 : f < 20 ? 0.5 - 0.5 * Math.cos((f - 6) / 14 * Math.PI) : f < 34 ? 1 : f < 46 ? 0.5 + 0.5 * Math.cos((f - 34) / 12 * Math.PI) : 0;
    // ボタンの花
    const sw = Math.sin(p) * 1.5, fx = 45 + sw, fy = 66;
    part(() => tube(smooth([[46, 106], [42, 90], [fx, fy + 12]]), 2.5, 2.5, ball(LEAF, felt)), EDGE);
    part(() => { ell(34, 91, 11, 5.5, ball(LEAF, felt), 0.45); ell(55, 87, 11, 5.5, ball(LEAF, felt), -0.5); }, EDGE);
    path([[27, 88], [40, 94]], LEAF[4]); path([[48, 90], [62, 83]], LEAF[4]);
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - 1.57 + Math.sin(p) * 0.08;
      part(() => ell(fx + Math.cos(a) * 13.5, fy + Math.sin(a) * 13.5, 9.5, 9.5, ball(RED, felt)), EDGE);
    }
    part(() => {
      ell(fx, fy, 11, 11, ball(R("8c4c08 c87c10 f4ac1c ffd444 fff088")));
      ell(fx, fy, 8, 8, ball(R("a86408 e89c14 ffc830 ffe870")));
      for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) ell(fx + a, fy + b, 1.6, 1.6, C("#6c2c08"));
      line(fx - 3, fy - 3, fx + 3, fy + 3, C("#ffffff")); line(fx + 3, fy - 3, fx - 3, fy + 3, C("#ffffff"));
    }, EDGE);
    // 雲と太陽
    const cx = 119, cy = 76;
    part(() => {
      for (const [x, y, r] of [[-20, 6, 13], [-6, -7, 18], [12, -4, 15], [22, 8, 11], [3, 9, 16], [-11, 10, 13]]) ell(cx + x, cy + y, r, r, ball(CLOUD, felt));
    }, EDGE);
    const zipY = cy + 3;
    const pullX = 93 + open * 50;
    if (open > 0.03) {
      const gap = x => {
        if (x >= pullX || x <= 95) return 0;
        return Math.sin(Math.min(1, (pullX - x) / (pullX - 93)) * Math.PI) * 19 * Math.min(1, open * 1.2) + (pullX - x) * 0.06;
      };
      part(() => {
        for (let x = 95; x < 144; x++) {
          const g = gap(x);
          for (let y = Math.round(zipY - g); y <= Math.round(zipY + g * 0.8); y++) {
            const dx = x - cx, dy = y - zipY, r = Math.sqrt(dx * dx + dy * dy);
            let c = tone(SKYF, 0.12, x, y);
            const a = Math.atan2(dy, dx) * 12 / TAU + f / 24;
            if (r < 21 && r > 14 && a - Math.floor(a) < 0.45) c = SUN[2];
            if (r <= 13) c = tone(SUN, 0.9 - (dx + dy) / 40 - r / 40, x, y);
            if ((Math.abs(dx) === 5 || Math.abs(dx) === 4) && dy > -5 && dy < 0 && r <= 13) c = C("#6c2c08");
            if (r <= 13 && Math.abs(dy - 4 + dx * dx / 14) < 0.8 && Math.abs(dx) < 6) c = C("#6c2c08");
            px(x, y, c);
          }
        }
      }, EDGE);
      for (let x = 96; x < pullX - 1; x += 3) {
        const g = gap(x);
        rect(x, zipY - g - 1, 2, 2, C("#f4f8ff")); rect(x, zipY + g * 0.8, 2, 2, C("#b8c8e4"));
      }
    }
    for (let x = Math.round(Math.max(95, pullX)); x < 143; x++) {
      px(x, zipY - 1, C("#8c9cc4")); px(x, zipY, x % 3 ? C("#f0bc2c") : C("#6c4404")); px(x, zipY + 1, C("#8c9cc4"));
    }
    const tx = Math.round(Math.min(141, pullX)), swing = Math.round(Math.sin(p * 3) * 1.5);
    part(() => {
      rect(tx - 3, zipY - 4, 7, 8, cyl(R("8c5c08 e4ac20 fff080"), tx - 3, tx + 4));
      cap(tx, zipY + 3, tx + swing, zipY + 16, 2, 3, ball(R("8c1420 dc3438 ff8874")));
    }, EDGE);
    // 雨粒の飾り
    for (const [x, y, k] of [[102, 107, 0], [119, 112, 16], [136, 106, 32]]) {
      const b = Math.round(Math.sin((f + k) / 48 * TAU * 2) * 2);
      line(x, 98, x, y + b - 5, SKYF[0]);
      part(() => { poly([[x, y - 7 + b], [x + 4, y + b], [x - 4, y + b]], SKYF[1]); ell(x, y + 1 + b, 4.3, 4, ball(R("1c4c9c 2c7cd0 58b0f0 b4e4ff"), felt)); px(x - 2, y + b, C("#ffffff")); }, EDGE);
    }
    if (open > 0.9) spark(137, 50, 7 * blinkAt(f, 21, 12));
    spark(62, 46, 5 * blinkAt(f, 40, 10));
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
return toy_cloth_quiet_book_hi;
},
function(){
const deco_japanese_suzu_bell_cord_hi = (() => {
  // 紅白の組紐に五つの金鈴が揺れる和の吊り飾り　12fps・48コマ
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
  const GOLD = R("5c2c04 945808 cc8c10 f4bc24 ffe054 fff4a4 fffff0");
  const RED = R("5c0818 981024 d02030 f44c40 ff8c74");
  const WHITE = R("7c7498 aca4c0 d8d2e4 f6f2fc ffffff");
  const EDGE = C("#2c0c1c");
  function braid(pts, r, phase) {
    const q = smooth(pts);
    let d = phase || 0;
    part(() => {
      for (let i = 1; i < q.length; i++) {
        const a = q[i - 1], b = q[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), d0 = d;
        d += len;
        cap(a[0], a[1], b[0], b[1], r, r, (x, y, u, v) => {
          const along = d0 + ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (len || 1);
          const side = ((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / (len || 1);
          const s = ((along + side * 1.3) % 11 + 11) % 11;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = 0.3 + 0.62 * Math.max(0, -0.4 * u - 0.5 * v + 0.75 * z) + (s % 5.5 < 1 ? -0.2 : 0);
          return tone(s < 5.5 ? RED : WHITE, l, x, y);
        });
      }
    }, EDGE);
  }
  function bell(x, y, r, a) {
    part(() => {
      ell(x, y - r - 1, 4, 4, ball(GOLD));
      ell(x, y - r - 1, 1.5, 1.5, C("#5c2c04"));
    }, EDGE);
    part(() => {
      ell(x, y, r, r, (i, j, u, v) => {
        const d = u * u + v * v, z = Math.sqrt(Math.max(0, 1 - d));
        let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.34) / 1.34;
        if (v > 0.3 && d > 0.55) l += 0.26 * v;
        const h = -0.4 * u - 0.5 * v + 0.76 * z;
        if (h > 0.92) l += (h - 0.92) * 6;
        return tone(GOLD, l, i, j);
      }, a);
    }, EDGE);
    const ca = Math.cos(a), sa = Math.sin(a);
    const at = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
    path(smooth([at(-r + 1, -1), at(-r * 0.5, 1.5), at(0, 2), at(r * 0.5, 1.5), at(r - 1, -1)]), GOLD[1], 2);
    path(smooth([at(-r + 1, -3), at(-r * 0.5, -0.8), at(0, -0.3), at(r * 0.5, -0.8), at(r - 1, -3)]), GOLD[5]);
    const s = at(0, r * 0.55), e = at(0, r - 1);
    line(s[0], s[1], e[0], e[1], C("#2c0c1c"), 3);
    part(() => ell(s[0], s[1], 3, 3, C("#2c0c1c")), 0);
    rect(x - r * 0.5, y - r * 0.55, 3, 3, C("#fffff0"));
    px(Math.round(x - r * 0.5) + 3, Math.round(y - r * 0.55) - 1, C("#fffff0"));
  }
  function note(x, y) {
    part(() => {
      ell(x, y + 7, 3, 2.4, C("#ffd840"), -0.3);
      rect(x + 2, y - 3, 2, 10, C("#ffd840"));
      line(x + 3, y - 3, x + 7, y, C("#ffd840"), 2);
    }, C("#8c4c08"));
  }
  function scene(f, p) {
    // 吊り金具
    part(() => {
      for (let y = 8; y < 32; y++) for (let x = 70; x < 95; x++) {
        const dx = x - 82, dy = y - 20, r = Math.sqrt(dx * dx + dy * dy);
        if (r > 11 || r < 5.5) continue;
        px(x, y, tone(GOLD, 0.62 - (dx + dy) / 26 + (Math.abs(r - 8.5) < 1 ? 0.22 : 0), x, y));
      }
    }, EDGE);
    // 結び目
    for (const s of [-1, 1]) {
      braid([[82, 42], [82 + s * 26, 30], [82 + s * 42, 40], [82 + s * 32, 53], [82, 46]], 4.2, s > 0 ? 3 : 0);
      braid([[82, 30], [82 + s * 13, 40], [82 + s * 4, 52]], 4, 5);
    }
    // 下がる五本の紐と鈴
    const ends = [[30, 98, 0], [50, 126, 1.3], [82, 138, 2.6], [114, 122, 3.9], [134, 94, 5.2]];
    const hang = ends.map(([ex, ey, ph]) => {
      const a = Math.sin(p + ph) * 0.09, len = ey - 52;
      return [82 + (ex - 82) + Math.sin(a) * len, 52 + Math.cos(a) * len, -a];
    });
    [0, 4, 1, 3, 2].forEach(i => {
      const [x, y, a] = hang[i], r = i === 2 ? 14 : i === 1 || i === 3 ? 13 : 12;
      braid([[82 + (i - 2) * 3, 56], [82 + (x - 82) * 0.6, 56 + (y - 56) * 0.3], [x + a * 14, y - r - 14], [x, y - r - 3]], 2.8, i * 4);
      bell(x, y, r, a);
    });
    part(() => {
      rect(70, 46, 25, 15, (x, y) => tone(RED, 0.82 - Math.abs(x - 78) / 24 + (y % 4 === 0 ? -0.22 : 0), x, y));
      rect(68, 46, 29, 3, cyl(GOLD, 68, 97));
      rect(68, 59, 29, 3, cyl(GOLD, 68, 97));
      ell(82, 53.5, 5, 4, ball(GOLD)); px(80, 52, C("#ffffff"));
    }, EDGE);
    // 音のきらめき
    for (let k = 0; k < 4; k++) {
      const t = (f / 24 + k * 0.25) % 1, side = k < 2 ? -1 : 1;
      const x = 82 + side * (52 + Math.sin(t * TAU) * 3), y = (k % 2 ? 130 : 72) - t * 16;
      if (t < 0.7 && k % 2) note(Math.round(x - 3), Math.round(y));
      else spark(x, y, 6 * Math.sin(Math.PI * t));
    }
    spark(70, 126, 7 * blinkAt(f, 10, 12));
    spark(107, 106, 6 * blinkAt(f, 30, 12));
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
return deco_japanese_suzu_bell_cord_hi;
},
function(){
const mat_raw_galena_cubes_hi = (() => {
  // 鏡面のような銀灰立方体が連なる方鉛鉱塊　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const PB = M(["#1d2030", "#353b52", "#545d76", "#7c869e", "#aab3c6", "#dbe2ee", "#ffffff"], TX.brush);
  const TOP = M(["#3a4058", "#5b6480", "#848da6", "#b0b9cc", "#dde3f0", "#ffffff"], TX.gloss);
  const ROCK = M(["#22202c", "#3b3847", "#5a5564", "#7d7682", "#a49ca2"], TX.stone);
  // 劈開面をもつ立方体。(x,y)は前面左上、s=一辺、d=奥行き
  function cube(x, y, s, d, tone, seed) {
    part("c" + seed, () => {
      poly([[x, y], [x + d, y - d * 0.62], [x + s + d, y - d * 0.62], [x + s, y]], TOP, tone + 0.14, 0.34, 0.14);
      poly([[x + s, y], [x + s + d, y - d * 0.62], [x + s + d, y + s - d * 0.62], [x + s, y + s]], PB, tone - 0.28, 0.3, 0.1);
      box(x, y, s, s, PB, tone, 0.55, 0.16);
      line(x + 1, y, x + s - 1, y, "#eef3fc"); line(x, y + 1, x, y + s - 2, "#c3ccdf"); line(x + s, y + 1, x + s, y + s - 2, "#98a2ba");
      line(x + 2, y - 1, x + d, y - d * 0.62 + 1, "#f4f7ff");
      // 段状の割れ目
      const k = 0.3 + hash(seed, 1) * 0.35, w = x + s * (0.35 + hash(seed, 2) * 0.3);
      path([[x + 2, y + s * k], [w, y + s * k], [w, y + s * k + 4], [x + s - 2, y + s * k + 4]], "#3b4159");
      path([[x + 2, y + s * k + 1], [w - 1, y + s * k + 1], [w - 1, y + s * k + 5], [x + s - 2, y + s * k + 5]], "#c8d0e2");
      path([[x + d * 0.5 + 3, y - d * 0.3], [w + d * 0.5, y - d * 0.3], [w + d * 0.5 + 4, y - d * 0.5]], "#68718c");
      for (let i = 0; i < s * 0.7; i++) dot(x + 3 + hash(i, seed) * (s - 6), y + 3 + hash(seed, i) * (s - 6), i % 3 ? "#4a5169" : "#eef2fa");
      line(x + 4, y + 4, x + 4 + s * 0.22, y + 4, "#ffffff"); line(x + 4, y + 4, x + 4, y + 4 + s * 0.18, "#ffffff");
    });
  }
  function scene(f) {
    part("base", () => {
      poly([[14, 128], [30, 116], [128, 114], [150, 126], [142, 142], [108, 148], [52, 147], [22, 140]], ROCK, 0.45, 0.5, 0.25);
      for (let i = 0; i < 46; i++) ell(20 + hash(i, 5) * 122, 130 + hash(5, i) * 13, 1.5 + hash(i, i) * 3, 1.2 + hash(i, 8) * 2, ROCK);
    });
    cube(70, 33, 32, 17, 0.58, 1);
    cube(100, 56, 27, 15, 0.46, 2);
    cube(40, 55, 34, 16, 0.55, 3);
    cube(71, 66, 34, 17, 0.62, 4);
    cube(108, 87, 29, 14, 0.52, 5);
    cube(18, 90, 32, 15, 0.5, 6);
    cube(49, 89, 41, 18, 0.56, 7);
    cube(88, 101, 30, 13, 0.6, 8);
    cube(30, 118, 20, 9, 0.64, 9);
    cube(118, 119, 18, 9, 0.48, 10);
    // 斜めの光が鏡面を横切る
    const c = f * 9 - 60;
    for (let y = 20; y < 146; y++) for (let x = 14; x < 156; x++) {
      const d = x + y * 0.7 - c, i = y * S + x;
      if (d >= 0 && d < 14 && g[i] && g[i] !== hex("#251728")) g[i] = mix(g[i], hex("#ffffff"), d > 4 && d < 10 ? 0.5 : 0.24);
    }
    twinkle(f, 4, 72, 34, "#cfe0ff", 8);
    twinkle(f, 18, 106, 67, "#ffe9b0", 7);
    twinkle(f, 30, 50, 90, "#cfe0ff", 9);
    twinkle(f, 40, 132, 59, "#ffffff", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return mat_raw_galena_cubes_hi;
},
function(){
const inst_indian_tanpura_gourd_hi = (() => {
  // 大きな丸ひょうたん胴が優雅なインドのタンプーラ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const GOURD = M(["#3a1408", "#6b2a0c", "#9c4a10", "#c87418", "#e8a42c", "#ffd25a", "#fff0ae"], TX.grain, 1);
  const BOARD = M(["#8a4a16", "#b87024", "#da9a3c", "#f2c064", "#ffe09a"], TX.grain, 0.5);
  const WOOD = M(["#2c1008", "#4e2010", "#773618", "#a05424", "#c87c3c"], TX.wood, 0.8);
  const IVORY = M(["#a88c66", "#d4bc94", "#f2e2c0", "#fffaea"]);
  // 胴の中心(52,112)から棹の先(132,24)への軸
  const A = [52, 112], B = [134, 22], ux = 0.674, uy = -0.739;
  function at(s, w) { return [A[0] + ux * s - uy * w, A[1] + uy * s + ux * w]; }
  function peg(s, side, key) {
    const p = at(s, side * 6), q = at(s - 3, side * 17);
    cap(p[0], p[1], q[0], q[1], 2.4, 2.4, WOOD);
    ell(q[0], q[1], 4.6, 6, IVORY, 0.74);
    ell(q[0], q[1], 1.6, 2.4, "#8a5a2c", 0.74);
  }
  function scene(f, a) {
    part("gourd", () => {
      ell(49, 114, 36, 34, GOURD);
      for (let k = -3; k <= 3; k++) curve([[68 + k * 2, 92 + Math.abs(k)], [46 + k * 10, 112 + Math.abs(k) * 2], [34 + k * 8, 145 - Math.abs(k) * 4]], k % 2 ? "#8a3a0c" : "#f4b83c");
      ell(32, 102, 6, 10, M(["#e8a42c", "#ffd25a", "#fff6c8"]), 0.6);
    });
    part("face", () => {
      ell(58, 106, 27, 24, IVORY, -0.83);
      ell(58, 106, 24.5, 21.5, "#4e2010", -0.83);
      ell(58, 106, 23, 20, BOARD, -0.83);
      for (let i = 0; i < 26; i++) { const t = i / 26 * TAU; ell(58 + Math.cos(t) * 18.5, 106 + Math.sin(t) * 16.5, 1.4, 1.4, IVORY); }
      for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; ell(67 + Math.cos(t) * 5, 98 + Math.sin(t) * 5, 2.2, 2.2, WOOD); }
      ell(67, 98, 3, 3, IVORY); dot(67, 98, "#773618", 1.4);
    });
    part("neck", () => {
      poly([at(24, -9), at(108, -5.5), at(108, 5.5), at(24, 9)], WOOD, 0.55, 0.3, 0.22);
      for (let s = 30; s < 104; s += 1) { const p = at(s, 3); dot(p[0], p[1], s % 12 < 2 ? "#f2e2c0" : "#c87c3c"); }
      for (const s of [30, 64, 104]) { poly([at(s - 3, -9), at(s + 1, -8), at(s + 1, 8), at(s - 3, 9)], IVORY, 0.65, 0.3, 0.2); const p = at(s - 1, 0); dot(p[0], p[1], "#a0522c", 2); }
      for (let i = 0; i < 4; i++) { const p = at(40 + i * 16, -3); ell(p[0], p[1], 2.4, 2.4, IVORY); dot(p[0], p[1], "#8a5a2c", 1); }
    });
    part("head", () => {
      const p = at(108, 0), q = at(126, 0);
      cap(p[0], p[1], q[0], q[1], 7.5, 7, WOOD);
      const r = at(130, 0); ell(r[0], r[1], 6, 6, IVORY); ell(r[0], r[1], 3, 3, GOURD);
      peg(112, -1); peg(116, 1); peg(123, -1);
      const s = at(122, 1), t = at(121, 16); cap(s[0], s[1], t[0], t[1], 2.4, 2.4, WOOD); ell(t[0], t[1], 6, 4.4, IVORY, 0.74);
    });
    part("bridge", () => {
      poly([at(-13, -10), at(-7, -10), at(-7, 10), at(-13, 10)], IVORY, 0.7, 0.3, 0.25);
      const p = at(-30, -6), q = at(-30, 6); cap(p[0], p[1], q[0], q[1], 3, 3, WOOD);
    });
    // 四本の弦が波打つ
    for (let k = 0; k < 4; k++) {
      const w = (k - 1.5) * 4, pts = [];
      for (let s = -28; s <= 112; s += 4) {
        const env = Math.max(0, Math.sin((s + 10) / 120 * Math.PI));
        pts.push(at(s, w * (s > 60 ? 1 - (s - 60) / 130 : 1) + Math.sin(s * 0.13 - a * 4 + k * 1.7) * env * 1.7));
      }
      path(pts.map(p => [p[0] + 1, p[1] + 1]), "#5a2a10");
      path(pts, k % 2 ? "#fff4cc" : "#e8e4f4");
    }
    // 共鳴の波
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48, r = 38 + t * 9;
      for (let i = 0; i <= 60; i++) {
        const q = 1.35 + i / 60 * 1.9;
        const x = 50 + Math.cos(q) * r, y = 110 + Math.sin(q) * r * 0.82;
        if (x > 9 && y < 156 && (t < 0.6 || i % 3)) { spot(x, y, t < 0.5 ? "#ffb428" : "#ffd878"); if (t < 0.45) spot(x + 1, y, "#e8861c"); }
      }
    }
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48, r = 14 + t * 14;
      for (let i = 0; i <= 26; i++) { const q = -0.35 + i / 26 * 1.4; const x = 112 + Math.cos(q) * r, y = 56 + Math.sin(q) * r; if (t < 0.8 || i % 2) spot(x, y, "#f2a830"); }
    }
    twinkle(f, 10, 36, 96, "#ffe890", 6);
    twinkle(f, 32, 136, 20, "#ffe890", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return inst_indian_tanpura_gourd_hi;
},
function(){
const ui_snap_magnet_grid_hi = (() => {
  // 磁石マークへ四角枠がぴたりと吸着するUI　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const PAPER = M(["#b9c4da", "#d6def0", "#ecf1fb", "#ffffff"], TX.soft);
  const RED = M(["#5e0c1c", "#98142a", "#cc2436", "#f0484a", "#ff8a7c", "#ffd0c4"], TX.soft, 1);
  const SILVER = M(["#4a5068", "#777f98", "#a9b2c6", "#dbe2ee", "#ffffff"], TX.brush, 1);
  const BLUE = M(["#10307a", "#1c52b8", "#2c7cec", "#58aaff", "#a8dcff"], TX.soft, 1);
  function magnet() {
    // 右上を向くU字（開口部は左下）
    const cx = 116, cy = 46, r = 22;
    const ux = -0.7071, uy = 0.7071;
    const pts = [];
    for (let i = 0; i <= 24; i++) { const q = -Math.PI * 0.75 + i / 24 * Math.PI; pts.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    const s = pts[0], e = pts[pts.length - 1], L = 19;
    const all = [[s[0] + ux * L, s[1] + uy * L], ...pts, [e[0] + ux * L, e[1] + uy * L]];
    for (let i = 1; i < all.length; i++) cap(all[i - 1][0], all[i - 1][1], all[i][0], all[i][1], 10, 10, RED);
    for (const p of [s, e]) {
      const a = [p[0] + ux * 12, p[1] + uy * 12], b = [p[0] + ux * 25, p[1] + uy * 25];
      const nx = 7.2, ny = 7.2;
      poly([[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny]], SILVER, 0.65, 0.6, 0.25);
      line(a[0] - nx, a[1] - ny, a[0] + nx, a[1] + ny, "#3a3f58", 2);
    }
    curve([[105, 26], [118, 18], [132, 28], [137, 42]], "#ffc4b8", 2);
  }
  function scene(f, a) {
    part("card", () => {
      poly([[20, 27], [24, 23], [136, 23], [141, 28], [141, 141], [136, 146], [24, 146], [20, 141]], PAPER, 0.8, 0.3, 0.25);
      for (let x = 34; x <= 130; x += 16) line(x, 27, x, 142, "#b4c4e4");
      for (let y = 34; y <= 138; y += 16) line(24, y, 137, y, "#b4c4e4");
      for (let k = 28; k < 140; k += 5) { line(82, k, 82, k + 2, "#3c78e0"); line(k - 3, 82, k - 1, 82, "#3c78e0"); }
      for (let x = 34; x <= 130; x += 16) for (let y = 34; y <= 138; y += 16) dot(x + 0.5, y + 0.5, "#8ca0cc", 1);
    });
    // 吸着の進み具合
    let u = 0;
    if (f >= 8 && f < 22) { const t = (f - 8) / 14; u = t * t * t; }
    else if (f >= 22 && f < 36) u = 1;
    else if (f >= 36) { const t = (f - 36) / 12; u = 1 - t * t * (3 - 2 * t); }
    const x = Math.round(30 + u * 36), y = Math.round(108 - u * 42);
    if (f >= 10 && f < 22) for (let k = 1; k <= 3; k++) { line(x - 4 - k * 6, y + 26 + k * 6, x - k * 6 + 2, y + 20 + k * 6, "#7ab8ff", 2); }
    if (f < 36 || f > 44) { for (let k = 0; k < 8; k += 2) { line(66 + k * 4, 66, 68 + k * 4, 66, "#2c7cec"); line(98, 66 + k * 4, 98, 68 + k * 4, "#2c7cec"); } }
    part("sq", () => {
      box(30, 108, 32, 32, BLUE, 0.55, 0.55, 0.3);
      box(37, 115, 18, 18, PAPER, 0.8, 0.2, 0);
      line(37, 115, 54, 115, "#10307a", 2); line(37, 115, 37, 132, "#10307a", 2);
      line(33, 110, 50, 110, "#d0ecff", 2);
      for (const [px, py] of [[30, 108], [62, 108], [30, 140], [62, 140]]) { box(px - 4, py - 4, 8, 8, SILVER, 0.85, 0.2, 0.2); box(px - 1, py - 1, 2, 2, BLUE, 0.3, 0, 0); }
    }, "#251728", x - 30, y - 108);
    const shake = f >= 22 && f < 27 ? (f % 2 ? 1 : -1) : 0;
    part("mag", magnet, "#251728", shake, -shake);
    // 磁力の弧
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 4) % 12) / 12, d = 6 + (1 - t) * 14, mx = 96 - d * 0.5, my = 66 + d * 0.5;
      if (f < 22) for (let i = -7; i <= 7; i++) { const s = i * (0.7 + (1 - t) * 0.5), b = i * i * 0.1; spot(mx + s * 0.71 + b * 0.71, my + s * 0.71 - b * 0.71, "#ff5a6a"); spot(mx + s * 0.71 + b * 0.71 + 1, my + s * 0.71 - b * 0.71, "#ff5a6a"); }
    }
    if (f >= 22 && f < 32) {
      const t = f - 22, r = 6 + t * 3;
      for (let i = 0; i < 12; i++) { const q = i / 12 * TAU + 0.26; for (let k = 0; k < 6 - t * 0.4; k++) spot(98 + Math.cos(q) * (r + k), 66 + Math.sin(q) * (r + k), k < 3 ? "#ffd020" : "#ff9a18"); }
      star(98, 66, Math.max(2, 10 - t), "#ffe36a");
    }
    twinkle(f, 34, 126, 30, "#ffd8d0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return ui_snap_magnet_grid_hi;
},
function(){
const ani_royal_flycatcher_hi = (() => {
  // 扇状の赤い冠羽をぱっと開くオウギタイランチョウ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BROWN = M(["#2a140e", "#4c2614", "#75401e", "#9e602c", "#c48844", "#e4b470"], TX.fur);
  const WING = M(["#24100c", "#432012", "#6a3618", "#945424", "#bc7c3c"], TX.fur);
  const BELLY = M(["#9c5e2c", "#c88a40", "#e8b45c", "#fbd888", "#fff0c0"], TX.fur);
  const RED = M(["#6c0a1a", "#a61424", "#de2a2a", "#ff5434", "#ff9a58"], TX.soft, 0.4);
  const NAVY = M(["#0c0c28", "#1c2060", "#2c48b0", "#58a0f0"], TX.soft, 1);
  const BARK = M(["#24140e", "#43281a", "#654028", "#8a5c3a", "#b08458"], TX.wood);
  const BEAK = M(["#20141c", "#46303a", "#745058", "#b48a80"], TX.soft, 1);
  const LEAF = M(["#143c20", "#236230", "#3c9040", "#6cbc50", "#b4e472"], TX.leaf);
  function crestFeather(bx, by, q, len, wd) {
    const c = Math.cos(q), s = Math.sin(q), tx = bx + c * len, ty = by + s * len;
    const mx = bx + c * len * 0.62, my = by + s * len * 0.62;
    poly([[bx - s * 1.5, by + c * 1.5], [mx - s * wd, my + c * wd], [tx - s * wd * 0.7, ty + c * wd * 0.7], [tx + c * 4, ty + s * 4], [tx + s * wd * 0.7, ty - c * wd * 0.7], [mx + s * wd, my - c * wd], [bx + s * 1.5, by - c * 1.5]], RED, 0.6, 0.45, 0.2);
    line(bx + c * 5, by + s * 5, tx - c * 5, ty - s * 5, "#ffb45c");
    for (let k = 9; k < len - 8; k += 4) { line(bx + c * k, by + s * k, bx + c * (k + 4) - s * wd * 0.6, by + s * (k + 4) + c * wd * 0.6, "#8a0c22"); line(bx + c * k, by + s * k, bx + c * (k + 4) + s * wd * 0.6, by + s * (k + 4) - c * wd * 0.6, "#8a0c22"); }
    ell(tx - c * 0.5, ty - s * 0.5, wd * 0.95, wd * 0.85, NAVY, q);
    ell(tx - c, ty - s, 1.3, 1.3, "#8ad8ff");
  }
  function scene(f, a) {
    let open = 1;
    if (f >= 18 && f < 28) { const t = (f - 18) / 10; open = 1 - t * t * (3 - 2 * t); }
    else if (f >= 28 && f < 36) open = 0;
    else if (f >= 36 && f < 44) { const t = (f - 36) / 8; open = 1 - (1 - t) * (1 - t) * (1 - t) + Math.sin(t * Math.PI) * 0.08; }
    const bob = Math.round(Math.sin(a * 2) * 1.2);
    part("branch", () => {
      tube([[24, 141], [54, 136], [96, 141], [142, 134]], 5.5, 4, BARK);
      tube([[118, 139], [132, 128], [138, 123]], 3, 1.6, BARK);
      for (let i = 0; i < 14; i++) line(20 + i * 9, 136 + hash(i, 2) * 7, 24 + i * 9, 136 + hash(i, 2) * 7, "#43281a");
      for (const [x, y, q] of [[137, 119, -0.9], [140, 128, 0.1], [30, 146, 2.2]]) { ell(x, y, 10, 5, LEAF, q); line(x - Math.cos(q) * 8, y - Math.sin(q) * 8, x + Math.cos(q) * 8, y + Math.sin(q) * 8, "#b4e472"); }
    });
    part("tail", () => {
      for (let k = 2; k >= 0; k--) poly([[96, 102 + k * 2], [142 - k * 4, 112 + k * 8], [148 - k * 6, 121 + k * 7], [139 - k * 5, 124 + k * 5], [90, 116 + k]], WING, 0.62 - k * 0.12, 0.35, 0.22);
      line(102, 107, 140, 117, "#c48844"); line(100, 113, 134, 127, "#24100c");
    });
    part("body", () => {
      ell(84, 103, 30, 25, BROWN, 0.38);
      ell(73, 110, 20, 17, BELLY, 0.4);
      for (let i = 0; i < 26; i++) { const x = 60 + hash(i, 1) * 28, y = 100 + hash(1, i) * 22; line(x, y, x + 1, y + 3, i % 2 ? "#c88a40" : "#fff0c0"); }
    }, "#251728", 0, bob);
    part("feet", () => {
      for (const x of [72, 92]) { line(x, 123, x - 1, 133, "#c87c60", 3); curve([[x - 8, 138], [x - 5, 133], [x - 1, 133], [x + 6, 135], [x + 7, 139]], "#c87c60", 2); dot(x - 8, 139, "#251728", 1); dot(x + 7, 140, "#251728", 1); }
    });
    part("wing", () => {
      poly([[82, 89], [101, 90], [118, 104], [128, 116], [108, 115], [90, 108], [80, 99]], WING, 0.55, 0.5, 0.22);
      for (let k = 0; k < 4; k++) curve([[86 + k * 3, 95 + k * 4], [103 + k * 3, 101 + k * 3], [122 - k * 2, 114 + k]], "#2a140e");
      for (let k = 0; k < 6; k++) ell(86 + k * 5, 93 + k * 2.6, 3, 2, BELLY, 0.6);
    }, "#251728", 0, bob);
    const hx = 62, hy = 79 + bob, n = 13;
    for (let j = 0; j < n; j++) {
      const i = j % 2 ? n - 1 - (j - 1) / 2 : j / 2;
      const wide = -3.12 + i * (2.98 / (n - 1)), shut = -0.34 + i * 0.022;
      const q = shut + (wide - shut) * open + Math.sin(a * 4 + i) * 0.02 * open;
      const len = 36 + 14 * open - Math.abs(i - 6) * 0.8 * open;
      part(null, () => crestFeather(hx + 6, hy - 6, q, len, 2.6 + 2.4 * open), "#3a0c1c");
    }
    part("head", () => {
      ell(62, 85, 20, 18, BROWN);
      ell(55, 93, 12, 8, BELLY, 0.25);
      curve([[46, 80], [58, 76], [72, 80], [81, 88]], "#2a140e", 3);
      curve([[47, 77], [59, 72], [70, 74]], "#e4b470", 2);
    }, "#251728", 0, bob);
    part("beak", () => {
      poly([[47, 82], [30, 86], [18, 92], [30, 91], [46, 91]], BEAK, 0.55, 0.4, 0.25);
      poly([[46, 92], [32, 93], [24, 94], [34, 97], [46, 96]], BEAK, 0.4, 0.3, 0.1);
      line(22, 92, 46, 91, "#20141c"); dot(38, 86, "#20141c");
      for (let k = 0; k < 4; k++) line(44, 90 + k, 34 - k * 2, 97 + k * 3, "#43281a");
    }, "#251728", 0, bob);
    const ey = 84 + bob;
    ell(55, ey, 5.6, 5.6, "#e4b470");
    if (f % 24 === 11) line(51, ey, 59, ey, "#251728", 2);
    else { ell(55, ey, 4.4, 4.4, "#1c0c14"); ell(55, ey + 1, 2.8, 2.4, "#4c1c1c"); ell(53.6, ey - 1.6, 1.6, 1.6, "#ffffff"); dot(57, ey + 2, "#ffc8b0"); }
    twinkle(f, 2, 40, 36, "#ffd060", 6);
    twinkle(f, 40, 112, 40, "#8ad8ff", 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return ani_royal_flycatcher_hi;
},
function(){
const food_japanese_nikumaki_onigiri_hi = (() => {
  // 甘辛い照り焼き肉で俵ご飯を巻く肉巻きおにぎり　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
  const TX = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
      }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const PLATE = M(["#7c86a8", "#aab4d0", "#d4dcf0", "#eef2fc", "#ffffff"], TX.soft, 1);
  const PORK = M(["#3a1006", "#6a2408", "#9c400c", "#c86414", "#e89228", "#ffc050", "#fff0b0"], TX.speck, 1);
  const RICE = M(["#c4b494", "#e6dabc", "#faf4e2", "#ffffff"], TX.speck);
  const ONION = M(["#14501c", "#2c8426", "#5cb830", "#a8e058", "#e4ffa8"]);
  const SESAME = M(["#c8a868", "#f4e4b0", "#fffbe4"]);
  // 俵形：左端にご飯の断面が見える
  function roll(key, cx, cy, ang) {
    part(key, () => {
      const c = Math.cos(ang), s = Math.sin(ang), L = 19, R = 18;
      cap(cx - c * L, cy - s * L, cx + c * L, cy + s * L, R, R, PORK);
      for (let k = -1; k <= 2; k++) {
        const x = cx + c * (k * 11), y = cy + s * (k * 11);
        curve([[x - 7 - s * 2, y - R + 3], [x + 1, y - 5], [x + 2, y + 6], [x - 3, y + R - 3]], "#7a2a08", 2);
        curve([[x - 5 - s * 2, y - R + 3], [x + 3, y - 5], [x + 4, y + 6], [x - 1, y + R - 3]], "#f4a834");
      }
      for (let i = 0; i < 34; i++) { const t = hash(i, cx) * 2 - 1, w = hash(cx, i) * 2 - 1; dot(cx + c * t * L - s * w * R * 0.75, cy + s * t * L + c * w * R * 0.75, i % 3 ? "#8c340a" : "#ffc050", i % 4 ? 0 : 1.2); }
      const ex = cx - c * (L + 5), ey = cy - s * (L + 5);
      ell(ex, ey, 11.5, 17, PORK, ang);
      ell(ex - 0.8, ey, 9, 14, RICE, ang);
      for (let i = 0; i < 24; i++) { const q = i * 2.4, r = Math.sqrt((i + 0.5) / 24); ell(ex - 0.8 + Math.cos(q) * r * 7, ey + Math.sin(q) * r * 11.5, 2.1, 1.4, RICE, q); line(ex + Math.cos(q) * r * 7 - 1, ey + Math.sin(q) * r * 11.5 + 2, ex + Math.cos(q) * r * 7 + 1, ey + Math.sin(q) * r * 11.5 + 2, "#cdbd9c"); }
    }, "#2c0e08");
  }
  function onion(x, y, a) { ell(x, y, 4.6, 3.2, ONION, a); ell(x, y, 2, 1.2, "#e4ffa8", a); dot(x, y, "#5cb830"); }
  function seed(x, y, a) { ell(x, y, 2.3, 1.4, SESAME, a); }
  function scene(f, a) {
    part("plate", () => {
      ell(82, 129, 68, 24, PLATE);
      ell(82, 126, 58, 18, M(["#c0c8e0", "#e4eaf8", "#fbfdff"]));
      ell(82, 127, 52, 14, "#c4cce4");
      ell(82, 128, 51, 13, M(["#d8def0", "#f2f5fd", "#ffffff"]));
      for (let i = 0; i < 30; i++) { const q = i / 30 * TAU; ell(82 + Math.cos(q) * 63, 129 + Math.sin(q) * 21, 1.8, 1.1, "#3c64b8"); }
      curve([[30, 141], [50, 148], [82, 151], [116, 148]], "#ffffff", 2);
    });
    part("sauce", () => { ell(64, 132, 26, 7, PORK); ell(110, 133, 20, 6, PORK); }, "#4a1a08");
    roll("r1", 56, 112, 0.1);
    roll("r2", 110, 114, -0.08);
    roll("r3", 85, 82, -0.04);
    part("top", () => {
      for (const [x, y, q] of [[78, 68, 0.3], [94, 66, -0.4], [103, 75, 0.6], [86, 73, -0.2], [48, 98, 0.5], [62, 96, -0.3], [112, 99, 0.2], [126, 105, -0.5]]) onion(x, y, q);
      for (let i = 0; i < 16; i++) seed(70 + hash(i, 4) * 42, 68 + hash(4, i) * 16, hash(i, 9) * 3);
      for (let i = 0; i < 9; i++) seed(42 + hash(i, 6) * 30, 98 + hash(6, i) * 13, hash(i, 2) * 3);
      for (let i = 0; i < 9; i++) seed(100 + hash(i, 7) * 30, 100 + hash(7, i) * 13, hash(i, 3) * 3);
      onion(34, 133, 0.2); onion(134, 137, -0.3); seed(76, 141, 0.5); seed(94, 143, -0.6);
    }, "#1c3a14");
    // 照りが左から右へ流れる
    const c = f * 6 - 40;
    for (let y = 60; y < 134; y++) for (let x = 30; x < 140; x++) {
      const d = x - y * 0.4 - c + 10, i = y * S + x, v = g[i];
      if (d >= 0 && d < 9 && v && (v & 255) > 90 && (v & 255) - (v >> 16 & 255) > 60) g[i] = mix(v, hex("#fff6c0"), d > 2 && d < 6 ? 0.75 : 0.35);
    }
    wisp(60, 68, 44, f, 0, "#ffffff", "#a89cb8", 4);
    wisp(92, 54, 42, f, 1, "#ffffff", "#a89cb8", 4);
    wisp(122, 76, 46, f, 2, "#ffffff", "#a89cb8", 3);
    twinkle(f, 6, 72, 75, "#ffe890", 5);
    twinkle(f, 22, 98, 110, "#ffe890", 5);
    twinkle(f, 36, 45, 104, "#ffe890", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return food_japanese_nikumaki_onigiri_hi;
}
]);
