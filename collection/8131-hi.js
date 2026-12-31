window.pixelBatch("8131-hi",[
function(){
const floating_sauna_raft_hi = (() => {
  // 煙突から湯気が立つ湖上のサウナ舟　12fps・48コマ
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

  const LOG = M("3a1e18 5a3020 7e4628 a46434 c48648 dca866", T.wood);
  const END = M("7a4a28 a87040 cc9658 e8bc7c fadba4", T.soft);
  const DECK = M("6a3e26 8e5830 b47a42 d49e5c eabd7c", T.wood);
  const WALL = M("5c2e1e 7e4226 a05a30 c07840 da9a58 eeb874", T.woodV);
  const ROOF = M("122a2c 1c4440 2a6254 3c8268 58a47c", T.wood);
  const IRON = M("17131f 2a2636 44405a 66627e 9290ac", T.brush, 1);
  const WATER = M("174a86 2066a8 2e86c6 48a8dc 74c8ee b4eafc", T.soft);
  const WARM = M("c2621a f09a24 ffc83c ffe678 fff8c0", T.soft);
  function logEnd(x, y, r) {
    part(() => {
      ell(x, y, r, r, LOG);
      ell(x, y, r - 2, r - 2, END);
      ell(x, y, r - 4, r - 4, M("8e5830 b47a42 d49e5c", T.soft));
      ell(x, y, r - 5.5, r - 5.5, END);
      px(x, y, "#5a3020"); line(x + 1, y, x + r - 3, y - 2, "#8e5830", 1);
    }, "#2a1210", true);
  }
  function scene(f, a) {
    const bob = Math.round(Math.sin(a) * 3);
    const roll = i => Math.round(Math.sin(a * 2 + i * 0.09) * 1.4);
    part(() => {
      for (let x = 11; x <= 152; x++) {
        const u = (x - 81.5) / 70.5, h = Math.sqrt(Math.max(0, 1 - u * u));
        const y0 = 134 - h * 9 + roll(x), y1 = 137 + h * 16;
        for (let y = Math.round(y0); y <= y1; y++) paint(x, y, WATER, 0.62 - (y - y0) / 46 + (noise(x * 0.09 - a * 0, y * 0.45 + Math.sin(a + x * 0.02) * 1.3) - 0.5) * 0.35);
      }
    }, "#0e2450");
    still("raft", () => {
      for (let i = 0; i < 3; i++) part(() => cap(18, 119 + i * 6, 142, 119 + i * 6, 4.5, 4.5, LOG), "#2a1210");
      part(() => {
        poly([[20, 110], [142, 110], [148, 122], [14, 122]], DECK, 0.62, -0.2, -0.3, 1);
        for (let x = 24; x < 146; x += 9) line(x, 111, x + Math.round((x - 80) * 0.07), 121, "#6a3e26", 1);
      }, "#2a1210", true);
      part(() => cap(17, 126, 145, 126, 5, 5, LOG), "#2a1210", true);
      for (let i = 0; i < 9; i++) logEnd(22 + i * 14.7, 134, 7.4);
      for (const x of [40, 120]) part(() => { curve([[x, 123], [x - 2, 132], [x, 140]], "#e8d8a8", 3); }, "#5a4020");
    }, 0, bob);
    still("house", () => {
      part(() => rbox(27, 62, 68, 52, 2, WALL, 0.58, 2), "#2a1210", true);
      for (let x = 34; x < 94; x += 8) { line(x, 63, x, 112, "#6a361f", 1); line(x + 1, 63, x + 1, 112, "#cc8a50", 1); }
      part(() => poly([[27, 62], [61, 40], [95, 62]], WALL, 0.5, -0.2, -0.4, 1), "#2a1210");
      part(() => { ell(61, 55, 6, 6, DECK); ell(61, 55, 3.5, 3.5, WARM); line(61, 52, 61, 58, "#6a3e26", 1); line(58, 55, 64, 55, "#6a3e26", 1); }, "#2a1210", true);
      part(() => {
        poly([[61, 31], [104, 62], [99, 68], [61, 41]], ROOF, 0.45, -0.2, -0.3, 2);
        poly([[61, 31], [18, 62], [23, 68], [61, 41]], ROOF, 0.68, -0.2, -0.3, 2);
        for (let k = 1; k < 7; k++) {
          const u = k / 7;
          line(61 - 43 * u, 31 + 31 * u, 61 - 43 * u + 4, 31 + 31 * u + 6, "#163430", 1);
          line(61 + 43 * u, 31 + 31 * u, 61 + 43 * u - 4, 31 + 31 * u + 6, "#163430", 1);
        }
      }, "#0c1c20", true);
      part(() => rbox(34, 72, 24, 22, 2, DECK, 0.75, 2), "#2a1210", true);
      part(() => rbox(37, 75, 18, 16, 1, WARM, 0.62, 2), "#5a3010");
      line(46, 75, 46, 90, "#7e4226", 2); line(37, 82, 54, 82, "#7e4226", 2);
      line(39, 80, 43, 76, "#fffbe0", 1); line(49, 89, 53, 85, "#fffbe0", 1);
      part(() => rbox(32, 94, 28, 4, 1, DECK, 0.66, 2), "#2a1210", true);
      part(() => rbox(68, 73, 22, 41, 2, DECK, 0.55, 2), "#2a1210", true);
      for (const x of [73, 79, 84]) line(x, 75, x, 112, "#7a4a2a", 1);
      part(() => rbox(73, 78, 12, 11, 4, WARM, 0.55, 2), "#4a2410");
      part(() => { line(71, 94, 71, 101, "#ffe08a", 2); }, "#4a2410");
      for (const y of [78, 106]) { line(86, y, 89, y, "#24162a", 2); }
    }, 0, bob);
    still("chimney", () => {
      part(() => cyl(110, 35, 108, 6, 2.5, IRON), "#0c0814", true);
      part(() => cyl(110, 30, 36, 9, 3, IRON), "#0c0814", true);
      part(() => ell(110, 30, 6, 2, "#0c0814"), "");
      for (const y of [52, 78]) part(() => cyl(110, y, y + 3, 7.5, 2.5, IRON), "#0c0814");
      part(() => rbox(100, 98, 21, 16, 2, IRON, 0.5, 3), "#0c0814", true);
      part(() => rbox(105, 102, 11, 8, 1, WARM, 0.45, 1), "#0c0814");
      line(108, 102, 108, 109, "#2a2636", 1); line(112, 102, 112, 109, "#2a2636", 1);
    }, 0, bob);
    still("bucket", () => {
      part(() => cyl(133, 96, 111, 8, 3, DECK, 0.85), "#2a1210", true);
      part(() => cyl(133, 99, 101, 8.4, 3, IRON), "");
      part(() => cyl(133, 108, 110, 7.4, 3, IRON), "");
      part(() => ell(133, 96, 7, 2.5, WATER), "#2a1210");
      curve([[126, 96], [128, 88], [133, 85], [138, 88], [140, 96]], "#66627e", 1);
      part(() => { cap(139, 93, 147, 80, 1.6, 1.6, END); ell(139, 94, 4, 3, DECK); }, "#2a1210");
    }, 0, bob);
    steam(111, 27 + bob, 11, f, 0, 8);
    steam(116, 28 + bob, 11, f, 8, 6);
    if (f % 24 < 12) { px(46, 84, "#ffffff"); }
    for (let i = 0; i < 9; i++) {
      const x = 20 + i * 15 + Math.sin(a + i * 2) * 4, y = 142 + (i % 3) * 3 + (i > 1 && i < 7 ? 2 : -2), w = 3 + 3 * Math.sin(a * 2 + i * 1.3);
      line(x - w, y, x + w, y, "#b4eafc", 1);
    }
    for (let x = 16; x < 148; x++) {
      const y = 140 + bob * 0.5 + Math.sin(x * 0.25 + a * 3) * 1.3;
      if (noise(x * 0.16, f % 24 * 0.11) > 0.36) { px(x, y, "#e8fcff"); px(x, y + 1, "#74c8ee"); }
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
return floating_sauna_raft_hi;
},
function(){
const medical_vial_crimper_hi = (() => {
  // 薬瓶の銀蓋を締める医療クリンパ　12fps・48コマ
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

  const STEEL = M("2c3050 4a5274 737c9e a2acc8 d0d8ea ffffff", T.brush, 1);
  const BLUE = M("0e2470 17409c 2466c8 3c92e8 6cbcff b8e4ff", T.soft, 1);
  const CAP = M("4c5478 7c86aa aeb8d4 dce4f4 ffffff", T.brush, 1);
  const GLASS = M("6c96b8 94bcd8 bcdcee e0f4fc ffffff", T.soft, 1);
  const LIQ = M("0e6a80 1890a0 30b4b8 5cd6d0 a8f4e8", T.soft);
  const LABEL = M("b4b4cc d8d8e8 f4f4fa ffffff", T.soft);
  function scene(f, a) {
    const t = f;
    const sq = pulse(t, 8, 17, 30, 42);
    const s = ease(sq);
    still("vial", () => {
      part(() => { rbox(27, 90, 52, 60, 10, GLASS, 0.6, 8); }, "#1c3458", true);
      part(() => rbox(38, 77, 30, 16, 2, GLASS, 0.55, 5), "#1c3458");
      part(() => rbox(34, 74, 38, 7, 3, GLASS, 0.72, 3), "#1c3458", true);
      part(() => {
        rbox(31, 112, 44, 34, 7, LIQ, 0.55, 6);
        line(33, 112, 72, 112, "#a8f4e8", 2);
        for (let i = 0; i < 9; i++) ell(36 + hash(i, 4) * 34, 134 + hash(i, 9) * 9, 1, 1, "#c8fff4");
      }, "#0e5066");
      part(() => rbox(29, 108, 48, 29, 2, LABEL, 0.7, 3), "#3c3c6c");
      rect(30, 110, 46, 4, "#e8485c"); rect(30, 111, 46, 1, "#ff8a92");
      part(() => { rbox(36, 117, 16, 16, 2, M("9c1830 d02c40 f4505c", T.soft), 0.6, 2); rect(42, 119, 4, 12, "#ffffff"); rect(38, 123, 12, 4, "#ffffff"); }, "#6c0c20");
      for (const q of [[56, 119, 16], [56, 123, 12], [56, 127, 17], [56, 131, 9]]) rect(q[0], q[1], q[2], 2, "#8484a8");
      line(33, 95, 33, 106, "#ffffff", 3); line(33, 140, 36, 144, "#ffffff", 2); line(73, 96, 74, 105, "#e0f4fc", 2);
    });
    const lowArm = -s * 0.085;
    const R = (ang, x, y) => [66 + (x - 66) * Math.cos(ang) - (y - 66) * Math.sin(ang), 66 + (x - 66) * Math.sin(ang) + (y - 66) * Math.cos(ang)];
    const hinge = [92, 57];
    const Q = (ang, pts) => pts.map(p => {
      const c = Math.cos(ang), sn = Math.sin(ang), dx = p[0] - hinge[0], dy = p[1] - hinge[1];
      return [hinge[0] + dx * c - dy * sn, hinge[1] + dx * sn + dy * c];
    });
    const th = (1 - s) * 0.12;
    part(() => {
      const g = Q(th * 0.9, [[92, 57], [112, 70], [146, 88]]);
      tube(Q(th * 0.9, [[90, 56], [99, 62], [108, 67]]), 5, 5.5, STEEL);
      tube([g[1], g[2]], 8, 8.6, BLUE);
      for (let k = 0; k < 5; k++) {
        const q = Q(th * 0.9, [[119 + k * 5, 67 + k * 2.6], [113 + k * 5, 79 + k * 2.6]]);
        line(q[0][0], q[0][1], q[1][0], q[1][1], "#17409c", 2);
      }
    }, "#14102e", true);
    part(() => {
      tube(Q(-th * 0.6, [[88, 60], [80, 68], [78, 76], [70, 76]]), 5.5, 4.5, STEEL);
    }, "#14102e", true);
    still("cap", () => {
      part(() => cyl(53, 61, 71, 19, 4, CAP), "#1c1c3c", true);
      part(() => ell(53, 61, 19, 4.5, CAP), "#1c1c3c");
      part(() => ell(53, 61, 10, 2.5, M("9a2438 d83c50 ff7080", T.soft)), "#5c1020");
      for (let x = 37; x <= 69; x += 4) line(x, 68, x, 73, "#7c86aa", 1);
      line(36, 66, 70, 66, "#eef4ff", 1);
    });
    if (s > 0.5) { line(36, 72, 70, 72, "#ffffff", 2); line(38, 74, 68, 74, "#7c86aa", 1); }
    part(() => {
      const g = Q(-th, [[92, 57], [112, 42], [146, 17]]);
      tube(Q(-th, [[90, 58], [99, 52], [108, 46]]), 5, 5.5, STEEL);
      tube([g[1], g[2]], 8, 8.6, BLUE);
      for (let k = 0; k < 5; k++) {
        const q = Q(-th, [[113 + k * 5, 35 - k * 3.4], [120 + k * 5, 45 - k * 3.4]]);
        line(q[0][0], q[0][1], q[1][0], q[1][1], "#17409c", 2);
      }
      line(g[1][0], g[1][1] - 5, g[2][0] - 2, g[2][1] - 4, "#b8e4ff", 2);
    }, "#14102e", true);
    const off = (1 - s) * 7;
    part(() => {
      tube(Q(th * 0.4, [[94, 54], [82, 46], [76, 50 - off * 0.3]]), 7, 6, STEEL);
      poly([[81, 43], [81, 58 - off * 0.2], [73 + off, 76], [70 + off, 71], [71 + off, 58], [68 + off * 0.5, 48]], STEEL, 0.62, -0.4, -0.4, 2);
    }, "#14102e", true);
    part(() => {
      poly([[34 - off, 57], [30 - off, 60], [31 - off, 73], [36 - off, 76], [37 - off, 71], [35 - off, 68], [35 - off, 61]], STEEL, 0.65, -0.4, -0.3, 2);
      tube([[34 - off, 59], [33 - off, 50], [42, 43], [62, 42], [76, 47]], 4, 6.5, STEEL);
    }, "#14102e", true);
    part(() => { ell(hinge[0], hinge[1], 9, 9, STEEL); ell(hinge[0], hinge[1], 5, 5, CAP); }, "#14102e", true);
    line(89, 54, 95, 60, "#2c3050", 2); line(89, 60, 95, 54, "#2c3050", 2);
    if (s > 0.85) {
      for (const q of [[25, 66, -1, 0], [27, 78, -1, 1], [80, 78, 1, 1], [29, 53, -1, -1]]) line(q[0] + q[2] * 2, q[1] + q[3] * 2, q[0] + q[2] * 8, q[1] + q[3] * 7, "#f0a818", 2);
    }
    twinkle(f, 18, 68, 65, 8);
    twinkle(f, 24, 40, 70, 6);
    twinkle(f, 40, 132, 26, 6, "#b8e4ff");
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
return medical_vial_crimper_hi;
},
function(){
const baseball_bat_weight_ring_hi = (() => {
  // 素振り用にバットへ通す重りリング　12fps・48コマ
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

  const ASH = M("5a3018 844a22 b06c30 d48e42 ecb260 fbd690 ffedbc", T.flat, 1);
  const WRAP = M("16101e 271c30 3c2c48 564262 7a627e", T.leather);
  const RED = M("4e0818 7c0c20 ae1824 dc302c f85a40 ff9068 ffc8a0", T.soft, 1);
  const PAD = M("1a1424 2c2438 443a54 64587a", T.leather);
  function scene(f, a) {
    const th = -0.70 + Math.sin(a) * 0.13 + Math.sin(a * 2) * 0.025;
    const c = Math.cos(th), s = Math.sin(th), P = [32, 127];
    const at = (l, w) => [P[0] + c * l - s * w, P[1] + s * l + c * w];
    const half = l => l < 8 ? 5.5 : l < 56 ? 5.5 : l < 112 ? 5.5 + ease((l - 56) / 56) * 8.5 : 14;
    const grain = (l, w) => {
      const g = w * 0.75 + noise(l * 0.035, w * 0.12) * 4;
      return (((g % 3) + 3) % 3 < 0.45 ? -0.14 : 0) + (noise(l * 0.1, w * 0.7) - 0.5) * 0.09;
    };
    const body = (l0, l1, m, extra, tex) => {
      for (let l = l0; l <= l1; l += 0.6) {
        const h = typeof half === "function" ? half(l) + extra : extra;
        const hh = l > 147 ? h * Math.sqrt(Math.max(0, 1 - ((l - 147) / 7) * ((l - 147) / 7))) : h;
        for (let w = -hh; w <= hh; w += 0.6) {
          const u = w / (hh + 0.4), z = Math.sqrt(Math.max(0, 1 - u * u));
          let v = 0.14 + 0.72 * Math.max(0, 0.6 * u * -1 + 0.8 * z);
          if (u < -0.3 && u > -0.55) v += 0.16;
          if (u > 0.82) v += 0.12;
          const q = at(l, w), x = Math.round(q[0]), y = Math.round(q[1]);
          paint(x, y, m, v + (tex ? tex(l, w) : 0));
        }
      }
    };
    if (Math.abs(Math.cos(a)) > 0.62) {
      const dir = Math.cos(a) > 0 ? 1 : -1;
      for (let k = 0; k < 3; k++) {
        const r = 116 - k * 17, w0 = dir > 0 ? 0.20 : -0.20, w1 = dir > 0 ? 0.36 : -0.36;
        for (let t = 0; t <= 14; t++) {
          const an = th + w0 + (w1 - w0) * t / 14;
          px(P[0] + Math.cos(an) * r, P[1] + Math.sin(an) * r, t < 7 ? "#8aa0d0" : "#c4d4f4");
          px(P[0] + Math.cos(an) * r, P[1] + Math.sin(an) * r + 1, "#c4d4f4");
        }
      }
    }
    part(() => {
      body(2, 154, ASH, 0, grain);
    }, "#2e140c", true);
    part(() => {
      body(10, 52, WRAP, 0.6, (l, w) => (((l * 0.9 + w * 0.8) % 8) + 8) % 8 < 1.4 ? -0.3 : (((l * 0.9 + w * 0.8) % 8) + 8) % 8 < 3 ? 0.14 : 0);
    }, "#120a18");
    part(() => {
      for (let w = -10; w <= 10; w += 0.6) for (let l = 0; l <= 8; l += 0.6) {
        const u = w / 10, q = at(l - 1, w);
        if (l < 8 * Math.sqrt(Math.max(0, 1 - u * u)) * 0.5 + 3.5) paint(Math.round(q[0]), Math.round(q[1]), ASH, 0.72 - u * 0.4 - (l > 5 ? 0.2 : 0));
      }
    }, "#2e140c", true);
    const bulge = 1 + Math.max(0, Math.sin(a * 2)) * 0.05;
    const ringL = 99 + Math.sin(a - 1.2) * 2;
    const ring = (l0, l1, hw, m, v0) => {
      for (let w = -hw; w <= hw; w += 0.6) {
        const u = w / (hw + 0.4), z = Math.sqrt(Math.max(0, 1 - u * u)), bow = z * 6;
        for (let l = l0; l <= l1; l += 0.6) {
          let v = v0 + 0.66 * Math.max(0, -0.6 * u + 0.8 * z);
          if (u < -0.3 && u > -0.52) v += 0.28;
          if (u > 0.84) v += 0.16;
          if (l < l0 + 2.5) v += 0.18; else if (l > l1 - 2.5) v -= 0.16;
          const q = at(l + bow - 4, w);
          paint(Math.round(q[0]), Math.round(q[1]), m, v);
        }
      }
    };
    part(() => ring(ringL - 14, ringL + 14, 23 * bulge, RED, 0.08), "#2c040e", true);
    part(() => ring(ringL - 7, ringL + 7, 24.5 * bulge, RED, 0.16), "#4e0818");
    part(() => ring(ringL + 14, ringL + 17, 16, PAD, 0.2), "#120a18", true);
    for (const w of [-15, -5, 5, 15]) {
      const u = w / 24, q = at(ringL + Math.sqrt(1 - u * u) * 6 - 4, w * bulge);
      part(() => ell(q[0], q[1], 2.3, 2.3, M("7a7c9c b8bcd4 ffffff", T.flat)), "#4e0818");
    }
    const g = ((f % 24) / 24) * 40 - 20;
    for (let l = -12; l <= 12; l += 0.6) {
      const q = at(ringL + g * 0.6 + l * 0.15, -11 + l * 0.2);
      if (Math.abs(g * 0.6 + l * 0.15) < 11) { px(q[0], q[1], "#ffe4d0"); px(q[0], q[1] + 1, "#ff9068"); }
    }
    const sp = at(ringL - 3, -19);
    twinkle(f, 4, sp[0], sp[1], 8);
    const sp2 = at(146, -7);
    twinkle(f, 28, sp2[0], sp2[1], 6);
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
return baseball_bat_weight_ring_hi;
},
function(){
const victorian_spats_gaiters_hi = (() => {
  // ボタンが並ぶクラシックな足首カバー　12fps・48コマ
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

  const FELT = M("6c5a5c 94806e baa688 d8c6a2 eee0bc fcf2d6 fffbea", T.felt);
  const BACK = M("4a3c44 685660 887466 a69274 c0ac88", T.felt);
  const BTN = M("0c0812 1c1424 342a40 544662 8a7a9a d4cce4", T.flat, 1);
  const LEA = M("2a120e 4a2216 6e3620 964e2a ba6c3a d89458", T.leather);
  const BRASS = M("6a3c14 a86c1e dca238 ffd766 fff4b8", T.brush, 1);
  function scene(f, a) {
    const sway = y => Math.round(Math.sin(a * 2 - y * 0.022) * Math.max(0, (112 - y) / 100) * 4.2);
    const W = pts => pts.map(p => [p[0] + sway(p[1]), p[1]]);
    const sp = (pts, n) => W(spline(pts, n || 6));
    part(() => poly(sp([[84, 17], [103, 23], [106, 52], [103, 82], [107, 104], [126, 118], [112, 126], [90, 112], [83, 82], [82, 44], [84, 17]]), BACK, 0.52, -0.3, -0.3, 3), "#2a1c28");
    part(() => {
      const outline = sp([[42, 20], [62, 14], [90, 20], [91, 48], [87, 74], [90, 96], [102, 108], [124, 116], [142, 126], [146, 138], [132, 134], [116, 136], [100, 132], [84, 138], [66, 140], [46, 138], [41, 130], [45, 108], [50, 90], [48, 68], [42, 44], [42, 20]]);
      poly(outline, FELT, 0.62, -0.42, -0.2, 4);
      curve(W([[58, 26], [62, 52], [60, 82], [56, 108], [55, 134]]), "#baa688", 2);
      curve(W([[61, 27], [65, 52], [63, 82], [59, 108], [58, 134]]), "#fff6de", 1);
      curve(W([[80, 80], [82, 96], [94, 110], [116, 121], [136, 130]]), "#d8c6a2", 2);
      curve(W([[50, 96], [62, 104], [76, 100]]), "#baa688", 2);
      curve(W([[52, 100], [62, 108], [72, 106]]), "#d8c6a2", 1);
    }, "#3a2430", true);
    const stitch = pts => {
      const q = sp(pts, 12);
      for (let i = 0; i < q.length; i++) if (i % 4 < 2) px(q[i][0], q[i][1], "#8a6c58");
    };
    stitch([[46, 25], [46, 44], [52, 68], [54, 90], [49, 108], [45, 129], [50, 134], [66, 136], [84, 134], [100, 128], [116, 132], [133, 130], [141, 133]]);
    stitch([[47, 24], [62, 19], [86, 24]]);
    stitch([[71, 22], [72, 48], [70, 74], [75, 96], [92, 112], [112, 122], [134, 129]]);
    part(() => {
      poly(sp([[41, 17], [62, 10], [92, 17], [91, 26], [62, 19], [42, 26], [41, 17]]), LEA, 0.62, -0.4, -0.3, 2);
    }, "#1c0a08", true);
    stitch([[44, 20], [62, 14], [89, 21]]);
    part(() => {
      poly(sp([[76, 20], [88, 21], [87, 48], [83, 74], [86, 94], [97, 108], [92, 112], [78, 98], [73, 74], [77, 48], [76, 20]]), FELT, 0.75, -0.3, -0.1, 2);
    }, "#6c5058", true);
    stitch([[79, 24], [80, 48], [76, 74], [81, 96], [92, 108]]);
    const buttons = [[82, 33], [82, 52], [78, 71], [80, 90]];
    for (let k = 0; k < 4; k++) {
      const b = buttons[k], x = b[0] + sway(b[1]), y = b[1];
      line(x - 11, y + 1, x - 2, y, "#6c5058", 1); line(x - 11, y - 1, x - 2, y - 2, "#fffbea", 1);
      part(() => {
        ell(x, y, 6.2, 6.2, BTN);
        ell(x, y, 3.6, 3.6, M("1c1424 342a40 544662 8a7a9a", T.flat, 1));
        ell(x - 2, y - 2.4, 1.3, 1.1, "#ffffff");
        px(x - 1, y + 1, "#0c0812"); px(x + 1, y - 1, "#0c0812");
      }, "#140a1c", true);
      const t = (f - k * 7 + 48) % 48;
      if (t < 8) star(x - 2, y - 2, 7 * Math.sin((t + 0.5) / 8 * Math.PI), "#d4ccff");
    }
    still("strap", () => {
      part(() => tube([[66, 137], [68, 147], [80, 151], [94, 146], [99, 132]], 4, 4, LEA), "#1c0a08", true);
      for (let i = 0; i < 6; i++) ell(71 + i * 4.6, 147 + Math.sin(i / 5 * Math.PI) * 3, 0.8, 0.8, "#2a120e");
      part(() => { rbox(58, 130, 18, 17, 4, BRASS, 0.62, 3); }, "#4a2410", true);
      part(() => rbox(63, 135, 8, 7, 2, LEA, 0.35, 1), "#4a2410");
      line(61, 138, 70, 138, "#fff4b8", 2);
      part(() => ell(99, 130, 4, 4, BRASS), "#4a2410", true);
    });
    twinkle(f, 30, 61, 133, 6);
    twinkle(f, 12, 48, 24, 5);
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
return victorian_spats_gaiters_hi;
},
function(){
const nordic_glogg_mug_hi = (() => {
  // 干し葡萄とアーモンドが沈む北欧温酒　12fps・48コマ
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

  const POT = M("5a5e8c 8a90b8 babfda dee2f0 f6f7fc ffffff", T.soft, 1);
  const INNER = M("8a90b8 babfda dee2f0 f6f7fc", T.soft);
  const WINE = M("26061a 440a28 661034 8c1a40 b02c4c d44c60", T.soft);
  const ALM = M("8a5a34 b8864e e0b878 f8dca8 fff4d8", T.soft, 1);
  const RAI = M("14040c 2a0c18 481828 6e2c38 98484c", T.leather, 1);
  const CIN = M("3c180c 602c12 8a461c b4682c d88e48", T.wood);
  const NAVY = "#2c4c8c", SKYB = "#5c84c4";
  function flake(x, y, r, sq) {
    for (let k = 0; k < 6; k++) {
      const an = k * 1.0472 + 0.5236, c = Math.cos(an) * sq, s = Math.sin(an);
      line(x, y, x + c * r, y + s * r, NAVY, 2);
      const mx = x + c * r * 0.62, my = y + s * r * 0.62;
      for (const d of [-0.8, 0.8]) line(mx, my, mx + Math.cos(an + d) * sq * r * 0.34, my + Math.sin(an + d) * r * 0.34, SKYB, 1);
    }
    ell(x, y, 2 * sq + 0.3, 2, NAVY); px(x, y, "#ffffff");
  }
  function almond(x, y, an, f) {
    part(() => {
      ell(x, y, 7.6, 4.2, ALM, an);
      line(x - Math.cos(an) * 4, y - Math.sin(an) * 4, x + Math.cos(an) * 3, y + Math.sin(an) * 3, "#e0b878", 1);
    }, "#3c0a20", true);
  }
  function scene(f, a) {
    still("mug", () => {
      part(() => {
        tube([[122, 77], [141, 76], [148, 90], [144, 108], [132, 118], [118, 122]], 6.5, 6.5, POT);
      }, "#24244c", true);
      part(() => cyl(75, 67, 136, 52, 14, POT, 0.9), "#24244c", true);
      for (let x = 24; x <= 126; x++) {
        const u = (x - 75) / 52, z = Math.sqrt(Math.max(0, 1 - u * u));
        for (const y of [85, 87]) px(x, y + 12 * z - 2, y === 85 ? NAVY : SKYB);
        for (const y of [129, 132]) px(x, y + 12 * z - 7, y === 132 ? NAVY : SKYB);
        if ((x & 7) < 4) px(x, 89 + 12 * z - 2 + Math.abs((x & 7) - 1.5), SKYB);
        if ((x & 7) < 4) px(x, 127 + 12 * z - 7 - Math.abs((x & 7) - 1.5), SKYB);
      }
      flake(75, 116, 15, 1);
      flake(41, 110, 11, 0.62);
      flake(109, 110, 11, 0.62);
      for (const q of [[57, 104], [93, 104], [57, 127], [93, 127], [30, 123], [119, 123]]) {
        line(q[0] - 2, q[1], q[0] + 2, q[1], NAVY, 1); line(q[0], q[1] - 2, q[0], q[1] + 2, NAVY, 1);
      }
      line(31, 92, 33, 128, "#ffffff", 3); line(38, 97, 39, 103, "#ffffff", 2);
      part(() => ell(75, 67, 52, 15, POT), "#24244c");
      part(() => ell(75, 68, 47, 11.5, INNER), "#6c70a0");
      part(() => ell(75, 70, 46, 9.5, WINE), "#26061a");
    });
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, r = 6 + u * 24;
      for (let t = 0; t < 140; t++) {
        const an = t / 140 * 6.2832, x = 72 + Math.cos(an) * r * 1.5, y = 71 + Math.sin(an) * r * 0.3;
        const ex = (x - 75) / 45, ey = (y - 70) / 9;
        if (ex * ex + ey * ey < 1 && t % 10 < 6) px(x, y, u < 0.5 ? "#c44458" : "#a02a48");
      }
    }
    line(36, 67, 50, 63, "#ff9aa0", 2); line(54, 62, 60, 62, "#d44c60", 1);
    const bob = k => Math.round(Math.sin(a + k * 1.9) * 2);
    part(() => { cap(94, 72, 130, 26, 5.6, 5.6, CIN); }, "#24100c", true);
    part(() => { ell(130, 26, 5.6, 4, CIN, 0.66); ell(130, 26, 3, 2, "#3c180c", 0.66); ell(130.5, 26, 1.2, 0.8, "#d88e48", 0.66); }, "#24100c");
    line(98, 70, 126, 34, "#e8a860", 1); line(105, 66, 121, 45, "#602c12", 1);
    part(() => ell(96, 72, 11, 3, WINE), "#c44458");
    almond(50 + Math.round(Math.sin(a) * 3), 68 + bob(0), -0.35 + Math.sin(a) * 0.12, f);
    almond(79 + Math.round(Math.sin(a + 2) * 2), 73 + bob(1), 0.28 + Math.sin(a + 1) * 0.12, f);
    almond(63 + Math.round(Math.sin(a + 4) * 2), 63 + bob(2), 0.7, f);
    almond(108 + Math.round(Math.sin(a + 1) * 2), 68 + bob(3), -0.55, f);
    for (const q of [[37, 71, 5], [68, 74, 6], [90, 63, 7], [115, 73, 8], [57, 75, 9]]) {
      part(() => { ell(q[0], q[1] + bob(q[2]), 4.2, 3.2, RAI, q[2]); px(q[0] - 1, q[1] + bob(q[2]) - 1, "#d8788c"); }, "#1c0410", true);
    }
    steam(48, 53, 38, f, 0, 7);
    steam(72, 50, 40, f, 11, 8);
    steam(98, 52, 34, f, 23, 6);
    twinkle(f, 10, 33, 96, 6, "#8ab4ff");
    twinkle(f, 34, 120, 68, 5);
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
return nordic_glogg_mug_hi;
},
function(){
const wooden_marble_xylophone_hi = (() => {
  // 玉が音板を転がり落ちる木琴坂玩具　12fps・48コマ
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

  const WOOD = M("4e2814 74401e 9c5e2c c4823e e0a658 f4c87c ffe4a8", T.wood);
  const WOODV = M("4e2814 74401e 9c5e2c c4823e e0a658 f4c87c", T.woodV);
  const BARS = [
    M("6c0c1c a81828 dc2c34 f85446 ff8c74 ffc8b4", T.soft, 1),
    M("8a3408 c25410 ee7c18 ffa232 ffc668 ffe8b4", T.soft, 1),
    M("8a5c08 c08c0c ecbc14 ffdc2c fff070 fffcc4", T.soft, 1),
    M("14561c 228428 3cb034 68d448 a4ee70 dcffb4", T.soft, 1),
    M("085462 0c808c 18aeb0 3cd4cc 80eee0 c8fff4", T.soft, 1),
    M("102c80 1c48b4 2c6ce0 4c98f8 8cc4ff ccecff", T.soft, 1),
    M("38146c 56249c 7a3cc8 a062e6 c694f8 ecd0ff", T.soft, 1)
  ];
  const BALL = M("58040c 8a0c14 bc1c1c e8382c ff6a4a ffa484 ffe0d0", T.soft, 1);
  const PIN = M("70707c a8a8b8 dcdce8 ffffff", T.flat, 1);
  const step = i => [24 + i * 17.6, 52 + i * 13.4];
  function scene(f, a) {
    still("frame", () => {
      part(() => poly([[20, 58], [141, 148], [20, 148]], M("2c160c 44240f 603416 7c4620", T.wood), 0.5, -0.3, -0.3, 1), "#24100a");
      part(() => rbox(12, 50, 13, 100, 3, WOODV, 0.6, 3), "#2a1208", true);
      part(() => ell(18.5, 49, 7, 6, WOOD), "#2a1208", true);
      part(() => poly([[20, 57], [31, 57], [147, 144], [142, 150], [20, 62]], WOOD, 0.68, -0.2, -0.4, 2), "#2a1208", true);
      part(() => rbox(12, 142, 138, 10, 3, WOOD, 0.62, 3), "#2a1208", true);
      for (let i = 0; i < 6; i++) ell(32 + i * 22, 147, 1.6, 1.6, "#4e2814");
      part(() => poly([[64, 142], [80, 116], [96, 142]], WOOD, 0.6, -0.5, -0.2, 2), "#2a1208", true);
    });
    const t = f;
    const at = t < 42 ? t / 6 : 6;
    const hit = Math.min(6, Math.floor(at)), frac = at - hit;
    for (let i = 0; i < 7; i++) {
      const p = step(i), since = t - i * 6;
      const dip = since >= 0 && since < 6 ? Math.round(Math.sin((since + 1) / 7 * Math.PI) * 3) : 0;
      still("bar" + i, () => {
        part(() => rbox(p[0] - 1, p[1] + 9, 20, 6, 2, WOOD, 0.5, 2), "#2a1208", true);
        part(() => {
          rbox(p[0] - 2, p[1], 23, 11, 3, BARS[i], 0.6, 4);
          line(p[0] + 1, p[1] + 2, p[0] + 13, p[1] + 2, BARS[i].r[BARS[i].r.length - 1], 1);
        }, "#22102a", true);
        for (const x of [p[0] + 2, p[0] + 16]) part(() => ell(x, p[1] + 6, 1.8, 1.8, PIN), "#22102a");
      }, 0, dip);
      if (since >= 0 && since < 5) {
        const q = since * 2;
        for (const d of [-1, 1]) line(p[0] + 9 + d * (8 + q * 0.6), p[1] - 4 - q * 0.6, p[0] + 9 + d * (11 + q * 0.6), p[1] - 8 - q * 0.8, BARS[i].r[5], 2);
      }
    }
    let bx, by, sq = 0;
    if (t < 36) {
      const p = step(hit), q = step(hit + 1);
      bx = p[0] + 9 + (q[0] - p[0]) * frac;
      by = p[1] - 9 + (q[1] - p[1]) * frac - Math.sin(frac * Math.PI) * 19;
      sq = frac < 0.1 ? 2 : 0;
    } else if (t < 42) {
      const p = step(6), u = (t - 36) / 6;
      bx = p[0] + 9; by = p[1] - 9 - Math.sin(u * Math.PI) * 14;
    } else {
      const u = (t - 42) / 6, p = step(6), q = step(0);
      bx = p[0] + 9 + (q[0] - p[0]) * ease(u); by = p[1] - 9 + (q[1] - p[1]) * ease(u) - Math.sin(u * Math.PI) * 40;
    }
    part(() => {
      ell(bx, by + sq, 10.5 + sq * 0.6, 10.5 - sq, BALL);
      ell(bx - 4, by - 4 + sq, 2.4, 1.8, "#ffffff");
      curve([[bx - 8, by + 2 + sq], [bx - 2, by + 4 + sq], [bx + 8, by + 1 + sq]], "#8a0c14", 1);
    }, "#2c040c", true);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const x = [62, 92, 118, 140][k] + Math.sin(u * 8 + k) * 4, y = [60, 66, 74, 98][k] - u * 38;
      if (u > 0.88) continue;
      const c = BARS[[0, 2, 4, 6][k]].r[4];
      part(() => {
        ell(x, y, 4, 3, c, -0.4);
        line(x + 3, y, x + 3, y - 13, c, 2);
        if (k % 2) { line(x + 3, y - 13, x + 11, y - 16, c, 2); line(x + 11, y - 16, x + 11, y - 4, c, 2); ell(x + 8, y - 3, 4, 3, c, -0.4); }
        else curve([[x + 4, y - 13], [x + 9, y - 9], [x + 8, y - 4]], c, 2);
      }, "#26122e");
    }
    twinkle(f, 2, 16, 45, 6);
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
return wooden_marble_xylophone_hi;
},
function(){
const kimekomi_brocade_ball_hi = (() => {
  // 金襴布を嵌めた雅な木目込み鞠飾り　12fps・48コマ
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

  const RED = M("3c0418 66082a 9c1030 d01c34 f43c40 ff7a5c ffc09c", T.cloth, 1);
  const BLUE = M("0a0c3c 121c6c 1c309c 2c4ccc 4474ee 70a4ff b8dcff", T.cloth, 1);
  const BROCADE = M("5c2c04 8c5008 bc800c e4ac1c ffd23c ffec80", T.cloth, 1);
  const GOLD = M("5c2c08 92520c c8861a f0b830 ffdc5c fff29c fffce0", T.brush, 1);
  const CX = 82, CY = 70, R = 48;
  let geo = null;
  const sector = [RED, BLUE, RED, BROCADE, BLUE, RED, BLUE, BROCADE];
  function scene(f, a) {
    const spin = f / 48 * Math.PI;
    const bob = Math.round(Math.sin(a) * 2);
    const cy = CY + bob;
    const tilt = 0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
    if (!geo) {
      geo = [];
      for (let y = -R - 1; y <= R + 1; y++) {
        for (let x = -R - 1; x <= R + 1; x++) {
          const u = x / R, v = y / R, d = u * u + v * v;
          if (d > 1.012) continue;
          const z = Math.sqrt(Math.max(0, 1 - d));
          const Y = v * ct - z * st, Z = v * st + z * ct;
          let l = light(u, v, z);
          const h = -0.3 * u - 0.38 * v + 0.87 * z;
          if (h > 0.95) l += (h - 0.95) * 5;
          if (d > 0.82 && u + v > 0.4) l += 0.12;
          geo.push([x, y, Math.asin(Math.max(-1, Math.min(1, Y))), Math.atan2(u, Z), l]);
        }
      }
    }
        for (const p of geo) {
        const x = CX + p[0], y = cy + p[1], lat = p[2], lon = p[3] - spin;
        let l = p[4];
        const turn = ((lon / (Math.PI / 4)) % 8 + 8) % 8;
        let k = Math.floor(turn), fk = turn - k;
        const width = Math.max(0.12, Math.cos(lat));
        const seam = Math.min(fk, 1 - fk) * width;
        let m = sector[k];
        const zig = Math.abs(((lon / (Math.PI / 4)) * 2 % 2 + 2) % 2 - 1);
        const band = lat - (0.06 + (zig - 0.5) * 0.3);
        const su = (fk - 0.5) * width * 2.1, sv = ((lat + 4) % 0.62) - 0.31;
        const rr = Math.hypot(su, sv * 2.6), th = Math.atan2(sv * 2.6, su);
        let gold = false;
        if (Math.abs(band) < 0.14) {
          gold = true;
          m = GOLD;
          if (Math.abs(band) < 0.085) { m = (Math.floor(turn * 2) & 1) ? M.green : M.purple; if (Math.abs(band) < 0.028) m = GOLD; }
        } else if (seam < 0.05 || Math.abs(lat) > 1.25) {
          gold = true; m = GOLD;
        } else if (rr < 0.62 * (0.78 + 0.22 * Math.cos(th * 5))) {
          if (rr < 0.17) m = GOLD;
          else if (rr < 0.26) m = RED;
          else if (m === BROCADE) m = RED;
          else m = GOLD;
          gold = m === GOLD;
        } else {
          const g = ((lon * 7 + lat * 9) % 2 + 2) % 2, g2 = ((lon * 7 - lat * 9) % 2 + 2) % 2;
          if (g < 0.22 || g2 < 0.22) l += m === BROCADE ? -0.14 : 0.16;
          else if (Math.abs(g - 1.1) < 0.2 && Math.abs(g2 - 1.1) < 0.2) { m = GOLD; l -= 0.02; }
        }
        if (seam >= 0.05 && seam < 0.085 && !gold) l -= 0.24;
        paint(x, y, m, l);
    }
    for (let y = cy - R - 2; y <= cy + R + 2; y++) {
      for (let x = CX - R - 2; x <= CX + R + 2; x++) {
        const d = Math.hypot(x - CX, y - cy);
        if (d > R + 0.4 && d <= R + 1.7) px(x, y, "#22081e");
      }
    }
    const top = cy - R;
    part(() => tube([[CX - 2, top], [CX - 13, top - 9], [CX - 5, top - 13], [CX, top - 3], [CX + 5, top - 13], [CX + 13, top - 9], [CX + 2, top]], 2.4, 2.4, RED), "#2c0410", true);
    part(() => { ell(CX, top + 3, 12, 6, GOLD); ell(CX, top - 1, 4, 3.4, GOLD); }, "#3c1c04", true);
    const sw = Math.sin(a - 0.9) * 6;
    const by = cy + R;
    curve([[CX, by], [CX + sw * 0.2, by + 4], [CX + sw * 0.4, by + 8]], "#d01c34", 3);
    part(() => ell(CX + sw * 0.4, by + 7, 6, 5.5, GOLD), "#3c1c04", true);
    part(() => {
      for (let i = -7; i <= 7; i++) {
        const x0 = CX + sw * 0.45 + i * 0.9, x1 = CX + sw + i * 2 + Math.sin(a * 2 + i * 0.6) * 1.2, y1 = by + 27 - Math.abs(i) * 0.5 + (i & 1) * 2;
        curve([[x0, by + 14], [(x0 + x1) / 2 + sw * 0.1, (by + 14 + y1) / 2], [x1, y1]], GOLD.r[i < -3 ? 9 : i < 2 ? 7 : i < 5 ? 5 : 3], 2);
      }
    }, "#4a2404", true);
    part(() => rbox(CX + sw * 0.45 - 7, by + 11, 15, 6, 2, RED, 0.6, 2), "#2c0410", true);
    line(CX + sw * 0.45 - 6, by + 13, CX + sw * 0.45 + 6, by + 13, "#ffdc5c", 1);
    twinkle(f, 5, CX - 23, cy - 26, 9);
    twinkle(f, 21, CX + 29, cy - 10, 6);
    twinkle(f, 34, CX - 10, cy + 22, 7);
  }
  M.green = M("0c4434 147050 20a068 44c884 8ceeac", T.cloth);
  M.purple = M("2c0c4c 481874 682ca0 9048c8 bc7ce8", T.cloth);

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
return kimekomi_brocade_ball_hi;
},
function(){
const raw_opalized_wood_slice_hi = (() => {
  // 虹色に輝くオパール化した珪化木輪切り　12fps・48コマ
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

  const BARK = M("120806 241008 3a1c10 54301c 724628 946038", T.bark);
  const TOPW = M("2c160e 4a2818 6c3e22 8c5830 ac7844 cc9c60", T.stone);
  const STOPS = ["#0c5c70", "#14a0a4", "#2ce0c0", "#9cfce0", "#40c4f4", "#4470e0", "#7a48d0", "#d454c4", "#ff78ac", "#ffb4c8", "#ffd890", "#a4f088", "#24c490"];
  const CX = 82, CY = 70, RX = 66, RY = 48, H = 34;
  let geo = null;
  function edge(an) { return 1 + (noise(Math.cos(an) * 3.1 + 9, Math.sin(an) * 3.1 + 9) - 0.5) * 0.2; }
  function build() {
    geo = [];
    for (let y = CY - RY - 8; y <= CY + RY + 8; y++) {
      for (let x = CX - RX - 8; x <= CX + RX + 8; x++) {
        const u = (x - CX) / RX, v = (y - CY) / RY, an = Math.atan2(v, u), r = Math.hypot(u, v) / edge(an);
        if (r > 1) continue;
        const du = u + 0.1, dv = v + 0.06;
        const rd = Math.hypot(du, dv), ad = Math.atan2(dv, du);
        const warp = rd + (noise(x * 0.055, y * 0.055) - 0.5) * 0.13 + Math.sin(ad * 3 + 1) * 0.025;
        const ring = ((warp * 9.5) % 1 + 1) % 1;
        const patch = noise(x * 0.042 + 4, y * 0.048 + 2) * 1.7 + noise(x * 0.12, y * 0.12) * 0.55 + warp * 0.6;
        const cell = hash(Math.floor((x + noise(x * 0.2, y * 0.2) * 7) / 6), Math.floor((y + noise(x * 0.18 + 7, y * 0.18) * 7) / 6));
        let crack = 0;
        for (const c of [[-2.5, 0.95, 0.12], [0.55, 1.0, 0.26], [1.9, 0.7, 0.42], [-0.7, 0.62, 0.34]]) {
          let d = ad - c[0] - (noise(rd * 9, c[0] * 5) - 0.5) * 0.3;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          if (rd > c[2] && rd < c[1] && Math.abs(d * rd) < 0.022 * (1 - (rd - c[2]) / (c[1] - c[2]))) crack = 1;
        }
        geo.push({ x: x, y: y, r: r, ring: ring, patch: patch, cell: cell, crack: crack, rd: rd, u: u, v: v });
      }
    }
  }
  function scene(f, a) {
    if (!geo) build();
    still("side", () => {
      part(() => {
        for (let x = CX - RX - 6; x <= CX + RX + 6; x++) {
          const u = (x - CX) / RX;
          let lo = -1;
          for (let y = CY + RY + 8; y >= CY; y--) {
            const v = (y - CY) / RY;
            if (Math.hypot(u, v) / edge(Math.atan2(v, u)) <= 1) { lo = y; break; }
          }
          if (lo < 0) continue;
          const depth = H - Math.abs(u) * 8 + noise(x * 0.16, 5) * 8 - 3;
          const rib = noise(x * 0.28, 1);
          for (let y = CY; y <= lo + depth; y++) {
            if (y < lo - 3) continue;
            paint(x, y, BARK, 0.56 - u * 0.3 + (rib - 0.5) * 0.9 - (y > lo + depth - 5 ? 0.2 : 0));
          }
          if (hash(x, 77) > 0.9) line(x, lo + 5, x + 1, lo + depth - 6, "#120806", 2);
        }
      }, "#0c0404");
      for (let i = 0; i < 16; i++) {
        const x = 28 + hash(i, 61) * 108, y = 114 + hash(i, 62) * 20 - Math.abs(x - 82) * 0.16;
        line(x, y, x + 2, y + 1, ["#2ce0c0", "#d454c4", "#4470e0"][i % 3], 2);
        px(x, y, "#d4fff4");
      }
    });
    const shift = f / 48;
    const n = STOPS.length - 1;
    for (let i = 0; i < geo.length; i++) {
      const g = geo[i];
      if (g.r > 0.91) {
        paint(g.x, g.y, g.r > 0.955 ? BARK : TOPW, 0.62 - g.u * 0.2 - g.v * 0.25);
        continue;
      }
      let w = (((g.patch * 0.9 + g.u * 0.2 - shift) % 1) + 1) % 1;
      let pos = w * n;
      const k = Math.floor(pos + (BAYER[(g.y & 3) * 4 + (g.x & 3)] / 16 - 0.5) * 0.6);
      let c = C(STOPS[((k % n) + n) % n]);
      if (g.ring < 0.14) c = mix(c, C("#1c0c24"), 0.66);
      else if (g.ring < 0.28) c = mix(c, C("#fffcf0"), 0.34);
      else if (g.ring > 0.72) c = mix(c, C("#5a2c1c"), 0.36);
      if (g.cell > 0.78) c = mix(c, C("#ffffff"), (g.cell - 0.78) * 1.7);
      else if (g.cell < 0.2) c = mix(c, C("#14082c"), 0.24);
      if (g.rd < 0.07) c = C(g.rd < 0.035 ? "#2c160e" : "#8c5830");
      if (g.r > 0.86) c = mix(c, C("#4a2818"), 0.55);
      const gl = g.u * 0.8 + g.v + 0.4;
      if (gl > -0.22 && gl < 0.02 && g.r < 0.84) c = mix(c, C("#ffffff"), 0.22);
      if (g.crack) c = C("#1c0c14");
      px(g.x, g.y, c);
    }
    part(() => {
      for (let i = 0; i < geo.length; i++) if (geo[i].r > 0.985) px(geo[i].x, geo[i].y, "#1c0a06");
    }, "");
    const marks = [[52, 50, 0], [108, 58, 8], [70, 92, 16], [96, 40, 24], [40, 74, 30], [118, 84, 36], [80, 58, 42]];
    for (const m of marks) twinkle(f, m[2], m[0], m[1], 8, "#c8fff4");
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
return raw_opalized_wood_slice_hi;
},
function(){
const japanese_shoko_gong_hi = (() => {
  // 火炎の装飾枠に吊るされた雅楽の鉦鼓　12fps・48コマ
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

  const LAC = M("3c040c 700814 a81418 d82c1c f45428 ff8c44", T.soft, 1);
  const GOLD = M("5c2c08 92520c c8861a f0b830 ffdc5c fff29c fffce0", T.brush, 1);
  const BRONZE = M("26200c 443a14 685a20 90802e b8a844 dcd070 f8f0ac", T.stone, 1);
  const BLACK = M("100a14 201624 342438 503850 705470", T.soft, 1);
  const CX = 82, CY = 76;
  function flame(cx, cy, an, len, w, m, curl) {
    const c = Math.cos(an), s = Math.sin(an);
    const at = (l, d) => [cx + c * l - s * d, cy + s * l + c * d];
    poly(spline([at(0, -w), at(len * 0.45, -w * 0.9 + curl), at(len * 0.75, -w * 0.15 + curl * 1.6), at(len, curl * 2.4), at(len * 0.68, w * 0.35 + curl), at(len * 0.4, w * 0.8), at(0, w), at(0, -w)], 4), m, 0.62, -0.4, -0.45, 2);
    curve([at(3, 0), at(len * 0.4, curl * 0.4), at(len * 0.72, curl * 1.3)], m.r[m.r.length - 2], 1);
  }
  function scene(f, a) {
    still("stand", () => {
      part(() => poly([[44, 148], [120, 148], [112, 138], [52, 138]], LAC, 0.55, -0.4, -0.4, 2), "#24040a", true);
      part(() => rbox(38, 145, 89, 8, 2, BLACK, 0.6, 2), "#0c060e", true);
      line(42, 147, 121, 147, "#f0b830", 1);
      part(() => { poly([[75, 118], [89, 118], [93, 138], [71, 138]], GOLD, 0.6, -0.5, -0.2, 2); }, "#3c1c04", true);
      part(() => rbox(68, 126, 29, 6, 2, GOLD, 0.62, 2), "#3c1c04", true);
    });
    still("flames", () => {
      for (let i = 0; i < 13; i++) {
        const an = Math.PI * (0.78 + i * 1.44 / 12);
        const big = i % 2 === 0;
        part(() => flame(CX + Math.cos(an) * 42, CY + Math.sin(an) * 42, an, big ? 20 : 14, big ? 9 : 7, big ? LAC : GOLD, i < 6 ? 3 : i > 6 ? -3 : 0), big ? "#2c040a" : "#4a2404", true);
      }
      part(() => flame(CX, 31, -Math.PI / 2, 24, 10, GOLD, 0), "#4a2404", true);
      part(() => {
        for (let y = CY - 52; y <= CY + 52; y++) for (let x = CX - 52; x <= CX + 52; x++) {
          const d = Math.hypot(x - CX, y - CY);
          if (d > 50 || d < 36) continue;
          const u = (x - CX) / d, v = (y - CY) / d, t = (d - 43) / 7;
          paint(x, y, LAC, 0.52 + (-u * 0.45 - v * 0.6) * t * 0.6 + (-u - v) * 0.14);
        }
        for (let i = 0; i < 16; i++) {
          const an = i * Math.PI / 8, x = CX + Math.cos(an) * 43, y = CY + Math.sin(an) * 43;
          curve([[x - Math.sin(an) * 7, y + Math.cos(an) * 7], [x + Math.cos(an) * 3, y + Math.sin(an) * 3], [x + Math.sin(an) * 5, y - Math.cos(an) * 5], [x - Math.cos(an) * 2, y - Math.sin(an) * 2]], "#f0b830", 2);
          ell(CX + Math.cos(an + 0.196) * 43, CY + Math.sin(an + 0.196) * 43, 1.6, 1.6, GOLD);
        }
        for (let t = 0; t < 420; t++) {
          const an = t / 420 * 6.2832, lit = -Math.cos(an) - Math.sin(an) > 0;
          for (const r of [36.5, 49.5]) px(CX + Math.cos(an) * r, CY + Math.sin(an) * r, lit ? "#fff29c" : "#c8861a");
        }
      }, "#2c040a", true);
      for (const q of [[CX, CY - 44], [CX, CY + 45]]) part(() => { ell(q[0], q[1], 6, 6, GOLD); ell(q[0], q[1], 2.6, 2.6, LAC); }, "#3c1c04", true);
    });
    const hit = f % 24;
    const amp = Math.max(0, 1 - hit / 16);
    const jx = Math.round(Math.sin(hit * 2.4) * 3 * amp);
    for (const q of [[-19, -18], [19, -18], [0, 33]]) {
      curve([[CX + q[0] * 1.75, CY + q[1] * 1.12], [CX + q[0] * 1.4 + jx * 0.5, CY + q[1] * 1.0 + 1], [CX + q[0] + jx, CY + q[1] * 0.82]], "#ff5434", 3);
      curve([[CX + q[0] * 1.75, CY + q[1] * 1.12 + 2], [CX + q[0] * 1.4 + jx * 0.5, CY + q[1] * 1.0 + 3], [CX + q[0] + jx, CY + q[1] * 0.82 + 2]], "#8c0c18", 1);
    }
    still("gong", () => {
      part(() => ell(CX, CY, 28, 28, BRONZE), "#1c1404", true);
      part(() => ell(CX, CY, 23, 23, M("443a14 685a20 90802e b8a844 dcd070", T.stone)), "#443a14");
      part(() => ell(CX + 1, CY + 1, 19, 19, BRONZE), "#f8f0ac");
      for (const r of [14.5, 9]) for (let t = 0; t < 200; t++) {
        const an = t / 200 * 6.2832, lit = -Math.cos(an) - Math.sin(an) > 0;
        px(CX + 1 + Math.cos(an) * r, CY + 1 + Math.sin(an) * r, lit ? "#443a14" : "#f8f0ac");
      }
      part(() => ell(CX, CY, 6, 6, BRONZE), "#443a14", true);
      ell(CX - 2, CY - 2, 1.6, 1.4, "#fffce0");
      for (let i = 0; i < 12; i++) { const an = i * 0.5236; ell(CX + Math.cos(an) * 25.5, CY + Math.sin(an) * 25.5, 1.2, 1.2, "#f8f0ac"); }
    }, jx, 0);
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const r = 30 + u * 42;
      for (let t = 0; t < 520; t++) {
        const an = t / 520 * 6.2832;
        if (u > 0.55 && Math.floor(t / 8) % 2) continue;
        if (u > 0.82 && Math.floor(t / 8) % 4) continue;
        const x = CX + Math.cos(an) * r, y = CY + Math.sin(an) * r;
        px(x, y, "#ffe45c");
        if (u < 0.5) px(CX + Math.cos(an) * (r - 1), CY + Math.sin(an) * (r - 1), u < 0.25 ? "#fffce0" : "#f0b830");
      }
    }
    twinkle(f, 0, CX - 12, CY - 14, 8);
    twinkle(f, 24, CX + 16, CY + 10, 6);
    twinkle(f, 12, CX, 12, 6);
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
return japanese_shoko_gong_hi;
},
function(){
const tatami_curved_needle_hi = (() => {
  // 畳縁を縫う長い曲がり針と革の押し当て　12fps・48コマ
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

  const STEEL = M("232844 40486c 687296 98a2c0 c8d0e4 f0f4ff ffffff", T.flat, 1);
  const LEA = M("240e08 421c0e 663018 8c4824 b06632 d08a4a ecb474", T.leather, 1);
  const IRON = M("34344e 55587a 8488a8 b8bcd4 e6e8f6", T.stone, 1);
  const IGUSA = M("4a5420 6c7a2c 90a040 b4c058 d4da78 ecec9c", T.flat);
  const HERI = M("0c102c 141c4c 202c70 30449a 4864bc", T.cloth);
  const THREAD = M("10443c 1a6c54 2c9a6c 58c48a a0e8b4", T.flat);
  function scene(f, a) {
    still("mat", () => {
      part(() => {
        poly([[24, 108], [140, 108], [152, 134], [12, 134]], IGUSA, 0.62, -0.2, -0.3, 1);
        for (let y = 110; y < 134; y += 3) {
          const inset = (y - 108) / 26 * 12;
          for (let x = Math.ceil(25 - inset); x < 139 + inset; x++) {
            const weave = ((x + (y % 2) * 3) % 8);
            px(x, y, weave < 1 ? "#4a5420" : weave < 5 ? "#8a9a3c" : "#a8b450");
            px(x, y + 1, weave > 1 && weave < 5 ? "#ecec9c" : "#c4cc68");
          }
        }
      }, "#20240c");
      part(() => rbox(12, 135, 141, 15, 2, IGUSA, 0.35, 3), "#20240c");
      for (let y = 138; y < 148; y += 3) line(13, y, 151, y, "#4a5420", 1);
      part(() => {
        poly([[19, 119], [145, 119], [152, 134], [12, 134]], HERI, 0.6, -0.2, -0.3, 1);
        rbox(12, 134, 141, 10, 1, HERI, 0.4, 2);
        for (let x = 23; x < 144; x += 16) {
          for (let k = 0; k < 5; k++) { line(x - k, 126 - (4 - k), x + k, 126 - (4 - k), "#d8b050", 1); line(x - k, 126 + (4 - k), x + k, 126 + (4 - k), "#a87c2c", 1); }
          px(x, 126, "#fff0a0"); ell(x + 8, 126, 1.5, 1.5, "#d8b050");
          line(x - 2, 139, x + 2, 139, "#8c6c30", 1);
        }
        line(19, 120, 145, 120, "#4864bc", 1);
      }, "#080a1c", true);
      for (let x = 16; x < 150; x += 11) { line(x, 133, x + 5, 136, "#58c48a", 2); px(x + 1, 132, "#10443c"); }
    });
    still("guard", () => {
      part(() => tube([[28, 94], [20, 82], [24, 64], [40, 60], [54, 68]], 5, 5, LEA), "#1c0804", true);
      part(() => tube([[84, 98], [96, 106], [110, 104], [116, 92], [104, 82]], 5, 4, LEA), "#1c0804", true);
      part(() => rbox(106, 90, 13, 12, 3, M("6a3c14 a86c1e dca238 ffd766 fff4b8", T.brush, 1), 0.6, 3), "#3c1c04", true);
      rect(110, 94, 5, 4, "#1c0804");
      part(() => ell(57, 88, 31, 28, LEA), "#1c0804", true);
      part(() => ell(57, 86, 26, 23, LEA), "#421c0e", true);
      for (let t = 0; t < 64; t++) {
        const an = t / 64 * 6.2832;
        if (t % 2 === 0) line(57 + Math.cos(an) * 22.5, 86 + Math.sin(an) * 19.5, 57 + Math.cos(an + 0.06) * 22.5, 86 + Math.sin(an + 0.06) * 19.5, "#f4d8a0", 1);
      }
      part(() => ell(57, 85, 14, 12.5, IRON), "#1c0804", true);
      for (let j = -8; j <= 8; j += 4) for (let i = -10; i <= 10; i += 4) {
        const x = 57 + i + ((j / 4) & 1) * 2, y = 85 + j;
        if ((x - 57) * (x - 57) / 130 + (y - 85) * (y - 85) / 100 < 1) { px(x, y, "#34344e"); px(x + 1, y, "#34344e"); px(x, y + 1, "#55587a"); px(x + 1, y + 1, "#f0f4ff"); }
      }
    });
    const slide = Math.sin(a) * 0.24;
    const NX = 85, NY = 82, R = 60;
    const a0 = -2.76 + slide, a1 = -0.34 + slide;
    const at = (an, r) => [NX + Math.cos(an) * r, NY + Math.sin(an) * r];
    const tail = at(a0, R);
    part(() => {
      const t1 = [tail[0] - 6, tail[1] + 16 + Math.sin(a * 2) * 3], t2 = [tail[0] + 4 + Math.sin(a) * 5, tail[1] + 33], t3 = [tail[0] - 3 + Math.sin(a + 1) * 6, 118];
      tube([tail, t1, t2, t3, [t3[0] + 10, 124]], 1.6, 1.6, THREAD);
      const u = at(a0 + 0.05, R - 2);
      tube([u, [u[0] + 9, u[1] + 15], [u[0] + 6 + Math.sin(a) * 4, u[1] + 30]], 1.4, 1, THREAD);
    }, "#06261c", true);
    part(() => {
      const steps = 90;
      for (let i = 0; i < steps; i++) {
        const u = i / steps, v = (i + 1) / steps;
        const wd = q => q > 0.72 ? 5.2 * (1 - (q - 0.72) / 0.28) + 0.3 : q < 0.06 ? 4.6 : 4.2 + q * 1.4;
        const p = at(a0 + (a1 - a0) * u, R), q = at(a0 + (a1 - a0) * v, R);
        cap(p[0], p[1], q[0], q[1], wd(u), wd(v), STEEL);
      }
      const shine = [];
      for (let i = 4; i <= 40; i++) shine.push(at(a0 + (a1 - a0) * i / 46, R + 1.6));
      path(shine, "#ffffff", 1);
    }, "#14102c", true);
    const e1 = at(a0 + 0.04, R), e2 = at(a0 + 0.15, R);
    line(e1[0], e1[1], e2[0], e2[1], "#14102c", 3);
    line(e1[0], e1[1], (e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2, "#1a6c54", 1);
    const g = a0 + (a1 - a0) * ((f % 24) / 24);
    const gp = at(g, R);
    ell(gp[0], gp[1], 2.4, 2.4, "#ffffff");
    star(gp[0], gp[1], 5 + Math.sin(f % 24 / 24 * Math.PI) * 4, "#b8d8ff");
    if (Math.abs(Math.cos(a)) > 0.7) {
      const d = Math.cos(a) > 0 ? -1 : 1;
      for (const r of [66, 70]) {
        const s = d < 0 ? a0 : a1;
        for (let t = 0; t < 26; t++) { const q = at(s + d * (0.04 + t * 0.008), r); px(q[0], q[1], t < 13 ? "#8aa0d0" : "#c4d4f4"); }
      }
    }
    const tp = at(a1, R);
    twinkle(f, 12, tp[0], tp[1], 9, "#b8d8ff");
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
return tatami_curved_needle_hi;
}
]);
