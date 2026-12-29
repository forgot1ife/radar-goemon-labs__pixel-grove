window.pixelBatch("7781-hi",[
function(){
const food_khao_soi_noodle_hi = (() => {
  // パリパリ揚げ麺が山盛りの黄金カオソーイ麺　12fps・48コマ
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

  const china = M(["#8f8cb4", "#b9b8d6", "#dddcee", "#f4f3fa", "#ffffff"], TX.soft, 0.8);
  const cobalt = M(["#14286c", "#1f46a0", "#2f6ccc", "#54a0ec"], TX.soft, 0.8);
  const curry = M(["#8a3c0c", "#bc5c0c", "#e28414", "#f6a822", "#ffcb48"], TX.soft, 1);
  const crisp = M(["#8c4a10", "#bc761a", "#e4a42c", "#fccb4e", "#ffe88c"], TX.pore, 0.6);
  const soft = M(["#a87818", "#d4a42c", "#f0c850", "#ffe47c"], TX.none, 0.6);
  const onion = M(["#56104c", "#8a2070", "#b83c94", "#dc74b8"], TX.none, 0.8);
  const lime = M(["#2c6418", "#4c8c1c", "#7cb428", "#b0d844"], TX.pore, 0.7);
  const leaf = M(["#14501c", "#247028", "#3c9434", "#6cbc48"], TX.soft);
  const chicken = M(["#6c2408", "#98400c", "#c06018", "#e08828"], TX.pore, 0.7);
  function back() {
    part(() => { ell(82, 93, 68, 24, china, { k: 0.04 }); });
    ell(82, 93, 64, 20.5, cobalt, { k: -0.02 });
    ell(82, 95, 59, 18, curry, { k: -0.1 });
    // 汁の表面の油膜
    for (let i = 0; i < 80; i++) {
      const q = hash(i, 4) * TAU, r = Math.sqrt(hash(5, i)), x = 82 + Math.cos(q) * r * 54, y = 96 + Math.sin(q) * r * 14;
      if (i % 4) ell(x, y, 1.4 + hash(i, i) * 2, 1, i % 2 ? "#f89a1c" : "#d8640c"); else { ell(x, y, 2, 1.4, "#e2500c"); dot(x - 1, y - 1, "#ffd870"); }
    }
    for (let k = 0; k < 9; k++) {
      const y = 90 + k * 2.4, x = 30 + (k % 3) * 8;
      tube([[x, y], [x + 16, y - 5], [x + 34, y + 3], [x + 52, y - 3], [x + 70, y + 2], [x + 90, y - 4]], 1.8, 1.8, soft);
    }
  }
  function pile() {
    // 具の鶏肉
    part(() => { ell(46, 92, 15, 10, chicken, { a: -0.3 }); });
    line(39, 89, 52, 86, "#f0a840", 2); line(42, 95, 54, 92, "#6c2408", 1);
    // 揚げ麺の山
    part(() => { ell(83, 79, 34, 19, crisp, { k: -0.22 }); });
    for (let i = 0; i < 62; i++) {
      const u = hash(i, 21) * 2 - 1, h = hash(22, i);
      const top = (1 - i / 62) * 0.3;
      const cy = 90 - (i / 62) * 36 - h * 6 + top * 4, half = 36 * (1 - (i / 62) * 0.72);
      const cx = 83 + u * half;
      const q = hash(i, 23) * Math.PI - Math.PI / 2, L = 9 + hash(24, i) * 9;
      const dx = Math.cos(q) * L, dy = Math.sin(q) * L * 0.55;
      const bend = (hash(i, 25) - 0.5) * 16;
      part(() => {
        tube([[cx - dx, cy - dy], [cx - dy * 0.5, cy + dx * 0.2 - bend * 0.6], [cx + dx * 0.4, cy + dy + bend * 0.4], [cx + dx, cy + dy * 0.4 - bend * 0.3]], 2.3, 1.8, crisp,
          (len) => (i / 62 - 0.45) * 0.28 + (u < 0 ? 0.05 : -0.05) + (noise(len * 0.3, i) - 0.5) * 0.25);
      }, "#7a3a0c");
    }
  }
  function toppings() {
    // 赤玉ねぎ
    for (const [x, y, r, a] of [[109, 85, 10, 0.2], [115, 92, 9, -0.4], [101, 94, 8, 0.5]]) {
      const arc = [];
      for (let i = 0; i <= 10; i++) { const q = Math.PI * 0.95 + i / 10 * Math.PI * 1.15; arc.push([x + Math.cos(q + a) * r, y + Math.sin(q + a) * r * 0.75]); }
      part(() => { tube(arc, 3, 2.2, onion, (len, side) => (side > 0.25 ? 0.3 : 0)); }, "#3c0c3c");
    }
    // ライム
    part(() => { poly([[118, 86], [123, 72], [134, 66], [146, 70], [148, 80], [136, 89]], lime, { t: 0.55, g: 0.45, b: 2.5 }); });
    part(() => { poly([[118, 86], [124, 76], [134, 72], [145, 72], [148, 80], [136, 89]], M(["#8cb02c", "#c4e05c", "#e8f8a0", "#fbffd8"], TX.soft), { t: 0.62, g: 0.3, b: 1.5 }); }, "#4c8c1c");
    for (const [x, y] of [[124, 78], [131, 74], [141, 73], [146, 78]]) line(134, 86, x, y, "#9cc434", 1);
    for (let i = 0; i < 16; i++) dot(124 + hash(i, 8) * 20, 75 + hash(9, i) * 10, "#ffffff");
    // 香菜
    for (const [x, y] of [[62, 60], [72, 52], [56, 72]]) {
      line(x, y, x + 9, y + 11, "#247028", 2);
      part(() => {
        for (let k = 0; k < 5; k++) {
          const q = Math.PI * 0.72 + k * Math.PI * 0.34, c = Math.cos(q), s = Math.sin(q);
          poly([[x, y], [x + c * 6 - s * 3, y + s * 6 + c * 3], [x + c * 7, y + s * 7], [x + c * 11 - s * 1.5, y + s * 11 + c * 1.5], [x + c * 8 + s * 3.5, y + s * 8 - c * 3.5]], leaf, { t: 0.5 + (k % 2) * 0.2, g: 0.4, b: 1 });
        }
      }, "#0c3014");
      for (let k = 0; k < 5; k++) { const q = Math.PI * 0.72 + k * Math.PI * 0.34; line(x, y, x + Math.cos(q) * 7, y + Math.sin(q) * 7, "#a4e070", 1); }
    }
    for (const [x, y] of [[88, 58], [94, 72], [76, 78]]) { part(() => { ell(x, y, 3, 2, "#e83820"); }, "#6c0c0c"); dot(x - 1, y - 1, "#ff9c78"); }
  }
  function bowl() {
    const p = [];
    for (let i = 0; i <= 30; i++) { const q = i / 30 * Math.PI; p.push([82 + Math.cos(q) * 68, 94 + Math.sin(q) * 23]); }
    const body = [];
    for (let i = 0; i <= 30; i++) { const u = 1 - i / 15; body.push([82 + u * 68, 96 + Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), 0.62) * 46]); }
    part(() => {
      area(p.slice().concat(body.slice().reverse()), china, (x, y) => {
        const u = (x - 82) / 70, v = (y - 108) / 48;
        return lit(u * 0.95, v * 0.55, Math.sqrt(Math.max(0.03, 1 - u * u * 0.9 - v * v * 0.3)), 0.8) + 0.08;
      });
    });
    // 青い縁の帯と唐草
    const rim = [], rim2 = [], foot = [];
    for (let i = 2; i <= 28; i++) { const q = i / 30 * Math.PI; rim.push([82 + Math.cos(q) * 65, 100 + Math.sin(q) * 24]); rim2.push([82 + Math.cos(q) * 55, 118 + Math.sin(q) * 18]); }
    tube(rim, 4, 4, cobalt);
    curve(rim.map(q => [q[0], q[1] - 2]), "#8cc8ff", 1);
    for (let i = 3; i < rim2.length - 2; i += 3) {
      const [x, y] = rim2[i], s = Math.abs(x - 82) > 40 ? 0.6 : 1;
      for (let k = 0; k < 6; k++) ell(x + Math.cos(k * TAU / 6) * 5 * s, y - 2 + Math.sin(k * TAU / 6) * 5, 2 * s, 2, cobalt);
      ell(x, y - 2, 2 * s, 2, cobalt, { k: 0.2 });
    }
    curve(rim2.map(q => [q[0], q[1] + 7]), "#2f6ccc", 2);
    part(() => { poly([[58, 139], [106, 139], [101, 149], [63, 149]], china, { t: 0.45, g: 0.5, b: 2 }); });
    line(64, 146, 100, 146, "#2f6ccc", 2);
    // 手前の縁
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * Math.PI, b = (i + 1) / 30 * Math.PI;
      cap(82 + Math.cos(a) * 66.5, 93 + Math.sin(a) * 22.5, 82 + Math.cos(b) * 66.5, 93 + Math.sin(b) * 22.5, 3, 3, cobalt, 0.04);
    }
    curve([[22, 103], [42, 111], [62, 115]], "#dcf0ff", 1);
    curve([[24, 113], [27, 121], [33, 128]], "#ffffff", 3);
    dot(37, 131, "#ffffff", 2);
  }
  function draw(t, a) {
    bake("back", back);
    bake("pile", pile);
    bake("top", toppings);
    bake("bowl", bowl);
    steam(34, 74, 52, t, 0, 6);
    steam(112, 62, 48, t, 2.2, 6);
    steam(90, 42, 30, t, 4.1, 5);
    twinkle(t, 8, 52, 101, 5);
    twinkle(t, 30, 96, 66, 5);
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
return food_khao_soi_noodle_hi;
},
function(){
const outdoor_pingpong_stone_hi = (() => {
  // 鉄網ネットが付いた公園の石製卓球台　12fps・48コマ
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
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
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

  const concrete = M(["#5c5870", "#86849a", "#aeadbc", "#d2d2da", "#ecece8"], TX.stone);
  const iron = M(["#1c1c2c", "#34364a", "#54586e", "#868ca0", "#c4cadc"], TX.brush, 1);
  const grass = M(["#1e4c20", "#346e24", "#529430", "#7cbc3c", "#b4e05c"], TX.soft);
  const ballM = M(["#8c86b0", "#bcb8d8", "#e4e2f2", "#ffffff"], TX.none, 1);
  function ground() {
    part(() => {
      ell(82, 142, 70, 10, grass, { k: -0.06 });
    });
    for (let i = 0; i < 150; i++) {
      const q = hash(i, 1) * TAU, r = Math.sqrt(hash(2, i)), x = 82 + Math.cos(q) * r * 68, y = 142 + Math.sin(q) * r * 9;
      line(x, y, x + (hash(i, 3) - 0.5) * 4, y - 3 - hash(4, i) * 4, i % 3 ? "#7cbc3c" : i % 2 ? "#2c5c20" : "#b4e05c");
    }
    for (const [x, y] of [[24, 141], [131, 146], [112, 137]]) { for (let k = 0; k < 5; k++) ell(x + Math.cos(k * TAU / 5) * 2.6, y + Math.sin(k * TAU / 5) * 2, 1.8, 1.5, "#ffffff"); ell(x, y, 1.4, 1.2, "#ffd83c"); }
  }
  function legs() {
    for (const [x, y, w] of [[38, 112, 18], [108, 112, 18]]) {
      part(() => {
        poly([[x - 2, y], [x + w + 2, y], [x + w - 1, 141], [x + 1, 141]], concrete, { t: 0.42, g: 0.34, b: 2 });
        poly([[x + w + 2, y], [x + w + 9, y - 8], [x + w + 5, 134], [x + w - 1, 141]], concrete, { t: 0.22, g: 0.2, b: 1 });
        box(x - 5, 137, w + 11, 8, 2, concrete, { t: 0.5, g: 0.3, b: 1.5 });
      });
      for (let i = 0; i < 4; i++) line(x + 3, y + 6 + i * 6, x + w - 4, y + 6 + i * 6, "#86849a", 1);
    }
    part(() => { box(54, 122, 56, 7, 2, iron); });
  }
  function table() {
    part(() => {
      poly([[12, 110], [132, 110], [132, 123], [12, 123]], concrete, { t: 0.42, g: 0.18, b: 2 });
      poly([[132, 110], [156, 70], [156, 82], [132, 123]], concrete, { t: 0.24, g: 0.12, b: 1 });
      poly([[12, 110], [36, 70], [156, 70], [132, 110]], concrete, { t: 0.7, g: 0.28, b: 1.5 });
    });
    // 天板の白線
    const q = (u, v) => [36 - 24 * v + u * 120, 70 + 40 * v];
    for (const [a, b, w] of [[[0.05, 0.08], [0.95, 0.08], 2], [[0.05, 0.91], [0.95, 0.91], 3], [[0.05, 0.08], [0.05, 0.91], 3], [[0.95, 0.08], [0.95, 0.91], 3], [[0.05, 0.5], [0.95, 0.5], 1]]) {
      const p = q(a[0], a[1]), r = q(b[0], b[1]);
      line(p[0], p[1] + 2, r[0], r[1] + 2, "#9c9aac", 1);
      line(p[0], p[1], r[0], r[1], "#ffffff", w);
    }
    line(13, 110, 131, 110, "#f4f4ee", 2);
    // ひびと苔
    curve([[18, 114], [27, 116], [29, 121]], "#5c5870", 1);
    curve([[112, 111], [109, 116], [115, 122]], "#5c5870", 1);
    for (let i = 0; i < 36; i++) { const x = 13 + hash(i, 31) * (i % 2 ? 28 : 118), y = 120 + hash(32, i) * 3; dot(x, y, i % 3 ? "#5c8c3c" : "#8cb450", 2); }
  }
  function net() {
    // 穴あきの鉄板ネット（中央、手前から奥へ）
    shade([[72, 111], [96, 70], [106, 71], [82, 111]], 0.34);
    part(() => {
      poly([[72, 90], [96, 49], [96, 71], [72, 112]], iron, { t: 0.56, g: 0.26, b: 1.8 });
    });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) {
      const u = 0.14 + i * 0.24 + (j % 2) * 0.05, x = 72 + u * 24, y = 95 - u * 41 + j * 6;
      ell(x, y, 2, 2.2, "#10101c"); dot(x, y + 2, "#c4cadc");
    }
    line(72, 90, 96, 49, "#e8ecf8", 2);
    for (const [x, top, bot] of [[72, 88, 113], [96, 47, 70]]) {
      part(() => { cap(x, top, x, bot, 2.6, 2.6, iron, 0.08); });
      part(() => { ell(x, top, 3.4, 3, iron, { k: 0.2 }); });
      dot(x - 1, top - 1, "#ffffff");
    }
  }
  function draw(t, a) {
    bake("ground", ground);
    bake("legs", legs);
    bake("table", table);
    const half = t < 24, p = (t % 24) / 24;
    const u = half ? p : 1 - p;
    const x = 38 + u * 90;
    const floor = 94;
    const k = half ? p : 1 - p;
    const height = k < 0.7 ? Math.sin((k / 0.7) * Math.PI) * 58 + (1 - k / 0.7) * 6 : Math.sin((k - 0.7) / 0.6 * Math.PI) * 30;
    const y = floor - 7 - Math.max(0, height);
    const near = Math.max(0, 1 - height / 58);
    shade(oval(x, floor, 5 + near * 4, 2 + near * 1.4), 0.36);
    const behind = !half && x > 66 && x < 96 && y > 56;
    if (!behind) bake("net", net);
    part(() => { ell(x, y, 8, 8, ballM); });
    curve([[x - 4, y + 2], [x - 1, y + 4.5], [x + 3, y + 4]], "#bcb8d8", 1);
    if (behind) bake("net", net);
    for (let i = 1; i <= 3; i++) {
      const dir = half ? -1 : 1, tx = x + dir * (8 + i * 5);
      if (tx > 8 && tx < 156 && height > 8 && !(tx > 64 && tx < 102 && y > 40)) part(() => { ell(tx, y + (k < 0.35 ? i * 3 : -i), 3 - i * 0.6, 3 - i * 0.6, "#ffffff"); }, "#aaa6c8");
    }
    if (near > 0.85) for (const s of [-1, 1]) part(() => { line(x + s * 9, floor - 1, x + s * 14, floor - 5, "#ffffff", 2); }, "#7c789c");
    twinkle(t, 6, 26, 60, 6);
    twinkle(t, 30, 140, 56, 7);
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
return outdoor_pingpong_stone_hi;
},
function(){
const amber_honeycomb_wall_hi = (() => {
  // 黄金の蜜が滴る六角巣房の洞窟壁タイル　12fps・48コマ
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

  const wax = M(["#7c4008", "#ac660c", "#da9414", "#f6bc2c", "#ffdc60"], TX.soft, 0.6);
  const rock = M(["#341410", "#582414", "#80381a", "#a85422"], TX.stone);
  const deep = M(["#24090c", "#42140c", "#66260c", "#8c3c0c"], TX.pore);
  const honey = M(["#8c2c04", "#c45404", "#f08808", "#ffb418", "#ffd850"], TX.none, 1.4);
  const cap0 = M(["#b07c1c", "#dcac34", "#f8d45c", "#ffec98", "#fff8c8"], TX.pore);
  const R = 15;
  const cells = [];
  for (let row = 0; row < 6; row++) for (let col = 0; col < 6; col++) {
    const x = 22 + col * 26 + (row % 2) * 13, y = 25 + row * 22.5;
    if (x > 16 && x < 148 && y > 18 && y < 144) cells.push([x, y, (hash(col * 7, row * 13) * 100) | 0]);
  }
  function hexPts(x, y, r) { const p = []; for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + TAU / 12; p.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); } return p; }
  function wall() {
    part(() => {
      box(9, 12, 140, 138, 10, rock, { t: 0.36, g: 0.2, b: 3 });
      box(15, 9, 140, 138, 10, wax, { t: 0.45, g: 0.2, b: 3 });
    });
    part(() => { box(9, 12, 138, 138, 9, wax, { t: 0.54, g: 0.36, b: 3.5 }); });
    scan([[13, 16], [143, 16], [143, 146], [13, 146]], (x, y) => put(x, y, tone(deep, 0.66 - (y - 16) / 400, x, y)));
    for (const [cx, cy, h] of cells) {
      const x = cx - 2, y = cy + 1, kind = h % 5;
      const outer = hexPts(x, y, R).map(([a, b]) => [Math.max(13, Math.min(143, a)), Math.max(16, Math.min(146, b))]);
      const inner = hexPts(x, y, R - 3.6).map(([a, b]) => [Math.max(16, Math.min(140, a)), Math.max(19, Math.min(143, b))]);
      area(outer, wax, (a, b) => 0.66 - ((a - x) + (b - y)) / 48 - (b - 16) / 520);
      if (kind < 2) {
        area(inner, honey, (a, b) => 0.42 + ((a - x) * 0.5 + (b - y)) / 30);
        ell(x - 4, y - 5, 4, 2.2, "#fff0a8", { a: -0.5 }); dot(x - 6, y - 5, "#ffffff", 2); dot(x + 4, y + 6, "#ffe070", 2);
      } else if (kind === 2) {
        area(inner, cap0, (a, b) => { const u = (a - x) / R, v = (b - y) / R; return lit(u, v, Math.sqrt(Math.max(0.1, 1 - u * u - v * v)), 0); });
      } else {
        area(inner, deep, (a, b) => 0.3 + ((a - x) + (b - y)) / 40);
        const floor = hexPts(x + 1.5, y + 2, R - 8);
        area(floor, deep, (a, b) => 0.55 + (b - y) / 30);
        if (kind === 4) { area(hexPts(x + 1, y + 3, R - 7), honey, (a, b) => 0.3 + (b - y) / 24); dot(x - 3, y + 1, "#ffd850", 2); }
      }
      for (let i = 0; i < 6; i++) {
        const p = inner[i], q = inner[(i + 1) % 6], mx = (p[0] + q[0]) / 2 - x, my = (p[1] + q[1]) / 2 - y;
        line(p[0], p[1], q[0], q[1], mx + my > 2 ? "#ffdc60" : "#8c480c", 1);
      }
      line(outer[3][0], outer[3][1], outer[4][0], outer[4][1], "#ffe880", 1);
      line(outer[4][0], outer[4][1], outer[5][0], outer[5][1], "#ffe880", 1);
    }
    for (let i = 0; i < 46; i++) { const x = 14 + hash(i, 61) * 130, y = 11.5 + (i % 2) * 2; dot(x, y + hash(62, i) * 2, i % 3 ? "#ffd850" : "#ac660c", 2); }
  }
  function drip(x, y, t, off, maxL) {
    const k = ((t + off) % 48) / 48;
    const len = k < 0.66 ? 3 + (k / 0.66) * maxL : Math.max(3, maxL * (1 - (k - 0.66) / 0.2) * 0.45);
    part(() => {
      ell(x, y, 10, 4.5, honey, { k: 0.04 });
      cap(x, y, x, y + len, 4, 2.2, honey);
      ell(x, y + len + 1, 3.6, 4.4, honey, { k: 0.08 });
    }, "#6c2404");
    dot(x - 2, y + len - 1, "#fff4b8", 2);
    dot(x - 5, y - 1, "#fff4b8", 3);
    if (k >= 0.66) {
      const f = (k - 0.66) / 0.34, fy = y + maxL + 6 + f * f * 34;
      if (fy < 152) {
        part(() => { ell(x, fy, 3.8, 5, honey, { k: 0.08 }); cap(x, fy - 7, x, fy - 2, 1, 2.4, honey); }, "#6c2404");
        dot(x - 2, fy - 1, "#ffffff", 2);
      }
    }
  }
  function draw(t, a) {
    bake("wall", wall);
    drip(46, 56, t, 0, 22);
    drip(112, 79, t, 17, 19);
    drip(70, 124, t, 33, 12);
    // 光沢が斜めに流れる
    const s = t * 9 - 60;
    for (let y = 18; y < 145; y++) {
      const x = s + 150 - y;
      for (let d = 0; d < 7; d++) {
        const px = x + d;
        if (px > 14 && px < 143) { const i = y * N + px; if (g[i] && (d < 4 || (px + y) % 2 === 0)) g[i] = mix(g[i], C("#fff8c0"), d < 4 ? 0.3 : 0.18); }
      }
    }
    twinkle(t, 5, 34, 34, 7);
    twinkle(t, 22, 122, 50, 6);
    twinkle(t, 37, 58, 102, 6);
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
return amber_honeycomb_wall_hi;
},
function(){
const bg_salt_cave_lamp_hall_hi = (() => {
  // 淡い桃色の岩塩壁が温かく灯る洞窟広間　12fps・48コマ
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

  const R0 = ["#3c1426", "#642030", "#94383c", "#c45448", "#e8785c", "#fc9c74", "#ffc49c", "#ffe4c4"];
  const salt = M(R0.slice(0, 6), TX.pore, 0.8);
  const glow = M(["#e86438", "#fc9048", "#ffbc5c", "#ffe08c", "#fff6c8"], TX.soft);
  const floorM = M(["#4c1c2c", "#783038", "#a84c44", "#d4745c", "#f4a484"], TX.stone);
  const woodM = M(["#3a1810", "#5c2c18", "#884820", "#b06c30"], TX.wood);
  const seeds = [];
  for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) seeds.push([2 + i * 16 + (j % 2) * 8 + hash(i, j) * 10 - 5, 2 + j * 16 + hash(j + 3, i + 40) * 10 - 5, hash(i * 3 + 1, j * 5 + 2)]);
  function archY(u) { return 70 - Math.pow(Math.max(0, 1 - u * u), 0.5) * 60; }
  function outline() {
    const p = [[10, 148]];
    for (let i = 0; i <= 40; i++) {
      const u = i / 20 - 1, j = (hash(i, 77) - 0.5) * 5;
      p.push([82 + u * (72 + (i % 40 ? j * 0.4 : 0)), archY(u) + j]);
    }
    p.push([154, 148]);
    return p;
  }
  function cave(level) {
    const p = outline();
    part(() => {
      scan(p, (x, y) => {
        const wx = x + (noise(x * 0.11, y * 0.11) - 0.5) * 9, wy = y + (noise(x * 0.11 + 9, y * 0.11) - 0.5) * 9;
        let a = 1e9, b = 1e9, s = seeds[0];
        const ci = Math.round((wx - 2) / 16), cj = Math.round((wy - 2) / 16);
        for (let j = Math.max(0, cj - 1); j <= Math.min(10, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(10, ci + 1); i++) {
          const q = seeds[j * 11 + i], dx = wx - q[0], dy = wy - q[1], d = dx * dx + dy * dy;
          if (d < a) { b = a; a = d; s = q; } else if (d < b) b = d;
        }
        const dist = Math.hypot((x - 82) / 72, (y - 96) / 76);
        let v = 0.82 - dist * 0.52 + (s[2] - 0.5) * 0.26 - ((wx - s[0]) * 0.6 + (wy - s[1])) * 0.014 + level * 0.035;
        if (Math.sqrt(b) - Math.sqrt(a) < 1.4) v += dist < 0.62 ? 0.18 : -0.2;
        put(x, y, tone(salt, v, x, y));
      });
    });
    // 奥へ続くアーチ
    const arches = [[40, 36, 0.2], [30, 46, 0.45], [21, 57, 0.72]];
    for (const [w, top, b] of arches) {
      const q = [[82 - w, 116]];
      for (let i = 0; i <= 24; i++) { const u = i / 12 - 1; q.push([82 + u * w + (hash(i, w) - 0.5) * 3, top + 40 - Math.pow(Math.max(0, 1 - u * u), 0.55) * 40 + (hash(w, i) - 0.5) * 4]); }
      q.push([82 + w, 116]);
      part(() => {
        if (b > 0.6) area(q, glow, (x, y) => 0.95 - Math.hypot((x - 82) / 26, (y - 100) / 34) * 0.7 + level * 0.05);
        else area(q, salt, (x, y) => b + 0.16 + (noise(x * 0.13, y * 0.09) - 0.5) * 0.34 - Math.abs(x - 82) / 260 + level * 0.035);
      }, b < 0.3 ? "#ffb088" : b < 0.6 ? "#ffd4a8" : "#fff0d0");
    }
    // 鍾乳石
    for (const [x, y, h, w] of [[30, 30, 20, 6], [46, 19, 28, 7], [63, 13, 16, 5], [99, 12, 22, 6], [116, 18, 30, 7], [134, 32, 18, 6], [80, 10, 12, 4]]) {
      part(() => {
        poly([[x - w, y], [x + w, y], [x + 1, y + h]], salt, { t: 0.5, g: 0.45, b: 1.6 });
      }, "#5c1c30");
      line(x - w * 0.45, y + 2, x, y + h * 0.7, "#ffc49c", 1);
    }
  }
  function floor() {
    part(() => {
      area([[10, 114], [30, 108], [58, 116], [106, 116], [134, 108], [154, 114], [154, 148], [145, 153], [19, 153], [10, 148]], floorM, (x, y) => {
        const path = Math.abs(x - 82) / (12 + (y - 116) * 0.9);
        return 0.34 + (path < 1 ? (1 - path) * 0.46 : 0) - (y - 114) * 0.002 + (noise(x * 0.2, y * 0.5) - 0.5) * 0.24;
      });
    });
    for (let k = 0; k < 5; k++) {
      const y = 119 + k * 7, w = 12 + k * 8;
      curve([[82 - w, y + 1], [82 - w / 3, y - 1], [82 + w / 3, y + 1], [82 + w, y]], "#783038", 1);
      curve([[82 - w + 2, y + 3], [82, y + 1], [82 + w - 2, y + 2]], "#ffc49c", 1);
    }
    // 両脇の岩塩の結晶
    for (const [x, y, w, h] of [[17, 140, 7, 30], [28, 147, 8, 20], [146, 139, 7, 34], [134, 148, 8, 18], [38, 150, 5, 11]]) {
      part(() => {
        poly([[x - w, y], [x - w, y - h + w], [x, y - h], [x, y]], salt, { t: 0.82, g: 0.2, b: 1 });
        poly([[x, y], [x, y - h], [x + w, y - h + w], [x + w, y]], salt, { t: 0.55, g: 0.25, b: 1 });
      }, "#5c1c30");
      line(x, y - h + 1, x, y - 2, "#ffe4c4", 1);
    }
  }
  function lamp(x, y, s, level) {
    part(() => { poly([[x - 11 * s, y], [x + 11 * s, y], [x + 8 * s, y + 6 * s], [x - 8 * s, y + 6 * s]], woodM, { t: 0.5, g: 0.3, b: 1.5 }); });
    part(() => {
      const p = [[x - 10 * s, y], [x - 12 * s, y - 10 * s], [x - 6 * s, y - 20 * s], [x + 1 * s, y - 25 * s], [x + 8 * s, y - 18 * s], [x + 12 * s, y - 8 * s], [x + 9 * s, y]];
      area(p, glow, (a, b) => 0.92 - Math.hypot((a - x) / (15 * s), (b - y + 8 * s) / (19 * s)) * 0.6 + level * 0.07 + (noise(a * 0.22, b * 0.22) - 0.5) * 0.3);
    }, "#b44420");
    line(x - 6 * s, y - 16 * s, x - 2 * s, y - 7 * s, "#fff6c8", 1);
    line(x + 1 * s, y - 24 * s, x + 4 * s, y - 14 * s, "#ffe08c", 1);
    line(x - 2 * s, y - 7 * s, x + 7 * s, y - 3 * s, "#fc9048", 1);
  }
  function halo(x, y, r, a) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j * 1.15) / r;
      const px = x + i, py = y + j, k = py * N + px;
      if (d < 1 && px > 2 && px < 161 && py > 2 && py < 161 && g[k] && (d < 0.6 || (px + py) % 2 === 0)) g[k] = mix(g[k], C("#ffd47c"), (d < 0.6 ? a : a * 0.6));
    }
  }
  function scene(level) {
    cave(level);
    floor();
    halo(36, 118, 24, 0.2 + level * 0.07);
    halo(128, 118, 24, 0.2 + level * 0.07);
    lamp(36, 126, 1.05, level);
    lamp(128, 126, 1.05, level);
    lamp(63, 114, 0.55, level);
    lamp(102, 114, 0.55, level);
    lamp(82, 109, 0.72, level);
    halo(82, 98, 20, 0.14 + level * 0.06);
  }
  function draw(t, a) {
    const level = Math.round(Math.sin(a * 2));
    bake("s" + level, () => scene(level));
    for (let i = 0; i < 18; i++) {
      const k = (t + i * 8 + (i % 3) * 5) % 48;
      const x = 22 + hash(i, 90) * 120 + Math.sin(k / 48 * TAU + i) * 5;
      const y = 40 + hash(91, i) * 96 - k * 0.55;
      if (y < 24 || k > 42) continue;
      const big = k > 8 && k < 30;
      dot(x, y, "#fff2c0", big ? 2 : 1);
      if (big && i % 3 === 0) { dot(x - 2, y, "#ffc46c"); dot(x + 3, y + 1, "#ffc46c"); dot(x + 1, y - 2, "#ffc46c"); dot(x, y + 3, "#ffc46c"); }
    }
    twinkle(t, 3, 46, 44, 6, "#ffe8c0", "#c4546c");
    twinkle(t, 19, 118, 40, 7, "#ffe8c0", "#c4546c");
    twinkle(t, 34, 24, 84, 5, "#ffe8c0", "#c4546c");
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
return bg_salt_cave_lamp_hall_hi;
},
function(){
const ui_game_emote_wheel_hi = (() => {
  // 四つの感情絵が並ぶエモート選択リングUI　12fps・48コマ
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

  const slate = M(["#1c1a3c", "#2c2a56", "#403e74", "#585a94"], TX.soft, 0.5);
  const lit1 = M(["#1454b4", "#1c84e0", "#34b4f4", "#74dcfc", "#c8f8ff"], TX.soft, 0.5);
  const rimM = M(["#3c3864", "#6a689c", "#a4a4cc", "#dcdcf4"], TX.brush, 1);
  const yellow = M(["#b4640c", "#e49414", "#fcc424", "#ffe45c", "#fff8b4"], TX.none, 1);
  const pink = M(["#8c1444", "#c4245c", "#f0447c", "#ff80a4", "#ffc0d0"], TX.none, 1);
  const mint = M(["#0c6464", "#149c8c", "#2cccac", "#74f0cc", "#d0fff0"], TX.none, 1);
  const CX = 82, CY = 82;
  const MID = [-TAU / 4, 0, TAU / 4, TAU / 2];
  function sector(i, r0, r1) {
    const p = [], a = MID[i] - TAU / 8 + 0.03, b = MID[i] + TAU / 8 - 0.03;
    for (let k = 0; k <= 24; k++) { const q = a + (b - a) * k / 24; p.push([CX + Math.cos(q) * r1, CY + Math.sin(q) * r1]); }
    for (let k = 24; k >= 0; k--) { const q = a + (b - a) * k / 24; p.push([CX + Math.cos(q) * r0, CY + Math.sin(q) * r0]); }
    return p;
  }
  function dial() {
    part(() => { ell(CX, CY + 4, 70, 69, slate, { k: -0.2 }); });
    part(() => {
      for (let y = CY - 70; y <= CY + 70; y++) for (let x = CX - 70; x <= CX + 70; x++) {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
        if (r > 69.5) continue;
        const s = r > 64 ? 1 : 0;
        put(x, y, tone(s ? rimM : slate, s ? lit(dx / r * 0.8, dy / r * 0.8, 0.6, 1) : 0.14, x, y));
      }
    });
    for (let i = 0; i < 4; i++) { const q = MID[i] + TAU / 8; ell(CX + Math.cos(q) * 66.5, CY + Math.sin(q) * 66.5, 2.6, 2.6, yellow); }
  }
  function panel(i, on) {
    const r1 = on ? 63 : 61, m = on ? lit1 : slate;
    part(() => {
      area(sector(i, 24, r1), m, (x, y) => {
        const dx = x - CX, dy = y - CY, r = Math.hypot(dx, dy);
        let v = (on ? 0.6 : 0.5) - (dx + dy) / 360 + (on ? (r - 42) * 0.004 : 0);
        if (r > r1 - 3) v += dx + dy < 0 ? 0.22 : -0.2;
        if (r < 28) v += dx + dy < 0 ? -0.22 : 0.18;
        if ((x + y) % 8 < 1) v += 0.05;
        return v;
      });
    });
  }
  function icon(i, x, y, s) {
    const S = v => v * s;
    if (i === 0) {
      part(() => { ell(x, y, S(14), S(14), yellow); }, "#5c2c0c");
      for (const d of [-1, 1]) {
        ell(x + d * S(4.6), y - S(3), S(2), S(3), "#3c1c14"); dot(x + d * S(4.6) - 1, y - S(4.5), "#ffffff");
        ell(x + d * S(8.5), y + S(3), S(2.6), S(1.6), "#f8805c");
      }
      const mouth = [];
      for (let k = 0; k <= 12; k++) { const u = k / 6 - 1; mouth.push([x + u * S(7), y + S(2) + (1 - u * u) * S(8)]); }
      poly(mouth, "#7c1c24"); ell(x, y + S(7.6), S(3), S(1.6), "#f46478"); line(x - S(6), y + S(2), x + S(6), y + S(2), "#3c1c14", 1);
    } else if (i === 1) {
      const p = [];
      for (let k = 0; k < 40; k++) {
        const q = k / 40 * TAU, hx = 16 * Math.pow(Math.sin(q), 3), hy = -(13 * Math.cos(q) - 5 * Math.cos(2 * q) - 2 * Math.cos(3 * q) - Math.cos(4 * q));
        p.push([x + hx * S(0.9), y - S(1) + hy * S(0.9)]);
      }
      part(() => { area(p, pink, (a, b) => { const u = (a - x) / S(16), v = (b - y + 2) / S(15); return lit(u * 0.85, v * 0.85, Math.sqrt(Math.max(0.05, 1 - u * u - v * v)), 1) + 0.06; }); }, "#5c0c2c");
      ell(x - S(7), y - S(6), S(3.4), S(2.4), "#ffe0ec", { a: -0.6 });
    } else if (i === 2) {
      const p = [];
      for (let k = 0; k < 10; k++) { const q = k / 10 * TAU - TAU / 4, r = k % 2 ? S(7.5) : S(16); p.push([x + Math.cos(q) * r, y + Math.sin(q) * r]); }
      part(() => {
        poly(p, yellow, { t: 0.66, g: 0.4, b: 0 });
        for (let k = 0; k < 10; k += 2) poly([[x, y], p[k], p[(k + 1) % 10]], yellow, { t: 0.8 - (k / 10) * 0.2, g: 0.2, b: 0 });
      }, "#5c2c0c");
      line(x, y - S(14), x, y - S(2), "#fff8b4", 1); dot(x - S(4), y - S(3), "#ffffff", 2);
    } else {
      part(() => {
        ell(x - S(7), y + S(9), S(6), S(4.6), mint, { a: -0.35 });
        ell(x + S(9), y + S(5), S(6), S(4.6), mint, { a: -0.35 });
        cap(x - S(2.5), y + S(8), x - S(2.5), y - S(11), S(1.7), S(1.7), mint);
        cap(x + S(13.5), y + S(4), x + S(13.5), y - S(15), S(1.7), S(1.7), mint);
        poly([[x - S(4), y - S(12)], [x + S(15), y - S(16)], [x + S(15), y - S(10)], [x - S(4), y - S(6)]], mint, { t: 0.62, g: 0.3, b: 1.5 });
      }, "#04343c");
      dot(x - S(10), y + S(7), "#ffffff", 2); dot(x + S(6), y + S(3), "#ffffff", 2);
    }
  }
  function hub(i) {
    part(() => { ell(CX, CY, 22, 22, rimM); });
    part(() => { ell(CX, CY, 17, 17, slate, { k: -0.08 }); });
    icon(i, CX - (i === 3 ? 2 : 0), CY, 0.72);
    curve([[CX - 14, CY - 5], [CX - 9, CY - 12], [CX - 1, CY - 15]], "#dcdcf4", 1);
  }
  function wheel(sel) {
    dial();
    for (let i = 0; i < 4; i++) {
      const on = i === sel, r = on ? 45 : 43;
      panel(i, on);
      icon(i, CX + Math.cos(MID[i]) * r - (i === 3 ? 2 : 0), CY + Math.sin(MID[i]) * r, on ? 1.12 : 0.92);
    }
    hub(sel);
  }
  function draw(t, a) {
    const sel = (t / 12) | 0, k = t % 12;
    bake("w" + sel, () => wheel(sel));
    const p = sector(sel, 24, 63);
    const col = k % 6 < 3 ? "#ffffff" : "#a4ecff";
    for (let j = 0; j <= 24; j++) { const q = p[j]; dot(q[0], q[1], col, 2); }
    for (const j of [0, 24]) line(p[j][0], p[j][1], p[49 - j][0], p[49 - j][1], col, 2);
    const q = MID[sel] - TAU / 8 + (k / 12) * TAU / 4;
    spark(CX + Math.cos(q) * 65, CY + Math.sin(q) * 65, 8, "#c8f8ff", "#1454b4");
    for (let i = 0; i < 4; i++) twinkle(t, i * 12 + 2, CX + Math.cos(MID[i] + 0.55) * 52, CY + Math.sin(MID[i] + 0.55) * 52, 5);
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
return ui_game_emote_wheel_hi;
},
function(){
const vintage_wooden_speed_boat_hi = (() => {
  // 艶やかなマホガニー木目の古典モーター艇　12fps・48コマ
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
    woodV: (x, y) => { const w = x * 0.55 + noise(x * 0.12, y * 0.04) * 7; const f = w - Math.floor(w); return (f < 0.22 ? -0.14 : f > 0.8 ? 0.06 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.12; },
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

  const maho = M(["#3c0c10", "#641814", "#92281a", "#bc4424", "#e07038"], TX.wood, 0.9);
  const deckM = M(["#5c1c14", "#8c3418", "#b45420", "#d87c30", "#f4aa54"], TX.woodV, 1);
  const cream = M(["#a8845c", "#d0b080", "#ecd4a4", "#fcecc8", "#fffaec"], TX.leather, 0.6);
  const chrome = M(["#4c4c6c", "#8486a4", "#bcc0d4", "#e8ecf6", "#ffffff"], TX.brush, 1);
  const glass = M(["#4c8cb4", "#78b8d8", "#a8dcee", "#d4f4fa"], TX.none, 1);
  const sea = M(["#0c2c6c", "#14489c", "#1c6cc4", "#349ce0", "#6cc8f0"], TX.soft, 0.5);
  const foam = M(["#9cc4e8", "#c8e4f8", "#ecf8ff", "#ffffff"], TX.pore);
  function boat() {
    // 旗
    part(() => { cap(20, 46, 25, 84, 1.6, 1.8, chrome); ell(20, 45, 2.6, 2.6, chrome); });
    // 操舵席と座席
    for (const [x, w, h] of [[42, 27, 21], [73, 24, 18]]) {
      part(() => { poly([[x + 2, 90], [x, 90 - h + 6], [x + 5, 82 - h], [x + w - 7, 80 - h + 1], [x + w - 1, 86 - h], [x + w - 3, 90]], cream, { t: 0.54, g: 0.4, b: 3 }); });
      part(() => { box(x + 4, 80 - h, w - 10, 8, 3, cream, { t: 0.72, g: 0.3, b: 2 }); });
      for (let i = 1; i < 4; i++) { const sx = x + i * w / 4; line(sx, 91 - h, sx, 84, "#d0b080", 1); line(sx + 1, 91 - h, sx + 1, 84, "#fffaec", 1); }
      curve([[x + 2, 90 - h], [x + w / 2, 88 - h], [x + w - 3, 89 - h]], "#b83424", 2);
      part(() => { box(x + w - 8, 74, 12, 14, 3, cream, { t: 0.46, g: 0.4, b: 2 }); });
    }
    // ハンドル
    part(() => { for (let i = 0; i < 24; i++) { const q = i / 24 * TAU; ell(99 + Math.cos(q) * 6, 72 + Math.sin(q) * 8.5, 1.8, 1.8, maho, { k: 0.2 }); } line(99, 64, 99, 80, "#8486a4", 1); line(93, 72, 105, 72, "#8486a4", 1); });
    // フロントガラス
    part(() => {
      area([[100, 84], [104, 62], [112, 56], [122, 60], [134, 84]], glass, (x, y) => ((x + (y >> 0) * 0.8) % 30 < 6 ? 0.9 : 0.55 - (y - 56) / 140));
    }, "#4c4c6c");
    curve([[100, 84], [104, 62], [112, 56], [122, 60], [134, 84]], "#e8ecf6", 2);
    line(112, 57, 118, 83, "#bcc0d4", 2);
    line(108, 64, 106, 76, "#ffffff", 2);
    // 甲板
    part(() => {
      area(spline([[14, 84], [40, 80], [100, 81], [132, 82], [151, 89], [130, 94], [60, 95], [16, 92], [14, 84]], 6), deckM, (x, y) => {
        let v = 0.74 - (y - 82) * 0.018;
        if ((y + (x > 110 ? (x - 110) * 0.12 : 0) | 0) % 4 === 0) v += 0.24;
        return v;
      });
    });
    // 船体
    const hull = spline([[14, 90], [40, 94], [90, 96], [128, 93], [152, 88], [143, 106], [128, 122], [100, 128], [40, 128], [20, 124], [14, 108], [14, 90]], 6);
    part(() => {
      area(hull, maho, (x, y) => {
        const d = (y - 92 - Math.max(0, x - 100) * -0.08) / 36;
        let v = 0.66 - d * 0.42 + (x > 130 ? (x - 130) * 0.004 : 0);
        const plank = (y - (x > 80 ? (x - 80) * (x - 80) * 0.0016 : 0)) % 8;
        if (plank < 1.2 && plank >= 0) v -= 0.22; else if (plank < 2.4 && plank >= 1.2) v += 0.14;
        if (d > 0.18 && d < 0.32) v += 0.14;
        return v;
      });
    });
    curve([[15, 91], [40, 95], [90, 97], [128, 94], [151, 89]], "#fcecc8", 3);
    curve([[15, 94], [40, 98], [90, 100], [128, 97], [148, 92]], "#4c4c6c", 1);
    curve([[15, 116], [60, 118], [100, 117], [134, 110], [145, 99]], "#e8ecf6", 2);
    curve([[15, 119], [60, 121], [100, 120], [134, 113], [143, 103]], "#8486a4", 1);
    for (const x of [30, 46, 62]) { part(() => { ell(x, 106, 4.4, 4, chrome); }); ell(x, 106, 2.4, 2.2, "#14284c"); dot(x - 1, 105, "#a8dcee"); }
    part(() => { ell(137, 85, 4.5, 3, chrome); });
    part(() => { cap(143, 84, 145, 79, 1.4, 1.4, chrome); ell(145, 78, 2.4, 2.4, chrome); });
    curve([[22, 82], [34, 77], [46, 80]], "#bcc0d4", 2);
  }
  function flag(t) {
    const p = [], q = [];
    for (let i = 0; i <= 14; i++) {
      const x = 21 - i * 0.95, w = Math.sin(t / 48 * TAU * 4 - i * 0.55) * (i / 14) * 3.4;
      p.push([x + i * 0.2, 48 + w + i * 0.2]); q.push([x + i * 0.35, 66 + w - i * 0.35]);
    }
    part(() => {
      area(p.concat(q.reverse()), M(["#14306c", "#2050a8", "#3478d4"], TX.none), (x, y) => 0.55 + Math.sin(t / 48 * TAU * 4 - (21 - x) * 0.58 + 1.2) * 0.25);
      for (let i = 1; i < 14; i++) { const x = 21 - i * 0.95 + i * 0.25, w = Math.sin(t / 48 * TAU * 4 - i * 0.55) * (i / 14) * 3.4; line(x, 56 + w, x - 1, 58 + w, "#ffffff", 2); }
    });
  }
  function water(t) {
    const ph = t / 48 * TAU;
    const top = [];
    for (let x = 14; x <= 150; x += 4) top.push([x, 122 + Math.sin(x * 0.13 + ph * 3) * 3 + Math.sin(x * 0.05 - ph * 2) * 2]);
    const p = top.concat([[150, 134], [139, 145], [110, 150], [50, 150], [23, 145], [14, 134]]);
    part(() => {
      area(p, sea, (x, y) => {
        const w = y - Math.sin(x * 0.13 + ph * 3) * 3;
        let v = 0.62 - (w - 122) * 0.018;
        const s = (w * 0.9 + Math.sin(x * 0.19 + ph * 4 + w * 0.4) * 2.4) % 9;
        if (s < 1.6 && s >= 0) v += 0.26;
        return v;
      });
    }, "#0c1c4c");
    for (let i = 1; i < top.length; i++) line(top[i - 1][0], top[i - 1][1], top[i][0], top[i][1], "#c8e4f8", 2);
  }
  function spray(t) {
    part(() => {
      for (let i = 0; i < 15; i++) {
        const k = ((t + i * 7) % 24) / 24;
        const x = 34 - k * 17 + hash(i, 5) * 8, y = 122 - Math.sin(k * Math.PI) * (10 + hash(6, i) * 20) + k * 6;
        ell(x, y, 4.2 * (1 - k * 0.7), 3.6 * (1 - k * 0.7), foam, { k: 0.2 });
      }
      for (let i = 0; i < 9; i++) ell(20 + i * 5, 124 + Math.sin(i * 1.7 + t / 48 * TAU * 4) * 2.4, 5, 3.6, foam, { k: 0.14 });
    }, "#3c70b0");
    part(() => {
      for (let i = 0; i < 7; i++) {
        const k = ((t + i * 5) % 16) / 16;
        ell(132 + i * 2 + k * 6, 122 - Math.sin(k * Math.PI) * 9 + (i % 3), 3 * (1 - k * 0.6), 2.6 * (1 - k * 0.6), foam, { k: 0.2 });
      }
    }, "#3c70b0");
  }
  function draw(t, a) {
    const bob = Math.round(Math.sin(a * 2) * 2.4);
    flag(t);
    bake("boat", boat, 0, bob);
    water(t);
    spray(t);
    for (let i = 0; i < 3; i++) { const x = 58 + i * 28 - (t % 24) * 0.9; part(() => { line(x, 137 + i * 3, x + 9, 137 + i * 3, "#ecf8ff", 2); }, "#1c6cc4"); }
    twinkle(t, 8, 108, 62 + bob, 8, "#e8fcff", "#4c8cb4");
    twinkle(t, 30, 74, 106 + bob, 7);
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
return vintage_wooden_speed_boat_hi;
},
function(){
const salt_pan_windmill_hut_hi = (() => {
  // 帆布羽根が回る地中海の海塩汲み上げ風車　12fps・48コマ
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
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    cloth: (x, y) => (((x + y) % 3 === 0) ? -0.06 : (x - y + 300) % 4 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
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

  const plaster = M(["#8c88b0", "#b8b4d0", "#dcdae8", "#f4f2f4", "#ffffff"], TX.stone);
  const canvasM = M(["#a89880", "#d0c4a8", "#ece4cc", "#fbf7e6", "#ffffff"], TX.cloth);
  const wood2 = M(["#3c2018", "#603420", "#8c5430", "#b87c48"], TX.wood);
  const roof = M(["#6c2814", "#9c441c", "#cc6828", "#ec9440", "#fcc06c"], TX.wood, 0.5);
  const blueM = M(["#103c7c", "#1c60ac", "#2c8cd4", "#68bcf0"], TX.woodV, 0.5);
  const salt = M(["#b0a8cc", "#d8d0e4", "#f4ecf0", "#ffffff"], TX.stone, 0.8);
  const rose = M(["#b45c74", "#dc8c98", "#f4b8bc", "#ffdcd8"], TX.soft);
  const HX = 82, HY = 58;
  function tower() {
    const p = [[58, 62], [106, 62], [115, 134], [103, 138], [82, 140], [61, 138], [49, 134]];
    part(() => {
      area(p, plaster, (x, y) => {
        const half = 24 + (y - 62) * 0.12, u = Math.max(-1, Math.min(1, (x - 82) / half));
        return lit(u * 0.92, 0, Math.sqrt(1 - u * u * 0.84), 0) + 0.2 - (y < 72 ? (72 - y) * 0.02 : 0);
      });
    });
    for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) {
      const x = 58 + i * 9 + (j % 2) * 4 + hash(i, j) * 3, y = 76 + j * 7;
      if (hash(j, i + 9) > 0.62 && Math.abs(x - 82) < 24 + (y - 62) * 0.1) { line(x, y, x + 5, y, "#b8b4d0", 1); line(x, y + 1, x + 5, y + 1, "#ffffff", 1); }
    }
    // 帽子屋根
    part(() => {
      area([[54, 65], [60, 46], [72, 33], [82, 28], [92, 33], [104, 46], [110, 65], [96, 68], [68, 68]], roof, (x, y) => {
        const u = (x - 82) / 30;
        return lit(u * 0.85, (y - 56) / 60 - 0.3, Math.sqrt(Math.max(0.1, 1 - u * u * 0.8)), 0.4) + ((y + Math.abs(x - 82) * 0.25) % 7 < 1.4 ? -0.18 : 0.04);
      });
    });
    part(() => { cap(55, 66, 109, 66, 3.2, 3.2, wood2); });
    part(() => { cap(82, 30, 82, 20, 1.6, 1.6, wood2); ell(82, 19, 3.2, 3.2, roof, { k: 0.2 }); });
    // 扉と窓
    part(() => {
      const d = [[71, 139], [71, 116]];
      for (let i = 0; i <= 10; i++) { const q = Math.PI + i / 10 * Math.PI; d.push([82 + Math.cos(q) * 11, 116 + Math.sin(q) * 11]); }
      d.push([93, 139]);
      poly(d, blueM, { t: 0.52, g: 0.3, b: 2 });
    }, "#10244c");
    line(82, 107, 82, 138, "#103c7c", 1); line(77, 110, 77, 138, "#103c7c", 1); line(87, 110, 87, 138, "#103c7c", 1);
    ell(86, 124, 1.8, 1.8, "#ffd85c");
    part(() => { ell(82, 89, 7, 8, blueM); }, "#8c88b0");
    ell(82, 89, 4.5, 5.5, "#14284c"); line(82, 83, 82, 95, "#68bcf0", 1); line(77, 89, 87, 89, "#68bcf0", 1);
    part(() => { box(73, 98, 18, 3, 1, plaster, { t: 0.8 }); });
  }
  function pans() {
    part(() => {
      poly([[10, 137], [34, 128], [130, 128], [154, 137], [142, 152], [22, 152]], M(["#8c6c5c", "#b89478", "#d8bc98", "#ecd8b4"], TX.stone), { t: 0.55, g: 0.3, b: 2 });
    });
    // 塩田の水面
    for (const p of [[[20, 139], [38, 133], [58, 133], [50, 147], [27, 147]], [[108, 133], [128, 133], [145, 139], [137, 147], [114, 147]]]) {
      part(() => { area(p, rose, (x, y) => 0.5 + (y - 140) * 0.02 + ((x + y * 3) % 17 < 3 ? 0.24 : 0)); }, "#8c6c5c");
    }
    for (const [x, y, w, h] of [[22, 137, 11, 16], [39, 141, 8, 10], [143, 137, 11, 17], [126, 143, 8, 10], [62, 150, 7, 7], [103, 150, 6, 7]]) {
      part(() => {
        poly([[x - w, y], [x, y - h], [x + 1, y + 2]], salt, { t: 0.82, g: 0.2, b: 1 });
        poly([[x, y - h], [x + w, y], [x + 1, y + 2]], salt, { t: 0.46, g: 0.3, b: 1 });
      });
      for (let i = 0; i < 5; i++) dot(x - w * 0.5 + hash(i, x) * w, y - hash(x, i) * h * 0.4, i % 2 ? "#ffffff" : "#b0a8cc");
    }
  }
  // 三角帆8枚の風車
  function sails(ang) {
    for (let i = 0; i < 8; i++) {
      const q = ang + i * TAU / 8, c = Math.cos(q), s = Math.sin(q), tx = -s, ty = c;
      part(() => {
        const a = [HX + c * 12, HY + s * 12], b = [HX + c * 50, HY + s * 50], d = [HX + c * 39 + tx * 19, HY + s * 39 + ty * 19];
        const light = -(tx * 0.5 + ty * 0.7);
        area([a, b, d], canvasM, (x, y) => {
          const r = Math.hypot(x - HX, y - HY), side = (x - HX) * tx + (y - HY) * ty;
          return 0.6 + light * 0.16 + side * 0.012 + ((r | 0) % 11 === 0 ? -0.14 : 0);
        });
        line(b[0], b[1], d[0], d[1], "#d0c4a8", 1);
      }, "#786858");
    }
    for (let i = 0; i < 8; i++) {
      const q = ang + i * TAU / 8, c = Math.cos(q), s = Math.sin(q);
      part(() => { cap(HX, HY, HX + c * 52, HY + s * 52, 1.8, 1.2, wood2, 0.1); });
      const d = ang + i * TAU / 8;
      line(HX + c * 51, HY + s * 51, HX + Math.cos(d) * 39 - Math.sin(d) * 19, HY + Math.sin(d) * 39 + Math.cos(d) * 19, "#8c7458", 1);
    }
    part(() => { ell(HX, HY, 10, 10, wood2); });
    part(() => { ell(HX, HY, 5.5, 5.5, M(["#8a5a14", "#c8902c", "#f0c850", "#fff0a0"], TX.brush, 1)); });
    for (let i = 0; i < 4; i++) { const q = ang * 1 + i * TAU / 4; dot(HX + Math.cos(q) * 8 - 1, HY + Math.sin(q) * 8 - 1, "#fcc06c", 2); }
  }
  function draw(t, a) {
    bake("pans", pans);
    bake("tower", tower);
    const k = t % 24;
    bake("s" + k, () => sails(k / 24 * TAU / 4 + 0.12));
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, x = 12 + p * 24 + i * 46, y = 108 - i * 6 + Math.sin(p * TAU) * 3;
      if (i !== 1 && p > 0.1 && p < 0.9) part(() => { line(x, y, x + 8, y, "#d8f0ff", 2); line(x + 4, y + 4, x + 10, y + 4, "#d8f0ff", 1); }, "#8cb4dc");
    }
    twinkle(t, 6, 24, 124, 7);
    twinkle(t, 22, 143, 124, 6);
    twinkle(t, 38, 44, 134, 5);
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
return salt_pan_windmill_hut_hi;
},
function(){
const volcanic_basalt_maul_hi = (() => {
  // 割れ目から赤い溶岩が覗く六角柱の玄武戦槌　12fps・48コマ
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
    stone: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (hash(x, y) > 0.93 ? 0.14 : hash(x, y) < 0.07 ? -0.14 : 0),
    leather: (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.14 + (noise(x * 0.11, y * 0.11) - 0.5) * 0.1,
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
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? C(c) : c; w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let b = 0; b < w; b++) for (let a = 0; a < w; a++) put(x + a, y + b, col);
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

  const basalt = M(["#1c1826", "#2e2a3c", "#464254", "#625e72", "#868296"], TX.stone, 0.5);
  const iron = M(["#24222e", "#444250", "#6c6a7a", "#a0a0b0", "#dcdce8"], TX.brush, 1);
  const leather = M(["#3c1810", "#602a14", "#8c421c", "#b8662c"], TX.leather, 0.5);
  const wood3 = M(["#2c1410", "#48221a", "#6c3822", "#8c5030"], TX.wood);
  const ember = [["#8c1004", "#d0300c", "#f8701c"], ["#b01c04", "#ec4810", "#ff9424"], ["#d42c08", "#fc6814", "#ffb83c"], ["#f04810", "#ff8c1c", "#ffdc68"], ["#fc6c18", "#ffac30", "#fff4b0"]];
  // 斜め45度の頭部：u=打撃軸(右下向き) v=直交(右上向き)
  const HX = 99, HY = 62, K = Math.SQRT1_2;
  function P(u, v) { return [HX + (u + v) * K, HY + (u - v) * K]; }
  function haft() {
    part(() => { cap(34, 130, 90, 74, 6, 6.5, wood3); });
    part(() => { cap(32, 132, 58, 106, 7.5, 7.5, leather); });
    for (let i = 0; i < 7; i++) {
      const x = 34 + i * 3.7, y = 130 - i * 3.7;
      line(x - 5, y - 5, x + 5, y + 3, "#3c1810", 2);
      line(x - 4, y - 7, x + 6, y + 1, "#b8662c", 1);
    }
    for (const [x, y, r] of [[60, 104, 8], [30, 134, 8]]) part(() => { cap(x - 4, y - 4, x + 4, y + 4, r * 0.55, r * 0.55, iron, 0.08); });
    part(() => { ell(23, 141, 10.5, 10.5, iron); });
    part(() => { ell(23, 141, 4.5, 4.5, "#8c1004"); ell(23, 141, 3, 3, "#f8701c"); });
    dot(21, 139, "#ffdc68", 2); dot(18, 135, "#ffffff", 2);
  }
  function head() {
    const faces = [[25, 37, 0.74], [8, 25, 0.64], [-13, 8, 0.5], [-30, -13, 0.34], [-37, -30, 0.2]];
    part(() => {
      for (const [v0, v1, t] of faces) poly([P(-40, v0), P(40, v0), P(40, v1), P(-40, v1)], basalt, { t: t, g: 0.16, b: 1.2 });
    });
    // 六角柱の端面
    part(() => {
      const cap6 = [P(40, 37), P(49, 22), P(52, -2), P(47, -24), P(40, -37), P(37, -12), P(37, 14)];
      poly(cap6, basalt, { t: 0.4, g: 0.25, b: 2.2 });
    });
    part(() => { poly([P(42, 20), P(48, 8), P(49, -10), P(43, -22), P(40, -4)], basalt, { t: 0.6, g: 0.2, b: 1 }); });
    part(() => { poly([P(-40, 37), P(-47, 20), P(-48, -16), P(-40, -37), P(-38, 0)], basalt, { t: 0.56, g: 0.2, b: 2 }); });
    for (let i = 0; i < 26; i++) {
      const u = -36 + hash(i, 71) * 72, v = -34 + hash(72, i) * 68, p = P(u, v), q = P(u + 3 + hash(i, i) * 4, v + 1);
      line(p[0], p[1], q[0], q[1], i % 2 ? "#1c1826" : "#868296", 1);
    }
  }
  const CRACKS = [
    [[-18, 37], [-12, 24], [-17, 14], [-6, 4], [-10, -8], [2, -17], [-2, -27], [6, -37]],
    [[-6, 4], [6, 8], [10, 18], [18, 22], [17, 30]],
    [[2, -17], [13, -14], [17, -20]],
    [[18, 37], [13, 30], [17, 30]],
    [[-17, 14], [-21, 8], [-20, -2]],
    [[40, 4], [45, 8], [44, -4], [50, -9]],
    [[-44, 12], [-41, 2], [-45, -8], [-42, -18]]
  ];
  function cracks(h) {
    const c = ember[h];
    for (let n = 0; n < CRACKS.length; n++) {
      const pts = CRACKS[n].map(([u, v]) => P(u, v)), w = n === 0 ? 3.4 : 2.2;
      part(() => { for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, w * 0.85, c[0]); }, "#1c0810");
      for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c[1], n === 0 ? 3 : 2);
      for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c[2], 1);
    }
    for (const [u, v] of [[-6, 4], [2, -17], [10, 18]]) { const p = P(u, v); ell(p[0], p[1], 2 + h * 0.4, 2 + h * 0.4, c[2]); }
  }
  function bands() {
    for (const u of [-30, 27]) {
      part(() => {
        const faces = [[25, 39, 0.8], [8, 25, 0.66], [-13, 8, 0.52], [-30, -13, 0.36], [-39, -30, 0.24]];
        for (const [v0, v1, t] of faces) poly([P(u - 6, v0), P(u + 6, v0), P(u + 6, v1), P(u - 6, v1)], iron, { t: t, g: 0.14, b: 1.2 });
      }, "#14101c");
      const a = P(u - 4, 38), b = P(u - 4, -38);
      line(a[0], a[1], b[0], b[1], "#a0a0b0", 1);
      for (const v of [31, 16, -2, -21]) { const p = P(u + 1, v); part(() => { ell(p[0], p[1], 2.8, 2.8, iron, { k: 0.1 }); }, "#14101c"); dot(p[0] - 1, p[1] - 1, "#ffffff"); }
    }
    part(() => { poly([P(-9, -37), P(9, -37), P(7, -45), P(-7, -45)], iron, { t: 0.44, g: 0.3, b: 1.5 }); });
  }
  function weapon(h) { haft(); head(); cracks(h); bands(); }
  function draw(t, a) {
    const h = Math.round((0.5 - 0.5 * Math.cos(a * 2)) * 4);
    bake("m" + h, () => weapon(h));
    for (let i = 0; i < 20; i++) {
      const k = ((t * (i % 2 ? 1 : 2) + i * 11) % 48) / 48;
      const s = hash(i, 80);
      const x = 62 + s * 82 + Math.sin(k * TAU + i) * 5, y = 20 + hash(81, i) * 80 - k * 34;
      if (y < 9 || y > 140 || k > 0.85) continue;
      if (k < 0.55) part(() => { dot(x, y, k < 0.25 ? "#fff0a0" : "#ff9424", i % 3 === 0 ? 3 : 2); }, "#8c1c04");
      else dot(x, y, "#e0400c", 2);
    }
    twinkle(t, 12, 74, 38, 6, "#e8e8ff", "#5c5874");
    twinkle(t, 36, 18, 134, 5);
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
return volcanic_basalt_maul_hi;
},
function(){
const frog_webbed_foot_hi = (() => {
  // 水かきが広がるカエルの後ろ足　12fps・48コマ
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

  const skin = M(["#14501c", "#1c7424", "#30a02c", "#5cc434", "#a0e44c"], TX.pore, 1.2);
  const belly = M(["#6c9430", "#a4c448", "#d4e878", "#f4ffac"], TX.soft, 0.8);
  const web = M(["#23804a", "#3ca45c", "#66c470", "#98e08c", "#d0fcbc"], TX.none);
  const spots = M(["#0c3c14", "#14561c", "#247824"], TX.none);
  const drop = M(["#2c74c4", "#58a8e8", "#98d4fc", "#e0f8ff"], TX.none, 1.4);
  const PALM = [80, 78];
  function toes(open) {
    const spread = 0.34 + open * 0.66;
    const base = [-58, -28, 2, 33, 66], len = [42, 62, 74, 63, 44];
    return base.map((d, i) => {
      const q = TAU / 4 + (-d * 0.02) * spread * (d < 0 ? 1.04 : 1) + (i - 2) * 0.01;
      const L = len[i] * (1 - (1 - open) * 0.04);
      const bend = (i - 2) * (1 - open) * 4;
      return { tip: [PALM[0] + Math.cos(q) * L + (i - 2) * 2, PALM[1] + Math.sin(q) * L], mid: [PALM[0] + Math.cos(q) * L * 0.55 + bend + (i - 2) * 1.5, PALM[1] + Math.sin(q) * L * 0.55], q: q };
    });
  }
  function leg() {
    part(() => { tube([[28, 26], [46, 20], [68, 29], [84, 47]], 11, 8.5, skin); });
    part(() => { tube([[84, 47], [81, 55], [79, 66], [PALM[0], PALM[1]]], 8, 9.5, skin); });
    curve([[26, 35], [46, 29], [64, 37], [76, 52]], "#d4e878", 2);
    curve([[75, 56], [73, 66], [74, 74]], "#d4e878", 2);
    for (const [x, y, rx, ry, q] of [[38, 21, 7, 4, -0.2], [56, 24, 6, 3.6, 0.3], [70, 35, 4, 2.8, 0.7], [30, 27, 2.6, 2, 0], [85, 57, 2.6, 4, 0.1]]) {
      ell(x, y, rx, ry, spots, { a: q }); dot(x - rx * 0.4, y - ry * 0.5, "#5cc434", 2);
    }
    curve([[30, 19], [46, 14], [62, 19], [73, 28]], "#d8fc90", 2);
  }
  function foot(open) {
    const T = toes(open);
    // 水かき
    for (let i = 0; i < 4; i++) {
      const a = T[i], b = T[i + 1];
      const ta = [a.mid[0] + (a.tip[0] - a.mid[0]) * 0.9, a.mid[1] + (a.tip[1] - a.mid[1]) * 0.9];
      const tb = [b.mid[0] + (b.tip[0] - b.mid[0]) * 0.9, b.mid[1] + (b.tip[1] - b.mid[1]) * 0.9];
      const c = [(ta[0] + tb[0]) / 2 * 0.8 + PALM[0] * 0.2, (ta[1] + tb[1]) / 2 * 0.8 + PALM[1] * 0.2];
      const edge = spline([ta, c, tb], 8);
      const p = [PALM, a.mid, ta].concat(edge, [tb, b.mid]);
      part(() => {
        area(p, web, (x, y) => {
          const r = Math.hypot(x - PALM[0], y - PALM[1]);
          return 0.26 + r * 0.0058 + (noise(x * 0.12, y * 0.12) - 0.5) * 0.3 - (1 - open) * ((x + y * 2) % 14 < 5 ? 0.14 : 0);
        });
      }, "#1c6c34");
      for (let k = 1; k < 3; k++) {
        const e = [ta[0] + (tb[0] - ta[0]) * k / 3, ta[1] + (tb[1] - ta[1]) * k / 3];
        const m = [(PALM[0] + e[0]) / 2 * 0.82 + c[0] * 0.18, (PALM[1] + e[1]) / 2 * 0.82 + c[1] * 0.18 + 3];
        curve([PALM, m, [e[0] * 0.3 + c[0] * 0.7, e[1] * 0.3 + c[1] * 0.7]], "#54ac68", 1);
      }
      curve([[ta[0], ta[1] - 2], [c[0], c[1] - 2], [tb[0], tb[1] - 2]], "#e8ffd8", 1);
    }
    for (let i = 0; i < 5; i++) {
      const { tip, mid } = T[i];
      part(() => {
        tube([PALM, mid, tip], 6.4, 3, skin, (len) => (len % 17 < 2.5 && len > 14 ? -0.14 : 0));
        ell(tip[0], tip[1], 6.2, 5.8, skin, { k: 0.06 });
      });
      curve([[PALM[0] - 2, PALM[1] + 3], [mid[0] - 2, mid[1]], [tip[0] - 2, tip[1] - 6]], "#a0e44c", 1);
      ell(tip[0] - 2, tip[1] - 2, 2, 1.6, "#d8fc90"); dot(tip[0] - 3, tip[1] - 3, "#ffffff");
    }
    part(() => { ell(PALM[0], PALM[1], 13, 11, skin); });
    ell(PALM[0] - 4, PALM[1] - 2, 3.4, 2.6, spots); ell(PALM[0] + 5, PALM[1] + 3, 2.4, 2, spots);
    dot(PALM[0] - 7, PALM[1] - 6, "#d8fc90", 3);
  }
  function water(t) {
    for (let n = 0; n < 2; n++) {
      const p = ((t + n * 24) % 48) / 48, r = 22 + p * 46;
      for (let i = 0; i < 120; i++) {
        const q = i / 120 * TAU;
        if (p > 0.5 && i % 4 < (p > 0.75 ? 3 : 2)) continue;
        const x = 82 + Math.cos(q) * r, y = 146 + Math.sin(q) * r * 0.11;
        dot(x, y, p < 0.4 ? "#58a8e8" : "#98d4fc", p < 0.5 ? 2 : 1);
      }
    }
  }
  function droplet(x, y, s) {
    part(() => { ell(x, y, 5 * s, 5.6 * s, drop); poly([[x - 4 * s, y - 3 * s], [x, y - 11 * s], [x + 4 * s, y - 3 * s]], drop, { t: 0.62, g: 0.3, b: 1 }); }, "#14447c");
    dot(x - 2 * s, y - 2 * s, "#ffffff", 2);
  }
  function draw(t, a) {
    water(t);
    bake("leg", leg);
    const k = Math.round((0.5 + 0.5 * Math.cos(a * 2)) * 10);
    bake("f" + k, () => foot(k / 10));
    const y1 = 30 + ((t * 2.6) % 62);
    droplet(132, y1 + 8, 1);
    droplet(146, 40 + ((t + 24) % 48) * 1.6, 0.7);
    droplet(24, 72 + ((t + 12) % 48) * 1.1, 0.8);
    if (t % 24 > 12 && t % 24 < 22) {
      const s = t % 24 - 12;
      for (const d of [-1, 1]) { droplet(82 + d * (46 + s * 2), 130 - s * 2.4 + s * s * 0.18, 0.6); }
    }
    twinkle(t, 10, 116, 34, 7);
    twinkle(t, 34, 34, 56, 6);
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
return frog_webbed_foot_hi;
},
function(){
const optic_phoropter_lens_hi = (() => {
  // レンズが切り替わる眼科検眼マスク　12fps・48コマ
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

  const black = M(["#141222", "#242038", "#3a3654", "#5a5678", "#86829e"], TX.soft, 1);
  const silver = M(["#54527a", "#8688a8", "#b4b8cc", "#dee0ec", "#ffffff"], TX.brush, 1);
  const LENS = [
    M(["#06385c", "#0a6890", "#12a0c0", "#4cd4dc", "#bcfcf4"], TX.none, 1.6),
    M(["#6c2c04", "#ac5004", "#e88408", "#ffb828", "#ffec98"], TX.none, 1.6),
    M(["#3c146c", "#64249c", "#9444cc", "#c884f0", "#f0d0ff"], TX.none, 1.6),
    M(["#0c5424", "#148434", "#2cbc4c", "#78e474", "#d8ffc0"], TX.none, 1.6)
  ];
  function screw(x, y) { ell(x, y, 3, 3, silver); line(x - 1, y + 1, x + 1, y - 1, "#54527a"); }
  function body() {
    // 支柱
    part(() => { box(73, 20, 18, 34, 3, silver, { t: 0.5, g: 0.45, b: 3 }); });
    part(() => { box(60, 12, 44, 14, 6, silver, { t: 0.62, g: 0.3, b: 3 }); });
    part(() => { box(66, 40, 32, 9, 3, black, { t: 0.5, g: 0.3, b: 2 }); });
    part(() => { box(54, 46, 56, 14, 4, silver, { t: 0.56, g: 0.36, b: 2.5 }); });
    for (let x = 62; x <= 102; x += 4) line(x, 50, x, 55, "#54527a", 1);
    // 蝶形の本体
    for (const s of [-1, 1]) {
      const q = u => 82 + s * u;
      const p = spline([[q(3), 68], [q(14), 57], [q(40), 54], [q(60), 62], [q(68), 82], [q(66), 106], [q(52), 123], [q(30), 126], [q(14), 114], [q(9), 96], [q(3), 90], [q(3), 68]], 7);
      part(() => {
        area(p, black, (x, y) => {
          const u = (x - q(36)) / 34, v = (y - 90) / 38;
          return lit(u * 0.8, v * 0.8, Math.sqrt(Math.max(0.05, 1 - u * u * 0.6 - v * v * 0.6)), 1) - 0.02;
        });
      });
      curve([[q(12), 62], [q(38), 58], [q(57), 65], [q(64), 80]], "#86829e", 2);
    }
    part(() => { box(70, 62, 24, 30, 6, silver, { t: 0.52, g: 0.4, b: 3 }); });
    screw(76, 68); screw(88, 68); screw(76, 86); screw(88, 86);
    part(() => { box(74, 73, 16, 8, 2, black, { t: 0.4 }); });
    for (let x = 77; x < 89; x += 3) line(x, 75, x, 78, "#dee0ec", 1);
    // 鼻当てと下部
    part(() => { cap(82, 92, 82, 134, 4, 4, silver); });
    part(() => { ell(82, 137, 25, 8, black, { k: 0.06 }); });
    part(() => { ell(82, 133, 13, 5, silver); });
    for (const s of [-1, 1]) part(() => { cap(82 + s * 6, 98, 82 + s * 15, 108, 3.4, 3.4, silver); ell(82 + s * 16, 109, 4.5, 5.5, black, { k: 0.15 }); });
    for (const s of [-1, 1]) {
      part(() => { ell(82 + s * 37, 90, 25, 25, silver); });
      part(() => { ell(82 + s * 37, 90, 20.5, 20.5, black, { k: -0.14 }); });
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; line(82 + s * 37 + Math.cos(a) * 21.5, 90 + Math.sin(a) * 21.5, 82 + s * 37 + Math.cos(a) * (i % 6 ? 23 : 24), 90 + Math.sin(a) * (i % 6 ? 23 : 24), "#54527a"); }
      screw(82 + s * 16, 63); screw(82 + s * 60, 108); screw(82 + s * 35, 121);
      part(() => { box(82 + s * 40 - 9, 57, 18, 7, 2, silver, { t: 0.6 }); });
      line(82 + s * 40 - 5, 60, 82 + s * 40 + 5, 60, "#54527a", 1);
    }
  }
  function lens(cx, cy, n, flash) {
    const m = LENS[n];
    part(() => {
      for (let y = cy - 17; y <= cy + 17; y++) for (let x = cx - 17; x <= cx + 17; x++) {
        const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) / 17;
        if (r > 1) continue;
        let v = 0.2 + r * 0.22 + (dx + dy) * 0.012 + (r > 0.82 ? -0.14 : 0);
        if (Math.abs(r - 0.56) < 0.07) v += dx + dy > 0 ? 0.3 : 0.08;
        put(x, y, tone(m, v + flash, x, y));
      }
    });
    ell(cx - 6, cy - 7, 5, 3.4, "#ffffff", { a: -0.7 });
    dot(cx + 6, cy + 7, "#ffffff", 2); dot(cx - 11, cy + 1, m.r[m.r.length - 2], 2);
    curve([[cx + 3, cy + 12], [cx + 9, cy + 9], [cx + 12, cy + 3]], "#ffffff", 1);
  }
  function knob(x, y, r, rot) {
    part(() => {
      for (let i = 0; i < 12; i++) { const a = rot + i / 12 * TAU; ell(x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, silver); }
      ell(x, y, r, r, silver);
    });
    part(() => { ell(x, y, r * 0.55, r * 0.55, black, { k: 0.12 }); }, "#54527a");
    line(x, y, x + Math.cos(rot - TAU / 4) * r * 0.9, y + Math.sin(rot - TAU / 4) * r * 0.9, "#ff5448", 2);
  }
  function draw(t, a) {
    bake("body", body);
    const k = t % 12, step = (t / 12) | 0;
    const turn = step * TAU / 4 + (k > 8 ? (k - 8) / 4 * TAU / 4 : 0);
    const f = k < 3 ? [0.34, 0.2, 0.08][k] : 0;
    bake("L" + step + "_" + Math.min(k, 3), () => lens(45, 90, step % 4, f));
    bake("R" + step + "_" + Math.min(k, 3), () => lens(119, 90, (step + 1) % 4, f));
    knob(22, 82, 8, turn);
    knob(25, 108, 6, -turn * 2);
    knob(142, 82, 8, -turn);
    knob(139, 108, 6, turn * 2);
    if (k < 4) {
      for (const s of [-1, 1]) {
        const cx = 82 + s * 37, r = 27 + k * 3;
        part(() => { for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + 0.39; line(cx + Math.cos(q) * r, 90 + Math.sin(q) * r, cx + Math.cos(q) * (r + 4 - k), 90 + Math.sin(q) * (r + 4 - k), "#fff3a8", 2); } }, "#b4721e");
      }
    }
    twinkle(t, 16, 100, 17, 7);
    twinkle(t, 40, 38, 58, 6);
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
return optic_phoropter_lens_hi;
}
]);
