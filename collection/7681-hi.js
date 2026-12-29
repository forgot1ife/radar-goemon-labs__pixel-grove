window.pixelBatch("7681-hi",[
function(){
const burn_gel_dressing_hi = (() => {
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
  const GAUZE = M("#9aa6c4 #c2cce0 #e2e8f4 #f6f9ff #ffffff", TX.linen);
  const GEL = M("#1a6cae #2e96d0 #50bce6 #82daf4 #baf0fc #ecfeff", TX.soft, 1);
  const FILM = M("#5a7ca8 #84a6cc #b2cee8 #dceefc", TX.brush);
  const ICE = M("#8ccce8 #cceefc #ffffff", TX.soft);

  // 平面座標(u,v: 0..1)を画面座標へ
  const at = (u, v) => [22 + u * 98 + v * 2 + (1 - v) * 22, 44 + v * 90 - u * 4];
  const quad = (u0, v0, u1, v1, r) => {
    const q = [];
    const n = 8;
    for (let i = 0; i <= n; i++) q.push(at(u0 + (u1 - u0) * i / n, v0));
    for (let i = 0; i <= n; i++) q.push(at(u1, v0 + (v1 - v0) * i / n));
    for (let i = 0; i <= n; i++) q.push(at(u1 - (u1 - u0) * i / n, v1));
    for (let i = 0; i <= n; i++) q.push(at(u0, v1 - (v1 - v0) * i / n));
    return q;
  };

  function sheet() {
    poly(quad(0, 0, 1, 1).map(p => [p[0] + 2, p[1] + 6]), M("#5a6890 #8490b4 #aab4d0"), 0.6, 0.3, 0);
    poly(quad(0, 0, 1, 1), GAUZE, 0.8, 0.55, 2);
    for (let i = 1; i < 26; i++) curve([at(i / 26, 0.02), at(i / 26, 0.98)], "#ccd4e8");
    for (let i = 1; i < 22; i++) curve([at(0.02, i / 22), at(0.98, i / 22)], "#d8dff0");
    for (let i = 0; i < 56; i++) {
      const u = hash(i, 2), v = hash(5, i);
      const [x, y] = at(0.02 + u * 0.96, 0.02 + v * 0.96);
      put(x, y, "#8e9abc"); put(x + 1, y, "#ffffff");
    }
    for (let i = 0; i <= 30; i++) { const [x, y] = at(0.04 + i * 0.0306, 0.05); put(x, y, "#7884a8"); const [p, q] = at(0.04 + i * 0.0306, 0.95); put(p, q, "#7884a8"); }
    // ジェル本体
    const pad = [[0.17, 0.14], [0.5, 0.11], [0.83, 0.14], [0.87, 0.5], [0.83, 0.85], [0.5, 0.89], [0.17, 0.85], [0.13, 0.5], [0.17, 0.14]];
    const q = spline(pad.map(p => at(p[0], p[1])), 6);
    poly(q.map(p => [p[0] + 1, p[1] + 5]), M("#0e4c86 #16649e #2478b0"), 0.7, 0.3, 0);
    poly(q, GEL, 0.78, 0.34, 4);
    // ジェルの下のガーゼ目と気泡
    for (let i = 0; i < 70; i++) {
      const [x, y] = at(0.22 + hash(i, 8) * 0.56, 0.2 + hash(9, i) * 0.6);
      put(x, y, "#3ca6da"); put(x + 1, y + 1, "#a0e6f8");
    }
    for (const [u, v, r] of [[0.68, 0.34, 4], [0.32, 0.68, 3], [0.74, 0.7, 2.4], [0.58, 0.54, 1.8], [0.29, 0.38, 1.6]]) {
      const [x, y] = at(u, v);
      ell(x, y, r, r, "#1e86c2"); ell(x - 0.4, y - 0.4, r - 1, r - 1, "#8ce0f6"); put(x - r * 0.4, y - r * 0.5, "#ffffff");
    }
    curve([at(0.2, 0.5), at(0.2, 0.22), at(0.4, 0.17)], "#ffffff", 3);
    curve([at(0.22, 0.62), at(0.215, 0.56)], "#ffffff", 3);
    curve([at(0.6, 0.83), at(0.79, 0.79), at(0.82, 0.62)], "#d8fbff", 2);
  }
  function flake(x, y, r, big) {
    part(() => {
      if (!big) { ell(x, y, r, r, ICE); return; }
      for (let k = 0; k < 6; k++) {
        const t = k / 6 * TAU + 0.26, ex = x + Math.cos(t) * r * 2, ey = y + Math.sin(t) * r * 2;
        line(x, y, ex, ey, "#ffffff");
        put(ex + Math.cos(t + 1.2) * 2, ey + Math.sin(t + 1.2) * 2, "#e4fbff");
      }
      ell(x, y, 1.4, 1.4, "#ffffff");
    }, { ol: "#2c88c4", sh: 0 });
  }

  function art(f, a) {
    const wave = x => Math.sin(x * 0.055 - a) * 3.2;
    part(sheet, { k: "sheet", wx: wave, sh: 0 });
    // 流れる冷たい光の帯
    const band = (f / 48) * 190 - 30;
    for (let y = 40; y < 146; y++) for (let x = 20; x < 150; x++) {
      const d = x + y * 0.55 - 52 - band;
      if (d < -7 || d > 7) continue;
      const i = y * W + x, c = main[i];
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      if (c && g > 120 && b > 150 && r < 235) main[i] = mix(c, "#f4ffff", Math.abs(d) < 3 ? 0.55 : 0.28);
    }
    // めくれた保護フィルム
    const flap = Math.sin(a * 2) * 2;
    part(() => {
      const c = at(1, 1), p = at(0.7, 1), q = at(1, 0.68);
      const tip = [c[0] - 22 - flap, c[1] - 26 - flap];
      poly([[p[0], p[1] + wave(p[0])], [q[0], q[1] + wave(q[0])], tip], FILM, 0.92, 0.55, 1.6);
      line(p[0], p[1] + wave(p[0]), q[0], q[1] + wave(q[0]), "#6c88b4", 2);
      curve([[tip[0] + 2, tip[1] + 3], [tip[0] + 9, tip[1] + 8], [q[0] - 4, q[1] + wave(q[0]) + 1]], "#ffffff");
    }, { sh: 3 });
    for (let i = 0; i < 9; i++) {
      const u = ((f + i * 16 / 3) % 48) / 48;
      const x = [34, 62, 96, 128, 48, 112, 140, 78, 22][i] + Math.sin(u * 7 + i) * 4;
      const y = [66, 54, 50, 56, 96, 80, 98, 76, 112][i] - u * 34;
      const s = Math.sin(u * Math.PI);
      if (s < 0.3) continue;
      flake(x, y, (i % 3 === 0 ? 3.6 : 2.8) * s, i % 3 === 0);
    }
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = 46 + k * 34, y = 40 - u * 14;
      if (u > 0.1 && u < 0.85) part(() => curve([[x, y + 10], [x - 4, y + 4], [x + 3, y - 2], [x - 1, y - 8]], "#d8f8ff", u < 0.6 ? 3 : 2), { ol: "#4aa8dc", sh: 0 });
    }
    twinkle(f, 5, 48, 52, 66, 8, "#2c88c4", "#d0f8ff");
    twinkle(f, 24, 48, 112, 108, 6, "#2c88c4", "#d0f8ff");
    twinkle(f, 36, 48, 104, 62, 5, "#2c88c4", "#d0f8ff");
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
return burn_gel_dressing_hi;
},
function(){
const toy_wooden_toolbox_hi = (() => {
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
  const WOOD = M("#8a5a30 #b8844a #daac6c #f0ce94 #fdeac0", TX.wood);
  const WOODD = M("#4e2c18 #744424 #9a6232 #bc8448 #d8a86a", TX.wood);
  const END = M("#6e4220 #9a6434 #c0884c #dcac6e", TX.woodv);
  const RED = M("#640c18 #9c1822 #d8322c #f8604a #ffb29a", TX.soft, 1);
  const YEL = M("#8a4c00 #c07c00 #f0ac10 #ffd63c #fff49c", TX.brush, 1);
  const STEEL = M("#40445e #686e8a #969db6 #c8cfdf #ffffff", TX.brush, 1);
  const IRON = M("#2a2c40 #484b64 #6c708c #9aa0b8", TX.speck, 0.8);

  function hammer(dy) {
    part(() => {
      tube(46, 100, 38, 46, 6, 5.5, RED);
      for (let i = 0; i < 3; i++) line(36 + i * 1, 52 + i * 5, 46 + i * 1, 51 + i * 5, "#9c1822");
    }, { k: "hh", y: dy });
    part(() => {
      tube(21, 42, 55, 34, 11, 11, WOODD);
      ell(21, 42, 6, 11, END, -0.23); ell(55, 34, 6, 11, END, -0.23);
      ell(55, 34, 3, 7, "#c0884c", -0.23); ell(55, 34, 1.4, 3.4, "#8a5a30", -0.23);
      line(30, 33, 48, 29, "#e8bc80", 2);
    }, { k: "hd", y: dy });
  }
  function saw(dy) {
    part(() => {
      const q = [[66, 100], [78, 36], [84, 30], [102, 100]];
      poly(q, STEEL, 0.86, 0.5, 1.6);
      for (let i = 0; i < 13; i++) {
        const x = 85 + i * 1.42, y = 34 + i * 5.4;
        poly([[x - 1, y - 2], [x + 6, y + 3], [x, y + 4]], STEEL, 0.55, 0.4, 0);
      }
      curve([[75, 66], [80, 40], [83, 34]], "#ffffff", 2);
    }, { k: "sb", y: dy });
    part(() => {
      poly(spline([[70, 42], [66, 28], [72, 16], [86, 12], [97, 20], [93, 29], [96, 40], [86, 36], [80, 40], [70, 42]], 6), RED, 0.82, 0.3, 2.4);
      poly(spline([[74, 30], [75, 22], [84, 19], [89, 23], [84, 27], [80, 32], [74, 30]], 5), M("#3a0812 #54101c #701824"), 0.5, 0.5, 0);
      ell(75, 37, 2, 2, STEEL); ell(88, 33, 2, 2, STEEL);
    }, { k: "sh", y: dy });
  }
  function spanner(dy) {
    part(() => {
      tube(112, 102, 124, 52, 6.5, 6, YEL);
      line(111, 94, 121, 56, "#fff49c", 2);
      ell(116, 80, 1.8, 6, "#c07c00", 0.23);
    }, { k: "wh", y: dy });
    part(() => {
      area(108, 26, 146, 62, YEL, (x, y) => {
        const dx = x - 127, dy2 = y - 43, d = Math.hypot(dx, dy2);
        if (d > 15.3) return null;
        const u = dx * 0.24 - dy2 * 0.97, v = dx * 0.97 + dy2 * 0.24;
        if (u > 0 && Math.abs(v) < 6.2) return null;
        let t = 0.62 - (dx * 0.5 + dy2 * 0.75) / 34;
        if (d > 12.8) t += dx + dy2 < 0 ? 0.24 : -0.22;
        return t;
      });
    }, { k: "wj", y: dy });
  }
  function nail(x0, y0, x1, y1) {
    line(x0, y0, x1, y1, "#686e8a", 2); line(x0, y0 - 1, x1, y1 - 1, "#c8cfdf");
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    line(x0 - nx * 3, y0 - ny * 3, x0 + nx * 3, y0 + ny * 3, "#969db6", 2);
  }

  function art(f, a) {
    const hop = p => { const u = ((f + p) % 24) / 24; return u < 0.5 ? -Math.round(Math.sin(u * TAU) * 6) : u < 0.62 ? 1 : 0; };
    // 奥の板と内側
    part(() => {
      poly([[18, 80], [146, 80], [138, 108], [26, 108]], M("#3a2010 #583418 #744824 #8c5c30", TX.wood), 0.66, 0.3, 1.6);
      for (const x of [34, 60, 92, 122]) line(x, 84, x - 2, 106, "#3a2010");
    }, { k: "back" });
    part(() => { nail(32, 92, 48, 73); nail(130, 90, 138, 72); nail(52, 98, 60, 78); }, { k: "nails", ol: "#23162a", sh: 1 });
    saw(hop(8));
    hammer(hop(0));
    spanner(hop(16));
    // 持ち手の支柱と丸棒
    part(() => {
      poly([[14, 58], [20, 52], [26, 56], [30, 98], [14, 98]], END, 0.72, 0.4, 2);
      poly([[138, 56], [144, 52], [150, 58], [150, 98], [134, 98]], END, 0.6, 0.3, 2);
    }, { k: "posts" });
    part(() => {
      tube(14, 63, 150, 63, 4.6, 4.6, WOODD);
      for (const x of [21, 143]) { ell(x, 63, 4, 4, STEEL); line(x - 2, 65, x + 2, 61, "#40445e"); }
    }, { k: "rod", sh: 3 });
    part(() => {
      poly([[14, 96], [150, 96], [144, 140], [20, 140]], WOOD, 0.72, 0.44, 2);
      line(18, 118, 146, 118, "#8a5a30", 2); line(18, 120, 146, 120, "#fdeac0");
      for (const [x, y, r] of [[44, 108, 4], [116, 129, 3.4]]) { ell(x, y, r, r * 0.6, "#b8844a"); ell(x, y, r * 0.5, r * 0.3, "#8a5a30"); }
      for (const [x, y] of [[23, 103], [141, 103], [25, 132], [139, 132]]) { ell(x, y, 2.8, 2.8, IRON); line(x - 2, y - 1, x + 2, y + 1, "#20202e"); line(x - 1, y + 2, x + 1, y - 2, "#20202e"); }
      poly([[14, 96], [18, 92], [146, 92], [150, 96]], M("#c0904c #e8c488 #fdeac0"), 0.8, 0.6, 0);
    }, { k: "front", sh: 0 });
    part(() => {
      const q = [];
      for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5 - Math.PI / 2, r = i & 1 ? 5.5 : 11; q.push([82 + Math.cos(t) * r, 108 + Math.sin(t) * r]); }
      poly(q, RED, 0.75, 0.45, 1.4);
    }, { k: "star", ol: "#5a1018", sh: 2 });
    for (let k = 0; k < 3; k++) {
      const p = [0, 8, 16][k], u = (f + p) % 24;
      if (u >= 12 && u < 18) {
        const x = [38, 80, 126][k], y = [22, 10, 20][k], s = (u - 12) * 1.2;
        part(() => { line(x - 9 - s, y + 6, x - 14 - s, y + 2, "#ffe060", 2); line(x + 16 + s, y + 4, x + 21 + s, y, "#ffe060", 2); }, { ol: "#b0600c", sh: 0 });
      }
    }
    twinkle(f, 13, 24, 96, 42, 5);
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
return toy_wooden_toolbox_hi;
},
function(){
const bmx_quarter_ramp_hi = (() => {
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
  const SKIN = M("#6a4426 #9a6a3a #c4925a #e0b47e #f4d6a8", TX.wood);
  const BLUE = M("#0c1a54 #16328c #2454c4 #3e80ea #90c4ff", TX.speck, 0.8);
  const BLUED = M("#080f34 #0e1e5c #183484 #2650a8", TX.speck);
  const WHITE = M("#8a92b0 #b8c0d8 #e0e6f4 #ffffff", TX.soft, 0.8);
  const STEEL = M("#3c405a #6a708c #9aa2ba #d0d8e8 #ffffff", TX.brush, 1);
  const DECK = M("#20222e #363a4a #545a6c #787e92", TX.speck);

  // 滑走面の手前の縁: t=0 地面 → t=1 頂点
  const front = t => { const g = t * Math.PI / 2; return [40 + Math.sin(g) * 90, 138 - (1 - Math.cos(g)) * 92]; };
  const DX = -26, DY = -19;
  const surf = (t, d) => { const p = front(t); return [p[0] + DX * d, p[1] + DY * d]; };

  function ramp() {
    for (let i = 0; i < 40; i++) {
      const t0 = i / 40, t1 = (i + 1) / 40;
      poly([surf(t0, 0), surf(t1 + 0.012, 0), surf(t1 + 0.012, 1), surf(t0, 1)], SKIN, 0.86 - t0 * 0.46, 0.78 - t0 * 0.46, 0);
    }
    for (const d of [0.25, 0.5, 0.75]) path(Array.from({ length: 41 }, (_, i) => surf(i / 40, d)), "#9a6a3a");
    for (const t of [0.3, 0.62, 0.86]) {
      line(...surf(t, 0), ...surf(t, 1), "#6a4426");
      for (const d of [0.12, 0.38, 0.62, 0.88]) { const [x, y] = surf(t + 0.02, d); put(x, y, "#3c2414"); put(x, y - 1, "#f4d6a8"); }
    }
    path(Array.from({ length: 41 }, (_, i) => surf(i / 40, 1)), "#f4d6a8");
  }
  function side() {
    const q = [];
    for (let i = 0; i <= 30; i++) q.push(front(i / 30));
    q.push([149, 46], [149, 138]);
    poly(q, BLUE, 0.64, 0.34, 0);
  }
  function frame() {
    for (const [x, top] of [[82, 126], [108, 105], [130, 50]]) tube(x, top + 6, x, 136, 2.6, 2.6, WHITE);
    tube(66, 137, 108, 110, 2.2, 2.2, WHITE);
    tube(108, 136, 130, 80, 2.2, 2.2, WHITE);
    tube(130, 136, 148, 98, 2, 2, WHITE);
    tube(130, 92, 149, 92, 2, 2, WHITE);
    tube(40, 138, 149, 138, 3.4, 3.4, WHITE);
    tube(149, 48, 149, 138, 3.4, 3.4, WHITE);
    path(Array.from({ length: 41 }, (_, i) => { const p = front(i / 40); return [p[0] + 1, p[1] + 1]; }), "#ffffff", 3);
    path(Array.from({ length: 41 }, (_, i) => { const p = front(i / 40); return [p[0] + 1, p[1] + 4]; }), "#8a92b0");
    for (const x of [82, 108, 130]) ell(x, 136, 2, 2, STEEL);
  }

  function art(f, a) {
    part(() => {
      for (const [t, d] of [[1, 1], [0.6, 1]]) { const p = surf(t, d); tube(p[0], p[1], p[0], 122, 2.4, 2.4, BLUE); }
    }, { k: "rear" });
    part(ramp, { k: "ramp", sh: 0 });
    part(side, { k: "side", sh: 0 });
    part(frame, { k: "frame", sh: 2 });
    part(() => {
      poly([[130, 46], [149, 46], [123, 27], [104, 27]], DECK, 0.75, 0.5, 1.4);
      poly([[130, 46], [149, 46], [149, 52], [130, 52]], BLUE, 0.7, 0.45, 1);
    }, { k: "deck" });
    part(() => {
      tube(130, 46, 104, 27, 3.6, 3.6, STEEL);
      ell(130, 46, 3.6, 3.6, STEEL);
    }, { k: "coping", sh: 3 });
    part(() => {
      for (const [x, y] of [[149, 46], [123, 27]]) tube(x, y, x, y - 18, 1.8, 1.8, STEEL);
      tube(123, 9, 149, 28, 2.2, 2.2, STEEL);
      tube(123, 18, 149, 37, 1.4, 1.4, STEEL);
    }, { k: "rail" });
    // 目印の星
    part(() => {
      const q = [];
      for (let i = 0; i < 10; i++) { const g = i * Math.PI / 5 - Math.PI / 2, r = i & 1 ? 5 : 11; q.push([126 + Math.cos(g) * r, 112 + Math.sin(g) * r]); }
      poly(q, M("#c07800 #ffc41c #fff08c"), 0.8, 0.4, 1);
    }, { k: "star" });

    // 弧に沿って駆け上がる光
    [[0.3, 0], [0.62, 17], [0.82, 33], [0.46, 26]].forEach(([d, off], i) => {
      const u = ((f + off) % 48) / 48;
      const head = u * u * 0.7 + u * 0.6, tail = head - 0.3;
      const t0 = Math.max(0, tail), t1 = Math.min(1, head);
      if (t1 - t0 < 0.03) return;
      part(() => {
        let p = surf(t0, d);
        for (let k = 1; k <= 14; k++) {
          const s = k / 14, q = surf(t0 + (t1 - t0) * s, d);
          line(p[0], p[1], q[0], q[1], s > 0.55 ? "#ffffff" : "#a8e4ff", s > 0.7 ? 3 : s > 0.3 ? 2 : 1);
          p = q;
        }
      }, { ol: "#1c6ce0", sh: 0 });
      if (head < 1.02) spark(...surf(t1, d), 3 + i % 2, "#1c6ce0", "#c8f0ff");
    });
    const top = (f + 10) % 24;
    if (top < 8) spark(130, 46, 3 + top % 4, "#6a708c", "#e0f4ff");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      if (u < 0.7) { const x = 22 + k * 14 + u * 14, y = 84 - k * 17 - u * 18; part(() => line(x - 8, y + 8, x, y, "#ffffff", 2), { ol: "#3e80ea", sh: 0 }); }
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
return bmx_quarter_ramp_hi;
},
function(){
const linen_wrap_apron_dress_hi = (() => {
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
  const LINEN = M("#8a7056 #ac9272 #c9b190 #dfcbaa #efe0c2 #fbf2dc", TX.linen);
  const LINEND = M("#6c5444 #8c705a #aa9072 #c4ac8c #d8c2a0", TX.linen);
  const INNER = M("#5c4a54 #7a6468 #96808a #ac98a0", TX.linen);
  const WOOD = M("#5a3018 #844c24 #b07434 #d49c54 #f0c880", TX.wood, 0.6);
  const HOOK = M("#3c405a #6a708c #9aa2ba #d0d8e8 #ffffff", TX.brush, 1);

  function art(f, a) {
    part(() => {
      curve([[82, 22], [82, 16], [87, 12], [92, 15], [91, 20]], HOOK.r[6], 3);
      line(82, 22, 82, 30, HOOK.r[8], 3);
    }, { k: "hook" });
    part(() => ribbon([[46, 40], [64, 33], [82, 27], [100, 33], [118, 40]], 3.6, 3.6, WOOD), { k: "hanger" });
    // 内側のブラウス襟(背中側の抜き)
    part(() => poly([[62, 40], [82, 36], [102, 40], [98, 74], [66, 74]], INNER, 0.6, 0.3, 1.4), { k: "inner", sh: 0 });

    // 裾が波打つスカート
    const hemY = x => 140 + Math.sin(x * 0.13 - a * 2) * 3.2 + Math.sin(x * 0.11 - a * 2) * 1.4;
    const half = y => { const u = (y - 80) / 62; return 22 + u * u * 16 + u * 24; };
    part(() => {
      for (let x = 16; x <= 148; x++) {
        const bottom = Math.round(hemY(x));
        for (let y = 78; y <= bottom; y++) {
          const h = half(y) + Math.sin(y * 0.09 - a * 2) * (y - 78) / 34;
          const u = (x - 82) / h;
          if (u < -1 || u > 1) continue;
          const depth = Math.min(1, (y - 78) / 40);
          const fold = Math.sin(u * 10.5 + Math.sin(a * 2 - y * 0.03) * 0.6 * depth);
          let t = 0.62 - u * 0.17 + fold * 0.2 * depth - (Math.abs(u) > 0.93 ? 0.14 : 0);
          if (y < 87) t -= 0.14;
          let m = LINEN;
          if (y > bottom - 7) { t += 0.06; if (y === bottom - 7) t -= 0.3; if (y === bottom - 3 && (x & 3) < 2) t -= 0.28; }
          put(x, y, tone(m, t, x, y));
        }
      }
    }, { k: "skirt" + (f % 24), sh: 2 });
    // ポケット
    for (const s of [-1, 1]) {
      part(() => {
        const cx = 82 + s * 28;
        poly([[cx - 10, 100], [cx + 10, 100 + s], [cx + 9, 118], [cx + 4, 122], [cx - 4, 122], [cx - 9, 118]], LINEN, 0.82, 0.55, 1.6);
        line(cx - 9, 104, cx + 9, 104 + s, "#8a7056");
        for (let i = -8; i <= 8; i += 3) { put(cx + i, 117, "#8a7056"); put(cx + i, 102, "#fbf2dc"); }
      }, { k: "pk" + s, ol: "#6c5444", sh: 2 });
    }
    // 身頃と交差する肩ひも
    part(() => {
      poly([[60, 72], [104, 72], [105, 82], [59, 82]], LINEND, 0.8, 0.45, 1.6);
    }, { k: "waist" });
    part(() => {
      ribbon([[58, 36], [68, 48], [82, 60], [96, 74]], 4.6, 4.6, LINEND);
    }, { k: "s1", sh: 2 });
    part(() => {
      ribbon([[106, 36], [96, 48], [82, 60], [68, 74]], 4.6, 4.6, LINEN);
      curve([[104, 36], [94, 48], [80, 60], [66, 74]], "#8a7056");
    }, { k: "s2", sh: 2 });
    part(() => {
      for (const x of [58, 106]) { ell(x, 36, 4, 4, WOOD); put(x - 1, 36, "#5a3018"); put(x + 1, 36, "#5a3018"); }
      ell(82, 60, 3, 3, WOOD);
    }, { k: "btn", sh: 2 });

    // 大きなリボン結び
    const s1 = Math.round(Math.sin(a) * 3), s2 = Math.round(Math.sin(a - 1.2) * 3), lift = Math.round(Math.sin(a * 2) * 1.2);
    for (const [dir, sw, m] of [[-1, s1, LINEN], [1, s2, LINEND]]) {
      part(() => {
        ribbon([[82 + dir * 3, 80], [82 + dir * 10 + sw * 0.4, 96], [82 + dir * 14 + sw, 112], [82 + dir * 13 + sw * 1.6, 126]], 4, 6.6, m);
        curve([[82 + dir * 3, 80], [82 + dir * 10 + sw * 0.4, 96], [82 + dir * 14 + sw, 112], [82 + dir * 13 + sw * 1.6, 124]], m.r[3]);
        line(82 + dir * 9 + sw * 1.6, 128, 82 + dir * 18 + sw * 1.6, 130, m.r[2]);
      }, { k: "tail" + dir + "_" + sw, ol: "#4a3430", sh: 3 });
    }
    for (const dir of [-1, 1]) {
      part(() => {
        const q = spline([[82 + dir * 4, 77], [82 + dir * 17, 66 - lift], [82 + dir * 31, 66 - lift], [82 + dir * 33, 77], [82 + dir * 27, 87 + lift], [82 + dir * 14, 84], [82 + dir * 4, 80]], 6);
        poly(q, LINEN, dir < 0 ? 0.92 : 0.8, dir < 0 ? 0.55 : 0.4, 2);
        poly(spline([[82 + dir * 9, 77], [82 + dir * 20, 72 - lift], [82 + dir * 27, 76], [82 + dir * 19, 80], [82 + dir * 9, 79]], 5), LINEND, 0.4, 0.2, 0);
        curve([[82 + dir * 8, 82], [82 + dir * 18, 83], [82 + dir * 28, 82]], "#aa9072");
      }, { k: "bow" + dir + "_" + lift, ol: "#4a3430", sh: 3 });
    }
    part(() => {
      rrect(75, 71, 14, 15, 5, LINEN, 0.9, 0.45, 2);
      curve([[78, 73], [80, 78], [78, 84]], "#ac9272"); curve([[85, 73], [83, 79], [86, 84]], "#ac9272");
    }, { k: "knot", ol: "#4a3430", sh: 2 });
    twinkle(f, 6, 48, 40, 62, 5, "#b08858", "#fff0c0");
    twinkle(f, 30, 48, 126, 94, 4, "#b08858", "#fff0c0");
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
return linen_wrap_apron_dress_hi;
},
function(){
const cranberry_spiced_wassail_hi = (() => {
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
  const CREAM = M("#8a6a70 #b89a90 #dcc4ae #f2e2ca #fffaee", TX.speck, 1);
  const RED = M("#560a18 #8a1220 #c02430 #ea4a40 #ff9c84", TX.soft, 1);
  const WINE = M("#34040e #5c0816 #8a1022 #b81c30 #e04450", TX.gloss, 1);
  const APPLE = M("#a86a24 #d89c44 #f4cc74 #ffe8a8 #fff8dc", TX.speck);
  const SKIN = M("#6a0c18 #a41a24 #dc3430 #ff7454", TX.soft, 1);
  const CINN = M("#3c1608 #682c10 #98481c #c4702c #e4a050", TX.bark);
  const ANISE = M("#2c0e08 #56200e #863818 #b45c28", TX.speck, 0.6);
  const LEAF = M("#0c3a24 #166034 #289044 #52bc54 #98e070", TX.soft, 0.7);

  function steam(x, seed, f, a) {
    const u = ((f + seed) % 48) / 48;
    const rise = u * 20;
    const top = 26 - rise * 0.6, len = 42 * Math.sin(Math.min(1, u * 1.25 + 0.12) * Math.PI * 0.9);
    if (len < 8) return;
    const bottom = top + len;
    part(() => {
      let px = 0, py = 0;
      for (let i = 0; i <= 26; i++) {
        const s = i / 26, y = bottom - s * len;
        const nx = x + Math.sin(s * 7 - a * 2 + seed) * (3 + s * 4);
        const r = 0.8 + Math.sin(s * Math.PI) * 2.3;
        if (i) tube(px, py, nx, y, r, r, "#fbf7ff");
        px = nx; py = y;
      }
      const cx = px + 4 * Math.cos(a + seed), cy = py;
      for (let i = 0; i <= 14; i++) { const t = -Math.PI + i / 14 * 4.6; put(cx + Math.cos(t) * (4 - i * 0.2), cy + Math.sin(t) * (4 - i * 0.2), "#fbf7ff"); }
    }, { ol: "#a89cc4", sh: 0 });
  }
  function slice(x, y, ang) {
    part(() => {
      const q = [], c = Math.cos(ang), s = Math.sin(ang);
      for (let i = 0; i <= 16; i++) { const t = Math.PI + i / 16 * Math.PI, u = Math.cos(t) * 19, v = Math.sin(t) * 15; q.push([x + u * c - v * s, y + u * s + v * c]); }
      q.push([x + 19 * c - 4 * s, y + 19 * s + 4 * c], [x - 19 * c - 4 * s, y - 19 * s + 4 * c]);
      poly(q, APPLE, 0.85, 0.55, 1.4);
      curve(q.slice(1, 16), SKIN.r[6], 3);
      curve(q.slice(1, 16).map(p => [p[0] + 1, p[1] + 2]), "#fff8dc");
      for (const d of [-4, 4]) ell(x + d * c + 5 * s, y + d * s - 5 * c, 1.6, 2.4, "#5a2410", ang + d * 0.08);
      line(x + 0 * c + 9 * s, y - 9 * c, x, y - 1, "#d89c44");
    }, { ol: "#4a0a14", sh: 2 });
  }

  function art(f, a) {
    const bob = Math.round(Math.sin(a * 2) * 1.6);
    // 取っ手
    part(() => ribbon([[112, 70], [134, 68], [145, 84], [141, 103], [128, 114], [108, 118]], 7, 7, RED), { k: "handle" });
    part(() => {
      const body = spline([[26, 62], [27, 100], [34, 128], [48, 142], [72, 146], [96, 142], [110, 128], [117, 100], [118, 62]], 6);
      area(24, 58, 120, 148, CREAM, (x, y) => {
        if (!inside(body, x, y)) return null;
        const u = (x - 72) / 47;
        let t = 0.82 - u * u * 0.22 - u * 0.24 - Math.max(0, y - 122) / 90;
        if (Math.abs(u + 0.62) < 0.055 && y < 128) t += 0.3;
        if (u > 0.86 && y > 80) t += 0.14;
        return t;
      });
      // 赤い帯とヒイラギ模様
      const band = (y0, h) => { for (let x = 26; x <= 118; x++) { const u = (x - 72) / 47, sag = Math.round((1 - u * u) * 9); for (let j = 0; j < h; j++) if (inside(body, x, y0 + sag + j)) put(x, y0 + sag + j, tone(RED, 0.62 - u * 0.3, x, y0 + j)); } };
      band(78, 4); band(116, 4);
      for (const [x, y] of [[45, 103], [72, 108], [99, 102]]) {
        for (const d of [-1, 1]) {
          poly([[x + d * 2, y], [x + d * 6, y - 5], [x + d * 8, y - 2], [x + d * 13, y - 4], [x + d * 11, y + 1], [x + d * 13, y + 5], [x + d * 7, y + 3], [x + d * 4, y + 5]], LEAF, 0.7, 0.4, 1);
          line(x + d * 3, y + 1, x + d * 10, y, "#166034");
        }
        ell(x, y - 2, 2.6, 2.6, RED); ell(x - 2, y + 2, 2.4, 2.4, RED); ell(x + 2, y + 2, 2.4, 2.4, RED);
      }
    }, { k: "body", sh: 3 });
    part(() => {
      ell(72, 62, 47, 17, CREAM);
      ell(72, 62, 43, 14, M("#7a5c68 #a88c8c #d0b8a8"));
      ell(72, 65, 41, 12, WINE);
    }, { k: "rim", sh: 0 });
    // 液面のきらめき
    for (let i = 0; i < 30; i++) {
      const t = i / 30 * TAU, x = 72 + Math.cos(t) * 34, y = 65 + Math.sin(t) * 9;
      if (Math.sin(t * 3 - a * 2) > 0.45) { put(x, y, "#f4707c"); put(x + 1, y, "#f4707c"); }
    }
    part(() => {
      tube(96, 66, 120, 26, 5, 5, CINN);
      ell(120, 26, 5, 4, CINN, 0.55); ell(120, 26, 3, 2.2, "#3c1608", 0.55); ell(120, 26, 1.4, 1, "#c4702c", 0.55);
      line(94, 62, 116, 26, "#e4a050"); line(100, 66, 123, 29, "#3c1608");
      line(102, 52, 108, 56, "#e4a050", 2);
    }, { k: "cinn" });
    slice(54, 64 + bob, -0.22 + Math.sin(a) * 0.05);
    slice(90, 70 - bob, 0.3);
    part(() => {
      for (let k = 0; k < 8; k++) {
        const t = k * TAU / 8 + 0.3, ex = 70 + Math.cos(t) * 10, ey = 71 - bob * 0.5 + Math.sin(t) * 6;
        tube(70, 71 - bob * 0.5, ex, ey, 3.2, 0.6, ANISE);
        put((70 + ex) / 2, (71 - bob * 0.5 + ey) / 2, "#e8a860");
      }
      ell(70, 71 - bob * 0.5, 2, 1.6, "#e8a860");
    }, { sh: 1 });
    for (const [x, y, p] of [[37, 66, 0], [106, 66, 2], [46, 72, 4]]) {
      part(() => ell(x, y + Math.round(Math.sin(a * 2 + p)), 3.6, 3.2, SKIN), { ol: "#3a040c", sh: 1 });
    }
    // 手前の縁
    part(() => {
      for (let i = 0; i <= 80; i++) {
        const t = i / 80 * Math.PI, x = 72 + Math.cos(t) * 45, y = 63 + Math.sin(t) * 15.5;
        tube(x, y, x, y, 2.4, 2.4, CREAM.r[i > 55 ? 11 : i > 25 ? 9 : 7]);
      }
    }, { k: "lip", ol: "#6a4a58", sh: 1 });
    steam(48, 0, f, a); steam(70, 17, f, a); steam(88, 33, f, a);
    twinkle(f, 10, 48, 41, 96, 6, "#a8647c", "#fff0d8");
    twinkle(f, 33, 48, 138, 80, 4, "#8a1220", "#ffb8a0");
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
return cranberry_spiced_wassail_hi;
},
function(){
const filigree_hair_comb_hi = (() => {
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
  const SILVER = M("#3e4466 #666e94 #949cbc #c4cce0 #eef2fc #ffffff", TX.brush, 1);
  const SILD = M("#2a2e4c #4a5074 #70789c #9ca4c0", TX.brush, 0.8);
  const PEARL = M("#8a86ac #b4aecc #dcd6e8 #f4eef4 #fffdf8 #ffffff", TX.soft, 1);
  const GEM = M("#1a2a78 #2c4cc0 #4c84f0 #98c8ff #e8f8ff", TX.soft, 1);

  const top = x => 30 + Math.pow((x - 82) / 62, 2) * 40;
  const low = x => 92 + Math.pow((x - 82) / 62, 2) * 8;

  function wire(pts, r) {
    part(() => { ribbon(pts, r, r, SILVER); }, { ol: "#2c2e50", ol2: "#484c74", sh: 2 });
  }
  function scroll(cx, cy, r, start, dir, turns) {
    const q = [];
    const n = Math.round(turns * 14);
    for (let i = 0; i <= n; i++) {
      const s = i / n, t = start + dir * s * turns * TAU, rr = r * (1 - s * 0.68);
      q.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]);
    }
    for (let i = 1; i < q.length; i++) tube(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], 1.8, 1.8, SILVER);
    ell(q[n][0], q[n][1], 2.4, 2.4, SILVER);
  }
  function leaf(x, y, ang, len) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const p = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    poly(spline([p(0, 0), p(len * 0.35, -4.5), p(len * 0.75, -3), p(len, 0), p(len * 0.7, 3.5), p(len * 0.3, 4), p(0, 0)], 5), SILVER, 0.82, 0.4, 1.4);
    line(...p(2, 0), ...p(len * 0.8, 0), "#666e94");
  }

  function body() {
    // 櫛の歯
    for (let i = 0; i < 11; i++) {
      const x = 37 + i * 9, len = 138 - Math.pow((i - 5) / 5, 2) * 12;
      tube(x, low(x), x + (i - 5) * 0.35, len, 3, 1.2, i < 6 ? SILVER : SILD);
    }
  }
  function lattice() {
    for (let x = 30; x <= 134; x += 2) {
      for (let y = Math.ceil(top(x)) + 6; y < low(x) - 3; y++) {
        if (((x + y) % 14 === 0 || (x - y + 140) % 14 === 0)) { put(x, y, "#949cbc"); put(x + 1, y, "#c4cce0"); }
      }
    }
  }
  function frame() {
    const up = [], dn = [];
    for (let x = 18; x <= 146; x += 8) { up.push([x, top(x)]); dn.push([x, low(x)]); }
    ribbon(up, 3.6, 3.6, SILVER);
    ribbon(dn, 4.4, 4.4, SILVER);
    ribbon([[18, top(18)], [19, 88], [26, low(26) + 1]], 3.4, 4, SILVER);
    ribbon([[146, top(146)], [145, 88], [138, low(138) + 1]], 3.4, 4, SILD);
    for (let x = 30; x <= 134; x += 8) { ell(x, low(x), 1.6, 1.6, SILD); put(x - 1, low(x) - 1, "#ffffff"); }
  }
  function vines() {
    for (const d of [-1, 1]) {
      const m = x => 82 + d * (x - 82);
      const q = (pts) => { const s = spline(pts.map(p => [m(p[0]), p[1]]), 6); for (let i = 1; i < s.length; i++) tube(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], 2.1, 2.1, SILVER); };
      q([[82, 86], [70, 70], [56, 62], [44, 66], [34, 80], [24, 86]]);
      q([[78, 84], [66, 82], [58, 86]]);
      q([[56, 62], [56, 52], [66, 46]]);
      scroll(m(62), 74, 10, d < 0 ? -1.6 : -1.54, d, 1.5);
      scroll(m(40), 76, 9, d < 0 ? 0.4 : 2.74, -d, 1.4);
      scroll(m(66), 54, 8, d < 0 ? 1.9 : 1.24, -d, 1.4);
      scroll(m(28), 76, 6, d < 0 ? 1.2 : 1.94, d, 1.3);
      leaf(m(48), 64, d < 0 ? -2.5 : -0.64, 15);
      leaf(m(73), 76, d < 0 ? -2.0 : -1.14, 14);
      leaf(m(34), 84, d < 0 ? 2.7 : 0.44, 13);
    }
  }
  function pearl(x, y, r) {
    part(() => {
      for (let k = 0; k < 10; k++) { const t = k / 10 * TAU; ell(x + Math.cos(t) * (r + 0.6), y + Math.sin(t) * (r + 0.6), 2, 2, SILVER); }
    }, { k: "set" + x, ol: "#2c2e50", sh: 3 });
    part(() => {
      ell(x, y, r, r, PEARL);
      ell(x - r * 0.35, y - r * 0.4, r * 0.26, r * 0.2, "#ffffff");
      curve([[x - r * 0.3, y + r * 0.7], [x + r * 0.35, y + r * 0.6], [x + r * 0.72, y + r * 0.15]], "#f4dcec");
    }, { k: "pearl" + x, ol: "#5a547c", sh: 0 });
  }

  function art(f, a) {
    part(body, { k: "teeth", ol: "#2c2e50", sh: 2 });
    part(lattice, { k: "lat", ol: 0, sh: 0 });
    part(vines, { k: "vines", ol: "#2c2e50", ol2: "#484c74", sh: 3 });
    part(frame, { k: "frame", ol: "#2c2e50", sh: 3 });
    part(() => {
      ell(82, 72, 11, 13, SILVER);
      ell(82, 72, 7, 9, GEM);
      line(79, 67, 80, 66, "#ffffff", 2);
    }, { k: "gem", sh: 3 });
    pearl(34, top(34) - 1, 8);
    pearl(57, top(57) - 3, 9);
    pearl(82, top(82) - 4, 11);
    pearl(107, top(107) - 3, 9);
    pearl(130, top(130) - 1, 8);

    // 透かしを走る光
    const sweep = (f / 48) * 230 - 40;
    for (let y = 28; y < 142; y++) for (let x = 14; x < 152; x++) {
      const d = x + y * 0.5 - 30 - sweep;
      if (d < -5 || d > 5) continue;
      const i = y * W + x, c = main[i];
      if (c && (c & 255) > 90) main[i] = mix(c, "#ffffff", Math.abs(d) < 2 ? 0.7 : 0.34);
    }
    [34, 57, 82, 107, 130].forEach((x, i) => twinkle(f, i * 7, 48, x - 3, top(x) - [5, 8, 10, 8, 5][i], i === 2 ? 9 : 7, "#54609c", "#d8e4ff"));
    twinkle(f, 37, 48, 84, 68, 6, "#2c4cc0", "#b8e0ff");
    twinkle(f, 42, 48, 46, 130, 4, "#54609c", "#d8e4ff");
    twinkle(f, 20, 48, 120, 124, 4, "#54609c", "#d8e4ff");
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
return filigree_hair_comb_hi;
},
function(){
const terrazzo_stone_slab_hi = (() => {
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
  const BASE = M("#c4b294 #dccdb0 #eee2c8 #f8efda #fffaec", TX.speck);
  const SIDEL = M("#8a745c #a89076 #c2ac90 #d6c4a6", TX.speck);
  const SIDER = M("#685446 #826c5a #9a846e #b09a82", TX.speck);
  const CHIPS = [
    M("#7a2a18 #a84428 #d0663c #ee9064", TX.speck),
    M("#141c44 #243268 #384c90 #5a74b8", TX.speck),
    M("#8a5a10 #b8861c #e0ac34 #f8d068", TX.speck),
    M("#163c28 #2a6040 #44885a #6eb07a", TX.speck),
    M("#6c6674 #928c9a #b8b4be #dedbe2", TX.speck)
  ];
  // 天面: 左・上・右・下の頂点
  const L = [12, 78], T = [82, 38], R = [152, 78], B = [82, 118], H = 17;
  const at = (u, v) => [L[0] + (T[0] - L[0]) * u + (B[0] - L[0]) * v, L[1] + (T[1] - L[1]) * u + (B[1] - L[1]) * v];
  const down = (p, d) => [p[0], p[1] + d];

  function chip(u, v, r, m, seed, clip) {
    const n = 4 + Math.floor(hash(seed, 1) * 3), q = [], [cx, cy] = at(u, v);
    for (let i = 0; i < n; i++) {
      const t = i / n * TAU + hash(seed, i + 3) * 0.9, k = r * (0.55 + hash(i + 7, seed) * 0.75);
      q.push([cx + Math.cos(t) * k * 1.15, cy + Math.sin(t) * k * 0.72]);
    }
    const [a, b, c, d] = bounds(q);
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!inside(q, x, y) || !inside(clip, x, y)) continue;
      let t = 0.66 - (y - cy) / (r * 3.6) - (x - cx) / (r * 7);
      if (!inside(q, x - 1, y - 1)) t += 0.26; else if (!inside(q, x + 1, y + 1)) t -= 0.24;
      put(x, y, tone(m, t, x, y));
    }
  }
  function sideChips(o, e, seed, m0) {
    for (let i = 0; i < 24; i++) {
      const s = 0.04 + hash(i, seed) * 0.92, d = 3 + hash(seed, i) * (H - 6);
      const x = o[0] + (e[0] - o[0]) * s, y = o[1] + (e[1] - o[1]) * s + d, r = 1.4 + hash(i, i + seed) * 2.2;
      const m = CHIPS[(i + m0) % 5];
      poly([[x - r, y], [x - r * 0.2, y - r * 0.8], [x + r, y - r * 0.1], [x + r * 0.3, y + r * 0.9]], m.r[m0 ? 2 : 4]);
      put(x - r * 0.3, y - r * 0.3, m.r[m0 ? 4 : 7]);
    }
  }
  function slab() {
    poly([L, B, down(B, H), down(L, H)], SIDEL, 0.7, 0.48, 1);
    sideChips(L, B, 3, 0);
    poly([B, R, down(R, H), down(B, H)], SIDER, 0.62, 0.36, 1);
    sideChips(B, R, 13, 1);
    const face = [L, T, R, B];
    poly(face, BASE, 0.82, 0.6, 0);
    let seed = 1;
    for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 5; gx++, seed++) {
      const u = (gx + 0.22 + hash(seed, 9) * 0.56) / 5, v = (gy + 0.22 + hash(9, seed) * 0.56) / 5;
      chip(u, v, 5.4 + hash(seed, 17) * 4.2, CHIPS[(gx * 2 + gy * 3 + (seed % 3)) % 5], seed, face);
    }
    for (let i = 0; i < 62; i++) {
      const u = 0.03 + hash(i, 31) * 0.94, v = 0.03 + hash(33, i) * 0.94;
      chip(u, v, 1.4 + hash(i, i) * 1.6, CHIPS[i % 5], i + 90, face);
    }
    line(L[0], L[1], T[0], T[1], "#ffffff"); line(T[0], T[1], R[0], R[1], "#fff6e0");
    line(L[0] + 1, L[1], B[0], B[1], "#fffaec", 2); line(B[0], B[1], R[0] - 1, R[1], "#eee2c8", 2);
    line(B[0], B[1] + 2, B[0], B[1] + H - 1, "#dccdb0");
  }

  function art(f, a) {
    part(slab, { k: "slab", ol: "#3c2a2c", ol2: "#6a5248", sh: 0 });
    // 磨き面を走る斜めの光沢
    const face = [L, T, R, B];
    const pos = (f / 48) * 236 - 44;
    for (let y = 39; y <= 117; y++) for (let x = 13; x <= 151; x++) {
      if (Math.abs(x - 82) / 69 + Math.abs(y - 78) / 39.5 > 1) continue;
      const d = x + y * 0.9 - 70 - pos;
      let k = 0;
      if (Math.abs(d) < 9) k = Math.abs(d) < 4 ? 0.62 : 0.36;
      else if (d > 14 && d < 19) k = 0.42;
      if (!k) continue;
      const i = y * W + x;
      if (main[i]) main[i] = mix(main[i], "#ffffff", k);
    }
    twinkle(f, 12, 48, 64, 58, 9, "#b08a4c", "#fff2b8");
    twinkle(f, 24, 48, 108, 82, 7, "#b08a4c", "#fff2b8");
    twinkle(f, 34, 48, 136, 70, 5, "#b08a4c", "#fff2b8");
    twinkle(f, 2, 48, 40, 82, 6, "#b08a4c", "#fff2b8");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, x = [34, 128, 92][k], y = [52, 46, 26][k] - u * 6, r = Math.round(Math.sin(u * Math.PI) * 4);
      if (r > 1) spark(x, y, r, "#b08a4c", "#fff2b8");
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
return terrazzo_stone_slab_hi;
},
function(){
const sanshin_okinawa_lute_hi = (() => {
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
  const EBONY = M("#08050c #170d16 #2c1a24 #4a2e36 #7a5658", TX.woodv, 1);
  const SKIN = M("#8a7248 #b09866 #d0bc8a #e8d8aa #f8edc8", TX.speck);
  const BROCADE = M("#4a0610 #7c0c1a #b4182a #dc3a38 #ff7a5c", TX.linen);
  const GOLD = M("#6c4408 #a8740c #e0ac24 #ffd858 #fff4b0", TX.brush, 1);
  const IVORY = M("#9a8668 #c8b690 #eee0bc #fffaea", TX.soft, 1);
  // 胴の中心と棹の向き
  const BX = 56, BY = 106;
  const K = 0.89;
  const ux = 0.72, uy = -0.694;
  const at = (s, t) => [BX + ux * s - uy * t, BY + uy * s + ux * t];
  const sq = (cx, cy, r) => {
    const q = [];
    for (let i = 0; i < 48; i++) {
      const g = i / 48 * TAU, c = Math.cos(g), s = Math.sin(g);
      const u = Math.sign(c) * Math.pow(Math.abs(c), 0.62) * r * K, v = Math.sign(s) * Math.pow(Math.abs(s), 0.62) * r * K * 1.03;
      q.push([cx + ux * u - uy * v, cy + uy * u + ux * v]);
    }
    return q;
  };

  function body() {
    poly(sq(BX + 6, BY + 6, 37), M("#2a040c #4c0812 #70101c"), 0.7, 0.3, 0);
    poly(sq(BX, BY, 37), BROCADE, 0.7, 0.36, 2);
    for (let i = 0; i < 48; i += 3) {
      const [x, y] = sq(BX, BY, 33)[i];
      ell(x, y, 2.4, 2.4, GOLD); put(x, y, "#7c0c1a");
      const [p, q] = sq(BX, BY, 33)[(i + 1) % 48];
      put((x + p) / 2 + 1, (y + q) / 2 + 1, "#ffd858");
    }
    poly(sq(BX, BY, 29.5), EBONY, 0.7, 0.3, 1.6);
    const face = sq(BX, BY, 26);
    const [a, b, c, d] = bounds(face);
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
      if (!inside(face, x, y)) continue;
      const dx = x - BX, dy = y - BY;
      const u = dx * ux + dy * uy, v = -dx * uy + dy * ux;
      // 蛇皮のうろこ
      const row = Math.floor(v / 4.2), cu = u / 5.4 + (row & 1) * 0.5;
      const fu = cu - Math.floor(cu) - 0.5, fv = v / 4.2 - row - 0.5;
      const edge = Math.abs(fu) * 1.25 + Math.abs(fv);
      const blot = noise(u * 0.085 + 4, v * 0.11 + 9);
      const spine = Math.abs(v + Math.sin(u * 0.19) * 4) < 8;
      let t = 0.8 - (dx + dy) / 110 + (hash(Math.floor(cu), row) - 0.5) * 0.16;
      if (edge > 0.66) t -= 0.36;
      if (blot > 0.56) t -= (blot - 0.56) * 1.7;
      if (spine && blot > 0.42) t -= 0.14;
      if (!inside(face, x - 1.4, y - 1.6)) t -= 0.26;
      put(x, y, tone(SKIN, t, x, y));
    }
  }
  function neck() {
    const n = [at(20, -5.6), at(88, -4.6), at(88, 4.6), at(20, 5.6)];
    poly(n, EBONY, 0.62, 0.3, 1.4);
    line(...at(28, -3), ...at(86, -2.4), "#7a5658");
    // 天(糸蔵)
    const head = spline([at(86, -5), at(96, -6), at(108, -8), at(119, -16), at(121, -9), at(113, 0), at(100, 7), at(86, 5)], 6);
    poly(head, EBONY, 0.75, 0.32, 1.8);
    curve([at(92, -3), at(106, -5), at(117, -12)], "#7a5658");
    line(...at(90, 0), ...at(102, 0), "#000000", 3);
  }
  function peg(s, side) {
    const p = at(s, side * 5), q = at(s + 1, side * 18), k = at(s + 1.4, side * 22);
    tube(p[0], p[1], q[0], q[1], 2.2, 2.8, EBONY);
    tube(q[0], q[1], k[0], k[1], 3.8, 4.4, EBONY);
    ell(q[0], q[1], 3.4, 3.4, GOLD);
    ell(k[0], k[1], 2.2, 2.2, IVORY);
  }
  function note(x, y, m, o) {
    part(() => {
      ell(x, y, 4, 3.2, m, -0.45);
      line(x + 3, y - 1, x + 3, y - 14, m.r[6], 2);
      curve([[x + 4, y - 14], [x + 9, y - 10], [x + 8, y - 5]], m.r[9], 2);
    }, { ol: o, sh: 0 });
  }

  function art(f, a) {
    part(body, { k: "body", ol: "#1c0810", sh: 0 });
    part(neck, { k: "neck", ol: "#08040a", ol2: "#3c2430", sh: 3 });
    part(() => { peg(96, 1); peg(92, -1); peg(105, -1); }, { k: "pegs", ol: "#08040a", sh: 2 });
    part(() => {
      const c = at(16, 0);
      poly([at(14, -10), at(19, -8), at(19, 8), at(14, 10)], IVORY, 0.85, 0.45, 1);
      put(c[0], c[1], "#6c4408");
      poly([at(84, -5), at(87, -5), at(87, 5), at(84, 5)], IVORY, 0.85, 0.5, 0);
      poly([at(-30, -8), at(-22, -10), at(-22, 10), at(-30, 8)], BROCADE, 0.8, 0.4, 1.4);
    }, { k: "bridge", sh: 2 });

    // 三本の弦が順に弾かれる
    const plucks = [2, 18, 34];
    [-5, 0, 5].forEach((off, i) => {
      const t = (f - plucks[i] + 48) % 48;
      const amp = t < 20 ? 3.4 * Math.pow(1 - t / 20, 1.3) : 0;
      const sway = amp * Math.cos(t * 2.4);
      let prev = at(-26, off);
      for (let k = 1; k <= 24; k++) {
        const s = k / 24, bend = Math.sin(s * Math.PI) * sway;
        const p = at(-26 + s * 112, off * (1 - s * 0.4) + bend);
        line(prev[0] + 1, prev[1] + 1, p[0] + 1, p[1] + 1, "#5c4432");
        line(prev[0], prev[1], p[0], p[1], amp > 0.6 ? "#fff6b8" : "#f4f0e4");
        if (amp > 1.6) {
          const g = at(-26 + s * 112, off * (1 - s * 0.4) - bend);
          if (k % 2) put(g[0], g[1], "#ffdc70");
        }
        prev = p;
      }
    });
    // 撥(爪)
    const hit = Math.min(...plucks.map(p => (f - p + 48) % 48));
    const k = hit < 3 ? 4 - hit : 0, pi = at(26 - k, 16 - k * 3);
    part(() => {
      poly(spline([[pi[0] - 7, pi[1] + 3], [pi[0] - 1, pi[1] - 6], [pi[0] + 6, pi[1] - 4], [pi[0] + 9, pi[1] + 8], [pi[0] + 3, pi[1] + 14], [pi[0] - 7, pi[1] + 3]], 6), M("#3c1c10 #6c3418 #a45c28 #d89448 #f8c878", TX.soft, 1), 0.85, 0.35, 2);
    }, { sh: 3 });
    const NM = [M("#0c5c34 #1c9850 #44d070 #b4f8a0"), M("#8c0c28 #d42438 #ff6454 #ffc0a8"), M("#10307c #1c5cc8 #38a0f4 #b4e8ff")];
    const NO = ["#06301c", "#4c0414", "#081844"];
    plucks.forEach((p, i) => {
      const t = (f - p + 48) % 48;
      if (t >= 24) return;
      const x = [22, 38, 126][i] + Math.round(Math.sin(t * 0.35) * 3), y = [68, 42, 104][i] - t * 0.9;
      note(x, Math.round(y), NM[i], NO[i]);
    });
    twinkle(f, 3, 48, at(52, 0)[0], at(52, 0)[1], 7, "#b0801c", "#fff0a0");
    twinkle(f, 19, 48, at(62, 0)[0], at(62, 0)[1], 6, "#b0801c", "#fff0a0");
    twinkle(f, 35, 48, at(42, 0)[0], at(42, 0)[1], 6, "#b0801c", "#fff0a0");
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
return sanshin_okinawa_lute_hi;
},
function(){
const bridge_love_lock_fence_hi = (() => {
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
  const IRON = M("#06221c #0e3c30 #1a5c46 #2e805e #5cac80 #a8e0b0", TX.speck, 0.8);
  const STONE = M("#54505c #74707c #96929c #b8b4bc #d8d4d8", TX.speck);
  const SHK = M("#3c405a #6a708c #9aa2ba #d0d8e8 #ffffff", TX.brush, 1);
  const LOCK = [
    M("#5c0818 #9c1024 #d42c34 #f85c4c #ffb09a", TX.brush, 1),
    M("#6c4000 #a86c04 #e0a414 #ffd040 #fff4a8", TX.brush, 1),
    M("#0c2468 #1644a8 #2c70d8 #54a4f8 #b4e0ff", TX.brush, 1),
    M("#8c1858 #c43480 #ee60a4 #ff98c4 #ffd4e8", TX.brush, 1)
  ];

  function fence() {
    // 斜め格子
    for (let x = -60; x < 190; x += 22) {
      for (const d of [1, -1]) {
        const x0 = x, x1 = x + d * 70;
        const clip = (xa, ya, xb, yb) => {
          for (let i = 0; i <= 70; i++) {
            const px = xa + (xb - xa) * i / 70, py = ya + (yb - ya) * i / 70;
            if (px > 20 && px < 144) { put(px, py, "#2e805e"); put(px + 1, py, "#1a5c46"); put(px + 2, py, "#0e3c30"); put(px, py - 1, "#5cac80"); }
          }
        };
        clip(x0, 52, x1, 124);
      }
    }
  }
  function rails() {
    for (const y of [50, 124]) {
      tube(16, y, 148, y, 4.4, 4.4, IRON);
      line(18, y - 2, 146, y - 2, "#a8e0b0");
    }
    tube(16, 34, 148, 34, 5.4, 5.4, IRON);
    line(18, 31, 146, 31, "#a8e0b0");
    for (let x = 36; x <= 128; x += 23) { tube(x, 38, x, 48, 2.4, 2.4, IRON); ell(x, 43, 3.6, 3, IRON); }
    for (const x of [18, 146]) {
      tube(x, 30, x, 134, 6, 6, IRON);
      for (const y of [50, 124]) { rect(x - 7, y - 5, 15, 10, IRON, 0.75, 0.35); put(x - 3, y, "#a8e0b0"); put(x + 3, y, "#06221c"); }
      ell(x, 25, 8, 7, IRON); ell(x, 16, 3, 4, IRON);
    }
  }
  function lock(cx, cy, s, c, heart, tilt, key) {
    const w = 8 * s, h = 7 * s, sx = Math.round(tilt);
    part(() => {
      const q = [];
      for (let i = 0; i <= 12; i++) { const t = Math.PI + i / 12 * Math.PI; q.push([cx + Math.cos(t) * w * 0.62 + sx * 0.4, cy + Math.sin(t) * h * 0.9]); }
      q.unshift([cx - w * 0.62, cy + h * 0.7]); q.push([cx + w * 0.62, cy + h * 0.7]);
      for (let i = 1; i < q.length; i++) tube(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], 1.7 * s, 1.7 * s, SHK);
    }, { k: "a" + key + "_" + sx, sh: 2 });
    part(() => {
      const m = LOCK[c], x = cx + sx;
      if (heart) {
        const p = [];
        for (let i = 0; i < 40; i++) {
          const t = i / 40 * TAU, hx = Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15;
          p.push([x + hx * w * 1.18, cy + h * 1.35 + hy * h * 1.15]);
        }
        poly(p, m, 0.82, 0.34, 2);
      } else {
        rrect(x - w, cy + h * 0.45, w * 2 + 1, h * 2, 3 * s, m, 0.82, 0.34, 2);
        line(x - w + 2, cy + h * 0.45 + h * 1.5, x + w - 2, cy + h * 0.45 + h * 1.5, m.r[2]);
      }
      ell(x, cy + h * 1.25, 2 * s, 2 * s, "#1c1020");
      line(x, cy + h * 1.3, x, cy + h * 1.85, "#1c1020", Math.round(2 * s));
      put(x - w * 0.6, cy + h * 0.9, "#ffffff"); put(x - w * 0.6 + 1, cy + h * 0.9, "#ffffff"); put(x - w * 0.6, cy + h * 0.9 + 1, "#ffffff");
    }, { k: "b" + key + "_" + sx, sh: 3 });
  }

  const LOCKS = [
    [38, 52, 1.15, 0, 0, 0], [64, 52, 0.95, 1, 1, 1], [88, 53, 1.2, 2, 0, 0], [114, 52, 1, 3, 1, 1], [132, 56, 0.8, 1, 0, 0],
    [30, 74, 0.85, 2, 1, 0], [52, 72, 1.1, 3, 0, 1], [76, 78, 1, 1, 0, 0], [101, 74, 1.1, 0, 1, 1], [126, 78, 1.05, 2, 0, 0],
    [40, 94, 1.05, 1, 0, 1], [64, 98, 1.2, 0, 1, 0], [89, 94, 0.9, 3, 0, 0], [113, 98, 1.15, 1, 1, 1], [134, 100, 0.75, 0, 0, 0],
    [29, 112, 0.7, 3, 0, 0], [50, 116, 0.8, 2, 0, 0], [88, 115, 0.9, 2, 1, 1], [128, 118, 0.75, 3, 1, 0]
  ];

  function art(f, a) {
    part(() => {
      poly([[10, 132], [154, 132], [154, 140], [10, 140]], STONE, 0.85, 0.6, 1);
      poly([[10, 140], [154, 140], [150, 150], [14, 150]], STONE, 0.45, 0.25, 1);
      for (let x = 34; x < 150; x += 30) { line(x, 133, x, 139, "#54505c"); line(x + 14, 141, x + 14, 149, "#35323e"); }
    }, { k: "stone" });
    part(fence, { k: "fence", ol: "#05160f", sh: 0 });
    part(rails, { k: "rails", ol: "#05160f", sh: 3 });
    LOCKS.forEach(([x, y, s, c, heart, swing], i) => {
      lock(x, y, s, c, heart, swing ? Math.sin(a * 2 + i * 1.3) * 2.4 : 0, i);
    });
    [[1, 0], [7, 6], [11, 12], [3, 18], [13, 24], [8, 30], [5, 36], [17, 42]].forEach(([i, t]) => {
      const [x, y, s] = LOCKS[i];
      twinkle(f, t, 48, x - 4 * s, y + 9 * s, 7, "#8a5a14", "#fff2a0");
    });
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
return bridge_love_lock_fence_hi;
},
function(){
const cobble_gutter_stream_hi = (() => {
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
  const STONE = [
    M("#3e3c50 #5c5a6e #7e7c8e #a2a0ac #c6c4ca #e4e2e2", TX.speck),
    M("#3a404e #56606c #76828c #98a4aa #bcc6c8 #dce4e0", TX.speck),
    M("#4a3e4a #685a62 #8a7a7c #aa9c96 #cabeb2 #e8ded0", TX.speck)
  ];
  const CURB = M("#4e4a54 #6e6870 #908a8e #b2acaa #d4cec6", TX.speck);
  const BED = M("#241c24 #3a2e30 #524240 #6a5850", TX.speck);
  const SOIL = M("#2a1810 #44281a #5e3a22 #7a502e", TX.speck);
  const WATER = M("#0e4672 #16689a #2690bc #48b8d8 #8ce0ee", TX.soft, 0.8);
  const MOSS = M("#1c3c14 #346018 #548a20 #80b42c #b8dc58", TX.speck);
  const LEAF = M("#14480c #267414 #44a41c #78cc30 #c4f060", TX.soft, 1);

  // 溝の中心線と幅(奥→手前)
  const cx = y => 94 - (y - 28) * 0.2 + Math.sin(y * 0.045) * 6;
  const hw = y => 10 + (y - 28) * 0.085;

  function base() {
    poly([[24, 28], [140, 28], [154, 134], [10, 134]], BED, 0.6, 0.35, 0);
    poly([[10, 134], [154, 134], [152, 148], [12, 148]], SOIL, 0.6, 0.25, 1);
    for (let i = 0; i < 26; i++) { const x = 16 + hash(i, 4) * 130, y = 138 + hash(5, i) * 7; ell(x, y, 1.6 + hash(i, i) * 2, 1.4, STONE[i % 3]); }
  }
  function cobbles() {
    let row = 0;
    for (let y = 32; y < 134; row++) {
      const rh = 6 + (y - 28) * 0.045;
      const left = 24 - (y - 28) * 0.132, right = cx(y + rh / 2) - hw(y) - 8;
      let x = left + (row & 1 ? 2 : 0), k = 0;
      while (x < right - 6) {
        let w = rh * (1.8 + hash(row, k) * 0.9);
        if (right - (x + w) < rh * 1.4) w = right - x;
        const mx = x + w / 2, my = y + rh * 0.62, seed = row * 7 + k;
        const q = [];
        for (let i = 0; i < 20; i++) {
          const t = i / 20 * TAU, c = Math.cos(t), s = Math.sin(t), j = 0.9 + hash(seed, i) * 0.14;
          q.push([mx + Math.sign(c) * Math.pow(Math.abs(c), 0.66) * (w / 2 - 0.6) * j, my + Math.sign(s) * Math.pow(Math.abs(s), 0.7) * rh * 0.68 * j]);
        }
        const [bx, by, ex, ey] = bounds(q);
        const m = STONE[Math.floor(hash(k + 3, row) * 3)];
        for (let py = by; py <= ey + 1; py++) for (let px = bx; px <= ex + 1; px++) {
          const u = (px - mx) / (w / 2), v = (py - my) / (rh * 0.68);
          if (inside(q, px, py)) {
            let t = 0.76 - u * 0.2 - v * 0.3 - (u * u + v * v) * 0.12;
            if (!inside(q, px - 1, py - 2)) t += 0.18;
            if (!inside(q, px + 1, py + 2)) t -= 0.24;
            put(px, py, tone(m, t, px, py));
          } else if (inside(q, px - 1, py - 2)) put(px, py, "#1e1820");
        }
        x += w + 1; k++;
      }
      y += rh * 1.36;
    }
  }
  function curbs() {
    let y = 28;
    for (let i = 0; y < 132; i++) {
      const y1 = Math.min(134, y + 14 + i * 4);
      const l = t => cx(t) + hw(t) + 2, r = t => 140 + (t - 28) * 0.132;
      poly([[l(y), y], [r(y), y], [r(y1), y1 - 1], [l(y1), y1 - 1]], CURB, 0.82, 0.55, 2);
      poly([[l(y), y], [l(y) + 5, y], [l(y1) + 6, y1 - 1], [l(y1), y1 - 1]], CURB, 0.5, 0.35, 1);
      for (let k = 0; k < 6; k++) { const px = l(y) + 10 + hash(i, k) * (r(y) - l(y) - 14), py = y + 3 + hash(k, i) * (y1 - y - 6); put(px, py, "#6e6870"); put(px + 1, py + 1, "#d4cec6"); }
      y = y1 + 1;
    }
  }
  function moss(x, y, n, seed) {
    for (let i = 0; i < n; i++) ell(x + (hash(i, seed) - 0.5) * 11, y + (hash(seed, i) - 0.5) * 6, 1.6 + hash(i, i) * 1.8, 1.4 + hash(seed, i + 3), MOSS);
  }
  function water(f) {
    for (let y = 30; y <= 140; y++) {
      const c = cx(y), w = hw(Math.min(y, 134));
      for (let x = Math.floor(c - w); x <= c + w; x++) {
        const u = (x - c) / w;
        const fy = y - f * (64 / 48) * 1;
        const wav = Math.sin((fy + Math.abs(u) * 7 + Math.sin(x * 0.3) * 3) * TAU / 16);
        const wav2 = Math.sin((y - f * 2 + u * 5) * TAU / 32 + u * 4);
        let t = 0.5 - Math.abs(u) * 0.12 + u * 0.1;
        if (wav > 0.86 && wav2 > -0.3) t += 0.42;
        else if (wav > 0.55) t += 0.12;
        else if (wav < -0.8) t -= 0.16;
        if (u < -0.76) t -= 0.3;
        if (Math.abs(u) > 0.93 && wav2 > 0.2) t = 0.95;
        if (y > 134) t = ((y - f * 3 + x * 5) % 8 + 8) % 8 < 3 ? 0.9 : 0.55;
        put(x, y, tone(WATER, t, x, y));
      }
    }
  }

  function art(f, a) {
    part(base, { k: "base", sh: 0 });
    part(() => water(f), { k: "w" + (f % 24 < 12 && f < 24 ? f : f), ol: "#082c48", sh: 0 });
    part(cobbles, { k: "cob", ol: 0, sh: 0 });
    part(curbs, { k: "curb", sh: 3 });
    // 葉っぱが流れ下る
    const u = ((f + 14) % 48) / 48;
    const ly = 34 + u * 98, lx = cx(ly) + Math.sin(a * 3) * 2, ang = 0.7 + Math.sin(a * 2) * 0.55, s = 0.75 + u * 0.4;
    for (let k = 1; k < 3; k++) {
      const yy = ly - 7 - k * 6, w = (8 + k * 3) * s;
      if (yy > 34) curve([[lx - w, yy - 3], [cx(yy), yy + 3], [lx + w, yy - 3]], k === 1 ? "#d8fbff" : "#8ce0ee");
    }
    part(() => {
      const c = Math.cos(ang), sn = Math.sin(ang);
      const p = (x, y) => [lx + (c * x - sn * y) * s, ly + (sn * x + c * y) * s];
      poly(spline([p(-13, 0), p(-6, -7), p(4, -7), p(13, 0), p(4, 7), p(-6, 7), p(-13, 0)], 6), LEAF, 0.85, 0.45, 1.6);
      line(...p(-11, 0), ...p(11, 0), "#267414");
      for (const x of [-5, 0, 5]) { line(...p(x, 0), ...p(x + 4, -4), "#44a41c"); line(...p(x, 0), ...p(x + 4, 4), "#44a41c"); }
      line(...p(-13, 0), ...p(-18, 1), "#267414", 2);
    }, { ol: "#0a2c10", sh: 3 });
    // 奥の石の水口
    part(() => {
      const x = cx(30);
      poly(spline([[x - 20, 36], [x - 19, 20], [x - 9, 12], [x + 4, 11], [x + 16, 17], [x + 20, 36]], 6).concat([[x + 12, 36], [x + 7, 27], [x - 2, 24], [x - 10, 28], [x - 12, 36]]), CURB, 0.82, 0.45, 2);
      for (const [dx, dy] of [[-13, -15], [0, -20], [13, -14]]) line(x + dx * 0.7, 32 + dy * 0.4, x + dx * 1.2, 30 + dy * 0.85, "#4e4a54");
    }, { k: "culvert", sh: 3 });
    part(() => { moss(cx(20) - 18, 22, 9, 3); moss(cx(20) + 8, 13, 8, 5); moss(cx(120) - hw(120) - 5, 122, 7, 7); moss(cx(62) + hw(62) + 6, 60, 6, 9); moss(20, 130, 8, 11); moss(146, 126, 6, 13); }, { k: "moss", ol: "#122808", sh: 1 });
    // ひょっこり生えた草
    const sway = Math.round(Math.sin(a) * 2);
    part(() => {
      for (const [x, y] of [[143, 72], [28, 44]]) {
        for (const [dx, dy] of [[-8, -10], [-3, -17], [3, -15], [8, -8]]) curve([[x, y], [x + dx * 0.4, y + dy * 0.6], [x + dx + sway, y + dy]], dx < 0 ? "#80b42c" : "#548a20", 2);
      }
    }, { ol: "#122808", sh: 1 });
    twinkle(f, 6, 24, cx(58) + 4, 58, 4, "#16689a", "#d8fbff");
    twinkle(f, 14, 24, cx(108) - 5, 108, 5, "#16689a", "#d8fbff");
    twinkle(f, 0, 24, cx(84), 86, 3, "#16689a", "#d8fbff");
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
return cobble_gutter_stream_hi;
}
]);
