window.pixelBatch("8561-hi",[
function(){
const body_snail_tentacles_hi = (() => {
  // 触れると引っ込むカタツムリの角目　12fps・48コマ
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
  const SKIN = R("5c2c24 8c4c34 b4744c d49c6c ecc490 fce0b4 fff4d8");
  const LEAF = R("0c3c28 186028 2c8828 4cb030 84d444 c4f070");
  const SHELL = R("3c1418 6c2c1c a04c20 d07c28 f0ac44 ffd478 fff0b4");
  const DEW = R("5cb4e4 a4e0fc e8fcff");
  const EDGE = C("#341820");
  const bumps = (x, y) => {
    const a = noise(x * 0.3, y * 0.3), b = noise(x * 0.3 - 0.5, y * 0.3 - 0.5);
    return (a - b) * 0.55;
  };
  const leaf = layer(() => {
    part(() => {
      poly(smooth([[10, 142], [30, 130], [60, 128], [100, 130], [134, 128], [154, 132], [138, 146], [104, 154], [62, 153], [30, 150], [10, 142]]), lin(LEAF, 30, 122, 90, 164, speck));
      path(smooth([[14, 142], [50, 143], [100, 141], [148, 133]]), C("#c4f070"), 2);
      for (let k = 0; k < 6; k++) {
        const x = 34 + k * 18;
        path([[x, 142], [x + 12, 133]], C("#84d444"));
        path([[x, 143], [x + 10, 150]], C("#186028"));
      }
    }, EDGE);
    part(() => {
      ell(120, 92, 31, 31, (x, y, u, v) => {
        const dx = x - 122, dy = y - 95, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx) / TAU;
        const s = Math.log(r + 2) * 1.55 - a, q = s - Math.floor(s);
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = (-0.45 * u - 0.55 * v + 0.7 * z + 0.3) / 1.25;
        if (q < 0.13) l -= 0.34; else if (q < 0.3) l += 0.14;
        return tone(SHELL, l + speck(x * 2, y) * 0.4, x, y);
      });
    }, EDGE);
  });
  function feeler(pts, r0, r1, knob, lookX) {
    part(() => tube(pts, r0, r1, ball(SKIN, bumps)), EDGE);
    const t = pts[pts.length - 1];
    part(() => ell(t[0], t[1], knob, knob, ball(SKIN)), EDGE);
    if (knob > 5) {
      part(() => ell(t[0] + lookX, t[1] - 1, knob * 0.62, knob * 0.65, C("#1c0c18")), 0);
      rect(t[0] + lookX - 3, t[1] - 4, 2, 2, C("#ffffff"));
      px(Math.round(t[0] + lookX + 1), Math.round(t[1] + 1), C("#b4744c"));
    }
  }
  function scene(f, p) {
    stamp(leaf);
    const dip = (a, len) => {
      const t = (f - a + 48) % 48;
      return t < len ? Math.pow(Math.sin(t / len * Math.PI), 0.7) : 0;
    };
    const L = 1 - 0.62 * dip(8, 18), Rr = 1 - 0.62 * dip(28, 18);
    const br = Math.sin(p);
    // 長い触角（根元から伸縮）
    for (const [bx, ex, ey, len, look] of [[76, 82, 17, Rr, 1], [48, 24, 21, L, -1]]) {
      const by = 90, x = bx + (ex - bx) * len + br * 2 * len, y = by + (ey - by) * len;
      feeler(smooth([[bx, by + 8], [bx + (x - bx) * 0.25 + (ex > bx ? -2 : 2), by + (y - by) * 0.4], [bx + (x - bx) * 0.65 - br, by + (y - by) * 0.75], [x, y]]), 7.5, 4, 8.5, look);
    }
    // 首から胴
    part(() => {
      tube(smooth([[134, 124], [112, 132], [86, 130], [66, 122]]), 8, 22, ball(SKIN, bumps));
      ell(62, 110, 34, 30, ball(SKIN, bumps));
      ell(66, 132, 36, 11, ball(SKIN, bumps));
    }, EDGE);
    part(() => {
      for (let k = 0; k < 16; k++) {
        const x = 38 + hash(k, 3) * 50, y = 90 + hash(3, k) * 12;
        ell(x, y, 1.6, 1.2, ball(SKIN));
      }
    }, 0);
    // 小さい触角
    const s = Math.sin(p * 2) * 2;
    feeler(smooth([[40, 118], [30, 120 + s * 0.3], [21, 126 + s]]), 4.5, 2.8, 3.8, 0);
    feeler(smooth([[84, 118], [94, 122 - s * 0.3], [103, 126 - s]]), 4.5, 2.8, 3.8, 0);
    // 顔
    ell(43, 119, 6, 3.5, ball(R("e4706c f89088 ffb0a0")));
    ell(81, 119, 6, 3.5, ball(R("e4706c f89088 ffb0a0")));
    const open = blinkAt(f, 36, 10) * 2;
    path([[54, 120], [58, 123 + open], [63, 121], [68, 123 + open], [72, 120]], C("#5c2c24"), 2);
    part(() => { ell(34, 100, 2.5, 5, ball(DEW), 0.5); }, C("#8c4c34"));
    px(33, 98, C("#ffffff"));
    part(() => { ell(134, 137 - Math.round(br), 6, 5, ball(DEW)); rect(131, 134 - Math.round(br), 2, 2, C("#ffffff")); }, C("#186028"));
    spark(108, 72, 6 * blinkAt(f, 14, 12));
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
return body_snail_tentacles_hi;
},
function(){
const play_mahjong_tile_wall_hi = (() => {
  // 二段に積まれた麻雀牌の緑の牌山　12fps・48コマ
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
  const IVORY = R("8c6c50 b89c78 d8c4a0 f0e4c4 fcf4dc fffef4");
  const BACK = R("043428 085c3c 108850 20ac64 4cd484 9cf0b4");
  const MAT = R("06241c 0a382c 105040 186850 248464");
  const WOOD = R("381810 5c2c18 844424 ac6834 d09450");
  const EDGE = C("#14201c");
  const UX = 16, UY = 5, DX = 20, DY = -16;
  const mat = layer(() => {
    const q = [[11, 98], [61, 58], [153, 88], [104, 140]];
    part(() => {
      poly([[11, 98], [104, 140], [104, 149], [11, 107]], lin(WOOD, 8, 94, 60, 160, wood));
      poly([[104, 140], [153, 88], [153, 96], [104, 149]], lin(WOOD, 105, 120, 180, 120, wood));
      poly(q, (x, y) => tone(MAT, 0.82 - (x + y - 120) / 230 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.28, x, y));
      path([[17, 98], [61, 63], [146, 89], [103, 134], [17, 98]], C("#248464"));
    }, EDGE);
  });
  function tile(x, y, lift, tilt) {
    const A = [x, y - lift], B = [x + UX, y + UY - lift - tilt], Cc = [B[0] + DX, B[1] + DY], D = [A[0] + DX, A[1] + DY];
    const dn = (q, h) => [q[0], q[1] + h];
    part(() => {
      poly([dn(A, 0), dn(B, 0), dn(B, 13), dn(A, 13)], (i, j) => {
        const k = j - (A[1] + (B[1] - A[1]) * (i - x) / UX);
        if (k < 5) return tone(BACK, 0.62 - (i - x) / 80 - (k < 1 ? -0.3 : 0), i, j);
        return tone(IVORY, 0.78 - (k - 5) / 26 - (i - x) / 90, i, j);
      });
      poly([B, Cc, dn(Cc, 13), dn(B, 13)], (i, j) => {
        const k = j - (B[1] + DY * (i - B[0]) / DX);
        if (k < 5) return tone(BACK, 0.3, i, j);
        return tone(IVORY, 0.36 - (k - 5) / 40, i, j);
      });
      poly([A, B, Cc, D], (i, j) => tone(BACK, 0.82 - (i - x) / 70 - (y - lift - j) / 90 + speck(i, j) * 0.4, i, j));
      line(A[0] + 1, A[1], B[0] - 1, B[1], C("#9cf0b4"));
      line(A[0] + 2, A[1] - 1, D[0] - 1, D[1] + 1, C("#4cd484"));
      line(A[0], A[1] + 5, B[0], B[1] + 5, C("#085c3c"));
    }, EDGE);
  }
  function die(x, y, pips, red) {
    part(() => {
      poly([[x, y], [x + 11, y + 3], [x + 11, y + 15], [x, y + 12]], lin(IVORY, x, y, x + 14, y + 18));
      poly([[x + 11, y + 3], [x + 18, y - 3], [x + 18, y + 9], [x + 11, y + 15]], lin(IVORY, x - 6, y, x + 22, y + 8));
      poly([[x, y], [x + 7, y - 6], [x + 18, y - 3], [x + 11, y + 3]], C("#fffef4"));
      line(x, y, x + 11, y + 3, C("#d8c4a0"));
    }, EDGE);
    if (red) ell(x + 9, y - 1.5, 3, 2, C("#d4283c"));
    else for (const [a, b] of [[5, -2], [12, -2]]) ell(x + a, y + b, 1.5, 1, C("#202c54"));
    for (let k = 0; k < pips; k++) ell(x + 3 + (k % 2) * 5, y + 4 + k * 2.2, 1.3, 1.3, C("#202c54"));
  }
  function scene(f, p) {
    stamp(mat);
    const up = f < 8 ? 0 : f < 18 ? Math.sin((f - 8) / 10 * Math.PI / 2) : f < 32 ? 1 : f < 42 ? 0.5 + 0.5 * Math.cos((f - 32) / 10 * Math.PI) : 0;
    const lift = Math.round(up * 22), tilt = Math.round(up * 6);
    for (let i = 0; i < 6; i++) {
      const x = 22 + i * UX, y = 78 + i * UY;
      tile(x, y + 13, 0, 0);
      if (i < 5) tile(x, y, 0, 0);
    }
    if (lift > 2) {
      part(() => poly([[105, 108], [120, 113], [136, 100], [122, 95]], C("#0a382c")), 0);
    }
    tile(22 + 5 * UX, 78 + 5 * UY, lift, tilt);
    die(28, 128, 3, true);
    die(56, 137, 2, false);
    if (up > 0.9) {
      const fl = Math.round(Math.sin(p * 3));
      spark(104, 72 + fl, 7 * blinkAt(f, 18, 12));
      spark(147, 84 - fl, 5 * blinkAt(f, 24, 10));
    }
    spark(46, 68, 4 * blinkAt(f, 40, 10));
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
return play_mahjong_tile_wall_hi;
},
function(){
const appl_electric_cheese_grater_hi = (() => {
  // チーズを細く削り出す電動チーズ削り器　12fps・48コマ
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
  const CREAM = R("7c5c48 a8886c d0b490 ecd8b0 fcf0d0 fffcec");
  const STEEL = R("2c2e4a 4c5474 76829e a6b2c8 d6e0ee ffffff");
  const RED = R("5c0c1c 941820 cc2c2c f05440 ff9474");
  const CHEESE = R("9c5404 cc8008 f0ac10 ffd028 ffe868 fff8b8");
  const PLATE = R("8484ac b0b4d4 dce0f0 f8f8ff ffffff");
  const EDGE = C("#2c1c28");
  const base = layer(() => {
    part(() => {
      ell(52, 143, 43, 10, ball(PLATE));
      ell(52, 141, 34, 6.5, lin(PLATE, 52, 150, 52, 130));
    }, EDGE);
    part(() => { rect(84, 141, 12, 9, cyl(STEEL, 84, 96)); rect(136, 141, 12, 9, cyl(STEEL, 136, 148)); }, EDGE);
    part(() => {
      poly(smooth([[80, 56], [92, 40], [118, 36], [142, 42], [152, 62], [152, 128], [146, 142], [116, 145], [86, 142], [80, 128], [80, 56]]), (x, y) => {
        let v = 0.86 - Math.pow((x - 102) / 62, 2) - (y - 36) / 260;
        if (x > 147) v += 0.2;
        return tone(CREAM, v, x, y);
      });
      path(smooth([[85, 122], [84, 68], [88, 52], [98, 43], [114, 41]]), C("#fffcec"), 2);
      line(81, 128, 151, 128, C("#a8886c"), 2);
      for (let k = 0; k < 5; k++) rect(112 + k * 6, 112, 3, 11, C("#7c5c48"));
    }, EDGE);
    part(() => { ell(122, 72, 14, 14, ball(STEEL)); ell(122, 72, 10, 10, ball(R("8c1420 c02830 e84c40 ff8c70"))); rect(117, 66, 4, 3, C("#ffd0c0")); }, EDGE);
    part(() => rect(103, 94, 40, 10, lin(CREAM, 103, 108, 103, 92)), EDGE);
    // 投入口の筒
    part(() => {
      rect(40, 40, 30, 32, (x, y) => tone(STEEL, 0.94 - Math.abs(x - 49) / 30, x, y));
      rect(44, 44, 22, 28, (x, y) => tone(CHEESE, 0.72 - (x - 44) / 50 - (hash(x / 3, y / 3) > 0.84 ? 0.3 : 0), x, y));
      rect(38, 37, 34, 6, cyl(CREAM, 38, 72));
      line(42, 46, 42, 68, C("#ffffff"), 2);
    }, EDGE);
  });
  function scene(f, p) {
    stamp(base);
    const push = Math.round(5 * (0.5 - 0.5 * Math.cos(p * 2)));
    part(() => {
      rect(51, 22 + push, 9, 17 - push, cyl(CREAM, 51, 60));
      rect(40, 19 + push, 30, 5, cyl(STEEL, 40, 70));
    }, EDGE);
    part(() => {
      rect(43, 13 + push, 24, 6, cyl(RED, 43, 67));
      ell(55, 13 + push, 12, 4.5, ball(RED));
      line(48, 11 + push, 55, 10 + push, C("#ffd0c0"), 2);
    }, EDGE);
    // 回転ドラム
    const off = f * 2.5;
    part(() => {
      rect(24, 72, 58, 36, (x, y) => {
        const v = (y - 72) / 36, th = Math.asin(Math.max(-1, Math.min(1, v * 2 - 1)));
        let l = 0.92 - Math.abs(v - 0.3) * 1.3 + brush(x, y);
        if (v > 0.9) l += 0.2;
        const row = th * 14 + off, ri = Math.floor(row / 8), ry = row - ri * 8;
        const hx = ((x + ((ri % 2 + 2) % 2) * 6) % 12);
        if (hx >= 3 && hx < 8 && ry < 3.6) return ry < 1.4 ? C("#2c2e4a") : C("#ffffff");
        return tone(STEEL, l, x, y);
      });
    }, EDGE);
    part(() => {
      ell(25, 90, 8, 18, ball(STEEL, brush));
      ell(24, 90, 4.5, 11, ball(R("4c5474 76829e a6b2c8 d6e0ee")));
      const a = f / 48 * TAU * 4;
      line(24 - Math.cos(a) * 3, 90 - Math.sin(a) * 9, 24 + Math.cos(a) * 3, 90 + Math.sin(a) * 9, C("#2c2e4a"), 3);
      ell(24, 90, 2, 3, ball(STEEL));
    }, EDGE);
    part(() => { rect(78, 68, 8, 44, cyl(CREAM, 76, 88)); rect(34, 106, 42, 5, lin(STEEL, 34, 104, 34, 114)); }, EDGE);
    // 削りチーズ
    part(() => {
      for (const [x, y, rx, ry] of [[52, 137, 25, 7], [50, 132, 17, 7], [53, 126, 9, 6]]) {
        ell(x, y, rx, ry, (a, b, u, v) => tone(CHEESE, 0.56 - v * 0.3 - u * 0.2 + (noise((a + b) * 0.6, (a - b) * 0.18) - 0.5) * 0.9, a, b));
      }
      for (let k = 0; k < 14; k++) {
        const x = 32 + hash(k, 2) * 40, y = 130 + hash(2, k) * 10;
        path([[x, y], [x + 3, y - 2], [x + 6, y - 1]], k % 2 ? C("#fff8b8") : C("#ffd028"));
      }
    }, C("#8c4808"));
    for (let k = 0; k < 13; k++) {
      const t = (f / 16 + hash(k, 7)) % 1;
      const x = 36 + (k * 17) % 36 + Math.sin(t * 5 + k) * 3, y = 112 + t * t * 18;
      part(() => path([[x, y], [x + 2, y + 2], [x + 1, y + 5]], k % 3 ? C("#ffd028") : C("#fff8b8"), 2), C("#9c5404"));
    }
    const on = f % 24 < 16;
    part(() => ell(110, 99, 3, 2.6, C(on ? "#60f088" : "#1c7c48")), EDGE);
    if (on) px(109, 98, C("#ffffff"));
    rect(120, 98, 16, 2, C("#a8886c"));
    spark(31, 77, 5 * blinkAt(f, 4, 12));
    spark(143, 52, 5 * blinkAt(f, 28, 12));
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
return appl_electric_cheese_grater_hi;
},
function(){
const stat_wax_seal_warmer_stove_hi = (() => {
  // 封蝋スプーンを温める小さな木製蝋炉　12fps・48コマ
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
  const WOOD = R("2c100c 4c2010 743818 9c5824 c47c38 e4a85c fcd090");
  const BRASS = R("482408 7c4c0c b07c18 e0ac30 fcd458 fff0a0 fffbe0");
  const WAX = R("3c0414 70081c ac1424 dc2c30 f85c48 ffa890");
  const CANDLE = R("9c8ca0 c8bccc e8e4ec ffffff");
  const FIRE = R("e03c08 ff7c10 ffb420 ffe450 fff8c0 ffffff");
  const EDGE = C("#24101c");
  const stove = layer(() => {
    part(() => { ell(62, 141, 45, 11, ball(WOOD, wood)); rect(17, 132, 91, 9, cyl(WOOD, 17, 108, wood)); ell(62, 132, 45, 10, lin(WOOD, 30, 118, 96, 148, wood)); }, EDGE);
    part(() => {
      rect(30, 82, 64, 48, cyl(WOOD, 28, 98, woodV));
      ell(62, 130, 32, 7, cyl(WOOD, 28, 98));
      for (const x of [38, 86]) line(x, 86, x, 132, C("#4c2010"));
    }, EDGE);
    part(() => {
      rect(28, 84, 68, 6, cyl(BRASS, 28, 96));
      rect(28, 124, 68, 5, cyl(BRASS, 28, 96));
      for (let x = 34; x < 94; x += 14) { px(x, 86, C("#fffbe0")); px(x, 126, C("#fffbe0")); }
    }, EDGE);
    part(() => { ell(62, 82, 33, 9, lin(WOOD, 40, 72, 82, 94, wood)); ell(62, 82, 23, 6, C("#2c100c")); }, EDGE);
    // 炉の口
    part(() => {
      ell(62, 108, 19, 16, ball(BRASS));
      rect(43, 108, 39, 14, cyl(BRASS, 43, 82));
      ell(62, 108, 16, 13, C("#341008"));
      rect(46, 108, 33, 14, C("#341008"));
    }, EDGE);
  });
  function scene(f, p) {
    stamp(stove);
    const fl = Math.sin(p * 4) * 1.2 + Math.sin(p * 7) * 0.8;
    // 炉内の灯り
    part(() => {
      for (let y = 98; y < 120; y++) for (let x = 48; x < 77; x++) {
        const d = Math.hypot((x - 62) / 15, (y - 105) / 13) + fl * 0.02;
        if (d < 1) px(x, y, tone(R("341008 541808 80280c b44c10 e07c18"), 1 - d, x, y));
      }
    }, 0);
    part(() => {
      rect(53, 112, 19, 10, cyl(CANDLE, 51, 74));
      ell(62, 112, 9.5, 3, C("#ffffff"));
      rect(51, 119, 23, 4, cyl(R("5c6484 9098b4 d0d8ec ffffff"), 51, 74));
    }, C("#541808"));
    line(62, 110, 62, 112, C("#24101c"), 2);
    part(() => {
      poly(smooth([[62 + fl, 93 + fl * 0.5], [66.5 + fl * 0.3, 103], [66, 108], [62, 111], [58, 108], [57.5 + fl * 0.3, 103], [62 + fl, 93 + fl * 0.5]]), (x, y) => tone(FIRE, (y - 92) / 19 - Math.abs(x - 62) / 14 + 0.12, x, y));
      ell(62, 107, 2, 3, C("#ffffff"));
    }, C("#c43008"));
    // 真鍮スプーン
    part(() => {
      tube(smooth([[82, 71], [96, 68], [110, 58], [122, 49]]), 4.5, 3, ball(BRASS));
    }, EDGE);
    part(() => {
      cap(120, 51, 146, 33, 6, 7.5, ball(WOOD, wood));
      cap(118, 52, 122, 49, 5.5, 5.5, ball(BRASS));
      ell(148, 31, 5, 5, ball(BRASS));
    }, EDGE);
    part(() => {
      ell(62, 72, 27, 13, ball(BRASS));
      ell(62, 68, 27, 9, lin(BRASS, 84, 78, 40, 58));
      ell(62, 68, 23, 7, C("#482408"));
    }, EDGE);
    part(() => {
      ell(62, 69, 22.5, 6, (x, y, u, v) => {
        const w = Math.sin(x * 0.25 + p * 2) * 0.08;
        return tone(WAX, 0.52 - v * 0.2 - u * 0.15 + w + (Math.abs(u * u + v * v - 0.5) < 0.1 && v > 0 ? 0.22 : 0), x, y);
      });
      const gx = 50 + Math.round(Math.sin(p) * 7);
      cap(gx, 67, gx + 7, 66, 1.6, 1, C("#ffa890"));
      px(gx + 1, 66, C("#ffffff")); px(gx + 2, 66, C("#ffffff"));
      const bub = (f % 16) / 16;
      ell(73, 70, 1 + bub * 2, 0.8 + bub * 1.2, ball(WAX));
    }, C("#70081c"));
    // 印章と封蝋
    part(() => {
      ell(130, 140, 17, 7, ball(BRASS));
      rect(120, 128, 21, 12, cyl(BRASS, 119, 142));
      ell(130, 128, 10.5, 4, ball(BRASS));
    }, EDGE);
    part(() => {
      tube([[130, 126], [130, 116], [130, 108]], 6, 4, ball(WOOD, woodV));
      ell(130, 103, 9.5, 9.5, ball(WOOD, wood));
      rect(124, 122, 13, 4, cyl(BRASS, 124, 137));
    }, EDGE);
    for (const [x, y, r] of [[105, 147, 6], [18, 148, 5], [30, 151, 3.5]]) {
      part(() => { ell(x, y, r, r * 0.65, ball(WAX)); px(x - 2, y - 2, C("#ffa890")); }, EDGE);
    }
    for (let k = 0; k < 2; k++) {
      const t = (f / 48 + k * 0.5) % 1;
      const pts = [];
      for (let i = 0; i < 6; i++) pts.push([48 + k * 24 + Math.sin(i * 1.1 - p * 2 + k) * 3, 56 - t * 22 - i * 3]);
      if (t < 0.85) part(() => path(pts.slice(0, 2 + Math.round(4 * Math.sin(t / 0.85 * Math.PI))), C("#e8e4f4"), 2), C("#8c84ac"));
    }
    spark(42, 76, 5 * blinkAt(f, 8, 12));
    spark(142, 100, 5 * blinkAt(f, 30, 12));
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
return stat_wax_seal_warmer_stove_hi;
},
function(){
const furn_vinyl_listening_stand_hi = (() => {
  // レコードを前面に飾る木製リスニング台　12fps・48コマ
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
  const WOOD = R("2c100c 4a200e 6c3414 944c1c b86c2c d89448 f4bc70");
  const DISC = R("08060e 16121e 282436 444058 6c6888");
  const SKY = R("2c1454 5c2070 a83470 e45858 fc8c40 ffc44c ffec8c");
  const PAPER = R("8c7c70 bcae9c e4d8c4 fcf4e4");
  const LEAF = R("0c3c28 186830 30983c 58c448 a4e878");
  const EDGE = C("#1c0c18");
  const SPINE = ["d4384c", "f08c2c", "f4d444", "3ca464", "2c8cc4", "4454b4", "8c48ac", "e4dcc8", "c85c80", "30a0a0", "a82838", "282c44"].map(h => {
    const n = C("#" + h), k = q => {
      const c = [n & 255, n >>> 8 & 255, n >>> 16 & 255].map(v => Math.max(0, Math.min(255, Math.round(q < 1 ? v * q : v + (255 - v) * (q - 1)))));
      return (0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
    };
    return [k(0.45), k(0.68), k(0.86), n, k(1.35)];
  });
  const rack = layer(() => {
    part(() => {
      cap(26, 132, 19, 152, 5, 3, ball(WOOD, woodV));
      cap(138, 132, 145, 152, 5, 3, ball(WOOD, woodV));
    }, EDGE);
    part(() => {
      rect(17, 80, 130, 56, lin(WOOD, 40, 60, 100, 170, wood));
      rect(24, 92, 116, 37, C("#1c0c10"));
      rect(24, 92, 116, 4, C("#10060a"));
    }, EDGE);
    part(() => {
      rect(12, 78, 140, 9, lin(WOOD, 12, 74, 40, 100, wood));
      line(13, 79, 150, 79, C("#f4bc70"));
      rect(17, 129, 130, 7, lin(WOOD, 17, 126, 40, 142, wood));
    }, EDGE);
    part(() => { rect(17, 87, 7, 42, cyl(WOOD, 17, 25, woodV)); rect(140, 87, 7, 42, cyl(WOOD, 139, 147, woodV)); }, EDGE);
  });
  function scene(f, p) {
    stamp(rack);
    // 立て掛けたジャケットと顔を出すレコード
    const slide = Math.round(3 * (0.5 - 0.5 * Math.cos(p)));
    const dx = 98 + slide;
    part(() => {
      ell(dx, 46, 31, 31, (x, y, u, v) => {
        const r = Math.sqrt(u * u + v * v), a = Math.atan2(v, u);
        if (r < 0.34) return tone(R("a83c18 e46424 ffa03c ffd078"), 0.7 - u - v * 0.7, x, y);
        const sheen = Math.pow(Math.abs(Math.cos(a + 0.7 + Math.sin(p) * 0.12)), 10);
        return tone(DISC, 0.22 + sheen * 0.55 + ((r * 31 | 0) % 3 === 0 ? 0.15 : 0), x, y);
      });
      ell(dx, 46, 3, 3, C("#e4d8c4"));
      ell(dx, 46, 1.2, 1.2, C("#1c0c18"));
    }, EDGE);
    part(() => {
      rect(30, 14, 68, 64, lin(PAPER, 30, 14, 60, 90));
      for (let y = 19; y < 73; y++) for (let x = 35; x < 93; x++) {
        let c = tone(SKY, (y - 19) / 40, x, y);
        const sun = Math.hypot(x - 64, y - 45);
        if (sun < 13) c = (y > 45 && (y - 45) % 4 < 1) ? c : tone(R("fc7c40 ffb43c ffe468 fffbc8"), 1 - (y - 32) / 26, x, y);
        const hill = 56 + Math.sin(x * 0.09 + 1) * 5 + noise(x * 0.2, 3) * 3;
        if (y > hill) c = tone(R("200c3c 3c1858 5c2874"), 1 - (y - hill) / 8, x, y);
        if (y > 62) c = tone(R("18103c 2c2468 544498 e47c60"), (hash(x / 5, y) > 0.7 && Math.abs(x - 64) < 14 - (y - 62) * 0.4) ? 1 : 0.5 - (y - 62) / 30, x, y);
        px(x, y, c);
      }
      path([[42, 26], [45, 24], [48, 26], [51, 24], [54, 26]], C("#2c1454"));
    }, EDGE);
    // 光沢
    const sh = (f / 48) * 190 - 40;
    for (let y = 15; y < 77; y++) for (const [o, c] of [[0, "#ffffff"], [1, "#ffffff"], [2, "#fff4c0"], [6, "#fff4c0"]]) {
      const x = Math.round(sh - (y - 15) * 0.6 + o);
      if (x > 30 && x < 97) px(x, y, C(c));
    }
    // レコードの背
    let x = 26;
    for (let i = 0; x < 134; i++) {
      const w = 4 + (hash(i, 5) * 4 | 0), h = 29 + (hash(5, i) * 5 | 0), col = SPINE[i % SPINE.length];
      if (i === 12) { x += 4; }
      const up = i === 7 ? Math.round(blinkAt(f, 14, 24) * 7) : 0;
      const lean = i === 11 ? 4 : 0;
      const ww = Math.min(w, 137 - x);
      part(() => {
        poly([[x + lean, 129 - h - up], [x + ww - 1 + lean, 129 - h - up], [x + ww - 1, 128 - up], [x, 128 - up]], (a, b) => col[b < 129 - h - up + 2 ? 4 : a - x < 2 ? 3 : a - x > ww - 3 ? 1 : 2]);
        if (ww > 4) {
          rect(x + 1 + lean * 0.7, 129 - h + 5 - up, ww - 2, 2, col[4]);
          rect(x + 1 + lean * 0.4, 129 - h + 11 - up, ww - 2, 8, (a, b) => (b & 1) ? col[0] : col[3]);
          rect(x + 1, 121 - up, ww - 2, 2, C("#fcf4e4"));
        }
      }, EDGE);
      x += w + (i === 11 ? 5 : 0);
    }
    // 小さな鉢植え
    const sw = Math.sin(p) * 2;
    part(() => {
      for (const [ex, ey, a] of [[131, 55, -0.6], [141, 51, 0.1], [148, 59, 0.8], [136, 62, -0.9]]) {
        line(139, 70, ex + sw * 0.5, ey + 3, C("#186830"), 2);
        ell(ex + sw * 0.5, ey, 4, 7.5, ball(LEAF), a);
      }
    }, EDGE);
    part(() => {
      poly([[131, 66], [148, 66], [145, 78], [134, 78]], cyl(R("7c2c1c ac4828 d46c3c f49c64"), 130, 149));
      rect(129, 64, 21, 4, cyl(R("7c2c1c ac4828 d46c3c f49c64"), 129, 150));
    }, EDGE);
    spark(33, 17, 6 * blinkAt(f, 20, 12));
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
return furn_vinyl_listening_stand_hi;
},
function(){
const dev_vinyl_cleaning_machine_hi = (() => {
  // レコード盤の埃を洗う卓上超音波洗浄機　12fps・48コマ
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
  const SILVER = R("343650 565e7c 8490aa b4c0d4 dce6f2 ffffff");
  const BLK = R("0a0810 14121c 24222e 3a3848 5c5a70");
  const DISC = R("08060e 141020 241e30 40384c 686078 9c94ac");
  const WATER = R("104478 1868a0 2890c4 48bcdc 8ce0ec d8fcff");
  const LABEL = R("8c2c10 c84c18 f47c24 ffac44 ffd884");
  const EDGE = C("#140c1c");
  const CX = 82, CY = 66;
  function disc(f, p, under) {
    const a0 = f / 48 * TAU;
    ell(CX, CY, 54, 54, (x, y, u, v) => {
      if (under ? y < 98 : y >= 98) return 0;
      const r = Math.sqrt(u * u + v * v), a = Math.atan2(v, u);
      let c;
      if (r < 0.33) {
        let q = 0.66 - u - v;
        const la = ((a - a0) / TAU % 1 + 1) % 1;
        if (la < 0.09 && r > 0.1) q = 1;
        else if (r > 0.2 && r < 0.26 && la > 0.3 && la < 0.72) q = 0.05;
        if (r > 0.3) q = 0.9;
        c = tone(under ? WATER : LABEL, q, x, y);
      } else {
        const sheen = Math.pow(Math.abs(Math.cos(a + 0.78)), 12);
        let q = 0.16 + sheen * 0.62 + ((r * 54 | 0) % 3 === 0 ? 0.14 : 0);
        if (r > 0.96) q = 0.7 - (u + v) * 0.3;
        const ga = ((a - a0) / TAU % 1 + 1) % 1;
        if (ga < 0.015 && r > 0.45 && r < 0.9) q += 0.3;
        c = under ? tone(R("0c2040 143860 1c5484 2c78a4 58a8c8"), q, x, y) : tone(DISC, q, x, y);
      }
      return c;
    });
  }
  const body = layer(() => {
    part(() => { rect(18, 147, 16, 6, cyl(BLK, 18, 34)); rect(130, 147, 16, 6, cyl(BLK, 130, 146)); }, EDGE);
    part(() => {
      rect(12, 92, 140, 56, lin(SILVER, 30, 80, 70, 170, brush));
      rect(12, 124, 140, 24, lin(BLK, 30, 120, 50, 156, brush));
      line(13, 124, 150, 124, C("#ffffff"));
    }, EDGE);
  });
  function scene(f, p) {
    part(() => disc(f, p, false), EDGE);
    stamp(body);
    // 水槽の透明窓
    part(() => {
      rect(22, 96, 120, 25, (x, y) => tone(WATER, 0.62 - (y - 96) / 40 + (noise(x * 0.12 + f * 0, y * 0.2) - 0.5) * 0.12, x, y));
      disc(f, p, true);
      for (let x = 22; x < 142; x++) {
        const h = Math.round(Math.sin(x * 0.19 + p * 3) * 1.3);
        for (let y = 96; y < 100 + h; y++) px(x, y, C(y < 98 + h ? "#d8fcff" : "#8ce0ec"));
      }
      line(28, 118, 40, 102, C("#8ce0ec"), 3);
      line(36, 119, 44, 108, C("#8ce0ec"), 1);
    }, EDGE);
    for (let k = 0; k < 16; k++) {
      const t = (f / 24 + hash(k, 1)) % 1;
      const x = 30 + (k * 37) % 106 + Math.sin(t * 8 + k) * 1.5, y = 120 - t * 21, r = 0.8 + hash(1, k) * 1.8;
      ell(x, y, r, r, C("#d8fcff"));
      if (r > 1.6) { ell(x, y, r - 1, r - 1, C("#8ce0ec")); px(Math.round(x - 1), Math.round(y - 1), C("#ffffff")); }
    }
    // 水槽の縁と支持アーム
    part(() => {
      rect(12, 88, 140, 7, lin(SILVER, 40, 82, 60, 102, brush));
      rect(14, 89, 134, 2, C("#ffffff"));
    }, EDGE);
    part(() => {
      tube(smooth([[146, 90], [146, 66], [128, 58], [CX + 8, CY - 2]]), 4.5, 3.5, ball(SILVER, brush));
      rect(140, 84, 13, 8, cyl(SILVER, 140, 153));
    }, EDGE);
    part(() => {
      ell(CX, CY, 9, 9, ball(SILVER));
      ell(CX, CY, 5, 5, ball(BLK));
      const a = f / 48 * TAU;
      line(CX - Math.cos(a) * 3, CY - Math.sin(a) * 3, CX + Math.cos(a) * 3, CY + Math.sin(a) * 3, C("#dce6f2"), 2);
    }, EDGE);
    // 操作部
    part(() => {
      rect(52, 129, 48, 14, C("#082c24"));
      for (let i = 0; i < 10; i++) {
        const h = 2 + Math.round((Math.sin(p * 2 + i * 0.8) * 0.5 + 0.5) * 7);
        rect(55 + i * 4.4, 141 - h, 3, h, C(i < 7 ? "#40e8a0" : "#c8fc60"));
      }
    }, C("#8490aa"));
    for (const x of [30, 122]) {
      part(() => { ell(x, 136, 8.5, 8.5, ball(SILVER, brush)); ell(x, 136, 4.5, 4.5, ball(SILVER)); }, EDGE);
      const a = x < 80 ? -2.2 : -0.7;
      line(x + Math.cos(a) * 3, 136 + Math.sin(a) * 3, x + Math.cos(a) * 7, 136 + Math.sin(a) * 7, C("#140c1c"), 2);
    }
    part(() => ell(139, 136, 2.8, 2.8, C(f % 16 < 10 ? "#ff5c48" : "#8c2420")), EDGE);
    spark(42, 97, 5 * blinkAt(f, 4, 12));
    spark(120, 99, 5 * blinkAt(f, 28, 12));
    spark(48, 32, 6 * blinkAt(f, 16, 14));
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
return dev_vinyl_cleaning_machine_hi;
},
function(){
const street_park_water_wheel_play_hi = (() => {
  // 水を汲み上げて流す公園の木製水遊び樋　12fps・48コマ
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
  const WOOD = R("2c1008 4c2010 763818 a05824 c87c34 e8a854 ffd088");
  const WATER = R("14408c 1c68bc 2894dc 50bcf0 94e0fc dcfaff");
  const STONE = R("403c54 625e78 8a869c b4b0c2 dcd8e4 f8f6fc");
  const LEAF = R("0c3c24 1c6c2c 34a034 64c840 b0ec68");
  const IRON = R("1c1a2c 3c3a50 68667e a09eb4 e0e0ec");
  const EDGE = C("#22101c");
  const posts = layer(() => {
    for (const [x, y] of [[56, 50], [100, 58], [94, 90], [128, 98]]) {
      part(() => {
        rect(x, y, 8, 140 - y, cyl(WOOD, x, x + 8, woodV));
        rect(x - 1, y + 14, 10, 3, cyl(IRON, x - 1, x + 9));
      }, EDGE);
    }
    part(() => cap(58, 98, 100, 128, 3, 3, ball(WOOD, wood)), EDGE);
    part(() => ell(83, 139, 68, 13, ball(STONE, speck)), EDGE);
  });
  function trough(x0, y0, x1, y1, f, p) {
    const at = x => y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    part(() => poly([[x0 + 3, y0 - 8], [x1 + 3, y1 - 8], [x1, y1 - 1], [x0, y0 - 1]], lin(WOOD, x0, y0 - 20, x0, y0 + 14, wood)), EDGE);
    part(() => poly([[x0 + 1, y0 - 5], [x1 + 1, y1 - 5], [x1, y1 + 2], [x0, y0 + 2]], (x, y) => {
      const w = (x - f * 2 + (y - at(x)) * 2 + 480) % 16;
      return tone(WATER, 0.56 + (w < 4 ? 0.3 : w > 11 ? -0.12 : 0) - (y - at(x)) / 30, x, y);
    }), 0);
    part(() => {
      poly([[x0, y0], [x1, y1], [x1, y1 + 9], [x0, y0 + 9]], (x, y) => {
        const k = y - at(x);
        return tone(WOOD, 0.78 - k / 17 + wood(x, k + y0) + (k < 1.5 ? 0.2 : 0), x, y);
      });
      for (let x = x0 + 6; x < x1; x += 15) { ell(x, at(x) + 5, 1.4, 1.4, C("#3c3a50")); px(Math.round(x - 1), Math.round(at(x) + 4), C("#e0e0ec")); }
    }, EDGE);
  }
  function fall(x, y0, y1, w, f) {
    part(() => {
      for (let y = y0; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0), sx = Math.round(x + Math.pow(t, 0.55) * 8);
        for (let i = 0; i < w; i++) {
          const s = (y - f * 3 + Math.floor(hash(i >> 1, 3) * 12) + 480) % 12;
          px(sx + i, y, C(s < 3 ? "#dcfaff" : s < 6 ? "#94e0fc" : i < 2 ? "#50bcf0" : "#2894dc"));
        }
      }
    }, C("#1c68bc"));
    for (let k = 0; k < 6; k++) {
      const t = (f / 12 + k / 6) % 1, a = -Math.PI * (0.12 + hash(k, x) * 0.76);
      const dx = x + 8 + w / 2 + Math.cos(a) * t * 12, dy = y1 + Math.sin(a) * t * 16 + t * t * 13;
      part(() => ell(dx, dy, 1.6, 1.6, C("#dcfaff")), C("#2894dc"));
    }
  }
  function scene(f, p) {
    stamp(posts);
    trough(62, 40, 108, 52, f, p);
    fall(106, 54, 80, 8, f);
    trough(92, 84, 130, 93, f, p);
    fall(128, 95, 130, 7, f);
    // 水車
    const cx = 54, cy = 91, a = f / 48 * TAU / 4;
    for (let k = 0; k < 8; k++) {
      const t = a + k * TAU / 8, c = Math.cos(t), s = Math.sin(t);
      part(() => {
        const pt = (r, o) => [cx + c * r - s * o, cy + s * r + c * o];
        poly([pt(31, -3), pt(40, -3), pt(40, 8), pt(37, 8), pt(35, 2), pt(31, 2)], lin(WOOD, cx - 30, cy - 40, cx + 40, cy + 40, wood));
      }, EDGE);
    }
    part(() => {
      for (let y = cy - 36; y <= cy + 36; y++) for (let x = cx - 36; x <= cx + 36; x++) {
        const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        if (r > 34 || r < 26) continue;
        px(x, y, tone(WOOD, 0.62 - (dx + dy) / 100 + (r > 32 ? 0.2 : r < 28 ? -0.18 : 0) + wood(Math.atan2(dy, dx) * 30, r), x, y));
      }
    }, EDGE);
    for (let k = 0; k < 8; k++) {
      const t = a + k * TAU / 8 + TAU / 16;
      part(() => cap(cx, cy, cx + Math.cos(t) * 28, cy + Math.sin(t) * 28, 2.8, 2.8, ball(WOOD)), EDGE);
      ell(cx + Math.cos(t) * 30, cy + Math.sin(t) * 30, 1.3, 1.3, C("#3c3a50"));
    }
    part(() => { ell(cx, cy, 9, 9, ball(WOOD, wood)); ell(cx, cy, 4.5, 4.5, ball(IRON)); px(cx - 2, cy - 2, C("#ffffff")); }, EDGE);
    const h = a * 4;
    part(() => cap(cx, cy, cx + Math.cos(h) * 12, cy + Math.sin(h) * 12, 1.8, 1.8, ball(IRON)), EDGE);
    part(() => ell(cx + Math.cos(h) * 12, cy + Math.sin(h) * 12, 3.5, 3.5, ball(R("8c1420 c02830 ec4c44 ff9474"))), EDGE);
    // 水受け
    part(() => {
      ell(90, 135, 58, 9, (x, y, u, v) => {
        const d = Math.hypot((x - 152) / 1.6, (y - 133) * 3), d2 = Math.hypot(x - 58, (y - 136) * 3.5);
        const w = Math.sin(Math.min(d, d2) * 0.6 - p * 4);
        return tone(WATER, 0.55 - v * 0.2 + (w > 0.8 ? 0.3 : 0), x, y);
      });
    }, EDGE);
    part(() => {
      for (let k = 0; k < 11; k++) {
        const x = 28 + k * 11.4, y = 144 + Math.sin(k / 10 * Math.PI) * 6;
        ell(x, y - 1, 7.5, 5.5, ball(STONE, speck));
      }
    }, EDGE);
    part(() => { for (const [x, y, t] of [[19, 135, -0.8], [23, 130, -0.2], [28, 135, 0.6], [144, 141, 0.7], [138, 145, -0.5]]) ell(x + Math.sin(p) * 0.8, y, 3.5, 7, ball(LEAF), t); }, EDGE);
    spark(122, 82, 5 * blinkAt(f, 6, 12));
    spark(150, 122, 5 * blinkAt(f, 28, 12));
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
return street_park_water_wheel_play_hi;
},
function(){
const sci_tensegrity_table_model_hi = (() => {
  // 糸の張力だけで宙に浮かぶテンセグリティ　12fps・48コマ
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
  const WOOD = R("482008 743810 a45c1c cc842c eca848 ffcc70 ffeaac");
  const BRASS = R("5c3008 946010 cc9820 f4cc44 fff094 ffffe0");
  const PLATE = R("241c30 3c3450 5c5474 8880a0 bcb4cc");
  const EDGE = C("#2c1420");
  function board(y) {
    const A = [14, y], B = [104, y + 22], Cc = [150, y - 20];
    const th = 9;
    part(() => {
      poly([A, B, [B[0], B[1] + th], [A[0], A[1] + th]], (i, j) => {
        const k = j - (y + (i - 14) * 22 / 90);
        return tone(WOOD, 0.46 - k / 30 + wood(i, k * 2) * 0.7, i, j);
      });
      poly([B, Cc, [Cc[0], Cc[1] + th], [B[0], B[1] + th]], (i, j) => {
        const k = j - (B[1] - (i - 104) * 42 / 46);
        return tone(WOOD, 0.24 - k / 40 + wood(i, k * 2) * 0.6, i, j);
      });
      poly([A, B, Cc], (i, j) => tone(WOOD, 0.82 - (i - 40) / 320 - (j - y) / 110 + wood(i - j * 0.3, j * 1.2 - i * 0.28), i, j));
      line(A[0] + 1, A[1], B[0], B[1], C("#ffeaac"));
      for (const [x, yy] of [[26, y + 1], [103, y + 16], [138, y - 15]]) { ell(x, yy, 3, 2, C("#482008")); ell(x, yy - 0.5, 2, 1.2, ball(BRASS)); }
    }, EDGE);
  }
  function strut(pts) {
    part(() => tube(smooth(pts), 6, 5, ball(WOOD, wood)), EDGE);
  }
  function string(x0, y0, x1, y1, bow) {
    const mx = (x0 + x1) / 2 + bow, my = (y0 + y1) / 2;
    part(() => path(smooth([[x0, y0], [mx, my], [x1, y1]]), C("#ffffff")), C("#4c4468"));
  }
  function knot(x, y) {
    part(() => { ell(x, y, 2.6, 2.6, ball(BRASS)); px(Math.round(x - 1), Math.round(y - 1), C("#ffffff")); }, EDGE);
  }
  function scene(f, p) {
    const dy = Math.round(Math.sin(p * 2) * 4 * (f < 36 ? 1 - f / 60 : (48 - f) / 30));
    part(() => ell(84, 149, 56, 5, lin(PLATE, 84, 140, 84, 162)), 0);
    board(124);
    // 下板から立ち上がる曲がり柱
    strut([[120, 112], [134, 94], [132, 70], [114, 60], [92, 62], [82, 70]]);
    const ty = 40 + dy;
    string(26, ty + 8, 26, 124, 0);
    string(138, ty - 6, 138, 110, 0);
    knot(26, 123); knot(138, 108);
    // 上板から下がる曲がり柱と中央の糸
    const hookY = 94 + dy;
    strut([[44, ty + 10], [30, ty + 28], [34, hookY - 8], [52, hookY + 6], [70, hookY + 6], [82, hookY - 2]]);
    string(82, 71, 82, hookY - 4, 0);
    knot(82, 72); knot(82, hookY - 3);
    board(ty);
    knot(26, ty + 9); knot(138, ty - 5);
    string(102, ty + 30, 102, 140, dy > 2 ? 2 : 0);
    knot(102, ty + 30); knot(102, 139);
    // 上板の小さな真鍮球
    part(() => {
      ell(86, ty - 1, 11, 4, ball(R("24204c 3c3870 5c58a0")));
      ell(86, ty - 11, 10, 10, ball(BRASS, brush));
      rect(81, ty - 17, 3, 3, C("#ffffff"));
    }, EDGE);
    if (f % 24 < 14) {
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const x = 82 + s * (9 + k * 5 + (f % 24) / 4);
        line(x, 80 + k * 2, x + s * 2, 86 - k * 2, C("#f4cc44"));
      }
    }
    spark(48, ty - 7, 6 * blinkAt(f, 8, 12));
    spark(138, 76, 4 * blinkAt(f, 30, 12));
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
return sci_tensegrity_table_model_hi;
},
function(){
const terr_tidal_causeway_poles_hi = (() => {
  // 満潮で沈む海上の道を示す木杭の浅瀬道　12fps・48コマ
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
  const SEA = R("083860 0c5c80 148498 28acac 54ccbc 98e8d0 e0fcf0");
  const ROCK = R("241824 402c34 604440 866450 b08c68");
  const SAND = R("8c6c4c b4946c d8bc8c f0dcac");
  const STONE = R("3c4458 586478 7c8898 a4b0bc ccd8dc");
  const WOOD = R("2c1410 4c2818 744424 9c6434 c49050");
  const PINE = R("083024 105030 1c7438 309c44 5cc450");
  const RED = R("7c0c1c c0202c f44438 ff8c68");
  const EDGE = C("#14142c");
  const CX = 82, CY = 88;
  const onSea = (x, y) => Math.pow((x - CX) / 70, 2) + Math.pow((y - CY) / 48, 2) <= 1;
  const road = t => [30 + t * 88 + Math.sin(t * Math.PI * 1.6) * 8, 126 - t * 70];
  const stones = [];
  for (let i = 0; i < 46; i++) {
    const t = i / 45, c = road(t), w = 13 - t * 7;
    for (let k = 0; k < 2; k++) stones.push([c[0] + (hash(i, k) - 0.5) * w * 1.5, c[1] + (hash(k, i) - 0.5) * 5, 5.5 - t * 2.6 + hash(i, k + 7), 3.4 - t * 1.5]);
  }
  const base = layer(() => {
    part(() => {
      for (let y = CY; y < 154; y++) for (let x = 12; x < 153; x++) {
        const u = (x - CX) / 70;
        if (Math.abs(u) > 1) continue;
        const edge = CY + 48 * Math.sqrt(1 - u * u), d = y - edge;
        if (d < -1 || d > 15 + noise(x * 0.15, 4) * 5) continue;
        px(x, y, tone(d < 5 ? SAND : ROCK, (d < 5 ? 0.66 : 0.66 - (d - 5) / 26) - u * 0.25 + speck(x, y * 2), x, y));
      }
    }, EDGE);
  });
  const seaShape = layer(() => part(() => ell(CX, CY, 70, 48, SEA[3]), EDGE));
  const seaIdx = layer(() => ell(CX, CY, 70, 48, EDGE)).idx;
  const seaV = Float64Array.from(seaIdx, i => {
    const x = i % N, y = i / N | 0;
    return 0.5 - (x + y - 170) / 300 + (Math.pow((x - CX) / 66, 2) + Math.pow((y - CY) / 45, 2) > 1 ? 0.28 : 0);
  });
  const grain = new Float64Array(N * N);
  for (const i of seaIdx) grain[i] = speck(i % N, i / N | 0) * 0.6;
  const stoneMaps = stones.map(([x, y, rx, ry]) => {
    const top = [], shade = [];
    ell(x, y + 2, rx, ry, (a, b) => { shade.push(b * N + a); return 0; });
    ell(x, y, rx, ry, (a, b, u, v) => { top.push([b * N + a, 0.7 - v * 0.35 - u * 0.2]); return 0; });
    return { y, top, shade };
  });
  const colS = new Float64Array(N), rowS = new Float64Array(N);
  function pole(x, y, h, w, p, i) {
    part(() => {
      rect(x - w / 2, y - h, w, h, cyl(WOOD, x - w / 2, x + w / 2, woodV));
      rect(x - w / 2 - 0.5, y - h + 3, w + 1, 7, cyl(RED, x - w / 2, x + w / 2));
      rect(x - w / 2 - 0.5, y - h + 12, w + 1, 3, cyl(R("9c9cb4 e4e4f0 ffffff"), x - w / 2, x + w / 2));
      ell(x, y - h, w / 2, w / 4, C("#c49050"));
    }, EDGE);
    const r = w * 0.8 + ((p / TAU * 2 + i * 0.13) % 1) * 4;
    for (let a = 0; a < TAU; a += 0.12) {
      if (Math.sin(a) > -0.2) px(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * 0.36), C("#e0fcf0"));
    }
  }
  function scene(f, p) {
    stamp(base);
    stamp(seaShape);
    for (let k = 0; k < N; k++) { colS[k] = Math.sin(k * 0.13 - p) * 2; rowS[k] = Math.sin(k * 0.23 + p) * 2; }
    for (let k = 0; k < seaIdx.length; k++) {
      const i = seaIdx[k], x = i % N, y = i / N | 0;
      const c = Math.sin(x * 0.2 + rowS[y]) + Math.sin(y * 0.33 - x * 0.09 + colS[x]);
      T[i] = tone(SEA, seaV[k] + (c > 1.4 ? 0.2 : c < -1.4 ? -0.12 : 0), x, y);
    }
    part(() => {
      // 水面下の石道
      const deep = SEA[1];
      for (const m of stoneMaps) {
        const wob = Math.round(Math.sin(m.y * 0.3 + p * 2));
        for (const i of m.shade) { const j = i + wob; px(j % N, j / N | 0, deep); }
        for (const [i, v] of m.top) {
          const j = i + wob, a = j % N, b = j / N | 0;
          const wave = Math.sin(a * 0.22 + b * 0.3 - p * 2) > 0.78;
          px(a, b, tone(STONE, v + (wave ? 0.32 : 0) + grain[j], a, b));
        }
      }
      // 寄せては返す波
      for (const [t0, amp] of [[0.3, 1], [0.66, -1]]) {
        const c = road(t0), shift = Math.sin(p + (amp < 0 ? Math.PI : 0)) * 15;
        for (let s = -20; s <= 20; s++) {
          const x = Math.round(c[0] + shift + s * 0.8 + Math.sin(s * 0.45 + p * 2) * 2);
          const y = Math.round(c[1] + shift * 0.55 + s * 0.62);
          if (!onSea(x, y)) continue;
          const thick = Math.abs(s) < 13;
          px(x, y, C("#e0fcf0")); px(x + 1, y, C("#e0fcf0"));
          if (thick) { px(x, y + 1, C("#98e8d0")); px(x - 1, y, C("#ffffff")); px(x - 3, y - 1, C("#54ccbc")); }
        }
      }
    }, 0);
    // 対岸の小島と松
    part(() => ell(126, 55, 19, 9, ball(SAND, speck)), EDGE);
    part(() => {
      rect(127, 40, 4, 15, cyl(WOOD, 127, 131));
      const sw = Math.sin(p) * 1.2;
      for (const [y, w, o] of [[46, 15, 0], [37, 12, 0.6], [28, 8, 1]]) {
        const x = 129 + sw * o;
        poly([[x, y - 14], [x + w * 0.45, y - 6], [x + w, y], [x + 4, y - 2], [x, y + 3], [x - 4, y - 2], [x - w, y], [x - w * 0.45, y - 6]], lin(PINE, x - w, y - 14, x + w, y + 6, speck));
      }
    }, EDGE);
    for (let i = 4; i >= 0; i--) {
      const t = 0.04 + i * 0.21, c = road(t), gap = 22 - t * 10, h = 36 - t * 14, w = 7 - t * 3;
      pole(c[0] - gap * 0.75, c[1] - gap * 0.45, h, w, p, i);
      pole(c[0] + gap * 0.75, c[1] + gap * 0.45, h, w, p, i + 5);
    }
    part(() => { ell(26, 93, 7, 4.5, ball(STONE, speck)); ell(34, 96, 4, 3, ball(STONE, speck)); }, EDGE);
    spark(48, 62, 5 * blinkAt(f, 4, 12));
    spark(128, 104, 5 * blinkAt(f, 22, 12));
    spark(68, 120, 4 * blinkAt(f, 36, 10));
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
return terr_tidal_causeway_poles_hi;
},
function(){
const bg_snow_monkeys_hotspring_hi = (() => {
  // 湯気立つ冬の露天岩風呂に雪が舞う渓谷景　12fps・48コマ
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
  const SKY = R("1c2458 2c3878 445498 6478b4 90a4cc c0cce4");
  const SNOW = R("7880b4 9ca8d0 c0ccE8 dce6f6 f4f8ff ffffff");
  const ROCK = R("1c1828 302a40 48405c 665e78 8c849c");
  const WATER = R("104858 18706c 28948c 48b4a4 80d4bc c4f4dc");
  const FUR = R("403038 665054 8c7470 b09c90 d0c0ac ece0c8");
  const FACE = R("8c2430 bc3c40 e46458 f89078");
  const PINE = R("0c2838 143c48 205858 307468");
  const EDGE = C("#181430");
  const frame = (x, y) => {
    if (x < 12 || y < 12 || x > 151 || y > 151) return false;
    const qx = Math.max(0, 26 - x, x - 137), qy = Math.max(0, 26 - y, y - 137);
    return qx * qx + qy * qy <= 196;
  };
  const back = layer(() => {
    part(() => {
      for (let y = 12; y < 152; y++) for (let x = 12; x < 152; x++) {
        if (!frame(x, y)) continue;
        let c = tone(SKY, (y - 12) / 76, x, y);
        const m1 = 34 + Math.abs(x - 58) * 0.62 + noise(x * 0.15, 1) * 5, m2 = 44 + Math.abs(x - 122) * 0.7 + noise(x * 0.2, 9) * 5;
        if (y > m2) c = y < m2 + 12 + noise(x * 0.3, y * 0.1) * 8 ? tone(SNOW, x < 122 ? 0.7 : 0.3, x, y) : tone(SKY, 0.3, x, y);
        if (y > m1) c = y < m1 + 14 + noise(x * 0.25, y * 0.1) * 10 ? tone(SNOW, x < 58 ? 0.88 : 0.42, x, y) : tone(SKY, x < 58 ? 0.55 : 0.18, x, y);
        if (y > 80 + noise(x * 0.08, 5) * 8) c = tone(SNOW, 0.82 - (y - 80) / 90 + speck(x, y) * 0.3, x, y);
        px(x, y, c);
      }
    }, EDGE);
    for (const [x, y, s] of [[110, 82, 1], [130, 86, 1.25], [146, 84, 0.8], [96, 82, 0.6]]) {
      part(() => {
        for (let k = 0; k < 3; k++) {
          const top = y - (34 - k * 9) * s, w = (7 + k * 3) * s;
          poly([[x, top], [Math.min(150, x + w), top + 12 * s], [x - w, top + 12 * s]], lin(PINE, x - w, top, x + w, top + 14, speck));
          line(x, top, x - w * 0.6, top + 7 * s, C("#dce6f6"), 2);
        }
      }, EDGE);
    }
  });
  function rock(x, y, rx, ry) {
    part(() => {
      ell(x, y, rx, ry, (a, b, u, v) => frame(a, b) ? tone(ROCK, 0.62 - u * 0.3 - v * 0.4 + speck(a, b), a, b) : 0);
      ell(x - 1, y - ry * 0.48, rx * 0.86, ry * 0.52, (a, b, u, v) => frame(a, b) ? tone(SNOW, 0.82 - u * 0.25 - v * 0.3, a, b) : 0);
    }, EDGE);
  }
  function monkey(x, y, s, closed, towel) {
    part(() => {
      ell(x, y + 22 * s, 22 * s, 17 * s, ball(FUR, speck));
    }, EDGE);
    part(() => {
      ell(x - 16 * s, y - 2 * s, 5 * s, 6 * s, ball(FUR));
      ell(x + 16 * s, y - 2 * s, 5 * s, 6 * s, ball(FUR));
      ell(x - 16 * s, y - 2 * s, 2.5 * s, 3 * s, ball(FACE));
      ell(x + 16 * s, y - 2 * s, 2.5 * s, 3 * s, ball(FACE));
    }, EDGE);
    part(() => {
      ell(x, y, 17 * s, 16 * s, ball(FUR, speck));
      for (let k = 0; k < 60; k++) {
        const a = k * 2.4, r = 0.72 + hash(k, 2) * 0.3, hx = x + Math.cos(a) * 17 * s * r, hy = y + Math.sin(a) * 16 * s * r;
        line(hx, hy, hx + Math.cos(a) * 3 * s, hy + Math.sin(a) * 3 * s, FUR[Math.sin(a) < 0 ? 4 : 1]);
      }
    }, EDGE);
    part(() => {
      ell(x - 5 * s, y - 1 * s, 7 * s, 7 * s, ball(FACE));
      ell(x + 5 * s, y - 1 * s, 7 * s, 7 * s, ball(FACE));
      ell(x, y + 6 * s, 10 * s, 8 * s, ball(FACE));
    }, C("#665054"));
    for (const k of [-1, 1]) {
      const ex = x + k * 5 * s;
      if (closed) path([[ex - 3 * s, y - 1], [ex, y + 1], [ex + 3 * s, y - 1]], C("#2c0c18"));
      else { ell(ex, y, 2.2 * s, 2.4 * s, C("#2c0c18")); px(Math.round(ex - 1), Math.round(y - 1), C("#ffffff")); }
    }
    px(Math.round(x - 2), Math.round(y + 5 * s), C("#8c2430")); px(Math.round(x + 2), Math.round(y + 5 * s), C("#8c2430"));
    path([[x - 4 * s, y + 9 * s], [x, y + 10 * s], [x + 4 * s, y + 9 * s]], C("#8c2430"));
    if (towel) {
      part(() => {
        poly([[x - 10, y - 20 * s], [x + 9, y - 21 * s], [x + 11, y - 13 * s], [x - 11, y - 12 * s]], lin(SNOW, x - 8, y - 22, x + 8, y - 8, weave));
        line(x - 10, y - 15 * s, x + 10, y - 16 * s, C("#e45464"), 2);
      }, EDGE);
    }
  }
  function scene(f, p) {
    stamp(back);
    for (const [x, y, rx, ry] of [[34, 98, 17, 13], [62, 92, 16, 10], [92, 93, 17, 11], [122, 96, 18, 13]]) rock(x, y, rx, ry);
    part(() => {
      ell(82, 118, 64, 23, (x, y) => {
        const w = Math.sin(Math.hypot((x - 62) / 2.2, (y - 118)) * 0.9 - p * 3) + Math.sin(Math.hypot((x - 112) / 2.2, (y - 122)) * 0.9 - p * 2);
        return tone(WATER, 0.55 - (y - 118) / 70 + (w > 1.3 ? 0.3 : w < -1.4 ? -0.15 : 0), x, y);
      });
    }, EDGE);
    const b1 = Math.round(Math.sin(p) * 1.5), b2 = Math.round(Math.sin(p + 2.4) * 1.5);
    monkey(61, 95 + b1, 1.05, f >= 12 && f < 34, true);
    monkey(111, 107 + b2, 0.8, f >= 40 && f < 44, false);
    // 胸元の水面
    part(() => {
      for (const [cx, cy, rx] of [[61, 126, 27], [111, 129, 20]]) {
        ell(cx, cy, rx, 7, (x, y, u, v) => tone(WATER, 0.5 - v * 0.3 + (Math.sin(x * 0.4 + p * 3 + y) > 0.85 ? 0.35 : 0), x, y));
        for (let x = cx - rx + 3; x < cx + rx - 3; x++) px(x, Math.round(cy - 6 + Math.sin(x * 0.35 - p * 2) * 1), C("#c4f4dc"));
      }
    }, 0);
    for (const [x, y, rx, ry] of [[24, 126, 13, 15], [34, 140, 17, 11], [62, 145, 18, 7], [96, 145, 20, 7], [128, 141, 17, 11], [142, 124, 10, 16]]) rock(x, y, rx, ry);
    // 南天の枝
    part(() => {
      tube(smooth([[13, 40], [26, 42], [38, 36], [52, 40]]), 3, 1.2, ball(R("2c1418 582c24 84482c")));
      path(smooth([[26, 42], [28, 54], [34, 60]]), C("#582c24"), 2);
    }, EDGE);
    part(() => {
      for (const [x, y, a] of [[20, 32, -0.9], [34, 28, -0.4], [47, 31, 0.6], [55, 44, 1.3], [20, 50, 0.9]]) ell(x, y, 3.5, 8, ball(R("143c28 24683c 44985c 80c474")), a);
    }, EDGE);
    for (const [x, y] of [[33, 59], [39, 61], [36, 66], [30, 64], [41, 55], [44, 40], [49, 43], [40, 43], [46, 47]]) {
      part(() => { ell(x, y, 3, 3, ball(R("7c0c1c c41c28 f84438 ff9c7c"))); px(x - 1, y - 1, C("#ffffff")); }, EDGE);
    }
    part(() => { ell(28, 35, 6, 2.5, ball(SNOW)); ell(43, 34, 5, 2.5, ball(SNOW)); }, C("#48405c"));
    // 湯気
    for (let k = 0; k < 5; k++) {
      const t = (f / 48 + k * 0.41) % 1, x0 = [24, 40, 86, 130, 142][k];
      const len = Math.round(34 * Math.sin(Math.PI * t));
      if (len < 5) continue;
      part(() => {
        for (let i = 0; i < len; i++) {
          const y = Math.round(122 - t * 34 - i), x = Math.round(x0 + Math.sin(i * 0.19 - p * 2 + k * 2) * 5);
          const w = i < 4 || i > len - 6 ? 2 : i > len / 3 && i < len * 0.7 ? 5 : 3;
          for (let j = 0; j < w; j++) if (frame(x + j, y)) px(x + j, y, C(j < 2 ? "#ffffff" : "#e4ecfc"));
        }
      }, C("#8c98c4"));
    }
    // 粉雪
    for (let k = 0; k < 46; k++) {
      const x = Math.round(16 + hash(k, 1) * 132 + Math.sin(p * 2 + k) * 2.5);
      const y = Math.round(14 + (hash(1, k) * 136 + f * 136 / 48 * (k % 3 ? 1 : 2)) % 136);
      if (!frame(x + 2, y + 2) || !frame(x - 2, y - 2)) continue;
      px(x, y, C("#ffffff")); px(x + 1, y, C("#f4f8ff")); px(x, y + 1, C("#f4f8ff"));
      if (k % 3 === 0) { px(x - 1, y, C("#dce6f6")); px(x, y - 1, C("#dce6f6")); px(x + 1, y + 1, C("#c0cce8")); }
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
return bg_snow_monkeys_hotspring_hi;
}
]);
