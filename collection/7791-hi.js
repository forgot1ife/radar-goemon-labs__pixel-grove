window.pixelBatch("7791-hi",[
function(){
const bird_nest_fungus_cup_hi = (() => {
  // 鳥の巣の中に卵粒が並ぶチャダイゴケ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    fur: (x, y) => (noise(x * 0.8 + y * 0.2, y * 0.22) - 0.5) * 0.28 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.12,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const felt = M(["#4c240c", "#744014", "#a06224", "#c88c3c", "#e8b868"], TX.fur);
  const inner = M(["#5c3418", "#8c5828", "#b88444", "#dcb070", "#f8dca0"], TX.soft, 0.8);
  const eggM = M(["#6c6888", "#9c98b0", "#c8c6d4", "#ececf0", "#ffffff"], TX.soft, 1.6);
  const bark = M(["#24100c", "#40201a", "#603424", "#865034"], TX.wood);
  const moss = M(["#1c3c10", "#345c18", "#5c8424", "#8cb038", "#c4dc60"], TX.fur);
  const water = M(["#2c70c0", "#54a8e4", "#94d4fc", "#e0f8ff"], TX.none, 1.4);
  function egg(x, y, rx, ry) {
    part(() => { ell(x, y, rx, ry, eggM, { k: 0.04 }); }, "#4c3c54");
    ell(x, y + 0.5, rx * 0.36, ry * 0.36, eggM, { k: -0.1 });
    dot(x - rx * 0.45, y - ry * 0.5, "#ffffff", 2);
  }
  function cup(cx, top, rw, h) {
    const ry = rw * 0.34;
    const p = [];
    for (let i = 0; i <= 20; i++) { const q = Math.PI - i / 20 * Math.PI; p.push([cx + Math.cos(q) * rw, top + Math.sin(q) * ry]); }
    const side = spline([[cx + rw, top], [cx + rw * 0.84, top + h * 0.45], [cx + rw * 0.55, top + h * 0.84], [cx + rw * 0.5, top + h], [cx, top + h + 4], [cx - rw * 0.5, top + h], [cx - rw * 0.55, top + h * 0.84], [cx - rw * 0.84, top + h * 0.45], [cx - rw, top]], 6);
    part(() => { ell(cx, top, rw, ry, inner, { k: 0.1 }); }, "#3c1c0c");
    for (let y = top - ry; y <= top + ry; y++) for (let x = cx - rw; x <= cx + rw; x++) {
      const u = (x - cx) / (rw - 3), v = (y - top) / (ry - 2.4), d = u * u + v * v;
      if (d <= 1) put(x, y, tone(inner, 0.5 + v * 0.3 + u * 0.16 - (d > 0.8 && v < 0 ? 0.2 : 0), x | 0, y | 0));
    }
    egg(cx - rw * 0.36, top - 2, rw * 0.3, rw * 0.21);
    egg(cx + rw * 0.34, top - 3, rw * 0.29, rw * 0.2);
    egg(cx - rw * 0.02, top + 3, rw * 0.32, rw * 0.22);
    part(() => {
      area(side.concat(p.slice(1, -1)), felt, (x, y) => {
        const u = Math.max(-1, Math.min(1, (x - cx) / (rw * (1 - (y - top) / h * 0.4))));
        return lit(u * 0.92, 0.1, Math.sqrt(1 - u * u * 0.85), 0) + 0.12 - (y - top) / h * 0.14 + ((x + Math.sin(y * 0.3) * 2 | 0) % 7 === 0 ? -0.12 : 0);
      });
    });
    for (let i = 0; i < rw * 2; i++) {
      const u = hash(i, cx) * 1.8 - 0.9, v = hash(cx, i), x = cx + u * rw * (1 - v * 0.4), y = top + ry * Math.sqrt(1 - u * u) + v * (h - ry) - 1;
      line(x, y, x + u * 4, y - 3, u < 0 ? "#e8b868" : "#744014", 1);
    }
    const lip = [];
    for (let i = 0; i <= 24; i++) { const q = i / 24 * Math.PI; lip.push([cx + Math.cos(q) * rw, top + Math.sin(q) * ry]); }
    part(() => { tube(lip, 2.8, 2.8, inner, () => 0.08); }, "#4c240c");
    for (let i = 1; i < 24; i += 2) line(lip[i][0], lip[i][1], lip[i][0] + (i < 12 ? 2 : -2), lip[i][1] - 4, "#f8dca0", 1);
  }
  function base() {
    part(() => { box(14, 128, 136, 22, 10, bark, { t: 0.46, g: 0.5, b: 3 }); });
    for (let i = 0; i < 12; i++) { const x = 18 + i * 11 + hash(i, 3) * 5; curve([[x, 137 + hash(i, 4) * 3], [x + 6, 141 + hash(4, i) * 4], [x + 13, 139 + hash(i, 6) * 3]], "#24100c", 2); }
    part(() => { ell(144, 139, 7, 11, inner, { k: -0.08 }); });
    for (const r of [8, 5, 2]) for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; dot(144 + Math.cos(q) * r * 0.62, 139 + Math.sin(q) * r, "#8c5828"); }
    part(() => {
      for (let i = 0; i < 17; i++) { const x = 20 + i * 7.4; ell(x, 129 + Math.sin(i * 2.1) * 2.4, 7 + hash(i, 9) * 3, 4.5 + hash(9, i) * 2.6, moss, { k: (hash(i, i) - 0.5) * 0.2 }); }
    });
    for (let i = 0; i < 90; i++) { const x = 16 + hash(i, 44) * 126, y = 125 + hash(45, i) * 9; dot(x, y, i % 3 ? "#c4dc60" : "#345c18", i % 7 ? 1 : 2); }
    for (const [x, y] of [[21, 122], [139, 120]]) { line(x, y, x, y + 9, "#e8dcc0", 2); ell(x + 0.5, y, 4.5, 3, M(["#a84420", "#e07830", "#ffb860"], TX.none, 1)); }
  }
  function cups() {
    cup(43, 90, 23, 34);
    cup(122, 94, 21, 31);
    cup(82, 84, 27, 45);
  }
  function drop(x, y, s) {
    part(() => { ell(x, y, 5.4 * s, 6 * s, water); poly([[x - 4.4 * s, y - 3 * s], [x, y - 12 * s], [x + 4.4 * s, y - 3 * s]], water, { t: 0.62, g: 0.3, b: 1 }); }, "#14447c");
    dot(x - 2.4 * s, y - 2 * s, "#ffffff", 2);
  }
  function draw(t, a) {
    bake("base", base);
    bake("cups", cups);
    // 雨粒が中央の杯に落ちて卵が跳ねる
    if (t < 16) drop(84, 24 + t * t * 0.22, 1);
    const hop = t >= 16 && t < 34 ? Math.sin((t - 16) / 18 * Math.PI) : 0;
    if (hop > 0) {
      const x = 80 + (t < 25 ? (t - 16) : (34 - t)) * 0.9, y = 80 - hop * 40;
      egg(x, y, 9, 7);
      if (hop > 0.4) for (const d of [-4, 4]) line(x + d, y + 11, x + d, y + 16, "#9c98b0", 1);
    }
    if (t >= 16 && t < 27) {
      const s = t - 16;
      for (const [dx, v] of [[-3, 3.2], [-1.4, 4.4], [1.6, 4.2], [3.2, 3]]) drop(84 + dx * s, 76 - v * s + s * s * 0.42, 0.45);
    }
    const t2 = (t + 24) % 48;
    drop(26, 26 + t2 * 1.6, 0.75);
    drop(140, 22 + ((t + 8) % 48) * 1.7, 0.65);
    twinkle(t, 4, 56, 68, 7);
    twinkle(t, 30, 128, 76, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bird_nest_fungus_cup_hi;
},
function(){
const cheese_wire_harp_hi = (() => {
  // 細鋼線でチーズを滑らかに切る弓形カッター　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    brush: (x, y) => (noise((x + y) * 0.9, (x - y) * 0.07) - 0.5) * 0.11,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, k) {
    const flat = typeof m === "string" ? C(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (k || 0), x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const olive = M(["#4c2410", "#743c14", "#a4601c", "#d08c30", "#f4c060"], TX.woodV, 1);
  const board = M(["#4c2418", "#743c24", "#9c5a32", "#c47e48", "#e4a868"], TX.wood);
  const steel = M(["#4c4c70", "#8082a4", "#b4b8cc", "#e2e4f0", "#ffffff"], TX.brush, 1.6);
  const cheese = M(["#b46c04", "#dc940c", "#f8bc1c", "#ffd844", "#ffee8c"], TX.soft, 0.6);
  const cut = M(["#d49c10", "#f8c830", "#ffe058", "#fff290", "#fffcc8"], TX.soft);
  function hole(x, y, rx, ry) {
    ell(x, y, rx, ry, "#d89008");
    ell(x + 0.7, y + 1, rx - 1, ry - 1, "#f8c42c");
    curve([[x - rx + 1, y - ry * 0.3], [x, y - ry + 0.6], [x + rx - 1, y - ry * 0.3]], "#a86404", 1);
  }
  function table() {
    part(() => {
      poly([[10, 128], [28, 114], [154, 114], [146, 128]], board, { t: 0.7, g: 0.2, b: 1.6 });
      poly([[10, 128], [146, 128], [146, 141], [10, 141]], board, { t: 0.46, g: 0.3, b: 2 });
      poly([[146, 128], [154, 114], [154, 127], [146, 141]], board, { t: 0.24, g: 0.1, b: 1 });
    });
    line(12, 128, 145, 128, "#f4c888", 1);
    ell(143, 120, 4, 2.2, "#4c2418");
  }
  function block() {
    // 切り分けた塊
    part(() => {
      poly([[24, 100], [38, 90], [104, 90], [96, 100]], cheese, { t: 0.82, g: 0.14, b: 1.5 });
      poly([[24, 100], [96, 100], [96, 124], [24, 124]], cheese, { t: 0.6, g: 0.26, b: 2 });
      poly([[96, 100], [104, 90], [104, 113], [96, 124]], cut, { t: 0.6, g: 0.3, b: 1 });
    });
    for (const [x, y, rx, ry] of [[38, 110, 5, 4.4], [56, 118, 3.4, 3], [70, 107, 6, 5], [86, 117, 3, 2.6], [50, 95, 4, 2], [80, 94, 3, 1.6], [29, 119, 2.4, 2.2], [100, 106, 2, 4]]) hole(x, y, rx, ry);
  }
  function slice(lean) {
    const x = 112 + lean, top = 92 + lean * 0.3;
    part(() => {
      poly([[x, top + 4], [x + 8, top - 5], [x + 18 + lean, top - 2], [x + 10 + lean, top + 8]], cheese, { t: 0.82, g: 0.1, b: 1 });
      poly([[x, top + 4], [x + 10 + lean, top + 8], [x + 8, 123], [x - 2, 120]], cut, { t: 0.66, g: 0.3, b: 2 });
      poly([[x + 10 + lean, top + 8], [x + 18 + lean, top - 2], [x + 16, 113], [x + 8, 123]], cheese, { t: 0.42, g: 0.2, b: 1 });
    });
    hole(x + 3, top + 17, 3, 3.4); hole(x + 5, top + 27, 2, 2.2);
  }
  function harp(y) {
    const wy = 74 + y;
    // Y字の金属枠
    for (const s of [-1, 1]) {
      part(() => { tube([[72 + s * 3, wy - 34], [72 + s * 20, wy - 28], [72 + s * 41, wy - 21], [72 + s * 45, wy - 8], [72 + s * 45, wy + 2]], 5.6, 4.6, steel); });
      part(() => { ell(72 + s * 45, wy + 1, 6, 6, steel, { k: 0.04 }); });
      ell(72 + s * 45, wy + 1, 2.4, 2.4, "#4c4c70"); dot(72 + s * 45 - 1, wy, "#ffffff");
    }
    part(() => { box(62, wy - 44, 20, 16, 4, steel, { t: 0.55, g: 0.4, b: 3 }); });
    // 木の握り
    part(() => { tube([[72, wy - 44], [72, wy - 52], [72, wy - 60]], 7.5, 9, olive); ell(72, wy - 61, 9.6, 8, olive); });
    for (const d of [-48, -42]) part(() => { cap(65, wy + d, 79, wy + d, 1.8, 1.8, steel); });
    curve([[68, wy - 66], [66, wy - 58], [68, wy - 50]], "#ffd884", 2);
    ell(72, wy - 34, 3, 3, "#4c4c70"); dot(71, wy - 35, "#ffffff", 2);
  }
  function wire(y, t) {
    const wy = 75 + y;
    line(27, wy + 1, 117, wy + 1, "#54527a", 1);
    line(27, wy, 117, wy, "#e2e4f0", 1);
    const gx = 30 + ((t * 7) % 84);
    line(gx, wy, Math.min(115, gx + 9), wy, "#ffffff", 2);
    if (t % 12 < 7) spark(gx + 5, wy, 5, "#c8f4ff", "#4c6ca4");
  }
  function draw(t, a) {
    const y = Math.round((0.5 - 0.5 * Math.cos(a * 2)) * 34);
    bake("table", table);
    bake("block", block);
    const lean = Math.round((0.5 - 0.5 * Math.cos(a * 2)) * 5);
    bake("sl" + lean, () => slice(lean));
    bake("h", () => harp(0), 0, y);
    wire(y, t);
    // 切り口
    if (y > 17) {
      line(34, 91 + Math.min(y - 17, 17), 101, 91 + Math.min(y - 17, 17), "#a86404", 1);
    }
    for (const [x, yy, s] of [[122, 124, 2.4], [131, 120, 1.6], [106, 126, 1.4]]) part(() => { ell(x, yy, s + 1, s, cheese, { k: 0.1 }); });
    twinkle(t, 6, 34, 40, 7);
    twinkle(t, 26, 116, 36, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheese_wire_harp_hi;
},
function(){
const mon_bubble_teapot_turtle_hi = (() => {
  // 湯気を吹く鉄瓶を甲羅にした茶釜の小ガメ妖怪　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    pore: (x, y) => (noise(x * 0.3, y * 0.3) > 0.7 ? -0.1 : 0) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, k) {
    const flat = typeof m === "string" ? C(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (k || 0), x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 既に描いた画素を暗くする（接地影・落ち影）
  function shade(p, amt) {
    scan(p, (x, y) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { const i = y * N + x; if (g[i]) g[i] = mix(g[i], C("#2a1040"), amt || 0.28); } });
  }
  function oval(cx, cy, rx, ry, n) {
    const p = []; n = n || 36;
    for (let i = 0; i < n; i++) p.push([cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]);
    return p;
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, amp) {
    part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = ((k - t * 0.75 + seed * 11) % 18 + 18) % 18;
        if (ph >= 13) continue;
        const sx = x + Math.sin(k * 0.17 - t / 48 * TAU * 2 + seed) * (amp || 4) * (0.35 + k / h);
        const r = 2.4 * Math.sin((ph + 0.6) / 14 * Math.PI) * (k > h * 0.75 ? 0.7 : 1);
        for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++)
          if (a * a + b * b <= r * r) put(Math.round(sx) + a, Math.round(y - k) + b, C(a + b > 1 ? "#dcdcf2" : "#ffffff"));
      }
    }, "#9a92b8");
  }

  const tetsu = M(["#14121c", "#262432", "#3e3a4c", "#5c586c", "#8a86a0"], TX.stone, 1);
  const skin = M(["#1c5c1c", "#348c28", "#5cb83c", "#90dc58", "#c8f488"], TX.pore, 0.6);
  const belly = M(["#a47c34", "#d4ac54", "#f0d47c", "#fff0ac"], TX.soft);
  const bamboo = M(["#5c3408", "#8c5c14", "#bc8a28", "#e4b848", "#fce080"], TX.woodV, 0.8);
  function kettle() {
    // 持ち手
    const h = [[40, 66], [42, 36], [60, 21], [78, 21], [96, 36], [98, 66]];
    part(() => { tube(h, 5, 5, bamboo, (len) => (len % 9 < 1.6 ? -0.18 : 0)); });
    for (const x of [40, 98]) part(() => { ell(x, 67, 6, 7, tetsu, { k: 0.14 }); });
    // 注ぎ口
    part(() => { tube([[34, 88], [23, 82], [19, 70], [18, 61]], 9, 5.4, tetsu); });
    part(() => { ell(18, 60, 6.6, 4, tetsu, { a: -0.2, k: 0.2 }); });
    ell(18, 59.5, 4.2, 2.2, "#08060c", { a: -0.2 });
    // 胴
    const p = spline([[34, 70], [48, 62], [70, 59], [92, 62], [106, 70], [116, 86], [117, 104], [108, 118], [70, 123], [32, 118], [23, 104], [24, 86], [34, 70]], 7);
    part(() => {
      area(p, tetsu, (x, y) => {
        const u = (x - 70) / 49, v = (y - 93) / 36;
        return lit(u * 0.85, v * 0.85, Math.sqrt(Math.max(0.05, 1 - u * u * 0.75 - v * v * 0.75)), 1) + 0.02;
      });
    });
    // あられ模様
    for (let j = 0; j < 5; j++) for (let i = -6; i <= 6; i++) {
      const lat = (j - 1.6) * 0.3, lon = (i + (j % 2) * 0.5) * 0.23;
      const x = 70 + Math.sin(lon) * 46 * Math.cos(lat * 0.7), y = 89 + Math.sin(lat) * 34 + Math.cos(lon) * 2;
      if (Math.abs(lon) > 1.3 || y > 111) continue;
      const rx = 2.5 * Math.max(0.45, Math.cos(lon));
      ell(x + 0.6, y + 0.8, rx, 2.4, "#14121c");
      ell(x, y, rx, 2.2, tetsu, { k: 0.14 - Math.sin(lon) * 0.14 - lat * 0.2 });
    }
    curve([[27, 106], [46, 114], [70, 116], [94, 114], [113, 106]], "#8a86a0", 2);
    curve([[28, 109], [46, 117], [70, 119], [94, 117], [112, 109]], "#14121c", 2);
    curve([[36, 76], [46, 68], [60, 64]], "#dcd8f0", 2);
    // ふた
    part(() => { ell(70, 61, 29, 7.5, tetsu, { k: 0.1 }); });
    part(() => { ell(70, 57, 23, 6, tetsu, { k: 0.04 }); });
    part(() => { ell(70, 50, 8, 6.5, bamboo, { k: 0.04 }); box(65, 53, 10, 4, 1, bamboo, { t: 0.4 }); });
    dot(66, 46, "#ffffff", 2);
  }
  function leg(x, y, back) {
    part(() => {
      cap(x, y, x, y + 17, 10, 9, skin, back ? -0.2 : 0);
      ell(x + 2, y + 19, 12, 6.5, skin, { k: back ? -0.16 : 0.04 });
    });
    for (let i = 0; i < 3; i++) ell(x - 3 + i * 6, y + 22, 2.2, 2, back ? "#d4ac54" : "#fff0ac");
    ell(x - 2, y + 6, 2.4, 2, "#348c28"); ell(x + 3, y + 11, 1.8, 1.6, "#348c28");
  }
  function plastron() {
    part(() => { box(28, 114, 88, 15, 7, belly, { t: 0.52, g: 0.4, b: 3 }); });
    for (let x = 44; x < 108; x += 15) { line(x, 117, x - 3, 127, "#a47c34", 1); line(x + 1, 117, x - 2, 127, "#fff0ac", 1); }
    part(() => { poly([[24, 112], [14, 122], [27, 122]], skin, { t: 0.5, g: 0.3, b: 1.5 }); });
    part(() => { tube([[27, 113], [50, 119], [70, 120], [94, 118], [114, 112]], 3.6, 3.6, bamboo); });
  }
  function head(blink) {
    part(() => { cap(103, 112, 122, 105, 13, 13, skin, -0.04); });
    part(() => { ell(131, 89, 25, 22, skin, { k: 0.02 }); });
    for (const [x, y, r] of [[125, 72, 3.6], [135, 70, 2.4], [115, 78, 2.6]]) ell(x, y, r, r * 0.7, "#348c28");
    for (const [x, rx] of [[123, 6.6], [145, 5.6]]) {
      if (blink) { curve([[x - rx, 89], [x, 92], [x + rx, 89]], "#14201c", 3); continue; }
      part(() => { ell(x, 88, rx, 8.2, "#1c1420"); }, "#0c2c0c");
      ell(x, 91, rx - 1.6, 4, "#4c2c3c");
      ell(x - 2, 84.5, 2.6, 2.8, "#ffffff");
      dot(x + 1.5, 91, "#ffd8e8", 2);
    }
    for (const x of [115, 151]) { ell(x, 99, 4.6, 3, "#f8889c"); line(x - 2, 98, x - 3, 101, "#ffc4cc"); line(x + 1, 98, x, 101, "#ffc4cc"); }
    curve([[129, 100], [133, 104], [136, 101], [139, 104], [143, 100]], "#14401c", 2);
    dot(132, 95, "#1c5c1c", 2); dot(139, 95, "#1c5c1c", 2);
    curve([[115, 80], [120, 72], [130, 69]], "#d8ffa0", 2);
  }
  function draw(t, a) {
    const step = Math.sin(a * 4);
    const l1 = Math.round(Math.max(0, step) * 5), l2 = Math.round(Math.max(0, -step) * 5);
    const bob = Math.round(Math.abs(step) * 1.6);
    shade(oval(78, 147, 62, 5), 0.3);
    bake("lb1", () => leg(48, 119, true), 0, -l2);
    bake("lb2", () => leg(106, 119, true), 0, -l1);
    bake("lf1", () => leg(32, 120, false), Math.round(step * 2), -l1);
    bake("lf2", () => leg(90, 122, false), Math.round(-step * 2), -l2);
    bake("plast", plastron, 0, -bob);
    bake("kettle", kettle, 0, -bob);
    const blink = t === 20 || t === 21 || t === 44;
    bake("head" + (blink ? 1 : 0), () => head(blink), -5, -Math.round(Math.abs(Math.sin(a * 4 + 0.7)) * 2.4));
    // 湯気（ぷしゅっと吹き出す）
    for (let i = 0; i < 6; i++) {
      const k = ((t % 24) - i * 2.4);
      if (k < 0 || k > 13) continue;
      const x = 19 + Math.sin(k * 0.4 + i) * 4 + (i % 2) * 3, y = 50 - k * 2.9, r = 2.6 + k * 0.42 - Math.max(0, k - 9) * 1.1;
      part(() => {
        ell(x, y, r, r, "#ffffff");
        ell(x + r * 0.6, y + r * 0.3, r * 0.6, r * 0.6, "#ffffff");
        ell(x + 1, y + r * 0.45, r * 0.6, r * 0.4, "#dcdcf2");
      }, "#9a92b8");
    }
    steam(18, 50, 22, t, 1.4, 3);
    twinkle(t, 12, 104, 44, 7);
    twinkle(t, 34, 52, 32, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_bubble_teapot_turtle_hi;
},
function(){
const toy_water_wheel_bath_hi = (() => {
  // 吸盤で壁に貼るお風呂の虹色水車玩具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const yellow = M(["#b46c04", "#e49a0c", "#fcc61c", "#ffe048", "#fff69c"], TX.none, 1.6);
  const red = M(["#8c0c24", "#bc1830", "#e83440", "#ff6c60", "#ffb4a0"], TX.none, 1.4);
  const blue = M(["#14348c", "#1c58c4", "#2c88ec", "#68bcfc", "#c0e8ff"], TX.none, 1.4);
  const green = M(["#0c601c", "#148c28", "#34b834", "#78dc4c", "#ccf89c"], TX.none, 1.4);
  const clear = M(["#6cb0d8", "#9cd0ec", "#c4e8f8", "#e4f8ff"], TX.none, 1.4);
  const water = M(["#2c80cc", "#4cb0e8", "#84d4f8", "#c4f0ff", "#f4fdff"], TX.none, 1);
  function suction(x, y) {
    part(() => { ell(x, y, 13, 13, clear); }, "#2c6c9c");
    part(() => { ell(x, y, 7, 7, clear, { k: -0.14 }); }, "#4c90bc");
    part(() => { ell(x, y, 3.6, 3.6, clear, { k: 0.1 }); }, "#4c90bc");
    curve([[x - 10, y - 3], [x - 7, y - 8], [x - 2, y - 10]], "#ffffff", 2);
  }
  function frame() {
    part(() => { box(33, 44, 13, 92, 5, blue, { t: 0.56, g: 0.3, b: 3 }); });
    part(() => { box(118, 44, 13, 92, 5, blue, { t: 0.48, g: 0.3, b: 3 }); });
    part(() => { box(34, 126, 96, 12, 5, green, { t: 0.56, g: 0.3, b: 3 }); });
    part(() => { box(34, 46, 96, 9, 4, green, { t: 0.56, g: 0.3, b: 2 }); });
    suction(24, 58); suction(140, 58); suction(24, 124); suction(140, 124);
    for (const x of [39, 124]) for (const y of [70, 112]) { ell(x, y, 3.4, 3.4, yellow); line(x - 1, y - 1, x + 1, y + 1, "#b46c04", 1); }
  }
  function funnel() {
    part(() => {
      poly([[52, 17], [112, 17], [94, 38], [70, 38]], yellow, { t: 0.56, g: 0.5, b: 3 });
      box(74, 36, 16, 13, 3, yellow, { t: 0.5, g: 0.5, b: 2.5 });
    });
    part(() => { ell(82, 17, 33, 7, yellow, { k: 0.1 }); });
    ell(82, 17.5, 27, 4.6, "#b46c04"); ell(82, 19, 24, 3, water, { k: 0.02 });
    // 顔
    for (const x of [73, 91]) { ell(x, 28, 2.6, 3.4, "#3c1c14"); dot(x - 1, 26, "#ffffff", 2); ell(x + (x < 82 ? -5 : 5), 32, 2.8, 1.8, "#ff8c6c"); }
    curve([[78, 31], [82, 35], [86, 31]], "#7c2c14", 2);
    curve([[57, 21], [64, 28], [71, 36]], "#fff9c8", 2);
  }
  function wheel(cx, cy, ang, cols) {
    for (let i = 0; i < 6; i++) {
      const q = ang + i * TAU / 6, c = Math.cos(q), s = Math.sin(q);
      const pt = (r, o) => [cx + c * r - s * o, cy + s * r + c * o];
      part(() => {
        const p = [pt(7, -3), pt(21, -9), pt(27, -5), pt(27, 6), pt(22, 9), pt(7, 3)];
        area(p, cols[i % cols.length], (x, y) => {
          const side = (x - cx) * -s + (y - cy) * c, r = Math.hypot(x - cx, y - cy);
          return 0.6 - ((x - cx) + (y - cy)) * 0.006 + (side < -3 ? 0.14 : side > 4 ? -0.2 : 0) + (r > 23 ? 0.1 : 0);
        });
      });
      const a = pt(12, -2), b = pt(23, -4);
      line(a[0], a[1], b[0], b[1], "#ffffff", 1);
    }
    part(() => { ell(cx, cy, 10, 10, yellow); });
    part(() => { ell(cx, cy, 4.5, 4.5, red); }, "#8c4c04");
    dot(cx - 4, cy - 6, "#ffffff", 2);
  }
  function stream(t) {
    const col = (x0, y0, x1, y1, w, ph) => {
      part(() => {
        for (let y = y0; y <= y1; y++) {
          const u = (y - y0) / (y1 - y0 || 1);
          const x = x0 + (x1 - x0) * u * u + Math.sin(y * 0.33 - t / 48 * TAU * 8 + ph) * 1.2;
          const half = w * (1 - u * 0.25);
          for (let i = Math.round(x - half); i <= x + half; i++) {
            const v = (i - x) / half;
            const bead = ((y - t * 4 + i * 2 + 480) % 12 + 12) % 12;
            put(i, y, tone(water, 0.56 - v * 0.22 + (bead < 3 ? 0.3 : 0), i, y));
          }
        }
      }, "#1c60a4");
    };
    col(82, 48, 90, 70, 5, 0);
    col(90, 80, 108, 100, 4.4, 2);
    col(94, 114, 80, 137, 4.6, 4);
  }
  function splash(x, y, t, seed) {
    for (let i = 0; i < 5; i++) {
      const k = ((t + i * 5 + seed) % 16) / 16;
      const dx = (hash(i, seed) - 0.5) * 34 * k, dy = -Math.sin(k * Math.PI) * (7 + hash(seed, i) * 9) + k * 5;
      part(() => { ell(x + dx, y + dy, 2.8 * (1 - k * 0.55), 2.8 * (1 - k * 0.55), water, { k: 0.1 }); }, "#2c70b4");
    }
  }
  function draw(t, a) {
    bake("frame", frame);
    const k = t % 16;
    bake("w1_" + k, () => wheel(70, 75, k / 16 * TAU / 2, [red, blue, green]));
    bake("w2_" + k, () => wheel(95, 108, -k / 16 * TAU / 2, [blue, green, red]));
    stream(t);
    bake("funnel", funnel);
    splash(88, 68, t, 3);
    splash(107, 98, t, 9);
    splash(80, 136, t, 14);
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, x = [19, 145, 140][i] + Math.sin(p * TAU) * 3, y = [104, 104, 36][i] - p * 22, r = 4 + i;
      if (p < 0.85) part(() => { for (let j = 0; j < 36; j++) dot(x + Math.cos(j / 36 * TAU) * r, y + Math.sin(j / 36 * TAU) * r, j > 18 ? "#e4f8ff" : "#84c8ec"); dot(x - r * 0.45, y - r * 0.45, "#ffffff", 2); }, "#4c90bc");
    }
    twinkle(t, 10, 122, 24, 7);
    twinkle(t, 34, 44, 20, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_water_wheel_bath_hi;
},
function(){
const battle_ropes_wave_hi = (() => {
  // 波打つ太い黒ロープを振る全身運動具　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (noise(x * 0.11, y * 0.11) - 0.5) * 0.1,
    brush: (x, y) => (noise((x + y) * 0.9, (x - y) * 0.07) - 0.5) * 0.11,
    pore: (x, y) => (noise(x * 0.3, y * 0.3) > 0.7 ? -0.1 : 0) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, k) {
    const flat = typeof m === "string" ? C(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (k || 0), x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 既に描いた画素を暗くする（接地影・落ち影）
  function shade(p, amt) {
    scan(p, (x, y) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) { const i = y * N + x; if (g[i]) g[i] = mix(g[i], C("#2a1040"), amt || 0.28); } });
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const rope = M(["#14101c", "#262234", "#3e3850", "#5e586e", "#8c869c"], TX.pore, 0.6);
  const steel = M(["#3c3c58", "#6c6e8c", "#a4a8c0", "#d8dcea", "#ffffff"], TX.brush, 1.4);
  const grip = M(["#6c0c1c", "#a4142c", "#dc2c3c", "#fc645c", "#ffac98"], TX.leather, 1);
  const mat = M(["#232a44", "#323c5c", "#465276", "#606e94", "#8492b4"], TX.stone);
  function floor() {
    part(() => {
      poly([[42, 40], [122, 40], [154, 148], [10, 148]], mat, { t: 0.55, g: 0.2, b: 2 });
      poly([[10, 148], [154, 148], [154, 154], [10, 154]], mat, { t: 0.2, g: 0.1, b: 1 });
    });
    for (let k = 0; k < 6; k++) {
      const y = 56 + k * k * 1.4 + k * 9, half = 40 + (y - 40) * 0.29;
      line(82 - half + 3, y, 82 + half - 3, y, "#323c5c", 1);
      line(82 - half + 3, y + 1, 82 + half - 3, y + 1, "#8492b4", 1);
    }
    for (const s of [-1, 1]) line(82 + s * 34, 43, 82 + s * 66, 145, "#d8b83c", 2);
  }
  function anchor() {
    part(() => { box(62, 30, 40, 16, 3, steel, { t: 0.5, g: 0.4, b: 2.5 }); });
    for (const x of [67, 97]) { part(() => { ell(x, 38, 3.4, 3.4, steel); }); line(x - 2, 38, x + 2, 38, "#3c3c58"); }
    part(() => { box(74, 18, 16, 22, 3, steel, { t: 0.56, g: 0.4, b: 3 }); });
    part(() => {
      for (let i = 0; i < 60; i++) { const q = i / 60 * TAU; ell(82 + Math.cos(q) * 13, 20 + Math.sin(q) * 8.5, 3.4, 3.4, steel); }
    });
    dot(73, 14, "#ffffff", 2);
  }
  function ropes(ph) {
    for (const s of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const env = Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) * (1 - Math.max(0, u - 0.82) * 3.4);
        const wave = Math.sin(u * TAU * 1.55 - ph + (s > 0 ? Math.PI : 0));
        const x = 82 + s * (8 + u * 40) + wave * env * (6 + u * 13);
        const y = 24 + u * 103 - Math.cos(u * TAU * 1.55 - ph + (s > 0 ? Math.PI : 0)) * env * 3;
        pts.push([x, y]);
      }
      shade(pts.map(p => [p[0] - 6 + 7, p[1] + 9]).concat(pts.slice().reverse().map(p => [p[0] + 6 + 7, p[1] + 9])), 0.26);
      part(() => {
        tube(pts, 4.2, 10, rope, (len, side) => {
          const tw = ((len + side * 5.5) % 7.5 + 7.5) % 7.5;
          return tw < 1.5 ? -0.24 : tw < 3.2 ? 0.16 : 0;
        });
      }, "#05030a");
      const a = pts[13], b = pts[14], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const ux = dx / L * 0.5, uy = Math.max(0.7, dy / L);
      part(() => { cap(b[0] - ux * 3, b[1] - uy * 3, b[0] + ux * 17, b[1] + uy * 17, 9.4, 9.4, grip); });
      for (let k = 2; k < 15; k += 4) line(b[0] + ux * k - 8, b[1] + uy * k + 1, b[0] + ux * k + 8, b[1] + uy * k - 1, "#6c0c1c", 1);
      part(() => { cap(b[0] - ux * 4 - 8, b[1] - uy * 3, b[0] - ux * 4 + 8, b[1] - uy * 3, 2.6, 2.6, steel); });
      part(() => { ell(b[0] + ux * 19, b[1] + uy * 19, 9, 5, rope, { k: 0.12 }); });
    }
  }
  function draw(t, a) {
    const k = t % 16;
    bake("floor", floor);
    bake("anchor", anchor);
    bake("r" + k, () => ropes(k / 16 * TAU));
    // 叩きつけの土ぼこり
    for (const s of [-1, 1]) {
      const p = ((k + (s > 0 ? 8 : 0)) % 16) / 16;
      if (p < 0.45) {
        const x = 82 + s * (52 + p * 22), y = 116 - p * 14;
        part(() => { ell(x, y, 4.4 * (1 - p), 3.4 * (1 - p), "#ece4d8"); ell(x + s * 5, y + 7, 3.4 * (1 - p), 2.6 * (1 - p), "#ece4d8"); }, "#8c7c74");
        line(x + s * 6, y - 6, x + s * 11, y - 10, "#fff3a8", 2);
      }
    }
    twinkle(t, 8, 92, 16, 6, "#e8f0ff", "#4c4c70");
    twinkle(t, 32, 66, 33, 5, "#e8f0ff", "#4c4c70");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return battle_ropes_wave_hi;
},
function(){
const ballet_wrap_cardigan_hi = (() => {
  // 腰でリボンを結ぶ淡紅のバレエ巻き上着　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    knit: (x, y) => { const c = (x % 4), r = (y + (c < 2 ? c : 3 - c)) % 4; return (c === 0 ? -0.09 : 0) + (r === 0 ? -0.08 : r === 2 ? 0.06 : 0); },
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function rrPts(x, y, w, h, r) {
    const p = [];
    for (const [cx, cy, a] of [[x + w - r, y + r, -0.25], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.25], [x + r, y + r, 0.5]])
      for (let i = 0; i <= 5; i++) { const q = (a + i / 20) * TAU; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return p;
  }
  function box(x, y, w, h, r, m, o) { poly(rrPts(x, y, w, h, r), m, o); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const knit = M(["#b44c74", "#dc7498", "#f49cb4", "#ffc0cc", "#ffdce0"], TX.knit);
  const rib = M(["#9c3c68", "#c85c88", "#ec84a4", "#ffacc0", "#ffd0d8"], TX.none);
  const satin = M(["#9c2c60", "#cc4c80", "#f070a0", "#ff9cbc", "#ffd4e0"], TX.soft, 1.6);
  const lining = M(["#7c2c54", "#a04470", "#c05c88"], TX.knit);
  function ribbed(pts, r, dirX, dirY) {
    part(() => { tube(pts, r, r, rib, (len) => (len % 4 < 1.4 ? -0.17 : len % 4 < 2.6 ? 0.12 : 0)); });
  }
  function sleeve(s) {
    const q = u => 82 + s * u * 0.95;
    const p = spline([[q(27), 30], [q(45), 35], [q(57), 54], [q(65), 84], [q(70), 110], [q(68), 120], [q(53), 124], [q(48), 106], [q(41), 82], [q(32), 62], [q(27), 30]], 6);
    part(() => {
      area(p, knit, (x, y) => {
        const axis = 82 + s * (34 + Math.max(0, y - 38) * 0.275), u = Math.max(-1, Math.min(1, (x - axis) / 13));
        const fold = Math.sin((y + u * s * 9) * 0.34) * (y > 66 && y < 94 ? 0.11 : 0.025);
        return lit(u * 0.85, -0.1, Math.sqrt(1 - u * u * 0.72), 0) + 0.06 + fold;
      });
    });
    ribbed([[q(52), 121], [q(61), 120], [q(69), 117]], 6);
    curve([[q(34), 62], [q(42), 72], [q(44), 84]], "#c85c88", 1);
    curve([[q(52), 74], [q(58), 80], [q(64), 79]], "#c85c88", 1);
  }
  function body() {
    sleeve(-1); sleeve(1);
    part(() => { poly([[62, 24], [102, 24], [96, 60], [82, 82], [68, 60]], lining, { t: 0.42, g: 0.4, b: 0 }); });
    // 後ろ襟
    ribbed([[63, 28], [72, 22], [82, 20], [92, 22], [101, 28]], 4.5);
    part(() => { box(77, 27, 10, 6, 1, M(["#c8b8c0", "#ece0e4", "#fffafa"], TX.none), { t: 0.7 }); });
    line(79, 30, 84, 30, "#c85c88", 1);
    // 前身頃（右が下、左が上）
    for (const s of [1, -1]) {
      const p = s > 0
        ? [[101, 27], [113, 31], [119, 52], [113, 80], [111, 108], [114, 134], [70, 136], [62, 108], [78, 84], [93, 56]]
        : [[63, 27], [51, 31], [45, 52], [51, 80], [53, 108], [48, 134], [82, 139], [108, 134], [106, 112], [96, 94], [72, 58]];
      part(() => {
        area(p, knit, (x, y) => {
          const u = (x - 82) / 40;
          let v = lit(u * 0.72, -0.12, Math.sqrt(Math.max(0.1, 1 - u * u * 0.7)), 0) + 0.08 - (y - 70) * 0.0009;
          if (y > 90 && y < 104) v -= 0.06;
          v += Math.sin(x * 0.42 + y * 0.07) * (y > 106 ? 0.09 : 0.018);
          return v;
        });
      });
    }
    ribbed([[101, 27], [95, 46], [87, 66], [75, 84], [64, 100]], 5);
    ribbed([[63, 27], [69, 46], [78, 66], [91, 86], [104, 104]], 5.4);
    ribbed([[49, 132], [66, 136], [83, 138], [100, 136], [113, 132]], 5);
    curve([[53, 56], [55, 70], [52, 82]], "#c85c88", 1);
    curve([[111, 58], [108, 72], [112, 86]], "#c85c88", 1);
    // 腰帯
    part(() => { tube([[52, 105], [68, 108], [83, 109], [100, 108], [112, 105]], 7.5, 7.5, satin, (len, side) => (Math.abs(side) > 0.66 ? -0.1 : 0)); });
    curve([[53, 102], [68, 105], [83, 106], [100, 105], [111, 102]], "#ffd4e0", 1);
    curve([[53, 111], [68, 114], [83, 115], [100, 114], [111, 111]], "#9c2c60", 1);
  }
  function tails(s1, s2) {
    for (const [sw, x, len] of [[s1, 109, 36], [s2, 101, 32]]) {
      const pts = [[107, 108], [x + 4 + sw * 0.25, 120], [x + sw * 0.6 - (x < 105 ? 4 : -4), 108 + len * 0.7], [x + sw + (x < 105 ? 0 : 7), 108 + len]];
      part(() => { tube(pts, 3, 5.2, satin, (l) => Math.sin(l * 0.17 + sw * 0.3) * 0.16); });
      const e = pts[3];
      part(() => { poly([[e[0] - 5, e[1] - 2], [e[0] + 6, e[1] - 2], [e[0] + 7, e[1] + 7], [e[0] + 1, e[1] + 3], [e[0] - 5, e[1] + 8]], satin, { t: 0.56, g: 0.3, b: 1 }); });
    }
  }
  function bow(f) {
    for (const s of [-1, 1]) {
      const p = spline([[107, 107], [107 + s * 9, 98 - f], [107 + s * 21, 96 - f * 1.5], [107 + s * 23, 106], [107 + s * 17, 114 + f * 0.5], [107, 107]], 7);
      part(() => {
        area(p, satin, (x, y) => {
          const u = (x - 107 - s * 13) / 13, v = (y - 105) / 11;
          return lit(u * 0.7, v * 0.9, Math.sqrt(Math.max(0.1, 1 - u * u * 0.6 - v * v * 0.6)), 1.4) + 0.04;
        });
      }, "#6c1440");
      part(() => { ell(107 + s * 14, 105, 6.5, 3.4, lining, { a: s * 0.15 }); }, "#9c2c60");
      curve([[107 + s * 5, 105], [107 + s * 12, 100], [107 + s * 19, 99]], "#ffd4e0", 1);
    }
    part(() => { box(101, 101, 12, 13, 5, satin, { t: 0.6, g: 0.4, b: 2.5 }); });
    line(104, 104, 104, 110, "#ffd4e0", 1);
  }
  function draw(t, a) {
    bake("body", body);
    const s1 = Math.round(Math.sin(a * 2) * 7), s2 = Math.round(Math.sin(a * 2 - 1.3) * 6);
    bake("t" + s1 + "_" + s2, () => tails(s1, s2));
    const f = Math.round(Math.sin(a * 2 + 0.8) * 1.5);
    bake("b" + f, () => bow(f));
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, x = [23, 141, 132][i] + Math.sin(p * TAU) * 5, y = [46, 40, 118][i] + p * 18 - 8;
      if (p > 0.08 && p < 0.9) part(() => { ell(x, y, 4.2, 2.6, satin, { a: p * TAU, k: 0.14 }); }, "#b44c74");
    }
    twinkle(t, 6, 24, 24, 7);
    twinkle(t, 28, 142, 26, 6);
    twinkle(t, 40, 32, 140, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ballet_wrap_cardigan_hi;
},
function(){
const pistachio_cream_latte_hi = (() => {
  // 若草色の泡が美しいピスタチオラテ杯　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    pore: (x, y) => (noise(x * 0.3, y * 0.3) > 0.7 ? -0.1 : 0) + (noise(x * 0.09, y * 0.09) - 0.5) * 0.12,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }
  // 立ちのぼる湯気
  function steam(x, y, h, t, seed, amp) {
    part(() => {
      for (let k = 0; k < h; k += 1) {
        const ph = ((k - t * 0.75 + seed * 11) % 18 + 18) % 18;
        if (ph >= 13) continue;
        const sx = x + Math.sin(k * 0.17 - t / 48 * TAU * 2 + seed) * (amp || 4) * (0.35 + k / h);
        const r = 2.4 * Math.sin((ph + 0.6) / 14 * Math.PI) * (k > h * 0.75 ? 0.7 : 1);
        for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++)
          if (a * a + b * b <= r * r) put(Math.round(sx) + a, Math.round(y - k) + b, C(a + b > 1 ? "#dcdcf2" : "#ffffff"));
      }
    }, "#9a92b8");
  }

  const glass = M(["#5c8cac", "#8cbcd4", "#bce0ec", "#e0f4f8", "#ffffff"], TX.none, 1.6);
  const milk = M(["#c4b4a8", "#dcd0c0", "#f0e8d8", "#fcf8ec", "#ffffff"], TX.soft);
  const pista = M(["#4c7418", "#749c2c", "#9cc048", "#bedc70", "#dcf0a0"], TX.soft, 0.6);
  const coffee = M(["#5c3014", "#8c5428", "#b47c44", "#d4a46c"], TX.soft);
  const cork = M(["#5c3418", "#845028", "#ac7440", "#d09c60", "#ecc48c"], TX.pore);
  const nut = M(["#445c14", "#708c24", "#a0b83c", "#d0e068"], TX.pore, 1);
  const skinM = M(["#5c1c3c", "#843050", "#ac5468", "#cc8484"], TX.soft);
  const L = y => 40 + (y - 62) * 0.11, R = y => 122 - (y - 62) * 0.11;
  function coaster() {
    part(() => { ell(80, 142, 62, 12, cork, { k: -0.24 }); });
    part(() => { ell(80, 138, 62, 12, cork, { k: 0.04 }); });
    for (const r of [52, 46]) for (let i = 0; i < 100; i++) { const q = i / 100 * TAU; dot(80 + Math.cos(q) * r, 138 + Math.sin(q) * r * 0.19, r === 52 ? "#845028" : "#ecc48c"); }
    ell(82, 138, 40, 6, "#845028");
  }
  function handle() {
    const h = [[118, 76], [138, 74], [147, 87], [144, 103], [130, 115], [113, 120]];
    part(() => { tube(h, 7, 6, glass, (len, side) => (Math.abs(side) < 0.3 ? 0.12 : -0.08)); }, "#2c5c7c");
    curve([[122, 72], [136, 72], [144, 82]], "#ffffff", 2);
    curve([[120, 82], [133, 81], [139, 89], [137, 99], [127, 108], [116, 112]], "#5c8cac", 1);
  }
  function cup() {
    const p = [[40, 62], [122, 62], [116, 126], [112, 134], [100, 139], [62, 139], [50, 134], [46, 126]];
    part(() => { poly(p, glass, { t: 0.66, g: 0.3, b: 0 }); }, "#2c5c7c");
    const wave = (y, amp) => x => y + Math.sin(x * 0.11) * amp + (noise(x * 0.12, y) - 0.5) * 7;
    const a = wave(84, 2.4), b = wave(108, 3);
    for (let y = 68; y <= 133; y++) for (let x = Math.round(L(y) + 4); x <= R(y) - 4; x++) {
      const u = (x - 81) / ((R(y) - L(y)) / 2);
      const curveY = Math.sqrt(Math.max(0, 1 - u * u)) * 4;
      let m = milk, v = 0.66;
      if (y < a(x) + curveY) { m = pista; v = 0.64; if (y > a(x) + curveY - 4) v = 0.5; }
      else if (y < b(x) + curveY) { m = coffee; const mixv = (y - a(x)) / 24 + noise(x * 0.2, y * 0.11) - 0.5; if (mixv > 0.45) { m = milk; v = 0.42; } else v = 0.6 + noise(x * 0.13, y * 0.2) * 0.3; }
      else v = 0.7 - (y - 108) * 0.006;
      v += -u * 0.1 - u * u * u * u * 0.24 + (u < -0.5 && u > -0.72 ? 0.24 : 0);
      put(x, y, tone(m, v, x, y));
    }
    // ミルクの筋
    curve([[60, 100], [66, 92], [63, 86]], "#f0e8d8", 2);
    curve([[96, 104], [92, 96], [98, 88], [95, 83]], "#f0e8d8", 2);
    for (let y = 70; y < 128; y++) { put(L(y) + 9, y, C("#ffffff")); put(L(y) + 10, y, C("#ffffff")); if (y % 3) put(L(y) + 14, y, C("#e0f4f8")); put(R(y) - 8, y, C("#e0f4f8")); }
    curve([[47, 127], [60, 135], [81, 137], [102, 135], [115, 127]], "#e0f4f8", 2);
    curve([[52, 133], [66, 138], [96, 138], [110, 133]], "#8cbcd4", 2);
    for (const [x, y] of [[52, 76], [108, 93], [57, 118]]) { ell(x, y, 2, 2, "#ffffff"); dot(x + 1, y + 1, "#8cbcd4"); }
  }
  function foam(w) {
    part(() => { ell(81, 63, 42, 8, glass, { k: 0.1 }); }, "#2c5c7c");
    part(() => {
      ell(81, 61, 38, 9 + w * 0.3, pista, { k: -0.06 });
      ell(63, 56 - w, 18, 13 + w * 0.6, pista);
      ell(99, 56 + w * 0.4, 19, 12 - w * 0.4, pista);
      ell(81, 47 - w, 24, 18 + w * 0.8, pista, { k: 0.02 });
    });
    curve([[50, 62], [62, 66], [74, 62], [88, 67], [102, 62], [112, 64]], "#749c2c", 1);
    curve([[64, 44 - w], [70, 36 - w], [80, 33 - w * 1.8]], "#f4ffc8", 2);
    for (const [x, y] of [[55, 53], [68, 60], [96, 58], [108, 57], [92, 46]]) { ell(x, y - w * 0.5, 2.6, 2.2, "#bedc70"); dot(x - 1, y - w * 0.5 - 1, "#f4ffc8", 2); }
    const bits = [[72, 39, 5, 0], [85, 36, 4.4, 1], [93, 44, 5, 2], [79, 49, 4, 3], [65, 49, 4.4, 4], [101, 53, 3.6, 5], [87, 55, 3, 6], [74, 57, 3, 7]];
    for (const [x, y, r, n] of bits) {
      const yy = y - w;
      part(() => {
        poly([[x - r, yy + 1], [x - r * 0.3, yy - r], [x + r, yy - r * 0.4], [x + r * 0.6, yy + r * 0.8]], nut, { t: 0.56, g: 0.4, b: 1.4 });
      }, "#2c3c08");
      if (n % 2) line(x - 1, yy, x + 2, yy - 2, "#8c4c6c", 2); else dot(x - 1, yy - 2, "#f4ffc8", 2);
    }
    for (let i = 0; i < 40; i++) { const x = 52 + hash(i, 12) * 58, y = 46 + hash(13, i) * 18 - w * 0.6; dot(x, y, i % 3 ? "#749c2c" : "#f4ffc8", 1); }
  }
  function extras() {
    for (const [x, y, q] of [[24, 140, -0.4], [137, 144, 0.5]]) {
      part(() => { ell(x, y, 10, 7, M(["#8c7450", "#bca478", "#e0cca0", "#f8ecc8"], TX.wood), { a: q }); });
      part(() => { ell(x + 1, y - 1, 6.4, 4, skinM, { a: q }); });
      ell(x + 3, y - 1, 4, 2.6, nut, { a: q });
    }
    part(() => { ell(38, 149, 6, 3.6, nut, { a: 0.2 }); });
  }
  function draw(t, a) {
    bake("coaster", coaster);
    bake("handle", handle);
    bake("cup", cup);
    const w = Math.round(Math.sin(a * 2) * 2);
    bake("f" + w, () => foam(w));
    bake("extra", extras);
    steam(60, 40, 26, t, 0.4, 5);
    steam(82, 28, 17, t, 2.6, 5);
    steam(104, 40, 26, t, 4.8, 5);
    twinkle(t, 14, 48, 80, 6);
    twinkle(t, 36, 108, 120, 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pistachio_cream_latte_hi;
},
function(){
const enamel_peacock_brooch_hi = (() => {
  // 青緑の七宝羽根が広がる華麗な孔雀ブローチ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    none: () => 0,
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    brush: (x, y) => (noise((x + y) * 0.9, (x - y) * 0.07) - 0.5) * 0.11,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const gold = M(["#7c4808", "#ac7410", "#dca824", "#fcd44c", "#fff098"], TX.brush, 1.4);
  const sapph = M(["#0c1464", "#14289c", "#1c4cd0", "#2c80f0", "#7cc0ff"], TX.none, 1.8);
  const jade = M(["#044438", "#087058", "#12a07c", "#34cc9c", "#a0f4cc"], TX.none, 1.8);
  const teal = M(["#043c60", "#086488", "#1098b0", "#40c8cc", "#b0f4ec"], TX.none, 1.8);
  const ruby = M(["#5c0424", "#9c0c34", "#dc1c4c", "#ff5c7c", "#ffc0cc"], TX.none, 2);
  const BX = 82, BY = 110;
  const FEATHERS = [];
  for (let i = 0; i < 9; i++) {
    const q = -Math.PI - 0.09 + i * (Math.PI + 0.18) / 8;
    const len = 76 - Math.abs(i - 4) * 2.6;
    FEATHERS.push({ q: q, len: len, ex: BX + Math.cos(q) * len * 0.95, ey: BY + Math.sin(q) * len * 0.98, i: i });
  }
  function gem(x, y, r, m) {
    part(() => { ell(x, y, r + 2.4, r + 2.4, gold); }, "#4c2404");
    ell(x, y, r, r, m);
    ell(x - r * 0.35, y - r * 0.4, r * 0.32, r * 0.24, "#ffffff");
  }
  function feather(f) {
    const c = Math.cos(f.q), s = Math.sin(f.q), n = (u, v) => [BX + c * u * 0.95 - s * v, BY + s * u * 0.98 + c * v];
    const L = f.len, m = f.i % 2 ? jade : teal;
    const p = spline([n(8, -3), n(L * 0.5, -9), n(L - 17, -14), n(L - 4, -13), n(L + 5, 0), n(L - 4, 13), n(L - 17, 14), n(L * 0.5, 9), n(8, 3)], 5);
    part(() => {
      area(p, gold, (x, y) => 0.58 - ((x - BX) + (y - BY)) * 0.0022 + Math.sin(Math.hypot(x - BX, y - BY) * 0.7) * 0.07);
    }, "#4c2404");
    const inner = spline([n(14, -1), n(L * 0.5, -6.5), n(L - 17, -11.5), n(L - 5, -10), n(L + 2, 0), n(L - 5, 10), n(L - 17, 11.5), n(L * 0.5, 6.5), n(14, 1)], 5);
    area(inner, m, (x, y) => {
      const u = (x - BX) * c + (y - BY) * s, v = -(x - BX) * s + (y - BY) * c;
      return 0.34 + (u / L) * 0.26 + (v < 0 ? 0.12 : -0.06) + (((u - Math.abs(v) * 1.3) % 8 + 8) % 8 < 1.6 ? 0.22 : 0);
    });
    const a = n(12, 0), b = n(L - 22, 0);
    line(a[0], a[1], b[0], b[1], "#fcd44c", 2);
    const e = [f.ex, f.ey];
    part(() => { ell(e[0], e[1], 10.5, 10.5, gold); }, "#4c2404");
    ell(e[0], e[1], 8.6, 8.6, jade, { k: 0.1 });
    ell(e[0] - c * 0.8, e[1] - s * 0.8, 6.4, 6.4, "#e8b82c");
    ell(e[0] - c * 1.2, e[1] - s * 1.2, 5, 5, sapph);
    ell(e[0] - c * 1.8, e[1] - s * 1.8, 2.6, 2.6, "#0c0c44");
    dot(e[0] - 4, e[1] - 4, "#ffffff", 2);
  }
  function fan() {
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) feather(FEATHERS[i]);
    for (let i = 0; i < 8; i++) { const q = -Math.PI + 0.12 + i * (Math.PI - 0.24) / 7; gem(BX + Math.cos(q) * 36, BY + Math.sin(q) * 36, 2.2, i % 2 ? ruby : teal); }
    part(() => { for (let i = 0; i <= 40; i++) { const q = -Math.PI - 0.06 + i / 40 * (Math.PI + 0.12); ell(BX + Math.cos(q) * 29, BY + Math.sin(q) * 29, 2.4, 2.4, gold); } }, "#4c2404");
  }
  function base() {
    // 下部の唐草細工
    for (const s of [-1, 1]) {
      part(() => {
        tube([[82, 137], [82 + s * 24, 143], [82 + s * 47, 137], [82 + s * 57, 123], [82 + s * 49, 115], [82 + s * 41, 122], [82 + s * 46, 128]], 4.6, 2.6, gold, (len) => (len % 6 < 1.4 ? -0.16 : 0));
      }, "#4c2404");
      part(() => { tube([[82 + s * 14, 134], [82 + s * 28, 126], [82 + s * 39, 112], [82 + s * 52, 108]], 3.4, 1.8, gold); }, "#4c2404");
      gem(82 + s * 27, 141, 3, teal);
      gem(82 + s * 55, 108, 2.4, jade);
    }
    gem(82, 143, 6.4, ruby);
  }
  function bird() {
    part(() => { ell(BX, 114, 19, 24, sapph); }, "#4c2404");
    for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) {
      const x = BX + i * 7 + (j % 2) * 3.5, y = 112 + j * 6;
      if (Math.abs(x - BX) > 15 - j) continue;
      curve([[x - 3, y], [x, y + 3], [x + 3, y]], j % 2 ? "#34cc9c" : "#2c80f0", 1);
    }
    for (const s of [-1, 1]) {
      part(() => { poly([[BX + s * 12, 102], [BX + s * 24, 112], [BX + s * 22, 128], [BX + s * 9, 136], [BX + s * 13, 118]], gold, { t: 0.56, g: 0.3, b: 2 }); }, "#4c2404");
      for (let k = 0; k < 3; k++) line(BX + s * 15, 110 + k * 7, BX + s * 21, 115 + k * 6, "#087058", 2);
    }
    part(() => { tube([[82, 104], [80, 92], [82, 80], [84, 72]], 8.6, 6, sapph); }, "#4c2404");
    for (let y = 78; y < 102; y += 5) curve([[78, y], [82, y + 2], [86, y]], "#40c8cc", 1);
    for (const [x, y] of [[73, 50], [83, 45], [94, 49]]) {
      line(84, 65, x, y, "#ac7410", 2);
      gem(x, y, 2.6, teal);
    }
    part(() => { ell(84, 68, 11, 10, sapph, { k: 0.04 }); }, "#4c2404");
    part(() => { poly([[93, 65], [106, 72], [93, 74]], gold, { t: 0.62, g: 0.4, b: 1.5 }); }, "#4c2404");
    curve([[80, 63], [86, 61], [93, 64]], "#e0fcff", 2);
    curve([[80, 73], [86, 74], [92, 71]], "#e0fcff", 2);
    ell(87, 67, 3, 3, "#14082c"); dot(86, 65, "#ffffff", 2);
  }
  function draw(t, a) {
    bake("fan", fan);
    bake("base", base);
    bake("bird", bird);
    for (let i = 0; i < 9; i++) {
      const k = (t - i * 4 - 2 + 48) % 48;
      if (k < 9) {
        const f = FEATHERS[i];
        for (let j = 0; j < 48; j++) { const q = j / 48 * TAU; dot(f.ex + Math.cos(q) * 11, f.ey + Math.sin(q) * 11, "#fffce0"); }
        spark(f.ex - 3, f.ey - 3, Math.sin((k + 0.5) / 9 * Math.PI) * 9);
      }
    }
    // 胸の輝き
    const s = 92 + t * 2;
    for (let y = 92; y < 138; y++) for (let d = 0; d < 3; d++) {
      const x = s - (y - 92) * 0.5 - 14 + d;
      if (Math.hypot((x - BX) / 17, (y - 114) / 22) < 1 && (x + y) % 2 === 0) dot(x, y, "#b0e4ff");
    }
    twinkle(t, 40, 82, 143, 7);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return enamel_peacock_brooch_hi;
},
function(){
const shellac_amber_flakes_hi = (() => {
  // 琥珀色に輝く天然ラック貝のシェラック片　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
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
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 面取り付き多角形。t=基準の明るさ g=左上→右下の傾き b=面取り幅
  function poly(p, m, o) {
    o = o || {};
    if (typeof m === "string") { const c = C(m); scan(p, (x, y) => put(x, y, c)); return; }
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.28 : o.g, bv = o.b === undefined ? 1.6 : o.b;
    scan(p, (x, y) => {
      let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
      if (bv) {
        if (!inside(p, x - bv, y - bv)) t += 0.2;
        else if (!inside(p, x + bv, y + bv)) t -= 0.2;
      }
      put(x, y, tone(m, t, x, y));
    });
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  function curve(p, c, w) { const s = spline(p, 9); for (let i = 1; i < s.length; i++) line(s[i - 1][0], s[i - 1][1], s[i][0], s[i][1], c, w); }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function spark(x, y, r, c, edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const col = C(c || "#fff3a8"), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const cc = Math.abs(i) > r / 2 ? col : w; put(x + i, y, cc); put(x, y + i, cc); }
      if (r > 3) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) put(x + i, y + j, w);
    }, edge || "#b4721e");
  }
  function twinkle(t, at, x, y, r, c, edge) { const k = (t - at + 48) % 48; if (k < 10) spark(x, y, r * Math.sin((k + 0.5) / 10 * Math.PI), c, edge); }

  const AMB = [
    M(["#4c0c08", "#7c1c08", "#b43c08", "#e06410", "#fc9824"], TX.soft, 1.6),
    M(["#6c1c04", "#a43c04", "#d46408", "#f89418", "#ffc43c"], TX.soft, 1.6),
    M(["#8c3c04", "#bc6404", "#e89010", "#ffbc28", "#ffe064"], TX.soft, 1.6),
    M(["#380408", "#5c0c0c", "#8c1c10", "#bc3414", "#e45c1c"], TX.soft, 1.6)
  ];
  const tray = M(["#3c2430", "#5c3c48", "#7c5860", "#a07c7c", "#c4a49c"], TX.wood);
  // 薄く不規則なガラス片
  function flake(x, y, r, rot, n, squash, lift) {
    const m = AMB[n], pts = [];
    const sides = 5 + (hash(x | 0, y | 0) * 3 | 0);
    for (let i = 0; i < sides; i++) {
      const q = rot + i / sides * TAU, rr = r * (0.66 + hash(i + (x | 0), y | 0) * 0.55);
      pts.push([x + Math.cos(q) * rr, y + Math.sin(q) * rr * squash + Math.cos(q) * lift]);
    }
    part(() => { poly(pts.map(p => [p[0] + 0.6, p[1] + 3.2]), m, { t: 0.2, g: 0.1, b: 0 }); poly(pts, m, { t: 0.3, g: 0, b: 0 }); }, "#2c0404");
    area(pts, m, (a, b) => {
      const u = (a - x) / r, v = (b - y) / (r * squash);
      return 0.56 - u * 0.1 - v * 0.1 + Math.max(0, 1 - Math.hypot(u - 0.3, v - 0.35) * 1.5) * 0.4 + (noise(a * 0.13 + rot, b * 0.13) - 0.5) * 0.34;
    });
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], lx = (p[0] + q[0]) / 2 - x, ly = (p[1] + q[1]) / 2 - y;
      if (lx + ly * 2 < 0) line(p[0], p[1], q[0], q[1], m.r[m.r.length - 2], 1);
    }
    const a = pts[1], b = pts[3];
    curve([[x + (a[0] - x) * 0.7, y + (a[1] - y) * 0.7], [x + 1, y - 1], [x + (b[0] - x) * 0.6, y + (b[1] - y) * 0.6]], n === 3 ? "#bc3414" : "#ffc43c", 1);
    line(x - r * 0.5, y - r * squash * 0.2, x - r * 0.15, y - r * squash * 0.52, "#fff4c0", 2);
  }
  function dish() {
    part(() => { ell(82, 132, 72, 19, tray, { k: -0.16 }); });
    part(() => { ell(82, 128, 72, 19, tray, { k: 0.06 }); });
    ell(82, 128, 65, 15, tray, { k: -0.14 });
    curve([[18, 124], [34, 114], [60, 111]], "#c4a49c", 2);
    ell(82, 130, 56, 11, "#8c3420");
    ell(82, 129, 44, 8, "#bc5424");
  }
  function pile() {
    const rows = [
      [66, 2, 9, 15], [83, 3, 16, 15], [98, 4, 29, 16], [111, 6, 46, 16], [123, 7, 55, 16], [132, 6, 46, 13]
    ];
    let i = 0;
    for (const [y, count, half, r] of rows) {
      for (let k = 0; k < count; k++) {
        const u = count === 1 ? 0 : k / (count - 1) * 2 - 1;
        const x = 82 + u * half + (hash(i, 5) - 0.5) * 9, yy = y + (hash(7, i) - 0.5) * 7 + u * u * 3;
        flake(x, yy, r * (0.86 + hash(i, i) * 0.28), hash(i, 2) * TAU, [1, 0, 2, 0, 1, 3][(i * 5 + (hash(i, 9) * 3 | 0)) % 6], 0.66, (hash(3, i) - 0.5) * 9);
        i++;
      }
    }
    flake(80, 54, 13, 0.6, 2, 0.72, 6);
    flake(96, 70, 11, 2.2, 1, 0.8, -7);
    flake(58, 86, 12, 4.1, 2, 0.74, 5);
    for (const [x, y, r, n] of [[22, 144, 7, 1], [36, 148, 4.6, 2], [142, 144, 6.6, 0], [128, 149, 4, 2], [149, 132, 3.4, 1]]) flake(x, y, r, x, n, 0.6, 2);
  }
  function draw(t, a) {
    bake("dish", dish);
    bake("pile", pile);
    // 透過光のきらめきが山を横切る
    const sweep = t * 6 - 60;
    for (let y = 44; y < 146; y++) for (let d = 0; d < 9; d++) {
      const x = sweep + (146 - y) * 0.7 + d;
      if (x < 16 || x > 148) continue;
      const i = y * N + (x | 0), c = g[i];
      if (c && (c & 255) > 110 && (c >> 16 & 255) < 140) g[i] = mix(c, C("#ffe890"), d > 1 && d < 7 ? 0.42 : 0.2);
    }
    // 隙間の赤い透過光
    for (let i = 0; i < 9; i++) {
      const x = 46 + hash(i, 50) * 72, y = 82 + hash(51, i) * 48, p = (t + i * 11) % 24;
      if (p < 12) { const s = p < 3 || p > 8 ? 1 : 2; dot(x, y, "#fff0a8", s + 1); if (s > 1) for (const [dx, dy] of [[-3, 0], [5, 0], [0, -3], [1, 5]]) dot(x + dx, y + dy, "#ffbc48"); }
    }
    const lift = Math.round(Math.sin(a * 2) * 4);
    bake("fl1", () => flake(38, 56, 9, 1.1, 1, 0.7, 4), 0, lift);
    bake("fl2", () => flake(128, 50, 7.4, 3.3, 2, 0.68, -3), 0, -lift);
    bake("fl3", () => flake(114, 30, 5, 0.2, 0, 0.7, 2), 0, Math.round(Math.sin(a * 2 + 1.5) * 3));
    twinkle(t, 4, 76, 50, 9);
    twinkle(t, 18, 112, 92, 7);
    twinkle(t, 32, 42, 104, 8);
    twinkle(t, 41, 130, 46, 5);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shellac_amber_flakes_hi;
},
function(){
const bombo_leguero_drum_hi = (() => {
  // 毛皮縁と紐締めの南米大太鼓ボンボレグエロ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N * N);
  const baked = new Map(), hexes = {}, pool = [];
  let g = fb, x0b = N, y0b = N, x1b = 0, y1b = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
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
  // 質感（明るさの増減）
  const TX = {
    soft: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.1,
    wood: (x, y) => { const w = y * 0.55 + noise(x * 0.04, y * 0.12) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
    fur: (x, y) => (noise(x * 0.8 + y * 0.2, y * 0.22) - 0.5) * 0.28 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.12,
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (noise(x * 0.11, y * 0.11) - 0.5) * 0.1,
  };
  // 材質：暗い順の色から階調を作る
  function M(list, tex, spec) {
    const src = list.map(C);
    src.unshift(mix(src[0], C("#1e0c34"), 0.34));
    src.push(mix(src[src.length - 1], C("#fffcee"), 0.55));
    const r = [];
    for (let i = 0; i < src.length - 1; i++) r.push(src[i], mix(src[i], src[i + 1], 0.5));
    r.push(src[src.length - 1]);
    return { r: r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, t, x, y) {
    const n = m.r.length;
    t += m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.055;
    const k = Math.floor(t * n);
    return m.r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    x |= 0; y |= 0;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < x0b) x0b = x;
    if (x > x1b) x1b = x;
    if (y < y0b) y0b = y;
    if (y > y1b) y1b = y;
  }
  function dot(x, y, c, s) {
    const col = typeof c === "string" ? C(c) : c; s = s || 1;
    const a = Math.round(x), b = Math.round(y);
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(a + i, b + j, col);
  }
  // 法線から明るさ（左上手前の光）
  function lit(nx, ny, nz, spec) {
    const l = -0.46 * nx - 0.58 * ny + 0.67 * nz;
    let t = 0.2 + 0.66 * (l > 0 ? l : 0);
    if (ny > 0.55 && nz < 0.6) t += 0.09;
    if (spec) { const h = -0.25 * nx - 0.32 * ny + 0.91 * nz; if (h > 0.95) t += (h - 0.95) * 9 * spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), k = o.k || 0;
    const flat = typeof m === "string" ? C(m) : 0;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        const nx = u * ca - v * sa, ny = u * sa + v * ca;
        put(x, y, tone(m, lit(nx, ny, Math.sqrt(1 - d), m.spec) + k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m, k) {
    const flat = typeof m === "string" ? C(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, lit(ex / w, ey / w, Math.sqrt(1 - d), m.spec) + (k || 0), x, y));
      }
    }
  }
  function scan(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.3); x <= Math.floor(xs[i + 1] + 0.3); x++) fn(x, y);
      }
    }
  }
  // 明るさを関数で決める面（null で抜き）
  function area(p, m, fn) { scan(p, (x, y) => { const t = fn(x, y); if (t !== null) put(x, y, tone(m, t, x, y)); }); }
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
    }
  }
  function spline(p, n) {
    const r = []; n = n || 10;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        r.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    r.push(p[p.length - 1]);
    return r;
  }
  // 太さの変わる管。fx(長さ, 横位置) で模様の明暗を足す
  function tube(pts, r0, r1, m, fx) {
    const s = spline(pts, 6), lens = [0];
    for (let i = 1; i < s.length; i++) lens.push(lens[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    const total = lens[s.length - 1] || 1, list = [];
    const z = tube.z || (tube.z = new Float32Array(N * N).fill(9)), h = tube.h || (tube.h = new Float32Array(N * N * 4));
    for (let i = 1; i < s.length; i++) {
      const x0 = s[i - 1][0], y0 = s[i - 1][1], x1 = s[i][0], y1 = s[i][1], dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, q = Math.sqrt(L);
      const w = r0 + (r1 - r0) * lens[i] / total;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y1) - w)); y <= Math.min(N - 3, Math.ceil(Math.max(y0, y1) + w)); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x1) - w)); x <= Math.min(N - 3, Math.ceil(Math.max(x0, x1) + w)); x++) {
          let u = ((x - x0) * dx + (y - y0) * dy) / L;
          u = u < 0 ? 0 : u > 1 ? 1 : u;
          const ex = x - x0 - u * dx, ey = y - y0 - u * dy, d = Math.sqrt(ex * ex + ey * ey) / w;
          const k = y * N + x;
          if (d > 1 || d >= z[k]) continue;
          if (z[k] === 9) list.push(k);
          z[k] = d;
          h[k * 4] = ex / w; h[k * 4 + 1] = ey / w; h[k * 4 + 2] = lens[i - 1] + u * q; h[k * 4 + 3] = (ex * dy - ey * dx) / q / w;
        }
      }
    }
    for (const k of list) {
      const d = z[k], x = k % N, y = (k / N) | 0;
      z[k] = 9;
      let t = lit(h[k * 4], h[k * 4 + 1], Math.sqrt(Math.max(0, 1 - d * d)), m.spec);
      if (fx) t += fx(h[k * 4 + 2], h[k * 4 + 3], x, y);
      put(x, y, tone(m, t, x, y));
    }
  }
  const inks = new Map();
  function ink(c) { let v = inks.get(c); if (v === undefined) inks.set(c, v = mix(c, C("#220e30"), 0.74)); return v; }
  // 別の層に描き、輪郭を付けて重ねる。edge=輪郭色(省略時は隣の色を暗くする、"" でなし)
  function part(fn, edge) {
    const prev = g, buf = pool.pop() || new Uint32Array(N * N);
    const a = x0b, b = y0b, c = x1b, d = y1b;
    x0b = y0b = N; x1b = y1b = 0;
    g = buf; fn(); g = prev;
    const e = edge ? C(edge) : 0;
    for (let y = y0b - 1; y <= y1b + 1; y++) {
      for (let x = x0b - 1, i = y * N + x; x <= x1b + 1; x++, i++) {
        if (buf[i]) { g[i] = buf[i]; buf[i] = 0; continue; }
        if (edge === "") continue;
        const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (n) g[i] = e || ink(n);
      }
    }
    for (let y = y0b; y <= y1b; y++) buf.fill(0, y * N + x0b, y * N + x1b + 1);
    x0b = Math.min(a, x0b); y0b = Math.min(b, y0b); x1b = Math.max(c, x1b); y1b = Math.max(d, y1b);
    pool.push(buf);
  }
  // 一度だけ描いて使い回す部品
  function bake(key, fn, dx, dy) {
    let s = baked.get(key);
    if (!s) {
      const prev = g, buf = new Uint32Array(N * N);
      g = buf; fn(); g = prev;
      const idx = [], col = [];
      for (let i = 0; i < buf.length; i++) if (buf[i]) { idx.push(i); col.push(buf[i]); }
      baked.set(key, s = { idx: Int32Array.from(idx), col: Uint32Array.from(col) });
    }
    const d = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }

  const trunk = M(["#4c200c", "#743814", "#a45820", "#cc8034", "#ecac58"], TX.woodV, 0.6);
  const hide = M(["#a48c74", "#c8b498", "#e4d4b8", "#f8ecd4", "#fffaec"], TX.fur);
  const patch = M(["#3c1c10", "#60301a", "#884c28", "#ac7044"], TX.fur);
  const hoop = M(["#5c2c14", "#8c4820", "#bc7030", "#e09c50"], TX.wood, 0.8);
  const thong = M(["#6c4420", "#a47438", "#d4a860", "#f8d898"], TX.leather, 0.5);
  const stick = M(["#5c2810", "#904818", "#c47428", "#eca448", "#ffd484"], TX.wood, 1);
  const felt = M(["#5c0c18", "#9c1c24", "#d03c30", "#f46c48"], TX.fur);
  const CX = 82, TOP = 70, BOT = 123, RX = 58, RY = 17;
  const arc = (y, rx, ry, a0, a1) => { const p = []; for (let i = 0; i <= 24; i++) { const q = a0 + (a1 - a0) * i / 24; p.push([CX + Math.cos(q) * rx, y + Math.sin(q) * ry]); } return p; };
  function furry(x, y, rx, ry, n, m, seed, len) {
    for (let i = 0; i < n; i++) {
      const q = i / n * TAU, x0 = x + Math.cos(q) * rx, y0 = y + Math.sin(q) * ry, l = (len || 3) + hash(i, seed) * 3;
      line(x0, y0, x0 + Math.cos(q) * l * 0.8 + (hash(seed, i) - 0.5) * 2, y0 + Math.sin(q) * l * 0.5 + 2, m.r[3 + (hash(i, i + seed) * 6 | 0)], 1);
    }
  }
  function drum() {
    // くり抜き丸太の胴
    const body = arc(TOP, RX, RY, Math.PI, 0).reverse();
    const side = [[CX + RX + 3, 96], [CX + RX, BOT]].concat(arc(BOT, RX, RY, 0, Math.PI), [[CX - RX - 3, 96]]);
    part(() => {
      area(arc(TOP, RX, RY, 0, Math.PI).reverse().concat(side), trunk, (x, y) => {
        const u = Math.max(-1, Math.min(1, (x - CX) / (RX + 3)));
        return lit(u * 0.93, 0, Math.sqrt(1 - u * u * 0.86), 0.5) + 0.1 + ((Math.abs(x - CX - 24) < 2 || Math.abs(x - CX + 37) < 1) && y % 11 > 3 ? -0.14 : 0);
      });
    });
    for (const [x, y] of [[50, 106], [112, 114]]) { ell(x, y, 3.4, 5, trunk, { k: -0.25 }); ell(x, y, 1.4, 2.4, "#4c200c"); }
    // 紐締め（ジグザグ）
    const up = [], dn = [];
    for (let i = 0; i <= 7; i++) { const q = Math.PI - 0.06 - i * (Math.PI - 0.12) / 7; up.push([CX + Math.cos(q) * (RX + 1), TOP + Math.sin(q) * RY + 7]); }
    for (let i = 0; i < 7; i++) { const q = Math.PI - 0.06 - (i + 0.5) * (Math.PI - 0.12) / 7; dn.push([CX + Math.cos(q) * (RX + 1), BOT + Math.sin(q) * RY - 5]); }
    for (let i = 0; i < 7; i++) {
      for (const [a, b] of [[up[i], dn[i]], [dn[i], up[i + 1]]]) {
        part(() => { cap(a[0], a[1], b[0], b[1], 2, 2, thong); }, "#3c1c0c");
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = (up[i][0] + up[i + 1][0]) / 2 * 0.5 + dn[i][0] * 0.5, y = (up[i][1] + dn[i][1]) / 2 + 2;
      part(() => { ell(x, y, 3.4, 4.4, thong, { k: -0.08 }); }, "#3c1c0c");
      line(x - 3, y - 1, x + 3, y, "#f8d898", 1);
    }
    // 下の枠と毛皮
    part(() => { tube(arc(BOT + 2, RX + 2, RY + 1, Math.PI, 0), 6, 6, hoop); });
    part(() => { tube(arc(BOT + 9, RX - 1, RY - 1, Math.PI - 0.08, 0.08), 3.6, 3.6, hide, (len) => (noise(len * 0.07, 4) > 0.6 ? -0.34 : 0)); });
    for (let i = 0; i < 60; i++) { const q = 0.1 + i / 60 * (Math.PI - 0.2), x = CX + Math.cos(q) * (RX - 1), y = BOT + 10 + Math.sin(q) * (RY - 1); line(x, y, x + (hash(i, 3) - 0.5) * 3, y + 3 + hash(3, i) * 3, i % 3 ? "#c8b498" : "#884c28", 1); }
    // 上の打面
    part(() => { ell(CX, TOP, RX + 5, RY + 4, hoop); });
    part(() => { ell(CX, TOP - 2, RX + 1, RY + 1, hide, { k: -0.02 }); }, "#4c2414");
    furry(CX, TOP - 2, RX, RY, 110, hide, 5, 2);
    for (let y = TOP - 17; y < TOP + 14; y++) for (let x = CX - RX + 4; x < CX + RX - 3; x++) {
      const u = (x - CX) / (RX - 3), v = (y - TOP + 2) / (RY - 2);
      if (u * u + v * v > 1) continue;
      const n = noise(x * 0.075 + 4, y * 0.13 + 1) + (noise(x * 0.3, y * 0.4) - 0.5) * 0.24;
      if (n > 0.63) put(x, y, tone(patch, 0.56 - u * 0.12 - v * 0.14, x, y));
      else if (n > 0.59) put(x, y, tone(hide, 0.36, x, y));
    }
    for (let i = 0; i < 26; i++) { const q = i / 26 * TAU; const x = CX + Math.cos(q) * (RX + 3), y = TOP - 1 + Math.sin(q) * (RY + 2.4); ell(x, y, 1.6, 1.6, "#3c1c0c"); dot(x - 1, y - 1, "#f8d898"); }
    for (const i of [1, 2, 3, 4, 5, 6]) part(() => { ell(up[i][0], up[i][1] - 1, 3.2, 3, thong); }, "#3c1c0c");
  }
  function mallet(s, h) {
    // h=0 で打面に接触、1 で振り上げ
    const hx = CX + s * (24 + h * 7), hy = TOP - 7 - h * 27;
    const tx = CX + s * (66 + h * 3), ty = TOP - 24 - h * 32;
    part(() => { cap(hx, hy, tx, ty, 3, 4.2, stick); });
    part(() => { cap(tx - s * 9, ty + 4, tx, ty, 4.8, 4.8, thong); }, "#3c1c0c");
    for (let k = 2; k < 10; k += 3) line(tx - s * k - 3, ty + k * 0.45 - 3, tx - s * k + 2, ty + k * 0.45 + 3, "#6c4420", 1);
    part(() => { ell(hx, hy, 8.4, 7.6, felt); });
    line(hx + s * 5, hy - 5, hx + s * 6, hy + 4, "#f8d898", 2);
  }
  function draw(t, a) {
    bake("drum", drum);
    const beat = (p) => (p < 3 ? [0, 0.1, 0.35][p] : p < 16 ? 0.35 + 0.65 * Math.sin((p - 3) / 13 * Math.PI * 0.5) : 1 - Math.pow((p - 16) / 8, 2));
    const p1 = t % 24, p2 = (t + 12) % 24;
    for (const [s, p] of [[-1, p1], [1, p2]]) {
      if (p < 11) {
        const x = CX + s * 24, r = 6 + p * 3.6;
        for (let i = 0; i < 100; i++) {
          const q = i / 100 * TAU, px = x + Math.cos(q) * r, py = TOP - 3 + Math.sin(q) * r * 0.36;
          const u = (px - CX) / (RX - 1), v = (py - TOP + 2) / (RY - 1);
          if (u * u + v * v < 1 && !(p > 6 && i % 3 === 0)) dot(px, py, p < 6 ? "#ffffff" : "#8c6c54", p < 6 ? 2 : 1);
        }
      }
    }
    const levels = [Math.round(beat(p1) * 12), Math.round(beat(p2) * 12)];
    bake("m0_" + levels[0], () => mallet(-1, levels[0] / 12));
    bake("m1_" + levels[1], () => mallet(1, levels[1] / 12));
    for (const [s, p] of [[-1, p1], [1, p2]]) {
      if (p < 5) {
        const x = CX + s * 24, y = TOP - 8;
        part(() => { for (let i = 0; i < 4; i++) { const q = -Math.PI * 0.85 + i * Math.PI * 0.23; line(x + Math.cos(q) * (11 + p), y + Math.sin(q) * (9 + p), x + Math.cos(q) * (16 + p * 1.6), y + Math.sin(q) * (13 + p * 1.6), "#fff3a8", 2); } }, "#b4721e");
      }
      // 響きの波紋
      if (p > 1 && p < 17) {
        const r = 66 + p * 0.35;
        part(() => {
          for (let q = -0.3; q <= 0.3; q += 0.018) dot(CX + s * Math.cos(q) * r, 104 + Math.sin(q) * (24 + p * 1.4), p < 9 ? "#ffd470" : "#e8b890", p < 9 ? 2 : 1);
        }, "#8c5424");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); g = fb;
    draw(t, t / 48 * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bombo_leguero_drum_hi;
}
]);
