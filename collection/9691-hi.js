window.pixelBatch("9691-hi",[
function(){
const body_happy_mouth_hi = (() => {
  // にっこり笑顔の口　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const LIP = ramp("480a28 700f38 9c1a4a c83260 e85078 f97490 ff9caa ffcad0");
  const TOOTH = ramp("8c82ac b4abcc d6cfe6 ece8f4 fbfaff ffffff");
  const TONGUE = ramp("7a1438 a42450 cc3c66 ea5a7e f87c96 ffa4b4");
  const OUTER = [[20, 64], [31, 55], [46, 46], [62, 44], [74, 47], [82, 52], [90, 47], [102, 44], [118, 46], [133, 55], [144, 64], [139, 84], [128, 108], [108, 127], [82, 135], [56, 127], [36, 108], [25, 84]];
  function inner(open) {
    return [[30, 68], [44, 65], [60, 63], [72, 64], [82, 67], [92, 64], [104, 63], [120, 65], [134, 68], [128, 84], [118, 102 + open * 0.7], [102, 115 + open], [82, 119 + open], [62, 115 + open], [46, 102 + open * 0.7], [36, 84]];
  }
  function mouth(open) {
    const outer = spline(OUTER.map(p => [p[0], p[1] + (p[1] > 80 ? open * (p[1] - 80) / 55 : 0)]), true, 5);
    const hole = spline(inner(open), true, 5);
    const lips = make(() => poly(outer, 1), LIP, {
      bevel: 12, base: 0.58, k: 0.8, spec: 1.2, grad: 0.2, line: "#2c0420",
      decor: () => {
        curve([[38, 56], [50, 49], [62, 48], [70, 50]], "#ffcad0", 3);
        curve([[96, 49], [104, 47], [114, 48]], "#ff9caa", 2);
        curve([[58, 127 + open], [72, 130 + open], [86, 130 + open]], "#ffcad0", 4);
        curve([[94, 129 + open], [101, 127 + open]], "#ffffff", 3);
        for (const x of [50, 64, 100, 114]) curve([[x, 122 + open - Math.abs(x - 82) * 0.3], [x + (x < 82 ? -1 : 1), 127 + open - Math.abs(x - 82) * 0.3]], "#c83260", 1);
      }
    });
    const cavity = make(() => poly(hole, 1), ramp("1c0416 340823 4e0d30 6c153e 861e4c"), {
      bevel: 6, base: 0.42, k: -0.5, grad: -0.5, line: "#380620"
    });
    const prev = g, buf = new Uint32Array(T);
    g = buf;
    put(cavity);
    // 舌
    const ty = 106 + open;
    const tongue = make(() => { oval(70, ty, 24, 14, 1); oval(94, ty, 24, 14, 1); oval(82, ty + 4, 30, 14, 1); }, TONGUE, {
      bevel: 13, base: 0.55, spec: 0.8, line: "#5a0c2c",
      tex: (x, y) => (hash(x >> 1, y >> 1) > 0.82 ? 0.09 : 0) - 0.02,
      decor: () => {
        curve([[82, ty - 9], [81, ty], [82, ty + 9]], "#a42450", 2);
        curve([[60, ty - 6], [66, ty - 10], [73, ty - 10]], "#ffa4b4", 2);
        curve([[93, ty - 10], [99, ty - 9]], "#ffa4b4", 2);
      }
    });
    clip = cavity.idx.length ? mask(cavity) : null;
    put(tongue);
    // 上の歯並びと下の歯の先（すき間に輪郭線が入る）
    const widths = [7, 9, 11, 13, 13, 11, 9, 7];
    put(make(() => {
      let x = 37;
      widths.forEach((w, i) => {
        const u = (x + w / 2 - 82) / 52, h = 30 - u * u * 12 + (i === 3 || i === 4 ? 2 : 0);
        rrect(x, 58, w, h, 4, 1);
        x += w + 2;
      });
    }, TOOTH, { bevel: 4, base: 0.74, k: 0.7, grad: 0.3, line: "#6a5c90" }));
    put(make(() => {
      for (let i = 0; i < 6; i++) {
        const cx = 59 + i * 9.4, yy = 119 + open - Math.pow((cx - 82) / 22, 2) * 7;
        rrect(cx - 4, yy - 6, 7, 10, 3, 1);
      }
    }, TOOTH, { bevel: 3, base: 0.6, line: "#6a5c90" }));
    clip = null;
    g = prev;
    return [lips, buf, cavity];
  }
  function mask(L) {
    const m = new Uint32Array(T);
    for (let i = 0; i < L.idx.length; i++) m[L.idx[i]] = 1;
    return m;
  }
  const DOTS = [[20, 30, "#ffd23c", "#fff6b0"], [142, 30, "#48c8ff", "#d0f4ff"], [16, 122, "#ff5ea0", "#ffd0e4"], [148, 120, "#6cd84c", "#dcffc4"], [62, 20, "#ff5ea0", "#ffd0e4"], [104, 22, "#48c8ff", "#d0f4ff"]];
  function scene(t, a) {
    const hop = Math.abs(Math.sin(t / 24 * Math.PI));
    const dy = Math.round(4 - 8 * hop), open = Math.round(hop * 2) * 2;
    floorShadow(82, 151, 40 - hop * 6, 3, "#a4809c");
    const L = layer("m" + open, () => mouth(open));
    put(L[0], 0, dy);
    const buf = L[1], hole = L[2];
    for (let i = 0; i < hole.idx.length; i++) g[hole.idx[i] + dy * N] = buf[hole.idx[i]];
    for (let i = 0; i < hole.ol.length; i++) g[hole.ol[i] + dy * N] = C("#4a0824");
    // 口角のえくぼ
    for (const s of [-1, 1]) {
      const x = 82 + s * 66;
      curve([[x - s * 2, 54 + dy], [x + s * 4, 60 + dy], [x + s * 5, 68 + dy], [x + s * 2, 74 + dy]], "#8a2048", 3);
      curve([[x - s * 2, 54 + dy], [x + s * 4, 60 + dy], [x + s * 5, 68 + dy], [x + s * 2, 74 + dy]], "#ff9caa", 1);
    }
    // 弾む光の粒
    DOTS.forEach(([x, y, c, hi], i) => {
      const j = Math.abs(Math.sin(t / 24 * Math.PI + i * 1.1));
      const py = Math.round(y - j * 8), r = 3.5 + (i % 2);
      oval(x, py, r, r * (j < 0.2 ? 0.75 : 1), c);
      oval(x - 1, py - 1, 1.3, 1.3, hi);
    });
    spark(124, 30, 9 * bump(t % 24, 3, 19));
    spark(38, 34, 7 * bump((t + 12) % 24, 3, 19));
    spark(130, 138, 7 * bump((t + 6) % 24, 3, 19), "#ffffff", "#ff8cc0");
    spark(30, 140, 6 * bump((t + 18) % 24, 3, 19), "#ffffff", "#8fd8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return body_happy_mouth_hi;
},
function(){
const body_peace_hand_hi = (() => {
  // ピースサインの手　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const SKIN = ramp("782a36 a04446 c46054 e08066 f4a07c fdbd96 ffd6b2 ffe9d0");
  const LINE = "#4e1622";
  const skinTex = (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.05;
  function limb(pts, rs, extra = {}) {
    return make(() => { for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], rs[i - 1], rs[i], 1); }, SKIN,
      Object.assign({ bevel: Math.max(...rs), base: 0.58, k: 0.66, spec: 0.35, line: LINE, tex: skinTex, shadow: true }, extra));
  }
  function crease(x, y, ang, w) {
    const px0 = Math.cos(ang), py0 = Math.sin(ang);
    curve([[x - px0 * w, y - py0 * w], [x, y + 1.6], [x + px0 * w, y + py0 * w]], "#c46054", 1);
    curve([[x - px0 * w * 0.7, y - py0 * w * 0.7 + 2], [x, y + 3.6], [x + px0 * w * 0.7, y + py0 * w * 0.7 + 2]], "#ffd6b2", 1);
  }
  function finger(bx, by, ang, len) {
    const ux = Math.sin(ang), uy = -Math.cos(ang);
    const P = q => [bx + ux * len * q, by + uy * len * q];
    return limb([P(0), P(0.34), P(0.66), P(1)], [13, 12, 11.8, 10.6], {
      bevel: 11,
      decor: () => {
        for (const q of [0.36, 0.67]) crease(...P(q), ang, 8);
        const tip = P(0.93);
        oval(tip[0] - 3, tip[1] + 1, 4, 6, "#ffd6b2", ang);
        oval(tip[0] - 4, tip[1] - 1, 2, 3, "#ffe9d0", ang);
      }
    });
  }
  function palm() {
    const pts = spline([[54, 92], [68, 83], [88, 82], [104, 85], [121, 96], [122, 114], [112, 132], [106, 142], [64, 142], [52, 128], [48, 108]], true, 5);
    return make(() => poly(pts, 1), SKIN, {
      bevel: 20, base: 0.56, k: 0.7, line: LINE, tex: skinTex,
      decor: () => {
        curve([[62, 98], [80, 104], [86, 120], [84, 134]], "#c46054", 1);
        curve([[63, 100], [80, 106], [85, 121]], "#ffd6b2", 1);
        curve([[68, 94], [86, 96], [102, 92]], "#c46054", 1);
        curve([[92, 128], [102, 118], [112, 112]], "#e08066", 1);
      }
    });
  }
  function folded() {
    return [
      limb([[105, 87], [103, 110]], [11.5, 10.5], { decor: () => { crease(104, 100, 0.08, 7); oval(101, 88, 3, 4, "#ffe9d0", 0.2); } }),
      limb([[121, 97], [116, 117]], [10, 9.2], { decor: () => { crease(119, 107, 0.25, 6); oval(118, 98, 2.4, 3, "#ffe9d0", 0.3); } })
    ];
  }
  function thumb() {
    return limb([[60, 134], [50, 116], [68, 104], [97, 106]], [14, 13, 11.5, 9.6], {
      bevel: 12,
      decor: () => {
        crease(70, 105, Math.PI / 2 - 0.1, 8);
        oval(92, 104, 7, 4.5, "#f0906e", 0.08);
        oval(92, 104, 6, 3.6, "#ffc4ac", 0.08);
        line(88, 102, 93, 102, "#ffe9d0", 1);
        curve([[52, 126], [46, 116], [54, 108]], "#ffd6b2", 2);
      }
    });
  }
  function cuff() {
    return [
      make(() => poly([[60, 141], [110, 141], [121, 154], [49, 154]], 1), ramp("10205a 1c3488 2c50bc 4676e4 6c9cff a8c8ff"), {
        bevel: 6, line: "#0a0e34", tex: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : 0.01),
        decor: () => { for (let x = 62; x < 112; x += 9) curve([[x, 146], [x - 1, 153]], "#1c3488", 1); }
      }),
      make(() => rrect(55, 134, 60, 11, 5, 1), ramp("8c88b4 bcbada e2e2f2 f8f8ff ffffff"), {
        bevel: 5, base: 0.64, line: "#2c2450", shadow: true,
        decor: () => { line(59, 141, 111, 141, "#bcbada"); oval(102, 139, 2.5, 2.5, "#e8b030"); px(101, 138, C("#fff4b0")); }
      })
    ];
  }
  function scene(t, a) {
    const wag = Math.sin(t / 24 * TAU);
    const step = Math.round(wag * 4);
    const dy = Math.round(-1.6 * Math.abs(wag));
    const th = step * 0.022;
    put(layer("i" + step, () => finger(72, 96, -0.34 - th, 65)), 0, dy);
    put(layer("m" + step, () => finger(92, 94, 0.2 + th, 69)), 0, dy);
    put(layer("palm", palm), 0, dy);
    layer("folded", folded).forEach(L => put(L, 0, dy));
    put(layer("thumb", thumb), 0, dy);
    layer("cuff", cuff).forEach(L => put(L, 0, dy));
    // ゆれの軌跡
    if (Math.abs(wag) > 0.6) {
      const s = wag > 0 ? 1 : -1;
      const x = s > 0 ? 36 : 126, yy = 34;
      arc(x + s * 8, yy, 14, 18, s > 0 ? 2.55 : 0.6 - 1.2, s > 0 ? 3.75 : 0.6, "#48a8f0", 2);
      arc(x + s * 14, yy, 14, 18, s > 0 ? 2.8 : -0.35, s > 0 ? 3.5 : 0.35, "#a8dcff", 2);
    }
    spark(75, 23, 8 * bump(t % 24, 2, 18));
    spark(136, 30, 9 * bump((t + 12) % 24, 2, 18));
    spark(28, 76, 7 * bump((t + 6) % 24, 2, 18), "#ffffff", "#ff8cc0");
    spark(140, 78, 7 * bump((t + 18) % 24, 2, 18), "#ffffff", "#5cc8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return body_peace_hand_hi;
},
function(){
const body_ok_hand_hi = (() => {
  // オッケーサイン　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const SKIN = ramp("782a36 a04446 c46054 e08066 f4a07c fdbd96 ffd6b2 ffe9d0");
  const LINE = "#4e1622";
  const skinTex = (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.05;
  function limb(pts, rs, extra = {}) {
    return make(() => { for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], rs[i - 1], rs[i], 1); }, SKIN,
      Object.assign({ bevel: Math.max(...rs.slice(1)), base: 0.58, k: 0.66, spec: 0.35, line: LINE, tex: skinTex, shadow: true }, extra));
  }
  function crease(x, y, ang, w) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    curve([[x - cs * w, y - sn * w], [x - sn * -1.4, y + cs * 1.4], [x + cs * w, y + sn * w]], "#c46054", 1);
    curve([[x - cs * w * 0.7, y - sn * w * 0.7 + 2], [x, y + 3.4], [x + cs * w * 0.7, y + sn * w * 0.7 + 2]], "#ffd6b2", 1);
  }
  function upright(bx, by, tx, ty, r0, r1) {
    const P = q => [bx + (tx - bx) * q, by + (ty - by) * q];
    const ang = Math.atan2(tx - bx, by - ty);
    return limb([P(0), P(0.5), P(1)], [r0, (r0 + r1) / 2, r1], {
      decor: () => {
        for (const q of [0.42, 0.7]) crease(...P(q), ang, r1 * 0.7);
        const tip = P(0.93);
        oval(tip[0] - 3, tip[1] + 1, 3.6, 5.5, "#ffd6b2", ang);
        oval(tip[0] - 4, tip[1] - 1, 1.8, 2.8, "#ffe9d0", ang);
      }
    });
  }
  function hand() {
    const palm = spline([[66, 90], [84, 82], [102, 86], [118, 98], [118, 116], [108, 132], [104, 140], [66, 140], [54, 126], [62, 110]], true, 5);
    return [
      upright(108, 104, 139, 58, 10.5, 8.6),
      upright(100, 96, 116, 32, 11.6, 9.6),
      upright(86, 92, 82, 24, 12.4, 10.4),
      make(() => poly(palm, 1), SKIN, {
        bevel: 19, base: 0.56, k: 0.7, line: LINE, tex: skinTex,
        decor: () => {
          curve([[70, 96], [86, 104], [90, 122], [86, 136]], "#c46054", 1);
          curve([[71, 98], [86, 106], [89, 122]], "#ffd6b2", 1);
          curve([[80, 92], [96, 100], [110, 100]], "#c46054", 1);
        }
      }),
      limb([[78, 136], [56, 125], [37, 110], [28, 89]], [14.5, 12.5, 10.5, 8.8], {
        bevel: 11,
        decor: () => {
          crease(43, 113, 0.9, 7);
          oval(27, 94, 3.6, 6, "#ffc4ac", -0.35);
          oval(26, 93, 2, 4, "#ffe9d0", -0.35);
          curve([[60, 134], [46, 124], [38, 118]], "#ffd6b2", 2);
        }
      }),
      limb([[80, 98], [68, 72], [49, 62], [33, 68], [27, 80]], [13.5, 11.5, 10, 9, 8.4], {
        bevel: 10,
        decor: () => {
          crease(64, 70, -0.9 + Math.PI / 2, 8);
          crease(41, 66, -0.25 + Math.PI / 2, 7);
          curve([[30, 67], [40, 58], [52, 56], [62, 61]], "#ffd6b2", 2);
          curve([[35, 63], [44, 58], [50, 58]], "#ffe9d0", 1);
        }
      })
    ];
  }
  function cuff() {
    return [
      make(() => poly([[62, 140], [110, 140], [121, 153], [51, 153]], 1), ramp("06362a 0c5640 17785a 2a9c74 4cc492 9ce8c0"), {
        bevel: 6, line: "#042018", tex: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : 0.01),
        decor: () => { for (let x = 64; x < 112; x += 9) curve([[x, 145], [x - 1, 152]], "#0c5640", 1); }
      }),
      make(() => rrect(57, 133, 58, 11, 5, 1), ramp("8c88b4 bcbada e2e2f2 f8f8ff ffffff"), {
        bevel: 5, base: 0.64, line: "#2c2450", shadow: true,
        decor: () => { line(61, 140, 111, 140, "#bcbada"); oval(102, 138, 2.5, 2.5, "#e8b030"); px(101, 137, C("#fff4b0")); }
      })
    ];
  }
  function scene(t, a) {
    const hop = Math.abs(Math.sin(t / 24 * Math.PI));
    const dy = Math.round(2 - 5 * hop);
    layer("hand", hand).forEach(L => put(L, 0, dy));
    layer("cuff", cuff).forEach(L => put(L, 0, dy));
    // 輪の内側を回る光
    if (t % 24 < 18) {
      const q = 2.4 + (t % 24) / 18 * TAU;
      for (let k = 3; k >= 1; k--) {
        const qq = q - k * 0.32;
        oval(51 + Math.cos(qq) * 12, 88 + dy + Math.sin(qq) * 12, 2.6 - k * 0.6, 2.6 - k * 0.6, k > 1 ? "#ffb428" : "#ffe25c");
      }
      spark(51 + Math.cos(q) * 12, 88 + dy + Math.sin(q) * 12, 10 * bump(t % 24, -3, 21));
    }
    // 輪の外に広がる合図線
    const e = (t % 24);
    if (e < 10) {
      for (const g0 of [2.75, 3.3, 3.85, 4.4]) {
        const r0 = 39 + e * 0.6, r1 = r0 + 8 - e * 0.5;
        line(52 + Math.cos(g0) * r0, 84 + dy + Math.sin(g0) * r0, 52 + Math.cos(g0) * r1, 84 + dy + Math.sin(g0) * r1, "#ffb428", e < 6 ? 3 : 2);
      }
    }
    spark(134, 22, 9 * bump(t, 6, 26), "#ffffff", "#ffd45a");
    spark(42, 24, 7 * bump(t, 18, 38), "#ffffff", "#5cc8ff");
    spark(140, 116, 8 * bump(t, 28, 46), "#ffffff", "#ff8cc0");
    spark(20, 134, 6 * bump((t + 24) % 48, 14, 34), "#ffffff", "#5cc8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return body_ok_hand_hi;
},
function(){
const body_fist_bump_hi = (() => {
  // グーの握りこぶし　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const SKIN = ramp("722632 9a3e42 be5850 da7a62 f09a78 fcb993 ffd4b0 ffe8ce");
  const LINE = "#461220";
  const skinTex = (x, y) => (noise(x * 0.18, y * 0.18) - 0.5) * 0.06;
  function fist(z) {
    const X = x => 82 + (x - 82) * z, Y = y => 90 + (y - 90) * z;
    const M = pts => pts.map(p => [X(p[0]), Y(p[1])]);
    const limb = (pts, rs, extra = {}) => make(() => {
      for (let i = 1; i < pts.length; i++) cap(X(pts[i - 1][0]), Y(pts[i - 1][1]), X(pts[i][0]), Y(pts[i][1]), rs[i - 1] * z, rs[i] * z, 1);
    }, SKIN, Object.assign({ bevel: rs[rs.length - 1] * z, base: 0.57, k: 0.7, spec: 0.35, line: LINE, tex: skinTex, shadow: true }, extra));
    const shape = (pts, r, o) => make(() => poly(spline(M(pts), true, 5), 1), r, o);
    const out = [];
    out.push(shape([[50, 114], [112, 114], [120, 145], [44, 145]], ramp("5a0c20 86122a b41e34 da3440 f65c54 ff9a86"), {
      bevel: 9 * z, line: "#30040f", tex: (x, y) => ((x + y * 2) % 4 === 0 ? -0.07 : 0.01),
      decor: () => { for (let i = 0; i < 6; i++) curve(M([[56 + i * 11, 128], [55 + i * 11.6, 142]]), "#86122a", 1); }
    }));
    out.push(shape([[47, 113], [115, 113], [117, 127], [45, 127]], ramp("8c88b4 bcbada e2e2f2 f8f8ff ffffff"), {
      bevel: 5 * z, base: 0.64, line: "#2c2450", shadow: true,
      decor: () => { line(X(50), Y(123), X(112), Y(123), "#bcbada"); oval(X(103), Y(119), 3 * z, 3 * z, "#e8b030"); px(Math.round(X(102)), Math.round(Y(118)), C("#fff4b0")); }
    }));
    // 手の甲側のかたまり
    out.push(shape([[30, 58], [46, 46], [76, 42], [106, 44], [132, 56], [136, 86], [124, 108], [108, 118], [56, 118], [34, 100]], SKIN, {
      bevel: 15 * z, base: 0.4, k: 0.7, line: LINE, tex: skinTex
    }));
    // 指の付け根（第一関節）
    const knuck = [[46, 57, 12.6], [69, 53, 13], [93, 53, 13], [115, 59, 11.6]];
    knuck.forEach(([x, y, r]) => out.push(limb([[x, y], [x, y + 13]], [r, r], {
      decor: () => {
        oval(X(x - 3), Y(y - 5), 5 * z, 3 * z, "#ffd4b0", -0.4);
        oval(X(x - 4), Y(y - 6), 2.4 * z, 1.4 * z, "#ffe8ce", -0.4);
        curve(M([[x - 6, y + 10], [x, y + 12], [x + 6, y + 10]]), "#be5850", 1);
      }
    })));
    // 折り曲げた指
    knuck.forEach(([x, y, r]) => out.push(limb([[x, y + 23], [x, y + 36]], [r - 0.6, r - 1.4], {
      decor: () => {
        curve(M([[x - 7, y + 22], [x - 4, y + 19], [x + 2, y + 18]]), "#ffd4b0", 2);
        curve(M([[x - 7, y + 31], [x, y + 33], [x + 7, y + 31]]), "#be5850", 1);
      }
    })));
    // 親指
    out.push(limb([[35, 84], [45, 109], [74, 104], [101, 101]], [11, 14, 11.6, 10], {
      bevel: 12 * z,
      decor: () => {
        curve(M([[70, 95], [68, 104], [72, 113]]), "#be5850", 1);
        curve(M([[73, 96], [72, 103], [74, 110]]), "#ffd4b0", 1);
        oval(X(97), Y(99), 7.5 * z, 5 * z, "#e07c66", -0.1);
        oval(X(97), Y(99), 6.4 * z, 4 * z, "#ffbca8", -0.1);
        line(X(93), Y(97), X(98), Y(97), "#ffe8ce", 2);
        curve(M([[36, 92], [40, 102], [50, 108]]), "#ffd4b0", 2);
      }
    }));
    return out;
  }
  function scene(t) {
    const q = (t + 4) % 24;
    const hit = q < 12 ? Math.sin(Math.PI * q / 12) : 0;
    const step = Math.round(hit * 4);
    const parts = layer("z" + step, () => fist(1 + step * 0.026));
    // 集中線
    if (hit > 0.25) {
      for (let i = 0; i < 14; i++) {
        const g0 = i / 14 * TAU + 0.11;
        if (Math.sin(g0) > 0.75) continue;
        const r0 = 66 + (i % 3) * 3 - hit * 4, r1 = r0 + 6 + hit * 9 + (i % 2) * 3;
        const x0 = clamp(82 + Math.cos(g0) * r0, 13, 151), y0 = clamp(82 + Math.sin(g0) * r0 * 0.97, 14, 150);
        const x1 = clamp(82 + Math.cos(g0) * r1, 13, 151), y1 = clamp(82 + Math.sin(g0) * r1 * 0.97, 14, 150);
        line(x0, y0, x1, y1, i % 2 ? "#ffb02c" : "#ffe25c", 3);
      }
    }
    floorShadow(82, 153, 36 + step * 2, 2.5, "#9c7c94");
    parts.forEach(L => put(L));
    spark(26, 30, 7 + 6 * hit);
    spark(138, 28, 12 * bump(q, 3, 17));
    spark(142, 126, 9 * bump(q, 8, 22), "#ffffff", "#5cc8ff");
    spark(22, 130, 9 * bump(q, 12, 24), "#ffffff", "#ff8cc0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return body_fist_bump_hi;
},
function(){
const body_nose_breathe_hi = (() => {
  // すーっと息を吸う　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const SKIN = ramp("8a3a42 b05650 d07862 e89a78 f9b790 ffcfaa ffe2c4 fff1e0");
  const HAIR = ramp("170a16 2a1220 43202c 633238 8a4a3c b46c40 d99a54");
  const SHIRT = ramp("08343e 0e505a 167076 249492 46b8ac 8cdcc8");
  const FACE = [[62, 26], [82, 26], [93, 36], [99, 50], [97, 64], [101, 71], [109, 81], [116, 89], [113, 94], [103, 96], [102, 101], [105, 105], [100, 109], [104, 113], [99, 117], [100, 125], [94, 133], [82, 135], [70, 132], [68, 144], [70, 150], [32, 150], [34, 122], [26, 92], [28, 58], [40, 36]];
  function head() {
    return [
      make(() => poly(spline([[18, 154], [24, 142], [38, 136], [66, 136], [86, 142], [96, 154]], false, 5), 1), SHIRT, {
        bevel: 9, line: "#04222a", tex: (x, y) => ((x + y) % 4 === 0 ? -0.06 : 0.01),
        decor: () => {
          curve([[34, 138], [50, 146], [70, 137]], "#8cdcc8", 3);
          curve([[35, 141], [50, 149], [69, 140]], "#0e505a", 1);
        }
      }),
      make(() => poly(spline(FACE, true, 5), 1), SKIN, {
        bevel: 17, base: 0.6, k: 0.62, grad: 0.14, line: "#4e1a26",
        tex: (x, y) => (y > 130 && x < 84 ? -0.16 : 0) + (noise(x * 0.14, y * 0.14) - 0.5) * 0.04,
        decor: () => {
          curve([[68, 133], [78, 139], [90, 136]], "#d07862", 2);
          // ほおの赤み
          for (let y = 90; y <= 104; y++) for (let x = 72; x <= 94; x++) {
            const q = ((x - 83) / 11) ** 2 + ((y - 97) / 7) ** 2;
            if (q < 0.5 || (q < 1 && (x + y) % 2 === 0)) px(x, y, C("#fa8c80"));
          }
          line(78, 98, 82, 94, "#ffbcb0"); line(84, 99, 88, 95, "#ffbcb0");
          // 目をとじたまつげと眉
          curve([[82, 74], [88, 79], [96, 75]], "#2a1220", 3);
          for (const [x, y] of [[82, 74], [85, 77], [89, 78]]) line(x, y, x - 3, y + 3, "#2a1220");
          curve([[82, 70], [88, 68], [95, 71]], "#d07862", 1);
          curve([[79, 63], [87, 59], [96, 61]], "#43202c", 3);
          curve([[80, 61], [87, 58], [93, 59]], "#8a4a3c", 1);
          // 鼻と口
          curve([[103, 87], [101, 91], [105, 93]], "#b05650", 2);
          oval(108, 93, 3, 1.5, "#6a222c");
          line(111, 86, 113, 88, "#fff1e0", 2);
          poly([[104, 102], [105, 105], [99, 108], [94, 106], [100, 102]], "#e86470");
          poly([[99, 110], [104, 113], [99, 117], [95, 112]], "#f4848a");
          curve([[92, 108], [98, 109], [103, 108]], "#8a2a38", 1);
          line(98, 113, 100, 113, "#ffc0c0", 2);
        }
      }),
      make(() => poly(spline([[30, 36], [46, 20], [66, 14], [86, 18], [100, 32], [104, 50], [101, 56], [92, 46], [84, 50], [86, 40], [74, 52], [66, 54], [64, 70], [58, 84], [54, 74], [44, 78], [46, 94], [52, 112], [58, 126], [42, 128], [28, 120], [18, 104], [12, 80], [14, 56]], true, 5), 1), HAIR, {
        bevel: 14, base: 0.46, k: 0.8, grad: 0.24, line: "#10060e", shadow: true,
        tex: (x, y) => {
          const q = Math.atan2(y - 40, x - 66) * 17 + noise(x * 0.09, y * 0.09) * 5;
          return (noise(q * 1.1, Math.hypot(x - 66, y - 40) * 0.05) - 0.5) * 0.3;
        },
        decor: () => {
          curve([[30, 44], [46, 28], [66, 22], [82, 25]], "#d99a54", 3);
          curve([[24, 60], [32, 42], [42, 33]], "#b46c40", 2);
          curve([[60, 30], [78, 33], [92, 44]], "#8a4a3c", 2);
          curve([[20, 82], [22, 100], [32, 116]], "#633238", 2);
          curve([[34, 62], [34, 80], [40, 104], [48, 120]], "#633238", 1);
          curve([[42, 54], [58, 40], [72, 36]], "#8a4a3c", 1);
        }
      }),
      make(() => oval(54, 90, 9, 12, 1, -0.15), SKIN, {
        bevel: 6, base: 0.6, line: "#5a1e28", shadow: true,
        decor: () => {
          curve([[57, 83], [50, 85], [49, 93], [53, 98]], "#b05650", 2);
          curve([[56, 87], [53, 89], [55, 94]], "#d07862", 1);
          oval(54, 101, 1.6, 1.6, "#ffd45c"); px(53, 100, C("#fff8d0"));
        }
      })
    ];
  }
  function leaf(x, y, ang) {
    const cs = Math.cos(ang), sn = Math.sin(ang), at = (u, v) => [x + u * cs - v * sn, y + u * sn + v * cs];
    const pts = spline([at(-9, 0), at(-3, -5), at(4, -4), at(10, 0), at(3, 4), at(-4, 4)], true, 5);
    poly(pts.map(p => [x + (p[0] - x) * 1.22, y + (p[1] - y) * 1.3]), "#14502c");
    poly(pts, "#4cb844");
    poly([at(-8, 0), at(-3, -4), at(4, -3), at(9, 0)], "#9ce860");
    const a = at(-11, 1), b = at(7, 0);
    line(a[0], a[1], b[0], b[1], "#e4ffb8");
  }
  // 外側の渦から鼻先へ流れこむ風の道すじ
  function route(start, ctrl1, ctrl2, end, dir) {
    const pts = [];
    for (let n = 0; n <= 16; n++) {
      const u = 1 - n / 16, q = u * 4.4 * dir + (dir > 0 ? Math.PI / 2 : -Math.PI / 2), r = 8.5 * (1 - u * 0.62);
      pts.push([start[0] - Math.cos(q) * r * dir * 0.0 + Math.sin(u * 4.4) * r, start[1] + dir * (8.5 - Math.cos(u * 4.4) * r)]);
    }
    const p = [start, ctrl1, ctrl2, end];
    for (let n = 1; n <= 36; n++) {
      const v = n / 36, w = 1 - v;
      pts.push([0, 1].map(k => w * w * w * p[0][k] + 3 * w * w * v * p[1][k] + 3 * w * v * v * p[2][k] + v * v * v * p[3][k]));
    }
    return pts;
  }
  const FLOWS = [
    route([140, 40], [118, 38], [138, 80], [117, 91], 1),
    route([142, 86], [130, 80], [130, 101], [117, 96], 1),
    route([136, 130], [114, 136], [138, 106], [117, 100], -1)
  ];
  function scene(t, a) {
    const lift = Math.round(Math.max(0, Math.sin(a)) * 2);
    const H = layer("head", head);
    put(H[0]);
    for (let i = 1; i < H.length; i++) put(H[i], 0, -lift);
    // 吸いこまれる清らかな空気（先細りの帯の上を明るい節が流れる）
    FLOWS.forEach((base, i) => {
      const n = base.length - 1;
      const pts = base.map((q, k) => [q[0], q[1] - lift * (k / n) + Math.sin(k * 0.3 - a * 2 + i * 2) * 1.8 * (1 - k / n)]);
      const width = k => 1.4 + 3.4 * Math.sin(Math.PI * clamp(k / n * 0.92 + 0.04));
      for (let k = 1; k <= n; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], "#58c4fc", width(k));
      for (let k = 1; k <= n; k++) {
        const f = ((k - t * 1.5 + i * 7) % 18 + 18) % 18;
        if (f < 8) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], f < 2 || f > 6 ? "#a8e8ff" : "#f0fdff", Math.max(1, width(k) - 1.6));
      }
    });
    leaf(136 + Math.round(3 * Math.sin(a)), 21 + Math.round(3 * Math.cos(a)), -0.5 + Math.sin(a) * 0.3);
    leaf(115 + Math.round(2 * Math.cos(a)), 142 + Math.round(3 * Math.sin(a * 2)), 2.7 + Math.sin(a * 2) * 0.25);
    // 空気の清らかさを示す小粒
    [[150, 62, 0], [126, 58, 17], [146, 100, 9], [128, 146, 28]].forEach(([x, y, off]) => {
      const p = ((t + off) % 24) / 24, r = 3 * Math.sin(p * Math.PI);
      if (r > 1.2) { const xx = Math.round(x - p * 8); oval(xx, y, r, r, "#7cd4ff"); px(xx - 1, y - 1, C("#ffffff")); }
    });
    spark(122, 62, 7 * bump(t % 24, 2, 18), "#ffffff", "#5cc8ff");
    spark(114, 138, 6 * bump((t + 12) % 24, 2, 18), "#ffffff", "#5cc8ff");
    spark(112, 16, 8 * bump(t, 14, 36), "#ffffff", "#ffd45a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return body_nose_breathe_hi;
},
function(){
const body_bone_clean_hi = (() => {
  // 健康な白い骨　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const IVORY = ramp("786890 9c8cac bfb0c2 dcd0d2 efe6dc fbf5e8 fffdf5 ffffff");
  const CX = 82, CY = 82;
  function bone(th) {
    const cs = Math.cos(th), sn = Math.sin(th);
    const at = (u, v) => [CX + u * cs - v * sn, CY + u * sn + v * cs];
    const uv = (x, y) => [(x - CX) * cs + (y - CY) * sn, -(x - CX) * sn + (y - CY) * cs];
    return make(() => {
      const a = at(-40, 0), m = at(0, 0), b = at(40, 0);
      cap(a[0], a[1], m[0], m[1], 15, 11.5, 1);
      cap(m[0], m[1], b[0], b[1], 11.5, 15, 1);
      for (const e of [-1, 1]) for (const s of [-1, 1]) { const p = at(e * 49, s * 15); oval(p[0], p[1], 19, 19, 1); }
    }, IVORY, {
      bevel: 17, base: 0.6, k: 0.75, spec: 1, grad: 0.3, line: "#453560",
      tex: (x, y) => {
        const [u, v] = uv(x, y);
        return (noise(u * 0.07, v * 0.5) - 0.5) * 0.09 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.05;
      },
      decor: () => {
        const L = (pts, c, w) => curve(pts.map(p => at(p[0], p[1])), c, w);
        // 骨の筋と丸みの光
        L([[-32, -6], [-10, -5], [12, -5], [30, -7]], "#ffffff", 3);
        L([[-28, 5], [-6, 4], [14, 5], [27, 6]], "#bfb0c2", 1);
        L([[-12, 1], [2, 0], [18, 1]], "#dcd0d2", 1);
        for (const e of [-1, 1]) {
          L([[e * 36, -8], [e * 40, -2], [e * 40, 6], [e * 35, 10]], "#bfb0c2", 1);
          L([[e * 52, -3], [e * 47, 0], [e * 52, 3]], "#9c8cac", 2);
          for (let k = 0; k < 9; k++) {
            const q = at(e * (44 + hash(k, e + 3) * 16), (hash(k, e + 9) - 0.5) * 46);
            oval(q[0], q[1], 1, 0.6, "#bfb0c2");
            px(Math.round(q[0]) + 1, Math.round(q[1]) + 1, C("#fffdf5"));
          }
        }
        for (const [e, s] of [[1, -1], [-1, -1], [-1, 1], [1, 1]]) {
          const p = at(e * 49, s * 15);
          arc(p[0], p[1], 13, 13, 3.5, 4.5, "#ffffff", 3);
          oval(p[0] - 10, p[1] - 1, 1.5, 1.5, "#ffffff");
        }
      }
    });
  }
  function scene(t, a) {
    const step = Math.round(Math.sin(a * 2) * 4);
    const L = layer("b" + step, () => bone(-0.75 + step * 0.026));
    const dy = Math.round(Math.sin(a * 2 + 1.3) * 2.4);
    floorShadow(84, 150, 34 - dy * 2, 3.5, "#8c84ac");
    put(L, 0, dy);
    // 走る清潔な光沢
    const sweep = -40 + t * 6;
    for (let i = 0; i < L.idx.length; i++) {
      const j = L.idx[i] + dy * N, x = j % N, y = (j / N) | 0, d = x + y * 0.7 - sweep - 20;
      if (d > 0 && d < 9) g[j] = mix(L.col[i], C("#ffffff"), d < 6 ? 0.92 : 0.5);
      else if (d > 13 && d < 17) g[j] = mix(L.col[i], C("#c8f0ff"), 0.75);
    }
    // 健康の小さな光の粒
    [[36, 42, 0], [60, 26, 16], [126, 124, 8], [102, 142, 30]].forEach(([x, y, off], i) => {
      const p = ((t + off) % 48) / 48, r = Math.round(3.6 * Math.sin(p * Math.PI));
      if (r > 1) {
        const yy = Math.round(y - p * 10);
        oval(x, yy, r, r, "#5cc8f4");
        oval(x, yy, r - 1.4, r - 1.4, "#c8f4ff");
        px(x - 1, yy - 1, C("#ffffff"));
      }
    });
    spark(34, 32, 11 * bump(t, 4, 24), "#ffffff", "#5cc8ff");
    spark(132, 128, 11 * bump(t, 24, 44), "#ffffff", "#5cc8ff");
    spark(56, 116, 7 * bump(t, 14, 32), "#ffffff", "#ffd45a");
    spark(108, 50, 7 * bump((t + 8) % 48, 0, 18), "#ffffff", "#ffd45a");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return body_bone_clean_hi;
},
function(){
const sci_magnet_u_shape_hi = (() => {
  // U字磁石　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const RED = ramp("4c0618 7a0a22 a8122a d0242e ee3e38 ff6650 ff9a80 ffd0c0");
  const BLUE = ramp("081648 0e2470 16389c 2050c4 2e72e4 4e98f8 88c4ff cceaff");
  const STEEL = ramp("34385e 535884 7a80aa a4abcc cdd4ea eef2ff ffffff");
  const CY = 89, RO = 53, RI = 25;
  function uShape() {
    return make(() => {
      scan(20, CY, 144, CY + RO + 2, 1, (x, y) => { const r = Math.hypot(x - 82, y - CY); return y >= CY && r <= RO + 0.3 && r >= RI - 0.3; });
      rrect(82 - RO, 57, RO - RI, CY - 57, 0, 1);
      rrect(82 + RI, 57, RO - RI, CY - 57, 0, 1);
    }, x => (x < 82 ? RED : BLUE), {
      bevel: 13, base: 0.52, k: 0.82, spec: 1.3, grad: 0.16, line: "#1c0828",
      decor: () => {
        line(82, CY + RI + 1, 82, CY + RO - 1, "#1c0828", 2);
        line(84, CY + RI + 3, 84, CY + RO - 3, "#88c4ff");
        line(34, 62, 34, CY - 2, "#ffd0c0", 3);
        arc(82, CY, RO - 6, RO - 6, 2.2, 3.05, "#ffd0c0", 3);
        arc(82, CY, RO - 6, RO - 6, 1.75, 2.02, "#ff9a80", 3);
        line(112, 62, 112, CY - 6, "#cceaff", 3);
        arc(82, CY, RI + 5, RI + 5, 0.35, 1.1, "#88c4ff", 2);
        arc(82, CY, RI + 4, RI + 4, 2.1, 2.8, "#ee3e38", 2);
      }
    });
  }
  function tip(x) {
    return [
      make(() => rrect(x, 36, RO - RI, 22, 3, 1), STEEL, {
        bevel: 8, base: 0.54, spec: 1.6, line: "#1c1c3c", tex: (X, y) => (hash(X, y >> 1) - 0.5) * 0.07 + 0.14 * Math.cos((X - x - 7) / 6),
        decor: () => {
          line(x + 1, 55, x + 27, 55, "#535884");
          line(x + 1, 56, x + 27, 56, "#eef2ff");
        }
      }),
      make(() => oval(x + 14, 37, 13.5, 4.5, 1), STEEL, { bevel: 3, base: 0.76, line: "#535884" })
    ];
  }
  function zig(t) {
    const seed = Math.floor(t / 2);
    const pts = [[57, 44]];
    for (let i = 1; i < 7; i++) pts.push([57 + i * 7.2, 44 + (hash(i, seed) - 0.5) * 16]);
    pts.push([107, 44]);
    return pts;
  }
  function field(h, t, speed, w) {
    const pts = [];
    for (let n = 0; n <= 44; n++) {
      const s = n / 44;
      pts.push([48 + 68 * s + (s - 0.5) * 2 * Math.sin(Math.PI * s) * h * 0.7, 36 - h * Math.pow(Math.sin(Math.PI * s), 0.75)]);
    }
    for (let n = 1; n <= 44; n++) {
      const f = ((n - t * speed) % 11 + 11) % 11;
      if (f < 8) line(pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1], f < 3 ? "#7cd8ff" : "#ffffff", w);
    }
  }
  function scene(t, a) {
    floorShadow(82, 148, 44, 4, "#7c74a0");
    put(layer("u", uShape));
    layer("t1", () => tip(82 - RO)).forEach(L => put(L));
    layer("t2", () => tip(82 + RI)).forEach(L => put(L));
    // 磁力線
    field(8, t, 1.375, 2);
    field(19, t + 4, 1.375, 2);
    // 極の外へ回りこむ磁力線
    for (const s of [-1, 1]) {
      const pts = spline([[82 + s * 44, 34], [82 + s * 56, 24], [82 + s * 68, 36], [82 + s * 68, 58], [82 + s * 63, 72]], false, 7);
      for (let n = 1; n < pts.length; n++) {
        const f = (((s > 0 ? n : -n) - t * 0.75) % 9 + 9) % 9;
        if (f < 6) line(pts[n - 1][0], pts[n - 1][1], pts[n][0], pts[n][1], f < 2 ? "#7cd8ff" : "#ffffff", 2);
      }
    }
    // 火花
    if (t % 12 < 8) {
      const p = zig(t);
      path(p, "#ffb020", 3);
      path(p, "#fffbe0", 1);
      for (const i of [2, 5]) line(p[i][0], p[i][1], p[i][0] + (i < 4 ? -5 : 5), p[i][1] + (hash(i, t >> 1) - 0.5) * 16, "#ffe25c");
      spark(56, 44, 6 + (t % 3));
      spark(108, 44, 6 + ((t + 1) % 3));
    }
    // 吸い寄せられる小さな鉄くず
    [[22, 112, 0], [142, 116, 1.9], [20, 76, 3.3], [146, 90, 4.6]].forEach(([x, y, ph], i) => {
      const dx = Math.round(Math.sin(a * 3 + ph) * 1.6), dy = Math.round(Math.cos(a * 2 + ph) * 2);
      const ang = Math.atan2(CY - y, 82 - x) + Math.sin(a * 2 + ph) * 0.25;
      const cs = Math.cos(ang) * 5, sn = Math.sin(ang) * 5;
      line(x + dx - cs, y + dy - sn, x + dx + cs, y + dy + sn, "#7a80aa", 4);
      line(x + dx - cs * 0.7, y + dy - sn * 0.7 - 1, x + dx + cs * 0.7, y + dy + sn * 0.7 - 1, "#eef2ff", 1);
    });
    spark(22, 26, 8 * bump(t, 4, 22), "#ffffff", "#ffd45a");
    spark(144, 130, 8 * bump(t, 24, 44), "#ffffff", "#8fd8ff");
    spark(20, 140, 6 * bump(t, 16, 34), "#ffffff", "#ff8cc0");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return sci_magnet_u_shape_hi;
},
function(){
const sci_magnifying_leaf_hi = (() => {
  // ルーペと葉っぱ　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const LEAF = ramp("0a3022 114a26 1a6828 2a882c 44a830 68c638 94dc4c c2ee72");
  const VEIN = ramp("4c8c28 7cb838 a8d850 cdee70 ecfc9c fbffd4");
  const AX = 24, AY = 142, BX = 148, BY = 20;
  const LEN = Math.hypot(BX - AX, BY - AY), UX = (BX - AX) / LEN, UY = (BY - AY) / LEN;
  // 葉の上の点の情報。色番号と葉脈の位置を返す
  function leafAt(x, y, zoom, glow) {
    const t = (x - AX) * UX + (y - AY) * UY, s = t / LEN;
    let b = -(x - AX) * UY + (y - AY) * UX;
    b -= 5 * Math.sin(clamp(s) * Math.PI);
    if (s < 0) return t > -13 && Math.abs(b - s * s * 90) < 2.8 ? (b < s * s * 90 ? "#8cc83c" : "#3c7022") : null;
    if (s > 1) return null;
    let w = 40 * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.76)), 0.86) * (1 - 0.1 * s) + 0.8;
    const saw = ((t + Math.abs(b) * 0.7) % 9) / 9;
    w += saw * 2.6 - 1.3;
    const ab = Math.abs(b);
    if (ab > w) return null;
    if (ab > w - 1.3) return "#0c3820";
    const lit = Math.abs(t + ab * 0.5 - glow) < 9;
    const mid = 2.9 * (1 - s * 0.72);
    const X = Math.floor(x * (zoom ? 1.6 : 1)), Y = Math.floor(y * (zoom ? 1.6 : 1));
    if (ab < mid) return tone(VEIN, (b < 0 ? 0.78 : 0.45) + (lit ? 0.3 : 0), X, Y);
    const off = t - ab * 0.56 - ab * ab * 0.013;
    const near = ((off % 19) + 19) % 19;
    const vw = 2.5 * (1 - ab / 48);
    if (near < vw && ab < w * 0.88 && off > 4 && off < LEN - 22) return tone(VEIN, (b < 0 ? 0.62 : 0.4) + (lit ? 0.35 : 0), X, Y);
    let l = (b < 0 ? 0.6 : 0.38) + s * 0.04 - (ab / w) * (ab / w) * 0.16;
    l += near < vw + 1.6 ? -0.2 : near < 8 ? 0.1 : near > 14 ? -0.08 : 0;
    l += (noise(x * 0.13, y * 0.13) - 0.5) * 0.18;
    if (zoom) {
      // 拡大すると見える細かな網目と細胞
      const n1 = ((t + ab * 0.55 + noise(x * 0.2, y * 0.2) * 3) % 6.4 + 6.4) % 6.4;
      const n2 = ((t - ab * 1.9 + noise(y * 0.2, x * 0.2) * 3) % 8 + 8) % 8;
      if (near > vw + 1.6 && (n1 < 0.85 || n2 < 0.85)) return tone(LEAF, l + 0.24 + (lit ? 0.14 : 0), X, Y);
      l += (hash(X >> 1, Y >> 1) - 0.5) * 0.2;
      l += 0.05;
    }
    return tone(LEAF, l, X, Y);
  }
  function leafLayer() {
    const prev = g, buf = new Uint32Array(T);
    g = buf;
    scan(6, 6, 156, 156, (x, y) => leafAt(x, y, false, -999), () => true);
    g = prev;
    const ol = [];
    for (let i = N * 3; i < T - N * 3; i++) if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) ol.push(i);
    return { buf, ol };
  }
  const WOOD = ramp("2c0e0c 4c1c12 74301a 9c4a22 c4702e e49a46 ffc870");
  const METAL = ramp("34385e 565c8a 848cb4 b0b8d8 dce2f4 ffffff");
  function tool() {
    return [
      make(() => cap(108, 104, 142, 138, 7.5, 9, 1), WOOD, {
        bevel: 8, spec: 1.2, line: "#1c0808", shadow: true,
        tex: (x, y) => { const u = (x - y) * 0.7, v = (x + y) * 0.7; return (noise(u * 0.55, v * 0.07) - 0.5) * 0.34; },
        decor: () => { line(112, 104, 138, 130, "#ffc870", 2); line(135, 147, 148, 134, "#4c1c12", 2); }
      }),
      make(() => cap(100, 96, 110, 106, 6, 7, 1), METAL, {
        bevel: 6, spec: 1.6, line: "#1c1c3c", shadow: true,
        decor: () => { line(100, 104, 108, 96, "#565c8a"); line(104, 109, 113, 100, "#565c8a"); }
      })
    ];
  }
  const LX = 76, LY = 72, LR = 37;
  function rim() {
    return make(() => scan(LX - LR - 9, LY - LR - 9, LX + LR + 9, LY + LR + 9, 1, (x, y) => {
      const r = Math.hypot(x - LX, y - LY);
      return r <= LR + 7 && r >= LR - 0.6;
    }), METAL, {
      bevel: 4, base: 0.56, k: 0.85, spec: 1.6, grad: 0.3, line: "#1c1c40",
      decor: () => {
        arc(LX, LY, LR + 3.5, LR + 3.5, 3.4, 4.5, "#ffffff", 2);
        arc(LX, LY, LR + 3.5, LR + 3.5, 0.3, 1.2, "#e4ecff", 1);
        arc(LX, LY, LR + 2, LR + 2, 1.8, 2.8, "#565c8a", 1);
      }
    });
  }
  function veinKey(x, y) {
    const t = (x - AX) * UX + (y - AY) * UY;
    let b = -(x - AX) * UY + (y - AY) * UX;
    b -= 5 * Math.sin(clamp(t / LEN) * Math.PI);
    if (t < 0) return -1;
    const ab = Math.abs(b), off = t - ab * 0.56 - b * b * 0.013;
    const main = ab < 2.9 * (1 - t / LEN * 0.72);
    const side = ((off % 19) + 19) % 19 < 2.5 * (1 - ab / 48) && off > 4 && off < LEN - 22 && ab < 30;
    return main || side ? t + ab * 0.5 : -1;
  }
  function veins() {
    const buf = layer("leaf", leafLayer).buf, idx = [], key = [];
    for (let y = 16; y < 150; y++) {
      for (let x = 16; x < 156; x++) {
        const k = buf[y * N + x] ? veinKey(x, y) : -1;
        if (k >= 0) { idx.push(y * N + x); key.push(k); }
      }
    }
    return { idx, key };
  }
  const ZX = 40, ZY = 36, ZW = 144, ZS = 1.75;
  function zoomed() {
    const col = new Uint32Array(ZW * ZW), key = new Float32Array(ZW * ZW);
    for (let j = 0; j < ZW; j++) {
      for (let i = 0; i < ZW; i++) {
        const x = ZX + i / ZS, y = ZY + j / ZS, c = leafAt(x, y, true, -999);
        col[j * ZW + i] = c === null ? 0 : C(c);
        key[j * ZW + i] = c === null ? -1 : veinKey(x, y);
      }
    }
    return { col, key };
  }
  function scene(t, a) {
    const L = layer("leaf", leafLayer);
    const glow = (t % 24) / 24 * (LEN + 60) - 24;
    floorShadow(82, 153, 46, 3, "#7e90a4");
    for (const i of L.ol) g[i] = C("#06241a");
    for (let i = N * 3; i < T - N * 3; i++) if (L.buf[i]) g[i] = L.buf[i];
    // 光が葉脈を走る
    const V = layer("veins", veins);
    for (let i = 0; i < V.idx.length; i++) if (Math.abs(V.key[i] - glow) < 7) g[V.idx[i]] = C("#f4ffa8");
    const dx = Math.round(3.4 * Math.sin(a)), dy = Math.round(3 * Math.cos(a));
    const cx = LX + dx, cy = LY + dy;
    layer("tool", tool).forEach(p => put(p, dx, dy));
    // レンズの中：拡大された葉
    const Z = layer("zoomed", zoomed), light = C("#f4ffb4");
    for (let y = -LR; y <= LR; y++) {
      for (let x = -LR; x <= LR; x++) {
        const r2 = x * x + y * y;
        if (r2 > LR * LR) continue;
        const q = r2 / (LR * LR), bend = 1.75 - 0.25 * q;
        const zi = Math.round((cx + 4 + x / bend - ZX) * ZS), zj = Math.round((cy + 6 + y / bend - ZY) * ZS);
        const k = zj * ZW + zi;
        let col = Z.col[k];
        if (!col) col = tone(ramp2, 0.66 - (x + y) / 130 - q * 0.14, cx + x, cy + y);
        else if (Z.key[k] >= 0 && Math.abs(Z.key[k] - glow) < 9) col = mix(col, light, 0.55);
        const d = x + y * 0.9;
        if (r2 > (LR - 3) * (LR - 3)) col = mix(col, C("#28486c"), 0.55);
        else if (d < -30 && d > -40) col = mix(col, C("#ffffff"), 0.3);
        px(cx + x, cy + y, col);
      }
    }
    put(layer("rim", rim), dx, dy);
    arc(cx, cy, LR - 6, LR - 6, 3.45, 4.35, "#ffffff", 3);
    arc(cx, cy, LR - 6, LR - 6, 4.55, 4.72, "#ffffff", 3);
    arc(cx, cy, LR - 11, LR - 11, 3.65, 4.15, "#e0fff0", 1);
    arc(cx, cy, LR - 5, LR - 5, 0.45, 1.05, "#c8f4ff", 1);
    spark(cx - 18, cy - 20, 8 * bump(t % 24, 4, 20));
    spark(26, 30, 8 * bump(t, 6, 26), "#ffffff", "#ffd45a");
    spark(142, 74, 7 * bump(t, 20, 40), "#ffffff", "#7ce870");
    spark(28, 96, 6 * bump(t, 30, 48), "#ffffff", "#5cc8ff");
  }
  const ramp2 = ramp("8cc4d8 aadcea c6eef6 e2faff f8ffff");

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return sci_magnifying_leaf_hi;
},
function(){
const sci_solar_panel_mini_hi = (() => {
  // ミニ太陽光パネル　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const FRAME = ramp("3c406a 5e6490 888eb6 b2b9d8 dae0f2 f8faff");
  const CELL = ramp("061044 0b1a62 112884 1a3ca6 2656c4 3878dc 58a0f0 8ccaff c8ecff");
  const SUN = ramp("c4540a e47c08 fca610 ffc820 ffe240 fff47c fffcd0");
  const TL = [46, 68], TR = [142, 62], BR = [153, 115], BL = [31, 122];
  const lerp = (p, q, s) => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
  const at = (u, v) => lerp(lerp(TL, TR, u), lerp(BL, BR, u), v);
  function quad(u0, v0, u1, v1) { return [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]; }
  function stand() {
    return [
      make(() => oval(91, 146, 34, 7, 1), FRAME, { bevel: 5, line: "#1c1c40", decor: () => arc(91, 145, 28, 4, 3.5, 5.6, "#f8faff", 1) }),
      make(() => oval(91, 143, 14, 4, 1), FRAME, { bevel: 3, base: 0.5, line: "#2a2c54" }),
      make(() => rrect(85, 112, 13, 31, 2, 1), FRAME, {
        bevel: 6, spec: 1.6, line: "#1c1c40", tex: x => 0.2 * Math.cos((x - 88) / 4),
        decor: () => { line(86, 130, 97, 130, "#3c406a"); line(86, 131, 97, 131, "#f8faff"); }
      }),
      make(() => poly([[31, 122], [153, 115], [152, 122], [33, 130]], 1), FRAME, { bevel: 3, base: 0.3, line: "#1c1c40" })
    ];
  }
  function panel() {
    const base = make(() => poly([TL, TR, BR, BL], 1), FRAME, { bevel: 3, base: 0.72, grad: 0.3, spec: 1, line: "#1c1c40" });
    const prev = g, buf = new Uint32Array(T), cells = [];
    g = buf;
    poly(quad(0.035, 0.055, 0.965, 0.945), "#101848");
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 4; i++) {
        const u0 = 0.05 + i * 0.227, v0 = 0.08 + j * 0.288;
        const q = quad(u0, v0, u0 + 0.213, v0 + 0.268);
        const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
        poly(q, (x, y) => tone(CELL, 0.46 - (x - cx) / 70 - (y - cy) / 40 - j * 0.05 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + ((x * 2 + y) % 3 === 0 ? -0.04 : 0), x, y));
        line(q[0][0] + 1, q[0][1] + 1, q[1][0] - 1, q[1][1] + 1, "#3878dc");
        line(q[0][0] + 1, q[0][1] + 1, q[3][0] + 1, q[3][1] - 1, "#2656c4");
        for (const k of [0.33, 0.67]) {
          const p0 = at(u0 + 0.213 * k, v0 + 0.01), p1 = at(u0 + 0.213 * k, v0 + 0.258);
          line(p0[0], p0[1], p1[0], p1[1], "#6c98d8");
        }
        const h0 = at(u0 + 0.02, v0 + 0.12), h1 = at(u0 + 0.19, v0 + 0.12);
        line(h0[0], h0[1], h1[0], h1[1], "#2656c4");
      }
    }
    g = prev;
    for (let i = 0; i < T; i++) if (buf[i]) cells.push(i);
    return { base, buf, cells: Int32Array.from(cells) };
  }
  function sun() {
    return make(() => oval(40, 40, 18, 18, 1), SUN, {
      bevel: 18, base: 0.62, k: 0.66, spec: 0.8, line: "#8c3a06",
      tex: (x, y) => (noise(x * 0.24, y * 0.24) - 0.5) * 0.14,
      decor: () => {
        for (const s of [-1, 1]) {
          oval(40 + s * 6, 38, 2, 3, "#5a2408");
          px(39 + s * 6, 36, C("#ffffff"));
          oval(40 + s * 10, 45, 3, 1.6, "#ff8a3c");
        }
        curve([[36, 46], [40, 50], [44, 46]], "#7a2c06", 2);
        arc(40, 40, 13, 13, 3.5, 4.4, "#fffcd0", 2);
      }
    });
  }
  function scene(t, a) {
    // 太陽の光条
    for (let k = 0; k < 10; k++) {
      const q = k / 10 * TAU + a / 10 * 2;
      const long = 25 + ((k + Math.floor(t / 6)) % 2 === 0 ? 3 : 0);
      const c0 = Math.cos(q), s0 = Math.sin(q), r0 = 21;
      poly([[40 + Math.cos(q - 0.15) * r0, 40 + Math.sin(q - 0.15) * r0], [40 + c0 * long, 40 + s0 * long], [40 + Math.cos(q + 0.15) * r0, 40 + Math.sin(q + 0.15) * r0]], k % 2 ? "#ffa610" : "#ffc820");
      line(40 + c0 * r0, 40 + s0 * r0, 40 + c0 * (long - 3), 40 + s0 * (long - 3), "#fff47c");
    }
    put(layer("sun", sun));
    floorShadow(92, 152, 46, 3, "#7c76a2");
    layer("stand", stand).forEach(L => put(L));
    const P = layer("panel", panel);
    put(P.base);
    const sweep = -20 + (t % 24) * 9;
    for (let i = 0; i < P.cells.length; i++) {
      const j = P.cells[i], x = j % N, y = (j / N) | 0, d = x + y * 0.8 - sweep - 80;
      let c = P.buf[j];
      if (d > 0 && d < 9) c = mix(c, C("#d8faff"), d < 6 ? 0.62 : 0.3);
      else if (d > 13 && d < 16) c = mix(c, C("#8cdcff"), 0.5);
      g[j] = c;
    }
    // 降り注ぐ光の筋
    [[[61, 45], [112, 70]], [[58, 55], [82, 86]], [[47, 63], [52, 92]]].forEach(([p, q], i) => {
      for (let k = 0; k < 4; k++) {
        const s0 = ((k + (t % 12) / 12 + i * 0.3) % 4) / 4, s1 = Math.min(1, s0 + 0.13);
        const m = lerp(p, q, s0), n = lerp(p, q, s1);
        line(m[0], m[1], n[0], n[1], "#e8780c", 4);
        line(m[0], m[1], n[0], n[1], "#fff07a", 2);
      }
      const hit = (t + i * 4) % 12;
      if (hit < 7) spark(q[0], q[1], 7 - Math.abs(hit - 3));
    });
    // 発電の稲妻
    const on = t % 16 < 11, dy = on ? 0 : 1;
    const bolt = [[128, 17 + dy], [142, 17 + dy], [135, 30 + dy], [144, 30 + dy], [122, 52 + dy], [128, 37 + dy], [119, 37 + dy]];
    const big = [[126, 14 + dy], [147, 14 + dy], [140, 27 + dy], [151, 28 + dy], [116, 61 + dy], [123, 40 + dy], [115, 40 + dy]];
    if (on) poly(big, "#a85a08");
    poly(bolt, on ? "#ffd820" : "#e8a018");
    poly([[129, 19 + dy], [135, 19 + dy], [125, 35 + dy], [122, 35 + dy]], on ? "#fffbc0" : "#ffd820");
    spark(108, 24, 8 * bump(t, 6, 24), "#ffffff", "#5cc8ff");
    spark(20, 84, 7 * bump(t, 24, 44), "#ffffff", "#ffd45a");
    spark(148, 90, 6 * bump(t, 32, 48), "#ffffff", "#5cc8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return sci_solar_panel_mini_hi;
},
function(){
const sci_rocket_orbit_hi = (() => {
  // 惑星と軌道衛星　12fps・48コマ
  const N = 164, T = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(T);
  const hgt = new Float32Array(T), tmp = new Float32Array(T), dst = new Float32Array(T);
  const cache = new Map(), hexCache = new Map(), under = [];
  let g = fb, clip = null;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h !== "string") return h;
    let c = hexCache.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = pack(n >> 16 & 255, n >> 8 & 255, n & 255);
      hexCache.set(h, c);
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(r + ((b & 255) - r) * t | 0, gg + ((b >> 8 & 255) - gg) * t | 0, bb + ((b >> 16 & 255) - bb) * t | 0);
  }
  function ramp(s) {
    const a = s.split(" ").map(h => C("#" + h)), r = [];
    a.forEach((c, i) => { r.push(c); if (i < a.length - 1) r.push(mix(c, a[i + 1], 0.5)); });
    return r;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, v, x, y) {
    const k = Math.floor(v * (r.length - 1) + (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function bump(t, a, b) { return t > a && t < b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }

  // 画素の書き込みと基本図形
  function px(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const i = y * N + x;
    if (clip && !clip[i]) return;
    g[i] = c;
  }
  function scan(x0, y0, x1, y1, c, test) {
    const f = typeof c === "function", v = f ? 0 : C(c);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (!test(x, y)) continue;
        if (!f) { px(x, y, v); continue; }
        const k = c(x, y);
        if (k !== null) px(x, y, C(k));
      }
    }
  }
  function oval(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    scan(cx - R, cy - R, cx + R, cy + R, c, (x, y) => {
      const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
      return u * u + v * v <= 1;
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, c, (x, y) => {
      const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
      return ex * ex + ey * ey <= w * w;
    });
  }
  function inPoly(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  function poly(p, c) {
    let a = 999, b = 999, d = -999, e = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[0]); e = Math.max(e, q[1]); }
    scan(a, b, d, e, c, (x, y) => inPoly(p, x, y));
  }
  function rrect(x, y, w, h, r, c) {
    scan(x, y, x + w, y + h, c, (X, Y) => {
      if (X < x || Y < y || X > x + w || Y > y + h) return false;
      const dx = Math.max(x + r - X, 0, X - x - w + r), dy = Math.max(y + r - Y, 0, Y - y - h + r);
      return dx * dx + dy * dy <= r * r + 0.5;
    });
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    if (w > 1) { cap(x0, y0, x1, y1, w / 2 - 0.3, w / 2 - 0.3, c); return; }
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const v = C(c);
    for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), v);
  }
  function spline(p, closed, steps = 8) {
    const out2 = [], n = p.length;
    const at = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out2.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    if (!closed) out2.push(p[n - 1]);
    return out2;
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function curve(p, c, w = 1) { path(spline(p, false), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    path(p, c, w);
  }
  function starPts(x, y, r, inner, rot = 0, n = 5) {
    const p = [];
    for (let k = 0; k < n * 2; k++) {
      const a = k / (n * 2) * TAU - Math.PI / 2 + rot, q = k % 2 ? inner : r;
      p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    return p;
  }
  function ink(c) { return pack(18 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.24 | 0); }

  // 立体パーツ：形の内側距離から丸みを作り、左上光源で多段階に陰影を付ける
  function make(draw, r, o = {}) {
    const mask = new Uint32Array(T), col = new Uint32Array(T), pg = g, pc = clip;
    g = mask; clip = null; draw();
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        if (!mask[y * N + x]) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    const bev = o.bevel || 9;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) { const i = y * N + x; dst[i] = mask[i] ? 999 : 0; hgt[i] = 0; tmp[i] = 0; }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i - 1] + 1, dst[i - N] + 1, dst[i - N - 1] + 1.41, dst[i - N + 1] + 1.41);
      }
    }
    for (let y = y1; y >= y0; y--) {
      for (let x = x1; x >= x0; x--) {
        const i = y * N + x;
        if (dst[i]) dst[i] = Math.min(dst[i], dst[i + 1] + 1, dst[i + N] + 1, dst[i + N + 1] + 1.41, dst[i + N - 1] + 1.41);
        const d = dst[i];
        hgt[i] = d >= bev ? bev : Math.sqrt(d * (2 * bev - d));
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const a = pass ? tmp : hgt, b = pass ? hgt : tmp;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const i = y * N + x;
          b[i] = mask[i] ? (a[i] * 4 + a[i - 1] + a[i + 1] + a[i - N] + a[i + N]) / 8 : 0;
        }
      }
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const base = o.base === undefined ? 0.56 : o.base, k = o.k === undefined ? 0.72 : o.k;
    const spec = o.spec || 0, grad = o.grad === undefined ? 0.2 : o.grad;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (!mask[i]) continue;
        const nx = (hgt[i - 1] - hgt[i + 1]) * 0.5, ny = (hgt[i - N] - hgt[i + N]) * 0.5, len = Math.sqrt(nx * nx + ny * ny + 1);
        let v = base + ((-0.48 * nx - 0.62 * ny + 0.62) / len - 0.62) * k + grad * (0.5 - (x - x0) / w * 0.4 - (y - y0) / h * 0.6);
        if (spec) { const s = (-0.27 * nx - 0.35 * ny + 0.9) / len; if (s > 0.955) v += (s - 0.955) * spec * 11; }
        if (dst[i] < 2.5 && nx * 0.6 + ny * 0.8 > 0.4 * len) v += 0.15;
        if (o.tex) v += o.tex(x, y);
        col[i] = tone(typeof r === "function" ? r(x, y) : r, v, x, y);
      }
    }
    if (o.decor) { g = col; clip = mask; o.decor(); }
    g = pg; clip = pc;
    const idx = [], cols = [], ol = [], sh = [];
    for (let y = y0 - 1; y <= Math.min(N - 3, y1 + 4); y++) {
      for (let x = x0 - 1; x <= Math.min(N - 3, x1 + 4); x++) {
        const i = y * N + x;
        if (mask[i]) { idx.push(i); cols.push(col[i]); }
        else if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) ol.push(i);
        else if (o.shadow && mask[i - N * 3 - 2]) sh.push(i);
      }
    }
    const edge = o.line === null ? 0 : o.line ? C(o.line) : ink(typeof r === "function" ? r(x0, y0)[1] : r[1]);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(cols), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: edge };
  }
  function layer(key, fn) {
    let L = cache.get(key);
    if (!L) cache.set(key, L = fn());
    return L;
  }
  function put(L, dx = 0, dy = 0) {
    const d = dy * N + dx;
    for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x3f3f3f)) >>> 0; }
    if (L.line) for (let i = 0; i < L.ol.length; i++) g[L.ol[i] + d] = L.line;
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
  }
  function spark(x, y, r, c1 = "#ffffff", c2 = "#ffcf3a") {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 2) return;
    const a = C(c1), b = C(c2);
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? b : a, w = Math.abs(k) < r * 0.3 ? 1 : 0;
      for (let j = -w; j <= w; j++) { px(x + k, y + j, c); px(x + j, y + k, c); }
    }
    if (r > 5) for (const s of [-2, 2]) { px(x + s, y - 2, b); px(x + s, y + 2, b); }
  }
  function floorShadow(cx, cy, rx, ry, c = "#70668e") { under.push([cx, cy, rx, ry, C(c)]); }
  function flush() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1, i = y * N + 1; x < N - 1; x++, i++) {
        let c = fb[i];
        if (!c) { const n = fb[i - N] || fb[i - 1] || fb[i + 1] || fb[i + N]; c = n ? ink(n) : 0; }
        out[i] = c;
      }
    }
    for (const [cx, cy, rx, ry, c] of under) {
      for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
        for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
          const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
          if (q <= 1 && !out[i] && (q < 0.55 || (x + y) % 2 === 0)) out[i] = c;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 描画済みの画素だけを楕円状に暗くする（接地影）
  function dim(cx, cy, rx, ry, k = 0.34, tint = "#3a3668") {
    const c2 = C(tint);
    for (let y = Math.max(2, Math.floor(cy - ry)); y <= Math.min(N - 3, Math.ceil(cy + ry)); y++) {
      for (let x = Math.max(2, Math.floor(cx - rx)); x <= Math.min(N - 3, Math.ceil(cx + rx)); x++) {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, i = y * N + x;
        if (q <= 1 && g[i] && (q < 0.6 || (x + y) % 2 === 0)) g[i] = mix(g[i], c2, k);
      }
    }
  }

  const CX = 82, CY = 84, ER = 35, TW = 160, TH = 80;
  const OCEAN = ramp("060c38 0b1a5c 102c84 1642aa 1f5ecc 2e80e2 4ca6f0 84ccfc c4ecff");
  const LAND = ramp("06281e 0c4028 145c30 227a34 3a9a3a 62b842 94d456 c8ea7c");
  const SAND = ramp("4a3012 6c4a1c 90682a b48a3c d4ac56 eccc78 fbe6a8");
  const CLOUD = ramp("4a5a98 6a7cb4 8ea2d0 b4c8e8 d6e6f8 f0f8ff ffffff");
  const RAMPS = [OCEAN, LAND, SAND, CLOUD];
  function pnoise(x, y, period) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const w = i => ((i % period) + period) % period;
    const a = hash(w(xi), yi), b = hash(w(xi + 1), yi), c = hash(w(xi), yi + 1), d = hash(w(xi + 1), yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function maps() {
    const type = new Uint8Array(TW * TH), lift = new Float32Array(TW * TH), cloud = new Float32Array(TW * TH);
    for (let y = 0; y < TH; y++) {
      for (let x = 0; x < TW; x++) {
        const n = pnoise(x / 20, y / 20 + 3.2, 8) * 0.62 + pnoise(x / 8, y / 8 + 7, 20) * 0.27 + pnoise(x / 4, y / 4, 40) * 0.11;
        const i = y * TW + x, lat = Math.abs(y / TH - 0.5) * 2;
        if (lat > 0.86 + pnoise(x / 8, 1, 20) * 0.08) { type[i] = 3; lift[i] = 0.12; }
        else if (n > 0.555) { type[i] = n < 0.585 ? 2 : 1; lift[i] = (pnoise(x / 4, y / 4 + 11, 40) - 0.5) * 0.3 + (n > 0.68 ? 0.14 : 0); }
        else { type[i] = 0; lift[i] = n > 0.515 ? 0.2 : (n - 0.45) * 0.35; }
        cloud[i] = pnoise(x / 16, y / 6 + 21, 10) * 0.65 + pnoise(x / 5, y / 4 + 31, 32) * 0.35;
      }
    }
    return { type, lift, cloud };
  }
  const globe = [];
  for (let y = -ER; y <= ER; y++) {
    for (let x = -ER; x <= ER; x++) {
      const u = x / (ER + 0.4), v = y / (ER + 0.4), rr = u * u + v * v;
      if (rr > 1) continue;
      const z = Math.sqrt(1 - rr);
      const tu = u * 0.94 + v * 0.34, tv = v * 0.94 - u * 0.34;
      const lat = Math.asin(clamp(tv, -1, 1)), lon = Math.atan2(tu, z);
      globe.push({
        x, y, rr,
        lam: Math.max(0, -0.5 * u - 0.55 * v + 0.67 * z),
        row: clamp(Math.round((lat / Math.PI + 0.5) * TH), 0, TH - 1),
        col: Math.round((lon / TAU + 1) * TW),
        rim: rr > 0.86 && u * 0.6 + v * 0.75 < 0.2
      });
    }
  }
  const TILT = -0.42, ORX = 56, ORY = 33;
  function orbit(q) {
    const u = Math.cos(q) * ORX, v = Math.sin(q) * ORY;
    return [CX + u * Math.cos(TILT) - v * Math.sin(TILT), CY + u * Math.sin(TILT) + v * Math.cos(TILT)];
  }
  const HULL = ramp("3c406a 626894 8e95bc bcc3de e4e9f8 ffffff");
  const FOIL = ramp("7a3c08 aa640c d89414 f8bc28 ffde54 fff6a8");
  function satellite(s) {
    const X = v => 40 + v * s, Y = v => 40 + v * s;
    const parts = [make(() => line(X(-11), Y(0), X(11), Y(0), 1, 3), HULL, { bevel: 2, line: "#181838" })];
    for (const d of [-1, 1]) {
      const x0 = d < 0 ? -19 : 9;
      parts.push(make(() => rrect(X(x0), Y(-8), 10 * s, 16 * s, 1, 1), CELL_R, {
        bevel: 2, base: 0.56, grad: 0.5, line: "#c8d0ec",
        decor: () => {
          for (const k of [-3, 3]) line(X(x0), Y(k), X(x0 + 10), Y(k), "#9cccfc");
          line(X(x0 + 5), Y(-8), X(x0 + 5), Y(8), "#9cccfc");
          line(X(x0 + 1), Y(-6), X(x0 + 4), Y(-7), "#e0f4ff");
        }
      }));
    }
    parts.push(make(() => rrect(X(-7), Y(-8), 14 * s, 16 * s, 3, 1), HULL, {
      bevel: 5, spec: 1.6, line: "#181838",
      decor: () => {
        rrect(X(-5), Y(-2), 10 * s, 8 * s, 1, "#d89414");
        for (let k = -4; k < 5; k += 3) line(X(k), Y(-1), X(k + 2), Y(5), "#ffde54");
        line(X(-5), Y(-2), X(4), Y(-2), "#fff6a8");
        oval(X(3), Y(-5), 1.6 * s, 1.6 * s, "#2c2c50");
      }
    }));
    parts.push(make(() => line(X(0), Y(-8), X(0), Y(-12), 1, 2), HULL, { bevel: 2, line: "#181838" }));
    parts.push(make(() => oval(X(0), Y(-14), 7 * s, 3.4 * s, 1), FOIL, {
      bevel: 3, spec: 1.4, line: "#4a2204",
      decor: () => { line(X(0), Y(-14), X(0), Y(-19), "#e4e9f8"); }
    }));
    return parts;
  }
  const CELL_R = ramp("08124c 102478 1c40a8 2c64d0 4890ec 7cc0fc");
  function ring(from, to, a, front) {
    const n = 90;
    for (let i = 0; i < n; i++) {
      const q0 = from + (to - from) * i / n, q1 = from + (to - from) * (i + 1) / n;
      const p = orbit(q0), q = orbit(q1);
      const f = (((q0 - a) % (TAU / 16)) + TAU / 16) % (TAU / 16) / (TAU / 16);
      line(p[0], p[1], q[0], q[1], f < 0.34 ? "#54c8ff" : front ? "#ffffff" : "#c4ccf0", front ? 2 : 1);
    }
  }
  function scene(t, a) {
    const M = layer("maps", maps);
    const q = a + 0.62, near = Math.sin(q) > 0;
    const [sx, sy] = orbit(q);
    const drawSat = () => {
      const parts = layer(near ? "satN" : "satF", () => satellite(near ? 1 : 0.76));
      const ox = clamp(Math.round(sx), 27, 137), oy = Math.round(sy);
      parts.forEach(p => put(p, ox - 40, oy - 40));
      if (t % 8 < 4) {
        const ly = oy - Math.round(19 * (near ? 1 : 0.76));
        oval(ox, ly, 1.6, 1.6, "#ff4c5c");
        px(ox - 1, ly - 1, C("#ffd0d4"));
      }
    };
    // 星
    [[24, 28, 0, "#ffd45a"], [138, 134, 20, "#ffd45a"], [134, 24, 34, "#5cc8ff"], [26, 134, 10, "#ff8cc0"], [60, 143, 26, "#5cc8ff"], [106, 22, 42, "#ff8cc0"]].forEach(([x, y, off, c], i) => {
      const r = 3 + (i < 4 ? 6 : 3) * bump((t + off) % 48, 4, 26);
      spark(x, y, r, "#ffffff", c);
    });
    ring(Math.PI, TAU, a, false);
    if (!near) drawSat();
    // 大気の光と地球
    oval(CX, CY, ER + 3.6, ER + 3.6, "#1c2458");
    oval(CX, CY, ER + 2.4, ER + 2.4, (x, y) => ((x - CX) * 0.6 + (y - CY) * 0.75 < 4 ? "#8ce4ff" : "#3c78d0"));
    const shift = Math.round(t / 48 * TW), cshift = Math.round(t / 48 * TW * 2);
    for (const p of globe) {
      const col = (p.col - shift + TW * 2) % TW, i = p.row * TW + col;
      let kind = M.type[i], v = 0.05 + p.lam * 0.82 + M.lift[i];
      const cv = M.cloud[p.row * TW + (p.col - cshift + TW * 4) % TW];
      if (cv > 0.66) { kind = 3; v = 0.12 + p.lam * 0.86 + (cv - 0.72) * 1.4; }
      else if (cv > 0.615 && (p.x + p.y) % 2 === 0) { kind = 3; v = p.lam * 0.8; }
      let c = tone(RAMPS[kind], v, p.x + 82, p.y + 82);
      if (p.rim) c = mix(c, C("#a4ecff"), p.rr > 0.94 ? 0.75 : 0.4);
      px(CX + p.x, CY + p.y, c);
    }
    oval(CX - 16, CY - 18, 6, 3.4, (x, y) => ((x + y) % 2 === 0 ? "#e0f8ff" : null), -0.7);
    ring(0, Math.PI, a, true);
    if (near) drawSat();
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); under.length = 0; g = fb; clip = null;
    scene(t, t / 48 * TAU);
    flush();
    return canvas;
  };
})();
return sci_rocket_orbit_hi;
}
]);
