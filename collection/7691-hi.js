window.pixelBatch("7691-hi",[
function(){
const bg_dry_dock_shipyard_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const STONE = M("#3c3a4c #5a5668 #7c7682 #a09898 #c4bab0 #e2d8c8", TX.speck);
  const FLOOR = M("#4a4450 #665e66 #847a7a #a29690", TX.speck);
  const OAK = M("#2c140c #502814 #7a421e #a8642c #d08c44 #f0bc70", TX.wood);
  const RIB = M("#3a1c0e #663618 #945628 #bc7c3c #e4ac64", TX.woodv);
  const PINE = M("#5c3c1c #8a6030 #b88c4c #dcb474 #f8dca0", TX.wood);
  const RED = M("#640c18 #a01c20 #dc3c30 #ff7450", TX.soft);
  const CLOUD = M("#a8bcdc #ccdcf0 #eef6ff #ffffff", TX.soft);
  const SEA = M("#10386c #1c5c9c #3088c4 #5cb4e0 #b0e8f8", TX.soft);
  const GULL = M("#8890ac #c0c8da #eef0f8 #ffffff", TX.soft);

  function cloud(x, y, s) {
    for (const [dx, dy, r] of [[-11, 2, 6], [-3, -2, 9], [7, 0, 7], [14, 3, 4]]) ell(x + dx * s, y + dy * s, r * s, r * s * 0.82, CLOUD);
    rect(x - 15 * s, y + 3 * s, 31 * s, 4 * s, "#eef6ff");
  }
  function blocks(x0, y0, x1, y1, seed) {
    poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], STONE, 0.66, 0.42, 1);
    let row = 0;
    for (let y = y0; y < y1; y += 9, row++) {
      line(x0, y, x1, y, "#3c3a4c"); line(x0, y + 1, x1, y + 1, "#c4bab0");
      for (let x = x0 + (row & 1 ? 5 : 12); x < x1; x += 14) { line(x, y + 1, x, Math.min(y1, y + 8), "#3c3a4c"); line(x + 1, y + 2, x + 1, Math.min(y1, y + 8), "#a09898"); }
      put(x0 + 3 + hash(seed, row) * (x1 - x0 - 6), y + 4, "#5a7a3c"); put(x0 + 4 + hash(seed, row) * (x1 - x0 - 6), y + 4, "#5a7a3c");
    }
  }
  function dockWalls() {
    // 奥の海と石壁
    rect(30, 76, 104, 14, SEA, 0.7, 0.4, 0);
    for (let i = 0; i < 26; i++) { const x = 34 + hash(i, 2) * 92, y = 78 + hash(3, i) * 9; line(x, y, x + 3, y, i % 2 ? "#b0e8f8" : "#1c5c9c"); }
    blocks(26, 88, 138, 112, 4);
    poly([[26, 112], [138, 112], [152, 134], [12, 134]], FLOOR, 0.72, 0.45, 0);
    for (let i = -3; i <= 3; i++) line(82 + i * 17, 113, 82 + i * 22, 133, "#665e66");
    line(20, 121, 144, 121, "#665e66");
    for (const [x0, x1] of [[10, 32], [132, 154]]) {
      const l = x0 < 80;
      for (let k = 0; k < 3; k++) {
        const y = 76 + k * 20, a = l ? x0 : x0 + k * 5, b = l ? x1 - k * 5 : x1;
        poly([[a, y], [b, y], [b, y + 4], [a, y + 4]], STONE, 0.95, 0.75, 0);
        blocks(a, y + 4, b, k === 2 ? 134 : y + 20, k + x0);
      }
    }
    poly([[10, 134], [154, 134], [150, 149], [14, 149]], STONE, 0.45, 0.22, 1);
    for (let x = 22; x < 154; x += 20) line(x, 136, x - 1, 148, "#3c3a4c");
  }
  function ship() {
    // 盤木
    for (const x of [52, 74, 96, 116]) { rect(x - 5, 122, 11, 9, PINE, 0.6, 0.3); rect(x - 7, 129, 15, 4, OAK, 0.5, 0.3); }
    // 肋材
    for (let i = 0; i < 9; i++) {
      const x = 44 + i * 10, top = 58 + Math.pow((i - 4) / 4, 2) * -6 + 8;
      ribbon([[x + 4, 122], [x - 1, 108], [x - 3, 88], [x, top - 4]], 2.8, 2.2, RIB);
    }
    // 下側の外板
    const hull = spline([[24, 80], [40, 90], [62, 96], [90, 96], [116, 90], [140, 76], [132, 104], [118, 120], [94, 126], [62, 126], [42, 116], [30, 98], [24, 80]], 7);
    poly(hull, OAK, 0.72, 0.3, 2);
    for (let k = 1; k < 5; k++) {
      const q = spline([[27, 80 + k * 8], [46, 92 + k * 8], [74, 99 + k * 7], [104, 97 + k * 7], [136, 80 + k * 8]], 8).filter(p => inside(hull, p[0], p[1]));
      path(q, "#2c140c"); path(q.map(p => [p[0], p[1] + 1]), "#d08c44");
    }
    for (let i = 0; i < 40; i++) { const x = 34 + hash(i, 6) * 94, y = 96 + hash(7, i) * 28; if (inside(hull, x, y)) { put(x, y, "#1c0c08"); put(x, y - 1, "#f0bc70"); } }
    ribbon([[24, 80], [40, 90], [62, 96], [90, 96], [116, 90], [140, 76]], 2.6, 2.6, RIB);
    // 舳先・艫・竜骨
    ribbon([[46, 122], [32, 106], [22, 84], [18, 62], [22, 52]], 4.2, 3, OAK);
    ribbon([[112, 124], [132, 108], [142, 78], [146, 58]], 4.2, 3.4, OAK);
    ribbon([[44, 123], [66, 127], [94, 127], [116, 122]], 3, 3, OAK);
  }
  function scaffold() {
    for (const x of [38, 66, 100, 126]) { tube(x, 68, x, 134, 1.8, 2, PINE); }
    for (const y of [86, 110]) {
      for (const [a, b] of [[30, 72], [94, 134]]) {
        rect(a, y, b - a, 3, PINE, 0.95, 0.75, 0);
        line(a, y + 3, b, y + 3, "#5c3c1c");
      }
    }
    line(38, 112, 66, 133, "#8a6030", 2); line(100, 133, 126, 112, "#8a6030", 2);
    for (const x of [54, 58]) line(x, 88, x - 6, 134, "#b88c4c", 1);
    for (let k = 0; k < 7; k++) line(54 - k * 0.8, 93 + k * 6, 58 - k * 0.8, 93 + k * 6, "#dcb474");
    for (const [x, y] of [[38, 86], [66, 110], [100, 86], [126, 110]]) { ell(x, y + 1, 2.4, 2.4, "#3a2410"); put(x, y, "#dcb474"); }
    // 樽と木箱
    ell(118, 132, 7, 9, OAK); line(112, 128, 124, 128, "#3c3a4c", 2); line(112, 136, 124, 136, "#3c3a4c", 2);
    rect(22, 122, 15, 13, PINE, 0.8, 0.45); line(23, 123, 35, 133, "#8a6030"); line(35, 123, 23, 133, "#8a6030");
  }
  function crane() {
    tube(146, 130, 143, 24, 3.4, 2.8, RIB);
    tube(144, 36, 104, 22, 2.6, 2, RIB);
    tube(144, 60, 122, 30, 1.8, 1.8, RIB);
    line(143, 19, 106, 21, "#3c3a4c"); line(143, 19, 143, 24, "#3c3a4c", 2);
    ell(106, 23, 3, 3, "#3c3a4c"); put(106, 23, "#a09898");
  }

  function art(f, a) {
    part(() => cloud(36, 34, 1), { k: "c1", x: Math.round(Math.sin(a) * 4), ol: "#7c94c4", sh: 0 });
    part(() => cloud(112, 54, 0.72), { k: "c2", x: -Math.round(Math.sin(a) * 4), ol: "#7c94c4", sh: 0 });
    part(dockWalls, { k: "dock", sh: 0 });
    part(ship, { k: "ship", sh: 3 });
    part(scaffold, { k: "scaf", sh: 2 });
    part(crane, { k: "crane", sh: 1 });
    // 吊り荷の材木
    const sw = Math.round(Math.sin(a) * 4);
    part(() => {
      line(106, 25, 106 + sw, 46, "#5a4a40");
      line(106 + sw, 46, 96 + sw, 52, "#5a4a40"); line(106 + sw, 46, 116 + sw, 52, "#5a4a40");
      rect(90 + sw, 52, 33, 5, PINE, 0.9, 0.55, 1);
      ell(90 + sw, 54, 2, 2.6, "#f8dca0"); put(90 + sw, 54, "#8a6030");
    }, { sh: 1 });
    // 旗
    part(() => {
      const q = [], r = [];
      for (let i = 0; i <= 12; i++) {
        const x = 143 + i * 0.95, w = Math.sin(i * 0.55 - a * 3) * (i / 12) * 3;
        q.push([x, 9 + w + i * 0.12]); r.unshift([x, 20 + w - i * 0.4]);
      }
      poly(q.concat(r), RED, 0.85, 0.45, 1);
      path(q.map(p => [p[0], p[1] + 5]), "#ffe878", 2);
    }, { sh: 0 });
    part(() => tube(142, 8, 142, 25, 1.4, 1.4, OAK), { k: "pole", sh: 0 });
    // カモメ
    for (const [px, py, rx, s, ph] of [[68, 26, 30, 1, 0], [76, 49, 20, 0.66, 2.6]]) {
      const x = px + Math.sin(a + ph) * rx, y = py + Math.sin(a * 2 + ph) * 3, dir = Math.cos(a + ph) >= 0 ? 1 : -1;
      const flap = Math.sin(a * 4 + ph) * 7 * s;
      part(() => {
        const wing = (side, m) => poly([[x - 3 * s, y], [x + 4 * s, y], [x + side * 3 * s - dir * 3 * s, y - flap - 4 * s * side * 0.3], [x - dir * 12 * s, y - flap * 1.3 - 1]], m, 0.95, 0.7, 0);
        wing(-1, M("#8890ac #c0c8da #dce0ee"));
        ell(x, y + 1, 7 * s, 3.4 * s, GULL);
        ell(x + dir * 6 * s, y - 1.4 * s, 3 * s, 3 * s, GULL);
        line(x + dir * 8.5 * s, y - s, x + dir * 12 * s, y, "#f0a818", 2);
        put(x + dir * 6.5 * s, y - 2 * s, "#1c1424");
        poly([[x - dir * 6 * s, y], [x - dir * 12 * s, y - 1], [x - dir * 11 * s, y + 3 * s]], GULL, 0.7, 0.5, 0);
        wing(1, GULL);
      }, { ol: "#3c4468", sh: 0 });
    }
    // 海面のきらめき
    for (let i = 0; i < 6; i++) if ((f + i * 8) % 24 < 8) { const x = 34 + i * 17 + ((f + i * 8) % 24), y = 80 + (i % 3) * 3; if (x < 134) { put(x, y, "#ffffff"); put(x + 1, y, "#ffffff"); } }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_dry_dock_shipyard_hi;
},
function(){
const ui_web_batch_select_cards_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const CARD = M("#c4cce4 #dce2f2 #eef2fc #fafcff #ffffff", TX.soft);
  const GREEN = M("#0a5c34 #10864a #1cb862 #48de80 #b4ffc8", TX.soft, 0.8);
  const ART = [
    [M("#3c6cd0 #5c98ec #8cc4fc #c4e8ff"), M("#2c4890 #4468b8 #6c94d8"), M("#1c2c68 #2c4490 #4060b0")],
    [M("#e06c58 #f8946c #ffc084 #ffe8b4"), M("#8c3c68 #b45878 #d87c88"), M("#54244c #743464 #944c78")],
    [M("#3ca89c #5cccb0 #90e8c4 #d0fce0"), M("#1c7458 #2c9868 #4cbc7c"), M("#0c4c3c #146448 #248058")]
  ];
  const POS = [[13, 36], [52, 46], [91, 56]];

  function card(i, lift, on) {
    const [x, y0] = POS[i], y = y0 - lift, w = 60, h = 86, k = i + "_" + lift + "_" + on;
    part(() => {
      rrect(x, y + 4, w, h, 8, M("#8c94b8 #a4accc #bcc4e0"), 0.6, 0.3, 0);
    }, { k: "d" + k, ol: "#3c4470", sh: 3 });
    part(() => {
      if (on) { rrect(x, y, w, h, 8, GREEN, 0.8, 0.45, 1.4); rrect(x + 3, y + 3, w - 6, h - 6, 6, CARD, 0.92, 0.7, 0); }
      else rrect(x, y, w, h, 8, CARD, 0.92, 0.66, 1.6);
      const [sky, hill, near] = ART[i], ax = x + 7, ay = y + 20, aw = w - 14, ah = 33;
      for (let py = 0; py < ah; py++) for (let px = 0; px < aw; px++) {
        if ((px < 2 || px > aw - 3) && (py < 2 || py > ah - 3) && (px < 1 || px > aw - 2 || py < 1 || py > ah - 2)) continue;
        let m = sky, t = 0.2 + py / ah * 0.75;
        const h1 = 20 - Math.max(0, 14 - Math.abs(px - 15 - i * 7)) * 0.8, h2 = 27 - Math.max(0, 18 - Math.abs(px - 36 + i * 8)) * 0.55;
        if (py > h1) { m = hill; t = 0.75 - (py - h1) / 24 + (px < 15 + i * 7 ? 0.2 : -0.1); }
        if (py > h2) { m = near; t = 0.8 - (py - h2) / 14; }
        put(ax + px, ay + py, tone(m, t, ax + px, ay + py));
      }
      ell(ax + [34, 12, 30][i], ay + 8, 4.5, 4.5, i === 1 ? "#fff4b0" : "#ffffff");
      // 見出し風の棒
      rrect(x + 7, y + 59, w - 18, 6, 3, M("#3c4470 #54608c #6c7ca8"), 0.7, 0.4, 0);
      rrect(x + 7, y + 69, w - 14, 4, 2, "#b8c0dc");
      rrect(x + 7, y + 76, w - 28, 4, 2, "#c8d0e8");
      ell(x + 12, y + 11, 4.6, 4.6, ART[i][1]);
      rrect(x + 19, y + 9, 16, 4, 2, "#b8c0dc");
    }, { k: "c" + k, ol: on ? "#08482c" : "#3c4470", sh: 0 });
  }
  function box(x, y) {
    part(() => { ell(x, y, 9, 9, "#7c86ac"); ell(x, y, 7, 7, CARD); ell(x + 1, y + 1, 5, 5, M("#d4daee #e8ecf8 #ffffff")); }, { k: "bx" + x + "_" + y, ol: "#2c3460", sh: 2 });
  }
  function check(x, y, s) {
    part(() => {
      ell(x, y, 10 * s, 10 * s, GREEN);
      if (s > 0.6) { line(x - 5, y, x - 2, y + 3, "#ffffff", 3); line(x - 2, y + 3, x + 5, y - 4, "#ffffff", 3); }
    }, { ol: "#063c22", sh: 2 });
  }

  function art(f, a) {
    const times = [6, 14, 22];
    let count = 0;
    for (let i = 0; i < 3; i++) {
      const t = f - times[i], on = t >= 0 && f < 42;
      if (on) count++;
      const lift = on ? Math.round(t < 8 ? Math.sin(t / 8 * Math.PI) * 4 + Math.min(3, t) : 3) : (f >= 42 && f < 45 ? 45 - f : 0);
      card(i, lift, on ? 1 : 0);
      const bx = POS[i][0] + 49, by = POS[i][1] + 11 - lift;
      box(bx, by);
      if (on) {
        const s = t < 2 ? 0.55 : t < 4 ? 1.25 : t < 6 ? 0.92 : 1;
        check(bx, by, s);
        if (t >= 2 && t < 10) {
          const r = 11 + (t - 2) * 1.1;
          for (let k = 0; k < 8; k++) {
            const g = k * TAU / 8 + 0.35;
            part(() => line(bx + Math.cos(g) * r, by + Math.sin(g) * r, bx + Math.cos(g) * (r + (10 - t) * 0.6), by + Math.sin(g) * (r + (10 - t) * 0.6), "#7cf8a0", 2), { ol: "#0c7440", sh: 0 });
          }
        }
      }
    }
    // 選択数のバー
    part(() => rrect(42, 148 - 6, 80, 12, 6, M("#141a3c #222a54 #343e70"), 0.75, 0.35, 1.2), { k: "bar", sh: 2 });
    for (let i = 0; i < 3; i++) {
      const lit = i < count;
      ell(62 + i * 20, 148, 3.4, 3.4, lit ? GREEN : M("#3c4674 #525e90 #7480ac"));
      if (lit) put(61 + i * 20, 147, "#ffffff");
    }
    if (count === 3 && f < 34) { const t = f - 24; if (t >= 0) { spark(32, 26, 3 + (t % 4), "#10864a", "#c8ffd8"); spark(144, 38, 6 - (t % 4), "#10864a", "#c8ffd8"); spark(84, 22, 4 + (t % 3), "#10864a", "#c8ffd8"); } }
    // カーソル
    const stops = [[46, 30], POS[0].map((v, k) => v + [52, 16][k]), POS[1].map((v, k) => v + [52, 16][k]), POS[2].map((v, k) => v + [52, 16][k]), [132, 116], [46, 30]];
    const keys = [0, 6, 14, 22, 32, 48];
    let s = 0;
    while (f >= keys[s + 1]) s++;
    const u = smooth((f - keys[s]) / (keys[s + 1] - keys[s]));
    const mx = Math.round(stops[s][0] + (stops[s + 1][0] - stops[s][0]) * u), my = Math.round(stops[s][1] + (stops[s + 1][1] - stops[s][1]) * u);
    part(() => poly([[mx, my], [mx, my + 18], [mx + 4, my + 14], [mx + 8, my + 21], [mx + 12, my + 19], [mx + 8, my + 12], [mx + 13, my + 12]], CARD, 0.95, 0.7, 1), { ol: "#1a1c40", sh: 3 });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_web_batch_select_cards_hi;
},
function(){
const person_tea_blender_sommelier_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const SKIN = M("#9c5444 #c87c60 #eaa882 #fac8a0 #ffe2c4 #fff2de", TX.soft);
  const HAIR = M("#180c14 #2e1a1c #4c2c22 #714430 #9c6842 #c8985c", TX.fur, 0.8);
  const COAT = M("#8890b0 #b0b8d4 #d4daea #eef1fa #ffffff", TX.soft);
  const SHIRT = M("#1c4c3c #2a6c50 #3e8c66 #5cac7c", TX.linen);
  const LEAF = M("#163c14 #2a6420 #4c8c28 #80b838 #bce060", TX.speck, 0.6);
  const SILVER = M("#3c405a #6a708c #9aa2ba #d0d8e8 #ffffff", TX.brush, 1);
  const TABLE = M("#3c1c10 #663418 #905028 #b8723c #dc9c5c", TX.wood);
  const CERAM = M("#8890a8 #b4bccc #dce0ea #f8f8fc #ffffff", TX.soft, 1);
  const TIN = M("#10342c #1c5444 #2c7860 #48a080 #90d4b0", TX.brush, 1);
  const GOLD = M("#8a5a10 #c08c20 #ecc044 #ffea90", TX.soft, 1);

  function table() {
    poly([[22, 120], [142, 120], [152, 134], [12, 134]], TABLE, 0.85, 0.62, 1);
    poly([[12, 134], [152, 134], [152, 144], [12, 144]], TABLE, 0.52, 0.3, 1.4);
    line(14, 135, 150, 135, "#dc9c5c");
  }
  function tin() {
    rrect(17, 93, 27, 34, 4, TIN, 0.75, 0.3, 1.6);
    ell(30.5, 93, 13, 4, TIN); ell(30.5, 90, 10, 3.4, GOLD); rect(21, 90, 20, 3, GOLD, 0.7, 0.4, 0); ell(30.5, 89.5, 10, 3, GOLD); ell(30.5, 87, 3, 2, GOLD);
    rect(17, 104, 27, 14, M("#c8b488 #e8d8ac #faf0d0"), 0.8, 0.5, 0);
    line(17, 104, 43, 104, "#c08c20"); line(17, 117, 43, 117, "#c08c20");
    poly(spline([[24, 114], [27, 107], [36, 106], [35, 113], [24, 114]], 5), LEAF, 0.8, 0.45, 1);
    line(24, 115, 33, 109, "#163c14");
  }
  function bowls() {
    for (const [x, y, liquid] of [[121, 122, "#b4cc4c"], [141, 126, "#d8a438"]]) {
      area(x - 12, y - 2, x + 12, y + 10, CERAM, (px, py) => {
        const u = (px - x) / 11, v = (py - y) / 10;
        return u * u + v * v > 1 || py < y ? null : 0.72 - u * 0.3 - v * 0.3;
      });
      ell(x, y, 11, 4, CERAM); ell(x, y, 8.6, 2.8, liquid); line(x - 6, y - 1, x - 2, y - 2, "#fff8c0");
      line(x - 9, y + 3, x + 9, y + 3, "#3c68b8");
    }
  }

  function art(f, a) {
    const sniff = smooth(pulse(f, 6, 18, 30, 42));
    const br = Math.round(Math.sin(a * 2) * 0.8);
    const hy = br + Math.round(sniff * 2), hx = -Math.round(sniff * 2);
    // 後ろ髪とお団子
    part(() => {
      ell(82, 50, 32, 30, HAIR);
      ell(105, 26, 13, 12, HAIR);
      for (let i = 0; i < 4; i++) curve([[96 + i * 3, 30 - i], [106 + i, 18 + i * 3], [115 - i, 28 + i * 3]], HAIR.r[10]);
    }, { k: "hairb", x: hx, y: hy });
    part(() => { line(98, 16, 118, 33, "#c08c20", 2); ell(98, 15, 3, 3, GOLD); }, { x: hx, y: hy, sh: 1 });
    // 白衣の体
    part(() => {
      poly(spline([[62, 76], [50, 84], [45, 104], [44, 122], [82, 124], [120, 122], [118, 102], [112, 84], [102, 76], [82, 80], [62, 76]], 6), COAT, 0.88, 0.42, 2);
      poly([[72, 77], [92, 77], [84, 102], [80, 102]], SHIRT, 0.66, 0.36, 1);
      poly([[68, 76], [74, 76], [82, 102], [72, 92], [66, 90]], COAT, 0.95, 0.75, 1.4);
      poly([[96, 76], [90, 76], [82, 102], [92, 92], [98, 90]], COAT, 0.75, 0.5, 1.4);
      line(82, 102, 83, 120, "#8890b0");
      for (const y of [106, 114]) { ell(86, y, 1.8, 1.8, "#8890b0"); put(85, y - 1, "#ffffff"); }
      line(96, 104, 108, 104, "#8890b0"); line(96, 105, 108, 105, "#ffffff");
      line(100, 96, 99, 104, "#3c68b8", 2); put(100, 95, "#c08c20");
      curve([[55, 90], [52, 106], [54, 120]], "#b0b8d4", 2);
    }, { k: "coat", y: br, sh: 0 });
    part(() => rect(74, 68, 16, 12, SKIN, 0.55, 0.35, 0), { x: hx, y: br, k: "neck", ol: "#8c4c40", sh: 0 });
    // 顔
    part(() => {
      ell(56, 56, 5, 6.5, SKIN); ell(108, 56, 5, 6.5, SKIN);
      put(56, 56, "#c87c60"); put(108, 56, "#c87c60"); put(56, 57, "#c87c60"); put(108, 57, "#c87c60");
      poly(spline([[57, 46], [60, 64], [70, 75], [82, 78], [94, 75], [104, 64], [107, 46], [96, 34], [82, 32], [68, 34], [57, 46]], 8), SKIN, 0.82, 0.55, 0);
    }, { k: "face", x: hx, y: hy, ol: "#5c2c28", sh: 2 });
    part(() => {
      // 閉じた笑い目
      for (const x of [70, 94]) {
        curve([[x - 6, 57], [x - 3, 54], [x, 53], [x + 3, 54], [x + 6, 57]], "#2e1a1c", 2);
        line(x - 7, 58, x - 5, 56, "#2e1a1c");
        curve([[x - 6, 47], [x, 45], [x + 6, 47]], "#4c2c22", 2);
        ell(x + (x < 82 ? -2 : 2), 64, 5, 2.6, M("#f08880 #f89c90 #ffb4a4"));
        line(x - 3, 63, x - 4, 65, "#e06c6c"); line(x + 1, 63, x, 65, "#e06c6c");
      }
      put(82, 61, "#c87c60"); put(83, 62, "#c87c60"); put(82, 63, "#c87c60"); put(81, 60, "#fff2de");
      curve([[75, 68], [79, 71], [82, 72], [85, 71], [89, 68]], "#7c2c30", 2);
      line(79, 72, 85, 72, "#e88078");
    }, { k: "features", x: hx, y: hy, ol: 0, sh: 0 });
    part(() => {
      poly(spline([[56, 52], [52, 36], [62, 22], [80, 17], [100, 22], [112, 36], [109, 52], [102, 41], [92, 36], [86, 28], [80, 38], [70, 43], [61, 43], [56, 52]], 7), HAIR, 0.8, 0.36, 2);
      curve([[62, 34], [70, 25], [82, 22]], HAIR.r[14], 2);
      curve([[90, 24], [100, 30], [106, 42]], HAIR.r[11]);
      curve([[85, 27], [80, 37], [68, 43]], HAIR.r[2]);
      ribbon([[58, 46], [55, 60], [58, 70]], 2.6, 1, HAIR);
      ribbon([[106, 46], [109, 60], [106, 70]], 2.6, 1, HAIR);
    }, { k: "hair", x: hx, y: hy, ol: "#14080e", sh: 3 });

    part(table, { k: "table", sh: 0 });
    part(tin, { k: "tin", sh: 3 });
    part(bowls, { k: "bowls", sh: 2 });
    part(() => {
      ell(82, 129, 20, 5.5, CERAM); ell(82, 128, 16, 3.8, M("#a8b0c4 #c8ccdc #e8eaf2"));
      for (let i = 0; i < 26; i++) ell(69 + hash(i, 3) * 26, 126 + hash(4, i) * 4 - (i % 5 === 0 ? 2 : 0), 2.6, 1.3, LEAF, hash(i, i) * 3);
    }, { k: "tray", sh: 2 });

    // 茶さじを持つ手
    const px = Math.round(88 + (1 - sniff) * 6 + hx), py = Math.round(83 - (1 - sniff) * -7 + hy);
    part(() => {
      ribbon([[111, 90], [122, 108], [114, 118], [px + 22, py + 16]], 9.5, 6.5, COAT);
    }, { sh: 3 });
    part(() => tube(px + 20, py + 15, px + 23, py + 17, 7, 7, M("#a8b0cc #dce0ee #ffffff")), { sh: 1 });
    part(() => {
      line(px, py, px + 16, py + 12, "#9aa2ba", 3); line(px, py - 1, px + 16, py + 11, "#ffffff");
      ell(px - 4, py - 2, 9, 4.6, SILVER, 0.2);
      for (let i = 0; i < 11; i++) ell(px - 10 + hash(i, 7) * 12, py - 3 - Math.sin(hash(i, 7) * Math.PI) * 4 * hash(8, i), 2.4, 1.3, LEAF, hash(i, 2) * 3);
    }, { sh: 2 });
    part(() => {
      ell(px + 16, py + 14, 7.5, 6, SKIN, 0.5);
      tube(px + 14, py + 10, px + 9, py + 7, 2.8, 2.4, SKIN);
      for (let k = 0; k < 3; k++) tube(px + 12 + k * 3, py + 16 + k, px + 9 + k * 3, py + 19 + k, 2, 1.8, SKIN);
    }, { ol: "#5c2c28", sh: 2 });
    part(() => {
      for (let i = 0; i < 4; i++) { line(px + 12 + i * 3, py + 15 + i, px + 10 + i * 3, py + 18 + i, "#c87c60"); }
    }, { ol: 0, sh: 0 });

    // 立ち上る香り
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const s = Math.sin(u * Math.PI);
      if (s < 0.25) continue;
      const x0 = [30, 46, 136][k], y0 = [78, 30, 94][k] - u * 14, len = 22 * s;
      part(() => curve([[x0, y0], [x0 - 5, y0 - len * 0.33], [x0 + 4, y0 - len * 0.66], [x0 - 2, y0 - len]], "#b8f090", s > 0.7 ? 3 : 2), { ol: "#3c8c3c", sh: 0 });
    }
    part(() => {
      const u = (f % 24) / 24, lx = px - 4 - Math.sin(u * 7) * 3, ly = py - 9 - u * 16;
      curve([[px - 4, py - 8], [lx + 3, py - 8 - u * 8], [lx, ly]], "#d0f8a8", 2);
      curve([[px + 5, py - 9], [px + 9 + Math.sin(u * 7) * 2, py - 12 - u * 6], [px + 6, py - 14 - u * 10]], "#d0f8a8", 2);
    }, { ol: "#3c8c3c", sh: 0 });
    twinkle(f, 20, 48, 126, 62, 6, "#3c8c3c", "#d8ffb0");
    twinkle(f, 28, 48, 40, 52, 4, "#3c8c3c", "#d8ffb0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_tea_blender_sommelier_hi;
},
function(){
const ui_game_world_map_scroll_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const WOOD = M("#3a1c10 #643218 #8e4e24 #b46e34 #d89850 #f8c880", TX.wood);
  const GOLD = M("#6c4008 #a8700c #e0a820 #ffd450 #fff4a8", TX.brush, 1);
  const PLATE = M("#141c3c #202c58 #304078 #43589c", TX.speck);
  const PARCH = M("#8c6434 #b88e50 #d8b674 #ecd498 #faeabc #fff8dc", TX.speck);
  const SEA = M("#1c5890 #2878ac #3c9cc4 #62bcd4 #98dce0", TX.soft);
  const LAND = M("#245c28 #38823058 #56a438 #84c44c #b8e070".replace("#38823058", "#388230"), TX.speck);
  const SAND = M("#c09850 #e4c478 #fae4a0", TX.speck);
  const REDX = M("#640814 #a81420 #e4302c #ff6c50 #ffc0a0", TX.soft, 1);

  // 地図の絵柄 (s: 横 0..104, v: 縦 0..74)
  const ISLES = [[24, 22, 15, 11, 1], [70, 46, 20, 14, 2], [30, 56, 10, 7, 3], [86, 16, 8, 6, 4], [52, 26, 5, 4, 5]];
  function mapColor(s, v) {
    let best = -9;
    for (const [cx, cy, rx, ry, k] of ISLES) {
      const d = 1 - Math.hypot((s - cx) / rx, (v - cy) / ry) + (noise(s * 0.16 + k * 7, v * 0.16) - 0.5) * 0.75;
      if (d > best) best = d;
    }
    if (s < 3 || s > 101 || v < 3 || v > 71) return [PARCH, 0.66];
    if (s < 5 || s > 99 || v < 5 || v > 69) return [PARCH, 0.3];
    if (best > 0.2) {
      const hill = noise(s * 0.24, v * 0.24);
      return [LAND, 0.45 + (hill - 0.5) * 1.1 + (best - 0.4) * 0.3];
    }
    if (best > 0.03) return [SAND, 0.6 + best];
    if (best > -0.09) return [SEA, 0.95];
    const wave = (Math.floor(v / 8) * 5 + s) % 17 < 5 && v % 8 < 1;
    return [SEA, wave ? 0.85 : 0.52 - (v - 37) / 160 + (best < -0.6 ? -0.14 : 0)];
  }

  let chart = null;
  function sample(s, v) {
    if (!chart) {
      chart = [];
      for (let j = 0; j <= 80; j++) for (let i = 0; i <= 104; i++) chart.push(mapColor(i, j));
    }
    return chart[Math.max(0, Math.min(80, Math.round(v))) * 105 + Math.max(0, Math.min(104, Math.round(s)))];
  }
  function panels(open) {
    // 三つ折り: 各面の幅と傾き
    const mw = 37, sw = Math.round(30 + open * 6), tilt = Math.round(9 - open * 6);
    const x1 = 82 - 19, x2 = x1 + mw;
    return [
      { x0: x1 - sw, x1: x1 - 1, s0: 0, s1: 33, y0: -tilt, y1: 0, shade: 0.1 },
      { x0: x1, x1: x2 - 1, s0: 34, s1: 70, y0: 0, y1: 0, shade: -0.02 },
      { x0: x2, x1: x2 + sw - 1, s0: 71, s1: 104, y0: 0, y1: -tilt, shade: -0.14 }
    ];
  }
  function mapDraw(open) {
    for (const p of panels(open)) {
      for (let x = p.x0; x <= p.x1; x++) {
        const u = (x - p.x0) / (p.x1 - p.x0), s = p.s0 + u * (p.s1 - p.s0);
        const oy = Math.round(p.y0 + (p.y1 - p.y0) * u);
        const top = 42 + oy + Math.round(noise(s * 0.3, 3) * 2.4), bot = 118 + oy - Math.round(noise(s * 0.3, 9) * 2.4);
        for (let y = top; y <= bot; y++) {
          const [m, t] = sample(s, y - 42 - oy);
          let k = t + p.shade;
          if (u < 0.05) k += 0.16; else if (u > 0.94) k -= 0.2;
          put(x, y, tone(m, k, x, y));
        }
        for (let j = 1; j < 4; j++) put(x, bot + j, tone(PARCH, 0.3 + p.shade - j * 0.05, x, bot + j));
      }
    }
  }
  // 地図上の位置(s,v)を画面へ
  function on(open, s, v) {
    const p = panels(open).find(q => s <= q.s1) || panels(open)[2];
    const u = Math.max(0, Math.min(1, (s - p.s0) / (p.s1 - p.s0)));
    return [p.x0 + u * (p.x1 - p.x0), 42 + v + p.y0 + (p.y1 - p.y0) * u];
  }

  function art(f, a) {
    part(() => {
      rrect(13, 22, 138, 126, 18, WOOD, 0.45, 0.2, 2);
      rrect(13, 17, 138, 124, 18, WOOD, 0.86, 0.42, 2.4);
      rrect(20, 24, 124, 110, 12, GOLD, 0.82, 0.35, 2);
      rrect(23, 27, 118, 104, 10, PLATE, 0.3, 0.62, 0);
      for (const [x, y] of [[23, 27], [141, 27], [23, 131], [141, 131]]) { ell(x, y, 6, 6, GOLD); ell(x, y, 2.4, 2.4, REDX); put(x - 1, y - 1, "#ffffff"); }
      for (let x = 44; x <= 120; x += 19) { ell(x, 20.5, 1.8, 1.8, GOLD); ell(x, 137, 1.8, 1.8, GOLD); }
    }, { k: "button", sh: 0 });
    const open = Math.round((0.5 - 0.5 * Math.cos(a)) * 4) / 4;
    part(() => mapDraw(open), { k: "map" + open, ol: "#3c2010", sh: 4 });
    // 航路の点線
    const route = spline([[18, 56], [32, 40], [48, 44], [54, 30], [68, 28], [74, 42]], 8);
    const march = Math.floor(f / 2) % 6;
    for (let i = 0; i < route.length; i++) if ((i + 60 - march) % 6 < 3) { const [x, y] = on(open, route[i][0], route[i][1]); put(x, y, "#fff8dc"); put(x + 1, y, "#fff8dc"); put(x, y + 1, "#7c1420"); put(x + 1, y + 1, "#7c1420"); }
    // 帆船・山・羅針盤
    const sail = on(open, 52, 60), bob = Math.round(Math.sin(a * 3));
    part(() => {
      const [x, y] = sail;
      poly([[x - 9, y], [x + 10, y], [x + 6, y + 5], [x - 5, y + 5]], WOOD, 0.7, 0.35, 1);
      line(x, y - 12, x, y, "#3a1c10");
      poly([[x + 1, y - 12], [x + 9, y - 2], [x + 1, y - 2]], PARCH, 1, 0.8, 0);
      poly([[x - 1, y - 9], [x - 7, y - 2], [x - 1, y - 2]], PARCH, 0.9, 0.7, 0);
    }, { y: bob, ol: "#1c1020", sh: 1 });
    part(() => {
      const [x, y] = on(open, 24, 22);
      for (const [dx, s] of [[-6, 0.8], [3, 1]]) {
        poly([[x + dx - 8 * s, y + 4], [x + dx, y - 9 * s], [x + dx + 8 * s, y + 4]], M("#4c3c44 #746064 #a08880 #c8b0a0"), 0.85, 0.35, 1);
        poly([[x + dx - 2.6 * s, y - 4.6 * s], [x + dx, y - 9 * s], [x + dx + 2.8 * s, y - 4.4 * s], [x + dx, y - 3 * s]], "#ffffff");
      }
    }, { k: "mt" + open, ol: "#1c2c14", sh: 1 });
    part(() => {
      const [x, y] = on(open, 90, 58);
      ell(x, y, 7, 7, PARCH);
      const g = Math.sin(a * 2) * 0.35;
      for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + g - Math.PI / 2, L = 10; poly([[x + Math.cos(t) * L, y + Math.sin(t) * L], [x + Math.cos(t + 1.57) * 2.4, y + Math.sin(t + 1.57) * 2.4], [x + Math.cos(t - 1.57) * 2.4, y + Math.sin(t - 1.57) * 2.4]], k ? GOLD : REDX, 0.8, 0.4, 0); }
      ell(x, y, 1.8, 1.8, "#3a1c10");
    }, { ol: "#3c2010", sh: 1 });
    // 目的地の赤いバツ印
    const beat = pulse(f % 24, 0, 4, 7, 14);
    const [tx, ty] = on(open, 76, 45);
    if ((f % 24) >= 5 && (f % 24) < 18) {
      const r = 11 + (f % 24 - 5) * 1.1;
      part(() => { for (let i = 0; i < 90; i++) { const t = i / 90 * TAU; if ((i + 3) % 15 < 11) { put(tx + Math.cos(t) * r, ty + Math.sin(t) * r * 0.82, "#ffe878"); put(tx + Math.cos(t) * (r - 1), ty + Math.sin(t) * (r - 1) * 0.82, "#ffe878"); } } }, { ol: "#c0441c", sh: 0 });
    }
    part(() => {
      const s = 7 + beat * 4, w = 2.8 + beat * 1.2;
      tube(tx - s, ty - s, tx + s, ty + s, w, w, REDX);
      tube(tx + s, ty - s, tx - s, ty + s, w, w, REDX);
    }, { ol: "#fff4d0", ol2: "#fff4d0", sh: 2 });
    twinkle(f, 8, 48, 34, 34, 7, "#a8700c", "#fff0a0");
    twinkle(f, 30, 48, 128, 130, 6, "#a8700c", "#fff0a0");
    twinkle(f, 40, 24, 138, 40, 4, "#304078", "#c8e0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_game_world_map_scroll_hi;
},
function(){
const airport_catering_lift_truck_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const WHITE = M("#6c7496 #969ebc #c0c8de #e4e8f4 #ffffff", TX.soft, 0.8);
  const BOXM = M("#8a90a8 #b4bace #d8dcea #f2f4fa #ffffff", TX.speck, 0.5);
  const BLUE = M("#0c1c5c #163496 #2456cc #3c84f0 #94c8ff", TX.brush, 1);
  const GLASS = M("#10284c #1c4878 #347cb0 #68b8dc #c8f0ff", TX.soft, 1);
  const TIRE = M("#08070c #17151f #2a2835 #43404f #625e70", TX.speck);
  const STEEL = M("#3c405a #6a708c #9aa2ba #d0d8e8 #ffffff", TX.brush, 1);
  const DARK = M("#14142a #242440 #3a3c5c #585c80", TX.speck);
  const AMBER = M("#8c3c00 #d46c04 #ffa81c #ffd854 #fff8b0", TX.soft, 1);
  const RED = M("#640c18 #b01c24 #f04434 #ff9c80", TX.soft, 1);

  function wheel(x, spin) {
    part(() => { ell(x, 130, 15, 15, TIRE); ell(x, 130, 8.6, 8.6, STEEL); ell(x, 130, 6, 6, M("#4c506c #767c98 #a8b0c8")); }, { k: "wh" + x, sh: 2 });
    for (let k = 0; k < 6; k++) ell(x + Math.cos(spin + k * TAU / 6) * 4.4, 130 + Math.sin(spin + k * TAU / 6) * 4.4, 1, 1, "#e4e8f4");
    ell(x, 130, 2.4, 2.4, STEEL);
  }
  function chassis() {
    poly([[14, 112], [150, 112], [150, 124], [14, 124]], DARK, 0.75, 0.35, 1.6);
    poly([[58, 108], [146, 108], [146, 114], [58, 114]], BLUE, 0.75, 0.45, 1);
    for (let x = 68; x < 112; x += 9) line(x, 117, x + 5, 122, "#e0a414", 3);
    rect(146, 114, 7, 8, RED, 0.75, 0.35);
    ell(72, 122, 5, 5, STEEL);
    // 泥除け
    for (const x of [34, 127]) ribbon([[x - 18, 127], [x - 13, 115], [x, 110], [x + 13, 115], [x + 18, 127]], 3, 3, DARK);
  }
  function cab() {
    poly(spline([[12, 112], [12, 88], [17, 72], [28, 68], [56, 68], [58, 72], [58, 112]], 5).concat([[12, 112]]), WHITE, 0.86, 0.45, 2);
    poly([[18, 88], [22, 75], [36, 74], [36, 90]], GLASS, 0.85, 0.3, 1.4);
    poly([[40, 74], [53, 74], [53, 90], [40, 90]], GLASS, 0.75, 0.3, 1.4);
    line(21, 86, 29, 76, "#e8fbff", 2); line(42, 86, 48, 76, "#e8fbff");
    line(38, 72, 38, 110, "#969ebc"); line(55, 72, 55, 110, "#969ebc");
    rect(42, 95, 8, 3, DARK, 0.6, 0.4, 0);
    rect(13, 97, 46, 5, BLUE, 0.75, 0.45, 0); line(13, 103, 58, 103, "#ffa81c", 2);
    ell(16, 108, 3.4, 3.4, AMBER);
    rect(9, 112, 14, 7, STEEL, 0.75, 0.35);
    line(12, 80, 9, 82, "#3a3c5c", 2); rrect(7, 78, 5, 12, 2, DARK, 0.7, 0.3, 1);
    rrect(30, 62, 14, 6, 2, DARK, 0.7, 0.4, 1);
  }
  function cargo() {
    poly([[62, 6], [144, 6], [150, 2], [68, 2]], WHITE, 0.95, 0.8, 0);
    rrect(56, 8, 92, 46, 5, BOXM, 0.88, 0.45, 2);
    for (let x = 68; x < 142; x += 8) { line(x, 12, x, 49, "#b4bace"); line(x + 1, 12, x + 1, 49, "#ffffff"); }
    rect(58, 35, 88, 9, BLUE, 0.7, 0.45, 0); line(58, 46, 145, 46, "#ffa81c", 2); line(58, 33, 145, 33, "#3c84f0");
    // 旅客機のマーク
    ell(100, 22, 13, 13, BLUE);
    tube(92, 28, 109, 15, 2.2, 2.2, "#ffffff");
    poly([[99, 22], [93, 15], [96, 14], [105, 19]], "#ffffff");
    poly([[102, 21], [105, 31], [102, 31], [96, 25]], "#ffffff");
    poly([[93, 27], [89, 24], [91, 23], [96, 25]], "#ffffff");
    // 後部扉
    rect(127, 13, 16, 19, STEEL, 0.8, 0.55);
    for (let y = 16; y < 31; y += 3) line(129, y, 140, y, "#6a708c");
    rect(58, 13, 6, 19, GLASS, 0.75, 0.35);
    poly([[54, 52], [150, 52], [150, 58], [54, 58]], STEEL, 0.75, 0.35, 1);
  }

  function art(f, a) {
    const h = smooth(pulse(f, 4, 20, 28, 44));
    const boxBottom = Math.round(106 - h * 34);
    const dy = boxBottom - 58;
    // シザーズ機構
    const top = boxBottom - 1, bot = 109, mid = (top + bot) / 2;
    const tiers = 2, th = (bot - top) / tiers;
    part(() => {
      for (let k = 0; k < tiers; k++) {
        const y0 = top + th * k, y1 = y0 + th;
        tube(68, y0, 138, y1, 3, 3, BLUE);
        tube(138, y0, 68, y1, 3, 3, BLUE);
      }
      for (let k = 0; k < tiers; k++) { ell(103, top + th * (k + 0.5), 3.4, 3.4, STEEL); put(103, top + th * (k + 0.5), "#3c405a"); }
      for (let k = 0; k <= tiers; k++) for (const x of [68, 138]) { ell(x, top + th * k, 2.8, 2.8, STEEL); put(x, Math.round(top + th * k), "#3c405a"); }
    }, { sh: 2 });
    if (mid < 96) part(() => { tube(92, 110, 103, mid + th * 0.25, 3.4, 3.4, DARK); tube(98, mid + 4, 103, mid + th * 0.25, 2, 2, STEEL); }, { sh: 1 });
    part(cargo, { k: "cargo", y: dy, sh: 3 });
    part(chassis, { k: "chassis", sh: 2 });
    part(cab, { k: "cab", sh: 3 });
    wheel(34, 0.2); wheel(127, 0.5);
    // 回転灯
    const flash = Math.floor(f / 3) % 4;
    part(() => {
      rrect(32, 55, 10, 8, 3, AMBER, flash < 2 ? 1 : 0.55, flash < 2 ? 0.7 : 0.25, 1);
      line(34 + flash * 2, 57, 34 + flash * 2, 61, "#fffbe0");
    }, { ol: "#4c1c00", sh: 0 });
    if (flash === 0) part(() => { line(28, 57, 21, 54, "#ffd854", 2); line(46, 57, 52, 54, "#ffd854", 2); line(37, 51, 37, 45, "#ffd854", 2); }, { ol: "#b05c04", sh: 0 });
    // 昇降を示す風切り
    const moving = (f >= 6 && f < 19) ? -1 : (f >= 30 && f < 43) ? 1 : 0;
    if (moving) for (const x of [152, 50]) {
      const y = boxBottom - 26 - moving * ((f % 6) - 2) * 2;
      part(() => { line(x, y - 8, x, y + 8, "#c8e8ff", 2); }, { ol: "#2456cc", sh: 0 });
    }
    // 地面の影
    for (let x = 12; x <= 154; x++) for (let y = 145; y <= 148; y++) if (!main[y * W + x] && ((x + y) & 1) && Math.abs(x - 82) < 72 - (y - 145) * 8) put(x, y, "#8890ac");
    twinkle(f, 21, 48, 66, boxBottom - 44, 6, "#6c7496", "#e0f0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return airport_catering_lift_truck_hi;
},
function(){
const bamboo_silk_weaving_hut_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const BAMBOO = M("#24441c #3c6a24 #5c9430 #86bc44 #bcdc6c #e8f8a8", TX.brush, 1);
  const THATCH = M("#5c3814 #8a5c20 #b88430 #dcac48 #f4d474 #fff0a8", TX.speck);
  const WOOD = M("#3c2010 #683818 #945424 #bc7838 #e0a860", TX.wood);
  const SHADE = M("#24141c #3c2424 #583830 #74503c", TX.woodv);
  const SILK = [
    M("#6c0c1c #a81428 #e02c34 #ff6a50 #ffb08c", TX.linen, 0.5),
    M("#8c4c00 #c88400 #f4bc14 #ffe048 #fff6a0", TX.linen, 0.5),
    M("#3c1660 #5c2494 #8440c4 #ac6ce4 #d8acfc", TX.linen, 0.5)
  ];
  const GOLD = M("#8a5a10 #c08c20 #ecc044 #ffea90", TX.soft, 1);
  const ROCK = M("#4a4656 #6c6876 #908c98 #b8b4bc", TX.speck);
  const GRASS = M("#1c4418 #346c20 #54982c #84c040 #b8e060", TX.speck);

  function bamboo(x0, y0, x1, y1, r) {
    tube(x0, y0, x1, y1, r, r, BAMBOO);
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 17);
    for (let i = 1; i <= n; i++) {
      const s = i / (n + 1), x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      line(x - nx * r, y - ny * r, x + nx * r, y + ny * r, "#24441c");
      line(x - nx * r + (x1 - x0) / L * 1.4, y - ny * r + (y1 - y0) / L * 1.4, x + nx * r + (x1 - x0) / L * 1.4, y + ny * r + (y1 - y0) / L * 1.4, "#e8f8a8");
    }
  }
  function interior() {
    rect(38, 62, 88, 40, SHADE, 0.55, 0.3, 0);
    for (let x = 42; x < 126; x += 7) line(x, 62, x, 100, "#24141c");
    // 窓と機織り機
    rect(92, 68, 26, 20, M("#f4c468 #fcdc8c #fff0bc"), 0.9, 0.4, 1);
    line(105, 68, 105, 87, "#683818", 2); line(92, 78, 117, 78, "#683818", 2);
    bamboo(46, 100, 46, 68, 2.2); bamboo(80, 100, 80, 68, 2.2); bamboo(43, 70, 83, 70, 2.2);
    for (let x = 50; x <= 76; x += 3) line(x, 73, x, 90, x % 2 ? "#fff0d0" : "#e0b4a0");
    rect(48, 88, 31, 8, SILK[0], 0.75, 0.45, 1);
    for (let x = 50; x < 78; x += 4) { put(x, 91, "#ffe048"); put(x + 1, 92, "#ffe048"); }
    rect(46, 96, 35, 4, WOOD, 0.75, 0.45);
  }
  function roof() {
    const q = [[82, 12], [124, 34], [147, 62], [17, 62], [40, 34]];
    const [x0, y0, x1, y1] = bounds(q);
    for (let y = y0; y <= y1 + 5; y++) for (let x = x0; x <= x1; x++) {
      const fringe = y > 61 ? Math.floor(hash(x, 7) * 6) : 0;
      if (y > 61 ? y > 61 + fringe || x < 18 || x > 146 : !inside(q, x, y)) continue;
      const slope = (x - 82) * 0.012;
      const layer = (y + Math.floor(hash(x >> 1, 3) * 4) - 14) % 13;
      let t = 0.66 - slope * 0.4 + (hash(x, (y - x * (x < 82 ? -1 : 1) * 0.3) >> 2) - 0.5) * 0.42;
      if (layer < 2) t -= 0.28; else if (layer > 9) t += 0.12;
      if (Math.abs(x - 82) < 2) t += 0.1;
      put(x, y, tone(THATCH, t, x, y));
    }
    bamboo(82, 11, 40, 35, 2.4); bamboo(82, 11, 124, 35, 2.4);
    tube(73, 9, 91, 9, 4, 4, THATCH); line(76, 7, 76, 12, "#5c3814", 2); line(88, 7, 88, 12, "#5c3814", 2);
  }
  function deck() {
    poly([[23, 100], [141, 100], [146, 108], [18, 108]], WOOD, 0.85, 0.6, 1);
    for (let x = 24; x < 146; x += 11) line(x, 101, x + (x - 82) * 0.05, 107, "#683818");
    poly([[18, 108], [146, 108], [146, 114], [18, 114]], WOOD, 0.55, 0.3, 1);
  }
  function rail() {
    bamboo(21, 89, 143, 89, 2.8);
    for (const x of [21, 51, 82, 113, 143]) { bamboo(x, 87, x, 106, 2.6); ell(x, 86, 3, 2.4, GOLD); }
  }
  function stilts() {
    for (const x of [28, 62, 102, 136]) {
      bamboo(x, 112, x, 144, 3.6);
      ell(x, 146, 9, 4, ROCK);
    }
    bamboo(30, 116, 60, 140, 1.8); bamboo(134, 116, 104, 140, 1.8);
    for (let k = 0; k < 6; k++) line(73, 115 + k * 6, 91, 115 + k * 6, k % 2 ? "#945424" : "#bc7838", 2);
    line(73, 112, 70, 148, "#683818", 3); line(91, 112, 94, 148, "#683818", 3);
  }
  function cloth(x, w, len, m, phase, f, a) {
    const amp = s => Math.sin(s * 5.5 - a * 2 + phase) * s * 6;
    part(() => {
      for (let j = 0; j <= len; j++) {
        const s = j / len, off = amp(s), slope = Math.cos(s * 5.5 - a * 2 + phase);
        const half = w / 2 * (1 + s * 0.12);
        for (let i = Math.floor(-half); i <= half; i++) {
          const u = i / half, px = Math.round(x + off + i), py = 89 + j + Math.round(Math.sin(u * 2.6 - a * 2 + phase) * s * 2);
          let t = 0.62 - u * 0.2 + slope * 0.26 * Math.min(1, s * 3) + (Math.abs(u + 0.35) < 0.16 ? 0.12 : 0);
          let mat = m;
          if ((j > len - 13 && j < len - 10) || (j > len - 7 && j < len - 4)) mat = GOLD;
          else if (j > 8 && j < len - 16 && ((j % 12 === 4 && Math.abs(Math.round(i)) < 3) || (j % 12 < 8 && j % 12 > 0 && Math.abs(i) === Math.abs((j % 12) - 4)))) t += 0.3;
          put(px, py, tone(mat, t, px, py));
          put(px, py + 1, tone(mat, t, px, py + 1));
        }
      }
      const off = amp(1);
      for (let i = -w / 2; i <= w / 2; i += 3) line(x + off + i, 90 + len + Math.round(Math.sin(i / w * 5.2 - a * 2 + phase) * 2), x + off * 1.15 + i, 95 + len + Math.round(Math.sin(i / w * 5.2 - a * 2 + phase) * 2), m.r[6]);
      tube(x - w / 2 - 1, 88, x + w / 2 + 1, 88, 3, 3, m);
    }, { k: "silk" + x + "_" + (f % 24), sh: 3 });
  }

  function art(f, a) {
    const sway = Math.round(Math.sin(a) * 2);
    // 背の竹
    part(() => {
      for (const [x0, x1, top] of [[25, 23, 24], [139, 141, 20]]) {
        bamboo(x0, 100, x1, top, 2.6);
        for (const [dx, dy] of [[-9, 4], [8, 2], [-6, -6], [6, -8], [-10, 16], [9, 18]]) {
          const y = top + 8 + dy;
          poly([[x1, y - 8], [x1 + dx * 0.6, y - 10], [x1 + dx * 1.2, y - 4], [x1 + dx * 0.5, y - 5]], GRASS, 0.85, 0.45, 0);
        }
      }
    }, { k: "grove", x: sway > 0 ? 1 : 0, sh: 0 });
    part(interior, { k: "in", sh: 0 });
    part(stilts, { k: "stilts", sh: 1 });
    part(() => { bamboo(36, 58, 36, 102, 3.4); bamboo(128, 58, 128, 102, 3.4); }, { k: "posts", sh: 3 });
    part(deck, { k: "deck", sh: 3 });
    part(roof, { k: "roof", ol: "#3c2008", sh: 4 });
    part(rail, { k: "rail", sh: 2 });
    cloth(40, 22, 44, SILK[0], 0, f, a);
    cloth(66, 20, 36, SILK[1], 1.7, f, a);
    cloth(116, 22, 42, SILK[2], 3.2, f, a);
    part(() => {
      for (const [x, y] of [[19, 146], [46, 148], [120, 148], [145, 146]]) {
        for (const [dx, dy] of [[-5, -7], [-1, -12], [4, -9], [6, -4]]) curve([[x, y], [x + dx * 0.4 + sway * 0.3, y + dy * 0.7], [x + dx + sway * 0.6, y + dy]], dx < 0 ? "#84c040" : "#54982c", 2);
      }
    }, { k: "grass" + sway, ol: "#10300c", sh: 1 });
    twinkle(f, 8, 48, 56, 32, 6, "#8a5c20", "#fff0a8");
    twinkle(f, 30, 48, 105, 76, 5, "#8a5c20", "#fff0a8");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = 142 - u * 30 - k * 4, y = 66 + u * 62 + Math.sin(u * 14) * 3;
      if (u < 0.9) part(() => poly([[x - 5, y], [x, y - 2 - Math.sin(u * 20)], [x + 5, y - 1], [x, y + 2]], GRASS, 0.9, 0.55, 0), { ol: "#1c4418", sh: 0 });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_silk_weaving_hut_hi;
},
function(){
const bee_honeycomb_gauntlet_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const IRON = M("#0e0c18 #1e1c30 #34324c #52506e #8482a4 #c4c4dc", TX.brush, 1);
  const GOLD = M("#4c2400 #844800 #b87404 #e8a814 #ffd444 #fff6a8", TX.brush, 1);
  const LEATHER = M("#24100c #442014 #68341c #8c4c28", TX.speck);
  const WING = M("#8cb0e0 #bcd8f4 #e8f6ff #ffffff", TX.soft);
  const AMBERS = [
    ["#9c3c04", "#d46804", "#f89c10"], ["#c45804", "#f8900c", "#ffbc28"], ["#e87808", "#ffb420", "#ffdc50"],
    ["#ffa018", "#ffd438", "#fff490"], ["#ffc028", "#ffec60", "#ffffd0"]
  ];

  // 六角形の装甲: 範囲内だけを蜂の巣で敷き詰める
  function comb(q, r, lit, ox, oy) {
    const [a, b, c, d] = bounds(q);
    const hw = r * Math.sqrt(3);
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!inside(q, x, y)) continue;
      const row0 = Math.round((y - oy) / (r * 1.5));
      let best = 1e9, second = 1e9, bx = 0, by = 0, id = 0;
      for (let row = row0 - 1; row <= row0 + 1; row++) {
        const col0 = Math.round((x - ox - (row & 1) * hw / 2) / hw);
        for (let col = col0 - 1; col <= col0 + 1; col++) {
          const cx = ox + col * hw + (row & 1) * hw / 2, cy = oy + row * r * 1.5;
          const dx = x - cx, dy = y - cy;
          const dist = Math.max(Math.abs(dx), Math.abs(dx * 0.5 + dy * 0.866), Math.abs(dx * 0.5 - dy * 0.866));
          if (dist < best) { second = best; best = dist; bx = dx; by = dy; id = row * 31 + col; }
          else if (dist < second) second = dist;
        }
      }
      const edge = second - best;
      const shade = -((x - a) / (c - a || 1) - 0.4) * 0.34 - ((y - b) / (d - b || 1) - 0.4) * 0.22;
      if (edge < 3.2 || !inside(q, x - 2, y) || !inside(q, x + 2, y) || !inside(q, x, y - 2) || !inside(q, x, y + 2)) continue;
      let t = 0.66 + shade + (hash(id, 3) - 0.5) * 0.14;
      if (edge < 5.3) t += (bx * 0.5 + by < 0) ? 0.26 : -0.28;
      else if (bx + by < -r * 0.55 && bx + by > -r * 0.95) t += 0.24;
      put(x, y, tone(GOLD, t, x, y));
    }
  }
  function under(q, lit) {
    poly(q, IRON, 0.66, 0.3, 2);
  }
  function glowCells(q, r, level, ox, oy) {
    const [a, b, c, d] = bounds(q);
    const hw = r * Math.sqrt(3);
    for (let y = b + 2; y <= d - 2; y++) for (let x = a + 2; x <= c - 2; x++) {
      if (!inside(q, x, y) || !inside(q, x - 2, y) || !inside(q, x + 2, y) || !inside(q, x, y - 2) || !inside(q, x, y + 2)) continue;
      const row0 = Math.round((y - oy) / (r * 1.5));
      let best = 1e9, second = 1e9;
      for (let row = row0 - 1; row <= row0 + 1; row++) {
        const col0 = Math.round((x - ox - (row & 1) * hw / 2) / hw);
        for (let col = col0 - 1; col <= col0 + 1; col++) {
          const dx = x - ox - col * hw - (row & 1) * hw / 2, dy = y - oy - row * r * 1.5;
          const dist = Math.max(Math.abs(dx), Math.abs(dx * 0.5 + dy * 0.866), Math.abs(dx * 0.5 - dy * 0.866));
          if (dist < best) { second = best; best = dist; } else if (dist < second) second = dist;
        }
      }
      const edge = second - best;
      if (edge >= 3.2) continue;
      const c3 = AMBERS[level];
      put(x, y, edge < 1.2 ? c3[2] : edge < 2.3 ? c3[1] : c3[0]);
    }
  }

  const CUFF = [[34, 104], [118, 104], [130, 144], [28, 144]];
  const PALM = [[38, 52], [112, 52], [116, 80], [110, 96], [44, 96], [36, 78]];

  function art(f, a) {
    const level = Math.round((0.5 - 0.5 * Math.cos(a * 2)) * 4);
    // 指
    part(() => {
      [[50, 26], [68, 19], [86, 20], [103, 28]].forEach(([x, top], i) => {
        tube(x, 56, x, top + 14, 9.2, 9, IRON);
        tube(x, top + 12, x + (i - 1.5) * 0.6, top + 6, 8.6, 7.6, IRON);
      });
    }, { k: "fing", ol: "#08060e", sh: 0 });
    [[50, 26], [68, 19], [86, 20], [103, 28]].forEach(([x, top], i) => {
      part(() => {
        for (const [y, h] of [[top + 3, 11], [top + 17, 11], [top + 31, 12]]) {
          poly([[x - 7, y + 2], [x - 4, y], [x + 4, y], [x + 7, y + 2], [x + 7, y + h - 3], [x, y + h], [x - 7, y + h - 3]], GOLD, 0.84 - i * 0.05, 0.32 - i * 0.04, 2);
        }
      }, { k: "fp" + i, ol: "#2c1400", sh: 2 });
    });
    part(() => under(PALM), { k: "palm", ol: "#08060e", sh: 3 });
    part(() => glowCells(PALM, 9, level, 74, 72), { k: "pg" + level, ol: 0, sh: 0 });
    part(() => comb(PALM, 9, level, 74, 72), { k: "pc", ol: 0, sh: 0 });
    part(() => { for (const x of [50, 68, 86, 103]) { ell(x, 55, 8, 6, IRON); ell(x, 54, 3.6, 3, GOLD); put(x - 1, 53, "#ffffff"); } }, { k: "knuck", ol: "#08060e", sh: 3 });
    // 親指
    part(() => { tube(39, 86, 26, 70, 11, 9.5, IRON); tube(26, 70, 28, 52, 9, 7, IRON); }, { k: "thumb", ol: "#08060e", sh: 3 });
    part(() => {
      poly([[30, 76], [38, 74], [44, 86], [36, 91]], GOLD, 0.8, 0.35, 2);
      poly([[20, 66], [27, 62], [33, 72], [25, 77]], GOLD, 0.86, 0.4, 2);
      poly([[22, 52], [27, 47], [33, 50], [32, 60], [23, 61]], GOLD, 0.92, 0.45, 2);
    }, { k: "tplate", ol: "#2c1400", sh: 2 });
    // 手首の帯
    part(() => {
      rrect(40, 93, 72, 14, 5, LEATHER, 0.75, 0.3, 1.6);
      for (let x = 46; x <= 106; x += 10) { ell(x, 100, 3, 3, GOLD); put(x - 1, 99, "#ffffff"); }
    }, { k: "wrist", ol: "#140804", sh: 3 });
    part(() => under(CUFF), { k: "cuff", ol: "#08060e", sh: 3 });
    part(() => glowCells(CUFF, 11, level, 79, 124), { k: "cg" + level, ol: 0, sh: 0 });
    part(() => comb(CUFF, 11, level, 79, 124), { k: "cc", ol: 0, sh: 0 });
    part(() => {
      for (const [y, x0, x1] of [[106, 33, 119], [143, 27, 131]]) {
        tube(x0, y, x1, y, 4.4, 4.4, IRON);
        for (let x = x0 + 5; x < x1; x += 13) { ell(x, y, 2.2, 2.2, GOLD); put(x - 1, y - 1, "#fff6a8"); }
      }
      // 針飾り
      for (const [x, y, dx] of [[31, 116, -13], [29, 130, -13], [121, 116, 13], [127, 130, 13]]) tube(x, y, x + dx, y - 6, 4, 0.6, GOLD);
    }, { k: "trim", ol: "#08060e", sh: 3 });
    // 琥珀色の脈動と火の粉
    for (let k = 0; k < 9; k++) {
      const u = ((f + k * 16 / 3) % 48) / 48, x = [22, 132, 34, 122, 16, 140, 126, 42, 138][k] + Math.sin(u * 9 + k) * 3, y = [96, 92, 40, 40, 124, 110, 68, 24, 140][k] - u * 24;
      const r = Math.sin(u * Math.PI) * 2.8;
      if (r > 1.2) part(() => ell(x, y, r, r, k % 2 ? "#ffe860" : "#ffb420"), { ol: "#b45404", sh: 0 });
    }
    // 蜜蜂
    const bx = Math.round(132 + Math.sin(a) * 12), by = Math.round(44 + Math.sin(a * 2) * 10), dir = Math.cos(a) >= 0 ? 1 : -1;
    const flap = f % 2;
    part(() => {
      ell(bx - 1, by - 7 + flap * 3, 4, 7 - flap * 3, WING, -0.3 * dir);
      ell(bx + 5 * dir, by - 6 + flap * 2, 3, 5 - flap * 2, WING, 0.4 * dir);
      ell(bx, by, 9, 7, GOLD);
      for (const dx of [-3, 3]) line(bx + dx * dir, by - 6, bx + dx * dir, by + 6, "#1c1020", 2);
      ell(bx + 9 * dir, by - 1, 4.6, 4.6, IRON);
      put(bx + 10 * dir, by - 2, "#ffffff");
      line(bx - 9 * dir, by, bx - 12 * dir, by + 1, "#1c1020", 2);
      line(bx + 10 * dir, by - 5, bx + 13 * dir, by - 9, "#1c1020");
    }, { ol: "#1c1020", sh: 0 });
    twinkle(f, 12, 24, 52, 112, 7, "#b87404", "#fff6a8");
    twinkle(f, 0, 24, 94, 62, 6, "#b87404", "#fff6a8");
    twinkle(f, 30, 48, 68, 24, 5, "#b87404", "#fff6a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bee_honeycomb_gauntlet_hi;
},
function(){
const corkscrew_hazel_branch_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const BARK = M("#1e0a0c #3c1610 #622418 #8a3a20 #b45c30 #dc8c50", TX.bark, 0.6);
  const CATKIN = M("#8a7420 #b8a034 #dccc54 #f4e880 #fffcc0", TX.speck);
  const LEAF = M("#163c14 #2a6420 #4c9028 #7cbc38 #bce060", TX.soft, 0.6);
  const BUD = M("#541018 #8c2430 #c04448 #ec7c70", TX.soft, 1);

  // 芯線のまわりに巻きつくように曲がる枝
  function twist(pts, r0, r1, amp, turns, phase) {
    const s = spline(pts, 12), out = [];
    for (let i = 0; i < s.length; i++) {
      const u = i / (s.length - 1);
      const p = s[Math.max(0, i - 1)], q = s[Math.min(s.length - 1, i + 1)];
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L;
      const g = u * turns * TAU + phase, k = amp * Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u * 0.3);
      out.push([s[i][0] + nx * Math.sin(g) * k + (q[0] - p[0]) / L * Math.cos(g) * k * 0.55, s[i][1] + ny * Math.sin(g) * k + (q[1] - p[1]) / L * Math.cos(g) * k * 0.55]);
    }
    for (let i = 1; i < out.length; i++) {
      const u = i / out.length, r = r0 + (r1 - r0) * u;
      tube(out[i - 1][0], out[i - 1][1], out[i][0], out[i][1], r, r, BARK);
    }
    for (let i = 3; i < out.length - 3; i += 4) {
      const r = r0 + (r1 - r0) * i / out.length;
      if (r > 2.4) { line(out[i][0] - r * 0.6, out[i][1] - 1, out[i][0] - r * 0.1, out[i][1], "#e8a868"); put(out[i + 2][0] + 1, out[i + 2][1] + 1, "#1e0a0c"); }
    }
  }
  function leaf(x, y, ang, len) {
    part(() => {
      const c = Math.cos(ang), s = Math.sin(ang), p = (u, v) => [x + c * u - s * v, y + s * u + c * v];
      const q = [p(2, 0)];
      for (let i = 1; i <= 8; i++) q.push(p(len * i / 9, -Math.sin(Math.pow(i / 9, 0.75) * Math.PI) * len * 0.38 - (i % 2) * 1.6));
      q.push(p(len + 2, 0));
      for (let i = 8; i >= 1; i--) q.push(p(len * i / 9, Math.sin(Math.pow(i / 9, 0.75) * Math.PI) * len * 0.38 + (i % 2) * 1.6));
      poly(q, LEAF, 0.8, 0.4, 1.4);
      line(...p(0, 0), ...p(len * 0.85, 0), "#bce060");
      for (let k = 1; k < 4; k++) for (const d of [-1, 1]) line(...p(len * k / 4.5, 0), ...p(len * (k + 0.8) / 4.5, d * len * 0.2), "#2a6420");
    }, { ol: "#0c2410", sh: 2 });
  }
  function catkin(x, y, len, phase, a) {
    part(() => {
      const n = Math.round(len / 4.6);
      let px = x, py = y;
      line(x, y - 2, x, y + 4, "#8a7420", 2);
      for (let i = 1; i <= n; i++) {
        const u = i / n, sw = Math.sin(a - u * 1.6 + phase) * u * u * 9;
        const nx = x + sw, ny = y + i * 4.6;
        const r = 4.4 - u * 1.8;
        ell(nx, ny, r, 3.4, CATKIN);
        ell(nx - r * 0.55, ny + 1.6, 2, 1.8, M("#b8a034 #e8d860 #fff8a8"));
        ell(nx + r * 0.55, ny + 1.6, 2, 1.8, M("#8a7420 #c8b440 #ecdc6c"));
        put(nx - 1, ny, "#fffce0"); put(nx + 1, ny + 2, "#8a7420");
        px = nx; py = ny;
      }
      ell(px, py + 3, 1.8, 2.4, CATKIN);
    }, { ol: "#4c3c08", sh: 3 });
  }
  function bud(x, y) {
    part(() => { ell(x, y, 3.4, 4.2, BUD, 0.5); put(x - 1, y - 2, "#ffd0c0"); }, { k: "bud" + x, ol: "#2c060c", sh: 1 });
  }

  function art(f, a) {
    part(() => twist([[22, 139], [31, 120], [52, 102], [66, 76], [62, 52], [74, 31], [92, 19]], 8.6, 2.2, 7.5, 3.2, 0), { k: "main", ol: "#180608", sh: 3 });
    part(() => twist([[52, 102], [76, 92], [102, 90], [126, 76], [146, 68]], 5.6, 1.8, 7, 2.8, 2), { k: "right", ol: "#180608", sh: 3 });
    part(() => twist([[64, 62], [46, 52], [28, 48], [17, 35], [21, 21]], 4.8, 1.6, 6, 2.6, 1), { k: "left", ol: "#180608", sh: 3 });
    part(() => twist([[70, 40], [96, 46], [114, 34], [134, 32], [141, 20]], 4, 1.4, 5.4, 2.4, 4), { k: "top", ol: "#180608", sh: 3 });
    for (const [x, y] of [[92, 19], [146, 67], [21, 21], [141, 19], [34, 116], [72, 84]]) bud(x, y);
    const s = Math.sin(a) * 0.14, s2 = Math.sin(a + 2) * 0.14;
    leaf(28, 47, 2.45 + s, 18);
    leaf(70, 28, -2.75 + s2, 18);
    leaf(130, 74, 0.5 + s, 20);
    leaf(114, 33, -1.9 + s2, 16);
    leaf(40, 111, 0.25 + s2, 21);
    catkin(36, 52, 52, 0, a);
    catkin(27, 49, 34, 0.7, a);
    catkin(90, 90, 46, 1.5, a);
    catkin(100, 92, 32, 2.2, a);
    catkin(118, 36, 38, 3, a);
    catkin(132, 76, 50, 3.8, a);
    // 春風と花粉
    for (let k = 0; k < 10; k++) {
      const u = ((f + k * 4.8) % 48) / 48;
      const x = 40 + hash(k, 1) * 100 + u * 14, y = 66 + hash(2, k) * 66 + u * 12 + Math.sin(u * 8 + k) * 3;
      if (u > 0.12 && u < 0.85 && x < 156 && y < 152) part(() => { put(x, y, "#fff27c"); put(x + 1, y, "#fff27c"); put(x, y + 1, "#f0d440"); put(x + 1, y + 1, "#f0d440"); }, { ol: "#a08414", sh: 0 });
    }
    for (const [x, y, o] of [[68, 134, 0], [52, 72, 24]]) {
      const t = (f + o) % 48;
      if (t < 20) part(() => curve([[x - 14 + t * 1.4, y], [x - 4 + t * 1.4, y - 3], [x + 6 + t * 1.4, y], [x + 10 + t * 1.4, y - 5]], "#ffffff", t < 4 || t > 15 ? 1 : 2), { ol: "#6c94c8", sh: 0 });
    }
    twinkle(f, 16, 48, 98, 22, 5, "#a08414", "#fff8a0");
    twinkle(f, 38, 48, 150, 56, 4, "#a08414", "#fff8a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return corkscrew_hazel_branch_hi;
},
function(){
const bookbinder_awl_cradle_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const WOOD = M("#8c5c32 #b4824a #d8ac70 #f0d098 #fdeac4", TX.wood);
  const WOODD = M("#5c3418 #805028 #a4703c #c49458", TX.wood);
  const END = M("#74461e #9c6a34 #c29050 #dfb274", TX.woodv);
  const PAPER = M("#b0a48c #d0c6b0 #ece4d0 #faf6e8 #ffffff", TX.speck);
  const HANDLE = M("#3c100c #6c2014 #9c3820 #c85c30 #f09458", TX.woodv, 1);
  const STEEL = M("#3c405a #6a708c #9aa2ba #d0d8e8 #ffffff", TX.brush, 1);
  const BRASS = M("#6b4312 #a3701c #d8a534 #f6d670 #fff6c4", TX.brush, 0.8);
  const THREAD = M("#0c3c54 #146884 #2498ac #5cccd0 #c0f8f0", TX.linen, 0.8);
  // 溝は左手前から右奥へ。手前端の座標と奥行きの向き
  const DX = 68, DY = -36;
  const at = (x, y, d) => [x + DX * d, y + DY * d];

  function back() {
    // 奥の妻板(V字の受け)
    const far = [[14, 80], [22, 80], [46, 108], [72, 86], [81, 86], [55, 117], [58, 136], [34, 136], [36, 117]].map(q => at(q[0], q[1], 1));
    poly(far, WOODD, 0.78, 0.4, 1.6);
    // 左右の板の内側
    poly([at(46, 116, 0), at(14, 80, 0), at(14, 80, 1), at(46, 116, 1)], WOOD, 0.62, 0.46, 0);
    poly([at(46, 116, 0), at(81, 86, 0), at(81, 86, 1), at(46, 116, 1)], WOOD, 0.95, 0.7, 0);
    line(...at(14, 80, 0), ...at(14, 80, 1), "#fdeac4", 2);
    line(...at(81, 86, 0), ...at(81, 86, 1), "#fdeac4", 3);
    line(...at(81, 89, 0), ...at(81, 89, 1), "#8c5c32", 2);
  }
  function ends() {
    // 手前の妻板
    poly([[14, 80], [22, 80], [46, 108], [72, 86], [81, 86], [56, 118], [58, 136], [28, 136], [34, 118]], END, 0.82, 0.42, 2);
    for (let r = 5; r < 16; r += 4) curve([[46 - r, 126 - r * 0.2], [46, 126 - r * 0.8], [46 + r, 126 - r * 0.2]], "#9c6a34");
    for (const [x, y] of [[40, 112], [52, 112]]) { ell(x, y, 2.6, 2.6, BRASS); put(x - 1, y - 1, "#ffffff"); }
    // 台座
    poly([[18, 136], [68, 136], [68, 146], [18, 146]], WOODD, 0.75, 0.4, 1.6);
    poly([at(68, 136, 0), at(68, 136, 1), at(68, 146, 1), at(68, 146, 0)], WOODD, 0.45, 0.25, 1);
  }
  function papers() {
    for (let k = 0; k < 6; k++) {
      const off = k * 2.6;
      const spine = [46, 108 - off], l = [20 + k * 1.2, 74 - off * 1.5], r = [67 - k * 1.2, 79 - off * 1.5];
      const lit = k === 5;
      poly([at(spine[0], spine[1], 0.04), at(l[0], l[1], 0.04), at(l[0], l[1], 0.86), at(spine[0], spine[1], 0.86)], PAPER, lit ? 0.72 : 0.5, lit ? 0.52 : 0.36, 0);
      poly([at(spine[0], spine[1], 0.04), at(r[0], r[1], 0.04), at(r[0], r[1], 0.86), at(spine[0], spine[1], 0.86)], PAPER, lit ? 0.98 : 0.8, lit ? 0.8 : 0.6, 0);
      path([at(l[0], l[1], 0.86), at(l[0], l[1], 0.04), at(spine[0], spine[1], 0.04), at(r[0], r[1], 0.04), at(r[0], r[1], 0.86)], "#8c806c");
      line(...at(l[0], l[1], 0.86), ...at(spine[0], spine[1], 0.86), "#b0a48c");
      line(...at(spine[0], spine[1], 0.86), ...at(r[0], r[1], 0.86), "#b0a48c");
    }
    line(...at(46, 95, 0.05), ...at(46, 95, 0.92), "#a09478", 2);
    for (const d of [0.16, 0.86]) { const [x, y] = at(46, 95, d); ell(x, y, 1.6, 1.3, "#4c3c2c"); }
  }

  function art(f, a) {
    part(back, { k: "back", sh: 0 });
    part(papers, { k: "papers", ol: "#5c4c3c", sh: 0 });
    part(ends, { k: "ends", sh: 3 });
    // 糸巻きと骨べら
    part(() => {
      tube(129, 122, 129, 140, 13, 13, THREAD);
      for (let y = 124; y < 140; y += 3) curve([[116, y], [129, y + 3], [142, y]], "#146884");
      ell(129, 143, 17, 6, WOODD); ell(129, 141, 17, 6, WOOD);
      tube(129, 130, 129, 139, 13, 13, THREAD);
      for (let y = 130; y < 140; y += 3) curve([[116, y], [129, y + 3], [142, y]], "#146884");
      ell(129, 119, 17, 6, WOOD); ell(129, 118, 5, 2, "#4c2c14");
    }, { k: "spool", sh: 3 });
    part(() => curve([[118, 130], [106, 140], [96, 136], [86, 146], [72, 150]], "#2498ac", 2), { k: "thread", ol: "#0c3c54", sh: 1 });
    part(() => {
      tube(84, 140, 112, 126, 3.6, 2, M("#b4a484 #dcccac #f4ecd4 #ffffff"));
    }, { k: "folder", sh: 2 });

    // 目打ち
    const down = smooth(pulse(f, 8, 18, 22, 32));
    const tap = f >= 18 && f < 23 ? (f % 2) : 0;
    const [px, py] = at(46, 95, 0.5);
    const tipY = Math.round(py - 17 + down * 18 + tap);
    part(() => {
      tube(px, tipY - 16, px, tipY - 2, 2.2, 1.2, STEEL);
      line(px, tipY - 2, px, tipY, "#d0d8e8");
      line(px - 1, tipY - 14, px - 1, tipY - 6, "#ffffff");
      rrect(px - 5, tipY - 22, 11, 7, 2, BRASS, 0.85, 0.35, 1);
      poly(spline([[px - 4, tipY - 22], [px - 6, tipY - 29], [px - 11, tipY - 38], [px - 9, tipY - 46], [px, tipY - 49], [px + 9, tipY - 46], [px + 11, tipY - 38], [px + 6, tipY - 29], [px + 4, tipY - 22], [px - 4, tipY - 22]], 6), HANDLE, 0.85, 0.3, 2);
      curve([[px - 6, tipY - 43], [px - 7, tipY - 37], [px - 4, tipY - 30]], "#ffc8a0", 2);
    }, { sh: 4 });
    if (down > 0.86) {
      const k = f - 17;
      part(() => {
        for (const [dx, dy] of [[-1, -0.3], [1, -0.45], [-0.8, -0.95], [0.85, -1]]) line(px + dx * (5 + k), tipY + dy * (5 + k), px + dx * (10 + k), tipY + dy * (10 + k), "#fff6b0", 2);
      }, { ol: "#c07c10", sh: 0 });
    }
    // 開いた穴
    if (f >= 24 && f < 44) ell(px, py + 1, 1.8, 1.4, "#3c2c1c");
    twinkle(f, 2, 48, 30, 62, 6, "#a3701c", "#fff4c0");
    twinkle(f, 30, 48, 132, 54, 5, "#a3701c", "#fff4c0");
    twinkle(f, 40, 48, 122, 116, 4, "#146884", "#c0f8f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bookbinder_awl_cradle_hi;
},
function(){
const bumper_boat_pool_hi = (() => {
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(W, W);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), layer = new Uint32Array(N);
  let buf = main, bx0 = W, by0 = W, bx1 = 0, by1 = 0;
  const hexes = {}, parts = {};

  function C(h) {
    if (typeof h === "number") return h;
    let v = hexes[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexes[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, l = (a >> 16) & 255;
    return (0xff000000 |
      (Math.round(l + (((b >> 16) & 255) - l) * t) << 16) |
      (Math.round(g + (((b >> 8) & 255) - g) * t) << 8) |
      Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    speck: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.12 + (hash(x, y) > 0.93 ? 0.13 : hash(x, y) < 0.06 ? -0.13 : 0),
    wood: (x, y) => { const w = y * 0.62 + noise(x * 0.045, y * 0.1) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => { const w = x * 0.62 + noise(x * 0.1, y * 0.045) * 7; return (w - Math.floor(w / 3) * 3 < 0.6 ? -0.13 : 0.02) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    linen: (x, y) => ((x % 3 === 0) !== (y % 3 === 0) ? -0.06 : 0.02) + (noise(x * 0.6, y * 0.09) - 0.5) * 0.08 + (noise(x * 0.09, y * 0.6) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.07, y * 0.95) - 0.5) * 0.13,
    fur: (x, y) => (noise((x + y * 0.5) * 0.85, (y - x * 0.3) * 0.22) - 0.5) * 0.34 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.1,
    bark: (x, y) => (noise((x - y) * 0.6, (x + y) * 0.13) - 0.5) * 0.3 + (hash(x, y) > 0.95 ? 0.2 : 0),
    gloss: (x, y) => (noise(x * 0.04 + y * 0.04, (x - y) * 0.02) > 0.66 ? 0.07 : 0)
  };
  // M(暗→明の色, 質感, 光沢)
  function M(list, tex, gl) {
    const s = list.split(" ").map(C), r = [];
    for (let i = 0; i < s.length - 1; i++) for (let k = 0; k < 3; k++) r.push(mix(s[i], s[i + 1], k / 3));
    r.push(s[s.length - 1]);
    return { r, tex: tex || TX.soft, gl: gl || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length - 1;
    const k = Math.round((t + m.tex(x, y)) * n + (BAYER[((y & 3) << 2) | (x & 3)] / 16 - 0.47) * 0.85);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > W - 3 || y > W - 3) return;
    buf[y * W + x] = C(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const flat = p => typeof p === "object" ? 0 : C(p);

  function ell(cx, cy, rx, ry, p, ang) {
    const f = flat(p), ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = ang ? Math.max(rx, ry) : 0;
    const ex = R || rx, ey = R || ry;
    for (let y = Math.floor(cy - ey); y <= Math.ceil(cy + ey); y++) {
      for (let x = Math.floor(cx - ex); x <= Math.ceil(cx + ex); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.3), v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.66 && nx + ny > 0.55) t += 0.13;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  // 太さが変わる丸棒
  function tube(x0, y0, x1, y1, r0, r1, p) {
    const f = flat(p), R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (f) { put(x, y, f); continue; }
        const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
        const l = Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz);
        let t = 0.12 + 0.8 * l;
        if (d > 0.62 && nx + ny > 0.5) t += 0.12;
        if (p.gl && l > 0.9) t += (l - 0.9) * 5 * p.gl;
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function inside(q, x, y) {
    let c = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i], b = q[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function bounds(q) {
    let a = W, b = W, c = 0, d = 0;
    for (const v of q) { a = Math.min(a, v[0]); b = Math.min(b, v[1]); c = Math.max(c, v[0]); d = Math.max(d, v[1]); }
    return [Math.floor(a), Math.floor(b), Math.ceil(c), Math.ceil(d)];
  }
  const mask = new Uint8Array(N);
  function raster(q, a, b, c, d) {
    for (let y = b; y <= d; y++) {
      mask.fill(0, y * W + a, y * W + c + 1);
      const yy = y + 0.01, xs = [];
      for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
        const u = q[i], v = q[j];
        if ((u[1] > yy) !== (v[1] > yy)) xs.push((v[0] - u[0]) * (yy - u[1]) / (v[1] - u[1]) + u[0]);
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(a, Math.ceil(xs[i] - 0.01)); x <= Math.min(c, Math.floor(xs[i + 1] - 0.01)); x++) mask[y * W + x] = 1;
      }
    }
  }
  // lo/hi: 左上・右下の明るさ、bev: 面取り幅
  function poly(q, p, hi, lo, bev) {
    const f = flat(p), box = bounds(q), e = bev === undefined ? 1.6 : bev;
    const a = Math.max(0, box[0]), b = Math.max(0, box[1]), c = Math.min(W - 1, box[2]), d = Math.min(W - 1, box[3]);
    const H = hi === undefined ? 0.74 : hi, L = lo === undefined ? 0.38 : lo;
    raster(q, a, b, c, d);
    const has = (x, y) => { x = Math.round(x); y = Math.round(y); return x >= a && x <= c && y >= b && y <= d && mask[y * W + x] === 1; };
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        if (!mask[y * W + x]) continue;
        if (f) { put(x, y, f); continue; }
        let t = H + (L - H) * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
        if (e) {
          if (!has(x - e * 0.6, y - e)) t += 0.22;
          else if (!has(x + e * 0.7, y + e)) t -= 0.2;
        }
        put(x, y, tone(p, t, x, y));
      }
    }
  }
  function rect(x, y, w, h, p, hi, lo, bev) {
    if (typeof p === "object") poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], p, hi, lo, bev);
    else for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, p);
  }
  function rrect(x, y, w, h, r, p, hi, lo, bev) {
    const q = [];
    const corner = (cx, cy, a) => { for (let i = 0; i <= 5; i++) { const t = a + i / 5 * Math.PI / 2; q.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } };
    corner(x + w - r, y + r, -Math.PI / 2); corner(x + w - r, y + h - r, 0); corner(x + r, y + h - r, Math.PI / 2); corner(x + r, y + r, Math.PI);
    poly(q, p, hi, lo, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const k = w || 1, n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = (k - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - o, y = Math.round(y0 + (y1 - y0) * i / n) - o;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, c);
    }
  }
  function spline(p, step) {
    const out = [], S = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < S; s++) {
        const t = s / S, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w) { path(spline(p, 8), c, w); }
  // なめらかな立体ひも
  function ribbon(p, r0, r1, m) {
    const s = spline(p, 5), n = s.length - 1;
    for (let i = 0; i < n; i++) tube(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = fn(x, y);
      if (t !== null) put(x, y, tone(m, t, x, y));
    }
  }
  const darken = c => (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;

  // 部品: 輪郭・落ち影を付けて重ねる。k=静止部品のキャッシュ名, wx/wy=列/行ごとのゆらぎ
  const store = new Int32Array(N), tint = new Uint32Array(N), cast = new Int32Array(N);
  function part(fn, o) {
    o = o || {};
    let e = o.k ? parts[o.k] : null;
    if (!e) {
      buf = layer; bx0 = by0 = W; bx1 = by1 = 0;
      fn();
      buf = main;
      let n = 0, m = 0;
      const dark = o.ol === 0 ? 0 : C(o.ol || "#2a1626"), lite = o.ol === 0 ? 0 : C(o.ol2 || o.ol || "#4a2838");
      const s = o.sh === undefined ? 2 : o.sh;
      if (bx1 >= bx0) {
        const xa = Math.max(1, bx0 - 1), xb = Math.min(W - 2, bx1 + 1 + s), ya = Math.max(1, by0 - 1), yb = Math.min(W - 2, by1 + 1 + s);
        for (let y = ya; y <= yb; y++) {
          for (let x = xa, i = y * W + xa; x <= xb; x++, i++) {
            if (layer[i]) { store[n] = i; tint[n++] = layer[i]; }
            else if (dark && (layer[i - 1] || layer[i - W])) { store[n] = i; tint[n++] = dark; }
            else if (dark && (layer[i + 1] || layer[i + W])) { store[n] = i; tint[n++] = lite; }
            else if (s && y > s && x > s && layer[i - s * W - s]) cast[m++] = i;
          }
        }
        for (let y = by0; y <= by1; y++) layer.fill(0, y * W + bx0, y * W + bx1 + 1);
      }
      if (o.k) e = parts[o.k] = { px: store.slice(0, n), col: tint.slice(0, n), sh: cast.slice(0, m) };
      else e = { px: store, col: tint, sh: cast, n, m };
    }
    const n = e.n === undefined ? e.px.length : e.n, m = e.m === undefined ? e.sh.length : e.m;
    const dx = Math.round(o.x || 0), dy = Math.round(o.y || 0);
    if (!dx && !dy && !o.wx && !o.wy) {
      for (let k = 0; k < m; k++) { const j = e.sh[k]; if (main[j]) main[j] = darken(main[j]); }
      for (let k = 0; k < n; k++) main[e.px[k]] = e.col[k];
      return;
    }
    const move = i => {
      const x = i % W, y = (i / W) | 0;
      const X = x + dx + (o.wy ? Math.round(o.wy(y)) : 0), Y = y + dy + (o.wx ? Math.round(o.wx(x)) : 0);
      return X < 1 || Y < 1 || X > W - 2 || Y > W - 2 ? -1 : Y * W + X;
    };
    for (let k = 0; k < m; k++) { const j = move(e.sh[k]); if (j >= 0 && main[j]) main[j] = darken(main[j]); }
    for (let k = 0; k < n; k++) { const j = move(e.px[k]); if (j >= 0) main[j] = e.col[k]; }
  }
  // 十字のきらめき
  function spark(x, y, r, edge, core) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) { const c = Math.abs(i) > r * 0.55 ? core || "#ffe680" : "#ffffff"; put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) for (const a of [-1, 1]) for (const b of [-1, 1]) put(x + a, y + b, "#ffffff");
      if (r > 5) for (const a of [-2, 2]) for (const b of [-2, 2]) put(x + a, y + b, core || "#ffe680");
    }, { ol: edge || "#b9832a", sh: 0 });
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a || 1), (d - t) / (d - c || 1))); }
  const smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
  function twinkle(f, at, per, x, y, r, edge, core) {
    const t = ((f - at) % per + per) % per;
    if (t < 9) spark(x, y, r * [0.3, 0.55, 0.8, 1, 1, 0.8, 0.6, 0.45, 0.25][t], edge, core);
  }

  const PERIOD = 48;
  const TILE = M("#7c88a8 #a4b0c8 #c8d2e4 #e8eef8 #ffffff", TX.speck, 0.6);
  const WATER = M("#0c4c8c #1470ac #2098c8 #40bcd8 #84e0e8 #d8fcfc", TX.soft);
  const TUBE = M("#8c4400 #c47400 #f0a800 #ffd018 #fff068 #fffcd0", TX.soft, 1);
  const HULL = M("#0c1860 #14309c #2054cc #3884ec #8cc4ff", TX.gloss, 1);
  const BLACK = M("#0c0a14 #1c1a28 #322f44 #56526c #8884a0", TX.soft, 0.8);
  const STEEL = M("#3c405a #6a708c #9aa2ba #d0d8e8 #ffffff", TX.brush, 1);
  const RED = M("#640c18 #a81c24 #e43830 #ff7c5c #ffc4b0", TX.soft, 1);

  function pool() {
    ell(82, 113, 73, 37, M("#4c5878 #6c7898 #8c98b4"));
    ell(82, 108, 73, 37, TILE);
    for (let k = 0; k < 24; k++) {
      const t = k / 24 * TAU;
      line(82 + Math.cos(t) * 65, 108 + Math.sin(t) * 31, 82 + Math.cos(t) * 73, 108 + Math.sin(t) * 37, "#8c98b4");
      if (k % 2) ell(82 + Math.cos(t + 0.13) * 69, 108 + Math.sin(t + 0.13) * 34, 3, 2, "#3c84d8");
    }
    ell(82, 108, 65, 31, "#0a386c");
    area(17, 77, 147, 139, WATER, (x, y) => {
      const u = (x - 82) / 64, v = (y - 110) / 29;
      if (u * u + v * v > 1 || ((x - 82) / 65) ** 2 + ((y - 108) / 31) ** 2 > 1) return null;
      return 0.34 + (y - 80) / 140 + (noise(x * 0.08, y * 0.22) - 0.5) * 0.28;
    });
  }
  function ripples(f, a, bob) {
    for (let n = 0; n < 3; n++) {
      const u = (f / 24 + n / 3) % 1, rx = 46 + u * 17, ry = rx * 0.45;
      for (let i = 0; i < 200; i++) {
        const t = i / 200 * TAU, x = 82 + Math.cos(t) * rx, y = 108 + Math.sin(t) * ry;
        if (((x - 82) / 63) ** 2 + ((y - 110) / 28) ** 2 < 1 && Math.sin(t * 7 + n * 2) > -0.35) {
          put(x, y, u < 0.4 ? "#d8fcfc" : u < 0.7 ? "#84e0e8" : "#40bcd8");
          if (u < 0.35) put(x, y + 1, "#84e0e8");
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const x = 28 + hash(i, 5) * 108, y = 90 + hash(6, i) * 40;
      if ((f + i * 5) % 24 < 9 && ((x - 82) / 60) ** 2 + ((y - 108) / 27) ** 2 < 1) { line(x, y, x + 3, y, "#d8fcfc"); put(x + 1, y - 1, "#ffffff"); }
    }
  }
  function drop(x, y, r) {
    part(() => {
      ell(x, y, r, r * 1.2, M("#40bcd8 #84e0e8 #d8fcfc #ffffff"));
      put(x - r * 0.3, y - r * 0.4, "#ffffff");
    }, { ol: "#14609c", sh: 0 });
  }

  function art(f, a) {
    const hop = Math.abs(Math.sin(a * 2));
    const bob = -Math.round(hop * 7) + 2;
    const turn = Math.sin(a), tx = Math.round(turn * 5);
    part(pool, { k: "pool", sh: 0 });
    ripples(f, a, bob);
    // ボートの影
    for (let y = 100; y <= 126; y++) for (let x = 34; x <= 130; x++) {
      const d = ((x - 82 - tx) / (44 - hop * 4)) ** 2 + ((y - 113) / (13 - hop * 2)) ** 2;
      if (d < 1) { const i = y * W + x; if (main[i]) main[i] = mix(main[i], "#062c5c", 0.45); }
    }
    const cx = 82 + tx, cy = 93 + bob;
    const squash = hop < 0.3 ? 1 : 0;
    // 旗ざおとモーター(奥)
    const mx = cx - Math.round(turn * 22);
    part(() => {
      tube(mx + 18, cy - 8, mx + 20, cy - 50, 1.6, 1.6, STEEL);
      ell(mx + 20, cy - 52, 3, 3, TUBE);
    }, { sh: 1 });
    part(() => {
      const q = [], r = [];
      for (let i = 0; i <= 10; i++) {
        const x = mx + 21 + i * 2, w = Math.sin(i * 0.65 - a * 4) * (i / 10) * 3.4;
        q.push([x, cy - 48 + w + i * 0.5]); r.unshift([x, cy - 32 + w - i * 0.3]);
      }
      poly(q.concat(r), RED, 0.82, 0.45, 1);
      ell(mx + 29, cy - 40 + Math.sin(4 * 0.65 - a * 4) * 1.4, 3.4, 3.4, "#fff068");
    }, { sh: 0 });
    // 浮き輪の奥側
    part(() => ell(82, 97, 56, 24 - squash, TUBE), { k: "rb" + squash, x: tx, y: bob - 2, sh: 0 });
    part(() => {
      ell(82, 93, 40, 15, M("#8c4400 #c47400 #e89c00"));
      ell(82, 94, 38, 13, HULL);
      ell(82, 97, 31, 9, M("#08103c #101c5c #1c2c78"));
    }, { k: "in", x: tx, y: bob - 2, sh: 0 });
    part(() => {
      // 座席とモーター覆い
      rrect(cx - 19 + tx, cy - 24, 34, 26, 9, HULL, 0.85, 0.35, 2);
      rrect(cx - 14 + tx, cy - 20, 24, 14, 6, RED, 0.82, 0.35, 2);
      line(cx - 2 + tx, cy - 18, cx - 2 + tx, cy - 9, "#a81c24");
      rrect(cx - 36 + tx * 0.5, cy - 11, 20, 17, 6, HULL, 0.9, 0.4, 2);
      for (let k = 0; k < 3; k++) line(cx - 32 + tx * 0.5, cy - 6 + k * 3, cx - 22 + tx * 0.5, cy - 6 + k * 3, "#0c1860");
    }, { sh: 3 });
    part(() => {
      const wx = cx + 18 + tx, wy = cy - 6, g = Math.sin(a * 2) * 0.7;
      tube(wx - 4, wy + 11, wx, wy, 2.6, 2.2, STEEL);
      for (let i = 0; i < 28; i++) { const t = i / 28 * TAU; ell(wx + Math.cos(t) * 11, wy + Math.sin(t) * 8, 2.2, 2.2, BLACK); }
      for (let k = 0; k < 3; k++) { const t = g + k * TAU / 3 - Math.PI / 2; line(wx, wy, wx + Math.cos(t) * 10, wy + Math.sin(t) * 7, "#9aa2ba", 2); }
      ell(wx, wy, 3, 2.6, RED);
    }, { sh: 2 });
    // 浮き輪の手前側
    part(() => {
      const n = 90;
      for (let i = 0; i <= n; i++) {
        const t = i / n * Math.PI, x = cx + Math.cos(t) * 47, y = cy + 2 + Math.sin(t) * (18 - squash);
        ell(x, y, 9.5, 9.5, TUBE);
      }
    }, { k: "ring" + squash, x: tx, y: bob - 2, sh: 3 });
    for (const t of [0.45, 1.25, 2.1, 2.8]) {
      const u = t + turn * 0.22, x = cx + Math.cos(u) * 48, y = cy + 2 + Math.sin(u) * 18;
      part(() => { ell(x, y, 3, 8, HULL, -Math.cos(u) * 0.5); }, { ol: "#4c2800", sh: 0 });
    }
    part(() => {
      for (let i = 0; i <= 30; i++) { const t = 0.75 + i / 30 * 1.7; put(cx + Math.cos(t) * 48, cy - 3 + Math.sin(t) * 17, "#fffcd0"); put(cx + Math.cos(t) * 48, cy - 2 + Math.sin(t) * 17, "#fffcd0"); }
    }, { ol: 0, sh: 0 });
    // 水しぶき
    const t = f % 12, splash = hop < 0.75;
    if (splash) {
      const s = t / 12;
      for (const d of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          const x = cx + d * (48 + k * 3 + s * (6 + k * 3)), y = 108 - Math.sin((s * 0.8 + 0.2) * Math.PI) * (12 + k * 6) + k * 3;
          drop(Math.max(10, Math.min(154, x)), y, 3.6 - k * 0.5 - s);
        }
        part(() => {
          for (let k = 0; k < 4; k++) tube(cx + d * (43 + k * 5), 117 - k, cx + d * (45 + k * 6), 111 - (3 - Math.abs(k - 1.5)) * 2.6 * (1 - s), 2.2, 0.6, "#e4fcff");
        }, { ol: "#2098c8", sh: 0 });
      }
    }
    // 後ろに残る泡
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 24) / 24, x = 52 - tx - u * 24 + (k % 2) * 6, y = 124 + (k % 3) * 3;
      if (u < 0.8) { ell(x, y, 2.6 - u * 2, 2 - u * 1.2, "#d8fcfc"); put(x - 1, y - 1, "#ffffff"); }
    }
    twinkle(f, 4, 24, cx - 32, cy + 16, 6, "#c47400", "#fffcd0");
    twinkle(f, 16, 24, cx + 10, cy - 24, 5, "#2054cc", "#d0e8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0); buf = main;
    art(f, f / PERIOD * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bumper_boat_pool_hi;
}
]);
