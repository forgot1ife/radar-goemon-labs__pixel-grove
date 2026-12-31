window.pixelBatch("8141-hi",[
function(){
const char_marquetry_inlay_hi = (() => {
  // 色木片をパズルのように嵌める寄木師　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const SKIN = M("8a4038 b86450 dc8c6a f0ac86 ffc8a0 ffdebc fff0d8", T.soft);
  const HAIR = M("1c0c10 341a18 52281e 743a26 985432 bc7640", (x, y) => (noise(x * 0.7, y * 0.18) - 0.5) * 0.3);
  const SHIRT = M("5c6488 8a94b4 b8c2da dce4f2 f4f8ff", T.cloth);
  const APRON = M("2c1610 46241a 643626 844a32 a46442 c08458", T.cloth);
  const BOARD = M("5a3016 80481e aa682a d08e3c ecb258 fcd484", T.wood);
  const FRAME = M("2a120a 421e10 602e18 824220 a65a2c c47a40", T.wood);
  const DIA = [
    M("2a100a 461c10 682c18 8c4022 a85430", T.wood),
    M("a87434 d09c4c f0c470 ffe09c fff2c8", T.wood),
    M("5c2010 8c3418 bc4e20 e0702c f89844", T.wood)
  ];
  const TOOL = M("40486c 687296 98a2c0 c8d0e4 f8fcff", T.flat, 1);
  const tri = (x, y) => [x, y];
  function scene(f, a) {
    const t = f;
    const down = pulse(t, 6, 18, 24, 32);
    const nod = Math.round(Math.max(0, Math.sin((t - 30) / 18 * Math.PI * 2)) * 4) * (t >= 30 && t < 48 ? 1 : 0);
    const breathe = Math.round(Math.sin(a) * 1);
    still("torso", () => {
      part(() => poly(spline([[44, 120], [42, 90], [50, 74], [68, 66], [96, 66], [114, 74], [122, 90], [120, 120], [44, 120]], 5), SHIRT, 0.66, -0.4, -0.3, 4), "#2c2448", true);
      part(() => poly([[62, 72], [102, 72], [106, 86], [112, 120], [52, 120], [58, 86]], APRON, 0.58, -0.4, -0.3, 3), "#1c0c08", true);
      part(() => { tube([[65, 74], [70, 66], [74, 63]], 3, 3, APRON); tube([[99, 74], [94, 66], [90, 63]], 3, 3, APRON); }, "#1c0c08", true);
      part(() => rbox(70, 91, 24, 16, 3, APRON, 0.5, 2), "#2c1610", true);
      for (let x = 72; x < 92; x += 4) line(x, 93, x + 1, 93, "#d8a870", 1);
      line(79, 94, 77, 84, "#c8d0e4", 2); line(85, 94, 88, 83, "#d8a860", 3);
      part(() => { ell(66, 76, 2.5, 2.5, "#f0c860"); ell(98, 76, 2.5, 2.5, "#f0c860"); }, "#5a3010");
      part(() => poly([[72, 63], [82, 76], [92, 63], [88, 60], [76, 60]], SKIN, 0.5, -0.3, 0.3, 1), "#8a4038");
      part(() => { poly([[71, 62], [82, 76], [70, 74]], SHIRT, 0.86); poly([[93, 62], [82, 76], [94, 74]], SHIRT, 0.7); }, "#5c6488");
    }, 0, breathe);
    const hy = nod + breathe;
    still("head", () => {
      part(() => ell(82, 36, 26, 26, HAIR), "#14060a", true);
      part(() => { ell(57, 44, 4.5, 6, SKIN); ell(107, 44, 4.5, 6, SKIN); }, "#7a3430");
      part(() => poly(spline([[60, 34], [62, 52], [70, 60], [82, 64], [94, 60], [102, 52], [104, 34], [92, 24], [72, 24], [60, 34]], 5), SKIN, 0.7, -0.35, -0.2, 3), "#7a3430", true);
      part(() => {
        poly(spline([[57, 42], [55, 25], [65, 13], [82, 8], [99, 12], [109, 24], [108, 42], [102, 32], [96, 27], [92, 32], [89, 25], [78, 31], [70, 33], [73, 27], [64, 34], [60, 44], [57, 42]], 4), HAIR, 0.56, -0.4, -0.55, 3);
        curve([[64, 24], [72, 15], [86, 12]], "#bc7640", 2);
        curve([[68, 28], [76, 21], [90, 18]], "#985432", 1);
        curve([[94, 17], [102, 24], [104, 33]], "#985432", 1);
      }, "#14060a", true);
      part(() => curve([[83, 9], [86, 3 + 2], [94, 6]], "#74321e", 3), "#14060a");
    }, 0, hy);
    const happy = t >= 32 && t < 46;
    const ey = 43 + hy;
    for (const x of [72, 92]) {
      curve([[x - 5, ey - 8], [x, ey - 9], [x + 5, ey - 8]], "#52281e", 2);
      if (happy) curve([[x - 4, ey + 1], [x, ey - 3], [x + 4, ey + 1]], K, 2);
      else if (t === 4 || t === 5) line(x - 4, ey, x + 4, ey, K, 2);
      else {
        ell(x, ey, 3.2, 4.2, K);
        ell(x, ey + 1.5, 2, 2, "#8a4a3c");
        rect(x - 2, ey - 3, 2, 2, "#ffffff"); px(x + 1, ey + 2, "#ffd8c0");
      }
    }
    ell(66, 51 + hy, 4.5, 2.4, M("e8706c ff8c84 ffa89c", T.flat)); ell(98, 51 + hy, 4.5, 2.4, M("e8706c ff8c84 ffa89c", T.flat));
    line(82, 48 + hy, 81, 51 + hy, "#c87058", 2);
    if (happy) { part(() => poly([[76, 54 + hy], [88, 54 + hy], [85, 59 + hy], [79, 59 + hy]], "#9c2c34"), "#5a1420"); line(79, 58 + hy, 85, 58 + hy, "#ff8c84", 1); }
    else curve([[78, 56 + hy], [82, 58 + hy], [86, 56 + hy]], "#9c3c34", 2);
    still("bench", () => {
      part(() => poly([[26, 106], [138, 106], [152, 136], [12, 136]], FRAME, 0.66, -0.3, -0.3, 2), "#160804", true);
      part(() => rbox(12, 136, 141, 14, 3, FRAME, 0.45, 3), "#160804", true);
      for (let x = 22; x < 146; x += 12) { poly([[x, 143], [x + 4, 139], [x + 8, 143], [x + 4, 147]], DIA[1], 0.55); }
      part(() => poly([[34, 110], [130, 110], [141, 132], [23, 132]], BOARD, 0.6, -0.3, -0.3, 1), "#2a120a");
      const P = (u, v) => [36 - v * 11 + u * (92 + v * 22), 111 + v * 20];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
        const u = (i + 0.5) / 7, v = (j + 0.5) / 3, du = 0.5 / 7, dv = 0.5 / 3;
        if (i === 3 && j === 1) continue;
        const q = [P(u, v - dv), P(u + du, v), P(u, v + dv), P(u - du, v)];
        poly(q, DIA[(i + j * 2) % 3], 0.55, -0.2, -0.4, 1);
        path(q.concat([q[0]]), "#3a1a0c", 1);
      }
      const q = [P(0.5, 0.33), P(0.571, 0.5), P(0.5, 0.67), P(0.429, 0.5)];
      poly(q, "#2a120a"); path(q.concat([q[0]]), "#fcd484", 1);
      for (const p of [[20, 126, 2], [17, 134, 1], [144, 128, 0], [138, 119, 1]]) {
        part(() => poly([[p[0], p[1] - 4], [p[0] + 7, p[1]], [p[0], p[1] + 4], [p[0] - 7, p[1]]], DIA[p[2]], 0.62, -0.3, -0.4, 1), "#1c0804", true);
      }
    });
    const hx = 84, hyy = 101 + Math.round(down * 17);
    const placed = t >= 22 && t < 46;
    const rest = [82, 121];
    if (placed) {
      const q = [[rest[0], 118], [rest[0] + 7, 121], [rest[0], 125], [rest[0] - 7, 121]];
      part(() => poly(q, DIA[1], 0.75, -0.2, -0.4, 1), "#3a1a0c");
      if (t < 30) for (let k = 0; k < 8; k++) { const an = k * 0.785, r = 9 + (t - 22); line(82 + Math.cos(an) * r, 121 + Math.sin(an) * r * 0.6, 82 + Math.cos(an) * (r + 3), 121 + Math.sin(an) * (r + 3) * 0.6, "#fff29c", 2); }
    }
    part(() => tube([[47, 81 + breathe], [33, 98], [42, 112 + down * 2]], 8, 6.5, SHIRT), "#2c2448", true);
    part(() => tube([[117, 81 + breathe], [130, 96], [116, 101 + down * 10]], 8, 6.5, SHIRT), "#2c2448", true);
    part(() => { ell(46, 116 + down * 2, 8, 6.5, SKIN, 0.3); for (let k = 0; k < 3; k++) cap(48 + k * 3, 117 + down * 2 + k, 56 + k * 2, 119 + down * 2 + k * 2, 2.4, 2, SKIN); }, "#6c2c28", true);
    if (!placed) {
      part(() => poly([[hx - 2, hyy - 1], [hx + 4, hyy + 3], [hx - 2, hyy + 7], [hx - 9, hyy + 3]], DIA[1], 0.75, -0.2, -0.4, 1), "#3a1a0c", true);
    }
    part(() => { cap(104, hyy - 6, hx + 2, hyy + 2, 1.6, 0.8, TOOL); cap(108, hyy - 1, hx + 3, hyy + 5, 1.6, 0.8, TOOL); }, "#14102c", true);
    part(() => {
      ell(111, hyy - 4, 8, 7, SKIN, -0.4);
      cap(108, hyy - 8, 101, hyy - 6, 3, 2.4, SKIN);
      cap(110, hyy, 105, hyy + 1, 2.8, 2.2, SKIN);
    }, "#6c2c28", true);
    twinkle(f, 24, 90, 116, 7);
    twinkle(f, 34, 120, 26, 7);
    twinkle(f, 38, 42, 30, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_marquetry_inlay_hi;
},
function(){
const web_grid_masonry_layout_hi = (() => {
  // 高さの違う枠が組まれるタイル配置UI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const WIN = M("9aa4c8 c0c8e2 dee4f4 f0f4fc ffffff", T.flat);
  const BAR = M("2c3460 3e4a80 56659c 7482b8 98a6d4", T.flat);
  const TILE = [
    { m: M("12348c 1c4cb8 2a6cdc 4490f4 6cb4ff a0d4ff d4f0ff", T.flat), line: "#0c1c54", ink: "#dcf0ff", dk: "#12348c" },
    { m: M("0c6038 148648 22ac58 44cc6c 70e488 a8f4ac d8ffd4", T.flat), line: "#04301c", ink: "#e4ffe0", dk: "#0c6038" },
    { m: M("9c5c04 cc8404 f0ac10 ffcc2c ffe25c fff298 fffcd0", T.flat), line: "#542c04", ink: "#fffbe0", dk: "#9c5c04" },
    { m: M("8c1454 b82470 dc408c f466a8 ff90c0 ffb8d8 ffe0ee", T.flat), line: "#480828", ink: "#ffe8f4", dk: "#8c1454" }
  ];
  const L = [28, 52], R = [85, 52];
  const SLOTS = [[28, 46, 52, 62], [84, 46, 52, 36], [28, 111, 52, 33], [84, 86, 52, 58]];
  function tile(k, x, y, w, h, lift) {
    const t = TILE[k];
    x = Math.round(x); y = Math.round(y - lift); w = Math.round(w); h = Math.round(h);
    if (lift > 1) for (let j = y + 6 + lift; j < y + h + 3 + lift; j++) for (let i = x + 5; i < x + w - 3; i++) if ((i + j) & 1) px(i, j, "#9aa4c8");
    part(() => {
      rbox(x, y, w, h, 6, t.m, 0.58, 5);
      const ph = Math.round(h * 0.55);
      rbox(x + 6, y + 6, w - 12, ph - 4, 3, t.m, 0.34, 0);
      if (k === 0) {
        part(() => { ell(x + w / 2, y + 6 + (ph - 4) * 0.36, 6, 6, t.ink); ell(x + w / 2, y + 6 + (ph - 4) * 0.98, 12, 7, t.ink); }, t.dk);
      } else if (k === 1) {
        poly([[x + 9, y + ph], [x + w * 0.38, y + ph * 0.4], [x + w * 0.58, y + ph * 0.82], [x + w * 0.72, y + ph * 0.56], [x + w - 9, y + ph]], t.ink);
        ell(x + w - 15, y + 12, 3.5, 3.5, "#fff298");
      } else if (k === 2) {
        for (let i = 0; i < 4; i++) {
          const bh = Math.round((ph - 10) * [0.45, 0.72, 0.56, 0.98][i]);
          rect(x + 10 + i * 9, y + ph - bh, 6, bh, t.ink); rect(x + 14 + i * 9, y + ph - bh, 2, bh, t.m.r[8]);
        }
      } else {
        const cx = x + w / 2, cy = y + 4 + ph / 2;
        part(() => { ell(cx - 5, cy - 3, 6, 6, t.ink); ell(cx + 5, cy - 3, 6, 6, t.ink); poly([[cx - 11, cy - 1], [cx + 11, cy - 1], [cx, cy + 10]], t.ink); }, t.dk);
      }
      const ty = y + ph + 8;
      if (ty + 3 < y + h) rect(x + 7, ty, w - 16, 3, t.ink);
      if (ty + 9 < y + h) rect(x + 7, ty + 6, w - 24, 3, t.m.r[10]);
      if (ty + 16 < y + h) { rbox(x + 7, ty + 12, 18, 6, 3, t.m, 0.9, 1); }
      line(x + 6, y + 2, x + Math.round(w * 0.5), y + 2, "#ffffff", 1);
    }, t.line, true);
  }
  function scene(f, a) {
    still("frame", () => {
      part(() => rbox(14, 16, 136, 136, 10, WIN, 0.66, 4), K, false);
      part(() => { rbox(18, 20, 128, 20, 6, BAR, 0.55, 2); rect(18, 34, 128, 6, "#56659c"); }, "#24284c");
      const dots = [M("a0242c e84048 ff8a84", T.flat, 1), M("a87408 f0b414 ffe06c", T.flat, 1), M("147834 2cbc54 84ec94", T.flat, 1)];
      for (let i = 0; i < 3; i++) part(() => ell(28 + i * 11, 30, 3.6, 3.6, dots[i]), "#1c2040");
      part(() => rbox(64, 25, 72, 11, 5, WIN, 0.78, 2), "#24284c");
      rect(74, 29, 38, 3, "#8a94bc");
      line(68, 30, 70, 30, "#56659c", 3);
      line(19, 41, 145, 41, "#9aa4c8", 1);
    });
    const step = Math.floor(f / 12), u = ease(((f % 12) - 2) / 8);
    const lifts = [0, 0, 0, 0];
    const pos = [];
    for (let k = 0; k < 4; k++) {
      const from = SLOTS[(k + step) % 4], to = SLOTS[(k + step + 1) % 4];
      const lag = ease(((f % 12) - 1 - k) / 7);
      const e = step % 2 ? lag : u;
      pos.push({
        k: k, x: from[0] + (to[0] - from[0]) * e, y: from[1] + (to[1] - from[1]) * e,
        w: from[2], h: from[3] + (to[3] - from[3]) * e, lift: Math.round(Math.sin(e * Math.PI) * 6)
      });
    }
    pos.sort((p, q) => p.lift - q.lift);
    for (const p of pos) tile(p.k, p.x, p.y, p.w, p.h, p.lift);
    twinkle(f, 0, 134, 48, 7, "#a0d4ff");
    twinkle(f, 12, 32, 104, 6);
    twinkle(f, 24, 134, 92, 6, "#ffb8d8");
    twinkle(f, 36, 80, 46, 7, "#a8f4ac");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return web_grid_masonry_layout_hi;
},
function(){
const animal_greater_sage_grouse_hi = (() => {
  // 胸に黄色い風船を膨らますキジオライチョウ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const BROWN = M("140c10 281a18 422c22 60422e 82603e a88256 ccaa78", T.fur);
  const DARK = M("08060c 140e16 241a22 382a30 52403c 6e5848", T.fur);
  const WHITE = M("8a84a8 b4aeca d8d4e4 eeecf4 ffffff", T.fur);
  const YEL = M("8a5004 bc7a04 e8a808 ffcc14 ffe440 fff48c fffcd8", T.soft, 1);
  const LEG = M("2c241c 483c2c 665640 887454 ac9870", T.stone);
  const TAIL = M("1c120c 3a281c 5c4228 806038 a8844c d0ac6c", T.fur);
  function feather(bx, by, an, len, w, m) {
    const c = Math.cos(an), s = Math.sin(an);
    const at = (l, d) => [bx + c * l - s * d, by + s * l + c * d];
    part(() => {
      poly([at(0, -w * 0.5), at(len * 0.55, -w), at(len * 0.82, -w * 0.55), at(len, 0), at(len * 0.82, w * 0.55), at(len * 0.55, w), at(0, w * 0.5)], m, 0.62, -0.2, -0.4, 1);
      const p = at(4, 0), q = at(len - 5, 0);
      line(p[0], p[1], q[0], q[1], "#d8c498", 1);
      for (let l = 16; l < len - 8; l += 8) {
        const a0 = at(l, -w * 0.75), a1 = at(l - 4, 0), a2 = at(l, w * 0.75);
        path([a0, a1, a2], l % 16 ? "#e8d8b0" : "#1c120c", 1);
      }
      const tip = at(len - 4, 0); ell(tip[0], tip[1], 1.6, 1.6, "#f4ecd4");
    }, "#0c0608", true);
  }
  function scene(f, a) {
    const puff = ease(pulse(f, 6, 20, 30, 44));
    const fan = Math.sin(a) * 0.05;
    const bx = 68, by = 104;
    for (let i = 0; i < 13; i++) {
      const u = i / 12;
      const an = -2.98 + u * 1.82 + fan * (0.4 + u) + Math.sin(a * 2 - i * 0.55) * 0.028;
      const len = 55 + Math.sin(u * Math.PI) * 9 + (i % 2) * 4;
      const q = Math.round(an / 0.025);
      still("tail" + i + "_" + q, () => feather(bx, by, q * 0.025, len, 6, i % 2 ? TAIL : BROWN));
    }
    still("legs", () => {
      for (const x of [78, 104]) {
        part(() => { tube([[x, 122], [x - 1, 134], [x + 1, 144]], 5, 3, LEG); }, "#14100c", true);
        part(() => { for (const d of [[-12, 4], [0, 7], [13, 4]]) tube([[x + 1, 144], [x + 1 + d[0] * 0.6, 146], [x + 1 + d[0], 145 + d[1]]], 2.8, 1.4, LEG); }, "#14100c", true);
      }
    });
    still("body", () => {
      part(() => ell(82, 103, 34, 27, BROWN, -0.12), "#0c0608", true);
      part(() => ell(92, 117, 24, 13, DARK, 0.05), "");
      for (let i = 0; i < 46; i++) {
        const x = 56 + hash(i, 1) * 44, y = 84 + hash(i, 2) * 30;
        curve([[x - 3, y - 1], [x, y + 2], [x + 3, y - 1]], i % 3 ? "#1c100c" : "#e0c890", 1);
      }
      part(() => {
        for (let i = 0; i < 5; i++) tube([[62 + i * 3, 92 + i * 5], [46 + i * 4, 104 + i * 5], [34 + i * 7, 110 + i * 5]], 7 - i * 0.6, 2, i % 2 ? TAIL : BROWN);
      }, "#0c0608", true);
      for (let i = 0; i < 4; i++) curve([[58 + i * 3, 94 + i * 6], [46 + i * 5, 105 + i * 5], [38 + i * 7, 110 + i * 5]], "#ecdcb4", 1);
    });
    const k = puff;
    const cx = 110, cy = 84 - k * 3;
    part(() => {
      ell(cx, cy, 24 + k * 6, 30 + k * 2, WHITE);
      for (let i = 0; i < 26; i++) {
        const an = i / 26 * 6.283, x = cx + Math.cos(an) * (23 + k * 6), y = cy + Math.sin(an) * (29 + k * 2);
        cap(x, y, x + Math.cos(an) * 4 + Math.sin(a * 2 + i) * 1.2, y + Math.sin(an) * 4 + 2, 4, 1, WHITE);
      }
    }, "#4a4470", true);
    for (let i = 0; i < 44; i++) {
      const x = cx - 20 - k * 4 + hash(i, 9) * (40 + k * 8), y = cy - 24 + hash(i, 10) * 50;
      curve([[x, y], [x + 1.5, y + 2], [x + 1, y + 5]], i % 2 ? "#b4aeca" : "#ffffff", 1);
    }
    const rx = 9 + k * 6, ry = 11 + k * 7, sy = cy + 5;
    for (const s of [[cx - 7 - k * 3, sy + 2], [cx + 14 + k * 3, sy - 2]]) {
      part(() => {
        ell(s[0], s[1], rx, ry, YEL);
        ell(s[0] - rx * 0.36, s[1] - ry * 0.45, rx * 0.2, ry * 0.14, "#ffffff");
        curve([[s[0] - rx * 0.55, s[1] + ry * 0.45], [s[0], s[1] + ry * 0.68], [s[0] + rx * 0.55, s[1] + ry * 0.45]], "#e8a808", 1);
      }, "#7c4404", true);
    }
    const hy = Math.round(-k * 5);
    still("head", () => {
      part(() => tube([[99, 76], [101, 58], [108, 45]], 11, 9, DARK), "#08040c", true);
      part(() => ell(112, 40, 13.5, 12, BROWN), "#08040c", true);
      part(() => ell(115, 46, 10, 7, DARK), "");
      curve([[100, 45], [106, 50], [118, 54], [124, 49]], "#ffffff", 2);
      part(() => poly([[123, 36], [134, 39], [138, 45], [132, 45], [123, 46]], M("181420 302838 4c4050 746478", T.flat, 1), 0.65, -0.3, -0.5, 1), "#08040c", true);
      line(125, 42, 135, 43, "#08040c", 1);
      part(() => curve([[103, 33], [110, 29], [119, 31]], "#ffcc14", 4), "#7c4404");
      line(105, 31, 115, 28, "#fff48c", 1);
      ell(117, 38, 3.4, 3.4, "#e8d8b0"); ell(117.5, 38, 2.2, 2.4, K); px(116, 37, "#ffffff");
      for (let i = 0; i < 4; i++) curve([[104 - i, 31 + i * 2], [92 - i * 3, 28 + i * 5 + Math.sin(a) * 0], [86 - i * 2, 36 + i * 7]], "#140e16", 1);
    }, 0, hy);
    if (f > 3 && f < 5 + 0) px(117, 38 + hy, "#82603e");
    for (let i = 0; i < 9; i++) {
      const x = 26 + i * 14 + hash(i, 4) * 6, h = 8 + hash(i, 5) * 9, w = Math.sin(a + i) * 2;
      if (x > 66 && x < 124) continue;
      for (let j = -2; j <= 2; j++) curve([[x + j, 152], [x + j * 2 + w * 0.5, 152 - h * 0.6], [x + j * 3 + w, 152 - h + Math.abs(j) * 2]], j % 2 ? "#7c9a7c" : "#a8c0a0", 1);
    }
    twinkle(f, 19, cx - 16 - 3, sy - 9, 7);
    twinkle(f, 25, cx + 20, sy - 12, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_greater_sage_grouse_hi;
},
function(){
const food_monjayaki_spatula_hi = (() => {
  // 小さなヘラが添えられた鉄板のもんじゃ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const IRON = M("0a0812 141120 221e30 363148 4e4864 6e6884 9a94ac", T.stone, 1);
  const DOUGH = M("6a2c08 a04c0c cc7418 eaa030 fcc450 ffde80 fff2bc", T.crust);
  const CHAR = M("2c0c04 501c06 7c340a a85410 cc7c1c", T.crust);
  const GINGER = M("7c0820 b41830 e43448 ff6470 ffa0a0", T.flat, 1);
  const NORI = M("06301c 0c4c28 186c34 309040 58b450", T.flat);
  const CABB = M("4c7c24 78a838 a8d050 d0ec80 f0fcc0", T.flat);
  const STEEL = M("34344e 55587a 8488a8 b8bcd4 e6e8f6 ffffff", T.brush, 1);
  const WOODH = M("3c1808 5c2810 844018 ac5c24 d07c38", T.wood);
  const CX = 80, CY = 100;
  function blob(cx, cy, rx, ry, seed, jag, n) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const an = i / n * 6.2832, r = 1 + (noise(i * 0.55, seed) - 0.5) * jag;
      p.push([cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r]);
    }
    return p;
  }
  function scene(f, a) {
    still("plate", () => {
      part(() => { tube([[20, 108], [14, 103], [16, 95], [24, 92]], 4, 4, IRON); tube([[140, 108], [146, 103], [144, 95], [136, 92]], 4, 4, IRON); }, "#06040c", true);
      part(() => cyl(CX, CY - 2, CY + 14, 68, 36, IRON, 0.96), "#06040c", true);
      part(() => ell(CX, CY, 68, 40, IRON), "#06040c", true);
      part(() => ell(CX, CY + 1, 61, 34, M("06040c 100d1a 1c182a 2c2840", T.stone)), "#9a94ac");
      for (let t = 0; t < 150; t++) {
        const an = 2.6 + t / 150 * 2.2;
        px(CX + Math.cos(an) * 64.5, CY + Math.sin(an) * 37, "#e0dcf0");
      }
      part(() => {
        poly(blob(CX - 2, CY + 1, 52, 28, 3, 0.34, 44), CHAR, 0.6, -0.2, -0.3, 2);
        poly(blob(CX - 2, CY, 46, 24, 7, 0.3, 40), DOUGH, 0.62, -0.3, -0.4, 3);
        for (let i = 0; i < 40; i++) {
          const an = hash(i, 1) * 6.283, r = 0.7 + hash(i, 2) * 0.35, x = CX - 2 + Math.cos(an) * 46 * r, y = CY + Math.sin(an) * 24 * r;
          ell(x, y, 1.2 + hash(i, 3) * 2.4, 1 + hash(i, 4) * 1.2, CHAR);
        }
        for (let i = 0; i < 34; i++) {
          const x = CX - 36 + hash(i, 11) * 66, y = CY - 16 + hash(i, 12) * 30;
          curve([[x, y], [x + 4, y - 3 + hash(i, 13) * 5], [x + 9, y - 1 + hash(i, 14) * 5]], CABB.r[2 + (i % 4) * 2], 2);
        }
      }, "#3c1404", true);
      part(() => {
        for (let i = 0; i < 26; i++) {
          const x = 62 + hash(i, 21) * 28, y = 89 + hash(i, 22) * 16, an = hash(i, 23) * 3.14;
          cap(x - Math.cos(an) * 5, y - Math.sin(an) * 2.6, x + Math.cos(an) * 5, y + Math.sin(an) * 2.6, 1.5, 1.2, GINGER);
        }
      }, "#600418", true);
      for (let i = 0; i < 70; i++) {
        const x = 38 + hash(i, 31) * 78, y = 80 + hash(i, 32) * 36;
        if ((x - CX) * (x - CX) / 1600 + (y - CY) * (y - CY) / 400 > 1) continue;
        poly([[x - 2, y], [x, y - 1.6], [x + 2.4, y], [x, y + 1]], NORI.r[i % 7 + 1]);
      }
      for (const s of [[50, 108], [104, 92], [58, 86], [99, 113]]) {
        part(() => { ell(s[0], s[1], 5, 3, M("d88c80 f4b4a4 ffd8cc fff0ea", T.flat), hash(s[0], 1)); px(s[0] - 1, s[1], "#e86c60"); px(s[0] + 2, s[1], "#e86c60"); }, "#7c2c20", true);
      }
    });
    const spots = [[42, 98, 0, 5], [62, 113, 9, 4.5], [112, 104, 17, 5.5], [90, 117, 27, 4], [52, 90, 33, 4], [96, 83, 40, 4.5], [76, 110, 22, 3.6]];
    for (const s of spots) {
      const t = (f - s[2] + 48) % 48;
      if (t < 18) {
        const r = s[3] * Math.sqrt((t + 1) / 18);
        part(() => { ell(s[0], s[1] - r * 0.3, r, r * 0.8, DOUGH); ell(s[0] - r * 0.35, s[1] - r * 0.65, r * 0.25, r * 0.18, "#ffffff"); }, "#8c3c08", true);
      } else if (t < 22) {
        const r = s[3] + (t - 18) * 1.5;
        for (let k = 0; k < 8; k++) { const an = k * 0.785; rect(s[0] + Math.cos(an) * r, s[1] + Math.sin(an) * r * 0.6 - 2, 2, 2, "#fff2bc"); }
      }
    }
    const tap = Math.round(Math.max(0, Math.sin(a * 2)) * 2);
    still("spatula", () => {
      part(() => tube([[126, 112], [133, 121], [136, 126]], 3.4, 3.4, STEEL), "#14102c", true);
      part(() => tube([[134, 123], [145, 141]], 6, 6.5, WOODH), "#1c0804", true);
      part(() => ell(137, 128, 2, 2, STEEL), "#14102c");
      part(() => {
        poly([[104, 100], [115, 92], [132, 108], [127, 118], [120, 117]], STEEL, 0.66, -0.55, -0.4, 2);
        line(107, 101, 119, 114, "#ffffff", 2);
        line(115, 96, 128, 109, "#b8bcd4", 1);
      }, "#14102c", true);
      part(() => ell(108, 103, 5, 3, DOUGH, 0.7), "#6a2c08");
    }, 0, -tap);
    steam(48, 80, 44, f, 0, 9);
    steam(80, 76, 50, f, 13, 10);
    steam(108, 80, 40, f, 27, 8);
    for (let i = 0; i < 16; i++) {
      const x = 40 + hash(i, 41) * 80, y = 82 + hash(i, 42) * 32;
      if ((f + i * 7) % 16 < 4) { px(x, y, "#fffbe0"); px(x + 1, y, "#ffde80"); }
    }
    twinkle(f, 20, 110, 97 - tap, 7);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_monjayaki_spatula_hi;
},
function(){
const giraffe_ossicone_horns_hi = (() => {
  // 毛に覆われたキリンの丸い角　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const FUR = M("8a4c14 b87220 e09c34 f6c050 ffda7c ffecac fff8d4", T.fur);
  const SPOT = M("34160a 52260e 743a14 98521c bc7028", T.fur);
  const TUFT = M("0e0608 201010 381c14 54301c 744828", T.fur);
  const CREAM = M("9a7858 c4a47c e4c8a0 f8e4c4 fff6e4", T.fur);
  const PINK = M("8c3c40 b85c58 dc8478 f4ac98 ffd0bc", T.soft);
  function spot(cx, cy, rx, ry, seed) {
    const p = [];
    for (let i = 0; i < 7; i++) {
      const an = i / 7 * 6.2832 + seed, r = 0.78 + hash(i, seed * 10) * 0.45;
      p.push([cx + Math.cos(an) * rx * r, cy + Math.sin(an) * ry * r]);
    }
    poly(p, SPOT, 0.55, -0.4, -0.4, 1);
  }
  function scene(f, a) {
    const sway = Math.sin(a) * 4, bend = Math.sin(a - 0.8) * 1.6;
    const flick = pulse(f, 20, 23, 25, 30);
    for (const s of [-1, 1]) {
      const fx = s < 0 ? 0 : flick;
      part(() => {
        poly(spline([[82 + s * 31, 82], [82 + s * 48, 68 - fx * 8], [82 + s * 68, 67 - fx * 12], [82 + s * 58, 85 - fx * 6], [82 + s * 34, 98], [82 + s * 31, 82]], 6), FUR, 0.6, s * 0.1, -0.5, 3);
        poly(spline([[82 + s * 36, 84], [82 + s * 49, 73 - fx * 7], [82 + s * 61, 72 - fx * 10], [82 + s * 52, 83 - fx * 5], [82 + s * 37, 92], [82 + s * 36, 84]], 6), PINK, 0.5, 0, -0.5, 2);
        curve([[82 + s * 40, 86 - fx * 2], [82 + s * 49, 80 - fx * 6], [82 + s * 57, 75 - fx * 9]], "#fff6e4", 2);
      }, "#3c1c08", true);
    }
    for (const s of [-1, 1]) {
      const bx = 82 + s * 15, tx = 82 + s * 23 + bend, ty = 30;
      part(() => tube([[bx, 70], [82 + s * 18 + bend * 0.4, 50], [tx, ty]], 7.5, 6, FUR), "#3c1c08", true);
      for (let k = 0; k < 4; k++) spot(bx + s * (k * 1.8) + s * (k % 2 ? 2 : -2), 62 - k * 8, 3, 2.6, k + s + 2);
      part(() => {
        ell(tx, ty - 1, 8.5, 7.5, TUFT);
        for (let i = 0; i < 17; i++) {
          const an = -3.35 + i / 16 * 3.6, l = 11 + (i % 3) * 3;
          const x0 = tx + Math.cos(an) * 5, y0 = ty - 1 + Math.sin(an) * 4;
          const x1 = tx + Math.cos(an) * l + sway * (0.6 + (i % 2) * 0.5), y1 = ty - 1 + Math.sin(an) * l + Math.abs(sway) * 0.2;
          tube([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 1], [x1, y1]], 2.6, 0.6, TUFT);
        }
      }, "#0a0204", true);
      for (let i = 0; i < 7; i++) {
        const x = tx - 6 + i * 2;
        curve([[x, ty - 1], [x + sway * 0.3, ty - 6 - (i % 2) * 2], [x + sway * 0.8, ty - 9 - (i % 3)]], i % 2 ? "#98603c" : "#54301c", 1);
      }
    }
    still("head", () => {
      part(() => poly(spline([[82, 58], [103, 62], [117, 74], [119, 94], [110, 112], [106, 130], [95, 146], [82, 150], [69, 146], [58, 130], [54, 112], [45, 94], [47, 74], [61, 62], [82, 58]], 6), FUR, 0.66, -0.45, -0.3, 6), "#3c1c08", true);
      const spots = [[58, 74, 8, 7], [52, 92, 5, 7], [106, 74, 8, 7], [112, 92, 5, 8], [66, 65, 6, 4], [98, 65, 6, 4], [61, 109, 5, 6], [103, 109, 5, 6], [82, 72, 5, 6], [68, 83, 3, 3], [97, 83, 3, 3]];
      spots.forEach((s, i) => spot(s[0], s[1], s[2], s[3], i + 1));
      part(() => tube([[82, 62], [82, 80]], 2, 3, TUFT), "#3c1c08");
      part(() => ell(82, 131, 27, 20, CREAM), "#6c4420", true);
      for (const s of [-1, 1]) {
        part(() => { ell(82 + s * 12, 125, 4, 5.5, M("240c08 44201a 64362a", T.flat), s * 0.6); }, "#8c5c3c");
        curve([[82 + s * 8, 119], [82 + s * 13, 117], [82 + s * 18, 121]], "#fff6e4", 2);
      }
      curve([[68, 139], [75, 143], [82, 141], [89, 143], [96, 139]], "#6c3420", 2);
      line(82, 134, 82, 141, "#9a7858", 1);
      for (let i = 0; i < 14; i++) px(66 + hash(i, 3) * 32, 130 + hash(i, 4) * 7, "#9a7858");
    });
    const shut = f === 38 || f === 39 || f === 40;
    for (const s of [-1, 1]) {
      const x = 82 + s * 22, y = 95;
      curve([[x - 9, y - 8], [x, y - 13], [x + 9, y - 8]], "#98521c", 3);
      if (shut) curve([[x - 7, y], [x, y + 4], [x + 7, y]], "#2c1008", 3);
      else {
        part(() => ell(x, y, 7, 8.5, M("0a0408 1c0c10 341c18 54301c", T.flat, 1)), "#5a2c10");
        ell(x, y + 3, 4, 3.4, "#54241c");
        ell(x - 2.5, y - 3, 2.4, 2.6, "#ffffff"); ell(x + 2.5, y + 3, 1.2, 1.2, "#ffe4c8");
      }
      for (let k = 0; k < 3; k++) line(x + s * (5 + k), y - 6 + k * 3, x + s * (11 + k), y - 9 + k * 4, "#1c0804", 2);
    }
    for (const s of [-1, 1]) ell(82 + s * 30, 110, 6, 3, M("e8845c f89c74 ffb48c", T.flat));
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 8) % 48) / 48, x = 12 + u * 136, y = [46, 58, 112, 126, 36, 138][i] + Math.sin(u * 6.28 + i) * 4;
      if ((x > 40 && x < 124 && y > 56) || u < 0.04 || u > 0.94) continue;
      line(x, y, x + 5, y - 1, i % 2 ? "#e8b848" : "#c89434", 1); px(x + 6, y - 1, "#fff0b0");
    }
    twinkle(f, 8, 39, 34, 6);
    twinkle(f, 30, 126, 40, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return giraffe_ossicone_horns_hi;
},
function(){
const ceramic_lemon_reamer_jug_hi = (() => {
  // 上で搾って下に溜まる陶器レモン搾り壺　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const BLUE = M("34588c 4c7cae 70a4ca 98c8e0 bce0ee dcf2f8 f8ffff", T.soft, 1);
  const BLUED = M("22406c 34588c 4c7cae 70a4ca 98c8e0", T.soft);
  const JUICE = M("9a6404 cc9004 f0bc0c ffdc20 ffee60 fff8b4", T.soft, 1);
  const RIND = M("a46c04 d89c04 fcc80c ffe228 fff274 fffbc4", (x, y) => hash(x, y) > 0.86 ? -0.16 : (noise(x * 0.3, y * 0.3) - 0.5) * 0.12, 1);
  const PITH = M("d8c890 f4eabc fffbe4", T.flat);
  const LEAF = M("0c4020 14602c 248438 40a844 74c854", T.soft);
  const CX = 76;
  function scene(f, a) {
    still("jug", () => {
      part(() => tube([[117, 90], [135, 86], [141, 101], [136, 118], [117, 125]], 6.5, 6.5, BLUE), "#142444", true);
      part(() => poly(spline([[37, 100], [27, 93], [16, 76], [23, 73], [33, 80], [44, 87], [37, 100]], 5), BLUE, 0.64, -0.4, -0.3, 3), "#142444", true);
      part(() => cyl(CX, 84, 136, 44, 12, BLUE, 1.06), "#142444", true);
      part(() => ell(CX, 143, 36, 6, BLUED), "#142444");
      for (let x = 31; x <= 121; x++) {
        const u = (x - CX) / 45, z = Math.sqrt(Math.max(0, 1 - u * u));
        px(x, 93 + 11 * z, "#4c7cae"); px(x, 95 + 11 * z, "#dcf2f8");
        px(x, 129 + 11 * z - 3, "#4c7cae"); px(x, 131 + 11 * z - 3, "#dcf2f8");
      }
      for (const s of [[CX, 123, 1], [48, 118, 0.66], [104, 118, 0.66]]) {
        part(() => {
          ell(s[0], s[1], 11 * s[2], 11, RIND); ell(s[0], s[1], 8.6 * s[2], 8.6, PITH);
          for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.39; ell(s[0] + Math.cos(an) * 4.6 * s[2], s[1] + Math.sin(an) * 4.6, 2.4 * s[2], 2.2, JUICE, an); }
          px(s[0], s[1], "#fffbe4");
        }, "#34588c");
      }
      line(39, 100, 41, 126, "#ffffff", 3); line(46, 106, 46, 112, "#ffffff", 2);
    });
    still("lid", () => {
      part(() => cyl(CX, 76, 84, 48, 13, BLUE), "#142444", true);
      part(() => ell(CX, 76, 48, 14, BLUE), "#142444");
      part(() => ell(CX, 76, 41, 11, BLUED), "#22406c");
      part(() => ell(CX, 77, 37, 9, JUICE), "#9a6404");
      for (let i = 0; i < 9; i++) ell(44 + i * 8.2, 80 + (i % 2) * 3 - Math.abs(i - 4) * 0.5, 1.8, 1.2, "#22406c");
      part(() => {
        const top = [CX, 30];
        poly(spline([top, [CX + 8, 37], [CX + 16, 54], [CX + 23, 72], [CX + 16, 80], [CX, 83], [CX - 16, 80], [CX - 23, 72], [CX - 16, 54], [CX - 8, 37], top], 5), BLUE, 0.62, -0.62, -0.25, 3);
        for (const k of [-0.95, -0.55, -0.12, 0.34, 0.74, 1]) {
          curve([[CX + k * 2, 33], [CX + k * 11, 48], [CX + k * 18, 66], [CX + k * 20, 77]], "#4c7cae", 2);
          curve([[CX + k * 2 - 2, 35], [CX + k * 11 - 3, 49], [CX + k * 18 - 3, 66], [CX + k * 20 - 3, 76]], "#f8ffff", 1);
        }
      }, "#142444", true);
      part(() => ell(CX, 31, 3.6, 3.4, BLUE), "#142444");
      for (let t = 0; t < 120; t++) { const an = t / 120 * 3.1416, x = CX + Math.cos(an) * 24, y = 76 + Math.sin(an) * 7; px(x, y, "#ffee60"); px(x, y + 1, "#f0bc0c"); }
    });
    const t = f;
    const drop = (x, y, r) => part(() => {
      ell(x, y, r, r * 1.2, JUICE);
      poly([[x - r + 0.5, y - 1], [x, y - r * 2.4], [x + r - 0.5, y - 1]], JUICE, 0.65);
      px(x - 1, y - 1, "#ffffff"); px(x - 1, y - 2, "#ffffff");
    }, "#8c5404", true);
    if (t < 24) {
      const u = t / 23, e = u * u;
      const x = CX + 4 + 19 * Math.pow(e, 0.7), y = 40 + 31 * e;
      line(CX + 4, 40, CX + 4 + (x - CX - 4) * 0.55, 40 + (y - 40) * 0.55, "#ffdc20", 2);
      drop(x, y, 2.6 + u * 2.4);
      if (t > 8 && t < 20) star(x + 8, y - 6, 5 * Math.sin((t - 8) / 12 * Math.PI), "#ffe46c");
    } else if (t < 32) {
      const u = (t - 24) / 7;
      drop(CX + 23 + u * 4, 71 + u * u * 10, 4.6 - u);
    } else if (t < 42) {
      const u = (t - 32) / 9;
      for (const s of [-1, -0.4, 0.5, 1]) part(() => ell(CX + 27 + s * u * 10, 79 - Math.sin(u * 3.14) * (13 - Math.abs(s) * 5), 1.8, 1.8, JUICE), "#8c5404");
      for (let k = 0; k < 70; k++) { const an = k / 70 * 6.283; px(CX + 27 + Math.cos(an) * (3 + u * 8), 79 + Math.sin(an) * (1.2 + u * 2.6), "#fff8b4"); }
    }
    still("fruit", () => {
      for (const s of [[110, 146, -0.2], [97, 147, 0.5]]) part(() => { ell(s[0], s[1], 12, 5, LEAF, s[2]); line(s[0] - 9, s[1] - s[2] * 8, s[0] + 9, s[1] + s[2] * 8, "#74c854", 1); }, "#04200c", true);
      part(() => ell(128, 134, 18, 17, RIND), "#6c4404", true);
      part(() => ell(126, 136, 13.5, 14, PITH), "#a46c04");
      ell(126, 136, 11, 11.5, JUICE);
      for (let k = 0; k < 8; k++) { const an = k * 0.785; line(126, 136, 126 + Math.cos(an) * 11, 136 + Math.sin(an) * 11.5, "#fffbe4", 1); }
      ell(126, 136, 2, 2, PITH);
      for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.39; line(126 + Math.cos(an) * 5, 136 + Math.sin(an) * 5, 126 + Math.cos(an) * 8, 136 + Math.sin(an) * 9, "#fff8b4", 1); }
    });
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = CX - 26 + u * 52;
      line(x - 3, 77 + Math.sin(u * 3.14) * 3, x + 3, 77 + Math.sin(u * 3.14) * 3, "#fff8b4", 1);
    }
    twinkle(f, 4, CX - 9, 46, 7);
    twinkle(f, 14, 26, 70, 6);
    twinkle(f, 26, 122, 122, 6);
    twinkle(f, 38, 108, 92, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ceramic_lemon_reamer_jug_hi;
},
function(){
const fx_celestial_clockwork_hi = (() => {
  // 金歯車と星座線が噛み合う刻魔法輪　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const CRYS = M("061044 0c2070 1438a0 2058c8 3480e4 58acf4 9cdcff e0f8ff", T.soft);
  const GOLD = M("542804 84480a b87614 e4a828 ffd04c ffe888 fffadc", T.brush, 1);
  const BRONZE = M("3c1c08 603010 8c4c18 b87424 dca040 f4cc74", T.brush, 1);
  const RUBY = M("5c0c34 981450 d02c74 f8589c ff98c4 ffdcec", T.flat, 1);
  const CX = 82, CY = 82;
  function gear(x, y, R, teeth, rot, m, spokes) {
    const p = [];
    const th = Math.max(3.4, R * 0.17);
    for (let i = 0; i < teeth; i++) {
      const s = 6.2832 / teeth, b = rot + i * s;
      for (const q of [[0, R - th], [0.14, R], [0.46, R], [0.6, R - th], [0.82, R - th]]) p.push([x + Math.cos(b + q[0] * s) * q[1], y + Math.sin(b + q[0] * s) * q[1]]);
    }
    part(() => {
      poly(p, m, 0.6, -0.55, -0.6, 2);
      const ri = R - th - 4, hub = R * 0.24;
      for (let j = Math.floor(y - ri); j <= y + ri; j++) for (let i = Math.floor(x - ri); i <= x + ri; i++) {
        const dx = i - x, dy = j - y, d = Math.hypot(dx, dy);
        if (d > ri) continue;
        let an = Math.atan2(dy, dx) - rot;
        an = ((an % (6.2832 / spokes)) + 6.2832 / spokes) % (6.2832 / spokes);
        const near = Math.min(an, 6.2832 / spokes - an) * d;
        if (d < hub + 2 || near < R * 0.09) paint(i, j, m, 0.62 - (dx + dy) / R * 0.3);
        else if (d > ri - 1.6 || d < hub + 3.6 || near < R * 0.09 + 1.6) px(i, j, (dx + dy) < 0 ? m.r[1] : m.r[m.r.length - 2]);
        else paint(i, j, CRYS, 0.2 - (dx + dy) / R * 0.12);
      }
      ell(x, y, hub, hub, m);
      ell(x, y, hub * 0.55, hub * 0.55, RUBY);
      px(x - hub * 0.2, y - hub * 0.25, "#ffffff");
      for (let k = 0; k < spokes; k++) { const an = rot + k * 6.2832 / spokes; ell(x + Math.cos(an) * (R - th - 2), y + Math.sin(an) * (R - th - 2), 1.3, 1.3, "#fffadc"); }
    }, "#241004", true);
  }
  const STARS = [[[36, 56], [50, 36], [70, 26], [62, 48], [40, 82]], [[124, 96], [134, 112], [116, 130], [96, 138], [104, 118]], [[30, 100], [44, 126], [70, 138], [56, 110]]];
  function scene(f, a) {
    still("disc", () => {
      part(() => ell(CX, CY, 66, 66, GOLD), "#241004", false);
      part(() => ell(CX, CY, 61, 61, M("04082c 0c1858 142c88 2048b4 3068d8", T.soft)), "#241004");
      for (let y = CY - 59; y <= CY + 59; y++) for (let x = CX - 59; x <= CX + 59; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (d > 59) continue;
        const neb = noise(x * 0.045 + 3, y * 0.045) * 0.7 + noise(x * 0.13, y * 0.13) * 0.3;
        paint(x, y, CRYS, 0.04 + neb * 0.38 + (d / 59) * (d / 59) * 0.2 + (d > 49 && d < 58 ? 0.14 : 0));
      }
      for (let i = 0; i < 90; i++) {
        const an = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 56;
        px(CX + Math.cos(an) * r, CY + Math.sin(an) * r, i % 3 ? "#9cdcff" : "#ffffff");
      }
      for (let t = 0; t < 400; t++) { const an = t / 400 * 6.2832; px(CX + Math.cos(an) * 49, CY + Math.sin(an) * 49, "#58acf4"); }
      curve([[30, 62], [38, 44], [52, 30], [70, 22]], "#e0f8ff", 2);
    });
    const rn = f / 48;
    for (let i = 0; i < 24; i++) {
      const an = i / 24 * 6.2832 + rn * 6.2832 / 6;
      const x = CX + Math.cos(an) * 54, y = CY + Math.sin(an) * 54;
      const c = Math.cos(an), s = Math.sin(an);
      if (i % 4 === 0) { line(x - c * 4, y - s * 4, x + c * 4, y + s * 4, "#e0f8ff", 2); line(x + s * 3, y - c * 3, x - s * 3, y + c * 3, "#e0f8ff", 1); }
      else if (i % 4 === 2) { line(x - c * 3, y - s * 3, x + c * 2, y + s * 2, "#9cdcff", 2); px(x + c * 4, y + s * 4, "#ffffff"); }
      else ell(x, y, 1.3, 1.3, "#9cdcff");
    }
    for (const c of STARS) {
      path(c, "#6cc4f8", 1);
      for (const p of c) { ell(p[0], p[1], 2.4, 2.4, "#9cdcff"); ell(p[0], p[1], 1, 1, "#ffffff"); }
    }
    gear(69, 87, 33, 16, rn * 6.2832 / 8, GOLD, 4);
    gear(106, 61, 23, 12, -rn * 6.2832 / 6 + 0.12, GOLD, 4);
    gear(110, 100, 17, 9, -rn * 6.2832 / 3 + 0.3, BRONZE, 3);
    path([[69, 87], [106, 61], [110, 100], [69, 87]], "#e0f8ff", 1);
    for (let i = 0; i < 4; i++) {
      const an = i * 1.5708 - 1.5708, x = CX + Math.cos(an) * 64, y = CY + Math.sin(an) * 64;
      part(() => { poly([[x, y - 7], [x + 3, y - 2], [x + 7, y], [x + 3, y + 2], [x, y + 7], [x - 3, y + 2], [x - 7, y], [x - 3, y - 2]], GOLD, 0.65, -0.5, -0.5, 1); ell(x, y, 2.4, 2.4, CRYS); }, "#241004", true);
    }
    const spots = STARS[0].concat(STARS[1], STARS[2]);
    for (let k = 0; k < 8; k++) {
      const p = spots[(k * 5 + 1) % spots.length];
      twinkle(f, k * 6, p[0], p[1], 8, "#9cdcff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_celestial_clockwork_hi;
},
function(){
const pin_the_tail_donkey_hi = (() => {
  // 紙ロバに尾を貼る目隠し尾貼り　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const PAPER = M("b89464 d8bc88 eedaac fbeccc fff8e4", T.felt);
  const GREY = M("46445c 66647e 8a889e acaabc cccad8 e8e8f0", T.felt);
  const WHITE = M("a8a0b0 ccc6d0 ebe6ea fffcf8", T.felt);
  const MANE = M("14101c 262030 3c3448 564c62 746a80", T.fur);
  const PINK = M("a85868 d0808c f0a8ac ffd0cc", T.soft);
  const PIN = M("5c040c 94101c cc2028 f84038 ff8070 ffc0b0", T.flat, 1);
  const GRASS = M("2c6c28 44902c 68b434 94d444 c4ec70", T.soft);
  function scene(f, a) {
    still("board", () => {
      part(() => poly([[18, 20], [142, 17], [145, 131], [129, 147], [19, 145]], PAPER, 0.72, -0.2, -0.25, 2), "#5c3c1c", false);
      part(() => poly([[145, 131], [129, 147], [128, 133]], PAPER, 0.4, -0.5, -0.5, 1), "#5c3c1c", true);
      part(() => {
        poly(spline([[21, 132], [46, 127], [84, 132], [116, 126], [142, 129], [129, 143], [22, 142], [21, 132]], 4), GRASS, 0.55, -0.2, -0.4, 1);
        for (let i = 0; i < 46; i++) { const x = 23 + i * 2.4 + hash(i, 2) * 2, y = 130 + hash(i, 3) * 9; line(x, y, x - 1 + (i % 3), y - 4, i % 2 ? "#c4ec70" : "#2c6c28", 1); }
      }, "");
      for (const s of [[25, 25, -0.75, "#f46ca4", "#c83c78", "#ffb0d0"], [135, 23, 0.75, "#48a4f4", "#2070c4", "#a0d8ff"]]) {
        const c = Math.cos(s[2]), n = Math.sin(s[2]);
        const P = (u, v) => [s[0] + u * c - v * n, s[1] + u * n + v * c];
        part(() => { poly([P(-12, -5), P(12, -5), P(12, 5), P(-12, 5)], s[3]); path([P(-10, -3), P(10, -3)], s[5], 2); path([P(-6, -4), P(-10, 4)], s[4], 1); path([P(2, -4), P(-2, 4)], s[4], 1); path([P(10, -4), P(6, 4)], s[4], 1); }, "#4c1c40", true);
      }
    });
    still("donkey", () => {
      for (const x of [70, 108]) part(() => { cap(x, 94, x + 1, 128, 7, 5, M("34324a 46445c 66647e 8a889e", T.felt)); rbox(x - 5, 127, 12, 9, 3, MANE, 0.45, 2); }, "#24182c", true);
      part(() => ell(88, 87, 36, 24, GREY), "#24182c", true);
      part(() => ell(86, 100, 24, 9, WHITE, 0.03), "");
      for (const x of [56, 96]) part(() => { cap(x + 2, 92, x, 132, 8.5, 5.5, GREY); rbox(x - 6, 130, 13, 10, 3, MANE, 0.55, 2); line(x - 4, 131, x + 5, 131, "#746a80", 1); }, "#24182c", true);
      part(() => tube([[66, 90], [52, 70], [46, 56]], 15, 12, GREY), "#24182c", true);
      for (const s of [[35, 25, -0.3], [59, 24, 0.33]]) {
        part(() => { ell(s[0], s[1] + 8, 7.5, 18, GREY, s[2]); ell(s[0], s[1] + 9, 3.6, 13, PINK, s[2]); ell(s[0] - Math.sin(s[2]) * -15, s[1] + 8 - Math.cos(s[2]) * 15, 3.4, 4, MANE, s[2]); }, "#24182c", true);
      }
      part(() => { for (let i = 0; i < 9; i++) ell(53 + i * 3.4, 41 + i * 5.2, 4.6, 6, MANE, -0.6); }, "#0c0814", true);
      part(() => ell(43, 58, 18, 19, GREY, 0.2), "#24182c", true);
      part(() => ell(34, 73, 16, 13, WHITE, -0.2), "#24182c", true);
      part(() => { for (const q of [[44, 41, 0.3], [50, 40, 0.9], [38, 41, -0.3]]) ell(q[0], q[1], 3.4, 7.5, MANE, q[2]); }, "#0c0814");
      part(() => ell(46, 56, 4.6, 6, K), "#46445c");
      rect(44, 52, 3, 3, "#ffffff"); px(48, 59, "#c8c4dc");
      line(41, 49, 52, 48, "#46445c", 2);
      for (let k = 0; k < 3; k++) line(50 + k, 52 + k * 2, 54 + k, 50 + k * 3, "#24182c", 1);
      ell(25, 71, 2.6, 3.2, "#5c4858", 0.4); ell(37, 69, 1.8, 2.4, "#5c4858", -0.2);
      curve([[24, 79], [32, 83], [42, 80]], "#6c4854", 2);
      ell(50, 70, 4.4, 2.6, M("e4909c f4acb0 ffc4c0", T.flat));
      part(() => ell(118, 80, 2.6, 2.6, "#e8e8f0"), "#46445c");
    });
    const t = f;
    let e, rot;
    if (t < 26) {
      const u = ease(t / 25);
      e = [132 - 14 * u + Math.sin(t / 26 * Math.PI * 4) * 6 * (1 - u * 0.6), 38 + 42 * u];
      rot = Math.sin(t / 26 * Math.PI * 4) * 0.34;
    } else if (t < 40) {
      e = [118, 80];
      rot = Math.sin((t - 26) * 0.9) * 0.3 * Math.max(0, 1 - (t - 26) / 12);
    } else {
      const u = ease((t - 40) / 8);
      e = [118 + 14 * u, 80 - 42 * u];
      rot = Math.sin(u * Math.PI) * 0.22;
    }
    const P = (x, y) => [e[0] + x * Math.cos(rot) - y * Math.sin(rot), e[1] + x * Math.sin(rot) + y * Math.cos(rot)];
    if (t >= 40 || t < 26) { const q = P(3, 58); ell(118, 80, 2.2, 2.2, "#66647e"); }
    part(() => {
      tube([P(0, 0), P(10, 6), P(13, 18), P(12, 30)], 4.4, 3.4, GREY);
    }, "#24182c", true);
    part(() => {
      for (let i = -4; i <= 4; i++) {
        const w = Math.sin(a * 2 + i) * 1.6;
        tube([P(12 + i * 0.5, 27), P(12 + i * 2.2, 37), P(12 + i * 2.4 + w, 48 - Math.abs(i))], 3, 0.8, MANE);
      }
    }, "#0c0814", true);
    part(() => { const q = P(0, 0); ell(q[0], q[1], 6.6, 6.6, PIN); ell(q[0] - 2, q[1] - 2, 1.8, 1.6, "#ffffff"); }, "#2c0408", true);
    if (t >= 26 && t < 34) {
      for (let k = 0; k < 8; k++) { const an = k * 0.785 + 0.39, r = 11 + (t - 26) * 1.2; line(118 + Math.cos(an) * r, 80 + Math.sin(an) * r, 118 + Math.cos(an) * (r + 4), 80 + Math.sin(an) * (r + 4), "#f0a818", 2); }
    }
    twinkle(f, 29, 133, 66, 8);
    twinkle(f, 34, 96, 50, 6);
    twinkle(f, 10, 84, 30, 5, "#ffb0d0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pin_the_tail_donkey_hi;
},
function(){
const electric_jar_opener_dome_hi = (() => {
  // 瓶蓋を自動で掴み回す電動開栓器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const WHITE = M("5c6084 848aac aeb4d0 d4d8ea eef0f8 ffffff", T.soft, 1);
  const STEEL = M("2c3050 4a5274 737c9e a2acc8 d0d8ea ffffff", T.brush, 1);
  const JAM = M("34040c 5c0814 881020 b41c2c dc3038 f86058 ffa090", T.crust, 1);
  const GLASS = M("7c2030 a83844 d45c64 f49094 ffc4c4", T.soft);
  const LID = M("7c5008 b07c10 dcaa1c ffd438 ffe87c fff8c4", T.brush, 1);
  const LABEL = M("c8ac7c e4d0a4 fbeecb fffbea", T.felt);
  const LAMP = M("0c5c28 149040 28cc50 6cf474 c4ffc0", T.flat, 1);
  const CX = 82;
  function scene(f, a) {
    const grab = ease(pulse(f, 4, 11, 40, 47));
    const spin = ease((f - 12) / 20) - ease((f - 38) / 9);
    const on = f >= 10 && f < 40;
    const shake = on && f < 33 ? (f % 2 ? 1 : 0) : 0;
    still("jar", () => {
      part(() => rbox(39, 90, 87, 62, 16, JAM, 0.56, 12), "#1c0408", false);
      part(() => rbox(47, 82, 71, 14, 4, GLASS, 0.6, 5), "#1c0408", true);
      for (let i = 0; i < 70; i++) {
        const x = 46 + hash(i, 1) * 73, y = 96 + hash(i, 2) * 50;
        if (y > 106 && y < 137 && x > 52 && x < 112) continue;
        ell(x, y, 1.6 + hash(i, 3) * 2, 1.4 + hash(i, 4) * 1.6, JAM);
        if (i % 4 === 0) px(x - 1, y - 1, "#ffa090");
      }
      part(() => rbox(52, 104, 61, 36, 5, LABEL, 0.72, 3), "#5c1420", true);
      for (let x = 55; x < 111; x += 6) { rect(x, 106, 3, 3, "#d8303c"); rect(x + 3, 135, 3, 3, "#d8303c"); }
      part(() => { for (const q of [[76, 123], [89, 126], [83, 116]]) { ell(q[0], q[1], 7.4, 7.4, JAM); px(q[0] - 3, q[1] - 3, "#ffffff"); for (let k = 0; k < 6; k++) px(q[0] + Math.cos(k) * 4, q[1] + Math.sin(k) * 4, "#ffa090"); } }, "#3c040c", true);
      part(() => { ell(70, 114, 7, 3.4, M("14602c 248438 40a844 74c854", T.soft), 0.5); ell(95, 113, 8, 3.4, M("14602c 248438 40a844 74c854", T.soft), -0.5); }, "#04200c");
      curve([[84, 110], [85, 107], [90, 111]], "#14602c", 2);
      line(45, 103, 45, 141, "#ffa090", 3); line(120, 106, 120, 134, "#f86058", 2);
    });
    const lidUp = f >= 30 && f < 43 ? Math.round(ease((f - 30) / 4) * 3 - ease((f - 39) / 4) * 3) : 0;
    const ly = 72 - lidUp;
    if (lidUp > 0) { rect(50, 82 - lidUp, 65, lidUp, "#24040a"); line(52, 82 - lidUp, 112, 82 - lidUp, "#ff8070", 1); }
    part(() => {
      cyl(CX, ly, ly + 9, 37, 5, LID);
      for (let x = CX - 35; x <= CX + 35; x += 4) {
        const xx = CX - 36 + ((x - CX + 36 + spin * 26) % 72 + 72) % 72;
        const u = (xx - CX) / 37, z = Math.sqrt(Math.max(0, 1 - u * u));
        line(xx, ly + 3 + 5 * z, xx, ly + 8 + 4 * z, "#7c5008", 1); line(xx + 1, ly + 3 + 5 * z, xx + 1, ly + 8 + 4 * z, "#fff8c4", 1);
      }
    }, "#3c2004", true);
    const sx = shake;
    still("dome", () => {
      part(() => {
        poly(spline([[30, 62], [31, 42], [42, 24], [60, 14], [82, 11], [104, 14], [122, 24], [133, 42], [134, 62], [120, 68], [82, 72], [44, 68], [30, 62]], 6), WHITE, 0.62, -0.5, -0.35, 6);
        curve([[38, 50], [40, 36], [50, 25], [66, 18]], "#ffffff", 3);
        curve([[31, 56], [56, 64], [82, 66], [108, 64], [133, 56]], "#848aac", 2);
        curve([[31, 58], [56, 66], [82, 68], [108, 66], [133, 58]], "#ffffff", 1);
      }, "#242848", false);
      part(() => ell(82, 27, 17, 9, STEEL), "#242848", true);
      part(() => rbox(62, 44, 40, 13, 6, M("14182c 242c48 38446c", T.flat), 0.55, 3), "#848aac", true);
      for (let k = 0; k < 4; k++) rect(67 + k * 5, 49, 2, 4, "#54608c");
      part(() => ell(119, 47, 4, 4, M("9c1428 d83044 ff6c70 ffb4b4", T.flat, 1)), "#4c0c18");
      for (let k = 0; k < 4; k++) line(40 + k, 46 + k * 4, 50 + k, 49 + k * 4, "#848aac", 1);
    }, sx, 0);
    still("btn", () => { part(() => ell(82, 26, 10, 5.4, WHITE), "#242848"); }, sx, 0);
    if (on) {
      part(() => ell(82 + sx, 26, 8, 4.4, LAMP), "#0c5c28");
      ell(79 + sx, 24, 2, 1.2, "#ffffff");
      for (let k = -2; k <= 2; k++) { const an = -1.5708 + k * 0.55; line(82 + Math.cos(an) * 20, 24 + Math.sin(an) * 13, 82 + Math.cos(an) * 24, 24 + Math.sin(an) * 17, "#6cf474", 2); }
    }
    ell(95 + sx, 50, 3, 3, on ? LAMP : M("14301c 20482c 34603c", T.flat));
    for (const s of [-1, 1]) {
      const reach = 50 - grab * 10;
      const x = CX + s * reach;
      part(() => tube([[CX + s * 46 + sx, 60], [CX + s * (reach + 9), 68], [x + s * 3, 78]], 6.5, 5.5, STEEL), "#14182c", true);
      part(() => {
        rbox(x - 5 + s, 72, 11, 15, 4, STEEL, 0.62, 3);
        for (let k = 0; k < 4; k++) line(x - s * 4, 74 + k * 3, x - s * 6, 75 + k * 3, "#d0d8ea", 2);
      }, "#14182c", true);
      part(() => ell(CX + s * 46 + sx, 60, 6, 6, STEEL), "#14182c", true);
      px(CX + s * 46 + sx, 60, "#14182c");
    }
    if (spin > 0.02 && f < 33) {
      for (let t = 0; t <= 44; t++) {
        const an = 0.35 + t / 44 * 0.8, x = CX + Math.cos(an) * 60, y = 74 + Math.sin(an) * 22;
        px(x, y, "#f0a818"); px(x, y + 1, "#f0a818");
        const x2 = CX - Math.cos(an) * 60, y2 = 74 - Math.sin(an) * 3 + 12;
        px(x2, y2, "#f0a818"); px(x2, y2 + 1, "#f0a818");
      }
      line(137, 82, 134, 90, "#f0a818", 2); line(137, 82, 144, 85, "#f0a818", 2);
    }
    twinkle(f, 33, 52, 70, 9);
    twinkle(f, 37, 112, 72, 7);
    twinkle(f, 0, 50, 26, 7, "#b8d8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_jar_opener_dome_hi;
},
function(){
const brass_proportional_divider_hi = (() => {
  // 比率を写すX字の真鍮比例コンパス　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), colors = new Map();
  const K = "#24162a";
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    if (typeof h === "number") return h;
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, u = a >> 16 & 255;
    return (0xff000000 | (Math.round(u + ((b >> 16 & 255) - u) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const T = {
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.1,
    flat: () => 0,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.035, y * 0.11) * 7; const f = ((w % 2) + 2) % 2; return (f < 0.3 ? -0.17 : f < 0.55 ? 0.07 : 0) + (noise(x * 0.09, y * 0.8) - 0.5) * 0.12; },
    woodV: (x, y) => T.wood(y, x),
    cloth: (x, y) => ((x & 3) === 0 ? -0.06 : 0) + ((y & 3) === 0 ? -0.06 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.1,
    felt: (x, y) => (hash(x, y) - 0.5) * 0.11 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    leather: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.17 + (noise(x * 0.09, y * 0.09) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.17, y * 0.17) - 0.5) * 0.26 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.14 : 0),
    brush: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.13,
    fur: (x, y) => (noise(x * 0.85 + y * 0.25, y * 0.24) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    crust: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.5 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.25,
    bark: (x, y) => (noise(x * 0.5, y * 0.09) - 0.5) * 0.45 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.18
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(s => C("#" + s)), r = [];
    for (let i = 0; i < src.length; i++) {
      r.push(src[i]);
      if (i < src.length - 1) r.push(mix(src[i], src[i + 1], 0.5));
    }
    return { r: r, tex: tex || T.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const r = m.r, n = r.length;
    v += m.tex(x, y);
    const k = Math.floor(v * (n - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paint(x, y, m, v) { px(x, y, m.r ? tone(m, v, x, y) : C(m)); }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, col);
  }
  function light(nx, ny, nz) {
    return 0.16 + 0.86 * Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz);
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.7 && nx + ny > 0.55) t += 0.13;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.94) t += (h - 0.94) * 9 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.ceil(Math.max(r0, r1)) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (!m.r) { px(x, y, m); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        let t = light(nx, ny, nz);
        if (d > 0.66 && nx + ny > 0.5) t += 0.12;
        if (m.spec) { const h = -0.3 * nx - 0.38 * ny + 0.87 * nz; if (h > 0.95) t += (h - 0.95) * 10 * m.spec; }
        paint(x, y, m, t);
      }
    }
  }
  function spans(p, fn) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo - 0.5); y <= Math.floor(hi + 0.5); y++) {
      const s = Math.min(hi - 0.02, Math.max(lo + 0.02, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
    }
  }
  const mask = new Uint8Array(N * N);
  function poly(p, m, base, gx, gy, bev) {
    if (!m.r) { const c = C(m); spans(p, (x, y) => px(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const pts = [];
    spans(p, (x, y) => { if (x >= 0 && y >= 0 && x < N && y < N) { mask[y * N + x] = 1; pts.push(x, y); } });
    const B = bev === undefined ? 2 : bev, mx = (a + c) / 2, my = (b + d) / 2;
    for (let i = 0; i < pts.length; i += 2) {
      const x = pts[i], y = pts[i + 1], j = y * N + x;
      let v = (base === undefined ? 0.55 : base) + (gx === undefined ? -0.25 : gx) * (x - mx) / (c - a || 1) + (gy === undefined ? -0.35 : gy) * (y - my) / (d - b || 1);
      if (B) {
        if (!mask[j - B * N] || !mask[j - B]) v += 0.2;
        else if (!mask[j + B * N] || !mask[j + B]) v -= 0.2;
      }
      paint(x, y, m, v);
    }
    for (let i = 0; i < pts.length; i += 2) mask[pts[i + 1] * N + pts[i]] = 0;
  }
  function rbox(x, y, w, h, r, m, base, bev) {
    const B = bev === undefined ? 4 : bev, x2 = x + w - 1, y2 = y + h - 1;
    for (let j = Math.floor(y); j <= y2; j++) {
      for (let i = Math.floor(x); i <= x2; i++) {
        const cx = Math.max(x + r, Math.min(x2 - r, i)), cy = Math.max(y + r, Math.min(y2 - r, j));
        let dx = i - cx, dy = j - cy;
        const q = Math.hypot(dx, dy);
        if (q > r + 0.35) continue;
        if (!m.r) { px(i, j, m); continue; }
        let edge = r - q, nx = 0, ny = 0;
        if (q > 0) { nx = dx / q; ny = dy / q; } else {
          const l = i - x, rr = x2 - i, t = j - y, bt = y2 - j, e = Math.min(l, rr, t, bt);
          edge = e;
          if (e === t) ny = -1; else if (e === l) nx = -1; else if (e === bt) ny = 1; else nx = 1;
        }
        let v = (base === undefined ? 0.6 : base) - 0.14 * ((i - x) / w - 0.5) - 0.2 * ((j - y) / h - 0.5);
        if (edge < B) v += (-0.45 * nx - 0.6 * ny) * 0.5 * (1 - edge / B);
        paint(i, j, m, v);
      }
    }
  }
  function cyl(cx, top, bot, rx, ry, m, taper) {
    const k = taper === undefined ? 1 : taper, R = rx * Math.max(1, k);
    for (let x = Math.ceil(cx - R); x <= cx + R; x++) {
      for (let y = Math.floor(top); y <= bot + ry; y++) {
        const s = Math.max(0, Math.min(1, (y - top) / (bot - top))), w = rx * (1 + (k - 1) * s), u = (x - cx) / (w + 0.3);
        if (u < -1 || u > 1) continue;
        const z = Math.sqrt(1 - u * u);
        if (y > bot + ry * z + 0.3 || y < top + ry * z - 0.3) continue;
        let t = 0.14 + 0.82 * Math.max(0, -0.56 * u + 0.83 * z);
        if (u > 0.82) t += 0.14;
        if (m.spec && u > -0.56 && u < -0.34) t += 0.22 * m.spec;
        paint(x, y, m, t);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    const W = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), col = C(c);
    const h = Math.floor((W - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) px(x + a - h, y + b - h, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [];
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
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  function tube(p, r0, r1, m) {
    const q = spline(p, 4);
    for (let i = 1; i < q.length; i++) {
      const a = r0 + (r1 - r0) * (i - 1) / (q.length - 1), b = r0 + (r1 - r0) * i / (q.length - 1);
      cap(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], a, b, m);
    }
  }
  function begin() {
    const prev = [cur, bx0, by0, bx1, by1];
    cur = pool.pop() || new Uint32Array(N * N);
    bx0 = by0 = N; bx1 = by1 = 0;
    return prev;
  }
  function end(prev, edge, shadow) {
    const temp = cur, x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
    const e = edge === "" ? 0 : C(edge || K);
    if (x1 >= x0) {
      for (let y = Math.max(2, y0 - 2); y <= Math.min(N - 3, y1 + 3); y++) {
        for (let x = Math.max(2, x0 - 2); x <= Math.min(N - 3, x1 + 3); x++) {
          const i = y * N + x;
          if (temp[i]) { px(x, y, temp[i]); continue; }
          if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) px(x, y, e);
          else if (shadow && cur[i] && (temp[i - 2 * N - 2] || temp[i - 3 * N - 2])) cur[i] = mix(cur[i], C("#2a1238"), 0.34);
        }
      }
      for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(temp);
  }
  function part(fn, edge, shadow) { const p = begin(); fn(); end(p, edge, shadow); }
  function still(key, fn, dx, dy) {
    let L = cache.get(key);
    if (!L) {
      const prev = begin();
      fn();
      const idx = [], col = [];
      for (let i = 0; i < N * N; i++) if (cur[i]) { idx.push(i); col.push(cur[i]); cur[i] = 0; }
      pool.push(cur);
      cur = prev[0]; bx0 = prev[1]; by0 = prev[2]; bx1 = prev[3]; by1 = prev[4];
      L = { idx: idx, col: col };
      cache.set(key, L);
    }
    const ox = Math.round(dx || 0), oy = Math.round(dy || 0);
    for (let i = 0; i < L.idx.length; i++) px(L.idx[i] % N + ox, (L.idx[i] / N | 0) + oy, L.col[i]);
  }
  function star(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); px(x, y + i, i * i * 3 > r * r ? c || "#ffe66d" : "#ffffff"); }
      if (r > 3) rect(x - 1, y - 1, 3, 3, "#ffffff");
    }, "#9a5a2c");
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, (r || 6) * Math.sin((t + 0.5) / 10 * Math.PI), c);
  }
  function steam(x, y, h, f, seed, r) {
    for (let k = 0; k < 3; k++) {
      const u = ((f + seed + k * 16) % 48) / 48;
      const cx = x + Math.sin(u * 6.283 + k + seed) * 4, cy = y - u * h, s = (r || 5) * (0.35 + 0.65 * Math.sin(u * Math.PI));
      part(() => {
        for (const q of [[0, 0, 1], [s * 0.65, -s * 0.55, 0.7], [-s * 0.45, -s * 0.8, 0.55]]) {
          const R = s * q[2];
          for (let j = Math.floor(-R); j <= R; j++) for (let i = Math.floor(-R); i <= R; i++) {
            if (i * i + j * j > R * R) continue;
            const X = Math.round(cx + q[0] + i), Y = Math.round(cy + q[1] + j);
            if (u > 0.68 && BAYER[(Y & 3) * 4 + (X & 3)] / 16 < (u - 0.68) * 2.6) continue;
            px(X, Y, i + j < -R * 0.3 ? "#ffffff" : i + j > R * 0.6 ? "#cfd2ea" : "#eef0fc");
          }
        }
      }, u > 0.72 ? "" : "#9a93b8");
    }
  }
  const ease = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
  const pulse = (t, a, b, c, d) => Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));

  const BRASS = M("4c2808 7a460c a87018 d49c2c f4c850 ffe488 fff8d0", T.brush, 1);
  const BRASSD = M("3c1c04 603408 8c5810 b4801c d8a834", T.brush, 1);
  const STEEL = M("232844 40486c 687296 98a2c0 c8d0e4 ffffff", T.flat, 1);
  const CX = 82, CY = 80;
  function scene(f, a) {
    const open = 0.36 + Math.sin(a) * 0.13;
    const tips = [];
    const leg = (an, m, lit) => {
      const c = Math.cos(an), s = Math.sin(an);
      const at = (l, w) => [CX + c * l - s * w, CY + s * l + c * w];
      for (const e of [-1, 1]) {
        const L = e < 0 ? 68 : 66;
        part(() => {
          poly([at(e * (L - 20), -3.6), at(e * L, -0.5), at(e * L, 0.5), at(e * (L - 20), 3.6)], STEEL, 0.6, -0.5, -0.4, 1);
          const p = at(e * (L - 18), -1), q = at(e * (L - 4), 0);
          line(p[0], p[1], q[0], q[1], "#ffffff", 1);
        }, "#14102c", true);
        tips.push(at(e * L, 0));
      }
      part(() => {
        poly([at(-54, -5), at(-30, -8), at(30, -8), at(54, -5), at(54, 5), at(30, 8), at(-30, 8), at(-54, 5)], m, lit, -0.34, -0.5, 3);
        poly([at(-45, -2.4), at(45, -2.4), at(45, 2.4), at(-45, 2.4)], BRASSD, 0.2, 0, 0, 0);
        let p = at(-45, 3), q = at(45, 3);
        line(p[0], p[1], q[0], q[1], "#ffe488", 1);
        for (let l = -44; l <= 44; l += 4) {
          if (Math.abs(l) < 13) continue;
          const h = l % 20 === 0 || l % 20 === -0 ? 4 : 2;
          p = at(l, 7); q = at(l, 7 - h);
          line(p[0], p[1], q[0], q[1], "#4c2808", 1);
        }
        p = at(-28, -6); q = at(28, -6);
        line(p[0], p[1], q[0], q[1], "#fff8d0", 1);
      }, "#241004", true);
      for (const e of [-1, 1]) {
        part(() => { const q = at(e * 50, 0); ell(q[0], q[1], 4.6, 4.6, BRASS); line(q[0] - 2, q[1] + 2, q[0] + 2, q[1] - 2, "#4c2808", 1); }, "#241004", true);
      }
    };
    leg(-1.5708 - open + 0.06, BRASSD, 0.66);
    leg(-1.5708 + open + 0.06, BRASS, 0.66);
    still("knob", () => {
      part(() => {
        for (let i = 0; i < 24; i++) { const an = i / 24 * 6.2832; ell(CX + Math.cos(an) * 14, CY + Math.sin(an) * 14, 2.6, 2.6, BRASS); }
        ell(CX, CY, 14, 14, BRASS);
      }, "#241004", true);
      part(() => ell(CX, CY, 10, 10, BRASSD), "#4c2808");
      part(() => ell(CX, CY, 7, 7, STEEL), "#241004", true);
      ell(CX - 2, CY - 3, 2, 1.4, "#ffffff");
    });
    const k = a * 1;
    const slot = Math.sin(k) * 0.35 + 0.7;
    line(CX - Math.cos(slot) * 5, CY - Math.sin(slot) * 5, CX + Math.cos(slot) * 5, CY + Math.sin(slot) * 5, "#232844", 2);
    twinkle(f, 0, tips[0][0], tips[0][1], 8, "#ffe488");
    twinkle(f, 12, tips[3][0], tips[3][1], 8, "#ffe488");
    twinkle(f, 24, tips[1][0], tips[1][1], 8, "#ffe488");
    twinkle(f, 36, tips[2][0], tips[2][1], 8, "#ffe488");
    twinkle(f, 18, CX + 8, CY - 9, 7);
    const g = ((f % 24) / 24) * 84 - 42;
    const c = Math.cos(-1.5708 + open + 0.06), s = Math.sin(-1.5708 + open + 0.06);
    if (Math.abs(g) > 16) for (let w = -6; w <= 6; w++) {
      const x = Math.round(CX + c * (g + w * 0.6) - s * w), y = Math.round(CY + s * (g + w * 0.6) + c * w), i = y * N + x;
      if (main[i] && (main[i] & 255) > 150) main[i] = mix(main[i], C("#ffffff"), 0.65);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main;
    scene(f, f * Math.PI / 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return brass_proportional_divider_hi;
}
]);
